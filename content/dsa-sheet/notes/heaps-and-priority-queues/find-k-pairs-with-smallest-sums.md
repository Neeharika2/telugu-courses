## Understand the problem

You get two arrays, `nums1` and `nums2`. Both are already **sorted** from small to big. You also get a number `k`.

A **pair** takes one number from `nums1` and one number from `nums2`. Its **sum** is both numbers added together. Find the `k` pairs with the smallest sums.

**Input:** `nums1`, `nums2` and `k`.

**Output:** k pairs `[a, b]`, in any order. `a` is from `nums1`, and `b` is from `nums2`.

### Example 1

```diagram
title: nums1 = [1, 4, 9], nums2 = [2, 3, 8], k = 4
array nums1: 1, 4, 9
array nums2: 2, 3, 8
arrow: pair every number with every number
array pairs: [1 2], [1 3], [4 2], [4 3], [1 8], [9 2], [9 3], [4 8], [9 8] | hit: 0, 1, 2, 3 | under: 3, 4, 6, 7, 9, 11, 12, 12, 17
text: There are 3 · 3 = 9 pairs. The sum is written below every pair. The four smallest sums are 3, 4, 6 and 7. The output is **[[1, 2], [1, 3], [4, 2], [4, 3]]**.
```

### Example 2

```diagram
title: nums1 = [1, 1], nums2 = [5, 6], k = 2
array pairs: [1 5], [1 5], [1 6], [1 6] | hit: 0, 1 | under: 6, 6, 7, 7
text: The number 1 appears twice in nums1. Both of them can make a pair with the 5. So the output is **[[1, 5], [1, 5]]**. The pairs look the same, but they use different places of nums1.
```

### Special inputs to keep in mind

- **Only one number in an array:** [2] and [1, 5] have only two pairs.
- **k = the number of all the pairs:** then every pair is in the answer.
- **Equal sums:** if two pairs have the same sum, it doesn't matter which one we take first.
- **Negative numbers** are allowed.

## What you need to know first

### All the pairs form a grid

Let m be the length of `nums1`, and n the length of `nums2`. Give every number of `nums1` its own **row**, and every number of `nums2` its own **column**. Then every place in the grid is one pair, and we write its sum there:

```text
                 j = 0    j = 1    j = 2
                 (2)      (3)      (8)
  i = 0  (1)      3        4        9
  i = 1  (4)      6        7       12
  i = 2  (9)     11       12       17
```

`i` is the index in `nums1`, and `j` is the index in `nums2`. For example, the place i = 1, j = 2 is the pair [4, 8] with the sum 12.

Both arrays are sorted. That gives the grid two useful rules:

- To the **right**, the sums never get smaller, because the number from `nums2` grows.
- **Down**, the sums never get smaller, because the number from `nums1` grows.

So the smallest sum of all is always in the top left corner.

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

## 1. Brute force: build and sort all the pairs

### The idea

Two loops build every pair. Then we sort the pairs by their sums, and take the first k.

### The steps

1. For every number in `nums1`, go through every number in `nums2`, and store the pair.
2. Sort the pairs by their sums.
3. Return the first k.

### Why does it work?

The list has every possible pair. After sorting, no pair further back has a smaller sum. So the first k are right.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

bool smaller(const vector<int>& p, const vector<int>& q) {
    return p[0] + p[1] < q[0] + q[1];            // compare the sums
}

vector<vector<int>> kSmallestPairs(const vector<int>& nums1,
                                   const vector<int>& nums2, int k) {
    vector<vector<int>> pairs;
    for (int a : nums1) {
        for (int b : nums2) pairs.push_back({a, b});
    }
    sort(pairs.begin(), pairs.end(), smaller);
    pairs.resize(k);                             // keep the first k
    return pairs;
}

int main() {
    for (auto& p : kSmallestPairs({1, 4, 9}, {2, 3, 8}, 4)) {
        cout << "[" << p[0] << ", " << p[1] << "] ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static List<List<Integer>> kSmallestPairs(int[] nums1, int[] nums2, int k) {
        List<List<Integer>> pairs = new ArrayList<>();
        for (int a : nums1) {
            for (int b : nums2) pairs.add(List.of(a, b));
        }
        pairs.sort((p, q) ->                         // compare the sums
            Integer.compare(p.get(0) + p.get(1), q.get(0) + q.get(1)));
        return new ArrayList<>(pairs.subList(0, k));
    }

    public static void main(String[] args) {
        System.out.println(kSmallestPairs(new int[]{1, 4, 9}, new int[]{2, 3, 8}, 4));
    }
}
--- Python
def k_smallest_pairs(nums1, nums2, k):
    pairs = []
    for a in nums1:
        for b in nums2:
            pairs.append([a, b])
    pairs.sort(key=sum)                          # sum([a, b]) is a + b
    return pairs[:k]


print(k_smallest_pairs([1, 4, 9], [2, 3, 8], 4))
```

It prints `[1, 2] [1, 3] [4, 2] [4, 3]`. Java and Python put one more pair of brackets around it.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| two loops | build every pair once | pairs would be missing |
| `smaller` | tells `sort` to compare the sums | it would compare the first numbers |
| `Integer.compare(…)` | Java: compares two sums safely | a subtraction could overflow |
| `key=sum` | Python: sorts by a + b | it would compare the first numbers |
| `resize(k)` | cuts the list after k pairs | we'd return all the pairs |

### Dry run

| Step | Result |
| --- | --- |
| i = 0 | [1, 2] = 3, [1, 3] = 4, [1, 8] = 9 |
| i = 1 | [4, 2] = 6, [4, 3] = 7, [4, 8] = 12 |
| i = 2 | [9, 2] = 11, [9, 3] = 12, [9, 8] = 17 |
| the sums, sorted | 3, 4, 6, 7, 9, 11, 12, 12, 17 |
| the first 4 | **[1, 2], [1, 3], [4, 2], [4, 3]** |

### Time and space

There are m · n pairs.

**Time: O(m · n · log(m · n))** for sorting all of them.

**Space: O(m · n)**, because we store every pair. Two arrays with 100,000 numbers each would have 10,000,000,000 pairs. That doesn't fit into the memory.

**The limitation:** we store every pair, even if we only want 4 of them. And we don't use that the arrays are sorted.

## 2. Better: keep only k pairs in a max-heap

### The idea

Still go through the pairs, but keep only the k best ones so far. If there's one too many, the one with the **biggest** sum leaves. A max-heap has it at the top.

And now we use the order: inside a row, the sums only grow. If the heap is full, and a sum isn't smaller than the top, then the rest of this row can't help us either. We stop the row early.

```diagram
title: The heap is full (k = 4), and the row i = 2 begins
tree heap: 7, 6, 4, 3 | hit: 0
text: The heap shows only the sums. The next pair is [9, 2] with the sum 11. It isn't smaller than the top, 7. So it can't get in. The pairs behind it are even bigger: skip the whole row.
```

### The steps

1. For every `a` in `nums1`, go through `nums2`:
   - Is the heap full, and `a + b` isn't smaller than the top? Stop this row.
   - Otherwise, push the pair. If there are more than k, pop the top.
2. The pairs in the heap are the answer.

### Why does it work?

A pair only stays out, or leaves, if there are k other pairs whose sums are at most as big. These can only be replaced by smaller ones. So that pair isn't needed.

### The code

```code
--- C++
#include <array>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

vector<vector<int>> kSmallestPairs(const vector<int>& nums1,
                                   const vector<int>& nums2, int k) {
    priority_queue<array<int, 3>> heap;          // {sum, a, b}, a max-heap
    for (int a : nums1) {
        for (int b : nums2) {
            if ((int)heap.size() == k && a + b >= heap.top()[0]) break;
            heap.push({a + b, a, b});
            if ((int)heap.size() > k) heap.pop();    // the biggest sum leaves
        }
    }
    vector<vector<int>> result;
    while (!heap.empty()) {
        result.push_back({heap.top()[1], heap.top()[2]});
        heap.pop();
    }
    return result;
}

int main() {
    for (auto& p : kSmallestPairs({1, 4, 9}, {2, 3, 8}, 4)) {
        cout << "[" << p[0] << ", " << p[1] << "] ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;
import java.util.PriorityQueue;

public class Main {
    static List<List<Integer>> kSmallestPairs(int[] nums1, int[] nums2, int k) {
        PriorityQueue<int[]> heap =                  // {sum, a, b}, a max-heap
            new PriorityQueue<>((p, q) -> Integer.compare(q[0], p[0]));
        for (int a : nums1) {
            for (int b : nums2) {
                if (heap.size() == k && a + b >= heap.peek()[0]) break;
                heap.add(new int[]{a + b, a, b});
                if (heap.size() > k) heap.poll();    // the biggest sum leaves
            }
        }
        List<List<Integer>> result = new ArrayList<>();
        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            result.add(List.of(top[1], top[2]));
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.println(kSmallestPairs(new int[]{1, 4, 9}, new int[]{2, 3, 8}, 4));
    }
}
--- Python
import heapq


def k_smallest_pairs(nums1, nums2, k):
    heap = []                                    # (-sum, a, b), a max-heap
    for a in nums1:
        for b in nums2:
            if len(heap) == k and a + b >= -heap[0][0]:
                break
            heapq.heappush(heap, (-(a + b), a, b))
            if len(heap) > k:
                heapq.heappop(heap)              # the biggest sum leaves
    result = []
    while heap:
        _, a, b = heapq.heappop(heap)
        result.append([a, b])
    return result


print(k_smallest_pairs([1, 4, 9], [2, 3, 8], 4))
```

It prints `[4, 3] [4, 2] [1, 3] [1, 2]`. Java and Python put one more pair of brackets around it. The biggest sum comes first, because it's at the top of the heap. Any order is allowed.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `{a + b, a, b}` | the sum stands first, because the heap compares it first | the heap would be ordered by `a` |
| `heap.size() == k` | only stop a row if there are already k pairs | we'd look at the top of an empty heap |
| `a + b >= heap.top()[0]` | this pair can't improve anything | the result is right, but slower |
| `break` | skips the rest of the row | – |
| `-(a + b)` | Python: turns the min-heap into a max-heap | the smallest sum would leave |

### Dry run: k = 4

| Pair | Sum | What happens | Sums in the heap |
| --- | --- | --- | --- |
| [1, 2] | 3 | push | 3 |
| [1, 3] | 4 | push | 4, 3 |
| [1, 8] | 9 | push | 9, 4, 3 |
| [4, 2] | 6 | push, now it's full | 9, 6, 4, 3 |
| [4, 3] | 7 | 7 < 9: push, and 9 leaves | 7, 6, 4, 3 |
| [4, 8] | 12 | 12 ≥ 7: stop this row | 7, 6, 4, 3 |
| [9, 2] | 11 | 11 ≥ 7: stop this row | 7, 6, 4, 3 |

The answer has the sums 7, 6, 4 and 3. We never looked at [9, 3] and [9, 8].

### Time and space

**Time: O(m · n · log k)** in the worst case. If k is big, we look at almost every pair. For a small k, most rows stop early.

**Space: O(k)** for the heap.

**The limitation:** we start every row, even rows that can't help. And we push pairs like [1, 8] that leave again. Can we go directly from the smallest sum to the next one?

## 3. Optimal: let the rows race in a min-heap

### The intuition

Look at the rows of the grid. Every row is a sorted list:

```diagram
title: Three sorted rows
array i = 0: 3, 4, 9 | on: 0
array i = 1: 6, 7, 12 | on: 0
array i = 2: 11, 12, 17 | on: 0
text: The smallest sum of every row is at its front. So the smallest sum of **all** must be one of the three fronts: 3, 6 or 11.
```

We take the 3. Now the front of row 0 is the 4. Again, the smallest sum that's left must be one of the fronts: 4, 6 or 11.

So we never need more than **one pair per row**. A min-heap holds the fronts, and tells us the smallest one:

> [!IMPORTANT]
> Take the smallest front. Then only its own row moves one place to the right. All the other fronts stay.

**How many rows do we need?** At most k. The fronts of the rows grow from top to bottom. If k = 4, the rows 0 to 3 already have 4 fronts that are at most as big as the front of row 4. So nobody needs row 4.

### The steps

1. For the first `min(m, k)` rows, push the front: the sum with `nums2[0]`, and the indices `i` and `0`.
2. Repeat k times:
   - Pop the smallest sum. It belongs to the indices `i` and `j`.
   - Add the pair `[nums1[i], nums2[j]]` to the result.
   - If row `i` has a next place, push the sum for `i` and `j + 1`.

### The code

```code
--- C++
#include <array>
#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

vector<vector<int>> kSmallestPairs(const vector<int>& nums1,
                                   const vector<int>& nums2, int k) {
    int m = nums1.size(), n = nums2.size();
    using Item = array<int, 3>;                  // {sum, i, j}
    priority_queue<Item, vector<Item>, greater<Item>> heap;
    for (int i = 0; i < m && i < k; i++) {
        heap.push({nums1[i] + nums2[0], i, 0});  // the front of row i
    }
    vector<vector<int>> result;
    while (!heap.empty() && (int)result.size() < k) {
        auto [sum, i, j] = heap.top();           // the smallest front
        heap.pop();
        result.push_back({nums1[i], nums2[j]});
        if (j + 1 < n) {                         // row i moves to the right
            heap.push({nums1[i] + nums2[j + 1], i, j + 1});
        }
    }
    return result;
}

int main() {
    for (auto& p : kSmallestPairs({1, 4, 9}, {2, 3, 8}, 4)) {
        cout << "[" << p[0] << ", " << p[1] << "] ";
    }
    cout << "\n";
    for (auto& p : kSmallestPairs({1, 1}, {5, 6}, 2)) {
        cout << "[" << p[0] << ", " << p[1] << "] ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;
import java.util.PriorityQueue;

public class Main {
    static List<List<Integer>> kSmallestPairs(int[] nums1, int[] nums2, int k) {
        int m = nums1.length, n = nums2.length;
        PriorityQueue<int[]> heap =                  // {sum, i, j}
            new PriorityQueue<>((p, q) -> Integer.compare(p[0], q[0]));
        for (int i = 0; i < m && i < k; i++) {
            heap.add(new int[]{nums1[i] + nums2[0], i, 0});    // the front of row i
        }
        List<List<Integer>> result = new ArrayList<>();
        while (!heap.isEmpty() && result.size() < k) {
            int[] top = heap.poll();                 // the smallest front
            int i = top[1], j = top[2];
            result.add(List.of(nums1[i], nums2[j]));
            if (j + 1 < n) {                         // row i moves to the right
                heap.add(new int[]{nums1[i] + nums2[j + 1], i, j + 1});
            }
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.println(kSmallestPairs(new int[]{1, 4, 9}, new int[]{2, 3, 8}, 4));
        System.out.println(kSmallestPairs(new int[]{1, 1}, new int[]{5, 6}, 2));
    }
}
--- Python
import heapq


def k_smallest_pairs(nums1, nums2, k):
    m, n = len(nums1), len(nums2)
    heap = []                                    # (sum, i, j)
    for i in range(min(m, k)):
        heapq.heappush(heap, (nums1[i] + nums2[0], i, 0))    # the front of row i
    result = []
    while heap and len(result) < k:
        _, i, j = heapq.heappop(heap)            # the smallest front
        result.append([nums1[i], nums2[j]])
        if j + 1 < n:                            # row i moves to the right
            heapq.heappush(heap, (nums1[i] + nums2[j + 1], i, j + 1))
    return result


print(k_smallest_pairs([1, 4, 9], [2, 3, 8], 4))
print(k_smallest_pairs([1, 1], [5, 6], 2))
```

It prints `[1, 2] [1, 3] [4, 2] [4, 3]` and `[1, 5] [1, 5]`. Java and Python put one more pair of brackets around them. Here, the pairs come out in order, with the smallest sum first.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `i < m && i < k` | only the first k rows can be in the answer | still right, but slower for many rows |
| `{sum, i, j}` | the indices tell us which row has to move | we wouldn't know the next pair |
| `heap.top()`, `pop()` | takes the smallest front | – |
| `j + 1 < n` | is there another place in this row? | we'd read behind the end of `nums2` |
| `push(…, i, j + 1)` | the new front of the **same** row | pairs would be missing |
| `result.size() < k` | stops after k pairs | we'd return too many |

### Dry run: k = 4

```diagram
title: The fronts are blue. The pairs that we already took are green.
step: Start: the fronts 3, 6 and 11 are in the heap
array i = 0: 3, 4, 9 | on: 0
array i = 1: 6, 7, 12 | on: 0
array i = 2: 11, 12, 17 | on: 0
tree heap: 3, 6, 11 | hit: 0
step: Pop 3, the pair [1, 2]. Row 0 moves: push 4.
array i = 0: 3, 4, 9 | hit: 0 | on: 1
array i = 1: 6, 7, 12 | on: 0
array i = 2: 11, 12, 17 | on: 0
tree heap: 4, 11, 6 | hit: 0
step: Pop 4, the pair [1, 3]. Row 0 moves: push 9.
array i = 0: 3, 4, 9 | hit: 0, 1 | on: 2
array i = 1: 6, 7, 12 | on: 0
array i = 2: 11, 12, 17 | on: 0
tree heap: 6, 11, 9 | hit: 0
step: Pop 6, the pair [4, 2]. Row 1 moves: push 7.
array i = 0: 3, 4, 9 | hit: 0, 1 | on: 2
array i = 1: 6, 7, 12 | hit: 0 | on: 1
array i = 2: 11, 12, 17 | on: 0
tree heap: 7, 11, 9 | hit: 0
step: Pop 7, the pair [4, 3]. Row 1 moves: push 12. Now we have 4 pairs: stop.
array i = 0: 3, 4, 9 | hit: 0, 1 | on: 2
array i = 1: 6, 7, 12 | hit: 0, 1 | on: 2
array i = 2: 11, 12, 17 | on: 0
text: The result is **[[1, 2], [1, 3], [4, 2], [4, 3]]**. Row 2 never moved.
```

Line by line. The heap shows only the sums, with the smallest one first:

```trace
title: nums1 = [1, 4, 9], nums2 = [2, 3, 8], k = 4
lang: cpp
while (!heap.empty() && (int)result.size() < k) {
    auto [sum, i, j] = heap.top();
    heap.pop();
    result.push_back({nums1[i], nums2[j]});
    if (j + 1 < n) {
        heap.push({nums1[i] + nums2[j + 1], i, j + 1});
    }
}
===
1 | k=4 n=3 heap=[3,6,11] result=[] | The fronts of the three rows are in the heap.
2 | sum=3 i=0 j=0 | The smallest front is in row 0.
3 | heap=[6,11] | It leaves the heap.
4 | result=[[1,2]] | nums1[0] = 1 and nums2[0] = 2.
5 | | j + 1 = 1 is less than 3: the row goes on.
6 | heap=[4,6,11] | 1 + 3 = 4 is the new front of row 0.
2 | sum=4 i=0 j=1 | Row 0 wins again.
3 | heap=[6,11] | It leaves the heap.
4 | result=[[1,2],[1,3]] | nums1[0] = 1 and nums2[1] = 3.
5 | | j + 1 = 2 is less than 3.
6 | heap=[6,9,11] | 1 + 8 = 9.
2 | sum=6 i=1 j=0 | Now row 1 has the smallest front.
3 | heap=[9,11] | It leaves the heap.
4 | result=[[1,2],[1,3],[4,2]] | nums1[1] = 4 and nums2[0] = 2.
5 | | j + 1 = 1 is less than 3.
6 | heap=[7,9,11] | 4 + 3 = 7.
2 | sum=7 i=1 j=1 | Row 1 wins again.
3 | heap=[9,11] | It leaves the heap.
4 | result=[[1,2],[1,3],[4,2],[4,3]] | nums1[1] = 4 and nums2[1] = 3.
5 | | j + 1 = 2 is less than 3.
6 | heap=[9,11,12] | 4 + 8 = 12.
1 | -sum -i -j | There are 4 pairs, so the loop ends.
```

### Why does it work?

**Every pop gives the smallest sum that's left.** Every pair that we haven't taken yet is in some row, at the front or behind it. Behind the front, the sums are at least as big. So no pair is smaller than the smallest front.

**No pair comes twice.** The place `j + 1` of a row gets into the heap only when the place `j` of the same row leaves. So there's exactly one way into the heap for every pair.

**The rows after the first k aren't needed.** Each of the first k rows has a front that's at most as big as everything in the later rows. These are already k pairs.

### Time and space

Let r be `min(m, k)`, the number of rows in the heap.

**Time: O(k log r).** We push r fronts, and then do k rounds with one pop and at most one push. The heap never has more than r pairs. Since r is at most k, everything together is O(k log r).

For the two arrays with 100,000 numbers and k = 1,000, that's about 1,000 rounds with 10 steps each, instead of 10,000,000,000 pairs.

**Space: O(r)** for the heap. The result itself has k pairs.

## Compare the approaches

| Approach | Time | Space | When is it good? |
| --- | --- | --- | --- |
| Sort all the pairs | O(m · n · log(m · n)) | O(m · n) | only for small arrays |
| Max-heap of k | O(m · n · log k) | O(k) | also if `nums1` isn't sorted |
| **Min-heap of the rows** | **O(k log r)** | O(r) | both arrays are sorted |

r is the smaller one of m and k.

## Edge cases

### Only one number in nums1

`nums1 = [2], nums2 = [1, 5], k = 2`: there's only one row, with the sums 3 and 7. The heap never has more than one pair. The result is **[[2, 1], [2, 5]]**.

### All the pairs are wanted

`nums1 = [1, 2], nums2 = [3, 4], k = 4`: both rows are used up completely. Then nothing is pushed any more, and the heap gets empty. The result has all 4 pairs.

### Negative numbers

```diagram
title: nums1 = [-5, 0], nums2 = [-2, 3], k = 2
array i = 0: -7, -2 | hit: 0
array i = 1: -2, 3 | hit: 0
text: The smallest sum is −7. After that, two pairs have the sum −2: [−5, 3] and [0, −2]. Both answers are correct. The second one is drawn here.
```

### Big numbers

The numbers can be as big as 1,000,000,000. Then a sum is at most 2,000,000,000, and that just fits into an `int` (the limit is 2,147,483,647). But the **difference** of two sums can be 4,000,000,000, and that doesn't fit. That's why the Java code uses `Integer.compare`, and not `p[0] - q[0]`.

## Common mistakes

> [!MISTAKE]
> **Moving to the right and down.** If we push both neighbours, i + 1 and j + 1, the same pair gets into the heap on two ways. Then you need a set of the visited places. With one front per row, that can't happen.

> [!MISTAKE]
> **Taking only the first numbers.** The k smallest sums don't have to use the first k numbers of both arrays in a fixed way. For nums1 = [1, 100] and nums2 = [1, 2, 3], the first three pairs are all in row 0.

> [!MISTAKE]
> **Forgetting to check `j + 1 < n`.** At the end of a row, there's no next number in `nums2`.

> [!MISTAKE]
> **Storing only the sum.** With the sum alone, you can't find the pair again, and you don't know which row has to move.

> [!MISTAKE]
> **Removing pairs that look the same.** In Example 2, [1, 5] has to be in the answer two times.

## In an interview

### How to recognise it

- "k smallest" together with **sorted** input. Don't build everything: find the next smallest one, step by step.
- The candidates form several sorted lists. Then keep one front per list in a min-heap. This pattern is called **k-way merge**.

### What to say

1. "All the pairs form a grid. Every row is sorted, because `nums2` is sorted."
2. "The smallest sum that's left is always one of the fronts. I keep them in a min-heap."
3. "After each pop, I push the next pair of the same row."
4. "I only need the first k rows. That's O(k log min(m, k)) time."

### Questions they may ask next

**"What if the arrays aren't sorted?"** Sort them first. That costs O(m log m + n log n), and then everything works as before.

**"What if you only need the k-th smallest sum, and not the pairs?"** The same loop works, and the last pop is the answer. For a very big k, there's also a way with binary search on the sum: count how many pairs have at most this sum.

**"Can the heap be smaller?"** Yes. If `nums2` is shorter, let its numbers be the rows. Then swap the two numbers back when you write the pair.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Merge k Sorted Lists | the fronts of sorted lists in a min-heap |
| Kth Smallest Element in a Sorted Matrix | the same grid, given directly |
| K Closest Points to Origin | the k best with a heap |
| Smallest Range Covering Elements from K Lists | one front per list |

## Check yourself

```quiz
nums1 = [1, 5], nums2 = [2, 4]. Which pair has the second smallest sum?
+ [1, 4]
- [5, 2]
- [5, 4]
> 1 + 2 = 3, 1 + 4 = 5, 5 + 2 = 7, 5 + 4 = 9.
```

```quiz
We pop the pair with i = 2 and j = 3. What do we push next?
- i = 3, j = 3
+ i = 2, j = 4
- i = 3, j = 4
> The same row moves one place to the right.
```

```quiz
nums1 has 500 numbers, and k = 3. How many fronts do we need at the start?
- 500
+ 3
- 1
> The first 3 fronts are at most as big as everything in the later rows.
```

```quiz
Why do we store i and j in the heap, too?
+ To find the pair and the next place in its row
- To sort equal sums
- To count the pairs
> The sum alone doesn't say where it comes from.
```

```quiz
Why must nums2 be sorted for the third solution?
- So that the rows have the same length
+ So that the smallest sum of every row is at its front
- So that there are no negative sums
> If a row isn't sorted, a smaller sum could hide behind the front.
```
