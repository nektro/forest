#!/usr/bin/env python3
"""Test the compiler with the languages of this repository.

Usage: python3 script/test-languages.py [LANGUAGE...]

For each language it generates the parser from grammar.js, compares grammar.json and
node-types.json with the ones in the repository, parses all examples of test/corpus, and compiles all queries.
"""
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
LANGUAGES = HERE.parent / "languages"


def run(*command):
    return subprocess.run([str(c) for c in command], capture_output=True, text=True, errors="replace")


def check(ts, out, name):
    """Return how many examples and queries passed, how many queries there are, and what went wrong."""
    root = LANGUAGES / name
    grammar = root / "src/grammar.json"
    problems = []
    r = run(ts, "generate", root / "grammar.js", out / name)
    if r.returncode != 0:
        return 0, 0, [r.stderr.strip()]
    for file in ("grammar.json", "node-types.json"):
        if (out / name / file).read_bytes() != (root / "src" / file).read_bytes():
            problems.append(f"{file} is not the same")

    queries = sorted((root / "queries").glob("*.scm"))
    r = run(ts, "test", grammar, root / "test/corpus", *queries)
    if r.returncode != 0:
        problems.append(r.stdout.strip() + r.stderr.strip())
    if " 0 skipped" not in r.stdout:
        problems.append("examples were skipped")
    words = r.stdout.strip().split("\n")[-1].split()
    passed = int(words[1]) if len(words) > 1 and words[1].isdigit() else 0
    return passed, len(queries), problems


def main():
    names = sys.argv[1:] or sorted(p.name for p in LANGUAGES.iterdir() if (p / "src/grammar.json").exists())
    with tempfile.TemporaryDirectory() as directory:
        out = Path(directory)
        ts = out / "tree-sitter"
        r = subprocess.run(["blood", "build", "ts.main", "-o", str(ts)], cwd=HERE)
        if r.returncode != 0:
            return 1
        examples = queries = failed = 0
        # Ruby and SQL need most of a gigabyte each, so not all at once.
        with ThreadPoolExecutor(min(4, os.cpu_count() or 1)) as pool:
            for name, (e, q, problems) in zip(names, pool.map(lambda n: check(ts, out, n), names)):
                print(f"{'FAIL' if problems else 'ok  '} {name}: {e - q if not problems else e} examples, {q} queries")
                for p in problems:
                    print("  " + p.replace("\n", "\n  "))
                examples += e - q
                queries += q
                failed += bool(problems)
    print(f"{len(names)} languages, {examples} examples, {queries} queries, {failed} failed")
    return 1 if failed else 0


sys.exit(main())
