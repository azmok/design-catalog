"""Project Map を作る（Gやん #66 の見た目と組み立て。中身は各リポジトリの進み具合の正本から読む。クラやん 2026-12-13）。

正本（あずまの決定 2026-12-13）：
- 案件の中身は、そのリポジトリの進み具合のデータの "map"。design-catalog は spec/ai/progress.json、ai-brains はルートの progress.json。
- 件数や工程は、元のデータ（progress.json の phases・data/info/・apps/*/plan.json）から数える。文の中の {名前} に入る。
- このリポジトリのルートの project-map.html は design-catalog の案件だけ。全体は ai-brains のルートの project-map.html（ai-brains の tools/project-map/build.mjs が、この道具を --with 付きで流す）。

使い方：
    python scripts/build_project_map.py            # design-catalog の project-map.html を作る
    python scripts/build_project_map.py --check    # 作り直しが要るか（CI の build-check も流す）
    python scripts/build_project_map.py --with <ai-brains>/progress.json --out <ai-brains>/project-map.html
    python scripts/build_project_map.py --inputs-hash   # 元のデータの指紋（ai-brains の終わり際のガードが比べる）
"""
from collections import Counter
from html import escape as esc
from pathlib import Path
from string import Template
import argparse
import hashlib
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'project-map.html'
TEMPLATE = ROOT / 'templates/project-map/workspace.template'
PROGRESS = 'spec/ai/progress.json'
STATES = {'done':'完了','doing':'進行中','active':'検証中','ready':'準備済み',
          'todo':'未着手','undecided':'未定','wait':'確認待ち','unknown':'未確認','planned':'予定','blocked':'保留'}


def read(path):
    return json.loads((ROOT / path).read_text(encoding='utf8'))


def inputs():
    """この道具が読むファイル（指紋の元）。並びは固定"""
    files = [PROGRESS, 'spec/ai/taxonomy.json',
             *sorted(p.relative_to(ROOT).as_posix() for p in (ROOT / 'data').rglob('*.json')),
             *sorted(p.relative_to(ROOT).as_posix() for p in ROOT.glob('apps/*/plan.json')),
             'scripts/build_project_map.py', 'templates/project-map/workspace.template']
    return files


def fingerprint(files, base=ROOT):
    h = hashlib.sha256()
    for f in files:
        h.update(f.encode() + b'\0' + (base / f).read_bytes() + b'\0')
    return h.hexdigest()


def group(name, note, items):
    rows = []
    for key, status, title, body in items:
        rows.append(f'''<details class="row {status}">
<summary><small>{esc(key)}</small><b>{esc(title)}</b><span>{STATES[status]}</span></summary>
<p>{esc(body)}</p></details>''')
    return f'<h3>{esc(name)}</h3><p class="note">{esc(note)}</p>' + '\n'.join(rows)


def counts(states):
    counts = Counter(states)
    return '　'.join(f'{STATES[k]} {n}' for k,n in counts.items())


def project(key, title, plan, role, past, now, future, action, content, links, gauge_on, domains):
    gauge = ''
    if gauge_on:
        main_states = re.findall(r'class="row (\w+)"',content.split('<h3>')[1])
        marks = ''.join(f'<i class="{state}"></i>' for state in main_states)
        gauge = f'<span class="gauge" aria-hidden="true">{marks}</span><span class="counts">{counts(main_states)}</span>'
    refs = ''.join(f'<a target="_blank" rel="noopener" href="{esc(url)}">{esc(label)} ↗</a>' for label,url in links)
    line = ''.join(f'<div><small>{label}</small><i></i>{esc(text)}</div>'
                   for label,text in zip(['PAST　完了','NOW　現在','NEXT　次'],[past,now,future]))
    return f'''
<article id="{key}">
<details class="project">
<summary><span class="title"><b>{esc(title)}</b><em>{esc(plan)}</em>{gauge}</span>
<span class="now">{esc(now)}</span><span class="expand" aria-hidden="true"></span></summary>
<div class="detail">
<p class="role">{esc(role)}</p><div class="track">{line}</div>
<div class="action"><strong>次の一手</strong>{esc(action)}</div>
<div class="phases">{content}</div>
<footer>{refs}</footer>
</div></details>
{domains}</article>'''


# ---------------------------------------------------------------- 元のデータから数える値（文の中の {名前}）

def catalog_facts():
    p = read(PROGRESS)
    info = [entry for f in ['ia','layout','section','ui'] for entry in read('data/info/'+f+'.v0.json')]
    return {'phases_n': len(p['phases']), 'updated': p['updated'],
            'info_total': sum(len(read(f.relative_to(ROOT))) for f in (ROOT/'data/info').glob('*.json')),
            'info_added': len(info), 'info_stable': sum(x['status']=='stable' for x in info),
            'info_drafts': '、'.join(x['name'] for x in info if x['status']=='draft')}


def plan_facts(path):
    f = read(path)
    return {'stages_n': len(f['stages']), 'plan_title': f['title'], 'version': f['version'], 'plan_next': f['next'],
            'plan_date': f['updated'].split()[0], 'evidence': f['evidence']}


def split_progress(prog, taxonomy, entries):
    """Assign phases and entries once via the same categories used by the catalog tree."""
    catalog = next(p for p in prog['map']['projects'] if p['key'] == 'catalog')
    categories = {c['name']: c['pillar'] for c in taxonomy['categories']}
    domains = {d['name']: d['categories'] for d in taxonomy['domains']}
    tracks = []
    owners = {}
    shared = []
    for spec in catalog['domains']:
        names = domains[spec['name']]
        track = dict(spec, categories=names, phases=[], entries=[])
        tracks.append(track)
        for pillar in {categories[name] for name in names}:
            if pillar in owners:
                raise ValueError(f'Duplicate domain for {pillar}')
            owners[pillar] = track
    if len(tracks) != len(domains):
        raise ValueError('Every design domain needs a progress record')
    for phase in prog['phases']:
        if phase.get('pillar'):
            owners[phase['pillar']]['phases'].append(phase)
        else:
            shared.append(phase)
    for entry in entries:
        owners[entry['pillar']]['entries'].append(entry)
    return tracks, shared


def phase_rows(phases):
    return [(str(i).zfill(2), t['status'], t['name'].replace('（templates）',''), t['owner']+' ｜ '+t['detail'])
            for i,t in enumerate(phases,1)]


def domain_panel(track, facts):
    entries = track['entries']
    confirmed = sum(e['status'] == 'stable' for e in entries)
    examples = sum(bool(e.get('references')) for e in entries)
    rows = phase_rows(track['phases'])
    summary = counts(row[1] for row in rows)
    evidence = [[fill(value, facts) for value in row] for row in track['rows']]
    links = ''.join(f'<a href="https://github.com/azmok/design-catalog/blob/main/{esc(path)}" target="_blank" rel="noopener">{esc(label)} ↗</a>'
                    for label, path in track['links'])
    return f'''<details class="domain" id="{esc(track['id'])}">
<summary>
<small>{esc(track['name'])}</small>
<strong>{esc(track['label'])}</strong>
<span class="domain-count">調査計画 {len(rows)}項目　{summary}</span>
<span>{esc(track['now'])}</span>
<span class="domain-next">次の担当　{esc(track['owner'])}</span>
</summary>
<div class="domain-body">
<p class="note">{esc(' / '.join(track['categories']))}</p>
<div class="action"><strong>次の判断</strong>{esc(track['action'])}</div>
{group('調査計画', '台帳の工程を開くと、担当と内容を確認できる。', rows)}
<h3>登録状況</h3>
<p>{esc(track['label'])} {len(entries)}件 · 実例付き {examples}件 · 承認済み {confirmed}件</p>
{group('関連資料と検証', track['evidence'], evidence)}
<footer>{links}</footer>
</div></details>'''


def plan_rows(path):
    return [(v['id'],v['state'],v['title'],v['implementation']+' ｜ 確認条件　'+v['acceptance']) for v in read(path)['stages']]


def fill(text, facts):
    def one(m):
        if m.group(1) not in facts:
            raise KeyError(f'{{{m.group(1)}}} に入れる値が無い：{text[:40]}')
        return str(facts[m.group(1)])
    return re.sub(r'\{(\w+)\}', one, text)


def render(p):
    facts = {}
    panels = ''
    shared = []
    if p.get('facts') == 'catalog':
        facts = catalog_facts()
        entries = [e for path in sorted((ROOT / 'data').rglob('*.json')) for e in read(path)]
        tracks, shared = split_progress(read(PROGRESS), read('spec/ai/taxonomy.json'), entries)
        panels = '<div class="domains">' + ''.join(domain_panel(t, facts) for t in tracks) + '</div>'
    elif str(p.get('facts', '')).startswith('plan:'):
        facts = plan_facts(p['facts'][5:])
    content = ''
    for g in p['groups']:
        src = g.get('from')
        if src == 'shared':
            rows = phase_rows(shared)
        elif src == 'plan':
            rows = plan_rows(p['facts'][5:])
        elif src == 'phases':
            rows = phase_rows(read(PROGRESS)['phases'])
        else:
            rows = [tuple(fill(x, facts) for x in r) for r in g['rows']]
        content += group(fill(g['name'], facts), fill(g['note'], {**facts, 'counts': counts(r[1] for r in rows)}), rows)
    if p.get('jump'):
        content += f'<a class="jump" href="{esc(p["jump"][1])}">{esc(p["jump"][0])}</a>'
    f = lambda k: fill(p[k], facts)
    return project(p['key'], f('title'), f('plan'), f('role'), f('past'), f('now'), f('next'), f('action'),
                   content, [tuple(l) for l in p['links']], p.get('gauge', False), panels)


def relations(rows):
    def node(n):
        return f'<a class="node{" focus" if len(n) > 3 and n[3] else ""}" href="#{esc(n[0])}">{esc(n[1])}<small>{esc(n[2])}</small></a>'
    out = []
    for r in rows:
        if 'node' in r: out.append(node(r['node']))
        elif 'text' in r: out.append(f'<div>{esc(r["text"])}</div>')
        else: out.append(f'<section class="pair">{node(r["pair"][0])}<div>{esc(r["pair"][1])}</div>{node(r["pair"][2])}</section>')
    return '\n'.join(out)


def page(page_cfg, projects, dates, meta):
    order = page_cfg.get('order') or [p['key'] for p in projects]
    by = {p['key']: p for p in projects}
    missing = [k for k in order if k not in by]
    if missing:
        raise KeyError(f'案件のデータが無い：{missing}')
    nav_links = list(page_cfg['links'])
    if 'catalog' in order:
        nav_links[0:0] = [(t['label'] + ' ↓', '#' + t['id']) for t in by['catalog'].get('domains', [])]
    date = max(d[:10] for d in dates).replace('-', '.')
    links = ''.join(f'<a href="{esc(u)}">{esc(t)}</a>' for t, u in nav_links)
    return Template(TEMPLATE.read_text(encoding='utf8')).substitute(
        meta=meta, date=date, headline='<br>'.join(esc(x) for x in page_cfg['headline']), lead=esc(page_cfg['lead']),
        links=links, count=esc(fill(page_cfg['count'], {'n': len(order)})), relations=relations(page_cfg['relations']),
        end=esc(page_cfg['end']), projects='\n'.join(render(by[k]) for k in order))


def build(with_path=None):
    own = read(PROGRESS)
    projects = list(own['map']['projects'])
    dates = [own['updated'], *(read(p)['updated'] for p in (x.relative_to(ROOT) for x in ROOT.glob('apps/*/plan.json')))]
    meta = f'<meta name="map-input" content="design-catalog {fingerprint(inputs())}">\n'
    cfg = own['map']['page']
    if with_path:
        raw = Path(with_path).read_bytes()
        other = json.loads(raw)
        projects += other['map']['projects']
        dates.append(other['updated'])
        cfg = other['map']['page']
        meta += f'<meta name="map-input" content="ai-brains {hashlib.sha256(raw).hexdigest()}">\n'
    return page(cfg, projects, dates, meta)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--check', action='store_true')
    ap.add_argument('--with', dest='with_path')
    ap.add_argument('--out')
    ap.add_argument('--inputs-hash', action='store_true')
    a = ap.parse_args()
    if a.inputs_hash:
        print(fingerprint(inputs()))
        sys.exit(0)
    out = Path(a.out) if a.out else OUTPUT
    html = build(a.with_path)
    if a.check:
        if not out.exists() or out.read_text(encoding='utf8') != html:
            sys.exit('Run python scripts/build_project_map.py and review the map.')
    else:
        out.write_text(html, encoding='utf8')
