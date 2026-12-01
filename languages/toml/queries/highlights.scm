; Highlights for TOML.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them. The innermost capture wins
; over the ones around it.

; Values
; ------

[
  (string)
  (literal_string)
] @string

(escape_sequence) @string.escape

[
  (integer)
  (float)
] @number

(boolean) @boolean

[
  (offset_date_time)
  (local_date_time)
  (local_date)
  (local_time)
] @string.special

; Keys
; ----

[
  (bare_key)
  (quoted_key)
] @property

; The keys of a table header name the table.
(table
  name: [
    (bare_key)
    (quoted_key)
  ] @type)

(table
  name: (dotted_key
    [
      (bare_key)
      (quoted_key)
    ] @type))

(table_array_element
  name: [
    (bare_key)
    (quoted_key)
  ] @type)

(table_array_element
  name: (dotted_key
    [
      (bare_key)
      (quoted_key)
    ] @type))

; Punctuation
; -----------

[
  "["
  "]"
  "[["
  "]]"
  "{"
  "}"
] @punctuation.bracket

"=" @operator

[
  "."
  ","
] @punctuation.delimiter

(comment) @comment
