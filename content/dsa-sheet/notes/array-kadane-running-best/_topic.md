## The idea: "extend or start again?"

A whole family of array questions asks for the best **subarray** (a contiguous piece): the biggest sum, the biggest product, the best buy-then-sell. Checking every subarray is O(n²) or worse. The one-pass trick is to answer a smaller question at **every index**:

> [!IMPORTANT]
> "**What is the best subarray that ends exactly here?**"
>
> It is either the best one ending at the previous index, **extended** by this element, or a **fresh start** at this element alone. Pick whichever is better. The overall answer is the best of all these "ending here" values.

```boxes
title: At each index, two choices
extend = best ending at i − 1, plus nums[i] : keep the run going
start again = nums[i] alone : drop everything before
best ending at i = the better of the two
overall best = the best "ending at i" over every i
```

## A tiny example

For [−3, 5, −1, 4]:

| i | nums[i] | extend | start again | best ending here | overall best |
| --- | --- | --- | --- | --- | --- |
| 0 | −3 | (none) | −3 | −3 | −3 |
| 1 | 5 | −3 + 5 = 2 | 5 | **5** (start again) | 5 |
| 2 | −1 | 5 − 1 = 4 | −1 | **4** (extend) | 5 |
| 3 | 4 | 4 + 4 = 8 | 4 | **8** (extend) | **8** |

The answer is 8: the subarray [5, −1, 4]. The −3 was dropped because starting fresh at 5 was better than carrying −3 along.

## Where you'll use it

| Problem | "Ending here" value | Twist |
| --- | --- | --- |
| Maximum Subarray | best sum ending here | the classic Kadane's algorithm |
| Buy and Sell Stock | best profit selling today | needs the cheapest price **before** today |
| Maximum Product Subarray | best **and worst** product ending here | a negative number swaps them |
| Product Except Self | product of everything to the left (and right) | two passes, one from each side |

## Common mistakes

> [!MISTAKE]
> Starting `best = 0`. If every number is negative, like [−4, −2, −7], the answer is −2 (a subarray must have at least one element), not 0. Start from `nums[0]`.

## Quick check

```quiz
The best subarray sum ending at index 3 is −2, and nums[4] = 6. What is the best sum ending at index 4?
- 4
+ 6
- −2
> Extending gives −2 + 6 = 4; starting again gives 6. The better choice is to start again.
```
