## The problem

A **peak** is an element that's bigger than both of its neighbours. Imagine −∞ just outside both ends, so the first and last elements need to beat only one neighbour. Neighbours are never equal. Return the index of **any** peak, in **O(log n)**.

> [!EXAMPLE]
> **Input:** nums = [1, 2, 1, 3, 5, 6, 4]
>
> **Output:** 5 (value 6). Index 1 (value 2) is a peak too, and would also be accepted.

## 1. Brute force: the first step down

**Idea.** Walk from the left. As long as the numbers go **up**, there's no peak yet. The first time the next number is **smaller**, you're standing on a peak.

1. For each i from 0: if `nums[i] > nums[i + 1]`, return i. The number before it was smaller, or you'd have stopped earlier.
2. If the numbers never go down, the **last** element is a peak, because −∞ comes after it.

**On the example:** 1 → 2 goes up. 2 → 1 goes **down** → return index 1 (value 2), a valid peak.

```code
--- C++
int findPeakElement(vector<int>& nums) {
    int n = nums.size();
    for (int i = 0; i + 1 < n; i++)
        if (nums[i] > nums[i + 1]) return i;
    return n - 1;
}
--- Java
static int findPeakElement(int[] nums) {
    int n = nums.length;
    for (int i = 0; i + 1 < n; i++)
        if (nums[i] > nums[i + 1]) return i;
    return n - 1;
}
--- Python
def find_peak_element(nums: list[int]) -> int:
    n = len(nums)
    for i in range(n - 1):
        if nums[i] > nums[i + 1]:
            return i
    return n - 1
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | If the array only goes up, the whole array is read. |
| Space | **O(1)** | One index. |

**What slows it down:** it walks one step at a time. We only need **some** peak, so we can jump to a half that's certain to have one.

## 2. Optimal: go uphill

**Idea.** Look at `mid` and the element after it. They tell you the **slope**. If it goes **up** to the right, there must be a peak on the right. If it goes **down**, there's a peak at mid or on the left.

> [!IMPORTANT]
> **Why uphill always leads to a peak:** keep walking in the direction that goes up. Either the numbers go down at some point, and you were on a peak, or they go up until the end, and the last element is a peak because −∞ follows.

1. `lo = 0`, `hi = n − 1`.
2. While `lo < hi`, take `mid`:
   - `nums[mid] < nums[mid + 1]`: uphill to the right: `lo = mid + 1`
   - otherwise: mid itself may be the peak: `hi = mid`
3. When lo and hi meet, that's a peak.

### Dry run

```trace
title: nums = [1, 2, 1, 3, 5, 6, 4]
lang: cpp
int lo = 0, hi = (int)nums.size() - 1;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] < nums[mid + 1]) lo = mid + 1;
    else hi = mid;
}
return lo;
===
1 | nums=[1,2,1,3,5,6,4] lo=0@nums hi=6@nums | There is at least one peak in the whole array.
3 | mid=3@nums | 0 + (6 − 0) / 2 = 3. nums[3] = 3, and the next one is 5.
4 | lo=4@nums | 3 < 5: uphill to the right. There must be a peak in 4..6.
3 | mid=5@nums | nums[5] = 6, and the next one is 4.
5 | hi=5@nums | 6 > 4: downhill. The peak is at 5, or to its left.
3 | mid=4@nums | nums[4] = 5, and the next one is 6.
4 | lo=5@nums | 5 < 6: uphill. Now lo = hi = 5.
7 | -mid | Return 5. The value 6 is bigger than 5 and 4.
```

```code
--- C++
int findPeakElement(vector<int>& nums) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < nums[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}
--- Java
static int findPeakElement(int[] nums) {
    int lo = 0, hi = nums.length - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < nums[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}
--- Python
def find_peak_element(nums: list[int]) -> int:
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < nums[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return lo
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(log n)** | The range halves each time. |
| Space | **O(1)** | Three indexes. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| First step down | O(n) | O(1) | When you need the **first** peak. |
| **Go uphill** | **O(log n)** | **O(1)** | The expected answer: any peak will do. |

## Important points

> [!INTERVIEW]
> This is a good example that binary search **doesn't need a sorted array**. It needs a question at `mid` whose answer tells you which half is certain to contain what you want.

## Common mistakes

> [!MISTAKE]
> Worrying that `nums[mid + 1]` reads past the end. Inside the loop `lo < hi`, so mid is always smaller than hi, and `mid + 1` exists.

> [!MISTAKE]
> Expecting the **highest** peak. Binary search finds some peak, not the maximum of the array.

## Check yourself

```quiz
nums[mid] = 8 and nums[mid + 1] = 3. Where is a peak guaranteed?
- Only to the right of mid
+ At mid, or to its left
- Nowhere: you need to check more
> It goes down to the right, so going left from mid is either uphill, which leads to a peak, or mid is the peak itself.
```
