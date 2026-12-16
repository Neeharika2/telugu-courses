## The problem

`intervals` is **sorted by start** and its intervals **don't overlap**. Insert `newInterval`, merging where needed, so the result is still sorted and without overlaps.

> [!EXAMPLE]
> **Input:** intervals = [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], newInterval = [4, 8]
>
> **Output:** [[1, 2], [3, 10], [12, 16]] ([4, 8] overlaps [3, 5], [6, 7] and [8, 10])

> [!NOTE]
> Touching counts as overlapping here: [4, 8] and [8, 10] are merged.

## 1. Brute force: add it, then merge everything

**Idea.** Put the new interval at the end of the list. Now the question is exactly **Merge Intervals**: sort, then merge in one pass.

1. Append `newInterval`.
2. Sort by start.
3. For each interval: if it starts after the last merged one ends, add it; otherwise stretch the last one's end.

**On the example:** sorted: [1, 2], [3, 5], **[4, 8]**, [6, 7], [8, 10], [12, 16]. Merging: [1, 2] stays. [3, 5] grows to [3, 8] with [4, 8], contains [6, 7], and grows to [3, 10] with [8, 10]. [12, 16] stays.

```code
--- C++
vector<vector<int>> insert(vector<vector<int>>& intervals,
                           vector<int>& newInterval) {
    intervals.push_back(newInterval);
    sort(intervals.begin(), intervals.end());
    vector<vector<int>> merged;
    for (auto& cur : intervals) {
        if (merged.empty() || cur[0] > merged.back()[1]) merged.push_back(cur);
        else merged.back()[1] = max(merged.back()[1], cur[1]);
    }
    return merged;
}
--- Java
static int[][] insert(int[][] intervals, int[] newInterval) {
    int[][] all = Arrays.copyOf(intervals, intervals.length + 1);
    all[intervals.length] = newInterval;
    Arrays.sort(all, (a, b) -> Integer.compare(a[0], b[0]));
    List<int[]> merged = new ArrayList<>();
    for (int[] cur : all) {
        int[] last = merged.isEmpty() ? null : merged.get(merged.size() - 1);
        if (last == null || cur[0] > last[1]) merged.add(cur);
        else last[1] = Math.max(last[1], cur[1]);
    }
    return merged.toArray(new int[0][]);
}
--- Python
def insert(
    intervals: list[list[int]], new_interval: list[int]
) -> list[list[int]]:
    intervals.append(new_interval)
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
| Time | **O(n log n)** | The sort. |
| Space | **O(n)** | The result. |

**What slows it down:** the list was **already sorted**, and we sort all of it again to place a single interval.

## 2. Optimal: before, overlapping, after

**Idea.** Seen from the new interval, the sorted list has three parts, always in this order:

```boxes
title: newInterval = [4, 8]
[1, 2] = before : ends before 4 : copy as it is
[3, 5] [6, 7] [8, 10] = overlapping : start by 8, end from 4 on : absorb into one
[12, 16] = after : starts after 8 : copy as it is
```

1. **Before:** while an interval ends before the new one starts (`end < new.start`), copy it.
2. **Overlapping:** while an interval starts no later than the new one ends (`start <= new.end`), absorb it: `new.start = min(…)`, `new.end = max(…)`. Then add the grown interval **once**.
3. **After:** copy everything that's left.

### Dry run

```trace
title: newInterval = [4, 8]
lang: cpp
vector<vector<int>> out;
int i = 0, n = intervals.size();
int start = newInterval[0], end = newInterval[1];
while (i < n && intervals[i][1] < start) out.push_back(intervals[i++]);
while (i < n && intervals[i][0] <= end) {
    start = min(start, intervals[i][0]);
    end = max(end, intervals[i][1]);
    i++;
}
out.push_back({start, end});
while (i < n) out.push_back(intervals[i++]);
return out;
===
1 | intervals=[[1,2],[3,5],[6,7],[8,10],[12,16]] out=[] | The result starts empty.
3 | i=0@intervals start=4 end=8 | The new interval is [4, 8].
4 | out=[[1,2]] i=1@intervals | Part 1. [1, 2] ends at 2, before 4: copy it.
4 | | [3, 5] ends at 5, which isn't before 4: part 1 is over.
5 | | Part 2. [3, 5] starts at 3 <= 8: it overlaps.
6 | start=3 | min(4, 3) = 3.
7 | end=8 | max(8, 5) = 8. The new interval is now [3, 8].
5 | i=2@intervals | [6, 7] starts at 6 <= 8: it overlaps, but it's inside [3, 8], so nothing changes.
5 | i=3@intervals | [8, 10] starts at 8 <= 8: they touch, so it overlaps.
7 | end=10 | max(8, 10) = 10. The new interval is now [3, 10].
5 | i=4@intervals | [12, 16] starts at 12 > 10: part 2 is over.
10 | out=[[1,2],[3,10]] | Add the grown interval once.
11 | out=[[1,2],[3,10],[12,16]] -i | Part 3: copy the rest.
12 | | Return [[1, 2], [3, 10], [12, 16]].
```

```code
--- C++
vector<vector<int>> insert(vector<vector<int>>& intervals,
                           vector<int>& newInterval) {
    vector<vector<int>> out;
    int i = 0, n = intervals.size();
    int start = newInterval[0], end = newInterval[1];
    while (i < n && intervals[i][1] < start) out.push_back(intervals[i++]);
    while (i < n && intervals[i][0] <= end) {
        start = min(start, intervals[i][0]);
        end = max(end, intervals[i][1]);
        i++;
    }
    out.push_back({start, end});
    while (i < n) out.push_back(intervals[i++]);
    return out;
}
--- Java
static int[][] insert(int[][] intervals, int[] newInterval) {
    List<int[]> out = new ArrayList<>();
    int i = 0, n = intervals.length;
    int start = newInterval[0], end = newInterval[1];
    while (i < n && intervals[i][1] < start) out.add(intervals[i++]);
    while (i < n && intervals[i][0] <= end) {
        start = Math.min(start, intervals[i][0]);
        end = Math.max(end, intervals[i][1]);
        i++;
    }
    out.add(new int[]{start, end});
    while (i < n) out.add(intervals[i++]);
    return out.toArray(new int[0][]);
}
--- Python
def insert(
    intervals: list[list[int]], new_interval: list[int]
) -> list[list[int]]:
    out = []
    i, n = 0, len(intervals)
    start, end = new_interval
    while i < n and intervals[i][1] < start:
        out.append(intervals[i])
        i += 1
    while i < n and intervals[i][0] <= end:
        start = min(start, intervals[i][0])
        end = max(end, intervals[i][1])
        i += 1
    out.append([start, end])
    out.extend(intervals[i:])
    return out
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | `i` moves through the list once. |
| Space | **O(1)** extra | Plus the O(n) result. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Add, sort, merge | O(n log n) | O(1) | Quick if you've already written Merge Intervals. |
| **Three parts** | **O(n)** | **O(1)** | The expected answer: it uses the given order. |

## Important points

> [!TIP]
> The edge cases need no special code. If the list is empty, or the new interval goes first or last, one or two of the loops simply run zero times.

> [!INTERVIEW]
> "Can you place it with binary search?" You can **find** the spot in O(log n), but building the result still copies O(n) intervals, so the total stays O(n).

## Common mistakes

> [!MISTAKE]
> Adding the new interval **inside** the second loop. It must be added once, after everything overlapping has been absorbed.

> [!MISTAKE]
> Comparing with the **original** `newInterval[1]` in some places and the grown `end` in others. Keep one pair, `start` and `end`, and use it everywhere.

## Check yourself

```quiz
intervals = [[1, 3], [6, 9]], newInterval = [4, 5]. What's the result?
- [[1, 5], [6, 9]]
+ [[1, 3], [4, 5], [6, 9]]
- [[1, 9]]
> [1, 3] ends before 4, and [6, 9] starts after 5. Nothing overlaps, so the new interval goes in between.
```
