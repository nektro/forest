@file:Suppress("unused")

package com.example.inventory

import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlin.math.max as maximum

/** How much of a product there is, and what it costs. */
data class Item(
    val name: String,
    val quantity: Int = 0,
    private val cents: Long,
) : Comparable<Item> {
    val price: String
        get() = "$${cents / 100}.${(cents % 100).toString().padStart(2, '0')}"

    var note: String? = null
        private set

    init {
        require(quantity >= 0) { "negative quantity: $quantity" }
    }

    override fun compareTo(other: Item) = compareValuesBy(this, other, Item::name, Item::quantity)

    companion object {
        const val MAX_QUANTITY = 10_000
    }
}

sealed interface Change {
    val item: Item

    data class Added(override val item: Item) : Change
    data class Removed(override val item: Item, val reason: Reason?) : Change

    enum class Reason(val code: Char) {
        SOLD('s'),
        BROKEN('b') {
            override fun describe() = "broken"
        };

        open fun describe(): String = name.lowercase()
    }
}

class Inventory<K : Any>(
    private val items: MutableMap<K, Item> = mutableMapOf(),
) : Map<K, Item> by items {
    private val log = mutableListOf<Change>()
    private val largest by lazy { items.values.maxOfOrNull { it.quantity } ?: 0 }

    operator fun set(key: K, item: Item) {
        items[key] = item
        log += Change.Added(item)
    }

    fun changes(): Flow<Change> = flow {
        /* Oldest first. /* Comments nest. */ */
        for ((index, change) in log.withIndex()) {
            if (index < 0) continue
            emit(change)
        }
    }

    inline fun <reified C : Change> count(
        noinline predicate: (C) -> Boolean = { true },
    ): Int where C : Any =
        history()
            // Only the changes of the wanted kind.
            .filterIsInstance<C>()
            .count(predicate)

    @PublishedApi
    internal fun history(): List<Change> = log
}

fun describe(change: Change): String = when (change) {
    is Change.Added -> "added ${change.item.name}"
    is Change.Removed if change.reason != null ->
        "removed: ${change.reason.describe()}"
    else -> "removed"
}

suspend fun main() {
    val inventory = Inventory<Int>()
    inventory[1] = Item("Tea", quantity = 3, cents = 4_50L)

    outer@ for (i in 0..<10 step 2) {
        for (j in i downTo 0) {
            if (j == 3) break@outer
        }
    }

    val total = try {
        inventory.values.sumOf { it.quantity }
    } catch (e: ArithmeticException) {
        maximum(0, -1)
    } finally {
        println("done")
    }

    println(
        """
        |Total: $total
        |"Quoted", and a ${'$'} sign
        """.trimMargin()
    )
}
