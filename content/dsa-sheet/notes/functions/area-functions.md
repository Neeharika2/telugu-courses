## The problem

Write **one function name**, `area`, that works for:

- a square: `area(side)`
- a rectangle: `area(length, width)`
- a circle: `area(radius)` with a decimal radius

This is called **function overloading**.

> [!EXAMPLE]
> area(4) → 16 (square)
>
> area(4, 6) → 24 (rectangle)
>
> area(2.0) → 12.566... (circle)

## How to think about it

In C++ and Java, several functions can share a name as long as their **parameter lists differ** (in number or types). The compiler picks the right one by looking at the **arguments** in the call.

```boxes
title: Which area() runs?
area(4) = area(int) : one int : square
area(4, 6) = area(int, int) : two ints : rectangle
area(2.0) = area(double) : one double : circle
```

```trace
title: Three calls, three different functions
lang: cpp
int area(int side) { return side * side; }
int area(int l, int w) { return l * w; }
double area(double r) { return 3.14159 * r * r; }

cout << area(4) << " ";
cout << area(4, 6) << " ";
cout << area(2.0);
===
5 | | One int argument: matches area(int side).
1 | call:"area(4)" side=4 |
5 | ret out:"16 " |
6 | | Two ints: matches area(int l, int w).
2 | call:"area(4, 6)" l=4 w=6 |
6 | ret out:"24 " |
7 | | 2.0 is a double: matches area(double r).
3 | call:"area(2.0)" r=2.0 |
7 | ret out:"12.5664" |
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

const double PI = 3.14159265358979;

int area(int side)           { return side * side; }
int area(int length, int w)  { return length * w; }
double area(double radius)   { return PI * radius * radius; }

int main() {
    cout << area(4) << "\n";       // square
    cout << area(4, 6) << "\n";    // rectangle
    cout << area(2.0) << "\n";     // circle
    return 0;
}
--- Java
public class Main {
    static int area(int side)          { return side * side; }
    static int area(int length, int w) { return length * w; }
    static double area(double radius)  { return Math.PI * radius * radius; }

    public static void main(String[] args) {
        System.out.println(area(4));      // square
        System.out.println(area(4, 6));   // rectangle
        System.out.println(area(2.0));    // circle
    }
}
--- Python
import math

# Python has no overloading: a later def replaces an earlier one.
# Use clear names, or optional parameters:
def area_square(side):
    return side * side

def area_rectangle(length, width):
    return length * width

def area_circle(radius):
    return math.pi * radius * radius

print(area_square(4), area_rectangle(4, 6), area_circle(2.0))
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** per call |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> Overloads must differ in their **parameters**. Two functions that differ **only in the return type** (`int f(int)` and `double f(int)`) are an error: the call `f(3)` can't tell them apart.

> [!WARNING]
> `area(2)` (an int) calls the **square** version, not the circle. Write `area(2.0)` to get the circle. Overloading is picky about types.

> [!NOTE]
> You already use overloads: `Math.max(int, int)` and `Math.max(double, double)` in Java, `abs` for int and double in C++.

## Common mistakes

> [!MISTAKE]
> In Python, writing `def area(side)` and then `def area(l, w)`: the second replaces the first, and `area(4)` raises a TypeError.

## Check yourself

```quiz
Which C++ pair is NOT allowed as overloads?
- int f(int) and int f(int, int)
- int f(int) and int f(double)
+ int f(int) and double f(int)
> Same parameters, different return type only. The compiler can't choose between them.
```
