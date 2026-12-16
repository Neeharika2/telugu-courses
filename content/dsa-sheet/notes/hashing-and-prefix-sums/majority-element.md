## The problem

Return the **majority element**: the value that appears **more than n / 2 times**. You can assume it always exists.

> [!EXAMPLE]
> **Input:** nums = [2, 2, 1, 1, 1, 2, 2]
>
> **Output:** 2 (it appears 4 times out of 7)

## 1. Brute force: count every value

**Idea.** For each element, count how many times it appears in the whole array. The one whose count is more than n / 2 is the answer.

1. Pick `nums[i]`.
2. Count its copies with a second loop.
3. If the count is more than `n / 2`, return it.

```code
--- C++
int majorityElement(vector<int>& nums) {
    int n = nums.size();
    for (int i = 0; i < n; i++) {
        int count = 0;
        for (int j = 0; j < n; j++)
            if (nums[j] == nums[i]) count++;
        if (count > n / 2) return nums[i];
    }
    return -1;
}
--- Java
static int majorityElement(int[] nums) {
    int n = nums.length;
    for (int i = 0; i < n; i++) {
        int count = 0;
        for (int j = 0; j < n; j++)
            if (nums[j] == nums[i]) count++;
        if (count > n / 2) return nums[i];
    }
    return -1;
}
--- Python
def majority_element(nums: list[int]) -> int:
    n = len(nums)
    for x in nums:
        if nums.count(x) > n // 2:
            return x
    return -1
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | A full count for each element. |
| Space | **O(1)** | One counter. |

**What slows it down:** the same value is counted again and again, once for every copy of it.

## 2. Better: count with a hash map

**Idea.** Count every value in **one pass** with a hash map (value → count). As soon as a count goes above n / 2, that's the answer.

1. Make an empty map.
2. For each `x`, increase `count[x]`.
3. If `count[x] > n / 2`, return `x`.

```code
--- C++
int majorityElement(vector<int>& nums) {
    unordered_map<int, int> count;
    int n = nums.size();
    for (int x : nums)
        if (++count[x] > n / 2) return x;
    return -1;
}
--- Java
static int majorityElement(int[] nums) {
    Map<Integer, Integer> count = new HashMap<>();
    int n = nums.length;
    for (int x : nums) {
        int c = count.merge(x, 1, Integer::sum);
        if (c > n / 2) return x;
    }
    return -1;
}
--- Python
from collections import defaultdict

def majority_element(nums: list[int]) -> int:
    count = defaultdict(int)
    for x in nums:
        count[x] += 1
        if count[x] > len(nums) // 2:
            return x
    return -1
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass. |
| Space | **O(n)** | The map can hold up to about n / 2 different values. |

> [!TIP]
> Another "better" answer: **sort**, then return `nums[n / 2]`. The majority fills more than half the array, so it always covers the middle position. That's O(n log n) time but O(1) extra space.

**What slows it down:** the map uses O(n) memory. The follow-up question asks for O(1) space.

## 3. Optimal: Boyer-Moore voting

**Idea.** Imagine every element is a vote. Pair up two **different** votes and throw both away. Do that again and again. The majority has **more than half** of all votes, so it can never be fully paired off: it's what remains at the end.

The algorithm does this pairing on the fly with two variables:

1. `candidate`: the value currently "winning".
2. `count`: how many unpaired votes it has.
3. For each `x`:
   - if `count == 0`, nobody is winning: `x` becomes the candidate;
   - if `x == candidate`, `count++` (one more vote);
   - otherwise `count--` (x and one candidate vote cancel each other).
4. The final `candidate` is the majority.

### Dry run

```trace
title: nums = [2, 2, 1, 1, 1, 2, 2]
lang: cpp
int candidate = 0, count = 0;
for (int x : nums) {
    if (count == 0) candidate = x;
    count += (x == candidate) ? 1 : -1;
}
return candidate;
===
1 | nums=[2,2,1,1,1,2,2] candidate=0 count=0 | No candidate yet (count is 0).
2 | x=2 |
3 | candidate=2 | count is 0, so 2 becomes the candidate.
4 | count=1 |
2 | x=2 |
4 | count=2 | Same as the candidate: one more vote.
2 | x=1 |
4 | count=1 | A different value: it cancels one vote for 2.
2 | x=1 |
4 | count=0 | Another 1 cancels the last vote. Nobody is ahead.
2 | x=1 |
3 | candidate=1 | count is 0, so 1 becomes the candidate.
4 | count=1 |
2 | x=2 |
4 | count=0 | 2 cancels 1's vote.
2 | x=2 |
3 | candidate=2 | count is 0: 2 is the candidate again.
4 | count=1 |
6 | -x | The majority is 2.
```

```code
--- C++
int majorityElement(vector<int>& nums) {
    int candidate = 0, count = 0;
    for (int x : nums) {
        if (count == 0) candidate = x;
        count += (x == candidate) ? 1 : -1;
    }
    return candidate;
}
--- Java
static int majorityElement(int[] nums) {
    int candidate = 0, count = 0;
    for (int x : nums) {
        if (count == 0) candidate = x;
        count += (x == candidate) ? 1 : -1;
    }
    return candidate;
}
--- Python
def majority_element(nums: list[int]) -> int:
    candidate, count = 0, 0
    for x in nums:
        if count == 0:
            candidate = x
        count += 1 if x == candidate else -1
    return candidate
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass. |
| Space | **O(1)** | Two variables. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Count each value | O(n²) | O(1) | To state the idea. |
| Hash map counts | O(n) | O(n) | Simple and safe; also works when there might be **no** majority. |
| Sort, take the middle | O(n log n) | O(1) | A one-liner when speed doesn't matter. |
| **Boyer-Moore voting** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!IMPORTANT]
> Voting only works when a majority **is guaranteed**. If it might not exist, do a **second pass** that counts how often `candidate` really appears and check it's more than n / 2.

> [!INTERVIEW]
> Explain the "pair up different votes and throw them away" picture. It shows you understand **why** it works, not just the code.

## Common mistakes

> [!MISTAKE]
> Thinking `count` is how many times `candidate` appears. It isn't: it's how many of its votes are **left over** after cancelling. Only the final candidate matters, not the count.

## Check yourself

```quiz
After the loop on [3, 3, 4], what are candidate and count?
+ candidate 3, count 1
- candidate 4, count 1
- candidate 3, count 2
> 3 gives count 1, the second 3 gives count 2, and 4 cancels one vote: count 1, candidate still 3.
```
