"""Run with python scripts/test_html_pages.py."""
import json
import unittest
from unittest.mock import patch
from html_pages import KIT, ROOT, design_map, links, plan, read


class HTMLPages(unittest.TestCase):
    def test_routes(self):
        source = json.loads(read(ROOT / 'spec/ai/html-routes.json'))
        page = design_map()
        for key in source['routes']:
            self.assertEqual(page.count(f'id="{key}"'), 1)

    def test_contract(self):
        source = KIT / 'spec.json'
        data = json.loads(read(source))
        data['title'] = '<em>example</em>'
        data['stages'][1]['state'] = 'blocked'
        with patch('html_pages.read', lambda path: json.dumps(data) if path == source else read(path)):
            page = plan(source)
            self.assertIn('&lt;em&gt;example&lt;/em&gt;', page)
            self.assertIn('1 / 2', page)
            self.assertIn('保留', page)
            self.assertNotIn('class="stage" open', page)
            data['stages'] *= 2
            with self.assertRaises(ValueError):
                plan(source)

    def test_invalid_resources(self):
        for url in ('javascript:alert', '//example.org', 'not-a-file.html', '../outside.html'):
            with self.subTest(url=url), self.assertRaises(ValueError):
                links({'link': url}, ROOT)


if __name__ == '__main__':
    unittest.main()
