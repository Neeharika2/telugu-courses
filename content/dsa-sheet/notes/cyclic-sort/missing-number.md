## The problem

`nums` contains `n` **distinct** numbers taken from the range **0 to n**. Exactly one number of that range is missing. Return it.

> [!EXAMPLE]
> **Input:** nums = [3, 0, 1]
>
> **Output:** 2 (n = 3, so the range is 0 to 3, and 2 is missing)

## 1. Brute force: look for each number

**Idea.** Go through 0, 1, 2, …, n, and search the array for each one. The number you can't find is the answer.

1. For each `v` from 0 to n, scan `nums` for v.
2. If the scan doesn't find it, return `v`.

**On the example** ([3, 0, 1]): 0 is there, 1 is there, 2 isn't → return **2**.

```code
--- C++
int missingNumber(vector<int>& nums) {
    int n = nums.size();
    for (int v = 0; v <= n; v++) {
        bool found = false;
        for (int x : nums)
            if (x == v) found = true;
        if (!found) return v;
    }
    return -1;
}
--- Java
static int missingNumber(int[] nums) {
    int n = nums.length;
    for (int v = 0; v <= n; v++) {
        boolean found = false;
        for (int x : nums)
            if (x == v) found = true;
        if (!found) return v;
    }
    return -1;
}
--- Python
def missing_number(nums: list[int]) -> int:
    for v in range(len(nums) + 1):
        found = False
        for x in nums:
            if x == v:
                found = True
        if not found:
            return v
    return -1
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | A full scan for each of the n + 1 numbers. |
| Space | **O(1)** | One flag. |

**What slows it down:** "is v in the array?" takes a whole scan each time.

## 2. Better: tick off the numbers you see

**Idea.** Make the question "is v in the array?" instant: one pass to record what's there, one pass to find the gap.

1. Make `seen`, with n + 1 places, all false.
2. For each `x` in `nums`, set `seen[x] = true`.
3. Return the first `v` with `seen[v]` still false.

**On the example:** after 3, 0 and 1, `seen` = [true, true, **false**, true]. Index 2 is still false → **2**.

```code
--- C++
int missingNumber(vector<int>& nums) {
    int n = nums.size();
    vector<bool> seen(n + 1, false);
    for (int x : nums) seen[x] = true;
    for (int v = 0; v <= n; v++)
        if (!seen[v]) return v;
    return -1;
}
--- Java
static int missingNumber(int[] nums) {
    int n = nums.length;
    boolean[] seen = new boolean[n + 1];
    for (int x : nums) seen[x] = true;
    for (int v = 0; v <= n; v++)
        if (!seen[v]) return v;
    return -1;
}
--- Python
def missing_number(nums: list[int]) -> int:
    seen = [False] * (len(nums) + 1)
    for x in nums:
        seen[x] = True
    return seen.index(False)
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Two passes. |
| Space | **O(n)** | One flag per number. |

**What slows it down:** nothing in time. But it stores n + 1 flags to find a **single** number.

## 3. Optimal: expected sum minus actual sum

**Idea.** You know what the numbers **should** add up to. The amount that's short is the missing number.

1. If nothing were missing, 0 to n would add up to **n(n + 1) / 2**.
2. Add up what's actually in `nums`.
3. Return the difference.

### Dry run

```trace
title: nums = [3, 0, 1]
lang: cpp
int n = nums.size();
int expected = n * (n + 1) / 2;
int actual = 0;
for (int x : nums) actual += x;
return expected - actual;
===
1 | nums=[3,0,1] n=3 | Three numbers, so the range is 0 to 3.
2 | expected=6 | 0 + 1 + 2 + 3 = 3 × 4 / 2 = 6.
3 | actual=0 |
4 | x=3 actual=3 |
4 | x=0 actual=3 |
4 | x=1 actual=4 |
5 | -x | 6 − 4 = 2. The missing number is 2.
```

```code
--- C++
int missingNumber(vector<int>& nums) {
    int n = nums.size();
    long long expected = (long long)n * (n + 1) / 2;
    long long actual = 0;
    for (int x : nums) actual += x;
    return (int)(expected - actual);
}
--- Java
static int missingNumber(int[] nums) {
    int n = nums.length;
    long expected = (long) n * (n + 1) / 2;
    long actual = 0;
    for (int x : nums) actual += x;
    return (int) (expected - actual);
}
--- Python
def missing_number(nums: list[int]) -> int:
    n = len(nums)
    return n * (n + 1) // 2 - sum(nums)
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass to add the numbers. |
| Space | **O(1)** | Two sums. |

### The same cost with XOR

XOR every index 0..n **and** every value. Each number that is present appears twice (once as an index or n, once as a value) and cancels. Only the missing one is left.

```code
--- C++
int missingNumberXor(vector<int>& nums) {
    int n = nums.size(), result = n;
    for (int i = 0; i < n; i++) result ^= i ^ nums[i];
    return result;
}
--- Java
static int missingNumberXor(int[] nums) {
    int n = nums.length, result = n;
    for (int i = 0; i < n; i++) result ^= i ^ nums[i];
    return result;
}
--- Python
def missing_number_xor(nums: list[int]) -> int:
    result = len(nums)
    for i, x in enumerate(nums):
        result ^= i ^ x
    return result
```

For [3, 0, 1]: 3 ^ (0 ^ 3) ^ (1 ^ 0) ^ (2 ^ 1). Both 3s, both 0s and both 1s cancel, and **2** is left.

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Look for each number | O(n²) | O(1) | To state the idea. |
| Tick off with flags | O(n) | O(n) | Works when **several** numbers are missing. |
| **Sum formula, or XOR** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!INTERVIEW]
> Give the sum version first (easy to explain), then mention XOR as the version that **can't overflow**. Interviewers like hearing why you'd pick one over the other.

> [!TIP]
> Variant: numbers are **1 to n** with one missing (array length n − 1). Then expected = n(n + 1) / 2 with n = length + 1.

## Common mistakes

> [!MISTAKE]
> Using n = the largest value in the array. If the missing number **is** n (like [0, 1] → 2), the largest value is 1 and you'd get the wrong range. n is the **length** of the array.

## Check yourself

```quiz
What does the sum formula give for nums = [0, 1]?
- 0
- 1
+ 2
> n = 2, expected = 2 × 3 / 2 = 3, actual = 1, so the missing number is 2.
```
