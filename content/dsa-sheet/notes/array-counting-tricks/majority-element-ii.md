## The problem

Return **all** values that appear **more than n / 3 times**, in any order.

> [!EXAMPLE]
> **Input:** nums = [1, 1, 1, 3, 3, 2, 2, 2]
>
> **Output:** [1, 2] (n = 8, so a value needs more than 2 copies; 1 and 2 have 3 each)

## How to think about it

**First, how many answers can there be?** Each answer has more than n / 3 copies. Three of them would need more than n elements, which is impossible. So there are **at most 2** answers.

That's the key to extending Boyer-Moore voting (from Majority Element): keep **two candidates** with two counts.

1. If `x` matches a candidate, add a vote to it.
2. If a candidate slot is **empty** (count 0), `x` takes it.
3. Otherwise `x` is a third, different value: it cancels **one vote from each** candidate. (Three different values thrown away together.)
4. After the pass, the candidates are only **possible** answers. Do a **second pass** to count them for real, and keep those with more than n / 3.

> [!IMPORTANT]
> Unlike Majority Element, the answer here is **not guaranteed** to exist (there may be 0, 1 or 2 answers). The second, counting pass is required.

## Dry run (first pass)

```trace
title: nums = [1, 1, 1, 3, 3, 2, 2, 2]
lang: cpp
int el1 = INT_MIN, el2 = INT_MIN, c1 = 0, c2 = 0;
for (int x : nums) {
    if (c1 == 0 && x != el2) { el1 = x; c1 = 1; }
    else if (c2 == 0 && x != el1) { el2 = x; c2 = 1; }
    else if (x == el1) c1++;
    else if (x == el2) c2++;
    else { c1--; c2--; }
}
===
1 | nums=[1,1,1,3,3,2,2,2] el1=none el2=none c1=0 c2=0 | Two empty candidate slots.
2 | x=1 |
3 | el1=1 c1=1 | Slot 1 is empty: 1 takes it.
2 | x=1 |
5 | c1=2 | Matches candidate 1.
2 | x=1 |
5 | c1=3 |
2 | x=3 |
4 | el2=3 c2=1 | Slot 2 is empty: 3 takes it.
2 | x=3 |
6 | c2=2 | Matches candidate 2.
2 | x=2 |
7 | c1=2 c2=1 | 2 matches neither: it cancels one vote from each.
2 | x=2 |
7 | c1=1 c2=0 | Again. Slot 2 is now empty.
2 | x=2 |
4 | el2=2 c2=1 | 2 takes the empty slot 2.
8 | -x | The candidates are 1 and 2. Now count them for real.
```

**Second pass:** 1 appears 3 times and 2 appears 3 times. Both are more than 8 / 3 = 2, so the answer is **[1, 2]**.

## Code

```code
--- C++
vector<int> majorityElement(vector<int>& nums) {
    int el1 = INT_MIN, el2 = INT_MIN, c1 = 0, c2 = 0;
    for (int x : nums) {
        if (c1 == 0 && x != el2) { el1 = x; c1 = 1; }
        else if (c2 == 0 && x != el1) { el2 = x; c2 = 1; }
        else if (x == el1) c1++;
        else if (x == el2) c2++;
        else { c1--; c2--; }
    }
    c1 = c2 = 0;
    for (int x : nums) {
        if (x == el1) c1++;
        else if (x == el2) c2++;
    }
    vector<int> result;
    int n = nums.size();
    if (c1 > n / 3) result.push_back(el1);
    if (c2 > n / 3) result.push_back(el2);
    return result;
}
--- Java
static List<Integer> majorityElement(int[] nums) {
    int el1 = Integer.MIN_VALUE, el2 = Integer.MIN_VALUE, c1 = 0, c2 = 0;
    for (int x : nums) {
        if (c1 == 0 && x != el2) { el1 = x; c1 = 1; }
        else if (c2 == 0 && x != el1) { el2 = x; c2 = 1; }
        else if (x == el1) c1++;
        else if (x == el2) c2++;
        else { c1--; c2--; }
    }
    c1 = 0;
    c2 = 0;
    for (int x : nums) {
        if (x == el1) c1++;
        else if (x == el2) c2++;
    }
    List<Integer> result = new ArrayList<>();
    int n = nums.length;
    if (c1 > n / 3) result.add(el1);
    if (c2 > n / 3) result.add(el2);
    return result;
}
--- Python
def majority_element(nums: list[int]) -> list[int]:
    el1 = el2 = None
    c1 = c2 = 0
    for x in nums:
        if c1 == 0 and x != el2:
            el1, c1 = x, 1
        elif c2 == 0 and x != el1:
            el2, c2 = x, 1
        elif x == el1:
            c1 += 1
        elif x == el2:
            c2 += 1
        else:
            c1 -= 1
            c2 -= 1
    n = len(nums)
    return [el for el in (el1, el2) if el is not None and nums.count(el) > n // 3]
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)**: two passes |
| Space | **O(1)** |

## Important points

> [!NOTE]
> The checks `x != el2` and `x != el1` stop the **same** value from taking both slots. Without them, [2, 2] could end with both candidates equal to 2, and 2 would be reported twice.

> [!TIP]
> The general rule: to find values appearing more than **n / k** times, keep **k − 1** candidates. A hash map of counts is the simple alternative (O(n) space), worth mentioning first.

## Common mistakes

> [!MISTAKE]
> Skipping the second pass. For [1, 2, 3], the first pass ends with candidates, but none of them appears more than once, so the answer is [].

## Check yourself

```quiz
How many values can appear more than n / 3 times, at most?
- 1
+ 2
- 3
> Three such values would need more than 3 × n / 3 = n elements, which is more than the array has.
```
