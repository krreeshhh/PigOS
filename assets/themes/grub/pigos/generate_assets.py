#!/usr/bin/env python3
"""
Asset Generator for PigOS Concept 3 GRUB Theme (Borderless Floating Pills)
Matches PigOS Quickshell Material You monochrome obsidian aesthetic.
"""

import math
import os
import random
from PIL import Image, ImageDraw

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ICONS_DIR = os.path.join(BASE_DIR, "icons")
os.makedirs(ICONS_DIR, exist_ok=True)


def create_9slice(name, size, radius, fill_color, border_color=None, border_width=1):
    w, h = size
    scale = 4
    sw, sh = w * scale, h * scale
    sr = radius * scale
    sbw = border_width * scale

    img = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    if border_color and border_width > 0:
        draw.rounded_rectangle(
            [(sbw // 2, sbw // 2), (sw - 1 - sbw // 2, sh - 1 - sbw // 2)],
            radius=sr,
            fill=fill_color,
            outline=border_color,
            width=sbw,
        )
    else:
        draw.rounded_rectangle([(0, 0), (sw - 1, sh - 1)], radius=sr, fill=fill_color)

    img = img.resize((w, h), Image.Resampling.LANCZOS)
    r = radius
    cw = w - 2 * r
    ch = h - 2 * r

    slices = {
        "nw": img.crop((0, 0, r, r)),
        "n": img.crop((r, 0, r + cw, r)),
        "ne": img.crop((r + cw, 0, w, r)),
        "w": img.crop((0, r, r, r + ch)),
        "c": img.crop((r, r, r + cw, r + ch)),
        "e": img.crop((r + cw, r, w, r + ch)),
        "sw": img.crop((0, r + ch, r, h)),
        "s": img.crop((r, r + ch, r + cw, h)),
        "se": img.crop((r + cw, r + ch, w, h)),
    }
    for part, pimg in slices.items():
        pimg.save(os.path.join(BASE_DIR, f"{name}_{part}.png"), "PNG")


def create_3slice_horizontal(name, size, fill_color, border_color=None, border_width=1):
    w, h = size
    r = h // 2
    scale = 4
    sw, sh = w * scale, h * scale
    sr = r * scale
    sbw = border_width * scale

    img = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    if border_color and border_width > 0:
        draw.rounded_rectangle(
            [(sbw // 2, sbw // 2), (sw - 1 - sbw // 2, sh - 1 - sbw // 2)],
            radius=sr,
            fill=fill_color,
            outline=border_color,
            width=sbw,
        )
    else:
        draw.rounded_rectangle([(0, 0), (sw - 1, sh - 1)], radius=sr, fill=fill_color)

    img = img.resize((w, h), Image.Resampling.LANCZOS)
    cw = w - 2 * r
    slices = {
        "w": img.crop((0, 0, r, h)),
        "c": img.crop((r, 0, r + cw, h)),
        "e": img.crop((r + cw, 0, w, h)),
    }
    for part, pimg in slices.items():
        pimg.save(os.path.join(BASE_DIR, f"{name}_{part}.png"), "PNG")


def create_slim_bar_3slice(name, width, total_h, bar_h, fill_color, border_color=None, border_width=1):
    """Create a 3-slice horizontal bar centered inside transparent vertical padding so GRUB renders a slim pill."""
    scale = 4
    sw, sh = width * scale, total_h * scale
    s_barh = bar_h * scale
    y0 = (sh - s_barh) // 2
    y1 = y0 + s_barh - 1
    sr = s_barh // 2
    sbw = border_width * scale

    img = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    if border_color and border_width > 0:
        draw.rounded_rectangle(
            [(sbw // 2, y0 + sbw // 2), (sw - 1 - sbw // 2, y1 - sbw // 2)],
            radius=sr,
            fill=fill_color,
            outline=border_color,
            width=sbw,
        )
    else:
        draw.rounded_rectangle([(0, y0), (sw - 1, y1)], radius=sr, fill=fill_color)

    img = img.resize((width, total_h), Image.Resampling.LANCZOS)
    r = max(4, bar_h // 2 + 2)
    cw = width - 2 * r
    slices = {
        "w": img.crop((0, 0, r, total_h)),
        "c": img.crop((r, 0, r + cw, total_h)),
        "e": img.crop((r + cw, 0, width, total_h)),
    }
    for part, pimg in slices.items():
        pimg.save(os.path.join(BASE_DIR, f"{name}_{part}.png"), "PNG")


def load_transparent_pigos_logo(size_px):
    """Load the official PigOS pixel logo with transparent background (cropping empty margins)."""
    candidates = [
        os.path.abspath(os.path.join(BASE_DIR, "..", "..", "..", "..", "ISO", "calamares", "branding", "pigos", "logo-clean.png")),
        os.path.abspath(os.path.join(BASE_DIR, "..", "..", "..", "logos", "pigos-icon.png")),
    ]
    for path in candidates:
        if os.path.isfile(path):
            im = Image.open(path).convert("RGBA")
            # Strip dark solid background if using pigos-icon.png
            px = im.load()
            w, h = im.size
            for y in range(h):
                for x in range(w):
                    r, g, b, a = px[x, y]
                    if a > 0 and r < 35 and g < 35 and b < 35:
                        px[x, y] = (0, 0, 0, 0)
            bbox = im.getbbox()
            if bbox:
                im = im.crop(bbox)
            # Pad slightly into a square before resizing
            side = max(im.size)
            sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
            sq.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
            return sq.resize((size_px, size_px), Image.Resampling.NEAREST)
    return draw_pig_emblem(size_px, color=(238, 234, 234, 255), stroke=4)


def draw_pig_emblem(size_px, color=(238, 234, 234, 255), stroke=4):
    """Draw a clean vector geometric line-art PigOS emblem (4x supersampled)."""
    s = size_px * 4
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    w = stroke * 4

    def p(x, y):
        return (int(x * s), int(y * s))

    # Outer head polygon
    head = [
        p(0.24, 0.28),
        p(0.14, 0.14),  # left ear tip
        p(0.35, 0.20),
        p(0.65, 0.20),
        p(0.86, 0.14),  # right ear tip
        p(0.76, 0.28),
        p(0.83, 0.50),
        p(0.74, 0.78),
        p(0.58, 0.86),
        p(0.42, 0.86),
        p(0.26, 0.78),
        p(0.17, 0.50),
    ]
    d.line(head + [head[0]], fill=color, width=w, joint="curve")

    # Inner ear facets
    d.line([p(0.22, 0.27), p(0.20, 0.20), p(0.31, 0.23)], fill=color, width=max(2, w // 2))
    d.line([p(0.78, 0.27), p(0.80, 0.20), p(0.69, 0.23)], fill=color, width=max(2, w // 2))

    # Angry/sharp geometric eyes
    d.polygon([p(0.30, 0.43), p(0.41, 0.47), p(0.35, 0.51)], fill=color)
    d.polygon([p(0.70, 0.43), p(0.59, 0.47), p(0.65, 0.51)], fill=color)

    # Snout rounded rect + nostrils
    snout_box = [p(0.36, 0.56), p(0.64, 0.76)]
    d.rounded_rectangle(snout_box, radius=int(0.08 * s), outline=color, width=w)
    d.ellipse([p(0.42, 0.62), p(0.47, 0.70)], fill=color)
    d.ellipse([p(0.53, 0.62), p(0.58, 0.70)], fill=color)

    return img.resize((size_px, size_px), Image.Resampling.LANCZOS)


def draw_icon_settings(size_px=20, color=(203, 197, 202, 255)):
    s = size_px * 4
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    w = 6
    # Three minimal sliders/toggles icon
    for idx, (y, kx) in enumerate([(0.28, 0.36), (0.50, 0.66), (0.72, 0.44)]):
        yy = int(y * s)
        d.line([(int(0.18 * s), yy), (int(0.82 * s), yy)], fill=color, width=w)
        cx = int(kx * s)
        r = int(0.08 * s)
        d.ellipse([(cx - r, yy - r), (cx + r, yy + r)], fill=(28, 27, 28, 255), outline=color, width=w)
    return img.resize((size_px, size_px), Image.Resampling.LANCZOS)


def draw_icon_uefi(size_px=20, color=(203, 197, 202, 255)):
    s = size_px * 4
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    w = 6
    # Minimal chip / firmware square with pins
    d.rounded_rectangle(
        [(int(0.26 * s), int(0.26 * s)), (int(0.74 * s), int(0.74 * s))],
        radius=int(0.10 * s),
        outline=color,
        width=w,
    )
    d.rounded_rectangle(
        [(int(0.40 * s), int(0.40 * s)), (int(0.60 * s), int(0.60 * s))],
        radius=int(0.04 * s),
        fill=color,
    )
    for pos in (0.38, 0.62):
        pp = int(pos * s)
        d.line([(pp, int(0.14 * s)), (pp, int(0.26 * s))], fill=color, width=w)
        d.line([(pp, int(0.74 * s)), (pp, int(0.86 * s))], fill=color, width=w)
        d.line([(int(0.14 * s), pp), (int(0.26 * s), pp)], fill=color, width=w)
        d.line([(int(0.74 * s), pp), (int(0.86 * s), pp)], fill=color, width=w)
    return img.resize((size_px, size_px), Image.Resampling.LANCZOS)


def generate_background():
    """Concept 3: Deep matte #141313 obsidian with subtle radial center glow & faint bottom low-poly facets."""
    w, h = 1920, 1080
    img = Image.new("RGB", (w, h), (18, 17, 17))
    px = img.load()

    cx, cy = w * 0.5, h * 0.42
    max_d = math.hypot(w * 0.65, h * 0.65)
    for y in range(h):
        dy = y - cy
        for x in range(w):
            d = math.hypot(x - cx, dy) / max_d
            t = max(0.0, 1.0 - d)
            t = t * t
            base = int(17 + t * 14)  # 17..31 matte charcoal
            px[x, y] = (base, max(0, base - 1), max(0, base - 1))

    draw = ImageDraw.Draw(img, "RGBA")
    # Faint low-poly geometric facets along bottom 16% matching Concept 3
    rng = random.Random(42)
    cols = 10
    rows = 3
    pts = []
    for r in range(rows + 1):
        row_pts = []
        base_y = int(h * (0.84 + 0.16 * (r / rows)))
        for c in range(cols + 1):
            base_x = int(w * (c / cols))
            jx = 0 if c in (0, cols) else rng.randint(-55, 55)
            jy = 0 if r == rows else rng.randint(-22, 22)
            row_pts.append((base_x + jx, base_y + jy))
        pts.append(row_pts)

    for r in range(rows):
        for c in range(cols):
            p00 = pts[r][c]
            p10 = pts[r][c + 1]
            p01 = pts[r + 1][c]
            p11 = pts[r + 1][c + 1]
            fade = (r + 1) / rows
            for tri in ((p00, p10, p11), (p00, p11, p01)):
                shade = rng.randint(20, 34)
                alpha = int(55 * fade)
                draw.polygon(tri, fill=(shade, shade - 1, shade - 1, alpha))

    img.save(os.path.join(BASE_DIR, "background.png"), "PNG")
    print("Generated Concept 3 background.png")


def generate_all():
    print("Generating Concept 3 PigOS GRUB theme assets...")
    generate_background()

    # Official PigOS pixel logo with transparent background for top header
    load_transparent_pigos_logo(84).save(
        os.path.join(BASE_DIR, "logo.png"), "PNG"
    )

    # 20x20 menu icons
    load_transparent_pigos_logo(20).save(
        os.path.join(ICONS_DIR, "pigos.png"), "PNG"
    )
    draw_icon_settings(20, color=(203, 197, 202, 255)).save(
        os.path.join(ICONS_DIR, "advanced.png"), "PNG"
    )
    uefi_icon = draw_icon_uefi(20, color=(203, 197, 202, 255))
    uefi_icon.save(os.path.join(ICONS_DIR, "uefi-firmware.png"), "PNG")
    uefi_icon.save(os.path.join(ICONS_DIR, "uefi.png"), "PNG")
    load_transparent_pigos_logo(20).save(
        os.path.join(ICONS_DIR, "linux.png"), "PNG"
    )
    load_transparent_pigos_logo(20).save(
        os.path.join(ICONS_DIR, "gnu-linux.png"), "PNG"
    )
    draw_icon_settings(20, color=(203, 197, 202, 255)).save(
        os.path.join(ICONS_DIR, "default.png"), "PNG"
    )

    # Terminal box
    create_9slice(
        name="terminal_box",
        size=(44, 44),
        radius=14,
        fill_color=(20, 19, 19, 240),
        border_color=(73, 70, 74, 210),
        border_width=1,
    )

    # Sleek 6px monochrome pill progress bar inside 22px height so GRUB doesn't stretch it
    create_slim_bar_3slice(
        name="progress_bar",
        width=40,
        total_h=22,
        bar_h=6,
        fill_color=(28, 27, 28, 225),
        border_color=(64, 61, 65, 210),
        border_width=1,
    )
    create_slim_bar_3slice(
        name="progress_highlight",
        width=40,
        total_h=22,
        bar_h=6,
        fill_color=(230, 225, 225, 250),
        border_color=None,
        border_width=0,
    )
    print("Concept 3 GRUB assets complete!")


if __name__ == "__main__":
    generate_all()
