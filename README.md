# forest

![loc](https://sloc.xyz/github/nektro/forest)
[![license](https://img.shields.io/github/license/nektro/forest.svg)](https://github.com/nektro/forest/blob/master/LICENSE)
[![nektro @ github sponsors](https://img.shields.io/badge/sponsors-nektro-purple?logo=github)](https://github.com/sponsors/nektro)
[![AI:W WRITE](https://img.shields.io/badge/AI-WRITE-grey?style=flat&logoSize=auto&labelColor=13171f)](https://0rwx.com)

A bundle of tree-sitter grammars for syntax highlighting your website.

The demo is at https://nektro.github.io/forest/.

| Language | Directory | External scanner |
| --- | --- | --- |
| Bash | [languages/bash](languages/bash) | none |
| Batch (Windows cmd.exe) | [languages/batch](languages/batch) | none |
| Blood | [languages/blood](languages/blood) | none |
| C (C23, with GNU and MSVC extensions) | [languages/c](languages/c) | none |
| C# (14, with unions from 15) | [languages/csharp](languages/csharp) | none |
| CMake | [languages/cmake](languages/cmake) | none |
| CSS | [languages/css](languages/css) | none |
| Diff (unified, git, combined, context and normal) | [languages/diff](languages/diff) | none |
| Dockerfile | [languages/dockerfile](languages/dockerfile) | none |
| Elixir | [languages/elixir](languages/elixir) | none |
| gitattributes | [languages/gitattributes](languages/gitattributes) | none |
| Gleam | [languages/gleam](languages/gleam) | none |
| Go | [languages/go](languages/go) | none |
| Haskell (2010, with most GHC extensions) | [languages/haskell](languages/haskell) | none |
| HCL (Terraform, Nomad, Packer) | [languages/hcl](languages/hcl) | none |
| HTML | [languages/html](languages/html) | none |
| Java | [languages/java](languages/java) | none |
| JSON (and JSONC, JSON Lines) | [languages/json](languages/json) | none |
| Julia (1.12) | [languages/julia](languages/julia) | none |
| Justfile | [languages/just](languages/just) | none |
| KDL (2.0, and 1.0) | [languages/kdl](languages/kdl) | none |
| Kotlin | [languages/kotlin](languages/kotlin) | none |
| Lean 4 | [languages/lean](languages/lean) | none |
| Lua (5.1 to 5.5) | [languages/lua](languages/lua) | none |
| Makefile (GNU make) | [languages/make](languages/make) | none |
| Meson | [languages/meson](languages/meson) | none |
| Nix | [languages/nix](languages/nix) | none |
| PHP (8.5) | [languages/php](languages/php) | none |
| PowerShell (7) | [languages/powershell](languages/powershell) | none |
| Python (3.14) | [languages/python](languages/python) | none |
| Ruby | [languages/ruby](languages/ruby) | none |
| Rust | [languages/rust](languages/rust) | none |
| Scala (3, and most of 2) | [languages/scala](languages/scala) | none |
| SCSS | [languages/scss](languages/scss) | none |
| SQL | [languages/sql](languages/sql) | none |
| Swift | [languages/swift](languages/swift) | none |
| TOML (1.0, and 1.1) | [languages/toml](languages/toml) | none |
| TypeScript (and TSX) | [languages/typescript](languages/typescript) | none |
| Verilog (IEEE 1364-2005) | [languages/verilog](languages/verilog) | none |
| XML (and DTD) | [languages/xml](languages/xml) | none |
| YAML (1.2) | [languages/yaml](languages/yaml) | none |
| Zig | [languages/zig](languages/zig) | none |

[compiler](compiler) is a port of tree-sitter itself to [Blood](https://github.com/anomalyco/blood). It makes the WebAssembly modules for the web build, and uses the languages above as a test suite.

## On the web

`bun run build` writes a self-contained web package to `dist/`:

| File | What it is |
| --- | --- |
| `forest.js` | One classic script: the web-tree-sitter runtime (its wasm inlined), every grammar's queries, and the `Forest` API |
| `tree-sitter-<lang>.wasm` | One per grammar, fetched the first time that language is used |
| `forest.css` | Optional default highlight theme (light and dark) |

Host those files together and add one script tag. With `data-auto`, every
`<pre><code class="language-zig">` (or anything with `data-lang="zig"`) is
highlighted once the page loads:

```html
<link rel="stylesheet" href="forest.css">
<script src="forest.js" data-auto></script>

<pre><code class="language-zig">const std = @import("std");</code></pre>
```

Or drive it yourself:

```html
<script src="forest.js"></script>
<script>
  Forest.load("zig").then((zig) => {
    out.innerHTML = zig.highlightHTML(source);   // escaped HTML with <span class="hl-…">
    const tree = zig.parse(source);              // a web-tree-sitter Tree
    console.log(tree.rootNode.toString());
    tree.delete();
  });
</script>
```

Or via a CDN:

```html
<script type="text/javascript" src="https://cdn.jsdelivr.net/npm/@nektro/forest@0.2.0/dist/forest.js" integrity="sha384-IITRTEgRWB5wSp5T1hvsErwfan2RfFXjfMwTMzput+PApP8BAQTjzJMv6tnNJfPy" crossorigin="anonymous" defer data-auto></script>
```

### API

| | |
| --- | --- |
| `Forest.languages` | Names of the bundled languages |
| `Forest.load(name)` | Promise of a grammar (loads the runtime and the `.wasm` once) |
| `Forest.highlight(name, source)` | Promise of highlighted HTML |
| `Forest.highlightElement(el, name?)` | Highlights an element's text in place; the language defaults to `data-lang` or a `language-xxx` class on it or an ancestor |
| `Forest.highlightAll(selector?)` | `highlightElement` on every match whose language is known |
| `Forest.languageForFile(path)` | Language name for a file name or extension, or `null` |
| `Forest.baseURL` | Where `.wasm` files are fetched from. Defaults to the directory of `forest.js`; override with `data-base="…"` on the script tag or by setting it before the first `load` |
| `Forest.Parser`, `.Language`, `.Query` | The web-tree-sitter classes |

A loaded grammar has `parse(source, oldTree?)`, `highlights(source, tree?)`
(nested `{ start, end, name }` ranges in UTF-16 offsets), `highlightHTML(source)`,
`query(kind)` for `"highlights"`, `"locals"`, `"tags"`, `"folds"` or
`"injections"`, `injections(tree)` (the injected regions, as `{ language, ranges }`),
`loadInjections(source)`, and `language`.

Highlight classes are `hl-` plus every prefix of the capture name, so `@function.builtin` becomes `class="hl-function hl-function-builtin"`.
Injections are applied: in HTML, `<style>` is highlighted as CSS and
`<script>` as TypeScript, and so on for every grammar's `injections.scm`.
`highlight`, `highlightElement` and `highlightAll` fetch the grammars an
injection needs. `highlights` and `highlightHTML` are synchronous, so they
only use grammars that are already loaded; call `grammar.loadInjections(source)`
(a promise) first to load the rest.

The page must be served over HTTP(S); browsers will not fetch the `.wasm` from `file://`.

### Building

Needs [bun](https://bun.sh) and [Blood](https://github.com/anomalyco/blood) 0.0.19. Blood builds
[compiler](compiler), which turns the grammars into wasm. On a Mac with clang older than 16, Blood
also needs [Zig](https://ziglang.org).

```bash
bun install
```

```bash
bun run build
```

```bash
bun run serve
```

`serve` hosts `dist/` on http://localhost:8000 with a demo page.

### Adding a language

The build has no per-language code. It picks up every `languages/*/tree-sitter.json` and, for each grammar in it:

- regenerates `src/grammar.json` and `src/node-types.json` from `grammar.js` with [compiler](compiler)
- builds `tree-sitter-<name>.wasm` from `src/grammar.json` with [compiler](compiler)
- compiles its queries into the `.wasm`: the paths `tree-sitter.json` lists, or else `queries/<kind>.scm` if it exists
- takes `title`, `scope` and `file-types` for `Forest.languageForFile`
- puts every file in `examples/` on the demo page

The web-tree-sitter version in `package.json` must support grammar ABI 15, which [compiler](compiler) writes.
It must also be the `LAYOUT_VERSION` in [web/queries.js](web/queries.js), since compiled queries are copied straight into its memory.
The build fails if it is not.
