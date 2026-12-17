## The problem

Find the smallest inclusive range `[L, R]` containing at least one number from each of k nonempty sorted lists. Minimize `R-L`. For equal widths choose the smaller L.

> [!EXAMPLE]
> **Input:** lists = [[4, 10, 15, 24], [0, 9, 12, 20], [5, 18, 22, 30]]
>
> **Output:** [20, 24]
>
> 24 represents the first list, 20 the second and 22 the third. Width is 4.

## 1. Brute force — try every left endpoint

**Idea.** Shrink a valid interval until its left edge touches an input number. For every such L, binary search each list for its first value at least L. The largest of those choices is the smallest possible R for this L. If any search fails, skip L.

```code
--- C++
vector<int> smallestRange(vector<vector<int>>& a) {
    int l = 0, r = INT_MAX;
    for (auto& row : a) for (int x : row) {
        int y = x;
        bool ok = true;
        for (auto& b : a) {
            auto it = lower_bound(b.begin(), b.end(), x);
            if (it == b.end()) { ok = false; break; }
            y = max(y, *it);
        }
        if (ok && (y-x < r-l || (y-x == r-l && x < l))) {
            l = x;
            r = y;
        }
    }
    return {l, r};
}
--- Java
static int[] smallestRange(List<List<Integer>> a) {
    int l = 0, r = Integer.MAX_VALUE;
    for (List<Integer> row : a) for (int x : row) {
        int y = x;
        boolean ok = true;
        for (List<Integer> b : a) {
            int i = Collections.binarySearch(b, x);
            if (i < 0) i = -i-1;
            if (i == b.size()) { ok = false; break; }
            y = Math.max(y, b.get(i));
        }
        if (ok && (y-x < r-l || (y-x == r-l && x < l))) {
            l = x;
            r = y;
        }
    }
    return new int[]{l, r};
}
--- Python
from bisect import bisect_left

def smallest_range(a):
    best = (float("inf"), 0)
    for row in a:
        for x in row:
            y = x
            for b in a:
                i = bisect_left(b, x)
                if i == len(b):
                    break
                y = max(y, b[i])
            else:
                best = min(best, (y-x, x))
    width, l = best
    return [l, l+width]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(Nk log(m+1))** | N total entries and maximum row size m, assuming random access. |
| Space | **O(1) auxiliary** | Keep only the current endpoints and best answer. |

## 2. Optimal — advance the minimum

**Idea.** Keep one entry per list. The heap gives the smallest selected value L. Track the largest selected value R separately.

1. Start with each list’s first entry. Record the current range before removing anything.
2. Advancing a nonminimum can only keep or raise R while L stays in place. The only way to improve is to advance a list holding L.
3. Replace its entry with the next one and update R. Stop when that list runs out.

Left endpoints appear in increasing or equal order. Updating only on **strict improvement** automatically keeps the earlier start in a tie.

### Dry run

```trace
title: Compare each complete range
lang: cpp
auto [x, i, j] = h.top(); h.pop();
if (high-x < r-l) { l = x; r = high; }
if (j+1 == a[i].size()) break;
int y = a[i][j+1];
high = max(high, y);
h.emplace(y, i, j+1);
===
1 | x=0 high=5 best=[0,5] | Start with 0, 4, 5.
6 | y=9 high=9 h=[4,5,9] | Advance the second list.
2 | x=4 | Width 5 ties. Keep the earlier start.
6 | y=10 high=10 h=[5,9,10] | Advance the first list.
2 | x=5 | Another width 5.
6 | y=18 high=18 h=[9,10,18] | Advance the third list.
6 | x=9 y=12 h=[10,12,18] | Width 9 loses. Replace 9.
6 | x=10 y=15 h=[12,15,18] | Width 8 loses.
6 | x=12 y=20 high=20 h=[15,18,20] | Width 6 loses.
6 | x=15 y=24 high=24 h=[18,20,24] | Width 5 ties.
6 | x=18 y=22 h=[20,22,24] | Width 6 loses.
2 | x=20 best=[20,24] | Width 4 wins.
3 | | The second list ends. Keep this final improvement.
```

```code
--- C++
vector<int> smallestRange(vector<vector<int>>& a) {
    using E = tuple<int,int,int>;
    priority_queue<E, vector<E>, greater<E>> h;
    int high = INT_MIN;
    for (int i = 0; i < a.size(); i++) {
        h.emplace(a[i][0], i, 0);
        high = max(high, a[i][0]);
    }
    int l = get<0>(h.top()), r = high;
    while (true) {
        auto [x, i, j] = h.top(); h.pop();
        if (high-x < r-l) { l = x; r = high; }
        if (j+1 == a[i].size()) break;
        int y = a[i][j+1];
        high = max(high, y);
        h.emplace(y, i, j+1);
    }
    return {l, r};
}
--- Java
static int[] smallestRange(List<List<Integer>> a) {
    PriorityQueue<int[]> h = new PriorityQueue<>(Comparator.comparingInt(e -> e[0]));
    int high = Integer.MIN_VALUE;
    for (int i = 0; i < a.size(); i++) {
        int x = a.get(i).get(0);
        h.offer(new int[]{x, i, 0});
        high = Math.max(high, x);
    }
    int l = h.peek()[0], r = high;
    while (true) {
        int[] e = h.poll();
        int x = e[0], i = e[1], j = e[2];
        if (high-x < r-l) { l = x; r = high; }
        if (j+1 == a.get(i).size()) break;
        int y = a.get(i).get(j+1);
        high = Math.max(high, y);
        h.offer(new int[]{y, i, j+1});
    }
    return new int[]{l, r};
}
--- Python
import heapq

def smallest_range(a):
    h = [(row[0], i, 0) for i, row in enumerate(a)]
    heapq.heapify(h)
    high = max(row[0] for row in a)
    l, r = h[0][0], high
    while True:
        x, i, j = heapq.heappop(h)
        if high-x < r-l:
            l, r = x, high
        if j+1 == len(a[i]):
            return [l, r]
        y = a[i][j+1]
        high = max(high, y)
        heapq.heappush(h, (y, i, j+1))
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(N log(k+1))** | Each of N entries enters the heap at most once. |
| Space | **O(k)** | Exactly one live candidate per list before each pop. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Brute force — try every left endpoint | O(Nk log(m+1)) | O(1) auxiliary | Tiny lists or a reference implementation. |
| Optimal — advance the minimum | O(N log(k+1)) | O(k) | Sorted lists with many entries. |

## Important points

> [!IMPORTANT]
> The range must cover each list, even when several lists contribute the same value.

> [!TIP]
> The maximum never decreases because the replacement comes from a sorted list.

> [!NOTE]
> The code uses the problem’s bounded values. For unrestricted signed integers, widen before subtracting.

## Common mistakes

> [!MISTAKE]
> Stopping before scoring the final range misses the example’s winner.

> [!MISTAKE]
> Taking k nearby numbers without tracking their lists may miss a list.

> [!MISTAKE]
> Starting high at zero breaks all-negative inputs.

## Check yourself

```quiz
What wins between [2, 6] and [7, 11]?
+ [2, 6]
- [7, 11]
- [2, 11]
- Either
> Equal widths favour the smaller start.
```

```quiz
Every list contains 8. What is the smallest possible width?
+ 0
- 1
- 8
- k
> The single point [8,8] covers every list.
```
