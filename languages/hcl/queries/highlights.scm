; Highlights for HCL.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

; Variables
; ---------

(identifier) @variable

(for_intro
  [
    key: (identifier)
    value: (identifier)
  ] @variable.parameter)

(template_for
  [
    key: (identifier)
    value: (identifier)
  ] @variable.parameter)

; Structure
; ---------

(block
  type: (identifier) @type)

(block
  label: (identifier) @label)

(attribute
  name: (identifier) @property)

(object_element
  key: (identifier) @property)

(attribute_access
  attribute: (identifier) @property)

(function_call
  [
    namespace: (identifier)
    function: (identifier)
  ] @function)

; Literals
; --------

[
  (string)
  (template_literal)
] @string

(escape_sequence) @string.escape

[
  (heredoc_identifier)
  (heredoc_end)
] @label

(number) @number

(boolean) @boolean

(null) @constant.builtin

; Keywords
; --------

[
  "for"
  "in"
  "if"
  "else"
  "endif"
  "endfor"
] @keyword

; Operators and punctuation
; -------------------------

[
  "="
  ":"
  "=>"
  "?"
  "!"
  "-"
  "+"
  "*"
  "/"
  "%"
  "=="
  "!="
  "<"
  ">"
  "<="
  ">="
  "&&"
  "||"
  "<<"
  "<<-"
] @operator

; Spreading the last argument, and grouping in a `for` object.
"..." @operator

[
  "{"
  "}"
  "["
  "]"
  "("
  ")"
] @punctuation.bracket

[
  ","
  "."
  "::"
] @punctuation.delimiter

(splat
  "*" @punctuation.special)

(template_interpolation
  [
    "${"
    "${~"
    "}"
    "~}"
  ] @punctuation.special)

(template_if
  [
    "%{"
    "%{~"
    "}"
    "~}"
  ] @punctuation.special)

(template_for
  [
    "%{"
    "%{~"
    "}"
    "~}"
  ] @punctuation.special)

(comment) @comment
