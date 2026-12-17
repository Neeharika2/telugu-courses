## The problem

Design `KthLargest(k, nums)`. Each `add(val)` inserts a number and returns the **kth largest so far**, counting duplicates. Assume at least k values exist after each public call.

> [!EXAMPLE]
> **Input:** k = 3, nums = [4, 5, 8, 2], add 3, 5, 10, 9, 4
>
> **Output:** [4, 5, 5, 8, 8]
>
> After adding 3 the leaders are [8, 5, 4]. Adding another 5 changes them to [8, 5, 5].

## 1. Brute force — sort after each arrival

**Idea.** Keep the full history. After appending a number, sort in ascending order and count k positions from the end. For m values the index is `m-k`.

```code
--- C++
class KthLargest {
    vector<int> a;
    int k;
public:
    KthLargest(int k, vector<int>& nums) : a(nums), k(k) {}
    int add(int val) {
        a.push_back(val);
        sort(a.begin(), a.end());
        return a[a.size()-k];
    }
};
--- Java
static class KthLargest {
    List<Integer> a = new ArrayList<>();
    int k;
    KthLargest(int k, int[] nums) {
        this.k = k;
        for (int x : nums) a.add(x);
    }
    int add(int val) {
        a.add(val);
        Collections.sort(a);
        return a.get(a.size()-k);
    }
}
--- Python
class KthLargest:
    def __init__(self, k, nums):
        self.k = k
        self.a = list(nums)

    def add(self, val):
        self.a.append(val)
        self.a.sort()
        return self.a[-self.k]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m log m) upper bound per add** | Sort all m numbers. Construction takes O(n) for n initial values. |
| Space | **O(m)** | Every arrival stays in memory. |

## 2. Optimal — maintain a min-heap of size k

**Idea.** Once k values outrank an item, future insertions can never make that item necessary. Keep only the leaders.

1. Feed each starting value through the same insertion rule.
2. Push the arrival. If the size exceeds k, pop the minimum.
3. Return the smallest of the k survivors. This cutoff can only stay the same or rise.

**On the example**, 2 is discarded during construction. Adding 3 immediately discards 3 as well.

### Dry run

```trace
title: Five calls with k = 3
lang: cpp
h.push(val);
if (h.size() > k) h.pop();
return h.top();
===
1 | k=3 val=3 h=[3,4,5,8] | Start with 4, 5, 8.
2 | h=[4,5,8] | Remove 3.
3 | result=4 | Third largest.
1 | val=5 h=[4,5,5,8] | Duplicates count.
2 | h=[5,5,8] | Remove 4.
3 | result=5 | Cutoff rises.
1 | val=10 h=[5,5,8,10] | New maximum.
2 | h=[5,8,10] | Remove one 5.
3 | result=5 | Another 5 remains.
1 | val=9 h=[5,8,9,10] | New runner-up.
2 | h=[8,9,10] | Remove 5.
3 | result=8 | Cutoff rises again.
1 | val=4 h=[4,8,9,10] | Below the cutoff.
2 | h=[8,9,10] | Discard 4.
3 | result=8 | Same answer.
```

```code
--- C++
class KthLargest {
    priority_queue<int, vector<int>, greater<int>> h;
    int k;
public:
    KthLargest(int k, vector<int>& nums) : k(k) {
        for (int x : nums) add(x);
    }
    int add(int val) {
        h.push(val);
        if (h.size() > k) h.pop();
        return h.top();
    }
};
--- Java
static class KthLargest {
    PriorityQueue<Integer> h = new PriorityQueue<>();
    int k;
    KthLargest(int k, int[] nums) {
        this.k = k;
        for (int x : nums) add(x);
    }
    int add(int val) {
        h.offer(val);
        if (h.size() > k) h.poll();
        return h.peek();
    }
}
--- Python
import heapq

class KthLargest:
    def __init__(self, k, nums):
        self.k = k
        self.h = []
        for x in nums:
            self.add(x)

    def add(self, val):
        heapq.heappush(self.h, val)
        if len(self.h) > self.k:
            heapq.heappop(self.h)
        return self.h[0]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(log(k+1)) per add** | One push and at most one pop. Construction takes O(n log(k+1)). |
| Space | **O(k)** | Keep at most k values between calls. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Brute force — sort after each arrival | O(m log m) upper bound per add | O(m) | Short streams. |
| Optimal — maintain a min-heap of size k | O(log(k+1)) per add | O(k) | Long or unbounded streams. |

## Important points

> [!IMPORTANT]
> The heap belongs to the object and survives between calls.

> [!TIP]
> For k = 1 this tracks the running maximum.

> [!NOTE]
> During construction the heap can be short. Ignore those early return values.

## Common mistakes

> [!MISTAKE]
> Clearing the heap inside add loses previous arrivals.

> [!MISTAKE]
> Using a set merges equal values and changes ranks.

> [!MISTAKE]
> Popping at size k leaves only k − 1 candidates.

## Check yourself

```quiz
For k = 2, nums = [6], what does add(6) return?
+ 6
- 0
- 12
- Undefined
> Both copies take a place in the ranking.
```

```quiz
Can the kth largest decrease after an insertion once k items exist?
+ No
- Only with negatives
- Only with duplicates
- Always
> The previous k leaders are still present in the stream history.
```
