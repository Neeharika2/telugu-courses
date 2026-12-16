## The problem

`nums` should contain each number from **1 to n** once. By mistake, one number was copied over another: so one number appears **twice**, and one is **missing**. Return `[repeated, missing]`.

> [!EXAMPLE]
> **Input:** nums = [2, 3, 4, 3, 5]
>
> **Output:** [3, 1] (3 appears twice, 1 is missing)

## 1. Brute force: count each number

**Idea.** For each number from 1 to n, count how often it appears. Twice → it's the repeated one. Never → it's the missing one.

1. For each `v` from 1 to n, scan the array and count v.
2. If the count is 2, `repeated = v`. If it's 0, `missing = v`.

**On the example:** 1 appears 0 times → missing. 2 once. 3 twice → repeated. 4 and 5 once. → [3, 1].

```code
--- C++
vector<int> findErrorNums(vector<int>& nums) {
    int n = nums.size(), repeated = 0, missing = 0;
    for (int v = 1; v <= n; v++) {
        int count = 0;
        for (int x : nums)
            if (x == v) count++;
        if (count == 2) repeated = v;
        if (count == 0) missing = v;
    }
    return {repeated, missing};
}
--- Java
static int[] findErrorNums(int[] nums) {
    int n = nums.length, repeated = 0, missing = 0;
    for (int v = 1; v <= n; v++) {
        int count = 0;
        for (int x : nums)
            if (x == v) count++;
        if (count == 2) repeated = v;
        if (count == 0) missing = v;
    }
    return new int[]{repeated, missing};
}
--- Python
def find_error_nums(nums: list[int]) -> list[int]:
    repeated = missing = 0
    for v in range(1, len(nums) + 1):
        count = nums.count(v)
        if count == 2:
            repeated = v
        if count == 0:
            missing = v
    return [repeated, missing]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | A full scan for each number. |
| Space | **O(1)** | Three numbers. |

**What slows it down:** n separate scans. One scan can count all the numbers at once.

## 2. Better: one array of counts

**Idea.** Count every number in a single pass, then look for the counts 2 and 0.

1. Make `count`, with places 0 to n, all 0.
2. For each `x`, do `count[x]++`.
3. Go through 1 to n: count 2 is the repeated one, count 0 is the missing one.

**On the example:** the counts for 1 to 5 are [**0**, 1, **2**, 1, 1] → missing 1, repeated 3.

```code
--- C++
vector<int> findErrorNums(vector<int>& nums) {
    int n = nums.size(), repeated = 0, missing = 0;
    vector<int> count(n + 1, 0);
    for (int x : nums) count[x]++;
    for (int v = 1; v <= n; v++) {
        if (count[v] == 2) repeated = v;
        if (count[v] == 0) missing = v;
    }
    return {repeated, missing};
}
--- Java
static int[] findErrorNums(int[] nums) {
    int n = nums.length, repeated = 0, missing = 0;
    int[] count = new int[n + 1];
    for (int x : nums) count[x]++;
    for (int v = 1; v <= n; v++) {
        if (count[v] == 2) repeated = v;
        if (count[v] == 0) missing = v;
    }
    return new int[]{repeated, missing};
}
--- Python
def find_error_nums(nums: list[int]) -> list[int]:
    n = len(nums)
    count = [0] * (n + 1)
    for x in nums:
        count[x] += 1
    repeated = missing = 0
    for v in range(1, n + 1):
        if count[v] == 2:
            repeated = v
        if count[v] == 0:
            missing = v
    return [repeated, missing]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Two passes. |
| Space | **O(n)** | The counts. |

**What slows it down:** nothing in time. The extra array can go, because the values 1 to n can be sorted into place **without** one.

## 3. Optimal: cyclic sort, then one scan

**Idea.** The value `v` belongs at index `v − 1`. Put every number at home. One index will be left with a **wrong** number: that number is the repeated one, and the index tells you which is missing.

1. At index i, `home = nums[i] − 1`.
2. If the number at home is different, swap, and look at index i again.
3. If it's the same, this number is settled (it's at home, or its twin is): `i++`.
4. Scan: at the index where `nums[i] != i + 1`, return `[nums[i], i + 1]`.

### Dry run

```trace
title: nums = [2, 3, 4, 3, 5]
lang: cpp
int i = 0, n = nums.size();
while (i < n) {
    int home = nums[i] - 1;
    if (nums[i] != nums[home]) swap(nums[i], nums[home]);
    else i++;
}
for (int i = 0; i < n; i++)
    if (nums[i] != i + 1) return {nums[i], i + 1};
return {};
===
1 | nums=[2,3,4,3,5] i=0@nums | Start at index 0.
3 | home=1@nums | 2 belongs at index 1, where there's a 3.
4 | nums[0]=3 nums[1]=2 | Swap: 2 is home. Look at index 0 again.
3 | home=2@nums | 3 belongs at index 2, where there's a 4.
4 | nums[0]=4 nums[2]=3 | Swap: 3 is home.
3 | home=3@nums | 4 belongs at index 3, where there's the other 3.
4 | nums[0]=3 nums[3]=4 | Swap: 4 is home.
3 | home=2@nums | 3 belongs at index 2, and there's already a 3 there.
5 | i=1@nums | Same value, so don't swap: this is the repeated one. Move on.
5 | -home i=4@nums | 2, 3, 4 and 5 are all at home, so i moves to the end.
8 | i=0@nums | Scan: index 0 should hold 1, but it holds 3.
8 | | So 3 is repeated and 1 is missing. Return [3, 1].
```

```code
--- C++
vector<int> findErrorNums(vector<int>& nums) {
    int i = 0, n = nums.size();
    while (i < n) {
        int home = nums[i] - 1;
        if (nums[i] != nums[home]) swap(nums[i], nums[home]);
        else i++;
    }
    for (int i = 0; i < n; i++)
        if (nums[i] != i + 1) return {nums[i], i + 1};
    return {};
}
--- Java
static int[] findErrorNums(int[] nums) {
    int i = 0, n = nums.length;
    while (i < n) {
        int home = nums[i] - 1;
        if (nums[i] != nums[home]) {
            int t = nums[i];
            nums[i] = nums[home];
            nums[home] = t;
        } else {
            i++;
        }
    }
    for (int k = 0; k < n; k++)
        if (nums[k] != k + 1) return new int[]{nums[k], k + 1};
    return new int[0];
}
--- Python
def find_error_nums(nums: list[int]) -> list[int]:
    i, n = 0, len(nums)
    while i < n:
        home = nums[i] - 1
        if nums[i] != nums[home]:
            nums[i], nums[home] = nums[home], nums[i]
        else:
            i += 1
    for i in range(n):
        if nums[i] != i + 1:
            return [nums[i], i + 1]
    return []
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Each swap puts a number at home for good, so there are at most n swaps. |
| Space | **O(1)** | Everything happens inside `nums`. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Count each number | O(n²) | O(1) | To state the idea. |
| Array of counts | O(n) | O(n) | When you may not change the array. |
| **Cyclic sort** | **O(n)** | **O(1)** | The expected answer for this pattern. |

## Important points

> [!TIP]
> The two other O(1)-space ways, marking with minus signs and **sum equations**, work here too. The equations are explained in **Find Repeating and Missing Number**, which is the same question on GFG.

## Common mistakes

> [!MISTAKE]
> In Python, writing the swap as `nums[i], nums[nums[i] - 1] = …`. Python updates `nums[i]` first, and then uses the **new** value to find the second index. Save `home` in a variable before the swap.

> [!MISTAKE]
> Returning `[missing, repeated]`. The question wants the **repeated** number first.

## Check yourself

```quiz
After the cyclic sort, nums = [1, 2, 3, 2]. What's the answer?
+ [2, 4]
- [4, 2]
- [2, 3]
> Index 3 should hold 4, but it holds 2. So 2 is repeated and 4 is missing.
```
