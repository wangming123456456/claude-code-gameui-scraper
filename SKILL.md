---
name: gameui-scraper
description: Scrape real game UI screenshots from GameUI.net game pages. Extracts full-resolution images via browser DevTools, bypassing the thumbnail-only preview. Outputs to a local folder.
triggers:
  - "gameui.net"
  - "游戏UI截图"
  - "game UI screenshot"
  - "扒游戏UI图"
---

# GameUI.net Screenshot Scraper

Extract the **real** full-resolution game UI screenshots from any GameUI.net game page.

## Why This Skill Exists

GameUI.net is a Vue SPA. The page only shows tiny thumbnails (`article-*-*@1x400.webp`, ~1-5KB). Each thumbnail links to an `/imgv/{IMAGE_ID}` detail page. The real full-size images live on the CDN at:

```
https://img.gameui.net/{IMAGE_ID}.webp
```

This skill finds all the real image IDs and downloads them at full resolution.

## Workflow

### Step 1: Launch Edge in Debug Mode

```powershell
Start-Process "msedge" -ArgumentList "--remote-debugging-port=9222", "https://www.gameui.net/game/{GAME_ID}"
```

Wait 5 seconds for the page to load.

### Step 2: Connect to DevTools

```powershell
$r = Invoke-WebRequest "http://localhost:9222/json" -UseBasicParsing -TimeoutSec 5
$pages = $r.Content | ConvertFrom-Json
$target = $pages | Where-Object { $_.url -like "*game/{GAME_ID}*" } | Select-Object -First 1
```

### Step 3: Scroll to Load ALL Images

**CRITICAL:** The page lazily loads images. Without scrolling, only ~50 images are visible. Scroll multiple times to trigger all lazy loads:

```javascript
(function() {
    return new Promise(function(resolve) {
        var totalHeight = 0;
        var scrollStep = function() {
            window.scrollTo(0, document.body.scrollHeight);
            totalHeight = document.body.scrollHeight;
            setTimeout(function() {
                var newHeight = document.body.scrollHeight;
                if (newHeight > totalHeight) {
                    scrollStep();
                } else {
                    resolve('done, height: ' + newHeight);
                }
            }, 2000);
        };
        scrollStep();
    });
})()
```

Wait 4-6 seconds after scrolling before extracting.

### Step 4: Extract All imgv IDs

Connect to `$target.webSocketDebuggerUrl` via `System.Net.WebSockets.ClientWebSocket` and evaluate:

```javascript
(function() {
    var links = [];
    document.querySelectorAll('a[href*="imgv"]').forEach(function(a) {
        var match = a.href.match(/imgv\/(\d+)/);
        if (match) links.push({id: match[1], url: 'https://img.gameui.net/' + match[1] + '.webp'});
    });
    return JSON.stringify(links);
})()
```

Deduplicate by `id`. Expect 20-100 real images (much more than visible thumbnails).

### Step 5: Download All Images

```powershell
$headers = @{
    "User-Agent" = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
    "Referer" = "https://www.gameui.net/game/{GAME_ID}"
}
# For each ID: Invoke-WebRequest "https://img.gameui.net/{ID}.webp"
```

Save to `~/Desktop/{GameName}_UI/`.

### Step 6: Report to User

Summarize: image count, total size, largest/smallest file, output folder path.

## Common Pitfalls

- **404 returned as HTML redirect by CDN despite image existing.** Ensure the Referer header is set to the game page URL.
- **Only 5-7 images found.** The page might have pagination or the game simply has few screenshots. Verify by checking the page in the browser.
- **WebSocket `$target` is null.** The page may still be loading. Wait longer, or re-fetch from `localhost:9222/json`.
- **PowerShell `$t2` out of scope.** Combine all steps into a single PowerShell invocation to avoid variable scope loss between separate commands.

## Note

Do NOT scrape thumbnails from `<img>` tags — they are decorative UI elements, not the actual game screenshots. Always go through `/imgv/` links.
