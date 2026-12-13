## What an interval is

An **interval** `[start, end]` is a range on a number line: a meeting from 9 to 11, a booking from day 3 to day 7. Interval questions ask how ranges **overlap**: merge them, count rooms, find free time, insert a new one.

## When do two intervals overlap?

Take two intervals `a` and `b` where **a starts first** (`a.start <= b.start`). Then:

> [!IMPORTANT]
> **They overlap exactly when `b.start <= a.end`**: b begins before (or just as) a finishes.

```boxes
title: a = [1, 4] and three possible b's
b is [3, 6] = overlap : 3 <= 4 : merge into [1, 6]
b is [4, 8] = overlap : 4 <= 4, they touch : merge into [1, 8]
b is [5, 7] = no overlap : 5 > 4 : there is a gap
b is [2, 3] = overlap : inside a : merge into [1, 4]
```

The merged interval is `[a.start, max(a.end, b.end)]`. The **max** matters for the last case, where b sits completely inside a.

## Why sort by start first?

If intervals are sorted by their start, every interval can only overlap with the **group just before it**, never with an older group. So one left-to-right pass is enough: each interval either **joins the last group** or **starts a new one**. Without sorting, you'd have to compare every pair: O(n²).

| Step | Cost |
| --- | --- |
| sort by start | O(n log n) |
| one pass to merge | O(n) |
| **total** | **O(n log n)** |

## Common mistakes

> [!MISTAKE]
> Deciding whether two intervals touch: `[1, 4]` and `[4, 8]`. Most questions (like Merge Intervals) count touching as overlapping (`<=`); some (meeting rooms, where one ends as the next begins) don't (`<`). Read the question.

## Quick check

```quiz
Sorted by start, do [2, 5] and [6, 9] overlap?
- Yes
+ No
> 6 > 5: the second starts after the first has ended.
```
