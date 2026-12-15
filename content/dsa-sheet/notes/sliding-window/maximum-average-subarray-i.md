## The problem

Find the contiguous subarray of length **exactly `k`** with the **largest average**, and return that average.

> [!EXAMPLE]
> **Input:** nums = [1, 12, -5, -6, 50, 3], k = 4
>
> **Output:** 12.75
>
> The best window is [12, −5, −6, 50]: sum 51, average 51 / 4 = 12.75.

## How to think about it

All windows have the same length k, so **the largest average is the largest sum**. Divide once at the end.

**Brute force:** add up each of the n − k + 1 windows from scratch: O(n·k).

**Fixed sliding window:**

1. Add up the first k numbers. That's the first window's sum, and the best so far.
2. Slide right by one: the window gains `nums[i]` and loses `nums[i − k]`. So `sum = sum + nums[i] − nums[i − k]`.
3. Keep the largest sum.
4. Return `best / k`.

## Dry run

```trace
title: nums = [1, 12, -5, -6, 50, 3], k = 4
lang: cpp
int sum = 0;
for (int i = 0; i < k; i++) sum += nums[i];
int best = sum;
for (int i = k; i < n; i++) {
    sum += nums[i] - nums[i - k];
    best = max(best, sum);
}
return (double)best / k;
===
1 | nums=[1,12,-5,-6,50,3] k=4 sum=0 |
2 | sum=2 | 1 + 12 − 5 − 6: the first window, nums[0..3].
3 | best=2 |
4 | i=4@nums | 50 comes in.
5 | sum=51 | 1 goes out: 2 + 50 − 1.
6 | best=51 | Window nums[1..4].
4 | i=5@nums | 3 comes in.
5 | sum=42 | 12 goes out: 51 + 3 − 12.
6 | | 42 < 51: best stays.
8 | -i | 51 / 4 = 12.75.
```

## Code

```code
--- C++
double findMaxAverage(vector<int>& nums, int k) {
    int sum = 0;
    for (int i = 0; i < k; i++) sum += nums[i];
    int best = sum;
    for (int i = k; i < (int)nums.size(); i++) {
        sum += nums[i] - nums[i - k];
        best = max(best, sum);
    }
    return (double)best / k;
}
--- Java
static double findMaxAverage(int[] nums, int k) {
    int sum = 0;
    for (int i = 0; i < k; i++) sum += nums[i];
    int best = sum;
    for (int i = k; i < nums.length; i++) {
        sum += nums[i] - nums[i - k];
        best = Math.max(best, sum);
    }
    return (double) best / k;
}
--- Python
def find_max_average(nums: list[int], k: int) -> float:
    total = sum(nums[:k])
    best = total
    for i in range(k, len(nums)):
        total += nums[i] - nums[i - k]
        best = max(best, total)
    return best / k
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One add and one remove per step. |
| Space | **O(1)** | A running sum. |

## Important points

> [!NOTE]
> The element leaving the window is always `nums[i − k]`: the window after adding `nums[i]` is `nums[i − k + 1..i]`, so the one just before it drops out.

## Common mistakes

> [!MISTAKE]
> Dividing with integers. In C++ and Java, `best / k` with two ints throws away the fraction. Cast first: `(double) best / k`.

> [!MISTAKE]
> Starting `best` at 0. If every number is negative, every window sum is negative, and 0 is wrong. Start from the first window's sum.

## Check yourself

```quiz
nums = [5, 1, 3], k = 2. After the first window [5, 1], which value leaves when 3 comes in?
+ 5
- 1
- 3
> The new window is [1, 3], so nums[i − k] = nums[0] = 5 leaves.
```
