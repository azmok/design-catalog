"""Run with python scripts/test_build_overview.py（クラやん 2026-12-28。前の test_build_project_map.py から、全体像も使う集計の試験を移した）."""
import json
import sys
import unittest
from pathlib import Path

sys.dont_write_bytecode = True
import build_overview as m

ROOT = Path(__file__).resolve().parents[1]
read = lambda p: json.loads((ROOT / p).read_text(encoding='utf8'))


class Overview(unittest.TestCase):
    def test_domain_totals_and_independent_updates(self):
        prog = read('spec/ai/progress.json')
        entries = [{'pillar': p} for p in ('info', 'motion', 'flow', 'visual')]
        (info, visual), shared = m.split_progress(prog, read('spec/ai/taxonomy.json'), entries)
        self.assertEqual([x['pillar'] for x in info['entries']], ['info', 'flow'])
        self.assertEqual([x['pillar'] for x in visual['entries']], ['motion', 'visual'])
        self.assertCountEqual(shared + info['phases'] + visual['phases'], prog['phases'])
        self.assertTrue(all('pillar' not in phase for phase in shared))


if __name__ == '__main__':
    unittest.main()
