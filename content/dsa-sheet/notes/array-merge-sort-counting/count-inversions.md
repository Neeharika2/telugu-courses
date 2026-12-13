## The problem

Count the **inversions** in `arr`: pairs `(i, j)` with `i < j` and `arr[i] > arr[j]`. The count measures how far the array is from sorted: 0 for a sorted array, the most for a reversed one.

> [!EXAMPLE]
> **Input:** arr = [2, 4, 1, 3, 5]
>
> **Output:** 3, the pairs (2, 1), (4, 1) and (4, 3)

## How to think about it

**Brute force:** two loops over every pair, count the ones in the wrong order. **O(n²)**, which times out for n = 10⁵.

**Merge sort, counting while merging:**

1. Split the array in half, and **count inversions inside each half** recursively (that also sorts each half).
2. **Merge** the two sorted halves. Pointer `i` walks the left half, `j` the right half:
   - if `left[i] <= right[j]`, take `left[i]`: it isn't bigger than anything still waiting on the right;
   - otherwise take `right[j]`, and **count `mid − i + 1` inversions**: `left[i]` and every left element after it are bigger than `right[j]`.
3. The answer is the left count + the right count + the merge count.

## Dry run

The last merge of a 6-element array, after both halves were sorted: left = [2, 5, 8] (indexes 0..2), right = [1, 3, 6] (indexes 3..5).

```trace
title: Merge [2, 5, 8] with [1, 3, 6]
lang: cpp
int i = lo, j = mid + 1;
long long count = 0;
while (i <= mid && j <= hi) {
    if (a[i] <= a[j]) tmp.push_back(a[i++]);
    else {
        count += mid - i + 1;
        tmp.push_back(a[j++]);
    }
}
===
1 | a=[2,5,8,1,3,6] lo=0 mid=2 hi=5 tmp=[] i=0@a j=3@a | The left half is a[0..2], the right half a[3..5]. Both are sorted.
2 | count=0 |
4 | | 2 <= 1? No: the right element is smaller.
6 | count=3 | 2 > 1, so 2, 5 and 8 are all > 1: mid − i + 1 = 2 − 0 + 1 = 3 pairs.
7 | tmp=[1] j=4@a | Take the 1.
4 | tmp=[1,2] i=1@a | 2 <= 3: take the 2. It has no more pairs, since everything left on the right is bigger.
4 | | 5 <= 3? No.
6 | count=5 | 5 and 8 are > 3: 2 − 1 + 1 = 2 pairs.
7 | tmp=[1,2,3] j=5@a |
4 | tmp=[1,2,3,5] i=2@a | 5 <= 6: take the 5.
4 | | 8 <= 6? No.
6 | count=6 | 8 > 6: 2 − 2 + 1 = 1 pair.
7 | tmp=[1,2,3,5,6] -j | The right half is used up.
3 | | Loop ends. The 8 is copied over afterwards; it adds no pairs. This merge counted 6.
```

## Code

```code
--- C++
long long mergeCount(vector<int>& a, int lo, int mid, int hi) {
    vector<int> tmp;
    int i = lo, j = mid + 1;
    long long count = 0;
    while (i <= mid && j <= hi) {
        if (a[i] <= a[j]) tmp.push_back(a[i++]);
        else {
            count += mid - i + 1;
            tmp.push_back(a[j++]);
        }
    }
    while (i <= mid) tmp.push_back(a[i++]);
    while (j <= hi) tmp.push_back(a[j++]);
    for (int k = lo; k <= hi; k++) a[k] = tmp[k - lo];
    return count;
}

long long sortCount(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return 0;
    int mid = lo + (hi - lo) / 2;
    long long count = sortCount(a, lo, mid) + sortCount(a, mid + 1, hi);
    return count + mergeCount(a, lo, mid, hi);
}

long long inversionCount(vector<int>& arr) {
    return sortCount(arr, 0, (int)arr.size() - 1);
}
--- Java
static long mergeCount(int[] a, int lo, int mid, int hi) {
    int[] tmp = new int[hi - lo + 1];
    int i = lo, j = mid + 1, k = 0;
    long count = 0;
    while (i <= mid && j <= hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];
        else {
            count += mid - i + 1;
            tmp[k++] = a[j++];
        }
    }
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    for (k = 0; k < tmp.length; k++) a[lo + k] = tmp[k];
    return count;
}

static long sortCount(int[] a, int lo, int hi) {
    if (lo >= hi) return 0;
    int mid = lo + (hi - lo) / 2;
    long count = sortCount(a, lo, mid) + sortCount(a, mid + 1, hi);
    return count + mergeCount(a, lo, mid, hi);
}

static long inversionCount(int[] arr) {
    return sortCount(arr, 0, arr.length - 1);
}
--- Python
def inversion_count(arr: list[int]) -> int:
    def sort_count(lo: int, hi: int) -> int:
        if lo >= hi:
            return 0
        mid = (lo + hi) // 2
        count = sort_count(lo, mid) + sort_count(mid + 1, hi)
        tmp = []
        i, j = lo, mid + 1
        while i <= mid and j <= hi:
            if arr[i] <= arr[j]:
                tmp.append(arr[i])
                i += 1
            else:
                count += mid - i + 1
                tmp.append(arr[j])
                j += 1
        tmp.extend(arr[i:mid + 1])
        tmp.extend(arr[j:hi + 1])
        arr[lo:hi + 1] = tmp
        return count

    return sort_count(0, len(arr) - 1)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n log n)**: merge sort, with O(1) extra work per step |
| Space | **O(n)** for the temporary array (plus O(log n) recursion) |

## Important points

> [!IMPORTANT]
> Use `<=` (not `<`) when comparing `a[i]` with `a[j]`. Equal values are **not** an inversion, so an equal left element must be taken first, before it could be counted against its twin on the right.

> [!INTERVIEW]
> Start with the O(n²) double loop, then say: "Counting pairs across a sorted left half and a sorted right half is easy, and merge sort gives me exactly that." A Fenwick tree (BIT) is another O(n log n) way; mention it only if asked.

## Common mistakes

> [!MISTAKE]
> Adding just 1 instead of `mid − i + 1` when the right element is smaller. That counts only the pair with `a[i]` and misses every bigger left element after it.

## Check yourself

```quiz
While merging left = [4, 7] with right = [5], how many inversions are counted?
- 2
+ 1
- 0
> 4 <= 5, so 4 is taken with no pairs. Then 7 > 5 counts mid − i + 1 = 1 pair: (7, 5).
```
