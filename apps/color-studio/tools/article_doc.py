# -*- coding: utf-8 -*-
"""Color Studio に埋め込んだ記事エディタ（iframe の srcdoc）を、ふつうの HTML として取り出して戻す（クラやん・2026-12-09）。

srcdoc の中身は & < > " を文字参照にした HTML。直接直すと読みにくいので、いったん取り出して直し、戻す。
  python templates/color-studio/tools/article_doc.py extract <出す先.html>
  python templates/color-studio/tools/article_doc.py pack <直した.html>
pack は & < > " だけを文字参照に戻す（取り出してすぐ戻すと、元とまったく同じになる）。
"""
import html, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.join(HERE, '..', 'index.html')
START, END = 'id="article-frame" title="ブログ記事エディター" srcdoc="', '"></iframe>'

def bounds(s):
    assert s.count(START) == 1, '記事エディタの iframe が見つからない'
    i = s.index(START) + len(START)
    return i, s.index(END, i)

def esc(t):
    return t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')

def main():
    cmd, path = sys.argv[1], sys.argv[2]
    s = open(STUDIO, encoding='utf-8').read()
    i, j = bounds(s)
    if cmd == 'extract':
        open(path, 'w', encoding='utf-8').write(html.unescape(s[i:j]))
    elif cmd == 'pack':
        doc = open(path, encoding='utf-8').read()
        open(STUDIO, 'w', encoding='utf-8').write(s[:i] + esc(doc) + s[j:])
    else:
        sys.exit('extract か pack')
    print(cmd, path)

if __name__ == '__main__':
    main()
