## The problem

Count the **reverse pairs**: pairs `(i, j)` with `i < j` and `nums[i] > 2 × nums[j]`.

> [!EXAMPLE]
> **Input:** nums = [1, 3, 2, 3, 1]
>
> **Output:** 2, the pairs (3, 1) at indexes (1, 4) and (3, 1) at indexes (3, 4)

## How to think about it

It's Count Inversions with a different rule: "bigger than **twice**" instead of "bigger than". The brute force is the same O(n²) double loop.

**Why the inversion trick can't count during the merge:** the merge compares `a[i]` with `a[j]` (to decide the sorted order), but the pair rule compares `a[i]` with `2 × a[j]`. These are different questions, so one pointer walk can't answer both.

**The fix: a separate count pass before each merge.** Both halves are already sorted, so:

1. Put `j` at the start of the right half.
2. For each `i` in the left half, from small to big, move `j` right **while** `a[i] > 2 × a[j]`.
3. Now every right element **before** `j` forms a pair with `a[i]`: add `j − (mid + 1)`.
4. `j` never moves back: the next `a[i]` is bigger, so everything that worked for this one works for the next one too. The pass is O(n).
5. Then merge normally.

## Dry run

The count pass on one merge: left = [3, 5, 9] (indexes 0..2), right = [1, 2, 4] (indexes 3..5).

```trace
title: Count pass for [3, 5, 9] and [1, 2, 4]
lang: cpp
int j = mid + 1;
for (int i = lo; i <= mid; i++) {
    while (j <= hi && (long long)a[i] > 2LL * a[j]) j++;
    count += j - (mid + 1);
}
===
1 | a=[3,5,9,1,2,4] mid=2 hi=5 count=0 j=3@a | j starts at the right half.
2 | i=0@a | a[i] = 3.
3 | j=4@a | 3 > 2 × 1 = 2: move j past the 1.
3 | | 3 > 2 × 2 = 4? No. Stop.
4 | count=1 | j − 3 = 1: the pair (3, 1).
2 | i=1@a | a[i] = 5. j stays where it is: 5 > 2 × 1 is already known.
3 | j=5@a | 5 > 2 × 2 = 4: move j past the 2.
3 | | 5 > 2 × 4 = 8? No.
4 | count=3 | j − 3 = 2: (5, 1) and (5, 2).
2 | i=2@a | a[i] = 9.
3 | j=6 | 9 > 8: move j past the 4. The right half is used up.
4 | count=6 | j − 3 = 3: (9, 1), (9, 2) and (9, 4).
2 | -i -j | 6 pairs across the halves. Now the halves are merged as usual.
```

## Code

```code
--- C++
long long sortCount(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return 0;
    int mid = lo + (hi - lo) / 2;
    long long count = sortCount(a, lo, mid) + sortCount(a, mid + 1, hi);
    int j = mid + 1;
    for (int i = lo; i <= mid; i++) {
        while (j <= hi && (long long)a[i] > 2LL * a[j]) j++;
        count += j - (mid + 1);
    }
    inplace_merge(a.begin() + lo, a.begin() + mid + 1, a.begin() + hi + 1);
    return count;
}

int reversePairs(vector<int>& nums) {
    return (int)sortCount(nums, 0, (int)nums.size() - 1);
}
--- Java
static long sortCount(int[] a, int lo, int hi) {
    if (lo >= hi) return 0;
    int mid = lo + (hi - lo) / 2;
    long count = sortCount(a, lo, mid) + sortCount(a, mid + 1, hi);
    int j = mid + 1;
    for (int i = lo; i <= mid; i++) {
        while (j <= hi && (long) a[i] > 2L * a[j]) j++;
        count += j - (mid + 1);
    }
    int[] tmp = new int[hi - lo + 1];
    int p = lo, q = mid + 1, k = 0;
    while (p <= mid && q <= hi) tmp[k++] = a[p] <= a[q] ? a[p++] : a[q++];
    while (p <= mid) tmp[k++] = a[p++];
    while (q <= hi) tmp[k++] = a[q++];
    for (k = 0; k < tmp.length; k++) a[lo + k] = tmp[k];
    return count;
}

static int reversePairs(int[] nums) {
    return (int) sortCount(nums, 0, nums.length - 1);
}
--- Python
def reverse_pairs(nums: list[int]) -> int:
    def sort_count(lo: int, hi: int) -> int:
        if lo >= hi:
            return 0
        mid = (lo + hi) // 2
        count = sort_count(lo, mid) + sort_count(mid + 1, hi)
        j = mid + 1
        for i in range(lo, mid + 1):
            while j <= hi and nums[i] > 2 * nums[j]:
                j += 1
            count += j - (mid + 1)
        nums[lo:hi + 1] = sorted(nums[lo:hi + 1])
        return count

    return sort_count(0, len(nums) - 1)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n log n)**: each level does an O(n) count pass and an O(n) merge |
| Space | **O(n)** for merging |

## Important points

> [!IMPORTANT]
> `2 × nums[j]` **overflows** an int when nums[j] is near 2³¹ − 1 (LeetCode tests this). Cast to `long long` / `long` before multiplying, as the code does.

> [!TIP]
> The merge itself can be any correct merge. C++'s `std::inplace_merge` saves writing it; the Python version uses `sorted` on the slice for brevity, which is O(n log n) per level but simple. In an interview, write the two-pointer merge you know from Merge Sorted Array.

> [!INTERVIEW]
> The pattern "count pass first, then merge" works for any rule where the halves being sorted lets a pointer only move forward: `nums[i] > k × nums[j]`, `nums[i] − nums[j] > d`, and so on.

## Common mistakes

> [!MISTAKE]
> Counting during the merge, as in Count Inversions. The merge's order and the pair rule are different comparisons, so some pairs get missed: for left = [3], right = [2], the merge takes 2 first (3 > 2), but 3 > 2 × 2 is false, so it is not a pair.

## Check yourself

```quiz
How many reverse pairs does [2, 4, 3, 5, 1] have?
- 2
+ 3
- 4
> With 1 at the end: 4 > 2, 3 > 2 and 5 > 2 count, but 2 > 2 does not. No other pair works. That's 3.
```
