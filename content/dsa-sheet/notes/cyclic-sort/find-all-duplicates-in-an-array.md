## The problem

`nums` has `n` numbers, each between **1 and n**, and each number appears **once or twice**. Return all the numbers that appear **twice**, in O(n) time, using only constant extra space apart from the answer.

> [!EXAMPLE]
> **Input:** nums = [2, 4, 2, 1, 4, 6]
>
> **Output:** [2, 4]

## 1. Brute force: compare every pair

**Idea.** For each element, look for an equal one later in the array.

1. For every pair i < j: if `nums[i] == nums[j]`, add the number to the answer.
2. No number appears more than twice, so each duplicate is found exactly once.

**On the example:** 2 at index 0 equals index 2 → add **2**. 4 at index 1 equals index 4 → add **4**. Nothing else matches.

```code
--- C++
vector<int> findDuplicates(vector<int>& nums) {
    int n = nums.size();
    vector<int> out;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (nums[i] == nums[j]) out.push_back(nums[i]);
    return out;
}
--- Java
static List<Integer> findDuplicates(int[] nums) {
    int n = nums.length;
    List<Integer> out = new ArrayList<>();
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (nums[i] == nums[j]) out.add(nums[i]);
    return out;
}
--- Python
def find_duplicates(nums: list[int]) -> list[int]:
    n = len(nums)
    out = []
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] == nums[j]:
                out.append(nums[i])
    return out
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | About n² / 2 pairs. |
| Space | **O(1)** extra | Plus the answer. |

**What slows it down:** "have I seen this number before?" takes a scan each time.

## 2. Better: a set of seen numbers

**Idea.** Remember the numbers you've passed. When a number is already in the set, it's the second copy.

1. Keep an empty set, `seen`.
2. For each `x`: if it's in `seen`, add it to the answer. Otherwise put it into `seen`.

**On the example:** 2 is new, 4 is new, 2 is **in the set** → add 2. 1 is new, 4 is **in the set** → add 4. 6 is new. → [2, 4].

```code
--- C++
vector<int> findDuplicates(vector<int>& nums) {
    unordered_set<int> seen;
    vector<int> out;
    for (int x : nums) {
        if (seen.count(x)) out.push_back(x);
        else seen.insert(x);
    }
    return out;
}
--- Java
static List<Integer> findDuplicates(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    List<Integer> out = new ArrayList<>();
    for (int x : nums) {
        if (seen.contains(x)) out.add(x);
        else seen.add(x);
    }
    return out;
}
--- Python
def find_duplicates(nums: list[int]) -> list[int]:
    seen = set()
    out = []
    for x in nums:
        if x in seen:
            out.append(x)
        else:
            seen.add(x)
    return out
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** on average | One set lookup per number. |
| Space | **O(n)** | The set. |

**What slows it down:** nothing in time. But the set breaks the "constant extra space" rule.

## 3. Optimal: a second visit finds a minus sign

**Idea.** Keep the "seen" marks inside the array. To mark `v` as seen, make the number at index `v − 1` **negative**. If it's **already** negative when you get there, v has been here before.

1. For each number, take `v = |nums[i]|` and `home = v − 1`.
2. If `nums[home]` is negative, v was seen before: add it to the answer.
3. Otherwise mark it: `nums[home] = −nums[home]`.

### Dry run

```trace
title: nums = [2, 4, 2, 1, 4, 6]
lang: cpp
vector<int> out;
for (int i = 0; i < (int)nums.size(); i++) {
    int v = abs(nums[i]), home = v - 1;
    if (nums[home] < 0) out.push_back(v);
    else nums[home] = -nums[home];
}
return out;
===
1 | nums=[2,4,2,1,4,6] out=[] | All positive: nothing has been seen yet.
3 | i=0@nums v=2 home=1@nums | The value 2 has its home at index 1.
5 | nums[1]=-4 | Positive, so 2 is new. Mark it.
3 | i=1@nums v=4 home=3@nums | nums[1] is -4, so the value is 4. Its home is index 3.
5 | nums[3]=-1 | Positive, so 4 is new. Mark it.
3 | i=2@nums v=2 home=1@nums | The value 2 again: index 1.
4 | out=[2] | Already negative: 2 is a duplicate.
3 | i=3@nums v=1 home=0@nums | nums[3] is -1, so the value is 1. Its home is index 0.
5 | nums[0]=-2 | 1 is new. Mark it.
3 | i=4@nums v=4 home=3@nums | The value 4 again: index 3.
4 | out=[2,4] | Already negative: 4 is a duplicate.
3 | i=5@nums v=6 home=5@nums | The value 6: index 5, its own place.
5 | nums[5]=-6 | 6 is new. Mark it.
7 | -i -v -home | Return [2, 4].
```

```code
--- C++
vector<int> findDuplicates(vector<int>& nums) {
    vector<int> out;
    for (int i = 0; i < (int)nums.size(); i++) {
        int v = abs(nums[i]), home = v - 1;
        if (nums[home] < 0) out.push_back(v);
        else nums[home] = -nums[home];
    }
    return out;
}
--- Java
static List<Integer> findDuplicates(int[] nums) {
    List<Integer> out = new ArrayList<>();
    for (int i = 0; i < nums.length; i++) {
        int v = Math.abs(nums[i]), home = v - 1;
        if (nums[home] < 0) out.add(v);
        else nums[home] = -nums[home];
    }
    return out;
}
--- Python
def find_duplicates(nums: list[int]) -> list[int]:
    out = []
    for i in range(len(nums)):
        v = abs(nums[i])
        home = v - 1
        if nums[home] < 0:
            out.append(v)
        else:
            nums[home] = -nums[home]
    return out
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass. |
| Space | **O(1)** extra | The marks are the minus signs. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every pair | O(n²) | O(1) | To state the idea. |
| Set of seen numbers | O(n) | O(n) | When you may not change the array. |
| **Minus signs as marks** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!TIP]
> Compare it with **Find All Numbers Disappeared in an Array**. The marking is the same. There you look at the homes that were visited **zero** times; here, at the ones visited **twice**.

## Common mistakes

> [!MISTAKE]
> Adding `nums[i]` to the answer instead of `v`. The number at index i may have been made negative, so you'd return −4 instead of 4.

> [!MISTAKE]
> Using this when a number can appear **three** times. The third visit also finds a minus sign, so the number would be added twice.

## Check yourself

```quiz
v = 3, and nums[2] is -5. What does the minus sign tell you?
- 5 has been seen before
+ 3 has been seen before
- -5 is in the original array
> Index 2 is the home of 3. The sign is the mark for 3; the 5 just happens to be stored there.
```
