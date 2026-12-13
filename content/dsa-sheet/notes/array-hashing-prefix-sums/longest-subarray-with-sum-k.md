## The problem

Return the **length of the longest** subarray of `arr` whose sum is **exactly k**. The numbers can be negative. Return 0 if there is none.

> [!EXAMPLE]
> **Input:** arr = [10, 5, 2, 7, 1, -10], k = 15
>
> **Output:** 6 (the whole array: 10 + 5 + 2 + 7 + 1 − 10 = 15)

## How to think about it

This is the same picture as Subarray Sum Equals K: a subarray ending at index `i` has sum k when an **earlier** prefix sum equals `sum − k`. The difference is **what you store**:

- Counting subarrays → store **how many times** each prefix sum appeared.
- **Longest** subarray → store the **first index** where each prefix sum appeared. The earliest start gives the longest subarray.

Step by step, for each index `i`:

1. Add `arr[i]` to the running `sum`.
2. If `sum == k`, the subarray from index 0 to i works: length `i + 1`.
3. If `sum − k` was seen at index `j`, then `arr[j + 1..i]` sums to k: length `i − j`.
4. Store `sum → i` **only if `sum` is new**. Keeping the first index keeps future subarrays as long as possible.

## Dry run

```trace
title: arr = [10, 5, 2, 7, 1, -10], k = 15
lang: cpp
unordered_map<long long, int> first;   // prefix sum -> first index
long long sum = 0;
int best = 0;
for (int i = 0; i < n; i++) {
    sum += arr[i];
    if (sum == k) best = i + 1;
    if (first.count(sum - k)) best = max(best, i - first[sum - k]);
    if (!first.count(sum)) first[sum] = i;
}
===
1 | arr=[10,5,2,7,1,-10] k=15 first={} |
2 | sum=0 |
3 | best=0 |
4 | i=0@arr |
5 | sum=10 |
9 | first={10:0} | sum − k = −5 was never seen. Store 10 at index 0.
4 | i=1@arr |
5 | sum=15 |
6 | best=2 | sum == k: indexes 0..1 work, length 2.
9 | first={10:0,15:1} |
4 | i=2@arr |
5 | sum=17 |
9 | first={10:0,15:1,17:2} | 17 − 15 = 2 was never seen.
4 | i=3@arr |
5 | sum=24 |
9 | first={10:0,15:1,17:2,24:3} | 24 − 15 = 9 was never seen.
4 | i=4@arr |
5 | sum=25 |
8 | best=4 | 25 − 15 = 10 was first seen at index 0, so indexes 1..4 (5 + 2 + 7 + 1) sum to 15: length 4.
9 | first={10:0,15:1,17:2,24:3,25:4} |
4 | i=5@arr |
5 | sum=15 |
6 | best=6 | sum == k again: the whole array, length 6.
9 | | 15 is already in the map at index 1. Keep the first index.
4 | -i | The answer is 6.
```

## Code

```code
--- C++
int longestSubarray(vector<int>& arr, int k) {
    unordered_map<long long, int> first;   // prefix sum -> first index
    long long sum = 0;
    int best = 0;
    for (int i = 0; i < (int)arr.size(); i++) {
        sum += arr[i];
        if (sum == k) best = i + 1;
        auto it = first.find(sum - k);
        if (it != first.end()) best = max(best, i - it->second);
        if (!first.count(sum)) first[sum] = i;
    }
    return best;
}
--- Java
static int longestSubarray(int[] arr, int k) {
    HashMap<Long, Integer> first = new HashMap<>();   // prefix sum -> first index
    long sum = 0;
    int best = 0;
    for (int i = 0; i < arr.length; i++) {
        sum += arr[i];
        if (sum == k) best = i + 1;
        Integer j = first.get(sum - k);
        if (j != null) best = Math.max(best, i - j);
        first.putIfAbsent(sum, i);
    }
    return best;
}
--- Python
def longest_subarray(arr: list[int], k: int) -> int:
    first = {}   # prefix sum -> first index
    total = best = 0
    for i, x in enumerate(arr):
        total += x
        if total == k:
            best = i + 1
        if total - k in first:
            best = max(best, i - first[total - k])
        first.setdefault(total, i)
    return best
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** on average |
| Space | **O(n)** for the map |

## Important points

> [!TIP]
> If the array has **only positive numbers** (or non-negative), a **sliding window** with two pointers solves it in O(n) time and **O(1)** space: grow the window on the right, and shrink it from the left while the sum is too big. That's covered in the Two Pointers and Sliding Window step.

> [!NOTE]
> `best = i + 1` when `sum == k` is safe without `max`: `i + 1` is the longest possible subarray ending at i, so it can only be at least as long as any earlier answer.

## Common mistakes

> [!MISTAKE]
> Overwriting the map entry when a prefix sum repeats. The **later** index gives **shorter** subarrays. For arr = [2, 0, 0, 3] and k = 3, the prefix sum 2 appears at indexes 0, 1 and 2. Keeping index 0 finds [0, 0, 3] (length 3); keeping index 2 would only find [3] (length 1).

## Check yourself

```quiz
For arr = [1, 2, 3] and k = 3, what does the function return?
- 1
+ 2
- 3
> [1, 2] (length 2) and [3] (length 1) both sum to 3. The longest has length 2.
```
