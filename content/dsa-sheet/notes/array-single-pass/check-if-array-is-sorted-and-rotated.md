## The problem

Return **true** if `nums` could be a **sorted** array (non-decreasing) that was then **rotated** some number of places. Rotating by 0 counts too. Duplicates are allowed.

> [!EXAMPLE]
> **Input:** nums = [3, 4, 5, 1, 2]
>
> **Output:** true (it is [1, 2, 3, 4, 5] rotated by 3)
>
> **Input:** nums = [2, 1, 3, 4]
>
> **Output:** false

## How to think about it

**Brute force:** try every rotation, and check whether it is sorted. That's n rotations × n checks = **O(n²)**.

**The key observation.** Picture a sorted array written around a **circle**. Walking around the circle, the values only go **up**, except in **one** place: where the largest value is followed by the smallest. Rotating doesn't change the circle, so:

1. Compare every element with the **next one around the circle**: `nums[i]` with `nums[(i + 1) % n]`. The `% n` makes the last element compare with the first.
2. Count the **breaks**: places where a value is bigger than the next one.
3. Sorted and rotated ⇔ **at most one** break.

```boxes
title: [3, 4, 5, 1, 2] read around the circle
3 → 4 = up : ok
4 → 5 = up : ok
5 → 1 = down : break : the only break
1 → 2 = up : ok
2 → 3 = up : ok : last wraps to first
```

## Dry run

```trace
title: nums = [3, 4, 5, 1, 2]
lang: cpp
int breaks = 0;
for (int i = 0; i < n; i++) {
    if (nums[i] > nums[(i + 1) % n]) breaks++;
}
return breaks <= 1;
===
1 | nums=[3,4,5,1,2] breaks=0 |
2 | i=0@nums j=1@nums | j = (i + 1) % n is the next element around the circle.
3 | | 3 > 4? No.
2 | i=1@nums j=2@nums |
3 | | 4 > 5? No.
2 | i=2@nums j=3@nums |
3 | breaks=1 | 5 > 1? Yes: the one place where the order drops.
2 | i=3@nums j=4@nums |
3 | | 1 > 2? No.
2 | i=4@nums j=0@nums | The last element wraps around to compare with the first.
3 | | 2 > 3? No.
5 | -j | breaks = 1, which is at most 1, so the answer is true.
```

For [2, 1, 3, 4] the breaks are 2 > 1 and, wrapping around, 4 > 2. That's **2 breaks**, so the answer is false.

## Code

```code
--- C++
bool check(vector<int>& nums) {
    int n = nums.size(), breaks = 0;
    for (int i = 0; i < n; i++) {
        if (nums[i] > nums[(i + 1) % n]) breaks++;
    }
    return breaks <= 1;
}
--- Java
static boolean check(int[] nums) {
    int n = nums.length, breaks = 0;
    for (int i = 0; i < n; i++) {
        if (nums[i] > nums[(i + 1) % n]) breaks++;
    }
    return breaks <= 1;
}
--- Python
def check(nums: list[int]) -> bool:
    n = len(nums)
    breaks = 0
    for i in range(n):
        if nums[i] > nums[(i + 1) % n]:
            breaks += 1
    return breaks <= 1
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(1)** |

## Important points

> [!NOTE]
> An array that is **already sorted** has 0 breaks inside, plus the wrap-around comparison (last > first), which is 1 break, unless all values are equal. Either way it is at most 1, so it correctly returns true.

> [!TIP]
> The plain version of this question, "**is the array sorted?**", is the same loop **without** the wrap-around: compare `nums[i]` with `nums[i + 1]` for i from 0 to n − 2, and return false at the first break.

## Common mistakes

> [!MISTAKE]
> Forgetting the wrap-around comparison. Then [2, 1, 3, 4] has only one break inside the array, and you'd wrongly answer true.

> [!MISTAKE]
> Using `>=` instead of `>`. Equal neighbours (like [1, 1, 1]) are allowed in a non-decreasing array.

## Check yourself

```quiz
How many breaks does [1, 2, 3] have, counting the wrap-around?
- 0
+ 1
- 2
> Inside the array there are none, but the wrap-around compares 3 with 1, and 3 > 1 is a break. One break is allowed, so the answer is true.
```
