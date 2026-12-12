## The problem

*LeetCode 326.* Return true if n is a power of three (1, 3, 9, 27, 81, ...). Solve it **recursively**.

> [!EXAMPLE]
> n = 27 → true (3³)
>
> n = 45 → false
>
> n = 1 → true (3⁰)

## How to think about it

- **Base cases:** `n == 1` → true. `n <= 0`, or `n` not divisible by 3 → false.
- **Smaller problem:** n is a power of three **exactly when** n is divisible by 3 **and** n / 3 is a power of three.

```flow
title: isPowerOfThree(n)
if: n <= 0 => false
if: n == 1 => true
if: n % 3 != 0 => false
else: isPowerOfThree(n / 3)
run: n = 1 => 2
run: n = 45 => else
run: n = 20 => 3
run: n = 27 => else
```

```trace
title: isPowerOfThree(45)
lang: cpp
bool isPowerOfThree(int n) {
    if (n <= 0) return false;
    if (n == 1) return true;
    if (n % 3 != 0) return false;
    return isPowerOfThree(n / 3);
}
===
1 | call:"isPowerOfThree(45)" n=45 | 45 % 3 = 0: divisible. Try 15.
5 | |
1 | call:"isPowerOfThree(15)" n=15 | 15 % 3 = 0. Try 5.
5 | |
1 | call:"isPowerOfThree(5)" n=5 |
4 | | 5 % 3 = 2. A factor other than 3 is hiding inside: false.
5 | ret |
5 | ret |
5 | ret out:"false" | 45 = 3 × 3 × 5.
```

## Code

```code
--- C++
class Solution {
public:
    bool isPowerOfThree(int n) {
        if (n <= 0) return false;
        if (n == 1) return true;
        if (n % 3 != 0) return false;
        return isPowerOfThree(n / 3);
    }
};
--- Java
class Solution {
    public boolean isPowerOfThree(int n) {
        if (n <= 0) return false;
        if (n == 1) return true;
        if (n % 3 != 0) return false;
        return isPowerOfThree(n / 3);
    }
}
--- Python
class Solution:
    def isPowerOfThree(self, n: int) -> bool:
        if n <= 0:
            return False
        if n == 1:
            return True
        if n % 3 != 0:
            return False
        return self.isPowerOfThree(n // 3)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(log₃ n)**: n shrinks by 3× each call |
| Space | **O(log₃ n)** call stack |

## Important points

> [!NOTE]
> Compare with Power of Two in While loops: the same idea, written with a loop there and with recursion here. **Any loop can be turned into recursion and back.** Choose whichever is clearer.

> [!INTERVIEW]
> The O(1) trick: the largest power of 3 that fits in an int is 1162261467 (3¹⁹). Since 3 is prime, n is a power of 3 exactly when `n > 0 && 1162261467 % n == 0`.

## Common mistakes

> [!MISTAKE]
> Missing `n <= 0`: for n = 0, `0 % 3 == 0` and `0 / 3 == 0`, so the function calls itself with 0 forever (stack overflow).

## Check yourself

```quiz
How many calls does isPowerOfThree(81) make, including the first?
- 4
+ 5
- 81
> 81 → 27 → 9 → 3 → 1. Five calls; the last one hits the base case.
```
