## The problem

Return all **distinct triplets** `[a, b, c]` from `nums` (three different positions) with `a + b + c = 0`. The answer must not contain the same triplet twice.

> [!EXAMPLE]
> **Input:** nums = [-1, 0, 1, 2, -1, -4]
>
> **Output:** [[-1, -1, 2], [-1, 0, 1]]

## How to think about it

**Brute force:** three loops over every triplet, plus a set to remove repeats. O(n³).

**Sort, fix one, then Two Sum II on the rest:**

1. **Sort** the array. Now equal values sit next to each other, and the rest can be searched from both ends.
2. For each index `i`, fix `nums[i]` as the **first** value. We need two values to its right that add up to `−nums[i]`.
3. Search `nums[i + 1..n − 1]` with `l` and `r` from both ends (exactly Two Sum II):
   - sum too small → `l++`;
   - sum too big → `r--`;
   - sum is 0 → record the triplet, then move both.
4. **Skip duplicates** so no triplet repeats:
   - if `nums[i]` equals `nums[i − 1]`, skip this `i` (the same first value gives the same triplets);
   - after recording a triplet, move `l` past every copy of `nums[l]` (and `r` past copies of `nums[r]`).

> [!TIP]
> Once `nums[i] > 0`, stop: in a sorted array everything to its right is positive too, so no sum can reach 0.

## Dry run

```trace
title: nums = [-1, 0, 1, 2, -1, -4], sorted to [-4, -1, -1, 0, 1, 2]
lang: cpp
for (int i = 0; i < n; i++) {
    if (nums[i] > 0) break;
    if (i > 0 && nums[i] == nums[i - 1]) continue;
    int l = i + 1, r = n - 1;
    while (l < r) {
        int sum = nums[i] + nums[l] + nums[r];
        if (sum < 0) l++;
        else if (sum > 0) r--;
        else {
            result.push_back({nums[i], nums[l], nums[r]});
            l++; r--;
            while (l < r && nums[l] == nums[l - 1]) l++;
        }
    }
}
===
1 | nums=[-4,-1,-1,0,1,2] result=[] i=0@nums | Fix −4. We need two values summing to 4.
4 | l=1@nums r=5@nums |
6 | sum=-3 | −4 − 1 + 2.
7 | l=2@nums | Too small.
6 | sum=-3 |
7 | l=3@nums |
6 | sum=-2 |
7 | l=4@nums |
6 | sum=-1 | −4 + 1 + 2: still too small.
7 | l=5@nums | l meets r: nothing works with −4.
1 | i=1@nums -sum | Fix −1. We need two values summing to 1.
4 | l=2@nums r=5@nums |
6 | sum=0 | −1 − 1 + 2.
10 | result=[[-1,-1,2]] | Record it.
11 | l=3@nums r=4@nums | Move both inwards.
12 | | nums[3] = 0 differs from nums[2]: no copy to skip.
6 | sum=0 | −1 + 0 + 1.
10 | result=[[-1,-1,2],[-1,0,1]] |
11 | l=4@nums r=3@nums | They crossed.
1 | i=2@nums -l -r -sum | Fix the second −1.
3 | | It equals the previous value: every triplet it could make was already found. Skip.
1 | i=3@nums | Fix 0. l = 4, r = 5: 0 + 1 + 2 = 3 is too big, r moves to 4 and the pointers meet.
2 | i=4@nums | nums[i] = 1 > 0: nothing more can sum to 0. Stop.
1 | -i | Done: [[−1, −1, 2], [−1, 0, 1]].
```

## Code

```code
--- C++
vector<vector<int>> threeSum(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    vector<vector<int>> result;
    int n = nums.size();
    for (int i = 0; i < n; i++) {
        if (nums[i] > 0) break;
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        int l = i + 1, r = n - 1;
        while (l < r) {
            int sum = nums[i] + nums[l] + nums[r];
            if (sum < 0) l++;
            else if (sum > 0) r--;
            else {
                result.push_back({nums[i], nums[l], nums[r]});
                l++;
                r--;
                while (l < r && nums[l] == nums[l - 1]) l++;
            }
        }
    }
    return result;
}
--- Java
static List<List<Integer>> threeSum(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> result = new ArrayList<>();
    int n = nums.length;
    for (int i = 0; i < n; i++) {
        if (nums[i] > 0) break;
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        int l = i + 1, r = n - 1;
        while (l < r) {
            int sum = nums[i] + nums[l] + nums[r];
            if (sum < 0) l++;
            else if (sum > 0) r--;
            else {
                result.add(Arrays.asList(nums[i], nums[l], nums[r]));
                l++;
                r--;
                while (l < r && nums[l] == nums[l - 1]) l++;
            }
        }
    }
    return result;
}
--- Python
def three_sum(nums: list[int]) -> list[list[int]]:
    nums.sort()
    result = []
    n = len(nums)
    for i in range(n):
        if nums[i] > 0:
            break
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        l, r = i + 1, n - 1
        while l < r:
            total = nums[i] + nums[l] + nums[r]
            if total < 0:
                l += 1
            elif total > 0:
                r -= 1
            else:
                result.append([nums[i], nums[l], nums[r]])
                l += 1
                r -= 1
                while l < r and nums[l] == nums[l - 1]:
                    l += 1
    return result
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | n choices of i, each with an O(n) two-pointer scan. The sort's O(n log n) is smaller. |
| Space | **O(1)** extra | Apart from the output and the sort. |

## Important points

> [!NOTE]
> Skipping copies of `nums[l]` after a match is enough: once `l` lands on a new value, `r` will move past its own copies by the ordinary "too big" rule, because the sum with the old `nums[r]` is now too big.

> [!INTERVIEW]
> The hash-set version (fix i, then Two Sum with a set) is also O(n²), but de-duplicating is messier. Sorting + two pointers is what interviewers expect.

## Common mistakes

> [!MISTAKE]
> Skipping duplicates of `nums[i]` by comparing with `nums[i + 1]` instead of `nums[i − 1]`. That skips the **first** copy, so [−1, −1, 2] is never found: the first −1 is skipped, and the second has no −1 left to its right.

> [!MISTAKE]
> Using a set of triplets to remove repeats **after** generating them all. It works, but it hides an O(n³)-style mess and costs extra space. Skip duplicates as you go.

## Check yourself

```quiz
After sorting, nums = [-2, 0, 0, 2, 2]. How many distinct triplets sum to 0?
+ 1
- 2
- 4
> Only [−2, 0, 2]. Duplicate skipping makes sure it's reported once.
```
