## The problem

*LeetCode 1480.* Given an array `nums`, return an array where `runningSum[i] = nums[0] + nums[1] + ... + nums[i]`.

> [!EXAMPLE]
> **Input:** nums = [1, 2, 3, 4]
>
> **Output:** [1, 3, 6, 10]
>
> 1, then 1+2, then 1+2+3, then 1+2+3+4

## How to think about it

The slow idea: for every `i`, add up everything from 0 to i again. That repeats work: 1+2+3 is computed, then thrown away, then 1+2+3+4 is computed from scratch.

The fast idea: **each answer is the previous answer plus one number.**

```
runningSum[i] = runningSum[i - 1] + nums[i]
```

So you can even write the answers **into the same array** as you go: `nums[i] += nums[i - 1]`, starting at i = 1.

```trace
title: nums = [1, 2, 3, 4]
lang: cpp
vector<int> nums = {1, 2, 3, 4};
for (int i = 1; i < nums.size(); i++) {
    nums[i] += nums[i - 1];
}
return nums;
===
1 | nums=[1,2,3,4] | nums[0] is already correct: the sum of just itself.
2 | i=1@nums | Start at index 1.
3 | nums[1]=3 | 2 + previous total 1 = 3.
2 | i=2@nums |
3 | nums[2]=6 | 3 + previous total 3 = 6.
2 | i=3@nums |
3 | nums[3]=10 | 4 + previous total 6 = 10.
2 | i=4 | 4 < 4 is false. Done.
5 | -i | Return [1, 3, 6, 10].
```

## Code

```code
--- C++
class Solution {
public:
    vector<int> runningSum(vector<int>& nums) {
        for (int i = 1; i < nums.size(); i++) {
            nums[i] += nums[i - 1];
        }
        return nums;
    }
};
--- Java
class Solution {
    public int[] runningSum(int[] nums) {
        for (int i = 1; i < nums.length; i++) {
            nums[i] += nums[i - 1];
        }
        return nums;
    }
}
--- Python
class Solution:
    def runningSum(self, nums: list[int]) -> list[int]:
        for i in range(1, len(nums)):
            nums[i] += nums[i - 1]
        return nums
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)**: one pass (the slow idea is O(n²)) |
| Space | **O(1)** extra: the answer is written in place |

## Important points

> [!IMPORTANT]
> This is your first **prefix sum**. It is one of the most useful tricks in DSA: once you have prefix sums, the sum of any range `l..r` is `prefix[r] - prefix[l - 1]` in O(1).

> [!TIP]
> "**Reuse the previous answer**" is the seed of dynamic programming. Whenever answer i looks like answer i−1 plus a little, try this.

## Common mistakes

> [!MISTAKE]
> Starting the loop at `i = 0`: then `nums[i - 1]` is `nums[-1]`, which is out of bounds in C++/Java (and silently the last element in Python).

> [!NOTE]
> Changing the input in place is fine here, but in an interview ask first: "Can I modify the input?" If not, build a new array.

## Check yourself

```quiz
Running sum of [3, 1, 2]?
- [3, 1, 2]
+ [3, 4, 6]
- [6, 3, 2]
> 3, then 3 + 1 = 4, then 4 + 2 = 6.
```
