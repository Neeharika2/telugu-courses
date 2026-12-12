## The problem

Check whether n is **prime** (greater than 1, and divisible only by 1 and itself). Stop as soon as you find a divisor.

> [!EXAMPLE]
> 13 → Prime
>
> 21 → Not prime (3 × 7)
>
> 1 → Not prime

## How to think about it

Try the divisors `d = 2, 3, 4, ...`. If any of them divides n evenly, n is not prime, and **one divisor is enough proof**, so `break`.

**How far do you need to go?** Divisors come in **pairs**: if `d × e = n` and `d ≤ e`, then `d ≤ √n`. So if nothing up to √n divides n, nothing above it will either. Check `d * d <= n`.

```text
36 = 1 × 36
   = 2 × 18
   = 3 × 12
   = 4 × 9
   = 6 × 6      ← √36 = 6: the pairs flip after this
```

```trace
title: n = 21
lang: cpp
int n = 21; bool prime = n > 1;
for (int d = 2; d * d <= n; d++) {
    if (n % d == 0) {
        prime = false;
        break;
    }
}
===
1 | n=21 prime=true | Assume prime until proven otherwise.
2 | d=2 | 2 × 2 = 4 ≤ 21.
3 | | 21 % 2 = 1. Not a divisor.
2 | d=3 | 9 ≤ 21.
3 | | 21 % 3 = 0. A divisor!
4 | prime=false |
5 | | break. No need to try 4.
```

```trace
title: n = 13
lang: cpp
int n = 13; bool prime = n > 1;
for (int d = 2; d * d <= n; d++) {
    if (n % d == 0) {
        prime = false;
        break;
    }
}
===
1 | n=13 prime=true |
2 | d=2 | 4 ≤ 13.
3 | | 13 % 2 = 1.
2 | d=3 | 9 ≤ 13.
3 | | 13 % 3 = 1.
2 | d=4 | 16 > 13: stop. Only 2 divisors were tried, not 11.
7 | -d | Nothing divided 13. It is prime.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    long long n;
    cin >> n;
    bool prime = n > 1;
    for (long long d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            prime = false;
            break;
        }
    }
    cout << (prime ? "Prime" : "Not prime") << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        boolean prime = n > 1;
        for (long d = 2; d * d <= n; d++) {
            if (n % d == 0) {
                prime = false;
                break;
            }
        }
        System.out.println(prime ? "Prime" : "Not prime");
    }
}
--- Python
n = int(input())
prime = n > 1
d = 2
while d * d <= n:
    if n % d == 0:
        prime = False
        break
    d += 1
print("Prime" if prime else "Not prime")
```

## Complexity

| Approach | Time |
| --- | --- |
| try every d from 2 to n − 1 | O(n) |
| try d up to √n | **O(√n)** |

For n = 1,000,000,007 that is about 31,623 checks instead of a billion. Space: **O(1)**.

## Important points

> [!IMPORTANT]
> **1 is not prime**, and neither are 0 or negatives. `prime = n > 1` handles them in one line.

> [!TIP]
> Write `d * d <= n` instead of `d <= sqrt(n)`. It avoids floating-point rounding problems. Use `long long` so `d * d` cannot overflow.

## Common mistakes

> [!MISTAKE]
> Printing "Prime" inside the loop as soon as one d **doesn't** divide n. 21 % 2 ≠ 0, but 21 is not prime. You can only say "prime" after **all** checks pass.

## Check yourself

```quiz
To check n = 97, what is the largest d the loop tries?
- 96
- 48
+ 9
> 9 × 9 = 81 ≤ 97, but 10 × 10 = 100 > 97.
```
