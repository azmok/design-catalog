"""Color Kit の組み立て（core と流儀ごとのエンジン）。
  python plugins/color-kit/_src/build.py          作る
  python plugins/color-kit/_src/build.py --check  ずれていたら 1 で終わる

流れ（どの流儀でも同じ。流儀は STYLES に1行足し、<流儀>/style.json を置けば増やせる）
  1. core/cs-core.js：Color Studio（apps/color-studio/index.html）の「色のエンジン v3」の関数をそのまま抜き出す（式を二重に持たない）
  2. <流儀>/corpus.json：その流儀の参考画像から、色と面積と役割（紙・墨・強い色）を抜き出す（画像は保存しない。数字だけ）
  3. <流儀>/model.json：corpus から分布を数える。データが少ないうちは style.json の prior（先に置いた値）に寄る
  4. <流儀>/index.html：見本帳（_src/template.html から）
"""
import json, math, re, sys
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


def extract(path, k=8):
    img = cv2.imread(str(path))[:, :, ::-1]
    h, w = img.shape[:2]
    sc = 200 / max(h, w)
    img = cv2.resize(img, (max(1, int(w * sc)), max(1, int(h * sc))), interpolation=cv2.INTER_AREA)
    px = srgb_to_oklab(img.reshape(-1, 3).astype(np.float64) / 255).astype(np.float32)
    cv2.setRNGSeed(7)
    _, lab_, ctr = cv2.kmeans(px, k, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 60, 1e-4), 4, cv2.KMEANS_PP_CENTERS)
    area = np.bincount(lab_.ravel(), minlength=k) / len(lab_)
    cols = []
    for c, ar in sorted(zip(ctr, area), key=lambda x: -x[1]):
        L, C, H = lch_of(c)
        cols.append({'hex': oklab_to_hex(*(float(x) for x in c)), 'area': round(float(ar), 4), 'L': round(L, 4), 'C': round(C, 4), 'H': round(H, 1), 'lab': [float(x) for x in c]})
    merged = []  # 近い色（OKLab で 0.05 未満）はまとめる
    for c in cols:
        for m in merged:
            if math.dist(c['lab'], m['lab']) < 0.05:
                m['area'] = round(m['area'] + c['area'], 4)
                break
        else:
            merged.append(c)
    for c in merged:
        del c['lab']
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
                break
        else:
            fam.append(dict(c))
    return paper, ink, fam[:3]


def ref_titles():
    return {m.group(1): m.group(2) for m in re.finditer(r"\{ id: '(F\d+)', title: '([^']*)'", FORMKIT.read_text(encoding='utf-8'))}


def build_corpus(style, cfg):
    titles = ref_titles()
    items = []
    for rid in cfg['refs']:
        p = REPO / cfg['refDir'] / f'{rid}.jpg'
        cols = extract(p)
        paper, ink, fam = roles(cols)
        items.append({'id': rid, 'title': titles.get(rid, ''), 'kind': 'modern' if rid in cfg.get('modern', []) else 'core',
                      'colors': cols, 'paper': paper['hex'], 'ink': ink['hex'] if ink else None,
                      'accents': [{'hex': f['hex'], 'area': f['area']} for f in fam]})
    for c in cfg.get('chosen', []):
        items.append({'id': c['id'], 'title': c['title'], 'kind': 'chosen', 'w': c['w'], 'colors': [],
                      'paper': c['paper'], 'ink': c['ink'], 'accents': [{'hex': h, 'area': None} for h in c['accents']]})
    corpus = {'style': style, 'generated_from': f"{cfg['refDir']}（長い辺 200px に縮めて OKLab で k-means、k=8。近い色・同じ色相の濃淡はまとめる）",
              'note': '画像は保存しない。数字だけ。写真やスキャンは照明で紙が黄ばみやすい。細い字は縮めると消えるので、墨が「なし」になることがある', 'items': items}
    put(KIT / style / 'corpus.json', json.dumps(corpus, ensure_ascii=False, indent=1) + '\n')
    return corpus


# ---------- 3. 分布を数える ----------
def stat(xs, prior, k):
    n = len(xs)
    m = (sum(xs) + prior[0] * k) / (n + k)
    v = (sum((x - m) ** 2 for x in xs) + prior[1] ** 2 * k) / (n + k)
    return {'mean': round(m, 4), 'sd': round(max(math.sqrt(v), 0.005), 4), 'n': n}


def build_model(style, cfg, corpus):
    pr, k = cfg['prior'], cfg['priorWeight']
    wk = {'core': 1.0, 'modern': cfg.get('modernWeight', 0.5)}
    wt = lambda it: it.get('w', wk.get(it['kind'], 1.0))
    pL, pC, iL, iC, aL, aC, rel, hues = [], [], [], [], [], [], [], []
    colored = noink = 0
    counts = {}
    for it in corpus['items']:
        L, C, H = hexlch(it['paper'])
        pL.append(L); pC.append(C)
        if it['ink']:
            L2, C2, H2 = hexlch(it['ink'])
            iL.append(L2); iC.append(C2)
            colored += C2 > 0.04
        else:
            noink += 1
        acc = [hexlch(a['hex']) for a in it['accents']]
        counts[str(len(acc))] = counts.get(str(len(acc)), 0) + 1
        for L3, C3, H3 in acc:
            aL.append(L3); aC.append(C3); hues.append({'h': round(H3, 1), 'w': wt(it)})
        if acc:
            for _, _, H3 in acc[1:]:
                rel.append({'d': round(hdiff(acc[0][2], H3), 1), 'w': wt(it), 'with': 'accent', 'from': it['id']})
            if it['ink'] and hexlch(it['ink'])[1] > 0.04:
                rel.append({'d': round(hdiff(acc[0][2], hexlch(it['ink'])[2]), 1), 'w': wt(it), 'with': 'ink', 'from': it['id']})
    centers = list(range(0, 181, 30))
    bins = [0.0] * len(centers)
    for d, v in pr['relation'].items():  # 先に置いた型（prior）
        bins[centers.index(int(d))] += v
    for r in rel:
        bins[min(len(centers) - 1, round(r['d'] / 30))] += r['w']
    tot = sum(bins)
    n = len(corpus['items'])
    model = {
        'style': style, 'version': 1,
        'source': f"参考 {n} 枚（{cfg['refDir']}）。データが少ないうちは prior に寄る（prior の重み {k} 件ぶん）",
        'paper': {'L': stat(pL, pr['paperL'], k), 'C': stat(pC, pr['paperC'], k), 'warmHue': pr['warmHue']},
        'ink': {'L': stat(iL, pr['inkL'], k), 'C': stat(iC, pr['inkC'], k),
                'coloredShare': round((colored + pr['coloredInk'] * k) / (len(iL) + k), 3), 'noneShare': round(noink / n, 3)},
        'accent': {'L': stat(aL, pr['accentL'], k), 'C': stat(aC, pr['accentC'], k), 'count': counts},
        'relation': {'centers': centers, 'bins': [round(b / tot, 3) for b in bins], 'samples': rel},
        'hues': hues,
        'rules': cfg['rules']
    }
    put(KIT / style / 'model.json', json.dumps(model, ensure_ascii=False, indent=1) + '\n')
    return model


# ---------- 4. 見本帳 ----------
def build_page(style, corpus, model, cfg):
    t = (HERE / 'template.html').read_text(encoding='utf-8')
    data = json.dumps({'style': style, 'label': cfg['label'], 'corpus': corpus, 'model': model, 'refBase': cfg['refBase']}, ensure_ascii=False).replace('</', '<\\/')
    put(KIT / style / 'index.html', t.replace('<!--SWISS-HEAD-->', HEAD.read_text(encoding='utf-8')).replace('/*DATA*/', data))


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
