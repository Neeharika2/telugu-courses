## The kind of question

"Count the pairs `(i, j)` with `i < j` where `nums[i]` and `nums[j]` break some order rule." For example, an **inversion** is a pair where the **earlier** element is **bigger**: `i < j` and `nums[i] > nums[j]`.

Checking every pair is **O(n²)**: too slow for n = 100,000 (that's 5 billion pairs). Merge sort gets it down to **O(n log n)**, because while it merges, it can count a **whole group** of pairs in one step.

## Merge sort in three lines

1. **Split** the array into a left half and a right half.
2. **Sort each half** the same way (recursion). A half with one element is already sorted.
3. **Merge** the two sorted halves into one sorted array, the same way as in Merge Sorted Array: compare the fronts, take the smaller, move on.

```boxes
title: Merge sort on [5, 3, 2, 4, 1]
split 1 = [5, 3, 2] and [4, 1]
split 2 = [5] [3, 2] and [4] [1]
split 3 = [5] [3] [2] and [4] [1] : single elements are sorted
merge 1 = [3] + [2] → [2, 3] and [4] + [1] → [1, 4]
merge 2 = [5] + [2, 3] → [2, 3, 5]
merge 3 = [2, 3, 5] + [1, 4] → [1, 2, 3, 4, 5] : sorted
```

There are about log₂ n levels of splitting, and each level does O(n) work merging: **O(n log n)** in total.

## Where the counting happens

Every pair `(i, j)` with `i < j` is split apart at **exactly one** merge: the one where `i` lands in the left half and `j` in the right half. Pairs inside one half are counted deeper in the recursion. So it's enough to count **left–right pairs** at each merge.

And at a merge, **both halves are sorted**. That's the trick:

> [!IMPORTANT]
> If a left element `left[i]` is bigger than a right element `right[j]`, then **every** left element after `left[i]` is bigger too (the left half is sorted). So one comparison counts `(number of left elements from i to the end)` pairs at once.

```boxes
title: Merging left = [2, 5, 8] with right = [1, 3, 6]
2 > 1 = yes : so 2, 5 and 8 are all > 1: 3 pairs at once
5 > 3 = yes : so 5 and 8 are > 3: 2 pairs
8 > 6 = yes : 1 pair
total = 6
```

Sorting the halves doesn't lose any pairs: it only shuffles elements **within** a half, so every left element is still to the left of every right element.

## Common mistakes

> [!MISTAKE]
> Storing the count in an `int`. The number of pairs can reach n(n − 1)/2: about 5 × 10⁹ for n = 100,000, more than an int holds (about 2.1 × 10⁹). Use `long long` / `long`.

> [!WARNING]
> The array **ends up sorted**. If the question needs the original order afterwards, work on a copy.

## Quick check

```quiz
How many inversions does [3, 2, 1] have?
- 2
+ 3
- 1
> (3, 2), (3, 1) and (2, 1): every pair is in the wrong order.
```
