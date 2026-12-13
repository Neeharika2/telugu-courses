## The problem

`nums1` has length `m + n`: its first `m` elements are sorted, and the last `n` are zeros (empty space). `nums2` has `n` sorted elements. Merge `nums2` into `nums1` so that `nums1` is sorted. Do it in place.

> [!EXAMPLE]
> **Input:** nums1 = [1, 2, 3, 0, 0, 0], m = 3, nums2 = [2, 5, 6], n = 3
>
> **Output:** nums1 = [1, 2, 2, 3, 5, 6]

## How to think about it

**Easy way:** copy nums2 into the empty space, then sort. That's **O((m + n) log(m + n))** and ignores that both parts are already sorted.

**Merging from the front** doesn't work in place: writing the smallest value into `nums1[0]` would overwrite a value of nums1 you still need.

**Merge from the back.** The **empty space is at the end**, so fill `nums1` from its last slot backwards, placing the **largest remaining** value each time:

1. `i = m - 1`: the last real value in nums1.
2. `j = n - 1`: the last value in nums2.
3. `k = m + n - 1`: the slot to fill next.
4. Put the **bigger** of `nums1[i]` and `nums2[j]` into `nums1[k]`, then move that pointer and `k` one step left.
5. Stop when nums2 is used up (`j < 0`). Whatever is left of nums1 is already in the right place.

> [!IMPORTANT]
> Writing at `k` can never overwrite an unread nums1 value, because `k` is always at least `i + 1`: there are always as many free slots after `i` as there are nums2 values left to place.

## Dry run

```trace
title: nums1 = [1, 2, 3, 0, 0, 0], nums2 = [2, 5, 6]
lang: cpp
int i = m - 1, j = n - 1, k = m + n - 1;
while (j >= 0) {
    if (i >= 0 && nums1[i] > nums2[j]) {
        nums1[k] = nums1[i];
        i--;
    } else {
        nums1[k] = nums2[j];
        j--;
    }
    k--;
}
===
1 | nums1=[1,2,3,0,0,0] nums2=[2,5,6] i=2@nums1 k=5@nums1 j=2@nums2 | i and j point at the largest value of each part. k is the last slot.
3 | | Compare 3 and 6: 6 is bigger.
7 | nums1[5]=6 | The biggest value goes to the last slot.
8 | j=1@nums2 |
10 | k=4@nums1 |
3 | | Compare 3 and 5: 5 is bigger.
7 | nums1[4]=5 |
8 | j=0@nums2 |
10 | k=3@nums1 |
3 | | Compare 3 and 2: 3 is bigger.
4 | nums1[3]=3 | This time the value comes from nums1.
5 | i=1@nums1 |
10 | k=2@nums1 |
3 | | Compare 2 and 2: not bigger, so take from nums2.
7 | nums1[2]=2 |
8 | j=-1 | nums2 is used up.
10 | k=1@nums1 |
2 | | j < 0: stop. nums1[0..1] = [1, 2] are already in place. Result: [1, 2, 2, 3, 5, 6].
```

## Code

```code
--- C++
void merge(vector<int>& nums1, int m, vector<int>& nums2, int n) {
    int i = m - 1, j = n - 1, k = m + n - 1;
    while (j >= 0) {
        if (i >= 0 && nums1[i] > nums2[j]) {
            nums1[k] = nums1[i];
            i--;
        } else {
            nums1[k] = nums2[j];
            j--;
        }
        k--;
    }
}
--- Java
static void merge(int[] nums1, int m, int[] nums2, int n) {
    int i = m - 1, j = n - 1, k = m + n - 1;
    while (j >= 0) {
        if (i >= 0 && nums1[i] > nums2[j]) {
            nums1[k] = nums1[i];
            i--;
        } else {
            nums1[k] = nums2[j];
            j--;
        }
        k--;
    }
}
--- Python
def merge(nums1: list[int], m: int, nums2: list[int], n: int) -> None:
    i, j, k = m - 1, n - 1, m + n - 1
    while j >= 0:
        if i >= 0 and nums1[i] > nums2[j]:
            nums1[k] = nums1[i]
            i -= 1
        else:
            nums1[k] = nums2[j]
            j -= 1
        k -= 1
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(m + n)**: every value is placed once |
| Space | **O(1)** |

## Important points

> [!TIP]
> The loop runs **while j >= 0**, not while both have values. If nums1 runs out first (`i < 0`), the `i >= 0 &&` check sends the rest of nums2 in. If nums2 runs out first, we're done.

> [!INTERVIEW]
> Merging two sorted arrays is the heart of **merge sort**. You'll see the front-to-back version (with an extra array) in the Sorting step and in Count Inversions.

## Common mistakes

> [!MISTAKE]
> Leaving out `i >= 0`. When nums1's values are all placed, `nums1[i]` would read index -1 (a crash in Java/Python, garbage in C++).

> [!MISTAKE]
> Looping while `i >= 0 && j >= 0` and forgetting to copy the leftover nums2 values afterwards. For nums1 = [4, 0], nums2 = [1], the 1 would never be placed.

## Check yourself

```quiz
nums1 = [0], m = 0, nums2 = [1], n = 1. What happens?
- Nothing: m is 0, so the loop never runs
+ nums1 becomes [1]
- It reads nums1[-1] and crashes
> The loop runs while j >= 0. i is -1, so the i >= 0 check fails safely, and nums2[0] is copied into nums1[0].
```
