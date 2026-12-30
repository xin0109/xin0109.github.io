#!/usr/bin/env python3
"""Shrinks photographs for the site and removes camera data and location.

    python3 tools/add_photos.py b12 ~/Desktop/Photography/new.jpg
    python3 tools/add_photos.py b12 new.jpg --dry-run
    python3 tools/add_photos.py snow new.jpg --scene --focus 0.6

Then add {"id": "b12", "en": "...", "zh": "..."} to a roll in content/photos.json.
With --scene the picture is made for the top of a page instead: name it in content/scenes.json
and give it a set of colours in src/style.css.
Needs Pillow: pip3 install pillow
"""
import argparse, io, re, sys
from pathlib import Path

try:
    from PIL import Image, ImageCms, ImageOps
except ImportError:
    sys.exit("Pillow is missing. Run: pip3 install pillow")

STATIC = Path(__file__).resolve().parent.parent / "static"

def main():
    p = argparse.ArgumentParser(description="Add one photograph to the site.")
    p.add_argument("id", help="short name such as b12")
    p.add_argument("picture", type=Path)
    p.add_argument("--scene", action="store_true", help="make the pictures for the top of a page")
    p.add_argument("--focus", type=float, default=.5, help="with --scene: where the phone picture is centred, 0 (left) to 1 (right)")
    p.add_argument("--dry-run", action="store_true", help="show what would be written, write nothing")
    p.add_argument("--replace", action="store_true", help="allow overwriting an existing picture")
    a = p.parse_args()
    if not re.fullmatch(r"[a-z0-9-]+", a.id):
        sys.exit("The id may only contain a-z, 0-9 and -.")
    src = a.picture.expanduser()
    if not src.is_file():
        sys.exit(f"No such file: {src}")
    if not 0 <= a.focus <= 1:
        sys.exit("--focus must be between 0 and 1.")
    out = STATIC / ("scenes" if a.scene else "photos")
    sizes = (("wide", 2000, 62), ("mid", 1200, 62), ("tall", 1200, 62), ("door", 1200, 52)) if a.scene else (("s", 480, 70), ("m", 960, 74), ("l", 1600, 76))
    targets = [(out / f"{a.id}-{s}.webp", side, q) for s, side, q in sizes]
    taken = [t.name for t, _, _ in targets if t.exists()]
    if taken and not a.replace:
        sys.exit(f"Already there: {', '.join(taken)}. Use another id, or add --replace.")
    try:
        im = Image.open(src)
        icc = im.info.get("icc_profile")
        im = ImageOps.exif_transpose(im).convert("RGB")
    except Exception as e:
        sys.exit(f"Cannot read this picture: {e}")
    if icc:
        im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile("sRGB"), outputMode="RGB")
    for path, side, quality in targets:
        t = im.copy()
        if path.stem.endswith("-tall"):
            w = min(im.width, round(im.height * .8))
            x = max(0, min(im.width - w, round(im.width * a.focus - w / 2)))
            t = im.crop((x, 0, x + w, im.height))
        if path.stem.endswith("-door"):  # the strip shown in an entrance card on the home page
            h = min(im.height, round(im.width / 2.17))
            y = round((im.height - h) * .8)
            t = im.crop((0, y, im.width, y + h))
        t.thumbnail((side, side), Image.LANCZOS)
        if a.dry_run:
            print(f"Would write {path.name}, {t.width} x {t.height}")
            continue
        clean = Image.new("RGB", t.size)
        clean.paste(t)
        clean.save(path, "WEBP", quality=quality, method=5)
        print(f"Wrote {path.name}, {t.width} x {t.height}, {path.stat().st_size // 1024} KB")

if __name__ == "__main__":
    main()
