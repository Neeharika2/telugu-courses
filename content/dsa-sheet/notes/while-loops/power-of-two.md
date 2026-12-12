## The problem

*LeetCode 231.* Return `true` if `n` is a power of two (1, 2, 4, 8, 16, ...), else `false`.

> [!EXAMPLE]
> n = 16 → true (2⁴)
>
> n = 12 → false
>
> n = 1 → true (2⁰)

## How to think about it

A power of two is 2 × 2 × 2 × ... × 2. So **keep dividing by 2 while it divides evenly**. If you end up at exactly 1, only 2s were in it.

```trace
title: n = 16
lang: cpp
while (n % 2 == 0) {
    n = n / 2;
}
return n == 1;
===
1 | n=16 | 16 is even.
2 | n=8 |
1 | | 8 is even.
2 | n=4 |
1 | | 4 is even.
2 | n=2 |
1 | | 2 is even.
2 | n=1 |
1 | | 1 is odd. Stop.
4 | out:"true" | We reached 1: a power of two.
```

```trace
title: n = 12
lang: cpp
while (n % 2 == 0) {
    n = n / 2;
}
return n == 1;
===
1 | n=12 | 12 is even.
2 | n=6 |
1 | | 6 is even.
2 | n=3 |
1 | | 3 % 2 is 1: it does not divide evenly. Stop.
4 | out:"false" | We are stuck at 3, not 1. 12 = 2 × 2 × 3.
```

## Code

```code
--- C++
class Solution {
public:
    bool isPowerOfTwo(int n) {
        if (n <= 0) return false;
        while (n % 2 == 0) n /= 2;
        return n == 1;
    }
};
--- Java
class Solution {
    public boolean isPowerOfTwo(int n) {
        if (n <= 0) return false;
        while (n % 2 == 0) n /= 2;
        return n == 1;
    }
}
--- Python
class Solution:
    def isPowerOfTwo(self, n: int) -> bool:
        if n <= 0:
            return False
        while n % 2 == 0:
            n //= 2
        return n == 1
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(log n)** |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> **Check `n <= 0` first.** 0 % 2 is 0, so `while (n % 2 == 0)` with n = 0 divides 0 by 2 forever: an infinite loop. Negative numbers are never powers of two.

> [!INTERVIEW]
> The O(1) trick: a power of two has **exactly one 1-bit** (8 = `1000`). `n & (n - 1)` clears the lowest 1-bit, so `n > 0 && (n & (n - 1)) == 0` is the answer. Learn the loop first; mention this as a follow-up.

## Common mistakes

> [!MISTAKE]
> Forgetting that 1 = 2⁰ is a power of two. The loop handles it: 1 is odd, so the loop doesn't run, and `1 == 1` is true.

## Check yourself

```quiz
What does the loop leave n as for n = 40?
- 1
+ 5
- 0
> 40 → 20 → 10 → 5, and 5 is odd. Since 5 ≠ 1, 40 is not a power of two.
```
