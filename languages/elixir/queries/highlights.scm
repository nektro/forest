; Highlights for Elixir.
;
; When several patterns capture the same node, the last one wins, so general
; patterns come first and more specific ones after them.

(identifier) @variable

(alias) @module

(comment) @comment

; Literals
; --------

[
  (integer)
  (float)
] @number

(char) @character

(boolean) @boolean

(nil) @constant.builtin

[
  (atom)
  (quoted_atom)
  (keyword)
  (quoted_keyword)
] @string.special.symbol

[
  (string)
  (charlist)
] @string

(sigil) @string.special

(sigil
  (sigil_name) @_name
  (quoted_content) @string.regexp
  (#any-of? @_name "r" "R"))

(sigil_name) @function.macro

(escape_sequence) @string.escape

; `__MODULE__`, `__ENV__`, ...
((identifier) @constant.builtin
  (#match? @constant.builtin "^__[A-Z]+__$"))

; `&1`
(unary_operator
  operator: "&"
  operand: (integer) @variable.parameter)

; Calls
; -----

(call
  target: (identifier) @function.call)

(call
  target: (dot
    right: (identifier) @function.call))

(call
  target: (dot
    right: (string) @function.call))

; `Kernel.+(a, b)`
(call
  target: (dot
    right: (operator_identifier) @function.call))

; `&foo/1`, `&Mod.foo/1`
(unary_operator
  operator: "&"
  operand: (binary_operator
    left: [
      (identifier) @function.call
      (call
        target: (dot
          right: (identifier) @function.call))
      (operator_identifier) @function.call
    ]
    operator: "/"))

; Macros from Kernel and Kernel.SpecialForms that read like keywords.
(call
  target: (identifier) @keyword
  (#any-of? @keyword
    "alias" "case" "cond" "for" "if" "import" "quote" "raise" "receive"
    "reraise" "require" "super" "throw" "try" "unless" "unquote"
    "unquote_splicing" "use" "with"))

; Definitions: the macro and the name it defines.
(call
  target: (identifier) @keyword.function
  (#any-of? @keyword.function
    "def" "defp" "defmacro" "defmacrop" "defguard" "defguardp" "defn" "defnp"
    "defdelegate" "defmodule" "defprotocol" "defimpl" "defstruct"
    "defexception" "defoverridable"))

(call
  target: (identifier) @_def
  arguments: (arguments
    [
      (identifier) @function
      (call
        target: (identifier) @function)
      (binary_operator
        left: [
          (identifier) @function
          (call
            target: (identifier) @function)
        ]
        operator: "when")
    ])
  (#any-of? @_def
    "def" "defp" "defmacro" "defmacrop" "defguard" "defguardp" "defn" "defnp"
    "defdelegate"))

; Module attributes: `@doc`, `@spec foo(a) :: b`
(unary_operator
  operator: "@" @constant
  operand: [
    (identifier) @constant
    (call
      target: (identifier) @constant)
  ])

; Documentation
(unary_operator
  operator: "@"
  operand: (call
    target: (identifier) @_attribute
    arguments: (arguments
      [
        (string)
        (charlist)
        (sigil)
        (boolean)
      ] @comment.documentation))
  (#any-of? @_attribute "moduledoc" "typedoc" "doc"))

; Keywords and operators
; ----------------------

[
  "do"
  "end"
  "fn"
  "after"
  "catch"
  "else"
  "rescue"
] @keyword

[
  "and"
  "or"
  "not"
  "in"
  "not in"
  "when"
] @keyword.operator

[
  "!" "!=" "!==" "%" "&" "&&" "&&&" "*" "**" "+" "++" "+++" "-" "--" "---"
  "->" ".." "/" "//" "::" "<" "<-" "<<<" "<<~" "<=" "<>" "<~" "<~>" "="
  "==" "===" "=>" "=~" ">" ">=" ">>>" "@" "\\\\" "^" "^^^" "|" "|>" "||"
  "|||" "~>" "~>>" "~~~"
] @operator

(operator_identifier) @operator

(unary_operator
  operator: "@" @constant)

; Punctuation
; -----------

[
  ","
  ";"
  "."
] @punctuation.delimiter

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
  "<<"
  ">>"
] @punctuation.bracket

(map
  "%" @punctuation.bracket)

(interpolation
  [
    "#{"
    "}"
  ] @punctuation.special)

; A sigil's delimiters are the characters themselves (`~r/a/`, `~s(a)`).
(sigil
  [
    "/" "|" "\"" "'" "(" ")" "[" "]" "{" "}" "<" ">" "\"\"\"" "'''"
  ] @string.special)
