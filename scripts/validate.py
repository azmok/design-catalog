"""data/ 以下の全 JSON をスキーマで検証する。使い方: python scripts/validate.py
失敗したら終了コード 1。hook や CI からそのまま呼べる。"""
import json, sys, pathlib
from jsonschema import Draft202012Validator
root = pathlib.Path(__file__).resolve().parent.parent
v = Draft202012Validator(json.loads((root / "schema/catalog-entry.schema.json").read_text(encoding="utf-8")))
bad, ids, total = 0, set(), 0
for f in sorted((root / "data").rglob("*.json")):
    for e in json.loads(f.read_text(encoding="utf-8")):
        total += 1
        for err in v.iter_errors(e):
            bad += 1; print(f"{f.name} {e.get('id')}: {err.message}")
        if e.get("id") in ids:
            bad += 1; print(f"{f.name} {e.get('id')}: id が重複")
        ids.add(e.get("id"))
for f in sorted((root / "data").rglob("*.json")):
    for e in json.loads(f.read_text(encoding="utf-8")):
        for r in e.get("related", []):
            if r["id"] not in ids:
                bad += 1; print(f"{f.name} {e['id']}: related の {r['id']} が存在しない")
print(f"{total} 件中 エラー {bad}")
sys.exit(1 if bad else 0)
