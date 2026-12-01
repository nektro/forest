#!/usr/bin/env python3
"""Write the Gleam snippets in the compiler's formatter tests to .gleam files.

The tests in gleam-lang/gleam's format/src are `assert_format!(src)` and
`assert_format_rewrite!(src, expected)` calls, and every string in them is a
valid module. This writes each one to its own file in <out-dir>, for
script/check-gleam.sh:

    script/extract-format-tests.py ~/src/gleam/format/src /tmp/gleam-format
    script/check-gleam.sh /tmp/gleam-format
"""
import glob, os, re, sys

CALL = re.compile(r'assert_format(_rewrite)?!\(\s*')
RAW = re.compile(r'r(#*)"')
ESCAPES = {'n': '\n', 't': '\t', 'r': '\r', '0': '\0'}


def rust_string(s, i):
    """Read the Rust string literal at s[i]; return (value, index after it)."""
    raw = RAW.match(s, i)
    if raw:
        close = '"' + raw.group(1)
        end = s.index(close, raw.end())
        return s[raw.end():end], end + len(close)
    j, out = i + 1, []
    while s[j] != '"':
        if s[j] != '\\':
            out.append(s[j])
            j += 1
        elif s[j + 1] == '\n':
            # A `\` before a newline skips the newline and leading whitespace.
            j += 2
            while s[j] in ' \t\n':
                j += 1
        elif s[j + 1] == 'u':
            end = s.index('}', j)
            out.append(chr(int(s[j + 3:end], 16)))
            j = end + 1
        else:
            out.append(ESCAPES.get(s[j + 1], s[j + 1]))
            j += 2
    return ''.join(out), j + 1


def main(src_dir, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    count = 0
    for path in sorted(glob.glob(os.path.join(src_dir, '**', '*.rs'), recursive=True)):
        text = open(path).read()
        stem = os.path.splitext(os.path.basename(path))[0]
        for call in CALL.finditer(text):
            i = call.end()
            args = []
            for _ in range(2 if call.group(1) else 1):
                if text[i] not in 'r"':
                    break  # not a literal, such as a variable
                value, i = rust_string(text, i)
                args.append(value)
                while text[i] in ', \t\n':
                    i += 1
            for value in args:
                count += 1
                with open(os.path.join(out_dir, f'{stem}_{count:04}.gleam'), 'w') as f:
                    f.write(value)
    print(f'wrote {count} files to {out_dir}')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(f'usage: {sys.argv[0]} <gleam/format/src> <out-dir>')
    main(sys.argv[1], sys.argv[2])
