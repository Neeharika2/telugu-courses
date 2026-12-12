## The problem

Find **1 + 2 + ... + N** using recursion.

> [!EXAMPLE]
> **Input:** N = 5
>
> **Output:** 15

## How to think about it

Answer the three questions:

1. **Smallest input?** N = 0: the sum is 0. (Or N = 1: the sum is 1.)
2. **Smaller input?** N − 1.
3. **Build the answer:** if `sum(N − 1)` gives 1 + ... + (N−1), then `sum(N) = N + sum(N − 1)`.

```text
sum(4) = 4 + sum(3)
              = 3 + sum(2)
                     = 2 + sum(1)
                            = 1 + sum(0)
                                   = 0          ← base case
```

The answers then flow back up: 0 → 1 → 3 → 6 → 10.

```trace
title: sum(4)
lang: cpp
int sum(int n) {
    if (n == 0) return 0;
    return n + sum(n - 1);
}
===
1 | call:"sum(4)" n=4 |
3 | | Needs sum(3).
1 | call:"sum(3)" n=3 |
1 | call:"sum(2)" n=2 |
1 | call:"sum(1)" n=1 |
1 | call:"sum(0)" n=0 |
2 | | Base case: return 0.
3 | ret got=0 | sum(1) = 1 + 0 = 1.
3 | ret got=1 | sum(2) = 2 + 1 = 3.
3 | ret got=3 | sum(3) = 3 + 3 = 6.
3 | ret got=6 | sum(4) = 4 + 6 = 10.
4 | ret out:"10" |
```

## Code

```code
--- C++
long long sum(int n) {
    if (n == 0) return 0;
    return n + sum(n - 1);
}
--- Java
static long sum(int n) {
    if (n == 0) return 0;
    return n + sum(n - 1);
}
--- Python
def total(n: int) -> int:
    if n == 0:
        return 0
    return n + total(n - 1)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(N)** |
| Space | **O(N)** for the call stack |

## Important points

> [!NOTE]
> The formula **N(N+1)/2** does this in O(1) time and space. The point of this problem is not speed: it is the simplest possible example of "**answer = something + answer to a smaller problem**".

> [!TIP]
> The same shape gives factorial: `fact(n) = n * fact(n - 1)`, with base case `fact(0) = 1` (not 0, or everything becomes 0).

## Common mistakes

> [!MISTAKE]
> `sum(n - 1); return n;`: the recursive result is computed and ignored. Use it: `return n + sum(n - 1);`.

> [!MISTAKE]
> Negative input: `sum(-1)` never reaches 0. Use `if (n <= 0) return 0;` to be safe.

## Check yourself

```quiz
With `fact(n) = n * fact(n - 1)`, what must the base case fact(0) return?
- 0
+ 1
> Returning 0 would make every product 0. The empty product is 1.
```
