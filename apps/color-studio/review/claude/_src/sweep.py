# -*- coding: utf-8 -*-
"""Color Studio の色の計算を全部の組み合わせで回して確かめる道具（クラやん・v2、2026-12-06）。

数式を直したら、これを回して前後の結果を比べる。Gやんもクラやんも同じ物差しを使うためのもの。

v1（ブラウザの画面を操作）は v2.5 で設定パネルが隠れるようになって動かなくなったので、
v2 は index.html から色の計算の部分（`const clamp=` から `function generate(` の行まで）を取り出して Node で直接回す。
ブラウザの JSON 書き出しと同じ値になることは v2.8 で5組確かめた。

使い方：
    python sweep.py [index.html のパス] [--out 結果.json]
    （Node 18 以上が要る。Python の追加の道具は要らない）

数えること（全部ライト・ダーク両方）：
- アプリと同じ9組のコントラスト（WCAG 2。基準 4.5 / 3）と、4.5〜4.7 のぎりぎりの組
- 通知の面が地と同じ・比1.05未満／Tertiary が地と同じ／Single の1段目が地とほぼ同じ
- 本文が 7:1 未満、ダークの本文が 17:1 超え
- APCA（0.0.98G の式を自前で実装。公式の道具と小数点以下はずれうる）：本文 Lc 75 未満・60 未満、補足 Lc 60 未満、ダークの本文 Lc 90 超え
"""
import json, os, sys, subprocess, tempfile, collections

HERE = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:]]
OUT = args[args.index("--out") + 1] if "--out" in args else None
SRC = next((a for a in args if a.endswith(".html")), os.path.join(HERE, "..", "..", "..", "index.html"))

RUNNER = r"""
const fs=require('fs');const out=[];const presetHex=presets.map(p=>p[1]);
for(const count of [0,1,2]){
 const strats=count===0?['Swiss']:Object.keys(strategies).filter(s=>!(count<2&&strategies[s].dual));
 const modes=count===0?['neutral']:['neutral','type','surface','tonal',...(count===2?['duo']:[])];
 const prims=count===0?[presetHex[0]]:presetHex;
 for(const primary of prims)for(const st of strats)for(const mode of modes)for(const neutral of ['Pure','Soft','Warm','Cool']){
  S={...initial(),count,primary,strategy:st,t:strategies[st].t,mode,neutral};
  if(count===2){S.secondary=recommendations()[0]?.h||S.secondary}else if(count===1)autoSlots();
  out.push({count,primary,strategy:st,mode,neutral,secondary:S.secondary,slots:[...S.slots],light:generate(false),dark:generate(true)});
 }}
process.stdout.write(JSON.stringify(out));
"""

def engine_rows(path):
    lines = open(path, encoding="utf-8").read().split("\n")
    a = next(i for i, l in enumerate(lines) if l.startswith("const clamp=(x,a=0,b=1)"))
    b = next(i for i, l in enumerate(lines) if l.startswith("function generate("))
    body = "\n".join(lines[a:b + 1])
    # 画面用の変数（履歴など）は要らないので、状態の宣言だけ残す
    import re
    body = re.sub(r"let S=initial\(\),hist=\[\][^;]*;", "let S=initial(),rec=[];", body)
    head = "const $=()=>({});const sgcsPatternIndex=x=>x||0;\n"
    with tempfile.NamedTemporaryFile("w", suffix=".cjs", delete=False, encoding="utf-8") as f:
        f.write(head + body + RUNNER); tmp = f.name
    try:
        return json.loads(subprocess.run(["node", tmp], check=True, capture_output=True, text=True).stdout)
    finally:
        os.unlink(tmp)

def s2l(c): c /= 255; return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
def rgb(h): return [int(h[i:i + 2], 16) for i in (1, 3, 5)]
def lum(h): r, g, b = (s2l(v) for v in rgb(h)); return .2126 * r + .7152 * g + .0722 * b
def cr(a, b): x, y = sorted((lum(a), lum(b)), reverse=True); return (x + .05) / (y + .05)
def apca(txt, bg):
    def Y(h):
        r, g, b = ((v / 255) ** 2.4 for v in rgb(h)); y = .2126729 * r + .7151522 * g + .0721750 * b
        return y if y > .022 else y + (.022 - y) ** 1.414
    yt, yb = Y(txt), Y(bg)
    if abs(yb - yt) < .0005: return 0.0
    if yb > yt: s = (yb ** .56 - yt ** .57) * 1.14; return 0.0 if s < .1 else (s - .027) * 100
    s = (yb ** .65 - yt ** .62) * 1.14; return 0.0 if s > -.1 else -(s + .027) * 100

PAIRS = [("本文", "foreground", "background", 4.5), ("補足", "muted", "background", 4.5), ("リンク", "link", "background", 4.5),
         ("主要操作", "onButton", "button", 4.5), ("操作境界", "buttonEdge", "background", 3), ("通知", "onNotice", "notice", 4.5),
         ("通知境界", "noticeEdge", "notice", 3), ("帯", "onBand", "band", 4.5), ("帯の強調", "heroAccent", "band", 4.5)]

def main():
    rows = engine_rows(SRC)
    fails, tight, extra = collections.Counter(), collections.Counter(), collections.Counter()
    for r in rows:
        for th in ("light", "dark"):
            g = r[th]
            for nm, f, bg, m in PAIRS:
                v = cr(g[f], g[bg])
                if v < m: fails[nm] += 1
                elif m == 4.5 and v < 4.7: tight[nm] += 1
            if g["notice"] == g["background"]: extra["通知の面＝地（完全に同じ）"] += 1
            if cr(g["notice"], g["background"]) < 1.05: extra["通知の面と地の比 1.05 未満"] += 1
            if cr(g["tertiary"], g["background"]) < 1.02: extra["Tertiary＝地"] += 1
            if r["count"] == 1 and cr(g["scale"][0], g["background"]) < 1.05: extra["Single の1段目＝地"] += 1
            body = cr(g["foreground"], g["background"]); lc = apca(g["foreground"], g["background"])
            if body < 7: extra["本文 7:1 未満"] += 1
            if th == "dark" and body > 17: extra["ダークの本文 17:1 超え"] += 1
            if lc < 75: extra["本文 APCA Lc 75 未満"] += 1
            if lc < 60: extra["本文 APCA Lc 60 未満"] += 1
            if th == "dark" and lc > 90: extra["ダークの本文 APCA Lc 90 超え"] += 1
            if apca(g["muted"], g["background"]) < 60: extra["補足 APCA Lc 60 未満"] += 1
    print(f"設定 {len(rows)} × ライト・ダーク = {len(rows) * 2} 組")
    print("9組の未達：", dict(fails) or "なし")
    print("4.5〜4.7 のぎりぎり：", dict(tight) or "なし")
    print("追加の確認：")
    for k, v in extra.items(): print(f"  {k}: {v}")
    if OUT: json.dump(rows, open(OUT, "w", encoding="utf-8"), ensure_ascii=False)

if __name__ == "__main__":
    main()
