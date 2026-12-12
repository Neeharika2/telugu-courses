## The problem

Keep reading numbers forever, **stopping when a negative number** is entered. Print how many non-negative numbers were read and their sum. Use `while (true)` with `break`.

> [!EXAMPLE]
> **Input:** 4 0 9 -3
>
> **Output:** count = 3, sum = 13

## How to think about it

There is no natural condition to put at the top of the loop: you can only decide **after reading**. So write an endless loop, read, and `break` the moment the value is negative.

```trace
title: Input 4 0 9 -3
lang: cpp
int count = 0, sum = 0, x;
while (true) {
    cin >> x;
    if (x < 0) break;
    count++;
    sum += x;
}
===
1 | count=0 sum=0 |
3 | x=4 |
4 | | 4 is not negative.
5 | count=1 |
6 | sum=4 |
3 | x=0 | 0 is not negative either; it counts.
5 | count=2 |
6 | sum=4 |
3 | x=9 |
5 | count=3 |
6 | sum=13 |
3 | x=-3 |
4 | | Negative: break. The -3 is not counted.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int count = 0, x;
    long long sum = 0;
    while (true) {
        if (!(cin >> x)) break;   // input ran out
        if (x < 0) break;
        count++;
        sum += x;
    }
    cout << "count = " << count << ", sum = " << sum << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int count = 0;
        long sum = 0;
        while (sc.hasNextInt()) {
            int x = sc.nextInt();
            if (x < 0) break;
            count++;
            sum += x;
        }
        System.out.println("count = " + count + ", sum = " + sum);
    }
}
--- Python
count = total = 0
while True:
    x = int(input())
    if x < 0:
        break
    count += 1
    total += x
print(f"count = {count}, sum = {total}")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(k)**, k = numbers read |
| Space | **O(1)** |

## Important points

> [!TIP]
> `while (true)` + `break` is the clean answer when the decision to stop is made **in the middle** of the body. Python programmers use it in place of do-while.

> [!IMPORTANT]
> Every `while (true)` needs a `break` that is **guaranteed** to happen. Also stop if the input runs out, or the program waits forever.

## Common mistakes

> [!MISTAKE]
> Counting before checking: the negative number gets added to the count and the sum.

## Check yourself

```quiz
Input: -1 straight away. What is printed?
+ count = 0, sum = 0
- count = 1, sum = -1
- Nothing; it waits for more input
> The first number is negative, so the loop breaks before counting anything.
```
