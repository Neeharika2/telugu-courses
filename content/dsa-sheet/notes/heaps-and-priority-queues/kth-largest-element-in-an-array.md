## The problem

Return the **kth largest** element of an unsorted array. Equal values occupy separate ranks. Assume `1 <= k <= n`.

> [!EXAMPLE]
> **Input:** nums = [4, 7, 1, 6], k = 2
>
> **Output:** 6
>
> Descending order is [7, 6, 4, 1]. The second entry is 6.

## 1. Brute force — sort the array

**Idea.** Sort ascending. The largest sits at `n-1`, the next at `n-2`, so read `n-k`. In [1, 4, 6, 7], index 2 holds 6.

```code
--- C++
int findKthLargest(vector<int>& a, int k) {
    sort(a.begin(), a.end());
    return a[a.size()-k];
}
--- Java
static int findKthLargest(int[] a, int k) {
    Arrays.sort(a);
    return a[a.length-k];
}
--- Python
def find_kth_largest(a, k):
    a.sort()
    return a[-k]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | Sort all positions. |
| Space | **O(n) upper bound** | Sorting workspace depends on language. Python can allocate a linear buffer. |

## 2. Better — keep k candidates

**Idea.** A min-heap holds the largest k values of the prefix. Push each element and discard the smallest on overflow. The heap root is the lowest qualifying value. This works even if you can only read the input once.

### Dry run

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

```code
--- C++
int findKthLargest(vector<int>& a, int k) {
    priority_queue<int, vector<int>, greater<int>> h;
    for (int x : a) {
        h.push(x);
        if (h.size() > k) h.pop();
    }
    return h.top();
}
--- Java
static int findKthLargest(int[] a, int k) {
    PriorityQueue<Integer> h = new PriorityQueue<>();
    for (int x : a) {
        h.offer(x);
        if (h.size() > k) h.poll();
    }
    return h.peek();
}
--- Python
import heapq

def find_kth_largest(a, k):
    h = []
    for x in a:
        heapq.heappush(h, x)
        if len(h) > k:
            heapq.heappop(h)
    return h[0]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log(k+1))** | The heap grows to k + 1 before trimming. |
| Space | **O(k)** | Only the current candidates are stored. |

## 3. Optimal on average — randomized quickselect

**Idea.** We need the value at one sorted index. A partition tells us which side contains that index.

1. Set `target = n-k`. Pick a random pivot value in the current range.
2. Move smaller values to the left and larger values to the right. The middle block `[lt, gt]` contains every copy of the pivot in the range.
3. If target is inside that block, return the pivot. Otherwise continue only on the side holding target.

> [!TIP]
> After swapping with the right end, check the incoming value again. After swapping with the left end, the incoming value is either the same item or a previously checked equal value.

### Dry run

```trace
title: One possible pivot choice, 6
lang: cpp
int lt = l, i = l, gt = r;
while (i <= gt) {
    if (a[i] < pivot) swap(a[lt++], a[i++]);
    else if (a[i] > pivot) swap(a[i], a[gt--]);
    else i++;
}
if (target < lt) r = lt-1;
else if (target > gt) l = gt+1;
else return pivot;
===
1 | a=[4,7,1,6] pivot=6 target=2 lt=0 i=0 gt=3 | Start with the entire range.
3 | lt=1 i=1 | 4 belongs on the left.
4 | a=[4,6,1,7] gt=2 | Move 7 right. Inspect the incoming 6 next.
5 | i=2 | 6 joins the equal block.
3 | a=[4,1,6,7] lt=2 i=3 | Move 1 before the equal block.
2 | | i passed gt.
9 | result=6 | Index 2 lies inside [2,2]. The left side remains unsorted.
```

```code
--- C++
int findKthLargest(vector<int>& a, int k) {
    mt19937 rng(random_device{}());
    int l = 0, r = (int)a.size()-1, target = a.size()-k;
    while (l <= r) {
        int pivot = a[uniform_int_distribution<int>(l, r)(rng)];
        int lt = l, i = l, gt = r;
        while (i <= gt) {
            if (a[i] < pivot) swap(a[lt++], a[i++]);
            else if (a[i] > pivot) swap(a[i], a[gt--]);
            else i++;
        }
        if (target < lt) r = lt-1;
        else if (target > gt) l = gt+1;
        else return pivot;
    }
    throw invalid_argument("invalid k");
}
--- Java
static void swap(int[] a, int i, int j) {
    int tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
}

static int findKthLargest(int[] a, int k) {
    Random rng = new Random();
    int l = 0, r = a.length-1, target = a.length-k;
    while (l <= r) {
        int pivot = a[l + rng.nextInt(r-l+1)];
        int lt = l, i = l, gt = r;
        while (i <= gt) {
            if (a[i] < pivot) swap(a, lt++, i++);
            else if (a[i] > pivot) swap(a, i, gt--);
            else i++;
        }
        if (target < lt) r = lt-1;
        else if (target > gt) l = gt+1;
        else return pivot;
    }
    throw new IllegalArgumentException("invalid k");
}
--- Python
import random

def find_kth_largest(a, k):
    l, r, target = 0, len(a)-1, len(a)-k
    while l <= r:
        pivot = a[random.randint(l, r)]
        lt, i, gt = l, l, r
        while i <= gt:
            if a[i] < pivot:
                a[lt], a[i] = a[i], a[lt]
                lt += 1
                i += 1
            elif a[i] > pivot:
                a[i], a[gt] = a[gt], a[i]
                gt -= 1
            else:
                i += 1
        if target < lt:
            r = lt-1
        elif target > gt:
            l = gt+1
        else:
            return pivot
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n) expected, O(n²) worst** | Random pivots usually shrink the range quickly. Repeated extreme pivots can remove just one item per pass. |
| Space | **O(1)** | The iterative partition rearranges the input in place. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Brute force — sort the array | O(n log n) | O(n) upper bound | You also want sorted data. |
| Better — keep k candidates | O(n log(k+1)) | O(k) | Small k or read-only input. |
| Optimal on average — randomized quickselect | O(n) expected, O(n²) worst | O(1) | A single rank in a mutable array. |

## Important points

> [!IMPORTANT]
> Sorting and quickselect change the array. The heap version leaves it intact.

> [!TIP]
> Three-way partitioning finishes all-equal input in one pass.

> [!NOTE]
> The target stays an absolute array index even as the search range shrinks.

## Common mistakes

> [!MISTAKE]
> Using k as a zero-based ascending index fails for most ranks.

> [!MISTAKE]
> Advancing i after a swap with gt can skip a smaller element.

> [!MISTAKE]
> Recursing into both sides does unnecessary sorting work.

## Check yourself

```quiz
What is the second largest of [5, 5, 2]?
+ 5
- 2
- 0
- Undefined
> Two copies of 5 occupy the first two positions.
```

```quiz
Target is 4 and the equal block spans indices 2 to 5. What next?
+ Return the pivot
- Search left
- Search right
- Sort the block
> Every position in that interval has the same value.
```
