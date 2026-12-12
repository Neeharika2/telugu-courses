## The problem

Run `0.1 + 0.2 == 0.3`. It prints **false**. Why? And how should you compare decimal numbers?

> [!EXAMPLE]
> `cout << (0.1 + 0.2 == 0.3);` prints **0** (false)
>
> `cout << setprecision(17) << 0.1 + 0.2;` prints **0.30000000000000004**

## How to think about it

A `double` stores numbers in **binary** (base 2). Some decimals that look simple in base 10 cannot be written exactly in base 2, just like 1/3 cannot be written exactly in decimal (0.3333...).

- 0.1 in binary is 0.000110011001100... repeating for ever.
- The computer keeps about 15–16 significant digits and **rounds** the rest.

So `0.1` is really 0.1000000000000000055..., `0.2` is 0.2000000000000000111..., and their sum is a tiny bit more than the stored `0.3`. The difference is about 0.00000000000000005, but `==` needs an **exact** match.

```boxes
title: What is really stored
a = 0.1000000000000000055 : double : nearest to 0.1
b = 0.2000000000000000111 : double : nearest to 0.2
a+b = 0.3000000000000000444 : double : rounded sum
c = 0.2999999999999999889 : double : nearest to 0.3
```

## The fix: compare with a tolerance

Instead of asking "are they equal?", ask "**are they close enough**?". Pick a tiny number, often called **epsilon** (`1e-9`), and check whether the difference is smaller than it.

```trace
title: Exact vs tolerant comparison
lang: cpp
double x = 0.1 + 0.2;
bool same = (x == 0.3);
double diff = fabs(x - 0.3);
bool close = diff < 1e-9;
===
1 | x=0.30000000000000004 | The sum is a tiny bit above 0.3.
2 | same=false | == needs every bit to match. It does not.
3 | diff=0.00000000000000005 | The gap is extremely small.
4 | close=true | Smaller than our tolerance, so we treat them as equal.
```

## Code

```code
--- C++
#include <iostream>
#include <cmath>
using namespace std;

int main() {
    double x = 0.1 + 0.2;
    const double EPS = 1e-9;

    cout << (x == 0.3) << endl;                // 0 (false)
    cout << (fabs(x - 0.3) < EPS) << endl;     // 1 (true)
    return 0;
}
--- Java
public class Main {
    public static void main(String[] args) {
        double x = 0.1 + 0.2;
        final double EPS = 1e-9;

        System.out.println(x == 0.3);                    // false
        System.out.println(Math.abs(x - 0.3) < EPS);     // true
    }
}
--- Python
import math

x = 0.1 + 0.2
print(x == 0.3)                 # False
print(abs(x - 0.3) < 1e-9)      # True
print(math.isclose(x, 0.3))     # True: built-in helper
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> **Never use `==` on doubles** that came from calculations. Use `fabs(a - b) < 1e-9`.

> [!TIP]
> **Avoid decimals when you can.** Money is stored in paise (an int), not rupees with decimals. To check `a / b == c / d`, compare `a * d == c * b` with integers instead.

> [!NOTE]
> This is not a bug in C++, Java or Python. Every language that uses standard (IEEE 754) floating point gives the same result.

## Common mistakes

> [!MISTAKE]
> Using `float` instead of `double`. A float keeps only ~7 digits, so errors show up much sooner.

## Check yourself

```quiz
What is the safe way to check whether double `a` equals double `b`?
- a == b
+ fabs(a - b) < 1e-9
- (int)a == (int)b
> Tiny rounding errors make == unreliable. Checking that the difference is very small is the standard fix. Casting to int throws away the decimals completely.
```
