## Partitioning: sort without sorting

**Partitioning** means rearranging an array into **regions** by a simple rule ("all 0s, then all 1s, then all 2s", or "smaller than x, then the rest"), in **one pass**, in place. It's faster than sorting, O(n) instead of O(n log n), because you never compare two elements with each other: you only ask **which region an element belongs to**.

The tool is a few pointers that mark **region borders**. Everything between two borders is known to belong to one region:

```boxes
title: Three regions, while the scan is in progress
0 .. low − 1 = all 0s : finished
low .. mid − 1 = all 1s : finished
mid .. high = unknown : still to look at
high + 1 .. n − 1 = all 2s : finished
```

Each step looks at `nums[mid]` and moves it into its region by **one swap**, then moves a border. When the unknown region is empty, you're done. This is the **Dutch national flag** algorithm (the flag has three coloured stripes), and it's also the heart of **quicksort's** partition step.

## Permutations in dictionary order

A **permutation** is one ordering of some values. Listing all orderings of [1, 2, 3] in **dictionary order** (like words in a dictionary, or numbers from small to big):

| # | Permutation |
| --- | --- |
| 1 | 1 2 3 |
| 2 | 1 3 2 |
| 3 | 2 1 3 |
| 4 | 2 3 1 |
| 5 | 3 1 2 |
| 6 | 3 2 1 |

"**Next permutation**" means: given one row, produce the next row, **without** listing everything. The trick is that the **end** of the array changes first, just like the last digits of a number change first when you count up.

## Common mistakes

> [!MISTAKE]
> Using a full sort when the values are only 0, 1 and 2. It works, but an interviewer asking Sort Colors wants the one-pass, O(1)-space partition.

## Quick check

```quiz
In dictionary order, what comes right after [2, 3, 1]?
- [3, 2, 1]
+ [3, 1, 2]
- [1, 2, 3]
> From the table: row 4 is 2 3 1, and row 5 is 3 1 2.
```
