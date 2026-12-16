## The problem

Return **how many** subarrays (contiguous, non-empty) of `nums` have a sum **equal to k**. The numbers can be negative.

> [!EXAMPLE]
> **Input:** nums = [1, 2, 3], k = 3
>
> **Output:** 2 (the subarrays [1, 2] and [3])

## 1. Brute force: add up every subarray

**Idea.** A subarray is fixed by its start `i` and end `j`. Try every pair, add up the elements between them, and count the sums equal to `k`.

1. For each start `i` and each end `j ≥ i`:
2. Add `nums[i..j]` with a third loop.
3. If the sum is `k`, `count++`.

```code
--- C++
int subarraySum(vector<int>& nums, int k) {
    int n = nums.size(), count = 0;
    for (int i = 0; i < n; i++)
        for (int j = i; j < n; j++) {
            int sum = 0;
            for (int t = i; t <= j; t++) sum += nums[t];
            if (sum == k) count++;
        }
    return count;
}
--- Java
static int subarraySum(int[] nums, int k) {
    int n = nums.length, count = 0;
    for (int i = 0; i < n; i++)
        for (int j = i; j < n; j++) {
            int sum = 0;
            for (int t = i; t <= j; t++) sum += nums[t];
            if (sum == k) count++;
        }
    return count;
}
--- Python
def subarray_sum(nums: list[int], k: int) -> int:
    n, count = len(nums), 0
    for i in range(n):
        for j in range(i, n):
            if sum(nums[i:j + 1]) == k:
                count += 1
    return count
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n³)** | n² subarrays, each added up in O(n). |
| Space | **O(1)** | A running sum. |

**What slows it down:** `nums[i..j]` is added from scratch, even though `nums[i..j − 1]` was added just before it.

## 2. Better: a running sum for each start

**Idea.** For a fixed start `i`, the sum of `nums[i..j]` is the sum of `nums[i..j − 1]` **plus `nums[j]`**. So keep a running sum while `j` moves, and drop the third loop.

1. For each start `i`, set `sum = 0`.
2. Move `j` from `i` to the end, adding `nums[j]` to `sum`.
3. Whenever `sum == k`, `count++`.

```code
--- C++
int subarraySum(vector<int>& nums, int k) {
    int n = nums.size(), count = 0;
    for (int i = 0; i < n; i++) {
        int sum = 0;
        for (int j = i; j < n; j++) {
            sum += nums[j];
            if (sum == k) count++;
        }
    }
    return count;
}
--- Java
static int subarraySum(int[] nums, int k) {
    int n = nums.length, count = 0;
    for (int i = 0; i < n; i++) {
        int sum = 0;
        for (int j = i; j < n; j++) {
            sum += nums[j];
            if (sum == k) count++;
        }
    }
    return count;
}
--- Python
def subarray_sum(nums: list[int], k: int) -> int:
    n, count = len(nums), 0
    for i in range(n):
        total = 0
        for j in range(i, n):
            total += nums[j]
            if total == k:
                count += 1
    return count
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every (start, end) pair, O(1) each. |
| Space | **O(1)** | A running sum. |

**What slows it down:** it still visits all n² subarrays. To go faster we must **count** the good subarrays ending at each index without listing them.

> [!NOTE]
> Why not a sliding window? With **negative** numbers, making the window longer can make the sum smaller, so you can't decide which end to move.

## 3. Optimal: prefix sums + a count map

**Idea.** Let `sum` be the running total up to the current index. A subarray **ending here** has sum k exactly when the total **before it started** was `sum − k`:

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

### Dry run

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
    // prefix sum -> times seen
    HashMap<Integer, Integer> count = new HashMap<>();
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

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass with O(1) average map operations. |
| Space | **O(n)** | Up to n + 1 different prefix sums. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Add up every subarray | O(n³) | O(1) | To state the idea. |
| Running sum per start | O(n²) | O(1) | A quick correct answer for small n. |
| **Prefix sums + count map** | **O(n)** | O(n) | The expected answer; works with negative numbers. |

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
