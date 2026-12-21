#!/usr/bin/env python3
"""Frame raw screenshots into polished README images: gradient backdrop, window bar, rounded corners, soft shadow.
Usage: frame-shots.py INPUT OUTPUT.png   (needs Pillow)"""
import sys
from PIL import Image, ImageDraw, ImageFilter

def frame(src, dst, maxw=1920):
    im = Image.open(src).convert('RGB')
    w, h = im.size
    pad = 56 if w >= 1000 else 40
    bar = 34 if w >= 500 else 0
    S = 2  # supersample for smooth edges
    W, H = w + 2 * pad, h + bar + 2 * pad
    gw, gh = 96, 54  # tiny gradient, enlarged smoothly
    g = Image.new('RGB', (gw, gh))
    px = g.load()
    c1, c2, c3 = (30, 27, 75), (67, 56, 202), (168, 85, 247)
    for y in range(gh):
        for x in range(gw):
            t = x / gw * 0.55 + y / gh * 0.45
            if t < .5:
                k = t / .5; a, b = c1, c2
            else:
                k = (t - .5) / .5; a, b = c2, c3
            px[x, y] = tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3))
    bg = g.resize((W, H), Image.BICUBIC)
    # soft light glow top-left
    glow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse((-W // 4, -H // 2, W // 2, H // 2), fill=(255, 255, 255, 38))
    bg = Image.alpha_composite(bg.convert('RGBA'), glow.filter(ImageFilter.GaussianBlur(max(W, H) // 8)))
    # shadow
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((pad, pad + 14, pad + w, pad + bar + h + 14), 16, fill=(10, 8, 40, 150))
    bg = Image.alpha_composite(bg, sh.filter(ImageFilter.GaussianBlur(22)))
    # window (bar + shot) with rounded mask
    win = Image.new('RGBA', (w, h + bar), (255, 255, 255, 255))
    if bar:
        d = ImageDraw.Draw(win)
        d.rectangle((0, 0, w, bar), fill=(243, 244, 248, 255))
        d.line((0, bar - 1, w, bar - 1), fill=(222, 224, 232, 255))
        for i, col in enumerate(((255, 95, 87), (254, 188, 46), (40, 200, 64))):
            cx = 18 + i * 20
            d.ellipse((cx - 6, bar // 2 - 6, cx + 6, bar // 2 + 6), fill=col + (255,))
    win.paste(im, (0, bar))
    m = Image.new('L', (w * S, (h + bar) * S), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w * S - 1, (h + bar) * S - 1), 14 * S, fill=255)
    win.putalpha(m.resize((w, h + bar), Image.LANCZOS))
    bg.alpha_composite(win, (pad, pad))
    out = bg.convert('RGB')
    if out.width > maxw:
        out = out.resize((maxw, round(out.height * maxw / out.width)), Image.LANCZOS)
    out.save(dst, optimize=True)

if __name__ == '__main__':
    frame(sys.argv[1], sys.argv[2])
