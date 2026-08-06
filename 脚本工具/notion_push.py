"""
Push ComfyUI Banner workflow doc to Notion page
Usage: set NOTION_TOKEN + NOTION_PAGE_ID env vars, then run
"""
import os, sys
from urllib.request import Request, urlopen
from urllib.error import HTTPError

TOKEN = os.environ.get("NOTION_TOKEN", "")
PAGE_ID = os.environ.get("NOTION_PAGE_ID", "").replace("-", "")

if not TOKEN or not PAGE_ID:
    print("ERROR: set NOTION_TOKEN and NOTION_PAGE_ID environment variables")
    print("  $env:NOTION_TOKEN='ntn_...'")
    print("  $env:NOTION_PAGE_ID='36aedf71069e80d897dfd1127b626aff'")
    sys.exit(1)

BASE = os.path.dirname(os.path.abspath(__file__))

HEADERS = {
    "Authorization": f"Bearer {TOKEN}",
    "Notion-Version": "2022-06-28",
    "Content-Type": "application/json",
}

def api(method, path, body=None):
    url = f"https://api.notion.com/v1{path}"
    data = json.dumps(body).encode() if body else None
    req = Request(url, data=data, headers=HEADERS, method=method)
    try:
        resp = urlopen(req)
        return json.loads(resp.read())
    except HTTPError as e:
        err = e.read().decode()
        print(f"API Error [{path}]: {err}")
        raise

def text(content, bold=False, italic=False, code=False):
    ann = {"bold": bold, "italic": italic, "code": code}
    return {"type": "text", "text": {"content": content}, "annotations": ann}

def heading(level, content):
    return {"object": "block", "type": f"heading_{level}",
            f"heading_{level}": {"rich_text": [text(content)]}}

def para(parts):
    """parts can be a string or list of text objects"""
    if isinstance(parts, str):
        parts = [text(parts)]
    return {"object": "block", "type": "paragraph",
            "paragraph": {"rich_text": parts}}

def bullet(content):
    return {"object": "block", "type": "bulleted_list_item",
            "bulleted_list_item": {"rich_text": [text(content)]}}

def code_block(content, lang="plain text"):
    return {"object": "block", "type": "code",
            "code": {"rich_text": [text(content)], "language": lang}}

def callout(content, emoji="💡"):
    return {"object": "block", "type": "callout",
            "callout": {"rich_text": [text(content)], "icon": {"emoji": emoji}}}

def divider():
    return {"object": "block", "type": "divider", "divider": {}}

def append_blocks(blocks):
    """Append blocks to page, batching 80 per request"""
    for i in range(0, len(blocks), 80):
        batch = blocks[i:i+80]
        api("PATCH", f"/blocks/{PAGE_ID}/children", {"children": batch})
        print(f"  ✓ wrote blocks {i+1}-{i+len(batch)}")

# ══════════════════════════════════════════════
# BUILD CONTENT
# ══════════════════════════════════════════════

print("Clearing existing content...")
# Get existing blocks and delete them
existing = api("GET", f"/blocks/{PAGE_ID}/children?page_size=100")
for b in existing.get("results", []):
    try:
        api("DELETE", f"/blocks/{b['id']}")
    except:
        pass
print("  ✓ cleared")

blocks = []

# ── Title ──
blocks.append(heading(1, "🎮 ComfyUI Flux Fill Banner 工作流"))

# ── 适用场景 ──
blocks.append(heading(2, "📌 适用场景"))
blocks.append(bullet("运营Banner / 游戏活动图"))
blocks.append(bullet("尺寸：1080 × 440"))
blocks.append(bullet("构图固定，左侧文案区锁定不变，右侧主体区域按主题替换"))
blocks.append(bullet("两周一张的低频产出节奏"))

blocks.append(divider())

# ── 系统要求 ──
blocks.append(heading(2, "🖥 系统要求"))
blocks.append(bullet("ComfyUI 2026 版"))
blocks.append(bullet("VRAM ≥ 16 GB（推荐 24 GB）"))
blocks.append(bullet("磁盘 ≥ 50 GB 空闲"))
blocks.append(bullet("Python：ComfyUI 自带"))

blocks.append(divider())

# ── 插件 ──
blocks.append(heading(2, "🔌 需要安装的插件"))
blocks.append(para("在 ComfyUI Manager 中搜索安装："))
plugins = [
    "ComfyUI-Manager — 插件管理器",
    "ComfyUI_IPAdapter_plus — IPAdapter 风格参考（支持 Flux）",
    "comfyui_controlnet_aux — 深度预处理（DepthAnything）",
    "ComfyUI-Impact-Pack — InpaintModelConditioning（锁文案区）",
    "ComfyUI-PSDToolkit — PSD 分层导出",
    "ComfyUI-essentials — 图像缩放等基础工具",
]
for p in plugins:
    blocks.append(bullet(p))

blocks.append(divider())

# ── 模型 ──
blocks.append(heading(2, "📦 需要下载的模型"))
blocks.append(para("下载命令："))
blocks.append(code_block(
    r"D:\c-ui\comfyui\python\python.exe d:\VS\download_models.py"))

models = [
    ("flux1-fill-dev-fp8.safetensors", "~12 GB", "models/checkpoints/"),
    ("clip_l.safetensors", "~200 MB", "models/text_encoders/"),
    ("t5xxl_fp8_e4m3fn.safetensors", "~5 GB", "models/text_encoders/"),
    ("ae.safetensors", "~320 MB", "models/vae/"),
    ("flux-depth-controlnet.safetensors", "~3.2 GB", "models/controlnet/"),
    ("ip-adapter-plus_sdxl_vit-h.safetensors", "~900 MB", "models/ipadapter/"),
    ("4x-UltraSharp.pth", "~67 MB", "models/upscale_models/"),
]
for name, size, dest in models:
    blocks.append(bullet(f"{name} — {size} → {dest}"))

blocks.append(divider())

# ── 输入图片 ──
blocks.append(heading(2, "🖼 需要准备的图片"))
blocks.append(para("放在 ComfyUI/input/ 目录："))
blocks.append(bullet("Banner_Template.png — 模板底图（含左侧文案、右侧空白主体区），1080×440"))
blocks.append(bullet("Banner_Mask.png — 遮罩图（白色=生成区域，黑色=保留不变），1080×440"))
blocks.append(bullet("banner_01.png — 风格参考图（成品Banner，用于风格迁移）"))
blocks.append(bullet("banner_02/03.png — 风格参考备选（可选）"))

blocks.append(divider())

# ── 工作流结构 ──
blocks.append(heading(2, "🔀 工作流结构"))
blocks.append(code_block(
    """Banner_Template.png ── Load Image ──┬── DepthAnythingPreprocessor ──┐
                                     │                               │
                                     │                               ▼
                                     │                        Apply ControlNet
                                     │                        (strength=0.8)
                                     │                               │
                                     │                               ▼
                                     │                     InpaintModelConditioning
                                     │                     (锁左侧文案区)
                                     │                               │
                                     │                               ▼
Banner_Mask.png ─── Load Image(Mask)────(mask)──────────────────────┤
                                     │                               │
                                     │                               ▼
                                     │                          FluxGuidance
                                     │                          (guidance=3.5)
                                     │                               │
banner_01.png ──── Style Ref ──► IPAdapter Unified Loader            │
                        │              │                              │
                        │              ▼                              │
                        └────► IPAdapter Advanced ──────► KSampler ◄─┘
                                  (weight=0.8)          (euler/simple)
                                  (linear 0→1)          (steps=28, CFG=1.0)
                                                        (denoise=0.45)
                                                              │
                                                              ▼
                                                         VAE Decode
                                                              │
                                                              ▼
                                                     ImageUpscaleWithModel
                                                      (4x-UltraSharp)
                                                              │
                                                              ▼
                                                      Image Scale
                                                      (1080 × 440)
                                                              │
                                                              ▼
                                                     PSDToolkit Save PSD
                                                    (Background/MainObject
                                                     FX/Highlight)
                                                              │
                                                              ▼
                                                         Banner.psd""", "plain text"))

blocks.append(divider())

# ── 节点详解 ──
blocks.append(heading(2, "🧩 节点详解"))

# Model loaders
blocks.append(heading(3, "模型加载区"))
blocks.append(bullet("【Load Flux Fill】UNETLoader — flux1-fill-dev-fp8.safetensors, weight_dtype=default"))
blocks.append(bullet("【DualCLIPLoader】— clip_l.safetensors + t5xxl_fp8_e4m3fn.safetensors, type=flux"))
blocks.append(bullet("【Load VAE】VAELoader — ae.safetensors"))
blocks.append(bullet("【Load Depth ControlNet】ControlNetLoader — flux-depth-controlnet.safetensors"))
blocks.append(bullet("【IPAdapter Unified Loader】— ip-adapter-plus_sdxl_vit-h.safetensors, preset=FLUX.1"))
blocks.append(bullet("【Load Upscale Model】UpscaleModelLoader — 4x-UltraSharp.pth"))

# Input
blocks.append(heading(3, "输入区"))
blocks.append(bullet("【Load Banner Template】LoadImage — Banner_Template.png"))
blocks.append(bullet("【Load Mask】LoadImage — Banner_Mask.png，使用 MASK 输出"))
blocks.append(bullet("【Style Reference】LoadImage — banner_01.png（或 banner_02/03）"))

# Prompt
blocks.append(heading(3, "Prompt 区"))
blocks.append(bullet("【Positive Prompt】CLIPTextEncode — 正向描述词"))
blocks.append(bullet("【Negative Prompt】CLIPTextEncode — 负向描述词"))

# Processing
blocks.append(heading(3, "处理链"))
blocks.append(bullet("【DepthAnything】DepthAnythingPreprocessor — 从模板提取深度图"))
blocks.append(bullet("【Apply ControlNet】ControlNetApplyAdvanced — strength=0.8，深度控制构图"))
blocks.append(bullet("【IPAdapter Advanced】— weight=0.8, linear, start=0, end=1"))
blocks.append(bullet("【Inpaint Conditioning】InpaintModelConditioning — 将 Mask 注入 Conditioning，锁左侧文案区"))
blocks.append(bullet("【Flux Guidance】FluxGuidance — guidance=3.5"))
blocks.append(bullet("【KSampler】— sampler=euler, scheduler=simple, steps=28, CFG=1.0, denoise=0.45"))

# Post
blocks.append(heading(3, "后处理"))
blocks.append(bullet("【VAE Decode】— 解码潜空间"))
blocks.append(bullet("【Upscale 4x】ImageUpscaleWithModel — 4x 超分放大"))
blocks.append(bullet("【Scale to 1080×440】ImageScale — 缩放回目标尺寸，lanczos"))
blocks.append(bullet("【Save Banner PSD】PSDToolkitSavePSD — 分4层：Background / MainObject / FX / Highlight"))

blocks.append(divider())

# ── Prompt ──
blocks.append(heading(2, "✍ Prompt 模板"))
blocks.append(heading(3, "正向"))
blocks.append(code_block(
    "AAA mobile game event banner, dragon boat festival, luxury reward device, "
    "green energy crystal, epic lighting, cinematic environment, high detail, "
    "empty text area on left side, mobile game promotion"))
blocks.append(heading(3, "负向"))
blocks.append(code_block(
    "text, watermark, logo, bad anatomy, low quality, blurry, cropped, duplicate, frame"))

blocks.append(divider())

# ── 参数调优 ──
blocks.append(heading(2, "🎛 参数调优指南"))
params = [
    "denoise (KSampler) — 默认 0.45，Banner 推荐 0.40~0.50",
    "steps (KSampler) — 默认 28，20~30 之间",
    "CFG (KSampler) — Flux 固定 1.0",
    "ControlNet strength — 默认 0.8，控模板还原度",
    "IPAdapter weight — 默认 0.8，风格迁移强度",
    "guidance (FluxGuidance) — 默认 3.5",
    "seed (KSampler) — 随机，固定可复现",
]
for p in params:
    blocks.append(bullet(p))

blocks.append(divider())

# ── 操作流程 ──
blocks.append(heading(2, "📋 操作流程"))

blocks.append(heading(3, "第一步：准备输入"))
blocks.append(bullet("策划给活动主题名（如：周年庆商城）"))
blocks.append(bullet("Banner_Template.png 和 Banner_Mask.png 放 input/（固定不改）"))
blocks.append(bullet("按主题选一张风格参考图（banner_01/02/03）"))

blocks.append(heading(3, "第二步：修改 Prompt"))
blocks.append(bullet("把正句里的主题词替换：dragon boat festival → 你的活动名"))

blocks.append(heading(3, "第三步：跑图"))
blocks.append(bullet("Queue Prompt → 等 30~60 秒"))

blocks.append(heading(3, "第四步：换 Seed 出多方案"))
blocks.append(bullet("每次改 KSampler 的 seed，出 4~8 张不同方案给策划选"))

blocks.append(heading(3, "第五步：输出"))
blocks.append(bullet("选定的图自动保存为 output/Banner.psd，分 4 层可进 PS 微调"))

blocks.append(divider())

# ── 进阶 ──
blocks.append(heading(2, "🚀 进阶：Prompt Generator（建议增加）"))
blocks.append(code_block(
    "[主题输入]  →  [LLM Prompt Generator]  →  [CLIPTextEncode]\n"
    "  周年庆商城          ↓\n"
    "              自动扩写为：\n"
    "              anniversary celebration,\n"
    "              gold reward device,\n"
    "              luxury event,\n"
    "              AAA mobile game banner,\n"
    "              epic lighting,\n"
    "              premium rewards"))

blocks.append(para("策划只给活动名，其余自动生成。两周一张的效率还能再提高。"))

blocks.append(divider())

# ── 文件清单 ──
blocks.append(heading(2, "📁 文件清单"))
blocks.append(bullet("flux_fill_banner_workflow.json — ComfyUI 工作流（拖入画布）"))
blocks.append(bullet("download_models.py — 模型下载脚本"))
blocks.append(bullet("ComfyUI_Banner_工作流文档.md — 本文档"))

# ── Footer ──
blocks.append(divider())
blocks.append(callout("💡 每次换活动主题时：改 Prompt → 换风格参考图 → 改 Seed → Queue。其余不用动。"))


# ══════════════════════════════════════════════
# PUSH TO NOTION
# ══════════════════════════════════════════════

print(f"\nWriting {len(blocks)} blocks to Notion...")
append_blocks(blocks)
print("\n✅ Done! Check your Notion page.")
