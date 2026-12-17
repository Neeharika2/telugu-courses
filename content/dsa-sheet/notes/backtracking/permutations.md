## Understand the problem

A **permutation** is an order of all the numbers. Every number is used, and each one exactly once. But here, the order counts: `[1, 2]` and `[2, 1]` are two different permutations.

You get a list of different numbers. Return all the possible orders.

**Input:** `nums`, a list of **different** numbers.

**Output:** a list of lists, in any order.

### Example 1

```diagram
title: All the orders of [1, 2, 3]
array begins with 1: [1 2 3], [1 3 2]
array begins with 2: [2 1 3], [2 3 1]
array begins with 3: [3 1 2], [3 2 1]
text: For each first number, there are 2 orders of the other two. So there are 3 · 2 = 6 permutations.
```

The output is `[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]`.

### Example 2

`nums = [4, 7]`: the output is `[[4, 7], [7, 4]]`.

### Special inputs to keep in mind

- **One number:** `[5]` has exactly one order, `[[5]]`.
- **Negative numbers and 0:** they're allowed, and they change nothing.
- **Equal numbers:** they don't appear here. That's the next problem, Permutations II.

## What you need to know first

### How many permutations are there?

Imagine 3 empty seats, and 3 people:

```diagram
title: Filling the seats from left to right
array seats: ?, ?, ? | on: 0
text: For the first seat, there are **3** people to choose from.
array seats: 2, ?, ? | hit: 0 | on: 1
text: One is sitting already. For the second seat, there are only **2** left.
array seats: 2, 3, ? | hit: 0, 1 | on: 2
text: For the last seat, there's only **1** left. Together: 3 · 2 · 1 = 6 ways.
```

For n numbers, it's n · (n − 1) · … · 2 · 1. This is called **n factorial**, and it's written as **n!**. It grows extremely fast:

| n | n! |
| --- | --- |
| 3 | 6 |
| 5 | 120 |
| 8 | 40,320 |
| 10 | 3,628,800 |

All of them have to be in the output. So the lists in this problem are very short, with at most 6 numbers.

### Backtracking, in short

**Backtracking** tries all the possibilities with one single list, `current`. It always has the same three parts:

1. **Choose:** put something into `current`.
2. **Go on:** call the function again, for the next decision.
3. **Undo:** take it out again. Now the next choice can be tried.

The function calls itself, so it's **recursive**: the outer call waits until the inner one is over, and then goes on where it stopped. Every recursion needs a case where it ends.

If this is new to you, read [Subsets](/courses/data-structures-and-algorithms/backtracking/subsets) first. It shows every step slowly.

### What's different from Subsets?

| | Subsets | Permutations |
| --- | --- | --- |
| The question at every step | "Do I take this number?" | "Which number comes to this position?" |
| Choices | always 2 | all the numbers that aren't used yet |
| Does the order count? | no | yes |
| When is a list complete? | when all the numbers are decided | when it has n numbers |

## 1. Brute force: allow everything, check at the end

### The idea

Put **any** number on every position, even one that's already there. When the list is full, check whether all the numbers are different. If not, throw it away.

### The steps

1. Does `current` have n numbers? Then put them into a hash set. A set stores equal numbers only once. So if the set also has n numbers, they're all different, and the list goes into the result.
2. If it isn't full, try every number: choose it, go on, undo.

### Why does it work?

Really all the lists with n positions are built. The permutations are among them, and the check at the end only lets those through.

### The code

```code
--- C++
#include <iostream>
#include <unordered_set>
#include <vector>
using namespace std;

using Lists = vector<vector<int>>;

void build(const vector<int>& nums, vector<int>& current, Lists& result) {
    if (current.size() == nums.size()) {         // the list is full
        unordered_set<int> distinct(current.begin(), current.end());
        if (distinct.size() == nums.size()) result.push_back(current);
        return;
    }
    for (int x : nums) {                         // any number is allowed
        current.push_back(x);                    // choose
        build(nums, current, result);            // go on
        current.pop_back();                      // undo
    }
}

Lists permute(const vector<int>& nums) {
    vector<int> current;
    Lists result;
    build(nums, current, result);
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
    show(permute({1, 2, 3}));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;

public class Main {
    static void build(int[] nums, List<Integer> current, List<List<Integer>> result) {
        if (current.size() == nums.length) {         // the list is full
            if (new HashSet<>(current).size() == nums.length) {    // all different
                result.add(new ArrayList<>(current));
            }
            return;
        }
        for (int x : nums) {                         // any number is allowed
            current.add(x);                          // choose
            build(nums, current, result);            // go on
            current.remove(current.size() - 1);      // undo
        }
    }

    static List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        build(nums, new ArrayList<>(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(permute(new int[]{1, 2, 3}));
    }
}
--- Python
def build(nums, current, result):
    if len(current) == len(nums):                # the list is full
        if len(set(current)) == len(nums):       # all different
            result.append(current[:])
        return
    for x in nums:                               # any number is allowed
        current.append(x)                        # choose
        build(nums, current, result)             # go on
        current.pop()                            # undo


def permute(nums):
    result = []
    build(nums, [], result)
    return result


print(permute([1, 2, 3]))
```

It prints `[ 1 2 3 ] [ 1 3 2 ] [ 2 1 3 ] [ 2 3 1 ] [ 3 1 2 ] [ 3 2 1 ]`. Java and Python put brackets and commas around it. In C++, `show` only prints the lists.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `current.size() == nums.size()` | every position is filled: stop | it would go on forever |
| the set `distinct` | has fewer numbers if one appears twice | [1, 1, 1] would be in the output |
| `current.push_back(x)` | chooses a number for this position | – |
| `current.pop_back()` | makes the position free again | the list would be full after the first way |

### Dry run

For `nums = [1, 2, 3]`, the first 9 lists all begin with 1:

| List | All different? | Result |
| --- | --- | --- |
| [1, 1, 1], [1, 1, 2], [1, 1, 3] | no | thrown away |
| [1, 2, 1], [1, 2, 2] | no | thrown away |
| **[1, 2, 3]** | yes | added |
| [1, 3, 1] | no | thrown away |
| **[1, 3, 2]** | yes | added |
| [1, 3, 3] | no | thrown away |

After them, 9 lists begin with 2, and 9 begin with 3. So 27 lists are built, for only 6 permutations.

### Time and space

**Time: O(n · n^n).** There are n positions with n choices each, so n^n lists. And the check takes n steps.

**Space: O(n)** besides the output.

**The limitation:** after 1, 1 it's already clear that this can't work. But we still fill the last position in three ways. With 8 numbers, 16,777,216 lists are built, for 40,320 permutations.

## 2. Better: check before choosing

### The intuition

Don't choose a number that is already in `current`. Then no bad list is even started:

```diagram
title: The choices after 1
array current: 1 | hit: 0
array nums: 1, 2, 3 | off: 0 | on: 1, 2
text: The 1 is already in the list, so skip it. Only the 2 and the 3 are possible.
```

Cutting off a way early, because nothing good can come from it, is called **pruning**. It's the same word as for cutting branches off a tree.

### The steps

1. Is the list full? Then it's surely a permutation. Put a copy into the result.
2. Otherwise, go through all the numbers. Is the number already in `current`? Skip it.
3. If not: choose it, go on, undo.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

using Lists = vector<vector<int>>;

bool contains(const vector<int>& list, int x) {
    return find(list.begin(), list.end(), x) != list.end();
}

void build(const vector<int>& nums, vector<int>& current, Lists& result) {
    if (current.size() == nums.size()) {         // the list is full
        result.push_back(current);               // this makes a copy
        return;
    }
    for (int x : nums) {
        if (contains(current, x)) continue;      // already in the list
        current.push_back(x);                    // choose
        build(nums, current, result);            // go on
        current.pop_back();                      // undo
    }
}

Lists permute(const vector<int>& nums) {
    vector<int> current;
    Lists result;
    build(nums, current, result);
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
    show(permute({1, 2, 3}));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static void build(int[] nums, List<Integer> current, List<List<Integer>> result) {
        if (current.size() == nums.length) {         // the list is full
            result.add(new ArrayList<>(current));    // a copy
            return;
        }
        for (int x : nums) {
            if (current.contains(x)) continue;       // already in the list
            current.add(x);                          // choose
            build(nums, current, result);            // go on
            current.remove(current.size() - 1);      // undo
        }
    }

    static List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        build(nums, new ArrayList<>(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(permute(new int[]{1, 2, 3}));
    }
}
--- Python
def build(nums, current, result):
    if len(current) == len(nums):                # the list is full
        result.append(current[:])                # a copy
        return
    for x in nums:
        if x in current:                         # already in the list
            continue
        current.append(x)                        # choose
        build(nums, current, result)             # go on
        current.pop()                            # undo


def permute(nums):
    result = []
    build(nums, [], result)
    return result


print(permute([1, 2, 3]))
```

It prints the same 6 lists as before.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `contains(current, x)` | looks through the whole list for `x` | – |
| `continue` | goes to the next number at once | [1, 1, 1] would be in the output |
| no check at the end | not needed any more: a number is never chosen twice | – |

### Dry run

Only the calls that begin with 1:

| current | 1 | 2 | 3 |
| --- | --- | --- | --- |
| [1] | skip | choose → [1, 2] | choose → [1, 3] |
| [1, 2] | skip | skip | choose → **[1, 2, 3]** |
| [1, 3] | skip | choose → **[1, 3, 2]** | skip |

### Time and space

**Time: O(n² · n!).** Nearly all the work is in the last levels. There are n! calls that fill the last position. Each one looks at n numbers, and for each number, it searches through a list with up to n entries.

**Space: O(n)** besides the output.

**The limitation:** `contains` walks through the list again and again, only to answer a question with yes or no: "Is this number used?" We can simply write that down.

## 3. Optimal: remember which numbers are used

### The intuition

Keep a second list, `used`. `used[i]` is `true` if the number at index `i` is in `current` right now. Then one look is enough:

```diagram
title: current and used always belong together
array nums: 1, 2, 3
array used: true, false, true | hit: 0, 2
array current: 3, 1
text: The 3 and the 1 are in the list. So used is true at their indexes, 2 and 0. Only the 2 can be chosen.
```

These are all the ways that the program goes:

```diagram
title: The decision tree for nums = [1, 2, 3]
tree first number 1: 1, 1 2, 1 3, 1 2 3, null, 1 3 2 | hit: 3, 5
tree first number 2: 2, 2 1, 2 3, 2 1 3, null, 2 3 1 | hit: 3, 5
tree first number 3: 3, 3 1, 3 2, 3 1 2, null, 3 2 1 | hit: 3, 5
text: The empty list is above the three trees. It has 3 choices. On the next level, there are 2, and then only 1. The 6 green leaves are the permutations.
```

> [!IMPORTANT]
> Choosing now changes **two** things: `used[i]` and `current`. So undoing has to change both of them back.

### The steps

1. Is the list full? Put a copy into the result, and go back.
2. Otherwise, go through all the indexes `i`. Is `used[i]` true? Skip it.
3. **Choose:** set `used[i] = true`, and add `nums[i]` to `current`.
4. **Go on:** call `build` for the next position.
5. **Undo:** remove the number from `current`, and set `used[i] = false`.

### The code

```code
--- C++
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
        used[i] = true;                          // choose
        current.push_back(nums[i]);
        build(nums, used, current, result);      // go on
        current.pop_back();                      // undo
        used[i] = false;
    }
}

Lists permute(const vector<int>& nums) {
    vector<bool> used(nums.size(), false);       // nothing is used yet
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
    show(permute({1, 2, 3}));
    return 0;
}
--- Java
import java.util.ArrayList;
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
            used[i] = true;                          // choose
            current.add(nums[i]);
            build(nums, used, current, result);      // go on
            current.remove(current.size() - 1);      // undo
            used[i] = false;
        }
    }

    static List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        build(nums, new boolean[nums.length], new ArrayList<>(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(permute(new int[]{1, 2, 3}));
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
        used[i] = True                           # choose
        current.append(nums[i])
        build(nums, used, current, result)       # go on
        current.pop()                            # undo
        used[i] = False


def permute(nums):
    result = []
    build(nums, [False] * len(nums), [], result)
    return result


print(permute([1, 2, 3]))
```

It prints `[ 1 2 3 ] [ 1 3 2 ] [ 2 1 3 ] [ 2 3 1 ] [ 3 1 2 ] [ 3 2 1 ]`. These are the green leaves, from left to right.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `used` with only `false` | in the beginning, every number is free | – |
| the loop starts at **0** | a smaller index may also come later in the order | only [1, 2, 3] would be found |
| `if (used[i]) continue` | skips numbers that are in the list | [1, 1, 1] would be in the output |
| a **copy** of `current` | the result keeps its own list | in Java and Python, there would be 6 empty lists |
| `current.pop_back()` | makes the position free again | the list would stay full |
| `used[i] = false` | makes the number free again | after [1, 2, 3], every number would be locked |

### Dry run

All 16 calls for `nums = [1, 2, 3]`. In `used`, T means true and F means false:

| current | used | What happens |
| --- | --- | --- |
| [] | F F F | choose the 1 |
| [1] | T F F | skip the 1, choose the 2 |
| [1, 2] | T T F | skip 1 and 2, choose the 3 |
| **[1, 2, 3]** | T T T | into the result. Undo 3, undo 2 |
| [1, 3] | T F T | from [1], choose the 3. Skip the 1, choose the 2 next |
| **[1, 3, 2]** | T T T | into the result. Undo 2, undo 3, undo 1 |
| [2] | F T F | from [], choose the 2. Next, choose the 1 |
| [2, 1] | T T F | choose the 3 |
| **[2, 1, 3]** | T T T | into the result. Undo 3, undo 1 |
| [2, 3] | F T T | from [2], choose the 3. Next, choose the 1 |
| **[2, 3, 1]** | T T T | into the result. Undo 1, undo 3, undo 2 |
| [3] | F F T | from [], choose the 3. Next, choose the 1 |
| [3, 1] | T F T | choose the 2 |
| **[3, 1, 2]** | T T T | into the result. Undo 2, undo 1 |
| [3, 2] | F T T | from [3], choose the 2. Next, choose the 1 |
| **[3, 2, 1]** | T T T | into the result. Undo everything. Done |

The way from the first permutation to the second one, as pictures:

```diagram
title: From [1, 2, 3] to [1, 3, 2]
step: The list is full: into the result
array used: true, true, true | hit: 0, 1, 2
array current: 1, 2, 3 | hit: 0, 1, 2
arrow: go back, undo the 3
step: In the call with [1, 2], the 3 was the last choice: this call is over
array used: true, true, false | hit: 0, 1
array current: 1, 2
arrow: go back, undo the 2
step: In the call with [1], the 3 is the next choice
array used: true, false, false | hit: 0
array current: 1
arrow: choose the 3
array used: true, false, true | hit: 0, 2
array current: 1, 3 | on: 1
arrow: only the 2 is free, so choose it
array used: true, true, true | hit: 0, 1, 2
array current: 1, 3, 2 | hit: 0, 1, 2
text: The second permutation is complete.
```

And the whole program with the shorter list `[1, 2]`. The parameters are left out, to keep it readable:

```trace
title: Permutations of [1, 2]
lang: cpp
frame: permute
void build() {
    if (current.size() == 2) { result.push_back(current); return; }
    for (int i = 0; i < 2; i++) {
        if (used[i]) continue;
        used[i] = true; current.push_back(nums[i]);
        build();
        current.pop_back(); used[i] = false;
    }
}
===
1 | nums=[1,2] used=[false,false] current=[] result=[] | Nothing is used, and nothing is chosen.
1 | call:"build()" | The first call fills the first position.
3 | i=0 | Try the first number.
5 | ^used=[true,false] ^current=[1] | The 1 is free: choose it.
1 | call:"build()" | Fill the second position.
3 | i=0 | Try the first number.
4 | | The 1 is used: skip it.
3 | i=1 | Try the second number.
5 | ^used=[true,true] ^current=[1,2] | The 2 is free: choose it.
1 | call:"build()" | Both positions are filled.
2 | ^result=[[1,2]] | Copy the list into the result.
2 | ret | Go back.
7 | ^used=[true,false] ^current=[1] | Undo the 2.
3 | i=2 | No number is left for this position.
9 | ret | Go back to the first call.
7 | ^used=[false,false] ^current=[] | Undo the 1. Now the first position is free again.
3 | i=1 | Try the second number on the first position.
5 | ^used=[false,true] ^current=[2] | The 2 is free: choose it.
1 | call:"build()" | Fill the second position.
3 | i=0 | Try the first number.
5 | ^used=[true,true] ^current=[2,1] | The 1 is free now: choose it.
1 | call:"build()" | Both positions are filled.
2 | ^result=[[1,2],[2,1]] | Copy the list into the result.
2 | ret | Go back.
7 | ^used=[false,true] ^current=[2] | Undo the 1.
3 | i=1 | Try the second number.
4 | | The 2 is used: skip it.
3 | i=2 | No number is left for this position.
9 | ret | Go back to the first call.
7 | ^used=[false,false] ^current=[] | Undo the 2.
3 | i=2 | All the numbers were tried on the first position.
9 | ret | Done. Both permutations are found.
```

### Why does it work?

- **Nothing is missing.** On every position, we try every number that's still free. So for any order you can think of, there's a way through the tree.
- **Nothing is wrong.** A used number is never chosen again. So a full list has n different numbers.
- **Nothing is there twice.** Two ways through the tree are different at some position. So their lists are different, too.

### Time and space

**Time: O(n · n!).** There are n! permutations. For each one, copying takes n steps, and the last calls go through a loop with n steps.

**Space: O(n)** besides the output: for `used`, for `current`, and for at most n + 1 open calls.

It can't be faster, because the output itself has n! lists with n numbers.

## Compare the approaches

| Approach | Time | Extra space | What it does with bad lists |
| --- | --- | --- | --- |
| Check at the end | O(n · n^n) | O(n) | builds them completely |
| Search in `current` | O(n² · n!) | O(n) | never starts them |
| **`used`** | **O(n · n!)** | O(n) | never starts them, and knows it at once |

## Edge cases

### One number

`[5]`: the first call chooses the 5, and the second one finds a full list. The output is `[[5]]`.

### Negative numbers and 0

`[0, -1]` gives `[[0, -1], [-1, 0]]`. We never calculate with the numbers.

### Why equal numbers are a problem

```diagram
title: What would happen with [1, 1]?
array nums: 1, 1
array first result: 1, 1 | under: i=0, i=1
array second result: 1, 1 | under: i=1, i=0
text: used looks at the index, and not at the value. So both orders of the two 1s are built, and they look the same. Permutations II solves this.
```

## Common mistakes

> [!MISTAKE]
> **Undoing only one of the two.** If `used[i]` stays `true`, the number can't be chosen any more, and permutations are missing. If the number stays in `current`, the list stays full.

> [!MISTAKE]
> **Starting the loop at `i + 1`, like in Subsets.** Then smaller indexes could never come later, and you'd only find [1, 2, 3].

> [!MISTAKE]
> **Adding `current` itself, not a copy.** In Java and Python, you'd get 6 empty lists in the end.

> [!MISTAKE]
> **Forgetting the `return` after a full list.** It happens to work here, because all the numbers are used, and the loop skips them. But it does useless work, and in other problems, it gives wrong results.

## In an interview

### How to recognise it

- "All the **orders**", "all arrangements", "in how many ways can you line up …": permutations.
- The list is very short, with at most 8 to 10 numbers: a solution with n! steps is expected.

### What to say

1. "I fill the positions from left to right. On every position, I try every number that isn't used yet."
2. "A list `used` tells me in one step what's free."
3. "After each recursive call, I undo both: the number in the list, and the mark in `used`."
4. "The time is O(n · n!), which is the size of the output."

### Questions they may ask next

**"Can you do it without `used`?"** Yes, by swapping inside of `nums`. Everything before `pos` is fixed, and everything from `pos` on is still free:

```cpp
void build(vector<int>& nums, int pos, Lists& result) {
    if (pos == (int)nums.size()) {
        result.push_back(nums);
        return;
    }
    for (int i = pos; i < (int)nums.size(); i++) {
        swap(nums[pos], nums[i]);                // nums[i] comes to this position
        build(nums, pos + 1, result);
        swap(nums[pos], nums[i]);                // undo
    }
}
```

**"What if there are equal numbers?"** Sort them, and skip a number if an equal one before it isn't used. See Permutations II.

**"Only the next permutation, please."** Then you don't need all of them. Next Permutation finds it in O(n) steps.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Permutations II | the same, with equal numbers |
| Subsets | choose, go on, undo, but the order doesn't count |
| N-Queens | on every row, try every free column |
| Next Permutation | only one step from one order to the next |

## Check yourself

```quiz
How many permutations does [1, 2, 3, 4] have?
- 16
+ 24
- 256
> 4 · 3 · 2 · 1 = 24.
```

```quiz
current = [3, 1] and nums = [1, 2, 3]. What's in used?
+ [true, false, true]
- [true, true, false]
- [false, true, false]
> used belongs to the indexes of nums. The 1 is at index 0, and the 3 at index 2.
```

```quiz
Why does the loop start at 0 in every call?
- It's faster
+ A number with a smaller index may also come later in the order
- The first number always has to be used
> In [3, 1, 2], the 1 comes after the 3, although its index is smaller.
```

```quiz
You forget used[i] = false. What's the output for [1, 2, 3]?
+ Only [[1, 2, 3]]
- 27 lists
- Six empty lists
> After the first permutation, all three numbers are locked forever.
```

```quiz
What's the advantage of used over searching in current?
- It finds more permutations
- It needs less space
+ One look is enough, without walking through the list
> Both find the same permutations, but the search takes up to n steps every time.
```
