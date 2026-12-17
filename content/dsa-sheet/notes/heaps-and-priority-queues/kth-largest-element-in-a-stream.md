## Understand the problem

Numbers come in, one after the other. After every new number, you have to answer: "Which is the **kth largest** number so far?"

The 1st largest is the biggest number. The 2nd largest is the next one, and so on. Equal numbers count separately: in [9, 9, 7], the 2nd largest is 9, and the 3rd largest is 7.

You have to write a class `KthLargest` with two parts:

- `KthLargest(k, nums)` starts with some numbers.
- `add(val)` adds one more number, and returns the kth largest of **all** the numbers so far.

**Input:** `k`, the starting numbers `nums`, and then one `val` per call of `add`.

**Output:** one answer for every call of `add`.

A **stream** is a flow of data that never really ends: scores in a game, prices, messages. You don't know what comes next.

### Example 1

```diagram
title: k = 3, nums = [4, 9, 2, 7]
step: At the start, sorted from big to small
array numbers: 9, 7, 4, 2 | hit: 2 | under: 1st, 2nd, 3rd, 4th
step: add(5) → 5
array numbers: 9, 7, 5, 4, 2 | on: 2 | hit: 2 | under: 1st, 2nd, 3rd, 4th, 5th
step: add(3) → 5
array numbers: 9, 7, 5, 4, 3, 2 | on: 4 | hit: 2 | under: 1st, 2nd, 3rd, 4th, 5th, 6th
step: add(8) → 7
array numbers: 9, 8, 7, 5, 4, 3, 2 | on: 1 | hit: 2 | under: 1st, 2nd, 3rd, 4th, 5th, 6th, 7th
step: add(10) → 8
array numbers: 10, 9, 8, 7, 5, 4, 3, 2 | on: 0 | hit: 2 | under: 1st, 2nd, 3rd, 4th, 5th, 6th, 7th, 8th
text: Green is the 3rd largest, blue is the new number. (With add(5), the new number is the answer itself.) The answers are **5, 5, 7, 8**.
```

### Example 2: equal numbers

```diagram
title: k = 2, nums = [6]
step: add(6) → 6
array numbers: 6, 6 | hit: 1 | under: 1st, 2nd
text: The two sixes take two places. So the 2nd largest is **6**.
```

### Special inputs to keep in mind

- **`nums` can be shorter than k.** There can be only k − 1 numbers at the start. After the first `add`, there are at least k of them.
- **Equal numbers** take separate places.
- **k = 1** asks for the biggest number so far.

## What you need to know first

### A class remembers things

A normal function forgets everything when it ends. Here, `add` must know the numbers from all the calls before. So we write a **class**: a plan for an object that has its own variables. They stay there between the calls.

| Part | When does it run? | What does it do here? |
| --- | --- | --- |
| constructor | once, when the object is created | stores `k` and the starting numbers |
| `add` | every time a number comes in | stores the number, and answers |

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

## 1. Brute force: sort after every new number

### The idea

Keep all the numbers in a list. After every `add`, sort the list. Then the biggest is at the end, the 2nd largest one place before it, and so on.

```diagram
title: Where's the 3rd largest in a sorted list?
array values: 2, 4, 5, 7, 9 | hit: 2 | under: 5th, 4th, 3rd, 2nd, 1st
text: There are 5 numbers. The 3rd largest is at the index 5 − 3 = 2.
```

So the answer is at the index `size − k`.

### The steps

1. The constructor stores `k` and all the starting numbers.
2. `add` puts the new number into the list, sorts the list, and returns the number at the index `size − k`.

### Why does it work?

Nothing is ever thrown away, and after sorting, every number stands at its place in the ranking. From the end, we count k places back.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

class KthLargest {
    int k;
    vector<int> values;

public:
    KthLargest(int k, vector<int>& nums) {
        this->k = k;
        values = nums;
    }

    int add(int val) {
        values.push_back(val);
        sort(values.begin(), values.end());      // from small to big
        return values[values.size() - k];        // k places from the end
    }
};

int main() {
    vector<int> nums = {4, 9, 2, 7};
    KthLargest scores(3, nums);
    for (int val : {5, 3, 8, 10}) cout << scores.add(val) << " ";
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

class KthLargest {
    private final int k;
    private final List<Integer> values = new ArrayList<>();

    KthLargest(int k, int[] nums) {
        this.k = k;
        for (int num : nums) values.add(num);
    }

    int add(int val) {
        values.add(val);
        Collections.sort(values);                // from small to big
        return values.get(values.size() - k);    // k places from the end
    }
}

public class Main {
    public static void main(String[] args) {
        KthLargest scores = new KthLargest(3, new int[]{4, 9, 2, 7});
        for (int val : new int[]{5, 3, 8, 10}) System.out.print(scores.add(val) + " ");
        System.out.println();
    }
}
--- Python
class KthLargest:
    def __init__(self, k, nums):
        self.k = k
        self.values = list(nums)

    def add(self, val):
        self.values.append(val)
        self.values.sort()                       # from small to big
        return self.values[-self.k]              # k places from the end


scores = KthLargest(3, [4, 9, 2, 7])
for val in [5, 3, 8, 10]:
    print(scores.add(val), end=" ")
print()
```

It prints `5 5 7 8`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `int k;`, `vector<int> values;` | the variables of the object | `add` couldn't remember anything |
| `this->k = k` | copies the input `k` into the object's own `k` | the object's `k` would have no value |
| `push_back(val)` | adds the new number | – |
| `sort(…)` | puts the numbers in order | the index would mean nothing |
| `size() - k` | k places from the end | – |

In Python, `values[-k]` counts from the end: −1 is the last place.

### Dry run: k = 3

| Call | Sorted list | Size | Index | Answer |
| --- | --- | --- | --- | --- |
| add(5) | 2, 4, 5, 7, 9 | 5 | 5 − 3 = 2 | **5** |
| add(3) | 2, 3, 4, 5, 7, 9 | 6 | 6 − 3 = 3 | **5** |
| add(8) | 2, 3, 4, 5, 7, 8, 9 | 7 | 7 − 3 = 4 | **7** |
| add(10) | 2, 3, 4, 5, 7, 8, 9, 10 | 8 | 8 − 3 = 5 | **8** |

### Time and space

Let m be the number of numbers so far.

**Time: up to O(m log m) for every `add`,** because the whole list is sorted again.

**Space: O(m).** The list keeps growing, and nothing is ever removed.

**The limitation:** in a stream, m can be in the millions. Every `add` gets slower, and needs more memory. And for k = 3, we sort a million numbers, although only three of them matter.

## 2. Better: keep only the k largest, sorted

### The idea

Look at the 2 in the example. Three numbers are already bigger than it: 9, 7 and 4. New numbers can only make it worse. So the 2 can **never** become the 3rd largest again. We can throw it away.

> [!IMPORTANT]
> Only the k largest numbers matter. A number that falls out of them never comes back.

So keep a sorted list with at most k numbers. The smallest one is at the front, and that's the kth largest of all.

```diagram
title: k = 3: add(8) to the list [5, 7, 9]
step: Put 8 at the end
array best: 5, 7, 9, 8 | on: 3
step: The left neighbour 9 is bigger: swap
array best: 5, 7, 8, 9 | on: 2
step: Four numbers are too many: remove the smallest one, 5
array best: 7, 8, 9 | hit: 0
text: The front is the 3rd largest: **7**.
```

### The steps

1. `add` puts the new number at the end of the list.
2. It slides to the left as long as its left neighbour is bigger.
3. If the list has more than k numbers, remove the first one, which is the smallest.
4. Return the first one.

The constructor calls `add` for every starting number.

### Why does it work?

The list always holds the k largest numbers so far. A new number joins, and then the smallest of the k + 1 leaves. What's left are again the k largest ones. The smallest of them has exactly k − 1 numbers above it: it's the kth largest.

### The code

```code
--- C++
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

class KthLargest {
    int k;
    vector<int> best;                            // the k largest, sorted

public:
    KthLargest(int k, vector<int>& nums) {
        this->k = k;
        for (int num : nums) add(num);
    }

    int add(int val) {
        best.push_back(val);
        int i = best.size() - 1;
        while (i > 0 && best[i - 1] > best[i]) {     // slide to the left
            swap(best[i - 1], best[i]);
            i--;
        }
        if ((int)best.size() > k) best.erase(best.begin());    // drop the smallest
        return best[0];
    }
};

int main() {
    vector<int> nums = {4, 9, 2, 7};
    KthLargest scores(3, nums);
    for (int val : {5, 3, 8, 10}) cout << scores.add(val) << " ";
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

class KthLargest {
    private final int k;
    private final List<Integer> best = new ArrayList<>();    // the k largest, sorted

    KthLargest(int k, int[] nums) {
        this.k = k;
        for (int num : nums) add(num);
    }

    int add(int val) {
        best.add(val);
        int i = best.size() - 1;
        while (i > 0 && best.get(i - 1) > best.get(i)) {    // slide to the left
            Collections.swap(best, i - 1, i);
            i--;
        }
        if (best.size() > k) best.remove(0);     // drop the smallest
        return best.get(0);
    }
}

public class Main {
    public static void main(String[] args) {
        KthLargest scores = new KthLargest(3, new int[]{4, 9, 2, 7});
        for (int val : new int[]{5, 3, 8, 10}) System.out.print(scores.add(val) + " ");
        System.out.println();
    }
}
--- Python
class KthLargest:
    def __init__(self, k, nums):
        self.k = k
        self.best = []                           # the k largest, sorted
        for num in nums:
            self.add(num)

    def add(self, val):
        best = self.best
        best.append(val)
        i = len(best) - 1
        while i > 0 and best[i - 1] > best[i]:   # slide to the left
            best[i - 1], best[i] = best[i], best[i - 1]
            i -= 1
        if len(best) > self.k:
            best.pop(0)                          # drop the smallest
        return best[0]


scores = KthLargest(3, [4, 9, 2, 7])
for val in [5, 3, 8, 10]:
    print(scores.add(val), end=" ")
print()
```

It prints `5 5 7 8`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `add(num)` in the constructor | the starting numbers follow the same rule | we'd need the same code twice |
| the `while` loop | moves the new number to its place | the front wouldn't be the smallest |
| `size() > k` | one number too many? | the list would grow forever |
| `erase(best.begin())` | removes the smallest one | – |
| `best[0]` | the smallest of the k largest | – |

### Dry run: k = 3

| Call | With the new number | Removed | best | Answer |
| --- | --- | --- | --- | --- |
| start: 4, 9, 2 | 2, 4, 9 | – | 2, 4, 9 | – |
| start: 7 | 2, 4, 7, 9 | 2 | 4, 7, 9 | – |
| add(5) | 4, 5, 7, 9 | 4 | 5, 7, 9 | **5** |
| add(3) | 3, 5, 7, 9 | 3 | 5, 7, 9 | **5** |
| add(8) | 5, 7, 8, 9 | 5 | 7, 8, 9 | **7** |
| add(10) | 7, 8, 9, 10 | 7 | 8, 9, 10 | **8** |

### Time and space

**Time: O(k) for every `add`.** The new number can slide past all k others. Removing the first number moves the others one place to the left, and that's up to k steps, too.

**Space: O(k).** The list never holds more than k + 1 numbers. It no longer matters how long the stream is.

**The limitation:** we keep all k numbers sorted. But we only ever ask for the **smallest** one of them.

## 3. Optimal: a min-heap with k numbers

### The intuition

What do we need in every `add`?

- Put a number in.
- Take out the smallest one.
- Look at the smallest one.

Those are exactly the operations of a **min-heap**. And each one takes only O(log k) steps or less.

Think of a game with a list of the best 3 players. A new player only has to beat the **weakest** player on the list. So the weakest one must be easy to find. That's why we use a **min**-heap, although we're looking for the **largest** numbers.

```diagram
title: A min-heap with the 3 largest numbers
tree heap: 4, 7, 9 | hit: 0
text: The top is the smallest of the 3 largest. So it's the 3rd largest of all the numbers.
```

### The steps

1. `add` pushes the new number into the min-heap.
2. If there are more than k numbers in it, pop the top, which is the smallest.
3. Return the top.

### The code

```code
--- C++
#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

class KthLargest {
    int k;
    priority_queue<int, vector<int>, greater<int>> heap;    // min-heap

public:
    KthLargest(int k, vector<int>& nums) {
        this->k = k;
        for (int num : nums) add(num);
    }

    int add(int val) {
        heap.push(val);
        if ((int)heap.size() > k) heap.pop();    // drop the smallest
        return heap.top();                       // the kth largest
    }
};

int main() {
    vector<int> nums = {4, 9, 2, 7};
    KthLargest scores(3, nums);
    for (int val : {5, 3, 8, 10}) cout << scores.add(val) << " ";
    cout << "\n";
    return 0;
}
--- Java
import java.util.PriorityQueue;

class KthLargest {
    private final int k;
    private final PriorityQueue<Integer> heap = new PriorityQueue<>();    // min-heap

    KthLargest(int k, int[] nums) {
        this.k = k;
        for (int num : nums) add(num);
    }

    int add(int val) {
        heap.add(val);
        if (heap.size() > k) heap.poll();        // drop the smallest
        return heap.peek();                      // the kth largest
    }
}

public class Main {
    public static void main(String[] args) {
        KthLargest scores = new KthLargest(3, new int[]{4, 9, 2, 7});
        for (int val : new int[]{5, 3, 8, 10}) System.out.print(scores.add(val) + " ");
        System.out.println();
    }
}
--- Python
import heapq


class KthLargest:
    def __init__(self, k, nums):
        self.k = k
        self.heap = []                           # min-heap
        for num in nums:
            self.add(num)

    def add(self, val):
        heapq.heappush(self.heap, val)
        if len(self.heap) > self.k:
            heapq.heappop(self.heap)             # drop the smallest
        return self.heap[0]                      # the kth largest


scores = KthLargest(3, [4, 9, 2, 7])
for val in [5, 3, 8, 10]:
    print(scores.add(val), end=" ")
print()
```

It prints `5 5 7 8`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `greater<int>` | makes it a min-heap in C++ | the biggest number would be on top, and we'd throw it away |
| `heap` is a variable of the object | it stays between the calls | every `add` would start from nothing |
| `heap.push(val)` | the new number gets its chance | – |
| `heap.size() > k` | are there k + 1 numbers? | we'd keep all the numbers |
| `heap.pop()` | the smallest one leaves | – |
| `heap.top()` | the weakest of the k largest | – |

During the constructor, `add` also returns a number. Nobody uses it there. That's fine, because it doesn't have to be the right answer yet.

### Dry run: k = 3, nums = [4, 9, 2, 7]

**Part 1: the constructor.**

```diagram
title: The starting numbers
step: 4, 9 and 2 join. Three numbers are allowed.
tree heap: 2, 9, 4 | hit: 0
step: 7 joins. Now there are four numbers.
tree heap: 2, 7, 4, 9 | on: 1 | hit: 0
step: That's one too many: take out the top, 2
tree heap: 4, 7, 9 | hit: 0
text: 4, 7 and 9 are the three largest numbers so far.
```

**Part 2: the calls of add.**

```diagram
title: Every call: push, then pop, then look at the top
step: add(5): 5 joins
tree heap: 4, 5, 9, 7 | on: 1 | hit: 0
step: Take out 4. The top is 5: return 5.
tree heap: 5, 7, 9 | hit: 0
step: add(3): 3 joins, and climbs to the top
tree heap: 3, 5, 9, 7 | on: 0
step: Take out 3 again at once. The top is 5: return 5.
tree heap: 5, 7, 9 | hit: 0
step: add(8): 8 joins
tree heap: 5, 7, 9, 8 | on: 3 | hit: 0
step: Take out 5. The top is 7: return 7.
tree heap: 7, 8, 9 | hit: 0
step: add(10): 10 joins
tree heap: 7, 8, 9, 10 | on: 3 | hit: 0
step: Take out 7. The top is 8: return 8.
tree heap: 8, 10, 9 | hit: 0
text: The answers are **5, 5, 7, 8**. Look at add(3): a number that's too small goes in and directly out again.
```

Line by line. The heap is drawn as an array, with the smallest number at index 0:

```trace
title: add(5), add(3), add(8), add(10) with k = 3
lang: cpp
int add(int val) {
    heap.push(val);
    if ((int)heap.size() > k) heap.pop();
    return heap.top();
}
===
1 | k=3 heap=[4,7,9] val=5 | add(5) starts. The heap holds the three largest so far.
2 | heap=[4,5,9,7] | Push 5.
3 | heap=[5,7,9] | 4 numbers are too many: pop the smallest, 4.
4 | | Return 5.
1 | val=3 | add(3) starts.
2 | heap=[3,5,9,7] | Push 3. It climbs to the top.
3 | heap=[5,7,9] | Pop the smallest: that's the 3 itself.
4 | | Return 5.
1 | val=8 | add(8) starts.
2 | heap=[5,7,9,8] | Push 8.
3 | heap=[7,8,9] | Pop the smallest, 5.
4 | | Return 7.
1 | val=10 | add(10) starts.
2 | heap=[7,8,9,10] | Push 10.
3 | heap=[8,10,9] | Pop the smallest, 7.
4 | | Return 8.
```

### Why does it work?

**After every `add`, the heap holds exactly the k largest numbers so far.** That's true after the first k numbers, because nothing was removed. Then, with every new number, there are k + 1 candidates, and the smallest one leaves. The k largest stay.

**Can a removed number be missing later?** No. When it left, at least k numbers were as big or bigger. These places are never given back: new numbers can only push it further down.

So the top, the smallest of the k largest, is the kth largest number.

### Time and space

**Time: O(log k) for every `add`.** One push and at most one pop, in a heap that never has more than k + 1 numbers. The constructor takes O(n log k) for n starting numbers.

**Space: O(k).** The heap stays small, even if the stream never ends.

## Compare the approaches

| Approach | Time per add | Space | What it keeps |
| --- | --- | --- | --- |
| Sort every time | O(m log m) | O(m) | all the numbers, sorted |
| Sorted list of k | O(k) | O(k) | the k largest, sorted |
| **Min-heap of k** | **O(log k)** | O(k) | the k largest, the smallest on top |

Here, m is the number of numbers so far. For k = 100,000, the sorted list can need 100,000 steps per `add`. The heap climbs and sinks through only about 17 levels.

## Edge cases

### Fewer than k numbers at the start

```diagram
title: k = 3, nums = [5, 1], then add(8)
tree heap: 1, 5, 8 | hit: 0
text: Now there are exactly 3 numbers, and nothing has to leave. The 3rd largest is **1**.
```

### The new number equals the top

With k = 2 and the heap [6, 8], `add(6)` pushes the 6, and one of the two sixes leaves. The answer is **6**. It doesn't matter which one leaves.

### k = 1

The heap holds only one number: the biggest one so far.

### Negative numbers

They work without any change. A heap only compares.

## Common mistakes

> [!MISTAKE]
> **Using a max-heap.** Its top is the biggest number. To get to the kth largest, you'd have to take out k − 1 others first, and put them back again.

> [!MISTAKE]
> **Removing a number when the size is exactly k.** Then only k − 1 numbers are left. Remove only if there are **more** than k.

> [!MISTAKE]
> **Creating the heap inside `add`.** Then the object forgets all the earlier numbers.

> [!MISTAKE]
> **Using a set.** A set keeps every number only once, but equal numbers take separate places here.

> [!MISTAKE]
> **Popping before pushing.** The new number might be the one that has to leave. Push first, then pop.

## In an interview

### How to recognise it

- "**kth largest**", "the k best", "top k": think of a heap with k values.
- The numbers come **one after the other**, so you can't sort once at the end.
- The rule: for the k **largest**, use a **min**-heap. For the k **smallest**, use a **max**-heap. The one that leaves next must be at the top.

### What to say

1. "Only the k largest numbers matter. What falls out never comes back."
2. "I keep them in a min-heap, so the weakest one is at the top."
3. "For every number: push, and pop if there are more than k."
4. "The top is the kth largest. That's O(log k) per add and O(k) space."

### Questions they may ask next

**"Can you save the push when the number is too small?"** Yes. If the heap is full and `val <= heap.top()`, return the top directly. Then `add` takes O(1) for such numbers.

**"Can the answer ever get smaller?"** No. As soon as there are k numbers, the k largest can only get bigger.

**"What if numbers can also be removed?"** Then a number that fell out could come back. You'd have to keep all the numbers, for example in a sorted tree structure.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Kth Largest Element in an Array | the same question, with all the numbers at once |
| Top K Frequent Elements | a heap with k values, ordered by frequency |
| K Closest Points to Origin | the k smallest, so a max-heap |
| Find Median from Data Stream | a stream with two heaps |

## Check yourself

```quiz
Which heap keeps the k largest numbers?
+ A min-heap: the weakest one is at the top, and leaves first
- A max-heap: the biggest one is at the top
> The number that has to leave must be easy to find.
```

```quiz
k = 2, and the heap holds [5, 9]. What does add(7) return?
- 5
+ 7
- 9
> 5, 7 and 9: the smallest one, 5, leaves. The top is 7.
```

```quiz
And what does add(1) return after that?
- 1
+ 7
- 9
> 1 goes in and directly out again. The heap is still [7, 9].
```

```quiz
A stream has had a million numbers, and k is 10. How many numbers does the heap hold?
+ 10
- 1,000
- 1,000,000
> Everything below the 10 largest has been thrown away.
```

```quiz
Why may we forget a number that left the heap?
- Because it was negative
+ Because k numbers are already at least as big, and that never changes
- Because it's stored in nums
> New numbers can only push it further down.
```
