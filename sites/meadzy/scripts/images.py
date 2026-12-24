"""Make responsive AVIF + WebP versions of every photo in src/img.

Run:  python3 scripts/images.py   (needs Pillow with AVIF support)
Output goes to src/img/gen/<name>-<width>.<avif|webp> and src/img/gen/manifest.json,
which the build reads to write srcset attributes. Never upscales a photo.
"""
from PIL import Image, ImageOps
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src/img"; OUT = SRC / "gen"; OUT.mkdir(exist_ok=True)
WIDTHS = [360, 560, 800, 1100, 1200]
manifest = {}
for f in sorted(SRC.iterdir()):
    if f.suffix.lower() not in (".jpg", ".jpeg", ".png", ".webp"):
        continue
    im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
    w0, h0 = im.size
    widths = sorted({w for w in WIDTHS if w <= w0} | {w0})
    entry = {"w": w0, "h": h0, "widths": []}
    for w in widths:
        h = round(h0 * w / w0)
        r = im if w == w0 else im.resize((w, h), Image.LANCZOS)
        r.save(OUT / f"{f.stem}-{w}.webp", "WEBP", quality=78, method=6)
        r.save(OUT / f"{f.stem}-{w}.avif", "AVIF", quality=58, speed=4)
        entry["widths"].append(w)
    manifest[f.stem] = entry
    print(f.stem, w0, h0, entry["widths"])
(OUT / "manifest.json").write_text(json.dumps(manifest, indent=1))
