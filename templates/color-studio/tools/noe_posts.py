# -*- coding: utf-8 -*-
"""Noe Shiftica の記事を Color Studio の「別の記事でプレビュー」用にまとめて埋め込む（クラやん・2026-12-06）。

1. 記事を DB（Neon の noe-shiftica-db、posts テーブル）から読む。AI が MCP の run_sql で
   id・title・slug・description・published_at・hero_url・hero_alt・categories・content（Lexical の JSON 文字列）を取り、
   JSON の配列にして保存する。画像は media テーブルから id・url・alt・width・height を取り、別の JSON にする。
2. python tools/noe_posts.py <記事の JSON> <画像の JSON>
   → data/noe-posts.json（AI 用：変換済みの HTML と目次）を書き、index.html の
     <script type="application/json" id="noe-posts"> を作り直す。
3. python tools/noe_posts.py heroes
   → 各記事のヒーロー画像を取り、白黒の JPEG（横 1200px まで）にして data/noe-hero/<slug>.jpg に置き、
     index.html に data URL で埋め込み直す（ポスターの型「記事のヒーロー画像」がモノトーンで使う。ネットが無くても出る）。
     1 のあとに流す。画像が既にあれば取り直さない（取り直すときは消してから）。
本番の Noe Shiftica には何も書き込まない（読むだけ）。
"""
import json, os, re, sys, html
HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.join(HERE, '..', 'index.html')
OUT = os.path.join(HERE, '..', 'data', 'noe-posts.json')
HERO_DIR = os.path.join(HERE, '..', 'data', 'noe-hero')
esc = lambda s: html.escape(str(s), quote=True)

def text_node(n):
    t = esc(n.get('text', '')).replace('\n', '<br>')
    f = n.get('format', 0) or 0
    if f & 16: t = f'<code>{t}</code>'
    if f & 1: t = f'<strong>{t}</strong>'
    if f & 2: t = f'<em>{t}</em>'
    if f & 4: t = f'<s>{t}</s>'
    if f & 8: t = f'<u>{t}</u>'
    if f & 32: t = f'<sub>{t}</sub>'
    if f & 64: t = f'<sup>{t}</sup>'
    return t

class Conv:
    def __init__(self, media): self.media = media; self.h2 = []
    def inline(self, kids): return ''.join(self.node(k) for k in kids or [])
    def node(self, n):
        t = n.get('type')
        if t == 'text': return text_node(n)
        if t == 'linebreak': return '<br>'
        if t in ('link', 'autolink'):
            url = (n.get('fields') or {}).get('url') or n.get('url') or '#'
            if not re.match(r'^(https?:|mailto:|#|/)', url): url = '#'
            if url.startswith('/'): url = 'https://noe-shiftica.com' + url
            return f'<a href="{esc(url)}" target="_blank" rel="noopener">{self.inline(n.get("children"))}</a>'
        if t == 'paragraph':
            inner = self.inline(n.get('children'))
            return f'<p>{inner}</p>' if inner.strip() else ''
        if t == 'heading':
            tag = n.get('tag', 'h2'); inner = self.inline(n.get('children'))
            if tag == 'h2':
                hid = f'noe-s{len(self.h2) + 1}'; self.h2.append({'id': hid, 'text': re.sub('<[^>]+>', '', inner)})
                return f'\x00H2\x00{hid}\x00<h2 id="{hid}">{inner}</h2>'
            return f'<{tag}>{inner}</{tag}>'
        if t == 'list':
            tag = 'ol' if n.get('listType') == 'number' or n.get('tag') == 'ol' else 'ul'
            return f'<{tag}>' + ''.join(self.node(k) for k in n.get('children') or []) + f'</{tag}>'
        if t == 'listitem': return '<li>' + ''.join(self.node(k) if k.get('type') in ('list',) else self.node(k) for k in n.get('children') or []) + '</li>'
        if t == 'quote': return f'<blockquote><p>{self.inline(n.get("children"))}</p></blockquote>'
        if t == 'horizontalrule': return '<hr>'
        if t == 'table':
            rows = []
            for r in n.get('children') or []:
                cells = []
                for c in r.get('children') or []:
                    tag = 'th' if (c.get('headerState') or 0) > 0 else 'td'
                    inner = '<br>'.join(self.inline(p.get('children')).strip() for p in c.get('children') or [] if p.get('type') == 'paragraph')
                    cells.append(f'<{tag}>{inner}</{tag}>')
                rows.append('<tr>' + ''.join(cells) + '</tr>')
            return '<div class="noe-table"><table>' + ''.join(rows) + '</table></div>'
        if t == 'upload':
            v = n.get('value'); mid = v.get('id') if isinstance(v, dict) else v
            m = self.media.get(str(mid))
            if not m: return ''
            url, alt = m['url'], m.get('alt') or ''
            if re.search(r'\.(mp4|webm|mov)(\?|$)', url, re.I):
                return f'<figure><video controls preload="none" playsinline src="{esc(url)}"></video></figure>'
            wh = f' width="{esc(m["width"])}" height="{esc(m["height"])}"' if m.get('width') and m.get('height') else ''
            return f'<figure><img src="{esc(url)}" alt="{esc(alt)}" loading="lazy" decoding="async"{wh}></figure>'
        if t == 'block':
            f = n.get('fields') or {}
            if f.get('blockType') == 'code-block': return f'<pre><code>{esc(f.get("code", ""))}</code></pre>'
            return ''
        if t == 'root': return ''.join(self.node(k) for k in n.get('children') or [])
        return self.inline(n.get('children'))

def convert(row, media):
    c = Conv(media)
    body = c.node(json.loads(row['content'])['root'])
    # h2 ごとに section で包む（記事エディタのページ送りが section>h2 で区切るため）
    parts = body.split('\x00H2\x00'); out = parts[0]
    for p in parts[1:]:
        hid, rest = p.split('\x00', 1)
        out += f'</section><section aria-labelledby="{hid}">' + rest
    out = re.sub(r'^</section>', '', out) + ('</section>' if len(parts) > 1 else '')
    first = out.find('<section'); out = (out[:first] if first > 0 else '') + out[first:] if first >= 0 else out
    plain = re.sub('<[^>]+>', '', out)
    return {
        'id': row['id'], 'title': row['title'], 'slug': row['slug'], 'description': row.get('description') or '',
        'published': row['published_at'][:10], 'categories': row.get('categories') or '',
        'hero': {'url': row.get('hero_url') or '', 'alt': row.get('hero_alt') or row['title']},
        'url': f"https://noe-shiftica.com/blog/{row['slug']}", 'readMinutes': max(1, round(len(plain) / 500)),
        'toc': c.h2, 'html': out
    }

def main():
    rows = json.load(open(sys.argv[1], encoding='utf-8')); media = {str(m['id']): m for m in json.load(open(sys.argv[2], encoding='utf-8'))}
    posts = [convert(r, media) for r in rows]
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump({'source': 'noe-shiftica-db posts (Neon, read only)', 'fetched': sys.argv[3] if len(sys.argv) > 3 else '', 'posts': posts}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    embed(posts)
    for p in posts: print(p['id'], p['published'], len(p['html']), 'chars', len(p['toc']), 'sections', p['title'][:30])

def with_heroes(posts):
    """data/noe-hero/<slug>.jpg があれば hero.data に data URL を足した写しを返す（JSON の正本には入れない）"""
    import base64
    out = []
    for p in posts:
        q = json.loads(json.dumps(p)); f = os.path.join(HERO_DIR, f"{p['slug']}.jpg")
        if os.path.exists(f): q['hero']['data'] = 'data:image/jpeg;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
        out.append(q)
    return out

def embed(posts):
    data = json.dumps(with_heroes(posts), ensure_ascii=False).replace('</', '<\\/')
    s = open(STUDIO, encoding='utf-8').read()
    block = f'<script type="application/json" id="noe-posts">{data}</script>'
    if 'id="noe-posts"' in s: s = re.sub(r'<script type="application/json" id="noe-posts">.*?</script>', lambda m: block, s, count=1, flags=re.S)
    else:
        anchor = '<script id="sgcs-kits">'; assert s.count(anchor) == 1; s = s.replace(anchor, block + anchor, 1)
    open(STUDIO, 'w', encoding='utf-8').write(s)

def heroes():
    import io, urllib.request
    from PIL import Image
    posts = json.load(open(OUT, encoding='utf-8'))['posts']
    os.makedirs(HERO_DIR, exist_ok=True)
    for p in posts:
        url, f = (p.get('hero') or {}).get('url') or '', os.path.join(HERO_DIR, f"{p['slug']}.jpg")
        if not url.startswith('https://') or os.path.exists(f): continue
        im = Image.open(io.BytesIO(urllib.request.urlopen(url, timeout=60).read())).convert('L')
        if im.width > 1200: im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
        im.save(f, 'JPEG', quality=78, optimize=True, progressive=True)
        print(p['slug'], im.size, os.path.getsize(f), 'bytes')
    embed(posts)

if __name__ == '__main__':
    heroes() if sys.argv[1:2] == ['heroes'] else main()
