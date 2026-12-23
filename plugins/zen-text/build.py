# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools", "brotli"]
# ///
"""Zen の仮名・約物・欧文を、Noto Sans JP と同じ送り幅で並べる小さなフォントを作る（クラやん 2026-12-24）。

  uv run plugins/zen-text/build.py        → plugins/zen-text/zen-text.js を書く（Google Fonts から TTF を取る）
  そのあと python scripts/build_apps.py   → 記事エディターと Editorial Studio に埋まる

なぜ要るか：Noto の副題・見出しは palt（仮名と約物だけを1字ずつ詰める機能）で組んでいるが、Zen Kaku には palt が無い。
全部の字を同じ量だけ詰めて行の長さを合わせると、漢字と欧文が詰まりすぎ、句読点が空く。CSS では字の種類ごとに字間を変えられない。

作り方：Noto の仮名・約物・欧文だけを抜き出し（送り幅・palt・kern はそのまま）、仮名と約物の形を Zen に差し替える。
Zen は見た目の大きさをそろえるため SIZE 倍で使う（漢字は @font-face の size-adjust）。漢字の送り幅が増える分は
記事側の letter-spacing で引くので、引かれる分（SIZE-1）をここの全部の字の送り幅に足しておく。
"""
import base64, io, json, os, re, urllib.request
from fontTools import subset
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
# 太さごとの大きさ。記事エディターの ZEN_SIZE と同じ値（test.cjs が比べる）
SIZE = {400: 1.05, 500: 1.044, 700: 1.04, 900: 1.036}
LATIN = [*range(0x20, 0x7F), *range(0xA0, 0x100), 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x2190, 0x2191, 0x2192, 0x2193, 0x2212]
KANA = [*range(0x3000, 0x3004), *range(0x3005, 0x3020), *range(0x3041, 0x3097), *range(0x3099, 0x3100), *range(0xFF01, 0xFF5F)]


def fetch(family, weight):
    css = urllib.request.urlopen(f"https://fonts.googleapis.com/css2?family={family.replace(' ', '+')}:wght@{weight}").read().decode()
    url = re.search(r"url\((https://fonts\.gstatic\.com/[^)]+\.ttf)\)", css)[1]
    return TTFont(io.BytesIO(urllib.request.urlopen(url).read())), url


def bounds(glyphs, name):
    pen = BoundsPen(glyphs)
    glyphs[name].draw(pen)
    return pen.bounds


def make(weight):
    noto, noto_url = fetch("Noto Sans JP", weight)
    zen, zen_url = fetch("Zen Kaku Gothic New", weight)
    have = noto.getBestCmap()
    opt = subset.Options(layout_features=["palt", "halt", "kern", "ccmp", "locl", "mark"], hinting=False, name_IDs=[0, 1, 2, 5, 13, 14], notdef_outline=True)
    sub = subset.Subsetter(opt)
    sub.populate(unicodes=[u for u in LATIN + KANA if u in have])
    sub.subset(noto)
    size, extra = SIZE[weight], round((SIZE[weight] - 1) * 1000)
    ng, zg, zc = noto.getGlyphSet(), zen.getGlyphSet(), zen.getBestCmap()
    kana = {}
    for u in KANA:
        if u in noto.getBestCmap() and u in zc:
            kana.setdefault(noto.getBestCmap()[u], zc[u])
    glyf, hmtx, new = noto["glyf"], noto["hmtx"], {}
    for name in noto.getGlyphOrder():
        src, gs, scale, dx = name, ng, 1, extra / 2
        if name in kana:
            a, b = bounds(ng, name), bounds(zg, kana[name])
            if a and b:  # 墨の左右の中心を Noto に重ねる。高さは Zen のまま（漢字とそろえる）
                src, gs, scale = kana[name], zg, size
                dx += (a[0] + a[2]) / 2 - (b[0] + b[2]) / 2 * size
        rec = DecomposingRecordingPen(gs)
        gs[src].draw(rec)
        pen = TTGlyphPen(None)
        rec.replay(TransformPen(pen, (scale, 0, 0, scale, dx, 0)))
        new[name] = pen.glyph()
    for name, g in new.items():
        glyf[name] = g
        g.recalcBounds(glyf)
        adv = hmtx[name][0]
        hmtx[name] = (adv + extra if adv else 0, getattr(g, "xMin", 0) or 0)
    for r in noto["name"].names:
        if r.nameID == 1:
            r.string = "AE Zen Text"
        elif r.nameID == 0:
            r.string = f"{r.toUnicode()} / {zen['name'].getDebugName(0)}"
    noto.flavor = "woff2"
    out = io.BytesIO()
    noto.save(out)
    return out.getvalue(), len(kana), [noto_url, zen_url]


def main():
    data, src, code = {}, [], sorted(LATIN + KANA)
    for w in SIZE:
        raw, n, urls = make(w)
        data[w] = base64.b64encode(raw).decode()
        src += urls
        print(w, "Zen に差し替えた字", n, "woff2", len(raw), "bytes")
    runs = []
    for u in code:
        if runs and runs[-1][1] == u - 1:
            runs[-1][1] = u
        else:
            runs.append([u, u])
    rng = ",".join(f"U+{a:X}" + (f"-{b:X}" if b > a else "") for a, b in runs)
    with open(os.path.join(HERE, "zen-text.js"), "w", encoding="utf-8") as f:
        f.write("/* 生成物：plugins/zen-text/build.py。手で直さない。仮名・約物は Zen Kaku Gothic New、欧文と送り幅・palt・kern は Noto Sans JP（どちらも SIL OFL 1.1）\n   " + "\n   ".join(src) + " */\n")
        f.write("window.AEZenText=" + json.dumps({"range": rng, "size": {w: round(s * 100, 1) for w, s in SIZE.items()}, "woff2": data}, separators=(",", ":")) + ";\n")


main()
