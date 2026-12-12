## The problem

Given a point `(x, y)`, say which **quadrant** it lies in, or whether it is on an **axis** or at the **origin**.

```
            y
            |
   Q2       |      Q1
  (-, +)    |    (+, +)
 -----------+-----------  x
   Q3       |      Q4
  (-, -)    |    (+, -)
            |
```

> [!EXAMPLE]
> (3, 5) → Quadrant 1
>
> (-2, 4) → Quadrant 2
>
> (0, 7) → On the y-axis
>
> (0, 0) → Origin

## How to think about it

Handle the **special cases first**: a zero coordinate means the point is on an axis (or the origin). Then the signs decide the quadrant: first look at x, and **inside** that, at y.

```trace
title: Point (-2, 4)
lang: cpp
int x = -2, y = 4;
if (x == 0 && y == 0) cout << "Origin";
else if (x == 0) cout << "On the y-axis";
else if (y == 0) cout << "On the x-axis";
else if (x > 0) {
    if (y > 0) cout << "Q1"; else cout << "Q4";
} else {
    if (y > 0) cout << "Q2"; else cout << "Q3";
}
===
1 | x=-2 y=4 | The point.
2 | | Not the origin.
3 | | x is not 0, so not on the y-axis.
4 | | y is not 0, so not on the x-axis.
5 | | x > 0 is false: the point is on the left half.
8 | out:"Q2" | On the left half, y > 0 is true: top-left is Quadrant 2.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int x, y;
    cin >> x >> y;
    if (x == 0 && y == 0)  cout << "Origin";
    else if (x == 0)       cout << "On the y-axis";
    else if (y == 0)       cout << "On the x-axis";
    else if (x > 0) {
        if (y > 0) cout << "Quadrant 1";
        else       cout << "Quadrant 4";
    } else {
        if (y > 0) cout << "Quadrant 2";
        else       cout << "Quadrant 3";
    }
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int x = sc.nextInt(), y = sc.nextInt();
        String ans;
        if (x == 0 && y == 0) ans = "Origin";
        else if (x == 0)      ans = "On the y-axis";
        else if (y == 0)      ans = "On the x-axis";
        else if (x > 0)       ans = (y > 0) ? "Quadrant 1" : "Quadrant 4";
        else                  ans = (y > 0) ? "Quadrant 2" : "Quadrant 3";
        System.out.println(ans);
    }
}
--- Python
x, y = map(int, input().split())
if x == 0 and y == 0:
    print("Origin")
elif x == 0:
    print("On the y-axis")
elif y == 0:
    print("On the x-axis")
elif x > 0:
    print("Quadrant 1" if y > 0 else "Quadrant 4")
else:
    print("Quadrant 2" if y > 0 else "Quadrant 3")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> **Special cases first** is a pattern you will use everywhere: empty arrays, n = 0, a null node. Deal with them at the top, and the main logic gets simpler.

> [!NOTE]
> The quadrants go **anticlockwise** from the top-right: Q1 (+,+), Q2 (−,+), Q3 (−,−), Q4 (+,−).

## Common mistakes

> [!MISTAKE]
> Checking the origin **after** the axis checks: `(0, 0)` would be reported as "On the y-axis".

## Check yourself

```quiz
Which quadrant is (4, -1) in?
- Q1
- Q2
- Q3
+ Q4
> x is positive (right) and y is negative (bottom): bottom-right is Quadrant 4.
```
