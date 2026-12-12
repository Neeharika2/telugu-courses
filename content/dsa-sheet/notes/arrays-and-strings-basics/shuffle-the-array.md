## The problem

*LeetCode 1470.* `nums` has 2n elements: `[x1, x2, ..., xn, y1, y2, ..., yn]`. Return `[x1, y1, x2, y2, ..., xn, yn]`.

> [!EXAMPLE]
> **Input:** nums = [2, 5, 1, 3, 4, 7], n = 3
>
> **Output:** [2, 3, 5, 4, 1, 7]

## How to think about it

The x's are in the **first half** (indexes 0 to n−1), the y's in the **second half** (n to 2n−1). The partner of `x` at index `i` is at index `i + n`.

Build the answer by taking one from each half in turn:

```text
nums:   2  5  1 | 3  4  7
index:  0  1  2 | 3  4  5
        x1 x2 x3  y1 y2 y3

i = 0: take nums[0]=2, nums[3]=3
i = 1: take nums[1]=5, nums[4]=4
i = 2: take nums[2]=1, nums[5]=7
```

```trace
title: n = 3
lang: cpp
vector<int> ans;
for (int i = 0; i < n; i++) {
    ans.push_back(nums[i]);
    ans.push_back(nums[i + n]);
}
===
1 | nums=[2,5,1,3,4,7] n=3 ans=[] |
2 | i=0@nums |
3 | ans=[2] | x1.
4 | ans=[2,3] | Its partner y1 at index 0 + 3.
2 | i=1@nums |
3 | ans=[2,3,5] |
4 | ans=[2,3,5,4] |
2 | i=2@nums |
3 | ans=[2,3,5,4,1] |
4 | ans=[2,3,5,4,1,7] | Done.
```

## Code

```code
--- C++
class Solution {
public:
    vector<int> shuffle(vector<int>& nums, int n) {
        vector<int> ans;
        ans.reserve(2 * n);
        for (int i = 0; i < n; i++) {
            ans.push_back(nums[i]);
            ans.push_back(nums[i + n]);
        }
        return ans;
    }
};
--- Java
class Solution {
    public int[] shuffle(int[] nums, int n) {
        int[] ans = new int[2 * n];
        for (int i = 0; i < n; i++) {
            ans[2 * i] = nums[i];
            ans[2 * i + 1] = nums[i + n];
        }
        return ans;
    }
}
--- Python
class Solution:
    def shuffle(self, nums: list[int], n: int) -> list[int]:
        ans = []
        for i in range(n):
            ans.append(nums[i])
            ans.append(nums[i + n])
        return ans
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(n)** for the answer |

## Important points

> [!TIP]
> **Index arithmetic** is the whole trick: the Java version writes x's to even positions `2i` and y's to odd positions `2i + 1`. Write a small example with indexes under it (like the table above) and the formula appears.

## Common mistakes

> [!MISTAKE]
> Looping `i` up to `2n`: then `nums[i + n]` goes out of bounds. The loop runs over **pairs**, so only n times.

## Check yourself

```quiz
nums = [1, 2, 3, 4], n = 2. What is returned?
- [1, 2, 3, 4]
+ [1, 3, 2, 4]
- [3, 1, 4, 2]
> x's are 1, 2 and y's are 3, 4. Interleaved: 1, 3, 2, 4.
```
