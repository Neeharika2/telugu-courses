## The problem

Return the **k distinct values** that appear most often, in any order. Assume the set of winners is unique and k is valid.

> [!EXAMPLE]
> **Input:** nums = [4, 4, 1, 1, 1, 9], k = 2
>
> **Output:** [1, 4]
>
> 1 appears three times, 4 twice and 9 once. The largest number has the smallest count.

## 1. Brute force — sort by count

**Idea.** Count values in a map, then sort the m distinct keys by decreasing frequency. Take the first k. For the example, the sorted (count, value) pairs are (3, 1), (2, 4), (1, 9).

```code
--- C++
vector<int> topKFrequent(vector<int>& a, int k) {
    unordered_map<int,int> count;
    for (int x : a) count[x]++;
    vector<pair<int,int>> pairs;
    for (auto [x, f] : count) pairs.push_back({f, x});
    sort(pairs.rbegin(), pairs.rend());
    vector<int> ans;
    for (int i = 0; i < k; i++) ans.push_back(pairs[i].second);
    return ans;
}
--- Java
static int[] topKFrequent(int[] a, int k) {
    Map<Integer,Integer> count = new HashMap<>();
    for (int x : a) count.merge(x, 1, Integer::sum);
    List<Integer> keys = new ArrayList<>(count.keySet());
    keys.sort((x, y) -> Integer.compare(count.get(y), count.get(x)));
    int[] ans = new int[k];
    for (int i = 0; i < k; i++) ans[i] = keys.get(i);
    return ans;
}
--- Python
from collections import Counter

def top_k_frequent(a, k):
    count = Counter(a)
    return sorted(count, key=count.get, reverse=True)[:k]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n + m log m) expected** | Count n entries and sort m keys. |
| Space | **O(m)** | Map and sorted keys. |

## 2. Better — min-heap by frequency

**Idea.** Insert each distinct key once with its final count. Whenever there are k + 1 candidates, remove the least frequent. For k = 2, the pair (1, 9) is evicted regardless of insertion order.

```code
--- C++
vector<int> topKFrequent(vector<int>& a, int k) {
    unordered_map<int,int> count;
    for (int x : a) count[x]++;
    using Item = pair<int,int>;
    priority_queue<Item, vector<Item>, greater<Item>> h;
    for (auto [x, f] : count) {
        h.push({f, x});
        if (h.size() > k) h.pop();
    }
    vector<int> ans;
    while (!h.empty()) {
        ans.push_back(h.top().second);
        h.pop();
    }
    return ans;
}
--- Java
static int[] topKFrequent(int[] a, int k) {
    Map<Integer,Integer> count = new HashMap<>();
    for (int x : a) count.merge(x, 1, Integer::sum);
    PriorityQueue<Integer> h = new PriorityQueue<>(Comparator.comparingInt(count::get));
    for (int x : count.keySet()) {
        h.offer(x);
        if (h.size() > k) h.poll();
    }
    int[] ans = new int[k];
    for (int i = 0; i < k; i++) ans[i] = h.poll();
    return ans;
}
--- Python
from collections import Counter
import heapq

def top_k_frequent(a, k):
    count = Counter(a)
    h = []
    for x, f in count.items():
        heapq.heappush(h, (f, x))
        if len(h) > k:
            heapq.heappop(h)
    return [x for f, x in h]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n + m log(k+1)) expected** | Each distinct key competes once. |
| Space | **O(m + k)** | Map plus a bounded heap. |

## 3. Optimal — bucket by frequency

**Idea.** Values can be huge or negative, but their counts always lie between 1 and n. Use a count as an array index.

1. Count each value.
2. Append each key `x` to the list at `bucket[count[x]]`.
3. Scan from n down to 1. Return as soon as k keys have been collected.

Each key appears in exactly one bucket. The nested loop visits at most m keys across all buckets.

### Dry run

```trace
title: Read the busiest buckets first
lang: cpp
for (auto [x, f] : count) bucket[f].push_back(x);
vector<int> ans;
for (int f = n; f > 0; f--) {
    for (int x : bucket[f]) {
        ans.push_back(x);
        if (ans.size() == k) return ans;
    }
}
===
1 | x=4 f=2 b2=[4] | Two appearances.
1 | x=1 f=3 b3=[1] | Three appearances.
1 | x=9 f=1 b1=[9] | One appearance.
2 | ans=[] k=2 | Start collecting.
3 | f=6 | Buckets 6, 5 and 4 are empty.
4 | f=3 x=1 | First nonempty bucket.
5 | ans=[1] | One more needed.
4 | f=2 x=4 | Next highest frequency.
5 | ans=[1,4] | Two distinct keys.
6 | | Stop before bucket 1.
```

```code
--- C++
vector<int> topKFrequent(vector<int>& a, int k) {
    unordered_map<int,int> count;
    for (int x : a) count[x]++;
    int n = a.size();
    vector<vector<int>> bucket(n+1);
    for (auto [x, f] : count) bucket[f].push_back(x);
    vector<int> ans;
    for (int f = n; f > 0; f--) {
        for (int x : bucket[f]) {
            ans.push_back(x);
            if (ans.size() == k) return ans;
        }
    }
    return ans;
}
--- Java
static int[] topKFrequent(int[] a, int k) {
    Map<Integer,Integer> count = new HashMap<>();
    for (int x : a) count.merge(x, 1, Integer::sum);
    List<List<Integer>> bucket = new ArrayList<>();
    for (int i = 0; i <= a.length; i++) bucket.add(new ArrayList<>());
    count.forEach((x, f) -> bucket.get(f).add(x));
    int[] ans = new int[k];
    int i = 0;
    for (int f = a.length; f > 0; f--) {
        for (int x : bucket.get(f)) {
            ans[i++] = x;
            if (i == k) return ans;
        }
    }
    return ans;
}
--- Python
from collections import Counter

def top_k_frequent(a, k):
    count = Counter(a)
    bucket = [[] for _ in range(len(a)+1)]
    for x, f in count.items():
        bucket[f].append(x)
    ans = []
    for f in range(len(a), 0, -1):
        for x in bucket[f]:
            ans.append(x)
            if len(ans) == k:
                return ans
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n) expected** | Hash counting and one descending scan. |
| Space | **O(n)** | n + 1 buckets hold m keys total. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Brute force — sort by count | O(n + m log m) expected | O(m) | You need a full ranking. |
| Better — min-heap by frequency | O(n + m log(k+1)) expected | O(m + k) | Small k and many repeated values. |
| Optimal — bucket by frequency | O(n) expected | O(n) | Linear time with space for n buckets. |

## Important points

> [!IMPORTANT]
> Hash map costs here assume average constant-time operations.

> [!TIP]
> Several values may have the same count. Give each bucket a list.

> [!NOTE]
> The heap can save memory when m is much smaller than n.

## Common mistakes

> [!MISTAKE]
> Ordering the heap by numeric value keeps 9 in the example.

> [!MISTAKE]
> Allocating n buckets misses index n when every value is equal.

> [!MISTAKE]
> In Python, [[]] * (n+1) shares a single list across every bucket.

## Check yourself

```quiz
For [8, 8, 2, 2, 2], which bucket receives 8?
+ 2
- 8
- 3
- 5
> The index is its count, which is two.
```

```quiz
Why does the inner bucket loop visit at most m keys overall?
+ Each distinct key is inserted once
- Every bucket has one key
- k must equal m
- The buckets are sorted
> Each key has just one final count.
```
