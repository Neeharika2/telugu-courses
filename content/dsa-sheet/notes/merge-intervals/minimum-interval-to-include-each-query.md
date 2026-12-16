## The problem

The **size** of an interval `[left, right]` is `right − left + 1`. For each number `q` in `queries`, return the size of the **smallest interval that contains q** (`left <= q <= right`), or **-1** if no interval does.

> [!EXAMPLE]
> **Input:** intervals = [[1, 4], [2, 4], [3, 6], [4, 4]], queries = [2, 3, 4, 5]
>
> **Output:** [3, 3, 1, 4]

For q = 2, both [1, 4] (size 4) and [2, 4] (size 3) contain it, so the answer is 3.

## 1. Brute force: check every interval for each query

**Idea.** For each query, look at all the intervals and remember the smallest one that contains it.

1. For each query `q`, set `best = -1`.
2. For each interval with `left <= q <= right`: if `best` is -1, or this one is smaller, store its size.
3. Put `best` in the answer.

**On the example:**

- q = 2: [1, 4] has size 4, [2, 4] has size 3 → **3**
- q = 3: sizes 4, 3 and 4 → **3**
- q = 4: all four contain it, and [4, 4] has size 1 → **1**
- q = 5: only [3, 6] → **4**

```code
--- C++
vector<int> minInterval(vector<vector<int>>& intervals, vector<int>& queries) {
    vector<int> ans;
    for (int q : queries) {
        int best = -1;
        for (auto& iv : intervals) {
            int size = iv[1] - iv[0] + 1;
            if (iv[0] <= q && q <= iv[1] && (best == -1 || size < best))
                best = size;
        }
        ans.push_back(best);
    }
    return ans;
}
--- Java
static int[] minInterval(int[][] intervals, int[] queries) {
    int[] ans = new int[queries.length];
    for (int k = 0; k < queries.length; k++) {
        int q = queries[k], best = -1;
        for (int[] iv : intervals) {
            int size = iv[1] - iv[0] + 1;
            if (iv[0] <= q && q <= iv[1] && (best == -1 || size < best))
                best = size;
        }
        ans[k] = best;
    }
    return ans;
}
--- Python
def min_interval(intervals: list[list[int]], queries: list[int]) -> list[int]:
    ans = []
    for q in queries:
        best = -1
        for left, right in intervals:
            size = right - left + 1
            if left <= q <= right and (best == -1 or size < best):
                best = size
        ans.append(best)
    return ans
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n · q)** | All n intervals for each of the q queries. With 100 000 of each, that's 10 billion checks. |
| Space | **O(1)** extra | Plus the answer. |

**What slows it down:** nearby queries are contained in almost the same intervals, but each query starts its search from zero.

## 2. Optimal: sorted queries and a min-heap

**Idea.** Answer the queries from **smallest to largest**. As q grows:

- intervals **open** when `left <= q`, and never un-open. Sorted by left, they can be added one after another
- intervals **expire** when `right < q`, and never come back
- among the open ones, we want the **smallest size**: that's what a min-heap gives us

Each heap entry is a pair `(size, right)`: the size to compare by, and the right end to see whether it has expired.

**Steps:**

1. Sort the intervals by `left`. Sort the queries, but remember each one's **original position**.
2. For each query q, in order:
   - **Add** every interval with `left <= q` to the heap.
   - **Remove** the top while its `right < q`: it has expired.
   - The top, if there is one, is the smallest interval containing q.
3. Write the result at the query's original position.

> [!IMPORTANT]
> Expired intervals can stay **deeper** in the heap, and that's fine. They only matter when they reach the top, and then they're removed. This is called **lazy deletion**.

### Dry run

```trace
title: intervals = [[1,4],[2,4],[3,6],[4,4]], queries = [2,3,4,5]
lang: cpp
for (int k : order) {
    int q = queries[k];
    while (i < (int)intervals.size() && intervals[i][0] <= q) {
        int left = intervals[i][0], right = intervals[i][1];
        open.push({right - left + 1, right});
        i++;
    }
    while (!open.empty() && open.top().second < q) open.pop();
    if (!open.empty()) ans[k] = open.top().first;
}
return ans;
===
1 | intervals=[[1,4],[2,4],[3,6],[4,4]] queries=[2,3,4,5] heap=[] ans=[-1,-1,-1,-1] i=0@intervals k=0@queries | Both lists are already sorted here. The heap holds [size, right] pairs, smallest size first. In the code it's called open.
2 | q=2 | The first query.
5 | heap=[[4,4]] i=1@intervals | [1, 4] starts by 2: add [size 4, right 4].
5 | heap=[[3,4],[4,4]] i=2@intervals | [2, 4] starts by 2: add [3, 4]. [3, 6] doesn't start by 2, so stop.
9 | ans[0]=3 | The top is [3, 4]. It reaches 4 >= 2, so it contains 2: the answer is 3.
2 | k=1@queries q=3 | The next query.
5 | heap=[[3,4],[4,4],[4,6]] i=3@intervals | [3, 6] starts by 3: add [4, 6].
9 | ans[1]=3 | The top is still [3, 4]: the answer is 3.
2 | k=2@queries q=4 | The next query.
5 | heap=[[1,4],[3,4],[4,4],[4,6]] -i | [4, 4] starts by 4: add [1, 4]. All intervals have been added.
9 | ans[2]=1 | The top is [1, 4]: the answer is 1.
2 | k=3@queries q=5 | The last query.
8 | heap=[[3,4],[4,4],[4,6]] | The top [1, 4] ends at 4 < 5: expired, remove it.
8 | heap=[[4,4],[4,6]] | [3, 4] has expired too.
8 | heap=[[4,6]] | So has [4, 4]. Now the top reaches 6 >= 5.
9 | ans[3]=4 | The top is [4, 6]: the answer is 4.
11 | -k -q | Return [3, 3, 1, 4].
```

```code
--- C++
vector<int> minInterval(vector<vector<int>>& intervals, vector<int>& queries) {
    sort(intervals.begin(), intervals.end());
    vector<int> order(queries.size());
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(),
         [&](int a, int b) { return queries[a] < queries[b]; });
    vector<int> ans(queries.size(), -1);
    priority_queue<pair<int, int>, vector<pair<int, int>>,
                   greater<pair<int, int>>> open;
    int i = 0;
    for (int k : order) {
        int q = queries[k];
        while (i < (int)intervals.size() && intervals[i][0] <= q) {
            int left = intervals[i][0], right = intervals[i][1];
            open.push({right - left + 1, right});
            i++;
        }
        while (!open.empty() && open.top().second < q) open.pop();
        if (!open.empty()) ans[k] = open.top().first;
    }
    return ans;
}
--- Java
static int[] minInterval(int[][] intervals, int[] queries) {
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
    Integer[] order = new Integer[queries.length];
    for (int k = 0; k < order.length; k++) order[k] = k;
    Arrays.sort(order, (a, b) -> Integer.compare(queries[a], queries[b]));
    int[] ans = new int[queries.length];
    Arrays.fill(ans, -1);
    PriorityQueue<int[]> open =
        new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
    int i = 0;
    for (int k : order) {
        int q = queries[k];
        while (i < intervals.length && intervals[i][0] <= q) {
            int left = intervals[i][0], right = intervals[i][1];
            open.add(new int[]{right - left + 1, right});
            i++;
        }
        while (!open.isEmpty() && open.peek()[1] < q) open.poll();
        if (!open.isEmpty()) ans[k] = open.peek()[0];
    }
    return ans;
}
--- Python
import heapq

def min_interval(intervals: list[list[int]], queries: list[int]) -> list[int]:
    intervals.sort()
    order = sorted(range(len(queries)), key=lambda k: queries[k])
    ans = [-1] * len(queries)
    open_now = []
    i = 0
    for k in order:
        q = queries[k]
        while i < len(intervals) and intervals[i][0] <= q:
            left, right = intervals[i]
            heapq.heappush(open_now, (right - left + 1, right))
            i += 1
        while open_now and open_now[0][1] < q:
            heapq.heappop(open_now)
        if open_now:
            ans[k] = open_now[0][0]
    return ans
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n + q log q)** | Two sorts; each interval enters and leaves the heap at most once. |
| Space | **O(n + q)** | The heap and the query order. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every interval per query | O(n · q) | O(1) | To state the idea, or for a few queries. |
| **Sorted queries + min-heap** | **O(n log n + q log q)** | **O(n + q)** | The expected answer. |

## Important points

> [!TIP]
> Answering the queries in an order that suits **you**, then putting the results back in the original order, is called working **offline**. It's allowed whenever you get all the queries at once.

## Common mistakes

> [!MISTAKE]
> Forgetting the original positions. The answers must be in the order the queries were **given**, not in sorted order.

> [!MISTAKE]
> Ordering the heap by `right` instead of by **size**. The top would then be the interval that expires first, not the smallest one.

## Check yourself

```quiz
The heap holds (2, 5), (3, 9) and (6, 7) as (size, right) pairs. The next query is 8, and no new interval opens. What's the answer?
- 2
+ 3
- 6
> (2, 5) ends at 5 < 8, so it's removed. The new top, (3, 9), reaches 9 and contains 8. The expired (6, 7) is still in the heap, but it isn't on top, so it does no harm.
```
