## The problem

`nums` contains only **0s, 1s and 2s** (red, white and blue). Sort it **in place**, in one pass, without using the library sort.

> [!EXAMPLE]
> **Input:** nums = [2, 0, 2, 1, 1, 0]
>
> **Output:** [0, 0, 1, 1, 2, 2]

## How to think about it

**Two passes (counting):** count the 0s, 1s and 2s, then overwrite the array: that many 0s, then 1s, then 2s. That's O(n), and a fine first answer. The follow-up asks for **one pass**.

**One pass: the Dutch national flag.** Three pointers split the array into four regions:

| Region | Holds |
| --- | --- |
| `0 .. low − 1` | 0s (finished) |
| `low .. mid − 1` | 1s (finished) |
| `mid .. high` | not looked at yet |
| `high + 1 .. n − 1` | 2s (finished) |

Look at `nums[mid]` and act:

1. **It's 0:** swap it with `nums[low]` (the first 1, or itself). Both `low` and `mid` move right.
2. **It's 1:** it's already in the 1s region. Just move `mid` right.
3. **It's 2:** swap it with `nums[high]`, and move `high` left. **Don't move `mid`**: the value that came from `high` hasn't been looked at yet.

Stop when `mid > high`: the unknown region is empty.

## Dry run

```trace
title: nums = [2, 0, 2, 1, 1, 0]
lang: cpp
int low = 0, mid = 0, high = n - 1;
while (mid <= high) {
    if (nums[mid] == 0) {
        swap(nums[low], nums[mid]);
        low++;
        mid++;
    } else if (nums[mid] == 1) {
        mid++;
    } else {
        swap(nums[mid], nums[high]);
        high--;
    }
}
===
1 | nums=[2,0,2,1,1,0] low=0@nums mid=0@nums high=5@nums | Everything is unknown: mid..high is the whole array.
3 | | nums[mid] = 2.
10 | nums[0]=0 nums[5]=2 | Swap it with nums[high]: the 2 is now in the 2s region.
11 | high=4@nums | Don't move mid: the 0 that arrived hasn't been checked.
3 | | nums[mid] = 0.
4 | | Swap with nums[low]: it's the same slot, so nothing visible changes.
5 | low=1@nums |
6 | mid=1@nums |
3 | | nums[mid] = 0 again.
4 | | Swap with nums[low] (the same slot again).
5 | low=2@nums |
6 | mid=2@nums |
3 | | nums[mid] = 2.
10 | nums[2]=1 nums[4]=2 | Swap with nums[high].
11 | high=3@nums |
7 | | nums[mid] = 1: already in the right region.
8 | mid=3@nums |
7 | | nums[mid] = 1.
8 | mid=4 | mid > high: nothing unknown is left.
2 | | Done: [0, 0, 1, 1, 2, 2].
```

## Code

```code
--- C++
void sortColors(vector<int>& nums) {
    int low = 0, mid = 0, high = (int)nums.size() - 1;
    while (mid <= high) {
        if (nums[mid] == 0) {
            swap(nums[low], nums[mid]);
            low++;
            mid++;
        } else if (nums[mid] == 1) {
            mid++;
        } else {
            swap(nums[mid], nums[high]);
            high--;
        }
    }
}
--- Java
static void sortColors(int[] nums) {
    int low = 0, mid = 0, high = nums.length - 1;
    while (mid <= high) {
        if (nums[mid] == 0) {
            int t = nums[low]; nums[low] = nums[mid]; nums[mid] = t;
            low++;
            mid++;
        } else if (nums[mid] == 1) {
            mid++;
        } else {
            int t = nums[mid]; nums[mid] = nums[high]; nums[high] = t;
            high--;
        }
    }
}
--- Python
def sort_colors(nums: list[int]) -> None:
    low, mid, high = 0, 0, len(nums) - 1
    while mid <= high:
        if nums[mid] == 0:
            nums[low], nums[mid] = nums[mid], nums[low]
            low += 1
            mid += 1
        elif nums[mid] == 1:
            mid += 1
        else:
            nums[mid], nums[high] = nums[high], nums[mid]
            high -= 1
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)**: every step shrinks the unknown region by one |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> Why can `mid` move after swapping a 0, but not after swapping a 2? The value that comes from `low` is always a **1** (or the same 0), because everything between low and mid is a 1. The value that comes from `high` is **unknown**, so it must be checked.

> [!INTERVIEW]
> Mention the counting solution first, then the one-pass flag. The same partition idea powers **quicksort** and "move all negatives before positives".

## Common mistakes

> [!MISTAKE]
> Writing `while (mid < high)`. The element at `mid == high` is still unknown, so it would be skipped: [1, 0] would stay unsorted.

## Check yourself

```quiz
After processing nums[mid] = 2, which pointer does NOT move?
- high
+ mid
- both move
> mid stays, because the value just swapped in from high still has to be checked.
```
