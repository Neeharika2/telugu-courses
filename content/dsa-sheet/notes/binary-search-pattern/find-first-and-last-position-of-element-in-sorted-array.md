## The problem

`nums` is sorted and **can have repeats**. Return the index of the **first** and the **last** `target`, or `[-1, -1]` if it isn't there. The question asks for **O(log n)**.

> [!EXAMPLE]
> **Input:** nums = [5, 7, 7, 8, 8, 10], target = 8
>
> **Output:** [3, 4]

## 1. Brute force: one scan

**Idea.** Walk through the array and note where the target appears.

1. Set `first = -1` and `last = -1`.
2. At each index holding the target: if `first` is still -1, set it. Always update `last`.

**On the example:** index 3 holds 8 → first = 3, last = 3. Index 4 holds 8 → last = 4. → [3, 4].

```code
--- C++
vector<int> searchRange(vector<int>& nums, int target) {
    int first = -1, last = -1;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (nums[i] == target) {
            if (first == -1) first = i;
            last = i;
        }
    }
    return {first, last};
}
--- Java
static int[] searchRange(int[] nums, int target) {
    int first = -1, last = -1;
    for (int i = 0; i < nums.length; i++) {
        if (nums[i] == target) {
            if (first == -1) first = i;
            last = i;
        }
    }
    return new int[]{first, last};
}
--- Python
def search_range(nums: list[int], target: int) -> list[int]:
    first = last = -1
    for i, x in enumerate(nums):
        if x == target:
            if first == -1:
                first = i
            last = i
    return [first, last]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | The whole array. |
| Space | **O(1)** | Two indexes. |

**What slows it down:** it doesn't use the sorted order at all.

## 2. Better: find one, then walk outwards

**Idea.** Use a normal binary search to find **any** copy of the target. All the copies are next to each other, so walk left and right from there.

1. Binary search. If the target isn't there, return [-1, -1].
2. From `mid`, move `first` left while the number before it is also the target.
3. Move `last` right while the number after it is also the target.

**On the example:** lo = 0, hi = 5, mid = 2 holds 7, too small → lo = 3. Then mid = 4 holds **8**. Walk left: index 3 is 8 too, index 2 isn't → first = 3. Walk right: index 5 isn't 8 → last = 4.

```code
--- C++
vector<int> searchRange(vector<int>& nums, int target) {
    int n = nums.size(), lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) {
            int first = mid, last = mid;
            while (first > 0 && nums[first - 1] == target) first--;
            while (last < n - 1 && nums[last + 1] == target) last++;
            return {first, last};
        }
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return {-1, -1};
}
--- Java
static int[] searchRange(int[] nums, int target) {
    int n = nums.length, lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) {
            int first = mid, last = mid;
            while (first > 0 && nums[first - 1] == target) first--;
            while (last < n - 1 && nums[last + 1] == target) last++;
            return new int[]{first, last};
        }
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return new int[]{-1, -1};
}
--- Python
def search_range(nums: list[int], target: int) -> list[int]:
    n = len(nums)
    lo, hi = 0, n - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            first = last = mid
            while first > 0 and nums[first - 1] == target:
                first -= 1
            while last < n - 1 and nums[last + 1] == target:
                last += 1
            return [first, last]
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return [-1, -1]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(log n + k)** | k is the number of copies. If **all** the elements are the target, that's O(n). |
| Space | **O(1)** | A few indexes. |

**What slows it down:** walking over the copies one by one. With [8, 8, 8, …, 8] it visits all of them.

## 3. Optimal: binary search for the two edges

**Idea.** Don't search for the target; search for an **edge**. Define:

> `lowerBound(x)` = the first index whose value is **at least x** (or n, if there isn't one).

- The **first** target is at `lowerBound(target)`.
- The **last** target is just before the first number bigger than it. These are whole numbers, so that's `lowerBound(target + 1) − 1`.

**How lowerBound works:**

1. `lo = 0`, `hi = n`. The answer is somewhere in lo..hi, and it can be n.
2. While `lo < hi`, look at `mid`:
   - `nums[mid] < x`: too small, so the answer is to the right: `lo = mid + 1`
   - otherwise mid **could be** the answer, so keep it: `hi = mid`
3. When lo and hi meet, that's the answer.

**Then:** if `lowerBound(target)` is n, or that index doesn't hold the target, return [-1, -1].

### Dry run

```trace
title: lowerBound(8), then lowerBound(9), on [5, 7, 7, 8, 8, 10]
lang: cpp
int lo = 0, hi = nums.size();
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] < x) lo = mid + 1;
    else hi = mid;
}
return lo;
===
1 | nums=[5,7,7,8,8,10] x=8 lo=0 hi=6 | First edge: the first number that's at least 8.
3 | mid=3@nums | 0 + (6 − 0) / 2 = 3. nums[3] = 8.
5 | hi=3 | 8 isn't smaller than 8. Index 3 could be the answer, so keep it.
3 | mid=1@nums | nums[1] = 7.
4 | lo=2 | 7 < 8: the answer is to the right.
3 | mid=2@nums | nums[2] = 7.
4 | lo=3 | 7 < 8. Now lo = hi = 3.
7 | first=3 -mid | The first 8 is at index 3.
1 | x=9 lo=0 hi=6 | Second edge: the first number that's at least 9.
3 | mid=3@nums | nums[3] = 8.
4 | lo=4 | 8 < 9: go right.
3 | mid=5@nums | nums[5] = 10.
5 | hi=5 | 10 is at least 9: it could be the answer.
3 | mid=4@nums | nums[4] = 8.
4 | lo=5 | 8 < 9. Now lo = hi = 5.
7 | last=4 -mid | The first number past the 8s is at index 5, so the last 8 is at 5 − 1 = 4. Answer: [3, 4].
```

```code
--- C++
int lowerBound(vector<int>& nums, int x) {
    int lo = 0, hi = nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

vector<int> searchRange(vector<int>& nums, int target) {
    int first = lowerBound(nums, target);
    if (first == (int)nums.size() || nums[first] != target) return {-1, -1};
    return {first, lowerBound(nums, target + 1) - 1};
}
--- Java
static int lowerBound(int[] nums, int x) {
    int lo = 0, hi = nums.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

static int[] searchRange(int[] nums, int target) {
    int first = lowerBound(nums, target);
    if (first == nums.length || nums[first] != target)
        return new int[]{-1, -1};
    return new int[]{first, lowerBound(nums, target + 1) - 1};
}
--- Python
def lower_bound(nums: list[int], x: int) -> int:
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo

def search_range(nums: list[int], target: int) -> list[int]:
    first = lower_bound(nums, target)
    if first == len(nums) or nums[first] != target:
        return [-1, -1]
    return [first, lower_bound(nums, target + 1) - 1]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(log n)** | Two binary searches, however many copies there are. |
| Space | **O(1)** | A few indexes. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| One scan | O(n) | O(1) | To state the idea. |
| Find one, walk outwards | O(log n + k) | O(1) | Fine when there are few repeats. |
| **Two edges** | **O(log n)** | **O(1)** | The expected answer. |

## Important points

> [!TIP]
> `lowerBound` is worth learning by heart. **Last − first + 1** gives the number of copies, and `lowerBound(target)` alone is the answer to **Search Insert Position**.

> [!NOTE]
> Library versions: C++ `lower_bound` and `upper_bound`, Python `bisect_left` and `bisect_right`. Java's `Arrays.binarySearch` returns **any** copy, so it doesn't help here.

## Common mistakes

> [!MISTAKE]
> Mixing the two styles of binary search. With `hi = n` and `while (lo < hi)`, the update is `hi = mid`. Writing `hi = mid − 1` here can skip the answer, and `while (lo <= hi)` never ends.

> [!MISTAKE]
> Not checking the result of the first search. If the target isn't in the array, `lowerBound` still returns an index: the place where it **would** go.

## Check yourself

```quiz
nums = [2, 2, 2, 3]. What's lowerBound(3) − 1?
- 3
+ 2
- 0
> The first number that's at least 3 is at index 3, so the last 2 is at index 3 − 1 = 2.
```
