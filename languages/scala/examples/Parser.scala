// Scala 2 syntax.
package calc

import java.io._
import scala.annotation.tailrec

sealed abstract class Expr
case class Num(value: Double) extends Expr
case class BinOp(op: Char, left: Expr, right: Expr) extends Expr

object Parser extends App {
  private[this] val Operators = Map('+ -> 1, '- -> 1)

  implicit class RichExpr(val self: Expr) extends AnyVal {
    def eval: Double = self match {
      case Num(v)             => v
      case BinOp('+', a, b)   => a.eval + b.eval
      case BinOp('-', a, b)   => a.eval - b.eval
      case BinOp(op, _, _)    =>
        val message = s"unknown operator: $op"
        throw new IllegalArgumentException(message)
    }
  }

  @tailrec
  final def skip(in: Reader, count: Int = 1)(implicit limit: Int): Int = {
    if (count > limit) -1
    else if (in.read() != ' ') count
    else skip(in, count + 1)
  }

  def lines(file: File): List[String] = {
    val reader = new BufferedReader(new FileReader(file))
    try {
      Iterator.continually(reader.readLine()).takeWhile(_ != null).toList
    } catch {
      case _: IOException | _: SecurityException => Nil
    } finally {
      reader.close()
    }
  }

  for {
    arg <- args
    line <- lines(new File(arg)) if !line.isEmpty
  } println(line)

  /* A block comment /* with another in it */. */
  val evens = (1 to 10) filter { _ % 2 == 0 } map { x: Int => x * 2 }
}
