# Claude Code GameUI Screenshot Scraper

A Claude Code skill that extracts real full-resolution game UI screenshots from [GameUI.net](https://www.gameui.net) game pages.

## Problem

GameUI.net is a Vue SPA. Game pages only show tiny thumbnails (~1-5KB). The real screenshots are hidden behind `/imgv/{ID}` links and served from a CDN.

## What This Skill Does

- Connects to your browser via Chrome DevTools Protocol
- Finds all `/imgv/` links on a game page
- Downloads full-resolution screenshots from `img.gameui.net/{ID}.webp`
- Saves them to `~/Desktop/{GameName}_UI/`

## Installation

```bash
mkdir -p ~/.claude/skills/gameui-scraper
cp SKILL.md ~/.claude/skills/gameui-scraper/
```

Or clone directly:

```bash
git clone https://github.com/wangming123456456/claude-code-gameui-scraper.git ~/.claude/skills/gameui-scraper
```

## Usage

Just paste a GameUI.net game URL to Claude Code:

> "帮我把 https://www.gameui.net/game/14668 里的图片下载到桌面"

The skill auto-triggers when Claude sees a `gameui.net` URL. No manual setup needed after installation.

## Requirements

- Windows 10/11 with PowerShell 5.1+
- Microsoft Edge (used for DevTools connection)
- Claude Code

## License

MIT
