## The problem

Find the contiguous subarray of length **exactly `k`** with the **largest average**, and return that average.

> [!EXAMPLE]
> **Input:** nums = [1, 12, -5, -6, 50, 3], k = 4
>
> **Output:** 12.75
>
> The best window is [12, −5, −6, 50]: sum 51, average 51 / 4 = 12.75.

## Why "largest average" means "largest sum"

Every window has the **same length k**, and average = sum ÷ k. Dividing every sum by the same k never changes which one is biggest. So all three approaches below look for the **largest window sum**, and divide by k **once**, at the very end.

## 1. Brute force: add up every window from scratch

**Idea.** There are `n − k + 1` windows of length k. Add each one up with its own loop and keep the largest sum.

1. For every start `i` from 0 to `n − k`:
2. Add `nums[i]`, `nums[i + 1]`, …, `nums[i + k − 1]` into `sum`.
3. If `sum` is bigger than `best`, keep it.
4. Return `best / k`.

**On the example** (nums = [1, 12, −5, −6, 50, 3], k = 4):

- i = 0: 1 + 12 − 5 − 6 = **2**
- i = 1: 12 − 5 − 6 + 50 = **51**
- i = 2: −5 − 6 + 50 + 3 = **42**
- Largest sum 51, so the answer is 51 / 4 = **12.75**.

```code
--- C++
double findMaxAverage(vector<int>& nums, int k) {
    int n = nums.size();
    int best = INT_MIN;
    for (int i = 0; i + k <= n; i++) {
        int sum = 0;
        for (int j = i; j < i + k; j++) sum += nums[j];
        best = max(best, sum);
    }
    return (double)best / k;
}
--- Java
static double findMaxAverage(int[] nums, int k) {
    int n = nums.length;
    int best = Integer.MIN_VALUE;
    for (int i = 0; i + k <= n; i++) {
        int sum = 0;
        for (int j = i; j < i + k; j++) sum += nums[j];
        best = Math.max(best, sum);
    }
    return (double) best / k;
}
--- Python
def find_max_average(nums: list[int], k: int) -> float:
    best = float("-inf")
    for i in range(len(nums) - k + 1):
        total = 0
        for j in range(i, i + k):
            total += nums[j]
        best = max(best, total)
    return best / k
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n · k)** | About n windows, k additions each. |
| Space | **O(1)** | A sum and a best. |

**What slows it down:** neighbouring windows share k − 1 numbers, but every window adds them all up again. With n = 100 000 and k = 50 000, that's about 2.5 billion additions.

## 2. Better: prefix sums

**Idea.** Build a **prefix sum** array once: `prefix[i]` = sum of the first `i` numbers. Then the sum of any window is one subtraction:

```boxes
title: Window sum from prefix sums
prefix[0] = 0 : start : the sum of no numbers
prefix[i + 1] = prefix[i] + nums[i] : build : one pass over nums
sum of nums[i..i + k − 1] = prefix[i + k] − prefix[i] : use : everything up to the window's end, minus everything before its start
```

1. Build `prefix` (length n + 1).
2. For every start `i`, the window sum is `prefix[i + k] − prefix[i]`.
3. Keep the largest, and return it divided by k.

**On the example:** prefix = [0, 1, 13, 8, 2, 52, 55].

- i = 0: prefix[4] − prefix[0] = 2 − 0 = **2**
- i = 1: prefix[5] − prefix[1] = 52 − 1 = **51**
- i = 2: prefix[6] − prefix[2] = 55 − 13 = **42**

```code
--- C++
double findMaxAverage(vector<int>& nums, int k) {
    int n = nums.size();
    vector<int> prefix(n + 1, 0);
    for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];
    int best = INT_MIN;
    for (int i = 0; i + k <= n; i++)
        best = max(best, prefix[i + k] - prefix[i]);
    return (double)best / k;
}
--- Java
static double findMaxAverage(int[] nums, int k) {
    int n = nums.length;
    int[] prefix = new int[n + 1];
    for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];
    int best = Integer.MIN_VALUE;
    for (int i = 0; i + k <= n; i++)
        best = Math.max(best, prefix[i + k] - prefix[i]);
    return (double) best / k;
}
--- Python
def find_max_average(nums: list[int], k: int) -> float:
    n = len(nums)
    prefix = [0] * (n + 1)
    for i in range(n):
        prefix[i + 1] = prefix[i] + nums[i]
    best = max(prefix[i + k] - prefix[i] for i in range(n - k + 1))
    return best / k
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass to build, one to check every window. |
| Space | **O(n)** | The prefix array. |

**What slows it down:** nothing in time. But a whole array is kept just to get window sums, and a sliding window gets them with **one variable**.

## 3. Optimal: a fixed-size sliding window

**Idea.** When the window slides one step to the right, only **two** numbers change: one comes in on the right, one leaves on the left. So update the sum instead of recomputing it:

```boxes
title: One slide step
comes in = nums[i] : right end : the new number
goes out = nums[i − k] : left end : the number that is now k places behind
new sum = sum + nums[i] − nums[i − k] : update : two operations, whatever k is
```

1. Add up the first k numbers. That's the first window's sum, and the best so far.
2. For `i` from k to n − 1: add `nums[i]`, subtract `nums[i − k]`.
3. Keep the largest sum.
4. Return `best / k`.

### Dry run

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

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One add and one subtract per step. |
| Space | **O(1)** | A running sum and a best. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every window from scratch | O(n · k) | O(1) | To state the idea. |
| Prefix sums | O(n) | O(n) | When you must answer many window sums of **different** lengths. |
| **Sliding window** | **O(n)** | **O(1)** | The expected answer. |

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
