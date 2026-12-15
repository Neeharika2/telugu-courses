## The idea: throw away half every time

In a **sorted** array, one comparison with the **middle** element tells you which half the target **can't** be in:

- target **bigger** than the middle → it can only be in the **right** half;
- target **smaller** → only in the **left** half;
- equal → found.

Each step halves the range. A million elements need at most **20** comparisons, because 2²⁰ ≈ 1,000,000.

| n | Linear search (worst case) | Binary search (worst case) |
| --- | --- | --- |
| 1,000 | 1,000 | 10 |
| 1,000,000 | 1,000,000 | 20 |
| 1,000,000,000 | 1,000,000,000 | 30 |

## Step by step

1. `lo = 0`, `hi = n − 1`: the target, if present, is somewhere in `nums[lo..hi]`.
2. While `lo <= hi` (the range isn't empty):
   - `mid = lo + (hi − lo) / 2`;
   - if `nums[mid] == target`, return mid;
   - if `nums[mid] < target`, the answer is right of mid: `lo = mid + 1`;
   - otherwise it's left of mid: `hi = mid − 1`.
3. The range became empty: the target isn't there. Return −1.

```trace
title: Search for 2 in [-1, 0, 3, 5, 9, 12] (not there)
lang: cpp
int lo = 0, hi = n - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
}
return -1;
===
1 | nums=[-1,0,3,5,9,12] target=2 lo=0@nums hi=5@nums | The whole array is the range.
3 | mid=2@nums | 0 + (5 − 0) / 2 = 2.
5 | | 3 is not smaller than 2.
6 | hi=1@nums | 3 > 2: throw away mid and everything to its right.
3 | mid=0@nums | 0 + (1 − 0) / 2 = 0.
5 | lo=1@nums | −1 < 2: throw away mid and everything to its left.
3 | mid=1@nums |
5 | lo=2@nums | 0 < 2: move right again.
2 | -mid | lo = 2 > hi = 1: the range is empty.
8 | | 2 is not in the array. Return −1.
```

> [!IMPORTANT]
> The rule that keeps binary search correct: **if the target exists, it is always inside `nums[lo..hi]`**. Every update must keep that true. `lo = mid + 1` and `hi = mid − 1` do, because `mid` itself was just checked.

## Why `lo + (hi − lo) / 2`?

`(lo + hi) / 2` can **overflow** an int when lo and hi are both large (over about 1 billion each). `lo + (hi − lo) / 2` gives the same middle without ever making a number bigger than `hi`. (Python ints don't overflow, but it's a good habit.)

## Common mistakes

> [!MISTAKE]
> `while (lo < hi)` with `hi = mid − 1`: a one-element range is never checked, so searching [5] for 5 fails.

> [!MISTAKE]
> `lo = mid` or `hi = mid` (instead of mid ± 1) in this version: when lo and hi are next to each other, mid can equal lo forever, and the loop never ends.

## Quick check

```quiz
At most how many comparisons does binary search need for 1,000 sorted elements?
- 500
+ about 10
- 1,000
> Each comparison halves the range: 1000 → 500 → 250 → … → 1 takes about 10 steps, since 2¹⁰ = 1024.
```
