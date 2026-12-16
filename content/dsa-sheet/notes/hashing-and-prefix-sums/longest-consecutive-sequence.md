## The problem

Given an **unsorted** array, return the length of the longest run of **consecutive** numbers (like 1, 2, 3, 4) that can be formed from its values. Your solution must be **O(n)**.

> [!EXAMPLE]
> **Input:** nums = [100, 4, 200, 1, 3, 2]
>
> **Output:** 4 (the run 1, 2, 3, 4)

## 1. Brute force: count up from every number

**Idea.** For each number `x`, look for `x + 1`, then `x + 2`, and so on, searching the whole array each time. The longest chain found is the answer.

1. For each `x`, set `length = 1`.
2. While `x + length` is somewhere in the array (a linear search), `length++`.
3. Keep the biggest length.

```code
--- C++
bool linearSearch(vector<int>& nums, int target) {
    for (int x : nums)
        if (x == target) return true;
    return false;
}

int longestConsecutive(vector<int>& nums) {
    int best = 0;
    for (int x : nums) {
        int length = 1;
        while (linearSearch(nums, x + length)) length++;
        best = max(best, length);
    }
    return best;
}
--- Java
static boolean linearSearch(int[] nums, int target) {
    for (int x : nums)
        if (x == target) return true;
    return false;
}

static int longestConsecutive(int[] nums) {
    int best = 0;
    for (int x : nums) {
        int length = 1;
        while (linearSearch(nums, x + length)) length++;
        best = Math.max(best, length);
    }
    return best;
}
--- Python
def longest_consecutive(nums: list[int]) -> int:
    best = 0
    for x in nums:
        length = 1
        while (x + length) in nums:   # a linear search through the list
            length += 1
        best = max(best, length)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n³)** worst case | n starting numbers × a run up to n long × an O(n) search per step. |
| Space | **O(1)** | A few counters. |

**What slows it down:** two things. Every search walks the whole array, and the same run is counted again from each of its members.

## 2. Better: sort, then scan

**Idea.** After sorting, a consecutive run sits **side by side**: each value is one more than the one before it.

1. Sort the array.
2. Walk it with a `length` counter:
   - same value as before (a duplicate) → skip it; the run neither grows nor breaks;
   - one more than before → `length++`;
   - anything else → a new run starts: `length = 1`.
3. Keep the biggest length.

```code
--- C++
int longestConsecutive(vector<int>& nums) {
    if (nums.empty()) return 0;
    sort(nums.begin(), nums.end());
    int best = 1, length = 1;
    for (int i = 1; i < (int)nums.size(); i++) {
        if (nums[i] == nums[i - 1]) continue;
        if (nums[i] == nums[i - 1] + 1) length++;
        else length = 1;
        best = max(best, length);
    }
    return best;
}
--- Java
static int longestConsecutive(int[] nums) {
    if (nums.length == 0) return 0;
    Arrays.sort(nums);
    int best = 1, length = 1;
    for (int i = 1; i < nums.length; i++) {
        if (nums[i] == nums[i - 1]) continue;
        if (nums[i] == nums[i - 1] + 1) length++;
        else length = 1;
        best = Math.max(best, length);
    }
    return best;
}
--- Python
def longest_consecutive(nums: list[int]) -> int:
    if not nums:
        return 0
    nums = sorted(nums)
    best = length = 1
    for i in range(1, len(nums)):
        if nums[i] == nums[i - 1]:
            continue
        if nums[i] == nums[i - 1] + 1:
            length += 1
        else:
            length = 1
        best = max(best, length)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | The sort; the scan is O(n). |
| Space | **O(1)** extra | C++ and Java sort in place. |

**What slows it down:** the question asks for **O(n)**, and comparison sorting can't go below O(n log n).

## 3. Optimal: a hash set, counting only from run starts

**Idea.** Put every value in a hash set, so "is v present?" is O(1). Then, for a value `x`:

- if `x − 1` is in the set, `x` is **in the middle** of some run. Skip it: the run will be counted from its start;
- if `x − 1` is **not** in the set, `x` **starts** a run. Count upwards: x + 1, x + 2, … while they're in the set.

> [!IMPORTANT]
> Counting only from starts is what makes this O(n). Every value is stepped over at most **twice**: once in the outer loop, and once while counting up from the start of its own run.

### Dry run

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

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Each value is visited at most twice. |
| Space | **O(n)** | The set. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Count up with linear search | O(n³) | O(1) | To state the idea. |
| Sort + scan | O(n log n) | O(1) | Fine when O(n) isn't required. |
| **Set + run starts** | **O(n)** | O(n) | The expected answer. |

## Important points

> [!TIP]
> Duplicates are harmless: the set keeps one copy, and a run counts **distinct** values. [1, 2, 2, 3] has a longest run of 3.

> [!INTERVIEW]
> The follow-up is often "why is this O(n) when there's a while loop inside a for loop?". Answer with the run-starts argument: each value is stepped over at most twice in total.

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
