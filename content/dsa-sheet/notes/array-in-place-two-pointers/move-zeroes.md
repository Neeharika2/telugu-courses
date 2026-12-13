## The problem

Move all `0`s to the **end** of `nums`, keeping the **order of the other elements**. Do it in place.

> [!EXAMPLE]
> **Input:** nums = [0, 1, 0, 3, 12]
>
> **Output:** [1, 3, 12, 0, 0]

## How to think about it

Think of it as "**keep the non-zeros, in order, at the front**". That's the read / write pattern:

1. `write = 0` is where the next non-zero belongs.
2. `read` walks every element.
3. If `nums[read]` is **not zero**, **swap** it with `nums[write]`, and move `write` on.
4. Zeros are skipped. Swapping (instead of copying) pushes the zeros backwards as we go, so nothing needs filling in at the end.

> [!NOTE]
> Why does a swap never break the order? Everything between `write` and `read` is a **zero** (all the non-zeros there were already moved). So the swap just trades a zero for the next non-zero.

## Dry run

```trace
title: nums = [0, 1, 0, 3, 12]
lang: cpp
int write = 0;
for (int read = 0; read < n; read++) {
    if (nums[read] != 0) {
        swap(nums[write], nums[read]);
        write++;
    }
}
===
1 | nums=[0,1,0,3,12] write=0@nums |
2 | read=0@nums |
3 | | A 0: skip it. write stays at index 0.
2 | read=1@nums |
3 | | 1 is not zero.
4 | nums[0]=1 nums[1]=0 | Swap it with the slot at write: the 0 moves back.
5 | write=1@nums |
2 | read=2@nums |
3 | | A 0: skip.
2 | read=3@nums |
3 | | 3 is not zero.
4 | nums[1]=3 nums[3]=0 | Swap nums[1] and nums[3].
5 | write=2@nums |
2 | read=4@nums |
3 | | 12 is not zero.
4 | nums[2]=12 nums[4]=0 | Swap nums[2] and nums[4].
5 | write=3@nums |
2 | -read | Done: [1, 3, 12, 0, 0].
```

## Code

```code
--- C++
void moveZeroes(vector<int>& nums) {
    int write = 0;
    for (int read = 0; read < (int)nums.size(); read++) {
        if (nums[read] != 0) {
            swap(nums[write], nums[read]);
            write++;
        }
    }
}
--- Java
static void moveZeroes(int[] nums) {
    int write = 0;
    for (int read = 0; read < nums.length; read++) {
        if (nums[read] != 0) {
            int t = nums[write];
            nums[write] = nums[read];
            nums[read] = t;
            write++;
        }
    }
}
--- Python
def move_zeroes(nums: list[int]) -> None:
    write = 0
    for read in range(len(nums)):
        if nums[read] != 0:
            nums[write], nums[read] = nums[read], nums[write]
            write += 1
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> A two-pass version is just as good: **copy** the non-zeros forward (read / write), then fill `nums[write..n-1]` with zeros. Use whichever you can explain more clearly.

> [!INTERVIEW]
> This is the same pattern as "move all negatives to the front" or "remove an element". If the question **doesn't** require keeping the order, you can use two pointers from both ends instead, with fewer writes.

## Common mistakes

> [!MISTAKE]
> Creating a new array and copying it back. It works, but uses O(n) extra space when the question asks for in place.

> [!MISTAKE]
> Swapping a zero to the **end** each time you see one (`swap(nums[i], nums[n-1])`). That changes the order of the non-zero elements.

## Check yourself

```quiz
How many swaps does the code do for [1, 2, 0]?
- 0
+ 2
- 3
> 1 and 2 are both non-zero, so each is swapped with itself (write == read). The code still counts them as swaps; they just change nothing.
```
