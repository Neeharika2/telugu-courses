## The idea: two indexes, and a reason for every move

Many array and string questions don't need a second array or a hash map. **Two index variables** (pointers) walk the same data, and the whole solution is the **rule for moving them**. If you can say *why* a pointer moves, you can explain the solution in an interview.

> [!IMPORTANT]
> A pointer move is a **proof**, not a guess. "This element can never be part of a better answer, so I discard it" is a reason. "Try everything" is not.

The pattern comes in four shapes:

| Shape | How the pointers move | Questions |
| --- | --- | --- |
| **Both ends, towards each other** | compare the two ends, move the one that can't help | Valid Palindrome, Two Sum II, 3Sum, 4Sum, Container With Most Water, Trapping Rain Water |
| **Read / write** | `read` visits everything; `write` marks the next slot to keep | Move Zeroes, Remove Duplicates |
| **Three-way partition** | `low`, `mid`, `high` split the array into regions | Sort Colors |
| **Find a spot, then fix the tail** | scan from the right, swap, reverse the rest | Next Permutation |

## Both ends on a sorted array

In a **sorted** array, take the smallest (`left`) and the largest (`right`) value, and compare their sum with the target:

```boxes
title: Why each move is safe (sorted array, looking for a sum)
sum too small = move left : rule : right is already the biggest partner left can get, so left can never reach the target
sum too big = move right : rule : left is already the smallest partner right can get
sum equal = found it : rule : record it, then move both to look for more
```

Each step throws away one value for good, so the scan is **O(n)**. 3Sum and 4Sum are this same scan inside one or two outer loops: fix the first values, then search the rest from both ends.

## Read / write, step by step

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

## Reversing in place: both ends again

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
On a sorted array, left + right is bigger than the target. Which pointer moves?
- left
+ right
- both
> left is already the smallest value available, so pairing anything with the current right value is too big. right can never be part of an answer: move it.
```

```quiz
In the read / write pattern, which statement is always true?
+ write <= read
- write >= read
- write == read
> write moves only when an element is kept, and read moves every round, so write can never get ahead of read.
```
