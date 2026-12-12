## The problem

Given an array and a target, print the **index of the first** occurrence of the target, or `-1` if it is not there. Stop as soon as you find it. This is **linear search**.

> [!EXAMPLE]
> arr = [8, 3, 6, 3, 1], target = 3 → 1
>
> arr = [8, 3, 6], target = 5 → -1

## How to think about it

Walk from the left. Compare each element with the target. The moment you find it, **save the index and `break`**: nothing after it can be "first".

Start the answer at `-1` ("not found yet"). If the loop finishes without finding it, `-1` is still there, which is exactly the right answer.

```trace
title: target = 3
lang: cpp
int arr[] = {8, 3, 6, 3, 1}; int target = 3, pos = -1;
for (int i = 0; i < 5; i++) {
    if (arr[i] == target) {
        pos = i;
        break;
    }
}
cout << pos;
===
1 | arr=[8,3,6,3,1] target=3 pos=-1 | -1 means "not found yet".
2 | i=0@arr |
3 | | 8 ≠ 3.
2 | i=1@arr |
3 | | 3 == 3. Found it!
4 | pos=1 |
5 | | break. The second 3 at index 3 is never even looked at.
8 | -i out:"1" |
```

## Code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n, target;
    cin >> n;
    vector<int> arr(n);
    for (int& x : arr) cin >> x;
    cin >> target;

    int pos = -1;
    for (int i = 0; i < n; i++) {
        if (arr[i] == target) {
            pos = i;
            break;
        }
    }
    cout << pos << "\n";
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
        int target = sc.nextInt();

        int pos = -1;
        for (int i = 0; i < n; i++) {
            if (arr[i] == target) {
                pos = i;
                break;
            }
        }
        System.out.println(pos);
    }
}
--- Python
n = int(input())
arr = list(map(int, input().split()))
target = int(input())

pos = -1
for i in range(n):
    if arr[i] == target:
        pos = i
        break
print(pos)
```

## Complexity

| Case | Comparisons |
| --- | --- |
| Best (target is first) | **1**: O(1) |
| Worst (last, or missing) | **n**: O(n) |
| Overall | **O(n)** time, **O(1)** space |

## Important points

> [!IMPORTANT]
> **Start with "not found" (-1)** and overwrite it only when you find the target. Then the "missing" case needs no extra code.

> [!TIP]
> For the **last** occurrence, don't break: keep overwriting `pos` until the end. Or loop from the right and break at the first match.

> [!NOTE]
> Python shortcut: `arr.index(target)` (raises an error if missing). C++: `find(arr.begin(), arr.end(), target)`.

## Common mistakes

> [!MISTAKE]
> Forgetting `break`: the code then returns the **last** occurrence (3), not the first.

> [!MISTAKE]
> Printing "-1" inside the loop in an `else` branch: you'd print -1 for every element that doesn't match.

## Check yourself

```quiz
arr = [5, 5, 5], target = 5. How many comparisons happen with break?
+ 1
- 3
> The first element matches, so the loop stops immediately.
```
