# -*- coding: utf-8 -*-
"""Color Studio の全部の組み合わせを実際のブラウザで回して、出てきた色を確かめる道具（クラやん・2026-12-06）。

数式を直したら、これを回して前後の結果を比べる。Gやんもクラやんも同じ物差しを使うためのもの。

使い方：
    pip install playwright && playwright install chromium   # または CHROME=/path/to/chrome
    python sweep.py [index.html のパス] [--out 結果.json]

やること：
- 有彩色の数（0〜2）× 選べる戦略 × 選べる配色モデル × 地と文字（Pure/Soft/Warm/Cool）を全部選ぶ
- それぞれ JSON の書き出し（ライト・ダーク）を読み、次を数える
  - アプリと同じ9組のコントラスト（基準 4.5 / 3）
  - 追加の確認：通知の面が地と同じ色になっていないか／Neutral の本文が 7:1 以上か／ダークの本文が強すぎないか（17:1 超え）
"""
import json, os, sys, collections
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else os.path.join(HERE, "..", "..", "..", "index.html")
OUT = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else None

def s2l(c): c /= 255; return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
def lum(h): r, g, b = (s2l(int(h[i:i + 2], 16)) for i in (1, 3, 5)); return .2126 * r + .7152 * g + .0722 * b
def cr(a, b): x, y = sorted((lum(a), lum(b)), reverse=True); return (x + .05) / (y + .05)

PAIRS = [("本文", "foreground", "background", 4.5), ("補足", "muted", "background", 4.5), ("リンク", "link", "background", 4.5),
         ("主要操作", "onButton", "button", 4.5), ("操作境界", "buttonEdge", "background", 3), ("通知", "onNotice", "notice", 4.5),
         ("通知境界", "noticeEdge", "notice", 3), ("帯", "onBand", "band", 4.5), ("帯の強調", "heroAccent", "band", 4.5)]

def main():
    rows = []
    with sync_playwright() as p:
        kw = {"executable_path": os.environ["CHROME"]} if os.environ.get("CHROME") else {}
        b = p.chromium.launch(**kw)
        pg = b.new_page(viewport={"width": 1180, "height": 900})
        pg.goto("file://" + os.path.abspath(SRC)); pg.wait_for_timeout(800)
        pg.click("#reset"); pg.wait_for_timeout(200)
        for cnt in ["0", "1", "2"]:
            pg.select_option("#count", cnt); pg.wait_for_timeout(50)
            strats = ["Swiss"] if cnt == "0" else pg.eval_on_selector_all("#strategy option", "os=>os.filter(o=>!o.disabled).map(o=>o.value)")
            for st in strats:
                if cnt != "0": pg.select_option("#strategy", st)
                for md in pg.eval_on_selector_all("#mode option", "os=>os.filter(o=>!o.disabled).map(o=>o.value)"):
                    pg.select_option("#mode", md)
                    for nt in ["Pure", "Soft", "Warm", "Cool"]:
                        pg.click(f'[data-neutral="{nt}"]')
                        d = json.loads(pg.input_value("#export"))
                        rows.append({"count": cnt, "strategy": st, "mode": md, "neutral": nt, "light": d["light"], "dark": d["dark"]})
        b.close()
    fails, extra = collections.Counter(), collections.Counter()
    for r in rows:
        for th in ("light", "dark"):
            g = r[th]
            for nm, f, bg, m in PAIRS:
                if cr(g[f], g[bg]) < m: fails[nm] += 1
            if g["notice"] == g["background"]: extra["通知の面＝地"] += 1
            body = cr(g["foreground"], g["background"])
            if r["mode"] == "neutral" and body < 7: extra["Neutral の本文が 7:1 未満"] += 1
            if th == "dark" and body > 17: extra["ダークの本文が 17:1 超え"] += 1
    print(f"組み合わせ {len(rows)} × ライト・ダーク = {len(rows) * 2}")
    print("9組の未達：", dict(fails) or "なし")
    print("追加の確認：", dict(extra) or "なし")
    if OUT: json.dump(rows, open(OUT, "w", encoding="utf-8"), ensure_ascii=False)

if __name__ == "__main__":
    main()
