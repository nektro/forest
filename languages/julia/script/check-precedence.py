#!/usr/bin/env python3
"""Check how every pair of infix operators nests: `a + b * c`.

The levels and associativities below are those of JuliaSyntax's parser
(`JuliaSyntax/src/julia/parser.jl`), written out here rather than taken from
grammar.js. Prints the pairs that nest the other way.
"""
import os, re, subprocess, sys, tempfile

# Loosest first.
LEVELS = [
    ('right', ['=', '+=', '.=', '~', '.~']),
    ('right', ['=>']),
    ('right', ['-->', '→']),
    ('right', ['||', '.||']),
    ('right', ['&&', '.&&']),
    ('left', ['==', '<', '.<=', '≤', 'in', 'isa', '∈', '<:', '>:']),
    ('right', ['<|']),
    ('left', ['|>']),
    ('left', [':', '..']),
    ('left', ['+', '-', '.+', '|', '⊕', '++', '+%', '+₁']),
    ('left', ['<<', '>>>']),
    ('left', ['*', '/', '.*', '%', '&', '÷', '⊗']),
    ('left', ['//']),
    ('right', ['^', '.^', '↑']),
]
OPS = [(i, assoc, op) for i, (assoc, ops) in enumerate(LEVELS) for op in ops]

cases = []
for i, assoc, a in OPS:
    for j, _, b in OPS:
        left = i > j or (i == j and assoc == 'left')
        # `a = b` cannot be an operand, and ` : ` on its own is a ternary's
        # colon first of all: see README.md.
        for spaced in (True, False):
            if spaced and ':' in (a, b): continue
            if not spaced and (a.isalpha() or b.isalpha()): continue
            # Not two operators but one, a name or a number: `b!`, `b.`.
            sep = ' ' if spaced else ''
            cases.append((f'x{sep}{a}{sep}y{sep}{b}{sep}z', left, len(f'x{sep}{a}{sep}y'.encode()), len(f'x{sep}{a}{sep}'.encode())))

with tempfile.NamedTemporaryFile('w', suffix='.jl', delete=False) as f:
    f.write('\n'.join(c[0] for c in cases) + '\n')
out = subprocess.run(['tree-sitter', 'parse', f.name], capture_output=True, text=True, stdin=subprocess.DEVNULL,
                     cwd=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')).stdout
os.unlink(f.name)

spans = {}
for m in re.finditer(r'\((\w+) \[(\d+), (\d+)\] - \[(\d+), (\d+)\]', out):
    spans.setdefault(int(m[2]), []).append((m[1], int(m[3]), int(m[5])))
bad = 0
for row, (src, left, first_end, second_start) in enumerate(cases):
    got = {(s, e) for _, s, e in spans.get(row, [])}
    end = len(src.encode())
    ok = ((0, first_end) in got) if left else ((second_start, end) in got)
    if not ok or any(k == 'ERROR' for k, *_ in spans.get(row, [])):
        bad += 1
        print(f'{src}: expected {"(x y) z" if left else "x (y z)"}')
print(f'{len(cases)} pairs, {bad} wrong')
sys.exit(bad > 0)
