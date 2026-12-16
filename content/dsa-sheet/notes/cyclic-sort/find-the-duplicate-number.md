## The problem

`nums` has **n + 1** integers, each between **1 and n**. So at least one value repeats. There is exactly **one** repeated value (it may appear more than twice). Find it **without changing the array** and with **O(1) extra space**.

> [!EXAMPLE]
> **Input:** nums = [1, 3, 4, 2, 2]
>
> **Output:** 2

## What the rules leave you with

| Usual tool | Why it's not allowed |
| --- | --- |
| Sort, then compare neighbours | changes the array |
| Mark seen values by making them negative | changes the array |
| Hash set of seen values | O(n) extra space |

So each approach below only **reads** the array, and uses a few variables.

## 1. Brute force: compare every pair

**Idea.** Compare each element with all the later ones. The first equal pair is the duplicate.

1. For every pair i < j: if `nums[i] == nums[j]`, return it.

**On the example** ([1, 3, 4, 2, 2]): 1 has no equal, 3 has none, 4 has none, and the first 2 equals the second → **2**.

```code
--- C++
int findDuplicate(vector<int>& nums) {
    int n = nums.size();
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (nums[i] == nums[j]) return nums[i];
    return -1;
}
--- Java
static int findDuplicate(int[] nums) {
    int n = nums.length;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (nums[i] == nums[j]) return nums[i];
    return -1;
}
--- Python
def find_duplicate(nums: list[int]) -> int:
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] == nums[j]:
                return nums[i]
    return -1
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | About n² / 2 pairs. With n = 100 000, that's 5 billion. |
| Space | **O(1)** | Nothing stored. |

**What slows it down:** it never uses the fact that the values are only 1 to n.

## 2. Better: binary search on the value

**Idea.** Don't search the array; search the **values** 1 to n. Pick a middle value `mid`, and count how many elements are **at most mid**.

- If nothing up to mid repeats, at most `mid` elements can be that small.
- If the count is **more than mid**, there are too many, so the duplicate is **mid or smaller**.

1. `lo = 1`, `hi = n`.
2. While `lo < hi`: take `mid`, and count the elements `<= mid`.
3. If `count > mid`, set `hi = mid`. Otherwise set `lo = mid + 1`.
4. When lo and hi meet, that value is the duplicate.

**On the example** (n = 4):

- lo = 1, hi = 4, mid = 2: elements <= 2 are 1, 2, 2 → count 3 > 2 → hi = 2
- lo = 1, hi = 2, mid = 1: only 1 → count 1, not more than 1 → lo = 2
- lo = hi = **2**

```code
--- C++
int findDuplicate(vector<int>& nums) {
    int lo = 1, hi = (int)nums.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2, count = 0;
        for (int x : nums)
            if (x <= mid) count++;
        if (count > mid) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}
--- Java
static int findDuplicate(int[] nums) {
    int lo = 1, hi = nums.length - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2, count = 0;
        for (int x : nums)
            if (x <= mid) count++;
        if (count > mid) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}
--- Python
def find_duplicate(nums: list[int]) -> int:
    lo, hi = 1, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        count = sum(1 for x in nums if x <= mid)
        if count > mid:
            hi = mid
        else:
            lo = mid + 1
    return lo
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | One pass over the array for each halving of the values. |
| Space | **O(1)** | A few numbers. |

**What slows it down:** it reads the whole array about log n times. The values can guide us through the array directly.

## 3. Optimal: read the array as a linked list

**Idea.** Treat each index as a node, and `nums[i]` as an arrow **from i to nums[i]**. Every value is between 1 and n, so every arrow points at a valid index.

```boxes
title: nums = [1, 3, 4, 2, 2] as arrows i → nums[i]
0 → 1 = start here
1 → 3 = next
3 → 2 = next
2 → 4 = next
4 → 2 = back to 2 : a cycle
```

Two indexes (2 and 4) both point at **2**: that's the duplicate. When two arrows enter the same node, following the arrows from 0 must end up going round a **cycle**, and the duplicate is the node where the cycle **starts**.

Finding the start of a cycle is **Floyd's algorithm**, also called the tortoise and the hare:

1. **Phase 1, find a meeting point.** `slow` moves one arrow at a time, `fast` moves two. Inside the cycle, fast gains one step per move, so they must meet.
2. **Phase 2, find the entrance.** Put `slow` back at the start (0). Now move **both one step at a time**. They meet exactly at the entrance of the cycle, which is the duplicate.

> [!NOTE]
> Why does phase 2 work? If the path from 0 to the entrance has length **a**, the maths of phase 1 shows the meeting point is also **a** steps (going round the cycle) away from the entrance. So two pointers, one from 0 and one from the meeting point, reach the entrance together.

### Dry run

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

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Each phase takes at most about n steps. |
| Space | **O(1)** | Two indexes, and the array isn't changed. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every pair | O(n²) | O(1) | To start the discussion. |
| Binary search on the value | O(n log n) | O(1) | Easier to explain and to invent. |
| **Floyd's cycle** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!INTERVIEW]
> This trick is **hard to invent**. Interviewers mostly want to see you reason through the rules first ("can't sort, can't use a set…"). Offering the binary search before Floyd's cycle shows that reasoning well.

> [!TIP]
> Floyd's algorithm comes back in linked list questions (**Linked List Cycle II**), where the arrows are real `next` pointers.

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
