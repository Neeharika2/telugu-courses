## The problem

Given an array `nums` and a window size `k`, return the **maximum** of every contiguous window of size `k`, from left to right.

> [!EXAMPLE]
> **Input:** nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3
>
> **Output:** [3, 3, 5, 5, 6, 7]
>
> The first window is [1, 3, -1] → 3. The next is [3, -1, -3] → 3. Then [-1, -3, 5] → 5, and so on.

## 1. Brute force: scan every window

**Idea.** For each starting index, look at the next `k` elements and take the largest.

```code
--- C++
vector<int> maxSlidingWindow(vector<int>& nums, int k) {
    vector<int> ans;
    for (int i = 0; i + k <= (int)nums.size(); i++) {
        int best = nums[i];
        for (int j = i; j < i + k; j++) best = max(best, nums[j]);
        ans.push_back(best);
    }
    return ans;
}
--- Java
static int[] maxSlidingWindow(int[] nums, int k) {
    int[] ans = new int[nums.length - k + 1];
    for (int i = 0; i + k <= nums.length; i++) {
        int best = nums[i];
        for (int j = i; j < i + k; j++) best = Math.max(best, nums[j]);
        ans[i] = best;
    }
    return ans;
}
--- Python
def max_sliding_window(nums: list[int], k: int) -> list[int]:
    ans = []
    for i in range(len(nums) - k + 1):
        ans.append(max(nums[i:i + k]))
    return ans
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n · k)** | Every window scans k elements. |
| Space | **O(1)** extra | Besides the output. |

**What slows it down:** the same element is examined in up to k windows. We need a structure that forgets old elements and gives the largest quickly.

## 2. Better: a max-heap of (value, index)

**Idea.** Push every element into a max-heap. The top is the largest value; if its **index** is outside the current window, pop it. The heap may hold stale elements, but they are removed lazily when they reach the top.

```code
--- C++
vector<int> maxSlidingWindow(vector<int>& nums, int k) {
    priority_queue<pair<int, int>> pq;  // (value, index)
    vector<int> ans;
    for (int i = 0; i < (int)nums.size(); i++) {
        pq.push({nums[i], i});
        while (pq.top().second <= i - k) pq.pop();
        if (i >= k - 1) ans.push_back(pq.top().first);
    }
    return ans;
}
--- Java
static int[] maxSlidingWindow(int[] nums, int k) {
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(b[0], a[0]));  // value desc
    int[] ans = new int[nums.length - k + 1];
    int out = 0;
    for (int i = 0; i < nums.length; i++) {
        pq.offer(new int[] {nums[i], i});
        while (pq.peek()[1] <= i - k) pq.poll();
        if (i >= k - 1) ans[out++] = pq.peek()[0];
    }
    return ans;
}
--- Python
import heapq

def max_sliding_window(nums: list[int], k: int) -> list[int]:
    heap = []  # (-value, index)
    ans = []
    for i, v in enumerate(nums):
        heapq.heappush(heap, (-v, i))
        while heap[0][1] <= i - k:
            heapq.heappop(heap)
        if i >= k - 1:
            ans.append(-heap[0][0])
    return ans
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | Each element is pushed once and popped at most once. |
| Space | **O(n)** | The heap can hold stale elements. |

## 3. Optimal: a decreasing deque of indexes

**Idea.** Keep only the indexes that can still become the maximum, in a deque where the **values decrease** from front to back. The front is always the maximum of the current window.

1. Before adding `nums[i]`, remove indexes from the **front** that are outside the window (`<= i - k`).
2. While the **back** has a value `<= nums[i]`, pop it: it is smaller than (or equal to) the new value and will never be the maximum while the new value is in the window.
3. Push `i`.
4. If the window is full (`i >= k - 1`), append `nums[front]`.

### Dry run

```trace
title: nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3
lang: cpp
deque<int> dq;   // indexes; values go down from front to back
vector<int> ans;
for (int i = 0; i < n; i++) {
    while (!dq.empty() && dq.front() <= i - k)
        dq.pop_front();
    while (!dq.empty() && nums[dq.back()] <= nums[i])
        dq.pop_back();
    dq.push_back(i);
    if (i >= k - 1) ans.push_back(nums[dq.front()]);
}
return ans;
===
1 | nums=[1,3,-1,-3,5,3,6,7] dq=[] ans=[] | dq holds indexes; their values stay decreasing.
3 | i=0@nums | First value: 1.
4 | | Nothing to expire; the deque is empty.
6 | | Nothing to compare at the back.
8 | dq=[0] |
9 | | The window is not full yet (i < 2).
3 | i=1@nums | Value: 3.
4 | | Front 0 <= 1 − 3 = −2? No: index 0 is still in the window.
6 | | Back value 1 <= 3: pop index 0.
7 | dq=[] |
8 | dq=[1] |
3 | i=2@nums | Value: −1.
4 | | Front 1 <= 2 − 3 = −1? No.
6 | | Back value 3 <= −1? No.
8 | dq=[1,2] |
9 | ans=[3] | Window indices 0..2: max is nums[1] = 3.
3 | i=3@nums | Value: −3.
4 | | Front 1 <= 3 − 3 = 0? No.
6 | | Back value −1 <= −3? No.
8 | dq=[1,2,3] |
9 | ans=[3,3] | Window indices 1..3: max is still 3.
3 | i=4@nums | Value: 5.
4 | | Front 1 <= 4 − 3 = 1? Yes: index 1 has left the window.
5 | dq=[2,3] | Drop it from the front.
6 | | Back value −3 <= 5: pop index 3.
7 | dq=[2] |
6 | | Back value −1 <= 5: pop index 2.
7 | dq=[] |
8 | dq=[4] |
9 | ans=[3,3,5] | Window indices 2..4: max is 5.
3 | i=5@nums | Value: 3.
4 | | Front 4 <= 5 − 3 = 2? No.
6 | | Back value 5 <= 3? No.
8 | dq=[4,5] |
9 | ans=[3,3,5,5] | Window indices 3..5: max is 5.
3 | i=6@nums | Value: 6.
4 | | Front 4 <= 6 − 3 = 3? No.
6 | | Back value 3 <= 6: pop index 5.
7 | dq=[4] |
6 | | Back value 5 <= 6: pop index 4.
7 | dq=[] |
8 | dq=[6] |
9 | ans=[3,3,5,5,6] | Window indices 4..6: max is 6.
3 | i=7@nums | Value: 7.
4 | | Front 6 <= 7 − 3 = 4? No.
6 | | Back value 6 <= 7: pop index 6.
7 | dq=[] |
8 | dq=[7] |
9 | ans=[3,3,5,5,6,7] | Window indices 5..7: max is 7.
11 | | End of the array. Return ans.
```

```code
--- C++
vector<int> maxSlidingWindow(vector<int>& nums, int k) {
    deque<int> dq;  // indexes; values go down from front to back
    vector<int> ans;
    for (int i = 0; i < (int)nums.size(); i++) {
        while (!dq.empty() && dq.front() <= i - k)
            dq.pop_front();
        while (!dq.empty() && nums[dq.back()] <= nums[i])
            dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) ans.push_back(nums[dq.front()]);
    }
    return ans;
}
--- Java
static int[] maxSlidingWindow(int[] nums, int k) {
    Deque<Integer> dq = new ArrayDeque<>();  // indexes
    int[] ans = new int[nums.length - k + 1];
    int out = 0;
    for (int i = 0; i < nums.length; i++) {
        while (!dq.isEmpty() && dq.peekFirst() <= i - k)
            dq.pollFirst();
        while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i])
            dq.pollLast();
        dq.addLast(i);
        if (i >= k - 1) ans[out++] = nums[dq.peekFirst()];
    }
    return ans;
}
--- Python
from collections import deque

def max_sliding_window(nums: list[int], k: int) -> list[int]:
    dq = deque()  # indexes; values go down from front to back
    ans = []
    for i, v in enumerate(nums):
        while dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] <= v:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            ans.append(nums[dq[0]])
    return ans
```

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Scan every window | O(n · k) | O(1) | Understanding the problem. |
| Max-heap with lazy deletion | O(n log n) | O(n) | Easy to reason about; accepted for many sizes. |
| **Decreasing deque** | **O(n)** | **O(k)** | The expected answer. |

## Important points

> [!IMPORTANT]
> Store **indexes** in the deque, not just values. The index tells you when an element leaves the window (`front <= i - k`), while the value tells you which indexes are worth keeping.

> [!TIP]
> Popping from the back with `<=` keeps the **newest** copy of equal values. The older copy would expire earlier, so it can never be a better candidate than the newer one.

> [!INTERVIEW]
> Why is it O(n) even with two inner while loops? Each index enters the deque once and leaves from the front or the back once. The front pops total at most n; the back pops total at most n.

## Common mistakes

> [!MISTAKE]
> Forgetting to remove expired indexes from the front. Then the window maximum may come from outside the window.

> [!MISTAKE]
> Outputting a maximum before the first window is full. Only append when `i >= k - 1`.

> [!MISTAKE]
> Pushing the new value before popping the smaller values from the back. The order in the code (expire front, pop back, push) keeps the deque strictly decreasing.

## Check yourself

```quiz
For nums = [4, 2, 12, 3, 1] and k = 3, what is the output?
- [4, 12, 12]
+ [12, 12, 12]
- [4, 2, 12]
- [12, 3, 12]
> The windows are [4, 2, 12] → 12, [2, 12, 3] → 12, [12, 3, 1] → 12.
```

```quiz
Why does the deque store indexes rather than values?
- Indexes are faster to compare than values
+ To know when an element has left the window
- Values can be negative
- Because a deque can only hold integers
> The window's left edge moves with i; comparing an index with i − k tells you whether that candidate is still inside the window.
```
