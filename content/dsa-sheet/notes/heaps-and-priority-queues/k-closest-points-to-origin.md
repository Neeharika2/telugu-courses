## The problem

Given points `[x, y]`, return the **k closest** to (0, 0) by Euclidean distance, in any order. Assume the answer is unique apart from ordering.

> [!EXAMPLE]
> **Input:** points = [[3, 3], [5, -1], [-2, 4]], k = 2
>
> **Output:** [[3, 3], [-2, 4]]
>
> Squared distances are 18, 26 and 20. The two smallest are 18 and 20.

## 1. Brute force — sort by distance

**Idea.** The distance is `sqrt(x² + y²)`. Square root preserves order for nonnegative numbers, so sorting by `x² + y²` gives the same ranking using integers. Take the first k points.

```code
--- C++
long long dist(const vector<int>& p) {
    return 1LL*p[0]*p[0] + 1LL*p[1]*p[1];
}

vector<vector<int>> kClosest(vector<vector<int>>& points, int k) {
    sort(points.begin(), points.end(), [](const auto& a, const auto& b) {
        return dist(a) < dist(b);
    });
    return {points.begin(), points.begin()+k};
}
--- Java
static long dist(int[] p) {
    return (long)p[0]*p[0] + (long)p[1]*p[1];
}

static int[][] kClosest(int[][] points, int k) {
    Arrays.sort(points, Comparator.comparingLong(p -> dist(p)));
    return Arrays.copyOf(points, k);
}
--- Python
def k_closest(points, k):
    points.sort(key=lambda p: p[0]**2 + p[1]**2)
    return points[:k]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | Sort all n distances. |
| Space | **O(n) upper bound** | Sorting workspace varies by language, plus k output points. |

## 2. Optimal for streaming — max-heap of size k

**Idea.** Imagine keeping two seats for the closest points. When a third point arrives, ask which of the three is farthest. That is the point to evict.

1. Store a distance and a way to recover the original point.
2. On overflow, remove the largest squared distance.
3. Return all survivors. The order of the result is free.

**Why it works.** Once a point loses its seat, at least k points are already as close or closer. Future arrivals cannot improve its rank.

### Dry run

```trace
title: Keep distances 18 and 20
lang: cpp
for (int i = 0; i < points.size(); i++) {
    h.push({dist(points[i]), i});
    if (h.size() > k) h.pop();
}
while (!h.empty()) {
    ans.push_back(points[h.top().second]);
    h.pop();
}
===
2 | i=0 k=2 h=[18] ans=[] | Show distances only. 3² + 3² gives 18.
2 | i=1 h=[26,18] | The farthest is at the root.
3 | | Both fit.
2 | i=2 h=[26,20,18] | New point has distance squared 20.
3 | h=[20,18] | Evict 26.
6 | ans=[[-2,4]] | Retrieve the point at distance squared 20.
7 | h=[18] | One left.
6 | ans=[[-2,4],[3,3]] | Either output order works.
7 | h=[] | Done.
```

```code
--- C++
long long dist(const vector<int>& p) {
    return 1LL*p[0]*p[0] + 1LL*p[1]*p[1];
}

vector<vector<int>> kClosest(vector<vector<int>>& points, int k) {
    priority_queue<pair<long long,int>> h;
    for (int i = 0; i < points.size(); i++) {
        h.push({dist(points[i]), i});
        if (h.size() > k) h.pop();
    }
    vector<vector<int>> ans;
    while (!h.empty()) {
        ans.push_back(points[h.top().second]);
        h.pop();
    }
    return ans;
}
--- Java
static long dist(int[] p) {
    return (long)p[0]*p[0] + (long)p[1]*p[1];
}

static int[][] kClosest(int[][] points, int k) {
    PriorityQueue<int[]> h = new PriorityQueue<>(
        (a, b) -> Long.compare(dist(b), dist(a)));
    for (int[] p : points) {
        h.offer(p);
        if (h.size() > k) h.poll();
    }
    return h.toArray(new int[0][]);
}
--- Python
import heapq

def k_closest(points, k):
    h = []
    for i, (x, y) in enumerate(points):
        heapq.heappush(h, (-(x*x + y*y), i))
        if len(h) > k:
            heapq.heappop(h)
    return [points[i] for _, i in h]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log(k+1))** | At most k + 1 entries compete at a time. |
| Space | **O(k)** | The heap and result each hold up to k entries. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Brute force — sort by distance | O(n log n) | O(n) upper bound | You want a distance ranking. |
| Optimal for streaming — max-heap of size k | O(n log(k+1)) | O(k) | Small k or one pass over candidates. |

## Important points

> [!IMPORTANT]
> Keep the original coordinates, including their signs. Squaring loses sign information.

> [!TIP]
> For a mutable array, quickselect on squared distance also gives expected O(n) time. Stop when the first k positions contain the winners.

> [!NOTE]
> Widen before multiplication in C++ and Java to avoid overflow under typical coordinate bounds.

## Common mistakes

> [!MISTAKE]
> Using a positive-distance min-heap and popping on overflow removes the closest point.

> [!MISTAKE]
> Using absolute x plus absolute y measures Manhattan distance.

> [!MISTAKE]
> Storing a single point per distance overwrites ties.

## Check yourself

```quiz
Which is closer, [0, 5] or [3, 3]?
+ [3, 3]
- [0, 5]
- They tie
- Depends on k
> 18 is smaller than 25.
```

```quiz
Which distance leaves a full heap when 7 joins squared distances 4 and 9 with k = 2?
+ 9
- 4
- 7
- None
> Evict the farthest of the three candidates.
```
