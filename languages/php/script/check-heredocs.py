#!/usr/bin/env python3
"""Compare the end of every heredoc and nowdoc with its delimiter.

The grammar matches the delimiters in HEREDOC_WORDS exactly and guesses the
end of the others (see README.md). This parses the given PHP files and lists
the bodies that end at another word than the one that started them.

  script/check-heredocs.py $(find ~/src/laravel -name '*.php')
"""
import collections, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
QUERY = '(heredoc_start) @start (heredoc_end) @end\n'
LINE = re.compile(rb'capture: (?:\d+ - )?(start|end), start: \((\d+), (\d+)\), end: \((\d+), (\d+)\)')


def run(args):
    query, files = args
    out = subprocess.run(['tree-sitter', 'query', query, *files], capture_output=True, cwd=HERE).stdout
    wrong, count = [], 0
    path = lines = word = None
    for line in out.splitlines():
        m = LINE.search(line)
        if not m:
            if os.path.isabs(line):
                path = line
                lines = open(path, 'rb').read().split(b'\n')
            continue
        kind, row, col, _, end = m[1], int(m[2]), int(m[3]), m[4], int(m[5])
        if kind == b'start':
            word = re.search(rb'<<<[ \t]*["\']?([^"\'\r\n]+)', lines[row][col:])[1]
            count += 1
        elif word is not None:
            if lines[row][col:end] != word:
                wrong.append((path.decode(), row + 1, word.decode(), lines[row][col:end].decode()))
            word = None
    return count, wrong


files = [os.path.abspath(f) for f in sys.argv[1:] if os.path.isfile(f) and b'<<<' in open(f, 'rb').read()]
with tempfile.NamedTemporaryFile('w', suffix='.scm') as f, ThreadPoolExecutor(4) as pool:
    f.write(QUERY)
    f.flush()
    results = list(pool.map(run, [(f.name, files[i:i + 100]) for i in range(0, len(files), 100)]))
wrong = [w for _, ws in results for w in ws]
print(f'{sum(n for n, _ in results)} heredocs in {len(files)} files, {len(wrong)} end at another word')
for path, row, word, end in wrong:
    print(f'  {path}:{row}: {word} ends at {end}')
print(collections.Counter(w[2] for w in wrong).most_common())
