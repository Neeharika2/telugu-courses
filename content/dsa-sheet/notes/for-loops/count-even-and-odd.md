## The problem

Count how many **even** and how many **odd** numbers there are from 1 to N.

> [!EXAMPLE]
> **Input:** N = 7
>
> **Output:** Even: 3, Odd: 4
>
> Even: 2, 4, 6. Odd: 1, 3, 5, 7.

## How to think about it

Use **two counters**, both starting at 0. For each number, exactly one of them goes up.

```trace
title: Counters for N = 4
lang: cpp
int n = 4, even = 0, odd = 0;
for (int i = 1; i <= n; i++) {
    if (i % 2 == 0) even++;
    else odd++;
}
===
1 | n=4 even=0 odd=0 | Two counters, both 0.
2 | i=1 |
4 | odd=1 | 1 is odd.
2 | i=2 |
3 | even=1 | 2 is even.
2 | i=3 |
4 | odd=2 |
2 | i=4 |
3 | even=2 |
2 | i=5 | 5 <= 4 is false. Done: 2 even, 2 odd.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int even = 0, odd = 0;
    for (int i = 1; i <= n; i++) {
        if (i % 2 == 0) even++;
        else            odd++;
    }
    cout << "Even: " << even << ", Odd: " << odd << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        int even = 0, odd = 0;
        for (int i = 1; i <= n; i++) {
            if (i % 2 == 0) even++;
            else            odd++;
        }
        System.out.println("Even: " + even + ", Odd: " + odd);
    }
}
--- Python
n = int(input())
even = odd = 0
for i in range(1, n + 1):
    if i % 2 == 0:
        even += 1
    else:
        odd += 1
print(f"Even: {even}, Odd: {odd}")
```

## The O(1) shortcut

From 1 to N, numbers alternate odd, even, odd, even... So:

| | Formula | N = 7 |
| --- | --- | --- |
| even | `N / 2` (integer division) | 3 |
| odd | `N - N / 2` (or `(N + 1) / 2`) | 4 |

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(N)** with the loop, **O(1)** with the formula |
| Space | **O(1)** |

## Important points

> [!TIP]
> The loop version is the one to learn: it works for **any** list of numbers, not just 1..N. The formula only works because 1..N is a neat pattern.

> [!NOTE]
> The loop is the right tool for "count items in an array that pass a test". Same shape, just `for (int x : arr)`.

## Common mistakes

> [!MISTAKE]
> Checking odd with `i % 2 == 1`: for negative numbers in C++/Java, `-3 % 2` is **-1**, not 1. Use `i % 2 != 0`.

## Check yourself

```quiz
How many odd numbers are there from 1 to 10?
- 4
+ 5
- 6
> 1, 3, 5, 7, 9. N − N/2 = 10 − 5 = 5.
```
