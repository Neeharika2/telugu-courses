## The problem

Read n and print its multiplication table from 1 to 10.

> [!EXAMPLE]
> **Input:** 7
>
> **Output:** 7 x 1 = 7, 7 x 2 = 14, ..., 7 x 10 = 70 (one per line)

## How to think about it

The line changes in exactly one place: the multiplier goes 1, 2, ..., 10. That multiplier is the loop variable; everything else is fixed.

```trace
title: Table of 7
lang: cpp
int n = 7;
for (int i = 1; i <= 10; i++) {
    cout << n << " x " << i << " = " << n * i << "\n";
}
===
1 | n=7 | n never changes.
2 | i=1 | Start at 1.
3 | out:"7 x 1 = 7\n" |
2 | i=2 |
3 | out:"7 x 2 = 14\n" |
2 | i=3 |
3 | out:"7 x 3 = 21\n" |
2 | i=4 |
3 | out:"7 x 4 = 28\n" |
2 | i=5 |
3 | out:"7 x 5 = 35\n" |
2 | i=6 |
3 | out:"7 x 6 = 42\n" |
2 | i=7 |
3 | out:"7 x 7 = 49\n" |
2 | i=8 |
3 | out:"7 x 8 = 56\n" |
2 | i=9 |
3 | out:"7 x 9 = 63\n" |
2 | i=10 |
3 | out:"7 x 10 = 70\n" |
2 | i=11 | 11 <= 10 is false. Ten lines printed.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= 10; i++) {
        cout << n << " x " << i << " = " << n * i << "\n";
    }
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int i = 1; i <= 10; i++) {
            System.out.println(n + " x " + i + " = " + n * i);
        }
    }
}
--- Python
n = int(input())
for i in range(1, 11):
    print(f"{n} x {i} = {n * i}")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(10)** = O(1); for a table up to k it is O(k) |
| Space | **O(1)** |

## Important points

> [!TIP]
> Ask yourself: "**what changes from one line to the next?**" That becomes the loop variable. Everything that stays the same is written once in the body.

> [!NOTE]
> In Java, `n + " x " + i + " = " + n * i` works because `*` runs before `+`. But `"Sum: " + n + i` joins them as text ("Sum: 71" for 7 and 1). Use brackets when adding numbers inside a string.

## Common mistakes

> [!MISTAKE]
> `range(1, 10)` in Python stops at 9. The end of a range is **not included**; use `range(1, 11)`.

## Check yourself

```quiz
How many lines does `for (int i = 1; i <= 10; i++)` print?
- 9
+ 10
- 11
> i takes the values 1 to 10, so 10 lines.
```
