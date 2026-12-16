## The problem

`nums` has `n` numbers, each between **1 and n**. Some appear more than once, so some numbers of the range 1 to n don't appear at all. Return **all the missing ones**.

> [!EXAMPLE]
> **Input:** nums = [4, 3, 1, 3, 1]
>
> **Output:** [2, 5]

## 1. Brute force: look for each number

**Idea.** For each number from 1 to n, search the whole array.

1. For each `v` from 1 to n, scan `nums`.
2. If v isn't found, add it to the answer.

**On the example:** 1 is there, **2 isn't**, 3 is there, 4 is there, **5 isn't** → [2, 5].

```code
--- C++
vector<int> findDisappearedNumbers(vector<int>& nums) {
    int n = nums.size();
    vector<int> missing;
    for (int v = 1; v <= n; v++) {
        bool found = false;
        for (int x : nums)
            if (x == v) found = true;
        if (!found) missing.push_back(v);
    }
    return missing;
}
--- Java
static List<Integer> findDisappearedNumbers(int[] nums) {
    int n = nums.length;
    List<Integer> missing = new ArrayList<>();
    for (int v = 1; v <= n; v++) {
        boolean found = false;
        for (int x : nums)
            if (x == v) found = true;
        if (!found) missing.add(v);
    }
    return missing;
}
--- Python
def find_disappeared_numbers(nums: list[int]) -> list[int]:
    missing = []
    for v in range(1, len(nums) + 1):
        found = False
        for x in nums:
            if x == v:
                found = True
        if not found:
            missing.append(v)
    return missing
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | A full scan for each of the n numbers. |
| Space | **O(1)** extra | Plus the answer. |

**What slows it down:** one scan could answer the question for **all** numbers at once, if we wrote down what we saw.

## 2. Better: an array of flags

**Idea.** In one pass, tick off every number you see. In a second pass, collect the ones without a tick.

1. Make `seen`, with places 0 to n, all false.
2. For each `x`, set `seen[x] = true`.
3. Add every `v` from 1 to n with `seen[v]` false to the answer.

**On the example:** 4, 3 and 1 get a tick. 2 and 5 don't → [2, 5].

```code
--- C++
vector<int> findDisappearedNumbers(vector<int>& nums) {
    int n = nums.size();
    vector<bool> seen(n + 1, false);
    for (int x : nums) seen[x] = true;
    vector<int> missing;
    for (int v = 1; v <= n; v++)
        if (!seen[v]) missing.push_back(v);
    return missing;
}
--- Java
static List<Integer> findDisappearedNumbers(int[] nums) {
    int n = nums.length;
    boolean[] seen = new boolean[n + 1];
    for (int x : nums) seen[x] = true;
    List<Integer> missing = new ArrayList<>();
    for (int v = 1; v <= n; v++)
        if (!seen[v]) missing.add(v);
    return missing;
}
--- Python
def find_disappeared_numbers(nums: list[int]) -> list[int]:
    n = len(nums)
    seen = [False] * (n + 1)
    for x in nums:
        seen[x] = True
    return [v for v in range(1, n + 1) if not seen[v]]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Two passes. |
| Space | **O(n)** | The flags. |

**What slows it down:** nothing in time. But the follow-up asks for **no extra space** apart from the answer.

## 3. Optimal: use the signs as flags

**Idea.** All the numbers are positive, so their **minus signs** are free to use. To tick off the value `v`, make the number at index `v − 1` negative.

1. For each number, take `v = |nums[i]|`. Its sign may already have been changed, so the absolute value gives the original number.
2. Make `nums[v − 1]` negative, if it isn't already.
3. At the end, if `nums[i]` is still **positive**, nobody ticked off the value `i + 1`: it's missing.

### Dry run

```trace
title: nums = [4, 3, 1, 3, 1]
lang: cpp
int n = nums.size();
for (int i = 0; i < n; i++) {
    int home = abs(nums[i]) - 1;
    if (nums[home] > 0) nums[home] = -nums[home];
}
vector<int> missing;
for (int i = 0; i < n; i++)
    if (nums[i] > 0) missing.push_back(i + 1);
return missing;
===
1 | nums=[4,3,1,3,1] n=5 | Values 1 to 5. All of them are positive: nothing is ticked yet.
3 | i=0@nums home=3@nums | The value is 4, and its home is index 3.
4 | nums[3]=-3 | Tick: "I have seen 4".
3 | i=1@nums home=2@nums | The value is 3, and its home is index 2.
4 | nums[2]=-1 | Tick: "I have seen 3".
3 | i=2@nums home=0@nums | nums[2] is -1, so the value is |-1| = 1. Its home is index 0.
4 | nums[0]=-4 | Tick: "I have seen 1".
3 | i=3@nums home=2@nums | The value is |-3| = 3 again.
4 | | Index 2 is already negative: leave it.
3 | i=4@nums home=0@nums | The value is 1 again, and index 0 is already negative.
6 | -home missing=[] | Now look for numbers that are still positive.
8 | i=1@nums missing=[2] | Index 1 is still positive: the value 2 was never seen.
8 | i=4@nums missing=[2,5] | Index 4 is still positive: the value 5 was never seen.
9 | -i | Return [2, 5].
```

```code
--- C++
vector<int> findDisappearedNumbers(vector<int>& nums) {
    int n = nums.size();
    for (int i = 0; i < n; i++) {
        int home = abs(nums[i]) - 1;
        if (nums[home] > 0) nums[home] = -nums[home];
    }
    vector<int> missing;
    for (int i = 0; i < n; i++)
        if (nums[i] > 0) missing.push_back(i + 1);
    return missing;
}
--- Java
static List<Integer> findDisappearedNumbers(int[] nums) {
    int n = nums.length;
    for (int i = 0; i < n; i++) {
        int home = Math.abs(nums[i]) - 1;
        if (nums[home] > 0) nums[home] = -nums[home];
    }
    List<Integer> missing = new ArrayList<>();
    for (int i = 0; i < n; i++)
        if (nums[i] > 0) missing.add(i + 1);
    return missing;
}
--- Python
def find_disappeared_numbers(nums: list[int]) -> list[int]:
    n = len(nums)
    for i in range(n):
        home = abs(nums[i]) - 1
        if nums[home] > 0:
            nums[home] = -nums[home]
    return [i + 1 for i in range(n) if nums[i] > 0]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Two passes. |
| Space | **O(1)** extra | The flags live in the signs. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Look for each number | O(n²) | O(1) | To state the idea. |
| Array of flags | O(n) | O(n) | When you may not change the array. |
| **Signs as flags** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!INTERVIEW]
> Say that this changes the input, and offer to restore it: one more pass that sets every `nums[i] = |nums[i]|` brings the original array back.

## Common mistakes

> [!MISTAKE]
> Reading `nums[i]` without `abs`. After some ticks it can be negative, and `nums[i] − 1` is then not a valid index.

> [!MISTAKE]
> Flipping the sign every time. The second visit by the same value would turn the number positive again, and the value would look missing.

> [!MISTAKE]
> Adding `i` instead of `i + 1`. Index 0 stands for the value **1**.

## Check yourself

```quiz
After the marking pass, nums = [-2, -2, 3]. Which number is missing?
- 2
+ 3
- 1
> Index 2 is still positive, and it stands for the value 3.
```
