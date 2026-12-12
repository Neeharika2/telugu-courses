## The problem

Keep reading numbers. Stop when the user enters **0**, then print the sum of the numbers entered before it.

> [!EXAMPLE]
> **Input:** 5 8 -2 10 0
>
> **Output:** 21

## How to think about it

You don't know how many numbers will come; you only know **when to stop**: when 0 arrives. That is a `while` loop.

The pattern is **read first, then check**:

1. Read a number.
2. While it is not 0: add it, then **read the next one**.

```trace
title: Input 5 8 -2 10 0
lang: cpp
int sum = 0, x;
cin >> x;
while (x != 0) {
    sum += x;
    cin >> x;
}
cout << sum;
===
1 | sum=0 |
2 | x=5 | Read the first number before the loop.
3 | | 5 != 0: go in.
4 | sum=5 |
5 | x=8 | Read the next one at the end of the body.
3 | |
4 | sum=13 |
5 | x=-2 |
3 | | -2 is not 0, so it counts.
4 | sum=11 |
5 | x=10 |
3 | |
4 | sum=21 |
5 | x=0 | The stop signal.
3 | | 0 != 0 is false. The loop ends, and 0 is never added.
7 | out:"21" |
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    long long sum = 0, x;
    cin >> x;
    while (x != 0) {
        sum += x;
        cin >> x;
    }
    cout << sum << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long sum = 0;
        int x = sc.nextInt();
        while (x != 0) {
            sum += x;
            x = sc.nextInt();
        }
        System.out.println(sum);
    }
}
--- Python
total = 0
x = int(input())
while x != 0:
    total += x
    x = int(input())
print(total)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(k)**, k = numbers entered |
| Space | **O(1)**: nothing is stored |

## Important points

> [!IMPORTANT]
> A special value that means "stop" is called a **sentinel**. The rule with sentinels: check it **before** using the value, so the sentinel itself is never processed.

> [!TIP]
> In C++, `while (cin >> x && x != 0)` reads and checks in one line, and also stops cleanly if the input ends without a 0.

## Common mistakes

> [!MISTAKE]
> Reading only once, before the loop: x never changes, so the loop never ends.

> [!MISTAKE]
> Adding before checking (`sum += x` and then testing) is fine for 0 here, but with a sentinel like -1 you would add -1 to the sum.

## Check yourself

```quiz
Input: 0 straight away. What is printed?
+ 0
- Nothing
- An error
> The loop body never runs, and sum is still 0.
```
