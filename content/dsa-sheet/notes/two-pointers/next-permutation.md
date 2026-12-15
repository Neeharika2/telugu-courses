## The problem

Rearrange `nums` into the **next permutation** in dictionary order: the next larger arrangement of the same values. If it's already the largest (sorted descending), wrap around to the smallest (sorted ascending). Do it in place.

> [!EXAMPLE]
> **Input:** nums = [1, 2, 3] → **Output:** [1, 3, 2]
>
> **Input:** nums = [3, 2, 1] → **Output:** [1, 2, 3]
>
> **Input:** nums = [1, 3, 5, 4, 2] → **Output:** [1, 4, 2, 3, 5]

## How to think about it

Think of the array as a **number**: [1, 3, 5, 4, 2] is 13542. We want the **next bigger number** using the same digits: 14235.

**Step 1: find the pivot.** Walk from the right while the values keep **rising** (read right to left). The tail **5 4 2** is in **descending** order: it's already as large as it can be, so changing only the tail can't make a bigger number. The first element that breaks the rise is the **pivot**: `nums[i] < nums[i + 1]`. Here that's **3** (index 1).

**Step 2: find who replaces the pivot.** To grow the number as **little** as possible, swap the pivot with the **smallest value in the tail that is bigger than it**. Because the tail is descending, that's the **rightmost** value greater than the pivot: here **4**.

**Step 3: swap them.** [1, **4**, 5, **3**, 2]. The tail **5 3 2** is still descending.

**Step 4: reverse the tail.** After the pivot grew, the tail should be as **small** as possible, which means ascending. Reversing a descending tail makes it ascending: [1, 4, **2, 3, 5**].

> [!NOTE]
> If no pivot exists (the whole array is descending, like [3, 2, 1]), this is the largest permutation. Skip steps 2 and 3 and reverse the whole array to get the smallest: [1, 2, 3].

## Dry run

```trace
title: nums = [1, 3, 5, 4, 2]
lang: cpp
int i = n - 2;
while (i >= 0 && nums[i] >= nums[i + 1]) i--;
if (i >= 0) {
    int j = n - 1;
    while (nums[j] <= nums[i]) j--;
    swap(nums[i], nums[j]);
}
reverse(nums.begin() + i + 1, nums.end());
===
1 | nums=[1,3,5,4,2] i=3@nums | Start at the second-to-last element.
2 | i=2@nums | 4 >= 2: still rising from the right. Move left.
2 | i=1@nums | 5 >= 4: still rising. Move left.
2 | | 3 < 5: the rise breaks. The pivot is 3, at index 1.
4 | j=4@nums | Look for the rightmost value bigger than 3.
5 | j=3@nums | 2 <= 3: too small. Move left.
5 | | 4 > 3: found it.
6 | nums[1]=4 nums[3]=3 | Swap pivot and 4: [1, 4, 5, 3, 2].
8 | nums[2]=2 nums[4]=5 -j | Reverse the tail after index 1 (5 3 2 → 2 3 5): [1, 4, 2, 3, 5].
```

## Code

```code
--- C++
void nextPermutation(vector<int>& nums) {
    int n = nums.size(), i = n - 2;
    while (i >= 0 && nums[i] >= nums[i + 1]) i--;
    if (i >= 0) {
        int j = n - 1;
        while (nums[j] <= nums[i]) j--;
        swap(nums[i], nums[j]);
    }
    reverse(nums.begin() + i + 1, nums.end());
}
--- Java
static void nextPermutation(int[] nums) {
    int n = nums.length, i = n - 2;
    while (i >= 0 && nums[i] >= nums[i + 1]) i--;
    if (i >= 0) {
        int j = n - 1;
        while (nums[j] <= nums[i]) j--;
        int t = nums[i]; nums[i] = nums[j]; nums[j] = t;
    }
    for (int lo = i + 1, hi = n - 1; lo < hi; lo++, hi--) {
        int t = nums[lo]; nums[lo] = nums[hi]; nums[hi] = t;
    }
}
--- Python
def next_permutation(nums: list[int]) -> None:
    n = len(nums)
    i = n - 2
    while i >= 0 and nums[i] >= nums[i + 1]:
        i -= 1
    if i >= 0:
        j = n - 1
        while nums[j] <= nums[i]:
            j -= 1
        nums[i], nums[j] = nums[j], nums[i]
    nums[i + 1:] = reversed(nums[i + 1:])
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)**: at most three passes over the tail |
| Space | **O(1)** |

## Important points

> [!TIP]
> When i ends at −1 (no pivot), `reverse(nums.begin() + 0, …)` reverses the **whole** array. That's the wrap-around case, handled by the same line.

> [!INTERVIEW]
> Generating all permutations and picking the next one is O(n!·n): mention it only to rule it out. C++ has `std::next_permutation`, but the interviewer wants you to write it.

## Common mistakes

> [!MISTAKE]
> Using `>` instead of `>=` in step 1. With duplicates, like [2, 2, 1], the strict check stops at the first 2 as the "pivot", but nothing after it is bigger, so the search for j runs off the front of the array. Equal neighbours must count as "still rising".

> [!MISTAKE]
> **Sorting** the tail instead of reversing it. It gives the right answer but costs O(n log n); the tail is already descending, so a reverse is enough.

## Check yourself

```quiz
What is the next permutation of [1, 1, 5]?
- [5, 1, 1]
+ [1, 5, 1]
- [1, 1, 5]
> The pivot is the second 1 (1 < 5). Swap it with 5, then the tail (just one value) stays: [1, 5, 1].
```
