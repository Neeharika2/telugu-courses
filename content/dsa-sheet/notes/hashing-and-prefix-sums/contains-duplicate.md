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

## 1. Brute force: compare every pair

**Idea.** Take each element and compare it with every element after it. If any two are equal, there's a duplicate.

1. Pick index `i` from the start.
2. For every `j` after `i`, check `nums[i] == nums[j]`.
3. Equal → return true. If no pair matches, return false.

```code
--- C++
bool containsDuplicate(vector<int>& nums) {
    int n = nums.size();
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (nums[i] == nums[j]) return true;
    return false;
}
--- Java
static boolean containsDuplicate(int[] nums) {
    int n = nums.length;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (nums[i] == nums[j]) return true;
    return false;
}
--- Python
def contains_duplicate(nums: list[int]) -> bool:
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] == nums[j]:
                return True
    return False
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | About n²/2 pairs are compared. |
| Space | **O(1)** | Two loop indexes. |

**What slows it down:** every element is compared with almost every other one. With n = 10⁵ that's about 5 × 10⁹ comparisons: far too slow.

## 2. Better: sort, then check neighbours

**Idea.** After sorting, equal values sit **next to each other**. So a duplicate exists exactly when some element equals the one right before it.

1. Sort the array.
2. For each `i` from 1, check `nums[i] == nums[i − 1]`.
3. Equal → return true. Otherwise return false.

```code
--- C++
bool containsDuplicate(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    for (int i = 1; i < (int)nums.size(); i++)
        if (nums[i] == nums[i - 1]) return true;
    return false;
}
--- Java
static boolean containsDuplicate(int[] nums) {
    Arrays.sort(nums);
    for (int i = 1; i < nums.length; i++)
        if (nums[i] == nums[i - 1]) return true;
    return false;
}
--- Python
def contains_duplicate(nums: list[int]) -> bool:
    nums = sorted(nums)
    for i in range(1, len(nums)):
        if nums[i] == nums[i - 1]:
            return True
    return False
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | The sort; the scan after it is O(n). |
| Space | **O(1)** extra | C++ and Java sort in place (the Python version makes a sorted copy). |

**What slows it down:** sorting does more work than the question needs. We don't need the order of the values, only whether one repeats.

## 3. Optimal: a hash set of seen values

**Idea.** Walk the array once, remembering every value seen so far in a **hash set**. A set answers "have I seen x?" in O(1) on average.

1. Start with an empty set: "values I have seen so far".
2. For each `x`: if `x` is **already in the set**, it's a repeat. Return true at once.
3. Otherwise, add `x` to the set and keep going.
4. If the loop finishes, nothing repeated. Return false.

### Dry run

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
        // add() returns false if x was already there
        if (!seen.add(x)) return true;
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

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass, with O(1) average set operations. |
| Space | **O(n)** | The set can hold every element. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Compare every pair | O(n²) | O(1) | Only to state the idea in an interview. |
| Sort + neighbours | O(n log n) | O(1) | When extra memory is not allowed (it changes the array's order). |
| **Hash set** | **O(n)** | O(n) | The expected answer. |

> [!INTERVIEW]
> Say the brute force in one line, mention sorting as the no-extra-memory option, then code the hash set. That shows you know the trade-off between time and memory.

## Important points

> [!TIP]
> A one-liner version compares sizes: `len(set(nums)) < len(nums)` in Python. It's fine to mention, but it always builds the whole set, while the loop can **stop early** at the first repeat.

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
