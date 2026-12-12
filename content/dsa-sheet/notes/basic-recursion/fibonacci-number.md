## The problem

*LeetCode 509.* The Fibonacci numbers: `F(0) = 0`, `F(1) = 1`, and `F(n) = F(n − 1) + F(n − 2)`. Given n, return F(n).

> [!EXAMPLE]
> 0, 1, 1, 2, 3, 5, 8, 13, 21, ...
>
> n = 4 → 3
>
> n = 6 → 8

## How to think about it

The definition **is** the recursion. It has **two** base cases (0 and 1) and **two** recursive calls.

Two calls per call means the calls branch out like a **tree**:

```text
                    fib(4)
                /           \
           fib(3)            fib(2)
          /      \          /      \
     fib(2)    fib(1)   fib(1)   fib(0)
     /    \
 fib(1) fib(0)
```

Look closely: `fib(2)` is computed **twice**, `fib(1)` three times. For bigger n the repeats explode.

```trace
title: fib(3)
lang: cpp
int fib(int n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}
===
1 | call:"fib(3)" n=3 | Needs fib(2) and fib(1).
3 | | First, the left call: fib(2).
1 | call:"fib(2)" n=2 | Needs fib(1) and fib(0).
1 | call:"fib(1)" n=1 |
2 | ret left=1 | Base case: 1.
1 | call:"fib(0)" n=0 |
2 | ret right=0 | Base case: 0.
3 | | fib(2) = 1 + 0 = 1.
3 | ret left=1 | Back in fib(3): its left part is 1.
1 | call:"fib(1)" n=1 | Now the right call: fib(1).
2 | ret right=1 |
3 | | fib(3) = 1 + 1 = 2.
3 | ret out:"2" |
```

## Code

```code
--- C++
class Solution {
public:
    int fib(int n) {
        if (n <= 1) return n;
        return fib(n - 1) + fib(n - 2);
    }
};
--- Java
class Solution {
    public int fib(int n) {
        if (n <= 1) return n;
        return fib(n - 1) + fib(n - 2);
    }
}
--- Python
class Solution:
    def fib(self, n: int) -> int:
        if n <= 1:
            return n
        return self.fib(n - 1) + self.fib(n - 2)
```

## Complexity

| Approach | Time | Space |
| --- | --- | --- |
| plain recursion (above) | **O(2ⁿ)**: the tree roughly doubles each level | O(n) stack |
| loop keeping the last two values | **O(n)** | **O(1)** |

```code
--- C++
int fib(int n) {
    if (n <= 1) return n;
    int prev = 0, cur = 1;
    for (int i = 2; i <= n; i++) {
        int next = prev + cur;
        prev = cur;
        cur = next;
    }
    return cur;
}
--- Java
static int fib(int n) {
    if (n <= 1) return n;
    int prev = 0, cur = 1;
    for (int i = 2; i <= n; i++) {
        int next = prev + cur;
        prev = cur;
        cur = next;
    }
    return cur;
}
--- Python
def fib(n):
    prev, cur = 0, 1
    for _ in range(n):
        prev, cur = cur, prev + cur
    return prev
```

## Important points

> [!IMPORTANT]
> Plain recursive Fibonacci is the classic example of **repeated work**. fib(40) makes over 300 million calls. Fixing it by **remembering** answers (memoization) is the very first idea of **dynamic programming**.

> [!INTERVIEW]
> Write the recursive version to show you understand the definition, then say: "this is exponential because subproblems repeat; with memoization or a bottom-up loop it becomes O(n)."

## Common mistakes

> [!MISTAKE]
> Only one base case (`if (n == 0) return 0;`): fib(1) calls fib(0) and fib(−1), and recursion never stops.

## Check yourself

```quiz
How many times is fib(1) called while computing fib(4)?
- 1
- 2
+ 3
> From the tree: once under fib(3) directly, once under each fib(2) (there are two). Total 3.
```
