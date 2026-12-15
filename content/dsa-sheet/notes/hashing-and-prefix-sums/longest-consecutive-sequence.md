## The problem

Given an **unsorted** array, return the length of the longest run of **consecutive** numbers (like 1, 2, 3, 4) that can be formed from its values. Your solution must be **O(n)**.

> [!EXAMPLE]
> **Input:** nums = [100, 4, 200, 1, 3, 2]
>
> **Output:** 4 (the run 1, 2, 3, 4)

## How to think about it

**Sort first:** after sorting, a run is a stretch where each value is one more than the previous. That's O(n log n), which the question rules out.

**Use a set, and count each run only once.** Put every value in a hash set, so "is v present?" is O(1). Then, for a value `x`:

- if `x − 1` is in the set, `x` is **in the middle** of some run. Skip it: the run will be counted from its start;
- if `x − 1` is **not** in the set, `x` **starts** a run. Count upwards: x + 1, x + 2, … while they're in the set.

> [!IMPORTANT]
> Counting only from starts is what makes this O(n). Every value is stepped over at most **twice**: once in the outer loop, and once while counting up from the start of its own run.

## Dry run

```trace
title: nums = [100, 4, 200, 1, 3, 2]
lang: cpp
unordered_set<int> seen(nums.begin(), nums.end());
int best = 0;
for (int x : seen) {
    if (seen.count(x - 1)) continue;
    int length = 1;
    while (seen.count(x + length)) length++;
    best = max(best, length);
}
===
1 | seen={100,4,200,1,3,2} | All values go into a set. (A set has no order; the trace visits them in the input's order.)
2 | best=0 |
3 | x=100 |
4 | | Is 99 in the set? No: 100 starts a run.
5 | length=1 |
6 | | Is 101 in the set? No: the run is just [100].
7 | best=1 |
3 | x=4 -length |
4 | | Is 3 in the set? Yes: 4 is inside a run. Skip it.
3 | x=200 |
4 | | Is 199 in the set? No: a start.
5 | length=1 |
6 | | 201 is missing.
7 | | best stays 1.
3 | x=1 -length |
4 | | Is 0 in the set? No: 1 starts a run.
5 | length=1 |
6 | length=2 | 2 is there.
6 | length=3 | 3 is there.
6 | length=4 | 4 is there. 5 is not: stop.
7 | best=4 | The run 1, 2, 3, 4.
3 | x=3 -length | 2 is in the set: skip.
3 | x=2 | 1 is in the set: skip.
3 | -x | Done: the answer is 4.
```

## Code

```code
--- C++
int longestConsecutive(vector<int>& nums) {
    unordered_set<int> seen(nums.begin(), nums.end());
    int best = 0;
    for (int x : seen) {
        if (seen.count(x - 1)) continue;   // not the start of a run
        int length = 1;
        while (seen.count(x + length)) length++;
        best = max(best, length);
    }
    return best;
}
--- Java
static int longestConsecutive(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    for (int x : nums) seen.add(x);
    int best = 0;
    for (int x : seen) {
        if (seen.contains(x - 1)) continue;   // not the start of a run
        int length = 1;
        while (seen.contains(x + length)) length++;
        best = Math.max(best, length);
    }
    return best;
}
--- Python
def longest_consecutive(nums: list[int]) -> int:
    seen = set(nums)
    best = 0
    for x in seen:
        if x - 1 in seen:
            continue  # not the start of a run
        length = 1
        while x + length in seen:
            length += 1
        best = max(best, length)
    return best
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Each value is visited once by the outer loop and at most once by a count-up. |
| Space | **O(n)** | The set. |

## Important points

> [!TIP]
> Duplicates are harmless: the set keeps one copy, and a run counts **distinct** values. [1, 2, 2, 3] has a longest run of 3.

> [!INTERVIEW]
> Mention the sorting solution first (O(n log n), O(1) extra space if you may sort in place), then the set solution for O(n). That trade-off is the discussion the interviewer wants.

## Common mistakes

> [!MISTAKE]
> Looping over `nums` instead of the set. With many copies of a run's start, like [1, 1, 1, …, 2, 3, …], each copy counts the whole run again, and the time becomes O(n²). Loop over the set.

> [!MISTAKE]
> Counting from **every** value, not only from starts. That's also O(n²) on an input like [1, 2, 3, …, n].

## Check yourself

```quiz
For [9, 1, 4, 7, 3, 2, 8, 6], which values start a run?
- 1, 2 and 3
+ 1 and 6
- 9 and 4
> 0 and 5 are missing, so 1 and 6 start runs: 1, 2, 3, 4 (length 4) and 6, 7, 8, 9 (length 4).
```
