"""Run with python scripts/test_build_project_map.py（クラやん 2026-12-13）."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.dont_write_bytecode = True
import build_project_map as m


def sample(order=('catalog', 'flow', 'editor', 'noe', 'x')):
    """ai-brains の progress.json の形（全体のページの設定＋ai-brains の案件）"""
    return {'updated': '2026-12-01', 'map': {
        'page': {'headline': ['全体'], 'lead': 'リード', 'links': [['上へ', '#top']], 'count': '{n}案件。',
                 'order': list(order), 'relations': [{'node': ['x', 'X', 'テスト']}], 'end': '終わり'},
        'projects': [{'key': 'x', 'title': 'X', 'plan': '計画書なし', 'role': '役', 'past': '前', 'now': '今', 'next': '次',
                      'action': '一手', 'groups': [{'name': '段', 'note': '{counts}', 'rows': [['1', 'done', 'やった', '中身']]}],
                      'links': [['GitHub', 'https://github.com/azmok/ai-brains']]}]}}


class ProjectMap(unittest.TestCase):
    def test_page_is_current(self):
        self.assertEqual(m.OUTPUT.read_text(encoding='utf8'), m.build(), 'python scripts/build_project_map.py で作り直す')

    def test_own_page_lists_this_repo_only(self):
        html = m.build()
        own = [p['key'] for p in m.read(m.PROGRESS)['map']['projects']]
        self.assertEqual(html.count('<article id='), len(own))
        for key in own:
            self.assertEqual(html.count(f'<article id="{key}">'), 1)
        self.assertEqual(html.count('name="map-input"'), 1)

    def test_overall_adds_other_repo_and_its_fingerprint(self):
        with tempfile.TemporaryDirectory() as d:
            src = Path(d) / 'progress.json'
            src.write_text(json.dumps(sample(), ensure_ascii=False), encoding='utf8')
            html = m.build(src)
            self.assertIn('<article id="x">', html)
            self.assertIn('5案件。', html)
            self.assertIn('content="ai-brains ', html)
            self.assertIn('content="design-catalog ' + m.fingerprint(m.inputs()), html)
            # 全体の並びに、どこにも無い案件があれば止める
            src.write_text(json.dumps(sample(('catalog', 'nothing')), ensure_ascii=False), encoding='utf8')
            with self.assertRaises(KeyError):
                m.build(src)

    def test_counts_come_from_the_sources(self):
        facts = m.catalog_facts()
        html = m.build()
        self.assertIn(f'計画あり · {facts["phases_n"]}項目', html)
        self.assertIn(f'情報デザイン {facts["info_total"]}件', html)
        stages = m.read('apps/flow-studio/plan.json')['stages']
        self.assertIn(f'計画あり · {len(stages)}工程', html)

    def test_domain_totals_and_independent_updates(self):
        prog = m.read(m.PROGRESS)
        tax = m.read('spec/ai/taxonomy.json')
        entries = [{'pillar': p} for p in ('info', 'motion', 'flow', 'visual')]
        tracks, shared = m.split_progress(prog, tax, entries)
        info, visual = tracks
        self.assertEqual([x['pillar'] for x in info['entries']], ['info', 'flow'])
        self.assertEqual([x['pillar'] for x in visual['entries']], ['motion', 'visual'])
        assigned = shared + info['phases'] + visual['phases']
        self.assertCountEqual(assigned, prog['phases'])
        self.assertTrue(all('pillar' not in phase for phase in shared))
        for track in tracks:
            self.assertIn('href="#' + track['id'] + '"', m.build())
            self.assertEqual(m.build().count('id="' + track['id'] + '"'), 1)

    def test_fill(self):
        self.assertEqual(m.fill('{a}件', {'a': 3}), '3件')
        self.assertEqual(m.fill('', {}), '')
        self.assertEqual(m.fill('かっこ無し', {}), 'かっこ無し')
        with self.assertRaises(KeyError):
            m.fill('{nothing}', {})

    def test_fingerprint_follows_every_input(self):
        with tempfile.TemporaryDirectory() as d:
            base = Path(d)
            (base / 'a.json').write_text('{}', encoding='utf8')
            (base / 'b.json').write_text('[]', encoding='utf8')
            one = m.fingerprint(['a.json', 'b.json'], base)
            (base / 'b.json').write_text('[1]', encoding='utf8')
            self.assertNotEqual(one, m.fingerprint(['a.json', 'b.json'], base))
        self.assertIn(m.PROGRESS, m.inputs())
        self.assertIn('apps/flow-studio/plan.json', m.inputs())


if __name__ == '__main__':
    unittest.main()
