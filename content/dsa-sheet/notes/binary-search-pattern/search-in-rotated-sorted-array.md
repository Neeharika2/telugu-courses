## The problem

A sorted array with **distinct** values was **rotated**: some part from its front was moved to the back. For example, [0, 1, 2, 4, 5, 6, 7] can become [4, 5, 6, 7, 0, 1, 2]. Return the index of `target`, or −1, in **O(log n)**.

> [!EXAMPLE]
> **Input:** nums = [4, 5, 6, 7, 0, 1, 2], target = 0
>
> **Output:** 4

## The key fact: one half is always sorted

A rotated array is two sorted pieces with **one drop** between them (here, from 7 to 0). Cut it in the middle: the drop can only be in one of the halves, so the **other half is sorted**.

```boxes
title: [4, 5, 6, 7, 0, 1, 2], cut at mid = 3
left half [4, 5, 6, 7] = sorted : 4 <= 7 : no drop inside
right half [7, 0, 1, 2] = not sorted : 7 > 2 : the drop is here
```

> [!IMPORTANT]
> How to tell: if `nums[lo] <= nums[mid]`, the **left** half is sorted. Otherwise the **right** half is.

## 1. Brute force: check every element

**Idea.** Ignore the order, and look at each element.

1. For each index i: if `nums[i] == target`, return i.
2. Return −1 if nothing matched.

**On the example:** 4, 5, 6, 7, then **0** at index 4: five comparisons.

```code
--- C++
int search(vector<int>& nums, int target) {
    for (int i = 0; i < (int)nums.size(); i++)
        if (nums[i] == target) return i;
    return -1;
}
--- Java
static int search(int[] nums, int target) {
    for (int i = 0; i < nums.length; i++)
        if (nums[i] == target) return i;
    return -1;
}
--- Python
def search(nums: list[int], target: int) -> int:
    for i, x in enumerate(nums):
        if x == target:
            return i
    return -1
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Every element, in the worst case. |
| Space | **O(1)** | One index. |

**What slows it down:** it doesn't use the two sorted pieces. Normal binary search doesn't work directly either: at 7, the target 0 is smaller, but it's on the **right**.

## 2. Optimal: use the sorted half to decide

**Idea.** In the **sorted** half you can tell for certain whether the target lies inside it: just compare it with the two ends. If it does, go there. If it doesn't, go to the other half.

1. `lo = 0`, `hi = n − 1`. While `lo <= hi`, take `mid`. If it holds the target, return it.
2. **Left half sorted** (`nums[lo] <= nums[mid]`):
   - if `nums[lo] <= target < nums[mid]`, the target is in it: `hi = mid − 1`
   - otherwise go right: `lo = mid + 1`
3. **Right half sorted** (otherwise):
   - if `nums[mid] < target <= nums[hi]`, the target is in it: `lo = mid + 1`
   - otherwise go left: `hi = mid − 1`
4. If the range becomes empty, return −1.

### Dry run

```trace
title: nums = [4, 5, 6, 7, 0, 1, 2], target = 0
lang: cpp
int lo = 0, hi = (int)nums.size() - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) return mid;
    if (nums[lo] <= nums[mid]) {
        if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
        else lo = mid + 1;
    } else {
        if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
        else hi = mid - 1;
    }
}
return -1;
===
1 | nums=[4,5,6,7,0,1,2] target=0 lo=0@nums hi=6@nums | The whole array is the range.
3 | mid=3@nums | 0 + (6 − 0) / 2 = 3. nums[3] = 7, not 0.
5 | | 4 <= 7: the left half [4, 5, 6, 7] is sorted.
6 | | Is 0 between 4 and 7? No.
7 | lo=4@nums | So 0 can only be on the right.
3 | mid=5@nums | 4 + (6 − 4) / 2 = 5. nums[5] = 1, not 0.
5 | | nums[4] = 0 <= 1: the left half [0, 1] is sorted.
6 | hi=4@nums | 0 <= 0 and 0 < 1: the target is in this half.
3 | mid=4@nums | Only index 4 is left.
4 | | nums[4] = 0: found. Return 4.
```

```code
--- C++
int search(vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[lo] <= nums[mid]) {
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}
--- Java
static int search(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[lo] <= nums[mid]) {
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}
--- Python
def search(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(log n)** | The range halves each time. |
| Space | **O(1)** | Three indexes. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Check every element | O(n) | O(1) | To state the idea. |
| **Use the sorted half** | **O(log n)** | **O(1)** | The expected answer. |

## Important points

> [!TIP]
> Another O(log n) way takes two searches: first find the smallest element (see **Find Minimum in Rotated Sorted Array**), then run a normal binary search on the piece that can contain the target.

> [!INTERVIEW]
> A common follow-up allows **repeats**. Then `nums[lo] == nums[mid] == nums[hi]` can happen, and you can't tell which half is sorted. The fix is to shrink the range by one on both sides, which makes the worst case O(n).

## Common mistakes

> [!MISTAKE]
> Writing `nums[lo] < nums[mid]` without the `=`. When only two elements are left, mid equals lo, and the left half (one element) must still count as sorted. Try [3, 1] with target 1.

> [!MISTAKE]
> Checking the target against only **one** end of the sorted half. "Smaller than nums[mid]" isn't enough: 0 is smaller than 7, but it isn't in [4, 5, 6, 7].

## Check yourself

```quiz
nums = [6, 7, 1, 2, 3, 4, 5], mid = 3 (value 2). Which half is sorted?
- The left one, [6, 7, 1, 2]
+ The right one, [2, 3, 4, 5]
> nums[lo] = 6 is bigger than nums[mid] = 2, so the drop is on the left, and the right half is sorted.
```
