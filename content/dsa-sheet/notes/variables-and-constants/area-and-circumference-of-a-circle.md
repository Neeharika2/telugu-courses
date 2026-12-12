## The problem

Read the radius `r` of a circle. Print its **area** and its **circumference**, using a constant for PI.

> [!EXAMPLE]
> **Input:** r = 7
>
> **Output:** Area = 153.94, Circumference = 43.98

The formulas:

| Value | Formula |
| --- | --- |
| Area | `PI × r × r` |
| Circumference | `2 × PI × r` |

## How to think about it

There are only three steps: **read, compute, print**. The lesson here is the two small decisions on the way:

1. **PI never changes**, so make it a constant (`const` in C++, `final` in Java).
2. **The answers have decimals**, so store them in `double`, not `int`.

```boxes
title: The boxes this program uses
PI = 3.14159 : const double : never changes
r = 7 : double : read from input
area = 153.94 : double : PI × r × r
circ = 43.98 : double : 2 × PI × r
```

## Dry run

```trace
title: r = 7
lang: cpp
const double PI = 3.14159;
double r = 7;
double area = PI * r * r;
double circ = 2 * PI * r;
cout << area << " " << circ;
===
1 | PI=3.14159 | A constant box. Any attempt to change it is a compile error.
2 | r=7 | The radius (read from input in the real program).
3 | area=153.94 | 3.14159 × 7 × 7 = 153.938..., shown rounded.
4 | circ=43.98 | 2 × 3.14159 × 7 = 43.982...
5 | out:"153.94 43.98" | Printed with 2 decimal places.
```

## Code

```code
--- C++
#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    const double PI = 3.14159265358979;
    double r;
    cin >> r;

    double area = PI * r * r;
    double circumference = 2 * PI * r;

    cout << fixed << setprecision(2);
    cout << "Area = " << area << ", Circumference = " << circumference << endl;
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    static final double PI = Math.PI;   // the built-in constant

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double r = sc.nextDouble();

        double area = PI * r * r;
        double circumference = 2 * PI * r;

        System.out.printf("Area = %.2f, Circumference = %.2f%n", area, circumference);
    }
}
--- Python
import math

PI = math.pi          # CAPITALS: treat as a constant
r = float(input())

area = PI * r * r
circumference = 2 * PI * r

print(f"Area = {area:.2f}, Circumference = {circumference:.2f}")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> Prefer the built-in constant over typing digits: `M_PI` (C++ with `<cmath>`), `Math.PI` (Java), `math.pi` (Python). They are as precise as a double allows.

> [!IMPORTANT]
> `r * r` is better than `pow(r, 2)` for squares. It is exact, fast, and avoids the rounding surprises `pow` can give with integers.

## Common mistakes

> [!MISTAKE]
> **Storing the radius as int.** If the input is 2.5, `cin >> r` into an int reads only 2. Use `double` whenever the input may have decimals.

> [!MISTAKE]
> **Using `22/7` for PI.** In C++ and Java, `22/7` is integer division and gives **3**. If you must, write `22.0/7`.

## Check yourself

```quiz
In C++, what is the value of `double p = 22 / 7;`?
- 3.142857
+ 3
- 3.14
> 22 and 7 are both ints, so the division is done in integers first (3), and only then stored in the double as 3.0.
```

```quiz
Why declare PI with `const`?
- It makes the program faster
+ So it cannot be changed by mistake
- Because doubles must be const
> const tells the compiler this value is fixed. Any later assignment is reported as an error.
```
