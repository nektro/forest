module Shop
# <- keyword.type
#      ^ module

using Dates: now
# <- keyword.import
#     ^ module
#            ^ variable

const TAX_RATE = 0.2
# <- keyword.modifier
#     ^ constant
#              ^ operator
#                ^ number.float

struct Product{T<:Real} <: Item
# <- keyword.type
#      ^ type
#              ^ type
#               ^ operator
#                 ^ type.builtin
#                          ^ type
    price::T
    # <- variable.member
    #      ^ type
end
# <- keyword

function total(ps::Vector{Product}; tax = TAX_RATE)::Float64
# <- keyword.function
#        ^ function
#              ^ variable.parameter
#                  ^ type.builtin
#                         ^ type
#                                   ^ variable.parameter
#                                                    ^ type.builtin
    isempty(ps) && return 0
    # <- function.call
    #       ^ variable
    #           ^ operator
    #              ^ keyword.return
    #                     ^ number
    sum(p.price for p in ps) * (1 + tax)
    #     ^ variable.member
    #           ^ keyword.repeat
    #                 ^ keyword.repeat
    #                        ^ operator
end
# <- keyword.function

double(x) = 2x
# <- function
#      ^ variable.parameter
#           ^ number
#            ^ variable

swap = (a, b) -> (b, a)
# <- function
#       ^ variable.parameter
#             ^ operator

if x isa Int && y in 1:3
# <- keyword.conditional
#    ^ keyword.operator
#        ^ type.builtin
#                 ^ keyword.operator
#                     ^ operator
    v = xs[end] ? :yes : "no $(name)\n"
    #      ^ variable.builtin
    #           ^ keyword.conditional.ternary
    #              ^ string.special.symbol
    #                    ^ string
    #                        ^ punctuation.special
    #                          ^ variable
    #                               ^ string.escape
else
# <- keyword.conditional
    @info "msg" Point(1)
    # <- function.macro
    #      ^ string
    #           ^ constructor
    println('c', r"a+"i, nothing, true)
    # <- function.builtin
    #       ^ character
    #            ^ function.macro
    #              ^ string.regexp
    #                 ^ character.special
    #                    ^ constant.builtin
    #                             ^ boolean
end
# <- keyword.conditional

f("a", x = 1)
# <- function.call
#  ^ string
#      ^ variable.parameter

x = 1
"Twice `x`."
twice(x) = 2x
# <- function
end
# <- keyword
