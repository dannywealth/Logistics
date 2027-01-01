"""Print a photo as a two-ink halftone, like the ones in public/art.

python3 scripts/halftone.py public/images/truck.webp public/art/truck.webp ink 860 0.9
Arguments: photo, output, ink or blue, width in pixels, gamma (lower is lighter). Needs Pillow and numpy.
"""
import sys

import numpy as np
from PIL import Image, ImageFilter, ImageOps

INKS = {"ink": (16, 29, 53), "blue": (58, 75, 216)}
ORANGE = (255, 107, 36)
PAPER = np.array((255, 255, 255.0))
CELL = 6  # distance between dots
K = 2  # supersampling

src, out, ink, width, gamma = sys.argv[1:6]
w = int(width)
photo = Image.open(src).convert("RGB")
h = round(photo.height * w / photo.width)
big = photo.resize((w * K, h * K), Image.LANCZOS)

grey = ImageOps.autocontrast(big.convert("L").filter(ImageFilter.UnsharpMask(6, 120, 2)), cutoff=1)
light = (np.asarray(grey) / 255.0) ** float(gamma)
y, x = np.mgrid[0 : h * K, 0 : w * K].astype(np.float32)
p = np.pi / (CELL * K)
screen = (np.cos((x + y) * p) + np.cos((x - y) * p)) / 4 + 0.5
coverage = np.clip((screen * 0.96 + 0.02 - light) * 9 + 0.5, 0, 1)[..., None]

# Orange and yellow parts of the photo print in brand orange.
r, g, b = (np.asarray(c, float) for c in big.filter(ImageFilter.GaussianBlur(CELL * K * 0.5)).split())
top = np.maximum(np.maximum(r, g), b)
spot = (np.clip(((r - b) / (top + 1) - 0.52) * 7, 0, 1) * (r > g * 1.03) * (top > 95))[..., None]
colour = np.array(INKS[ink]) * (1 - spot) + np.array(ORANGE) * spot

print_ = Image.fromarray((colour * coverage + PAPER * (1 - coverage)).astype("uint8")).resize((w, h), Image.BOX)
print_.quantize(16, dither=0).convert("RGB").save(out, lossless=True, quality=90, method=6)
