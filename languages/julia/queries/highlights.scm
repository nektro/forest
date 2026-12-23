; Highlights for Julia.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(identifier) @variable

; Names by convention
; -------------------

((identifier) @type
  (#match? @type "^[A-Z][A-Za-z0-9_]*$"))

((identifier) @constant
  (#match? @constant "^[A-Z][A-Z0-9]*_[A-Z0-9_]*$"))

((identifier) @constant.builtin
  (#any-of? @constant.builtin
    "nothing" "missing" "undef" "Inf" "Inf16" "Inf32" "NaN" "NaN16" "NaN32" "pi" "π" "ℯ" "im" "ARGS"
    "ENV" "VERSION" "stdin" "stdout" "stderr" "devnull"))

((identifier) @variable.builtin
  (#any-of? @variable.builtin "__module__" "__source__"))

; Types
; -----

(typed_expression
  type: (identifier) @type)

(unary_typed_expression
  type: (identifier) @type)

(parametrized_type_expression
  value: (identifier) @type)

(where_expression
  parameters: [
    (identifier) @type
    (curly_expression
      (identifier) @type)
    (binary_expression
      left: (identifier) @type)
    (curly_expression
      (binary_expression
        left: (identifier) @type))
  ])

(struct_definition
  name: [
    (identifier) @type
    (binary_expression
      (identifier) @type)
  ])

(abstract_definition
  name: [
    (identifier) @type
    (binary_expression
      (identifier) @type)
  ])

(primitive_definition
  name: [
    (identifier) @type
    (binary_expression
      (identifier) @type)
  ])

; Built-in types, in any of those places.
((identifier) @type.builtin
  (#any-of? @type.builtin
    "AbstractArray" "AbstractChar" "AbstractDict" "AbstractFloat" "AbstractMatrix" "AbstractRange"
    "AbstractSet" "AbstractString" "AbstractVector" "Any" "Array" "BigFloat" "BigInt" "BitArray"
    "BitMatrix" "BitVector" "Bool" "Char" "Cint" "Cstring" "Cvoid" "Complex" "DataType" "Dict"
    "Exception" "Expr" "Float16" "Float32" "Float64" "Function" "IO" "Int" "Int128" "Int16" "Int32"
    "Int64" "Int8" "Integer" "Irrational" "Matrix" "Missing" "Module" "NTuple" "NamedTuple" "Nothing"
    "Number" "Pair" "Ptr" "Rational" "Real" "Ref" "Regex" "Set" "Signed" "String" "SubArray"
    "SubString" "Symbol" "Task" "Tuple" "Type" "TypeVar" "UInt" "UInt128" "UInt16" "UInt32" "UInt64"
    "UInt8" "UndefInitializer" "Union" "UnionAll" "UnitRange" "Unsigned" "Vararg" "Vector" "Cmd"))

; Fields
; ------

(field_expression
  field: (identifier) @variable.member)

((field_expression
  field: (identifier) @type)
  (#match? @type "^[A-Z][A-Za-z0-9_]*$"))

(struct_definition
  body: (block
    [
      (identifier) @variable.member
      (typed_expression
        value: (identifier) @variable.member)
      (const_statement
        (typed_expression
          value: (identifier) @variable.member))
      (assignment
        left: [
          (identifier) @variable.member
          (typed_expression
            value: (identifier) @variable.member)
        ])
    ]))

; Calls
; -----

(call_expression
  function: [
    (identifier) @function.call
    (field_expression
      field: (identifier) @function.call)
  ])

(broadcast_call_expression
  function: [
    (identifier) @function.call
    (field_expression
      field: (identifier) @function.call)
  ])

; `Foo(x)` constructs one.
((call_expression
  function: [
    (identifier) @constructor
    (field_expression
      field: (identifier) @constructor)
  ])
  (#match? @constructor "^[A-Z]"))

((call_expression
  function: (identifier) @function.builtin)
  (#any-of? @function.builtin
    "applicable" "ccall" "convert" "error" "eval" "fieldtype" "getfield" "getproperty" "include"
    "invoke" "invokelatest" "isa" "isdefined" "ismutable" "new" "objectid" "print" "println"
    "promote" "rethrow" "setfield!" "setproperty!" "sizeof" "throw" "tuple" "typeassert" "typeof"))

; Keyword arguments
(argument_list
  (assignment
    left: (identifier) @variable.parameter))

; Definitions
; -----------

; `function f(x) ... end`, `f(x) = ...`, with `where` and a return type.
(function_definition
  signature: [
    (identifier) @function
    (call_expression
      function: [
        (identifier) @function
        (field_expression
          field: (identifier) @function)
      ])
    (typed_expression
      value: (call_expression
        function: [
          (identifier) @function
          (field_expression
            field: (identifier) @function)
        ]))
    (where_expression
      body: [
        (call_expression
          function: [
            (identifier) @function
            (field_expression
              field: (identifier) @function)
          ])
        (typed_expression
          value: (call_expression
            function: [
              (identifier) @function
              (field_expression
                field: (identifier) @function)
            ]))
      ])
  ])

(assignment
  left: [
    (call_expression
      function: [
        (identifier) @function
        (field_expression
          field: (identifier) @function)
      ])
    (typed_expression
      value: (call_expression
        function: [
          (identifier) @function
          (field_expression
            field: (identifier) @function)
        ]))
    (where_expression
      body: [
        (call_expression
          function: [
            (identifier) @function
            (field_expression
              field: (identifier) @function)
          ])
        (typed_expression
          value: (call_expression
            function: [
              (identifier) @function
              (field_expression
                field: (identifier) @function)
            ]))
      ])
  ])

(macro_definition
  signature: [
    (identifier) @function.macro
    (call_expression
      function: (identifier) @function.macro)
  ])

(assignment
  left: (identifier) @function
  right: (arrow_function_expression))

; Parameters
; ----------

(function_definition
  signature: (call_expression
    arguments: (argument_list
      [
        (identifier) @variable.parameter
        (typed_expression
          value: (identifier) @variable.parameter)
        (splat_expression
          [
            (identifier) @variable.parameter
            (typed_expression
              value: (identifier) @variable.parameter)
          ])
        (assignment
          left: [
            (identifier) @variable.parameter
            (typed_expression
              value: (identifier) @variable.parameter)
          ])
      ])))

(function_definition
  signature: [
    (typed_expression
      value: (call_expression
        arguments: (argument_list
          [
            (identifier) @variable.parameter
            (typed_expression
              value: (identifier) @variable.parameter)
            (splat_expression
              (identifier) @variable.parameter)
            (assignment
              left: [
                (identifier) @variable.parameter
                (typed_expression
                  value: (identifier) @variable.parameter)
              ])
          ])))
    (where_expression
      body: (call_expression
        arguments: (argument_list
          [
            (identifier) @variable.parameter
            (typed_expression
              value: (identifier) @variable.parameter)
            (splat_expression
              (identifier) @variable.parameter)
            (assignment
              left: [
                (identifier) @variable.parameter
                (typed_expression
                  value: (identifier) @variable.parameter)
              ])
          ])))
  ])

(assignment
  left: [
    (call_expression
      arguments: (argument_list
        [
          (identifier) @variable.parameter
          (typed_expression
            value: (identifier) @variable.parameter)
          (splat_expression
            (identifier) @variable.parameter)
          (assignment
            left: [
              (identifier) @variable.parameter
              (typed_expression
                value: (identifier) @variable.parameter)
            ])
        ]))
    (where_expression
      body: (call_expression
        arguments: (argument_list
          [
            (identifier) @variable.parameter
            (typed_expression
              value: (identifier) @variable.parameter)
            (splat_expression
              (identifier) @variable.parameter)
            (assignment
              left: [
                (identifier) @variable.parameter
                (typed_expression
                  value: (identifier) @variable.parameter)
              ])
          ])))
  ])

(macro_definition
  signature: (call_expression
    arguments: (argument_list
      [
        (identifier) @variable.parameter
        (splat_expression
          (identifier) @variable.parameter)
        (assignment
          left: (identifier) @variable.parameter)
      ])))

(arrow_function_expression
  parameters: [
    (identifier) @variable.parameter
    (typed_expression
      value: (identifier) @variable.parameter)
    (parenthesized_expression
      [
        (identifier) @variable.parameter
        (typed_expression
          value: (identifier) @variable.parameter)
        (splat_expression
          (identifier) @variable.parameter)
      ])
    (tuple_expression
      [
        (identifier) @variable.parameter
        (typed_expression
          value: (identifier) @variable.parameter)
        (splat_expression
          (identifier) @variable.parameter)
        (assignment
          left: (identifier) @variable.parameter)
      ])
  ])

(do_parameters
  [
    (identifier) @variable.parameter
    (typed_expression
      value: (identifier) @variable.parameter)
    (tuple_expression
      (identifier) @variable.parameter)
    (splat_expression
      (identifier) @variable.parameter)
  ])

; Macros
; ------

(macro_identifier) @function.macro

; Modules
; -------

(module_definition
  name: (identifier) @module)

(import_path
  (identifier) @module)

; `import A.b`
(import_path
  (identifier)
  (identifier) @variable .)

((import_path
  (identifier) @module .)
  (#match? @module "^[A-Z]"))

(import_alias
  (import_path)
  (identifier) @module)

(selected_import
  module: (import_path)
  (identifier) @variable)

((selected_import
  module: (import_path)
  (identifier) @type)
  (#match? @type "^[A-Z]"))

; Labels
; ------

(break_statement
  label: (identifier) @label)

(continue_statement
  label: (identifier) @label)

; Literals
; --------

(boolean_literal) @boolean

(integer_literal) @number

(float_literal) @number.float

(character_literal) @character

(string_literal) @string

(prefixed_string_literal) @string

(prefixed_string_literal
  prefix: (identifier) @function.macro)

(prefixed_string_literal
  prefix: (field_expression
    field: (identifier) @function.macro))

(prefixed_string_literal
  suffix: (identifier) @character.special)

((prefixed_string_literal
  prefix: (identifier) @_prefix
  (content) @string.regexp)
  (#eq? @_prefix "r"))

(command_literal) @string.special

(escape_sequence) @string.escape

; A string before a definition documents it.
(source_file
  (string_literal) @string.documentation
  .
  [
    (function_definition)
    (macro_definition)
    (struct_definition)
    (abstract_definition)
    (primitive_definition)
    (module_definition)
    (assignment)
    (const_statement)
    (identifier)
    (call_expression)
    (macrocall_expression)
  ])

(block
  (string_literal) @string.documentation
  .
  [
    (function_definition)
    (macro_definition)
    (struct_definition)
    (abstract_definition)
    (primitive_definition)
    (module_definition)
    (assignment)
    (const_statement)
    (identifier)
    (call_expression)
    (macrocall_expression)
  ])

(string_interpolation
  "$" @punctuation.special)

(string_interpolation
  [
    "("
    ")"
  ] @punctuation.special)

(string_interpolation
  (identifier) @variable)

; Symbols: `:name`, `:+`
(quote_expression
  [
    ":"
    (identifier)
    (operator)
  ] @string.special.symbol)

; Fields that are operators: `Base.:+`
(field_expression
  field: (quote_expression
    (operator) @operator))

; Punctuation
; -----------

[
  ","
  "."
  ";"
  ";;"
  "::"
] @punctuation.delimiter

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

; Operators
; ---------

(operator) @operator

[
  "="
  "->"
  "..."
  "∈"
  "'"
] @operator

(range_expression
  ":" @operator)

(ternary_expression
  [
    "?"
    ":"
  ] @keyword.conditional.ternary)

(selected_import
  ":" @punctuation.delimiter)

(interpolation_expression
  "$" @punctuation.special)

(interpolation_expression
  "$" @punctuation.special
  (identifier) @variable)

[
  "in"
  "isa"
] @keyword.operator

((identifier) @function.builtin
  (#any-of? @function.builtin "in" "isa"))

; Keywords
; --------

[
  "const"
  "global"
  "local"
  "outer"
] @keyword.modifier

[
  "begin"
  "let"
  "quote"
  "do"
  "end"
  "where"
] @keyword

[
  "function"
  "macro"
] @keyword.function

[
  "struct"
  "mutable struct"
  "abstract type"
  "primitive type"
  "module"
  "baremodule"
] @keyword.type

[
  "if"
  "elseif"
  "else"
] @keyword.conditional

[
  "for"
  "while"
  "break"
  "continue"
] @keyword.repeat

(for_binding
  [
    "in"
    "∈"
  ] @keyword.repeat)

[
  "try"
  "catch"
  "finally"
] @keyword.exception

"return" @keyword.return

[
  "import"
  "using"
  "export"
  "public"
  "as"
] @keyword.import

; `end` takes the kind of what it closes.
(if_statement
  "end" @keyword.conditional)

(for_statement
  "end" @keyword.repeat)

(while_statement
  "end" @keyword.repeat)

(try_statement
  "end" @keyword.exception)

(try_statement
  (else_clause
    "else" @keyword.exception))

(function_definition
  "end" @keyword.function)

(macro_definition
  "end" @keyword.function)

; `a[begin]`, `a[end]`
[
  (begin_expression)
  (end_expression)
] @variable.builtin

; Comments
; --------

[
  (line_comment)
  (block_comment)
] @comment
