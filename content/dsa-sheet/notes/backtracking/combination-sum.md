## Understand the problem

You get a list of numbers, the **candidates**, and a **target**. Find all the ways to choose numbers from the list so that their sum is exactly the target.

There are two problems here:

- **Combination Sum:** all the candidates are different. You may use each one **as often as you like**.
- **Combination Sum II:** the list may have equal numbers. You may use each entry **only once**.

In both, the order doesn't matter: `[2, 2, 3]` and `[2, 3, 2]` are the same combination, and only one of them may be in the output.

**Input:** `candidates`, a list of numbers that are at least 1, and `target`, also at least 1.

**Output:** a list of combinations, in any order.

### Example 1: Combination Sum

`candidates = [2, 3, 7]`, `target = 7`:

```diagram
title: Two ways to get 7
array first way: 2, 2, 3 | hit: 0, 1, 2
array second way: 7 | hit: 0
text: 2 + 2 + 3 = 7. The 2 is used twice, and that's allowed. The 7 alone is a combination, too. The output is **[[2, 2, 3], [7]]**.
```

### Example 2: Combination Sum II

`candidates = [3, 1, 4, 1]`, `target = 4`:

```diagram
title: The same list, with three ways to get 4
array one way: 3, 1, 4, 1 | hit: 0, 1
array another way: 3, 1, 4, 1 | hit: 0, 3
array third way: 3, 1, 4, 1 | hit: 2
text: The first two ways both give 1 + 3. They look the same, so only one of them counts. The output is **[[1, 3], [4]]**. And 1 + 1 + 1 + 1 isn't possible, because there are only two 1s.
```

### Special inputs to keep in mind

- **No way at all:** `candidates = [2]`, `target = 3`. The output is the empty list `[]`.
- **A candidate is larger than the target:** it can never be used.
- **A candidate is equal to the target:** it's a combination on its own.

## What you need to know first

### Backtracking, in short

**Backtracking** tries all the possibilities with one single list, `current`. It always has the same three parts:

1. **Choose:** put something into `current`.
2. **Go on:** call the function again, for the next decision.
3. **Undo:** take it out again. Now the next choice can be tried.

The function calls itself, so it's **recursive**: the outer call waits until the inner one is over, and then goes on where it stopped. Every recursion needs a case where it ends.

If this is new to you, read [Subsets](/courses/data-structures-and-algorithms/backtracking/subsets) first. It shows every step slowly.

### Carry the rest, not the sum

We could add up the chosen numbers, and compare with the target. It's easier to count **down**: `rest` is what's still missing.

```diagram
title: Choosing 2, 2 and 3 for the target 7
array current: 2, 2, 3
array rest: 5, 3, 0 | hit: 2
text: We start with the rest 7. After the first 2, 5 is missing. After the second 2, it's 3. After the 3, it's 0.
```

| rest | What does it mean? |
| --- | --- |
| 0 | the sum is exactly right: we've found a combination |
| larger than 0 | something is still missing: go on |
| smaller than 0 | too much: this way is a dead end |

All the candidates are at least 1. So the rest gets smaller with every step, and the program surely stops.

## Combination Sum, 1. Brute force: try every order

### The idea

At every step, try every candidate that still fits into the rest. When the rest is 0, we've found a list.

But this finds `[2, 2, 3]`, `[2, 3, 2]` and `[3, 2, 2]`. So we sort each list that we've found, and check in a set whether it's new.

### The steps

1. Is `rest == 0`? Sort a copy of `current`. Is it new? Then put it into the result. Go back.
2. Otherwise, go through all the candidates. Is the candidate larger than the rest? Skip it.
3. If it fits: choose it, go on with `rest - x`, and undo.

### Why does it work?

We try every order of every combination. So every combination is found, usually several times. After sorting, its copies look the same, and the set removes them.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <set>
#include <vector>
using namespace std;

using Lists = vector<vector<int>>;

void build(const vector<int>& candidates, int rest, vector<int>& current,
           set<vector<int>>& seen, Lists& result) {
    if (rest == 0) {                             // the sum is right
        vector<int> copy = current;
        sort(copy.begin(), copy.end());          // same numbers, same list
        if (seen.insert(copy).second) result.push_back(copy);
        return;
    }
    for (int x : candidates) {
        if (x > rest) continue;                  // too large
        current.push_back(x);                    // choose
        build(candidates, rest - x, current, seen, result);    // go on
        current.pop_back();                      // undo
    }
}

Lists combinationSum(const vector<int>& candidates, int target) {
    vector<int> current;
    set<vector<int>> seen;
    Lists result;
    build(candidates, target, current, seen, result);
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
    show(combinationSum({2, 3, 7}, 7));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Main {
    static void build(int[] candidates, int rest, List<Integer> current,
                      Set<List<Integer>> seen, List<List<Integer>> result) {
        if (rest == 0) {                             // the sum is right
            List<Integer> copy = new ArrayList<>(current);
            Collections.sort(copy);                  // same numbers, same list
            if (seen.add(copy)) result.add(copy);
            return;
        }
        for (int x : candidates) {
            if (x > rest) continue;                  // too large
            current.add(x);                          // choose
            build(candidates, rest - x, current, seen, result);    // go on
            current.remove(current.size() - 1);      // undo
        }
    }

    static List<List<Integer>> combinationSum(int[] candidates, int target) {
        List<List<Integer>> result = new ArrayList<>();
        build(candidates, target, new ArrayList<>(), new HashSet<>(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(combinationSum(new int[]{2, 3, 7}, 7));
    }
}
--- Python
def build(candidates, rest, current, seen, result):
    if rest == 0:                                # the sum is right
        copy = sorted(current)                   # same numbers, same list
        if tuple(copy) not in seen:              # a set can't store lists
            seen.add(tuple(copy))
            result.append(copy)
        return
    for x in candidates:
        if x > rest:                             # too large
            continue
        current.append(x)                        # choose
        build(candidates, rest - x, current, seen, result)    # go on
        current.pop()                            # undo


def combination_sum(candidates, target):
    result = []
    build(candidates, target, [], set(), result)
    return result


print(combination_sum([2, 3, 7], 7))
```

It prints `[ 2 2 3 ] [ 7 ]`. Java and Python put brackets and commas around it. In C++, `show` only prints the lists.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `rest == 0` | the sum is exactly the target | we'd never find anything |
| `x > rest` | the candidate doesn't fit any more | the rest gets negative, and the recursion never ends |
| `sort` of the copy | [2, 3, 2] and [3, 2, 2] become [2, 2, 3] | the set would take them for three different lists |
| `rest - x` | what's missing after choosing `x` | – |

We sort a **copy**. `current` itself has to stay as it is, because the undo step removes its last number.

### Dry run

All the ways that end with the rest 0:

| Order | Sorted | New? |
| --- | --- | --- |
| 2, 2, 3 | [2, 2, 3] | yes, added |
| 2, 3, 2 | [2, 2, 3] | no |
| 3, 2, 2 | [2, 2, 3] | no |
| 7 | [7] | yes, added |

### Time and space

Let n be the number of candidates, and d the largest possible length of a combination. It's the target divided by the smallest candidate.

**Time: about O(d · n^d)**, with a hash set. At each of the d steps, there are up to n choices.

**Space:** all the combinations are stored once more in `seen`.

**The limitation:** a combination with d different numbers is found d! times. For 10 numbers, that would be more than 3 million times.

## Combination Sum, 2. Optimal: only look forward

### The intuition

We don't want every order, but only **one** of them. So let's make a rule: **the numbers are chosen from left to right.** After a 3, we may choose a 3 again, or something further right. But never a 2 again.

```diagram
title: What's allowed after choosing the 3?
array candidates: 2, 3, 7 | at: start=1 | off: 0 | on: 1, 2
text: start is the index where the choices begin. The 2 lies before it, so it isn't allowed any more. The 3 is still allowed, because numbers may be used again.
```

Then `[2, 2, 3]` is found, but `[2, 3, 2]` and `[3, 2, 2]` are never built. No set is needed.

**And one more trick:** sort the candidates first. If one is too large for the rest, then all the ones after it are too large as well. So we can stop the whole loop, and not only skip this one.

```diagram
title: The decision tree for candidates = [2, 3, 7], target = 7
tree first number 2: 2, 2 2, 2 3, 2 2 2, 2 2 3 | hit: 4 | off: 2, 3 | note: 0=5, 1=3, 2=2, 3=1, 4=0
tree first number 3: 3, 3 3 | off: 1 | note: 0=4, 1=1
tree first number 7: 7 | hit: 0 | note: 0=0
text: In the nodes, you see current, and below them the rest. The green ones have the rest 0: these are the results. The grey ones are dead ends: something is missing, but every number that's allowed is too large.
```

### The steps

1. Sort the candidates.
2. `build(start, rest)`: is `rest == 0`? Put a copy into the result, and go back.
3. Go through the indexes `i`, beginning with `start`.
4. Is `candidates[i] > rest`? Stop the loop.
5. Choose the number. Call `build(i, rest - candidates[i])`. It's `i`, and not `i + 1`, because the same number may be used again.
6. Undo.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

using Lists = vector<vector<int>>;

void build(const vector<int>& candidates, int start, int rest,
           vector<int>& current, Lists& result) {
    if (rest == 0) {                             // the sum is right
        result.push_back(current);               // this makes a copy
        return;
    }
    for (int i = start; i < (int)candidates.size(); i++) {
        int x = candidates[i];
        if (x > rest) break;                     // all the others are larger
        current.push_back(x);                    // choose
        build(candidates, i, rest - x, current, result);    // i: use it again
        current.pop_back();                      // undo
    }
}

Lists combinationSum(vector<int> candidates, int target) {
    sort(candidates.begin(), candidates.end());
    vector<int> current;
    Lists result;
    build(candidates, 0, target, current, result);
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
    show(combinationSum({2, 3, 7}, 7));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Main {
    static void build(int[] candidates, int start, int rest,
                      List<Integer> current, List<List<Integer>> result) {
        if (rest == 0) {                             // the sum is right
            result.add(new ArrayList<>(current));    // a copy
            return;
        }
        for (int i = start; i < candidates.length; i++) {
            int x = candidates[i];
            if (x > rest) break;                     // all the others are larger
            current.add(x);                          // choose
            build(candidates, i, rest - x, current, result);    // i: use it again
            current.remove(current.size() - 1);      // undo
        }
    }

    static List<List<Integer>> combinationSum(int[] candidates, int target) {
        Arrays.sort(candidates);
        List<List<Integer>> result = new ArrayList<>();
        build(candidates, 0, target, new ArrayList<>(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(combinationSum(new int[]{2, 3, 7}, 7));
    }
}
--- Python
def build(candidates, start, rest, current, result):
    if rest == 0:                                # the sum is right
        result.append(current[:])                # a copy
        return
    for i in range(start, len(candidates)):
        x = candidates[i]
        if x > rest:                             # all the others are larger
            break
        current.append(x)                        # choose
        build(candidates, i, rest - x, current, result)    # i: use it again
        current.pop()                            # undo


def combination_sum(candidates, target):
    result = []
    build(sorted(candidates), 0, target, [], result)
    return result


print(combination_sum([2, 3, 7], 7))
```

It prints `[ 2 2 3 ] [ 7 ]`, the same as before.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `int i = start` | numbers further left aren't allowed any more | [2, 3, 2] and [3, 2, 2] would be found, too |
| `if (x > rest) break` | all the numbers after it are too large as well | the rest gets negative, and the recursion never ends |
| `build(…, i, …)` with `i` | the same number may be used again | with `i + 1`, [2, 2, 3] would be missing |
| `sort` | makes the `break` correct | in [7, 2, 3] with the rest 5, we'd stop at the 7, and miss the 2 and the 3 |

### Dry run

All 9 calls for `[2, 3, 7]` and the target 7, one for every node, and one for the empty list:

| current | start | rest | What happens |
| --- | --- | --- | --- |
| [] | 0 | 7 | choose 2 |
| [2] | 0 | 5 | choose 2 |
| [2, 2] | 0 | 3 | choose 2 |
| [2, 2, 2] | 0 | 1 | 2 > 1: stop. Back to [2, 2], choose 3 |
| **[2, 2, 3]** | 1 | **0** | into the result. Back to [2, 2]: 7 > 3, stop. Back to [2], choose 3 |
| [2, 3] | 1 | 2 | 3 > 2: stop. Back to [2]: 7 > 5, stop. Back to [], choose 3 |
| [3] | 1 | 4 | choose 3 |
| [3, 3] | 1 | 1 | 3 > 1: stop. Back to [3]: 7 > 4, stop. Back to [], choose 7 |
| **[7]** | 2 | **0** | into the result. Done |

And every step of a smaller example, `[2, 3]` with the target 5. Only `start` and `rest` are written as parameters:

```trace
title: Combination Sum of [2, 3], target 5
lang: cpp
frame: combinationSum
void build(int start, int rest) {
    if (rest == 0) { result.push_back(current); return; }
    for (int i = start; i < 2; i++) {
        if (candidates[i] > rest) break;
        current.push_back(candidates[i]);
        build(i, rest - candidates[i]);
        current.pop_back();
    }
}
===
1 | candidates=[2,3] current=[] result=[] | The candidates are sorted.
1 | call:"build(0, 5)" start=0 rest=5 | 5 is missing.
3 | i=0 | Try the 2.
5 | ^current=[2] | 2 fits into 5: choose it.
1 | call:"build(0, 3)" start=0 rest=3 | 3 is missing. The 2 is still allowed.
3 | i=0 | Try the 2 again.
5 | ^current=[2,2] | 2 fits into 3: choose it.
1 | call:"build(0, 1)" start=0 rest=1 | 1 is missing.
3 | i=0 | Try the 2.
4 | | 2 is larger than 1: stop the loop.
9 | ret | A dead end. Go back.
7 | ^current=[2] | Undo the second 2.
3 | i=1 | Try the 3.
5 | ^current=[2,3] | 3 fits into 3: choose it.
1 | call:"build(1, 0)" start=1 rest=0 | Nothing is missing.
2 | ^result=[[2,3]] | Copy the list into the result.
2 | ret | Go back.
7 | ^current=[2] | Undo the 3.
3 | i=2 | No candidate is left.
9 | ret | Go back to the first call.
7 | ^current=[] | Undo the 2.
3 | i=1 | Try the 3 as the first number.
5 | ^current=[3] | 3 fits into 5: choose it.
1 | call:"build(1, 2)" start=1 rest=2 | 2 is missing, but the number 2 isn't allowed any more.
3 | i=1 | Try the 3.
4 | | 3 is larger than 2: stop the loop.
9 | ret | A dead end. Go back.
7 | ^current=[] | Undo the 3.
3 | i=2 | No candidate is left.
9 | ret | Done. There's one combination.
```

### Why does it work?

Every combination can be written in exactly one sorted way: first all the 2s, then all the 3s, and so on. Our rule "only from left to right" builds exactly this one. So no combination is missing, and none is there twice.

### Time and space

**Time:** there's no simple exact formula. The upper limit is O(d · n^d), as before. But really, it's far less: every combination is built only once, and dead ends are noticed early.

**Space: O(d)** besides the output, for `current` and the open calls.

## Combination Sum II: use every entry only once

### A first idea, and why it's slow

Take the code from above, and call `build(i + 1, …)`. Then no entry is used twice. But in `[1, 1, 3, 4]`, the 3 can be combined with the first 1 or with the second 1. So `[1, 3]` is found twice.

We could remove the copies with a set, as in the brute force above. But then everything is first built several times, only to be thrown away.

### The intuition

After sorting, the equal numbers are side by side. Let's call the two 1s 1a and 1b. Look at one call, so at **one position** of the list:

- Try the 1a here. This finds **all** the combinations with a 1 on this position.
- Trying the 1b on the same position can only find the same ones again. So **skip it**.

```diagram
title: The decision tree for candidates = [1a, 1b, 3, 4], target = 4
tree first number 1a: 1a, 1a 1b, 1a 3 | hit: 2 | off: 1 | note: 0=3, 1=2, 2=0
tree first number 3: 3 | off: 0 | note: 0=1
tree first number 4: 4 | hit: 0 | note: 0=0
text: There's no tree for 1b as the first number: it's skipped. But below 1a, the 1b is allowed. There, it's the first choice for the second position, and 1 and 1 may both be used.
```

In the loop, the first choice of a call is at `i == start`. So the line is:

```cpp
if (i > start && candidates[i] == candidates[i - 1]) continue;
```

Read it like this: "If I'm **not the first choice** of this call, and my left neighbour is equal, then skip me."

| Where are we? | start | i of the 1b | `i > start`? | What happens? |
| --- | --- | --- | --- | --- |
| first position | 0 | 1 | yes | skip: 1a was tried here |
| second position, after 1a | 1 | 1 | no | allowed |

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

using Lists = vector<vector<int>>;

void build(const vector<int>& candidates, int start, int rest,
           vector<int>& current, Lists& result) {
    if (rest == 0) {                             // the sum is right
        result.push_back(current);               // this makes a copy
        return;
    }
    for (int i = start; i < (int)candidates.size(); i++) {
        int x = candidates[i];
        if (x > rest) break;                     // all the others are larger
        if (i > start && x == candidates[i - 1]) continue;    // equal choice
        current.push_back(x);                    // choose
        build(candidates, i + 1, rest - x, current, result);    // only once
        current.pop_back();                      // undo
    }
}

Lists combinationSum2(vector<int> candidates, int target) {
    sort(candidates.begin(), candidates.end());
    vector<int> current;
    Lists result;
    build(candidates, 0, target, current, result);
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
    show(combinationSum2({3, 1, 4, 1}, 4));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Main {
    static void build(int[] candidates, int start, int rest,
                      List<Integer> current, List<List<Integer>> result) {
        if (rest == 0) {                             // the sum is right
            result.add(new ArrayList<>(current));    // a copy
            return;
        }
        for (int i = start; i < candidates.length; i++) {
            int x = candidates[i];
            if (x > rest) break;                     // all the others are larger
            if (i > start && x == candidates[i - 1]) continue;    // equal choice
            current.add(x);                          // choose
            build(candidates, i + 1, rest - x, current, result);    // only once
            current.remove(current.size() - 1);      // undo
        }
    }

    static List<List<Integer>> combinationSum2(int[] candidates, int target) {
        Arrays.sort(candidates);
        List<List<Integer>> result = new ArrayList<>();
        build(candidates, 0, target, new ArrayList<>(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(combinationSum2(new int[]{3, 1, 4, 1}, 4));
    }
}
--- Python
def build(candidates, start, rest, current, result):
    if rest == 0:                                # the sum is right
        result.append(current[:])                # a copy
        return
    for i in range(start, len(candidates)):
        x = candidates[i]
        if x > rest:                             # all the others are larger
            break
        if i > start and x == candidates[i - 1]:    # equal choice
            continue
        current.append(x)                        # choose
        build(candidates, i + 1, rest - x, current, result)    # only once
        current.pop()                            # undo


def combination_sum_2(candidates, target):
    result = []
    build(sorted(candidates), 0, target, [], result)
    return result


print(combination_sum_2([3, 1, 4, 1], 4))
```

It prints `[ 1 3 ] [ 4 ]`.

### What has changed?

| | Combination Sum | Combination Sum II |
| --- | --- | --- |
| The next call begins at | `i`, so the number may be used again | `i + 1`, so it's used only once |
| Equal neighbours | don't exist | are skipped if `i > start` |

### Dry run

After sorting, `candidates = [1, 1, 3, 4]`:

| current | start | rest | What happens |
| --- | --- | --- | --- |
| [] | 0 | 4 | i = 0: choose 1a |
| [1a] | 1 | 3 | i = 1: 1b is equal to 1a, but `i == start`. Choose it |
| [1a, 1b] | 2 | 2 | 3 > 2: stop. Back to [1a], choose 3 |
| **[1a, 3]** | 3 | **0** | into the result. Back to [1a]: 4 > 3, stop. Back to [] |
| [] | 0 | 4 | i = 1: 1b is equal to 1a, and `i > start`. **Skip it.** i = 2: choose 3 |
| [3] | 3 | 1 | 4 > 1: stop. Back to [], choose 4 |
| **[4]** | 4 | **0** | into the result. Done |

### Why does it work?

In every group of equal numbers, we can only take the first ones: the first, or the first two, and so on. To take the 1b, the 1a has to be in the list already. So for "one 1", there's exactly one way, and the same for "two 1s".

### Time and space

**Time: O(n · 2^n)** in the worst case. Every entry is either in the combination or not, and copying a result takes up to n steps. Because of the rest, most of the ways end much earlier.

**Space: O(n)** besides the output.

## Compare the approaches

| Problem | Approach | How are copies avoided? | Extra space |
| --- | --- | --- | --- |
| Combination Sum | every order | sort and check in a set | all the results once more |
| Combination Sum | **only look forward** | never built | O(d) |
| Combination Sum II | **look forward, skip equal ones** | never built | O(n) |

## Edge cases

### There's no combination

`candidates = [2]`, `target = 3`: after one 2, the rest is 1, and 2 > 1. Nothing is added, and the output is `[]`.

### Every candidate is too large

`candidates = [5, 8]`, `target = 3`: the loop stops right at the first number. The output is `[]`.

### The candidate 1

```diagram
title: candidates = [1], target = 4 in Combination Sum
array current: 1, 1, 1, 1 | hit: 0, 1, 2, 3
array rest: 3, 2, 1, 0 | hit: 3
text: The 1 always fits, until the rest is 0. This gives the longest possible list, with target numbers.
```

### Many equal numbers in Combination Sum II

`candidates = [1, 1, 1, 1]`, `target = 2`: the output is `[[1, 1]]`, only once. Without the skipping, it would be there 6 times.

## Common mistakes

> [!MISTAKE]
> **Mixing up `i`, `i + 1` and `start + 1`.** Use the number again: `i`. Use it once: `i + 1`. But `start + 1` is wrong in both problems, because we've chosen the number at `i`, and not the one at `start`.

> [!MISTAKE]
> **Writing `i > 0` instead of `i > start`.** Then the 1b is skipped even after the 1a. From [1, 1, 2] with the target 4, [1, 1, 2] would be missing.

> [!MISTAKE]
> **Using `break` without sorting.** Then a large number at the front hides the small ones behind it.

> [!MISTAKE]
> **Adding `current` itself, not a copy.** In Java and Python, the results would all be empty lists in the end.

## In an interview

### How to recognise it

- "All the combinations with the sum …": backtracking with a rest.
- Read carefully: may a number be used **again**? Are there **equal** numbers in the list? These two answers decide about `i` or `i + 1`, and about skipping.

### What to say

1. "I count down the rest. If it's 0, I've found a combination."
2. "To avoid different orders of the same numbers, I only look at candidates from `start` on."
3. "I sort, so I can stop the loop as soon as a candidate is larger than the rest."
4. "For the second problem, I go on with `i + 1`, and skip equal numbers on the same position."

### Questions they may ask next

**"Only the number of combinations, not the lists?"** Then you don't have to build them. Dynamic programming is much faster. That's the problem Coin Change II.

**"The smallest number of candidates?"** Also dynamic programming: Coin Change.

**"What if 0 or negative numbers are allowed?"** With reuse, there could be endlessly many combinations: you can always add one more 0. Then the problem needs another rule, for example a largest length.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Subsets & Subsets II | the same choices, without a sum |
| Permutations II | skips equal choices, but looks at `used` |
| Coin Change | the same question, but only for the smallest number of coins |
| Palindrome Partitioning | also goes on from `start` |

## Check yourself

```quiz
In Combination Sum, why does the next call begin at i, and not at i + 1?
+ The same number may be used again
- To find all the orders
- The loop would be too short
> With i + 1, each number could only be used once.
```

```quiz
candidates = [2, 3, 5], target = 8. How many combinations are there in Combination Sum?
- 2
+ 3
- 4
> [2, 2, 2, 2], [2, 3, 3] and [3, 5].
```

```quiz
What has to be true so that break is correct?
- The target is even
- All the candidates are different
+ The candidates are sorted
> Only then, everything after a number that's too large is too large as well.
```

```quiz
In Combination Sum II, i == start, and the left neighbour is equal. What do we do?
+ We may choose the number
- We skip it
- We stop the loop
> It's the first choice on this position. Its equal neighbour was chosen on the position before.
```

```quiz
Why don't we need a set in the optimal solution?
- The output may have copies
+ Every combination is built in only one order
- The set is hidden in the sorting
> The numbers are always chosen from left to right.
```
