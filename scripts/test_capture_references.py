# /// script
# requires-python = ">=3.10"
# dependencies = ["playwright>=1.40", "pillow>=10"]
# ///
"""capture_references.py の試験。使い方: uv run scripts/test_capture_references.py

撮り方を変えたら、実例を撮り直す前にこれを流す（終了コード 0 で全部通った）。
2026-12-12 の不具合（繋ぐときに隠したヘッダーと貼り付きの列を戻さず、全体のキャプチャから消えた）を
二度と出さないための試験。ネットにはつながず、手元の試し用のページ（下の FIXTURES）を撮る。

1. choose() の選び方：高さが足りない候補・同じ絵ばかりの stitched・ほかより短い stitched を外す、
   差が小さければ full を優先する（stitched はほかより 0.10 以上良いときだけ）
2. ページ全体がスクロールするページ（固定ヘッダー・貼り付く横の列・スクロールで出てくる箱）を
   デスクトップとスマホの幅で撮り、どの候補（stitched・full・reduced）にも3つとも写っているか
3. 中の箱がスクロールするページ（PARTY のような作り）で、expanded が撮られ、下の端まで写り、
   画面の高さしか無い full が選ばれないか
"""
import importlib.util, json, os, pathlib, sys, tempfile
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
sys.dont_write_bytecode = True  # scripts/__pycache__ を作らない（リポジトリに入れないため）
spec = importlib.util.spec_from_file_location("capture_references", HERE / "capture_references.py")
cr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cr)

RED, BLUE, GREEN = (255, 0, 0), (0, 0, 255), (0, 192, 0)

# 縞（灰色の濃淡）を挟んで、空白の帯と見なされないようにする
BANDS = "".join(f'<div style="height:400px;background:{"#d0d0d0" if i % 2 else "#909090"}"></div>' for i in range(10))

# ページ全体がスクロールする。ヘッダーは画面に固定、横の列は貼り付く、緑の箱はスクロールで出てくる
PAGE_SCROLL = f"""<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>
body{{margin:0;background:#fff}}
header{{position:fixed;top:0;left:0;right:0;height:60px;background:#f00;z-index:10}}
.wrap{{display:flex;padding-top:60px}}
aside{{position:sticky;top:80px;align-self:flex-start;flex:0 0 120px;height:300px;margin-top:40px;background:#00f}}
main{{flex:1}}
.reveal{{height:300px;background:#00c000;opacity:0}}
.reveal.on{{opacity:1}}
</style></head><body><header></header><div class="wrap"><aside></aside><main>
{BANDS[:len(BANDS) // 2]}<div class="reveal"></div>{BANDS[len(BANDS) // 2:]}
</main></div><script>
new IntersectionObserver(es => es.forEach(e => {{ if (e.isIntersecting) e.target.classList.add('on'); }}))
  .observe(document.querySelector('.reveal'));
</script></body></html>"""
# 場所（ページの上からの px）：ヘッダー 0〜60、横の列 100〜400（x 0〜120）、緑の箱 60+2000〜60+2300
PAGE_POINTS = {"ヘッダー": (None, 30, RED), "横の列": (60, 250, BLUE), "スクロールで出る箱": ("main", 2210, GREEN)}

# 中の箱だけがスクロールする（ページは画面の高さで止まる）
INNER_SCROLL = f"""<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>
html,body{{margin:0;height:100%;overflow:hidden}}
.sc{{position:fixed;inset:0;overflow-y:auto}}
.top{{height:80px;background:#f00}}
.end{{height:300px;background:#00c000}}
</style></head><body><div class="sc"><div class="top"></div>{BANDS}<div class="end"></div><div style="height:400px;background:#909090"></div></div>
</body></html>"""
# 場所：上の赤 0〜80、下の端の緑 80+4000〜80+4300
INNER_POINTS = {"上の端": (None, 40, RED), "下の端": (None, 4230, GREEN)}

failures: list[str] = []


def check(ok: bool, msg: str) -> None:
    print(("ok   " if ok else "FAIL ") + msg)
    if not ok:
        failures.append(msg)


def near(px: tuple, want: tuple, tol: int = 70) -> bool:
    return all(abs(a - b) <= tol for a, b in zip(px[:3], want))


def test_choose() -> None:
    base = {"source_height": 4000, "blank_ratio": 0.10}
    pick, _ = cr.choose({"stitched": {**base, "same_frames": 1.0}, "full": {**base, "blank_ratio": 0.30}}, 4000)
    check(pick == "full", f"choose: 同じ絵ばかりの stitched を外す（選んだ {pick}）")
    pick, _ = cr.choose({"full": {"source_height": 900, "blank_ratio": 0.0},
                         "stitched": {**base, "same_frames": 0.0}}, 4000)
    check(pick == "stitched", f"choose: 高さが7割に満たない full を外す（選んだ {pick}）")
    pick, _ = cr.choose({"stitched": {**base, "same_frames": 0.0, "blank_ratio": 0.09},
                         "full": {**base, "blank_ratio": 0.11}}, 4000)
    check(pick == "full", f"choose: 空白の差が 0.03 以内なら full を優先（選んだ {pick}）")
    pick, _ = cr.choose({"stitched": {**base, "same_frames": 0.0, "blank_ratio": 0.05},
                         "full": {**base, "blank_ratio": 0.40}}, 4000)
    check(pick == "stitched", f"choose: 空白がはっきり少ない方を選ぶ（選んだ {pick}）")
    pick, _ = cr.choose({"stitched": {**base, "same_frames": 0.1, "blank_ratio": 0.229},
                         "full": {**base, "blank_ratio": 0.271}}, 4000)
    check(pick == "full", f"choose: stitched の差が 0.10 未満なら full（Whatever の値。選んだ {pick}）")
    pick, _ = cr.choose({"stitched": {"source_height": 5732, "same_frames": 0.14, "blank_ratio": 0.10},
                         "full": {"source_height": 7312, "blank_ratio": 0.234}}, 7312)
    check(pick == "full", f"choose: full より短い stitched を外す（Bascule の高さ。選んだ {pick}）")
    pick, _ = cr.choose({"stitched": {"source_height": 48690, "same_frames": 0.21, "blank_ratio": 0.388},
                         "full": {"source_height": 900, "blank_ratio": 0.625},
                         "expanded": {"source_height": 32766, "blank_ratio": 0.77}}, 32766)
    check(pick == "stitched", f"choose: 中の箱のページは stitched（PARTY の値。選んだ {pick}）")


def look(img: Image.Image, vp: dict, x, y: int, want: tuple) -> tuple:
    """ページの上からの位置（px）を、縮めた画像の位置に直して色を取る。"""
    r = img.width / vp["width"]
    if x is None:
        x = vp["width"] / 2
    elif x == "main":
        x = 120 + (vp["width"] - 120) / 2
    px = img.getpixel((int(x * r), int(y * r)))
    return px, near(px, want)


def run_fixture(browser, label: str, html: str, points: dict, tmp: pathlib.Path, need: set[str]) -> dict:
    page_file = tmp / f"{label}.html"
    page_file.write_text(html, encoding="utf-8")
    url = page_file.as_uri()
    results = {}
    for vname, vp in cr.VIEWPORTS.items():
        keep = tmp / label / vname
        keep.mkdir(parents=True)
        _, info = cr.capture_view(browser, url, vname, vp, keep)
        cands = {p.name.split(".")[1]: Image.open(p).convert("RGB") for p in keep.glob(f"{vname}.*.webp")}
        missing = need - set(cands)
        check(not missing, f"{label}/{vname}: 候補がそろっている（無い：{sorted(missing) or 'なし'}）")
        for cname, img in sorted(cands.items()):
            for pname, (x, y, want) in points.items():
                if cname == "full" and label == "inner" and y > vp["height"]:
                    continue  # 中の箱のページの full は画面の高さしか無いのが正しい
                px, ok = look(img, vp, x, y, want)
                check(ok, f"{label}/{vname}/{cname}: {pname}が写っている（色 {px[:3]}）")
        results[vname] = info
    return results


def main() -> int:
    test_choose()
    exe = os.environ.get("PW_CHROMIUM") or ("/opt/pw-browsers/chromium" if os.path.exists("/opt/pw-browsers/chromium") else None)
    with tempfile.TemporaryDirectory() as t, sync_playwright() as pw:
        tmp = pathlib.Path(t)
        browser = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
        run_fixture(browser, "page", PAGE_SCROLL, PAGE_POINTS, tmp, {"stitched", "full", "reduced"})
        inner = run_fixture(browser, "inner", INNER_SCROLL, INNER_POINTS, tmp, {"stitched", "full", "reduced", "expanded"})
        for vname, info in inner.items():
            pick = info["chosen"]["candidate"]
            check(pick != "full", f"inner/{vname}: 画面の高さしか無い full を選ばない（選んだ {pick}）")
        browser.close()
    print(f"\n{'全部通った' if not failures else str(len(failures)) + ' 件失敗'}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
