package shop.inventory

import scala.collection.mutable
import scala.util.{Failure, Success, Try}

/** Something that can be counted and sold. */
trait Item:
  def name: String
  def price: BigDecimal

  /** The price with a discount in percent. */
  def discounted(percent: Int): BigDecimal =
    price * (100 - percent) / 100
end Item

enum Category(val label: String):
  case Tools extends Category("tools")
  case Garden extends Category("garden")
  case Other(name: String) extends Category(name)

final case class Product(
  name: String,
  price: BigDecimal,
  category: Category = Category.Tools,
) extends Item derives CanEqual

object Inventory:
  private val DefaultStock = 10

  given Ordering[Product] = Ordering.by(_.price)

  extension (products: Seq[Product])
    def total: BigDecimal = products.map(_.price).sum
    def cheapest(using ord: Ordering[Product]): Option[Product] =
      products.minOption

  opaque type Sku = String

  type Elem[X] = X match
    case String => Char
    case Array[t] => t

class Inventory(initial: Product*)(using log: String => Unit):
  import Inventory.*

  private val stock = mutable.Map.from(initial.map(_ -> 10))

  def sell(product: Product, count: Int): Try[Int] =
    stock.get(product) match
      case Some(left) if left >= count =>
        stock(product) = left - count
        log(s"Sold $count of ${product.name}, ${left - count} left")
        Success(left - count)
      case Some(left) =>
        Failure(IllegalStateException(s"Only $left left"))
      case None => Failure(NoSuchElementException(product.name))

  def report(): String =
    val lines = for
      (product, count) <- stock.toSeq
      if count > 0
      total = product.price * count
    yield f"${product.name}%-20s $count%5d $total%10.2f"

    if lines.isEmpty then "Nothing in stock"
    else
      lines
        .sorted
        .mkString("\n")

@main def run(names: String*): Unit =
  given (String => Unit) = println(_)
  val inventory = Inventory(names.map(Product(_, BigDecimal(1)))*)
  println(inventory.report())
