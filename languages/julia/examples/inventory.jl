"""
    Inventory

A small shop: products, stock levels and orders.
"""
module Inventory

using Dates
import Base: +, show, length

export Product, Stock, restock!, total, @logged

const TAX_RATE = 0.2
const VERSION_PATTERN = r"^v(\d+)\.(\d+)$"i

abstract type AbstractProduct end

Base.@kwdef struct Product{T<:Real} <: AbstractProduct
    name::String
    price::T
    tags::Vector{Symbol} = Symbol[]
end

mutable struct Stock
    const items::Dict{String, Int}
    updated::DateTime

    Stock() = new(Dict{String, Int}(), now())
end

#= Block comments nest: #= like this =# and go on. =#
length(s::Stock) = length(s.items)
a::Product + b::Product = a.price + b.price

function restock!(stock::Stock, name::AbstractString, n::Integer = 1; quiet = false)
    n > 0 || throw(ArgumentError("cannot add $n of \"$name\""))
    stock.items[name] = get(stock.items, name, 0) + n
    stock.updated = now()
    quiet || @info "Restocked" name n total = stock.items[name]
    return stock
end

"The price of `products` with tax, rounded to cents."
function total(products::AbstractVector{<:Product{T}})::Float64 where {T<:Real}
    net = sum(p.price for p in products if p.price ≥ 0; init = zero(T))
    return round(net * (1 + TAX_RATE); digits = 2)
end

function show(io::IO, p::Product)
    label = isempty(p.tags) ? "plain" : join(p.tags, ", ")
    print(io, "$(p.name) [$label] at €$(p.price)")
end

macro logged(expr)
    text = string(expr)
    quote
        local value = $(esc(expr))
        println($text, " = ", value)
        value
    end
end

end # module

using .Inventory

stock = Inventory.Stock()
for (name, n) in ["apple" => 3, "pear" => 12]
    restock!(stock, name, n)
end

products = [Product(name = "apple", price = 0.5), Product(name = "pear", price = 0.75, tags = [:ripe])]
@logged total(products)
