# Claude Code GameUI Screenshot Scraper

A Claude Code skill that extracts real full-resolution game UI screenshots from GameUI.net game pages.

## Problem

GameUI.net is a Vue SPA. Game pages only show tiny thumbnails (~1-5KB). The real screenshots are hidden behind `/images/{ID}` links and served from a CDN.

## What This Skill Does

- Connects to your browser via Chrome DevTools Protocol
- Finds all `/images/` links on a game page
- Downloads full-resolution screenshots from `img.gameui.net/{ID}.webp`
- Saves them to `d:\VS\游戏UI素材\{GameName}\`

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

> "帮我把 https://www.gameui.net/games/14845 里的图片下载"

The skill auto-triggers when Claude sees a gameui.net URL.

## Requirements

- Windows 10/11
- Node.js v22+
- Microsoft Edge
- Claude Code

## License

MIT
