## The problem

Given an integer array `nums` and an integer `k`, return the number of **subarrays** (contiguous, non-empty) that contain **exactly `k` different integers**.

> [!EXAMPLE]
> **Input:** nums = [1, 2, 1, 2, 3], k = 2
>
> **Output:** 7
>
> The 7 subarrays: [1, 2], [2, 1], [1, 2], [2, 3], [1, 2, 1], [2, 1, 2], [1, 2, 1, 2].

## Why one window isn't enough

A sliding window works when "valid" behaves nicely: once a window is too big, every bigger window is too. "**At most** k different" behaves like that. "**Exactly** k" doesn't.

Look at the subarrays that **end at index 3** in [1, 2, 1, 2, 3] with k = 2: [1, 2, 1, 2], [2, 1, 2] and [1, 2] all have exactly 2 different values, but [2] has only 1. Exactly-k subarrays ending at one place form a **range of starts**, not a single window, so one `left` pointer can't count them. The optimal approach gets around this with a subtraction.

## 1. Brute force: grow from every start

**Idea.** For every start `i`, walk right with a set of the values seen. Every time the set has exactly k values, that subarray counts. Once it has more than k, no longer subarray from `i` can go back down: stop.

1. For every start `i`: empty set `seen`.
2. For `j` from `i`: add `nums[j]` to `seen`.
3. If `seen` has more than k values, stop this start. If it has exactly k, `total++`.

**On the example** (k = 2):

- start 0: [1] (1 value), [1, 2] ✓, [1, 2, 1] ✓, [1, 2, 1, 2] ✓, then 3 makes 3 values: stop → **3**
- start 1: [2], [2, 1] ✓, [2, 1, 2] ✓, then 3: stop → **2**
- start 2: [1], [1, 2] ✓, then 3: stop → **1**
- start 3: [2], [2, 3] ✓ → **1**
- start 4: [3] → 0
- Total 3 + 2 + 1 + 1 = **7**.

```code
--- C++
int subarraysWithKDistinct(vector<int>& nums, int k) {
    int n = nums.size(), total = 0;
    for (int i = 0; i < n; i++) {
        unordered_set<int> seen;
        for (int j = i; j < n; j++) {
            seen.insert(nums[j]);
            if ((int)seen.size() > k) break;
            if ((int)seen.size() == k) total++;
        }
    }
    return total;
}
--- Java
static int subarraysWithKDistinct(int[] nums, int k) {
    int n = nums.length, total = 0;
    for (int i = 0; i < n; i++) {
        Set<Integer> seen = new HashSet<>();
        for (int j = i; j < n; j++) {
            seen.add(nums[j]);
            if (seen.size() > k) break;
            if (seen.size() == k) total++;
        }
    }
    return total;
}
--- Python
def subarrays_with_k_distinct(nums: list[int], k: int) -> int:
    n, total = len(nums), 0
    for i in range(n):
        seen = set()
        for j in range(i, n):
            seen.add(nums[j])
            if len(seen) > k:
                break
            if len(seen) == k:
                total += 1
    return total
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every start can walk to the end. |
| Space | **O(k)** | The set holds at most k + 1 values. |

**What slows it down:** each start walks over the same numbers again. There's no useful middle step: the trick below makes it linear in one go.

## 2. Optimal: exactly(k) = atMost(k) − atMost(k − 1)

**Idea.** Counting "**at most** k different" is easy with a sliding window. And:

```boxes
title: The subtraction
atMost(k) = subarrays with 0..k different : easy : one sliding window
atMost(k − 1) = subarrays with 0..k − 1 different : easy : the same window with k − 1
exactly(k) = atMost(k) − atMost(k − 1) : answer : removes everything with fewer than k
```

**How `atMost(k)` counts.** Keep a window `[left, right]` with at most k different values, using a count map (value → how many in the window):

1. `right` adds `nums[right]` to the map.
2. While the map has more than k keys: lower `nums[left]`'s count, erase it at 0, `left++`.
3. Now **every** subarray that ends at `right` and starts anywhere in `left..right` has at most k values. That's `right − left + 1` subarrays: add them to `total`.

> [!IMPORTANT]
> Step 3 is the heart of it. If the window `[left, right]` has at most k different values, so does every piece of it that ends at `right`: [left..right], [left + 1..right], …, [right..right]. Counting them all at once is what makes this O(n).

### Dry run

```trace
title: atMost(nums = [1, 2, 1, 2, 3], k = 2)
lang: cpp
int atMost(vector<int>& nums, int k) {
    unordered_map<int, int> count;
    int left = 0, total = 0;
    for (int right = 0; right < (int)nums.size(); right++) {
        count[nums[right]]++;
        while ((int)count.size() > k) {
            if (--count[nums[left]] == 0) count.erase(nums[left]);
            left++;
        }
        total += right - left + 1;
    }
    return total;
}
===
1 | nums=[1,2,1,2,3] k=2 |
3 | left=0@nums total=0 | count={}
4 | right=0@nums |
5 | count={1:1} |
10 | total=1 | Ends at 0: [1]. +1.
4 | right=1@nums |
5 | count={1:1,_2:1} | 2 different: fine.
10 | total=3 | Ends at 1: [1, 2], [2]. +2.
4 | right=2@nums |
5 | count={1:2,_2:1} |
10 | total=6 | Ends at 2: [1, 2, 1], [2, 1], [1]. +3.
4 | right=3@nums |
5 | count={1:2,_2:2} |
10 | total=10 | Ends at 3: four subarrays. +4.
4 | right=4@nums |
5 | count={1:2,_2:2,_3:1} | 3 different: too many.
7 | count={1:1,_2:2,_3:1} | Remove nums[0] = 1.
8 | left=1@nums | Still 3 keys.
7 | count={1:1,_2:1,_3:1} | Remove nums[1] = 2.
8 | left=2@nums | Still 3 keys.
7 | count={2:1,_3:1} | Remove nums[2] = 1: its count hits 0, erase it.
8 | left=3@nums | 2 keys: the loop stops.
10 | total=12 | Ends at 4: [2, 3], [3]. +2.
12 | ret | atMost(2) = 12. The same window with k = 1 gives atMost(1) = 5 (the five single-value pieces). Answer: 12 − 5 = 7.
```

```code
--- C++
int atMost(vector<int>& nums, int k) {
    unordered_map<int, int> count;
    int left = 0, total = 0;
    for (int right = 0; right < (int)nums.size(); right++) {
        count[nums[right]]++;
        while ((int)count.size() > k) {
            if (--count[nums[left]] == 0) count.erase(nums[left]);
            left++;
        }
        total += right - left + 1;
    }
    return total;
}

int subarraysWithKDistinct(vector<int>& nums, int k) {
    return atMost(nums, k) - atMost(nums, k - 1);
}
--- Java
static int atMost(int[] nums, int k) {
    Map<Integer, Integer> count = new HashMap<>();
    int left = 0, total = 0;
    for (int right = 0; right < nums.length; right++) {
        count.merge(nums[right], 1, Integer::sum);
        while (count.size() > k) {
            int x = nums[left];
            if (count.merge(x, -1, Integer::sum) == 0) count.remove(x);
            left++;
        }
        total += right - left + 1;
    }
    return total;
}

static int subarraysWithKDistinct(int[] nums, int k) {
    return atMost(nums, k) - atMost(nums, k - 1);
}
--- Python
def at_most(nums: list[int], k: int) -> int:
    count = {}
    left = total = 0
    for right, x in enumerate(nums):
        count[x] = count.get(x, 0) + 1
        while len(count) > k:
            y = nums[left]
            count[y] -= 1
            if count[y] == 0:
                del count[y]
            left += 1
        total += right - left + 1
    return total

def subarrays_with_k_distinct(nums: list[int], k: int) -> int:
    return at_most(nums, k) - at_most(nums, k - 1)
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Two windows; in each, `left` and `right` only move forward. |
| Space | **O(k)** | The map holds at most k + 1 keys. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Grow from every start | O(n²) | O(k) | To state the idea. |
| **atMost(k) − atMost(k − 1)** | **O(n)** | **O(k)** | The expected answer. |

## Important points

> [!TIP]
> "**Exactly k = at most k − at most (k − 1)**" works for many counting problems: subarrays with exactly k odd numbers (LC 1248), binary subarrays with sum k (LC 930), and more. Whenever "at most" has a simple window, "exactly" is one subtraction away.

> [!INTERVIEW]
> Be ready to explain why `total += right − left + 1` and not `total += 1`. The window counts **all** valid subarrays ending at `right`, not just the longest one.

## Common mistakes

> [!MISTAKE]
> Trying a single window that counts only when the map has exactly k keys. It misses subarrays that start later inside the same window (like [2, 1, 2] and [1, 2] ending at index 3).

> [!MISTAKE]
> Forgetting to **erase** a key whose count reaches 0. The map size is the number of different values, so a 0-count key makes the window look like it has more values than it does.

## Check yourself

```quiz
nums = [1, 1, 1], k = 1. What are atMost(1), atMost(0) and the answer?
+ 6, 0, 6
- 3, 0, 3
- 6, 3, 3
> Every subarray has 1 value: there are 3 + 2 + 1 = 6. With k = 0 the window must be empty, so atMost(0) = 0.
```

```quiz
In atMost, the window is [left, right] = [2, 5]. How many subarrays does this step add?
- 1
+ 4
- 6
> The subarrays ending at 5 that start at 2, 3, 4 or 5: right − left + 1 = 4.
```
