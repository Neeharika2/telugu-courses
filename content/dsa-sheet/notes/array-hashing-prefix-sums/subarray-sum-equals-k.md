## The problem

Return **how many** subarrays (contiguous, non-empty) of `nums` have a sum **equal to k**. The numbers can be negative.

> [!EXAMPLE]
> **Input:** nums = [1, 2, 3], k = 3
>
> **Output:** 2 (the subarrays [1, 2] and [3])

## How to think about it

**Brute force:** for every start index, extend the end one step at a time, keeping a running sum. That's **O(n²)**.

**Prefix sums turn "subarray sum" into "difference of two prefix sums".** Let `sum` be the running total up to the current index. A subarray **ending here** has sum k exactly when the total **before it started** was `sum − k`:

```boxes
title: A subarray ending at the current index
running total now = sum : everything up to here
total before the subarray = sum − k : an earlier prefix sum
the subarray = k : the difference
```

So the question at each index becomes: "**how many earlier prefix sums equal `sum − k`?**" Each one is the start of a different subarray that works. Keep a hash map **prefix sum → how many times it has appeared**:

1. Start with `count = {0: 1}`: the empty prefix (sum 0, before index 0). It lets a subarray that **starts at index 0** be counted.
2. For each `x`: add it to `sum`.
3. Add `count[sum − k]` to the answer (0 if it's not there).
4. Record the current `sum` in the map: `count[sum]++`.

> [!NOTE]
> Why sliding windows don't work here: with **negative** numbers, making the window longer can make the sum smaller, so you can't decide which end to move. Prefix sums don't care about signs.

## Dry run

```trace
title: nums = [1, 2, 3], k = 3
lang: cpp
unordered_map<int, int> count;   // prefix sum -> times seen
count[0] = 1;
int sum = 0, answer = 0;
for (int x : nums) {
    sum += x;
    if (count.count(sum - k)) answer += count[sum - k];
    count[sum]++;
}
===
1 | nums=[1,2,3] k=3 count={} |
2 | count={0:1} | The empty prefix: sum 0, seen once.
3 | sum=0 answer=0 |
4 | x=1 |
5 | sum=1 |
6 | | Need an earlier prefix of 1 − 3 = −2. None.
7 | count={0:1,1:1} |
4 | x=2 |
5 | sum=3 |
6 | answer=1 | Need 3 − 3 = 0: seen once. That's the subarray [1, 2] (from the start).
7 | count={0:1,1:1,3:1} |
4 | x=3 |
5 | sum=6 |
6 | answer=2 | Need 6 − 3 = 3: seen once (after [1, 2]). That's the subarray [3].
7 | count={0:1,1:1,3:1,6:1} |
4 | -x | The answer is 2.
```

## Code

```code
--- C++
int subarraySum(vector<int>& nums, int k) {
    unordered_map<int, int> count;   // prefix sum -> times seen
    count[0] = 1;
    int sum = 0, answer = 0;
    for (int x : nums) {
        sum += x;
        auto it = count.find(sum - k);
        if (it != count.end()) answer += it->second;
        count[sum]++;
    }
    return answer;
}
--- Java
static int subarraySum(int[] nums, int k) {
    HashMap<Integer, Integer> count = new HashMap<>();   // prefix sum -> times seen
    count.put(0, 1);
    int sum = 0, answer = 0;
    for (int x : nums) {
        sum += x;
        answer += count.getOrDefault(sum - k, 0);
        count.put(sum, count.getOrDefault(sum, 0) + 1);
    }
    return answer;
}
--- Python
def subarray_sum(nums: list[int], k: int) -> int:
    count = {0: 1}   # prefix sum -> times seen
    total = answer = 0
    for x in nums:
        total += x
        answer += count.get(total - k, 0)
        count[total] = count.get(total, 0) + 1
    return answer
```

## Complexity

| Approach | Time | Space |
| --- | --- | --- |
| all start/end pairs | O(n²) | O(1) |
| **prefix sums + hash map** | **O(n)** | O(n) |

## Important points

> [!IMPORTANT]
> The map stores **counts**, not just "seen or not". With zeros or negatives, the same prefix sum can appear several times, and **each** occurrence starts a different valid subarray. Example: [0, 0] with k = 0 has **3** answers.

> [!TIP]
> Look up `sum − k` **before** adding the current `sum` to the map. Otherwise, with k = 0, every index would count the empty subarray ending at itself.

## Common mistakes

> [!MISTAKE]
> Forgetting `count[0] = 1`. Subarrays that start at index 0 would never be counted: [1, 2] in the example would be missed.

## Check yourself

```quiz
How many subarrays of [1, 1, 1] sum to 2?
- 1
+ 2
- 3
> [1, 1] starting at index 0 and [1, 1] starting at index 1.
```
