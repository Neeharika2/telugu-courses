## The problem

`nums` is **sorted** and has **no repeats**. Group the numbers that follow each other without a gap, and return each group as text: `"a->b"` for a run from a to b, or just `"a"` for a single number.

> [!EXAMPLE]
> **Input:** nums = [0, 1, 2, 4, 5, 7]
>
> **Output:** ["0->2", "4->5", "7"]

**The key check:** two neighbours belong to the same run exactly when `nums[i + 1] == nums[i] + 1`. Anything else is a gap, and the run ends.

## 1. Brute force: collect each run in a list

**Idea.** Do it the way you would on paper: first write out every group in full, then turn each group into text.

1. Start with an empty list of groups.
2. For each number: if it's exactly 1 more than the last number of the last group, add it to that group. Otherwise start a new group.
3. For each group, write `first->last`, or just `first` if it has one number.

**On the example:** the groups are [0, 1, 2], [4, 5] and [7]. As text: "0->2", "4->5", "7".

```code
--- C++
vector<string> summaryRanges(vector<int>& nums) {
    vector<vector<int>> groups;
    for (int x : nums) {
        if (!groups.empty() && groups.back().back() == x - 1)
            groups.back().push_back(x);
        else
            groups.push_back({x});
    }
    vector<string> out;
    for (auto& g : groups) {
        if (g.size() == 1) out.push_back(to_string(g[0]));
        else out.push_back(to_string(g[0]) + "->" + to_string(g.back()));
    }
    return out;
}
--- Java
static List<String> summaryRanges(int[] nums) {
    List<List<Integer>> groups = new ArrayList<>();
    for (int x : nums) {
        List<Integer> last = null;
        if (!groups.isEmpty()) last = groups.get(groups.size() - 1);
        if (last != null && last.get(last.size() - 1) == x - 1) {
            last.add(x);
        } else {
            List<Integer> fresh = new ArrayList<>();
            fresh.add(x);
            groups.add(fresh);
        }
    }
    List<String> out = new ArrayList<>();
    for (List<Integer> g : groups) {
        if (g.size() == 1) out.add("" + g.get(0));
        else out.add(g.get(0) + "->" + g.get(g.size() - 1));
    }
    return out;
}
--- Python
def summary_ranges(nums: list[int]) -> list[str]:
    groups = []
    for x in nums:
        if groups and groups[-1][-1] == x - 1:
            groups[-1].append(x)
        else:
            groups.append([x])
    out = []
    for g in groups:
        out.append(str(g[0]) if len(g) == 1 else f"{g[0]}->{g[-1]}")
    return out
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Each number is added once. |
| Space | **O(n)** extra | The groups hold every number. |

**What slows it down:** not the time, but the memory. We store every number of a run and then use only its **first** and **last**.

## 2. Optimal: remember only where the run starts

**Idea.** Keep one index, `start`. Move `i` forward while the numbers continue. When the run ends, the answer needs only `nums[start]` and `nums[i]`.

1. Set `i = 0`. Repeat while `i < n`:
2. Save `start = i`.
3. While the next number is exactly 1 more, do `i++`.
4. Now the run is `nums[start] … nums[i]`. Write it: one number if `start == i`, otherwise `first->last`.
5. Do `i++` to begin the next run.

### Dry run

```trace
title: nums = [0, 1, 2, 4, 5, 7]
lang: cpp
vector<string> out;
int n = nums.size(), i = 0;
while (i < n) {
    int start = i;
    while (i + 1 < n && nums[i + 1] == nums[i] + 1) i++;
    if (start == i) out.push_back(to_string(nums[i]));
    else out.push_back(to_string(nums[start]) + "->" + to_string(nums[i]));
    i++;
}
return out;
===
1 | nums=[0,1,2,4,5,7] out=[] | No runs written yet.
4 | i=0@nums start=0@nums | A run starts at 0.
5 | i=1@nums | 1 = 0 + 1: the run continues.
5 | i=2@nums | 2 = 1 + 1: the run continues.
5 | | Next is 4, but 2 + 1 = 3: a gap. The run stops at 2.
7 | out=["0->2"] | start and i differ: write first->last.
4 | i=3@nums start=3@nums | The next run starts at 4.
5 | i=4@nums | 5 = 4 + 1: the run continues. Next is 7: a gap.
7 | out=["0->2","4->5"] | Write the second run.
4 | i=5@nums start=5@nums | The next run starts at 7, the last number.
6 | out=["0->2","4->5","7"] | start == i: a single number, so no arrow.
10 | -i -start | i moves past the end: return the list.
```

```code
--- C++
vector<string> summaryRanges(vector<int>& nums) {
    vector<string> out;
    int n = nums.size(), i = 0;
    while (i < n) {
        int start = i;
        while (i + 1 < n && nums[i + 1] == nums[i] + 1) i++;
        if (start == i) out.push_back(to_string(nums[i]));
        else out.push_back(to_string(nums[start]) + "->" + to_string(nums[i]));
        i++;
    }
    return out;
}
--- Java
static List<String> summaryRanges(int[] nums) {
    List<String> out = new ArrayList<>();
    int n = nums.length, i = 0;
    while (i < n) {
        int start = i;
        while (i + 1 < n && nums[i + 1] == nums[i] + 1) i++;
        if (start == i) out.add("" + nums[i]);
        else out.add(nums[start] + "->" + nums[i]);
        i++;
    }
    return out;
}
--- Python
def summary_ranges(nums: list[int]) -> list[str]:
    out = []
    n, i = len(nums), 0
    while i < n:
        start = i
        while i + 1 < n and nums[i + 1] == nums[i] + 1:
            i += 1
        if start == i:
            out.append(str(nums[i]))
        else:
            out.append(f"{nums[start]}->{nums[i]}")
        i += 1
    return out
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | `i` only moves forward: the two loops share it. |
| Space | **O(1)** extra | Two indexes, plus the output. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Collect the groups | O(n) | O(n) | Useful if you need the numbers themselves later. |
| **Remember the start** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!IMPORTANT]
> A `while` inside a `while` isn't automatically O(n²). Here both loops move the **same** `i`, and it goes from 0 to n once.

## Common mistakes

> [!MISTAKE]
> Reading `nums[i + 1]` without checking `i + 1 < n` first. On the last run it reads past the end.

> [!MISTAKE]
> Forgetting the **last** run. Code that writes a run only when it sees a gap never writes the final one. The version above writes after the inner loop, so every run is covered.

## Check yourself

```quiz
What's the answer for nums = [1, 3, 4]?
- ["1->4"]
+ ["1", "3->4"]
- ["1", "3", "4"]
> 1 and 3 have a gap between them. 3 and 4 follow each other.
```
