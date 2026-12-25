# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools", "brotli"]
# ///
"""欧文（等幅）＋和文 Zen の混植の部品を作る（クラやん 2026-12-26・ai-brains #007）。

  uv run plugins/mixed-type/build.py      → plugins/mixed-type/mixed-type.js を書く（Google Fonts から TTF を取る）
  そのあと python scripts/build_apps.py   → 記事エディターと Editorial Studio に埋まる

正本は tokens.json。ここは、その欧文を小さなフォントにして tokens と一緒に1つの JS にまとめるだけ。

なぜ欧文を作り直すか：和文の Zen は、見た目を Noto Sans JP とそろえるため漢字を 3.6〜5% 大きくし、増えた送り幅を
letter-spacing で引く（plugins/zen-text）。同じ行の欧文もその分だけ詰まってしまう。そこで、引かれる分を先に欧文の送り幅へ
足しておく。形は元のまま変えない。だから英数字は、混植でも単独で組んだときと同じ位置・同じ見た目になる。
"""
import base64, io, json, os, re, urllib.request
from fontTools import subset
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
LATIN = [*range(0x20, 0x7F), *range(0xA0, 0x100), 0x131, 0x152, 0x153, 0x2C6, 0x2DA, 0x2DC,
         *range(0x2013, 0x2015), *range(0x2018, 0x201F), 0x2020, 0x2021, 0x2022, 0x2026, 0x2039, 0x203A, 0x20AC, 0x2122,
         0x2190, 0x2191, 0x2192, 0x2193, 0x2212]


def fetch(family, weight):
    css = urllib.request.urlopen(f"https://fonts.googleapis.com/css2?family={family.replace(' ', '+')}:wght@{weight}").read().decode()
    url = re.search(r"url\((https://fonts\.gstatic\.com/[^)]+\.ttf)\)", css)[1]
    return TTFont(io.BytesIO(urllib.request.urlopen(url).read())), url


def make(family, real, extra_em, alias):
    font, url = fetch(family, real)
    have = font.getBestCmap()
    # 合字（-> や !=）は字間を足すと効かない機能なので持ち込まない
    opt = subset.Options(layout_features=["kern", "ccmp", "locl", "mark", "zero"], hinting=False, name_IDs=[0, 1, 2, 5, 13, 14], notdef_outline=True)
    sub = subset.Subsetter(opt)
    sub.populate(unicodes=[u for u in LATIN if u in have])
    sub.subset(font)
    extra = round(extra_em * font["head"].unitsPerEm)
    # letter-spacing は字の右に付くので、足す分も右に置く。だから字の位置は完全に元どおり
    hmtx = font["hmtx"]
    for name in font.getGlyphOrder():
        adv, lsb = hmtx[name]
        hmtx[name] = (adv + extra if adv else 0, lsb)
    for r in font["name"].names:
        if r.nameID == 1:
            r.string = alias
    have = sorted(font.getBestCmap())
    font.flavor = "woff2"
    out = io.BytesIO()
    font.save(out)
    return out.getvalue(), url, have


def ranges(code):
    runs = []
    for u in code:
        if runs and runs[-1][1] == u - 1:
            runs[-1][1] = u
        else:
            runs.append([u, u])
    return ",".join(f"U+{a:X}" + (f"-{b:X}" if b > a else "") for a, b in runs)


def main():
    with open(os.path.join(HERE, "tokens.json"), encoding="utf-8") as f:
        tok = json.load(f)
    fonts, src = {}, []
    for key, lat in tok["latin"].items():
        faces, rng = {}, None
        for slot, real in lat["weights"].items():
            raw, url, have = make(lat["family"], real, tok["japanese"]["compensationEm"][slot], lat["alias"])
            faces[slot] = base64.b64encode(raw).decode()
            rng = ranges(have)
            src.append(url)
            print(key, slot, "←", real, "woff2", len(raw), "bytes")
        fonts[key] = {"range": rng, "woff2": faces}
    with open(os.path.join(HERE, "mixed-type.core.js"), encoding="utf-8") as f:
        core = f.read()
    with open(os.path.join(HERE, "mixed-type.js"), "w", encoding="utf-8", newline="") as f:
        f.write("/* 生成物：plugins/mixed-type/build.py。手で直さない。正本は tokens.json と mixed-type.core.js。\n"
                "   欧文は JetBrains Mono・Roboto Mono（どちらも SIL OFL 1.1）の送り幅だけを足したもの\n   " + "\n   ".join(src) + " */\n")
        f.write(core.replace("/*@tokens*/null", json.dumps(tok, ensure_ascii=False, separators=(",", ":")))
                .replace("/*@fonts*/null", json.dumps(fonts, separators=(",", ":"))))


main()
