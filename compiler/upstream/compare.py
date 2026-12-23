#!/usr/bin/env python3
"""Compare this port with upstream's runtime.

Usage: python3 upstream/compare.py TREE_SITTER LANGUAGE [COUNT] [SEED]

TREE_SITTER is a directory with upstream's `include/` and `src/`, such as `lib/` of its
repository or the source of the `tree-sitter` crate.

Texts are examples of the language's corpus, many of them damaged. Queries are those of the
language, and random ones that are made from node-types.json. Both programs print the trees, what
is around each node, and all matches and captures, and the output has to be the same.

Set COMPILER to a built `ts.main` to not build it. Several builds at once get in each other's way.
"""
import json
import os
import random
import re
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
LANGUAGES = HERE.parent / "languages"

EXAMPLE = re.compile(rb"^===+[^\n]*\n(?:[^\n]+\n)+?===+[^\n]*\n(.*?)\n---+[^\n]*\n", re.S | re.M)
MARKS = b"(){}[]<>\"'`;:,.=+-*/\\#$@!%^&|~ \n\t0aZ_"
ODD = [b"\xff", b"\x00", b"\xe2\x82", b"\xc3\xa9", b"\xf0\x9f\x98\x80", b"\xef\xbb\xbf"]


def damage_text(rnd, text, all_texts):
    text = bytearray(text)
    for _ in range(rnd.choice([1, 1, 2, 4])):
        kind = rnd.randrange(6)
        i = rnd.randrange(len(text) + 1)
        j = min(len(text), i + rnd.choice([1, 1, 3, 10, 40]))
        if kind == 0:
            del text[i:j]
        elif kind == 1:
            text[i:i] = text[i:j]
        elif kind == 2:
            other = rnd.choice(all_texts)
            k = rnd.randrange(len(other))
            text[i:i] = other[k : k + rnd.randrange(30)]
        elif kind == 3:
            text[i:i] = bytes([rnd.choice(MARKS)])
        elif kind == 4:
            text = text[:i]
        else:
            text[i:i] = rnd.choice(ODD)
    return bytes(text)


def damage_query(rnd, text):
    i = rnd.randrange(len(text) + 1)
    j = min(len(text), i + rnd.choice([1, 3, 10]))
    return rnd.choice([text[:i] + text[j:], text[:j] + text[i:], text[:i]])


class Queries:
    def __init__(self, rnd, types):
        self.rnd = rnd
        self.types = types
        self.named = {t["type"]: t for t in types if t["named"]}

    def node(self, depth, kind):
        rnd = self.rnd
        if not kind["named"]:
            return json.dumps(kind["type"], ensure_ascii=False)
        full = self.named.get(kind["type"], {})
        fields = full.get("fields", {})
        parts = []
        if depth < 3 and rnd.random() < 0.7:
            options = [(f, t) for f, v in fields.items() for t in v["types"]]
            options += [(None, t) for t in full.get("children", {}).get("types", [])]
            for _ in range(rnd.randint(0, 3)):
                field = None
                if options and rnd.random() < 0.85:
                    field, child = rnd.choice(options)
                    p = self.pattern(depth + 1, child if rnd.random() < 0.7 else None)
                else:
                    p = self.pattern(depth + 1)
                if field and rnd.random() < 0.7:
                    p = f"{field}: {p}"
                parts.append(". " + p if rnd.random() < 0.15 else p)
            if parts and rnd.random() < 0.1:
                parts.append(".")
            if fields and rnd.random() < 0.08:
                parts.append("!" + rnd.choice(list(fields)))
        if rnd.random() < 0.03:
            return f"(MISSING {kind['type']})"
        return "(" + " ".join([kind["type"]] + parts) + ")"

    def several(self, depth):
        return " ".join(self.pattern(depth + 1) for _ in range(self.rnd.randint(1, 3)))

    def pattern(self, depth, kind=None):
        rnd = self.rnd
        r = 1 if kind else rnd.random()
        if r < 0.12:
            p = "_"
        elif r < 0.2:
            p = "(_)"
        elif r < 0.32:
            p = f"[{self.several(depth)}]"
        elif r < 0.4 and depth > 0:
            p = f"({self.several(depth)})"
        else:
            p = self.node(depth, kind or rnd.choice(self.types))
        if rnd.random() < 0.22:
            p += rnd.choice("?*+")
        if rnd.random() < 0.45:
            p += " @" + rnd.choice("abcdef")
        return p

    def query(self):
        rnd = self.rnd
        q = "\n".join(self.pattern(0) for _ in range(rnd.choice([1, 1, 1, 2, 3])))
        if rnd.random() < 0.08:
            q = damage_query(rnd, q)
        if rnd.random() < 0.08:
            q = f'({q} (#eq? @a "x"))'
        return q


def output(*command):
    r = subprocess.run([str(c) for c in command], capture_output=True)
    if r.returncode != 0:
        sys.exit(f"{command[0]} failed: {r.stderr.decode(errors='replace')}")
    return r.stdout


def split(out):
    return re.split(rb"^== [^\n]*\n", out, flags=re.M)[1:]


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    source, language = Path(sys.argv[1]), sys.argv[2]
    count = int(sys.argv[3]) if len(sys.argv) > 3 else 100
    rnd = random.Random(language + (sys.argv[4] if len(sys.argv) > 4 else ""))
    root = LANGUAGES / language
    grammar = root / "src/grammar.json"

    texts = []
    for f in sorted((root / "test/corpus").rglob("*.txt")):
        texts += [t for t in EXAMPLE.findall(f.read_bytes()) if t.strip() and len(t) < 3000]
    given = [f.read_text() for f in sorted((root / "queries").glob("*.scm"))]
    queries = Queries(rnd, json.loads((root / "src/node-types.json").read_text()))

    with tempfile.TemporaryDirectory() as directory:
        tmp = Path(directory)
        ts = os.environ.get("COMPILER")
        if not ts:
            ts = tmp / "tree-sitter"
            subprocess.run(["blood", "build", "ts.main", "-o", str(ts)], cwd=HERE, check=True, stdout=subprocess.DEVNULL)
        reference = tmp / "reference"
        output("cc", "-O2", "-I", source / "include", "-I", source / "src", "-o", reference, HERE / "upstream/reference.c", source / "src/lib.c")
        output(ts, "generate", grammar, tmp)
        library = tmp / "language.so"
        output("cc", "-shared", "-fPIC", "-O1", "-I", HERE / "include", "-o", library, tmp / "parser.c")

        files = []
        for i in range(count):
            f = tmp / f"{i:04}"
            text = b"\n".join(rnd.sample(texts, min(3, len(texts)))) if i < len(given) else rnd.choice(texts)
            f.write_bytes(damage_text(rnd, text, texts) if i % 2 else text)
            Path(f"{f}.query").write_text(given[i] if i < len(given) else queries.query())
            files.append(f)

        name = json.loads(grammar.read_text())["name"]
        # Some queries make upstream loop forever, and this port as well.
        out = output(reference, library, name, *files)
        endless = set(re.findall(rb"^== ([^\n]*)\nfailed", out, re.M))
        if endless:
            files = [f for f in files if str(f).encode() not in endless]
            out = output(reference, library, name, *files)
        theirs = split(out)
        ours = split(output(ts, "probe", grammar, *files))

        if len(theirs) != len(files) or len(ours) != len(files):
            sys.exit("the output is not complete")
        different = [i for i in range(len(files)) if ours[i] != theirs[i]]
        refused = sum(b"\nquery error" in x for x in theirs)
        print(f"{language}: {len(files) - len(different)} of {len(files)} are the same; {refused} queries refused, {len(endless)} endless ones left out")
        for i in different[:3]:
            for a, b in zip(theirs[i].split(b"\n"), ours[i].split(b"\n")):
                if a != b:
                    print("text: ", files[i].read_bytes())
                    print("query:", Path(f"{files[i]}.query").read_text())
                    print("upstream:", a.decode(errors="replace"))
                    print("port:    ", b.decode(errors="replace"))
                    break
    return 1 if different else 0


sys.exit(main())
