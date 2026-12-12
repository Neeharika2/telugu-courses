## The problem

Read N numbers into an array. Print their **sum**, their **average**, and the array **reversed** (in place, without a second array).

> [!EXAMPLE]
> **Input:** 5 numbers: 4 8 1 9 3
>
> **Output:**
>
> Sum = 25, Average = 5.0
>
> Reversed: 3 9 1 8 4

## How to think about it

**Sum and average:** the accumulator pattern; divide once after the loop, with decimal division.

**Reverse in place:** use **two pointers**, `i` at the start and `j` at the end. Swap them, move both inwards, and stop when they meet. Each swap fixes **two** positions at once.

```trace
title: Reverse [4, 8, 1, 9, 3]
lang: cpp
int i = 0, j = n - 1;
while (i < j) {
    swap(arr[i], arr[j]);
    i++;
    j--;
}
===
1 | arr=[4,8,1,9,3] i=0@arr j=4@arr | One pointer at each end.
2 | | 0 < 4: swap.
3 | arr[0]=3 arr[4]=4 | The first and last are now correct.
4 | i=1@arr |
5 | j=3@arr |
2 | | 1 < 3: swap.
3 | arr[1]=9 arr[3]=8 |
4 | i=2@arr |
5 | j=2@arr |
2 | | i == j: they met at the middle. The middle element stays where it is.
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
    long long sum = 0;
    for (int i = 0; i < n; i++) {
        cin >> arr[i];
        sum += arr[i];
    }
    cout << "Sum = " << sum << ", Average = " << (double)sum / n << "\n";

    int i = 0, j = n - 1;
    while (i < j) {
        swap(arr[i], arr[j]);
        i++;
        j--;
    }
    cout << "Reversed: ";
    for (int x : arr) cout << x << " ";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        long sum = 0;
        for (int i = 0; i < n; i++) {
            arr[i] = sc.nextInt();
            sum += arr[i];
        }
        System.out.println("Sum = " + sum + ", Average = " + (double) sum / n);

        int i = 0, j = n - 1;
        while (i < j) {
            int temp = arr[i];
            arr[i] = arr[j];
            arr[j] = temp;
            i++;
            j--;
        }
        System.out.print("Reversed: ");
        for (int x : arr) System.out.print(x + " ");
    }
}
--- Python
n = int(input())
arr = list(map(int, input().split()))
total = sum(arr)
print(f"Sum = {total}, Average = {total / n}")

i, j = 0, n - 1
while i < j:
    arr[i], arr[j] = arr[j], arr[i]
    i += 1
    j -= 1
print("Reversed:", *arr)
# (arr.reverse() or arr[::-1] do this for you)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)**: one pass to read and sum, n/2 swaps to reverse |
| Space | **O(1)** extra: the reverse is in place |

## Important points

> [!IMPORTANT]
> **Two pointers from both ends** is one of the most used techniques in DSA: reverse, palindrome check, pair with a given sum in a sorted array, container with most water. This is its simplest form.

> [!TIP]
> The loop condition is `i < j`, not `i <= j`. When they're equal, they point at the same middle element, and swapping it with itself does nothing.

## Common mistakes

> [!MISTAKE]
> Looping `i` over the **whole** array and swapping `arr[i]` with `arr[n-1-i]`: the second half swaps everything back, leaving the array unchanged. Only go halfway.

## Check yourself

```quiz
How many swaps does reversing an array of 6 elements take?
- 6
+ 3
- 5
> Each swap fixes two positions: 6 / 2 = 3.
```
