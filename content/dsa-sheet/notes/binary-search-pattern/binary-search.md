## The problem

`nums` is sorted in ascending order with **distinct** values. Return the **index** of `target`, or **−1** if it isn't there. Your solution must be **O(log n)**.

> [!EXAMPLE]
> **Input:** nums = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target = 23
>
> **Output:** 5

## How to think about it

A linear scan is O(n), which the question rules out. Because the array is **sorted**, comparing with the **middle** element tells you which half to throw away:

1. Keep a range `lo..hi` where the target must be (if it exists). Start with the whole array.
2. Look at the middle: `mid = lo + (hi − lo) / 2`.
3. Equal → return `mid`.
4. Middle is **smaller** than the target → the target is to the right: `lo = mid + 1`.
5. Middle is **bigger** → the target is to the left: `hi = mid − 1`.
6. If the range becomes empty (`lo > hi`), return −1.

## Dry run

```trace
title: Find 23 in [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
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
1 | nums=[2,5,8,12,16,23,38,56,72,91] target=23 lo=0@nums hi=9@nums | Ten elements. The target can be anywhere.
3 | mid=4@nums | 0 + (9 − 0) / 2 = 4.
4 | | nums[4] = 16, not 23.
5 | lo=5@nums | 16 < 23: the target is to the right. Indexes 0..4 are thrown away.
3 | mid=7@nums | 5 + (9 − 5) / 2 = 7.
4 | | nums[7] = 56, not 23.
6 | hi=6@nums | 56 > 23: the target is to the left. Indexes 7..9 are thrown away.
3 | mid=5@nums | 5 + (6 − 5) / 2 = 5.
4 | | nums[5] = 23. Found it: return 5. Only 3 comparisons for 10 elements.
```

## Code

```code
--- C++
int search(vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}
--- Java
static int search(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}
--- Python
def search(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(log n)** |
| Space | **O(1)** |

## Important points

> [!INTERVIEW]
> Binary search is a **family**. The next questions you'll meet change only the condition and what you return:
> - first / last position of a value (LC 34);
> - the insert position (LC 35): return `lo` at the end;
> - search in a **rotated** sorted array (LC 33);
> - "binary search on the answer": smallest speed, capacity, etc. (LC 875, 1011).

> [!TIP]
> Library versions: C++ `lower_bound` / `binary_search`, Java `Arrays.binarySearch`, Python `bisect.bisect_left`. Know they exist, but write your own in interviews.

## Common mistakes

> [!MISTAKE]
> Using binary search on an **unsorted** array. It silently returns wrong answers.

> [!MISTAKE]
> In Python, `(lo + hi) / 2` gives a **float**. Use `//`.

## Check yourself

```quiz
In the dry run, which indexes were still possible after the second comparison?
- 0 to 4
+ 5 to 6
- 7 to 9
> After the first comparison lo = 5; after the second hi = 6. Only indexes 5 and 6 were left.
```
