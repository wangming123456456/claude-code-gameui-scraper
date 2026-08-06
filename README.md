<<<<<<< HEAD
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
=======
# VS 项目目录

## 结构

| 目录 | 放什么 |
|------|------|
| `红警OL/` | 红警OL赛季设定、AI生图提示词、PPT、视频脚本、MJ Banner |
| `ComfyUI/` | ComfyUI 工作流和文档 |
| `脚本工具/` | Python/JS/JSX 工具脚本 |
| `config/` | 配置文件 |
| `.agents/` | Claude Code 技能（别动） |
| `.vscode/` | VSCode 配置（别动） |
| `node_modules/` | npm 包（别动） |

### 红警OL

```
红警OL/
├── 赛季设定/                     # 核心设定文档
│   ├── 红警OL赛季设定.md          # 裂隙之战+未来废墟
│   ├── 红警OL星空赛季设定.md
│   └── 红警OL赛季故事背景.md      # 2300字叙事
├── AI生图提示词/                  # AI 生图提示词
│   ├── 红警OL-AI生图提示词.md     # MJ 版
│   ├── 红警OL-AI-GPT生图提示词.md
│   ├── 红警OL-AI-NanoBanana2生图提示词.md
│   └── 红警OL-AI生图提示词-完整版.md
├── MJ-Banner提示词/               # MJ Banner 提示词+版本
├── 视频/                          # 视频脚本
│   ├── 红警OL-10秒视频脚本.md
│   └── 红警OL-AI视频分镜提示词.md
└── PPT/                           # 赛季 PPT
    ├── 红警OL赛季介绍.pptx
    └── create_ppt_v2.js
```

### ComfyUI

```
ComfyUI/
├── Banner/                        # Flux fill Banner 工作流
│   ├── banner_v1.json
│   ├── 234_fixed.json
│   ├── 234_workflow_说明.md
│   ├── Banner测试提示词.md
│   └── ComfyUI_Banner_工作流文档.md
└── 宝箱工作流/                     # SD1.5 Depth ControlNet 宝箱工作流
    ├── SD.json                     # 完整 25 节点工作流
    ├── sd15_depth_hiresfix.json    # SD.json 副本
    ├── SD工作流搭建指南.md          # 从零搭建文档
    └── 宝箱提示词.md                # 6 色调正向提示词
```

### 脚本工具

```
脚本工具/
├── create_ppt.js                  # PPT 生成
├── download_models.py             # 模型下载
├── download_style.py              # 风格下载
├── notify_push.py                 # Notion 推送
├── upload_notion.py               # Notion 上传
└── 批量导出图层_以图层命名.jsx     # PS 图层导出
```

## 规则

- 新项目建新文件夹，别直接扔根目录
- npm 配置（package.json）留在根目录
- 工作流文件 JSON + 说明文档 MD 放一起
>>>>>>> 6e75aa2 (Add gameui-scraper skill and script tools)
