## The problem

Return the **third largest distinct** number in `nums`. If there are fewer than three distinct numbers, return the **largest** one.

> [!EXAMPLE]
> **Input:** nums = [2, 2, 3, 1]
>
> **Output:** 1 (the distinct values are 3, 2, 1)
>
> **Input:** nums = [1, 2]
>
> **Output:** 2 (no third value, so return the maximum)

## How to think about it

This is "second largest" with one more slot. Keep `first`, `second` and `third`, and treat every `x` like this:

1. If `x` **equals** one of the three, skip it: we want **distinct** values.
2. If `x > first`: everything shifts down one place (`third ← second`, `second ← first`), and `first ← x`.
3. Else if `x > second`: `third ← second`, `second ← x`.
4. Else if `x > third`: `third ← x`.

At the end, if `third` was never filled, return `first`.

```boxes
title: When x is bigger than first, everybody moves down one place
first = x : new : the new value
second = old first : moved down
third = old second : moved down : the old third falls out
```

> [!IMPORTANT]
> The values can be **any int**, including the smallest int. So "empty" can't be the smallest int: use a **long** with `LLONG_MIN` / `Long.MIN_VALUE` (no int can equal it), or `None` in Python.

## Dry run

```trace
title: nums = [2, 2, 3, 1]
lang: cpp
long long first = LLONG_MIN, second = LLONG_MIN, third = LLONG_MIN;
for (int x : nums) {
    if (x == first || x == second || x == third) continue;
    if (x > first) {
        third = second;
        second = first;
        first = x;
    } else if (x > second) {
        third = second;
        second = x;
    } else if (x > third) {
        third = x;
    }
}
return third == LLONG_MIN ? first : third;
===
1 | nums=[2,2,3,1] first=empty second=empty third=empty | "empty" is LLONG_MIN: no int equals it.
2 | x=2 |
4 | | 2 > first (empty): a new first.
5 | third=empty |
6 | second=empty |
7 | first=2 |
2 | x=2 |
3 | | 2 equals first: a duplicate, skip it.
2 | x=3 |
4 | | 3 > 2: everybody moves down.
5 | third=empty | third gets the old second (still empty).
6 | second=2 | second gets the old first.
7 | first=3 |
2 | x=1 |
4 | | 1 > 3? No.
8 | | 1 > 2? No.
11 | | 1 > third (empty)? Yes.
12 | third=1 |
15 | -x | third is filled, so the answer is 1.
```

## Code

```code
--- C++
int thirdMax(vector<int>& nums) {
    long long first = LLONG_MIN, second = LLONG_MIN, third = LLONG_MIN;
    for (int x : nums) {
        if (x == first || x == second || x == third) continue;
        if (x > first) {
            third = second;
            second = first;
            first = x;
        } else if (x > second) {
            third = second;
            second = x;
        } else if (x > third) {
            third = x;
        }
    }
    return third == LLONG_MIN ? first : third;
}
--- Java
static int thirdMax(int[] nums) {
    long first = Long.MIN_VALUE, second = Long.MIN_VALUE, third = Long.MIN_VALUE;
    for (int x : nums) {
        if (x == first || x == second || x == third) continue;
        if (x > first) {
            third = second;
            second = first;
            first = x;
        } else if (x > second) {
            third = second;
            second = x;
        } else if (x > third) {
            third = x;
        }
    }
    return (int) (third == Long.MIN_VALUE ? first : third);
}
--- Python
def third_max(nums: list[int]) -> int:
    first = second = third = None
    for x in nums:
        if x in (first, second, third):
            continue
        if first is None or x > first:
            first, second, third = x, first, second
        elif second is None or x > second:
            second, third = x, second
        elif third is None or x > third:
            third = x
    return first if third is None else third
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> In Python, `first, second, third = x, first, second` shifts all three at once: the right side is worked out **before** anything is assigned, so no temporary variables are needed.

> [!INTERVIEW]
> A quick alternative: put the values in a **set** and sort it. That's simpler to write but O(n log n) and O(n) space. Mention it, then give the O(n) version.

## Common mistakes

> [!MISTAKE]
> Not skipping duplicates. With [2, 2, 3, 1], the second 2 would push values down, and you'd return 2 instead of 1.

> [!MISTAKE]
> Using `INT_MIN` as "empty". For [1, 2, INT_MIN] the third maximum really **is** INT_MIN, and you couldn't tell it apart from "empty".

## Check yourself

```quiz
What is the answer for [5, 1, 5]?
- 1
+ 5
- None
> Only two distinct values (5 and 1), so there is no third: return the largest, 5.
```
