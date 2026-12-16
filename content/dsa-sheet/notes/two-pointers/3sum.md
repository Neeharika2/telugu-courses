## The problem

Return all **distinct triplets** `[a, b, c]` from `nums` (three different positions) with `a + b + c = 0`. The answer must not contain the same triplet twice.

> [!EXAMPLE]
> **Input:** nums = [-1, 0, 1, 2, -1, -4]
>
> **Output:** [[-1, -1, 2], [-1, 0, 1]]

## 1. Brute force: every triplet, with a set to remove repeats

**Idea.** Try every three positions `i < j < k`. When the values add up to 0, sort the triplet (so [−1, 0, 1] and [0, −1, 1] look the same) and put it in a set, which drops repeats.

1. Three nested loops over `i < j < k`.
2. If `nums[i] + nums[j] + nums[k] == 0`, sort the three values and add them to the set.
3. Return everything in the set.

```code
--- C++
vector<vector<int>> threeSum(vector<int>& nums) {
    int n = nums.size();
    set<vector<int>> found;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            for (int k = j + 1; k < n; k++)
                if (nums[i] + nums[j] + nums[k] == 0) {
                    vector<int> t = {nums[i], nums[j], nums[k]};
                    sort(t.begin(), t.end());
                    found.insert(t);
                }
    return vector<vector<int>>(found.begin(), found.end());
}
--- Java
static List<List<Integer>> threeSum(int[] nums) {
    int n = nums.length;
    Set<List<Integer>> found = new HashSet<>();
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            for (int k = j + 1; k < n; k++)
                if (nums[i] + nums[j] + nums[k] == 0) {
                    List<Integer> t = Arrays.asList(nums[i], nums[j], nums[k]);
                    Collections.sort(t);
                    found.add(t);
                }
    return new ArrayList<>(found);
}
--- Python
def three_sum(nums: list[int]) -> list[list[int]]:
    n = len(nums)
    found = set()
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                if nums[i] + nums[j] + nums[k] == 0:
                    found.add(tuple(sorted((nums[i], nums[j], nums[k]))))
    return [list(t) for t in found]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n³)** | Every triplet (plus a small cost per set insert). |
| Space | **O(m)** | The set of m answers. |

**What slows it down:** the third loop **searches** for the value `−(nums[i] + nums[j])` one element at a time.

## 2. Better: a hash set for the third value

**Idea.** Fix `i`, then walk `j`. The third value must be `−(nums[i] + nums[j])`, and it must sit **between** `i` and `j`. Keep the values between them in a hash set, so the search is O(1).

1. For each `i`, start an empty set `seen`.
2. For each `j > i`: let `third = −(nums[i] + nums[j])`.
3. If `third` is in `seen`, sort the three values and add them to the answer set.
4. Add `nums[j]` to `seen` (it can be the middle value for a later `j`).

```code
--- C++
vector<vector<int>> threeSum(vector<int>& nums) {
    int n = nums.size();
    set<vector<int>> found;
    for (int i = 0; i < n; i++) {
        unordered_set<int> seen;
        for (int j = i + 1; j < n; j++) {
            int third = -(nums[i] + nums[j]);
            if (seen.count(third)) {
                vector<int> t = {nums[i], nums[j], third};
                sort(t.begin(), t.end());
                found.insert(t);
            }
            seen.insert(nums[j]);
        }
    }
    return vector<vector<int>>(found.begin(), found.end());
}
--- Java
static List<List<Integer>> threeSum(int[] nums) {
    int n = nums.length;
    Set<List<Integer>> found = new HashSet<>();
    for (int i = 0; i < n; i++) {
        Set<Integer> seen = new HashSet<>();
        for (int j = i + 1; j < n; j++) {
            int third = -(nums[i] + nums[j]);
            if (seen.contains(third)) {
                List<Integer> t = Arrays.asList(nums[i], nums[j], third);
                Collections.sort(t);
                found.add(t);
            }
            seen.add(nums[j]);
        }
    }
    return new ArrayList<>(found);
}
--- Python
def three_sum(nums: list[int]) -> list[list[int]]:
    n = len(nums)
    found = set()
    for i in range(n):
        seen = set()
        for j in range(i + 1, n):
            third = -(nums[i] + nums[j])
            if third in seen:
                found.add(tuple(sorted((nums[i], nums[j], third))))
            seen.add(nums[j])
    return [list(t) for t in found]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every pair (i, j), with O(1) set lookups. |
| Space | **O(n + m)** | The `seen` set, plus the answer set. |

**What slows it down:** the time is already O(n²), but it needs two extra sets, and removing repeats with a set is clumsy. Sorting first gets the same time with no extra memory.

## 3. Optimal: sort, fix one, two pointers for the rest

**Idea.**

1. **Sort** the array. Now equal values sit next to each other, and the rest can be searched from both ends.
2. For each index `i`, fix `nums[i]` as the **first** value. We need two values to its right that add up to `−nums[i]`.
3. Search `nums[i + 1..n − 1]` with `l` and `r` from both ends (exactly Two Sum II):
   - sum too small → `l++`;
   - sum too big → `r--`;
   - sum is 0 → record the triplet, then move both.
4. **Skip duplicates** so no triplet repeats:
   - if `nums[i]` equals `nums[i − 1]`, skip this `i` (the same first value gives the same triplets);
   - after recording a triplet, move `l` past every copy of `nums[l]`.

> [!TIP]
> Once `nums[i] > 0`, stop: in a sorted array everything to its right is positive too, so no sum can reach 0.

### Dry run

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

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | n choices of i, each with an O(n) two-pointer scan. The sort's O(n log n) is smaller. |
| Space | **O(1)** extra | Apart from the output and the sort. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every triplet + set | O(n³) | O(m) | To state the idea. |
| Hash set for the third value | O(n²) | O(n) | Shows the lookup trick from Two Sum. |
| **Sort + two pointers** | **O(n²)** | **O(1)** | The expected answer. |

## Important points

> [!NOTE]
> Skipping copies of `nums[l]` after a match is enough: once `l` lands on a new value, `r` will move past its own copies by the ordinary "too big" rule, because the sum with the old `nums[r]` is now too big.

## Common mistakes

> [!MISTAKE]
> Skipping duplicates of `nums[i]` by comparing with `nums[i + 1]` instead of `nums[i − 1]`. That skips the **first** copy, so [−1, −1, 2] is never found: the first −1 is skipped, and the second has no −1 left to its right.

> [!MISTAKE]
> Keeping a set of triplets in the sorted two-pointer version "just in case". After sorting, skipping duplicates as you go already prevents every repeat; the set only adds memory.

## Check yourself

```quiz
After sorting, nums = [-2, 0, 0, 2, 2]. How many distinct triplets sum to 0?
+ 1
- 2
- 4
> Only [−2, 0, 2]. Duplicate skipping makes sure it's reported once.
```
