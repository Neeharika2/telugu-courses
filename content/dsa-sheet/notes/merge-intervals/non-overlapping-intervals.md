## The problem

Return the **smallest number of intervals to remove** so that the rest don't overlap. Intervals that only touch, like [1, 2] and [2, 3], **don't** overlap here.

> [!EXAMPLE]
> **Input:** intervals = [[1, 10], [2, 4], [3, 5], [5, 8]]
>
> **Output:** 2 (remove [1, 10] and [3, 5]; keep [2, 4] and [5, 8])

**Turn it around:** removing as few as possible is the same as **keeping as many as possible**. So find the most intervals that fit together, and the answer is `n − kept`.

## 1. Brute force: keep or skip each one

**Idea.** Sort by start, so a kept interval only has to fit after the **last kept** one. Then for each interval, try both choices: skip it, or keep it if it fits. Take the better result.

1. `most(i, lastEnd)` = the most intervals you can keep from index i on, when the last kept one ended at `lastEnd`.
2. Skip interval i: `most(i + 1, lastEnd)`.
3. Keep it, if `start >= lastEnd`: `1 + most(i + 1, end)`.
4. The answer is `n − most(0, −∞)`.

**On the example:** starting with [1, 10] blocks everything else, so that path keeps 1. Skipping it allows [2, 4] then [5, 8]: 2 kept. The best is 2, so 4 − 2 = **2** are removed.

```code
--- C++
int most(vector<vector<int>>& v, int i, long long lastEnd) {
    if (i == (int)v.size()) return 0;
    int best = most(v, i + 1, lastEnd);
    if (v[i][0] >= lastEnd) best = max(best, 1 + most(v, i + 1, v[i][1]));
    return best;
}

int eraseOverlapIntervals(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    return intervals.size() - most(intervals, 0, LLONG_MIN);
}
--- Java
static int most(int[][] v, int i, long lastEnd) {
    if (i == v.length) return 0;
    int best = most(v, i + 1, lastEnd);
    if (v[i][0] >= lastEnd) best = Math.max(best, 1 + most(v, i + 1, v[i][1]));
    return best;
}

static int eraseOverlapIntervals(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
    return intervals.length - most(intervals, 0, Long.MIN_VALUE);
}
--- Python
def erase_overlap_intervals(intervals: list[list[int]]) -> int:
    intervals.sort()

    def most(i, last_end):
        if i == len(intervals):
            return 0
        best = most(i + 1, last_end)
        start, end = intervals[i]
        if start >= last_end:
            best = max(best, 1 + most(i + 1, end))
        return best

    return len(intervals) - most(0, float("-inf"))
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(2ⁿ)** | Two choices for each interval, in the worst case. |
| Space | **O(n)** | The depth of the recursion. |

**What slows it down:** it solves the same question many times. "What fits after an interval that ends at 8?" has one answer, however we got there.

## 2. Better: the best chain ending at each interval

**Idea.** For each interval, store the most intervals you can keep if this one is the **last** kept. It can follow any earlier interval that ends by the time it starts.

1. Sort by start.
2. `keep[i] = 1 + the largest keep[j]`, over all `j < i` with `end[j] <= start[i]`. If there's no such j, `keep[i] = 1`.
3. The answer is `n − the largest keep`.

**On the example** (sorted: [1, 10], [2, 4], [3, 5], [5, 8]):

- [1, 10], [2, 4] and [3, 5]: nothing earlier ends in time → keep = 1 each
- [5, 8]: both [2, 4] and [3, 5] end by 5 → keep = 1 + 1 = **2**
- largest = 2 → 4 − 2 = **2** removed

```code
--- C++
int eraseOverlapIntervals(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    int n = intervals.size(), best = 0;
    vector<int> keep(n, 1);
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++)
            if (intervals[j][1] <= intervals[i][0])
                keep[i] = max(keep[i], keep[j] + 1);
        best = max(best, keep[i]);
    }
    return n - best;
}
--- Java
static int eraseOverlapIntervals(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
    int n = intervals.length, best = 0;
    int[] keep = new int[n];
    for (int i = 0; i < n; i++) {
        keep[i] = 1;
        for (int j = 0; j < i; j++)
            if (intervals[j][1] <= intervals[i][0])
                keep[i] = Math.max(keep[i], keep[j] + 1);
        best = Math.max(best, keep[i]);
    }
    return n - best;
}
--- Python
def erase_overlap_intervals(intervals: list[list[int]]) -> int:
    intervals.sort()
    n = len(intervals)
    keep = [1] * n
    for i in range(n):
        for j in range(i):
            if intervals[j][1] <= intervals[i][0]:
                keep[i] = max(keep[i], keep[j] + 1)
    return n - max(keep)
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Each interval looks back at all the earlier ones. |
| Space | **O(n)** | The `keep` array. |

**What slows it down:** it compares many possible choices for each position. One choice is **always** at least as good as the others, so there's no need to compare.

## 3. Optimal: sort by end, keep the earliest finisher

**Idea.** Among the intervals you could keep next, take the one that **ends first**. It leaves the most room for the rest.

> [!IMPORTANT]
> **Why this is always safe:** take any best solution, and swap its first interval for the one that ends earliest overall. The new one ends no later, so it can't clash with the others, and the count is the same. Repeat the argument for the second interval, the third, and so on.

1. Sort by **end**.
2. Keep the first interval; `lastEnd` is its end.
3. For each next interval:
   - if it starts **before** `lastEnd`, it overlaps the one we kept: remove it (`removed++`)
   - otherwise keep it: `lastEnd = its end`

### Dry run

```trace
title: intervals = [[1,10],[2,4],[3,5],[5,8]]
lang: cpp
sort(intervals.begin(), intervals.end(),
     [](auto& a, auto& b) { return a[1] < b[1]; });
int removed = 0, lastEnd = intervals[0][1];
for (int i = 1; i < (int)intervals.size(); i++) {
    if (intervals[i][0] < lastEnd) removed++;
    else lastEnd = intervals[i][1];
}
return removed;
===
2 | intervals=[[2,4],[3,5],[5,8],[1,10]] | Sorted by end: 4, 5, 8, 10.
3 | removed=0 lastEnd=4 | Keep [2, 4]: it finishes first.
5 | i=1@intervals removed=1 | [3, 5] starts at 3 < 4: it overlaps. Remove it.
6 | i=2@intervals lastEnd=8 | [5, 8] starts at 5 >= 4: it fits. Keep it.
5 | i=3@intervals removed=2 | [1, 10] starts at 1 < 8: it overlaps. Remove it.
8 | -i | Return 2.
```

```code
--- C++
int eraseOverlapIntervals(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end(),
         [](auto& a, auto& b) { return a[1] < b[1]; });
    int removed = 0, lastEnd = intervals[0][1];
    for (int i = 1; i < (int)intervals.size(); i++) {
        if (intervals[i][0] < lastEnd) removed++;
        else lastEnd = intervals[i][1];
    }
    return removed;
}
--- Java
static int eraseOverlapIntervals(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[1], b[1]));
    int removed = 0, lastEnd = intervals[0][1];
    for (int i = 1; i < intervals.length; i++) {
        if (intervals[i][0] < lastEnd) removed++;
        else lastEnd = intervals[i][1];
    }
    return removed;
}
--- Python
def erase_overlap_intervals(intervals: list[list[int]]) -> int:
    intervals.sort(key=lambda iv: iv[1])
    removed, last_end = 0, intervals[0][1]
    for start, end in intervals[1:]:
        if start < last_end:
            removed += 1
        else:
            last_end = end
    return removed
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | The sort; the pass is O(n). |
| Space | **O(1)** extra | Two variables, apart from what the sort uses. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Keep or skip | O(2ⁿ) | O(n) | To state the choice. |
| Best chain ending here | O(n²) | O(n) | Worth knowing: it still works when intervals have different **values**. |
| **Earliest end first** | **O(n log n)** | **O(1)** | The expected answer. |

## Important points

> [!TIP]
> Remember the rule by its purpose: **merging** → sort by **start**. **Choosing the most** intervals → sort by **end**.

> [!INTERVIEW]
> This is the classic **activity selection** problem. Be ready to explain why the earliest end is safe; the swap argument above is the expected answer.

## Common mistakes

> [!MISTAKE]
> Sorting by start and keeping whatever comes first. On the example that keeps [1, 10] and removes the other three, but 2 removals are enough.

> [!MISTAKE]
> Picking the **shortest** interval first. With [[1, 5], [4, 7], [6, 10]], the shortest is [4, 7], and it blocks both others. Keeping [1, 5] and [6, 10] is better.

## Check yourself

```quiz
intervals = [[1, 2], [2, 3], [3, 4], [1, 3]]. How many must be removed?
- 0
+ 1
- 2
> Only [1, 3] is in the way. [1, 2], [2, 3] and [3, 4] just touch, which is allowed.
```
