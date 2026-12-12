#!/usr/bin/env python3
import math
import sys
from PIL import Image
from materialyoucolor.hct import Hct
from materialyoucolor.quantize import QuantizeCelebi
from materialyoucolor.score.score import Score

# Allowed scheme types
SCHEMES = [
    "scheme-content",
    "scheme-expressive",
    "scheme-fidelity",
    "scheme-fruit-salad",
    "scheme-monochrome",
    "scheme-neutral",
    "scheme-rainbow",
    "scheme-tonal-spot",
]


def load_pixels(img_path, max_dim=128):
    """Load and resize image to RGB pixel list."""
    try:
        img = Image.open(img_path).convert("RGB")
    except Exception:
        return None
    w, h = img.size
    if max(w, h) > max_dim:
        scale = max_dim / max(w, h)
        img = img.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.Resampling.BICUBIC)
    return list(img.get_flattened_data()) if hasattr(img, "get_flattened_data") else list(img.getdata())


def image_colorfulness(pixels):
    """Hasler and Süsstrunk's colorfulness metric in pure Python."""
    n = len(pixels)
    if n == 0:
        return 0.0
    rg_vals = [abs(r - g) for r, g, b in pixels]
    yb_vals = [abs(0.5 * (r + g) - b) for r, g, b in pixels]
    mean_rg = sum(rg_vals) / n
    mean_yb = sum(yb_vals) / n
    std_rg = math.sqrt(sum((x - mean_rg) ** 2 for x in rg_vals) / n)
    std_yb = math.sqrt(sum((x - mean_yb) ** 2 for x in yb_vals) / n)
    return math.sqrt(std_rg ** 2 + std_yb ** 2) + 0.3 * math.sqrt(mean_rg ** 2 + mean_yb ** 2)


def max_saturation_and_accent(pixels):
    """Return max channel spread and average RGB hex of the top saturated bright pixels."""
    sats = sorted(((max(p) - min(p), p) for p in pixels if max(p) > 40), reverse=True)
    if not sats:
        return 0, None
    max_sat = sats[0][0]
    top = [p for _, p in sats[:50]]
    avg = tuple(sum(c[i] for c in top) // len(top) for i in range(3))
    return max_sat, f"#{avg[0]:02x}{avg[1]:02x}{avg[2]:02x}"


def main():
    args = sys.argv[1:]
    colorfulness_mode = False
    seed_color_mode = False
    if "--colorfulness" in args:
        colorfulness_mode = True
        args.remove("--colorfulness")
    if "--seed-color" in args:
        seed_color_mode = True
        args.remove("--seed-color")

    if not args:
        if not seed_color_mode:
            print("scheme-tonal-spot")
        sys.exit(1 if not seed_color_mode else 0)

    pixels = load_pixels(args[0])
    if pixels is None:
        if not seed_color_mode:
            print("scheme-tonal-spot")
        sys.exit(1 if not seed_color_mode else 0)

    max_sat, accent_hex = max_saturation_and_accent(pixels)

    if seed_color_mode:
        if max_sat >= 35 and accent_hex:
            colors = QuantizeCelebi(pixels, 128)
            top = Score.score(colors)[0]
            if Hct.from_int(top).chroma < 18:
                print(accent_hex)
        return

    colorfulness = image_colorfulness(pixels)
    if colorfulness_mode:
        print(f"{colorfulness}")
    elif max_sat < 28:
        print("scheme-monochrome")
    else:
        print("scheme-tonal-spot")


if __name__ == "__main__":
    main()
