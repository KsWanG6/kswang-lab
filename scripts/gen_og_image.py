"""
Make the share preview image (src/assets/og-image.png, 1200 x 630) and the favicon
(src/assets/favicon.png) from the site's own illustration.

Run again after changing the text:  python3 scripts/gen_og_image.py
Needs Pillow and macOS system fonts (PingFang for Chinese, SF for Latin text), or on Windows
Microsoft JhengHei and Segoe UI; there only the share image is redrawn and the favicon is kept.
The art comes from scripts/blender/sers.py --hero share.
"""
from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "src" / "assets"
W, H = 1200, 630

BG = (10, 12, 20)
BLUE = (10, 132, 255)
WHITE = (245, 246, 250)
GREY = (170, 176, 190)

PINGFANG = "/System/Library/Fonts/PingFang.ttc"
SF = "/System/Library/Fonts/SFNS.ttf"
WINDOWS = sys.platform == "win32"
WIN_FONTS = Path("C:/Windows/Fonts")


def font(path: str, size: int, index: int = 0, weight: str | None = None) -> ImageFont.FreeTypeFont:
    if WINDOWS:
        name = {"Bold": "segoeuib.ttf", "Semibold": "seguisb.ttf", "Medium": "segoeui.ttf"}.get(weight or "", "segoeui.ttf")
        return ImageFont.truetype(str(WIN_FONTS / name), size)
    f = ImageFont.truetype(path, size, index=index)
    if weight:
        try:
            f.set_variation_by_name(weight)
        except (OSError, ValueError):
            pass
    return f


def zh(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    if WINDOWS:
        return ImageFont.truetype(str(WIN_FONTS / ("msjhbd.ttc" if bold else "msjh.ttc")), size)
    # PingFang.ttc: index 0–5 are TC/SC/HK variants; try to pick a Traditional Chinese face
    for i in range(12):
        try:
            f = ImageFont.truetype(PINGFANG, size, index=i)
        except OSError:
            break
        name = " ".join(f.getname())
        if "TC" in name and (("Semibold" in name) if bold else ("Regular" in name)):
            return f
    return ImageFont.truetype(PINGFANG, size, index=0)


def og_image() -> None:
    img = Image.new("RGB", (W, H), BG)

    # Illustration on the right, fading into the background on the left
    art_w = 760
    art = Image.open(ASSETS / "illustrations" / "hero-sers-3d-share.jpg").convert("RGB").resize((art_w, H), Image.LANCZOS)
    mask = Image.new("L", (art_w, H))
    md = ImageDraw.Draw(mask)
    for x in range(art_w):
        md.line([(x, 0), (x, H)], fill=int(255 * min(1, max(0, (x - 60) / 420))))
    img.paste(art, (W - art_w, 0), mask)

    # Soft blue glow behind the title
    glow = Image.new("RGB", (W, H), BG)
    ImageDraw.Draw(glow).ellipse((-200, -160, 520, 420), fill=(14, 40, 90))
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    img = Image.blend(img, glow, 0.35)

    d = ImageDraw.Draw(img)
    x = 72

    d.rounded_rectangle((x, 96, x + 8, 236), radius=4, fill=BLUE)
    d.text((x + 32, 74 if WINDOWS else 92), "KSWang Lab", font=font(SF, 92, weight="Bold"), fill=WHITE)
    d.text((x + 34, 200), "王冠勛 實驗室", font=zh(34, bold=True), fill=GREY)

    d.text((x, 292), "光電感測・奈米材料・高分子界面", font=zh(44, bold=True), fill=WHITE)
    d.text((x, 356), "SERS · Electrochemical sensing · Nanomaterials", font=font(SF, 32, weight="Medium"), fill=GREY)

    tags = ["MXene", "MIP", "COF", "Solid-state batteries"]
    tx, ty = x, 430
    tag_font = font(SF, 24, weight="Semibold")
    for t in tags:
        tw = d.textlength(t, font=tag_font)
        d.rounded_rectangle((tx, ty, tx + tw + 36, ty + 46), radius=23, fill=(28, 34, 50))
        d.text((tx + 18, ty + 9), t, font=tag_font, fill=WHITE)
        tx += tw + 50

    d.text((x, 540), "明志科技大學 材料工程系", font=zh(26), fill=GREY)
    d.text((x, 576), "Ming Chi University of Technology · Materials Engineering", font=font(SF, 22), fill=(130, 136, 150))

    img.save(ASSETS / "og-image.png", optimize=True)


def favicon() -> None:
    size = 256
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, size - 1, size - 1), radius=56, fill=BLUE)
    f = font(SF, 120, weight="Bold")
    text = "KS"
    bbox = d.textbbox((0, 0), text, font=f)
    d.text(((size - (bbox[2] - bbox[0])) / 2 - bbox[0], (size - (bbox[3] - bbox[1])) / 2 - bbox[1]), text, font=f, fill="white")
    img.resize((64, 64), Image.LANCZOS).save(ASSETS / "favicon.png", optimize=True)


if __name__ == "__main__":
    og_image()
    if not WINDOWS:
        favicon()
    print("Wrote", ASSETS / "og-image.png", "" if WINDOWS else f"and {ASSETS / 'favicon.png'}")
