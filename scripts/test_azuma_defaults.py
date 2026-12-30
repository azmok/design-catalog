"""あずまの既定（spec/ai/azuma-defaults.json）が、実物と食い違っていないかの検査（クラやん 2026-12-27）。標準の Python だけで動く。

見ること：参照先のファイルがある・書体が各正本で同じ・6配色の明暗差・絵だけのボタンに名前がある・出発点に全部の部品が入っている。
"""
import json, re, sys
from pathlib import Path

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'plugins/neu-kit'))
import palette  # noqa: E402

read = lambda p: (ROOT / p).read_text(encoding='utf-8')
fails = []


def ok(name, cond):
    if not cond:
        fails.append(name)


D = json.loads(read('spec/ai/azuma-defaults.json'))
for d in D['defaults']:
    for p in [d['source'], *d.get('also', [])]:
        ok(f"{d['id']}: {p} が無い", (ROOT / p).is_file())
for p in D['start'].values():
    ok(f'start: {p} が無い', (ROOT / p).is_file())

# 書体：mixed-type・スイスの土台・Neu Kit・既定の文が同じ組
T = json.loads(read('plugins/mixed-type/tokens.json'))
preset = next(p for p in T['presets'].values() if p['default'])
latin, ja = T['latin'][preset['latin']]['family'], T['japanese']['family']
swiss = json.loads(read('design-systems/visual-design/swiss-design/default/tokens.json'))
value = next(d['value'] for d in D['defaults'] if d['id'] == 'type')
for what, text in (('スイスの土台', swiss['type']['fonts']['jp']), ('parts.css', re.search(r'--neu-font:([^;]+)', read('plugins/neu-kit/parts.css'))[1]), ('azuma-defaults', value)):
    ok(f'{what} の書体が {latin}＋{ja} ではない', latin in text and ja in text)

# 6配色：文字 7・補助 4.5・アクセント 4.5・線 3 以上（ライトとダーク）
chosen = json.loads(read('plugins/color-kit/swiss/style.json'))['chosen']
ok('スイスの土台の配色が chosen と違う', [c['id'] for c in chosen] == [c['id'] for c in swiss['color']['palettes']])
for c in chosen:
    for dark in (False, True):
        t = palette.tokens(c['paper'], c['ink'], c['accents'], dark)
        for k, want in (('ink', 7), ('mute', 4.5), ('acc', 4.5)):
            r = palette.ratio(t[k], t['bg'])
            ok(f"{c['id']} {'ダーク' if dark else 'ライト'} {k} の明暗差 {r:.2f} < {want}", r >= want)
    ok(f"{c['id']} の紙と文字の明暗差", palette.ratio(c['paper'], c['ink']) >= 7)

# 絵だけのボタンに、読み上げの名前がある
icons = set(re.findall(r"^ (\w+):'<", read('plugins/neu-kit/neu-kit.js'), re.M))
for p in ('templates/neu-swiss-app/index.html', 'apps/typography-studio/index.html'):
    html = re.sub(r'<(script|style)\b.*?</\1>', '', read(p), flags=re.S)
    for tag, attrs, inner in re.findall(r'<(button)\b([^>]*)>(.*?)</button>', html, re.S):
        icon = re.search(r'data-icon="(\w+)"', attrs)
        ok(f'{p}: 絵 {icon and icon[1]} が neu-kit に無い', not icon or icon[1] in icons)
        ok(f'{p}: 名前の無いボタン {attrs[:60]}', re.sub(r'<[^>]+>', '', inner).strip() or 'aria-label=' in attrs)

# 出発点に、調整パネルのタブ・罫線・部品・保存が入っていて、罫線は初めはオフ（あずま 2026-12-30）
for p in ('templates/neu-swiss-app/index.html', *(f.relative_to(ROOT).as_posix() for f in sorted((ROOT / 'templates/neu-swiss-pages').rglob('*.html')))):
    html = re.sub(r'<style\b.*?</style>', '', read(p), flags=re.S)
    for what, want in (('タブ', 'data-neu-tabs='), ('罫線', 'data-editorial-slot="grid"'), ('部品', 'data-editorial-slot="parts"'), ('保存', 'id="sp-state"'), ('state-json', 'state-json'), ('組版の道具', 'data-dc-editor')):
        ok(f'{p}: 調整パネルに{what}が無い', want in html)
# 「俺のデフォルト」（あずま 2026-12-30）：出発点と4つの Studio は、柔らかい版の部品・凹凸・調整パネル1つ・状態の JSON を持つ
for p in ('templates/neu-swiss-app/index.html', *(f.relative_to(ROOT).as_posix() for f in sorted((ROOT / 'templates/neu-swiss-pages').rglob('*.html'))), *(f'apps/{a}-studio/index.html' for a in ('color', 'typography', 'flow', 'website'))):
    html = read(p)
    for what, want in (('柔らかい版の印', 'data-neu="soft"'), ('柔らかい版の CSS', '[data-neu=soft] .neu-btn' if 'pages' not in p else 'neu-kit/soft.css'), ('凹凸の文字', 'NeuRelief' if 'pages' not in p else 'neu-kit/relief.js'), ('調整パネルのタブ', 'data-neu-tabs='), ('罫線', '罫線' if 'color' in p else 'data-editorial-slot="grid"'), ('状態の JSON', 'StateJSON.attach(' if 'pages' not in p else 'state-json.js')):
        ok(f'{p}: {what}が無い', want in html)
ok('Editorial Studio の見た目が変わっている', 'data-neu="soft"' not in re.sub(r'<(script|style)\b.*?</\1>', '', read('apps/editorial-studio/index.html'), flags=re.S))
ok('罫線の初期値がオンになっている', 'lines:false' in read('plugins/editorial-controls/editor.js'))

print('\n'.join(fails) if fails else 'あずまの既定：OK')
sys.exit(bool(fails))
