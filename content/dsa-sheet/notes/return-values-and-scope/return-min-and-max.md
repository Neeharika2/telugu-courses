## The problem

Write **one** function that goes over an array **once** and gives back **both** its minimum and its maximum.

> [!EXAMPLE]
> **Input:** [7, 2, 9, 4]
>
> **Output:** min = 2, max = 9

## How to think about it

**Finding them:** start both at `arr[0]`, then compare every other element with each.

**Returning two values:** a function returns **one** thing, so bundle the two values into one:

| Language | Way to return two values |
| --- | --- |
| C++ | `pair<int, int>` and `return {mn, mx};` (or reference parameters `int& mn, int& mx`) |
| Java | an `int[]` of size 2: `return new int[]{mn, mx};` (or a small record/class) |
| Python | a tuple: `return mn, mx`, unpacked as `lo, hi = min_max(arr)` |

```trace
title: minMax([7, 2, 9, 4])
lang: cpp
pair<int,int> minMax(vector<int>& arr) {
    int mn = arr[0], mx = arr[0];
    for (int i = 1; i < arr.size(); i++) {
        if (arr[i] < mn) mn = arr[i];
        if (arr[i] > mx) mx = arr[i];
    }
    return {mn, mx};
}
===
1 | call:"minMax(arr)" arr=[7,2,9,4] |
2 | mn=7 mx=7 | Start both at the first element. Not 0: the array could be all negative.
3 | i=1@arr |
4 | mn=2 | 2 < 7: new minimum.
3 | i=2@arr |
5 | mx=9 | 9 > 7: new maximum.
3 | i=3@arr | 4 is neither smaller than 2 nor bigger than 9.
7 | -i | Bundle both answers into one pair.
7 | ret out:"min = 2, max = 9" |
```

## Code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

pair<int, int> minMax(const vector<int>& arr) {
    int mn = arr[0], mx = arr[0];
    for (int i = 1; i < (int)arr.size(); i++) {
        if (arr[i] < mn) mn = arr[i];
        if (arr[i] > mx) mx = arr[i];
    }
    return {mn, mx};
}

int main() {
    vector<int> arr = {7, 2, 9, 4};
    auto [lo, hi] = minMax(arr);          // C++17: unpack the pair
    cout << "min = " << lo << ", max = " << hi << "\n";
    return 0;
}
--- Java
public class Main {
    static int[] minMax(int[] arr) {
        int mn = arr[0], mx = arr[0];
        for (int i = 1; i < arr.length; i++) {
            if (arr[i] < mn) mn = arr[i];
            if (arr[i] > mx) mx = arr[i];
        }
        return new int[]{mn, mx};
    }

    public static void main(String[] args) {
        int[] r = minMax(new int[]{7, 2, 9, 4});
        System.out.println("min = " + r[0] + ", max = " + r[1]);
    }
}
--- Python
def min_max(arr: list[int]) -> tuple[int, int]:
    mn = mx = arr[0]
    for x in arr[1:]:
        if x < mn:
            mn = x
        if x > mx:
            mx = x
    return mn, mx

lo, hi = min_max([7, 2, 9, 4])
print(f"min = {lo}, max = {hi}")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)**: one pass instead of two |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> **Start with `arr[0]`, not 0.** For [-5, -2, -9], starting max at 0 would wrongly return 0, which isn't even in the array.

> [!TIP]
> In C++, the other way is **output parameters**: `void minMax(const vector<int>& arr, int& mn, int& mx)`. The `&` lets the function write into the caller's variables. That is pass by reference, the next topic.

## Common mistakes

> [!MISTAKE]
> Starting `mn` at 0: for [7, 9] the "minimum" comes out as 0, a number that isn't in the array. Start from `arr[0]` (or `INT_MAX` for the min and `INT_MIN` for the max).

> [!MISTAKE]
> Calling it on an empty array: `arr[0]` doesn't exist. Check the size first, or document that the array must be non-empty.

## Check yourself

```quiz
minMax([-3, -8, -1]) returns?
- (0, 0)
+ (-8, -1)
- (-1, -8)
> Smallest is −8, largest is −1. Starting from arr[0] handles negatives correctly.
```
