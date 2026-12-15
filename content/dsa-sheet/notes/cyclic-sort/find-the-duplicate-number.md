## The problem

`nums` has **n + 1** integers, each between **1 and n**. So at least one value repeats. There is exactly **one** repeated value (it may appear more than twice). Find it **without changing the array** and with **O(1) extra space**.

> [!EXAMPLE]
> **Input:** nums = [1, 3, 4, 2, 2]
>
> **Output:** 2

## How to think about it

The usual tools are ruled out:

| Idea | Why it's not allowed |
| --- | --- |
| Sort, then compare neighbours | changes the array |
| Hash set of seen values | O(n) extra space |
| Mark visited by making nums[v] negative | changes the array |
| Two loops comparing every pair | O(n²): allowed, but too slow |

**The trick: read the array as a linked list.** Treat each index as a node, and `nums[i]` as an arrow **from i to nums[i]**. Every value is between 1 and n, so every arrow points at a valid index.

```boxes
title: nums = [1, 3, 4, 2, 2] as arrows i → nums[i]
0 → 1 = start here
1 → 3 = next
3 → 2 = next
2 → 4 = next
4 → 2 = back to 2 : a cycle
```

Two indexes (2 and 4) both point at **2**: that's the duplicate. When two arrows enter the same node, following the arrows from 0 must end up going round a **cycle**, and the duplicate is the node where the cycle **starts**.

Finding the start of a cycle is **Floyd's algorithm** (the tortoise and the hare):

1. **Phase 1, find a meeting point.** `slow` moves one arrow at a time, `fast` moves two. Inside the cycle, fast gains one step per move, so they must meet.
2. **Phase 2, find the entrance.** Put `slow` back at the start (0). Now move **both one step at a time**. They meet exactly at the entrance of the cycle, which is the duplicate.

> [!NOTE]
> Why does phase 2 work? If the path from 0 to the entrance has length **a**, the maths of phase 1 shows the meeting point is also **a** steps (going round the cycle) away from the entrance. So two pointers, one from 0 and one from the meeting point, reach the entrance together.

## Dry run

```trace
title: nums = [1, 3, 4, 2, 2]
lang: cpp
int slow = 0, fast = 0;
do {
    slow = nums[slow];
    fast = nums[nums[fast]];
} while (slow != fast);
slow = 0;
while (slow != fast) {
    slow = nums[slow];
    fast = nums[fast];
}
return slow;
===
1 | nums=[1,3,4,2,2] slow=0@nums fast=0@nums | Both start at index 0.
3 | slow=1@nums | slow follows one arrow: 0 → 1.
4 | fast=3@nums | fast follows two arrows: 0 → 1 → 3.
5 | | 1 ≠ 3: keep going.
3 | slow=3@nums | 1 → 3.
4 | fast=4@nums | 3 → 2 → 4.
5 | | 3 ≠ 4.
3 | slow=2@nums | 3 → 2.
4 | fast=4@nums | 4 → 2 → 4.
5 | | 2 ≠ 4.
3 | slow=4@nums | 2 → 4.
4 | fast=4@nums | 4 → 2 → 4.
5 | | They meet at index 4. Phase 1 is done.
6 | slow=0@nums | Phase 2: slow goes back to the start.
8 | slow=1@nums fast=2@nums | Both move one arrow: 0 → 1 and 4 → 2.
8 | slow=3@nums fast=4@nums | 1 → 3 and 2 → 4.
8 | slow=2@nums fast=2@nums | 3 → 2 and 4 → 2. They meet at 2.
11 | | The entrance of the cycle is 2: the duplicate.
```

## Code

```code
--- C++
int findDuplicate(vector<int>& nums) {
    int slow = 0, fast = 0;
    do {
        slow = nums[slow];
        fast = nums[nums[fast]];
    } while (slow != fast);
    slow = 0;
    while (slow != fast) {
        slow = nums[slow];
        fast = nums[fast];
    }
    return slow;
}
--- Java
static int findDuplicate(int[] nums) {
    int slow = 0, fast = 0;
    do {
        slow = nums[slow];
        fast = nums[nums[fast]];
    } while (slow != fast);
    slow = 0;
    while (slow != fast) {
        slow = nums[slow];
        fast = nums[fast];
    }
    return slow;
}
--- Python
def find_duplicate(nums: list[int]) -> int:
    slow = fast = 0
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break
    slow = 0
    while slow != fast:
        slow = nums[slow]
        fast = nums[fast]
    return slow
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(1)**, and the array is not changed |

## Important points

> [!INTERVIEW]
> This is a **hard-to-invent** trick: interviewers mostly want to see you reason through the constraints first ("can't sort, can't use a set…"). Floyd's algorithm comes back in the Linked Lists step (Linked List Cycle II), where it's more natural.

> [!TIP]
> Another O(1)-space answer: **binary search on the value**. For a guess `mid`, count how many elements are ≤ mid. If that count is more than mid, the duplicate is ≤ mid. That's O(n log n) time but easier to explain.

## Common mistakes

> [!MISTAKE]
> Using a normal `while (slow != fast)` loop for phase 1. Both start at 0, so the condition is false immediately and the loop never runs. Use `do … while`, or move once before the loop.

## Check yourself

```quiz
Why does index 0 work as a safe starting point?
+ No value is 0, so no arrow points back to index 0
- Index 0 always holds the duplicate
- The cycle always starts at 0
> Values are 1..n, so nothing points to 0. Starting there, you're on a path that leads into the cycle, so the meeting point of phase 2 is the cycle's entrance.
```
