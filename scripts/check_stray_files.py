"""リポジトリに入れてはいけないファイル（キャッシュ・OS のゴミ・依存の中身）が入っていないかを調べる。
使い方: python scripts/check_stray_files.py  （入っていたら一覧を出して終了コード 1。PR では build-check が流す）
2026-12-12：テストが作った Python のキャッシュ（.pyc）をコミットした。2回目の「要らんファイルのコミット」なので、
あずまの OK で .gitignore とこのチェックを足した（ai-brains の mistakes/ の stray-files-committed）。"""
import fnmatch, subprocess, sys

STRAY = ["*/__pycache__/*", "__pycache__/*", "*.pyc", "*.pyo", ".DS_Store", "*/.DS_Store", "Thumbs.db", "*/Thumbs.db",
         "node_modules/*", "*/node_modules/*", ".pytest_cache/*", "*/.pytest_cache/*", "*.swp", "*~"]


def stray(paths):
    return [p for p in paths if any(fnmatch.fnmatch(p, pat) for pat in STRAY)]


def main():
    files = subprocess.run(["git", "ls-files", "-z"], capture_output=True, text=True, check=True).stdout.split("\0")
    bad = stray([f for f in files if f])
    for f in bad:
        print(f"入れてはいけないファイル: {f}")
    print(f"{len(files) - 1} 件中 {len(bad)} 件")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
