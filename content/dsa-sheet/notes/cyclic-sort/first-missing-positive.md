## The problem

`nums` can hold **any** whole numbers: negative, zero, repeated, or huge. Return the **smallest positive number** (1, 2, 3, …) that's not in it. The target is O(n) time and O(1) extra space.

> [!EXAMPLE]
> **Input:** nums = [3, 4, -1, 1]
>
> **Output:** 2 (1 is there, 2 isn't)

## The key fact: the answer is between 1 and n + 1

With n numbers, the best you can do is hold exactly 1, 2, …, n. Then the answer is **n + 1**. In any other case, one of 1 to n is missing, so the answer is smaller.

> [!IMPORTANT]
> So only the values **1 to n** matter. Negatives, zeros and numbers bigger than n can be ignored.

## 1. Brute force: try 1, 2, 3, …

**Idea.** Ask for each positive number in turn: is it in the array?

1. Start with `v = 1`.
2. Scan the array for v. If it's there, try `v + 1`. If not, return v.

**On the example:** 1 is in the array. 2 isn't → return **2**.

```code
--- C++
int firstMissingPositive(vector<int>& nums) {
    int v = 1;
    while (true) {
        bool found = false;
        for (int x : nums)
            if (x == v) found = true;
        if (!found) return v;
        v++;
    }
}
--- Java
static int firstMissingPositive(int[] nums) {
    int v = 1;
    while (true) {
        boolean found = false;
        for (int x : nums)
            if (x == v) found = true;
        if (!found) return v;
        v++;
    }
}
--- Python
def first_missing_positive(nums: list[int]) -> int:
    v = 1
    while True:
        found = False
        for x in nums:
            if x == v:
                found = True
        if not found:
            return v
        v += 1
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Up to n + 1 scans of the whole array. |
| Space | **O(1)** | One number. |

**What slows it down:** each "is v there?" is a full scan.

## 2. Better: put the numbers in a set

**Idea.** A hash set answers "is v there?" in O(1) on average.

1. Put all the numbers in a set.
2. Start with `v = 1`, and do `v++` while v is in the set.
3. Return v.

**On the example:** the set is {3, 4, −1, 1}. 1 is in it, 2 isn't → **2**.

```code
--- C++
int firstMissingPositive(vector<int>& nums) {
    unordered_set<int> seen(nums.begin(), nums.end());
    int v = 1;
    while (seen.count(v)) v++;
    return v;
}
--- Java
static int firstMissingPositive(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    for (int x : nums) seen.add(x);
    int v = 1;
    while (seen.contains(v)) v++;
    return v;
}
--- Python
def first_missing_positive(nums: list[int]) -> int:
    seen = set(nums)
    v = 1
    while v in seen:
        v += 1
    return v
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** on average | One pass to build the set, and at most n + 1 lookups. |
| Space | **O(n)** | The set. |

**What slows it down:** nothing in time. The set is the only thing between us and O(1) space.

## 3. Optimal: cyclic sort, ignoring what doesn't belong

**Idea.** Let the array be its own set. Put each value `v` from 1 to n at its home, index `v − 1`. Then the first index that **doesn't** hold `i + 1` shows the answer.

1. At index i, let `x = nums[i]`.
2. If x is between 1 and n, and its home doesn't already hold x: swap x to its home, and look at index i **again**.
3. Otherwise do `i++`. (x is out of range, or already settled.)
4. Scan from the left: the first i with `nums[i] != i + 1` gives the answer `i + 1`.
5. If every index is right, the answer is `n + 1`.

### Dry run

```trace
title: nums = [3, 4, -1, 1]
lang: cpp
int n = nums.size(), i = 0;
while (i < n) {
    int x = nums[i];
    if (x >= 1 && x <= n && nums[x - 1] != x) swap(nums[i], nums[x - 1]);
    else i++;
}
for (int i = 0; i < n; i++)
    if (nums[i] != i + 1) return i + 1;
return n + 1;
===
1 | nums=[3,4,-1,1] n=4 i=0@nums | Only the values 1 to 4 have a home here.
3 | x=3 | 3 belongs at index 2.
4 | nums[0]=-1 nums[2]=3 | Swap: 3 is home. Look at index 0 again.
3 | x=-1 | -1 has no home.
5 | i=1@nums | Leave it there and move on.
3 | x=4 | 4 belongs at index 3.
4 | nums[1]=1 nums[3]=4 | Swap: 4 is home. Look at index 1 again.
3 | x=1 | 1 belongs at index 0.
4 | nums[0]=1 nums[1]=-1 | Swap: 1 is home. Look at index 1 again.
3 | x=-1 | -1 has no home.
5 | i=2@nums | Move on.
5 | x=3 i=3@nums | 3 is already home.
5 | x=4 -i | 4 is already home. The sorting is done: [1, -1, 3, 4].
8 | -x i=0@nums | Scan: index 0 holds 1. Correct.
8 | i=1@nums | Index 1 should hold 2, but it holds -1. Return 2.
```

```code
--- C++
int firstMissingPositive(vector<int>& nums) {
    int n = nums.size(), i = 0;
    while (i < n) {
        int x = nums[i];
        if (x >= 1 && x <= n && nums[x - 1] != x) swap(nums[i], nums[x - 1]);
        else i++;
    }
    for (int i = 0; i < n; i++)
        if (nums[i] != i + 1) return i + 1;
    return n + 1;
}
--- Java
static int firstMissingPositive(int[] nums) {
    int n = nums.length, i = 0;
    while (i < n) {
        int x = nums[i];
        if (x >= 1 && x <= n && nums[x - 1] != x) {
            nums[i] = nums[x - 1];
            nums[x - 1] = x;
        } else {
            i++;
        }
    }
    for (int k = 0; k < n; k++)
        if (nums[k] != k + 1) return k + 1;
    return n + 1;
}
--- Python
def first_missing_positive(nums: list[int]) -> int:
    n, i = len(nums), 0
    while i < n:
        x = nums[i]
        if 1 <= x <= n and nums[x - 1] != x:
            nums[i], nums[x - 1] = nums[x - 1], x
        else:
            i += 1
    for i in range(n):
        if nums[i] != i + 1:
            return i + 1
    return n + 1
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Each swap puts one value at home for good: at most n swaps, plus n steps of `i`. |
| Space | **O(1)** | Everything happens inside `nums`. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Try 1, 2, 3, … | O(n²) | O(1) | To state the idea. |
| Hash set | O(n) average | O(n) | A good first answer. |
| **Cyclic sort** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!INTERVIEW]
> This is rated hard mainly because of the **key fact**. Say it first: "with n numbers, the answer is at most n + 1, so I only care about the values 1 to n." The rest follows from it.

## Common mistakes

> [!MISTAKE]
> Forgetting `nums[x - 1] != x`. With [1, 1], the second 1 would be swapped with the first one forever.

> [!MISTAKE]
> Checking `nums[x - 1]` **before** checking that x is between 1 and n. For x = −1 or x = 100, that reads outside the array.

> [!MISTAKE]
> Forgetting the case where everything is in place: for [1, 2, 3], the answer is 4.

## Check yourself

```quiz
What's the answer for nums = [7, 8, 9]?
+ 1
- 6
- 10
> All of them are bigger than n = 3, so none has a home. Index 0 doesn't hold 1, and the answer is 1.
```
