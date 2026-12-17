## Understand the problem

This is Permutations again: return all the orders of the numbers. But now, some numbers may be **equal**. And no order may be in the output twice.

**Input:** `nums`, a list of numbers. Equal numbers are allowed.

**Output:** a list of all the **different** orders, in any order.

### Example 1

`nums = [1, 1, 2]`. To tell the two 1s apart, let's call them 1a and 1b:

```diagram
title: 6 orders, but only 3 look different
array looks like 1 1 2: [1a 1b 2], [1b 1a 2] | hit: 0 | off: 1
array looks like 1 2 1: [1a 2 1b], [1b 2 1a] | hit: 0 | off: 1
array looks like 2 1 1: [2 1a 1b], [2 1b 1a] | hit: 0 | off: 1
text: In every row, the 1a and the 1b have only changed places. In the output, nobody can see a and b. So we need only one of each row.
```

The output is `[[1, 1, 2], [1, 2, 1], [2, 1, 1]]`.

### Example 2

`nums = [1, 2, 3]`: all the numbers are different. So the output has all 6 orders, like in Permutations.

### Special inputs to keep in mind

- **All the numbers are equal:** `[7, 7, 7]` has only one order, `[[7, 7, 7]]`.
- **Equal numbers that aren't side by side:** `[1, 2, 1]` has to give the same result as `[1, 1, 2]`.
- **One number:** `[5]` gives `[[5]]`.

## What you need to know first

### How many different orders are there?

With n different numbers, there are n! = n · (n − 1) · … · 1 orders. If one number is there k times, its copies can change places in k! ways, and nobody sees it. So we divide by k!:

| nums | All the orders | Copies change places | Different orders |
| --- | --- | --- | --- |
| [1, 2, 3] | 6 | – | 6 |
| [1, 1, 2] | 6 | 2! = 2 ways | 6 / 2 = 3 |
| [7, 7, 7] | 6 | 3! = 6 ways | 6 / 6 = 1 |
| [1, 1, 2, 2] | 24 | 2 · 2 = 4 ways | 24 / 4 = 6 |

### Backtracking, in short

**Backtracking** tries all the possibilities with one single list, `current`. It always has the same three parts:

1. **Choose:** put something into `current`.
2. **Go on:** call the function again, for the next decision.
3. **Undo:** take it out again. Now the next choice can be tried.

The function calls itself, so it's **recursive**: the outer call waits until the inner one is over, and then goes on where it stopped. Every recursion needs a case where it ends.

If this is new to you, read [Subsets](/courses/data-structures-and-algorithms/backtracking/subsets) first. It shows every step slowly.

### The list `used`

From [Permutations](/courses/data-structures-and-algorithms/backtracking/permutations), we know this trick: `used[i]` is `true` if the number at index `i` is in `current` right now. So the same number isn't chosen twice.

```diagram
title: used looks at the index, and not at the value
array nums: 1, 1, 2
array used: true, false, false | hit: 0
array current: 1 | hit: 0
text: The first 1 is in the list. The second 1 is another one, and it's still free.
```

## 1. Brute force: build all the orders, and remember them

### The idea

Use the code from Permutations. Before adding a list to the result, check in a **hash set** whether it was already there.

### The steps

1. Is the list full? Is it new in `seen`? Only then put a copy into the result.
2. Otherwise, try every number that isn't used: choose it, go on, undo.

### Why does it work?

All n! orders are built, so nothing is missing. And the set lets every list through only once.

### The code

```code
--- C++
#include <iostream>
#include <set>
#include <vector>
using namespace std;

using Lists = vector<vector<int>>;

void build(const vector<int>& nums, vector<bool>& used, vector<int>& current,
           set<vector<int>>& seen, Lists& result) {
    if (current.size() == nums.size()) {         // the list is full
        if (seen.insert(current).second) {       // true: it was new
            result.push_back(current);
        }
        return;
    }
    for (int i = 0; i < (int)nums.size(); i++) {
        if (used[i]) continue;                   // already in the list
        used[i] = true;                          // choose
        current.push_back(nums[i]);
        build(nums, used, current, seen, result);    // go on
        current.pop_back();                      // undo
        used[i] = false;
    }
}

Lists permuteUnique(const vector<int>& nums) {
    vector<bool> used(nums.size(), false);
    vector<int> current;
    set<vector<int>> seen;
    Lists result;
    build(nums, used, current, seen, result);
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
    show(permuteUnique({1, 2, 1}));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Main {
    static void build(int[] nums, boolean[] used, List<Integer> current,
                      Set<List<Integer>> seen, List<List<Integer>> result) {
        if (current.size() == nums.length) {         // the list is full
            List<Integer> copy = new ArrayList<>(current);
            if (seen.add(copy)) result.add(copy);    // true: it was new
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;                   // already in the list
            used[i] = true;                          // choose
            current.add(nums[i]);
            build(nums, used, current, seen, result);    // go on
            current.remove(current.size() - 1);      // undo
            used[i] = false;
        }
    }

    static List<List<Integer>> permuteUnique(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        boolean[] used = new boolean[nums.length];
        build(nums, used, new ArrayList<>(), new HashSet<>(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(permuteUnique(new int[]{1, 2, 1}));
    }
}
--- Python
def build(nums, used, current, seen, result):
    if len(current) == len(nums):                # the list is full
        key = tuple(current)                     # a set can't store lists
        if key not in seen:
            seen.add(key)
            result.append(current[:])
        return
    for i in range(len(nums)):
        if used[i]:                              # already in the list
            continue
        used[i] = True                           # choose
        current.append(nums[i])
        build(nums, used, current, seen, result)    # go on
        current.pop()                            # undo
        used[i] = False


def permute_unique(nums):
    result = []
    build(nums, [False] * len(nums), [], set(), result)
    return result


print(permute_unique([1, 2, 1]))
```

It prints `[ 1 2 1 ] [ 1 1 2 ] [ 2 1 1 ]`. Java and Python put brackets and commas around it. In C++, `show` only prints the lists.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `seen.insert(current).second` | adds the list, and tells us whether it was new | every order would be there twice |
| `tuple(current)` in Python | a list that can't be changed, so a set can store it | an error |
| `used[i]` | is this number in the list? | [1, 1, 1] would be built |

We don't have to sort here. In Subsets II, we did, because [1, 2] and [2, 1] were the same subset. In permutations, they're different.

### Dry run

`nums = [1, 2, 1]`, with 1a at index 0 and 1b at index 2:

| List | What you see | Already seen? | Result |
| --- | --- | --- | --- |
| 1a 2 1b | [1, 2, 1] | no | added |
| 1a 1b 2 | [1, 1, 2] | no | added |
| 2 1a 1b | [2, 1, 1] | no | added |
| 2 1b 1a | [2, 1, 1] | **yes** | thrown away |
| 1b 1a 2 | [1, 1, 2] | **yes** | thrown away |
| 1b 2 1a | [1, 2, 1] | **yes** | thrown away |

### Time and space

**Time: O(n · n!)** with a hash set. C++ uses a sorted set here, which is slower, but easier to write.

**Space: O(n · n!)** in the worst case, because `seen` stores all the lists once more.

**The limitation:** for eight equal numbers, we build 40,320 lists, and only one is new. We notice too late that they're equal: at the very end.

## 2. Better: never try the same value twice on one position

### The intuition

Look at the first position. Once we've tried **a** 1 there, we've seen all the lists that begin with 1. The second 1 would give exactly the same lists again:

```diagram
title: The first position, for nums = [1, 2, 1]
array nums: 1, 2, 1 | hit: 0
set tried: 1
text: Try the first 1: it finds all the lists that begin with 1.
array nums: 1, 2, 1 | hit: 1 | off: 0
set tried: 1, 2
text: Try the 2: it finds all the lists that begin with 2.
array nums: 1, 2, 1 | off: 0, 1, 2
set tried: 1, 2
text: The last 1 is free, but the value 1 was already tried on this position. Skip it.
```

So every call gets its own small set, `tried`. It stores the **values** that were already tried on **this** position.

### The steps

1. Is the list full? Put a copy into the result.
2. Start with an empty set `tried`, only for this call.
3. Go through the numbers. Is the number used, or is its value in `tried`? Skip it.
4. Put the value into `tried`. Then choose it, go on, and undo.

### The code

```code
--- C++
#include <iostream>
#include <unordered_set>
#include <vector>
using namespace std;

using Lists = vector<vector<int>>;

void build(const vector<int>& nums, vector<bool>& used, vector<int>& current,
           Lists& result) {
    if (current.size() == nums.size()) {         // the list is full
        result.push_back(current);               // this makes a copy
        return;
    }
    unordered_set<int> tried;                    // values on this position
    for (int i = 0; i < (int)nums.size(); i++) {
        if (used[i] || tried.count(nums[i])) continue;
        tried.insert(nums[i]);
        used[i] = true;                          // choose
        current.push_back(nums[i]);
        build(nums, used, current, result);      // go on
        current.pop_back();                      // undo
        used[i] = false;
    }
}

Lists permuteUnique(const vector<int>& nums) {
    vector<bool> used(nums.size(), false);
    vector<int> current;
    Lists result;
    build(nums, used, current, result);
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
    show(permuteUnique({1, 2, 1}));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Main {
    static void build(int[] nums, boolean[] used, List<Integer> current,
                      List<List<Integer>> result) {
        if (current.size() == nums.length) {         // the list is full
            result.add(new ArrayList<>(current));    // a copy
            return;
        }
        Set<Integer> tried = new HashSet<>();        // values on this position
        for (int i = 0; i < nums.length; i++) {
            if (used[i] || tried.contains(nums[i])) continue;
            tried.add(nums[i]);
            used[i] = true;                          // choose
            current.add(nums[i]);
            build(nums, used, current, result);      // go on
            current.remove(current.size() - 1);      // undo
            used[i] = false;
        }
    }

    static List<List<Integer>> permuteUnique(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        build(nums, new boolean[nums.length], new ArrayList<>(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(permuteUnique(new int[]{1, 2, 1}));
    }
}
--- Python
def build(nums, used, current, result):
    if len(current) == len(nums):                # the list is full
        result.append(current[:])                # a copy
        return
    tried = set()                                # values on this position
    for i in range(len(nums)):
        if used[i] or nums[i] in tried:
            continue
        tried.add(nums[i])
        used[i] = True                           # choose
        current.append(nums[i])
        build(nums, used, current, result)       # go on
        current.pop()                            # undo
        used[i] = False


def permute_unique(nums):
    result = []
    build(nums, [False] * len(nums), [], result)
    return result


print(permute_unique([1, 2, 1]))
```

It prints the same 3 lists as before.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `tried` **inside** of `build` | every call has its own set | with one set for all, [1, 1, 2] could never be built |
| `tried.count(nums[i])` | was this value already tried on this position? | duplicates would appear |
| `tried` isn't undone | the value stays tried as long as this call runs | the second 1 would be tried again |

### Dry run

| current | tried, step by step | Skipped |
| --- | --- | --- |
| [] | 1, then 2 | the second 1, because 1 was tried |
| [1] | 2, then 1 | the first 1, because it's used |
| [1, 2] | 1 → **[1, 2, 1]** | the numbers in use |
| [1, 1] | 2 → **[1, 1, 2]** | the numbers in use |
| [2] | 1 | the 2 is used, and the second 1 was tried |
| [2, 1] | 1 → **[2, 1, 1]** | the numbers in use |

### Time and space

**Time: O(n · n!)** in the worst case, when all the numbers are different. With equal numbers, it's much less: no list is built twice any more.

**Space: O(n²)** besides the output. Up to n calls are open, and each one has its own set with up to n values.

**The limitation:** every call builds its own hash set. If the numbers are sorted, one comparison with the left neighbour is enough.

## 3. Optimal: sort, and skip equal neighbours

### The intuition

Sort the numbers first. Then equal numbers are **side by side**.

Now we make a rule: **equal numbers must be used from left to right.** So 1a always comes before 1b. Of the two lists 1a 1b 2 and 1b 1a 2, only the first one is allowed. That's exactly one of each pair.

How can we check the rule? When we want to choose 1b, we look at its left neighbour, 1a:

| Is 1a used? | What does that mean? | What do we do with 1b? |
| --- | --- | --- |
| yes | 1a is already in the list, so 1b comes after it | choose it |
| no | 1b would come before 1a, and that's against the rule | **skip it** |

In code, that's one line:

```cpp
if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;
```

Read it like this: "If there's a left neighbour, **and** it's equal to me, **and** it isn't used, then skip me."

```diagram
title: The decision tree for nums = [1a, 1b, 2]
tree first number 1a: 1a, 1a 1b, 1a 2, 1a 1b 2, null, 1a 2 1b | hit: 3, 5
tree first number 2: 2, 2 1a, null, 2 1a 1b | hit: 3
text: The empty list is above the two trees. There, 1b is skipped, because 1a isn't used. Below the 2, it's the same. In every list, 1a comes before 1b. The 3 green leaves are the result.
```

### The steps

1. Sort the numbers.
2. Is the list full? Put a copy into the result.
3. Go through all the indexes `i`. Is `used[i]` true? Skip it.
4. Is the left neighbour equal, and not used? Skip it, too.
5. Choose, go on, undo: exactly as in Permutations.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

using Lists = vector<vector<int>>;

void build(const vector<int>& nums, vector<bool>& used, vector<int>& current,
           Lists& result) {
    if (current.size() == nums.size()) {         // the list is full
        result.push_back(current);               // this makes a copy
        return;
    }
    for (int i = 0; i < (int)nums.size(); i++) {
        if (used[i]) continue;                   // already in the list
        // the equal left neighbour has to come first
        if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;
        used[i] = true;                          // choose
        current.push_back(nums[i]);
        build(nums, used, current, result);      // go on
        current.pop_back();                      // undo
        used[i] = false;
    }
}

Lists permuteUnique(vector<int> nums) {
    sort(nums.begin(), nums.end());              // equal numbers side by side
    vector<bool> used(nums.size(), false);
    vector<int> current;
    Lists result;
    build(nums, used, current, result);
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
    show(permuteUnique({1, 2, 1}));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Main {
    static void build(int[] nums, boolean[] used, List<Integer> current,
                      List<List<Integer>> result) {
        if (current.size() == nums.length) {         // the list is full
            result.add(new ArrayList<>(current));    // a copy
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;                   // already in the list
            // the equal left neighbour has to come first
            if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;
            used[i] = true;                          // choose
            current.add(nums[i]);
            build(nums, used, current, result);      // go on
            current.remove(current.size() - 1);      // undo
            used[i] = false;
        }
    }

    static List<List<Integer>> permuteUnique(int[] nums) {
        Arrays.sort(nums);                           // equal numbers side by side
        List<List<Integer>> result = new ArrayList<>();
        build(nums, new boolean[nums.length], new ArrayList<>(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(permuteUnique(new int[]{1, 2, 1}));
    }
}
--- Python
def build(nums, used, current, result):
    if len(current) == len(nums):                # the list is full
        result.append(current[:])                # a copy
        return
    for i in range(len(nums)):
        if used[i]:                              # already in the list
            continue
        # the equal left neighbour has to come first
        if i > 0 and nums[i] == nums[i - 1] and not used[i - 1]:
            continue
        used[i] = True                           # choose
        current.append(nums[i])
        build(nums, used, current, result)       # go on
        current.pop()                            # undo
        used[i] = False


def permute_unique(nums):
    nums = sorted(nums)                          # equal numbers side by side
    result = []
    build(nums, [False] * len(nums), [], result)
    return result


print(permute_unique([1, 2, 1]))
```

It prints `[ 1 1 2 ] [ 1 2 1 ] [ 2 1 1 ]`. Because of the sorting, the lists now come in sorted order.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `sort` | equal numbers get side by side | in [1, 2, 1], the last 1 has no equal neighbour, and duplicates appear |
| `i > 0` | is there a left neighbour? | we'd read `nums[-1]` |
| `nums[i] == nums[i - 1]` | only equal numbers have an order to keep | [2, 1] could never be built from [1, 2] |
| `!used[i - 1]` | the left one isn't in the list yet | [1, 1, 2] would be impossible, and the output would be empty |

### Dry run

`nums = [1, 2, 1]` is sorted to `[1, 1, 2]`. There are 9 calls now, and not 16. In `used`, T means true and F means false:

| current | used | i = 0 (1a) | i = 1 (1b) | i = 2 (2) |
| --- | --- | --- | --- | --- |
| [] | F F F | choose | **skip**: 1a isn't used | choose |
| [1a] | T F F | used | choose: 1a is used | choose |
| [1a, 1b] | T T F | used | used | choose |
| **[1a, 1b, 2]** | T T T | full | – | – |
| [1a, 2] | T F T | used | choose: 1a is used | used |
| **[1a, 2, 1b]** | T T T | full | – | – |
| [2] | F F T | choose | **skip**: 1a isn't used | used |
| [2, 1a] | T F T | used | choose: 1a is used | used |
| **[2, 1a, 1b]** | T T T | full | – | – |

The two cases for 1b as pictures:

```diagram
title: May we choose the 1b at index 1?
step: In the first call: no
array nums: 1a, 1b, 2 | at: i=1 | on: 1
array used: false, false, false
text: The left neighbour is equal, and it isn't used. Choosing 1b first would give the same lists as 1a. Skip it.
step: After choosing 1a: yes
array nums: 1a, 1b, 2 | at: i=1 | on: 1 | off: 0
array used: true, false, false | hit: 0
array current: 1a
text: The left neighbour is equal, but it's already in the list. So the order is kept: 1a first, and then 1b.
```

And a short run with both cases, for `[1, 1]`. The parameters are left out, to keep it readable:

```trace
title: The different orders of [1, 1]
lang: cpp
frame: permuteUnique
void build() {
    if (current.size() == 2) { result.push_back(current); return; }
    for (int i = 0; i < 2; i++) {
        if (used[i]) continue;
        if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;
        used[i] = true; current.push_back(nums[i]);
        build();
        current.pop_back(); used[i] = false;
    }
}
===
1 | nums=[1,1] used=[false,false] current=[] result=[] | The numbers are sorted. Nothing is used.
1 | call:"build()" | Fill the first position.
3 | i=0 | Look at the first 1.
5 | | i is 0, so there's no left neighbour. Don't skip.
6 | ^used=[true,false] ^current=[1] | Choose the first 1.
1 | call:"build()" | Fill the second position.
3 | i=0 | Look at the first 1.
4 | | It's used: skip it.
3 | i=1 | Look at the second 1.
5 | | The left neighbour is equal, but it's used. Don't skip.
6 | ^used=[true,true] ^current=[1,1] | Choose the second 1.
1 | call:"build()" | Both positions are filled.
2 | ^result=[[1,1]] | Copy the list into the result.
2 | ret | Go back.
8 | ^used=[true,false] ^current=[1] | Undo the second 1.
3 | i=2 | No number is left for this position.
10 | ret | Go back to the first call.
8 | ^used=[false,false] ^current=[] | Undo the first 1.
3 | i=1 | Look at the second 1, for the first position.
5 | | The left neighbour is equal, and it isn't used: skip it.
3 | i=2 | All the numbers were tried.
10 | ret | Done. There's only one order, and it was built only once.
```

### Why does it work?

Take any order that should be in the output, for example 1, 2, 1. We can put a and b on the 1s in two ways. Exactly **one** of them has the a before the b. The rule allows this one, and forbids the other one.

With three equal numbers, it's the same: a before b, and b before c. Of the 6 ways to name them, only one is left. So every order is built exactly once.

### Time and space

**Time: O(n · n!)** in the worst case, when all the numbers are different. Sorting takes only O(n log n). With equal numbers, whole branches are never started.

**Space: O(n)** besides the output: for `used`, for `current`, and for the open calls.

## Compare the approaches

| Approach | When are duplicates noticed? | Time in the worst case | Extra space |
| --- | --- | --- | --- |
| All the orders and a set | at the end | O(n · n!) | O(n · n!) |
| Set `tried` per position | before choosing | O(n · n!) | O(n²) |
| **Sort, look at the left one** | before choosing | O(n · n!) | **O(n)** |

## Edge cases

### All the numbers are equal

```diagram
title: nums = [7, 7, 7]
array nums: 7a, 7b, 7c
arrow: on the first position, 7b and 7c are skipped: their left neighbour isn't used
array current: 7a
arrow: on the second position, 7b is allowed, and 7c is skipped
array current: 7a, 7b
arrow: on the last position, 7c is allowed
array current: 7a, 7b, 7c | hit: 0, 1, 2
text: There's only one way through the tree. The output is **[[7, 7, 7]]**.
```

### All the numbers are different

`[1, 2, 3]`: no two neighbours are equal, so the new line never skips anything. The result is the same as in Permutations.

### Negative numbers

`[-1, 0, -1]` is sorted to `[-1, -1, 0]`. Everything works as before.

## Common mistakes

> [!MISTAKE]
> **Forgetting to sort.** In [1, 2, 1], the two 1s aren't neighbours. The comparison never notices them, and duplicates appear.

> [!MISTAKE]
> **Forgetting `!used[i - 1]`.** Then the second 1 is always skipped, even if the first one is already in the list. For [1, 1, 2], no list gets full, and the output is empty.

> [!MISTAKE]
> **Using `i > start`, as in the loop version of Subsets II.** Here, the loop always starts at 0, so there's no `start`. We have to look at `used`.

> [!MISTAKE]
> **Sharing one `tried` set between all the calls.** The set belongs to one position. On the next position, the same value may be tried again.

> [!MISTAKE]
> **Undoing only one of the two.** After the call, the number has to leave `current`, **and** `used[i]` has to be `false` again.

## In an interview

### How to recognise it

- "All the **unique** orders", and the input may have duplicates: permutations with a rule for equal numbers.
- As soon as you have duplicates in a backtracking problem, think of sorting first.

### What to say

1. "I start with the normal permutations, with a list `used`."
2. "For the duplicates, I sort, so that equal numbers are side by side."
3. "I only use a number if its equal left neighbour is already used. So equal numbers keep their order, and every result is built once."

### Questions they may ask next

**"What happens if you write `used[i - 1]` without the `!`?"** The result is right, too. Then the equal numbers have to be used from right to left. But the program only notices much later that a way is a dead end, so it's slower.

**"Can you do it without `used`?"** Yes, with a map from each value to its count: `{1: 2, 2: 1}`. On every position, try each value whose count isn't 0. Reduce the count, go on, and increase it again. Then equal numbers are only one choice from the beginning.

**"How many results are there, without building them?"** n! divided by k! for every value that is there k times.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Permutations | the same, without equal numbers |
| Subsets II | sort, and skip equal choices |
| Combination Sum II | sort, and skip equal choices on the same level |
| Next Permutation | goes from one order to the next one |

## Check yourself

```quiz
How many different orders does [4, 4, 9, 9] have?
+ 6
- 12
- 24
> 4! = 24, divided by 2! for the 4s, and by 2! for the 9s.
```

```quiz
nums = [1a, 1b, 2] and current = [2]. Which numbers may be chosen next?
- 1a and 1b
+ Only 1a
- Only 1b
> 1a isn't used, so 1b has to wait.
```

```quiz
Why do we have to sort first?
- The output has to be sorted
- Sorting makes the recursion faster
+ We only compare with the left neighbour, so equal numbers have to be side by side
> In [1, 2, 1], the left neighbour of the last 1 is a 2.
```

```quiz
The left neighbour is equal, and it's used. What do we do?
+ We may choose the number
- We skip the number
- We stop the loop
> The order from left to right is kept.
```

```quiz
In the better approach, why does every call have its own set tried?
- Sets can't be given to other functions
+ The set is only about one position
- To find more duplicates
> On another position, the same value is a new choice.
```
