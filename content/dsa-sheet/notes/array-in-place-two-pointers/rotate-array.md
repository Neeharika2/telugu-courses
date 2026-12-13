## The problem

Rotate `nums` to the **right** by `k` steps: every element moves `k` places right, and elements that fall off the end come back at the front.

> [!EXAMPLE]
> **Input:** nums = [1, 2, 3, 4, 5, 6, 7], k = 3
>
> **Output:** [5, 6, 7, 1, 2, 3, 4]

## How to think about it

**Step 0: shrink k.** Rotating by `n` brings the array back to where it started. So rotating by `k` is the same as rotating by `k % n`. (For n = 7 and k = 10, rotate by 3.)

**Idea 1: rotate by one, k times.** Each single rotation moves every element: **O(n × k)**. Too slow when both are large.

**Idea 2: a second array.** The element at index `i` belongs at index `(i + k) % n`. Copy into a new array, then copy back. **O(n)** time, but **O(n)** extra space.

**Idea 3: three reversals (in place, O(1) space).** Look at what rotation does: the **last k** elements move to the front, and the **first n − k** move to the back. Reversals can do that:

1. **Reverse the whole array.** Now the last k elements are at the front, but backwards.
2. **Reverse the first k** elements. They're now in the right order.
3. **Reverse the rest.** Those are in the right order too.

```boxes
title: [1, 2, 3, 4, 5, 6, 7] rotated right by 3
start = [1, 2, 3, 4, 5, 6, 7] : the last 3 must come to the front
reverse all = [7, 6, 5, 4, 3, 2, 1] : right blocks, wrong order inside
reverse first 3 = [5, 6, 7, 4, 3, 2, 1] : the front block is fixed
reverse the rest = [5, 6, 7, 1, 2, 3, 4] : done
```

## Dry run

```trace
title: nums = [1, 2, 3, 4, 5, 6, 7], k = 3
lang: cpp
k %= n;
reverse(nums.begin(), nums.end());
reverse(nums.begin(), nums.begin() + k);
reverse(nums.begin() + k, nums.end());
===
1 | nums=[1,2,3,4,5,6,7] n=7 k=3 | k % 7 is still 3.
2 | nums=[7,6,5,4,3,2,1] | Reverse everything. 5, 6, 7 are now at the front, backwards.
3 | nums=[5,6,7,4,3,2,1] | Reverse indexes 0 to 2: the front block reads 5, 6, 7.
4 | nums=[5,6,7,1,2,3,4] | Reverse indexes 3 to 6: the back block reads 1, 2, 3, 4. Done.
```

Each reversal is the two-ends pattern from this topic's notes: swap the outer pair, move both ends in.

## Code

```code
--- C++
void rotate(vector<int>& nums, int k) {
    int n = nums.size();
    k %= n;
    reverse(nums.begin(), nums.end());
    reverse(nums.begin(), nums.begin() + k);
    reverse(nums.begin() + k, nums.end());
}
--- Java
static void rotate(int[] nums, int k) {
    int n = nums.length;
    k %= n;
    reverse(nums, 0, n - 1);
    reverse(nums, 0, k - 1);
    reverse(nums, k, n - 1);
}

static void reverse(int[] a, int lo, int hi) {
    while (lo < hi) {
        int t = a[lo];
        a[lo] = a[hi];
        a[hi] = t;
        lo++;
        hi--;
    }
}
--- Python
def rotate(nums: list[int], k: int) -> None:
    n = len(nums)
    k %= n

    def reverse(lo: int, hi: int) -> None:
        while lo < hi:
            nums[lo], nums[hi] = nums[hi], nums[lo]
            lo += 1
            hi -= 1

    reverse(0, n - 1)
    reverse(0, k - 1)
    reverse(k, n - 1)
```

## Complexity

| Approach | Time | Space |
| --- | --- | --- |
| rotate by one, k times | O(n × k) | O(1) |
| second array | O(n) | O(n) |
| **three reversals** | **O(n)** | **O(1)** |

## Important points

> [!TIP]
> **Rotating left** by `d` is the mirror image: reverse the first `d`, reverse the rest, then reverse the whole array. (Or rotate right by `n - d`.)

> [!INTERVIEW]
> Always start with `k %= n`. Interviewers test it with `k` bigger than `n`, like nums = [1, 2], k = 3.

## Common mistakes

> [!MISTAKE]
> Forgetting `k %= n`. With k > n, `nums.begin() + k` goes past the end (C++ undefined behaviour) or the indexes go out of range (Java).

> [!MISTAKE]
> Doing the reversals in the wrong order for the direction. Reverse **all first** for a right rotation; reverse **all last** for a left rotation.

## Check yourself

```quiz
What is [1, 2, 3, 4] rotated right by 6?
- [1, 2, 3, 4]
+ [3, 4, 1, 2]
- [4, 1, 2, 3]
> 6 % 4 = 2, so rotate right by 2: the last two elements (3, 4) move to the front.
```
