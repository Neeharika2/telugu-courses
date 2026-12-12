## The problem

Given `a`, `b` and `c` of the equation **ax² + bx + c = 0**, find its roots and say whether they are **real and different**, **real and equal**, or **imaginary**.

> [!EXAMPLE]
> 1 -5 6 → real and different: 3 and 2
>
> 1 -4 4 → real and equal: 2
>
> 1 2 5 → imaginary: -1 ± 2i

## How to think about it

Everything depends on the **discriminant** `D = b² − 4ac`:

| D | Roots |
| --- | --- |
| D > 0 | two real, different: `(−b ± √D) / 2a` |
| D = 0 | two real, equal: `−b / 2a` |
| D < 0 | imaginary: real part `−b / 2a`, imaginary part `√(−D) / 2a` |

And one more check comes **before** that: if `a == 0`, it is not a quadratic at all (it is the line `bx + c = 0`). That gives a natural **nested** shape: first "is it quadratic?", then "what kind of roots?".

```flow
title: Kind of roots (a ≠ 0)
if: D > 0 => Real and different
if: D == 0 => Real and equal
else: Imaginary
run: D = 1 => 1
run: D = 0 => 2
run: D = -16 => else
```

```trace
title: a = 1, b = -5, c = 6
lang: cpp
double a = 1, b = -5, c = 6;
double d = b * b - 4 * a * c;
double r1 = (-b + sqrt(d)) / (2 * a);
double r2 = (-b - sqrt(d)) / (2 * a);
===
1 | a=1 b=-5 c=6 | The equation x² − 5x + 6 = 0.
2 | d=1 | 25 − 24 = 1. Positive, so two different real roots.
3 | r1=3 | (5 + 1) / 2 = 3.
4 | r2=2 | (5 − 1) / 2 = 2. Check: (x − 3)(x − 2) = x² − 5x + 6.
```

## Code

```code
--- C++
#include <iostream>
#include <cmath>
using namespace std;

int main() {
    double a, b, c;
    cin >> a >> b >> c;
    if (a == 0) {
        cout << "Not a quadratic equation";
    } else {
        double d = b * b - 4 * a * c;
        if (d > 0) {
            cout << "Real and different: " << (-b + sqrt(d)) / (2 * a)
                 << " " << (-b - sqrt(d)) / (2 * a);
        } else if (d == 0) {
            cout << "Real and equal: " << -b / (2 * a);
        } else {
            cout << "Imaginary: " << -b / (2 * a) << " ± " << sqrt(-d) / (2 * a) << "i";
        }
    }
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double a = sc.nextDouble(), b = sc.nextDouble(), c = sc.nextDouble();
        if (a == 0) {
            System.out.println("Not a quadratic equation");
        } else {
            double d = b * b - 4 * a * c;
            if (d > 0) {
                System.out.println("Real and different: " + (-b + Math.sqrt(d)) / (2 * a)
                        + " " + (-b - Math.sqrt(d)) / (2 * a));
            } else if (d == 0) {
                System.out.println("Real and equal: " + (-b / (2 * a)));
            } else {
                System.out.println("Imaginary: " + (-b / (2 * a)) + " ± " + Math.sqrt(-d) / (2 * a) + "i");
            }
        }
    }
}
--- Python
import math

a, b, c = map(float, input().split())
if a == 0:
    print("Not a quadratic equation")
else:
    d = b * b - 4 * a * c
    if d > 0:
        print("Real and different:", (-b + math.sqrt(d)) / (2 * a), (-b - math.sqrt(d)) / (2 * a))
    elif d == 0:
        print("Real and equal:", -b / (2 * a))
    else:
        print(f"Imaginary: {-b / (2 * a)} ± {math.sqrt(-d) / (2 * a)}i")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> Write `/ (2 * a)` **with brackets**. `/ 2 * a` divides by 2 and then **multiplies** by a.

> [!WARNING]
> `sqrt` of a negative number is NaN (not a number). That is why the imaginary case uses `sqrt(-d)`.

## Common mistakes

> [!MISTAKE]
> Forgetting `a == 0`. Then `2 * a` is 0 and you divide by zero.

## Check yourself

```quiz
For x² + 2x + 5 = 0, what is D?
- 24
+ -16
- 0
> D = 2² − 4 × 1 × 5 = 4 − 20 = −16, so the roots are imaginary.
```
