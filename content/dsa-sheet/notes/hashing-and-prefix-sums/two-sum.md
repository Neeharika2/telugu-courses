## The problem

Given `nums` and a `target`, return the **indexes** of the two numbers that add up to `target`. There is exactly one answer, and you may not use the same element twice.

> [!EXAMPLE]
> **Input:** nums = [3, 2, 4], target = 6
>
> **Output:** [1, 2] (nums[1] + nums[2] = 2 + 4 = 6)

## 1. Brute force: try every pair

**Idea.** Check every pair of positions `i < j`. The first pair that adds up to `target` is the answer.

1. Pick `i` from the start.
2. For every `j` after `i`, check `nums[i] + nums[j] == target`.
3. If it matches, return `[i, j]`.

```code
--- C++
vector<int> twoSum(vector<int>& nums, int target) {
    int n = nums.size();
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (nums[i] + nums[j] == target) return {i, j};
    return {};
}
--- Java
static int[] twoSum(int[] nums, int target) {
    int n = nums.length;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (nums[i] + nums[j] == target) return new int[] {i, j};
    return new int[0];
}
--- Python
def two_sum(nums: list[int], target: int) -> list[int]:
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every pair is tried. |
| Space | **O(1)** | Two indexes. |

**What slows it down:** for each `i`, the inner loop **searches** for the partner `target − nums[i]` one element at a time.

## 2. Better: sort, then two pointers

**Idea.** On a **sorted** array, two pointers from both ends find a pair with a given sum in O(n) (see Two Sum II). But sorting moves the values, and we must return the **original** indexes. So sort the **indexes** by their values instead of sorting the values.

1. Make a list of indexes `0..n−1` and sort it by `nums[index]`.
2. `l` starts at the smallest value, `r` at the largest.
3. Sum too small → `l++`. Too big → `r--`. Equal → return the two original indexes (smaller first).

```code
--- C++
vector<int> twoSum(vector<int>& nums, int target) {
    int n = nums.size();
    vector<int> idx(n);
    for (int i = 0; i < n; i++) idx[i] = i;
    sort(idx.begin(), idx.end(),
         [&](int a, int b) { return nums[a] < nums[b]; });
    int l = 0, r = n - 1;
    while (l < r) {
        long long sum = (long long)nums[idx[l]] + nums[idx[r]];
        if (sum == target) return {min(idx[l], idx[r]), max(idx[l], idx[r])};
        if (sum < target) l++;
        else r--;
    }
    return {};
}
--- Java
static int[] twoSum(int[] nums, int target) {
    int n = nums.length;
    Integer[] idx = new Integer[n];
    for (int i = 0; i < n; i++) idx[i] = i;
    Arrays.sort(idx, (a, b) -> Integer.compare(nums[a], nums[b]));
    int l = 0, r = n - 1;
    while (l < r) {
        long sum = (long) nums[idx[l]] + nums[idx[r]];
        if (sum == target)
            return new int[] {Math.min(idx[l], idx[r]),
                              Math.max(idx[l], idx[r])};
        if (sum < target) l++;
        else r--;
    }
    return new int[0];
}
--- Python
def two_sum(nums: list[int], target: int) -> list[int]:
    idx = sorted(range(len(nums)), key=lambda i: nums[i])
    l, r = 0, len(nums) - 1
    while l < r:
        total = nums[idx[l]] + nums[idx[r]]
        if total == target:
            return sorted([idx[l], idx[r]])
        if total < target:
            l += 1
        else:
            r -= 1
    return []
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | Sorting the indexes; the two-pointer scan is O(n). |
| Space | **O(n)** | The list of indexes. |

**What slows it down:** we sort the whole array just to find one pair. A hash map can find the partner without any sorting.

## 3. Optimal: a hash map of seen values

**Idea.** For each element `x`, the partner it needs is **`target − x`**. So the question for each element is simply: "**have I already seen `target − x`?**" A hash map answers that in O(1):

1. Keep a map from **value → index** of the elements already passed.
2. At index `i`, compute `need = target − nums[i]`.
3. If `need` is in the map, the answer is `[map[need], i]`. Done.
4. Otherwise, store `nums[i] → i` and move on.

> [!IMPORTANT]
> Check the map **before** adding the current element. Otherwise, for nums = [3, 2, 4] and target = 6, the 3 would find **itself** (3 + 3 = 6), using the same element twice.

### Dry run

```trace
title: nums = [3, 2, 4], target = 6
lang: cpp
unordered_map<int, int> seen;   // value -> index
for (int i = 0; i < n; i++) {
    int need = target - nums[i];
    if (seen.count(need)) return {seen[need], i};
    seen[nums[i]] = i;
}
===
1 | nums=[3,2,4] target=6 seen={} | The map is empty: nothing passed yet.
2 | i=0@nums |
3 | need=3 | 6 − 3 = 3.
4 | | Is 3 in the map? No (the map is empty, so 3 can't pair with itself).
5 | seen={3:0} | Remember: value 3 is at index 0.
2 | i=1@nums |
3 | need=4 | 6 − 2 = 4.
4 | | Is 4 in the map? No.
5 | seen={3:0,2:1} |
2 | i=2@nums |
3 | need=2 | 6 − 4 = 2.
4 | | Is 2 in the map? Yes, at index 1. Return [1, 2].
```

```code
--- C++
vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;   // value -> index
    for (int i = 0; i < (int)nums.size(); i++) {
        int need = target - nums[i];
        if (seen.count(need)) return {seen[need], i};
        seen[nums[i]] = i;
    }
    return {};
}
--- Java
static int[] twoSum(int[] nums, int target) {
    HashMap<Integer, Integer> seen = new HashMap<>();   // value -> index
    for (int i = 0; i < nums.length; i++) {
        int need = target - nums[i];
        if (seen.containsKey(need)) return new int[] {seen.get(need), i};
        seen.put(nums[i], i);
    }
    return new int[0];
}
--- Python
def two_sum(nums: list[int], target: int) -> list[int]:
    seen = {}   # value -> index
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass with O(1) average lookups. |
| Space | **O(n)** | The map can hold every element. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every pair | O(n²) | O(1) | To state the idea. |
| Sort indexes + two pointers | O(n log n) | O(n) | When the array is **already sorted** (then it's O(n) and O(1): Two Sum II). |
| **Hash map** | **O(n)** | O(n) | The expected answer. |

## Important points

> [!INTERVIEW]
> The most-asked question of all. Expect follow-ups:
> - "**What if the array is sorted?**" Use two pointers from both ends: O(n) time and O(1) space (LC 167).
> - "**What if you only need the values, not the indexes?**" Sorting plus two pointers works too.
> - "**Three numbers?**" That's 3Sum (LC 15): sort, fix one number, then two pointers.

> [!TIP]
> Duplicates are handled naturally. For [3, 3] and target 6: at index 0 the map is empty; at index 1, need = 3 is found at index 0, giving [0, 1].

## Common mistakes

> [!MISTAKE]
> Filling the whole map first, then searching. That works only with an extra check that the partner index differs from i. The one-pass version avoids that check.

## Check yourself

```quiz
For nums = [2, 7, 11, 15] and target = 9, what is in the map when the answer is found?
- {}
+ {2: 0}
- {2: 0, 7: 1}
> At index 1, need = 9 − 7 = 2, which is already in the map from index 0. The function returns before storing 7.
```
