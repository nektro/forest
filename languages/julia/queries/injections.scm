([
  (line_comment)
  (block_comment)
] @injection.content
  (#set! injection.language "comment"))

((prefixed_string_literal
  prefix: (identifier) @_prefix
  (content) @injection.content)
  (#eq? @_prefix "r")
  (#set! injection.language "regex"))

((prefixed_string_literal
  prefix: [
    (identifier) @_prefix
    (field_expression
      field: (identifier) @_prefix)
  ]
  (content) @injection.content)
  (#any-of? @_prefix "md" "doc")
  (#set! injection.language "markdown"))

((prefixed_string_literal
  prefix: (identifier) @_prefix
  (content) @injection.content)
  (#eq? @_prefix "html")
  (#set! injection.language "html"))
