"""Bundle the built Swiss page with its local scripts and reference JPEGs."""
import base64
import json
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1] / 'swiss'
page = (root / 'index.html').read_text(encoding='utf-8')


def inline(match):
    js = (root / match[1]).read_text(encoding='utf-8')
    return '<script>' + js.replace('</script', r'<\/script') + '</script>'


page = re.sub(r'<script src="([^"]+)" data-src="[^"]+"></script>', inline, page)
ref = root / json.loads((root / 'style.json').read_text(encoding='utf-8'))['refBase']
images = {p.stem: 'data:image/jpeg;base64,' + base64.b64encode(p.read_bytes()).decode()
          for p in sorted(ref.glob('*.jpg'))}
page = page.replace('  const D = JSON.parse(', '  const embedded = ' + json.dumps(images) + ';\n  const D = JSON.parse(')
page = page.replace('${D.refBase}${it.id}.jpg', '${embedded[it.id]}')
output = Path(sys.argv[1])
if output.resolve() == (root / 'index.html').resolve():
    raise SystemExit('Choose a separate file for the standalone copy.')
output.write_text(page, encoding='utf-8')
