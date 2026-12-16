## The problem

Return all **distinct quadruplets** `[a, b, c, d]` from `nums` (four different positions) with `a + b + c + d = target`.

> [!EXAMPLE]
> **Input:** nums = [1, 0, -1, 0, -2, 2], target = 0
>
> **Output:** [[-2, -1, 1, 2], [-2, 0, 0, 2], [-1, 0, 0, 1]]

## 1. Brute force: every quadruplet

**Idea.** Four nested loops over `i < j < k < l`. When the four values add up to `target`, sort them and put them in a set to drop repeats.

```code
--- C++
vector<vector<int>> fourSum(vector<int>& nums, int target) {
    int n = nums.size();
    set<vector<int>> found;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            for (int k = j + 1; k < n; k++)
                for (int l = k + 1; l < n; l++) {
                    long long sum =
                        (long long)nums[i] + nums[j] + nums[k] + nums[l];
                    if (sum == target) {
                        vector<int> q = {nums[i], nums[j], nums[k], nums[l]};
                        sort(q.begin(), q.end());
                        found.insert(q);
                    }
                }
    return vector<vector<int>>(found.begin(), found.end());
}
--- Java
static List<List<Integer>> fourSum(int[] nums, int target) {
    int n = nums.length;
    Set<List<Integer>> found = new HashSet<>();
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            for (int k = j + 1; k < n; k++)
                for (int l = k + 1; l < n; l++) {
                    long sum = (long) nums[i] + nums[j] + nums[k] + nums[l];
                    if (sum == target) {
                        List<Integer> q =
                            Arrays.asList(nums[i], nums[j], nums[k], nums[l]);
                        Collections.sort(q);
                        found.add(q);
                    }
                }
    return new ArrayList<>(found);
}
--- Python
def four_sum(nums: list[int], target: int) -> list[list[int]]:
    n = len(nums)
    found = set()
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                for l in range(k + 1, n):
                    if nums[i] + nums[j] + nums[k] + nums[l] == target:
                        quad = sorted((nums[i], nums[j], nums[k], nums[l]))
                        found.add(tuple(quad))
    return [list(q) for q in found]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n⁴)** | Every quadruplet. |
| Space | **O(m)** | The set of m answers. |

> [!WARNING]
> Four values up to 10⁹ can add up to 4 × 10⁹, more than an `int` holds. Add them as `long long` / `long`.

**What slows it down:** the innermost loop searches for the fourth value one element at a time.

## 2. Better: a hash set for the fourth value

**Idea.** Fix `i` and `j`, then walk `k`. The fourth value must be `target − (nums[i] + nums[j] + nums[k])`, and it must sit **between** `j` and `k`. Keep those values in a hash set.

```code
--- C++
vector<vector<int>> fourSum(vector<int>& nums, int target) {
    int n = nums.size();
    set<vector<int>> found;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) {
            unordered_set<long long> seen;
            for (int k = j + 1; k < n; k++) {
                long long fourth =
                    (long long)target - nums[i] - nums[j] - nums[k];
                if (seen.count(fourth)) {
                    vector<int> q = {nums[i], nums[j], nums[k], (int)fourth};
                    sort(q.begin(), q.end());
                    found.insert(q);
                }
                seen.insert(nums[k]);
            }
        }
    return vector<vector<int>>(found.begin(), found.end());
}
--- Java
static List<List<Integer>> fourSum(int[] nums, int target) {
    int n = nums.length;
    Set<List<Integer>> found = new HashSet<>();
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) {
            Set<Long> seen = new HashSet<>();
            for (int k = j + 1; k < n; k++) {
                long fourth = (long) target - nums[i] - nums[j] - nums[k];
                if (seen.contains(fourth)) {
                    List<Integer> q =
                        Arrays.asList(nums[i], nums[j], nums[k], (int) fourth);
                    Collections.sort(q);
                    found.add(q);
                }
                seen.add((long) nums[k]);
            }
        }
    return new ArrayList<>(found);
}
--- Python
def four_sum(nums: list[int], target: int) -> list[list[int]]:
    n = len(nums)
    found = set()
    for i in range(n):
        for j in range(i + 1, n):
            seen = set()
            for k in range(j + 1, n):
                fourth = target - nums[i] - nums[j] - nums[k]
                if fourth in seen:
                    quad = sorted((nums[i], nums[j], nums[k], fourth))
                    found.add(tuple(quad))
                seen.add(nums[k])
    return [list(q) for q in found]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n³)** | Every triple (i, j, k), with O(1) lookups. |
| Space | **O(n + m)** | The `seen` set, plus the answer set. |

**What slows it down:** the time is fine, but the extra sets cost memory, and de-duplicating with a set is clumsy. Sorting first gives the same time with no extra memory.

## 3. Optimal: sort, fix two, two pointers for the rest

**Idea.** 4Sum is **3Sum with one more loop**:

1. **Sort** the array.
2. Fix the **first** value with index `i`, and the **second** with index `j > i`. Skip duplicates at both levels, exactly as in 3Sum.
3. Search the rest, `nums[j + 1..n − 1]`, from both ends for two values summing to `target − nums[i] − nums[j]`.
4. After a match, move both pointers and skip copies of `nums[l]`.

```boxes
title: Four values, two loops, two pointers
nums[i] = fixed by the outer loop : skip if equal to nums[i − 1]
nums[j] = fixed by the inner loop : skip if j > i + 1 and equal to nums[j − 1]
nums[l] + nums[r] = target − nums[i] − nums[j] : found by the both-ends scan
```

### Dry run

The first value fixed at −2, after sorting to [-2, -1, 0, 0, 1, 2]:

```trace
title: nums = [-2, -1, 0, 0, 1, 2], target = 0, first value −2
lang: cpp
for (int j = i + 1; j < n; j++) {
    if (j > i + 1 && nums[j] == nums[j - 1]) continue;
    int l = j + 1, r = n - 1;
    while (l < r) {
        long long sum = (long long)nums[i] + nums[j] + nums[l] + nums[r];
        if (sum < target) l++;
        else if (sum > target) r--;
        else {
            result.push_back({nums[i], nums[j], nums[l], nums[r]});
            l++; r--;
            while (l < r && nums[l] == nums[l - 1]) l++;
        }
    }
}
===
1 | nums=[-2,-1,0,0,1,2] i=0@nums result=[] j=1@nums | Second value −1: we need two values summing to 3.
3 | l=2@nums r=5@nums |
5 | sum=-1 | −2 − 1 + 0 + 2.
6 | l=3@nums | Too small.
5 | sum=-1 |
6 | l=4@nums |
5 | sum=0 | −2 − 1 + 1 + 2.
9 | result=[[-2,-1,1,2]] |
10 | l=5@nums r=4@nums | The pointers cross.
1 | j=2@nums -l -r -sum | Second value 0: we need two values summing to 2.
3 | l=3@nums r=5@nums |
5 | sum=0 | −2 + 0 + 0 + 2.
9 | result=[[-2,-1,1,2],[-2,0,0,2]] |
10 | l=4@nums r=4@nums | They meet.
1 | j=3@nums -l -r -sum | Another 0: skip, it equals nums[j − 1].
1 | j=4@nums | Second value 1: we need 1 from the single value left. Nothing.
1 | -j | Done with −2. The next i (−1) finds [−1, 0, 0, 1].
```

```code
--- C++
vector<vector<int>> fourSum(vector<int>& nums, int target) {
    sort(nums.begin(), nums.end());
    vector<vector<int>> result;
    int n = nums.size();
    for (int i = 0; i < n; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        for (int j = i + 1; j < n; j++) {
            if (j > i + 1 && nums[j] == nums[j - 1]) continue;
            int l = j + 1, r = n - 1;
            while (l < r) {
                long long sum =
                    (long long)nums[i] + nums[j] + nums[l] + nums[r];
                if (sum < target) l++;
                else if (sum > target) r--;
                else {
                    result.push_back({nums[i], nums[j], nums[l], nums[r]});
                    l++;
                    r--;
                    while (l < r && nums[l] == nums[l - 1]) l++;
                }
            }
        }
    }
    return result;
}
--- Java
static List<List<Integer>> fourSum(int[] nums, int target) {
    Arrays.sort(nums);
    List<List<Integer>> result = new ArrayList<>();
    int n = nums.length;
    for (int i = 0; i < n; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        for (int j = i + 1; j < n; j++) {
            if (j > i + 1 && nums[j] == nums[j - 1]) continue;
            int l = j + 1, r = n - 1;
            while (l < r) {
                long sum = (long) nums[i] + nums[j] + nums[l] + nums[r];
                if (sum < target) l++;
                else if (sum > target) r--;
                else {
                    List<Integer> quad =
                        Arrays.asList(nums[i], nums[j], nums[l], nums[r]);
                    result.add(quad);
                    l++;
                    r--;
                    while (l < r && nums[l] == nums[l - 1]) l++;
                }
            }
        }
    }
    return result;
}
--- Python
def four_sum(nums: list[int], target: int) -> list[list[int]]:
    nums.sort()
    result = []
    n = len(nums)
    for i in range(n):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        for j in range(i + 1, n):
            if j > i + 1 and nums[j] == nums[j - 1]:
                continue
            l, r = j + 1, n - 1
            while l < r:
                total = nums[i] + nums[j] + nums[l] + nums[r]
                if total < target:
                    l += 1
                elif total > target:
                    r -= 1
                else:
                    result.append([nums[i], nums[j], nums[l], nums[r]])
                    l += 1
                    r -= 1
                    while l < r and nums[l] == nums[l - 1]:
                        l += 1
    return result
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n³)** | n² pairs (i, j), each with an O(n) scan. |
| Space | **O(1)** extra | Apart from the output and the sort. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every quadruplet + set | O(n⁴) | O(m) | To state the idea. |
| Hash set for the fourth value | O(n³) | O(n) | Shows the lookup trick. |
| **Sort + two loops + two pointers** | **O(n³)** | **O(1)** | The expected answer. |

## Important points

> [!TIP]
> The general **k-Sum**: sort once, then recurse, fixing one value per level, until two values are left for the both-ends scan. That's O(n^(k−1)).

> [!INTERVIEW]
> Don't use 3Sum's `nums[i] > 0 → break` shortcut here. The target can be negative: with target −10, values like −4, −3, −2, −1 need to be reached even after a "positive-looking" check.

## Common mistakes

> [!MISTAKE]
> Skipping duplicates of `nums[j]` with `j > 0` instead of `j > i + 1`. Then the first `j` right after `i` is skipped whenever it equals `nums[i]`, and quadruplets like [0, 0, 0, 0] are lost.

## Check yourself

```quiz
For nums = [2, 2, 2, 2, 2], target = 8, what is the answer?
+ [[2, 2, 2, 2]]
- [[2, 2, 2, 2], [2, 2, 2, 2]]
- []
> All the duplicate skipping makes sure the one quadruplet is reported once.
```
