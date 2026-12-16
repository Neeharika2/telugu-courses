## The problem

`nums` contains only 0s and 1s. Return the length of the **longest contiguous subarray with an equal number of 0s and 1s**.

> [!EXAMPLE]
> **Input:** nums = [0, 1, 1, 0, 1, 1, 1, 0]
>
> **Output:** 4 (the subarray [0, 1, 1, 0] at indexes 0–3)

## 1. Brute force: count 0s and 1s in every subarray

**Idea.** For every start `i`, extend the end `j` one step at a time, counting 0s and 1s as you go. Whenever the counts are equal, the subarray `i..j` is balanced.

1. For each start `i`, set `zeros = ones = 0`.
2. Move `j` from `i` to the end, adding `nums[j]` to the right counter.
3. If `zeros == ones`, update the best length with `j − i + 1`.

```code
--- C++
int findMaxLength(vector<int>& nums) {
    int n = nums.size(), best = 0;
    for (int i = 0; i < n; i++) {
        int zeros = 0, ones = 0;
        for (int j = i; j < n; j++) {
            if (nums[j] == 0) zeros++;
            else ones++;
            if (zeros == ones) best = max(best, j - i + 1);
        }
    }
    return best;
}
--- Java
static int findMaxLength(int[] nums) {
    int n = nums.length, best = 0;
    for (int i = 0; i < n; i++) {
        int zeros = 0, ones = 0;
        for (int j = i; j < n; j++) {
            if (nums[j] == 0) zeros++;
            else ones++;
            if (zeros == ones) best = Math.max(best, j - i + 1);
        }
    }
    return best;
}
--- Python
def find_max_length(nums: list[int]) -> int:
    n, best = len(nums), 0
    for i in range(n):
        zeros = ones = 0
        for j in range(i, n):
            if nums[j] == 0:
                zeros += 1
            else:
                ones += 1
            if zeros == ones:
                best = max(best, j - i + 1)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every (start, end) pair. |
| Space | **O(1)** | Two counters. |

**What slows it down:** it checks all n² subarrays. There's no useful middle step here (sorting would destroy the order that subarrays depend on), so the next step is straight to the optimal.

## 2. Optimal: prefix sums of +1 / −1 and a first-index map

**Idea.** Turn "equal counts" into "sum is 0". Count every 0 as **−1** and every 1 as **+1**. Then a subarray has as many 0s as 1s exactly when its sum is **0**.

Now use prefix sums: if the running sum has the **same value** at two indexes `j < i`, everything between them adds up to 0, so `nums[j + 1..i]` is balanced and has length `i − j`.

```boxes
title: Running sum for [0, 1, 1, 0]
before index 0 = 0 : the empty prefix
after index 0 (a 0) = −1
after index 1 (a 1) = 0 : same as before index 0, so [0, 1] is balanced
after index 2 (a 1) = 1
after index 3 (a 0) = 0 : same again, so [0, 1, 1, 0] is balanced: length 4
```

For the **longest** such subarray, `j` should be as far left as possible: remember only the **first** index where each sum appeared.

1. `first = {0: −1}`: sum 0 "happens" before index 0.
2. For each index, add +1 or −1 to `sum`.
3. If `sum` was seen before at `first[sum]`, a balanced subarray of length `i − first[sum]` ends here.
4. Otherwise record `first[sum] = i`. **Never** overwrite an existing entry.

### Dry run

```trace
title: nums = [0, 1, 1, 0, 1, 1, 1, 0]
lang: cpp
unordered_map<int, int> first;
first[0] = -1;
int sum = 0, best = 0;
for (int i = 0; i < n; i++) {
    sum += nums[i] == 1 ? 1 : -1;
    if (first.count(sum)) best = max(best, i - first[sum]);
    else first[sum] = i;
}
===
1 | nums=[0,1,1,0,1,1,1,0] |
2 | first={0:-1} | Sum 0 before anything: index −1.
3 | sum=0 best=0 |
4 | i=0@nums |
5 | sum=-1 | A 0 counts −1.
7 | first={0:-1,_-1:0} | First time sum is −1.
4 | i=1@nums |
5 | sum=0 |
6 | best=2 | Sum 0 was first seen at −1: indexes 0..1 are balanced, length 1 − (−1) = 2.
4 | i=2@nums |
5 | sum=1 |
7 | first={0:-1,_-1:0,_1:2} |
4 | i=3@nums |
5 | sum=0 |
6 | best=4 | Sum 0 again, first at −1: indexes 0..3, length 4.
4 | i=4@nums |
5 | sum=1 |
6 | | Sum 1 was first at 2: length 4 − 2 = 2. Not better.
4 | i=5@nums |
5 | sum=2 |
7 | first={0:-1,_-1:0,_1:2,_2:5} |
4 | i=6@nums |
5 | sum=3 |
7 | first={0:-1,_-1:0,_1:2,_2:5,_3:6} |
4 | i=7@nums |
5 | sum=2 |
6 | | Sum 2 was first at 5: length 2. best stays 4.
4 | -i | The answer is 4.
```

```code
--- C++
int findMaxLength(vector<int>& nums) {
    unordered_map<int, int> first;
    first[0] = -1;
    int sum = 0, best = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        sum += nums[i] == 1 ? 1 : -1;
        if (first.count(sum)) best = max(best, i - first[sum]);
        else first[sum] = i;
    }
    return best;
}
--- Java
static int findMaxLength(int[] nums) {
    Map<Integer, Integer> first = new HashMap<>();
    first.put(0, -1);
    int sum = 0, best = 0;
    for (int i = 0; i < nums.length; i++) {
        sum += nums[i] == 1 ? 1 : -1;
        if (first.containsKey(sum)) best = Math.max(best, i - first.get(sum));
        else first.put(sum, i);
    }
    return best;
}
--- Python
def find_max_length(nums: list[int]) -> int:
    first = {0: -1}
    total = best = 0
    for i, x in enumerate(nums):
        total += 1 if x == 1 else -1
        if total in first:
            best = max(best, i - first[total])
        else:
            first[total] = i
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass. |
| Space | **O(n)** | Up to 2n + 1 different sums in the map. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Count every subarray | O(n²) | O(1) | To state the idea. |
| **±1 prefix sums + first-index map** | **O(n)** | O(n) | The expected answer. |

## Important points

> [!TIP]
> "Equal number of A and B" → count A as +1, B as −1, and look for a **zero sum**. The same trick works for "longest well-performing interval" (LC 1124) and similar questions.

## Common mistakes

> [!MISTAKE]
> Updating `first[sum] = i` every time. That keeps the **latest** index and shortens every later answer: with [0, 1, 1, 0] you'd get 2 instead of 4.

> [!MISTAKE]
> Leaving out `first[0] = −1`. Balanced subarrays that start at index 0 would be missed.

## Check yourself

```quiz
What is the answer for [1, 1, 1, 0]?
- 4
+ 2
- 0
> Sums: 1, 2, 3, 2. Sum 2 first appeared at index 1, again at 3: length 2, the subarray [1, 0].
```
