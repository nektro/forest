([
  (comment)
  (block_comment)
] @injection.content
  (#set! injection.language "comment"))

; "...".r
((field_expression
  value: (string) @injection.content
  field: (identifier) @_name)
  (#eq? @_name "r")
  (#not-match? @injection.content "^\"\"\"")
  (#offset! @injection.content 0 1 0 -1)
  (#set! injection.language "regex"))

; """...""".r
((field_expression
  value: (string) @injection.content
  field: (identifier) @_name)
  (#eq? @_name "r")
  (#match? @injection.content "^\"\"\"")
  (#offset! @injection.content 0 3 0 -3)
  (#set! injection.language "regex"))
