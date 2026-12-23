#!/usr/bin/env kotlin
// <- keyword.directive

@file:JvmName("Shop")
// <- attribute
//^ attribute
//    ^ attribute
//            ^ string

package shop.cart
// <- keyword.import
//      ^ module

import a.b.Foo as Bar
// <- keyword.import
//     ^ module
//         ^ type
//             ^ keyword.import
//                ^ type
import a.b.*
//         ^ operator

/** Documentation. */
// <- comment.documentation

/* A comment. */
// <- comment

const val LIMIT = 10L
// <- keyword.modifier
//    ^ keyword
//        ^ constant
//              ^ operator
//                ^ number

@Serializable
// <- attribute
//^ attribute
data class Line<out T : Any>(val id: Int, count: Foo.Bar?) : Base<T>(count), Other {
// <- keyword.modifier
//   ^ keyword.type
//         ^ type.definition
//             ^ punctuation.bracket
//              ^ keyword.modifier
//                  ^ type
//                      ^ type.builtin
//                           ^ keyword
//                               ^ property
//                                 ^ punctuation.delimiter
//                                   ^ type.builtin
//                                        ^ variable.parameter
//                                                      ^ operator
//                                                           ^ type
    private var total: Double = 1.5
//  ^ keyword.modifier
//              ^ property
//                              ^ number.float
        get() = field
//      ^ keyword
//              ^ variable.builtin
        set(value) { field = value }
//      ^ keyword
//          ^ variable.parameter
//                   ^ variable.builtin

    init { println("a\n$id ${id + 1}") }
//  ^ keyword
//         ^ function.call
//                 ^ string
//                   ^ string.escape
//                      ^ variable
//                         ^ punctuation.special
//                           ^ variable
//                                 ^ punctuation.special

    companion object
//  ^ keyword
//            ^ keyword.type
}

enum class Color { RED, Green }
// <- keyword.modifier
//                 ^ constant
//                      ^ constant

suspend fun <T> List<T>.pick(vararg xs: T, f: (T) -> Unit): T? {
// <- keyword.coroutine
//      ^ keyword.function
//              ^ type
//                      ^ function
//                           ^ keyword.modifier
//                                  ^ variable.parameter
//                                                 ^ operator
    val it2 = xs.map { x, (y) -> x.size to it }
//  ^ keyword
//      ^ variable
//               ^ function.method.call
//                     ^ variable.parameter
//                         ^ variable.parameter
//                                 ^ property
//                                      ^ function.call
//                                         ^ variable.builtin
    val b = Bar(name = 'c', other = null)
//          ^ constructor
//              ^ variable.parameter
//                     ^ character
//                                  ^ constant.builtin
    loop@ for (i in 0..LIMIT) if (i !in b) break@loop else continue
//  ^ label
//        ^ keyword.repeat
//               ^ keyword.repeat
//                   ^ operator
//                     ^ constant
//                            ^ keyword.conditional
//                                  ^ keyword
//                                         ^ keyword.repeat
//                                               ^ label
//                                                    ^ keyword.conditional
//                                                         ^ keyword.repeat
    val k = when (b) { is Foo -> Foo::class; else -> ::pick }
//          ^ keyword.conditional
//                     ^ keyword
//                                    ^ keyword
//                                                     ^ function
    try { throw Bar() } catch (e: Exception) { }
//  ^ keyword.exception
//        ^ keyword.exception
//                      ^ keyword.exception
    return this as? T ?: true
//  ^ keyword.return
//         ^ variable.builtin
//              ^ keyword
//                    ^ operator
//                       ^ boolean
}

val chain = a
    // A comment.
//  ^ comment
    .b()
//   ^ function.method.call

error class Failed { companion { val x: List<Int> field = y } }
// <- keyword.modifier
//                   ^ keyword
//                                                ^ keyword
companion fun Failed.f() { (val a = b) = this@Failed as Int | Failed }
// <- keyword.modifier
//                              ^ variable
//                                  ^ property
//                                       ^ variable.builtin
//                                            ^ label
//                                                   ^ keyword
//                                                          ^ operator
