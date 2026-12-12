"""Make a Mysteries of the Sky YouTube thumbnail: one graded real image plus 1-3 bold words.

    python3 scripts/mysteries-thumbnail.py <image> <out.png> "<WORDS>" [focus-x focus-y zoom] [--accent "<word>"] [--note "<text>"]

The image is cropped to 16:9 so the focus point (0-1 fractions, zoom >= 1) sits on the right,
graded into the channel's dusk palette (night, plum, wine, coral, cream) while
keeping some of its own colour, vignetted, and captioned with large white words
on the left third. An --accent word is drawn in chartreuse (#ddf65e), the channel's
measurement accent. --note adds a small corner label (e.g. "artist's impression"). The layout is the same every week so the series reads at a glance.
"""
from pathlib import Path
import sys

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

W, H = 1280, 720
STOPS = [(0.0, (4, 4, 17)), (0.25, (46, 29, 45)), (0.5, (99, 55, 74)), (0.72, (196, 109, 101)), (1.0, (255, 241, 234))]
LIME = (221, 246, 94)
FONTS = [Path("/System/Library/Fonts/Supplemental/Futura.ttc"), Path("/System/Library/Fonts/Avenir Next.ttc")]


def palette_lut():
    lut = []
    for ch in range(3):
        for v in range(256):
            x = v / 255
            for (a, ca), (b, cb) in zip(STOPS, STOPS[1:]):
                if a <= x <= b:
                    k = (x - a) / (b - a)
                    lut.append(round(ca[ch] + (cb[ch] - ca[ch]) * k))
                    break
    return lut


def crop(img, fx, fy, zoom):
    iw, ih = img.size
    cw = min(iw, ih * W / H) / zoom
    ch = cw * H / W
    x0 = min(max(fx * iw - cw * 0.68, 0), iw - cw)
    y0 = min(max(fy * ih - ch / 2, 0), ih - ch)
    return img.crop((round(x0), round(y0), round(x0 + cw), round(y0 + ch))).resize((W, H), Image.LANCZOS)


def heavy(size):
    for path in FONTS:
        if path.exists():
            # Futura.ttc index 2 is Condensed ExtraBold; Avenir Next index 8 is Heavy.
            return ImageFont.truetype(str(path), size, index=2 if "Futura" in path.name else 8)
    return ImageFont.load_default()


def main(argv):
    opts = {}
    for flag in ("--accent", "--note"):
        if flag in argv:
            i = argv.index(flag)
            opts[flag] = argv[i + 1]
            argv = argv[:i] + argv[i + 2:]
    accent = opts.get("--accent", "").upper() or None
    src, out, words = argv[:3]
    fx, fy, zoom = (float(v) for v in (argv[3:6] + ["0.5", "0.5", "1"][len(argv[3:6]):]))
    img = crop(ImageOps.exif_transpose(Image.open(src)).convert("RGB"), fx, fy, zoom)
    lum = ImageOps.autocontrast(img.convert("L"), cutoff=1).point(lambda v: int(255 * (v / 255) ** 0.8))
    graded = Image.merge("RGB", [lum] * 3).point(palette_lut())
    img = Image.blend(graded, ImageEnhance.Color(img).enhance(1.4), 0.4)
    img = ImageEnhance.Contrast(img).enhance(1.12)
    # Vignette, plus a darker left third for the words.
    mask = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse((-W * 0.15, -H * 0.25, W * 1.15, H * 1.25), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(120))
    img = Image.composite(img, Image.new("RGB", (W, H), STOPS[0][1]), mask)
    shade = Image.linear_gradient("L").rotate(90).resize((W, H)).point(lambda v: int(max(0, v - 110) * 1.6))
    img = Image.composite(Image.new("RGB", (W, H), STOPS[0][1]), img, shade)
    # Words: up to three lines, as large as fits the left 46%.
    lines = words.upper().split("|") if "|" in words else words.upper().split()
    size = 170
    while size > 60:
        f = heavy(size)
        if all(ImageDraw.Draw(img).textlength(t, font=f) <= W * 0.46 for t in lines) and len(lines) * size * 0.98 <= H * 0.62:
            break
        size -= 6
    f = heavy(size)
    layer = Image.new("RGBA", (W, H))
    d = ImageDraw.Draw(layer)
    y = (H - len(lines) * size * 0.98) / 2 + size * 0.08
    for t in lines:
        d.text((64, y), t, font=f, fill=(LIME if accent and t == accent else (255, 248, 242)) + (255,))
        y += size * 0.98
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    shadow.putalpha(layer.getchannel("A").filter(ImageFilter.GaussianBlur(14)).point(lambda v: int(v * 0.8)))
    img = img.convert("RGBA")
    img.alpha_composite(shadow)
    img.alpha_composite(layer)
    kick = ImageFont.truetype(str(FONTS[1]), 22, index=5) if FONTS[1].exists() else ImageFont.load_default()
    ImageDraw.Draw(img).text((68, H - 58), "M Y S T E R I E S   O F   T H E   S K Y", font=kick, fill=(255, 241, 234, 170))
    if "--note" in opts:
        ImageDraw.Draw(img).text((W - 32, H - 40), opts["--note"], font=kick, fill=(255, 241, 234, 150), anchor="rm")
    img.convert("RGB").save(out)
    print(out)


if __name__ == "__main__":
    main(sys.argv[1:])
