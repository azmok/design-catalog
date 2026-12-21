"""Color Kit の組み立て（core と流儀ごとのエンジン）。
  python plugins/color-kit/_src/build.py          作る
  python plugins/color-kit/_src/build.py --check  ずれていたら 1 で終わる

流れ（どの流儀でも同じ。流儀は STYLES に1行足し、<流儀>/style.json を置けば増やせる）
  1. core/cs-core.js：Color Studio（apps/color-studio/index.html）の「色のエンジン v3」の関数をそのまま抜き出す（式を二重に持たない）
  2. <流儀>/corpus.json：その流儀の参考画像から、色と面積と役割（紙・墨・強い色）を抜き出す（画像は保存しない。数字だけ）
  3. <流儀>/model.json：corpus から分布を数える。データが少ないうちは style.json の prior（先に置いた値）に寄る
  4. <流儀>/index.html：見本帳（_src/template.html から）
  5. <流儀>/embed.js：見本帳の「作る所」と「見本」を、ほかのアプリ（Color Studio）に shadow root で埋める部品（同じ template.html から。scripts/build_apps.py が埋める）
"""
import base64, json, math, re, sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
KIT = HERE.parent
REPO = KIT.parents[1]
CS = REPO / 'apps/color-studio/index.html'
FORMKIT = REPO / 'plugins/form-kit/form-kit.js'
HEAD = REPO / 'design-systems/visual-design/swiss-design/default/head-lite.html'
STYLES = ['swiss']
CHECK = '--check' in sys.argv
changed = []


def put(path, text):
    old = path.read_text(encoding='utf-8') if path.exists() else None
    if old == text:
        return
    if CHECK:
        changed.append(str(path.relative_to(REPO)))
    else:
        path.write_text(text, encoding='utf-8')
        print('作った:', path.relative_to(REPO))


# ---------- 1. Color Studio の関数を抜き出す ----------
def grab_function(src, name):
    m = re.search(r'function ' + name + r'\(', src)
    if not m:
        raise SystemExit(f'Color Studio に function {name} が無い')
    i, depth = src.index('{', m.start()), 0
    for j in range(i, len(src)):
        depth += {'{': 1, '}': -1}.get(src[j], 0)
        if depth == 0:
            return src[m.start():j + 1]
    raise SystemExit(f'{name} の終わりが見つからない')


def grab_const(src, name):
    m = re.search(r'const ' + name + r'=', src)
    if not m:
        raise SystemExit(f'Color Studio に const {name} が無い')
    return src[m.start():src.index(';', m.start()) + 1]


def build_core():
    s = CS.read_text(encoding='utf-8')
    # 埋めたプラグイン（color-core＝この写し自身など）の中身は外して、Color Studio 本体の式だけから抜き出す
    s = re.sub(r'/\*<plugin:([\w-]+)>\*/.*?/\*</plugin:\1>\*/', '', s, flags=re.S)
    a = s.index('const clamp=(x,a=0,b=1)')
    base = s[a:s.index('const fmt=x=>x.toFixed(2);', a)]
    if any(x in base for x in ('S.', 'document', 'window')):
        raise SystemExit('Color Studio の色の計算の塊に、画面や状態への参照が混ざった。抜き出し方を見直す')
    parts = [base, re.search(r'const STEPS=12,targets=\[[^\]]+\];', s).group(0), grab_function(s, 'apca'), grab_const(s, 'lc'),
             grab_const(s, 'isDarkBg'), grab_function(s, 'toneAt'), grab_function(s, 'tone'), grab_function(s, 'scale'), grab_function(s, 'foundation')]
    names = 'clamp,rad,norm,lin,gam,rgb,hex,lab,lch,polar,mapColor,labHex,mix,dist,lum,contrast,STEPS,targets,apca,lc,isDarkBg,toneAt,tone,scale,foundation'
    js = ('/* 生成物：plugins/color-kit/_src/build.py が apps/color-studio/index.html の「色のエンジン v3」から抜き出す。手で直さない。\n'
          ' * 式の正本は Color Studio。Color Studio を直したら build.py を流す（--check がずれを止める）。\n'
          ' * scale(h, bg) は bg を必ず渡す（Color Studio の既定の paper() はここに無い）。 */\n'
          '(function (root) {\n"use strict";\n' + '\n'.join(parts) + '\n'
          f'const API = {{ {names} }};\n'
          "if (typeof module !== 'undefined' && module.exports) module.exports = API;\n"
          'root.CSCore = API;\n})(typeof window !== "undefined" ? window : globalThis);\n')
    put(KIT / 'core/cs-core.js', js)


# ---------- 2. 画像から色を抜き出す ----------
M1 = np.array([[0.4122214708, 0.2119034982, 0.0883024619], [0.5363325363, 0.6806995451, 0.2817188376], [0.0514459929, 0.1073969566, 0.6299787005]])
M2 = np.array([[0.2104542553, 1.9779984951, 0.0259040371], [0.7936177850, -2.4285922050, 0.7827717662], [-0.0040720468, 0.4505937099, -0.8086757660]])


def srgb_to_oklab(rgb):
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    return np.cbrt(lin @ M1) @ M2


def oklab_to_hex(L, a, b):
    l_, m_, s_ = ((L + 0.3963377774 * a + 0.2158037573 * b) ** 3, (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, (L - 0.0894841775 * a - 1.2914855480 * b) ** 3)
    out = []
    for v in (4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_, -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_, -0.0041960863 * l_ - 0.7034186147 * m_ + 1.7076147010 * s_):
        v = min(1, max(0, v))
        out.append(round((12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055) * 255))
    return '#%02X%02X%02X' % tuple(out)


def lch_of(c):
    L, a, b = (float(x) for x in c)
    return L, math.hypot(a, b), (math.degrees(math.atan2(b, a)) + 360) % 360


def hexlch(h):
    return lch_of(srgb_to_oklab(np.array([[int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]]))[0])


def wcag(h1, h2):
    def lum(h):
        c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
        c = [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c]
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    x, y = lum(h1), lum(h2)
    return (max(x, y) + 0.05) / (min(x, y) + 0.05)


def hdiff(a, b):
    d = abs(a - b) % 360
    return min(d, 360 - d)


def load_lab(path, side):
    img = cv2.imread(str(path))
    if img is None:
        raise SystemExit(f'画像を読めない: {path}')
    img = img[:, :, ::-1]
    h, w = img.shape[:2]
    sc = side / max(h, w)
    img = cv2.resize(img, (max(1, int(w * sc)), max(1, int(h * sc))), interpolation=cv2.INTER_AREA)
    return srgb_to_oklab(img.reshape(-1, 3).astype(np.float64) / 255).reshape(img.shape)


def extract(path, k=8):
    """色と面積を返す。lab は使い方を数えるために残す（保存の前に消す）"""
    px = load_lab(path, 200).reshape(-1, 3).astype(np.float32)
    cv2.setRNGSeed(7)
    _, lab_, ctr = cv2.kmeans(px, k, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 60, 1e-4), 4, cv2.KMEANS_PP_CENTERS)
    area = np.bincount(lab_.ravel(), minlength=k) / len(lab_)
    cols = []
    for c, ar in sorted(zip(ctr, area), key=lambda x: -x[1]):
        L, C, H = lch_of(c)
        cols.append({'hex': oklab_to_hex(*(float(x) for x in c)), 'area': round(float(ar), 4), 'L': round(L, 4), 'C': round(C, 4), 'H': round(H, 1), 'lab': [float(x) for x in c], 'parts': [[float(x) for x in c]]})
    merged = []  # 近い色（OKLab で 0.05 未満）はまとめる
    for c in cols:
        for m in merged:
            if math.dist(c['lab'], m['lab']) < 0.05:
                m['area'] = round(m['area'] + c['area'], 4)
                m['parts'] += c['parts']
                break
        else:
            merged.append(c)
    return merged


def roles(cols):
    """紙・墨・強い色の家族を決める。
    紙：明るく色の薄い面のうち一番広いもの（無ければ一番広い面）
    墨：紙との明暗差 4.5 以上の、鮮やかすぎない色のうち一番暗いもの。無ければ「墨なし」（字も強い色で刷っている）
    強い色：鮮やかな色（C≥0.06・面積 1.5% 以上）。色相が 25° 以内のものは同じ家族（光と影の濃淡）として1つにまとめる"""
    light = [c for c in cols if c['L'] > 0.8 and c['C'] < 0.06]
    paper = max(light, key=lambda c: c['area']) if light else cols[0]
    rest = [c for c in cols if c is not paper]
    inks = [c for c in rest if c['area'] >= 0.015 and c['C'] < 0.16 and wcag(c['hex'], paper['hex']) >= 4.5]
    ink = min(inks, key=lambda c: c['L']) if inks else None
    fam = []
    for c in sorted([c for c in rest if c is not ink and c['C'] >= 0.06 and c['area'] >= 0.015], key=lambda c: -c['area']):
        for f in fam:
            if hdiff(f['H'], c['H']) < 25:
                f['area'] = round(f['area'] + c['area'], 4)
                f['members'].append(c)
                break
        else:
            fam.append(dict(c, members=[c]))
    return paper, ink, fam[:3], bool(light)


def unyellow(cols, paper, ok_paper, limit=0.02):
    """紙の黄ばみを直す。紙が「明るく色の薄い面」（写真の照明・スキャンで黄ばむ範囲）で、鮮やかさが limit を超えるときだけ、
    全部の色の a・b を同じだけずらして紙を limit にする。明るさ（L）は変えない。色の付いた紙（C≥0.06）は意図なので直さない"""
    _, pa, pb = paper['lab']
    pc = math.hypot(pa, pb)
    if not ok_paper or pc <= limit:
        return None
    f = 1 - limit / pc
    da, db = pa * f, pb * f
    for c in cols:
        L, a, b = c['lab']
        c['lab'] = [L, a - da, b - db]
        c['hex'] = oklab_to_hex(*c['lab'])
        _, C, H = lch_of(c['lab'])
        c['C'], c['H'] = round(C, 4), round(H, 1)
    return {'paperC': [round(pc, 4), limit], 'shift': [round(-da, 4), round(-db, 4)]}


def usage(path, cols, paper, ink, fam, ground):
    """面積の割合と、主色の使い方を数える。
    主色の使い方：長い辺 400px で、各画素を一番近い色に分け、主色の家族の画素の太さを距離変換で測る。
    太さ 12px（長い辺の 3%）以上の画素が半分以上なら surface（面・太い大きな字）、15% 以下なら text（細い字・線）。
    その間・主色の画素が 1% 未満・写真で散らばっているものは unknown（決めない）
    地：paper（明るい紙）・color（色の地。地の色は主色の面として数え、紙の面積は 0）・dark（暗い地。紙と墨の分布には入れない）"""
    area = {'paper': 0.0 if ground == 'color' else paper['area'], 'ink': ink['area'] if ink else 0.0,
            'primary': fam[0]['area'] if fam else 0.0, 'secondary': fam[1]['area'] if len(fam) > 1 else 0.0}
    area['other'] = max(0.0, 1 - sum(area.values()))
    area = {k: round(v, 4) for k, v in area.items()}
    primary_as = None
    if fam:
        lab = load_lab(path, 400)
        h, w = lab.shape[:2]
        centers, owner = [], []
        for i, c in enumerate(cols):
            for part in c['parts']:
                centers.append(part); owner.append(i)
        centers, owner = np.array(centers), np.array(owner)
        near = owner[((lab.reshape(-1, 1, 3) - centers[None]) ** 2).sum(-1).argmin(1)].reshape(h, w)
        idx = [cols.index(m) for m in fam[0]['members']]
        mask = np.isin(near, idx).astype(np.uint8)
        mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
        n = int(mask.sum())
        if n < 0.01 * h * w:
            primary_as = 'unknown'
        else:
            dt = cv2.distanceTransform(mask, cv2.DIST_L2, 5)
            thick = float((dt >= 6).sum()) / n
            primary_as = 'surface' if thick >= 0.5 else 'text' if thick <= 0.15 else 'unknown'
    ink_kind = 'none' if not ink else 'colored' if ink['C'] > 0.04 else 'neutral'
    return {'area': area, 'primaryAs': primary_as, 'ink': ink_kind, 'ground': ground}


def ref_titles():
    return {m.group(1): m.group(2) for m in re.finditer(r"\{ id: '(F\d+)', title: '([^']*)'", FORMKIT.read_text(encoding='utf-8'))}


def analyze(path):
    """1枚を測る：色・役割・黄ばみの直し・使い方"""
    cols = extract(path)
    paper, ink, fam, ok_paper = roles(cols)
    ground = 'paper' if ok_paper else 'color' if paper['C'] >= 0.06 else 'dark' if paper['L'] < 0.4 else 'paper'
    if ground == 'color':  # 色の地（黄色い紙に黒い字など）：地の色を主色の面として数える
        for f in fam:
            if hdiff(f['H'], paper['H']) < 25:
                f['area'] = round(f['area'] + paper['area'], 4)
                f['members'].insert(0, paper)
                fam.remove(f)
                fam.insert(0, f)
                break
        else:
            fam.insert(0, dict(paper, members=[paper]))
        fam = fam[:3]
    use = usage(path, cols, paper, ink, fam, ground)
    fix = unyellow(cols, paper, ok_paper)
    if fix:  # 直したあとの色で、墨の色付き・なしを数え直す
        use['ink'] = 'none' if not ink else 'colored' if ink['C'] > 0.04 else 'neutral'
    out = {'colors': [{k: c[k] for k in ('hex', 'area', 'L', 'C', 'H')} for c in cols], 'paper': paper['hex'], 'ink': ink['hex'] if ink else None,
           'accents': [{'hex': f['members'][0]['hex'], 'area': f['area']} for f in fam], 'usage': use}
    if fix:
        out['fix'] = fix
    return out


def build_corpus(style, cfg):
    titles = ref_titles()
    wk = {'core': 1.0, 'modern': cfg.get('modernWeight', 0.5)}
    items = []
    for rid in cfg['refs']:
        kind = 'modern' if rid in cfg.get('modern', []) else 'core'
        items.append({'id': rid, 'title': titles.get(rid, ''), 'kind': kind, 'w': wk[kind], **analyze(REPO / cfg['refDir'] / f'{rid}.jpg')})
    ext = cfg.get('external')
    if ext:  # 2023年以降の受賞作・最近のスイス・スタイル。画像はコミットしないので、無ければ前の corpus.json の数字を使う
        src = json.loads((KIT / style / ext['sources']).read_text(encoding='utf-8'))
        old_path = KIT / style / 'corpus.json'
        old = {it['id']: it for it in json.loads(old_path.read_text(encoding='utf-8'))['items']} if old_path.exists() else {}
        rec, missing = cfg['recency'], []
        for s in src['items']:
            if str(s['year']) not in rec:
                print('飛ばした（年が重みの表に無い。2022年以前は使わない）:', s['id'], s['year'])
                continue
            head = {'id': s['id'], 'title': s['title'], 'kind': s['kind'], 'w': rec[str(s['year'])], 'year': s['year'], 'author': s['author'],
                    'award': s['award'], 'url': s['url'], 'swiss': s['swiss']}
            imgs = [KIT / style / ext['dir'] / f"{s['id']}{e}" for e in ('.jpg', '.png')]
            img = next((x for x in imgs if x.exists()), None)
            if img:
                items.append({**head, **analyze(img)})
            elif s['id'] in old:
                items.append({**head, **{k: v for k, v in old[s['id']].items() if k not in head}})
            else:
                missing.append(s['id'])
        if missing:
            raise SystemExit(f"画像も前の数字も無い参考がある（{ext['dir']}/ に画像を置いて流す）: " + ', '.join(missing))
    for c in cfg.get('chosen', []):
        items.append({'id': c['id'], 'title': c['title'], 'kind': 'chosen', 'w': c['w'], 'colors': [],
                      'paper': c['paper'], 'ink': c['ink'], 'accents': [{'hex': h, 'area': None} for h in c['accents']]})
    corpus = {'style': style, 'generated_from': f"{cfg['refDir']} と {ext['dir'] if ext else ''}（長い辺 200px に縮めて OKLab で k-means、k=8。近い色・同じ色相の濃淡はまとめる）",
              'note': ('画像は保存しない（参考の画像はコミットしない）。数字だけ。紙が「明るく色の薄い面」で鮮やかさ 0.02 を超えるときは、照明の黄ばみとみなして全部の色の a・b を同じだけずらした（fix。明るさは変えない）。'
                       '細い字は縮めると消えるので、墨が「なし」になることがある。usage.area は紙・墨・主色・副色・その他の面積の割合。usage.primaryAs は主色が細い字・線（text）か面・太い字（surface）か。決められないものは unknown'),
              'items': items}
    put(KIT / style / 'corpus.json', json.dumps(corpus, ensure_ascii=False, indent=1) + '\n')
    return corpus


# ---------- 3. 分布を数える ----------
def stat(xs, ws, prior, k):
    """重み付きの平均と散らばり。prior を k 件ぶん混ぜる"""
    W = sum(ws)
    m = (sum(w * x for x, w in zip(xs, ws)) + prior[0] * k) / (W + k)
    v = (sum(w * (x - m) ** 2 for x, w in zip(xs, ws)) + prior[1] ** 2 * k) / (W + k)
    return {'mean': round(m, 4), 'sd': round(max(math.sqrt(v), 0.005), 4), 'n': len(xs)}


def wstat(xs, ws):
    W = sum(ws)
    if not W:
        return {'mean': 0.0, 'sd': 0.0, 'n': 0}
    m = sum(w * x for x, w in zip(xs, ws)) / W
    return {'mean': round(m, 4), 'sd': round(math.sqrt(sum(w * (x - m) ** 2 for x, w in zip(xs, ws)) / W), 4), 'n': len(xs)}


def shares(vals, ws, keys):
    W = sum(ws)
    return {k: round(sum(w for v, w in zip(vals, ws) if v == k) / W, 3) if W else 0.0 for k in keys}


def build_usage(items):
    """面積と使い方の分布（画像のある参考だけ。選んだ配色は面積が無いので入れない）"""
    its = [it for it in items if it.get('usage')]
    ws = [it['w'] for it in its]
    roles_ = ('paper', 'ink', 'primary', 'secondary', 'other')
    area = {r: wstat([it['usage']['area'][r] for it in its], ws) for r in roles_}
    by = {}
    for n in ('0', '1', '2', '3'):
        g = [it for it in its if str(len(it['accents'])) == n]
        if g:
            by[n] = {r: wstat([it['usage']['area'][r] for it in g], [it['w'] for it in g])['mean'] for r in roles_}
            by[n]['n'] = len(g)
    pa = [it for it in its if it['usage']['primaryAs']]
    return {'n': len(its), 'area': area, 'areaByAccents': by,
            'primaryAs': shares([it['usage']['primaryAs'] for it in pa], [it['w'] for it in pa], ('text', 'surface', 'unknown')),
            'ink': shares([it['usage']['ink'] for it in its], ws, ('colored', 'neutral', 'none')),
            'ground': shares([it['usage']['ground'] for it in its], ws, ('paper', 'color', 'dark')),
            'byKind': {k: len([it for it in its if it['kind'] == k]) for k in sorted({it['kind'] for it in its})}}


def build_model(style, cfg, corpus):
    pr, k = cfg['prior'], cfg['priorWeight']
    pL, pC, pw, iL, iC, iw, aL, aC, aw, rel, hues = [], [], [], [], [], [], [], [], [], [], []
    colored = noink = 0.0
    counts = {}
    for it in corpus['items']:
        w = it['w']
        ground = it.get('usage', {}).get('ground', 'paper')
        if ground == 'paper':  # 紙と墨は、明るい紙の参考だけで数える（色の地・暗い地は主色と使い方の分布に入る）
            L, C, H = hexlch(it['paper'])
            pL.append(L); pC.append(C); pw.append(w)
            if it['ink']:
                L2, C2, H2 = hexlch(it['ink'])
                iL.append(L2); iC.append(C2); iw.append(w)
                colored += w * (C2 > 0.04)
            else:
                noink += w
        acc = [hexlch(a['hex']) for a in it['accents']]
        counts[str(len(acc))] = counts.get(str(len(acc)), 0) + 1
        for L3, C3, H3 in acc:
            aL.append(L3); aC.append(C3); aw.append(w); hues.append({'h': round(H3, 1), 'w': w})
        if acc:
            for _, _, H3 in acc[1:]:
                rel.append({'d': round(hdiff(acc[0][2], H3), 1), 'w': w, 'with': 'accent', 'from': it['id']})
            if it['ink'] and hexlch(it['ink'])[1] > 0.04:
                rel.append({'d': round(hdiff(acc[0][2], hexlch(it['ink'])[2]), 1), 'w': w, 'with': 'ink', 'from': it['id']})
    centers = list(range(0, 181, 30))
    bins = [0.0] * len(centers)
    for d, v in pr['relation'].items():  # 先に置いた型（prior）
        bins[centers.index(int(d))] += v
    for r in rel:
        bins[min(len(centers) - 1, round(r['d'] / 30))] += r['w']
    tot = sum(bins)
    n = len(corpus['items'])
    model = {
        'style': style, 'version': 2,
        'source': f"参考 {n} 件（{cfg['refDir']} の F01〜F10、2023年以降の受賞作・最近のスイス・スタイル、選んだ配色）。新しいものほど重い（{cfg.get('recency')}）。prior の重み {k} 件ぶん",
        'paper': {'L': stat(pL, pw, pr['paperL'], k), 'C': stat(pC, pw, pr['paperC'], k), 'warmHue': pr['warmHue']},
        'ink': {'L': stat(iL, iw, pr['inkL'], k), 'C': stat(iC, iw, pr['inkC'], k),
                'coloredShare': round((colored + pr['coloredInk'] * k) / (sum(iw) + k), 3), 'noneShare': round(noink / sum(pw), 3)},
        'accent': {'L': stat(aL, aw, pr['accentL'], k), 'C': stat(aC, aw, pr['accentC'], k), 'count': counts},
        'relation': {'centers': centers, 'bins': [round(b / tot, 3) for b in bins], 'samples': rel},
        'hues': hues,
        'usage': build_usage(corpus['items']),
        'rules': cfg['rules']
    }
    put(KIT / style / 'model.json', json.dumps(model, ensure_ascii=False, indent=1) + '\n')
    return model


# ---------- 4. 見本帳 ----------
def build_page(style, corpus, model, cfg):
    t = (HERE / 'template.html').read_text(encoding='utf-8')
    sets = None
    sj, sjs = KIT / style / 'sets/sets.json', KIT / style / 'sets/sets.js'
    if sj.exists():  # 見本の組：説明（sets.json）と描く関数（sets.js）の id がそろっているか
        sets = json.loads(sj.read_text(encoding='utf-8'))
        js = sjs.read_text(encoding='utf-8')
        lost = [x['id'] for x in sets['sets'] if f"'{x['id']}'(c" not in js and f"{x['id']}(c" not in js]
        if lost:
            raise SystemExit('sets.json にあって sets.js に無い組: ' + ', '.join(lost))
    sample = REPO / 'apps/editorial-studio/data/noe-hero/fully-remote-not-cutting-corners.jpg'
    photo = 'data:image/jpeg;base64,' + base64.b64encode(sample.read_bytes()).decode()
    data = json.dumps({'photo': photo, 'style': style, 'label': cfg['label'], 'corpus': corpus, 'model': model, 'refBase': cfg['refBase'], 'sets': sets}, ensure_ascii=False).replace('</', '<\\/')
    put(KIT / style / 'index.html', t.replace('<!--SWISS-HEAD-->', HEAD.read_text(encoding='utf-8')).replace('/*DATA*/', data))
    build_embed(style, t, {'photo': EMBED_PHOTO, 'style': style, 'label': cfg['label'], 'corpus': corpus, 'model': model,
                           'refBase': EMBED_BASE + cfg['refBase'].replace('../../../', ''), 'sets': sets})


# ---------- 5. ほかのアプリに埋める部品 ----------
# 埋める先は apps/<アプリ>/index.html（リポジトリの根から2段下）。画像はその場所からの相対パスにする（base64 で持たない）
EMBED_BASE = '../../'
EMBED_PHOTO = EMBED_BASE + 'apps/editorial-studio/data/noe-hero/fully-remote-not-cutting-corners.jpg'


def shadow_css(css):
    """ページ全体に掛ける CSS を、shadow root の中で効く形に直す（:root・html・body → :host）"""
    for a, b in ((':root[data-theme=light]', ':host([data-theme=light])'), (':root[data-theme=dark]', ':host([data-theme=dark])'),
                 (':root', ':host'), ('body th{', 'th{'), ('html{', ':host{'), ('body{', ':host{'), ('body {', ':host {')):
        css = css.replace(a, b)
    return css


def build_embed(style, t, data):
    head = HEAD.read_text(encoding='utf-8')
    css = re.findall(r'<style[^>]*>(.*?)</style>', head, re.S) + re.findall(r'<style>(.*?)</style>', t, re.S)
    region = lambda n: re.sub(r'<style>.*?</style>\s*', '', t[t.index(f'<!--ck:{n}-->') + len(f'<!--ck:{n}-->'):t.index(f'<!--/ck:{n}-->')], flags=re.S).strip()
    scripts = re.findall(r'<script>\n(\{.*?\})\n</script>', t, re.S)
    if len(scripts) != 1:
        raise SystemExit('template.html の本体の script（<script>{ … }</script>）が1つでない')
    fonts = re.search(r'<link href="(https://fonts\.googleapis\.com/[^"]+)" rel="stylesheet">', head)
    js = ('/* 生成物：plugins/color-kit/_src/build.py が _src/template.html から作る。手で直さない。\n'
          ' * Swiss Palette Engine の「作る所」（条件・保存した配色・8案）と「見本」（プレビュー・知っている配色・参考）を、\n'
          ' * ほかのアプリに shadow root で埋める。見た目と動きは単体の swiss/index.html と同じ（同じ template.html から作る）。\n'
          ' * 先に cs-core.js・engine.js・distribution.js・texture-kit・poster-kit・form-kit・swiss/preview.js・swiss/sets/sets.js を読む。\n'
          ' *   ColorKitSwissEmbed.mount({ engine: 要素, bottom: 要素, onPick(p) })  // p は選んだ配色（紙・墨・主色・副色・面積）。ColorKitSwissEmbed.model は分布\n'
          ' *   操作画面のテーマは documentElement の data-theme に合わせる。 */\n'
          '(function (root) {\n"use strict";\n'
          f'const CSS = {json.dumps(shadow_css(chr(10).join(css)), ensure_ascii=False)};\n'
          f'const PARTS = {json.dumps({"engine": region("engine"), "bottom": region("bottom")}, ensure_ascii=False)};\n'
          f'const FONTS = {json.dumps(fonts.group(1) if fonts else "")};\n'
          f'const DATA = {json.dumps(data, ensure_ascii=False)};\n'
          'function run() {\n' + scripts[0] + '\n}\n'
          'function mount(o) {\n'
          '  const doc = document, roots = [], hosts = [];\n'
          '  if (FONTS && !doc.querySelector(\'link[href="\' + FONTS + \'"]\')) { const l = doc.createElement(\'link\'); l.rel = \'stylesheet\'; l.href = FONTS; doc.head.append(l); }\n'
          '  for (const k of [\'engine\', \'bottom\']) {\n'
          '    const el = o[k]; if (!el) continue;\n'
          '    const sr = el.shadowRoot || el.attachShadow({ mode: \'open\' });\n'
          '    sr.innerHTML = \'<style>\' + CSS + \':host{display:block}</style>\' + PARTS[k];\n'
          '    el.dataset.ckPart = k; roots.push(sr); hosts.push(el);\n'
          '  }\n'
          '  const theme = () => { const t = doc.documentElement.dataset.theme; for (const h of hosts) { if (t === \'dark\' || t === \'light\') h.dataset.theme = t; else delete h.dataset.theme; } };\n'
          '  theme(); new MutationObserver(theme).observe(doc.documentElement, { attributes: true, attributeFilter: [\'data-theme\'] });\n'
          '  root.ColorKitHost = { data: DATA, onPick: o.onPick,\n'
          '    q: (s) => { for (const r of roots) { const e = r.querySelector(s); if (e) return e; } return null; },\n'
          '    qa: (s) => roots.flatMap((r) => [...r.querySelectorAll(s)]) };\n'
          '  run();\n'
          '  return { roots };\n'
          '}\n'
          f'root.ColorKitSwissEmbed = {{ mount, style: {json.dumps(style)}, model: DATA.model }};\n'
          '})(window);\n')
    put(KIT / style / 'embed.js', js.replace('</script', '<\\/script'))


build_core()
for st in STYLES:
    cfg = json.loads((KIT / st / 'style.json').read_text(encoding='utf-8'))
    cor = build_corpus(st, cfg)
    mod = build_model(st, cfg, cor)
    if (HERE / 'template.html').exists():
        build_page(st, cor, mod, cfg)
if CHECK:
    if changed:
        print('ずれている（python plugins/color-kit/_src/build.py を流す）:', ', '.join(changed))
        sys.exit(1)
    print('color-kit は正本と一致（core/cs-core.js と', ', '.join(STYLES), 'の corpus・model・index）')
