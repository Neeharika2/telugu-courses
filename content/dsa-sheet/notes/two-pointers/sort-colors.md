## The problem

`nums` contains only **0s, 1s and 2s** (red, white and blue). Sort it **in place**, in one pass, without using the library sort.

> [!EXAMPLE]
> **Input:** nums = [2, 0, 2, 1, 1, 0]
>
> **Output:** [0, 0, 1, 1, 2, 2]

## 1. Brute force: the library sort

**Idea.** It's a sorting question, so sort.

```code
--- C++
void sortColors(vector<int>& nums) {
    sort(nums.begin(), nums.end());
}
--- Java
static void sortColors(int[] nums) {
    Arrays.sort(nums);
}
--- Python
def sort_colors(nums: list[int]) -> None:
    nums.sort()
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | A comparison sort. |
| Space | **O(1)** to O(log n) | Depends on the library. |

**What slows it down:** the question forbids the library sort, and it ignores the big clue: there are only **three** different values.

## 2. Better: count, then overwrite

**Idea.** With only 0, 1 and 2, you don't need to compare anything. Count each value, then write them back in order.

1. Count the 0s, 1s and 2s in one pass.
2. Overwrite the array: that many 0s, then 1s, then 2s.

```code
--- C++
void sortColors(vector<int>& nums) {
    int count0 = 0, count1 = 0, count2 = 0;

    for (int num : nums) {
        if (num == 0) count0++;
        else if (num == 1) count1++;
        else count2++;
    }

    int i = 0;

    while (count0--) nums[i++] = 0;
    while (count1--) nums[i++] = 1;
    while (count2--) nums[i++] = 2;
}
--- Java
static void sortColors(int[] nums) {
    int count0 = 0, count1 = 0, count2 = 0;

    for (int num : nums) {
        if (num == 0) count0++;
        else if (num == 1) count1++;
        else count2++;
    }

    int i = 0;

    while (count0-- > 0) nums[i++] = 0;
    while (count1-- > 0) nums[i++] = 1;
    while (count2-- > 0) nums[i++] = 2;
}
--- Python
def sort_colors(nums: list[int]) -> None:
    count0 = count1 = count2 = 0

    for num in nums:
        if num == 0:
            count0 += 1
        elif num == 1:
            count1 += 1
        else:
            count2 += 1

    i = 0

    for _ in range(count0):
        nums[i] = 0
        i += 1
    for _ in range(count1):
        nums[i] = 1
        i += 1
    for _ in range(count2):
        nums[i] = 2
        i += 1
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Two passes. |
| Space | **O(1)** | Three counters. |

> [!NOTE]
> `while (count0--)` checks the count, then lowers it, so the loop body runs exactly `count0` times. Java needs `while (count0-- > 0)`, because it doesn't treat a number as true or false.

**What slows it down:** nothing in big-O, but it reads the array **twice**. The follow-up asks for **one pass**.

## 3. Optimal: the Dutch national flag (one pass)

**Idea.** Three pointers split the array into four regions:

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

### Dry run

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

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass: each step shrinks the unknown region by one. |
| Space | **O(1)** | Three indexes. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Library sort | O(n log n) | O(1) | Not allowed here. |
| Count + overwrite | O(n), two passes | O(1) | A fine first answer. |
| **Dutch national flag** | **O(n), one pass** | **O(1)** | The expected answer. |

## Important points

> [!IMPORTANT]
> Why can `mid` move after swapping a 0, but not after swapping a 2? The value that comes from `low` is always a **1** (or the same 0), because everything between low and mid is a 1. The value that comes from `high` is **unknown**, so it must be checked.

> [!INTERVIEW]
> The same three-way partition powers **quicksort** with many equal keys, and "move all negatives before positives".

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
