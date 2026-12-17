## Understand the problem

You get an array of numbers, in any order, and a number `k`. Find the **kth largest** number.

Imagine the numbers sorted from big to small. The 1st largest is at the front, the 2nd largest comes next, and so on. Equal numbers take separate places.

**Input:** `nums`, an array with n numbers, and `k`, between 1 and n.

**Output:** the kth largest number.

### Example 1

```diagram
title: nums = [5, 2, 9, 4, 7, 1], k = 2
array nums: 5, 2, 9, 4, 7, 1 | hit: 4
arrow: imagine them sorted from big to small
array sorted: 9, 7, 5, 4, 2, 1 | hit: 1 | under: 1st, 2nd, 3rd, 4th, 5th, 6th
text: The 2nd largest is **7**.
```

### Example 2: equal numbers

```diagram
title: nums = [3, 8, 8, 6], k = 2
array sorted: 8, 8, 6, 3 | hit: 1 | under: 1st, 2nd, 3rd, 4th
text: The two eights take the places 1 and 2. So the 2nd largest is **8**, and not 6.
```

### Special inputs to keep in mind

- **k = 1** asks for the biggest number, **k = n** for the smallest one.
- **Equal numbers** aren't skipped.
- **Negative numbers** are allowed.

## What you need to know first

### From "kth largest" to an index

Programs usually sort from small to big. Then the biggest number is at the last index, `n − 1`. The 2nd largest is at `n − 2`. So the kth largest is at the index `n − k`.

```diagram
title: n = 6, k = 2
array sorted: 1, 2, 4, 5, 7, 9 | hit: 4 | under: 0, 1, 2, 3, 4, 5
text: 6 − 2 = 4. At the index 4, there's the 7.
```

Remember this index. We'll need it in two of the three solutions.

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

## 1. Brute force: sort everything

### The idea

Sort the numbers from small to big, and read the number at the index `n − k`.

### The steps

1. Sort `nums`.
2. Return the number at the index `n − k`.

### Why does it work?

After sorting, exactly k − 1 places are to the right of the index n − k. So k − 1 numbers come before it in the ranking, and it's the kth largest.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int findKthLargest(vector<int> nums, int k) {
    sort(nums.begin(), nums.end());      // from small to big
    return nums[nums.size() - k];
}

int main() {
    cout << findKthLargest({5, 2, 9, 4, 7, 1}, 2) << "\n";
    cout << findKthLargest({3, 8, 8, 6}, 2) << "\n";
    return 0;
}
--- Java
import java.util.Arrays;

public class Main {
    static int findKthLargest(int[] nums, int k) {
        int[] sorted = nums.clone();
        Arrays.sort(sorted);                 // from small to big
        return sorted[sorted.length - k];
    }

    public static void main(String[] args) {
        System.out.println(findKthLargest(new int[]{5, 2, 9, 4, 7, 1}, 2));
        System.out.println(findKthLargest(new int[]{3, 8, 8, 6}, 2));
    }
}
--- Python
def find_kth_largest(nums, k):
    numbers = sorted(nums)               # from small to big
    return numbers[len(numbers) - k]


print(find_kth_largest([5, 2, 9, 4, 7, 1], 2))
print(find_kth_largest([3, 8, 8, 6], 2))
```

It prints `7` and `8`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| a copy of `nums` | the original array stays as it was | the caller's array would be changed |
| `sort(…)` | puts the numbers in order | the index would mean nothing |
| `size() - k` | k places from the end | – |

### Dry run: nums = [5, 2, 9, 4, 7, 1], k = 2

| Step | What happens |
| --- | --- |
| sort | [1, 2, 4, 5, 7, 9] |
| index | 6 − 2 = 4 |
| read | the number at the index 4 is **7** |

### Time and space

Let n be the number of numbers.

**Time: O(n log n)** for sorting.

**Space: O(n)** for the copy.

**The limitation:** we find out the place of **every** number. But we only want to know one.

## 2. Better: a min-heap with k numbers

### The idea

Go through the numbers once, and keep only the k largest so far in a min-heap. The smallest of them is at the top. If there are more than k, the top leaves.

At the end, the heap holds the k largest numbers. The top is the smallest of them, and that's the kth largest.

Why a **min**-heap for the **largest** numbers? Because the number that has to leave next is the smallest one, and it must be easy to find.

### The steps

1. Create an empty min-heap.
2. For every number: push it. If there are more than k numbers in the heap, pop the smallest.
3. Return the top.

### Why does it work?

If a number leaves the heap, k other numbers are at least as big. So it can't be one of the k largest, and we can forget it. What stays at the end are exactly the k largest.

### The code

```code
--- C++
#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int findKthLargest(const vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> heap;    // min-heap
    for (int num : nums) {
        heap.push(num);
        if ((int)heap.size() > k) heap.pop();    // drop the smallest
    }
    return heap.top();                           // the smallest of the k largest
}

int main() {
    cout << findKthLargest({5, 2, 9, 4, 7, 1}, 2) << "\n";
    cout << findKthLargest({3, 8, 8, 6}, 2) << "\n";
    return 0;
}
--- Java
import java.util.PriorityQueue;

public class Main {
    static int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();    // min-heap
        for (int num : nums) {
            heap.add(num);
            if (heap.size() > k) heap.poll();        // drop the smallest
        }
        return heap.peek();                          // the smallest of the k largest
    }

    public static void main(String[] args) {
        System.out.println(findKthLargest(new int[]{5, 2, 9, 4, 7, 1}, 2));
        System.out.println(findKthLargest(new int[]{3, 8, 8, 6}, 2));
    }
}
--- Python
import heapq


def find_kth_largest(nums, k):
    heap = []                                    # min-heap
    for num in nums:
        heapq.heappush(heap, num)
        if len(heap) > k:
            heapq.heappop(heap)                  # drop the smallest
    return heap[0]                               # the smallest of the k largest


print(find_kth_largest([5, 2, 9, 4, 7, 1], 2))
print(find_kth_largest([3, 8, 8, 6], 2))
```

It prints `7` and `8`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `greater<int>` | makes it a min-heap in C++ | the biggest numbers would be thrown away |
| `heap.push(num)` | every number gets its chance | – |
| `heap.size() > k` | one too many? | the heap would hold all the numbers |
| `heap.pop()` | the smallest one leaves | – |
| `heap.top()` | the smallest of the k largest | – |

### Dry run: nums = [5, 2, 9, 4, 7, 1], k = 2

```diagram
title: The heap after every number
step: 5 and 2 join. Two numbers are allowed.
tree heap: 2, 5 | hit: 0
step: 9 joins. That's one too many, so the smallest one, 2, leaves.
tree heap: 5, 9 | hit: 0
step: 4 joins, and is the smallest itself. It leaves again.
tree heap: 5, 9 | hit: 0
step: 7 joins. 5 leaves.
tree heap: 7, 9 | hit: 0
step: 1 joins, and leaves again.
tree heap: 7, 9 | hit: 0
text: The top is the 2nd largest: **7**.
```

| num | After the push | Leaves | Heap (sorted) |
| --- | --- | --- | --- |
| 5 | 5 | – | 5 |
| 2 | 2, 5 | – | 2, 5 |
| 9 | 2, 5, 9 | 2 | 5, 9 |
| 4 | 4, 5, 9 | 4 | 5, 9 |
| 7 | 5, 7, 9 | 5 | 7, 9 |
| 1 | 1, 7, 9 | 1 | **7**, 9 |

### Time and space

**Time: O(n log k).** Every number is pushed once and popped at most once. The heap never has more than k + 1 numbers.

**Space: O(k)** for the heap.

**The limitation:** this is great for a small k. But for k = n / 2, it's as slow as sorting. The heap still does more than we need: it knows the k largest, but we only want **one** of them.

## 3. Optimal: quickselect

### The intuition

Think of 100 students in a hall. You're looking for the 10th tallest one. Pick any student, and say: "Everyone who's smaller goes to the left, everyone who's taller goes to the right."

Now count the students on the right. If there are 30, then the 10th tallest must be **on the right**. The whole left side can go home. You continue only with those 30.

That's **quickselect**:

1. Pick a number, the **pivot**.
2. Move the smaller numbers to the left of it, and the bigger ones to the right.
3. Look in which part our index is. Throw the other parts away, and repeat.

We never sort a part completely. We only find out where our number **isn't**.

### The target index

We're looking for the number that would be at the index `n − k` after sorting. We call this index `target`. In the example, it's 6 − 2 = 4.

### Partition: three zones

How do we move the numbers without a second array? We walk through the range with the index `i`, and use two borders, `less` and `more`:

```diagram
title: In the middle of the work, with the pivot 5
array nums: 2, 1, 5, 4, 7, 9 | off: 0, 1 | on: 2 | hit: 3 | at: less=2 i=3 more=4 | under: smaller, smaller, equal, unknown, unknown, bigger
text: Before less, all the numbers are smaller than the pivot. From less up to i − 1, they're equal to it. After more, they're bigger. Between i and more, we don't know yet.
```

The number at `i` decides what happens:

| nums[i] is… | What do we do? | Why? |
| --- | --- | --- |
| smaller than the pivot | swap it with `nums[less]`, then `less++` and `i++` | it belongs to the left zone |
| bigger than the pivot | swap it with `nums[more]`, then `more--` | it belongs to the right zone |
| equal | `i++` | it's already in the middle |

> [!IMPORTANT]
> In the case "bigger", `i` doesn't move. The number that comes from `more` is still **unknown**. We have to look at it first.

When `i` has passed `more`, nothing is unknown any more. The pivot values are now at the indices from `less` to `more`. And that's exactly where they would be after sorting!

### Three cases after the partition

| Where's target? | What does it mean? | What next? |
| --- | --- | --- |
| left of `less` | the answer is one of the smaller numbers | `hi = less - 1` |
| right of `more` | the answer is one of the bigger numbers | `lo = more + 1` |
| between them | the pivot itself is the answer | return it |

### Why a random pivot?

If the pivot is in the middle, half of the numbers fall away. If it's the smallest or the biggest number, only one falls away. Always taking the first number would be bad for a sorted array: every round would remove only one number. With a **random** pivot, no special input can always be bad.

### The steps

1. `target = n - k`, `lo = 0`, `hi = n - 1`.
2. Repeat:
   - Pick a random pivot between `lo` and `hi`.
   - Partition the range into smaller, equal, bigger.
   - If `target` is in the left zone, continue there. If it's in the right zone, continue there. Otherwise, return the pivot.

### The code

```code
--- C++
#include <cstdlib>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

int findKthLargest(vector<int> nums, int k) {
    int target = nums.size() - k;                  // the index after sorting
    int lo = 0, hi = nums.size() - 1;
    while (true) {
        int pivot = nums[lo + rand() % (hi - lo + 1)];
        int less = lo, i = lo, more = hi;
        while (i <= more) {
            if (nums[i] < pivot) {                 // to the left zone
                swap(nums[less], nums[i]);
                less++;
                i++;
            } else if (nums[i] > pivot) {          // to the right zone
                swap(nums[i], nums[more]);
                more--;
            } else {
                i++;                               // equal: stays in the middle
            }
        }
        if (target < less) hi = less - 1;          // go on with the smaller ones
        else if (target > more) lo = more + 1;     // go on with the bigger ones
        else return pivot;
    }
}

int main() {
    cout << findKthLargest({5, 2, 9, 4, 7, 1}, 2) << "\n";
    cout << findKthLargest({3, 8, 8, 6}, 2) << "\n";
    return 0;
}
--- Java
import java.util.Random;

public class Main {
    static void swap(int[] nums, int a, int b) {
        int temp = nums[a];
        nums[a] = nums[b];
        nums[b] = temp;
    }

    static int findKthLargest(int[] input, int k) {
        int[] nums = input.clone();                    // work on a copy
        Random random = new Random();
        int target = nums.length - k;                  // the index after sorting
        int lo = 0, hi = nums.length - 1;
        while (true) {
            int pivot = nums[lo + random.nextInt(hi - lo + 1)];
            int less = lo, i = lo, more = hi;
            while (i <= more) {
                if (nums[i] < pivot) {                 // to the left zone
                    swap(nums, less, i);
                    less++;
                    i++;
                } else if (nums[i] > pivot) {          // to the right zone
                    swap(nums, i, more);
                    more--;
                } else {
                    i++;                               // equal: stays in the middle
                }
            }
            if (target < less) hi = less - 1;          // go on with the smaller ones
            else if (target > more) lo = more + 1;     // go on with the bigger ones
            else return pivot;
        }
    }

    public static void main(String[] args) {
        System.out.println(findKthLargest(new int[]{5, 2, 9, 4, 7, 1}, 2));
        System.out.println(findKthLargest(new int[]{3, 8, 8, 6}, 2));
    }
}
--- Python
import random


def find_kth_largest(nums, k):
    nums = nums[:]                                 # work on a copy
    target = len(nums) - k                         # the index after sorting
    lo, hi = 0, len(nums) - 1
    while True:
        pivot = nums[random.randint(lo, hi)]
        less, i, more = lo, lo, hi
        while i <= more:
            if nums[i] < pivot:                    # to the left zone
                nums[less], nums[i] = nums[i], nums[less]
                less += 1
                i += 1
            elif nums[i] > pivot:                  # to the right zone
                nums[i], nums[more] = nums[more], nums[i]
                more -= 1
            else:
                i += 1                             # equal: stays in the middle
        if target < less:
            hi = less - 1                          # go on with the smaller ones
        elif target > more:
            lo = more + 1                          # go on with the bigger ones
        else:
            return pivot


print(find_kth_largest([5, 2, 9, 4, 7, 1], 2))
print(find_kth_largest([3, 8, 8, 6], 2))
```

It prints `7` and `8`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `target = size - k` | the index of the answer after sorting | – |
| `lo`, `hi` | the range where the answer can still be | – |
| `lo + rand() % (hi - lo + 1)` | a random index between `lo` and `hi` | a sorted array could become very slow |
| `i <= more` | there are still unknown numbers | with `<`, the last one wouldn't be checked |
| `less++`, `i++` | the left zone grows | – |
| `more--` without `i++` | the right zone grows, and the new number must be checked | a number could stay in the wrong zone |
| `else return pivot` | target is in the middle zone | the loop would never stop |

`rand() % m` gives a random number from 0 to m − 1: `%` is the rest of a division. So with `lo +` in front, we land between `lo` and `hi`.

### Dry run: nums = [5, 2, 9, 4, 7, 1], k = 2

The target is the index 4. The pivots are random. Let's say the program picks 5, then 9, then 7.

```diagram
title: Round 1: the pivot is 5, the range is 0 to 5
step: Start
array nums: 5, 2, 9, 4, 7, 1 | on: 0 | at: less=0 i=0 more=5
step: 5 is equal: i moves on. Then 2 is smaller: swap it with the 5.
array nums: 2, 5, 9, 4, 7, 1 | off: 0 | on: 2 | at: less=1 i=2 more=5
step: 9 is bigger: swap it with the 1 at the end. i stays.
array nums: 2, 5, 1, 4, 7, 9 | off: 0, 5 | on: 2 | at: less=1 i=2 more=4
step: The new number 1 is smaller: swap it with the 5
array nums: 2, 1, 5, 4, 7, 9 | off: 0, 1, 5 | on: 3 | at: less=2 i=3 more=4
step: 4 is smaller: swap it with the 5
array nums: 2, 1, 4, 5, 7, 9 | off: 0, 1, 2, 5 | on: 4 | at: less=3 i=4 more=4
step: 7 is bigger: it stays where it is, and more moves to the left
array nums: 2, 1, 4, 5, 7, 9 | off: 0, 1, 2, 4, 5 | hit: 3 | at: less=3 more=3 i=4
text: i has passed more: done. 5 is at the index 3 now, exactly where it would be after sorting. Our target 4 is to the right of it. So everything from index 0 to 3 falls away: lo = 4.
```

```diagram
title: Round 2: the pivot is 9, the range is 4 to 5
array nums: 2, 1, 4, 5, 7, 9 | off: 0, 1, 2, 3 | on: 4 | hit: 5 | at: lo=4 hi=5
text: 7 is smaller than 9, so it stays on the left. 9 is at the index 5 (less = 5, more = 5). The target 4 is to the left of it: hi = 4.
```

```diagram
title: Round 3: the pivot is 7, the range is 4 to 4
array nums: 2, 1, 4, 5, 7, 9 | off: 0, 1, 2, 3, 5 | hit: 4 | at: lo=4 hi=4
text: Only one number is left: less = 4, more = 4, and the target is 4. Return **7**. The numbers 2, 1, 4 were never sorted.
```

Line by line, with the same pivots:

```trace
title: nums = [5, 2, 9, 4, 7, 1], target = 4
lang: cpp
while (true) {
    int pivot = nums[lo + rand() % (hi - lo + 1)];
    int less = lo, i = lo, more = hi;
    while (i <= more) {
        if (nums[i] < pivot) {
            swap(nums[less], nums[i]);
            less++; i++;
        } else if (nums[i] > pivot) {
            swap(nums[i], nums[more]);
            more--;
        } else i++;
    }
    if (target < less) hi = less - 1;
    else if (target > more) lo = more + 1;
    else return pivot;
}
===
1 | nums=[5,2,9,4,7,1] target=4 lo=0 hi=5 | The range is the whole array.
2 | pivot=5 | Let's say the random index is 0.
3 | less=0@nums i=0@nums more=5@nums | All the numbers are unknown.
11 | i=1@nums | 5 is equal to the pivot.
5 | | 2 is smaller than 5.
6 | nums=[2,5,9,4,7,1] | Swap it with nums[0].
7 | less=1@nums i=2@nums | The left zone has grown.
8 | | 9 is bigger than 5.
9 | nums=[2,5,1,4,7,9] | Swap it with nums[5].
10 | more=4@nums | The right zone has grown. i stays at 2.
5 | | The new number at i is 1: smaller.
6 | nums=[2,1,5,4,7,9] | Swap it with nums[1].
7 | less=2@nums i=3@nums | The left zone has grown.
5 | | 4 is smaller than 5.
6 | nums=[2,1,4,5,7,9] | Swap it with nums[2].
7 | less=3@nums i=4@nums | The left zone has grown.
8 | | 7 is bigger than 5.
9 | | Swap nums[4] with itself: nothing changes.
10 | more=3@nums | i is 4 and more is 3: nothing is unknown any more.
14 | lo=4 | The target 4 is bigger than 3: go on with the bigger numbers.
2 | pivot=9 | Let's say it's the index 5.
3 | less=4@nums i=4@nums more=5@nums | The range is 4 to 5.
5 | | 7 is smaller than 9.
6 | | Swap nums[4] with itself: nothing changes.
7 | less=5@nums i=5@nums | The left zone has grown.
11 | i=6 | 9 is equal to the pivot. i has passed more.
13 | hi=4 | The target 4 is smaller than 5: go on with the smaller numbers.
2 | pivot=7 | Only the index 4 is left.
3 | less=4@nums i=4@nums more=4@nums | The range is 4 to 4.
11 | i=5@nums | 7 is equal to the pivot. i has passed more.
15 | | The target is between less and more: return 7.
```

### Why does it work?

After a partition, everything left of the pivot zone is smaller, and everything right of it is bigger. So the pivot values are at their final places, as if the array were sorted. That's why we know for sure on which side the index `target` is.

Every round removes at least the pivot from the range. So the range gets smaller and smaller, and at some point the target must be in the middle zone.

### Time and space

**Time: O(n) on average.** The first partition looks at n numbers. On average, a good part of them falls away in every round. If it's half each time, we look at n + n/2 + n/4 + … numbers. This sum always stays below 2n.

```diagram
title: How many numbers are left to look at?
bars numbers: 16, 8, 4, 2, 1
text: 16 + 8 + 4 + 2 + 1 = 31. That's less than 2 · 16.
```

**In the worst case: O(n²).** If the random pivot is the biggest or the smallest number every time, only one falls away per round. For a big array, that's extremely unlikely.

**Space: O(1)** for the algorithm, because it works inside the array. Our code makes a copy first, so that the caller's array doesn't change. That's O(n). If changing the input is allowed, you can leave the copy out.

## Compare the approaches

| Approach | Time | Space | When is it good? |
| --- | --- | --- | --- |
| Sort | O(n log n) | O(n) | the shortest code |
| Min-heap of k | O(n log k) | O(k) | small k, or numbers that come in one by one |
| **Quickselect** | **O(n) on average** | O(1) + copy | all the numbers are there, one question |

In the worst case, quickselect takes O(n²). The heap never takes longer than O(n log k).

## Edge cases

### One number

`nums = [4], k = 1`: the range has only one index. The pivot is 4, and the target 0 is in the middle zone. The result is **4**.

### All the numbers are equal

```diagram
title: nums = [6, 6, 6, 6], k = 3
array nums: 6, 6, 6, 6 | hit: 0, 1, 2, 3 | at: less=0 more=3
text: All of them are equal to the pivot, so the middle zone is the whole array. After one round, the result is **6**. That's the advantage of three zones. With only two, every round could remove just one number.
```

### k = n

The target is the index 0: the smallest number.

## Common mistakes

> [!MISTAKE]
> **Skipping equal numbers.** In [3, 8, 8, 6], the 2nd largest is 8, and not 6.

> [!MISTAKE]
> **Searching for the index k.** After sorting from small to big, it's `n - k`. The index k would be the (n − k)th largest.

> [!MISTAKE]
> **Moving `i` after a swap with `more`.** The number that comes from the right hasn't been checked yet.

> [!MISTAKE]
> **Always taking the first number as the pivot.** For a sorted array, that's the worst case, O(n²).

> [!MISTAKE]
> **Keeping k numbers in a max-heap.** Then the biggest number is at the top, and it would leave first.

## In an interview

### How to recognise it

- You want **one** place in a ranking: kth largest, kth smallest, the median. Then sorting everything is too much work.
- All the numbers are there: quickselect. They come in one after the other: a heap.

### What to say

1. "Sorting solves it in O(n log n)."
2. "With a min-heap of k numbers, it's O(n log k)."
3. "Quickselect is faster on average: I partition around a random pivot, and continue only on the side with the index n − k."
4. "That's O(n) on average. The worst case is O(n²), but a random pivot makes it very unlikely."

### Questions they may ask next

**"What's the difference from quicksort?"** Quicksort continues with **both** sides after the partition. Quickselect continues with only one. That's why it's O(n) and not O(n log n) on average.

**"Can you guarantee O(n)?"** Yes, with the method "median of medians", which chooses a good pivot by calculation. But in practice, it's slower than a random pivot.

**"What if the array doesn't fit into memory?"** Then use the heap. It reads the numbers one by one, and needs only O(k) space.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Kth Largest Element in a Stream | the same question, with new numbers |
| Top K Frequent Elements | the k best by frequency |
| K Closest Points to Origin | the k smallest distances |
| Sort Colors | the same partition into three zones |

## Check yourself

```quiz
n = 8 and k = 3. Which index does the answer have after sorting from small to big?
- 3
+ 5
- 6
> 8 − 3 = 5.
```

```quiz
What's the 3rd largest number in [4, 4, 2, 9]?
+ 4
- 2
- 9
> 9, 4, 4, 2: the 3rd place is the second 4.
```

```quiz
The pivot zone is at the indices 2 to 3, and the target is 6. What next?
- Return the pivot
- Go on with the smaller numbers
+ Go on with the bigger numbers
> 6 is to the right of 3, so lo = 4.
```

```quiz
Why doesn't i move after a swap with more?
+ The number that came from the right is still unknown
- It's always equal to the pivot
- The loop would end too early
> It could be smaller, equal or bigger. So we have to check it.
```

```quiz
Which approach is best if the numbers arrive one by one?
- Quickselect
+ The min-heap with k numbers
- Sorting
> Quickselect needs all the numbers at once.
```
