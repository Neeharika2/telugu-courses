## The problem

`nums` is sorted in non-decreasing order. Remove the duplicates **in place** so each value appears once, keeping the order. Return `k`, the number of unique values. The first `k` elements of `nums` must hold them; what's after doesn't matter.

> [!EXAMPLE]
> **Input:** nums = [1, 1, 2, 2, 3]
>
> **Output:** k = 3, and nums starts with [1, 2, 3]

## 1. Brute force: put the values in an ordered set

**Idea.** A set keeps one copy of each value. An **ordered** set (C++ `set`, Java `TreeSet`) also keeps them sorted, which is the order we need. Put everything in, then copy the set back to the front of `nums`.

1. Insert every value into an ordered set.
2. Copy the set's values, in order, into `nums[0], nums[1], …`.
3. Return the set's size.

```code
--- C++
int removeDuplicates(vector<int>& nums) {
    set<int> unique(nums.begin(), nums.end());
    int k = 0;
    for (int x : unique) nums[k++] = x;
    return k;
}
--- Java
static int removeDuplicates(int[] nums) {
    TreeSet<Integer> unique = new TreeSet<>();
    for (int x : nums) unique.add(x);
    int k = 0;
    for (int x : unique) nums[k++] = x;
    return k;
}
--- Python
def remove_duplicates(nums: list[int]) -> int:
    unique = sorted(set(nums))
    nums[:len(unique)] = unique
    return len(unique)
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | Each insert into an ordered set costs O(log n). |
| Space | **O(n)** | The set. |

**What slows it down:** it ignores the best clue in the question: the array is **already sorted**, so duplicates are always next to each other. No set is needed.

## 2. Optimal: read / write pointers

**Idea.** Because the array is **sorted**, equal values sit **next to each other**. So a value is new exactly when it differs from the **last value you kept**.

1. The first element is always kept, so start with `write = 1`.
2. Walk `read` from index 1.
3. Compare `nums[read]` with `nums[write - 1]`, the last kept value.
4. Different? It's a new value: copy it to `nums[write]` and move `write` on.
5. The same? It's a duplicate: skip it.
6. Return `write`.

### Dry run

```trace
title: nums = [1, 1, 2, 2, 3]
lang: cpp
int write = 1;
for (int read = 1; read < n; read++) {
    if (nums[read] != nums[write - 1]) {
        nums[write] = nums[read];
        write++;
    }
}
return write;
===
1 | nums=[1,1,2,2,3] write=1@nums | nums[0] is always kept. The next unique value goes to index 1.
2 | read=1@nums |
3 | | nums[1] = 1, the last kept value is nums[0] = 1. A duplicate: skip.
2 | read=2@nums |
3 | | 2 differs from the last kept value (1). New!
4 | nums[1]=2 | Write it into the next slot.
5 | write=2@nums |
2 | read=3@nums |
3 | | 2 equals the last kept value nums[1] = 2. Skip.
2 | read=4@nums |
3 | | 3 differs from 2. New!
4 | nums[2]=3 |
5 | write=3@nums |
8 | -read | nums starts with [1, 2, 3]. Return k = 3.
```

```code
--- C++
int removeDuplicates(vector<int>& nums) {
    int write = 1;
    for (int read = 1; read < (int)nums.size(); read++) {
        if (nums[read] != nums[write - 1]) {
            nums[write] = nums[read];
            write++;
        }
    }
    return write;
}
--- Java
static int removeDuplicates(int[] nums) {
    int write = 1;
    for (int read = 1; read < nums.length; read++) {
        if (nums[read] != nums[write - 1]) {
            nums[write] = nums[read];
            write++;
        }
    }
    return write;
}
--- Python
def remove_duplicates(nums: list[int]) -> int:
    write = 1
    for read in range(1, len(nums)):
        if nums[read] != nums[write - 1]:
            nums[write] = nums[read]
            write += 1
    return write
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass. |
| Space | **O(1)** | Two indexes. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Ordered set | O(n log n) | O(n) | To state the idea; also works on **unsorted** input. |
| **Read / write** | **O(n)** | **O(1)** | The expected answer for sorted input. |

## Important points

> [!INTERVIEW]
> Follow-up (LC 80): "**allow each value at most twice**". Compare with `nums[write - 2]` instead of `nums[write - 1]`, starting with `write = 2`. The same idea works for "at most k times".

## Common mistakes

> [!MISTAKE]
> Comparing `nums[read]` with `nums[read - 1]` and writing at the same time. It works here, but comparing with the **last kept** value (`nums[write - 1]`) is the version that generalises to the "at most twice" follow-up.

## Check yourself

```quiz
What is k for [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]?
- 4
+ 5
- 10
> The unique values are 0, 1, 2, 3 and 4.
```
