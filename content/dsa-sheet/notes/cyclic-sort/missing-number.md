## The problem

`nums` contains `n` **distinct** numbers taken from the range **0 to n**. Exactly one number of that range is missing. Return it.

> [!EXAMPLE]
> **Input:** nums = [3, 0, 1]
>
> **Output:** 2 (n = 3, so the range is 0 to 3, and 2 is missing)

## How to think about it

| Idea | How | Time | Space |
| --- | --- | --- | --- |
| Search for each number | for each v in 0..n, scan nums for v | O(n²) | O(1) |
| Sort | sort, then find the first index where nums[i] != i | O(n log n) | O(1) |
| Set | put nums in a set, then check 0..n | O(n) | O(n) |
| **Sum formula** | expected sum − actual sum | **O(n)** | **O(1)** |

**The sum formula, step by step:**

1. If nothing were missing, the numbers 0 to n would add up to **n(n + 1) / 2**.
2. Add up what is actually in `nums`.
3. The difference is exactly the number that's missing.

For [3, 0, 1]: n = 3, expected = 3 × 4 / 2 = **6**, actual = 3 + 0 + 1 = **4**, missing = 6 − 4 = **2**.

## Dry run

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

## Code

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

## The XOR version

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

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(1)** |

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
