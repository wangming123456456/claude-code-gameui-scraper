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

GameUI.net is a Vue SPA. The page only shows tiny thumbnails. Each thumbnail links to an `/images/{IMAGE_ID}` page. The real full-size images live on the CDN at:

```
https://img.gameui.net/{IMAGE_ID}.webp
```

This skill finds all the real image IDs and downloads them at full resolution.

## Prerequisites

- Node.js v22+ (for built-in WebSocket support)
- Edge browser

## Workflow

### Step 1: Launch Edge in Debug Mode

**CRITICAL:** Must use `--user-data-dir` to ensure Edge starts a fresh instance with the debug port enabled:

```powershell
Get-Process msedge -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 3
$tmpDir = "$env:TEMP\edge-debug-profile"
Remove-Item -Recurse -Force $tmpDir -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Path $tmpDir -Force | Out-Null
Start-Process "msedge" -ArgumentList "--remote-debugging-port=9222", "--user-data-dir=$tmpDir", "--new-window", "https://www.gameui.net/games/{GAME_ID}"
```

Wait 8-10 seconds for the page to load.

### Step 2: Connect to DevTools & Get WebSocket URL

```powershell
$r = Invoke-WebRequest "http://localhost:9222/json" -UseBasicParsing -TimeoutSec 10
$pages = $r.Content | ConvertFrom-Json
$target = $pages | Where-Object { $_.url -like "*games/{GAME_ID}*" } | Select-Object -First 1
$target.webSocketDebuggerUrl  # Copy this value
```

### Step 3: Run the Node.js Scraper Script

Update the WS_URL in `d:\VS\脚本工具\scrape_gameui.mjs` with the WebSocket URL from Step 2, then run:

```bash
node "d:/VS/脚本工具/scrape_gameui.mjs"
```

This script:
1. Scrolls the page to trigger lazy-loaded images
2. Extracts the game name and all `/images/` link IDs
3. Outputs a JSON with `{ gameName, total, links: [{id, url}] }`

**Key details:**
- The selector is `a[href*="/images/"]` — **NOT** `a[href*="imgv"]`. The old `/imgv/` pattern no longer works.
- Node.js v22+ `WebSocket` is built-in (no npm package needed).
- Uses Chrome DevTools Protocol (CDP) `Runtime.evaluate` to run JS in the browser context.
- Deduplicates by `id` automatically.

### Step 4: Download All Images

```powershell
$outDir = "d:\VS\游戏UI素材\{GameName}"
New-Item -ItemType Directory -Path $outDir -Force | Out-Null

$headers = @{
    "User-Agent" = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
    "Referer" = "https://www.gameui.net/games/{GAME_ID}"
}
$ids = {START_ID}..{END_ID}  # From the scraped JSON
foreach ($id in $ids) {
    $url = "https://img.gameui.net/$id.webp"
    $outFile = Join-Path $outDir "$id.webp"
    try { Invoke-WebRequest -Uri $url -Headers $headers -OutFile $outFile -TimeoutSec 30 -ErrorAction Stop }
    catch { Write-Output "FAILED: $id" }
}
```

Save to `d:/VS/游戏UI素材/{GameName}/`.

### Step 5: Report to User

Summarize: game name, image count, total size, failed count, output folder path.

## Common Pitfalls

- **404 returned by CDN.** Ensure the Referer header is set to the game page URL.
- **Only 5-7 images found.** The page might have pagination or the game simply has few screenshots. Verify by checking the page in the browser.
- **WebSocket `$target` is null.** The page may still be loading. Wait longer, or re-fetch from `localhost:9222/json`.
- **DevTools port 9222 not responding.** Edge was already running without `--remote-debugging-port`. Kill all Edge processes and relaunch with `--user-data-dir` flag.
- **PowerShell WebSocket errors.** PowerShell 5.1 does NOT support `System.Net.WebSockets.ClientWebSocket`. Always use the Node.js script instead.

## Reusable Script

The Node.js scraper is at `d:\VS\脚本工具\scrape_gameui.mjs`. To reuse:
1. Change the `WS_URL` constant to the new page's WebSocket debugger URL
2. Run with `node scrape_gameui.mjs`
3. Pipe the JSON output to the download script

## Note

Do NOT scrape thumbnails from `<img>` tags — they are decorative UI elements, not the actual game screenshots. Always go through `/images/` links.
