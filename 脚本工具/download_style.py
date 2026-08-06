"""Download Flux Redux style model + SigCLIP vision model"""
import sys, os
sys.stdout.reconfigure(encoding='utf-8')
from huggingface_hub import hf_hub_download

BASE = r"D:\c-ui\comfyui\ComfyUI\models"

DOWNLOADS = [
    # Flux Redux style model -> style_models/
    ("black-forest-labs/FLUX.1-Redux-dev", "flux1-redux-dev.safetensors", "style_models"),
    # SigCLIP vision model -> clip_vision/
    ("Comfy-Org/sigclip_vision_384", "sigclip_vision_patch14_384.safetensors", "clip_vision"),
]

for repo, file, subdir in DOWNLOADS:
    dest = os.path.join(BASE, subdir, file)
    if os.path.exists(dest):
        sz = os.path.getsize(dest) / (1024*1024)
        print(f"[SKIP] {file} ({sz:.1f} MB) - already exists")
        continue
    print(f"[DOWNLOAD] {file} ...")
    try:
        local = hf_hub_download(repo_id=repo, filename=file, local_dir=os.path.join(BASE, subdir), local_dir_use_symlinks=False)
        sz = os.path.getsize(local) / (1024*1024)
        print(f"  [OK] ({sz:.1f} MB) -> {local}")
    except Exception as e:
        print(f"  [FAIL] {e}")

print("Done.")
