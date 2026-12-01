//// A module comment.
// <- comment.documentation
import gleam/list.{type Option, Some, map as m}
// <- keyword.import
//     ^ module
//          ^ punctuation.delimiter
//           ^ module
//                ^ punctuation.bracket
//                  ^ keyword
//                       ^ type
//                               ^ constructor
//                                     ^ function
//                                         ^ keyword
//                                           ^ function

/// Documentation.
// <- comment.documentation
@external(erlang, "lists", "reverse")
// <- attribute
//^ attribute
//        ^ variable
//                ^ string
pub fn reverse(items list: List(a)) -> List(a)
// <- keyword
//  ^ keyword.function
//     ^ function
//             ^ label
//                   ^ variable.parameter
//                         ^ type
//                              ^ type
//                                  ^ operator

pub opaque type Box(inner) {
// <- keyword
//  ^ keyword
//         ^ keyword
//              ^ type.definition
//                  ^ type
  Box(value: inner, Int)
//^ constructor
//    ^ label
//           ^ type
//                  ^ type
}

pub const answer: Int = 0x2A
//        ^ constant
//                      ^ number

pub fn main() {
  let assert Ok(x) = parse("1.5e3") as "bad"
//^ keyword
//    ^ keyword.exception
//           ^ constructor
//              ^ variable
//                   ^ function.call
//                          ^ string
//                                  ^ keyword
  use item <- list.each([1, 2, ..rest])
//^ keyword
//         ^ operator
//                 ^ function.call
//                             ^ operator
  let #(a, _) = #(1.0, True)
//    ^ punctuation.bracket
//         ^ variable
//                ^ number.float
//                     ^ boolean
  case a, item {
//^ keyword.conditional
    "a" as p <> rest, _ if p == "b" -> echo rest
//  ^ string
//      ^ keyword
//           ^ operator
//                       ^ keyword.conditional
//                                  ^ operator
//                                     ^ function.builtin
    _, _ -> todo as "later\n"
//          ^ keyword.exception
//                        ^ string.escape
  }
  user.name |> option.Some
//     ^ property
//          ^ operator
//             ^ module
//                    ^ constructor
  <<x:size(8)-big, Nil>>
//^ punctuation.bracket
//    ^ function.builtin
//            ^ function.builtin
//                 ^ constant.builtin
  t.0
//  ^ property
}
