## Understand the problem

A **subset** is a choice of some of the numbers. You can choose all of them, only a few, or none at all. The order doesn't matter: `[1, 2]` and `[2, 1]` are the same subset.

There are two problems here, and the second one builds on the first:

- **Subsets:** you get a list of **different** numbers. Return all the subsets.
- **Subsets II:** now the list may have **equal** numbers. Return all the subsets, but none of them twice.

**Input:** `nums`, a list of numbers.

**Output:** a list of lists, in any order.

### Example 1: Subsets

```diagram
title: All the subsets of [1, 2]
array nums: 1, 2
arrow: for every number, choose: take it, or leave it
array take both: 1, 2 | hit: 0, 1
array only the 1: 1, 2 | hit: 0 | off: 1
array only the 2: 1, 2 | hit: 1 | off: 0
array none of them: 1, 2 | off: 0, 1
text: The green numbers are chosen. The output is **[[1, 2], [1], [2], []]**. The empty list [] is a subset, too.
```

For `nums = [1, 2, 3]`, there are 8 subsets: `[]`, `[1]`, `[2]`, `[3]`, `[1, 2]`, `[1, 3]`, `[2, 3]` and `[1, 2, 3]`.

### Example 2: Subsets II

```diagram
title: nums = [1, 2, 2]: some choices look the same
array first way: 1, 2, 2 | hit: 0, 1 | off: 2
array second way: 1, 2, 2 | hit: 0, 2 | off: 1
text: Once we choose the first 2, and once the second one. Both give [1, 2], but it may be in the output only once.
```

The output is `[[], [1], [2], [1, 2], [2, 2], [1, 2, 2]]`. That's 6 subsets, and not 8.

### Special inputs to keep in mind

- **One number:** `[5]` has two subsets, `[]` and `[5]`.
- **All numbers are equal:** `[3, 3, 3]` has only 4 subsets: `[]`, `[3]`, `[3, 3]` and `[3, 3, 3]`.
- **Equal numbers that aren't side by side:** `[2, 1, 2]`. They have to be found, too.

## What you need to know first

### How many subsets are there?

For every number, there are **2 choices**: take it, or leave it. The choices are independent, so we multiply:

| How many numbers | Choices | Subsets |
| --- | --- | --- |
| 1 | 2 | 2 |
| 2 | 2 · 2 | 4 |
| 3 | 2 · 2 · 2 | 8 |
| 10 | 2 · 2 · … · 2 | 1,024 |
| n | 2 · 2 · … · 2 | 2^n |

One more number doubles everything. So no solution can be really fast here: just writing down the output takes 2^n steps. That's why the lists in this problem are short, with at most 10 numbers.

### Recursion, in short

A **recursive** function calls itself. Each call has its own variables. While the inner call is running, the outer one waits. When the inner call is over, the outer one goes on exactly where it stopped.

Every recursion needs a case where it stops. Otherwise it would go on forever.

### Backtracking

**Backtracking** is a method to try all the possibilities. It always has the same three parts:

```diagram
title: The three parts of backtracking
step: 1. Choose
array current: 1
arrow: put the 2 into the list
array current: 1, 2 | hit: 1
step: 2. Go on
text: Call the function for the next decision. It finds everything that begins with 1, 2.
step: 3. Undo
array current: 1, 2 | on: 1
arrow: take the 2 out again
array current: 1
text: The list looks exactly as before. Now the next choice can be tried.
```

It's like packing a bag: you put a book in, and look at all the bags with this book. Then you take the book **out again**, and look at all the bags without it. It's always the same bag, so you must not forget to take the book out.

## Subsets, 1. Brute force: count from 0 to 2^n − 1

### The idea

Give every number a switch: 1 means "take it", 0 means "leave it". Then every row of switches is a subset. And a row of zeros and ones is a **binary number**. So we simply count, and go through all the rows:

```diagram
title: Some of the 8 rows for nums = [1, 2, 3]
array nums: 1, 2, 3
array mask 0: 0, 0, 0
text: Nothing is chosen: the subset is [].
array mask 1: 1, 0, 0 | hit: 0
text: Only the first switch is on: [1].
array mask 5: 1, 0, 1 | hit: 0, 2
text: The first and the third switch are on: [1, 3].
array mask 7: 1, 1, 1 | hit: 0, 1, 2
text: All the switches are on: [1, 2, 3].
```

Such a number, which is only used as a row of switches, is called a **mask**. The switch at index `i` is worth 2^i: 1, 2, 4 and so on. So the mask 5 is 1 + 4, with the switches 0 and 2.

### The steps

1. There are 2^n masks. In code, that's `1 << n`: a 1 that is moved n places to the left.
2. For every mask, start with an empty list.
3. For every index `i`: is the switch `i` on? Then add `nums[i]`. We check it with `(mask >> i) & 1`: move the switch `i` to the very right, and look only at this one.
4. Add the list to the result.

### Why does it work?

Every subset is exactly one row of switches. And counting from 0 to 2^n − 1 goes through every row exactly once.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

using Lists = vector<vector<int>>;

Lists subsets(const vector<int>& nums) {
    int n = nums.size();
    Lists result;
    for (int mask = 0; mask < (1 << n); mask++) {    // every row of switches
        vector<int> current;
        for (int i = 0; i < n; i++) {
            if ((mask >> i) & 1) current.push_back(nums[i]);    // switch i is on
        }
        result.push_back(current);
    }
    return result;
}

void show(const Lists& lists) {
    for (const vector<int>& list : lists) {
        cout << "[ ";
        for (int x : list) cout << x << " ";
        cout << "] ";
    }
    cout << "\n";
}

int main() {
    show(subsets({1, 2, 3}));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static List<List<Integer>> subsets(int[] nums) {
        int n = nums.length;
        List<List<Integer>> result = new ArrayList<>();
        for (int mask = 0; mask < (1 << n); mask++) {    // every row of switches
            List<Integer> current = new ArrayList<>();
            for (int i = 0; i < n; i++) {
                if (((mask >> i) & 1) == 1) current.add(nums[i]);    // switch i is on
            }
            result.add(current);
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.println(subsets(new int[]{1, 2, 3}));
    }
}
--- Python
def subsets(nums):
    n = len(nums)
    result = []
    for mask in range(1 << n):                   # every row of switches
        current = []
        for i in range(n):
            if (mask >> i) & 1:                  # switch i is on
                current.append(nums[i])
        result.append(current)
    return result


print(subsets([1, 2, 3]))
```

It prints `[ ] [ 1 ] [ 2 ] [ 1 2 ] [ 3 ] [ 1 3 ] [ 2 3 ] [ 1 2 3 ]`. Java and Python put brackets and commas around it. In C++, `show` only prints the lists.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `1 << n` | is 2^n, the number of masks | – |
| `current` inside the first loop | a new, empty list for every mask | numbers from the last subset would still be in it |
| `(mask >> i) & 1` | is 1 if the switch `i` is on | all the numbers would be taken every time |

### Dry run

| mask | Switch 0 (the 1) | Switch 1 (the 2) | Switch 2 (the 3) | Subset |
| --- | --- | --- | --- | --- |
| 0 | off | off | off | [] |
| 1 | **on** | off | off | [1] |
| 2 | off | **on** | off | [2] |
| 3 | **on** | **on** | off | [1, 2] |
| 4 | off | off | **on** | [3] |
| 5 | **on** | off | **on** | [1, 3] |
| 6 | off | **on** | **on** | [2, 3] |
| 7 | **on** | **on** | **on** | [1, 2, 3] |

### Time and space

**Time: O(n · 2^n).** There are 2^n masks, and for each one we look at n switches.

**Space: O(1)** besides the output and the `current` list.

**The limitation:** this isn't slow, for this problem. But it always builds complete rows. We can't stop in the middle when we see that a choice makes no sense. Already in Subsets II, we need that.

## Subsets, 2. Optimal: take it or leave it

### The intuition

Walk through the numbers from left to right. At every number, there's a fork with two ways: **take it** or **leave it**. If we draw all the forks, we get a tree:

```diagram
title: The decision tree for nums = [1, 2, 3]
tree current: [ ], 1, [ ], 1 2, 1, 2, [ ], 1 2 3, 1 2, 1 3, 1, 2 3, 2, 3, [ ] | hit: 7, 8, 9, 10, 11, 12, 13, 14
text: To the left means "take it", to the right means "leave it". In every node, you see the numbers chosen so far. The first level decides about the 1, the second about the 2, and the third about the 3. The 8 green leaves at the bottom are the 8 subsets.
```

We never build this tree in the memory. The recursive function walks through it, with only **one** list, `current`. Going down to the left adds a number. Coming back up removes it.

### The steps

1. `build(i)` decides about the number at the index `i`.
2. Is `i == n`? Then all the decisions are made. Put a **copy** of `current` into the result, and go back.
3. **Take it:** add `nums[i]` to `current`, and call `build(i + 1)`.
4. **Undo:** remove the number from `current` again.
5. **Leave it:** call `build(i + 1)` once more, without the number.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

using Lists = vector<vector<int>>;

void build(const vector<int>& nums, int i, vector<int>& current, Lists& result) {
    if (i == (int)nums.size()) {                 // all the decisions are made
        result.push_back(current);               // this makes a copy
        return;
    }
    current.push_back(nums[i]);                  // take it
    build(nums, i + 1, current, result);
    current.pop_back();                          // undo
    build(nums, i + 1, current, result);         // leave it
}

Lists subsets(const vector<int>& nums) {
    vector<int> current;                         // the numbers chosen so far
    Lists result;
    build(nums, 0, current, result);
    return result;
}

void show(const Lists& lists) {
    for (const vector<int>& list : lists) {
        cout << "[ ";
        for (int x : list) cout << x << " ";
        cout << "] ";
    }
    cout << "\n";
}

int main() {
    show(subsets({1, 2, 3}));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static void build(int[] nums, int i, List<Integer> current,
                      List<List<Integer>> result) {
        if (i == nums.length) {                      // all the decisions are made
            result.add(new ArrayList<>(current));    // a copy
            return;
        }
        current.add(nums[i]);                        // take it
        build(nums, i + 1, current, result);
        current.remove(current.size() - 1);          // undo
        build(nums, i + 1, current, result);         // leave it
    }

    static List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        build(nums, 0, new ArrayList<>(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(subsets(new int[]{1, 2, 3}));
    }
}
--- Python
def build(nums, i, current, result):
    if i == len(nums):                           # all the decisions are made
        result.append(current[:])                # a copy
        return
    current.append(nums[i])                      # take it
    build(nums, i + 1, current, result)
    current.pop()                                # undo
    build(nums, i + 1, current, result)          # leave it


def subsets(nums):
    result = []
    build(nums, 0, [], result)
    return result


print(subsets([1, 2, 3]))
```

It prints `[ 1 2 3 ] [ 1 2 ] [ 1 3 ] [ 1 ] [ 2 3 ] [ 2 ] [ 3 ] [ ]`. These are the green leaves of the tree, from left to right.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `i == nums.size()` | no number is left: stop | we'd read behind the end of the list |
| a **copy** of `current` | the result keeps its own list | in Java and Python, all the entries would be the same list, and empty in the end |
| `current.push_back(nums[i])` | chooses the number | – |
| `current.pop_back()` | takes it out again | the number would stay in the list, also on the way "leave it" |
| the second call of `build` | the way without the number | only [1, 2, 3] would be found |

In C++, `current` and `result` have a `&`. It means that all the calls work with the **same** list, and not with copies.

### Dry run

All 15 calls for `nums = [1, 2, 3]`, one for every node of the tree:

| Call | current | What happens |
| --- | --- | --- |
| build(0) | [] | take the 1 |
| build(1) | [1] | take the 2 |
| build(2) | [1, 2] | take the 3 |
| build(3) | **[1, 2, 3]** | into the result. Go back, remove the 3, leave it |
| build(3) | **[1, 2]** | into the result. Go back, remove the 2, leave it |
| build(2) | [1] | take the 3 |
| build(3) | **[1, 3]** | into the result. Go back, remove the 3, leave it |
| build(3) | **[1]** | into the result. Go back, remove the 1, leave it |
| build(1) | [] | take the 2 |
| build(2) | [2] | take the 3 |
| build(3) | **[2, 3]** | into the result. Go back, remove the 3, leave it |
| build(3) | **[2]** | into the result. Go back, remove the 2, leave it |
| build(2) | [] | take the 3 |
| build(3) | **[3]** | into the result. Go back, remove the 3, leave it |
| build(3) | **[]** | into the result. Everything is done |

The first steps as pictures. The stack shows the calls that are open:

```diagram
title: Down to the first subset, and back
step: Take 1, take 2, take 3
stack calls: build(0), build(1), build(2), build(3) | on: 3
array current: 1, 2, 3 | hit: 0, 1, 2
text: build(3) has nothing to decide any more. [1, 2, 3] goes into the result.
step: Back in build(2): undo
stack calls: build(0), build(1), build(2) | on: 2
array current: 1, 2
text: The 3 is removed. Now build(2) goes the second way: leave the 3.
step: The second call from build(2)
stack calls: build(0), build(1), build(2), build(3) | on: 3
array current: 1, 2 | hit: 0, 1
text: [1, 2] goes into the result.
step: build(2) has tried both ways, so it's over. Back in build(1): undo
stack calls: build(0), build(1) | on: 1
array current: 1
text: The 2 is removed. Now build(1) goes on without the 2.
```

And the whole program with the shorter list `[1, 2]`. To keep it readable, only `i` is written as a parameter:

```trace
title: Subsets of [1, 2]
lang: cpp
frame: subsets
void build(int i) {
    if (i == 2) { result.push_back(current); return; }
    current.push_back(nums[i]);
    build(i + 1);
    current.pop_back();
    build(i + 1);
}
===
1 | nums=[1,2] current=[] result=[] | Both lists are empty in the beginning.
1 | call:"build(0)" i=0 | The first call decides about the 1.
3 | ^current=[1] | Take the 1.
1 | call:"build(1)" i=1 | Decide about the 2.
3 | ^current=[1,2] | Take the 2.
1 | call:"build(2)" i=2 | No number is left.
2 | ^result=[[1,2]] | Copy the list into the result.
2 | ret | Go back.
5 | ^current=[1] | Undo: remove the 2.
1 | call:"build(2)" i=2 | The way without the 2.
2 | ^result=[[1,2],[1]] | Copy [1] into the result.
2 | ret | Go back.
7 | ret | build(1) has tried both ways.
5 | ^current=[] | Undo: remove the 1.
1 | call:"build(1)" i=1 | The way without the 1. Decide about the 2.
3 | ^current=[2] | Take the 2.
1 | call:"build(2)" i=2 | No number is left.
2 | ^result=[[1,2],[1],[2]] | Copy [2] into the result.
2 | ret | Go back.
5 | ^current=[] | Undo: remove the 2.
1 | call:"build(2)" i=2 | The way without the 2.
2 | ^result=[[1,2],[1],[2],[]] | The empty list is a subset, too.
2 | ret | Go back.
7 | ret | This build(1) is over, too.
7 | ret | And so is build(0). All 4 subsets are found.
```

### Why does it work?

Every subset has exactly one answer for every number: in, or not in. So there's exactly one way through the tree to it, and one leaf. No subset is missing, and none appears twice.

And because every call removes what it has added, `current` looks the same before and after a call. So the second way starts with the right list.

### Time and space

**Time: O(n · 2^n).** There are 2^n leaves, and copying a list takes up to n steps. Nobody can do better, because the output itself is that big.

**Space: O(n)** besides the output. `current` has at most n numbers, and at most n + 1 calls are open at the same time.

## Subsets II, 1. Brute force: remember what you've seen

### The idea

Let the same code run. Before adding a subset to the result, check whether it's already there. A **hash set** can answer that quickly.

There's one trap: from `[2, 1, 2]`, we'd get `[2, 1]` and `[1, 2]`. That's the same subset, but not the same list. So we **sort** the numbers first. Then equal subsets are always equal lists.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <set>
#include <vector>
using namespace std;

using Lists = vector<vector<int>>;

void build(const vector<int>& nums, int i, vector<int>& current,
           set<vector<int>>& seen, Lists& result) {
    if (i == (int)nums.size()) {
        if (seen.insert(current).second) {       // true: it was new
            result.push_back(current);
        }
        return;
    }
    current.push_back(nums[i]);                  // take it
    build(nums, i + 1, current, seen, result);
    current.pop_back();                          // undo
    build(nums, i + 1, current, seen, result);   // leave it
}

Lists subsetsWithDup(vector<int> nums) {
    sort(nums.begin(), nums.end());              // same numbers, same list
    vector<int> current;
    set<vector<int>> seen;
    Lists result;
    build(nums, 0, current, seen, result);
    return result;
}

void show(const Lists& lists) {
    for (const vector<int>& list : lists) {
        cout << "[ ";
        for (int x : list) cout << x << " ";
        cout << "] ";
    }
    cout << "\n";
}

int main() {
    show(subsetsWithDup({2, 1, 2}));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Main {
    static void build(int[] nums, int i, List<Integer> current,
                      Set<List<Integer>> seen, List<List<Integer>> result) {
        if (i == nums.length) {
            List<Integer> copy = new ArrayList<>(current);
            if (seen.add(copy)) result.add(copy);    // true: it was new
            return;
        }
        current.add(nums[i]);                        // take it
        build(nums, i + 1, current, seen, result);
        current.remove(current.size() - 1);          // undo
        build(nums, i + 1, current, seen, result);   // leave it
    }

    static List<List<Integer>> subsetsWithDup(int[] nums) {
        Arrays.sort(nums);                           // same numbers, same list
        List<List<Integer>> result = new ArrayList<>();
        build(nums, 0, new ArrayList<>(), new HashSet<>(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(subsetsWithDup(new int[]{2, 1, 2}));
    }
}
--- Python
def build(nums, i, current, seen, result):
    if i == len(nums):
        key = tuple(current)                     # a set can't store lists
        if key not in seen:
            seen.add(key)
            result.append(current[:])
        return
    current.append(nums[i])                      # take it
    build(nums, i + 1, current, seen, result)
    current.pop()                                # undo
    build(nums, i + 1, current, seen, result)    # leave it


def subsets_with_dup(nums):
    result = []
    build(sorted(nums), 0, [], set(), result)    # same numbers, same list
    return result


print(subsets_with_dup([2, 1, 2]))
```

It prints `[ 1 2 2 ] [ 1 2 ] [ 1 ] [ 2 2 ] [ 2 ] [ ]`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `sort` | equal numbers get side by side | [1, 2] and [2, 1] would both be in the output |
| `seen.insert(current).second` | adds the list, and tells us whether it was new | [1, 2] and [2] would appear twice |
| `tuple(current)` in Python | a list that can't be changed, so a set can store it | an error |

### Dry run

After sorting, `nums` is `[1, 2, 2]`. The 8 leaves come in this order:

| Leaf | Already seen? | Result |
| --- | --- | --- |
| [1, 2, 2] | no | added |
| [1, 2], with the first 2 | no | added |
| [1, 2], with the second 2 | **yes** | thrown away |
| [1] | no | added |
| [2, 2] | no | added |
| [2], with the first 2 | no | added |
| [2], with the second 2 | **yes** | thrown away |
| [] | no | added |

### Time and space

**Time: O(n · 2^n)** with a hash set. C++ uses a sorted set here, which takes up to n times longer, but is easier to write.

**Space: O(n · 2^n)**, because `seen` stores all the subsets once more.

**The limitation:** for `[3, 3, 3, 3, 3, 3, 3, 3, 3, 3]`, we build 1,024 subsets, and only 11 are different. It would be better not to build the others at all.

## Subsets II, 2. Optimal: skip equal numbers

### The intuition

Where do the two `[1, 2]` come from? Once we take the first 2 and leave the second. And once we leave the first and take the second. For the result, only one thing counts: **how many** 2s are in it.

So let's make a rule: **if we leave a number, we leave all the equal numbers after it, too.** Then the 2s are always taken from the left:

| Number of 2s | Which ones? | Allowed by the rule? |
| --- | --- | --- |
| two | first and second | yes |
| one | only the first | yes |
| one | only the second | **no**, the first was left, so the second has to be left, too |
| none | – | yes |

Every number of 2s is possible in exactly one way. That's what we want.

```diagram
title: The decision tree for nums = [1, 2, 2]
tree current: [ ], 1, [ ], 1 2, 1, 2, [ ], 1 2 2, 1 2, null, null, 2 2, 2, null, null | hit: 4, 6, 7, 8, 11, 12
text: To the left means "take it", to the right "leave it". Look at the green 1 on the second level: here, we left the first 2. So the second 2 is skipped as well, and the subset is complete. There are 6 leaves now, and no subset appears twice.
```

> [!IMPORTANT]
> This only works if equal numbers are side by side. So **sort first**.

### The steps

1. Sort the numbers.
2. Take it: exactly as before.
3. Undo: exactly as before.
4. Leave it: move `i` forward as long as the next number is equal. Then call `build(i + 1)`.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

using Lists = vector<vector<int>>;

void build(const vector<int>& nums, int i, vector<int>& current, Lists& result) {
    int n = nums.size();
    if (i == n) {                                // all the decisions are made
        result.push_back(current);               // this makes a copy
        return;
    }
    current.push_back(nums[i]);                  // take it
    build(nums, i + 1, current, result);
    current.pop_back();                          // undo
    while (i + 1 < n && nums[i + 1] == nums[i]) i++;    // skip the equal ones
    build(nums, i + 1, current, result);         // leave them all
}

Lists subsetsWithDup(vector<int> nums) {
    sort(nums.begin(), nums.end());              // equal numbers side by side
    vector<int> current;
    Lists result;
    build(nums, 0, current, result);
    return result;
}

void show(const Lists& lists) {
    for (const vector<int>& list : lists) {
        cout << "[ ";
        for (int x : list) cout << x << " ";
        cout << "] ";
    }
    cout << "\n";
}

int main() {
    show(subsetsWithDup({2, 1, 2}));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Main {
    static void build(int[] nums, int i, List<Integer> current,
                      List<List<Integer>> result) {
        int n = nums.length;
        if (i == n) {                                // all the decisions are made
            result.add(new ArrayList<>(current));    // a copy
            return;
        }
        current.add(nums[i]);                        // take it
        build(nums, i + 1, current, result);
        current.remove(current.size() - 1);          // undo
        while (i + 1 < n && nums[i + 1] == nums[i]) i++;    // skip the equal ones
        build(nums, i + 1, current, result);         // leave them all
    }

    static List<List<Integer>> subsetsWithDup(int[] nums) {
        Arrays.sort(nums);                           // equal numbers side by side
        List<List<Integer>> result = new ArrayList<>();
        build(nums, 0, new ArrayList<>(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(subsetsWithDup(new int[]{2, 1, 2}));
    }
}
--- Python
def build(nums, i, current, result):
    n = len(nums)
    if i == n:                                   # all the decisions are made
        result.append(current[:])                # a copy
        return
    current.append(nums[i])                      # take it
    build(nums, i + 1, current, result)
    current.pop()                                # undo
    while i + 1 < n and nums[i + 1] == nums[i]:  # skip the equal ones
        i += 1
    build(nums, i + 1, current, result)          # leave them all


def subsets_with_dup(nums):
    result = []
    build(sorted(nums), 0, [], result)           # equal numbers side by side
    return result


print(subsets_with_dup([2, 1, 2]))
```

It prints `[ 1 2 2 ] [ 1 2 ] [ 1 ] [ 2 2 ] [ 2 ] [ ]`, the same as before, but without a set.

### The code, line by line

Only two lines are new, compared to Subsets:

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `sort` | equal numbers get side by side | the `while` loop would miss the second 2 in [2, 1, 2] |
| `while (… nums[i + 1] == nums[i]) i++` | goes to the last of the equal numbers | [1, 2] and [2] would appear twice |
| `i + 1 < n` before it | is there a next number at all? | we'd read behind the end of the list |
| the loop is **after** the first call | only leaving skips. After taking a 2, we may take the next one | [2, 2] would be missing |

### Dry run

After sorting, `nums = [1, 2, 2]`. There are only 11 calls now, and not 15:

| Call | current | What happens |
| --- | --- | --- |
| build(0) | [] | take the 1 |
| build(1) | [1] | take the first 2 |
| build(2) | [1, 2] | take the second 2 |
| build(3) | **[1, 2, 2]** | into the result. Go back, remove a 2, leave it |
| build(3) | **[1, 2]** | into the result. Go back to build(1), remove the 2 |
| build(3) | **[1]** | the first 2 was left, so `i` went from 1 to 2, and the second was skipped |
| build(1) | [] | back in build(0), the 1 was left. The next number isn't a 1, so nothing is skipped. Take the first 2 |
| build(2) | [2] | take the second 2 |
| build(3) | **[2, 2]** | into the result. Go back, remove a 2, leave it |
| build(3) | **[2]** | into the result. Go back to build(1), remove the 2 |
| build(3) | **[]** | again, both 2s were left. Done |

The important moment as a picture:

```diagram
title: build(1) with current = [1], after the first way
step: The 2 at index 1 was taken, and removed again
vars: i = 1
array nums: 1, 2, 2 | at: i=1 | on: 1
array current: 1
arrow: the next number is also a 2, so move i
step: Skip the equal number
vars: i = 2
array nums: 1, 2, 2 | at: i=2 | off: 1, 2
array current: 1
text: Now call build(i + 1), which is build(3). No number is left, and [1] goes into the result.
```

### Why does it work?

Look at a group of k equal numbers. We can take the first one, the first two, and so on, up to all k, or none. So every count from 0 to k is possible, and each one in exactly one way. That's true for every group. So every subset is built exactly once.

### Time and space

**Time: O(n · 2^n)** in the worst case, when all the numbers are different. With equal numbers, it's less: for ten 3s, there are only 11 leaves.

**Space: O(n)** besides the output. The set isn't needed any more.

## Compare the approaches

| Problem | Approach | Time | Extra space |
| --- | --- | --- | --- |
| Subsets | Masks | O(n · 2^n) | O(1) |
| Subsets | **Take it or leave it** | O(n · 2^n) | O(n) |
| Subsets II | With a set | O(n · 2^n) | O(n · 2^n) |
| Subsets II | **Skip equal numbers** | O(n · 2^n), often much less | O(n) |

For Subsets, both solutions are equally fast. Learn the one with backtracking anyway: the next problems in this topic are all built like it.

## Edge cases

### One number

`[5]`: take it, or leave it. The output is `[[5], []]`.

### All the numbers are equal

```diagram
title: nums = [3, 3, 3]
tree current: [ ], 3, [ ], 3 3, 3, null, null, 3 3 3, 3 3 | hit: 2, 4, 5, 6, 7, 8
text: Every time we leave a 3, we're done at once. So there are 4 leaves: [3, 3, 3], [3, 3], [3] and [].
```

### Negative numbers and 0

They change nothing. Every number is only taken or left, and never added up.

### Many numbers

With 20 numbers, there are already more than a million subsets. With 30, it's more than a billion. So if n is large, an output with all the subsets can't be what's asked for.

## Common mistakes

> [!MISTAKE]
> **Adding `current` itself, not a copy.** In Java and Python, the result would then have the same list 8 times. In the end, it's empty, so you'd see 8 empty lists.

> [!MISTAKE]
> **Forgetting to undo.** Then a number stays in `current`, even on the way without it. From [1, 2], you'd get [1, 2] twice, and then even [1, 2, 2] twice.

> [!MISTAKE]
> **Not sorting in Subsets II.** In [2, 1, 2], the two 2s aren't side by side. They're not recognised as equal.

> [!MISTAKE]
> **Skipping before taking.** The `while` loop belongs to "leave it". If it runs before the first call, [2, 2] can never be built.

> [!MISTAKE]
> **Forgetting the empty subset.** Leaving all the numbers is allowed, too.

## In an interview

### How to recognise it

- The words "**all** subsets", "all combinations", "every possible choice": backtracking.
- The list is very short, with 10 to 20 numbers: a solution with 2^n steps is expected.

### What to say

1. "For every number, there are two choices, so there are 2^n subsets."
2. "I walk through the numbers, with one list. Take it, go on, undo, leave it, go on."
3. "With duplicates, I sort first. If I leave a number, I leave all the equal ones after it."
4. "The time is O(n · 2^n), and that's the size of the output."

### Questions they may ask next

**"Can you write it with a loop?"** Yes. In this version, **every** node of the tree is a subset, and not only the leaves. The loop chooses which number comes next:

```cpp
void build(const vector<int>& nums, int start, vector<int>& current,
           Lists& result) {
    result.push_back(current);                   // every node is a subset
    for (int i = start; i < (int)nums.size(); i++) {
        if (i > start && nums[i] == nums[i - 1]) continue;    // equal choice
        current.push_back(nums[i]);              // choose the number
        build(nums, i + 1, current, result);     // only numbers after it
        current.pop_back();                      // undo
    }
}
```

The `continue` line says: "At this position, I've already tried a 2. A second 2 would give the same lists." You'll meet this line again in Combination Sum II.

**"Only the subsets with k numbers?"** Stop when `current` has k numbers. And stop earlier if there aren't enough numbers left.

**"Can you do it without recursion?"** Yes, with the masks. Or start with `[[]]`. Then, for every number, copy all the lists so far, and add the number to the copies.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Permutations | the same choose, go on, undo, but the order counts |
| Combination Sum | take it or leave it, with a target sum |
| Letter Combinations of a Phone Number | one decision on every level |
| Palindrome Partitioning | at every place: cut or don't cut |

## Check yourself

```quiz
How many subsets does a list with 5 different numbers have?
- 10
- 25
+ 32
> Two choices for each number: 2 · 2 · 2 · 2 · 2 = 32.
```

```quiz
Why do we call current.pop_back() between the two calls?
+ The second way is the one without this number
- To make the list shorter for the output
- To save memory
> All the calls share one list. So everything that was added has to be removed again.
```

```quiz
In Java, you write result.add(current). What does the output for [1, 2] look like?
- [[1, 2], [1], [2], []]
+ Four empty lists
- Only [[1, 2]]
> All four entries are the same list. In the end, everything is removed from it.
```

```quiz
nums = [4, 4]. Which subsets are there in Subsets II?
- [], [4], [4], [4, 4]
+ [], [4], [4, 4]
- [4], [4, 4]
> Only the number of 4s counts: none, one or two.
```

```quiz
We leave the first of three equal numbers. What happens in the optimal solution?
+ The other two are skipped, too
- We decide about the second one
- The program stops
> Otherwise we'd get the same subsets again.
```
