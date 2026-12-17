## What is a heap?

A regular queue serves whoever arrived first. A **priority queue** serves whoever has the highest priority. A binary heap implements this efficiently by keeping its most urgent item at the root.

```
       min-heap              max-heap
          2                     9
        /   \                 /   \
       5     3               5     7
      / \                   / \
     9   7                 2   3
```

In a min-heap every parent is at most as large as its children. That makes the root the minimum. Notice how 5 can sit to the left of 3. Siblings have no ordering rule.

## How the operations work

A heap fills levels from left to right. Store the tree in a flat array. Index `i` has children at `2*i+1` and `2*i+2`. For a non-root node the parent is at `floor((i-1)/2)`.

| Operation | Cost | What changes |
| --- | --- | --- |
| Peek | O(1) | Read the root. |
| Push | O(log n) | Append and move up until the parent rule holds. |
| Pop | O(log n) | Move the last item to the root and sift it down. |
| Heapify | O(n) | Fix internal nodes from the bottom up. |

For example, insert 1 into the min-heap above. It lands under 3, swaps with 3, then swaps with 2. Only one path changes.

## Which heap should I choose?

Ask **which item must leave next?**

```boxes
title: Keep the largest k
push = new value : add : give every incoming value a chance
size > k = pop minimum : trim : remove the smallest candidate
top = kth largest : result : once k values are present
```

| Goal | Heap | Why |
| --- | --- | --- |
| Repeatedly take the heaviest | Max | The largest leaves first. |
| Keep the k largest | Min | The smallest survivor is easiest to beat. |
| Keep the k closest | Max | The farthest survivor leaves first. |
| Merge sorted streams | Min | The smallest current head goes next. |
| Track the median | Max and min | Expose both sides of the middle. |

## Template for the kth largest

Assume `1 <= k <= nums.size()`. After processing any prefix, the heap contains its largest k values, or the whole prefix if it is shorter.

```code
--- C++
int kthLargest(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> h;
    for (int x : nums) {
        h.push(x);
        if (h.size() > k) h.pop();
    }
    return h.top();
}
--- Java
static int kthLargest(int[] nums, int k) {
    PriorityQueue<Integer> h = new PriorityQueue<>();
    for (int x : nums) {
        h.offer(x);
        if (h.size() > k) h.poll();
    }
    return h.peek();
}
--- Python
import heapq

def kth_largest(nums, k):
    h = []
    for x in nums:
        heapq.heappush(h, x)
        if len(h) > k:
            heapq.heappop(h)
    return h[0]
```

### Dry run

Heap contents in the traces are shown in priority order for readability. The internal array can have a different order.

```trace
title: Keep the largest 2 of [4, 7, 1, 6]
lang: cpp
for (int x : nums) {
    h.push(x);
    if (h.size() > k) h.pop();
}
return h.top();
===
2 | k=2 x=4 h=[4] | One candidate.
2 | x=7 h=[4,7] | Both fit.
3 | | The smallest survivor is 4.
2 | x=1 h=[1,4,7] | One too many.
3 | h=[4,7] | Discard 1 immediately.
2 | x=6 h=[4,6,7] | 6 beats the current cutoff.
3 | h=[6,7] | Drop 4.
5 | result=6 | Two values survive. The smaller is second largest.
```

## Language shortcuts

| Language | Min-heap | Max-heap |
| --- | --- | --- |
| C++ | `priority_queue<int, vector<int>, greater<int>>` | `priority_queue<int>` |
| Java | `new PriorityQueue<Integer>()` | `new PriorityQueue<Integer>(Comparator.reverseOrder())` |
| Python | `heapq` on values | Push negative numbers and negate the popped result. |

## Common mistakes

> [!MISTAKE]
> Iterating over a heap and assuming sorted order. Repeated pops give priority order.

> [!MISTAKE]
> Changing a priority in place. Remove and reinsert the item so the heap can restore its ordering.

> [!MISTAKE]
> Reading the root of an empty heap. Check the size first.

## Quick check

```quiz
Which heap keeps the four smallest prices seen so far?
+ Max-heap of size 4
- Min-heap of size 4
- Queue of size 4
- Stack of size 4
> Each overflow should evict the most expensive item.
```

```quiz
Where is the second smallest value in a min-heap with at least two elements?
+ At one of the root’s children
- Always the left child
- Always the last slot
- Always the right child
> Every deeper value has an ancestor among those children that is at most as large.
```
