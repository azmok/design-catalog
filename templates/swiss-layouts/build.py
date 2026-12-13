"""Build index.html: src.html with the Swiss Default lite head pasted in. Run: python templates/swiss-layouts/build.py [--check]"""
from pathlib import Path
import sys
HERE = Path(__file__).resolve().parent
LITE = HERE.parents[1] / 'design-systems/visual-design/swiss-design/default/head-lite.html'
out = (HERE / 'src.html').read_text(encoding='utf-8').replace('<!--HEAD-LITE-->', LITE.read_text(encoding='utf-8').strip(), 1)
target = HERE / 'index.html'
if '--check' in sys.argv:
    sys.exit(0 if target.exists() and target.read_text(encoding='utf-8') == out else 1)
target.write_text(out, encoding='utf-8')
print(target, len(out))
