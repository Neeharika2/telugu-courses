## Understand the problem

You get an array `nums` and a number `k`. Put a **window** over the first `k` numbers, so that you see only those. Then move the window one place to the right, again and again, until it reaches the end.

For every position of the window, write down the **biggest** number in it.

**Input:** an array `nums`, and a whole number `k` between 1 and the length of `nums`.

**Output:** an array with the biggest number of each window, from left to right.

### Example 1

```diagram
title: nums = [5, 3, 4, 2, 1, 6], k = 3
step: Window 1: the biggest number is 5
array nums: 5, 3, 4, 2, 1, 6 | hit: 0 | on: 1, 2
step: Window 2: the biggest number is 4
array nums: 5, 3, 4, 2, 1, 6 | hit: 2 | on: 1, 3
step: Window 3: the biggest number is 4
array nums: 5, 3, 4, 2, 1, 6 | hit: 2 | on: 3, 4
step: Window 4: the biggest number is 6
array nums: 5, 3, 4, 2, 1, 6 | hit: 5 | on: 3, 4
text: The coloured cells are the window, and the green one is its biggest number. The output is `[5, 4, 4, 6]`.
```

How many windows are there? The first one ends at index k − 1, and the last one at index n − 1. So there are **n − k + 1**. Here: 6 − 3 + 1 = 4.

### Example 2

`nums = [7, 7, 2]`, `k = 2`. The windows are `[7, 7]` and `[7, 2]`. The output is `[7, 7]`.

### Special inputs to keep in mind

- **k = 1:** every number is its own window. The output is `nums` itself.
- **k = n:** there's only one window, the whole array.
- **The numbers only fall**, like `[5, 4, 3]`: every time, the biggest number leaves the window.

## What you need to know first

### A window that moves

When the window moves by one place, only two things change:

```diagram
title: From window 1 to window 2
step: Before: the window is at 0, 1, 2
array nums: 5, 3, 4, 2, 1, 6 | on: 0, 1, 2
step: After: index 0 has left, and index 3 has come in
array nums: 5, 3, 4, 2, 1, 6 | on: 1, 2, 3 | at: left=0 new=3
text: The 3 and the 4 were there before, and they're still there.
```

If the window **ends** at index `i`, it starts at `i - k + 1`. So an index is outside, if it's `i - k` or less.

For the **sum** of a window, this would be easy: subtract the old number, add the new one. For the **biggest** number it's harder. When the biggest one leaves, who is the biggest now? You can't work it out from the old answer.

### A queue with two ends: the deque

A **stack** is open at one end only. A **deque** (say "deck") is open at **both** ends. You can add and remove at the front and at the back.

```diagram
title: A deque of numbers. The front is on the left.
array start: 8, 5 | under: front, back
arrow: add 3 at the back
array dq: 8, 5, 3 | on: 2 | under: front, , back
arrow: remove from the front (the 8)
array dq: 5, 3 | under: front, back
arrow: remove from the back (the 3)
array dq: 5 | under: both
```

Each of these steps takes O(1) time. It doesn't matter how long the deque is.

| What | C++ `deque` | Java `ArrayDeque` | Python `deque` |
| --- | --- | --- | --- |
| add at the back | `push_back(x)` | `addLast(x)` | `append(x)` |
| remove at the back | `pop_back()` | `pollLast()` | `pop()` |
| remove at the front | `pop_front()` | `pollFirst()` | `popleft()` |
| look at the front | `front()` | `peekFirst()` | `dq[0]` |
| look at the back | `back()` | `peekLast()` | `dq[-1]` |

> [!IMPORTANT]
> As with a stack: check that the deque isn't empty before you look at it or remove something.

## 1. Brute force: look through every window

### The idea

For every start of a window, go through its k numbers and find the biggest one.

### Why does it work?

It does exactly what the problem says. Every window is checked completely.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

vector<int> maxSlidingWindow(vector<int>& nums, int k) {
    int n = nums.size();
    vector<int> result;
    for (int start = 0; start + k <= n; start++) {
        int biggest = nums[start];
        for (int j = start + 1; j < start + k; j++) {
            biggest = max(biggest, nums[j]);
        }
        result.push_back(biggest);
    }
    return result;
}

int main() {
    vector<int> nums = {5, 3, 4, 2, 1, 6};
    for (int x : maxSlidingWindow(nums, 3)) cout << x << " ";
    return 0;
}
--- Java
import java.util.Arrays;

public class Main {
    static int[] maxSlidingWindow(int[] nums, int k) {
        int n = nums.length;
        int[] result = new int[n - k + 1];       // one place for each window
        for (int start = 0; start + k <= n; start++) {
            int biggest = nums[start];
            for (int j = start + 1; j < start + k; j++) {
                biggest = Math.max(biggest, nums[j]);
            }
            result[start] = biggest;
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(maxSlidingWindow(new int[]{5, 3, 4, 2, 1, 6}, 3)));
    }
}
--- Python
def max_sliding_window(nums, k):
    n = len(nums)
    result = []
    for start in range(n - k + 1):
        biggest = nums[start]
        for j in range(start + 1, start + k):
            biggest = max(biggest, nums[j])
        result.append(biggest)
    return result


print(max_sliding_window([5, 3, 4, 2, 1, 6], 3))
```

It prints `5 4 4 6`. Java and Python put brackets and commas around it.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `start + k <= n` | the window must fit into the array | otherwise we read outside of it |
| `biggest = nums[start]` | begin with the first number of the window | starting with 0 would be wrong for negative numbers |
| `j < start + k` | go to the end of the window | – |
| `result` | one answer for each window | – |

### Dry run: nums = [5, 3, 4, 2, 1, 6], k = 3

| `start` | Window | `biggest`, step by step | Result |
| --- | --- | --- | --- |
| 0 | 5, 3, 4 | 5 → 5 → 5 | 5 |
| 1 | 3, 4, 2 | 3 → 4 → 4 | 5, 4 |
| 2 | 4, 2, 1 | 4 → 4 → 4 | 5, 4, 4 |
| 3 | 2, 1, 6 | 2 → 2 → 6 | 5, 4, 4, 6 |

### Time and space

**Time: O(n × k).** There are n − k + 1 windows, with k numbers each. For n = 100,000 and k = 50,000, that's about 2.5 billion steps.

**Space: O(1)**, apart from the result.

**The limitation:** two neighbouring windows share k − 1 numbers. We look at all of them again, and forget what we knew.

## 2. Better: keep the numbers in a heap

### The intuition

A **max-heap** is a box of values that always knows its biggest one. You can:

- see the biggest value in O(1),
- add a value, or take the biggest one out, in O(log n).

O(log n) is very fast: for 100,000 values, it's about 17 steps. In C++ the heap is called `priority_queue`, in Java `PriorityQueue`, and in Python you use the module `heapq`.

So: put every new number in the heap, and look at the top. There's one problem. The top may have **left the window** already. That's why we store the **index** with every number. If the index on top is too old, take it out and look again.

```diagram
title: The window ends at i = 3. Its indexes are 1, 2 and 3.
set heap (value @ index): 5 @ 0, 4 @ 2, 3 @ 1, 2 @ 3 | off: 0 | hit: 1
text: 5 is the biggest, but its index 0 is outside of the window. Take it out. Now 4 at index 2 is on top, and it's inside. So the answer is 4.
```

Old values that are **not** on top may stay. They don't disturb us, because we only look at the top.

### The steps

1. For every index `i`: add (`nums[i]`, `i`) to the heap.
2. While the index on top is `i - k` or less, remove the top.
3. If the first window is complete (`i >= k - 1`), write down the value on top.

### The code

```code
--- C++
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

vector<int> maxSlidingWindow(vector<int>& nums, int k) {
    vector<int> result;
    priority_queue<pair<int, int>> heap;        // (value, index), the biggest on top
    for (int i = 0; i < (int)nums.size(); i++) {
        heap.push({nums[i], i});
        while (heap.top().second <= i - k) {    // the top has left the window
            heap.pop();
        }
        if (i >= k - 1) {
            result.push_back(heap.top().first);
        }
    }
    return result;
}

int main() {
    vector<int> nums = {5, 3, 4, 2, 1, 6};
    for (int x : maxSlidingWindow(nums, 3)) cout << x << " ";
    return 0;
}
--- Java
import java.util.Arrays;
import java.util.PriorityQueue;

public class Main {
    static int[] maxSlidingWindow(int[] nums, int k) {
        int[] result = new int[nums.length - k + 1];
        // pairs {value, index}, the biggest value on top
        PriorityQueue<int[]> heap =
            new PriorityQueue<>((a, b) -> Integer.compare(b[0], a[0]));
        for (int i = 0; i < nums.length; i++) {
            heap.add(new int[]{nums[i], i});
            while (heap.peek()[1] <= i - k) {       // the top has left the window
                heap.poll();
            }
            if (i >= k - 1) {
                result[i - k + 1] = heap.peek()[0];
            }
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(maxSlidingWindow(new int[]{5, 3, 4, 2, 1, 6}, 3)));
    }
}
--- Python
import heapq


def max_sliding_window(nums, k):
    result = []
    heap = []                                # (-value, index)
    for i in range(len(nums)):
        heapq.heappush(heap, (-nums[i], i))
        while heap[0][1] <= i - k:           # the top has left the window
            heapq.heappop(heap)
        if i >= k - 1:
            result.append(-heap[0][0])
    return result


print(max_sliding_window([5, 3, 4, 2, 1, 6], 3))
```

It prints `5 4 4 6`. Java and Python put brackets and commas around it.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| the pair (value, index) | the heap sorts by the value first | the index tells us if it's too old |
| `<= i - k` | this index is outside of the window | – |
| `while`, not `if` | several old values can be on top, one after the other | – |
| no check for "empty" | the new number is always in the heap | its index `i` is never too old |
| `i >= k - 1` | the first window is complete | before that, there's no answer to write |

Python's `heapq` only has a heap with the **smallest** value on top. So we store `-value`: the biggest number becomes the smallest one. When we read it, the second minus turns it back.

### Dry run: nums = [5, 3, 4, 2, 1, 6], k = 3

Written as value @ index, with the biggest one first:

| `i` | Heap after adding | Too old on top | Written down |
| --- | --- | --- | --- |
| 0 | 5@0 | – | – |
| 1 | 5@0, 3@1 | – | – |
| 2 | 5@0, 4@2, 3@1 | – | 5 |
| 3 | 5@0, 4@2, 3@1, 2@3 | **5@0** (0 ≤ 0) | 4 |
| 4 | 4@2, 3@1, 2@3, 1@4 | – | 4 |
| 5 | 6@5, 4@2, 3@1, 2@3, 1@4 | – | 6 |

At i = 4, 3@1 is too old, too. But it isn't on top, so it just stays.

### Time and space

**Time: O(n log n).** Every number is added once and removed at most once. Each of these steps takes O(log n).

**Space: O(n).** Old values can stay in the heap. If the numbers only rise, none is ever removed.

**The limitation:** the heap keeps numbers that can **never** be the answer again. Let's throw them away at once.

## 3. Optimal: a deque

### The intuition

Look at 3 and 4 in our example. The 4 comes **later**, and it's **bigger**. So the 4 stays in the window longer than the 3. As long as the 3 is there, the 4 is there as well. The 3 can never be the biggest number again. Forget it!

> [!IMPORTANT]
> When a new number comes, every earlier number that's **smaller or equal** is useless from now on.

Think of players in a team. The coach always picks the best one. If a new player is better **and** younger than you, you'll never be picked again.

Who is left? Only numbers that get **smaller** from the front to the back:

- The **front** is the biggest number of the window. That's the answer.
- The others are waiting. They get their chance when the ones before them have left the window.

```diagram
title: The window ends at i = 2
array nums: 5, 3, 4, 2, 1, 6 | on: 0, 1, 2
array dq (indexes, the front on the left): 0, 2 | hit: 0 | under: value 5, value 4
text: The 3 at index 1 is gone, because the 4 came after it. 5 is the answer now. When 5 leaves the window, 4 takes over.
```

### Why do we need both ends?

- A new number removes smaller ones at the **back**.
- A number that's too old is always at the **front**. The indexes in the deque rise from the front to the back, so the front is the oldest.

A stack has only one open end. That isn't enough here.

### The steps

Keep a deque `dq` with **indexes**. For every index `i`:

1. **Too old?** If the front is `i - k` or less, remove it at the front.
2. **Useless?** While the number at the back is smaller than or equal to `nums[i]`, remove it at the back.
3. Add `i` at the back.
4. If the first window is complete (`i >= k - 1`), write down the number at the front.

### The code

```code
--- C++
#include <deque>
#include <iostream>
#include <vector>
using namespace std;

vector<int> maxSlidingWindow(vector<int>& nums, int k) {
    vector<int> result;
    deque<int> dq;                       // indexes, their numbers get smaller
    for (int i = 0; i < (int)nums.size(); i++) {
        if (!dq.empty() && dq.front() <= i - k) {
            dq.pop_front();              // it has left the window
        }
        while (!dq.empty() && nums[dq.back()] <= nums[i]) {
            dq.pop_back();               // it can never be the biggest again
        }
        dq.push_back(i);
        if (i >= k - 1) {
            result.push_back(nums[dq.front()]);
        }
    }
    return result;
}

int main() {
    vector<int> nums = {5, 3, 4, 2, 1, 6};
    for (int x : maxSlidingWindow(nums, 3)) cout << x << " ";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;

public class Main {
    static int[] maxSlidingWindow(int[] nums, int k) {
        int[] result = new int[nums.length - k + 1];
        Deque<Integer> dq = new ArrayDeque<>();    // indexes, their numbers get smaller
        for (int i = 0; i < nums.length; i++) {
            if (!dq.isEmpty() && dq.peekFirst() <= i - k) {
                dq.pollFirst();              // it has left the window
            }
            while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) {
                dq.pollLast();               // it can never be the biggest again
            }
            dq.addLast(i);
            if (i >= k - 1) {
                result[i - k + 1] = nums[dq.peekFirst()];
            }
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(maxSlidingWindow(new int[]{5, 3, 4, 2, 1, 6}, 3)));
    }
}
--- Python
from collections import deque


def max_sliding_window(nums, k):
    result = []
    dq = deque()                         # indexes, their numbers get smaller
    for i in range(len(nums)):
        if dq and dq[0] <= i - k:
            dq.popleft()                 # it has left the window
        while dq and nums[dq[-1]] <= nums[i]:
            dq.pop()                     # it can never be the biggest again
        dq.append(i)
        if i >= k - 1:
            result.append(nums[dq[0]])
    return result


print(max_sliding_window([5, 3, 4, 2, 1, 6], 3))
```

It prints `5 4 4 6`. Java and Python put brackets and commas around it.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `dq` holds indexes | the number is `nums[index]` | with numbers only, we couldn't see who is too old |
| `dq.front() <= i - k` | the front has left the window | an old number would be the answer |
| `if`, not `while` | only one index leaves per step | – |
| `nums[dq.back()] <= nums[i]` | the back is useless now | the front wouldn't be the biggest any more |
| `while`, not `if` | a big number removes several | – |
| `dq.push_back(i)` | always, even if `nums[i]` is small | it may be the biggest one later |
| `i >= k - 1` | the first window is complete | there would be too many answers |

### Dry run: nums = [5, 3, 4, 2, 1, 6], k = 3

The deque holds **indexes**. The number that belongs to each one is written below.

```diagram
title: The window and the deque after every step
step: i = 0, the number is 5: add it
array nums: 5, 3, 4, 2, 1, 6 | on: 0 | at: i=0
array dq: 0 | on: 0 | under: value 5
step: i = 1, the number is 3: the back (5) is bigger and stays. Add 1.
array nums: 5, 3, 4, 2, 1, 6 | on: 0, 1 | at: i=1
array dq: 0, 1 | on: 1 | under: value 5, value 3
step: i = 2, the number is 4: remove 3 at the back. 5 is bigger and stays. Add 2.
array nums: 5, 3, 4, 2, 1, 6 | on: 0, 1, 2 | at: i=2
array dq: 0, 2 | hit: 0 | on: 1 | under: value 5, value 4
text: The first window is complete. The front is 5: **result = [5]**.
step: i = 3, the number is 2: index 0 is too old (0 ≤ 3 − 3). Remove it at the front. Add 3.
array nums: 5, 3, 4, 2, 1, 6 | on: 1, 2, 3 | at: i=3
array dq: 2, 3 | hit: 0 | on: 1 | under: value 4, value 2
text: Now 4 is at the front: **result = [5, 4]**.
step: i = 4, the number is 1: index 2 is still inside (2 > 4 − 3). Add 4.
array nums: 5, 3, 4, 2, 1, 6 | on: 2, 3, 4 | at: i=4
array dq: 2, 3, 4 | hit: 0 | on: 2 | under: value 4, value 2, value 1
text: 4 is still at the front: **result = [5, 4, 4]**.
step: i = 5, the number is 6: index 2 is too old (2 ≤ 5 − 3). Then 6 removes 1 and 2 at the back. Add 5.
array nums: 5, 3, 4, 2, 1, 6 | on: 3, 4, 5 | at: i=5
array dq: 5 | hit: 0 | under: value 6
text: 6 is at the front: **result = [5, 4, 4, 6]**.
```

Line by line. The front of `dq` is on the left:

```trace
title: nums = [5, 3, 4, 2, 1, 6], k = 3
lang: cpp
vector<int> result;
deque<int> dq;
for (int i = 0; i < n; i++) {
    if (!dq.empty() && dq.front() <= i - k) {
        dq.pop_front();
    }
    while (!dq.empty() && nums[dq.back()] <= nums[i]) {
        dq.pop_back();
    }
    dq.push_back(i);
    if (i >= k - 1) {
        result.push_back(nums[dq.front()]);
    }
}
return result;
===
1 | nums=[5,3,4,2,1,6] n=6 k=3 result=[] | No answer yet.
2 | dq=[] | Nobody is waiting.
3 | i=0@nums | The number is 5.
4 | | The deque is empty.
7 | | Still empty: nothing to remove.
10 | dq=[0] | Add index 0.
11 | | 0 is less than k − 1 = 2: the window isn't complete.
3 | i=1@nums | The number is 3.
4 | | The front is 0. Is 0 ≤ 1 − 3 = −2? No.
7 | | The back is index 0, with 5. Is 5 ≤ 3? No.
10 | dq=[0,1] | Add index 1.
11 | | 1 is less than 2: not complete yet.
3 | i=2@nums | The number is 4.
4 | | Is 0 ≤ 2 − 3 = −1? No.
7 | | The back is index 1, with 3. Is 3 ≤ 4? Yes.
8 | dq=[0] | Remove it at the back.
7 | | The back is index 0, with 5. Is 5 ≤ 4? No.
10 | dq=[0,2] | Add index 2.
11 | | 2 ≥ 2: the first window is complete.
12 | result=[5] | The front is index 0, with 5.
3 | i=3@nums | The number is 2.
4 | | Is 0 ≤ 3 − 3 = 0? Yes: index 0 has left the window.
5 | dq=[2] | Remove it at the front.
7 | | The back is index 2, with 4. Is 4 ≤ 2? No.
10 | dq=[2,3] | Add index 3.
12 | result=[5,4] | The front is index 2, with 4.
3 | i=4@nums | The number is 1.
4 | | Is 2 ≤ 4 − 3 = 1? No: index 2 is still inside.
7 | | The back is index 3, with 2. Is 2 ≤ 1? No.
10 | dq=[2,3,4] | Add index 4.
12 | result=[5,4,4] | The front is still index 2, with 4.
3 | i=5@nums | The number is 6.
4 | | Is 2 ≤ 5 − 3 = 2? Yes: index 2 has left the window.
5 | dq=[3,4] | Remove it at the front.
7 | | The back is index 4, with 1. Is 1 ≤ 6? Yes.
8 | dq=[3] | Remove it at the back.
7 | | The back is index 3, with 2. Is 2 ≤ 6? Yes.
8 | dq=[] | Remove it at the back.
7 | | The deque is empty: stop.
10 | dq=[5] | Add index 5.
12 | result=[5,4,4,6] | The front is index 5, with 6.
15 | -i | Return the result.
```

### Why does it work?

Two things are always true after each step:

1. **All the indexes are inside the window.** Only one index leaves in each step. If it's still in the deque, it's the oldest one there, so it's at the front.
2. **The numbers get smaller from the front to the back.** A new number first removes all the smaller and equal ones before it.

So the front is the biggest number in the deque. And the numbers we threw away? For each of them, there was a later number that's at least as big. So none of them could be a bigger answer.

### Time and space

**Time: O(n).** There's a `while` inside the loop, but every index is added once and removed at most once, at one of the ends. That's at most 2 × n steps in total.

**Space: O(k).** The deque only holds indexes from the current window. (The result isn't counted.)

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Look through every window | O(n × k) | O(1) | if k is very small |
| A max-heap | O(n log n) | O(n) | a good first improvement |
| **A deque** | **O(n)** | **O(k)** | **the expected answer** |

## Edge cases

### k = 1

Every window has one number. At each step, the old front is removed, because `i - 1 <= i - 1`. Then `i` is added. The output is the same as `nums`.

### k = n: [2, 9, 4] with k = 3

Only at i = 2, the window is complete. The deque is `[1, 2]` (values 9 and 4). There's one answer: `[9]`.

### The numbers only fall: [5, 4, 3] with k = 2

```diagram
title: Nothing is removed at the back, only at the front
step: i = 1: the window is 5, 4
array dq: 0, 1 | hit: 0 | under: value 5, value 4
step: i = 2: index 0 is too old
array dq: 1, 2 | hit: 0 | under: value 4, value 3
text: The output is `[5, 4]`. Here the waiting numbers are needed: 4 takes over when 5 leaves.
```

### Equal numbers: [7, 7, 2] with k = 2

The second 7 removes the first one, because 7 ≤ 7. That's fine: it's just as big, and stays longer. The output is `[7, 7]`.

## Common mistakes

> [!MISTAKE]
> **Storing numbers instead of indexes.** Then you can't see whether the front has left the window.

> [!MISTAKE]
> **Not adding a small number.** In `[5, 4, 3]`, the 4 isn't the biggest now. But it will be, as soon as the 5 is gone. Always add `i`.

> [!MISTAKE]
> **Being off by one.** The window that ends at `i` starts at `i - k + 1`. So `i - k` is already outside: the check is `<= i - k`, not `< i - k`.

> [!MISTAKE]
> **Writing down answers too early.** Before `i = k - 1`, the first window isn't complete.

> [!MISTAKE]
> **Keeping only the biggest number in a variable.** When it leaves the window, you don't know the second biggest one.

## In an interview

### How to recognise it

- A window of a fixed size moves over an array.
- For every window, you need the **biggest or smallest** value.

### What to say

1. "Neighbouring windows share almost all their numbers, so I don't want to look at them again."
2. "A number is useless as soon as a later one is at least as big."
3. "So I keep indexes in a deque, with numbers that get smaller. The front is the answer."
4. "Every index goes in once and out at most once, so it's O(n)."

### Questions they may ask next

**"What about the smallest number of every window?"** Turn the comparison around: remove the back while it's **bigger than or equal to** the new number.

**"What if the numbers come one by one, as a stream?"** It works the same way. The deque needs only the numbers of the last window, with their positions.

**"Why not a stack?"** The numbers that are too old are at the other end. With a stack, you couldn't remove them.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Longest Subarray With Absolute Diff ≤ Limit | one deque for the biggest, one for the smallest |
| Shortest Subarray with Sum at Least K | a deque of indexes, over prefix sums |
| Jump Game VI | the biggest value of the last k results |
| Daily Temperatures | the same idea with only one open end, a stack |

## Check yourself

```quiz
nums = [1, 3, 2, 5], k = 2. What is the output?
+ [3, 3, 5]
- [3, 2, 5]
- [1, 3, 2, 5]
> The windows are [1, 3], [3, 2] and [2, 5].
```

```quiz
The deque holds indexes with the values 8, 5, 2. A 6 arrives. Which values are in the deque afterwards?
- 8, 5, 2, 6
+ 8, 6
- 6
> 2 and 5 are smaller than 6, so they're removed at the back. 8 is bigger and stays.
```

```quiz
k = 4 and i = 9. Which index is too old?
+ 5
- 6
- 7
> The window is at 6, 7, 8 and 9. So 9 − 4 = 5 is already outside.
```

```quiz
Why is a small number added to the deque, although it isn't the biggest?
- To keep the deque full
+ It may become the biggest when the ones before it have left
- It shows where the window begins
> The bigger numbers before it are older, so they leave the window first.
```

```quiz
Where is the biggest number of the window?
+ At the front of the deque
- At the back of the deque
- Somewhere in the middle
> The numbers get smaller from the front to the back.
```
