; Highlights for C#.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

; General
; -------

(identifier) @variable

(type_identifier) @type

(predefined_type) @type.builtin

((type_identifier) @type.builtin
  (#any-of? @type.builtin "dynamic" "nint" "nuint"))

((type_identifier) @keyword
  (#eq? @keyword "var"))

; Only the compiler knows what a name in an expression is; by convention,
; locals and parameters are not capitalised, and types and members are.
((member_access_expression
  expression: (identifier) @type)
  (#match? @type "^[A-Z]"))

((identifier) @constant
  (#match? @constant "^[A-Z][A-Z0-9_]+$"))

; Literals
; --------

(integer_literal) @number

(real_literal) @number.float

(boolean_literal) @boolean

(null_literal) @constant.builtin

(character_literal) @character

[
  (string_literal)
  (verbatim_string_literal)
  (raw_string_literal)
  (string_content)
] @string

(interpolated_string_expression
  [
    "$\""
    "$@\""
    "@$\""
    "$\"\"\""
    "$\"\"\"\""
    "$$\"\"\""
    "$$\"\"\"\""
    "$$$\"\"\""
    "$$$\"\"\"\""
    "\""
    "\"\"\""
    "\"\"\"\""
  ] @string)

(escape_sequence) @string.escape

(interpolation_format) @string.special

(comment) @comment

((comment) @comment.documentation
  (#match? @comment.documentation "^(///([^/]|$)|/[*][*][^*/])"))

(preprocessor_directive) @keyword.directive

; Namespaces
; ----------

(namespace_declaration
  name: (identifier) @module)

(file_scoped_namespace_declaration
  name: (identifier) @module)

(using_directive
  name: (identifier) @module)

(qualified_name
  (identifier) @module)

(using_directive
  alias: (identifier) @type.definition)

(extern_alias_directive
  name: (identifier) @module)

(alias_qualified_name
  alias: (identifier) @module)

; Definitions
; -----------

(class_declaration
  name: (identifier) @type.definition)

(struct_declaration
  name: (identifier) @type.definition)

(interface_declaration
  name: (identifier) @type.definition)

(record_declaration
  name: (identifier) @type.definition)

(union_declaration
  name: (identifier) @type.definition)

(enum_declaration
  name: (identifier) @type.definition)

(delegate_declaration
  name: (identifier) @type.definition)

(type_parameter
  name: (_) @type)

(type_parameter_constraints_clause
  target: (_) @type)

(enum_member_declaration
  name: (identifier) @constant)

(method_declaration
  name: (identifier) @function.method)

(local_function_statement
  name: (identifier) @function)

(constructor_declaration
  name: (identifier) @constructor)

(destructor_declaration
  name: (identifier) @constructor)

(property_declaration
  name: (identifier) @property)

(event_declaration
  name: (identifier) @property)

(field_declaration
  (variable_declaration
    (variable_declarator
      name: (identifier) @property)))

(event_field_declaration
  (variable_declaration
    (variable_declarator
      name: (identifier) @property)))

((field_declaration
  (modifier) @_const
  (variable_declaration
    (variable_declarator
      name: (identifier) @constant)))
  (#eq? @_const "const"))

((local_declaration_statement
  (modifier) @_const
  (variable_declaration
    (variable_declarator
      name: (identifier) @constant)))
  (#eq? @_const "const"))

(parameter
  name: (identifier) @variable.parameter)

(tuple_element
  name: (identifier) @property)

; Expressions
; -----------

(member_access_expression
  name: (identifier) @property)

(member_access_expression
  name: (generic_name
    name: (identifier) @property))

(subpattern
  name: (identifier) @property)

(initializer_expression
  (assignment_expression
    left: (identifier) @property))

(anonymous_object_creation_expression
  (assignment_expression
    left: (identifier) @property))

(argument
  name: (identifier) @variable.parameter)

(attribute_argument
  name: (identifier) @variable.parameter)

(invocation_expression
  function: (identifier) @function.call)

(invocation_expression
  function: (generic_name
    name: (identifier) @function.call))

(invocation_expression
  function: (member_access_expression
    name: (identifier) @function.method.call))

(invocation_expression
  function: (member_access_expression
    name: (generic_name
      name: (identifier) @function.method.call)))

((invocation_expression
  function: (identifier) @function.builtin)
  (#eq? @function.builtin "nameof"))

(object_creation_expression
  type: (type_identifier) @constructor)

(object_creation_expression
  type: (generic_type
    name: (type_identifier) @constructor))

(object_creation_expression
  type: (qualified_type
    name: (type_identifier) @constructor))

(labeled_statement
  label: (identifier) @label)

(goto_statement
  label: (identifier) @label)

; The value given to a setter, and the field behind a property.
((accessor_declaration
  name: _ @_accessor
  body: (_
    (_
      (identifier) @variable.builtin)))
  (#any-of? @_accessor "set" "init" "add" "remove")
  (#eq? @variable.builtin "value"))

((accessor_declaration
  name: _ @_accessor
  body: (_
    (_
      (_
        (identifier) @variable.builtin))))
  (#any-of? @_accessor "set" "init" "add" "remove")
  (#eq? @variable.builtin "value"))

[
  (this)
  (base)
] @variable.builtin

; Attributes
; ----------

(attribute
  name: (type_identifier) @attribute)

(attribute
  name: (generic_type
    name: (type_identifier) @attribute))

(attribute
  name: (qualified_type
    name: (type_identifier) @attribute))

; Keywords
; --------

[
  "add"
  "alias"
  "allows"
  "ascending"
  "by"
  "checked"
  "default"
  "descending"
  "equals"
  "explicit"
  "extension"
  "fixed"
  "from"
  "get"
  "group"
  "implicit"
  "in"
  "init"
  "into"
  "join"
  "let"
  "lock"
  "managed"
  "on"
  "operator"
  "orderby"
  "out"
  "params"
  "ref"
  "remove"
  "select"
  "set"
  "unchecked"
  "unmanaged"
  "where"
  (arglist)
] @keyword

[
  "and"
  "as"
  "is"
  "new"
  "not"
  "or"
  "sizeof"
  "stackalloc"
  "typeof"
  "with"
  "__makeref"
  "__reftype"
  "__refvalue"
] @keyword.operator

[
  "class"
  "delegate"
  "enum"
  "event"
  "interface"
  "record"
  "struct"
  "union"
] @keyword.type

[
  "namespace"
  "using"
] @keyword.import

[
  "case"
  "else"
  "if"
  "switch"
  "when"
] @keyword.conditional

[
  "break"
  "continue"
  "do"
  "for"
  "foreach"
  "goto"
  "while"
] @keyword.repeat

(foreach_statement
  "in" @keyword.repeat)

[
  "return"
  "yield"
] @keyword.return

[
  "catch"
  "finally"
  "throw"
  "try"
] @keyword.exception

"await" @keyword.coroutine

(modifier
  _ @keyword.modifier)

(modifier
  "async" @keyword.coroutine)

[
  "extern"
  "global"
  "scoped"
  "static"
  "unsafe"
] @keyword.modifier

; Operators and punctuation
; -------------------------

[
  "="
  "+="
  "-="
  "*="
  "/="
  "%="
  "&="
  "|="
  "^="
  "<<="
  ">>="
  ">>>="
  "??="
  "??"
  "||"
  "&&"
  "|"
  "&"
  "^"
  "=="
  "!="
  "<"
  "<="
  ">"
  ">="
  "<<"
  ">>"
  ">>>"
  "+"
  "-"
  "*"
  "/"
  "%"
  "++"
  "--"
  "!"
  "~"
  "?"
  ".."
  "=>"
  "->"
] @operator

[
  "("
  ")"
  "["
  "?["
  "]"
  "{"
  "}"
] @punctuation.bracket

(type_argument_list
  [
    "<"
    ">"
  ] @punctuation.bracket)

(type_parameter_list
  [
    "<"
    ">"
  ] @punctuation.bracket)

(function_pointer_type
  [
    "<"
    ">"
  ] @punctuation.bracket)

[
  ","
  "."
  "?."
  ":"
  "::"
  ";"
] @punctuation.delimiter

(conditional_expression
  ":" @operator)

(interpolation
  [
    "{"
    "{{"
    "{{{"
    "}"
    "}}"
    "}}}"
  ] @punctuation.special)
