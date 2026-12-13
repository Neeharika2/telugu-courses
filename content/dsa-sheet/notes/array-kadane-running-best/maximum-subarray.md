## The problem

Find the contiguous subarray (at least one element) with the **largest sum**, and return that sum.

> [!EXAMPLE]
> **Input:** nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]
>
> **Output:** 6 (the subarray [4, -1, 2, 1])

## How to think about it

| Idea | Time |
| --- | --- |
| Every start, every end, add up the middle | O(n³) |
| Every start, extend the end with a running sum | O(n²) |
| **Kadane's algorithm** | **O(n)** |

**Kadane's algorithm, step by step.** Keep two numbers:

- `current`: the best sum of a subarray that **ends at this index**.
- `best`: the best sum seen **anywhere** so far.

For each new element `x`:

1. **Extend or restart:** `current = max(x, current + x)`. If the run so far is negative, it only drags `x` down, so start fresh at `x`.
2. **Remember the best:** `best = max(best, current)`.

## Dry run

```trace
title: nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]
lang: cpp
int current = nums[0], best = nums[0];
for (int i = 1; i < n; i++) {
    current = max(nums[i], current + nums[i]);
    best = max(best, current);
}
return best;
===
1 | nums=[-2,1,-3,4,-1,2,1,-5,4] current=-2 best=-2 | Start with the first element.
2 | i=1@nums |
3 | current=1 | Extend: −2 + 1 = −1. Restart: 1. Restart is better.
4 | best=1 |
2 | i=2@nums |
3 | current=-2 | Extend: 1 − 3 = −2. Restart: −3. Extend is better.
4 | | best stays 1.
2 | i=3@nums |
3 | current=4 | Extend: −2 + 4 = 2. Restart: 4. Restart: the old run was negative.
4 | best=4 |
2 | i=4@nums |
3 | current=3 | Extend: 4 − 1 = 3. Restart: −1. Extend.
4 | | best stays 4.
2 | i=5@nums |
3 | current=5 | Extend: 3 + 2 = 5.
4 | best=5 |
2 | i=6@nums |
3 | current=6 | Extend: 5 + 1 = 6.
4 | best=6 | The run [4, −1, 2, 1].
2 | i=7@nums |
3 | current=1 | Extend: 6 − 5 = 1. Restart: −5. Extend.
4 | | best stays 6.
2 | i=8@nums |
3 | current=5 | Extend: 1 + 4 = 5. Restart: 4. Extend.
4 | | best stays 6.
6 | -i | The answer is 6.
```

## Code

```code
--- C++
int maxSubArray(vector<int>& nums) {
    int current = nums[0], best = nums[0];
    for (int i = 1; i < (int)nums.size(); i++) {
        current = max(nums[i], current + nums[i]);
        best = max(best, current);
    }
    return best;
}
--- Java
static int maxSubArray(int[] nums) {
    int current = nums[0], best = nums[0];
    for (int i = 1; i < nums.length; i++) {
        current = Math.max(nums[i], current + nums[i]);
        best = Math.max(best, current);
    }
    return best;
}
--- Python
def max_sub_array(nums: list[int]) -> int:
    current = best = nums[0]
    for x in nums[1:]:
        current = max(x, current + x)
        best = max(best, current)
    return best
```

## Which subarray is it?

To return the subarray itself, remember **where the current run started**, and copy that start whenever `best` improves.

```code
--- C++
// returns {best sum, start index, end index}
array<int, 3> maxSubArrayWithRange(vector<int>& nums) {
    int current = nums[0], best = nums[0];
    int start = 0, bestStart = 0, bestEnd = 0;
    for (int i = 1; i < (int)nums.size(); i++) {
        if (nums[i] > current + nums[i]) {
            current = nums[i];
            start = i;          // restart here
        } else {
            current += nums[i];
        }
        if (current > best) {
            best = current;
            bestStart = start;
            bestEnd = i;
        }
    }
    return {best, bestStart, bestEnd};
}
--- Java
// returns {best sum, start index, end index}
static int[] maxSubArrayWithRange(int[] nums) {
    int current = nums[0], best = nums[0];
    int start = 0, bestStart = 0, bestEnd = 0;
    for (int i = 1; i < nums.length; i++) {
        if (nums[i] > current + nums[i]) {
            current = nums[i];
            start = i;          // restart here
        } else {
            current += nums[i];
        }
        if (current > best) {
            best = current;
            bestStart = start;
            bestEnd = i;
        }
    }
    return new int[] {best, bestStart, bestEnd};
}
--- Python
def max_sub_array_with_range(nums: list[int]) -> tuple[int, int, int]:
    """Returns (best sum, start index, end index)."""
    current = best = nums[0]
    start = best_start = best_end = 0
    for i in range(1, len(nums)):
        if nums[i] > current + nums[i]:
            current = nums[i]
            start = i            # restart here
        else:
            current += nums[i]
        if current > best:
            best, best_start, best_end = current, start, i
    return best, best_start, best_end
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> `nums[i] > current + nums[i]` is the same as `current < 0`. That's the plain-English rule: **a negative run so far is never worth keeping**.

> [!INTERVIEW]
> Kadane's algorithm is a tiny **dynamic programming** solution: `current` is the DP value "best ending at i", built from "best ending at i − 1". Saying that shows you see the bigger picture. A follow-up is the **divide and conquer** version, O(n log n), which is rarely needed but sometimes asked.

## Common mistakes

> [!MISTAKE]
> Resetting `current` to 0 (instead of restarting at `nums[i]`) and starting `best` at 0. That version returns 0 for an all-negative array like [−3, −1], where the right answer is −1.

## Check yourself

```quiz
What is the answer for [−3, −1, −2]?
- 0
+ −1
- −6
> A subarray needs at least one element. The best single element is −1, and adding any other element only makes it smaller.
```
