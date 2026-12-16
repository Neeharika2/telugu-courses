## The problem

Split the array `nums` into `k` parts. Each part is a run of **neighbouring** numbers, and no part is empty. Every part has a sum. Make the **largest** of those sums as **small** as possible, and return it.

> [!EXAMPLE]
> **Input:** nums = [10, 5, 13, 4, 8], k = 3
>
> **Output:** 15
>
> Split it as [10, 5], [13] and [4, 8]. The sums are 15, 13 and 12, so the largest is 15.

**Allocate Minimum Pages** is the same problem in a story: `nums` holds the pages of some books in a row, and `k` students each take a run of neighbouring books. Make the heaviest load as light as possible.

## How many parts does a limit need?

Turn the question around. Suppose no part may have a sum above some `limit`. **How few parts are enough?** Fill each part as far as it goes:

1. Keep adding numbers to the current part.
2. If the next number would push the sum **over** the limit, start a new part with that number.

Here is the count for limit = 15:

```trace
title: nums = [10, 5, 13, 4, 8], limit = 15
lang: cpp
int parts = 1, sum = 0;
for (int i = 0; i < (int)nums.size(); i++) {
    if (sum + nums[i] > limit) {
        parts++;
        sum = 0;
    }
    sum += nums[i];
}
return parts;
===
1 | nums=[10,5,13,4,8] limit=15 parts=1 sum=0 | Start the first part, empty.
7 | i=0@nums sum=10 | 10 fits.
7 | i=1@nums sum=15 | 10 + 5 = 15: exactly the limit, so it fits.
3 | i=2@nums | 15 + 13 = 28: over the limit.
4 | parts=2 | Start a second part.
5 | sum=0 | The new part is empty.
7 | sum=13 | 13 goes into it.
3 | i=3@nums | 13 + 4 = 17: over the limit.
4 | parts=3 | Start a third part.
5 | sum=0 | The new part is empty.
7 | sum=4 | 4 goes into it.
7 | i=4@nums sum=12 | 4 + 8 = 12: fits.
9 | -i | 3 parts are enough.
```

A limit **works** when it needs **at most k** parts.

> [!TIP]
> Fewer than k parts is fine. Cut any part with two or more numbers in two, and no sum gets bigger. Repeat until there are exactly k parts.

## 1. Brute force: try every limit

**Idea.** Test the limits from the smallest possible one upwards. The first one that works is the answer.

1. Start with `limit = the biggest number`. A smaller limit can't work, because that number has to go somewhere.
2. Count the parts. If it's more than k, try `limit + 1`. Otherwise return the limit.

**On the example:** the biggest number is 13. Limit 13 → [10], [5], [13], [4, 8]: 4 parts, too many. Limit 14 → 4 parts again. Limit 15 → 3 parts → return **15**.

```code
--- C++
int partsNeeded(vector<int>& nums, int limit) {
    int parts = 1, sum = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (sum + nums[i] > limit) {
            parts++;
            sum = 0;
        }
        sum += nums[i];
    }
    return parts;
}

int splitArray(vector<int>& nums, int k) {
    int limit = *max_element(nums.begin(), nums.end());
    while (partsNeeded(nums, limit) > k) limit++;
    return limit;
}
--- Java
static int partsNeeded(int[] nums, int limit) {
    int parts = 1, sum = 0;
    for (int i = 0; i < nums.length; i++) {
        if (sum + nums[i] > limit) {
            parts++;
            sum = 0;
        }
        sum += nums[i];
    }
    return parts;
}

static int splitArray(int[] nums, int k) {
    int limit = 0;
    for (int x : nums) limit = Math.max(limit, x);
    while (partsNeeded(nums, limit) > k) limit++;
    return limit;
}
--- Python
def parts_needed(nums: list[int], limit: int) -> int:
    parts, total = 1, 0
    for x in nums:
        if total + x > limit:
            parts += 1
            total = 0
        total += x
    return parts

def split_array(nums: list[int], k: int) -> int:
    limit = max(nums)
    while parts_needed(nums, limit) > k:
        limit += 1
    return limit
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n · S)** | Up to S limits, where S is the sum of the array, and n numbers are read for each. S can be 10⁹. |
| Space | **O(1)** | A few numbers. |

**What slows it down:** one test rules out only **one** limit. But if limit 1 000 needs too many parts, so does every smaller limit.

## 2. Optimal: binary search on the limit

**Idea.** A bigger limit never needs **more** parts. So the limits, marked "at most k parts?", look like this:

```boxes
title: nums = [10, 5, 13, 4, 8], k = 3
limit 13 = no : 4 parts
limit 14 = no : 4 parts
limit 15 = yes : 3 parts : the first yes
limit 16 = yes : 3 parts
limit 17 and up = yes : 3 parts or fewer
```

First only "no", then only "yes", exactly like Koko's speeds. Binary search finds the **first yes**.

1. Set the range:
   - `lo = the biggest number`: no limit below it can work.
   - `hi = the sum of all the numbers`: everything fits in one part, so this always works.
2. While `lo < hi`, take `mid` and count its parts:
   - at most k parts: mid works, but a smaller limit might too: `hi = mid`
   - more than k parts: mid is too small: `lo = mid + 1`
3. When lo and hi meet, that's the smallest limit that works.

### Dry run

```trace
title: nums = [10, 5, 13, 4, 8], k = 3
lang: cpp
int lo = *max_element(nums.begin(), nums.end());
int hi = accumulate(nums.begin(), nums.end(), 0);
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (partsNeeded(nums, mid) <= k) hi = mid;
    else lo = mid + 1;
}
return lo;
===
1 | nums=[10,5,13,4,8] k=3 lo=13 | The biggest number is 13.
2 | hi=40 | The sum of all the numbers is 40.
4 | mid=26 | Try limit 26.
5 | parts=2 hi=26 | [10, 5] and [13, 4, 8]: 2 parts. It works, so try smaller.
4 | -parts mid=19 | Try limit 19.
5 | parts=3 hi=19 | [10, 5], [13, 4] and [8]: 3 parts. It works.
4 | -parts mid=16 | Try limit 16.
5 | parts=3 hi=16 | [10, 5], [13] and [4, 8]: 3 parts. It works.
4 | -parts mid=14 | Try limit 14.
6 | parts=4 lo=15 | [10], [5], [13] and [4, 8]: 4 parts. Too many, so go higher.
4 | -parts mid=15 | Try limit 15.
5 | parts=3 hi=15 | [10, 5], [13] and [4, 8]: 3 parts. It works.
3 | -mid -parts | lo and hi are both 15: the search is over.
8 | | Return 15.
```

```code
--- C++
int partsNeeded(vector<int>& nums, int limit) {
    int parts = 1, sum = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (sum + nums[i] > limit) {
            parts++;
            sum = 0;
        }
        sum += nums[i];
    }
    return parts;
}

int splitArray(vector<int>& nums, int k) {
    int lo = *max_element(nums.begin(), nums.end());
    int hi = accumulate(nums.begin(), nums.end(), 0);
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (partsNeeded(nums, mid) <= k) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}
--- Java
static int partsNeeded(int[] nums, int limit) {
    int parts = 1, sum = 0;
    for (int i = 0; i < nums.length; i++) {
        if (sum + nums[i] > limit) {
            parts++;
            sum = 0;
        }
        sum += nums[i];
    }
    return parts;
}

static int splitArray(int[] nums, int k) {
    int lo = 0, hi = 0;
    for (int x : nums) {
        lo = Math.max(lo, x);
        hi += x;
    }
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (partsNeeded(nums, mid) <= k) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}
--- Python
def parts_needed(nums: list[int], limit: int) -> int:
    parts, total = 1, 0
    for x in nums:
        if total + x > limit:
            parts += 1
            total = 0
        total += x
    return parts

def split_array(nums: list[int], k: int) -> int:
    lo, hi = max(nums), sum(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if parts_needed(nums, mid) <= k:
            hi = mid
        else:
            lo = mid + 1
    return lo
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n · log S)** | About 30 limits are tested, even when the sum S is 10⁹. Each test reads the n numbers once. |
| Space | **O(1)** | A few numbers. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Try every limit | O(n · S) | O(1) | To state the idea. |
| **Binary search on the limit** | **O(n · log S)** | **O(1)** | The expected answer. |

## Important points

> [!IMPORTANT]
> "Make the **largest** load as **small** as possible" means: binary search on the load, and test each one by filling the parts greedily. Shipping packages within D days (LeetCode 1011) is the same code.

> [!NOTE]
> In the books version, return **-1** when there are more students than books: each student needs at least one. LeetCode's version promises that k is never bigger than n.

> [!INTERVIEW]
> This can also be solved with dynamic programming in O(n² · k). Mention it, then give the binary search: it's shorter and much faster. It needs all the numbers to be **zero or more**, because a negative number could make a part lighter.

## Common mistakes

> [!MISTAKE]
> Starting at `lo = 0` or `lo = 1`. With a limit below the biggest number, that number doesn't fit in any part, and the count is wrong.

> [!MISTAKE]
> Sorting the array. The parts must be neighbours in the **original** order.

> [!MISTAKE]
> Starting a new part but dropping the number that didn't fit. It must be the first number of the new part, so `sum += nums[i]` runs every time.

## Check yourself

```quiz
nums = [4, 9, 2, 6], k = 2. What's the answer?
- 11
+ 13
- 15
> [4, 9] and [2, 6] have the sums 13 and 8. With [4] and [9, 2, 6] the largest is 17, and with [4, 9, 2] and [6] it's 15.
```
