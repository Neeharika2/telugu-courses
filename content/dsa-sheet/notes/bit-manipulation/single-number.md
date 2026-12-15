## The problem

Every element of `nums` appears **twice**, except one, which appears **once**. Find it, in O(n) time and **O(1) extra space**.

> [!EXAMPLE]
> **Input:** nums = [4, 1, 2, 1, 2]
>
> **Output:** 4

## How to think about it

- **Count with a hash map:** O(n) time, but O(n) space. Not allowed.
- **Sort, then check neighbours in pairs:** O(n log n).
- **XOR everything:** O(n) time, O(1) space.

Why XOR works, step by step:

1. `x ^ x = 0`: each pair cancels itself.
2. `x ^ 0 = x`: XOR with 0 changes nothing.
3. Order doesn't matter, so imagine the pairs moved next to each other: 4 ^ (1 ^ 1) ^ (2 ^ 2) = 4 ^ 0 ^ 0 = **4**.

## Dry run

```trace
title: nums = [4, 1, 2, 1, 2]
lang: cpp
int result = 0;
for (int x : nums) {
    result ^= x;
}
return result;
===
1 | nums=[4,1,2,1,2] result=0 |
2 | x=4 |
3 | result=4 | 0 ^ 4 = 4 (binary 100).
2 | x=1 |
3 | result=5 | 100 ^ 001 = 101 = 5.
2 | x=2 |
3 | result=7 | 101 ^ 010 = 111 = 7.
2 | x=1 |
3 | result=6 | 111 ^ 001 = 110 = 6. The 1s have cancelled.
2 | x=2 |
3 | result=4 | 110 ^ 010 = 100 = 4. The 2s have cancelled.
5 | -x | Only 4 is left.
```

## Code

```code
--- C++
int singleNumber(vector<int>& nums) {
    int result = 0;
    for (int x : nums) result ^= x;
    return result;
}
--- Java
static int singleNumber(int[] nums) {
    int result = 0;
    for (int x : nums) result ^= x;
    return result;
}
--- Python
def single_number(nums: list[int]) -> int:
    result = 0
    for x in nums:
        result ^= x
    return result
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(1)** |

## Important points

> [!INTERVIEW]
> Follow-up (LC 137): every element appears **three** times except one. XOR no longer works (three copies don't cancel). Count, for each of the 32 bit positions, how many numbers have that bit set; the count modulo 3 gives the single number's bit.

> [!TIP]
> XOR works for negative numbers too. It works on the bits, whatever they represent.

## Common mistakes

> [!MISTAKE]
> Starting `result` at the first element and then XOR-ing **all** elements, including the first again. That cancels the first element. Start at 0.

## Check yourself

```quiz
What does the XOR loop return for [7, 3, 3]?
+ 7
- 3
- 0
> The two 3s cancel, leaving 7.
```
