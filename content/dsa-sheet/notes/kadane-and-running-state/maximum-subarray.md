## The problem

Find the contiguous subarray (at least one element) with the **largest sum**, and return that sum.

> [!EXAMPLE]
> **Input:** nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]
>
> **Output:** 6 (the subarray [4, -1, 2, 1])

## 1. Brute force: every subarray, added up from scratch

**Idea.** A subarray is a start `i` and an end `j`. Try every pair, add up `nums[i..j]` with a third loop, and keep the largest sum.

1. For every start `i`, every end `j ≥ i`:
2. Add `nums[i] + … + nums[j]`.
3. Keep the largest.

**On the example** (nums = [−2, 1, −3, 4, −1, 2, 1, −5, 4]): among the 45 subarrays, the biggest sum is [4, −1, 2, 1] = **6**.

```code
--- C++
int maxSubArray(vector<int>& nums) {
    int n = nums.size(), best = nums[0];
    for (int i = 0; i < n; i++)
        for (int j = i; j < n; j++) {
            int sum = 0;
            for (int k = i; k <= j; k++) sum += nums[k];
            best = max(best, sum);
        }
    return best;
}
--- Java
static int maxSubArray(int[] nums) {
    int n = nums.length, best = nums[0];
    for (int i = 0; i < n; i++)
        for (int j = i; j < n; j++) {
            int sum = 0;
            for (int k = i; k <= j; k++) sum += nums[k];
            best = Math.max(best, sum);
        }
    return best;
}
--- Python
def max_sub_array(nums: list[int]) -> int:
    n, best = len(nums), nums[0]
    for i in range(n):
        for j in range(i, n):
            total = 0
            for k in range(i, j + 1):
                total += nums[k]
            best = max(best, total)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n³)** | n² subarrays, up to n additions each. |
| Space | **O(1)** | A sum and a best. |

**What slows it down:** the sum of `nums[i..j]` is just the sum of `nums[i..j − 1]` plus `nums[j]`, but it's added up again from `i` every time.

## 2. Better: fix the start, keep a running sum

**Idea.** For each start `i`, move the end `j` to the right and **add one number at a time**. That drops the third loop.

1. For every start `i`: `sum = 0`.
2. For `j` from `i`: `sum += nums[j]`, and keep the largest `sum`.

**On the example**, start i = 3 (the 4): the running sums are 4, 3, 5, **6**, 1, 5. That 6 is [4, −1, 2, 1], and no other start beats it.

```code
--- C++
int maxSubArray(vector<int>& nums) {
    int n = nums.size(), best = nums[0];
    for (int i = 0; i < n; i++) {
        int sum = 0;
        for (int j = i; j < n; j++) {
            sum += nums[j];
            best = max(best, sum);
        }
    }
    return best;
}
--- Java
static int maxSubArray(int[] nums) {
    int n = nums.length, best = nums[0];
    for (int i = 0; i < n; i++) {
        int sum = 0;
        for (int j = i; j < n; j++) {
            sum += nums[j];
            best = Math.max(best, sum);
        }
    }
    return best;
}
--- Python
def max_sub_array(nums: list[int]) -> int:
    n, best = len(nums), nums[0]
    for i in range(n):
        total = 0
        for j in range(i, n):
            total += nums[j]
            best = max(best, total)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every start, every end. |
| Space | **O(1)** | A running sum. |

**What slows it down:** with n = 10⁵ that's 5 × 10⁹ steps. The fix is to think about where a subarray **ends** instead of where it starts.

## 3. Optimal: Kadane's algorithm

**Idea.** Keep two numbers:

- `current`: the best sum of a subarray that **ends at this index**.
- `best`: the best sum seen **anywhere** so far.

For each new element `x`:

1. **Extend or restart:** `current = max(x, current + x)`. If the run so far is negative, it only drags `x` down, so start fresh at `x`.
2. **Remember the best:** `best = max(best, current)`.

### Dry run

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

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass. |
| Space | **O(1)** | Two numbers. |

### Which subarray is it?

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

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every subarray from scratch | O(n³) | O(1) | To state the idea. |
| Running sum per start | O(n²) | O(1) | A quick first improvement. |
| **Kadane's algorithm** | **O(n)** | **O(1)** | The expected answer. |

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
