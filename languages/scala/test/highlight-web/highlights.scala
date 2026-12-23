package shop.cart
// <- keyword.import
//      ^ module

import a.b.{Foo as Bar, *}
// <- keyword.import
//     ^ module
//          ^ type
//              ^ keyword.import
//                 ^ type
//                      ^ operator

/** Documentation. */
// <- comment.documentation

/* A comment. */
// <- comment

@deprecated("a") sealed trait Shape[+T <: Num] extends Base with Int
// <- attribute
//^ attribute
//          ^ string
//               ^ keyword.modifier
//                      ^ keyword.type
//                            ^ type.definition
//                                  ^ operator
//                                   ^ type
//                                     ^ operator
//                                             ^ keyword
//                                                     ^ type
//                                                          ^ keyword
//                                                               ^ type.builtin

case class Line(id: Long, val count: Int = 1):
// <- keyword
//   ^ keyword.type
//         ^ type.definition
//              ^ variable.parameter
//                ^ punctuation.delimiter
//                  ^ type.builtin
//                        ^ keyword
//                            ^ property
//                                       ^ operator
//                                         ^ number
  private lazy val total = 1.5
  // <- keyword.modifier
  //      ^ keyword.modifier
  //           ^ keyword
  //               ^ property
  //                       ^ number.float
  def add(x: Int)(using ctx: Ctx): Unit = this.run(x)
  // <- keyword.function
  //  ^ function.method
  //      ^ variable.parameter
  //              ^ keyword
  //                               ^ type.builtin
  //                                      ^ variable.builtin
  //                                           ^ function.method.call
end Line
// <- keyword
//  ^ type

enum Color:
  // <- keyword.type
  case Red
  // <- keyword
  //   ^ constant

def main() = {
// <- keyword.function
//  ^ function
//         ^ operator
  val list = List(1, 2).map { x => x + 1 }
  // <- keyword
  //  ^ variable
  //         ^ constructor
  //                    ^ function.method.call
  //                          ^ variable.parameter
  //                            ^ operator
  //                                 ^ operator
  val s = s"a $x ${y.z} \n"
  //      ^ function.call
  //       ^ string
  //          ^ punctuation.special
  //           ^ variable
  //             ^ punctuation.special
  //                 ^ property
  //                  ^ punctuation.special
  //                    ^ string.escape
  if (list.isEmpty || true) return null
  // <- keyword.conditional
  //       ^ property
  //               ^ operator
  //                  ^ boolean
  //                        ^ keyword.return
  //                               ^ constant.builtin
  for (i <- 1 to 10) yield f(n = 'a')
  // <- keyword.repeat
  //     ^ operator
  //          ^ function.method.call
  //                 ^ keyword.repeat
  //                       ^ function.call
  //                         ^ variable.parameter
  //                             ^ character
  list match {
  //   ^ keyword.conditional
    case Some(_) | None if a => throw new Error
    // <- keyword.conditional
    //   ^ constructor
    //        ^ character.special
    //           ^ operator
    //                  ^ keyword.conditional
    //                          ^ keyword.exception
    //                                ^ keyword
    //                                    ^ type
  }
  val inline = MAX_SIZE
  //  ^ variable
  //           ^ constant
}
