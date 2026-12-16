## The problem

A sorted array with **distinct** values was rotated, like [4, 5, 6, 7, 0, 1, 2]. Return its **smallest element** in **O(log n)**.

> [!EXAMPLE]
> **Input:** nums = [4, 5, 6, 7, 0, 1, 2]
>
> **Output:** 0

## 1. Brute force: scan for the minimum

**Idea.** Look at every element, and keep the smallest.

1. Start with `best = nums[0]`.
2. For each element, `best = min(best, x)`.

**On the example:** 4 stays the best through 5, 6 and 7, then **0** replaces it. 1 and 2 are bigger → 0.

```code
--- C++
int findMin(vector<int>& nums) {
    int best = nums[0];
    for (int x : nums) best = min(best, x);
    return best;
}
--- Java
static int findMin(int[] nums) {
    int best = nums[0];
    for (int x : nums) best = Math.min(best, x);
    return best;
}
--- Python
def find_min(nums: list[int]) -> int:
    best = nums[0]
    for x in nums:
        best = min(best, x)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Every element. |
| Space | **O(1)** | One number. |

**What slows it down:** it treats the array as if it were in no order at all, but it's two sorted pieces, and the minimum is where the **second piece begins**.

## 2. Optimal: compare the middle with the right end

**Idea.** The minimum is the only place where the values **drop**. Compare `nums[mid]` with `nums[hi]` to see on which side the drop is:

```boxes
title: where is the minimum?
nums[mid] > nums[hi] = right of mid : the drop is between mid and hi : lo = mid + 1
nums[mid] < nums[hi] = mid, or left of it : mid to hi is sorted : hi = mid
```

1. `lo = 0`, `hi = n − 1`.
2. While `lo < hi`, take `mid`:
   - if `nums[mid] > nums[hi]`, mid is in the first (bigger) piece, so the minimum is further right: `lo = mid + 1`
   - otherwise mid to hi is sorted, so the minimum is mid **or** something to its left: `hi = mid`
3. When lo and hi meet, that's the minimum.

> [!IMPORTANT]
> `hi = mid`, **not** `mid − 1`: mid itself may be the minimum. But `lo = mid + 1` is safe, because nums[mid] is bigger than nums[hi], so it can't be.

### Dry run

```trace
title: nums = [4, 5, 6, 7, 0, 1, 2]
lang: cpp
int lo = 0, hi = (int)nums.size() - 1;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] > nums[hi]) lo = mid + 1;
    else hi = mid;
}
return nums[lo];
===
1 | nums=[4,5,6,7,0,1,2] lo=0@nums hi=6@nums | The minimum can be anywhere.
3 | mid=3@nums | 0 + (6 − 0) / 2 = 3. nums[3] = 7.
4 | lo=4@nums | 7 > 2: the drop is to the right of mid. Throw away indexes 0 to 3.
3 | mid=5@nums | 4 + (6 − 4) / 2 = 5. nums[5] = 1.
5 | hi=5@nums | 1 < 2: from mid to hi it's sorted. The minimum is 1, or something to its left.
3 | mid=4@nums | 4 + (5 − 4) / 2 = 4. nums[4] = 0.
5 | hi=4@nums | 0 < 1: keep mid. Now lo = hi = 4.
7 | -mid | Return nums[4] = 0.
```

```code
--- C++
int findMin(vector<int>& nums) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    return nums[lo];
}
--- Java
static int findMin(int[] nums) {
    int lo = 0, hi = nums.length - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    return nums[lo];
}
--- Python
def find_min(nums: list[int]) -> int:
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return nums[lo]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(log n)** | The range halves each time. |
| Space | **O(1)** | Three indexes. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Scan | O(n) | O(1) | Works on any array. |
| **Compare with the right end** | **O(log n)** | **O(1)** | The expected answer. |

## Important points

> [!TIP]
> The **index** of the minimum tells you how many places the array was rotated. In the example it's 4: the four numbers in front of it, 4 to 7, are the ones that were moved.

## Common mistakes

> [!MISTAKE]
> Comparing `nums[mid]` with `nums[lo]` instead. In an array that isn't rotated, like [1, 2, 3], nums[mid] > nums[lo] doesn't mean the minimum is on the right. Comparing with the **right end** handles this case without extra code.

> [!MISTAKE]
> Writing `while (lo <= hi)` with `hi = mid`. When lo and hi are equal, hi stays where it is, and the loop never ends.

## Check yourself

```quiz
nums = [3, 4, 5, 1, 2]. mid = 2 (value 5), and the right end is 2. What's next?
+ lo = 3
- hi = 2
- hi = 1
> 5 > 2, so the drop is to the right of mid, and mid itself can't be the minimum.
```
