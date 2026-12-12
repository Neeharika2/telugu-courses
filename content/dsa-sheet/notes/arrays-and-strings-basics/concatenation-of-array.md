## The problem

*LeetCode 1929.* Given `nums` of length n, return `ans` of length **2n** where `ans[i] = nums[i]` and `ans[i + n] = nums[i]`. In other words, `nums` followed by itself.

> [!EXAMPLE]
> **Input:** nums = [1, 2, 1]
>
> **Output:** [1, 2, 1, 1, 2, 1]

## How to think about it

Make an array of size 2n. Each element of `nums` goes to **two** places: its own index `i`, and `i + n`.

```trace
title: nums = [1, 2, 1]
lang: cpp
vector<int> ans(2 * n);
for (int i = 0; i < n; i++) {
    ans[i] = nums[i];
    ans[i + n] = nums[i];
}
===
1 | nums=[1,2,1] n=3 ans=[0,0,0,0,0,0] | Six empty slots.
2 | i=0@nums |
3 | ans[0]=1 |
4 | ans[3]=1 | The same value, n places later.
2 | i=1@nums |
3 | ans[1]=2 |
4 | ans[4]=2 |
2 | i=2@nums |
3 | ans[2]=1 |
4 | ans[5]=1 | Both halves are filled.
```

## Code

```code
--- C++
class Solution {
public:
    vector<int> getConcatenation(vector<int>& nums) {
        int n = nums.size();
        vector<int> ans(2 * n);
        for (int i = 0; i < n; i++) {
            ans[i] = nums[i];
            ans[i + n] = nums[i];
        }
        return ans;
    }
};
--- Java
class Solution {
    public int[] getConcatenation(int[] nums) {
        int n = nums.length;
        int[] ans = new int[2 * n];
        for (int i = 0; i < n; i++) {
            ans[i] = nums[i];
            ans[i + n] = nums[i];
        }
        return ans;
    }
}
--- Python
class Solution:
    def getConcatenation(self, nums: list[int]) -> list[int]:
        return nums + nums
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(n)** for the answer |

## Important points

> [!TIP]
> **Create the result with the right size first** (`vector<int> ans(2 * n)`, `new int[2 * n]`), then fill by index. It's faster than growing it one element at a time, and the indexes make the intent clear.

> [!NOTE]
> The idea of "the array followed by itself" is a real trick: it turns **circular** problems (where the end wraps round to the start) into normal ones. You'll meet it in "Next Greater Element II".

## Common mistakes

> [!MISTAKE]
> `vector<int> ans;` (empty) and then `ans[i] = ...`: writing into slots that don't exist. Either give it a size, or use `push_back`.

## Check yourself

```quiz
For nums of length 4, where does nums[1] appear in ans?
- index 1 only
+ indexes 1 and 5
- indexes 1 and 2
> At i = 1 and at i + n = 1 + 4 = 5.
```
