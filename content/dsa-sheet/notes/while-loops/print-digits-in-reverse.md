## The problem

Read a positive number and print its digits **from last to first**.

> [!EXAMPLE]
> **Input:** 4729
>
> **Output:** 9 2 7 4

## How to think about it

You cannot easily grab the *first* digit of a number, but the **last** digit is easy: `n % 10`. Then remove it with `n / 10` and repeat. Since you don't know how many digits there are, this is a `while` loop that runs until `n` becomes 0.

```boxes
title: One round with n = 4729
n % 10 = 9 : int : the last digit
n / 10 = 472 : int : the number without it
```

```trace
title: n = 4729
lang: cpp
int n = 4729;
while (n > 0) {
    cout << n % 10 << " ";
    n = n / 10;
}
===
1 | n=4729 | Four digits, but the loop doesn't need to know that.
2 | | 4729 > 0: go in.
3 | out:"9 " | 4729 % 10 = 9.
4 | n=472 |
2 | | 472 > 0.
3 | out:"2 " |
4 | n=47 |
2 | | 47 > 0.
3 | out:"7 " |
4 | n=4 |
2 | | 4 > 0.
3 | out:"4 " |
4 | n=0 | 4 / 10 = 0. No digits left.
2 | | 0 > 0 is false. Done.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    long long n;
    cin >> n;
    if (n == 0) cout << 0;
    while (n > 0) {
        cout << n % 10 << " ";
        n /= 10;
    }
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        if (n == 0) System.out.print(0);
        while (n > 0) {
            System.out.print(n % 10 + " ");
            n /= 10;
        }
    }
}
--- Python
n = int(input())
if n == 0:
    print(0)
while n > 0:
    print(n % 10, end=" ")
    n //= 10
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(d)**, d = number of digits = O(log₁₀ n) |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> This `% 10` / `/ 10` loop is the base of many problems: **sum of digits**, **count digits**, **reverse a number**, **palindrome number**, **Armstrong number**. Learn it until you can write it without thinking.

> [!TIP]
> To **build** the reversed number instead of printing it: `rev = rev * 10 + n % 10` each round. 4729 → 9 → 92 → 927 → 9274.

## Common mistakes

> [!MISTAKE]
> Forgetting n = 0: the loop never runs, so nothing is printed. Handle 0 separately.

> [!MISTAKE]
> Negative numbers: in C++/Java, `-472 % 10` is `-2`. Work with the absolute value and print the sign separately.

## Check yourself

```quiz
How many times does the loop body run for n = 1000?
- 1
- 3
+ 4
> 1000 → 100 → 10 → 1 → 0. Four digits, four rounds.
```
