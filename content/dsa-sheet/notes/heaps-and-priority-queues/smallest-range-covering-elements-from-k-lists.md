## Understand the problem

You get `k` lists of numbers. Every list is **sorted** from small to big, and has at least one number.

A **range** `[low, high]` goes from `low` to `high`, and both ends belong to it. It **covers** a list if at least one number of this list is inside.

Find the **smallest** range that covers **all** k lists.

"Smallest" means: `high - low` is as small as possible. If two ranges have the same size, take the one with the smaller `low`.

**Input:** `lists`, an array of k sorted lists.

**Output:** the two numbers `low` and `high`.

### Example 1

```diagram
title: Three lists, and the range from 7 to 10
array list 0: 1, 9, 14 | hit: 1
array list 1: 4, 10 | hit: 1
array list 2: 7, 12, 15 | hit: 0
text: The range [7, 10] has the 9 from list 0, the 10 from list 1, and the 7 from list 2. Its size is 10 − 7 = 3. The output is **[7, 10]**.
```

It helps to see all the numbers on one line. The second line says which list a number is from:

```text
  number:   1    4    7    9   10   12   14   15
  list:     0    1    2    0    1    2    0    2
                      [--------]                     [7, 10]: size 3
                           [--------]                [9, 12]: size 3
                 [---------]                         [4, 9]:  size 5
```

[7, 10] and [9, 12] both have the size 3. The rule says: take the smaller `low`. So 7 wins.

### Example 2

```diagram
title: The same number in every list
array list 0: 2, 5 | hit: 1
array list 1: 5, 9 | hit: 0
array list 2: 1, 5 | hit: 1
text: The 5 is in all the lists. So the range **[5, 5]** is enough. Its size is 0.
```

### Special inputs to keep in mind

- **Only one list:** its first number alone is enough, with the size 0.
- **Every list has only one number:** then the range has to go from the smallest to the biggest one.
- **Negative numbers** are allowed.
- **Numbers can repeat,** in one list and in several lists.

## What you need to know first

### Both ends are always numbers from the lists

Imagine a range that begins at 6, and no list has a 6. The first number inside is 7. Then we can move the left end from 6 to 7. We lose nothing, and the range gets smaller. The same is true for the right end.

```diagram
title: Making a range smaller
step: [6, 11] covers all three lists, but its ends aren't numbers from the lists
array inside: 7, 9, 10 | under: list 2, list 0, list 1
step: Pull both ends to the nearest number inside
array inside: 7, 9, 10 | hit: 0, 2 | under: list 2, list 0, list 1
text: [7, 10] has the same numbers inside, and it's smaller.
```

So we never have to try any other ends.

### A heap, in short

A **heap** keeps its most important value at the top, even while values come and go. There are two kinds:

```diagram
title: The same values in a min-heap and in a max-heap
tree min-heap: 2, 3, 8, 10, 5 | hit: 0
tree max-heap: 10, 8, 5, 2, 3 | hit: 0
text: In a **min-heap**, the smallest value is at the top, and every parent is at most as big as its children. In a **max-heap**, it's the other way round. The rest isn't sorted: only the top is certain.
```

| Operation | C++ | Java | Python | Time |
| --- | --- | --- | --- | --- |
| add | `push(x)` | `add(x)` | `heappush(h, x)` | O(log n) |
| look at the top | `top()` | `peek()` | `h[0]` | O(1) |
| take out the top | `pop()` | `poll()` | `heappop(h)` | O(log n) |

- **C++** has a max-heap: `priority_queue<int>`. For a min-heap, you write `priority_queue<int, vector<int>, greater<int>>`.
- **Java and Python** have a min-heap. For a max-heap, the order is turned around: `Collections.reverseOrder()` in Java, and a minus sign in front of every value in Python.

If heaps are new to you, read [Last Stone Weight](/courses/data-structures-and-algorithms/heaps-and-priority-queues/last-stone-weight) first. It shows step by step how values climb and sink.

## 1. Brute force: try every number as the left end

### The idea

Let a number `low` be the left end. From every list, we need one number that's at least `low`. To keep the range small, we take the **first** one of each list. The biggest of them is the right end.

```diagram
title: low = 4
array list 0: 1, 9, 14 | on: 1
array list 1: 4, 10 | on: 0
array list 2: 7, 12, 15 | on: 0
text: The first numbers that are at least 4: 9, 4 and 7. The biggest one is 9. So the best range with the left end 4 is [4, 9].
```

### The steps

1. For every number `low` in every list:
   - In every list, find the first number that's at least `low`. If a list has none, this `low` doesn't work.
   - `high` is the biggest of the numbers that we found.
   - Is `[low, high]` smaller than the best range so far? Or equal, with a smaller `low`? Then remember it.
2. Return the best range.

### Why does it work?

The left end of the best range is a number from the lists, and we try all of them. For each left end, we find the smallest possible right end.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

vector<int> smallestRange(const vector<vector<int>>& lists) {
    vector<int> best;                            // empty: nothing found yet
    for (auto& list : lists) {
        for (int low : list) {
            int high = low;
            bool covered = true;
            for (auto& other : lists) {
                int j = 0, size = other.size();
                while (j < size && other[j] < low) j++;    // the first one >= low
                if (j == size) {
                    covered = false;             // this list has none
                    break;
                }
                high = max(high, other[j]);
            }
            if (!covered) continue;
            if (best.empty() || high - low < best[1] - best[0] ||
                (high - low == best[1] - best[0] && low < best[0])) {
                best = {low, high};
            }
        }
    }
    return best;
}

int main() {
    vector<int> range = smallestRange({{1, 9, 14}, {4, 10}, {7, 12, 15}});
    cout << range[0] << " " << range[1] << "\n";
    return 0;
}
--- Java
import java.util.Arrays;

public class Main {
    static int[] smallestRange(int[][] lists) {
        int[] best = null;                           // null: nothing found yet
        for (int[] list : lists) {
            for (int low : list) {
                int high = low;
                boolean covered = true;
                for (int[] other : lists) {
                    int j = 0;
                    while (j < other.length && other[j] < low) j++;    // the first one >= low
                    if (j == other.length) {
                        covered = false;             // this list has none
                        break;
                    }
                    high = Math.max(high, other[j]);
                }
                if (!covered) continue;
                if (best == null || high - low < best[1] - best[0] ||
                    (high - low == best[1] - best[0] && low < best[0])) {
                    best = new int[]{low, high};
                }
            }
        }
        return best;
    }

    public static void main(String[] args) {
        int[][] lists = {{1, 9, 14}, {4, 10}, {7, 12, 15}};
        System.out.println(Arrays.toString(smallestRange(lists)));
    }
}
--- Python
def smallest_range(lists):
    best = None                                  # nothing found yet
    for numbers in lists:
        for low in numbers:
            high = low
            covered = True
            for other in lists:
                j = 0
                while j < len(other) and other[j] < low:    # the first one >= low
                    j += 1
                if j == len(other):
                    covered = False              # this list has none
                    break
                high = max(high, other[j])
            if not covered:
                continue
            if (best is None or high - low < best[1] - best[0] or
                    (high - low == best[1] - best[0] and low < best[0])):
                best = [low, high]
    return best


print(smallest_range([[1, 9, 14], [4, 10], [7, 12, 15]]))
```

It prints `7 10`. Java and Python put brackets and a comma around it. (On LeetCode, Java gets a `List<List<Integer>>`. There you write `lists.get(i).get(j)` instead of `lists[i][j]`.)

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `other[j] < low` | skips the numbers left of the range | `high` would be wrong |
| `covered = false` | a list has no number from `low` on | we'd read behind its end |
| `high = max(…)` | the range has to reach all the numbers | a list would stay outside |
| `low < best[0]` | for equal sizes, the smaller `low` wins | we could return [9, 12] |

### Dry run

| `low` | First number in lists 0, 1, 2 | Range | Size | Best so far |
| --- | --- | --- | --- | --- |
| 1 | 1, 4, 7 | [1, 7] | 6 | [1, 7] |
| 9 | 9, 10, 12 | [9, 12] | 3 | [9, 12] |
| 14 | 14, none | – | – | [9, 12] |
| 4 | 9, 4, 7 | [4, 9] | 5 | [9, 12] |
| 10 | 14, 10, 12 | [10, 14] | 4 | [9, 12] |
| 7 | 9, 10, 7 | [7, 10] | 3, smaller `low` | **[7, 10]** |
| 12 | 14, none | – | – | [7, 10] |
| 15 | none | – | – | [7, 10] |

### Time and space

Let N be the number of **all** the numbers together, and k the number of lists.

**Time: O(N²).** There are N left ends. For each one, we walk through up to N numbers.

**Space: O(1).**

**The limitation:** for every left end, we start the search from the beginning of all the lists. But if `low` grows, the places in the lists can only move to the right.

## 2. Better: sort everything, and use a sliding window

### The idea

Put all the numbers into one sorted row, and remember for each one which list it's from. Now a range is simply a **window**: some neighbours in this row.

```diagram
title: All the numbers in one row. Below: the number of the list.
array row: 1, 4, 7, 9, 10, 12, 14, 15 | on: 2, 3, 4 | under: 0, 1, 2, 0, 1, 2, 0, 2
text: The blue window has the lists 2, 0 and 1: all of them. It's the range [7, 10].
```

We need the smallest window that has all the lists. That's the pattern [sliding window](/courses/data-structures-and-algorithms/sliding-window): make it longer on the right until it has everything. Then make it shorter on the left, as long as it still has everything.

### The steps

1. Put all the pairs (number, list) into one row, and sort it.
2. Go through the row. The current number is the right end, `high`:
   - Count the number for its list. Is it the first one from this list? Then one more list is covered.
   - While all k lists are covered: compare the range with the best one. Then remove the number at `left`, and move `left` by 1.
3. Return the best range.

### Why does it work?

For every right end, we move the left end as far as possible. So for every right end, we see the shortest window that covers all the lists. The best range is one of these windows.

The left ends come from small to big. We only replace the best range if the new one is **really** smaller. So for equal sizes, the first one stays, and that's the one with the smaller `low`.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

vector<int> smallestRange(const vector<vector<int>>& lists) {
    int k = lists.size();
    vector<pair<int, int>> row;                  // {number, list}
    for (int i = 0; i < k; i++) {
        for (int num : lists[i]) row.push_back({num, i});
    }
    sort(row.begin(), row.end());
    vector<int> best = {row[0].first, row.back().first};    // the whole row
    vector<int> count(k);                        // numbers in the window, per list
    int covered = 0, left = 0;
    for (auto [high, list] : row) {
        if (count[list]++ == 0) covered++;       // a new list in the window
        while (covered == k) {
            int low = row[left].first;
            if (high - low < best[1] - best[0]) best = {low, high};
            if (--count[row[left].second] == 0) covered--;    // this list is out
            left++;
        }
    }
    return best;
}

int main() {
    vector<int> range = smallestRange({{1, 9, 14}, {4, 10}, {7, 12, 15}});
    cout << range[0] << " " << range[1] << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Main {
    static int[] smallestRange(int[][] lists) {
        int k = lists.length;
        List<int[]> row = new ArrayList<>();         // {number, list}
        for (int i = 0; i < k; i++) {
            for (int num : lists[i]) row.add(new int[]{num, i});
        }
        row.sort((a, b) -> Integer.compare(a[0], b[0]));
        int[] best = {row.get(0)[0], row.get(row.size() - 1)[0]};    // the whole row
        int[] count = new int[k];                    // numbers in the window, per list
        int covered = 0, left = 0;
        for (int[] item : row) {
            int high = item[0];
            if (count[item[1]]++ == 0) covered++;    // a new list in the window
            while (covered == k) {
                int low = row.get(left)[0];
                if (high - low < best[1] - best[0]) best = new int[]{low, high};
                if (--count[row.get(left)[1]] == 0) covered--;    // this list is out
                left++;
            }
        }
        return best;
    }

    public static void main(String[] args) {
        int[][] lists = {{1, 9, 14}, {4, 10}, {7, 12, 15}};
        System.out.println(Arrays.toString(smallestRange(lists)));
    }
}
--- Python
def smallest_range(lists):
    k = len(lists)
    row = []                                     # (number, list)
    for i, numbers in enumerate(lists):
        for num in numbers:
            row.append((num, i))
    row.sort()
    best = [row[0][0], row[-1][0]]               # the whole row
    count = [0] * k                              # numbers in the window, per list
    covered = 0
    left = 0
    for high, i in row:
        if count[i] == 0:
            covered += 1                         # a new list in the window
        count[i] += 1
        while covered == k:
            low, first = row[left]
            if high - low < best[1] - best[0]:
                best = [low, high]
            count[first] -= 1
            if count[first] == 0:
                covered -= 1                     # this list is out
            left += 1
    return best


print(smallest_range([[1, 9, 14], [4, 10], [7, 12, 15]]))
```

It prints `7 10`. Java and Python put brackets and a comma around it.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `{num, i}` | remembers the list of every number | we couldn't say which lists are covered |
| `best` = the whole row | a range that surely covers everything | – |
| `count[list]++ == 0` | was there none from this list yet? Then count it | `covered` would count numbers, and not lists |
| `covered == k` | the window has all the lists | – |
| `high - low < …` | only really smaller ranges | for equal sizes, the bigger `low` would win |
| `left++` | makes the window shorter | the loop would never end |

### Dry run

| `high` (list) | Window, when all are covered | Size | Best | Then we remove |
| --- | --- | --- | --- | --- |
| 1 (0) | – | – | [1, 15] | – |
| 4 (1) | – | – | [1, 15] | – |
| 7 (2) | 1, 4, 7 | 6 | [1, 7] | 1: list 0 is out |
| 9 (0) | 4, 7, 9 | 5 | [4, 9] | 4: list 1 is out |
| 10 (1) | 7, 9, 10 | 3 | **[7, 10]** | 7: list 2 is out |
| 12 (2) | 9, 10, 12 | 3, not smaller | [7, 10] | 9: list 0 is out |
| 14 (0) | 10, 12, 14 | 4 | [7, 10] | 10: list 1 is out |
| 15 (2) | – | – | [7, 10] | – |

### Time and space

**Time: O(N log N)** for sorting. After that, both ends of the window only move to the right, so the window takes O(N).

**Space: O(N)** for the row.

**The limitation:** the lists are already sorted, but we copy and sort everything again. With the k-way merge, we can get the numbers in order without that.

## 3. Optimal: a min-heap with one number per list

### The intuition

Put one finger on the first number of every list. The k numbers under the fingers always cover all the lists. Their range goes from the **smallest** to the **biggest** of them:

```diagram
title: Three fingers
array list 0: 1, 9, 14 | on: 0
array list 1: 4, 10 | on: 0
array list 2: 7, 12, 15 | on: 0
text: The numbers are 1, 4 and 7. The range is [1, 7], and its size is 6.
```

How can the range get smaller? There are two ways: the biggest number gets smaller, or the smallest one gets bigger.

- The fingers only move to the right, so the biggest number never gets smaller.
- So the **smallest** number has to grow. That means: move the finger with the smallest number.

> [!IMPORTANT]
> Moving any other finger can't help: the smallest number would stay, and the biggest one could only grow.

So in every round, we need the smallest of k numbers. That's a **min-heap** again. For the biggest one, a simple variable `high` is enough: it only grows, when a new number comes in.

**When do we stop?** When the finger with the smallest number is at the end of its list. It can't move any more. And with it, the range can't get smaller.

### The steps

1. Push the first number of every list into a min-heap, together with the list `i` and the index `j`. `high` is the biggest of them.
2. Remember this range as the best one so far.
3. Repeat:
   - Pop the smallest number, `low`.
   - If `high - low` is smaller than the best size, remember `[low, high]`.
   - If `low` was the last number of its list, return the best range.
   - Otherwise, push the next number of this list, and update `high`.

### The code

```code
--- C++
#include <algorithm>
#include <array>
#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

vector<int> smallestRange(const vector<vector<int>>& lists) {
    using Item = array<int, 3>;                  // {number, list, index}
    priority_queue<Item, vector<Item>, greater<Item>> heap;
    int high = lists[0][0];
    for (int i = 0; i < (int)lists.size(); i++) {
        heap.push({lists[i][0], i, 0});          // the first number of every list
        high = max(high, lists[i][0]);
    }
    vector<int> best = {heap.top()[0], high};
    while (true) {
        auto [low, i, j] = heap.top();           // the smallest number
        heap.pop();
        if (high - low < best[1] - best[0]) best = {low, high};
        if (j + 1 == (int)lists[i].size()) return best;    // this list is finished
        int next = lists[i][j + 1];
        heap.push({next, i, j + 1});
        high = max(high, next);
    }
}

int main() {
    vector<int> range = smallestRange({{1, 9, 14}, {4, 10}, {7, 12, 15}});
    cout << range[0] << " " << range[1] << "\n";
    range = smallestRange({{2, 5}, {5, 9}, {1, 5}});
    cout << range[0] << " " << range[1] << "\n";
    return 0;
}
--- Java
import java.util.Arrays;
import java.util.PriorityQueue;

public class Main {
    static int[] smallestRange(int[][] lists) {
        PriorityQueue<int[]> heap =                  // {number, list, index}
            new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        int high = lists[0][0];
        for (int i = 0; i < lists.length; i++) {
            heap.add(new int[]{lists[i][0], i, 0});  // the first number of every list
            high = Math.max(high, lists[i][0]);
        }
        int[] best = {heap.peek()[0], high};
        while (true) {
            int[] top = heap.poll();                 // the smallest number
            int low = top[0], i = top[1], j = top[2];
            if (high - low < best[1] - best[0]) best = new int[]{low, high};
            if (j + 1 == lists[i].length) return best;    // this list is finished
            int next = lists[i][j + 1];
            heap.add(new int[]{next, i, j + 1});
            high = Math.max(high, next);
        }
    }

    public static void main(String[] args) {
        int[][] lists = {{1, 9, 14}, {4, 10}, {7, 12, 15}};
        System.out.println(Arrays.toString(smallestRange(lists)));
        int[][] more = {{2, 5}, {5, 9}, {1, 5}};
        System.out.println(Arrays.toString(smallestRange(more)));
    }
}
--- Python
import heapq


def smallest_range(lists):
    heap = []                                    # (number, list, index)
    for i, numbers in enumerate(lists):
        heapq.heappush(heap, (numbers[0], i, 0))    # the first number of every list
    high = max(numbers[0] for numbers in lists)
    best = [heap[0][0], high]
    while True:
        low, i, j = heapq.heappop(heap)          # the smallest number
        if high - low < best[1] - best[0]:
            best = [low, high]
        if j + 1 == len(lists[i]):               # this list is finished
            return best
        following = lists[i][j + 1]
        heapq.heappush(heap, (following, i, j + 1))
        high = max(high, following)


print(smallest_range([[1, 9, 14], [4, 10], [7, 12, 15]]))
print(smallest_range([[2, 5], [5, 9], [1, 5]]))
```

It prints `7 10` and `5 5`. Java and Python put brackets and a comma around them.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `{number, list, index}` | tells us which finger has to move | we wouldn't know the next number |
| `high = lists[0][0]` | starts with a real number | with 0, negative numbers would go wrong |
| `best` before the loop | the first range | there'd be nothing to compare with |
| `high - low < …` | only really smaller ranges | for equal sizes, the bigger `low` would win |
| the check **before** the `return` | the last range counts, too | we could miss the best one |
| `high = max(high, next)` | the new number can be the biggest one | the range wouldn't reach it |

### Dry run

```diagram
title: The finger with the smallest number moves
step: Start: the numbers 1, 4 and 7
array list 0: 1, 9, 14 | on: 0
array list 1: 4, 10 | on: 0
array list 2: 7, 12, 15 | on: 0
vars: high = 7, best = [1 7]
tree heap: 1, 4, 7 | hit: 0
step: Pop 1. Its list goes on with 9. The new range is [4, 9], with the size 5.
array list 0: 1, 9, 14 | on: 1 | off: 0
array list 1: 4, 10 | on: 0
array list 2: 7, 12, 15 | on: 0
vars: high = 9, best = [4 9]
tree heap: 4, 7, 9 | hit: 0
step: Pop 4. Its list goes on with 10. The new range is [7, 10], with the size 3.
array list 0: 1, 9, 14 | on: 1 | off: 0
array list 1: 4, 10 | on: 1 | off: 0
array list 2: 7, 12, 15 | on: 0
vars: high = 10, best = [7 10]
tree heap: 7, 9, 10 | hit: 0
step: Pop 7. Its list goes on with 12. The new range is [9, 12]. Its size is also 3: not smaller.
array list 0: 1, 9, 14 | on: 1 | off: 0
array list 1: 4, 10 | on: 1 | off: 0
array list 2: 7, 12, 15 | on: 1 | off: 0
vars: high = 12, best = [7 10]
tree heap: 9, 10, 12 | hit: 0
step: Pop 9. Its list goes on with 14. The new range is [10, 14], with the size 4.
array list 0: 1, 9, 14 | on: 2 | off: 0, 1
array list 1: 4, 10 | on: 1 | off: 0
array list 2: 7, 12, 15 | on: 1 | off: 0
vars: high = 14, best = [7 10]
tree heap: 10, 12, 14 | hit: 0
text: Pop 10. It's the last number of list 1, so this finger can't move. Stop. The answer is **[7, 10]**.
```

Line by line. In the code, a range is compared at the moment when its `low` is popped:

```trace
title: [1, 9, 14], [4, 10] and [7, 12, 15]
lang: cpp
while (true) {
    auto [low, i, j] = heap.top();
    heap.pop();
    if (high - low < best[1] - best[0]) best = {low, high};
    if (j + 1 == (int)lists[i].size()) return best;
    int next = lists[i][j + 1];
    heap.push({next, i, j + 1});
    high = max(high, next);
}
===
1 | heap=[1,4,7] high=7 best=[1,7] | The first numbers of the three lists.
2 | low=1 i=0 j=0 | The smallest number is from list 0.
3 | heap=[4,7] | It leaves the heap.
4 | | 7 − 1 = 6 isn't smaller than 6.
6 | next=9 | List 0 goes on with 9.
7 | heap=[4,7,9] | Push it.
8 | high=9 | 9 is the biggest one now.
2 | -next low=4 i=1 j=0 | Now list 1 has the smallest number.
3 | heap=[7,9] | It leaves the heap.
4 | best=[4,9] | 9 − 4 = 5 is smaller than 6.
6 | next=10 | List 1 goes on with 10.
7 | heap=[7,9,10] | Push it.
8 | high=10 | 10 is the biggest one now.
2 | -next low=7 i=2 j=0 | From list 2.
3 | heap=[9,10] | It leaves the heap.
4 | best=[7,10] | 10 − 7 = 3 is smaller than 5.
6 | next=12 | List 2 goes on with 12.
7 | heap=[9,10,12] | Push it.
8 | high=12 | 12 is the biggest one now.
2 | -next low=9 i=0 j=1 | From list 0 again.
3 | heap=[10,12] | It leaves the heap.
4 | | 12 − 9 = 3 isn't smaller than 3. The old range stays.
6 | next=14 | List 0 goes on with 14.
7 | heap=[10,12,14] | Push it.
8 | high=14 | 14 is the biggest one now.
2 | -next low=10 i=1 j=1 | From list 1.
3 | heap=[12,14] | It leaves the heap.
4 | | 14 − 10 = 4 isn't smaller than 3.
5 | ret | 10 was the last number of list 1. Return [7, 10].
```

### Why does it work?

The numbers leave the heap from small to big. So every number gets its turn as `low`, until one list ends.

When `low` is popped, all the smaller numbers were popped before. So every other finger stands on the **first** number of its list that's at least `low`. That means: `high` is the smallest possible right end for this `low`. It's the same range as in the first solution, but without a new search. (If `low` appears several times, this is true for the first one that's popped. The others can't give a smaller range.)

After the stop, every bigger `low` would leave out the finished list. So there's nothing more to find.

### Time and space

**Time: O(N log k).** Every number gets into the heap at most once, and leaves it at most once. The heap always has at most k numbers.

**Space: O(k)** for the heap.

With 3,000 lists of 50 numbers, N is 150,000. One step in the heap takes about 12 comparisons, because 2¹² = 4,096 is bigger than 3,000.

## Compare the approaches

N is the number of all the numbers, and k is the number of lists.

| Approach | Time | Space | When is it good? |
| --- | --- | --- | --- |
| Every left end | O(N²) | O(1) | only for a few numbers |
| Sort and window | O(N log N) | O(N) | also if the lists aren't sorted |
| **Min-heap** | **O(N log k)** | O(k) | the lists are sorted |

## Edge cases

### Only one list

`[[3, 8]]`: the heap has only the 3, and `high` is 3, too. The size is 0, and nothing can be smaller. The result is **[3, 3]**.

### One number per list

```diagram
title: [5], [1] and [9]
array list 0: 5 | hit: 0
array list 1: 1 | hit: 0
array list 2: 9 | hit: 0
text: There's no choice. The range has to go from 1 to 9. The heap pops the 1, its list is finished, and the result is **[1, 9]**.
```

### Negative numbers

`[[-5, 2], [-3]]`: start with −5 and −3: the size is 2. Then 2 and −3: the size is 5. The result is **[−5, −3]**. That's why `high` mustn't start with 0.

### Repeated numbers

`[[4, 4, 4], [4, 6]]`: the first range is [4, 4] with the size 0. It's the best possible one.

## Common mistakes

> [!MISTAKE]
> **Moving the wrong finger.** Only the one with the smallest number can make the range smaller.

> [!MISTAKE]
> **Stopping when all the lists are finished.** As soon as **one** list is finished, its numbers are all too small for the next ranges. We have to stop there.

> [!MISTAKE]
> **Returning before the last comparison.** The range with the last `low` can be the best one. Compare first, and then check the end of the list.

> [!MISTAKE]
> **Starting `high` with 0.** If all the numbers are negative, 0 is too big. Start with a number from the lists.

> [!MISTAKE]
> **Using `<=` for the comparison.** Then [9, 12] would replace [7, 10], and the rule for equal sizes is broken.

## In an interview

### How to recognise it

- k **sorted** lists, and you need one number from each of them.
- You always have to know the smallest of k numbers: a min-heap with one number per list.

### What to say

1. "I keep one number of every list. Their range always covers all the lists."
2. "The range is from the smallest to the biggest of them. To make it smaller, I have to move the smallest one."
3. "A min-heap gives me the smallest, and a variable keeps the biggest."
4. "When one list ends, I stop. That's O(N log k) time and O(k) space."

### Questions they may ask next

**"What if the lists aren't sorted?"** Sort each one first, or use the second solution: sort all the numbers together, and use a sliding window.

**"What if there are only two lists?"** Then you don't need a heap. Use two pointers, and always move the one with the smaller number.

**"How is this similar to Minimum Window Substring?"** There, the shortest window has to have all the letters. Here, it has to have all the lists. The second solution is exactly the same method.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Merge k Sorted Lists | one front per list in a min-heap |
| Find K Pairs with Smallest Sums | sorted rows, and only one row moves |
| Minimum Window Substring | the shortest window that has everything |
| Kth Smallest Element in a Sorted Matrix | k sorted rows with a min-heap |

## Check yourself

```quiz
The numbers under the fingers are 6, 2 and 11. What's the range?
- [6, 11]
+ [2, 11]
- [2, 6]
> From the smallest to the biggest number.
```

```quiz
Which finger moves next in this example?
- The one on 11
- The one on 6
+ The one on 2
> Only a bigger smallest number can make the range smaller.
```

```quiz
Two ranges have the same size: [3, 8] and [5, 10]. Which one is the answer?
+ [3, 8]
- [5, 10]
- Both
> For equal sizes, the smaller low wins.
```

```quiz
When does the heap solution stop?
- When all the lists are finished
+ When the list with the smallest number is finished
- When the range has the size 0
> Without a number from this list, no new range can cover everything.
```

```quiz
Why is a simple variable enough for the biggest number?
+ It can only change when a new number comes in, and it never gets smaller
- The biggest number is always in the last list
- The biggest number never changes
> The fingers only move to the right, so the numbers only grow.
```
