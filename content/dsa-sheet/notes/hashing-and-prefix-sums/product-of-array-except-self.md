## The problem

Return an array `answer` where `answer[i]` is the **product of every element except `nums[i]`**. Do it in O(n) time **without using division**.

> [!EXAMPLE]
> **Input:** nums = [1, 2, 3, 4]
>
> **Output:** [24, 12, 8, 6]

## How to think about it

**With division** it would be easy: total product ÷ nums[i]. But division is not allowed (and breaks when there's a 0).

**Split "everything except i" into two parts:**

```boxes
title: answer[2] for [1, 2, 3, 4]
left of index 2 = 1 × 2 = 2 : everything before
right of index 2 = 4 : everything after
answer[2] = 2 × 4 = 8
```

So `answer[i] = (product of everything to the left of i) × (product of everything to the right of i)`. Both can be built in one pass each:

1. **Left pass** (left to right): keep `left`, the product of everything before i. Write it into `answer[i]`, then multiply `left` by `nums[i]`.
2. **Right pass** (right to left): keep `right`, the product of everything after i. Multiply it into `answer[i]`, then multiply `right` by `nums[i]`.

Using the answer array for the left products means no extra arrays are needed.

## Dry run

```trace
title: nums = [1, 2, 3, 4]
lang: cpp
vector<int> answer(n, 1);
int left = 1;
for (int i = 0; i < n; i++) {
    answer[i] = left;
    left *= nums[i];
}
int right = 1;
for (int i = n - 1; i >= 0; i--) {
    answer[i] *= right;
    right *= nums[i];
}
===
1 | nums=[1,2,3,4] answer=[1,1,1,1] |
2 | left=1 | Nothing is to the left of index 0: the product of nothing is 1.
3 | i=0@nums |
4 | answer[0]=1 | Left of 0: nothing, 1.
5 | left=1 | 1 × 1
3 | i=1@nums |
4 | answer[1]=1 | Left of 1: just 1.
5 | left=2 | 1 × 2
3 | i=2@nums |
4 | answer[2]=2 | Left of 2: 1 × 2.
5 | left=6 |
3 | i=3@nums |
4 | answer[3]=6 | Left of 3: 1 × 2 × 3.
5 | left=24 | The left pass is done: answer holds the left products.
7 | right=1 -left | Now from the right. Nothing is to the right of index 3.
8 | i=3@nums |
9 | answer[3]=6 | 6 × 1: index 3 is finished.
10 | right=4 |
8 | i=2@nums |
9 | answer[2]=8 | 2 × 4
10 | right=12 |
8 | i=1@nums |
9 | answer[1]=12 | 1 × 12
10 | right=24 |
8 | i=0@nums |
9 | answer[0]=24 | 1 × 24
10 | right=24 |
8 | -i | The answer is [24, 12, 8, 6].
```

## Code

```code
--- C++
vector<int> productExceptSelf(vector<int>& nums) {
    int n = nums.size();
    vector<int> answer(n, 1);
    int left = 1;
    for (int i = 0; i < n; i++) {
        answer[i] = left;
        left *= nums[i];
    }
    int right = 1;
    for (int i = n - 1; i >= 0; i--) {
        answer[i] *= right;
        right *= nums[i];
    }
    return answer;
}
--- Java
static int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] answer = new int[n];
    int left = 1;
    for (int i = 0; i < n; i++) {
        answer[i] = left;
        left *= nums[i];
    }
    int right = 1;
    for (int i = n - 1; i >= 0; i--) {
        answer[i] *= right;
        right *= nums[i];
    }
    return answer;
}
--- Python
def product_except_self(nums: list[int]) -> list[int]:
    n = len(nums)
    answer = [1] * n
    left = 1
    for i in range(n):
        answer[i] = left
        left *= nums[i]
    right = 1
    for i in range(n - 1, -1, -1):
        answer[i] *= right
        right *= nums[i]
    return answer
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)**: two passes |
| Space | **O(1)** extra (the answer array doesn't count) |

## Important points

> [!TIP]
> Zeros need no special case. With one zero, every answer except at the zero's position contains that zero, so it's 0; the zero's own answer is the product of the rest. Both passes produce exactly that.

> [!INTERVIEW]
> The first version people think of uses **two extra arrays**, `leftProduct` and `rightProduct`. Say that first, then improve it by reusing the answer array and a single `right` variable. Showing that improvement is the point of the question.

## Common mistakes

> [!MISTAKE]
> Writing `left *= nums[i]` **before** `answer[i] = left`. Then answer[i] includes nums[i] itself, which is exactly what must be left out.

## Check yourself

```quiz
What is the answer for [2, 0, 5]?
- [0, 0, 0]
+ [0, 10, 0]
- [0, 10, 5]
> answer[1] = 2 × 5 = 10. The other two both include the 0.
```
