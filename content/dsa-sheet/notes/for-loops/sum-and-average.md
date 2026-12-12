## The problem

Read N numbers. Print their **sum** and their **average** (with decimals).

> [!EXAMPLE]
> **Input:** N = 4, numbers 10 15 20 12
>
> **Output:** Sum = 57, Average = 14.25

## How to think about it

Use the **accumulator pattern**: a `sum` starting at 0, increased by each number. The average is computed **once, after the loop**, as `sum / N`, with a decimal division.

```trace
title: 10 15 20 12
lang: cpp
int n = 4; long long sum = 0;
for (int i = 0; i < n; i++) {
    int x; cin >> x;
    sum += x;
}
double avg = (double)sum / n;
===
1 | n=4 sum=0 | Start the sum at 0.
3 | i=0 x=10 | Read the first number.
4 | sum=10 |
3 | i=1 x=15 |
4 | sum=25 |
3 | i=2 x=20 |
4 | sum=45 |
3 | i=3 x=12 |
4 | sum=57 |
6 | -i -x avg=14.25 | After the loop: 57 / 4 as a decimal division.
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
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        sum += x;
    }
    double avg = (double)sum / n;
    cout << "Sum = " << sum << ", Average = " << avg << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long sum = 0;
        for (int i = 0; i < n; i++) sum += sc.nextInt();
        double avg = (double) sum / n;
        System.out.println("Sum = " + sum + ", Average = " + avg);
    }
}
--- Python
n = int(input())
nums = list(map(int, input().split()))
total = 0
for x in nums:
    total += x
print(f"Sum = {total}, Average = {total / n}")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(N)** |
| Space | **O(1)** (C++/Java) |

## Important points

> [!IMPORTANT]
> Compute the average **after** the loop, not inside it. Dividing inside the loop does extra work and, with ints, loses precision every round.

> [!WARNING]
> If N can be 0, `sum / n` divides by zero. Check `if (n == 0)` first.

## Common mistakes

> [!MISTAKE]
> `double avg = sum / n;` with integer sum and n gives 14.0, not 14.25. Cast first.

## Check yourself

```quiz
Numbers 1, 2 (N = 2). In C++, what is `sum / n` if both are ints?
+ 1
- 1.5
- 2
> 3 / 2 is integer division: 1. Cast to get 1.5.
```
