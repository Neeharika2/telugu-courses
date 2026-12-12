## The problem

The first line has a number **N**. The next line has **N numbers**. Print their sum.

> [!EXAMPLE]
> **Input:**
>
> `4`
>
> `3 8 1 6`
>
> **Output:** 18

## How to think about it

This is the most common input format on coding sites: **first the count, then the values**. You do not know N while writing the code, so you cannot write `cin >> a >> b >> c`. Instead:

1. Read N.
2. Start a running total at **0**.
3. Repeat N times: read one number, add it to the total.
4. Print the total.

You do not even need to store all the numbers; each one is added and then forgotten.

## Dry run

```trace
title: N = 4, numbers 3 8 1 6
lang: cpp
int n; cin >> n;
long long sum = 0;
for (int i = 0; i < n; i++) {
    int x; cin >> x;
    sum += x;
}
cout << sum;
===
1 | n=4 | Read the count first.
2 | sum=0 | The total starts at 0, so adding the first number gives that number.
4 | i=0 x=3 | Round 1: read 3.
5 | sum=3 | 0 + 3 = 3.
4 | i=1 x=8 | Round 2: read 8.
5 | sum=11 | 3 + 8 = 11.
4 | i=2 x=1 | Round 3: read 1.
5 | sum=12 | 11 + 1 = 12.
4 | i=3 x=6 | Round 4: read 6.
5 | sum=18 | 12 + 6 = 18.
7 | -i -x out:"18" | The loop ran 4 times and stopped. Print the total.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    long long sum = 0;          // long long: the sum can be large
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        sum += x;
    }
    cout << sum << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long sum = 0;
        for (int i = 0; i < n; i++) {
            sum += sc.nextInt();
        }
        System.out.println(sum);
    }
}
--- Python
n = int(input())
nums = list(map(int, input().split()))
print(sum(nums))

# The same thing without the built-in sum():
# total = 0
# for x in nums:
#     total += x
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(N)**: one step per number |
| Space | **O(1)** in C++/Java (numbers are not stored), O(N) in the Python version |

## Important points

> [!IMPORTANT]
> **Start the sum at 0.** An uninitialised variable in C++ holds garbage, and your answer will be random.

> [!TIP]
> If N can be 10⁵ and each number 10⁹, the sum reaches 10¹⁴. Use `long long` / `long` for sums by habit.

## Common mistakes

> [!MISTAKE]
> In Python, reading each number with `int(input())` fails when they are all on **one line**. Read the line once and `split()` it.

> [!MISTAKE]
> Declaring `sum` inside the loop. It is reset every round and only the last number survives.

## Check yourself

```quiz
Why is `sum` declared before the loop, not inside it?
+ So it keeps its value between rounds
- So the loop runs faster
- Because C++ requires it
> A variable declared inside the loop body is made fresh every round, so it would start from 0 each time.
```
