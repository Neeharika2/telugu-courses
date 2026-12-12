## The problem

Find the **largest of two numbers**. Then extend it to the **largest of three**.

> [!EXAMPLE]
> **Input:** 8 3 → **Output:** 8
>
> **Input:** 4 9 7 → **Output:** 9

## Two numbers

One comparison is enough: if `a > b`, a is larger, else b is (when they are equal, either is correct).

```flow
title: Largest of two
if: a > b => a is the largest
else: b is the largest
run: a = 8, b = 3 => 1
run: a = 2, b = 6 => else
run: a = 5, b = 5 => else
```

## Three numbers

The largest of three must be **at least as big as both** of the others. Check each candidate in turn:

```flow
title: Largest of three
if: a >= b && a >= c => a
if: b >= a && b >= c => b
else: c
run: a = 9, b = 4, c = 7 => 1
run: a = 4, b = 9, c = 7 => 2
run: a = 4, b = 7, c = 9 => else
run: a = 5, b = 5, c = 2 => 1
```

> [!TIP]
> A cleaner way that grows to any count: keep a **running maximum**. Start with `best = a`, then `if (b > best) best = b;` and `if (c > best) best = c;`. This is exactly how you will find the max of an array with a loop.

```trace
title: Running maximum of 4, 9, 7
lang: cpp
int a = 4, b = 9, c = 7;
int best = a;
if (b > best) best = b;
if (c > best) best = c;
cout << best;
===
1 | a=4 b=9 c=7 | Three numbers.
2 | best=4 | Assume the first one is the largest so far.
3 | best=9 | 9 > 4, so 9 takes over.
4 | | 7 > 9 is false. best stays 9.
5 | out:"9" | The answer.
```

## Code

```code
--- C++
#include <iostream>
#include <algorithm>
using namespace std;

int main() {
    int a, b, c;
    cin >> a >> b >> c;

    int best = a;
    if (b > best) best = b;
    if (c > best) best = c;
    cout << best << "\n";

    // Built-in: max(a, max(b, c))  or  max({a, b, c})
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();

        int best = a;
        if (b > best) best = b;
        if (c > best) best = c;
        System.out.println(best);

        // Built-in: Math.max(a, Math.max(b, c))
    }
}
--- Python
a, b, c = map(int, input().split())

best = a
if b > best:
    best = b
if c > best:
    best = c
print(best)

# Built-in: max(a, b, c)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> Use `>=` in the "three numbers" chain, not `>`. With `a = 5, b = 5, c = 2`, strict `>` makes both of the first checks fail, and the code wrongly answers c.

> [!NOTE]
> In the running-max version, the two `if`s are **separate**, not an else-if chain: each one must be checked.

## Common mistakes

> [!MISTAKE]
> `if (a > b && a > c) ... else if (b > c) ... else ...` looks right, but with equal values it can pick the wrong branch. Test with equal numbers.

## Check yourself

```quiz
With `a = 7, b = 7, c = 3`, strict checks `a > b && a > c`, then `b > a && b > c`, else c. What is printed?
- 7
+ 3
> Both strict checks fail because 7 > 7 is false, so the else gives 3: wrong. Use >=.
```
