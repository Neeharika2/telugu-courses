## The problem

Check whether a number is **even or odd**: first with `%`, then with the bitwise trick `n & 1`.

> [!EXAMPLE]
> **Input:** 14 → Even
>
> **Input:** 7 → Odd

## Way 1: the remainder

A number is even when it divides by 2 with **no remainder**: `n % 2 == 0`.

```flow
title: Even or odd?
if: n % 2 == 0 => Even
else: Odd
run: n = 14 => 1
run: n = 7 => else
run: n = 0 => 1
```

## Way 2: the last bit

In binary, every bit is a power of 2: ..., 8, 4, 2, 1. All of them are even **except the last one (1)**. So a number is odd exactly when its **last bit is 1**.

`n & 1` keeps only the last bit (AND with 1 clears every other bit):

| n | binary | n & 1 | result |
| --- | --- | --- | --- |
| 14 | 1110 | 0 | even |
| 7 | 0111 | 1 | odd |
| 0 | 0000 | 0 | even |

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    if (n % 2 == 0) cout << "Even\n";
    else            cout << "Odd\n";

    // Same answer with the last bit:
    if ((n & 1) == 0) cout << "Even\n";
    else              cout << "Odd\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();

        System.out.println(n % 2 == 0 ? "Even" : "Odd");
        System.out.println((n & 1) == 0 ? "Even" : "Odd");
    }
}
--- Python
n = int(input())

print("Even" if n % 2 == 0 else "Odd")
print("Even" if n & 1 == 0 else "Odd")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!WARNING]
> **Negative odd numbers:** in C++ and Java, `-7 % 2` is `-1`, not 1. So `n % 2 == 1` says -7 is **not** odd! Always test `n % 2 == 0` (or `n % 2 != 0`), which works for every sign. `n & 1` also works for negatives.

> [!WARNING]
> **Brackets with `&`:** in C++ and Java, `==` runs before `&`, so `n & 1 == 0` means `n & (1 == 0)`. Write `(n & 1) == 0`.

> [!INTERVIEW]
> Modern compilers turn `n % 2` into the bit check automatically, so neither is faster in practice. Knowing **why** `n & 1` works is what interviewers look for; it leads into bit manipulation problems.

## Common mistakes

> [!MISTAKE]
> Writing `if (n % 2 = 0)`. That is an assignment, not a comparison.

## Check yourself

```quiz
In Java, what does `-5 % 2 == 1` give?
- true
+ false
> -5 % 2 is -1 in Java and C++, so comparing with 1 fails. Compare with 0 instead.
```

```quiz
What is `13 & 1`?
+ 1
- 0
- 13
> 13 is 1101 in binary. Its last bit is 1, so 13 is odd.
```
