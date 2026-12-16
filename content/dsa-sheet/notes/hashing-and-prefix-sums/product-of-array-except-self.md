## The problem

Return an array `answer` where `answer[i]` is the **product of every element except `nums[i]`**. Do it in O(n) time **without using division**.

> [!EXAMPLE]
> **Input:** nums = [1, 2, 3, 4]
>
> **Output:** [24, 12, 8, 6]

## 1. Brute force: multiply everything else

**Idea.** For each index `i`, multiply every element except `nums[i]`.

1. For each `i`, start a product at 1.
2. Multiply in every `nums[j]` with `j != i`.
3. Store it as `answer[i]`.

```code
--- C++
vector<int> productExceptSelf(vector<int>& nums) {
    int n = nums.size();
    vector<int> answer(n);
    for (int i = 0; i < n; i++) {
        int product = 1;
        for (int j = 0; j < n; j++)
            if (j != i) product *= nums[j];
        answer[i] = product;
    }
    return answer;
}
--- Java
static int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] answer = new int[n];
    for (int i = 0; i < n; i++) {
        int product = 1;
        for (int j = 0; j < n; j++)
            if (j != i) product *= nums[j];
        answer[i] = product;
    }
    return answer;
}
--- Python
def product_except_self(nums: list[int]) -> list[int]:
    n = len(nums)
    answer = []
    for i in range(n):
        product = 1
        for j in range(n):
            if j != i:
                product *= nums[j]
        answer.append(product)
    return answer
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | n − 1 multiplications for each of the n positions. |
| Space | **O(1)** extra | Apart from the answer. |

**What slows it down:** neighbouring positions repeat almost the same multiplications. The products **to the left** of i + 1 are the products to the left of i, times one more number.

> [!NOTE]
> Why not total product ÷ nums[i]? The question forbids division, and it breaks when the array contains a 0.

## 2. Better: prefix and suffix product arrays

**Idea.** Split "everything except i" into two parts:

```boxes
title: answer[2] for [1, 2, 3, 4]
left of index 2 = 1 × 2 = 2 : everything before
right of index 2 = 4 : everything after
answer[2] = 2 × 4 = 8
```

So `answer[i] = left[i] × right[i]`, where:

1. `left[i]` = product of everything **before** i. Build it left to right: `left[0] = 1`, `left[i] = left[i − 1] × nums[i − 1]`.
2. `right[i]` = product of everything **after** i. Build it right to left: `right[n − 1] = 1`, `right[i] = right[i + 1] × nums[i + 1]`.
3. Multiply them position by position.

```code
--- C++
vector<int> productExceptSelf(vector<int>& nums) {
    int n = nums.size();
    vector<int> left(n, 1), right(n, 1), answer(n);
    for (int i = 1; i < n; i++) left[i] = left[i - 1] * nums[i - 1];
    for (int i = n - 2; i >= 0; i--) right[i] = right[i + 1] * nums[i + 1];
    for (int i = 0; i < n; i++) answer[i] = left[i] * right[i];
    return answer;
}
--- Java
static int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] left = new int[n], right = new int[n], answer = new int[n];
    left[0] = 1;
    right[n - 1] = 1;
    for (int i = 1; i < n; i++) left[i] = left[i - 1] * nums[i - 1];
    for (int i = n - 2; i >= 0; i--) right[i] = right[i + 1] * nums[i + 1];
    for (int i = 0; i < n; i++) answer[i] = left[i] * right[i];
    return answer;
}
--- Python
def product_except_self(nums: list[int]) -> list[int]:
    n = len(nums)
    left, right = [1] * n, [1] * n
    for i in range(1, n):
        left[i] = left[i - 1] * nums[i - 1]
    for i in range(n - 2, -1, -1):
        right[i] = right[i + 1] * nums[i + 1]
    return [left[i] * right[i] for i in range(n)]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Three passes. |
| Space | **O(n)** extra | The `left` and `right` arrays. |

**What slows it down:** nothing in time, but the follow-up asks for **O(1) extra space** (the answer array doesn't count).

## 3. Optimal: the answer array holds the left products

**Idea.** Don't store `left` and `right` separately:

1. **Left pass** (left to right): keep `left`, the product of everything before i. Write it into `answer[i]`, then multiply `left` by `nums[i]`.
2. **Right pass** (right to left): keep `right`, the product of everything after i. Multiply it into `answer[i]`, then multiply `right` by `nums[i]`.

The answer array does the job of the `left` array, and `right` is a single running number.

### Dry run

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

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Two passes. |
| Space | **O(1)** extra | Two running products; the answer array doesn't count. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Multiply everything else | O(n²) | O(1) | To state the idea. |
| Prefix + suffix arrays | O(n) | O(n) | The clearest way to explain the idea. |
| **Answer array + running product** | **O(n)** | **O(1)** | The expected final answer. |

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
