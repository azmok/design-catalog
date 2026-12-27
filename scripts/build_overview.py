"""カタログの全体像（階層ツリー）と進み具合を、人間用の HTML にする。

読むもの：spec/ai/taxonomy.json・spec/ai/progress.json・data/**/*.json
見た目：ai-brains の skills/answer-style/answer.css（../ai-brains から読む）
書くもの：spec/human/overview.html

使い方：python scripts/build_overview.py [--by クラやん（チャット）]
"""
import argparse
import datetime
import html
import json
import pathlib
import sys
from zoneinfo import ZoneInfo


ROOT = pathlib.Path(__file__).resolve().parent.parent
CSS_CANDIDATES = [ROOT.parent / "ai-brains/skills/answer-style/answer.css"]
STATUS_LABEL = {"done": "完了", "doing": "進行中", "ready": "次にやる", "todo": "未着手", "undecided": "未定"}
STATUS_TAG = {"done": "green", "doing": "amber", "ready": "blue", "todo": "quiet", "undecided": "quiet"}
TL_CLASS = {"done": "", "doing": "now", "ready": "now", "todo": "next", "undecided": "next"}
PILLAR_NAME = {"info": "情報デザイン", "visual": "視覚デザイン", "flow": "フロー", "motion": "モーション"}

EXTRA_CSS = """
.ov-tree, .ov-tree ul { list-style: none; margin: 0; padding: 0; }
.ov-tree ul { margin-left: 10px; padding-left: 16px; border-left: 1px solid var(--ans-border); }
.ov-tree li { padding: 6px 0; }
.ov-node { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.ov-node-name { font-size: var(--ans-text-body); }
.ov-pillar > details > summary .ov-node-name { font-size: var(--ans-text-title2); font-weight: 700; }
.ov-branch > details > summary .ov-node-name { font-weight: 600; }
.ov-tree summary { cursor: pointer; list-style: none; display: flex; align-items: center; gap: 6px; }
.ov-tree summary::-webkit-details-marker { display: none; }
.ov-tree summary::before { content: "▸"; color: var(--ans-muted); font-size: var(--ans-text-footnote); width: 12px; flex: none; }
.ov-tree details[open] > summary::before { content: "▾"; }
.ov-axes { color: var(--ans-muted); font-size: var(--ans-text-footnote); }
.ov-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0 2px 12px; }
.ov-legend { display: flex; flex-wrap: wrap; gap: 8px 16px; margin-top: 12px; font-size: var(--ans-text-footnote); color: var(--ans-muted); }
.ov-legend span { display: inline-flex; align-items: center; gap: 6px; }
.ov-progress-table { margin-top: 24px; }
.ov-foot { margin-top: 48px; color: var(--ans-faint); font-size: var(--ans-text-footnote); }
"""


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


def esc(s):
    return html.escape(str(s), quote=True)


def load_entries():
    entries = []
    for f in sorted((ROOT / "data").rglob("*.json")):
        entries.extend(json.loads(f.read_text(encoding="utf-8")))
    return entries


def node_status(items):
    """項目の集まりから、ツリーに出す状態の札を決める。"""
    if not items:
        return ("quiet", "名前だけ")
    n = len(items)
    stable = sum(1 for e in items if e.get("status") == "stable")
    with_ref = sum(1 for e in items if e.get("references"))
    if stable == n:
        return ("green", f"確認済み {n}")
    if with_ref:
        return ("amber", f"実例あり {with_ref}/{n}")
    return ("blue", f"draft {n}")


def assign(branch, entries):
    """枝の下のまとまりごとに、項目を割り当てる。"""
    ids = {e["id"]: e for e in entries}
    used, groups = set(), []
    for child in branch.get("children", []):
        if "entries" in child:
            items = [ids[i] for i in child["entries"] if i in ids]
        elif "form" in child:
            items = [e for e in entries if e["facets"].get("form") == child["form"] and not e["facets"].get("modifier")]
        elif child.get("modifier"):
            items = [e for e in entries if e["facets"].get("modifier")]
        else:
            items = []
        used.update(e["id"] for e in items)
        groups.append((child["name"], items))
    rest = [e for e in entries if e["id"] not in used]
    if rest:
        groups.append(("まだ割り当てていない", rest))
    return groups


def tag(cls, text):
    return f'<span class="ans-tag {cls}">{esc(text)}</span>'


def render_tree(tax, entries):
    out = ['<ul class="ov-tree">']
    pillars = {p["id"]: p for p in tax["pillars"]}
    for domain in tax["domains"]:
        out.append(f'<li class="ov-pillar"><details open><summary><span class="ov-node-name">{esc(domain["name"])}</span></summary><ul>')
        for category_name in domain["categories"]:
            category = next(c for c in tax["categories"] if c["name"] == category_name)
            p = pillars[category["pillar"]]
            group = dict(p, name=category_name, branches=[b for b in p["branches"] if b["name"] in category["branches"]])
            out.append(render_category(group, entries))
        out.append("</ul></details></li>")
    out.append("</ul>")
    return "".join(out)


def render_category(p, entries):
    out = []
    for p in [p]:
        p_items = [e for e in entries if e["pillar"] == p["id"] and e["branch"] in {b["name"] for b in p["branches"]}]
        cls, label = node_status(p_items)
        opened = " open"
        out.append(f'<li class="ov-pillar"><details{opened}><summary><span class="ov-node">'
                   f'<span class="ov-node-name">{esc(p["name"])}</span><span class="ov-axes">{esc(p["axes"])}</span>{tag(cls, label)}</span></summary><ul>')
        for b in p["branches"]:
            b_items = [e for e in p_items if e["branch"] == b["name"]]
            bcls, blabel = node_status(b_items)
            groups = assign(b, b_items)
            b_open = " open"
            out.append(f'<li class="ov-branch"><details{b_open}><summary><span class="ov-node">'
                       f'<span class="ov-node-name">{esc(b["name"])}</span>{tag(bcls, blabel)}</span></summary>')
            if groups:
                out.append("<ul>")
                for name, items in groups:
                    gcls, glabel = node_status(items)
                    out.append(f'<li><span class="ov-node"><span class="ov-node-name">{esc(name)}</span>{tag(gcls, glabel)}</span>')
                    if items:
                        chips = "".join(tag("quiet" if not e.get("references") else "amber", e["name"]) for e in items)
                        out.append(f'<div class="ov-chips">{chips}</div>')
                    out.append("</li>")
                out.append("</ul>")
            out.append("</details></li>")
        out.append("</ul></details></li>")
    return "".join(out)


def render_progress(prog, tax, entries):
    tracks, shared = split_progress(prog, tax, entries)
    sections = []
    for track in tracks:
        phases = track['phases']
        done = sum(ph['status'] == 'done' for ph in phases)
        sections.append(f'<h3>{esc(track["label"])}　{done} / {len(phases)} 工程完了</h3>'
                        f'<p>{esc(track["now"])} 次の担当　{esc(track["owner"])} ｜ {esc(track["action"])}</p>'
                        + render_phases(phases))
    return ''.join(sections) + '<h3>共通の計画</h3>' + render_phases(shared)


def render_phases(phases):
    items = []
    for ph in phases:
        st = ph["status"]
        meta = [STATUS_LABEL[st], ph.get("owner", ""), ph.get("date", "")]
        meta = "・".join(x for x in meta if x)
        ref = f'<div class="ans-tl-body ans-muted">{esc(ph["ref"])}</div>' if ph.get("ref") else ""
        items.append(
            f'<li class="ans-tl-item {TL_CLASS[st]}"><span class="ans-tl-dot" aria-hidden="true"></span>'
            f'<div class="ans-tl-time">{esc(meta)}</div>'
            f'<div class="ans-tl-title">{esc(ph["name"])} {tag(STATUS_TAG[st], STATUS_LABEL[st])}</div>'
            f'<div class="ans-tl-body">{esc(ph.get("detail", ""))}</div>{ref}</li>')
    return '<ol class="ans-timeline">' + "".join(items) + "</ol>"


def render_table(tax, entries):
    rows = []
    for p in tax["pillars"]:
        items = [e for e in entries if e["pillar"] == p["id"]]
        n = len(items)
        ref = sum(1 for e in items if e.get("references"))
        st = sum(1 for e in items if e.get("status") == "stable")
        rows.append(f'<tr><td>{esc(p["name"])}</td><td class="num">{len(p["branches"])}</td>'
                    f'<td class="num">{n}</td><td class="num">{ref}</td><td class="num">{st}</td></tr>')
    return ('<div class="ans-table-wrap ov-progress-table"><table class="ans-table"><thead><tr><th>柱</th><th class="num">枝</th>'
            '<th class="num">項目</th><th class="num">実例あり</th><th class="num">確認済み</th></tr></thead><tbody>'
            + "".join(rows) + "</tbody></table></div>")


def lead_text(prog, entries):
    now = [p for p in prog["phases"] if p["status"] in ("doing", "ready")]
    done = [p for p in prog["phases"] if p["status"] == "done"]
    n = len(entries)
    ref = sum(1 for e in entries if e.get("references"))
    head = f"完了は{len(done)}つ（{'・'.join(p['name'] for p in done)}）。"
    nxt = f"次は「{now[0]['name']}」（{now[0].get('owner', '担当未定')}）。" if now else "次の作業は決まっていない。"
    return head + nxt + f"項目は{n}件で、実例が付いたのは{ref}件。"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--by", default="クラやん")
    args = ap.parse_args()
    css_path = next((c for c in CSS_CANDIDATES if c.exists()), None)
    if not css_path:
        sys.exit("ai-brains の skills/answer-style/answer.css が見つからない（../ai-brains に ai-brains を置く）")
    tax = json.loads((ROOT / "spec/ai/taxonomy.json").read_text(encoding="utf-8"))
    prog = json.loads((ROOT / "spec/ai/progress.json").read_text(encoding="utf-8"))
    entries = load_entries()
    known = {p["id"]: {b["name"] for b in p["branches"]} for p in tax["pillars"]}
    bad = [e["id"] for e in entries if e["branch"] not in known.get(e["pillar"], set())]
    if bad:
        sys.exit("taxonomy.json に無い枝の項目がある: " + ", ".join(bad))
    stamp = datetime.datetime.now(ZoneInfo("Asia/Tokyo")).strftime("%Y-%m-%d %H:%M")
    legend = "".join(f"<span>{tag(c, t)}</span>" for c, t in [
        ("quiet", "名前だけ（項目なし）"), ("blue", "draft（項目はあるが実例なし）"),
        ("amber", "実例あり"), ("green", "確認済み（stable）")])
    body = f"""<div class="ans-page">
<h1 class="ans-h1">デザインカタログの全体像と進み具合</h1>
<p class="ans-lead">{esc(lead_text(prog, entries))}</p>
<section class="ans-section"><h2 class="ans-h2">1. 進み具合</h2>
<p class="ans-intro">作業の単位ごと。順番は固定しない（どの柱からでも進める）。</p>
{render_progress(prog, tax, entries)}
{render_table(tax, entries)}
</section>
<section class="ans-section"><h2 class="ans-h2">2. 階層ツリー</h2>
<p class="ans-intro">Domain → Category → Branch → Group.札は状態、小さい札は今ある項目（Pattern）の名前。実例・デモはここには出さない。</p>
<div class="ov-legend">{legend}</div>
{render_tree(tax, entries)}
</section>
<p class="ov-foot">作成：{esc(args.by)}・{stamp}（日本時間）。元のデータ：spec/ai/taxonomy.json・spec/ai/progress.json・data/。作り直し：python scripts/build_overview.py</p>
</div>"""
    doc = f"""<!DOCTYPE html>
<html lang="ja" data-ans-theme="dark"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>デザインカタログの全体像</title>
<style>{css_path.read_text(encoding="utf-8")}{EXTRA_CSS}</style></head>
<body>{body}</body></html>
"""
    out = ROOT / "spec/human/overview.html"
    out.write_text(doc, encoding="utf-8")
    print(f"作った: {out.relative_to(ROOT)}（{len(doc.encode('utf-8')) // 1024} KB）")


if __name__ == "__main__":
    main()
