## The problem

Find the sum of the numbers from 1 to N, **skipping** every multiple of 3. Use `continue`.

> [!EXAMPLE]
> **Input:** N = 10
>
> **Output:** 37
>
> 1 + 2 + 4 + 5 + 7 + 8 + 10 = 37 (3, 6, 9 skipped)

## How to think about it

At the top of the body, ask "should I skip this one?" If yes, `continue` jumps straight to `i++`. Everything below it (the adding) is skipped **only for that round**.

```trace
title: N = 7
lang: cpp
int sum = 0;
for (int i = 1; i <= 7; i++) {
    if (i % 3 == 0) continue;
    sum += i;
}
===
1 | sum=0 |
2 | i=1 |
4 | sum=1 |
2 | i=2 |
4 | sum=3 |
2 | i=3 |
3 | | 3 % 3 == 0: continue. Jump to i++. The add is skipped.
2 | i=4 |
4 | sum=7 |
2 | i=5 |
4 | sum=12 |
2 | i=6 |
3 | | Skip 6.
2 | i=7 |
4 | sum=19 |
2 | i=8 | Done: 19.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    long long sum = 0;
    for (int i = 1; i <= n; i++) {
        if (i % 3 == 0) continue;
        sum += i;
    }
    cout << sum << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        long sum = 0;
        for (int i = 1; i <= n; i++) {
            if (i % 3 == 0) continue;
            sum += i;
        }
        System.out.println(sum);
    }
}
--- Python
n = int(input())
total = 0
for i in range(1, n + 1):
    if i % 3 == 0:
        continue
    total += i
print(total)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(N)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> `continue` is a **guard clause** for loops: reject the items you don't want at the top, then write the main work without extra nesting. With several filters, this stays much flatter than nested ifs.

> [!NOTE]
> O(1) check: sum of 1..N minus 3 × (sum of 1..N/3). For N = 10: 55 − 3 × 6 = 37.

## Common mistakes

> [!MISTAKE]
> Using `break` instead of `continue`: the loop stops at 3 and the answer is just 1 + 2 = 3.

## Check yourself

```quiz
N = 6. What is the sum?
- 21
+ 12
- 9
> 1 + 2 + 4 + 5 = 12. (3 and 6 are skipped.)
```
