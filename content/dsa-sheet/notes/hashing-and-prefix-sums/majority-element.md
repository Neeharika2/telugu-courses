## The problem

Return the **majority element**: the value that appears **more than n / 2 times**. You can assume it always exists.

> [!EXAMPLE]
> **Input:** nums = [2, 2, 1, 1, 1, 2, 2]
>
> **Output:** 2 (it appears 4 times out of 7)

## How to think about it

| Idea | Time | Space |
| --- | --- | --- |
| Count each value with a hash map | O(n) | O(n) |
| Sort: the middle element `nums[n / 2]` must be the majority | O(n log n) | O(1) |
| **Boyer-Moore voting** | **O(n)** | **O(1)** |

**The voting idea.** Imagine every element is a vote. Pair up two **different** votes and throw both away. Do that again and again. The majority has **more than half** of all votes, so it can never be fully paired off: it's what remains at the end.

The algorithm does this pairing on the fly with two variables:

1. `candidate`: the value currently "winning".
2. `count`: how many unpaired votes it has.
3. For each `x`:
   - if `count == 0`, nobody is winning: `x` becomes the candidate;
   - if `x == candidate`, `count++` (one more vote);
   - otherwise `count--` (x and one candidate vote cancel each other).
4. The final `candidate` is the majority.

## Dry run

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

## Code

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

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(1)** |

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
