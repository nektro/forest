; Modules, protocols and the functions, macros and guards they define, and
; the calls they make.

(call
  target: (identifier) @_keyword
  arguments: (arguments
    (alias) @name)
  (#any-of? @_keyword "defmodule" "defprotocol")) @definition.module

(call
  target: (identifier) @_keyword
  arguments: (arguments
    [
      (identifier) @name
      (call
        target: (identifier) @name)
      (binary_operator
        left: (call
          target: (identifier) @name)
        operator: "when")
    ])
  (#any-of? @_keyword "def" "defp" "defdelegate" "defguard" "defguardp")) @definition.function

(call
  target: (identifier) @_keyword
  arguments: (arguments
    [
      (identifier) @name
      (call
        target: (identifier) @name)
      (binary_operator
        left: (call
          target: (identifier) @name)
        operator: "when")
    ])
  (#any-of? @_keyword "defmacro" "defmacrop")) @definition.macro

(call
  target: [
    (identifier) @name
    (dot
      right: (identifier) @name)
  ]
  (#not-any-of? @name
    "def" "defp" "defdelegate" "defguard" "defguardp" "defmacro" "defmacrop"
    "defmodule" "defprotocol" "defimpl" "defstruct" "defexception" "alias"
    "import" "require" "use" "case" "cond" "if" "unless" "for" "with" "try"
    "receive" "quote" "unquote" "fn"
    ; module attributes: `@doc "..."`, `@spec f(a) :: b`
    "moduledoc" "doc" "typedoc" "spec" "type" "typep" "opaque" "callback"
    "macrocallback" "impl" "behaviour" "derive")) @reference.call
