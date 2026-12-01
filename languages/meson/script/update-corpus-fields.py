#!/usr/bin/env python3
"""Rewrite the expected trees in test/corpus/*.txt to include field names.

`tree-sitter test --update` writes trees without fields. This script
re-parses each test's input with `tree-sitter parse` (which prints fields)
and replaces the expected output, so corpus tests also check fields.

Each input starts on the line after its header, with no blank line between:
`tree-sitter test` keeps such a blank line as part of the input.

Review the resulting diff by hand: this records what the parser does now,
not what it should do.
"""
import glob, os, re, subprocess, tempfile

HEADER = re.compile(r'^(={3,})\r?\n(.*?)\r?\n\1\r?\n', re.M | re.S)
SEP = re.compile(r'^-{3,}\r?\n', re.M)
POS = re.compile(r' \[\d+, \d+\] - \[\d+, \d+\]')
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')


def parse(src):
    with tempfile.NamedTemporaryFile('w', suffix=".build", delete=False, newline='') as f:
        f.write(src)
        path = f.name
    try:
        out = subprocess.run(['tree-sitter', 'parse', path], capture_output=True, text=True, cwd=HERE).stdout
    finally:
        os.unlink(path)
    out = POS.sub('', out)
    # Drop blank lines and the summary line printed for a tree with errors.
    return '\n'.join(l for l in out.splitlines() if l.strip() and not l.startswith(path)) + '\n'


for corpus in sorted(glob.glob(os.path.join(HERE, 'test', 'corpus', '*.txt'))):
    text = open(corpus, newline='').read()
    heads = list(HEADER.finditer(text))
    out = []
    for i, h in enumerate(heads):
        body = text[h.end():heads[i + 1].start() if i + 1 < len(heads) else len(text)]
        sep = SEP.search(body)
        raw = body[:sep.start()]
        # tree-sitter test drops the blank line before the separator.
        nl = '\r\n' if raw.endswith('\r\n') else '\n'
        src = raw[:-len(nl)] if raw.endswith(nl + nl) else raw
        out.append(h.group(0) + raw + sep.group(0) + nl + parse(src).replace('\n', nl))
    open(corpus, 'w', newline='').write(('\r\n' if '\r\n' in text else '\n').join(out))
    print('updated', os.path.relpath(corpus))
