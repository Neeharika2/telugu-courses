## The problem

`nums` contains only 0s and 1s. You may flip **at most `k`** zeros to ones. Return the length of the **longest run of 1s** you can get.

> [!EXAMPLE]
> **Input:** nums = [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], k = 2
>
> **Output:** 6
>
> Flip the zeros at indexes 4 and 5: [1, 1, 1, 0, **1, 1, 1, 1, 1, 1**, 0].

## How to think about it

Say it a different way: **find the longest window that contains at most k zeros**. Every zero in it gets flipped, so the whole window becomes 1s.

That's a variable window with one number to track, `zeros`:

1. `right` adds `nums[right]`. If it's 0, `zeros++`.
2. While `zeros > k`, shrink: if `nums[left]` is 0, `zeros--`; then `left++`.
3. Record `right − left + 1`.

## Dry run

```trace
title: nums = [1, 0, 0, 1, 1, 0, 1], k = 1
lang: cpp
int left = 0, zeros = 0, best = 0;
for (int right = 0; right < n; right++) {
    if (nums[right] == 0) zeros++;
    while (zeros > k) {
        if (nums[left] == 0) zeros--;
        left++;
    }
    best = max(best, right - left + 1);
}
===
1 | nums=[1,0,0,1,1,0,1] k=1 left=0@nums zeros=0 best=0 |
2 | right=0@nums |
8 | best=1 | [1].
2 | right=1@nums |
3 | zeros=1 | One zero: still allowed.
8 | best=2 | [1, 0].
2 | right=2@nums |
3 | zeros=2 | Two zeros: too many.
6 | left=1@nums | nums[0] is 1: dropping it doesn't help yet.
5 | zeros=1 | nums[1] is 0: dropping it does.
6 | left=2@nums |
8 | | Window [0] at index 2: length 1.
2 | right=3@nums |
8 | | [0, 1]: length 2.
2 | right=4@nums |
8 | best=3 | [0, 1, 1].
2 | right=5@nums |
3 | zeros=2 | Too many again.
5 | zeros=1 | nums[2] is 0: drop it.
6 | left=3@nums |
8 | | [1, 1, 0]: length 3.
2 | right=6@nums |
8 | best=4 | [1, 1, 0, 1]: flip the zero to get four 1s.
```

## Code

```code
--- C++
int longestOnes(vector<int>& nums, int k) {
    int left = 0, zeros = 0, best = 0;
    for (int right = 0; right < (int)nums.size(); right++) {
        if (nums[right] == 0) zeros++;
        while (zeros > k) {
            if (nums[left] == 0) zeros--;
            left++;
        }
        best = max(best, right - left + 1);
    }
    return best;
}
--- Java
static int longestOnes(int[] nums, int k) {
    int left = 0, zeros = 0, best = 0;
    for (int right = 0; right < nums.length; right++) {
        if (nums[right] == 0) zeros++;
        while (zeros > k) {
            if (nums[left] == 0) zeros--;
            left++;
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}
--- Python
def longest_ones(nums: list[int], k: int) -> int:
    left = zeros = best = 0
    for right, x in enumerate(nums):
        if x == 0:
            zeros += 1
        while zeros > k:
            if nums[left] == 0:
                zeros -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Both pointers only move forward. |
| Space | **O(1)** | One counter. |

## Important points

> [!TIP]
> Turning "flip at most k" into "**window with at most k bad elements**" is the main skill here. The same move solves Character Replacement (bad = letters that aren't the most common) and many others.

## Common mistakes

> [!MISTAKE]
> Actually flipping values in the array. You never need to change `nums`: counting the zeros in the window is enough.

## Check yourself

```quiz
nums = [0, 0, 0], k = 0. What is the answer?
+ 0
- 1
- 3
> No flips are allowed and there are no 1s, so the longest run of 1s is empty.
```
