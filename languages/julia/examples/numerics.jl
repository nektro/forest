# Arrays, broadcasting and unicode, the way numerical Julia looks.
using LinearAlgebra

# Whitespace separates elements: `[1 -2]` has two, `[1 - 2]` has one.
A = [1 -2; 3 4]
I₂ = [1 0
      0 1]
b = A' * [1, 2] .- 0.5im

f(x) = 2x^2 - 3x + 1
∇f(x) = 4x - 3

"Newton's method: `x ← x - f(x)/f′(x)`."
function newton(f, f′, x₀; tol = 1e-8, maxiter = 50)
    x = float(x₀)
    for i in 1:maxiter
        Δ = f(x) / f′(x)
        x -= Δ
        abs(Δ) < tol && return (root = x, iterations = i)
    end
    error("no convergence after $maxiter steps")
end

root, steps = newton(f, ∇f, 3)

grid = [(i, j) for i in -1:0.5:1, j in 1:3 if i != j]
norms = map(eachcol(A)) do col
    √sum(abs2, col)
end

@assert all(norms .> 0) "a column is zero"

sign_name(x) = x > 0 ? "positive" : x < 0 ? "negative" : "zero"

last_two = A[end-1:end, :]
flags = 0xff & ~0b0101 | (1 << 3)
compose = sin ∘ cos ∘ (x -> x / 2)
1:10 |> collect |> reverse |> println

try
    inv([1 2; 2 4])
catch e
    e isa SingularException || rethrow()
    @warn "singular matrix" exception = e
finally
    println('∎', " done")
end

run(`echo $(steps) steps`)
