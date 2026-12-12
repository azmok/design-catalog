# /// script
# requires-python = ">=3.10"
# dependencies = ["playwright>=1.40", "pillow>=10"]
# ///
"""実例のページを撮る。使い方: uv run scripts/capture_references.py [--keep DIR] [Raindrop id ...]

- 1件につき2枚：デスクトップ（幅1440）とスマホ（幅390）。どちらもページ全体
- 最近のサイトは「スクロールで出てくる演出」「中の箱がスクロールする作り」「画面に貼り付く要素」で
  ページ全体のキャプチャが欠けやすい。そこで1つの画面幅につき、次の候補を撮って一番欠けの少ないものを選ぶ
  （あずまの決定 2026-12-12：回避策 A＋B＋C、リポジトリに置くのは選ばれた1枚だけ）
    stitched  … 1. 画面1枚ずつ撮りながら下まで送り、繋いだもの
    full      … 2. 下まで送ったあと上に戻し、ページ全体を撮ったもの
    expanded  … B. 中の箱がスクロールするときだけ、箱の高さの制限を外してページ全体を撮ったもの
    reduced   … C. ブラウザに「動きを減らす」（prefers-reduced-motion: reduce）を出させて撮ったもの
  選び方（A）は choose() に書く。選んだ候補と理由は meta.json の views.<幅>.chosen に残る
- 保存先：references/<Raindrop id>/desktop.webp・mobile.webp・meta.json
- --keep DIR を付けると、選ばれなかった候補も DIR/<id>/<幅>.<候補>.webp に残す（見比べ用。リポジトリの外に）
- 1枚 500KB 以下に縮める。縮めたあとの高さが WebP の上限（16383px）を超えるページは、上から上限までで切る
  （切ったときは meta.json の chosen.cropped_at に元の高さでどこまでかを書く）
- id を省くと全件。撮れなかったものは最後に一覧で出し、終了コード 1
- 撮り方を変えたら、撮り直す前に試験を流す：uv run scripts/test_capture_references.py（手元の試し用のページを撮って、
  ヘッダー・貼り付く列・スクロールで出る箱・中の箱の下の端が、どの候補にも写っているかを確かめる）
- ブラウザは Playwright の Chromium。環境変数 PW_CHROMIUM で実行ファイルを指定できる
  （Claude Code のクラウドでは /opt/pw-browsers/chromium を自動で使う）
"""
import io, json, os, pathlib, subprocess, sys
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "references"
NOW_MJS = ROOT.parent / "ai-brains" / "tools" / "now.mjs"
MAX_BYTES = 500 * 1024
WEBP_MAX = 16383

# prompts/info-design-phase-1.md の一覧（Raindrop、2026-12-04 時点）
REFS = {
    1955017955: "https://www.rikoutaku.work/about",
    1787370724: "https://marijanapav.com/stamps",
    1668360679: "https://www.malvah.co/studio",
    1631885941: "https://subtract-ds.com/service",
    1631882354: "https://www.tamabi.ac.jp/",
    1631879085: "https://tsukaji-kenchiku.com/",
    1631878784: "https://ium.jp/projects/203/",
    1631874701: "https://ds-k.site/about/",
    1652558156: "https://prty.jp/",
    1652558078: "https://whatever.co/team/",
    1652558022: "https://bascule.co.jp/",
    1631887314: "https://tiptap.dev/",
    1631866353: "https://f-kenchou-st.com/",
    1631865529: "https://muscatgroup.co.jp/",
    1631879385: "https://muuuuu.org/",
}

VIEWPORTS = {
    "desktop": {"width": 1440, "height": 900, "is_mobile": False, "scale": 0.5},
    "mobile": {"width": 390, "height": 844, "is_mobile": True, "scale": 1.0},
}

# ページの中を読む JS。見出し・本文の書体、色、高さ、見出しとナビの文字
READ_JS = """
() => {
  const pick = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const cs = getComputedStyle(el);
    return { font_family: cs.fontFamily, font_size: cs.fontSize, font_weight: cs.fontWeight,
             line_height: cs.lineHeight, letter_spacing: cs.letterSpacing,
             text: (el.innerText || '').trim().slice(0, 80) };
  };
  const bg = (el) => {
    let e = el;
    while (e) { const c = getComputedStyle(e).backgroundColor;
      if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c; e = e.parentElement; }
    return null;
  };
  const p = document.querySelector('main p, article p, p');
  const heads = [...document.querySelectorAll('h1,h2,h3')]
    .filter(h => (h.innerText || '').trim())
    .slice(0, 40)
    .map(h => h.tagName.toLowerCase() + ': ' + h.innerText.trim().replace(/\\s+/g, ' ').slice(0, 60));
  const navs = [...document.querySelectorAll('header a, nav a')]
    .map(a => (a.innerText || a.getAttribute('aria-label') || '').trim().replace(/\\s+/g, ' '))
    .filter(Boolean);
  return {
    title: document.title,
    h1: pick('h1'), h2: pick('h2'), p: pick('main p, article p, p'),
    body_background: bg(document.body) || getComputedStyle(document.documentElement).backgroundColor,
    body_color: getComputedStyle(document.body).color,
    text_background: p ? bg(p) : null,
    page_height: Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0),
    headings: heads,
    nav_links: [...new Set(navs)].slice(0, 30),
  };
}
"""


def now_jst() -> str:
    try:
        return subprocess.run(["node", str(NOW_MJS)], capture_output=True, text=True, check=True).stdout.strip()
    except Exception:
        return "不明"


def crop_tall(img: Image.Image, scale: float) -> tuple[Image.Image, bool]:
    """縮めたあとの高さが WebP の上限を超えるなら、上から上限までで切る（縮めすぎて字が潰れないように）。"""
    limit = int(WEBP_MAX / scale)
    if img.height <= limit:
        return img, False
    return img.crop((0, 0, img.width, limit)), True


def shrink(png: bytes, scale: float) -> tuple[bytes, tuple[int, int]]:
    """PNG を WebP にして 500KB 以下・高さ 16383px 以下にする。"""
    img = Image.open(io.BytesIO(png)).convert("RGB")
    w, h = img.size
    s = scale
    while True:
        tw, th = max(1, int(w * s)), max(1, int(h * s))
        if th > WEBP_MAX:
            s *= WEBP_MAX / th
            continue
        im = img.resize((tw, th), Image.LANCZOS) if s != 1 else img
        for q in (80, 70, 60, 50, 40):
            buf = io.BytesIO()
            im.save(buf, "WEBP", quality=q, method=6)
            if buf.tell() <= MAX_BYTES:
                return buf.getvalue(), (tw, th)
        s *= 0.8


# スクロールする箱を見つける JS。ページ全体が動かないときは、中で一番大きくスクロールする箱を使う
FIND_SCROLLER_JS = """
() => {
  const se = document.scrollingElement || document.documentElement;
  if (se.scrollHeight > innerHeight + 10) return { kind: 'page', height: se.scrollHeight };
  let best = null;
  for (const e of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(e);
    if (!/(auto|scroll)/.test(cs.overflowY)) continue;
    if (e.scrollHeight <= e.clientHeight + 10) continue;
    const r = e.getBoundingClientRect();
    if (r.width * r.height < innerWidth * innerHeight * 0.5) continue;
    if (!best || e.scrollHeight > best.scrollHeight) best = e;
  }
  if (best) { best.setAttribute('data-capture-scroller', '1');
    return { kind: 'element', height: best.scrollHeight }; }
  return { kind: 'none', height: se.scrollHeight };
}
"""
POS_JS = """
() => { const e = document.querySelector('[data-capture-scroller]');
  return e ? e.scrollTop : (scrollY || document.documentElement.scrollTop); }
"""
SET_POS_JS = """
(y) => { const e = document.querySelector('[data-capture-scroller]');
  if (e) e.scrollTop = y; else scrollTo(0, y); }
"""
# 2枚目からは固定ヘッダーなどを隠す（繋いだときに何度も写らないように）。画面の半分より大きいものは中身の入れ物なので残す
HIDE_FIXED_JS = """
() => { for (const e of document.querySelectorAll('body *')) {
  const p = getComputedStyle(e).position;
  if (p !== 'fixed' && p !== 'sticky') continue;
  const r = e.getBoundingClientRect();
  if (r.width * r.height > innerWidth * innerHeight * 0.5) continue;
  e.setAttribute('data-capture-hidden', '1');
  e.style.setProperty('visibility', 'hidden', 'important'); } }
"""
# 繋ぎ終わったら隠したものを戻す（戻さないと、あとの全体キャプチャでヘッダーや貼り付きの列が消える）
UNHIDE_JS = """
() => { for (const e of document.querySelectorAll('[data-capture-hidden]')) {
  e.style.removeProperty('visibility'); e.removeAttribute('data-capture-hidden'); } }
"""
MAX_FRAMES = 60


def settle(page, timeout_ms: int = 2500) -> float:
    """スクロールの位置が止まるまで待つ（なめらかスクロールは遅れて動くため）。"""
    last, same, waited = None, 0, 0
    while waited < timeout_ms:
        page.wait_for_timeout(150); waited += 150
        y = page.evaluate(POS_JS)
        same = same + 1 if y == last else 0
        last = y
        if same >= 3:
            break
    return last


def frame_diff(a: Image.Image, b: Image.Image) -> float:
    """2つのコマの違い（0〜255 の平均）。小さいほど同じ絵。"""
    sa = a.convert("L").resize((96, 60)); sb = b.convert("L").resize((96, 60))
    pa, pb = sa.load(), sb.load()
    return sum(abs(pa[x, y] - pb[x, y]) for x in range(96) for y in range(60)) / (96 * 60)


def capture_stitched(page, vp: dict) -> tuple[Image.Image, dict]:
    """1. 画面1枚ずつ撮りながら下まで送り、位置に合わせて1枚に繋ぐ。終わったときはページの下にいる。"""
    w, h = vp["width"], vp["height"]
    sc = page.evaluate(FIND_SCROLLER_JS)
    page.mouse.move(w / 2, h / 2)
    frames, pos, wheel_ok, stuck, truncated = [], 0.0, True, 0, False
    for i in range(MAX_FRAMES):
        frames.append((pos, Image.open(io.BytesIO(page.screenshot())).convert("RGB")))
        if i == 0:
            page.evaluate(HIDE_FIXED_JS)
        if sc["kind"] == "none":
            break
        if i == MAX_FRAMES - 1:
            truncated = True
            break
        target = pos + h * 0.9  # 1割重ねる
        new = pos
        if wheel_ok:
            page.mouse.wheel(0, h * 0.9)
            new = settle(page)
            if new <= pos + 1:  # ホイールが効かない（演出中で止まっているなど）→ 直接動かす
                wheel_ok = False
        if not wheel_ok:
            page.evaluate(SET_POS_JS, target)
            new = settle(page, 1200)
        if new <= pos + 1:
            stuck += 1
            if stuck >= 2:
                break
            continue
        stuck = 0
        pos = float(new)
    total = int(frames[-1][0]) + h
    canvas = Image.new("RGB", (w, total), "white")
    for y, im in frames:
        canvas.paste(im, (0, int(y)))
    # 位置は動いたのに絵が同じ＝画面に貼り付いた大きい要素が全コマを覆っている（Malvah のような作り）
    pairs = [frame_diff(frames[k][1], frames[k + 1][1]) for k in range(1, len(frames) - 1)]
    same = round(sum(1 for d in pairs if d < 4) / len(pairs), 2) if pairs else 0.0
    return canvas, {"scroller": sc["kind"], "scroll_height": sc["height"], "frames": len(frames),
                    "truncated": truncated, "same_frames": same, "stitched_height": total}


# B. 中の箱の高さの制限を外して、ページ全体が伸びるようにする
EXPAND_JS = """
() => { const e = document.querySelector('[data-capture-scroller]');
  if (!e) return false;
  for (let n = e; n && n !== document.documentElement.parentNode; n = n.parentElement) {
    n.style.setProperty('height', 'auto', 'important');
    n.style.setProperty('max-height', 'none', 'important');
    n.style.setProperty('overflow', 'visible', 'important');
    // 箱が画面に貼り付いている（PARTY）と伸ばしても画面の高さで切れるので、貼り付けも外す
    if (getComputedStyle(n).position === 'fixed') {
      n.style.setProperty('position', 'relative', 'important');
      n.style.setProperty('inset', 'auto', 'important');
    }
  }
  return true; }
"""


def blank_ratio(img: Image.Image) -> float:
    """ほぼ1色だけの横の帯の割合。撮れていない（真っ白・真っ黒）部分の目安。"""
    g = img.convert("L").resize((64, max(1, img.height // 8)))
    px = g.load(); rows = g.height; blank = 0
    for y in range(rows):
        vals = [px[x, y] for x in range(64)]
        if max(vals) - min(vals) <= 6:
            blank += 1
    return round(blank / rows, 3)


def open_page(browser, vp: dict, url: str, reduced: bool = False):
    ctx = browser.new_context(
        viewport={"width": vp["width"], "height": vp["height"]},
        is_mobile=vp["is_mobile"], has_touch=vp["is_mobile"], device_scale_factor=1,
        locale="ja-JP", reduced_motion="reduce" if reduced else "no-preference",
    )
    page = ctx.new_page()
    page.goto(url, wait_until="domcontentloaded", timeout=60000)
    try:
        page.wait_for_load_state("networkidle", timeout=15000)
    except Exception:
        pass
    page.wait_for_timeout(3000)  # オープニングの演出を待つ
    return ctx, page


def full_shot(page, vp: dict) -> Image.Image:
    """ページ全体を撮る。ただし上限の高さまで（とても長いページで時間切れにならないように）。"""
    limit = int(WEBP_MAX / vp["scale"])
    h = page.evaluate("Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0)")
    clip = {"x": 0, "y": 0, "width": vp["width"], "height": min(h, limit)}
    return Image.open(io.BytesIO(page.screenshot(full_page=True, clip=clip, timeout=120000))).convert("RGB")


def choose(cands: dict, expected: int) -> tuple[str, str]:
    """A. 候補から1枚選ぶ。返り値は（候補の名前, 理由）。
    1) 高さがページの高さ（上限で切った高さ）の7割に満たないものは外す（中の箱しか撮れていない）
    2) 繋いだもの（stitched）は、コマの半分以上が同じ絵なら外す（貼り付いた要素が全部を覆っている）
    3) 繋いだもの（stitched）は、ほかの候補で一番高いものの 95% に満たなければ外す（途中で送りが止まった）
    4) 残りから、ほぼ1色の帯（撮れていない部分の目安）が一番少ないものを選ぶ
       差が 0.03 以内なら、継ぎ目の無い順（full → reduced → expanded → stitched）を優先する
       stitched は貼り付いた要素が何度も写ったり、演出の途中の絵が混ざったりしやすい（Whatever）ので、
       ほかの候補より 0.10 以上少ないときだけ選ぶ"""
    order = ["full", "reduced", "expanded", "stitched"]
    ok, why_out = {}, []
    others = max((c["source_height"] for k, c in cands.items() if k != "stitched"), default=0)
    for k, c in cands.items():
        if c["source_height"] < expected * 0.7:
            why_out.append(f"{k}: 高さが足りない（{c['source_height']}/{expected}px）")
        elif k == "stitched" and c.get("same_frames", 0) >= 0.5:
            why_out.append(f"{k}: コマの{int(c['same_frames'] * 100)}%が同じ絵")
        elif k == "stitched" and c["source_height"] < others * 0.95:
            why_out.append(f"{k}: ほかの候補より短い（{c['source_height']}/{others}px）")
        else:
            ok[k] = c
    if not ok:
        ok = cands; why_out.append("使える候補が無いので全部から選んだ（要確認）")
    rest = [c["blank_ratio"] for k, c in ok.items() if k != "stitched"]
    if "stitched" in ok and rest and ok["stitched"]["blank_ratio"] > min(rest) - 0.10:
        why_out.append(f"stitched: ほかの候補とほぼ同じ（{ok['stitched']['blank_ratio']:.2f}）なので継ぎ目の無い方を使う")
        ok = {k: c for k, c in ok.items() if k != "stitched"}
    best = min(c["blank_ratio"] for c in ok.values())
    pick = next(k for k in order if k in ok and ok[k]["blank_ratio"] <= best + 0.03)
    reason = f"空白の帯 {ok[pick]['blank_ratio']:.2f}（候補の最小 {best:.2f}）"
    if why_out:
        reason += "。外した候補：" + "／".join(why_out)
    return pick, reason


def capture_view(browser, url: str, name: str, vp: dict, keep: pathlib.Path | None) -> tuple[bytes, dict]:
    imgs, stats = {}, {}
    ctx, page = open_page(browser, vp, url)
    try:
        info = page.evaluate(READ_JS)  # 書体と色は、演出のあとの一番上で読む
        # 1. 画面ごとに撮って繋ぐ（ここでページの下まで送られる）
        imgs["stitched"], st = capture_stitched(page, vp)
        page.evaluate(UNHIDE_JS)
        # 2. 下まで送ったあと、上に戻してページ全体を撮る
        page.evaluate(SET_POS_JS, 0); page.wait_for_timeout(1500)
        imgs["full"] = full_shot(page, vp)
        # B. 中の箱がスクロールするときだけ、箱を伸ばして撮る
        if st["scroller"] == "element" and page.evaluate(EXPAND_JS):
            page.wait_for_timeout(1500)
            imgs["expanded"] = full_shot(page, vp)
        info["page_height"] = page.evaluate(READ_JS)["page_height"]
    finally:
        ctx.close()
    # C. 「動きを減らす」設定で開き直し、下まで送ってから撮る（中の箱なら伸ばしてから）
    ctx, page = open_page(browser, vp, url, reduced=True)
    try:
        sc = page.evaluate(FIND_SCROLLER_JS)
        for y in range(0, min(sc["height"], 60000), int(vp["height"] * 0.8)):
            page.evaluate(SET_POS_JS, y); page.wait_for_timeout(200)
        page.evaluate(SET_POS_JS, 0); page.wait_for_timeout(1000)
        if sc["kind"] == "element":
            page.evaluate(EXPAND_JS); page.wait_for_timeout(1000)
        imgs["reduced"] = full_shot(page, vp)
    finally:
        ctx.close()
    # 比べるのは上限の高さまで（そこから下はどの候補も切るため）
    for k, img in imgs.items():
        stats[k] = {"source_height": img.height, "blank_ratio": blank_ratio(crop_tall(img, vp["scale"])[0])}
    stats["stitched"].update({"same_frames": st["same_frames"], "truncated": st["truncated"]})
    expected = min(max(st["scroll_height"], st["stitched_height"], info["page_height"]), int(WEBP_MAX / vp["scale"]))
    pick, reason = choose(stats, expected)
    chosen_img, cropped = crop_tall(imgs[pick], vp["scale"])
    buf = io.BytesIO(); chosen_img.save(buf, "PNG")
    data, size = shrink(buf.getvalue(), vp["scale"])
    if keep:
        for k, img in imgs.items():
            b = io.BytesIO(); crop_tall(img, vp["scale"])[0].save(b, "PNG")
            (keep / f"{name}.{k}.webp").write_bytes(shrink(b.getvalue(), vp["scale"])[0])
    info.update({
        "viewport_width": vp["width"], "stitch": st, "candidates": stats, "expected_height": expected,
        "chosen": {"candidate": pick, "reason": reason, "px": {"width": size[0], "height": size[1]},
                   "kb": round(len(data) / 1024), "cropped_at": chosen_img.height if cropped else None},
    })
    return data, info


def capture_one(browser, rid: int, url: str, out: pathlib.Path, keep: pathlib.Path | None) -> dict:
    d = out / str(rid)
    d.mkdir(parents=True, exist_ok=True)
    kd = None
    if keep:
        kd = keep / str(rid); kd.mkdir(parents=True, exist_ok=True)
    meta = {"raindrop_id": rid, "url": url, "captured_at": now_jst(), "views": {}}
    for name, vp in VIEWPORTS.items():
        data, info = capture_view(browser, url, name, vp, kd)
        (d / f"{name}.webp").write_bytes(data)
        meta["views"][name] = info
    (d / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return meta


def main(argv: list[str]) -> int:
    out, keep = OUT, None
    if "--out" in argv:
        i = argv.index("--out"); out = pathlib.Path(argv[i + 1]).resolve(); argv = argv[:i] + argv[i + 2:]
    if "--keep" in argv:
        i = argv.index("--keep"); keep = pathlib.Path(argv[i + 1]).resolve(); argv = argv[:i] + argv[i + 2:]
    ids = [int(a) for a in argv] or list(REFS)
    unknown = [i for i in ids if i not in REFS]
    if unknown:
        print(f"一覧に無い id: {unknown}")
        return 2
    exe = os.environ.get("PW_CHROMIUM") or ("/opt/pw-browsers/chromium" if os.path.exists("/opt/pw-browsers/chromium") else None)
    failed = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
        for rid in ids:
            try:
                m = capture_one(browser, rid, REFS[rid], out, keep)
                for vn, v in m["views"].items():
                    cs = " ".join(f"{k}={c['source_height']}/{c['blank_ratio']:.2f}" for k, c in v["candidates"].items())
                    print(f"ok   {rid} {vn:7} -> {v['chosen']['candidate']:8} {v['chosen']['kb']:3}KB | {cs} | "
                          f"same={v['stitch']['same_frames']} trunc={v['stitch']['truncated']}")
            except Exception as e:
                failed.append((rid, REFS[rid], str(e).splitlines()[0][:200]))
                print(f"FAIL {rid} {REFS[rid]}: {failed[-1][2]}")
        browser.close()
    if failed:
        print("\n撮れなかったもの:")
        for rid, url, err in failed:
            print(f"- {rid} {url}: {err}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
