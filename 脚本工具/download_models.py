"""
ComfyUI Banner - Model Download Script
Total ~21GB, please be patient
"""
import os, sys
from huggingface_hub import hf_hub_download

# Force UTF-8 for Windows console
sys.stdout.reconfigure(encoding='utf-8')

BASE = r"D:\c-ui\comfyui\ComfyUI\models"

DOWNLOADS = [
    # Flux Fill fp8 -> checkpoints (~12GB)
    ("hfmaster/models-moved", "flux/flux1-fill-dev-fp8.safetensors", "checkpoints", None),

    # CLIP text encoders
    ("comfyanonymous/flux_text_encoders", "clip_l.safetensors", "text_encoders", None),
    ("comfyanonymous/flux_text_encoders", "t5xxl_fp8_e4m3fn.safetensors", "text_encoders", None),

    # Depth ControlNet -> needs rename
    ("Shakker-Labs/FLUX.1-dev-ControlNet-Depth", "diffusion_pytorch_model.safetensors",
     "controlnet", "flux-depth-controlnet.safetensors"),

    # IPAdapter for SDXL
    ("h94/IP-Adapter", "sdxl_models/ip-adapter-plus_sdxl_vit-h.safetensors", "ipadapter", None),

    # 4x UltraSharp upscaler
    ("uwg/upscaler", "ESRGAN/4x-UltraSharp.pth", "upscale_models", None),
]

SKIP = []

def size_str(b):
    for u in ('B','KB','MB','GB'):
        if b < 1024: return f"{b:.1f} {u}"
        b /= 1024
    return f"{b:.1f} TB"

for repo, file, subdir, rename in DOWNLOADS:
    target_dir = os.path.join(BASE, subdir)
    fname = rename or os.path.basename(file)
    target_path = os.path.join(target_dir, fname)

    if os.path.exists(target_path):
        sz = size_str(os.path.getsize(target_path))
        print(f"[SKIP] {fname} ({sz}) - already exists")
        SKIP.append(fname)
        continue

    print(f"[DOWNLOAD] {fname} ...")
    try:
        local = hf_hub_download(
            repo_id=repo,
            filename=file,
            local_dir=target_dir,
            local_dir_use_symlinks=False,
        )
        if rename and os.path.basename(local) != rename:
            renamed = os.path.join(target_dir, rename)
            os.rename(local, renamed)
            local = renamed
        sz = size_str(os.path.getsize(local))
        print(f"  [OK] ({sz}) -> {local}")
    except Exception as e:
        print(f"  [FAIL] {e}")

print(f"\nDone. Skipped {len(SKIP)} already-present files.")
