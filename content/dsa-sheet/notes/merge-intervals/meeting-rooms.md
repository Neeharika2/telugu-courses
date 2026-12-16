## The problem

Each interval `[start, end]` is a meeting. Return `true` if one person can attend **all** of them, meaning no two meetings overlap.

> [!EXAMPLE]
> **Input:** intervals = [[13, 15], [8, 9], [9, 11], [10, 12]]
>
> **Output:** false ([9, 11] and [10, 12] overlap)

> [!NOTE]
> Meetings that only **touch** are fine: you can finish one at 9 and start the next at 9.

## 1. Brute force: compare every pair

**Idea.** Check each pair of meetings for an overlap. Two meetings `a` and `b` overlap when **each one starts before the other ends**: `a.start < b.end` and `b.start < a.end`.

1. For every pair (i, j) with i < j, test the overlap condition.
2. If any pair overlaps, return `false`. If none does, return `true`.

**On the example:** [13, 15] overlaps nothing. [8, 9] and [9, 11]: 8 < 11 but 9 < 9 is false, so no overlap. [8, 9] and [10, 12]: no. **[9, 11] and [10, 12]**: 9 < 12 and 10 < 11 → overlap, return `false`.

```code
--- C++
bool canAttendMeetings(vector<vector<int>>& intervals) {
    int n = intervals.size();
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) {
            auto& a = intervals[i];
            auto& b = intervals[j];
            if (a[0] < b[1] && b[0] < a[1]) return false;
        }
    return true;
}
--- Java
static boolean canAttendMeetings(int[][] intervals) {
    int n = intervals.length;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) {
            int[] a = intervals[i], b = intervals[j];
            if (a[0] < b[1] && b[0] < a[1]) return false;
        }
    return true;
}
--- Python
def can_attend_meetings(intervals: list[list[int]]) -> bool:
    n = len(intervals)
    for i in range(n):
        for j in range(i + 1, n):
            a, b = intervals[i], intervals[j]
            if a[0] < b[1] and b[0] < a[1]:
                return False
    return True
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | About n² / 2 pairs. |
| Space | **O(1)** | Nothing stored. |

**What slows it down:** it compares meetings that are far apart in the day, like 8:00 and 13:00. In a calendar sorted by time you'd only look at the **next** meeting.

## 2. Optimal: sort by start, check neighbours

**Idea.** Sort by start time. If any two meetings overlap, then some two **neighbours** in this order overlap as well. So n − 1 checks are enough.

> [!IMPORTANT]
> **Why neighbours are enough:** suppose every meeting ends before the next one starts. Then the ends and starts only move forward in time, so a meeting can't reach the one after next either.

1. Sort the meetings by start.
2. For each meeting from the second on: if it starts **before the previous one ends**, return `false`.
3. If no neighbours clash, return `true`.

### Dry run

```trace
title: intervals = [[13,15],[8,9],[9,11],[10,12]]
lang: cpp
sort(intervals.begin(), intervals.end());
for (int i = 1; i < (int)intervals.size(); i++)
    if (intervals[i][0] < intervals[i - 1][1]) return false;
return true;
===
1 | intervals=[[8,9],[9,11],[10,12],[13,15]] | Sorted by start, like a calendar.
2 | i=1@intervals | Compare [9, 11] with the one before it, [8, 9].
3 | | Does 9 come before 9? No: they only touch. Fine.
2 | i=2@intervals | Compare [10, 12] with [9, 11].
3 | | 10 < 11: it starts before the previous one ends. Return false.
```

```code
--- C++
bool canAttendMeetings(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    for (int i = 1; i < (int)intervals.size(); i++)
        if (intervals[i][0] < intervals[i - 1][1]) return false;
    return true;
}
--- Java
static boolean canAttendMeetings(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
    for (int i = 1; i < intervals.length; i++)
        if (intervals[i][0] < intervals[i - 1][1]) return false;
    return true;
}
--- Python
def can_attend_meetings(intervals: list[list[int]]) -> bool:
    intervals.sort(key=lambda iv: iv[0])
    for i in range(1, len(intervals)):
        if intervals[i][0] < intervals[i - 1][1]:
            return False
    return True
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | The sort. The check afterwards is O(n). |
| Space | **O(1)** extra | Apart from what the sort uses. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every pair | O(n²) | O(1) | To state the overlap condition. |
| **Sort, check neighbours** | **O(n log n)** | **O(1)** | The expected answer. |

## Important points

> [!INTERVIEW]
> The usual next question is "**how many rooms** do you need?" That's **Minimum Platforms / Meeting Rooms II**, later in this pattern. Here the answer is only yes or no.

## Common mistakes

> [!MISTAKE]
> Writing `<=` instead of `<`. Then [8, 9] and [9, 11] count as a clash, but they only touch.

> [!MISTAKE]
> In Java, comparing with `a[0] - b[0]`. It can overflow for very large or negative times. `Integer.compare` is always safe.

## Check yourself

```quiz
Can one person attend [[5, 8], [1, 3], [3, 5]]?
+ Yes
- No
> Sorted: [1, 3], [3, 5], [5, 8]. Each one starts exactly when the previous one ends, which is allowed.
```
