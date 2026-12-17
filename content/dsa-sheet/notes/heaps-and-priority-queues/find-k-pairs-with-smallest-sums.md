## The problem

Given two arrays sorted in nondecreasing order, return the **k pairs with the smallest sums**. Choose one entry from each array. Different index pairs can produce the same values.

> [!EXAMPLE]
> **Input:** a = [1, 7, 11], b = [2, 4, 6], k = 4
>
> **Output:** [[1, 2], [1, 4], [1, 6], [7, 2]]
>
> The first four sums are 3, 5, 7 and 9.

## 1. Brute force — sort every pair

**Idea.** For each value in a, pair it with every value in b. Sort the resulting m × n pairs by their sum. The example produces nine candidates even though we only need four.

```code
--- C++
vector<vector<int>> kSmallestPairs(vector<int>& a, vector<int>& b, int k) {
    vector<vector<int>> pairs;
    for (int x : a)
        for (int y : b) pairs.push_back({x, y});
    sort(pairs.begin(), pairs.end(), [](const auto& p, const auto& q) {
        return (long long)p[0]+p[1] < (long long)q[0]+q[1];
    });
    if (pairs.size() > k) pairs.resize(k);
    return pairs;
}
--- Java
static List<List<Integer>> kSmallestPairs(int[] a, int[] b, int k) {
    List<List<Integer>> pairs = new ArrayList<>();
    for (int x : a)
        for (int y : b) pairs.add(List.of(x, y));
    pairs.sort(Comparator.comparingLong(p -> (long)p.get(0)+p.get(1)));
    return pairs.subList(0, Math.min(k, pairs.size()));
}
--- Python
def k_smallest_pairs(a, b, k):
    pairs = [[x, y] for x in a for y in b]
    return sorted(pairs, key=sum)[:k]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(mn log(mn+1))** | Sort all combinations. |
| Space | **O(mn)** | Store the full product. |

## 2. Optimal — merge rows with a min-heap

**Idea.** Fix one value from a. As you move right in b, the sum can only increase.

```
           2   4   6
    1      3   5   7
    7      9  11  13
   11     13  15  17
```

1. Push the first sum of each of the first `min(m, k)` rows. Later rows already have k first entries no larger than their minimum.
2. Pop the smallest `(sum, i, j)`. Append `[a[i], b[j]]`.
3. Advance **only that row** to column `j+1` if it exists. Stop at k results or an empty heap.

The smallest unseen sum in each active row sits in the heap. Its minimum therefore wins globally. Each cell has a single route into the heap.

### Dry run

```trace
title: Read the four smallest cells
lang: cpp
while (!h.empty() && ans.size() < k) {
    auto [sum, i, j] = h.top(); h.pop();
    ans.push_back({a[i], b[j]});
    if (j+1 < b.size()) h.emplace((long long)a[i]+b[j+1], i, j+1);
}
===
1 | h=[3,9,13] k=4 ans=[] | Show heap sums in increasing order.
2 | sum=3 i=0 j=0 h=[9,13] | First cell of row zero.
3 | ans=[[1,2]] | Return values, not indices.
4 | h=[5,9,13] | Expose 1 + 4.
2 | sum=5 j=1 h=[9,13] | Same row wins again.
3 | ans=[[1,2],[1,4]] | Second pair.
4 | h=[7,9,13] | Expose 1 + 6.
2 | sum=7 j=2 h=[9,13] | Last cell in row zero.
3 | ans=[[1,2],[1,4],[1,6]] | Third pair.
4 | | Row zero is exhausted.
2 | sum=9 i=1 j=0 h=[13] | Row one wins.
3 | ans=[[1,2],[1,4],[1,6],[7,2]] | Four pairs collected.
4 | h=[11,13] | The next loop check stops.
```

```code
--- C++
vector<vector<int>> kSmallestPairs(vector<int>& a, vector<int>& b, int k) {
    using Entry = tuple<long long,int,int>;
    priority_queue<Entry, vector<Entry>, greater<Entry>> h;
    vector<vector<int>> ans;
    if (b.empty()) return ans;
    for (int i = 0; i < a.size() && i < k; i++)
        h.emplace((long long)a[i]+b[0], i, 0);
    while (!h.empty() && ans.size() < k) {
        auto [sum, i, j] = h.top(); h.pop();
        ans.push_back({a[i], b[j]});
        if (j+1 < b.size()) h.emplace((long long)a[i]+b[j+1], i, j+1);
    }
    return ans;
}
--- Java
static List<List<Integer>> kSmallestPairs(int[] a, int[] b, int k) {
    List<List<Integer>> ans = new ArrayList<>();
    if (b.length == 0) return ans;
    PriorityQueue<int[]> h = new PriorityQueue<>(
        Comparator.comparingLong(p -> (long)a[p[0]] + b[p[1]]));
    for (int i = 0; i < Math.min(a.length, k); i++) h.offer(new int[]{i, 0});
    while (!h.isEmpty() && ans.size() < k) {
        int[] p = h.poll();
        int i = p[0], j = p[1];
        ans.add(List.of(a[i], b[j]));
        if (j+1 < b.length) h.offer(new int[]{i, j+1});
    }
    return ans;
}
--- Python
import heapq

def k_smallest_pairs(a, b, k):
    if not b:
        return []
    h = [(a[i]+b[0], i, 0) for i in range(min(len(a), k))]
    heapq.heapify(h)
    ans = []
    while h and len(ans) < k:
        _, i, j = heapq.heappop(h)
        ans.append([a[i], b[j]])
        if j+1 < len(b):
            heapq.heappush(h, (a[i]+b[j+1], i, j+1))
    return ans
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(k log(r+1))** | r = min(m, k). Seed r rows, then pop up to k times for nonempty arrays. |
| Space | **O(r) auxiliary** | One candidate per row, plus O(k) output. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Brute force — sort every pair | O(mn log(mn+1)) | O(mn) | Check small inputs. |
| Optimal — merge rows with a min-heap | O(k log(r+1)) | O(r) auxiliary | Sorted inputs and few requested pairs. |

## Important points

> [!IMPORTANT]
> Equal sums may be returned in either order.

> [!TIP]
> Use the shorter array for rows to shrink the heap, restoring the original pair order when you output.

> [!NOTE]
> A wide sum avoids overflow when comparing large values.

## Common mistakes

> [!MISTAKE]
> Pushing both the right and lower neighbours can enqueue the same cell twice.

> [!MISTAKE]
> Removing duplicate values loses valid index pairs.

> [!MISTAKE]
> Continuing after the heap empties reads a missing candidate.

## Check yourself

```quiz
For a = [1, 1], b = [2], k = 2, what do we return?
+ [[1,2],[1,2]]
- [[1,2]]
- [[1,1]]
- []
> The two ones have distinct indices.
```

```quiz
After popping cell (2, 3), which cell may enter next from this row?
+ (2, 4)
- (3, 3)
- (3, 4)
- (2, 2)
> The row stays fixed while the column advances.
```
