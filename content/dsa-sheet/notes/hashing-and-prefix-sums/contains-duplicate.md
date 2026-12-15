## The problem

Return **true** if any value appears **at least twice** in `nums`, and **false** if every element is distinct.

> [!EXAMPLE]
> **Input:** nums = [1, 2, 3, 1]
>
> **Output:** true
>
> **Input:** nums = [1, 2, 3, 4]
>
> **Output:** false

## How to think about it

| Idea | Time | Space |
| --- | --- | --- |
| Compare every pair (two loops) | O(n²) | O(1) |
| Sort, then compare neighbours | O(n log n) | O(1) (sorts in place) |
| **Hash set of seen values** | **O(n)** | O(n) |

**The hash set, step by step:**

1. Start with an empty set: "values I have seen so far".
2. For each `x`: if `x` is **already in the set**, it's a repeat. Return true at once.
3. Otherwise, add `x` to the set and keep going.
4. If the loop finishes, nothing repeated. Return false.

## Dry run

```trace
title: nums = [1, 2, 3, 1]
lang: cpp
unordered_set<int> seen;
for (int x : nums) {
    if (seen.count(x)) return true;
    seen.insert(x);
}
return false;
===
1 | nums=[1,2,3,1] seen={} | Nothing seen yet.
2 | x=1 |
3 | | Is 1 in the set? No.
4 | seen={1} |
2 | x=2 |
3 | | Is 2 in the set? No.
4 | seen={1,2} |
2 | x=3 |
3 | | Is 3 in the set? No.
4 | seen={1,2,3} |
2 | x=1 |
3 | | Is 1 in the set? Yes! It appeared before. Return true.
```

## Code

```code
--- C++
bool containsDuplicate(vector<int>& nums) {
    unordered_set<int> seen;
    for (int x : nums) {
        if (seen.count(x)) return true;
        seen.insert(x);
    }
    return false;
}
--- Java
static boolean containsDuplicate(int[] nums) {
    HashSet<Integer> seen = new HashSet<>();
    for (int x : nums) {
        if (!seen.add(x)) return true;   // add() returns false if x was already there
    }
    return false;
}
--- Python
def contains_duplicate(nums: list[int]) -> bool:
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** on average |
| Space | **O(n)** for the set |

## Important points

> [!TIP]
> A one-liner version compares sizes: `len(set(nums)) < len(nums)` in Python. It's fine to mention, but it always builds the whole set, while the loop can **stop early** at the first repeat.

> [!INTERVIEW]
> If the interviewer says "**no extra space**", sort and compare neighbours: O(n log n) time, O(1) space. Saying both and the trade-off is the ideal answer.

## Common mistakes

> [!MISTAKE]
> Using a list instead of a set for `seen`. Checking `x in list` scans the whole list, which makes the solution O(n²) again.

## Check yourself

```quiz
How many values are in the set when the loop returns true for [5, 6, 5, 7]?
- 1
+ 2
- 3
> 5 and 6 are added. At the second 5 the check succeeds, and the function returns before adding anything else.
```
