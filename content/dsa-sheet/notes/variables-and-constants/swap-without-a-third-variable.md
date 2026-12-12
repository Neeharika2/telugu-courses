## The problem

Swap two integers `a` and `b` **without** using a third variable.

> [!EXAMPLE]
> **Input:** a = 5, b = 9
>
> **Output:** a = 9, b = 5

This is a classic "do you understand what the values really are?" question. There are two tricks: one with **+ and -**, one with **XOR (^)**.

## Trick 1: add and subtract

Idea: store the **sum** of both numbers in `a`. A sum remembers both values, because if you know the total and one part, you can get the other part back.

1. `a = a + b` makes a the total (14).
2. `b = a - b` is total minus old b, which is the old a (5).
3. `a = a - b` is total minus the new b (old a), which is the old b (9).

```trace
title: Swap 5 and 9 using + and -
lang: cpp
int a = 5, b = 9;
a = a + b;
b = a - b;
a = a - b;
cout << a << " " << b;
===
1 | a=5 b=9 | Start: a = 5, b = 9.
2 | a=14 | a holds the total 5 + 9 = 14. b is still 9.
3 | b=5 | total - b = 14 - 9 = 5. b now has the old a.
4 | a=9 | total - new b = 14 - 5 = 9. a now has the old b.
5 | out:"9 5" | Swapped, with no third box.
```

## Trick 2: XOR

XOR (`^`) compares bits: the result bit is 1 when the two bits are **different**. It has two handy rules:

| Rule | Meaning |
| --- | --- |
| `x ^ x = 0` | a number XOR itself cancels out |
| `x ^ 0 = x` | XOR with 0 changes nothing |

So `(a ^ b) ^ b = a`: XOR-ing with b twice cancels it. That gives the same three steps as before, with `^` in place of `+` and `-`.

```trace
title: Swap 5 (0101) and 9 (1001) using XOR
lang: cpp
int a = 5, b = 9;
a = a ^ b;
b = a ^ b;
a = a ^ b;
cout << a << " " << b;
===
1 | a=5 b=9 | In binary: a = 0101, b = 1001.
2 | a=12 | 0101 ^ 1001 = 1100, which is 12. a now "mixes" both numbers.
3 | b=5 | 1100 ^ 1001 = 0101 = 5. The b's cancelled, leaving the old a.
4 | a=9 | 1100 ^ 0101 = 1001 = 9. The a's cancelled, leaving the old b.
5 | out:"9 5" | Swapped.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int a = 5, b = 9;

    // Using + and -
    a = a + b;
    b = a - b;
    a = a - b;
    cout << a << " " << b << endl;   // 9 5

    // Using XOR (swaps them back)
    a = a ^ b;
    b = a ^ b;
    a = a ^ b;
    cout << a << " " << b << endl;   // 5 9
    return 0;
}
--- Java
public class Main {
    public static void main(String[] args) {
        int a = 5, b = 9;

        // Using + and -
        a = a + b;
        b = a - b;
        a = a - b;
        System.out.println(a + " " + b);   // 9 5

        // Using XOR (swaps them back)
        a = a ^ b;
        b = a ^ b;
        a = a ^ b;
        System.out.println(a + " " + b);   // 5 9
    }
}
--- Python
a, b = 5, 9

# Using + and -  (Python ints never overflow)
a = a + b
b = a - b
a = a - b
print(a, b)   # 9 5

# Using XOR
a = a ^ b
b = a ^ b
a = a ^ b
print(a, b)   # 5 9
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)**, and no extra variable at all |

## Important points

> [!WARNING]
> **The + version can overflow.** If a and b are both near the int limit (about 2.1 billion), `a + b` does not fit in an int. XOR never overflows, because it only flips bits.

> [!WARNING]
> **Both tricks break if a and b are the same variable**, for example `swap(arr[i], arr[j])` when `i == j`. With XOR: `a = a ^ a` makes it 0, and the value is lost. Check `if (i != j)` first.

> [!INTERVIEW]
> Know the trick and **why it works**, but say that in real code you would use a temp variable or `swap()`. It is clearer and just as fast. Interviewers like hearing that trade-off.

## Common mistakes

> [!MISTAKE]
> Mixing the order, for example `b = a - b; a = a + b; ...`. The first step must store the combined value (sum or XOR) in one variable.

> [!MISTAKE]
> Using this on floating-point numbers. `+` and `-` on doubles can lose precision, and `^` is not allowed on them.

## Check yourself

```quiz
What is `6 ^ 6`?
+ 0
- 6
- 12
- 1
> Any number XOR itself is 0: every bit equals itself, so every result bit is 0.
```

```quiz
Why might `a = a + b` be a problem when a = 2,000,000,000 and b = 1,000,000,000 (ints)?
- It is too slow
+ The sum does not fit in an int and overflows
- XOR would give a different answer
> An int holds up to about 2.147 billion. 3 billion overflows and wraps to a negative number. The XOR version does not have this problem.
```
