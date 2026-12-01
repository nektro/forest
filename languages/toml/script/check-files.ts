// Parses TOML files and lists those with syntax errors. Files ending in
// `.toml` are found under each directory argument; other arguments are
// files to parse.
//
// `tree-sitter parse -q` does not report a missing hidden token, such as the
// newline that must end a table header, so this checks `hasError` instead.
//
//   bun script/check-files.ts ~/src/rust ~/src/nixpkgs
//
// Set TOML_WASM to the path of a wasm file built with `tree-sitter build
// --wasm` to reuse it.
import { $ } from "bun";
import { mkdtemp, readdir, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Language, Parser } from "web-tree-sitter";

const here = join(import.meta.dir, "..");
const args = process.argv.slice(2);
if (!args.length) {
  console.error("usage: bun script/check-files.ts <dir or file>...");
  process.exit(2);
}

async function* tomlFiles(path: string): AsyncGenerator<string> {
  if (!(await stat(path)).isDirectory()) {
    yield path;
    return;
  }
  for (const entry of (await readdir(path, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = join(path, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== ".git" && entry.name !== "node_modules") yield* tomlFiles(full);
    } else if (entry.isFile() && entry.name.endsWith(".toml")) {
      yield full;
    }
  }
}

const work = await mkdtemp(join(tmpdir(), "forest-toml-"));
let total = 0;
let failed = 0;
try {
  let wasm = process.env.TOML_WASM;
  if (!wasm) {
    wasm = join(work, "toml.wasm");
    await $`tree-sitter build --wasm -o ${wasm} ${here}`.quiet();
  }
  await Parser.init();
  const parser = new Parser();
  parser.setLanguage(await Language.load(wasm));
  for (const arg of args) {
    for await (const file of tomlFiles(arg)) {
      total++;
      const tree = parser.parse(await Bun.file(file).text())!;
      if (tree.rootNode.hasError) {
        failed++;
        const bad = firstError(tree.rootNode);
        console.log(`${file}:${bad ? `${bad.startPosition.row + 1}:${bad.startPosition.column + 1}` : ""}`);
      }
      tree.delete();
    }
  }
} finally {
  await rm(work, { recursive: true, force: true });
}
console.log(`${total - failed} of ${total} files parse without errors`);
if (failed) process.exit(1);

function firstError(node: any): any {
  if (node.isError || node.isMissing) return node;
  for (let i = 0; i < node.childCount; i++) {
    const child = node.child(i);
    if (child.hasError || child.isMissing) return firstError(child);
  }
  return undefined;
}
