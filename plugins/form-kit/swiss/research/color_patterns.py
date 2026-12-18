"""あずまの好きなデザインの色の面積から、5つの型と等比の式の r を出し直す（balance.js の PATTERNS の確かめ）。
  python plugins/form-kit/swiss/research/color_patterns.py          表を出す
  python plugins/form-kit/swiss/research/color_patterns.py --check  balance.js の r・tol とずれていたら 1 で終わる

入力は color-patterns-data.json（数字だけ。画像の測り方は plugins/color-kit/_src/build.py の analyze）。
クラやん（Claude Code）2026-12-18
"""
import json, math, re, statistics, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
K = ['paper', 'ink', 'primary', 'secondary']


def law(r, n=4):
    return [(1 - r) * r ** k / (1 - r ** n) for k in range(n)]


def fit_r(shares):
    """面積を大きい順に並べ、等比の式との二乗誤差が一番小さい r（0.01 刻み）"""
    s = sorted(shares, reverse=True)
    best = min((sum((a - b) ** 2 for a, b in zip(law(r / 100), s)), r / 100) for r in range(1, 100))
    return best[1], math.sqrt(best[0] / 4)


def q(xs, p):
    xs = sorted(xs)
    i = (len(xs) - 1) * p
    lo, hi = math.floor(i), math.ceil(i)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def main():
    data = json.loads((HERE / 'color-patterns-data.json').read_text(encoding='utf-8'))
    groups, errs = {}, []
    for it in data['items']:
        if not it['flat']:
            continue
        tot = sum(it['area'][k] for k in K)
        x = [it['area'][k] / tot for k in K]
        r, e = fit_r(x)
        errs.append(e)
        groups.setdefault(it['pattern'], []).append((x, r))
    print(f"平らな参考 {sum(len(v) for v in groups.values())} 枚。等比の式の誤差：中央値 {statistics.median(errs) * 100:.1f} ポイント")
    src = (HERE.parent / 'balance.js').read_text(encoding='utf-8')
    bad = []
    for pid, rows in groups.items():
        rmed = statistics.median([r for _, r in rows])
        tol = {k: min(0.10, max(0.05, (q([x[i] for x, _ in rows], 0.75) - q([x[i] for x, _ in rows], 0.25)) / 2)) for i, k in enumerate(K)}
        print(f"{pid:8s} n={len(rows):3d} r={rmed:.3f} tol=" + ' '.join(f"{k}={v:.3f}" for k, v in tol.items()))
        m = re.search(r"id: '%s'.*?n: (\d+), r: ([\d.]+).*?tol: \{ paper: ([\d.]+), ink: ([\d.]+), primary: ([\d.]+), secondary: ([\d.]+) \}" % pid, src, re.S)
        if not m:
            bad.append(f'{pid}: balance.js に無い')
            continue
        n, r, *t = m.groups()
        if int(n) != len(rows) or abs(float(r) - rmed) > 0.006 or any(abs(float(a) - tol[k]) > 0.006 for a, k in zip(t, K)):
            bad.append(f'{pid}: balance.js（n={n} r={r} tol={t}）と出し直し（n={len(rows)} r={rmed:.3f}）がずれている')
    if '--check' in sys.argv:
        if bad:
            print('\n'.join(bad))
            sys.exit(1)
        print('balance.js の PATTERNS は参考のデータと一致')


if __name__ == '__main__':
    main()
