# A comment.
# <- comment
resource "aws_instance" "web" {
# <- type
#        ^ string
#                        ^ string
#                             ^ punctuation.bracket
  ami   = data.aws_ami.ubuntu.id
# ^ property
#       ^ operator
#         ^ variable
#             ^ punctuation.delimiter
#              ^ property
  count = var.enabled ? 1 : 0
#                     ^ operator
#                       ^ number
  tags = merge(local.tags, { Name = "web-${var.env}" })
#        ^ function
#                        ^ punctuation.delimiter
#                            ^ property
#                                    ^ string
#                                        ^ punctuation.special
#                                              ^ property
  ids = aws_instance.web[*].id
#                        ^ punctuation.special
  list = [for i, s in var.list : upper(s) if s != null]
#         ^ keyword
#             ^ variable.parameter
#                ^ variable.parameter
#                  ^ keyword
#                                         ^ keyword
#                                                 ^ constant.builtin
  map = { for k, v in var.map : k => v... }
#                                 ^ operator
#                                      ^ operator
  arn = provider::aws::arn_parse(var.arn)
#       ^ function
#               ^ punctuation.delimiter
#                      ^ function
  enabled = !false
#           ^ operator
#            ^ boolean
  text = "tab\t$${x} %{ if a }y%{ endif }"
#         ^ string
#            ^ string.escape
#              ^ string.escape
#                    ^ punctuation.special
#                       ^ keyword
#                            ^ punctuation.special
#                             ^ string
#                                 ^ keyword
  url = "//example.com/${path}"
#        ^ string
  user_data = <<-EOT
#             ^ operator
#                ^ label
    #!/bin/bash
    echo ${var.x} $HOME
  EOT
# ^ label

  lifecycle {
# ^ type
    create_before_destroy = true
#                           ^ boolean
  }
}

dynamic setting {
#       ^ label
}
