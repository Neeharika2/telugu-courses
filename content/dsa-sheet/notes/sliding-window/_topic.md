## The idea: reuse the work you already did

A **window** is a contiguous piece of an array or string: everything from index `left` to index `right`. Many questions ask for "the best subarray" or "the longest substring" with some rule. Checking every window from scratch costs **O(n²)** or worse.

A sliding window never starts over. When the window moves one step, **one element comes in on the right** and **one goes out on the left**. You update a small summary (a sum, a count, a frequency map) for just those two elements: **O(1)** per step, **O(n)** in total.

> [!IMPORTANT]
> The window works when the summary can be **updated by adding one element and removing one element**. Sums, counts and frequency maps can. A window's **maximum** can't be removed cheaply: that needs a monotonic deque (the Stack pattern).

## Two kinds of window

| Kind | Size | How it moves | Questions |
| --- | --- | --- | --- |
| **Fixed** | always `k` | add `nums[right]`, remove `nums[right − k]` | Maximum Average Subarray, Vowels in a Substring, Permutation in String, Find All Anagrams |
| **Variable** | grows and shrinks | `right` grows it; `left` shrinks it while it breaks the rule | Longest Substring Without Repeats, Character Replacement, Max Consecutive Ones III, Fruit Into Baskets, Minimum Window Substring |

## The variable-window template

Almost every "longest window that satisfies a rule" question has this shape:

```code
--- C++
int left = 0, best = 0;
for (int right = 0; right < n; right++) {
    add(a[right]);                 // the window grows by one
    while (windowBreaksTheRule()) {
        remove(a[left]);           // shrink from the left
        left++;
    }
    best = max(best, right - left + 1);   // now the window is valid
}
--- Java
int left = 0, best = 0;
for (int right = 0; right < n; right++) {
    add(a[right]);
    while (windowBreaksTheRule()) {
        remove(a[left]);
        left++;
    }
    best = Math.max(best, right - left + 1);
}
--- Python
left = best = 0
for right in range(n):
    add(a[right])
    while window_breaks_the_rule():
        remove(a[left])
        left += 1
    best = max(best, right - left + 1)
```

Why is this O(n) when there is a loop inside a loop? Because `left` only moves forward. Over the whole run, `right` moves n times and `left` moves at most n times: **2n steps in total**.

> [!TIP]
> For a **shortest** window (like Minimum Window Substring) flip it: grow until the window **is** valid, then shrink **while it stays valid**, recording the answer inside the shrinking loop.

## When the window doesn't work

The shrinking step needs this promise: **if a window breaks the rule, every bigger window around it breaks it too**. Counting distinct values, or zeros, keeps that promise. A **sum with negative numbers** doesn't: adding a negative number can make a bad window good again. For "subarray sum equals k" with negatives, use prefix sums and a hash map instead (Hashing & Prefix Sums pattern).

## Counting "exactly k"

"Exactly k distinct values" can't shrink cleanly: a window with too few might need to grow, one with too many needs to shrink. The trick is:

```boxes
title: Exactly k from "at most k"
exactly(k) = atMost(k) − atMost(k − 1) : formula : every window with exactly k distinct values is counted by atMost(k) but not atMost(k − 1)
atMost(k) = a normal variable window : how : for each right, the windows ending at right number right − left + 1
```

## Quick check

```quiz
Why is the variable window O(n), even with a while loop inside the for loop?
- the while loop runs at most once per step
+ left only moves forward, so it moves at most n times in total
- the window size is always k
> The inner loop's total work across the whole run is bounded by n, because left never moves back.
```

```quiz
Can a sliding window find the longest subarray with sum ≤ k when the array has negative numbers?
- yes, always
+ no: a negative number can make a too-big sum small again, so shrinking isn't safe
> The window's shrink rule needs "bigger windows stay broken". Negative numbers break that.
```
