## Understand the problem

You have some stones. Every stone has a weight. In each round, take the **two heaviest** stones and smash them together:

- **Same weight:** both are destroyed.
- **Different weights:** the lighter one is destroyed. The heavier one loses the weight of the lighter one, and goes back to the others.

Go on until at most one stone is left. How heavy is it?

**Input:** `stones`, a list of positive whole numbers. There's at least one.

**Output:** the weight of the last stone, or 0 if no stone is left.

### Example 1

```diagram
title: stones = [5, 3, 8, 2, 10]
step: Round 1: the two heaviest are 10 and 8
array stones: 5, 3, 8, 2, 10 | on: 2, 4
arrow: 10 − 8 = 2 goes back
step: Round 2: the two heaviest are 5 and 3
array stones: 5, 3, 2, 2 | on: 0, 1
arrow: 5 − 3 = 2 goes back
step: Round 3: the two heaviest are 2 and 2
array stones: 2, 2, 2 | on: 0, 1
arrow: equal, so both are destroyed
step: One stone is left
array stones: 2 | hit: 0
text: The output is **2**.
```

### Example 2

```diagram
title: stones = [4, 4]
array stones: 4, 4 | on: 0, 1
arrow: equal, so both are destroyed
array stones:
text: No stone is left. The output is **0**.
```

### Special inputs to keep in mind

- **One stone:** there's nothing to smash. Its weight is the answer.
- **Equal stones:** they can all disappear, so the answer can be 0.

## What you need to know first

### What's the difficult part?

In every round, we need the two heaviest stones. But the stones **change**: two go away, and maybe a new one comes back. So sorting once at the start isn't enough.

We need something that always tells us the biggest value, even while values come and go. That's exactly what a **heap** does.

### What's a heap?

A **max-heap** is a binary tree with two rules:

1. **Every parent is at least as big as its children.**
2. **There are no gaps.** Every level is full, and only the last one may stop early. It's filled from left to right.

```diagram
title: A max-heap
tree: 10, 8, 5, 2, 3 | hit: 0
text: 10 ≥ 8 and 10 ≥ 5. 8 ≥ 2 and 8 ≥ 3. So the biggest value must be at the top. But the heap isn't sorted: 2 is to the left of 3.
```

That's the clever idea: a heap keeps **only as much order as needed** to know the biggest value. That's less work than keeping everything sorted.

A **min-heap** is the same with the smallest value at the top.

### A heap is stored in an array

Because there are no gaps, we don't need nodes and pointers. We write the levels one after the other into an array:

```diagram
title: The same heap, as a tree and as an array. Below every node, you see its index.
tree: 10, 8, 5, 2, 3 | on: 1, 3, 4 | note: 0=0, 1=1, 2=2, 3=3, 4=4
array heap: 10, 8, 5, 2, 3 | on: 1, 3, 4
text: The children of index 1 are at the indices 3 and 4.
```

For the index `i`:

| What? | Index | Example: i = 1 |
| --- | --- | --- |
| left child | `2 · i + 1` | 3 |
| right child | `2 · i + 2` | 4 |
| parent | `(i − 1) / 2`, rounded down | 0 |

### Adding a value: it climbs up

Put the new value at the end of the array. Now rule 2 is fine, but rule 1 may be broken. So compare the new value with its parent. As long as it's bigger, swap them.

```diagram
title: Add 10 to the heap [8, 3, 5, 2]
step: Put 10 at the end
tree: 8, 3, 5, 2, 10 | on: 4
array heap: 8, 3, 5, 2, 10 | on: 4
step: 10 is bigger than its parent 3: swap
tree: 8, 10, 5, 2, 3 | on: 1 | path: 1-4
array heap: 8, 10, 5, 2, 3 | on: 1
step: 10 is bigger than its parent 8: swap
tree: 10, 8, 5, 2, 3 | hit: 0 | path: 0-1
array heap: 10, 8, 5, 2, 3 | hit: 0
text: 10 is at the top: finished. The other side of the tree, with the 5, was never touched.
```

### Taking out the biggest value: the last one sinks down

The biggest value is at the top. If we take it away, there's a hole. We fill it with the **last** value, because then there are no gaps. This value is probably too small for the top, so it sinks: swap it with its **bigger** child, as long as this child is bigger than it.

```diagram
title: Take 10 out of the heap [10, 8, 5, 2, 3]
step: Take the 10 away
tree: 10, 8, 5, 2, 3 | off: 0 | on: 4
array heap: 10, 8, 5, 2, 3 | off: 0 | on: 4
step: Put the last value, 3, at the top
tree: 3, 8, 5, 2 | on: 0
array heap: 3, 8, 5, 2 | on: 0
step: The children are 8 and 5. The bigger one is 8, and 8 is bigger than 3: swap
tree: 8, 3, 5, 2 | on: 1 | path: 0-1
array heap: 8, 3, 5, 2 | on: 1
text: Now 3 has only the child 2, and 2 isn't bigger than 3. So 3 stays here: finished. The new biggest value, 8, is at the top.
```

Why the **bigger** child? It becomes the parent of the other one. If we moved 5 to the top, it would be the parent of 8, and rule 1 would be broken.

### How long does it take?

A value climbs or sinks one level at a time. And a heap is very flat, because every level has room for twice as many values as the one above:

| Values in the heap | Levels |
| --- | --- |
| 7 | 3 |
| 1,000 | 10 |
| 1,000,000 | 20 |

The number of levels grows like log n (the logarithm: how often can you halve n until you reach 1?). So:

| Operation | Time |
| --- | --- |
| look at the biggest value | O(1) |
| add a value (push) | O(log n) |
| take out the biggest value (pop) | O(log n) |

### The heap as code

You don't have to write this yourself: every language has a ready-made heap. But it's good to see once that there's no magic in it. This program adds 5, 3, 8, 2 and 10, and then takes them all out again:

```code
--- C++
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

void pushHeap(vector<int>& heap, int value) {
    heap.push_back(value);                          // put it at the end
    int i = heap.size() - 1;
    while (i > 0 && heap[i] > heap[(i - 1) / 2]) {  // bigger than its parent?
        swap(heap[i], heap[(i - 1) / 2]);
        i = (i - 1) / 2;                            // climb up
    }
}

int popHeap(vector<int>& heap) {
    int top = heap[0];
    heap[0] = heap.back();                          // the last one fills the hole
    heap.pop_back();
    int n = heap.size();
    int i = 0;
    while (2 * i + 1 < n) {                         // it has a child
        int child = 2 * i + 1;
        if (child + 1 < n && heap[child + 1] > heap[child]) child++;
        if (heap[i] >= heap[child]) break;          // it may stay here
        swap(heap[i], heap[child]);
        i = child;                                  // sink down
    }
    return top;
}

int main() {
    vector<int> heap;
    for (int value : {5, 3, 8, 2, 10}) pushHeap(heap, value);
    while (!heap.empty()) cout << popHeap(heap) << " ";
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Main {
    static void pushHeap(List<Integer> heap, int value) {
        heap.add(value);                                // put it at the end
        int i = heap.size() - 1;
        while (i > 0 && heap.get(i) > heap.get((i - 1) / 2)) { // bigger than its parent?
            Collections.swap(heap, i, (i - 1) / 2);
            i = (i - 1) / 2;                            // climb up
        }
    }

    static int popHeap(List<Integer> heap) {
        int top = heap.get(0);
        heap.set(0, heap.get(heap.size() - 1));         // the last one fills the hole
        heap.remove(heap.size() - 1);
        int n = heap.size();
        int i = 0;
        while (2 * i + 1 < n) {                         // it has a child
            int child = 2 * i + 1;
            if (child + 1 < n && heap.get(child + 1) > heap.get(child)) child++;
            if (heap.get(i) >= heap.get(child)) break;  // it may stay here
            Collections.swap(heap, i, child);
            i = child;                                  // sink down
        }
        return top;
    }

    public static void main(String[] args) {
        List<Integer> heap = new ArrayList<>();
        for (int value : new int[]{5, 3, 8, 2, 10}) pushHeap(heap, value);
        while (!heap.isEmpty()) System.out.print(popHeap(heap) + " ");
        System.out.println();
    }
}
--- Python
def push_heap(heap, value):
    heap.append(value)                              # put it at the end
    i = len(heap) - 1
    while i > 0 and heap[i] > heap[(i - 1) // 2]:   # bigger than its parent?
        parent = (i - 1) // 2
        heap[i], heap[parent] = heap[parent], heap[i]
        i = parent                                  # climb up


def pop_heap(heap):
    top = heap[0]
    heap[0] = heap[-1]                              # the last one fills the hole
    heap.pop()
    n = len(heap)
    i = 0
    while 2 * i + 1 < n:                            # it has a child
        child = 2 * i + 1
        if child + 1 < n and heap[child + 1] > heap[child]:
            child += 1
        if heap[i] >= heap[child]:
            break                                   # it may stay here
        heap[i], heap[child] = heap[child], heap[i]
        i = child                                   # sink down
    return top


heap = []
for value in [5, 3, 8, 2, 10]:
    push_heap(heap, value)
while heap:
    print(pop_heap(heap), end=" ")
print()
```

It prints `10 8 5 3 2`: the biggest value always comes out first.

### The ready-made heaps

| Operation | C++ | Java | Python |
| --- | --- | --- | --- |
| create | `priority_queue<int>` | `PriorityQueue` | a list, `heapq` |
| add | `push(x)` | `add(x)` | `heappush(h, x)` |
| look at the top | `top()` | `peek()` | `h[0]` |
| take out the top | `pop()` | `poll()` | `heappop(h)` |
| at the top is the | **biggest** | **smallest** | **smallest** |

Look at the last row! In Java and Python, we have to turn the order around:

- **Java:** `new PriorityQueue<>(Collections.reverseOrder())` puts the biggest value at the top.
- **Python:** store every weight with a minus sign. From 10 and 8, we make −10 and −8. The smallest one is −10, and that's our biggest weight. When we take it out, we turn the sign around again.

The name **priority queue** means: a queue where not the first one is served first, but the most important one.

## 1. Brute force: sort again in every round

### The idea

Do exactly what the problem says. Sort the stones, and the two heaviest ones are at the end. Smash them. Put the rest back, and sort again.

### The steps

1. While there are at least two stones:
   - Sort them from light to heavy.
   - Take the last one, `y`, and then the new last one, `x`.
   - If `y` is heavier than `x`, put `y - x` at the end.
2. If a stone is left, return its weight. Otherwise, return 0.

### Why does it work?

After sorting, the two heaviest are always at the end. So every round follows the rules of the problem exactly. And every round has at least one stone less, so the loop stops.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int lastStoneWeight(vector<int> stones) {
    while (stones.size() > 1) {
        sort(stones.begin(), stones.end());      // the heaviest are last
        int y = stones.back();
        stones.pop_back();
        int x = stones.back();
        stones.pop_back();
        if (y > x) stones.push_back(y - x);      // the rest goes back
    }
    return stones.empty() ? 0 : stones[0];
}

int main() {
    vector<int> stones = {5, 3, 8, 2, 10};
    cout << lastStoneWeight(stones) << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Main {
    static int lastStoneWeight(int[] stones) {
        List<Integer> list = new ArrayList<>();
        for (int stone : stones) list.add(stone);
        while (list.size() > 1) {
            Collections.sort(list);                  // the heaviest are last
            int y = list.remove(list.size() - 1);
            int x = list.remove(list.size() - 1);
            if (y > x) list.add(y - x);              // the rest goes back
        }
        return list.isEmpty() ? 0 : list.get(0);
    }

    public static void main(String[] args) {
        System.out.println(lastStoneWeight(new int[]{5, 3, 8, 2, 10}));
    }
}
--- Python
def last_stone_weight(stones):
    stones = stones[:]                           # work on a copy
    while len(stones) > 1:
        stones.sort()                            # the heaviest are last
        y = stones.pop()
        x = stones.pop()
        if y > x:
            stones.append(y - x)                 # the rest goes back
    return stones[0] if stones else 0


print(last_stone_weight([5, 3, 8, 2, 10]))
```

It prints `2`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `size() > 1` | we need two stones to smash | `x` wouldn't exist |
| `sort(…)` | moves the heaviest ones to the end | we'd smash the wrong stones |
| `back()`, `pop_back()` | reads the last stone, then removes it | – |
| `if (y > x)` | is something left over? | a stone with the weight 0 would go back |
| `empty() ? 0 : …` | no stone left means 0 | we'd read from an empty list |

### Dry run

| Round | Sorted | y | x | y − x | Stones afterwards |
| --- | --- | --- | --- | --- | --- |
| 1 | 2, 3, 5, 8, 10 | 10 | 8 | 2 | 2, 3, 5, 2 |
| 2 | 2, 2, 3, 5 | 5 | 3 | 2 | 2, 2, 2 |
| 3 | 2, 2, 2 | 2 | 2 | 0 | 2 |

One stone is left: return **2**.

### Time and space

Let n be the number of stones.

**Time: O(n² log n).** Every round removes at least one stone, so there are up to n − 1 rounds. Each one sorts up to n stones, and that takes O(n log n).

**Space: O(n)** for the copy of the stones.

**The limitation:** after round 1, the stones 2, 3, 5 are still sorted. Only the new 2 is in the wrong place. But we sort everything again.

## 2. Better: sort once, and slide the rest into its place

### The idea

Sort only once, at the start. After that, only **one** stone per round can be in the wrong place: the rest that we put at the end. So let it slide to the left until its left neighbour isn't heavier any more.

```diagram
title: Round 1: the rest 2 slides into its place
step: 10 − 8 = 2. Put it at the end of the sorted stones.
array stones: 2, 3, 5, 2 | on: 3
step: 5 is heavier than 2: swap
array stones: 2, 3, 2, 5 | on: 2
step: 3 is heavier than 2: swap
array stones: 2, 2, 3, 5 | on: 1
text: The left neighbour is 2, and that isn't heavier. Stop. Everything is sorted again.
```

### The steps

1. Sort the stones once.
2. While there are at least two stones: take `y` and `x` from the end. If `y` is heavier than `x`, put `y - x` at the end. As long as the left neighbour is heavier, swap them.
3. Return the last stone, or 0.

### Why does it work?

Before every round, the stones are sorted. If we remove two from the end, the others are still sorted. Sliding puts the new one in the right place, so before the next round, everything is sorted again.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int lastStoneWeight(vector<int> stones) {
    sort(stones.begin(), stones.end());                 // only once
    while (stones.size() > 1) {
        int y = stones.back();
        stones.pop_back();
        int x = stones.back();
        stones.pop_back();
        if (y == x) continue;                           // nothing goes back
        stones.push_back(y - x);
        int i = stones.size() - 1;
        while (i > 0 && stones[i - 1] > stones[i]) {    // slide to the left
            swap(stones[i - 1], stones[i]);
            i--;
        }
    }
    return stones.empty() ? 0 : stones[0];
}

int main() {
    vector<int> stones = {5, 3, 8, 2, 10};
    cout << lastStoneWeight(stones) << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Main {
    static int lastStoneWeight(int[] stones) {
        List<Integer> list = new ArrayList<>();
        for (int stone : stones) list.add(stone);
        Collections.sort(list);                             // only once
        while (list.size() > 1) {
            int y = list.remove(list.size() - 1);
            int x = list.remove(list.size() - 1);
            if (y == x) continue;                           // nothing goes back
            list.add(y - x);
            int i = list.size() - 1;
            while (i > 0 && list.get(i - 1) > list.get(i)) {    // slide to the left
                Collections.swap(list, i - 1, i);
                i--;
            }
        }
        return list.isEmpty() ? 0 : list.get(0);
    }

    public static void main(String[] args) {
        System.out.println(lastStoneWeight(new int[]{5, 3, 8, 2, 10}));
    }
}
--- Python
def last_stone_weight(stones):
    stones = sorted(stones)                             # only once
    while len(stones) > 1:
        y = stones.pop()
        x = stones.pop()
        if y == x:
            continue                                    # nothing goes back
        stones.append(y - x)
        i = len(stones) - 1
        while i > 0 and stones[i - 1] > stones[i]:      # slide to the left
            stones[i - 1], stones[i] = stones[i], stones[i - 1]
            i -= 1
    return stones[0] if stones else 0


print(last_stone_weight([5, 3, 8, 2, 10]))
```

It prints `2`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `sort(…)` before the loop | sorts everything, only once | – |
| `continue` | goes directly to the next round | a 0 would join the stones |
| `i > 0` | stops at the left end | we'd read the index −1 |
| `stones[i - 1] > stones[i]` | is the left neighbour heavier? | the stones wouldn't be sorted any more |

### Dry run

| Round | Stones | y, x | Rest | Slides past | Stones afterwards |
| --- | --- | --- | --- | --- | --- |
| 1 | 2, 3, 5, 8, 10 | 10, 8 | 2 | 5 and 3 | 2, 2, 3, 5 |
| 2 | 2, 2, 3, 5 | 5, 3 | 2 | nothing | 2, 2, 2 |
| 3 | 2, 2, 2 | 2, 2 | none | – | 2 |

### Time and space

**Time: O(n²).** Sorting takes O(n log n). Then there are up to n − 1 rounds, and in each one, the rest can slide past almost all the stones.

**Space: O(n)** for the copy.

**The limitation:** we keep **all** the stones sorted. But we only ever need the two heaviest ones. The order of the light stones is wasted work.

## 3. Optimal: a max-heap

### The intuition

Which questions do we ask in every round?

- "What's the heaviest stone?" (two times)
- "Here's a new stone, please keep it."

Those are exactly the two things a max-heap is good at: pop and push. Each one takes only O(log n), because a value moves along **one** path of the tree, and not past all the other stones.

### The steps

1. Put all the stones into a max-heap.
2. While there are at least two stones in it:
   - Take out the heaviest one, `y`. Take out the next one, `x`.
   - If `y` is heavier than `x`, add `y - x`.
3. If a stone is left, return its weight. Otherwise, return 0.

### The code

```code
--- C++
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int lastStoneWeight(vector<int>& stones) {
    priority_queue<int> heap;                    // the heaviest is at the top
    for (int stone : stones) heap.push(stone);
    while (heap.size() > 1) {
        int y = heap.top();                      // the heaviest
        heap.pop();
        int x = heap.top();                      // the second heaviest
        heap.pop();
        if (y > x) heap.push(y - x);             // the rest goes back
    }
    return heap.empty() ? 0 : heap.top();
}

int main() {
    vector<int> stones = {5, 3, 8, 2, 10};
    cout << lastStoneWeight(stones) << "\n";
    vector<int> equal = {4, 4};
    cout << lastStoneWeight(equal) << "\n";
    return 0;
}
--- Java
import java.util.Collections;
import java.util.PriorityQueue;

public class Main {
    static int lastStoneWeight(int[] stones) {
        PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());
        for (int stone : stones) heap.add(stone);
        while (heap.size() > 1) {
            int y = heap.poll();                     // the heaviest
            int x = heap.poll();                     // the second heaviest
            if (y > x) heap.add(y - x);              // the rest goes back
        }
        return heap.isEmpty() ? 0 : heap.peek();
    }

    public static void main(String[] args) {
        System.out.println(lastStoneWeight(new int[]{5, 3, 8, 2, 10}));
        System.out.println(lastStoneWeight(new int[]{4, 4}));
    }
}
--- Python
import heapq


def last_stone_weight(stones):
    heap = []
    for stone in stones:
        heapq.heappush(heap, -stone)             # minus: the heaviest is at the top
    while len(heap) > 1:
        y = -heapq.heappop(heap)                 # the heaviest
        x = -heapq.heappop(heap)                 # the second heaviest
        if y > x:
            heapq.heappush(heap, -(y - x))       # the rest goes back
    return -heap[0] if heap else 0


print(last_stone_weight([5, 3, 8, 2, 10]))
print(last_stone_weight([4, 4]))
```

It prints `2` and `0`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `priority_queue<int>` | a heap with the biggest value at the top | – |
| `Collections.reverseOrder()` | Java: turns the order around | we'd smash the two **lightest** stones |
| `-stone` | Python: turns the order around | the same problem |
| `heap.size() > 1` | we need two stones | `top()` of an empty heap isn't allowed |
| `heap.top()`, `heap.pop()` | C++: first read, then remove | – |
| `if (y > x)` | puts the rest back | 0 would join the heap |
| `heap.empty() ? 0 : …` | no stone left means 0 | we'd read from an empty heap |

### Dry run 1: stones = [5, 3, 8, 2, 10]

**Part 1: build the heap.** The stones join one after the other. The new stone is blue:

```diagram
title: Building the heap
step: Add 5
tree: 5 | on: 0
step: Add 3. Its parent 5 is heavier, so it stays.
tree: 5, 3 | on: 1
step: Add 8. Its parent 5 is lighter: swap.
tree: 8, 3, 5 | on: 0 | path: 0-2
step: Add 2. Its parent 3 is heavier, so it stays.
tree: 8, 3, 5, 2 | on: 3
step: Add 10. It climbs past 3 and past 8, up to the top.
tree: 10, 8, 5, 2, 3 | on: 0 | path: 0-1, 1-4
```

**Part 2: smash.**

```diagram
title: The rounds
step: Round 1, start: the heaviest stone is at the top
tree: 10, 8, 5, 2, 3 | hit: 0
array heap: 10, 8, 5, 2, 3 | hit: 0
step: Take out 10. The last stone, 3, goes to the top and sinks below 8.
tree: 8, 3, 5, 2 | hit: 0
vars: y = 10
array heap: 8, 3, 5, 2 | hit: 0
step: Take out 8. The last stone, 2, goes to the top and sinks below 5.
tree: 5, 3, 2 | hit: 0
vars: y = 10, x = 8
array heap: 5, 3, 2 | hit: 0
step: 10 − 8 = 2: add it. Its parent 3 is heavier, so it stays at the end.
tree: 5, 3, 2, 2 | on: 3
array heap: 5, 3, 2, 2 | on: 3
step: Round 2: take out 5, then 3
tree: 2, 2 | hit: 0
vars: y = 5, x = 3
array heap: 2, 2 | hit: 0
step: 5 − 3 = 2: add it
tree: 2, 2, 2 | on: 2
array heap: 2, 2, 2 | on: 2
step: Round 3: take out 2 and 2. They're equal, so nothing goes back.
tree: 2 | hit: 0
vars: y = 2, x = 2
array heap: 2 | hit: 0
text: Only one stone is left, so the loop ends. Return **2**.
```

Line by line. The heap is drawn as an array, with the heaviest stone at index 0:

```trace
title: stones = [5, 3, 8, 2, 10]
lang: cpp
priority_queue<int> heap;
for (int stone : stones) heap.push(stone);
while (heap.size() > 1) {
    int y = heap.top();
    heap.pop();
    int x = heap.top();
    heap.pop();
    if (y > x) heap.push(y - x);
}
return heap.empty() ? 0 : heap.top();
===
1 | heap=[] | An empty heap.
2 | stone=5 heap=[5] | Add 5.
2 | stone=3 heap=[5,3] | Add 3. It stays below 5.
2 | stone=8 heap=[8,3,5] | Add 8. It climbs past 5.
2 | stone=2 heap=[8,3,5,2] | Add 2. It stays below 3.
2 | stone=10 heap=[10,8,5,2,3] | Add 10. It climbs past 3 and 8.
3 | -stone | 5 stones: go on.
4 | y=10 | The heaviest one.
5 | heap=[8,3,5,2] | Take it out. 3 goes to the top, and sinks.
6 | x=8 | The second heaviest one.
7 | heap=[5,3,2] | Take it out. 2 goes to the top, and sinks.
8 | heap=[5,3,2,2] | 10 > 8: add the rest, 2.
3 | -y -x | 4 stones: go on.
4 | y=5 | The heaviest one.
5 | heap=[3,2,2] | Take it out. 2 goes to the top, and sinks.
6 | x=3 | The second heaviest one.
7 | heap=[2,2] | Take it out.
8 | heap=[2,2,2] | 5 > 3: add the rest, 2.
3 | -y -x | 3 stones: go on.
4 | y=2 | The heaviest one.
5 | heap=[2,2] | Take it out.
6 | x=2 | The second heaviest one.
7 | heap=[2] | Take it out.
8 | | 2 isn't bigger than 2: nothing goes back.
3 | -y -x | Only one stone: stop.
10 | | Return 2.
```

### Dry run 2: stones = [4, 4]

| Step | heap | What happens |
| --- | --- | --- |
| start | [4, 4] | two stones: go on |
| y = 4 | [4] | take out the heaviest one |
| x = 4 | [] | take out the second one |
| y > x? | [] | no, they're equal: nothing goes back |
| end | [] | the heap is empty: return **0** |

### Why does it work?

After every push and every pop, both rules of the heap are true again. So the heaviest stone is always at the top. Taking out two stones gives us exactly the two heaviest ones, as the problem says.

The heap doesn't change **what** we do. It's the same simulation as in the brute force. It only finds the two heaviest stones faster.

### Time and space

**Time: O(n log n).** Building the heap takes n pushes. Then there are at most n − 1 rounds with at most 3 heap operations each. Together, that's less than 4n operations, and each one takes O(log n).

**Space: O(n)** for the heap.

## Compare the approaches

| Approach | Time | Space | What it does in every round |
| --- | --- | --- | --- |
| Sort every time | O(n² log n) | O(n) | sorts all the stones again |
| Sort once, slide | O(n²) | O(n) | moves one stone past up to n others |
| **Max-heap** | **O(n log n)** | O(n) | moves values along one path |

For 100,000 stones, the second approach needs up to about 5 billion swaps. The heap needs at most about 400,000 operations of up to 17 levels each, that's about 7 million small steps.

## Edge cases

### One stone

```diagram
title: stones = [7]
array heap: 7 | hit: 0
text: The loop doesn't run, because there's only one stone. The result is **7**.
```

### All the stones are equal

With an even number of stones, all of them disappear in pairs: `[3, 3, 3, 3]` gives **0**. With an odd number, one is left: `[3, 3, 3]` gives **3**.

### The rest is still the heaviest stone

```diagram
title: stones = [20, 3, 2]
array heap: 20, 3, 2 | on: 0, 1
arrow: 20 − 3 = 17
array heap: 17, 2 | on: 0, 1
arrow: 17 − 2 = 15
array heap: 15 | hit: 0
text: The rest climbs to the top again. The heap does that on its own. The result is **15**.
```

## Common mistakes

> [!MISTAKE]
> **Using a min-heap in Java or Python.** Their heaps have the smallest value at the top. Without turning the order around, you smash the lightest stones.

> [!MISTAKE]
> **Forgetting a minus sign in Python.** Every value gets a minus on the way in, and a minus on the way out.

> [!MISTAKE]
> **Sorting only once, and never again.** The rest has to get to its right place. Otherwise, the two stones at the end aren't the heaviest ones any more.

> [!MISTAKE]
> **Forgetting the answer 0.** If the last two stones are equal, the heap is empty. Reading its top is an error then.

> [!MISTAKE]
> **Thinking that the array of a heap is sorted.** Only the first place is certain: there's the biggest value.

## In an interview

### How to recognise it

- "**Again and again**, take the biggest (or the smallest) one", while new values come in: that's a heap.
- If no new values came in, sorting once would be enough.

### What to say

1. "In every round, I need the two biggest values, and one new value may come back."
2. "Sorting every time would be O(n² log n)."
3. "With a max-heap, each of these operations takes O(log n)."
4. "There are at most n − 1 rounds, so it's O(n log n) in total."
5. "At the end, the heap has one stone or none. For none, I return 0."

### Questions they may ask next

**"Can you build the heap faster?"** Yes. If all the values are known at the start, "heapify" builds the heap in O(n): it lets the parents sink, beginning at the bottom. Python has `heapq.heapify(list)`. The total time stays O(n log n), because of the rounds.

**"What if all the weights are small, up to 1,000?"** Then count how often each weight appears, and go through the weights from heavy to light. That takes O(n + W), where W is the biggest weight.

**"What if you may choose which stones to smash, and want the smallest rest?"** That's Last Stone Weight II. It's a different problem: you split the stones into two groups with sums as equal as possible. It needs dynamic programming.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Kth Largest Element in a Stream | a heap with values that come in |
| Task Scheduler | always takes the most frequent one |
| Minimum Cost to Connect Sticks | takes the two **smallest**, adds their sum |
| Find Median from Data Stream | two heaps |

## Check yourself

```quiz
Where's the biggest value in a max-heap?
+ At the top (index 0)
- At the end of the array
- You have to search for it
> Every parent is at least as big as its children, so nothing can be bigger than the top.
```

```quiz
Which of these arrays is a max-heap?
- [9, 4, 7, 5]
+ [9, 7, 4, 5]
- [4, 5, 7, 9]
> In the first one, 5 is the child of 4 and bigger than it. In the second one, 5 is the child of 7.
```

```quiz
What's the result for [6, 1, 3]?
- 1
+ 2
- 3
> 6 − 3 = 3. Then 3 − 1 = 2.
```

```quiz
Why does a push take only O(log n)?
- Because the heap is sorted
+ Because the value climbs along one path, at most one step per level
- Because the value always stays at the end
> A heap with n values has only about log n levels.
```

```quiz
In Python, the heap holds [-9, -5, -7]. Which weight comes out first?
+ 9
- 5
- 7
> The smallest number is -9. Without the minus sign, it's the weight 9.
```
