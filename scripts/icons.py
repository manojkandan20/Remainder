"""Draws the app icons: seven day-dot stickers, today's one biggest. Run: python scripts/icons.py"""
import math
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "assets"
DOTS = ["#F5C52C", "#CC2F2F", "#A66A40", "#2A9A59", "#F2852B", "#EEF3F6"]
S = 4  # supersample


def draw(size, scale, bg=None, mono=None):
    n = size * S
    im = Image.new("RGBA", (n, n), bg or (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c, ring, small, big = n / 2, n * 0.33 * scale, n * 0.095 * scale, n * 0.17 * scale

    def dot(x, y, r, col):
        d.ellipse((x - r, y - r, x + r, y + r), fill=mono or col)

    for k, col in enumerate(DOTS):
        a = math.radians(-90 + 60 * k)
        dot(c + ring * math.cos(a), c + ring * math.sin(a), small, col)
    dot(c, c, big, "#3D7BE6")
    return im.resize((size, size), Image.LANCZOS)


OUT.mkdir(exist_ok=True)
draw(1024, 1.0, "#17233A").convert("RGB").save(OUT / "icon.png")
draw(1024, 0.68).save(OUT / "android-foreground.png")
draw(1024, 0.68, mono="#FFFFFF").save(OUT / "android-monochrome.png")
draw(96, 1.1, mono="#FFFFFF").save(OUT / "notification.png")


def splash():
    """Sits on a light or dark background, so it carries its own dark tile."""
    n = 512
    mask = Image.new("L", (n * S, n * S), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, n * S - 1, n * S - 1), fill=255)
    im = draw(n, 0.9, "#17233A")
    im.putalpha(mask.resize((n, n), Image.LANCZOS))
    im.save(OUT / "splash.png")


splash()
