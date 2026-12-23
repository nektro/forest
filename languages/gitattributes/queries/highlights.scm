; Highlights for gitattributes files.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(comment) @comment

; Patterns
; --------

[
  (pattern)
  (quoted_pattern)
] @string.special.path

[
  (wildcard)
  (bracket_expression)
] @character.special

(escape_sequence) @string.escape

(pattern
  "!" @operator)

; Attributes
; ----------

(attribute_name) @property

(attribute_value) @string

(attribute
  state: _ @operator)

"=" @operator

; Macros
; ------

"[attr]" @keyword

(macro_definition
  name: (attribute_name) @function.macro)
