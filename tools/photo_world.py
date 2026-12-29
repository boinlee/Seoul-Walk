"""Import a local photo using the SHARP environment shared with Weavers.
Run this file under the NUI Spatial Studio venv. No upload or training.
"""
import argparse
import sys
from pathlib import Path
from PIL import Image, ImageOps

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("photo", type=Path)
    ap.add_argument("destination", type=Path)
    ap.add_argument("--nui",type=Path, required=True)
    args=ap.parse_args()
    root=args.nui.expanduser().resolve()
    if not (root/"backend/pipeline.py").is_file():
        ap.error("NUI Spatial Studio 폴더를 지정하세요.")
    dest=args.destination.expanduser().resolve()
    if dest.is_relative_to(Path(__file__).resolve().parents[1]):
        ap.error("사진이 Git에 포함되지 않도록 저장소 밖에 새 폴더를 선택하세요.")
    sys.path.insert(0,str(root))
    from backend.pipeline import reconstruct
    original=Image.open(args.photo,formats=["JPEG","PNG","WEBP"])
    if original.width*original.height>42000000:
        ap.error("사진을 4,200만 화소 이하로 줄여 주세요.")
    im=ImageOps.exif_transpose(original).convert("RGB")
    f=min(1,1536/max(im.size))
    im=im.resize(tuple(max(8,round(v*f/8)*8) for v in im.size),Image.Resampling.LANCZOS)
    dest.mkdir(exist_ok=False,parents=True)
    im.save(dest/"image.png")
    reconstruct(dest/"image.png",dest)
    print(dest/"scene.ply")

if __name__=="__main__":main()
