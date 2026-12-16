## The problem

Given a list of intervals `[start, end]`, **merge all overlapping intervals** and return the result.

> [!EXAMPLE]
> **Input:** intervals = [[8, 10], [1, 3], [15, 18], [2, 6]]
>
> **Output:** [[1, 6], [8, 10], [15, 18]] ([1, 3] and [2, 6] overlap)

## 1. Brute force: absorb overlaps one interval at a time

**Idea.** Keep a list of groups that don't overlap. When a new interval arrives, compare it with **every** group, and absorb the ones it overlaps.

Two intervals overlap when neither ends before the other starts: `a.start <= b.end` and `b.start <= a.end`.

1. Take the next interval as `cur`, and an empty list `rest`.
2. For each group so far: if it overlaps `cur`, stretch `cur` to cover both. If not, put the group into `rest`.
3. Add `cur` to `rest`. That's the new list of groups.

**On the example:**

- [8, 10] → groups: [8, 10]
- [1, 3] overlaps nothing → [8, 10], [1, 3]
- [15, 18] overlaps nothing → [8, 10], [1, 3], [15, 18]
- [2, 6] overlaps [1, 3] → absorb it, giving **[1, 6]** → [8, 10], [15, 18], [1, 6]

The groups are right, though not in order. LeetCode accepts any order.

```code
--- C++
vector<vector<int>> merge(vector<vector<int>>& intervals) {
    vector<vector<int>> groups;
    for (auto cur : intervals) {
        vector<vector<int>> rest;
        for (auto& g : groups) {
            if (g[0] <= cur[1] && cur[0] <= g[1]) {
                cur[0] = min(cur[0], g[0]);
                cur[1] = max(cur[1], g[1]);
            } else {
                rest.push_back(g);
            }
        }
        rest.push_back(cur);
        groups = rest;
    }
    return groups;
}
--- Java
static int[][] merge(int[][] intervals) {
    List<int[]> groups = new ArrayList<>();
    for (int[] interval : intervals) {
        int[] cur = interval.clone();
        List<int[]> rest = new ArrayList<>();
        for (int[] g : groups) {
            if (g[0] <= cur[1] && cur[0] <= g[1]) {
                cur[0] = Math.min(cur[0], g[0]);
                cur[1] = Math.max(cur[1], g[1]);
            } else {
                rest.add(g);
            }
        }
        rest.add(cur);
        groups = rest;
    }
    return groups.toArray(new int[0][]);
}
--- Python
def merge(intervals: list[list[int]]) -> list[list[int]]:
    groups = []
    for start, end in intervals:
        rest = []
        for g in groups:
            if g[0] <= end and start <= g[1]:
                start, end = min(start, g[0]), max(end, g[1])
            else:
                rest.append(g)
        rest.append([start, end])
        groups = rest
    return groups
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Each interval is compared with every group so far. |
| Space | **O(n)** | The list of groups. |

**What slows it down:** intervals arrive in any order, so each one might overlap **any** group. If they arrived sorted by start, only the **last** group could matter.

## 2. Optimal: sort by start, then one pass

**Idea.** Sort by start. Every group before the last one has already ended, with a gap after it, so a new interval can only overlap the **last** group.

1. Sort by start, and keep a result list, `merged`.
2. For each interval `cur`:
   - if `merged` is empty, or `cur` starts **after** the last group ends (`cur.start > last.end`), there's a gap: add `cur` as a new group
   - otherwise they overlap: **stretch** the last group's end to `max(last.end, cur.end)`

### Dry run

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

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | The sort; the merge pass is O(n). |
| Space | **O(n)** | The result, plus whatever the sort uses. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Absorb one at a time | O(n²) | O(n) | To state the overlap rule. |
| **Sort, then one pass** | **O(n log n)** | **O(n)** | The expected answer. |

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
