## The problem

`nums` has an **equal number** of positive and negative integers. Return an array where the signs **alternate**, **starting with a positive**, and the positives (and the negatives) keep their **original order**.

> [!EXAMPLE]
> **Input:** nums = [3, 1, -2, -5, 2, -4]
>
> **Output:** [3, -2, 1, -5, 2, -4]

## How to think about it

**Brute force:** copy the positives into one list and the negatives into another, then interleave them. That works: O(n) time, but **three** extra arrays.

**One pass, one result array.** In the answer, positives always sit at **even** indexes (0, 2, 4, …) and negatives at **odd** indexes (1, 3, 5, …). So keep two write positions:

1. `pos = 0`: where the next positive goes.
2. `neg = 1`: where the next negative goes.
3. Walk `nums` once. A positive goes to `result[pos]`, then `pos += 2`. A negative goes to `result[neg]`, then `neg += 2`.

Since you walk `nums` from left to right, each sign keeps its original order.

## Dry run

```trace
title: nums = [3, 1, -2, -5, 2, -4]
lang: cpp
vector<int> result(n);
int pos = 0, neg = 1;
for (int x : nums) {
    if (x > 0) {
        result[pos] = x;
        pos += 2;
    } else {
        result[neg] = x;
        neg += 2;
    }
}
===
1 | nums=[3,1,-2,-5,2,-4] result=[0,0,0,0,0,0] |
2 | pos=0@result neg=1@result | Positives go to even slots, negatives to odd slots.
3 | x=3 |
5 | result[0]=3 | Positive: write at pos.
6 | pos=2@result |
3 | x=1 |
5 | result[2]=1 |
6 | pos=4@result |
3 | x=-2 |
8 | result[1]=-2 | Negative: write at neg.
9 | neg=3@result |
3 | x=-5 |
8 | result[3]=-5 |
9 | neg=5@result |
3 | x=2 |
5 | result[4]=2 |
6 | pos=6 | pos is past the end now: all positives are placed.
3 | x=-4 |
8 | result[5]=-4 |
9 | neg=7 -x | Done: [3, -2, 1, -5, 2, -4].
```

## Code

```code
--- C++
vector<int> rearrangeArray(vector<int>& nums) {
    vector<int> result(nums.size());
    int pos = 0, neg = 1;
    for (int x : nums) {
        if (x > 0) {
            result[pos] = x;
            pos += 2;
        } else {
            result[neg] = x;
            neg += 2;
        }
    }
    return result;
}
--- Java
static int[] rearrangeArray(int[] nums) {
    int[] result = new int[nums.length];
    int pos = 0, neg = 1;
    for (int x : nums) {
        if (x > 0) {
            result[pos] = x;
            pos += 2;
        } else {
            result[neg] = x;
            neg += 2;
        }
    }
    return result;
}
--- Python
def rearrange_array(nums: list[int]) -> list[int]:
    result = [0] * len(nums)
    pos, neg = 0, 1
    for x in nums:
        if x > 0:
            result[pos] = x
            pos += 2
        else:
            result[neg] = x
            neg += 2
    return result
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(n)** for the result (needed: the answer is a new array) |

## Important points

> [!NOTE]
> Keeping the order **in place** with O(1) extra space is much harder (it needs rotations, O(n²)). That's why this problem returns a new array.

> [!INTERVIEW]
> Variant: the counts are **not equal**. Then interleave while both lists have values, and append the leftovers of the longer list at the end. Here you do need the two separate lists.

## Common mistakes

> [!MISTAKE]
> Swapping elements inside `nums` to fix the signs. Swaps change the order of the positives (or negatives), which the question forbids.

## Check yourself

```quiz
For nums = [-1, 1], what is the answer?
+ [1, -1]
- [-1, 1]
- The input is invalid
> The answer always starts with a positive: 1 goes to index 0 and -1 to index 1.
```
