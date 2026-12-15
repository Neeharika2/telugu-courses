## The problem

Given a list of intervals `[start, end]`, **merge all overlapping intervals** and return the result.

> [!EXAMPLE]
> **Input:** intervals = [[8, 10], [1, 3], [15, 18], [2, 6]]
>
> **Output:** [[1, 6], [8, 10], [15, 18]] ([1, 3] and [2, 6] overlap)

## How to think about it

**Brute force:** for every interval, look through all the others for overlaps, merge, and repeat until nothing changes. That's **O(n²)** or worse, and fiddly.

**Sort, then one pass:**

1. **Sort by start.** Now any interval can only overlap the group just before it.
2. Keep a result list, `merged`.
3. For each interval `cur`:
   - if `merged` is empty, or `cur` starts **after** the last merged interval ends (`cur.start > last.end`), there's a gap: add `cur` as a new group;
   - otherwise they overlap: **stretch** the last group's end to `max(last.end, cur.end)`.

## Dry run

```trace
title: intervals = [[8,10],[1,3],[15,18],[2,6]]
lang: cpp
sort(intervals.begin(), intervals.end());
vector<vector<int>> merged;
for (auto& cur : intervals) {
    if (merged.empty() || cur[0] > merged.back()[1]) {
        merged.push_back(cur);
    } else {
        merged.back()[1] = max(merged.back()[1], cur[1]);
    }
}
===
1 | intervals=[[1,3],[2,6],[8,10],[15,18]] | Sorted by start.
2 | merged=[] |
3 | cur=0@intervals | cur = [1, 3].
4 | | merged is empty.
5 | merged=[[1,3]] | Start the first group.
3 | cur=1@intervals | cur = [2, 6].
4 | | Does it start after 3? 2 <= 3, so it overlaps [1, 3].
7 | merged=[[1,6]] | Stretch the end to max(3, 6) = 6.
3 | cur=2@intervals | cur = [8, 10].
4 | | 8 > 6: a gap.
5 | merged=[[1,6],[8,10]] | A new group.
3 | cur=3@intervals | cur = [15, 18].
4 | | 15 > 10: a gap.
5 | merged=[[1,6],[8,10],[15,18]] |
3 | -cur | Done: [[1, 6], [8, 10], [15, 18]].
```

## Code

```code
--- C++
vector<vector<int>> merge(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    vector<vector<int>> merged;
    for (auto& cur : intervals) {
        if (merged.empty() || cur[0] > merged.back()[1]) {
            merged.push_back(cur);
        } else {
            merged.back()[1] = max(merged.back()[1], cur[1]);
        }
    }
    return merged;
}
--- Java
static int[][] merge(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
    List<int[]> merged = new ArrayList<>();
    for (int[] cur : intervals) {
        if (merged.isEmpty() || cur[0] > merged.get(merged.size() - 1)[1]) {
            merged.add(cur);
        } else {
            int[] last = merged.get(merged.size() - 1);
            last[1] = Math.max(last[1], cur[1]);
        }
    }
    return merged.toArray(new int[0][]);
}
--- Python
def merge(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda iv: iv[0])
    merged = []
    for start, end in intervals:
        if not merged or start > merged[-1][1]:
            merged.append([start, end])
        else:
            merged[-1][1] = max(merged[-1][1], end)
    return merged
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n log n)** for the sort; the merge pass is O(n) |
| Space | **O(n)** for the result (plus whatever the sort uses) |

## Important points

> [!IMPORTANT]
> Use `max(last.end, cur.end)`, not just `cur.end`. For [[1, 10], [2, 3]], the second interval is **inside** the first; taking its end would shrink [1, 10] to [1, 3].

> [!INTERVIEW]
> Related questions use the same "sort by start, then one pass" skeleton: **Insert Interval** (LC 57), **Non-overlapping Intervals** (LC 435), **Meeting Rooms** (LC 252 / 253). Learn this one well and the rest follow.

## Common mistakes

> [!MISTAKE]
> Forgetting to sort. With [[2, 6], [1, 3]] left unsorted, [1, 3] is merged into [2, 6] but the start stays 2, giving [[2, 6]] instead of [[1, 6]]. With [[5, 6], [1, 2]] the two groups even come out in the wrong order. Always sort first.

## Check yourself

```quiz
What does merging [[1, 4], [4, 5]] give?
+ [[1, 5]]
- [[1, 4], [4, 5]]
- [[4, 4]]
> 4 > 4 is false, so they overlap (touching counts here): the end becomes max(4, 5) = 5.
```
