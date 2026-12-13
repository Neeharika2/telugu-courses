## The problem

Given an array of positive integers, return the **second largest distinct** element. If there isn't one (for example, all elements are equal), return **-1**.

> [!EXAMPLE]
> **Input:** arr = [12, 35, 1, 10, 34, 1]
>
> **Output:** 34
>
> **Input:** arr = [10, 10, 10]
>
> **Output:** -1 (there is only one distinct value)

## How to think about it

**Idea 1: sort.** Sort the array, then walk back from the end to the first value smaller than the last one. It works, but sorting costs **O(n log n)** just to find two numbers.

**Idea 2: two passes.** Pass 1 finds the largest. Pass 2 finds the largest value that is **smaller than** it. That's O(n), but reads the array twice.

**Idea 3: one pass, two variables.** Keep `largest` and `second`. For each `x`, ask two questions:

1. **Is `x` bigger than `largest`?** Then the old largest drops to second place, and `x` becomes the largest.
2. **Otherwise, is `x` between them** (smaller than `largest`, bigger than `second`)? Then `x` is the new second.
3. Anything else (equal to `largest`, or not bigger than `second`) changes nothing.

> [!IMPORTANT]
> The order of the two updates in step 1 matters: **first** move `largest` into `second`, **then** overwrite `largest`. Doing it the other way round loses the old largest.

## Dry run

```trace
title: Second largest in [12, 35, 1, 10, 34, 1]
lang: cpp
int largest = -1, second = -1;
for (int i = 0; i < n; i++) {
    if (arr[i] > largest) {
        second = largest;
        largest = arr[i];
    } else if (arr[i] < largest && arr[i] > second) {
        second = arr[i];
    }
}
===
1 | arr=[12,35,1,10,34,1] largest=-1 second=-1 | -1 means "nothing yet" (all values are positive).
2 | i=0@arr | Look at 12.
3 | | 12 > -1: a new largest.
4 | second=-1 | The old largest (-1) moves to second.
5 | largest=12 |
2 | i=1@arr | Look at 35.
3 | | 35 > 12: a new largest.
4 | second=12 | 12 drops to second place.
5 | largest=35 |
2 | i=2@arr | Look at 1.
6 | | 1 is not > 35, and not > 12. Nothing changes.
2 | i=3@arr | Look at 10.
6 | | 10 is not > 12. Nothing changes.
2 | i=4@arr | Look at 34.
6 | | 34 < 35 and 34 > 12: it fits between them.
7 | second=34 | 34 is the new second.
2 | i=5@arr | Look at 1.
6 | | Nothing changes.
2 | i=6 | Done. The answer is second = 34.
```

## Code

```code
--- C++
int secondLargest(vector<int>& arr) {
    int largest = -1, second = -1;
    for (int x : arr) {
        if (x > largest) {
            second = largest;
            largest = x;
        } else if (x < largest && x > second) {
            second = x;
        }
    }
    return second;
}
--- Java
static int secondLargest(int[] arr) {
    int largest = -1, second = -1;
    for (int x : arr) {
        if (x > largest) {
            second = largest;
            largest = x;
        } else if (x < largest && x > second) {
            second = x;
        }
    }
    return second;
}
--- Python
def second_largest(arr: list[int]) -> int:
    largest = second = -1
    for x in arr:
        if x > largest:
            second = largest
            largest = x
        elif largest > x > second:
            second = x
    return second
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)**: one pass |
| Space | **O(1)**: two variables |

## Important points

> [!TIP]
> If the array can contain **negative** numbers, -1 is no longer a safe "nothing yet". Start both at the smallest possible value (`INT_MIN`, `Integer.MIN_VALUE`, `float('-inf')`), and return -1 at the end if `second` is still that value.

> [!INTERVIEW]
> A common follow-up is the **second smallest**: flip every comparison. Another is the **k-th largest**, which needs a heap (Heaps step).

## Common mistakes

> [!MISTAKE]
> Writing `else if (x > second)` without `x < largest`. For [10, 10] the second 10 would become `second`, giving 10 instead of -1. Second largest means a **distinct**, smaller value.

> [!MISTAKE]
> Updating `largest` before saving it into `second`. Both end up equal to `x`.

## Check yourself

```quiz
What does the one-pass code return for [7, 7, 3]?
- 7
+ 3
- -1
> The second 7 equals largest, so it changes nothing. 3 is smaller than 7 and bigger than -1, so it becomes second.
```
