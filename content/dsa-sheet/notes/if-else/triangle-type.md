## The problem

Read three side lengths. First check whether they can form a **valid triangle**. If they can, say whether it is **equilateral** (all sides equal), **isosceles** (exactly two equal) or **scalene** (all different).

> [!EXAMPLE]
> 3 3 3 → Equilateral
>
> 5 5 8 → Isosceles
>
> 3 4 5 → Scalene
>
> 1 2 10 → Not a triangle

## How to think about it

**Validity first.** Three sides make a triangle only if **each pair adds up to more than the third** (the triangle inequality). Picture sides 1 and 2: together they cannot stretch across a side of 10.

```
a + b > c   and   a + c > b   and   b + c > a
```

**Then the type**, checking the most specific case first: all three equal, then any two equal, otherwise all different.

```flow
title: What kind of triangle?
if: a + b <= c || a + c <= b || b + c <= a => Not a triangle
if: a == b && b == c => Equilateral
if: a == b || b == c || a == c => Isosceles
else: Scalene
run: a = 1, b = 2, c = 10 => 1
run: a = 3, b = 3, c = 3 => 2
run: a = 5, b = 8, c = 5 => 3
run: a = 3, b = 4, c = 5 => else
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    long long a, b, c;
    cin >> a >> b >> c;

    if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a)
        cout << "Not a triangle";
    else if (a == b && b == c)
        cout << "Equilateral";
    else if (a == b || b == c || a == c)
        cout << "Isosceles";
    else
        cout << "Scalene";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong(), c = sc.nextLong();

        if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a)
            System.out.println("Not a triangle");
        else if (a == b && b == c)
            System.out.println("Equilateral");
        else if (a == b || b == c || a == c)
            System.out.println("Isosceles");
        else
            System.out.println("Scalene");
    }
}
--- Python
a, b, c = map(int, input().split())

if min(a, b, c) <= 0 or a + b <= c or a + c <= b or b + c <= a:
    print("Not a triangle")
elif a == b == c:
    print("Equilateral")
elif a == b or b == c or a == c:
    print("Isosceles")
else:
    print("Scalene")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> **Order matters twice:** check validity before the type, and check "all equal" before "two equal". An equilateral triangle also passes the isosceles test.

> [!TIP]
> Shortcut: sort the sides so `a <= b <= c`. Then the triangle test is just `a + b > c`, because the other two are automatically true.

## Common mistakes

> [!MISTAKE]
> Using `>=` in the triangle test. With sides 1, 2, 3 the "triangle" is flat (1 + 2 = 3), which is not a valid triangle.

## Check yourself

```quiz
Sides 2, 2, 4: what is the answer?
- Isosceles
+ Not a triangle
- Equilateral
> 2 + 2 = 4 is not greater than 4, so the sides cannot form a triangle, even though two are equal.
```
