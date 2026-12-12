## The problem

Add two numbers that are both close to 2 billion, for example `a = 2000000000` and `b = 2000000000`. Why does the program print a **negative** number, and how do you fix it?

> [!EXAMPLE]
> **Expected:** 4000000000
>
> **With int:** -294967296

## How to think about it

An `int` box has 32 bits. It can only count up to **2,147,483,647**. A result that needs more bits does not fit, so the extra part is thrown away and the number **wraps around**, like a car's odometer rolling from 99999 back to 00000. Because of how negative numbers are stored, it lands in the negative range.

The fix is a **bigger box**: `long long` (C++) or `long` (Java), which holds up to about 9.2 × 10¹⁸.

## Dry run

```trace
title: Same sum, two box sizes
lang: cpp
int a = 2000000000, b = 2000000000;
int s1 = a + b;
long long s2 = a + b;
long long s3 = (long long)a + b;
===
1 | a=2000000000 b=2000000000 | Both values fit in an int.
2 | s1=-294967296 | 4,000,000,000 does not fit in an int. It wraps to a negative number.
3 | s2=-294967296 | Still wrong! a + b is worked out in int first, then the wrong value is stored.
4 | s3=4000000000 | Convert one side to long long first, so the addition is done in 64 bits.
```

> [!WARNING]
> Line 3 is the trap most people fall into. **The type of the box on the left does not matter**; the calculation on the right happens in the type of its operands.

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int a = 2000000000, b = 2000000000;

    int wrong = a + b;                  // overflow
    long long right = (long long)a + b; // widen first
    // or simply store the inputs as long long from the start

    cout << wrong << endl;   // -294967296
    cout << right << endl;   // 4000000000
    return 0;
}
--- Java
public class Main {
    public static void main(String[] args) {
        int a = 2000000000, b = 2000000000;

        int wrong = a + b;            // overflow
        long right = (long) a + b;    // widen first

        System.out.println(wrong);    // -294967296
        System.out.println(right);    // 4000000000

        // Java can also throw instead of wrapping:
        // Math.addExact(a, b) -> ArithmeticException
    }
}
--- Python
a = b = 2000000000
print(a + b)   # 4000000000: Python ints grow as needed, no overflow
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> **Watch for overflow when:** summing many numbers, multiplying two big numbers (`a * b` with both up to 10⁵ is already 10¹⁰), computing factorials or powers, or counting pairs (`n * (n - 1) / 2`).

> [!INTERVIEW]
> A classic place this hides: the middle of binary search. `mid = (low + high) / 2` can overflow when both are large. Write `mid = low + (high - low) / 2`. Interviewers love asking why.

> [!TIP]
> Useful limits: `INT_MAX` / `LLONG_MAX` in C++ (from `<climits>`), `Integer.MAX_VALUE` / `Long.MAX_VALUE` in Java.

## Common mistakes

> [!MISTAKE]
> Writing `long long x = 100000 * 100000;`. Both literals are int, so it overflows before storing. Write `100000LL * 100000`.

## Check yourself

```quiz
Which line gives the correct product of `int x = 100000, y = 100000`?
- long long p = x * y;
+ long long p = (long long)x * y;
- int p = x * y;
> Only widening one operand before the multiplication makes the whole calculation 64-bit.
```

```quiz
Why is `mid = low + (high - low) / 2` safer than `(low + high) / 2`?
+ low + high can overflow; high - low cannot when both are valid indexes
- It is faster
- It rounds differently
> Both give the same mid, but the second never adds two large numbers together.
```
