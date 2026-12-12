## The problem

Given an array, print **every pair** of elements, each pair **once**, and never pair an element with itself.

> [!EXAMPLE]
> **Input:** [4, 7, 1]
>
> **Output:** (4, 7) (4, 1) (7, 1)

## How to think about it

Pick the **first** element of the pair with `i`. The **second** element must come **after** it, so `j` starts at `i + 1`. Starting `j` at `i + 1` gives you two things at once:

- no element is paired with itself (j is never equal to i);
- no pair is printed twice ((7, 4) never appears after (4, 7)).

```
index:   0   1   2
         4   7   1
i = 0:   ^   j   j      → (4,7) (4,1)
i = 1:       ^   j      → (7,1)
i = 2:           ^      → nothing after it
```

```trace
title: arr = [4, 7, 1]
lang: cpp
int arr[] = {4, 7, 1}; int n = 3;
for (int i = 0; i < n; i++) {
    for (int j = i + 1; j < n; j++) {
        cout << "(" << arr[i] << ", " << arr[j] << ") ";
    }
}
===
1 | arr=[4,7,1] n=3 |
2 | i=0@arr | First element: 4.
3 | j=1@arr | j starts right after i.
4 | out:"(4, 7) " |
3 | j=2@arr |
4 | out:"(4, 1) " |
3 | j=3 | j reached n: the inner loop ends.
2 | -j i=1@arr | First element: 7.
3 | j=2@arr |
4 | out:"(7, 1) " |
3 | j=3 |
2 | -j i=2@arr | First element: 1. j would start at 3, which is already the end.
2 | i=3 | All done: 3 pairs.
```

## Code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> arr(n);
    for (int& x : arr) cin >> x;

    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            cout << "(" << arr[i] << ", " << arr[j] << ") ";
        }
    }
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();

        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                System.out.print("(" + arr[i] + ", " + arr[j] + ") ");
            }
        }
    }
}
--- Python
n = int(input())
arr = list(map(int, input().split()))
for i in range(n):
    for j in range(i + 1, n):
        print(f"({arr[i]}, {arr[j]})", end=" ")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n²)**: exactly n(n−1)/2 pairs |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> `j = i + 1` is the **"every pair once"** loop. It is the brute-force start of Two Sum, count pairs, closest pair, and many more. In interviews you usually write it first, then improve it.

> [!NOTE]
> If order matters ((4, 7) and (7, 4) are different), start `j` at 0 and skip `j == i`. That gives n(n−1) ordered pairs.

## Common mistakes

> [!MISTAKE]
> Starting `j` at 0: you get (4, 4) and both (4, 7) and (7, 4).

## Check yourself

```quiz
How many pairs for an array of 5 elements?
- 25
- 20
+ 10
> 5 × 4 / 2 = 10.
```
