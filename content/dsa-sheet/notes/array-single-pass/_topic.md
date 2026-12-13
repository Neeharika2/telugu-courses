## The idea: summarise as you walk

Many array questions can be answered by walking the array **once**, from left to right, while keeping a few variables that **summarise everything seen so far**.

| Question | What you keep while walking |
| --- | --- |
| largest element | `best`: the largest so far |
| second largest | `largest` and `second` |
| longest run of 1s | `current` streak and `best` streak |
| is it sorted? | how many times the order **broke** |

The skill is choosing those variables and knowing **exactly** how each new element changes them.

## Step by step: the largest element

1. Start `best` at the **first element** (not 0: the array might be all negative).
2. Look at each next element `x`.
3. If `x > best`, then `x` is the new best.
4. When the walk ends, `best` is the answer.

```trace
title: Largest in [4, 9, 2, 11, 7]
lang: cpp
int best = arr[0];
for (int i = 1; i < n; i++) {
    if (arr[i] > best) best = arr[i];
}
===
1 | arr=[4,9,2,11,7] best=4 | Start with the first element.
2 | i=1@arr | Look at 9.
3 | best=9 | 9 > 4, so 9 is the new best.
2 | i=2@arr | Look at 2.
3 | | 2 is not bigger than 9. Nothing changes.
2 | i=3@arr | Look at 11.
3 | best=11 | 11 > 9: new best.
2 | i=4@arr | Look at 7.
3 | | 7 < 11. Nothing changes.
2 | i=5 | i reached n. The answer is 11.
```

> [!IMPORTANT]
> After every step, `best` must be **true for the part already walked**: "the largest of arr[0..i]". Checking this rule (an **invariant**) is how you convince yourself, and an interviewer, that the code is right.

## Walking from the right

Some questions are about **what comes after** an element ("is it bigger than everything to its right?"). Then walk **from the right end** and keep a summary of the right side instead.

```code
--- C++
int maxRight = arr[n - 1];
for (int i = n - 2; i >= 0; i--) {
    // maxRight is the largest of arr[i+1 .. n-1] here
    maxRight = max(maxRight, arr[i]);
}
--- Java
int maxRight = arr[n - 1];
for (int i = n - 2; i >= 0; i--) {
    // maxRight is the largest of arr[i+1 .. n-1] here
    maxRight = Math.max(maxRight, arr[i]);
}
--- Python
max_right = arr[-1]
for i in range(n - 2, -1, -1):
    # max_right is the largest of arr[i+1:] here
    max_right = max(max_right, arr[i])
```

## Why one pass is the goal

| Approach | Time |
| --- | --- |
| Sort, then read the answer | O(n log n) |
| Two nested loops | O(n²) |
| **One pass** with summary variables | **O(n)**, and O(1) extra space |

## Common mistakes

> [!MISTAKE]
> Starting `best = 0`. For `[-5, -2, -9]` the answer would wrongly be 0. Start from `arr[0]`, or from the smallest possible value (`INT_MIN`, `Integer.MIN_VALUE`, `float('-inf')`).

> [!MISTAKE]
> Forgetting the edge cases: an array with **one** element, and an array where **all elements are equal**.

## Quick check

```quiz
You walk [3, 8, 8, 1] keeping best = the largest so far. What is best right after looking at index 2?
- 3
+ 8
- 16
> At index 2 the value is 8, which is not bigger than the best (8), so best stays 8.
```
