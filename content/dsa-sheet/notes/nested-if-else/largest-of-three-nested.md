## The problem

Find the largest of three numbers using **nested if** statements, and compare it with the else-if version.

> [!EXAMPLE]
> **Input:** 4 9 7 → **Output:** 9

## How to think about it

Compare **two numbers first**. Whichever wins, compare **it** with the third. That is a decision tree with two levels:

```
                a >= b ?
              /          \
           yes            no
      a >= c ?          b >= c ?
      /     \           /     \
     a       c         b       c
```

```trace
title: a = 4, b = 9, c = 7
lang: cpp
int a = 4, b = 9, c = 7;
if (a >= b) {
    if (a >= c) cout << a;
    else cout << c;
} else {
    if (b >= c) cout << b;
    else cout << c;
}
===
1 | a=4 b=9 c=7 | Three numbers.
2 | | Outer: 4 >= 9 is false, so skip this whole block.
6 | | Go to the outer else: b beat a, so b is the candidate.
7 | out:"9" | Inner: 9 >= 7 is true. Print b.
```

At most **two comparisons** run, whatever the input.

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int a, b, c;
    cin >> a >> b >> c;
    if (a >= b) {
        if (a >= c) cout << a;
        else        cout << c;
    } else {
        if (b >= c) cout << b;
        else        cout << c;
    }
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();
        if (a >= b) {
            if (a >= c) System.out.println(a);
            else        System.out.println(c);
        } else {
            if (b >= c) System.out.println(b);
            else        System.out.println(c);
        }
    }
}
--- Python
a, b, c = map(int, input().split())
if a >= b:
    if a >= c:
        print(a)
    else:
        print(c)
else:
    if b >= c:
        print(b)
    else:
        print(c)
```

## Nested vs else-if

| | Nested | Else-if chain (`a >= b && a >= c`, ...) |
| --- | --- | --- |
| Comparisons | always exactly 2 | up to 4 |
| Reads like | a decision tree | a list of rules |
| Grows to N numbers? | no, gets deeper | no |

For **N** numbers, neither scales. Use a **running maximum** in a loop: one comparison per number.

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> Nested ifs are good when the second question **depends on the answer** to the first: here, "which of a or b won?" decides who we compare with c.

## Common mistakes

> [!MISTAKE]
> Missing braces around the inner if-else in C++/Java. The inner `else` then attaches to the wrong `if`.

## Check yourself

```quiz
How many comparisons does the nested version make for any input?
- 1
+ 2
- 3
> One at the outer level, one at the inner level.
```
