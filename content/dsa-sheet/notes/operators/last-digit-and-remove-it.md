## The problem

Given a number `n`, get its **last digit**, and **remove** that digit from the number.

> [!EXAMPLE]
> **Input:** n = 4729
>
> **Output:** last digit = 9, number without it = 472

## How to think about it

Our numbers are in base 10, so dividing by 10 splits a number into two parts:

- `n % 10` is the **remainder**: the last digit.
- `n / 10` is the **quotient**: everything except the last digit (integer division drops the rest).

```boxes
title: 4729 split by 10
n = 4729 : int : the number
q = 472 : n / 10 : all but the last digit
r = 9 : n % 10 : the last digit
```

These two lines are the building block of every **digit problem**: reverse a number, sum of digits, palindrome number, Armstrong number, count digits. You repeat them in a loop until n becomes 0.

## Dry run: peel off every digit

```trace
title: Peel the digits of 4729
lang: cpp
int n = 4729;
while (n > 0) {
    int d = n % 10;
    cout << d << " ";
    n = n / 10;
}
===
1 | n=4729 | Start.
3 | d=9 | 4729 % 10 = 9.
4 | out:"9 " | Print it.
5 | n=472 | 4729 / 10 = 472.
3 | d=2 | 472 % 10 = 2.
4 | out:"2 " |
5 | n=47 | 472 / 10 = 47.
3 | d=7 |
4 | out:"7 " |
5 | n=4 |
3 | d=4 |
4 | out:"4 " |
5 | n=0 | 4 / 10 = 0. The loop condition n > 0 is now false, so it stops.
```

The digits come out **last to first**: 9, 2, 7, 4.

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int last = n % 10;
    int rest = n / 10;
    cout << "last digit = " << last << ", rest = " << rest << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        int last = n % 10;
        int rest = n / 10;
        System.out.println("last digit = " + last + ", rest = " + rest);
    }
}
--- Python
n = int(input())
last = n % 10
rest = n // 10          # // is integer division in Python
print("last digit =", last, ", rest =", rest)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** for one digit; O(number of digits) = O(log₁₀ n) to peel all of them |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> A number n has about **log₁₀(n) + 1** digits. That is why digit loops are very fast: even 10¹⁸ has only 19 digits.

> [!WARNING]
> **Negative numbers:** in C++ and Java, `-4729 % 10` is `-9`. In Python it is `1` (Python's result takes the sign of the divisor). Use `abs(n)` first if the sign does not matter.

## Common mistakes

> [!MISTAKE]
> Using `/` in Python. `4729 / 10` is `472.9`, a float. Use `//`.

## Check yourself

```quiz
What are `305 % 10` and `305 / 10` (ints)?
- 3 and 05
+ 5 and 30
- 0 and 30.5
> The remainder is the last digit, 5. Integer division drops it, leaving 30.
```
