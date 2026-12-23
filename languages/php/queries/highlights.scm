; Highlights for PHP.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them. An outer node's capture gives
; way to those of the nodes in it.

; Tags
; ----

(php_tag) @tag

"?>" @tag

; Names
; -----

; Constants, unless a pattern below says otherwise.
(name) @constant

(variable_name) @variable

(dynamic_variable_name
  [
    "$"
    "${"
    "}"
  ] @punctuation.special)

((variable_name) @variable.builtin
  (#eq? @variable.builtin "$this"))

((name) @constant.builtin
  (#match? @constant.builtin "^__[A-Z][A-Z_]*__$"))

(namespace_name) @module

(namespace_definition
  name: (_) @module)

(namespace_definition
  name: (qualified_name
    (name) @module))

; Types
; -----

(primitive_type) @type.builtin

(cast_type) @type.builtin

(named_type
  [
    (name) @type
    (qualified_name
      (name) @type)
  ])

((named_type
  (name) @type.builtin)
  (#match? @type.builtin "^([iI][nN][tT]|[fF][lL][oO][aA][tT]|[sS][tT][rR][iI][nN][gG]|[bB][oO][oO][lL]|[vV][oO][iI][dD]|[mM][iI][xX][eE][dD]|[nN][eE][vV][eE][rR]|[iI][tT][eE][rR][aA][bB][lL][eE]|[oO][bB][jJ][eE][cC][tT]|[sS][eE][lL][fF]|[pP][aA][rR][eE][nN][tT])$"))

(class_declaration
  name: (name) @type)

(interface_declaration
  name: (name) @type)

(trait_declaration
  name: (name) @type)

(enum_declaration
  name: (name) @type)

(base_clause
  [
    (name) @type
    (qualified_name
      (name) @type)
  ])

(class_interface_clause
  [
    (name) @type
    (qualified_name
      (name) @type)
  ])

(use_declaration
  [
    (name) @type
    (qualified_name
      (name) @type)
  ])

(use_instead_of_clause
  [
    (name) @type
    (qualified_name
      (name) @type)
  ])

(namespace_use_clause
  [
    name: (name) @type
    name: (qualified_name
      (name) @type)
    alias: (name) @type
  ])

(binary_expression
  operator: "instanceof"
  right: [
    (name) @type
    (qualified_name
      (name) @type)
  ])

(_
  scope: [
    (name) @type
    (qualified_name
      (name) @type)
  ])

((_
  scope: (name) @variable.builtin)
  (#match? @variable.builtin "^([sS][eE][lL][fF]|[pP][aA][rR][eE][nN][tT])$"))

(relative_scope) @variable.builtin

(object_creation_expression
  class: [
    (name) @constructor
    (qualified_name
      (name) @constructor)
  ])

(attribute
  name: [
    (name) @attribute
    (qualified_name
      (name) @attribute)
  ])

; `use function A\f;` and `use const A\B;`
(namespace_use_declaration
  type: "function"
  (namespace_use_clause
    name: [
      (name) @function
      (qualified_name
        (name) @function)
    ]))

(namespace_use_declaration
  type: "const"
  (namespace_use_clause
    name: [
      (name) @constant
      (qualified_name
        (name) @constant)
    ]))

; Functions and methods
; ---------------------

(function_definition
  name: (name) @function)

(method_declaration
  name: (name) @function.method)

((method_declaration
  name: (name) @constructor)
  (#match? @constructor "^__[cC][oO][nN][sS][tT][rR][uU][cC][tT]$"))

(property_hook
  name: (name) @function.method)

(function_call_expression
  function: [
    (name) @function.call
    (qualified_name
      (name) @function.call)
  ])

(member_call_expression
  name: (name) @function.method.call)

(nullsafe_member_call_expression
  name: (name) @function.method.call)

(scoped_call_expression
  name: (name) @function.method.call)

(use_as_clause
  (name) @function.method)

(use_as_clause
  (class_constant_access_expression
    name: (name) @function.method))

(use_instead_of_clause
  (class_constant_access_expression
    name: (name) @function.method))

; Properties, parameters, constants and labels
; --------------------------------------------

(property_element
  name: (variable_name) @property)

(property_promotion_parameter
  name: (variable_name) @property)

(member_access_expression
  name: (name) @property)

(nullsafe_member_access_expression
  name: (name) @property)

(scoped_property_access_expression
  name: (variable_name) @property)

(simple_parameter
  name: (variable_name) @variable.parameter)

(variadic_parameter
  name: (variable_name) @variable.parameter)

(argument
  name: (name) @variable.parameter)

(const_element
  name: _ @constant)

(enum_case
  name: (name) @constant)

(declare_directive
  name: (name) @property)

; "$a[key]": the key is a string.
(encapsed_string
  (subscript_expression
    index: (name) @string))

(heredoc_body
  (subscript_expression
    index: (name) @string))

(named_label_statement
  label: (name) @label)

(goto_statement
  label: (name) @label)

; Literals
; --------

(integer) @number

(float) @number.float

(boolean) @boolean

(null) @constant.builtin

[
  (string)
  (encapsed_string)
  (heredoc)
  (nowdoc)
  (string_content)
] @string

(shell_command_expression) @string.special

(shell_command_expression
  (string_content) @string.special)

(escape_sequence) @string.escape

[
  (heredoc_start)
  (heredoc_end)
] @label

; Comments
; --------

(comment) @comment

((comment) @comment.documentation
  (#match? @comment.documentation "^/\\*\\*[^*/]"))

; Keywords
; --------

[
  "break"
  "continue"
  "declare"
  "echo"
  "enddeclare"
  "global"
  "goto"
  "insteadof"
  "namespace"
  "print"
  "unset"
  "var"
] @keyword

[
  "clone"
  "new"
  "instanceof"
  "and"
  "or"
  "xor"
  "as"
] @keyword.operator

[
  "empty"
  "eval"
  "isset"
  "list"
] @function.builtin

(array_creation_expression
  "array" @function.builtin)

(exit_expression
  [
    "exit"
    "die"
  ] @function.builtin)

[
  "class"
  "enum"
  "interface"
  "trait"
  "extends"
  "implements"
] @keyword.type

[
  "fn"
  "function"
] @keyword.function

[
  "const"
  (abstract_modifier)
  (final_modifier)
  (readonly_modifier)
  (static_modifier)
  (var_modifier)
  (visibility_modifier)
] @keyword.modifier

(function_static_declaration
  "static" @keyword.modifier)

[
  "if"
  "else"
  "elseif"
  "endif"
  "switch"
  "case"
  "default"
  "endswitch"
  "match"
] @keyword.conditional

[
  "for"
  "foreach"
  "while"
  "do"
  "endfor"
  "endforeach"
  "endwhile"
] @keyword.repeat

(foreach_statement
  "as" @keyword.repeat)

"return" @keyword.return

[
  "yield"
  "from"
] @keyword.coroutine

[
  "try"
  "catch"
  "finally"
  "throw"
] @keyword.exception

[
  "include"
  "include_once"
  "require"
  "require_once"
  "use"
] @keyword.import

(namespace_use_clause
  "as" @keyword.import)

(anonymous_function_use_clause
  "use" @keyword.function)

(halt_compiler
  "__halt_compiler" @keyword)

; Operators and punctuation
; -------------------------

[
  "!"
  "!="
  "!=="
  "%"
  "%="
  "&"
  "&&"
  "&="
  "*"
  "**"
  "**="
  "*="
  "+"
  "++"
  "+="
  "-"
  "--"
  "-="
  "->"
  "."
  ".="
  "/"
  "/="
  "::"
  "<"
  "<<"
  "<<="
  "<="
  "<=>"
  "<>"
  "="
  "=="
  "==="
  "=>"
  ">"
  ">="
  ">>"
  ">>="
  "?"
  "?->"
  "??"
  "??="
  "@"
  "^"
  "^="
  "|"
  "|="
  "|>"
  "||"
  "~"
  (reference_modifier)
  (variadic_unpacking)
  (variadic_placeholder)
  (argument_placeholder)
] @operator

(variadic_parameter
  "..." @operator)

[
  ","
  ";"
  ":"
] @punctuation.delimiter

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
  "#["
] @punctuation.bracket

(attribute_group
  [
    "#["
    "]"
  ] @attribute)

(complex_interpolation
  [
    "{"
    "}"
  ] @punctuation.special)

(conditional_expression
  [
    "?"
    ":"
  ] @operator)
