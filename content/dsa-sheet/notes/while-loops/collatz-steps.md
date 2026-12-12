## The problem

The **Collatz** rule: if n is even, n = n / 2; if odd, n = 3n + 1. Count the steps until n reaches 1.

> [!EXAMPLE]
> **Input:** 6
>
> **Output:** 8
>
> 6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1

## How to think about it

The number goes **up and down** unpredictably, so you cannot work out the count beforehand. Just apply the rule **while n != 1** and count.

```flow
title: One step
if: n % 2 == 0 => n = n / 2
else: n = 3n + 1
run: n = 10 => 1
run: n = 5 => else
```

```trace
title: n = 6
lang: cpp
long long n = 6; int steps = 0;
while (n != 1) {
    if (n % 2 == 0) n = n / 2;
    else n = 3 * n + 1;
    steps++;
}
===
1 | n=6 steps=0 |
3 | n=3 | 6 is even.
5 | steps=1 |
4 | n=10 | 3 is odd: 3 × 3 + 1. It went up!
5 | steps=2 |
3 | n=5 |
5 | steps=3 |
4 | n=16 | Up again.
5 | steps=4 |
3 | n=8 |
5 | steps=5 |
3 | n=4 |
5 | steps=6 |
3 | n=2 |
5 | steps=7 |
3 | n=1 |
5 | steps=8 |
2 | | n is 1. Stop. The answer is 8.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    long long n;
    cin >> n;
    int steps = 0;
    while (n != 1) {
        if (n % 2 == 0) n /= 2;
        else            n = 3 * n + 1;
        steps++;
    }
    cout << steps << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        int steps = 0;
        while (n != 1) {
            if (n % 2 == 0) n /= 2;
            else            n = 3 * n + 1;
            steps++;
        }
        System.out.println(steps);
    }
}
--- Python
n = int(input())
steps = 0
while n != 1:
    n = n // 2 if n % 2 == 0 else 3 * n + 1
    steps += 1
print(steps)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **unknown in general**: nobody has proved it always reaches 1 |
| Space | **O(1)** |

## Important points

> [!NOTE]
> The Collatz conjecture says every positive number eventually reaches 1. It has been checked for enormous numbers but **never proved**. A tiny loop with an open maths problem inside!

> [!WARNING]
> Use `long long` / `long`. Values can climb far above the starting number: 27 rises to 9,232 before coming down.

## Common mistakes

> [!MISTAKE]
> Input 0 or a negative number: 0 stays 0 forever (0 is even, 0 / 2 = 0). Only accept n ≥ 1.

## Check yourself

```quiz
How many steps for n = 1?
+ 0
- 1
- 3
> n is already 1, so the loop never runs.
```
