## The problem

Given a binary array `nums` (only 0s and 1s), return the **length of the longest run of consecutive 1s**.

> [!EXAMPLE]
> **Input:** nums = [1, 1, 0, 1, 1, 1]
>
> **Output:** 3

## How to think about it

You need two numbers while you walk:

- `current`: the length of the run of 1s **ending at this element**.
- `best`: the longest run seen **anywhere so far**.

Then each element does one of two things:

1. It's a **1**: the run grows. Add 1 to `current`, and update `best` if `current` is now bigger.
2. It's a **0**: the run is broken. Reset `current` to 0. `best` keeps its value, because it remembers older runs.

## Dry run

```trace
title: nums = [1, 1, 0, 1, 1, 1]
lang: cpp
int current = 0, best = 0;
for (int i = 0; i < n; i++) {
    if (nums[i] == 1) {
        current++;
        best = max(best, current);
    } else {
        current = 0;
    }
}
===
1 | nums=[1,1,0,1,1,1] current=0 best=0 |
2 | i=0@nums | A 1.
4 | current=1 | The run is now 1 long.
5 | best=1 |
2 | i=1@nums | Another 1.
4 | current=2 |
5 | best=2 |
2 | i=2@nums | A 0 breaks the run.
7 | current=0 | current resets. best still remembers 2.
2 | i=3@nums | A new run starts.
4 | current=1 |
5 | | best stays 2 (1 is smaller).
2 | i=4@nums |
4 | current=2 |
5 | | best stays 2.
2 | i=5@nums |
4 | current=3 |
5 | best=3 | This run is the longest so far.
2 | i=6 | Done. The answer is 3.
```

## Code

```code
--- C++
int findMaxConsecutiveOnes(vector<int>& nums) {
    int current = 0, best = 0;
    for (int x : nums) {
        if (x == 1) {
            current++;
            best = max(best, current);
        } else {
            current = 0;
        }
    }
    return best;
}
--- Java
static int findMaxConsecutiveOnes(int[] nums) {
    int current = 0, best = 0;
    for (int x : nums) {
        if (x == 1) {
            current++;
            best = Math.max(best, current);
        } else {
            current = 0;
        }
    }
    return best;
}
--- Python
def find_max_consecutive_ones(nums: list[int]) -> int:
    current = best = 0
    for x in nums:
        if x == 1:
            current += 1
            best = max(best, current)
        else:
            current = 0
    return best
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> This "**current run + best run**" pair is a pattern you'll reuse: longest increasing run, longest run of equal characters, and later Kadane's algorithm (Maximum Subarray), which is the same idea with sums.

> [!INTERVIEW]
> Follow-up: "**What if you may flip at most one 0?**" (LC 487) or "**at most k zeros?**" (LC 1004). Those need a **sliding window**, covered in the Two Pointers and Sliding Window step.

## Common mistakes

> [!MISTAKE]
> Updating `best` only when you see a 0. A run that reaches the **end** of the array is never followed by a 0, so it would be missed: [0, 1, 1] would return 0. Update `best` on every 1 (or once more after the loop).

## Check yourself

```quiz
What is the answer for [1, 0, 1, 1, 0, 1]?
- 1
+ 2
- 4
> The runs of 1s have lengths 1, 2 and 1. The longest is 2.
```
