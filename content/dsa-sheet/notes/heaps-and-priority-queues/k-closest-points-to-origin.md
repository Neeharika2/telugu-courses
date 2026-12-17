## Understand the problem

You get some points on a plane, and a number `k`. Find the `k` points that are closest to the **origin**, the point (0, 0).

Every point has two numbers: `[x, y]`. `x` says how far it is to the right (or to the left, if it's negative). `y` says how far it is up (or down).

**Input:** `points`, a list of n points, and `k`, between 1 and n.

**Output:** the k closest points, in any order. The problem promises that the answer is clear: there's no tie for the last place.

### Example 1

`points = [[1, 3], [4, 0], [-2, 2], [2, -1]]`, `k = 2`

```text
  y
  3    .   .   .   A   .   .   .
  2    C   .   .   .   .   .   .
  1    .   .   .   .   .   .   .
  0    .   .   O   .   .   .   B
 -1    .   .   .   .   D   .   .

      -2  -1   0   1   2   3   4    x
```

O is the origin. The points are A = [1, 3], B = [4, 0], C = [-2, 2] and D = [2, -1].

```diagram
title: How far is every point from O?
array points: [1 3], [4 0], [-2 2], [2 -1] | hit: 2, 3 | under: A, B, C, D
array distance: 3.16, 4, 2.83, 2.24 | hit: 2, 3 | under: A, B, C, D
text: D and C are the two closest points. The output is **[[2, -1], [-2, 2]]**. The other order is also correct.
```

### Example 2

```diagram
title: points = [[0, 5], [3, 3]], k = 1
array points: [0 5], [3 3] | hit: 1
array distance: 5, 4.24 | hit: 1
text: The output is **[[3, 3]]**. The way to [3, 3] goes diagonally, so it's shorter than 5.
```

### Special inputs to keep in mind

- **Negative coordinates:** [-2, 2] is as far away as [2, 2].
- **The origin itself** can be one of the points. Its distance is 0.
- **k = n:** all the points are the answer.

## What you need to know first

### The distance to the origin

From (0, 0) to the point [x, y], you go `x` steps to the side and `y` steps up. The direct way is the long side of a triangle with a right angle:

```text
              . [1, 3]
             /|
   distance / |
           /  |  y = 3
          /   |
   [0, 0] ----+
          x = 1
```

The theorem of Pythagoras says: `distance² = x² + y²`. So `distance = √(x² + y²)`.

For [1, 3]: 1² + 3² = 1 + 9 = 10. The distance is √10 ≈ 3.16.

### We don't need the root

Computing the root √ is slow, and gives numbers like 3.1622…, which the computer has to round. But we only want to **compare** distances. And for that, the numbers under the root are enough:

> [!IMPORTANT]
> If one distance is smaller than another, its square is smaller, too. So we compare `x² + y²`, and never take the root.

| Point | x² + y² | Distance | Place |
| --- | --- | --- | --- |
| A [1, 3] | 1 + 9 = **10** | 3.16 | 3rd |
| B [4, 0] | 16 + 0 = **16** | 4 | 4th |
| C [-2, 2] | 4 + 4 = **8** | 2.83 | 2nd |
| D [2, -1] | 4 + 1 = **5** | 2.24 | 1st |

Both columns give the same order. In this note, "distance" means the number x² + y² from now on. The minus signs disappear on their own: (−2) · (−2) = 4.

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

## 1. Brute force: sort by distance

### The idea

Sort all the points by their distance. The first k are the answer.

### The steps

1. Sort the points by `x² + y²`, from near to far.
2. Return the first k.

### Why does it work?

After sorting, no point further back is closer. So the first k are the closest ones.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int dist(const vector<int>& p) {
    return p[0] * p[0] + p[1] * p[1];            // x² + y², no root needed
}

bool closer(const vector<int>& a, const vector<int>& b) {
    return dist(a) < dist(b);
}

vector<vector<int>> kClosest(vector<vector<int>> points, int k) {
    sort(points.begin(), points.end(), closer);  // from near to far
    points.resize(k);                            // keep the first k
    return points;
}

int main() {
    for (auto& p : kClosest({{1, 3}, {4, 0}, {-2, 2}, {2, -1}}, 2)) {
        cout << "[" << p[0] << ", " << p[1] << "] ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.Arrays;

public class Main {
    static int dist(int[] p) {
        return p[0] * p[0] + p[1] * p[1];            // x² + y², no root needed
    }

    static int[][] kClosest(int[][] points, int k) {
        int[][] sorted = points.clone();
        Arrays.sort(sorted, (a, b) -> dist(a) - dist(b));    // from near to far
        return Arrays.copyOf(sorted, k);             // keep the first k
    }

    public static void main(String[] args) {
        int[][] points = {{1, 3}, {4, 0}, {-2, 2}, {2, -1}};
        System.out.println(Arrays.deepToString(kClosest(points, 2)));
    }
}
--- Python
def dist(p):
    return p[0] * p[0] + p[1] * p[1]             # x² + y², no root needed


def k_closest(points, k):
    return sorted(points, key=dist)[:k]          # from near to far, the first k


print(k_closest([[1, 3], [4, 0], [-2, 2], [2, -1]], 2))
```

It prints `[2, -1] [-2, 2]`. Java and Python put one more pair of brackets around it.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `p[0] * p[0] + p[1] * p[1]` | x² + y² | – |
| `closer` | tells `sort` which point comes first | it would sort by x |
| `dist(a) - dist(b)` | Java: negative means "a comes first" | – |
| `key=dist` | Python: sort by this number | it would sort by x |
| `resize(k)` | cuts the list after k points | we'd return all the points |

### Dry run

| Step | Result |
| --- | --- |
| distances | A 10, B 16, C 8, D 5 |
| sorted | D 5, C 8, A 10, B 16 |
| the first 2 | **D [2, −1]** and **C [−2, 2]** |

### Time and space

Let n be the number of points.

**Time: O(n log n)** for sorting.

**Space: O(n)** for the copy.

**The limitation:** we also put the far points in order, although nobody asked for them.

## 2. Better: a max-heap with k points

### The idea

Imagine that there are only k chairs, and they're for the closest points. When a new point comes, there are k + 1 points for k chairs. Who has to leave? The **farthest** one.

So the farthest of them must be easy to find. That's the top of a **max-heap**, ordered by distance.

```diagram
title: Two chairs, and D comes in
step: C (8) and A (10) have the chairs. D (5) comes in.
tree heap: A, C, D | hit: 0 | on: 2 | note: 0=10, 1=8, 2=5
step: A is the farthest one, and leaves
tree heap: C, D | hit: 0 | note: 0=8, 1=5
text: The distance is written below every point. The top is always the farthest one.
```

In Kth Largest Element, we kept the k **largest** in a **min**-heap. Here, we keep the k **smallest** in a **max**-heap. The rule is the same: the one that leaves next is at the top.

### The steps

1. For every point: push it into the max-heap, together with its distance.
2. If there are more than k points, pop the farthest one.
3. The points that are left are the answer.

### Why does it work?

If a point leaves, k other points are at most as far away. These k can only be replaced by even closer ones. So the point can never be one of the k closest again.

### The code

```code
--- C++
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

int dist(const vector<int>& p) {
    return p[0] * p[0] + p[1] * p[1];            // x² + y², no root needed
}

vector<vector<int>> kClosest(const vector<vector<int>>& points, int k) {
    priority_queue<pair<int, int>> heap;         // {distance, index}, a max-heap
    for (int i = 0; i < (int)points.size(); i++) {
        heap.push({dist(points[i]), i});
        if ((int)heap.size() > k) heap.pop();    // the farthest one leaves
    }
    vector<vector<int>> result;
    while (!heap.empty()) {
        result.push_back(points[heap.top().second]);
        heap.pop();
    }
    return result;
}

int main() {
    for (auto& p : kClosest({{1, 3}, {4, 0}, {-2, 2}, {2, -1}}, 2)) {
        cout << "[" << p[0] << ", " << p[1] << "] ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.Arrays;
import java.util.PriorityQueue;

public class Main {
    static int dist(int[] p) {
        return p[0] * p[0] + p[1] * p[1];            // x² + y², no root needed
    }

    static int[][] kClosest(int[][] points, int k) {
        PriorityQueue<int[]> heap =                  // the farthest on top
            new PriorityQueue<>((a, b) -> dist(b) - dist(a));
        for (int[] point : points) {
            heap.add(point);
            if (heap.size() > k) heap.poll();        // the farthest one leaves
        }
        int[][] result = new int[k][];
        for (int i = 0; i < k; i++) result[i] = heap.poll();
        return result;
    }

    public static void main(String[] args) {
        int[][] points = {{1, 3}, {4, 0}, {-2, 2}, {2, -1}};
        System.out.println(Arrays.deepToString(kClosest(points, 2)));
    }
}
--- Python
import heapq


def dist(p):
    return p[0] * p[0] + p[1] * p[1]             # x² + y², no root needed


def k_closest(points, k):
    heap = []                                    # (-distance, index)
    for i, point in enumerate(points):
        heapq.heappush(heap, (-dist(point), i))
        if len(heap) > k:
            heapq.heappop(heap)                  # the farthest one leaves
    result = []
    while heap:
        result.append(points[heapq.heappop(heap)[1]])
    return result


print(k_closest([[1, 3], [4, 0], [-2, 2], [2, -1]], 2))
```

It prints `[-2, 2] [2, -1]`. Java and Python put one more pair of brackets around it. The farther one comes first, because it's at the top of the heap. Any order is allowed.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `{dist(points[i]), i}` | the distance first, because pairs are compared by it | the heap would be ordered by something else |
| `i`, the index | lets us find the point again later | we'd only know the distance |
| `dist(b) - dist(a)` | Java: turns the order around, so it's a max-heap | the closest point would leave |
| `-dist(point)` | Python: the same with a minus sign | the closest point would leave |
| `heap.size() > k` | one point too many? | – |

### Dry run: k = 2

```diagram
title: The heap after every point. The distance is written below.
step: A (10) and B (16) join. Both have a chair.
tree heap: B, A | hit: 0 | note: 0=16, 1=10
step: C (8) joins. The farthest one, B (16), leaves.
tree heap: A, C | hit: 0 | note: 0=10, 1=8
step: D (5) joins. The farthest one, A (10), leaves.
tree heap: C, D | hit: 0 | note: 0=8, 1=5
text: The answer is **C and D**.
```

Line by line. The heap shows only the distances, with the biggest one at index 0:

```trace
title: distances 10, 16, 8, 5 and k = 2
lang: cpp
for (int i = 0; i < (int)points.size(); i++) {
    heap.push({dist(points[i]), i});
    if ((int)heap.size() > k) heap.pop();
}
while (!heap.empty()) {
    result.push_back(points[heap.top().second]);
    heap.pop();
}
===
1 | k=2 i=0 heap=[] result=[] | Start with the point A = [1, 3].
2 | heap=[10] | 1 + 9 = 10.
3 | | One point: fine.
1 | i=1 | B = [4, 0].
2 | heap=[16,10] | 16 + 0 = 16. It's the farthest one now.
3 | | Two points: fine.
1 | i=2 | C = [-2, 2].
2 | heap=[16,10,8] | 4 + 4 = 8.
3 | heap=[10,8] | Three are too many: 16 leaves.
1 | i=3 | D = [2, -1].
2 | heap=[10,8,5] | 4 + 1 = 5.
3 | heap=[8,5] | Three are too many: 10 leaves.
6 | -i result=[[-2,2]] | The point with the distance 8.
7 | heap=[5] | Take it out.
6 | result=[[-2,2],[2,-1]] | The point with the distance 5.
7 | heap=[] | Take it out. Done.
```

### Time and space

**Time: O(n log k).** Every point joins once, and the heap never has more than k + 1 points.

**Space: O(k)** for the heap.

**The limitation:** the heap always knows which of the k points is the farthest. At the end, we don't need that. We only want to know **which** points belong to the closest k, and not their order.

## 3. Optimal: quickselect

### The intuition

We don't need any order. It's enough to move the points so that the k closest ones are somewhere at the front.

Pick any point, the **pivot**. Move the closer points to its left, and the farther ones to its right. Now look where the index `k − 1` is, the last place that we need:

```diagram
title: After a partition with the pivot A (10), k = 2
array distance: 5, 8, 10, 16 | on: 0, 1 | hit: 2 | off: 3 | under: closer, closer, pivot, farther | at: target=1
text: The target, index 1, is in the left zone. So the points 10 and 16 can't be in the answer. We continue only with the left zone.
```

If the target is in the zone of the pivot, we're finished: everything up to there is at most as far away as the pivot, and everything behind it is at least as far away.

This is exactly the method from [Kth Largest Element in an Array](/courses/data-structures-and-algorithms/heaps-and-priority-queues/kth-largest-element-in-an-array). There, the partition into three zones is explained slowly. In short:

| The point at i is… | What do we do? |
| --- | --- |
| closer than the pivot | swap it with the place `less`, then `less++` and `i++` |
| farther than the pivot | swap it with the place `more`, then `more--` (`i` stays: the new point is unknown) |
| equally far | `i++` |

### The steps

1. `target = k - 1`, `lo = 0`, `hi = n - 1`.
2. Repeat:
   - Pick a random pivot distance between `lo` and `hi`.
   - Partition: closer, equal, farther.
   - If the target is left of the middle zone, continue on the left. If it's right of it, continue on the right. Otherwise, stop.
3. Return the first k points.

### The code

```code
--- C++
#include <cstdlib>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

int dist(const vector<int>& p) {
    return p[0] * p[0] + p[1] * p[1];            // x² + y², no root needed
}

vector<vector<int>> kClosest(vector<vector<int>> points, int k) {
    int target = k - 1;                          // the last place that we need
    int lo = 0, hi = points.size() - 1;
    while (true) {
        int pivot = dist(points[lo + rand() % (hi - lo + 1)]);
        int less = lo, i = lo, more = hi;
        while (i <= more) {
            int d = dist(points[i]);
            if (d < pivot) {                     // closer: to the left
                swap(points[less], points[i]);
                less++;
                i++;
            } else if (d > pivot) {              // farther: to the right
                swap(points[i], points[more]);
                more--;
            } else {
                i++;                             // equally far: stays
            }
        }
        if (target < less) hi = less - 1;
        else if (target > more) lo = more + 1;
        else break;                              // the first k are the closest
    }
    points.resize(k);
    return points;
}

int main() {
    for (auto& p : kClosest({{1, 3}, {4, 0}, {-2, 2}, {2, -1}}, 2)) {
        cout << "[" << p[0] << ", " << p[1] << "] ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.Arrays;
import java.util.Random;

public class Main {
    static int dist(int[] p) {
        return p[0] * p[0] + p[1] * p[1];            // x² + y², no root needed
    }

    static void swap(int[][] points, int a, int b) {
        int[] temp = points[a];
        points[a] = points[b];
        points[b] = temp;
    }

    static int[][] kClosest(int[][] input, int k) {
        int[][] points = input.clone();              // work on a copy
        Random random = new Random();
        int target = k - 1;                          // the last place that we need
        int lo = 0, hi = points.length - 1;
        while (true) {
            int pivot = dist(points[lo + random.nextInt(hi - lo + 1)]);
            int less = lo, i = lo, more = hi;
            while (i <= more) {
                int d = dist(points[i]);
                if (d < pivot) {                     // closer: to the left
                    swap(points, less, i);
                    less++;
                    i++;
                } else if (d > pivot) {              // farther: to the right
                    swap(points, i, more);
                    more--;
                } else {
                    i++;                             // equally far: stays
                }
            }
            if (target < less) hi = less - 1;
            else if (target > more) lo = more + 1;
            else break;                              // the first k are the closest
        }
        return Arrays.copyOf(points, k);
    }

    public static void main(String[] args) {
        int[][] points = {{1, 3}, {4, 0}, {-2, 2}, {2, -1}};
        System.out.println(Arrays.deepToString(kClosest(points, 2)));
    }
}
--- Python
import random


def dist(p):
    return p[0] * p[0] + p[1] * p[1]             # x² + y², no root needed


def k_closest(points, k):
    points = points[:]                           # work on a copy
    target = k - 1                               # the last place that we need
    lo, hi = 0, len(points) - 1
    while True:
        pivot = dist(points[random.randint(lo, hi)])
        less, i, more = lo, lo, hi
        while i <= more:
            d = dist(points[i])
            if d < pivot:                        # closer: to the left
                points[less], points[i] = points[i], points[less]
                less += 1
                i += 1
            elif d > pivot:                      # farther: to the right
                points[i], points[more] = points[more], points[i]
                more -= 1
            else:
                i += 1                           # equally far: stays
        if target < less:
            hi = less - 1
        elif target > more:
            lo = more + 1
        else:
            break                                # the first k are the closest
    return points[:k]


print(k_closest([[1, 3], [4, 0], [-2, 2], [2, -1]], 2))
```

It prints `[2, -1] [-2, 2]`. Java and Python put one more pair of brackets around it. For other inputs, the order can change from run to run, because the pivots are random.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `target = k - 1` | the index of the kth closest point | with `k`, we'd look one place too far |
| `pivot = dist(…)` | a random distance from the range | always the first one would be slow for sorted input |
| the three cases | sort the points into closer, equal, farther | – |
| `more--` without `i++` | the point from the right must be checked, too | it could stay in the wrong zone |
| `hi = less - 1` | go on with the closer ones | – |
| `lo = more + 1` | go on with the farther ones | – |
| `points.resize(k)` | the first k are the answer | – |

### Dry run: k = 2

The target is the index 1. Let's say the random pivots are 10 and then 8. We only draw the distances. The points move together with them.

```diagram
title: Round 1: the pivot is 10, the range is 0 to 3
step: Start: A (10) is equal to the pivot, so i moves on to B (16)
array distance: 10, 16, 8, 5 | on: 1 | at: less=0 i=1 more=3 | under: A, B, C, D
step: 16 is farther: swap it with the last one. i stays.
array distance: 10, 5, 8, 16 | on: 1 | off: 3 | at: less=0 i=1 more=2 | under: A, D, C, B
step: 5 is closer: swap it with the place less
array distance: 5, 10, 8, 16 | on: 2 | off: 3 | at: less=1 i=2 more=2 | under: D, A, C, B
step: 8 is closer: swap it with the place less
array distance: 5, 8, 10, 16 | hit: 2 | off: 3 | at: less=2 more=2 i=3 | under: D, C, A, B
text: The middle zone is the index 2. The target 1 is to the left of it. So hi = 1: A and B are out.
```

```diagram
title: Round 2: the pivot is 8, the range is 0 to 1
array distance: 5, 8, 10, 16 | hit: 1 | off: 2, 3 | at: target=1 | under: D, C, A, B
text: 5 is closer and stays at the front. The middle zone is the index 1, and that's the target. Stop. The first two points are **D [2, −1]** and **C [−2, 2]**.
```

### Why does it work?

When we stop, the target `k − 1` is in the middle zone. Every point in front of this zone is closer than the pivot. Every point behind it is farther. So the first k points are the k closest ones.

In every round, we only throw away zones that don't contain the target. So the border between "in the answer" and "not in the answer" always stays in our range.

### Time and space

**Time: O(n) on average.** The first round looks at n points. On average, a good part of them falls away in every round. n + n/2 + n/4 + … stays below 2n. In the worst case, it's O(n²), if the random pivot is the closest or the farthest point every time. For many points, that's extremely unlikely.

**Space: O(n)** for the copy. If you may change the input, it's O(1).

## Compare the approaches

| Approach | Time | Space | When is it good? |
| --- | --- | --- | --- |
| Sort | O(n log n) | O(n) | the shortest code |
| Max-heap of k | O(n log k) | O(k) | small k, or points that come in one by one |
| **Quickselect** | **O(n) on average** | O(1) + copy | all the points are there |

In an interview, the **heap** is the solution that most people expect. Quickselect is the faster one, if they ask for more.

## Edge cases

### k = n

The heap never has more than n points, so nobody leaves. Quickselect has the target n − 1. All the points are returned.

### The origin is a point

`points = [[0, 0], [1, 1]], k = 1`: the distance is 0, and nothing can be closer. The result is **[[0, 0]]**.

### Points with the same distance

```diagram
title: points = [[1, 2], [-2, 1], [3, 3]], k = 2
array distance: 5, 5, 18 | hit: 0, 1 | under: [1 2], [-2 1], [3 3]
text: Two different points can have the same distance. Both are kept, because we store the points themselves. The result is **[[1, 2], [-2, 1]]**, in any order.
```

### Big coordinates

In this problem, x and y are between −10,000 and 10,000. The biggest sum is 100,000,000 + 100,000,000 = 200,000,000, and that fits into an `int`. For bigger coordinates, use `long long` in C++ and `long` in Java.

## Common mistakes

> [!MISTAKE]
> **Using a min-heap with k points.** Then the **closest** point is at the top, and it leaves first. For the k smallest, you need a max-heap.

> [!MISTAKE]
> **Computing x + y instead of x² + y².** For [0, 5], that's 5, and for [3, 3], it's 6. But [3, 3] is closer.

> [!MISTAKE]
> **Returning the distances.** The answer is the points. Store the index or the point together with the distance.

> [!MISTAKE]
> **Using the distance as the key of a map.** Two points with the same distance would overwrite each other.

> [!MISTAKE]
> **Forgetting the minus sign in Python.** `heapq` is a min-heap. With `-dist`, the farthest point is at the top.

## In an interview

### How to recognise it

- "The **k closest**", "the k smallest", "the k cheapest": the same pattern as top k, only the other way round.
- Find the number that you compare by. Here, it's x² + y².

### What to say

1. "I compare squared distances, so I don't need the root."
2. "I keep the k closest points in a max-heap. The farthest one is at the top, and leaves when there are too many."
3. "That's O(n log k) time and O(k) space."
4. "If all the points are there, quickselect does it in O(n) on average."

### Questions they may ask next

**"What if the points come in as a stream?"** Then the heap is the right choice. It needs only the k best points so far. Quickselect needs all of them at once.

**"What if the center isn't (0, 0)?"** Then use the differences: `(x − cx)² + (y − cy)²`. Everything else stays the same.

**"What if the answer has to be sorted by distance?"** Take the k points, and sort only them: O(k log k) more.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Kth Largest Element in an Array | heap of k, or quickselect |
| Top K Frequent Elements | top k by a computed number |
| Find K Closest Elements | the k closest to a number, in a sorted array |
| Kth Smallest Element in a Sorted Matrix | the k smallest values |

## Check yourself

```quiz
What's the squared distance of [-3, 4]?
- 1
- 7
+ 25
> 9 + 16 = 25. The minus sign disappears.
```

```quiz
Which heap do we use for the k closest points?
- A min-heap
+ A max-heap
> The farthest of the k points has to leave first, so it must be at the top.
```

```quiz
k = 2, and the heap has the distances 9 and 4. A point with the distance 6 comes in. Which one leaves?
- 4
- 6
+ 9
> 9, 6, 4: the farthest one leaves.
```

```quiz
Why don't we need the root?
+ The order of the squares is the same as the order of the distances
- The root is always a whole number
- The distances are never negative, so the root is 0
> We only compare, and never need the real distance.
```

```quiz
Which point is closer to the origin: [0, 5] or [4, 2]?
- [0, 5]
+ [4, 2]
- Both are equally far
> 0 + 25 = 25, and 16 + 4 = 20.
```
