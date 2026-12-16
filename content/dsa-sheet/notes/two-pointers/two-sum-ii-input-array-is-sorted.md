## The problem

`numbers` is sorted in **ascending** order. Find the two numbers that add up to `target` and return their positions **1-indexed** (the first element is position 1). There is exactly one answer, and you may use only O(1) extra space.

> [!EXAMPLE]
> **Input:** numbers = [2, 3, 4, 7, 11, 15], target = 10
>
> **Output:** [2, 4] (3 + 7 = 10)

## 1. Brute force: try every pair

**Idea.** Check every pair `i < j`. Return the first pair whose sum is `target` (as 1-based positions).

```code
--- C++
vector<int> twoSum(vector<int>& numbers, int target) {
    int n = numbers.size();
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (numbers[i] + numbers[j] == target) return {i + 1, j + 1};
    return {};
}
--- Java
static int[] twoSum(int[] numbers, int target) {
    int n = numbers.length;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (numbers[i] + numbers[j] == target)
                return new int[] {i + 1, j + 1};
    return new int[0];
}
--- Python
def two_sum(numbers: list[int], target: int) -> list[int]:
    n = len(numbers)
    for i in range(n):
        for j in range(i + 1, n):
            if numbers[i] + numbers[j] == target:
                return [i + 1, j + 1]
    return []
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every pair. |
| Space | **O(1)** | Two indexes. |

**What slows it down:** it never uses the fact that the array is **sorted**.

## 2. Better: binary search for each partner

**Idea.** For each `numbers[i]`, the partner must be `target − numbers[i]`. The array is sorted, so **binary search** for it to the right of `i`.

1. For each `i`, set `need = target − numbers[i]`.
2. Binary search `need` in `numbers[i + 1..n − 1]`.
3. Found at `m` → return `[i + 1, m + 1]`.

```code
--- C++
vector<int> twoSum(vector<int>& numbers, int target) {
    int n = numbers.size();
    for (int i = 0; i < n; i++) {
        int need = target - numbers[i];
        int lo = i + 1, hi = n - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (numbers[mid] == need) return {i + 1, mid + 1};
            if (numbers[mid] < need) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return {};
}
--- Java
static int[] twoSum(int[] numbers, int target) {
    int n = numbers.length;
    for (int i = 0; i < n; i++) {
        int need = target - numbers[i];
        int lo = i + 1, hi = n - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (numbers[mid] == need) return new int[] {i + 1, mid + 1};
            if (numbers[mid] < need) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return new int[0];
}
--- Python
def two_sum(numbers: list[int], target: int) -> list[int]:
    n = len(numbers)
    for i in range(n):
        need = target - numbers[i]
        lo, hi = i + 1, n - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            if numbers[mid] == need:
                return [i + 1, mid + 1]
            if numbers[mid] < need:
                lo = mid + 1
            else:
                hi = mid - 1
    return []
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | n binary searches. |
| Space | **O(1)** | A few indexes. |

**What slows it down:** each search starts over from scratch. The two-pointer scan reuses what it learned from the previous step.

## 3. Optimal: two pointers from both ends

**Idea.** Look at the smallest value (`l = 0`) and the largest (`r = n − 1`):

1. If `numbers[l] + numbers[r]` is **too small**, `l` can't be part of the answer: even its biggest possible partner isn't enough. Move `l` right.
2. If the sum is **too big**, `r` can't be part of the answer: even its smallest possible partner is too much. Move `r` left.
3. If it's **equal**, return `[l + 1, r + 1]`.

Each step rules out one number for good, so at most n steps.

### Dry run

```trace
title: numbers = [2, 3, 4, 7, 11, 15], target = 10
lang: cpp
int l = 0, r = n - 1;
while (l < r) {
    int sum = numbers[l] + numbers[r];
    if (sum == target) return {l + 1, r + 1};
    if (sum < target) l++;
    else r--;
}
===
1 | numbers=[2,3,4,7,11,15] target=10 l=0@numbers r=5@numbers |
3 | sum=17 | 2 + 15.
6 | r=4@numbers | Too big: 15 is too big even with the smallest value. Drop it.
3 | sum=13 | 2 + 11.
6 | r=3@numbers | Still too big: drop 11.
3 | sum=9 | 2 + 7.
5 | l=1@numbers | Too small: 2 is too small even with the biggest value left. Drop it.
3 | sum=10 | 3 + 7.
4 | | Found it. Return [1 + 1, 3 + 1] = [2, 4].
```

```code
--- C++
vector<int> twoSum(vector<int>& numbers, int target) {
    int l = 0, r = (int)numbers.size() - 1;
    while (l < r) {
        int sum = numbers[l] + numbers[r];
        if (sum == target) return {l + 1, r + 1};
        if (sum < target) l++;
        else r--;
    }
    return {};
}
--- Java
static int[] twoSum(int[] numbers, int target) {
    int l = 0, r = numbers.length - 1;
    while (l < r) {
        int sum = numbers[l] + numbers[r];
        if (sum == target) return new int[] {l + 1, r + 1};
        if (sum < target) l++;
        else r--;
    }
    return new int[0];
}
--- Python
def two_sum(numbers: list[int], target: int) -> list[int]:
    l, r = 0, len(numbers) - 1
    while l < r:
        total = numbers[l] + numbers[r]
        if total == target:
            return [l + 1, r + 1]
        if total < target:
            l += 1
        else:
            r -= 1
    return []
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Each step moves one pointer inwards. |
| Space | **O(1)** | Two indexes. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every pair | O(n²) | O(1) | To state the idea. |
| Binary search per element | O(n log n) | O(1) | Shows you used the sorted order. |
| **Two pointers** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!IMPORTANT]
> Why can't this skip the answer? Say the answer is at positions a < b. For `r` to move left past b, the sum `numbers[l] + numbers[b]` would have to be **too big** for some `l ≤ a`. But `numbers[l] ≤ numbers[a]`, so that sum is at most `numbers[a] + numbers[b] = target`: never too big. The mirror argument stops `l` from passing a. So the pointers must stop on a and b.

> [!INTERVIEW]
> This scan is the inner loop of **3Sum** and **4Sum**. Learn it until you can write it without thinking.

## Common mistakes

> [!MISTAKE]
> Returning 0-based indexes. This question wants positions starting at 1.

## Check yourself

```quiz
numbers = [1, 2, 5, 9], target = 7, l = 0, r = 3. What happens first?
- l moves right
+ r moves left
- the answer is found
> 1 + 9 = 10 is too big, so 9 is dropped: r moves left.
```
