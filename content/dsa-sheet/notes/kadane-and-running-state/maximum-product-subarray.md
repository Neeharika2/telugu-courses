## The problem

Find the contiguous subarray (at least one element) with the **largest product**, and return the product.

> [!EXAMPLE]
> **Input:** nums = [2, 3, -2, 4]
>
> **Output:** 6 (the subarray [2, 3])
>
> **Input:** nums = [2, -5, -2, -4, 3]
>
> **Output:** 24 (the subarray [-2, -4, 3])

## 1. Brute force: every start, with a running product

**Idea.** For each start `i`, multiply one more number at a time and keep the largest product seen.

1. For every start `i`: `product = 1`.
2. For `j` from `i`: `product *= nums[j]`, and keep the largest.

**On the example** (nums = [2, 3, −2, 4]):

- start 0: 2, **6**, −12, −48
- start 1: 3, −6, −24
- start 2: −2, −8
- start 3: 4
- Answer **6** ([2, 3]).

```code
--- C++
int maxProduct(vector<int>& nums) {
    int n = nums.size(), best = nums[0];
    for (int i = 0; i < n; i++) {
        int product = 1;
        for (int j = i; j < n; j++) {
            product *= nums[j];
            best = max(best, product);
        }
    }
    return best;
}
--- Java
static int maxProduct(int[] nums) {
    int n = nums.length, best = nums[0];
    for (int i = 0; i < n; i++) {
        int product = 1;
        for (int j = i; j < n; j++) {
            product *= nums[j];
            best = Math.max(best, product);
        }
    }
    return best;
}
--- Python
def max_product(nums: list[int]) -> int:
    n, best = len(nums), nums[0]
    for i in range(n):
        product = 1
        for j in range(i, n):
            product *= nums[j]
            best = max(best, product)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every start, every end. |
| Space | **O(1)** | A running product. |

**What slows it down:** every start multiplies the same numbers again. There's no useful middle step; the fix is Kadane's "ending here" idea, with one twist.

## 2. Optimal: track the largest **and** smallest product ending here

**Idea.** This looks like Maximum Subarray with `*` instead of `+`, but plain Kadane breaks because of **negative numbers**:

> [!IMPORTANT]
> Multiplying by a negative number **flips** big and small: the **smallest** (most negative) product becomes the **largest**, and the largest becomes the smallest. −10 × −2 = 20.

So the smallest product ending at the previous index is just as important as the largest. Keep **both**:

1. `maxHere`: the largest product of a subarray ending here.
2. `minHere`: the smallest (most negative) product ending here.
3. For each `x`:
   - if `x` is negative, **swap** `maxHere` and `minHere` first (multiplying by x is about to flip them);
   - `maxHere = max(x, maxHere × x)`: extend, or start again at x;
   - `minHere = min(x, minHere × x)`;
   - `best = max(best, maxHere)`.

A **zero** is handled for free: both become 0 × something = 0 or x itself, so the next element starts fresh.

### Dry run

```trace
title: nums = [2, -5, -2, -4, 3]
lang: cpp
int maxHere = nums[0], minHere = nums[0], best = nums[0];
for (int i = 1; i < n; i++) {
    int x = nums[i];
    if (x < 0) swap(maxHere, minHere);
    maxHere = max(x, maxHere * x);
    minHere = min(x, minHere * x);
    best = max(best, maxHere);
}
===
1 | nums=[2,-5,-2,-4,3] maxHere=2 minHere=2 best=2 |
2 | i=1@nums |
3 | x=-5 |
4 | | Negative: swap max and min (both are 2, so nothing visible changes).
5 | maxHere=-5 | max(−5, 2 × −5 = −10) = −5.
6 | minHere=-10 | min(−5, −10) = −10.
7 | | best stays 2.
2 | i=2@nums |
3 | x=-2 |
4 | maxHere=-10 minHere=-5 | Negative: swap. The most negative product is about to become the biggest.
5 | maxHere=20 | max(−2, −10 × −2 = 20) = 20.
6 | minHere=-2 | min(−2, −5 × −2 = 10) = −2.
7 | best=20 | [2, −5, −2] = 20.
2 | i=3@nums |
3 | x=-4 |
4 | maxHere=-2 minHere=20 | Negative: swap again.
5 | maxHere=8 | max(−4, −2 × −4 = 8) = 8.
6 | minHere=-80 | min(−4, 20 × −4 = −80) = −80.
7 | | best stays 20.
2 | i=4@nums |
3 | x=3 |
5 | maxHere=24 | max(3, 8 × 3 = 24) = 24: the subarray [−2, −4, 3].
6 | minHere=-240 | min(3, −80 × 3) = −240.
7 | best=24 |
2 | -i -x | The answer is 24.
```

```code
--- C++
int maxProduct(vector<int>& nums) {
    int maxHere = nums[0], minHere = nums[0], best = nums[0];
    for (int i = 1; i < (int)nums.size(); i++) {
        int x = nums[i];
        if (x < 0) swap(maxHere, minHere);
        maxHere = max(x, maxHere * x);
        minHere = min(x, minHere * x);
        best = max(best, maxHere);
    }
    return best;
}
--- Java
static int maxProduct(int[] nums) {
    int maxHere = nums[0], minHere = nums[0], best = nums[0];
    for (int i = 1; i < nums.length; i++) {
        int x = nums[i];
        if (x < 0) {
            int t = maxHere;
            maxHere = minHere;
            minHere = t;
        }
        maxHere = Math.max(x, maxHere * x);
        minHere = Math.min(x, minHere * x);
        best = Math.max(best, maxHere);
    }
    return best;
}
--- Python
def max_product(nums: list[int]) -> int:
    max_here = min_here = best = nums[0]
    for x in nums[1:]:
        if x < 0:
            max_here, min_here = min_here, max_here
        max_here = max(x, max_here * x)
        min_here = min(x, min_here * x)
        best = max(best, max_here)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass. |
| Space | **O(1)** | Three numbers. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every start, running product | O(n²) | O(1) | To state the idea. |
| **Max and min ending here** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!TIP]
> Another way to see it: the best product never **crosses a zero**, and within a zero-free stretch it's either the product from the left end or from the right end (depending on how many negatives there are). Taking prefix products from the left and from the right, restarting after zeros, gives the same answer.

> [!INTERVIEW]
> Explain **why** you keep the minimum. That one sentence (a negative times the smallest becomes the largest) is what the interviewer is waiting for.

## Common mistakes

> [!MISTAKE]
> Updating `maxHere` and then using the **new** `maxHere` to compute `minHere`. Both must be computed from the **previous** values: that's why the swap happens first (or save the old value in a temporary).

## Check yourself

```quiz
What is the answer for [-2, 0, -1]?
- 2
+ 0
- -1
> Any subarray that crosses the 0 has product 0, and the single elements are −2, 0 and −1. The largest is 0.
```
