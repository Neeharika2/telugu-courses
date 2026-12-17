## The problem

Design `MedianFinder` with `addNum(x)` and `findMedian()`. For an odd count return the middle value in sorted order. For an even count return the average of the two middle values. Queries come after at least one insertion.

> [!EXAMPLE]
> **Input:** add 5, add 2, query, add 8, query, add 3, query
>
> **Output:** [3.5, 5, 4]
>
> The sorted snapshots are [2,5], [2,5,8] and [2,3,5,8].

## 1. Brute force — sort on every query

**Idea.** Append incoming numbers immediately. Before a query, sort all n numbers. The two central indices are `(n-1)/2` and `n/2` using integer division. For odd n they coincide.

```code
--- C++
class MedianFinder {
    vector<int> a;
public:
    void addNum(int x) { a.push_back(x); }
    double findMedian() {
        sort(a.begin(), a.end());
        int n = a.size();
        return ((double)a[(n-1)/2] + a[n/2]) / 2;
    }
};
--- Java
static class MedianFinder {
    List<Integer> a = new ArrayList<>();
    void addNum(int x) { a.add(x); }
    double findMedian() {
        Collections.sort(a);
        int n = a.size();
        return ((double)a.get((n-1)/2) + a.get(n/2)) / 2;
    }
}
--- Python
class MedianFinder:
    def __init__(self):
        self.a = []

    def addNum(self, x):
        self.a.append(x)

    def findMedian(self):
        self.a.sort()
        n = len(self.a)
        return (self.a[(n-1)//2] + self.a[n//2]) / 2
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(1) amortized add, O(n log n) query** | Append quickly and sort before reading. |
| Space | **O(n)** | Retain the stream. |

## 2. Better — insert into a sorted array

**Idea.** Binary search locates the new number in O(log n). Inserting 3 into [2,5,8] still shifts 5 and 8 one place right. In exchange, both middle positions are always ready.

```code
--- C++
class MedianFinder {
    vector<int> a;
public:
    void addNum(int x) {
        a.insert(lower_bound(a.begin(), a.end(), x), x);
    }
    double findMedian() {
        int n = a.size();
        return ((double)a[(n-1)/2] + a[n/2]) / 2;
    }
};
--- Java
static class MedianFinder {
    List<Integer> a = new ArrayList<>();
    void addNum(int x) {
        int i = Collections.binarySearch(a, x);
        a.add(i < 0 ? -i-1 : i, x);
    }
    double findMedian() {
        int n = a.size();
        return ((double)a.get((n-1)/2) + a.get(n/2)) / 2;
    }
}
--- Python
from bisect import insort

class MedianFinder:
    def __init__(self):
        self.a = []

    def addNum(self, x):
        insort(self.a, x)

    def findMedian(self):
        n = len(self.a)
        return (self.a[(n-1)//2] + self.a[n//2]) / 2
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n) add, O(1) query** | Shifting entries dominates the binary search. |
| Space | **O(n)** | One sorted array. |

## 3. Optimal — balance two heaps

**Idea.** We only read the **largest of the lower half** and the **smallest of the upper half**. Use a max-heap `lo` and a min-heap `hi`.

1. Push x into lo. Move its maximum to hi. This leaves all lower values at most every upper value.
2. If hi now has more entries, move its minimum back to lo. The lower half has either the same size or one extra.
3. With one extra, return the top of lo. With equal sizes, average the two tops.

After inserting 3, the split is `[2,3] / [5,8]`. Only 3 and 5 matter for the answer.

### Dry run

```trace
title: Move boundary values between heaps
lang: cpp
lo.push(x);
hi.push(lo.top()); lo.pop();
if (hi.size() > lo.size()) {
    lo.push(hi.top()); hi.pop();
}
===
1 | x=5 lo=[5] hi=[] | Lower heap shows its maximum first.
2 | lo=[] hi=[5] | Transfer the maximum.
4 | lo=[5] hi=[] | Restore the extra item to lo.
1 | x=2 lo=[5,2] | Add 2.
2 | lo=[2] hi=[5] | Equal sizes. Median is 3.5.
1 | x=8 lo=[8,2] | Add 8.
2 | lo=[2] hi=[5,8] | Upper half is larger.
4 | lo=[5,2] hi=[8] | Median is 5.
1 | x=3 lo=[5,3,2] | Add 3.
2 | lo=[3,2] hi=[5,8] | Equal sizes. Median is (3 + 5) / 2 = 4.
```

```code
--- C++
class MedianFinder {
    priority_queue<int> lo;
    priority_queue<int, vector<int>, greater<int>> hi;
public:
    void addNum(int x) {
        lo.push(x);
        hi.push(lo.top()); lo.pop();
        if (hi.size() > lo.size()) {
            lo.push(hi.top()); hi.pop();
        }
    }
    double findMedian() {
        if (lo.size() > hi.size()) return lo.top();
        return ((double)lo.top() + hi.top()) / 2;
    }
};
--- Java
static class MedianFinder {
    PriorityQueue<Integer> lo = new PriorityQueue<>(Comparator.reverseOrder());
    PriorityQueue<Integer> hi = new PriorityQueue<>();
    void addNum(int x) {
        lo.offer(x);
        hi.offer(lo.poll());
        if (hi.size() > lo.size()) lo.offer(hi.poll());
    }
    double findMedian() {
        if (lo.size() > hi.size()) return lo.peek();
        return ((double)lo.peek() + hi.peek()) / 2;
    }
}
--- Python
import heapq

class MedianFinder:
    def __init__(self):
        self.lo, self.hi = [], []

    def addNum(self, x):
        heapq.heappush(self.lo, -x)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))

    def findMedian(self):
        if len(self.lo) > len(self.hi):
            return -self.lo[0]
        return (-self.lo[0] + self.hi[0]) / 2
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(log(n+1)) add, O(1) query** | A constant number of heap operations per insertion. |
| Space | **O(n)** | The two heaps together hold n entries. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Brute force — sort on every query | O(1) amortized add, O(n log n) query | O(n) | Very few queries. |
| Better — insert into a sorted array | O(n) add, O(1) query | O(n) | Small streams with frequent queries. |
| Optimal — balance two heaps | O(log(n+1)) add, O(1) query | O(n) | Interleaved arrivals and median queries. |

## Important points

> [!IMPORTANT]
> Ordering and balance are separate conditions. Check both after every insertion.

> [!TIP]
> Convert to floating point before adding the two tops to avoid integer overflow.

> [!NOTE]
> Python negates only the lower heap.

## Common mistakes

> [!MISTAKE]
> Averaging the minimum and maximum gives the midrange.

> [!MISTAKE]
> Using integer division drops half units.

> [!MISTAKE]
> Popping on a query changes the next answer.

## Check yourself

```quiz
What is the median of [-4, -1, 3, 9]?
+ 1
- 2.5
- -1
- 3
> Average the two central values, −1 and 3.
```

```quiz
After seven insertions, how many values are in lo and hi?
+ 4 and 3
- 3 and 4
- 5 and 2
- 7 and 0
> This implementation gives lo the extra value.
```
