## Understand the problem

Numbers come in one after the other. At any time, somebody may ask: what's the **median** of all the numbers so far?

The median is the number **in the middle**, when all the numbers are sorted:

- If the number of values is **odd**, there's exactly one in the middle.
- If it's **even**, there are two in the middle. The median is their average: add them, and divide by 2.

Write a class `MedianFinder` with two operations:

- `addNum(num)` adds a number.
- `findMedian()` returns the median of all the numbers so far.

### Example 1

```diagram
title: The numbers 6, 1, 9, 4, 7 come in
step: add 6
array sorted: 6 | hit: 0
text: One number. The median is **6**.
step: add 1
array sorted: 1, 6 | hit: 0, 1
text: Two in the middle: (1 + 6) / 2 = **3.5**.
step: add 9
array sorted: 1, 6, 9 | hit: 1
text: The median is **6**.
step: add 4
array sorted: 1, 4, 6, 9 | hit: 1, 2
text: (4 + 6) / 2 = **5**.
step: add 7
array sorted: 1, 4, 6, 7, 9 | hit: 2
text: The median is **6**.
```

### Example 2

```diagram
title: The numbers 2, 2, 100 come in
array sorted: 2, 2, 100 | hit: 1
text: The median is **2**. The average of all three numbers would be about 34.7. The median isn't the average: one huge number doesn't change it much.
```

### Special inputs to keep in mind

- **Only one number:** it's the median.
- **Equal numbers** all count, like the two 2's above.
- **Negative numbers** are allowed.
- **The result can be a fraction,** like 3.5. So `findMedian` returns a `double`.
- `findMedian` is only called after at least one number came in.

## What you need to know first

### The two middle indices

In a sorted array with n numbers, the middle is at these indices (with whole-number division):

`(n - 1) / 2` and `n / 2`

```diagram
title: The middle for n = 5 and n = 4
array n = 5: 1, 4, 6, 7, 9 | hit: 2
text: (5 − 1) / 2 = 2 and 5 / 2 = 2. Both are the same index.
array n = 4: 1, 4, 6, 9 | hit: 1, 2
text: (4 − 1) / 2 = 1 and 4 / 2 = 2. These are the two middle ones.
```

So one formula works for both cases: add both numbers, and divide by 2. For n = 5, that's (6 + 6) / 2 = 6.

### Whole-number division loses the half

In C++ and Java, `(1 + 6) / 2` is 3, and not 3.5, because both sides are whole numbers. With `2.0`, the result keeps its fraction: `(1 + 6) / 2.0` is 3.5. In Python, `/` always gives the exact result.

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

## 1. Brute force: sort for every question

### The idea

Store the numbers in a list, as they come in. When somebody asks for the median, sort the list, and look at the middle.

### The steps

1. `addNum`: append the number to the list.
2. `findMedian`: sort the list. Return the average of the numbers at `(n - 1) / 2` and `n / 2`.

### Why does it work?

It's exactly the definition of the median: sort, and take the middle.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

class MedianFinder {
    vector<int> nums;

public:
    void addNum(int num) {
        nums.push_back(num);
    }

    double findMedian() {
        sort(nums.begin(), nums.end());
        int n = nums.size();
        return (nums[(n - 1) / 2] + nums[n / 2]) / 2.0;    // the middle
    }
};

int main() {
    MedianFinder finder;
    for (int num : {6, 1, 9, 4, 7}) {
        finder.addNum(num);
        cout << finder.findMedian() << " ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

class MedianFinder {
    private List<Integer> nums = new ArrayList<>();

    void addNum(int num) {
        nums.add(num);
    }

    double findMedian() {
        Collections.sort(nums);
        int n = nums.size();
        return (nums.get((n - 1) / 2) + nums.get(n / 2)) / 2.0;    // the middle
    }
}

public class Main {
    public static void main(String[] args) {
        MedianFinder finder = new MedianFinder();
        for (int num : new int[]{6, 1, 9, 4, 7}) {
            finder.addNum(num);
            System.out.print(finder.findMedian() + " ");
        }
        System.out.println();
    }
}
--- Python
class MedianFinder:
    def __init__(self):
        self.nums = []

    def add_num(self, num):
        self.nums.append(num)

    def find_median(self):
        self.nums.sort()
        n = len(self.nums)
        return (self.nums[(n - 1) // 2] + self.nums[n // 2]) / 2    # the middle


finder = MedianFinder()
for num in [6, 1, 9, 4, 7]:
    finder.add_num(num)
    print(finder.find_median(), end=" ")
print()
```

It prints `6 3.5 6 5 6`. Java and Python write the whole numbers as `6.0` and `5.0`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `nums` | a field of the class: it keeps its numbers between the calls | all the numbers would be forgotten |
| `sort(…)` | brings the numbers in order | the number in the middle would be a random one |
| `(n - 1) / 2` and `n / 2` | the middle, for odd and even n | one of the two cases would be wrong |
| `/ 2.0` | keeps the half | 3.5 would become 3 |

### Dry run

| Call | The list after it | Middle indices | Median |
| --- | --- | --- | --- |
| add 6, ask | 6 | 0, 0 | 6 |
| add 1, ask | 1, 6 | 0, 1 | 3.5 |
| add 9, ask | 1, 6, 9 | 1, 1 | 6 |
| add 4, ask | 1, 4, 6, 9 | 1, 2 | 5 |
| add 7, ask | 1, 4, 6, 7, 9 | 2, 2 | 6 |

### Time and space

Let n be the number of values so far.

**Time:** `addNum` takes O(1). `findMedian` takes **O(n log n)**, because it sorts.

**Space: O(n)** for the list.

**The limitation:** only one new number came in, but we sort everything again.

## 2. Better: keep the list sorted

### The idea

If the list is already sorted, a new number only has to go to its right place. **Binary search** finds this place quickly: it looks at the middle, and throws away half of the list in every step.

```diagram
title: Adding 4 to 1, 6, 9
step: Binary search: 4 belongs to the index 1
array nums: 1, 6, 9 | at: place=1
step: 6 and 9 move one place to the right, to make room
array nums: 1, _, 6, 9 | on: 2, 3 | off: 1
step: Write 4 into the gap
array nums: 1, 4, 6, 9 | hit: 1
```

### The steps

1. `addNum`: find the place with binary search, and insert the number there.
2. `findMedian`: the list is sorted, so return the average of the two middle numbers.

### Why does it work?

Before the insertion, the list is sorted. The number goes exactly between the smaller and the bigger ones. So the list is sorted afterwards, too.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

class MedianFinder {
    vector<int> nums;                            // always sorted

public:
    void addNum(int num) {
        auto place = lower_bound(nums.begin(), nums.end(), num);
        nums.insert(place, num);                 // the rest moves to the right
    }

    double findMedian() {
        int n = nums.size();
        return (nums[(n - 1) / 2] + nums[n / 2]) / 2.0;
    }
};

int main() {
    MedianFinder finder;
    for (int num : {6, 1, 9, 4, 7}) {
        finder.addNum(num);
        cout << finder.findMedian() << " ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

class MedianFinder {
    private List<Integer> nums = new ArrayList<>();    // always sorted

    void addNum(int num) {
        int place = Collections.binarySearch(nums, num);
        if (place < 0) place = -place - 1;       // not found: where it belongs
        nums.add(place, num);                    // the rest moves to the right
    }

    double findMedian() {
        int n = nums.size();
        return (nums.get((n - 1) / 2) + nums.get(n / 2)) / 2.0;
    }
}

public class Main {
    public static void main(String[] args) {
        MedianFinder finder = new MedianFinder();
        for (int num : new int[]{6, 1, 9, 4, 7}) {
            finder.addNum(num);
            System.out.print(finder.findMedian() + " ");
        }
        System.out.println();
    }
}
--- Python
import bisect


class MedianFinder:
    def __init__(self):
        self.nums = []                           # always sorted

    def add_num(self, num):
        bisect.insort(self.nums, num)            # finds the place and inserts

    def find_median(self):
        n = len(self.nums)
        return (self.nums[(n - 1) // 2] + self.nums[n // 2]) / 2


finder = MedianFinder()
for num in [6, 1, 9, 4, 7]:
    finder.add_num(num)
    print(finder.find_median(), end=" ")
print()
```

It prints `6 3.5 6 5 6`. Java and Python write the whole numbers as `6.0` and `5.0`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `lower_bound(…)` | C++: the first place whose value is at least `num` | – |
| `nums.insert(place, num)` | moves the rest, and writes the number | the list wouldn't be sorted |
| `-place - 1` | Java: for a new number, `binarySearch` returns a negative code for its place | a negative index: a crash |
| `bisect.insort` | Python: both steps in one | – |

### Dry run

| Call | Place | The list after it | Numbers that moved | Median |
| --- | --- | --- | --- | --- |
| add 6 | 0 | 6 | 0 | 6 |
| add 1 | 0 | 1, 6 | 1 | 3.5 |
| add 9 | 2 | 1, 6, 9 | 0 | 6 |
| add 4 | 1 | 1, 4, 6, 9 | 2 | 5 |
| add 7 | 3 | 1, 4, 6, 7, 9 | 1 | 6 |

### Time and space

**Time:** `addNum` takes **O(n)**. The binary search is fast, O(log n). But after that, up to n numbers have to move. `findMedian` takes O(1).

**Space: O(n)** for the list.

**The limitation:** we keep **everything** in order. But the median only needs the middle. It doesn't matter how the small numbers are ordered among each other.

## 3. Optimal: two heaps

### The intuition

Cut the sorted numbers into two halves: the **smaller half** and the **bigger half**.

```diagram
title: 1, 4, 6, 7, 9 in two halves
array sorted: 1, 4, 6, 7, 9 | on: 0, 1, 2 | hit: 3, 4
text: The smaller half is blue, and the bigger half is green. If the count is odd, the smaller half gets one more.
```

The middle is always at the cut. So we only need two numbers:

- the **biggest** number of the smaller half (here: 6)
- the **smallest** number of the bigger half (here: 7)

Now, what gives us the biggest number of a group quickly? A **max-heap**. And the smallest? A **min-heap**. So every half gets its own heap:

```diagram
title: One heap for every half
tree small (max-heap): 6, 1, 4 | hit: 0
tree large (min-heap): 7, 9 | hit: 0
text: Both tops are right at the cut. There's one number more in `small`, so its top is the median: **6**.
```

Two rules must always be true:

> [!IMPORTANT]
> 1. **Order:** every number in `small` is at most as big as every number in `large`.
> 2. **Size:** both heaps have the same size, or `small` has exactly one more.

Then the median is easy:

- **`small` has one more:** the median is its top.
- **The sizes are equal:** it's the average of both tops.

### How do we add a number?

We don't know yet which half it belongs to. This trick always works, without any comparison of our own:

1. Push the number into `small`.
2. Move the **top** of `small` to `large`. That's the biggest of the smaller half. Now the order is right.
3. If `large` has more numbers than `small`, move the top of `large` back to `small`. Now the sizes are right, too.

```diagram
title: Adding 9 when small = [1] and large = [6]
step: Push 9 into small. The order is broken: 9 is bigger than the 6 in large.
tree small: 9, 1 | on: 0
tree large: 6
step: Move the top of small, 9, to large. The order is right again.
tree small: 1
tree large: 6, 9 | on: 1
step: large has more numbers. So move its top, 6, back to small.
tree small: 6, 1 | on: 0
tree large: 9
text: Both rules are true: 2 numbers and 1 number, and everything in small is at most 9.
```

### The steps

1. `addNum`: the three steps from above.
2. `findMedian`: if `small` is bigger, return its top. Otherwise, return the average of both tops.

### The code

```code
--- C++
#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

class MedianFinder {
    priority_queue<int> small;                               // max-heap
    priority_queue<int, vector<int>, greater<int>> large;    // min-heap

public:
    void addNum(int num) {
        small.push(num);
        large.push(small.top());                 // the biggest small one moves
        small.pop();
        if (large.size() > small.size()) {       // small must not be shorter
            small.push(large.top());
            large.pop();
        }
    }

    double findMedian() {
        if (small.size() > large.size()) return small.top();
        return (small.top() + large.top()) / 2.0;
    }
};

int main() {
    MedianFinder finder;
    for (int num : {6, 1, 9, 4, 7}) {
        finder.addNum(num);
        cout << finder.findMedian() << " ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.Collections;
import java.util.PriorityQueue;

class MedianFinder {
    private PriorityQueue<Integer> small =       // max-heap
        new PriorityQueue<>(Collections.reverseOrder());
    private PriorityQueue<Integer> large =       // min-heap
        new PriorityQueue<>();

    void addNum(int num) {
        small.add(num);
        large.add(small.poll());                 // the biggest small one moves
        if (large.size() > small.size()) {       // small must not be shorter
            small.add(large.poll());
        }
    }

    double findMedian() {
        if (small.size() > large.size()) return small.peek();
        return (small.peek() + large.peek()) / 2.0;
    }
}

public class Main {
    public static void main(String[] args) {
        MedianFinder finder = new MedianFinder();
        for (int num : new int[]{6, 1, 9, 4, 7}) {
            finder.addNum(num);
            System.out.print(finder.findMedian() + " ");
        }
        System.out.println();
    }
}
--- Python
import heapq


class MedianFinder:
    def __init__(self):
        self.small = []                          # max-heap, with minus signs
        self.large = []                          # min-heap

    def add_num(self, num):
        heapq.heappush(self.small, -num)
        biggest = -heapq.heappop(self.small)
        heapq.heappush(self.large, biggest)      # the biggest small one moves
        if len(self.large) > len(self.small):    # small must not be shorter
            heapq.heappush(self.small, -heapq.heappop(self.large))

    def find_median(self):
        if len(self.small) > len(self.large):
            return float(-self.small[0])
        return (-self.small[0] + self.large[0]) / 2


finder = MedianFinder()
for num in [6, 1, 9, 4, 7]:
    finder.add_num(num)
    print(finder.find_median(), end=" ")
print()
```

It prints `6 3.5 6 5 6`. Java and Python write the whole numbers as `6.0` and `5.0`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `small` is a max-heap | its top is the biggest of the smaller half | the top would be the smallest number of all |
| `large` is a min-heap | its top is the smallest of the bigger half | the top would be the biggest number of all |
| `large.push(small.top())` | brings the order back | a big number could stay in `small` |
| `large.size() > small.size()` | keeps the sizes balanced | the cut wouldn't be in the middle |
| `return small.top()` | odd count: one number in the middle | – |
| `/ 2.0` | even count: the exact average | 3.5 would become 3 |

### Dry run: 6, 1, 9, 4, 7

| Number | After push and move | Is `large` longer? | `small` | `large` | Median |
| --- | --- | --- | --- | --- | --- |
| 6 | small: – / large: 6 | yes: 6 goes back | **6** | – | 6 |
| 1 | small: 1 / large: 6 | no | **1** | **6** | 3.5 |
| 9 | small: 1 / large: 6, 9 | yes: 6 goes back | **6**, 1 | 9 | 6 |
| 4 | small: 4, 1 / large: 6, 9 | no | **4**, 1 | **6**, 9 | 5 |
| 7 | small: 4, 1 / large: 6, 7, 9 | yes: 6 goes back | **6**, 4, 1 | 7, 9 | 6 |

And as pictures, after every number. The green tops make the median:

```diagram
title: Both heaps after every number
step: After 6: the median is 6
tree small: 6 | hit: 0
step: After 1: the median is (1 + 6) / 2 = 3.5
tree small: 1 | hit: 0
tree large: 6 | hit: 0
step: After 9: the median is 6
tree small: 6, 1 | hit: 0
tree large: 9
step: After 4: the median is (4 + 6) / 2 = 5
tree small: 4, 1 | hit: 0
tree large: 6, 9 | hit: 0
step: After 7: the median is 6
tree small: 6, 1, 4 | hit: 0
tree large: 7, 9
```

Line by line. The first number in every list is the top of the heap:

```trace
title: addNum for 6, 1, 9, 4, 7
lang: cpp
void addNum(int num) {
    small.push(num);
    large.push(small.top());
    small.pop();
    if (large.size() > small.size()) {
        small.push(large.top());
        large.pop();
    }
}
===
1 | num=6 small=[] large=[] | The first number: 6.
2 | small=[6] | Push it into small.
4 | small=[] large=[6] | The top of small moves to large.
5 | | large has 1, small has 0: that's not allowed.
7 | small=[6] large=[] | 6 goes back. The median is 6.
1 | num=1 | The next number: 1.
2 | small=[6,1] | Push it into small. The 6 stays at the top.
4 | small=[1] large=[6] | The top, 6, moves to large.
5 | | Both have 1 number: fine. The median is (1 + 6) / 2 = 3.5.
1 | num=9 | The next number: 9.
2 | small=[9,1] | 9 is the new top. It's too big for this half.
4 | small=[1] large=[6,9] | So it moves to large right away.
5 | | large has 2, small has 1: one has to go back.
7 | small=[6,1] large=[9] | The smallest of large, 6, goes back. The median is 6.
1 | num=4 | The next number: 4.
2 | small=[6,4,1] | Push it into small.
4 | small=[4,1] large=[6,9] | The top, 6, moves to large.
5 | | Both have 2 numbers. The median is (4 + 6) / 2 = 5.
1 | num=7 | The last number: 7.
2 | small=[7,4,1] | 7 is the new top.
4 | small=[4,1] large=[6,7,9] | It moves to large.
5 | | large has 3, small has 2: one has to go back.
7 | small=[6,4,1] large=[7,9] | 6 goes back. The median is 6.
```

### Why does it work?

**The order stays right.** After the push, the top of `small` is the biggest of the smaller half and the new number. We move exactly this one. So everything that stays in `small` is at most as big as the one that moved. And the old numbers in `large` were at least as big as the old numbers in `small` before. If a number goes back, it's the smallest of `large`, so it still fits under the rest.

**The sizes stay right.** Step 1 and 2 together make `large` one longer. If the sizes were equal before, `large` is one longer now, and one number goes back: `small` has one more. If `small` had one more before, both are equal now.

**Then the tops are the middle.** If both halves have the same size, the cut is exactly in the middle, and the two tops are right beside it. If `small` has one more, its top is the number in the middle.

### Time and space

**Time:** `addNum` takes **O(log n)**. It has at most 3 pushes and 2 pops, and each of them takes O(log n). `findMedian` takes **O(1)**: it only looks at the tops.

For 1,000,000 numbers, one `addNum` needs about 5 · 20 = 100 steps. In the sorted list, up to 1,000,000 numbers have to move.

**Space: O(n)**, because every number is in one of the heaps.

## Compare the approaches

| Approach | addNum | findMedian | Space |
| --- | --- | --- | --- |
| Sort for every question | O(1) | O(n log n) | O(n) |
| Keep the list sorted | O(n) | O(1) | O(n) |
| **Two heaps** | **O(log n)** | **O(1)** | O(n) |

The first one is fine if somebody asks only once, at the very end. If questions and numbers come mixed, two heaps are the best choice.

## Edge cases

### Only one number

`add 5`: it goes to `large`, and back to `small`. `small` has one more, so the median is **5**. We never look at the empty `large`.

### Equal numbers

```diagram
title: 2, 2, 2 and 2
tree small: 2, 2 | hit: 0
tree large: 2, 2 | hit: 0
text: "At most as big" also allows equal numbers on both sides. The median is (2 + 2) / 2 = **2**.
```

### Numbers that only grow

With 1, 2, 3, 4, 5, every new number goes to `large`, and from time to time the smallest one goes back. The result: `small` has 3, 2, 1 and `large` has 4, 5. The median is **3**.

### Negative numbers

−3 and −8: `small` has −8 and `large` has −3. The median is (−8 − 3) / 2 = **−5.5**.

### Very big numbers

In this problem, the numbers are between −100,000 and 100,000. If they could be close to the limit of an `int`, the sum of two tops could overflow. Then write `small.top() / 2.0 + large.top() / 2.0`.

## Common mistakes

> [!MISTAKE]
> **Swapping the two kinds of heaps.** The smaller half needs a max-heap, because we want its **biggest** number. With the wrong kinds, the tops are the outer ends, and not the middle.

> [!MISTAKE]
> **Only checking the sizes.** If a new number just goes to the shorter heap, a 9 can end up in the smaller half. It has to pass through the other heap.

> [!MISTAKE]
> **Dividing by 2 instead of 2.0** in C++ and Java. The half gets lost.

> [!MISTAKE]
> **Mixing up the longer heap.** If `small` may have one more in `addNum`, then `findMedian` must return the top of `small`, and not of `large`.

> [!MISTAKE]
> **Forgetting a minus sign in Python.** Numbers in `small` are stored negative. They need the minus when they go in, and again when they come out.

## In an interview

### How to recognise it

- "Median" together with "stream" or "numbers come in one by one".
- You need the middle again and again, but never the complete order.
- In general: you need the biggest of one group **and** the smallest of another group. Two heaps!

### What to say

1. "The median only depends on the middle. So I split the numbers into a smaller and a bigger half."
2. "A max-heap gives me the top of the smaller half, and a min-heap the bottom of the bigger half."
3. "A new number goes through `small` to `large`, and then I balance the sizes."
4. "Adding takes O(log n), and the median O(1)."

### Questions they may ask next

**"What if all the numbers are between 0 and 100?"** Then count how often each number appears, in an array with 101 places. To find the median, walk through the counts until half of the numbers are behind you. Adding is O(1), and the walk has at most 101 steps.

**"What if 99% of the numbers are between 0 and 100?"** Use the same array, and also count how many numbers are below 0 and above 100. The median is almost surely inside the range, so the few others don't have to be sorted.

**"What if old numbers have to leave again?"** That's the problem Sliding Window Median. A heap can't delete a number in the middle, so you mark it as deleted, and remove it when it gets to the top.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Sliding Window Median | two heaps, and numbers that leave |
| Kth Largest Element in a Stream | a heap that keeps the right number at its top |
| IPO | two heaps with different jobs |
| Median of Two Sorted Arrays | the median as a cut between two halves |

## Check yourself

```quiz
What's the median of 8, 3, 5 and 10?
- 5
+ 6.5
- 8
> Sorted: 3, 5, 8, 10. (5 + 8) / 2 = 6.5.
```

```quiz
Which heap do we use for the smaller half?
+ A max-heap
- A min-heap
> We need its biggest number, the one at the cut.
```

```quiz
There are 7 numbers so far. How many are in small and in large?
- 3 and 4
+ 4 and 3
- 7 and 0
> small may have one more.
```

```quiz
small = [4, 1] and large = [6, 9]. We add 2. What's the new median?
- 2
+ 4
- 6
> Sorted: 1, 2, 4, 6, 9. The middle is 4.
```

```quiz
Why does a new number go through small first, even if it's big?
- Because small is always empty
+ The top of small then moves on, so the biggest one always ends up on the right side
- Because it's faster
> If the new number is too big for small, it's the top, and moves to large right away.
```
