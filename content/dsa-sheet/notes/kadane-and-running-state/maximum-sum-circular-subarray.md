## The problem

`nums` is a **circular** array: after the last element comes the first one again. Return the largest possible sum of a non-empty subarray. A subarray may **wrap around** the end, but it can use each element at most once.

> [!EXAMPLE]
> **Input:** nums = [5, −3, 5]
>
> **Output:** 10
>
> Wrap around: [5 (last), 5 (first)] = 10. The middle −3 is skipped.

## Two kinds of answers

The best subarray is one of two shapes:

```boxes
title: Where can the best subarray be?
normal = a plain piece in the middle : no wrap : ordinary Maximum Subarray (Kadane)
wrapped = a suffix + a prefix : wraps : like [5 (last), 5 (first)]
```

The normal case is Kadane's algorithm from Maximum Subarray. All the work is in the **wrapped** case.

## 1. Brute force: every start, every length

**Idea.** Start at every index `i` and walk forward `1, 2, …, n` steps around the circle (index `(i + d) % n`), keeping a running sum.

1. For every start `i`: `sum = 0`.
2. For `d` from 0 to n − 1: `sum += nums[(i + d) % n]`, and keep the largest.

**On the example** (nums = [5, −3, 5]):

- start 0: 5, 2, 7
- start 1: −3, 2, 7
- start 2: 5, **10** (5 + 5, wrapping), 7
- Answer **10**.

```code
--- C++
int maxSubarraySumCircular(vector<int>& nums) {
    int n = nums.size(), best = nums[0];
    for (int i = 0; i < n; i++) {
        int sum = 0;
        for (int d = 0; d < n; d++) {
            sum += nums[(i + d) % n];
            best = max(best, sum);
        }
    }
    return best;
}
--- Java
static int maxSubarraySumCircular(int[] nums) {
    int n = nums.length, best = nums[0];
    for (int i = 0; i < n; i++) {
        int sum = 0;
        for (int d = 0; d < n; d++) {
            sum += nums[(i + d) % n];
            best = Math.max(best, sum);
        }
    }
    return best;
}
--- Python
def max_subarray_sum_circular(nums: list[int]) -> int:
    n, best = len(nums), nums[0]
    for i in range(n):
        total = 0
        for d in range(n):
            total += nums[(i + d) % n]
            best = max(best, total)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | n starts, n lengths each. |
| Space | **O(1)** | A running sum. |

**What slows it down:** n can be 3 × 10⁴, so about 9 × 10⁸ steps. We need to handle the wrapped case without trying every start.

## 2. Better: Kadane, plus the best prefix for every suffix

**Idea.** A wrapped subarray is a **suffix** `nums[j..n − 1]` joined to a **prefix** `nums[0..i]`, with `i < j`. For each suffix, we want the **best prefix that ends before it**. Precompute that.

1. **Normal case:** run Kadane: `best` = the best plain subarray.
2. **Best prefixes:** `leftBest[i]` = the largest prefix sum among `nums[0..0]`, `nums[0..1]`, …, `nums[0..i]`.
3. **Wrapped case:** walk `j` from right to left, adding up the suffix sum. For each `j ≥ 1`, try `suffix + leftBest[j − 1]`.
4. Return the best of everything.

**On the example** (nums = [5, −3, 5]):

- Kadane: 5, 2, 7 → best **7**.
- Prefix sums 5, 2, 7 → leftBest = [5, 5, 7].
- j = 2: suffix [5] = 5, plus leftBest[1] = 5 → **10**.
- j = 1: suffix [−3, 5] = 2, plus leftBest[0] = 5 → 7.
- Answer **10**.

```code
--- C++
int maxSubarraySumCircular(vector<int>& nums) {
    int n = nums.size();
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < n; i++) {
        cur = max(nums[i], cur + nums[i]);
        best = max(best, cur);
    }
    vector<int> leftBest(n);
    int prefix = nums[0];
    leftBest[0] = nums[0];
    for (int i = 1; i < n; i++) {
        prefix += nums[i];
        leftBest[i] = max(leftBest[i - 1], prefix);
    }
    int suffix = 0;
    for (int j = n - 1; j >= 1; j--) {
        suffix += nums[j];
        best = max(best, suffix + leftBest[j - 1]);
    }
    return best;
}
--- Java
static int maxSubarraySumCircular(int[] nums) {
    int n = nums.length;
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < n; i++) {
        cur = Math.max(nums[i], cur + nums[i]);
        best = Math.max(best, cur);
    }
    int[] leftBest = new int[n];
    int prefix = nums[0];
    leftBest[0] = nums[0];
    for (int i = 1; i < n; i++) {
        prefix += nums[i];
        leftBest[i] = Math.max(leftBest[i - 1], prefix);
    }
    int suffix = 0;
    for (int j = n - 1; j >= 1; j--) {
        suffix += nums[j];
        best = Math.max(best, suffix + leftBest[j - 1]);
    }
    return best;
}
--- Python
def max_subarray_sum_circular(nums: list[int]) -> int:
    n = len(nums)
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    left_best = [0] * n
    prefix = left_best[0] = nums[0]
    for i in range(1, n):
        prefix += nums[i]
        left_best[i] = max(left_best[i - 1], prefix)
    suffix = 0
    for j in range(n - 1, 0, -1):
        suffix += nums[j]
        best = max(best, suffix + left_best[j - 1])
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Three passes. |
| Space | **O(n)** | The `leftBest` array. |

**What slows it down:** nothing in time, but it needs an array. There's a neat way to get the wrapped case from one more running number.

## 3. Optimal: total − the minimum subarray

**Idea.** Look at a wrapped subarray from the other side: it's the **whole array minus a piece in the middle**. To make the wrapped part as big as possible, make the removed middle piece as **small** as possible:

```boxes
title: The wrapped case in one line
best wrapped = total − (minimum subarray sum) : formula : remove the worst middle piece
minimum subarray = Kadane with min instead of max : how : one more running number
```

1. In one pass, run Kadane for the **maximum** (`curMax`, `best`) and for the **minimum** (`curMin`, `worst`), and add up `total`.
2. If `best < 0`, every number is negative: return `best` (see the warning below).
3. Otherwise return `max(best, total − worst)`.

> [!WARNING]
> If all numbers are negative, the "minimum subarray" is the **whole array**, so `total − worst = 0`: that would mean taking **nothing**, which isn't allowed. In that case the answer is simply `best`, the largest single element.

### Dry run

```trace
title: nums = [5, -3, 5]
lang: cpp
int total = 0, curMax = 0, curMin = 0;
int best = nums[0], worst = nums[0];
for (int x : nums) {
    curMax = max(x, curMax + x);
    best = max(best, curMax);
    curMin = min(x, curMin + x);
    worst = min(worst, curMin);
    total += x;
}
if (best < 0) return best;
return max(best, total - worst);
===
1 | nums=[5,-3,5] total=0 curMax=0 curMin=0 |
2 | best=5 worst=5 | Both start at the first element.
3 | x=5 | First element.
4 | curMax=5 | Best sum ending here: just 5.
5 | best=5 |
6 | curMin=5 | Smallest sum ending here: also just 5.
7 | worst=5 |
8 | total=5 |
3 | x=-3 |
4 | curMax=2 | Extend: 5 − 3 = 2 beats starting again at −3.
5 | best=5 |
6 | curMin=-3 | Start again at −3: it's smaller than 5 − 3 = 2.
7 | worst=-3 | The worst middle piece so far is [−3].
8 | total=2 |
3 | x=5 |
4 | curMax=7 | Extend: 2 + 5 = 7.
5 | best=7 | Normal case: the whole array, 7.
6 | curMin=2 | −3 + 5 = 2 vs 5 alone: 2 is smaller.
7 | worst=-3 |
8 | total=7 |
10 | | best = 7 is not negative.
11 | -x | Wrapped: total − worst = 7 − (−3) = 10. Return max(7, 10) = 10.
```

```code
--- C++
int maxSubarraySumCircular(vector<int>& nums) {
    int total = 0, curMax = 0, curMin = 0;
    int best = nums[0], worst = nums[0];
    for (int x : nums) {
        curMax = max(x, curMax + x);
        best = max(best, curMax);
        curMin = min(x, curMin + x);
        worst = min(worst, curMin);
        total += x;
    }
    if (best < 0) return best;
    return max(best, total - worst);
}
--- Java
static int maxSubarraySumCircular(int[] nums) {
    int total = 0, curMax = 0, curMin = 0;
    int best = nums[0], worst = nums[0];
    for (int x : nums) {
        curMax = Math.max(x, curMax + x);
        best = Math.max(best, curMax);
        curMin = Math.min(x, curMin + x);
        worst = Math.min(worst, curMin);
        total += x;
    }
    if (best < 0) return best;
    return Math.max(best, total - worst);
}
--- Python
def max_subarray_sum_circular(nums: list[int]) -> int:
    total = cur_max = cur_min = 0
    best = worst = nums[0]
    for x in nums:
        cur_max = max(x, cur_max + x)
        best = max(best, cur_max)
        cur_min = min(x, cur_min + x)
        worst = min(worst, cur_min)
        total += x
    if best < 0:
        return best
    return max(best, total - worst)
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass. |
| Space | **O(1)** | Five numbers. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every start, every length | O(n²) | O(1) | To state the idea. |
| Kadane + best prefix per suffix | O(n) | O(n) | Direct and easy to prove. |
| **total − minimum subarray** | **O(n)** | **O(1)** | The expected answer. Remember the all-negative check. |

## Important points

> [!TIP]
> "**Maximum of a wrapped piece = total − minimum of the middle**" is a reusable trick: whenever something wraps around, look at what's **left out** instead.

> [!INTERVIEW]
> The question interviewers ask next: "what if every number is negative?" Answer: `total − worst` becomes 0, the empty subarray, which isn't allowed, so return `best` instead.

## Common mistakes

> [!MISTAKE]
> Doubling the array (`nums + nums`) and running plain Kadane. That can use an element **twice**: for [5, 5] it finds 20 instead of 10. The doubled array needs a window of at most n elements, which is a harder problem.

> [!MISTAKE]
> Forgetting the all-negative case. For [−3, −2, −3], `total − worst` = −8 − (−8) = 0, but the answer is −2.

## Check yourself

```quiz
nums = [3, −1, 2, −1]. total = 3, and the minimum subarray is −1. What is the answer?
- 3
+ 4
- 5
> Normal Kadane gives 4 ([3, −1, 2]); wrapped gives 3 − (−1) = 4 too. The answer is 4.
```

```quiz
Why does the optimal approach return `best` when `best < 0`?
+ Because then total − worst is the empty subarray, which isn't allowed
- Because negative numbers can't wrap around
- Because Kadane fails on negative numbers
> When every number is negative, the minimum subarray is the whole array, so "total − worst" means taking nothing.
```
