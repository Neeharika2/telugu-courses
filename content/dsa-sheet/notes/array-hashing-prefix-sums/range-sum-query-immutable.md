## The problem

Build a class for an array `nums` that answers many queries `sumRange(left, right)`: the sum of `nums[left..right]`, both ends included. The array never changes.

> [!EXAMPLE]
> **Input:** nums = [-2, 0, 3, -5, 2, -1], queries (0, 2), (2, 5), (0, 5)
>
> **Output:** 1, -1, -3

## How to think about it

**Brute force:** loop from `left` to `right` for every query. One query costs O(n), so q queries cost **O(n × q)**.

**Do the work once, up front.** Build a prefix sum array in the constructor, and every query becomes **one subtraction**:

1. `prefix[0] = 0`, and `prefix[i + 1] = prefix[i] + nums[i]`. So `prefix[i]` is the sum of the first i elements.
2. `sumRange(left, right) = prefix[right + 1] − prefix[left]`: everything up to `right`, minus everything before `left`.

```boxes
title: sumRange(2, 5) on [-2, 0, 3, -5, 2, -1]
prefix[6] = -3 : sum of indexes 0..5
prefix[2] = -2 : sum of indexes 0..1 : the part to remove
answer = -3 − (−2) = -1 : sum of indexes 2..5
```

## Dry run

```trace
title: Building prefix for nums = [-2, 0, 3, -5, 2, -1]
lang: cpp
vector<int> prefix(n + 1, 0);
for (int i = 0; i < n; i++) {
    prefix[i + 1] = prefix[i] + nums[i];
}
// sumRange(2, 5)
return prefix[5 + 1] - prefix[2];
===
1 | nums=[-2,0,3,-5,2,-1] prefix=[0,0,0,0,0,0,0] |
2 | i=0@nums |
3 | prefix[1]=-2 | 0 + (−2)
2 | i=1@nums |
3 | prefix[2]=-2 | −2 + 0
2 | i=2@nums |
3 | prefix[3]=1 | −2 + 3
2 | i=3@nums |
3 | prefix[4]=-4 | 1 + (−5)
2 | i=4@nums |
3 | prefix[5]=-2 | −4 + 2
2 | i=5@nums |
3 | prefix[6]=-3 | −2 + (−1). Built once, in O(n).
6 | -i | Query (2, 5): prefix[6] − prefix[2] = −3 − (−2) = −1. O(1) per query.
```

## Code

```code
--- C++
class NumArray {
    vector<int> prefix;   // prefix[i] = sum of the first i numbers
public:
    NumArray(vector<int>& nums) : prefix(nums.size() + 1, 0) {
        for (int i = 0; i < (int)nums.size(); i++) {
            prefix[i + 1] = prefix[i] + nums[i];
        }
    }
    int sumRange(int left, int right) {
        return prefix[right + 1] - prefix[left];
    }
};
--- Java
class NumArray {
    private final int[] prefix;   // prefix[i] = sum of the first i numbers

    NumArray(int[] nums) {
        prefix = new int[nums.length + 1];
        for (int i = 0; i < nums.length; i++) {
            prefix[i + 1] = prefix[i] + nums[i];
        }
    }

    int sumRange(int left, int right) {
        return prefix[right + 1] - prefix[left];
    }
}
--- Python
class NumArray:
    def __init__(self, nums: list[int]):
        self.prefix = [0] * (len(nums) + 1)   # prefix[i] = sum of the first i numbers
        for i, x in enumerate(nums):
            self.prefix[i + 1] = self.prefix[i] + x

    def sumRange(self, left: int, right: int) -> int:
        return self.prefix[right + 1] - self.prefix[left]
```

## Complexity

| Step | Time | Space |
| --- | --- | --- |
| constructor | **O(n)** | O(n) |
| each query | **O(1)** | O(1) |

## Important points

> [!TIP]
> The `n + 1` size with `prefix[0] = 0` means `left = 0` needs no special case: `prefix[right + 1] − prefix[0]` just works.

> [!INTERVIEW]
> Follow-ups: the **2D version** (LC 304) uses prefix sums over rectangles. If the array **can change** between queries (LC 307), prefix sums are too slow to update; that needs a Fenwick tree or segment tree.

## Common mistakes

> [!MISTAKE]
> Using `prefix[right] − prefix[left]`. That drops `nums[right]`. With the "first i elements" convention, the right end is `right + 1`.

## Check yourself

```quiz
nums = [5, 1, 2]. What is prefix?
- [5, 6, 8]
+ [0, 5, 6, 8]
- [0, 5, 1, 2]
> prefix[0] = 0, then running totals: 5, 5 + 1 = 6, 6 + 2 = 8.
```
