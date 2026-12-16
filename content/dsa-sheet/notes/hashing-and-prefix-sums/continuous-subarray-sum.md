## The problem

Return **true** if `nums` has a subarray of **length at least 2** whose sum is a **multiple of k** (0 counts as a multiple). All numbers are non-negative and k ≥ 1.

> [!EXAMPLE]
> **Input:** nums = [23, 2, 4, 6, 7], k = 6
>
> **Output:** true ([2, 4] sums to 6)

## 1. Brute force: every subarray of length ≥ 2

**Idea.** For every start `i`, extend the end `j` one step at a time with a running sum. As soon as a subarray of length 2 or more has `sum % k == 0`, return true.

1. For each start `i`, set `sum = nums[i]`.
2. Move `j` from `i + 1` to the end (so the length is at least 2), adding `nums[j]`.
3. If `sum % k == 0`, return true. If nothing works, return false.

```code
--- C++
bool checkSubarraySum(vector<int>& nums, int k) {
    int n = nums.size();
    for (int i = 0; i < n; i++) {
        long long sum = nums[i];
        for (int j = i + 1; j < n; j++) {
            sum += nums[j];
            if (sum % k == 0) return true;
        }
    }
    return false;
}
--- Java
static boolean checkSubarraySum(int[] nums, int k) {
    int n = nums.length;
    for (int i = 0; i < n; i++) {
        long sum = nums[i];
        for (int j = i + 1; j < n; j++) {
            sum += nums[j];
            if (sum % k == 0) return true;
        }
    }
    return false;
}
--- Python
def check_subarray_sum(nums: list[int], k: int) -> bool:
    n = len(nums)
    for i in range(n):
        total = nums[i]
        for j in range(i + 1, n):
            total += nums[j]
            if total % k == 0:
                return True
    return False
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every (start, end) pair. |
| Space | **O(1)** | A running sum. |

> [!WARNING]
> The sum can reach 10⁵ × 10⁹ = 10¹⁴, so use `long long` / `long` for it in C++ and Java.

**What slows it down:** with n up to 10⁵, n² is 10¹⁰ steps. There's no useful middle step, so we go straight to the optimal.

## 2. Optimal: prefix sums modulo k + a first-index map

**Idea.** A subarray `nums[j + 1..i]` has sum `prefix(i) − prefix(j)`. That's a multiple of k exactly when the two prefixes leave the **same remainder** when divided by k:

```boxes
title: Why equal remainders work (k = 6)
prefix after 23 = 23 : remainder 5
prefix after 23, 2, 4 = 29 : remainder 5
difference = 29 − 23 = 6 : the subarray [2, 4], a multiple of 6
```

So keep the running sum **modulo k**, and a hash map from remainder to the **first** index it appeared:

1. `first = {0: −1}`: remainder 0 before index 0, so a prefix that's itself a multiple of k counts.
2. For each index i: `mod = (mod + nums[i]) % k`.
3. If `mod` was seen at `first[mod]` and `i − first[mod] >= 2`, return true.
4. If `mod` is new, record `first[mod] = i`. Keep the **earliest** index: it gives the longest subarray, the best chance to reach length 2.

### Dry run

```trace
title: nums = [23, 2, 4, 6, 7], k = 6
lang: cpp
unordered_map<int, int> first;
first[0] = -1;
int mod = 0;
for (int i = 0; i < n; i++) {
    mod = (mod + nums[i]) % k;
    if (first.count(mod)) {
        if (i - first[mod] >= 2) return true;
    } else {
        first[mod] = i;
    }
}
return false;
===
1 | nums=[23,2,4,6,7] k=6 |
2 | first={0:-1} |
3 | mod=0 |
4 | i=0@nums |
5 | mod=5 | 23 % 6 = 5.
6 | | Remainder 5 is new.
9 | first={0:-1,_5:0} |
4 | i=1@nums |
5 | mod=1 | (5 + 2) % 6 = 1.
9 | first={0:-1,_5:0,_1:1} |
4 | i=2@nums |
5 | mod=5 | (1 + 4) % 6 = 5.
6 | | Remainder 5 was first seen at index 0.
7 | | 2 − 0 = 2 ≥ 2: nums[1..2] = [2, 4] sums to a multiple of 6. Return true.
```

```code
--- C++
bool checkSubarraySum(vector<int>& nums, int k) {
    unordered_map<int, int> first;
    first[0] = -1;
    int mod = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        mod = (mod + nums[i]) % k;
        if (first.count(mod)) {
            if (i - first[mod] >= 2) return true;
        } else {
            first[mod] = i;
        }
    }
    return false;
}
--- Java
static boolean checkSubarraySum(int[] nums, int k) {
    Map<Integer, Integer> first = new HashMap<>();
    first.put(0, -1);
    int mod = 0;
    for (int i = 0; i < nums.length; i++) {
        mod = (mod + nums[i]) % k;
        if (first.containsKey(mod)) {
            if (i - first.get(mod) >= 2) return true;
        } else {
            first.put(mod, i);
        }
    }
    return false;
}
--- Python
def check_subarray_sum(nums: list[int], k: int) -> bool:
    first = {0: -1}
    mod = 0
    for i, x in enumerate(nums):
        mod = (mod + x) % k
        if mod in first:
            if i - first[mod] >= 2:
                return True
        else:
            first[mod] = i
    return False
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass. |
| Space | **O(min(n, k))** | At most k different remainders, and at most n + 1 entries. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every subarray | O(n²) | O(1) | To state the idea. |
| **Prefix mod + first-index map** | **O(n)** | O(min(n, k)) | The expected answer. |

## Important points

> [!WARNING]
> With **negative** numbers, `%` in C++ and Java can return a negative remainder (−1 % 6 is −1, not 5). Use `((x % k) + k) % k` there. Python's `%` is already non-negative. This question's inputs are non-negative, so the plain version is fine.

> [!INTERVIEW]
> Related: **Subarray Sums Divisible by K** (LC 974) counts such subarrays. Same remainders, but store **counts** instead of first indexes.

## Common mistakes

> [!MISTAKE]
> Overwriting `first[mod]` with a later index. For [5, 0, 0, 0] with k = 3, overwriting would always see a gap of 1, and miss [0, 0] (length 2, sum 0).

> [!MISTAKE]
> Forgetting the length rule. [6] with k = 6 has sum 6, but length 1 doesn't count: the answer is false.

## Check yourself

```quiz
For nums = [5, 0, 0], k = 3, what is the answer?
+ true
- false
> Remainders: 2, 2, 2. Remainder 2 first appeared at index 0; at index 2 the gap is 2, so [0, 0] (sum 0, a multiple of 3) works.
```
