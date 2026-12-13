## The idea: change the array without a second array

Interviewers often add "**do it in place**": rearrange the array using only **O(1)** extra space. The tool for that is **two index variables** (pointers) moving through the same array.

| Pattern | Pointers | Used for |
| --- | --- | --- |
| **Read / write** | `read` visits every element; `write` marks where the next kept element goes | remove duplicates, move zeroes, remove an element |
| **Two ends** | `lo` from the left, `hi` from the right, moving towards each other | reverse, palindrome, rotate |
| **From the back** | start at the last free slot and fill **backwards** | merging into an array that has empty space at the end |

## Step by step: the read / write pattern

Say you must remove every `3` from `[3, 2, 2, 3]` and return how many elements are left.

1. `write = 0`: the next kept element goes to index 0.
2. `read` walks every index.
3. If `nums[read]` should be **kept**, copy it to `nums[write]` and move `write` forward.
4. If not, do nothing: `write` stays, so a later kept element will overwrite this slot.
5. At the end, the first `write` elements are the answer, and `write` is the count.

```trace
title: Remove every 3 from [3, 2, 2, 3]
lang: cpp
int write = 0;
for (int read = 0; read < n; read++) {
    if (nums[read] != val) {
        nums[write] = nums[read];
        write++;
    }
}
return write;
===
1 | nums=[3,2,2,3] val=3 write=0@nums | write points at the slot for the next kept value.
2 | read=0@nums | read looks at 3.
3 | | 3 is the value to remove: skip it. write does not move.
2 | read=1@nums | 2: keep it.
4 | nums[0]=2 | Copy it into the write slot.
5 | write=1@nums |
2 | read=2@nums | 2: keep it.
4 | nums[1]=2 |
5 | write=2@nums |
2 | read=3@nums | 3: skip.
8 | -read | The kept part is nums[0..1] = [2, 2]. Return 2.
```

> [!IMPORTANT]
> The rule that keeps this correct: **everything before `write` is finished**, and `write <= read` always. Because `write` never passes `read`, you never overwrite a value you haven't read yet.

## The two-ends pattern: reverse in place

```code
--- C++
void reverseRange(vector<int>& a, int lo, int hi) {
    while (lo < hi) {
        swap(a[lo], a[hi]);
        lo++;
        hi--;
    }
}
--- Java
static void reverseRange(int[] a, int lo, int hi) {
    while (lo < hi) {
        int t = a[lo];
        a[lo] = a[hi];
        a[hi] = t;
        lo++;
        hi--;
    }
}
--- Python
def reverse_range(a, lo, hi):
    while lo < hi:
        a[lo], a[hi] = a[hi], a[lo]
        lo += 1
        hi -= 1
```

## Common mistakes

> [!MISTAKE]
> Deleting elements one by one with `erase` / `remove` inside a loop. Each delete shifts everything after it, which makes the whole thing **O(n²)**. The read / write pattern does it in one pass.

> [!MISTAKE]
> Forgetting that the problem may only care about the **first k** elements. Whatever is left after index k doesn't matter, so don't waste time clearing it.

## Quick check

```quiz
In the read / write pattern, which statement is always true?
+ write <= read
- write >= read
- write == read
> write moves only when an element is kept, and read moves every round, so write can never get ahead of read.
```
