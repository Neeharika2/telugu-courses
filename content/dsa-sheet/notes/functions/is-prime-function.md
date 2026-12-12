## The problem

Write a function `isPrime(n)` that returns true or false. Then use it to print **all primes up to N**.

> [!EXAMPLE]
> **Input:** N = 20
>
> **Output:** 2 3 5 7 11 13 17 19

## How to think about it

Split the job in two:

1. `isPrime(n)`: answers one question about **one** number (the √n loop from Check prime).
2. `main`: loops from 2 to N, **asks** `isPrime(i)`, prints when the answer is yes.

Inside `isPrime`, you can `return false` the moment a divisor is found. `return` ends the function, so it works like `break` and gives the answer in one step.

```trace
title: Checking i = 9 and i = 11
lang: cpp
bool isPrime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++)
        if (n % d == 0) return false;
    return true;
}
// in main:
for (int i = 2; i <= N; i++)
    if (isPrime(i)) cout << i << " ";
===
8 | i=9 | main's loop reaches 9.
9 | | Call isPrime(9).
1 | call:"isPrime(9)" n=9 | A fresh frame for this call.
3 | d=2 | 9 % 2 = 1.
3 | d=3 | 9 % 3 = 0...
4 | | ...so return false at once.
9 | ret | Back in main. false: print nothing.
8 | i=10 |
9 | | isPrime(10) returns false at d = 2 (not shown).
8 | i=11 |
1 | call:"isPrime(11)" n=11 |
3 | d=2 |
3 | d=3 |
3 | d=4 | 16 > 11: the loop ends without finding a divisor.
5 | | return true.
9 | ret out:"11 " | Back in main. true: print 11.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

bool isPrime(int n) {
    if (n < 2) return false;
    for (long long d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}

int main() {
    int N;
    cin >> N;
    for (int i = 2; i <= N; i++) {
        if (isPrime(i)) cout << i << " ";
    }
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    static boolean isPrime(int n) {
        if (n < 2) return false;
        for (long d = 2; d * d <= n; d++) {
            if (n % d == 0) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        int N = new Scanner(System.in).nextInt();
        for (int i = 2; i <= N; i++) {
            if (isPrime(i)) System.out.print(i + " ");
        }
    }
}
--- Python
def is_prime(n: int) -> bool:
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True

N = int(input())
print(*[i for i in range(2, N + 1) if is_prime(i)])
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(N √N)**: N calls, each up to √N steps |
| Space | **O(1)** |

## Important points

> [!TIP]
> **Return early.** `return false` inside the loop is cleaner than a flag variable plus `break`. The last line `return true` is only reached when every check passed.

> [!INTERVIEW]
> For "all primes up to N" with large N, the faster tool is the **Sieve of Eratosthenes**: O(N log log N). You'll meet it in the Maths step. The function version here is the right starting point.

## Common mistakes

> [!MISTAKE]
> `else return true;` inside the loop: the function returns after checking only d = 2, so 9 is called prime.

## Check yourself

```quiz
`bool f(int n) { for (d = 2; d < n; d++) { if (n % d == 0) return false; else return true; } }` What does f(9) return?
- false
+ true
> At d = 2, 9 % 2 ≠ 0, so the else returns true right away. The check never reaches 3.
```
