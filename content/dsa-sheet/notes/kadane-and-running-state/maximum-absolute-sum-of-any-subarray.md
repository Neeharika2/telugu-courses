## The problem

Return the largest **absolute value** of the sum of any subarray of `nums`. The subarray may be empty (sum 0), so the answer is never negative.

> [!EXAMPLE]
> **Input:** nums = [2, −5, 1, −4, 3, −2]
>
> **Output:** 8
>
> [−5, 1, −4] has sum −8, and |−8| = 8.

## The key fact

A big absolute value comes from either a **very large** sum or a **very negative** sum:

```boxes
title: Two candidates
largest sum = Maximum Subarray (Kadane) : positive side : the biggest sum
smallest sum = Kadane with min instead of max : negative side : the most negative sum
answer = max(largest, −smallest) : combine : whichever is further from 0
```

So the question is just Maximum Subarray done **twice**: once for the max, once for the min.

## 1. Brute force: every subarray with a running sum

**Idea.** For every start `i`, extend the end `j` one step at a time, keeping a running sum. Track the largest `|sum|`.

1. `best = 0` (the empty subarray).
2. For every start `i`: `sum = 0`; for `j` from `i`: `sum += nums[j]`, `best = max(best, |sum|)`.

**On the example**, start i = 1: the sums are −5, −4, **−8**, −5, −7. That −8 gives 8, and no other subarray is further from 0.

```code
--- C++
int maxAbsoluteSum(vector<int>& nums) {
    int n = nums.size(), best = 0;
    for (int i = 0; i < n; i++) {
        int sum = 0;
        for (int j = i; j < n; j++) {
            sum += nums[j];
            best = max(best, abs(sum));
        }
    }
    return best;
}
--- Java
static int maxAbsoluteSum(int[] nums) {
    int n = nums.length, best = 0;
    for (int i = 0; i < n; i++) {
        int sum = 0;
        for (int j = i; j < n; j++) {
            sum += nums[j];
            best = Math.max(best, Math.abs(sum));
        }
    }
    return best;
}
--- Python
def max_absolute_sum(nums: list[int]) -> int:
    n, best = len(nums), 0
    for i in range(n):
        total = 0
        for j in range(i, n):
            total += nums[j]
            best = max(best, abs(total))
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every start, every end. |
| Space | **O(1)** | A running sum. |

**What slows it down:** with n = 10⁵, that's 5 × 10⁹ steps. There's no useful middle step: Kadane's "ending here" idea makes it linear directly.

## 2. Optimal: Kadane for the max and the min, in one pass

**Idea.** Keep four numbers:

- `maxHere` / `best`: the largest sum ending here, and the largest anywhere (Maximum Subarray).
- `minHere` / `worst`: the smallest sum ending here, and the smallest anywhere (the same with `min`).

For each `x`:

1. `maxHere = max(x, maxHere + x)`: extend, or start again at x.
2. `minHere = min(x, minHere + x)`: extend, or start again at x.
3. Update `best` and `worst`.

Answer: `max(best, −worst)`. Both start at 0, which stands for the empty subarray.

### Dry run

```trace
title: nums = [2, -5, 1, -4, 3, -2]
lang: cpp
int maxHere = 0, minHere = 0, best = 0, worst = 0;
for (int x : nums) {
    maxHere = max(x, maxHere + x);
    minHere = min(x, minHere + x);
    best = max(best, maxHere);
    worst = min(worst, minHere);
}
return max(best, -worst);
===
1 | nums=[2,-5,1,-4,3,-2] maxHere=0 minHere=0 best=0 worst=0 |
2 | x=2 |
3 | maxHere=2 |
4 | minHere=2 |
5 | best=2 |
6 | | worst stays 0.
2 | x=-5 |
3 | maxHere=-3 | Extend: 2 − 5 = −3 beats starting again at −5.
4 | minHere=-5 | Start again at −5: smaller than 2 − 5 = −3.
6 | worst=-5 | Most negative so far: [−5].
2 | x=1 |
3 | maxHere=1 | Start again at 1: better than −3 + 1 = −2.
4 | minHere=-4 | Extend: −5 + 1 = −4 is smaller than 1.
2 | x=-4 |
3 | maxHere=-3 | Extend: 1 − 4 = −3 beats −4.
4 | minHere=-8 | Extend: −4 − 4 = −8. The run [−5, 1, −4].
6 | worst=-8 |
2 | x=3 |
3 | maxHere=3 | Start again at 3.
4 | minHere=-5 | Extend: −8 + 3 = −5.
5 | best=3 |
2 | x=-2 |
3 | maxHere=1 | Extend: 3 − 2 = 1.
4 | minHere=-7 | Extend: −5 − 2 = −7. Not below −8.
8 | -x | max(best, −worst) = max(3, 8) = 8.
```

```code
--- C++
int maxAbsoluteSum(vector<int>& nums) {
    int maxHere = 0, minHere = 0, best = 0, worst = 0;
    for (int x : nums) {
        maxHere = max(x, maxHere + x);
        minHere = min(x, minHere + x);
        best = max(best, maxHere);
        worst = min(worst, minHere);
    }
    return max(best, -worst);
}
--- Java
static int maxAbsoluteSum(int[] nums) {
    int maxHere = 0, minHere = 0, best = 0, worst = 0;
    for (int x : nums) {
        maxHere = Math.max(x, maxHere + x);
        minHere = Math.min(x, minHere + x);
        best = Math.max(best, maxHere);
        worst = Math.min(worst, minHere);
    }
    return Math.max(best, -worst);
}
--- Python
def max_absolute_sum(nums: list[int]) -> int:
    max_here = min_here = best = worst = 0
    for x in nums:
        max_here = max(x, max_here + x)
        min_here = min(x, min_here + x)
        best = max(best, max_here)
        worst = min(worst, min_here)
    return max(best, -worst)
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass. |
| Space | **O(1)** | Four numbers. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every subarray | O(n²) | O(1) | To state the idea. |
| **Kadane for max and min** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!TIP]
> A one-line alternative uses prefix sums: every subarray sum is `prefix[j] − prefix[i]`, so the largest absolute sum is **(largest prefix) − (smallest prefix)**, counting the empty prefix 0. Same O(n) time and O(1) space.

> [!NOTE]
> Starting all four numbers at 0 is safe here because the empty subarray is allowed. In Maximum Subarray (which needs at least one element) you must start from `nums[0]` instead.

## Common mistakes

> [!MISTAKE]
> Taking `abs()` inside Kadane, like `current = max(x, abs(current + x))`. Absolute values don't add up that way: a large negative run must be kept **negative** so a later negative number can make it even larger in size.

> [!MISTAKE]
> Running only the max Kadane. For [−3, −4] the max side gives −3 (or 0 with the empty subarray), but the answer is |−7| = 7 from the min side.

## Check yourself

```quiz
nums = [1, −3, 2, 3, −4]. best = 5 and worst = −4. What is the answer?
+ 5
- 4
- 9
> max(5, −(−4)) = max(5, 4) = 5, from [2, 3].
```
