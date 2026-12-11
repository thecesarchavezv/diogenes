"""Animated reel-style captions for the Diógenes video (Pillow -> raw RGBA frames)."""
import math, random, sys, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter

import os
S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # video-reel/
W, H, FPS = 576, 1008, 24
DUR = 20.04
NFRAMES = 481
SS = 2  # supersampling for sprites

F = {
    "fredoka": f"{S}/fonts/fredoka-latin-700.ttf",
    "luckiest": f"{S}/fonts/luckiest-guy-latin-400.ttf",
    "bangers": f"{S}/fonts/bangers-latin-400.ttf",
    "chewy": f"{S}/fonts/chewy-latin-400.ttf",
    "lilita": f"{S}/fonts/lilita-one-latin-400.ttf",
}

NAVY = (28, 30, 74)
BROWN = (70, 32, 8)
WHITE = (255, 255, 255)
GOLD = ((255, 226, 92), (255, 140, 26))
PINK = (255, 82, 160)
CYAN = (40, 210, 255)
YELLOW = (255, 214, 0)
ORANGE = (255, 140, 30)
LIME = (140, 230, 60)
PURPLE = (170, 100, 255)
RAINBOW = [(255, 70, 90), (255, 150, 30), (255, 214, 0), (90, 210, 80), (40, 180, 255), (170, 100, 255)]

STYLES = {
    "main":  dict(font="fredoka", size=64, fill=WHITE, outer=NAVY, ow=8, inner=None),
    "hero":  dict(font="luckiest", size=118, fill=GOLD, outer=BROWN, ow=10, inner=WHITE, iw=5),
    "pop":   dict(font="bangers", size=104, fill=PINK, outer=NAVY, ow=9, inner=WHITE, iw=4),
    "fun":   dict(font="chewy", size=84, fill=ORANGE, outer=NAVY, ow=8, inner=WHITE, iw=3),
    "cta":   dict(font="lilita", size=84, fill=CYAN, outer=NAVY, ow=8, inner=WHITE, iw=3),
    "yel":   dict(font="luckiest", size=88, fill=((255, 240, 90), (255, 190, 0)), outer=BROWN, ow=9, inner=WHITE, iw=4),
    "rainbow": dict(font="luckiest", size=90, fill="rainbow", outer=NAVY, ow=9, inner=WHITE, iw=4),
    "incr":  dict(font="bangers", size=120, fill=((255, 245, 120), (255, 80, 140)), outer=NAVY, ow=10, inner=WHITE, iw=5),
}


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def render_word(text, st, scale=1.0):
    font = ImageFont.truetype(F[st["font"]], int(st["size"] * scale * SS))
    ow = int(st["ow"] * scale * SS)
    pad = ow + 14 * SS
    bb = font.getbbox(text)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    w, h = tw + 2 * pad, th + 2 * pad
    ox, oy = pad - bb[0], pad - bb[1]
    img = Image.new("RGBA", (w, h + 8 * SS), (0, 0, 0, 0))

    # drop shadow
    sh = Image.new("L", img.size, 0)
    ImageDraw.Draw(sh).text((ox, oy + 6 * SS), text, font=font, fill=255, stroke_width=ow, stroke_fill=255)
    sh = sh.filter(ImageFilter.GaussianBlur(3 * SS))
    shadow = Image.new("RGBA", img.size, (0, 0, 0, 255))
    shadow.putalpha(sh.point(lambda v: int(v * 0.45)))
    img.alpha_composite(shadow)

    d = ImageDraw.Draw(img)
    d.text((ox, oy), text, font=font, fill=st["outer"], stroke_width=ow, stroke_fill=st["outer"])
    if st.get("inner"):
        iw = int(st["iw"] * scale * SS)
        d.text((ox, oy), text, font=font, fill=st["inner"], stroke_width=iw, stroke_fill=st["inner"])

    # fill (solid, vertical gradient, or per-letter rainbow)
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).text((ox, oy), text, font=font, fill=255)
    fill = st["fill"]
    if fill == "rainbow":
        x = ox
        for i, ch in enumerate(text):
            col = RAINBOW[i % len(RAINBOW)]
            d.text((x, oy), ch, font=font, fill=col)
            x += font.getlength(ch)
    else:
        if isinstance(fill[0], tuple):
            grad = Image.new("RGBA", img.size)
            gd = ImageDraw.Draw(grad)
            top, bot = oy + bb[1], oy + bb[3]
            for y in range(img.size[1]):
                t = min(1, max(0, (y - top) / max(1, bot - top)))
                gd.line([(0, y), (img.size[0], y)], fill=lerp(fill[0], fill[1], t) + (255,))
        else:
            grad = Image.new("RGBA", img.size, fill + (255,))
        img.paste(grad, (0, 0), mask)
        # glossy highlight on top third
        hl = Image.new("L", img.size, 0)
        hd = ImageDraw.Draw(hl)
        hd.rectangle([0, 0, img.size[0], oy + bb[1] + th * 0.38], fill=70)
        hl = Image.composite(hl, Image.new("L", img.size, 0), mask)
        img.alpha_composite(Image.merge("RGBA", (Image.new("L", img.size, 255),) * 3 + (hl,)))
    return img, tw / SS


def ease_out_back(p, c=2.4):
    p -= 1
    return 1 + (c + 1) * p ** 3 + c * p ** 2


def ease_out_elastic(p):
    if p <= 0:
        return 0
    if p >= 1:
        return 1
    return 2 ** (-9 * p) * math.sin((p * 10 - 0.75) * (2 * math.pi) / 3) + 1


def ease_out_cubic(p):
    return 1 - (1 - p) ** 3


# ---------------------------------------------------------------- timeline
# group: (start, end, entrance, lines); token: (text, style, t_offset, deco)
# group: (start, end, entrance, lines); token: (text, style, ABS_TIME, deco) -> converted to offsets
GA = [
    (0.22, 0.70, "pop",   [[("¡HOLA!", "pop", 0.24, "sparkle")]]),
    (0.70, 2.52, "slide", [[("pequeños", "fun", 0.70, None)],
                           [("EXPLORADORES", "cta", 1.12, "swoosh")]]),
    (2.52, 3.86, "drop",  [[("Soy", "main", 2.54, None)],
                           [("DIÓGENES", "hero", 2.80, "hero")]]),
    (3.86, 5.72, "pop",   [[("¿Les", "main", 3.86, None), ("gustan", "main", 4.15, None)],
                           [("las", "main", 4.38, None), ("aventuras?", "fun", 4.58, None)]]),
    (5.72, 7.32, "spin",  [[("¡A", "main", 5.74, None), ("mí", "main", 5.86, None), ("me", "main", 6.02, None)],
                           [("ENCANTAN!", "pop", 6.20, "sparkle")]]),
    (7.32, 8.96, "slide", [[("Un", "main", 7.34, None), ("día", "main", 7.52, None), ("conocí", "main", 7.75, None)],
                           [("a", "main", 8.14, None), ("una", "main", 8.24, None), ("niña", "fun", 8.45, None)]]),
    (8.96, 10.80, "pop",  [[("con", "main", 8.98, None), ("unas", "main", 9.15, None)],
                           [("BOTAS", "yel", 9.40, None)], [("AMARILLAS", "yel", 9.78, "swoosh")]]),
    (10.80, 12.92, "drop", [[("y", "main", 10.82, None), ("pasó", "main", 10.95, None), ("algo", "main", 11.18, None)],
                            [("¡INCREÍBLE!", "incr", 11.45, "burst")]]),
    (12.92, 14.60, "pop",  [[("¿Quieren", "main", 12.94, None)], [("DESCUBRIRLO?", "cta", 13.28, None)]]),
    (14.60, 15.82, "slide", [[("Busquen", "main", 14.62, None), ("mis", "main", 14.98, None)],
                             [("AVENTURAS", "fun", 15.22, "sparkle")]]),
    (15.82, 17.30, "spin", [[("en", "main", 15.84, None), ("libros", "main", 15.98, None), ("para", "main", 16.40, None)],
                            [("COLOREAR", "rainbow", 16.58, "swoosh")]]),
    (17.30, 18.66, "drop", [[("y", "main", 17.32, None), ("en", "main", 17.44, None)],
                            [("EBOOK", "hero", 17.58, "sparkle")]]),
    (18.66, 20.04, "pop",  [[("¡NOS", "pop", 18.68, None), ("VEMOS", "pop", 18.88, None)],
                            [("PRONTO!", "yel", 19.18, "sparkle")]]),
]
G = [(gs, ge, ent, [[(t, st, ab - gs, d) for (t, st, ab, d) in line] for line in lines]) for (gs, ge, ent, lines) in GA]

MAXW = 500
BLOCK_CY = 750
LINE_GAP = 4
random.seed(7)

sprites = []  # dicts
decos = []
for gi, (gs, ge, ent, lines) in enumerate(G):
    rendered = []
    for line in lines:
        toks = []
        for (txt, sty, off, deco) in line:
            img, tw = render_word(txt, STYLES[sty])
            toks.append([txt, sty, off, deco, img, tw])
        rendered.append(toks)
    # fit lines into MAXW
    for toks in rendered:
        space = 14
        width = sum(t[5] for t in toks) + space * (len(toks) - 1)
        if width > MAXW:
            k = MAXW / width
            for t in toks:
                t[4], t[5] = render_word(t[0], STYLES[t[1]], k)
    heights = []
    for toks in rendered:
        heights.append(max(STYLES[t[1]]["size"] for t in toks) * min(1, MAXW / max(1, sum(t[5] for t in toks) + 14 * (len(toks) - 1))) * 1.02)
    total = sum(heights) + LINE_GAP * (len(heights) - 1)
    y = BLOCK_CY - total / 2
    for li, toks in enumerate(rendered):
        space = 14
        width = sum(t[5] for t in toks) + space * (len(toks) - 1)
        x = W / 2 - width / 2
        cy = y + heights[li] / 2
        for ti, (txt, sty, off, deco, img, tw) in enumerate(toks):
            cx = x + tw / 2
            side = -1 if (li + ti + gi) % 2 == 0 else 1
            sp = dict(img=img, cx=cx, cy=cy, t0=gs + off, t1=ge, ent=ent, side=side,
                      tilt=random.uniform(-3, 3) if sty in ("hero", "incr") else random.uniform(-6, 6) if sty != "main" else random.uniform(-3, 3),
                      phase=random.uniform(0, 6.28), hero=sty in ("hero", "incr"), w=tw, h=heights[li])
            sprites.append(sp)
            if deco:
                decos.append(dict(kind=deco, sp=sp))
            x += tw + space
        y += heights[li] + LINE_GAP

# sparkle seeds
for d in decos:
    sp = d["sp"]
    n = 7 if d["kind"] in ("hero", "burst") else 4
    d["sparks"] = [(random.uniform(-0.65, 0.65) * sp["w"] + sp["cx"],
                    sp["cy"] + random.choice([-1, 1]) * random.uniform(0.55, 1.0) * sp["h"],
                    random.uniform(0.0, 0.9), random.uniform(12, 22),
                    random.choice([WHITE, (255, 236, 120), (255, 180, 220), (160, 240, 255)]))
                   for _ in range(n)]


def star(draw, x, y, r, col, a, rot=0):
    pts = []
    for i in range(8):
        ang = rot + i * math.pi / 4
        rr = r if i % 2 == 0 else r * 0.28
        pts.append((x + rr * math.cos(ang), y + rr * math.sin(ang)))
    draw.polygon(pts, fill=col + (int(255 * a),))


def burst(size, rot):
    img = Image.new("RGBA", (size * 2, size * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    pts = []
    n = 14
    for i in range(n * 2):
        ang = rot + i * math.pi / n
        r = size if i % 2 == 0 else size * 0.68
        pts.append((size + r * math.cos(ang), size + r * 0.62 * math.sin(ang)))
    d.polygon(pts, fill=(255, 220, 40, 235), outline=(255, 120, 30, 255), width=6)
    pts2 = [(size + (p[0] - size) * 0.8, size + (p[1] - size) * 0.8) for p in pts]
    d.polygon(pts2, fill=(255, 245, 160, 200))
    return img


def sprite_state(sp, t):
    """returns (scale, angle, dx, dy, alpha) or None"""
    if t < sp["t0"] or t > sp["t1"]:
        return None
    a = t - sp["t0"]
    ent_d = 0.32
    p = min(1, a / ent_d)
    s, ang, dx, dy, al = 1.0, 0.0, 0.0, 0.0, 1.0
    e = sp["ent"]
    if e == "pop":
        s = max(0.01, ease_out_back(p, 2.8)) if p < 1 else 1
    elif e == "slide":
        dx = sp["side"] * 340 * (1 - ease_out_back(p, 1.8))
        ang = sp["side"] * 18 * (1 - ease_out_cubic(p))
    elif e == "drop":
        dy = -260 * (1 - ease_out_elastic(p))
        s = 0.6 + 0.4 * ease_out_cubic(p)
    elif e == "spin":
        s = max(0.01, ease_out_back(p, 2.0))
        ang = -sp["side"] * 120 * (1 - ease_out_cubic(p))
    if sp["hero"]:
        s *= 1.0 + 0.04 * math.sin(2 * math.pi * 2.2 * a)
        ang += 4 * math.sin(2 * math.pi * 1.6 * a + sp["phase"])
    al = min(1, a / 0.08)
    # idle float
    dy += 3 * math.sin(2 * math.pi * 1.3 * t + sp["phase"])
    ang += sp["tilt"] * min(1, p * 1.5) + 1.5 * math.sin(2 * math.pi * 0.9 * t + sp["phase"])
    # exit
    ex = 0.12
    q = (t - (sp["t1"] - ex)) / ex
    if q > 0:
        q = min(1, q)
        s *= 1 + 0.35 * q
        al *= 1 - q
        dy -= 40 * q
    return s, ang, dx, dy, al


def paste_sprite(canvas, sp, st):
    s, ang, dx, dy, al = st
    img = sp["img"]
    w, h = img.size
    nw, nh = max(1, int(w * s / SS)), max(1, int(h * s / SS))
    im = img.resize((nw, nh), Image.LANCZOS)
    if abs(ang) > 0.2:
        im = im.rotate(ang, resample=Image.BICUBIC, expand=True)
    if al < 1:
        a = im.getchannel("A").point(lambda v: int(v * al))
        im.putalpha(a)
    x = int(sp["cx"] + dx - im.size[0] / 2)
    y = int(sp["cy"] + dy - im.size[1] / 2)
    canvas.alpha_composite(im, (x, y)) if 0 <= x and 0 <= y and x + im.size[0] <= W and y + im.size[1] <= H else safe_paste(canvas, im, x, y)


def safe_paste(canvas, im, x, y):
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    layer.paste(im, (x, y), im)
    canvas.alpha_composite(layer)


def draw_swoosh(canvas, sp, t, col=(255, 200, 0)):
    a = t - sp["t0"] - 0.25
    if a < 0 or t > sp["t1"]:
        return
    p = ease_out_cubic(min(1, a / 0.35))
    fade = 1.0
    q = (t - (sp["t1"] - 0.16)) / 0.16
    if q > 0:
        fade = 1 - min(1, q)
    layer = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    x0 = sp["cx"] - sp["w"] * 0.55
    x1 = sp["cx"] + sp["w"] * 0.55
    yb = sp["cy"] + sp["h"] * 0.52
    n = 60
    for i in range(int(n * p)):
        u = i / n
        x = x0 + (x1 - x0) * u
        y = yb + 10 * math.sin(math.pi * u) - 14 * u
        r = (3 + 7 * math.sin(math.pi * min(1, u * 1.1))) * SS
        d.ellipse([(x * SS - r - 2 * SS, y * SS - r - 2 * SS), (x * SS + r + 2 * SS, y * SS + r + 2 * SS)], fill=NAVY + (int(255 * fade),))
    for i in range(int(n * p)):
        u = i / n
        x = x0 + (x1 - x0) * u
        y = yb + 10 * math.sin(math.pi * u) - 14 * u
        r = (3 + 7 * math.sin(math.pi * min(1, u * 1.1))) * SS
        d.ellipse([(x * SS - r, y * SS - r), (x * SS + r, y * SS + r)], fill=col + (int(255 * fade),))
    canvas.alpha_composite(layer.resize((W, H), Image.LANCZOS))


def draw_sparks(canvas, d, t):
    sp = d["sp"]
    if t > sp["t1"]:
        return
    dr = ImageDraw.Draw(canvas)
    for (x, y, delay, r, col) in d["sparks"]:
        a = t - sp["t0"] - 0.15 - delay
        if a < 0:
            continue
        cyc = (a % 0.9) / 0.9
        k = math.sin(math.pi * cyc)
        star(dr, x, y, r * k, col, min(1, k * 1.4), rot=a * 3)


def frame(t):
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    # burst behind
    for d in decos:
        if d["kind"] == "burst":
            sp = d["sp"]
            st = sprite_state(sp, t)
            if st:
                s, _, dx, dy, al = st
                size = int(sp["w"] * 0.62 * s)
                if size > 4:
                    b = burst(size, (t - sp["t0"]) * 0.8)
                    if al < 1:
                        b.putalpha(b.getchannel("A").point(lambda v: int(v * al)))
                    safe_paste(canvas, b, int(sp["cx"] + dx - size), int(sp["cy"] + dy - size))
    for d in decos:
        if d["kind"] in ("swoosh", "hero"):
            col = (255, 200, 0) if d["kind"] == "hero" else (255, 90, 170)
            draw_swoosh(canvas, d["sp"], t, col)
    for sp in sprites:
        st = sprite_state(sp, t)
        if st:
            paste_sprite(canvas, sp, st)
    for d in decos:
        if d["kind"] in ("sparkle", "hero", "burst"):
            draw_sparks(canvas, d, t)
    return canvas


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "preview":
        for t in map(float, sys.argv[2:]):
            frame(t).save(f"{S}/work/prev_{t:05.2f}.png")
        sys.exit()
    out = sys.stdout.buffer
    for i in range(NFRAMES):
        out.write(frame(i / FPS).tobytes())
