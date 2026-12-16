## The problem

You get two lists of closed intervals. **Inside each list**, the intervals are sorted and don't overlap. Return every range where an interval of the first list and one of the second list overlap, in order.

> [!EXAMPLE]
> **Input:** firstList = [[0, 2], [5, 10], [13, 23], [24, 25]], secondList = [[1, 5], [8, 12], [15, 24], [25, 26]]
>
> **Output:** [[1, 2], [5, 5], [8, 10], [15, 23], [24, 24], [25, 25]]

Touching counts: [5, 10] and [1, 5] share the single point 5, so [5, 5] is in the answer.

## The overlap of two intervals

The overlap starts when **both** have started, and ends when the **first** of them ends:

```boxes
title: a = [5, 10], b = [8, 12]
start = 8 : max(5, 8) : both have started
end = 10 : min(10, 12) : the first one ends
overlap = [8, 10] : 8 <= 10 : start <= end, so it exists
```

If `start > end`, the two don't overlap.

## 1. Brute force: try every pair

**Idea.** Work out the overlap of each interval in the first list with each one in the second.

1. For every `a` in `firstList` and every `b` in `secondList`:
2. `start = max(a.start, b.start)`, `end = min(a.end, b.end)`.
3. If `start <= end`, add `[start, end]`.

**On the example:** [0, 2] is compared with all four: with [1, 5] it gives [1, 2], and with the others nothing. [5, 10] gives [5, 5] with [1, 5], and [8, 10] with [8, 12]. And so on: 4 × 4 = 16 pairs for 6 results.

```code
--- C++
vector<vector<int>> intervalIntersection(vector<vector<int>>& firstList,
                                         vector<vector<int>>& secondList) {
    vector<vector<int>> out;
    for (auto& a : firstList)
        for (auto& b : secondList) {
            int start = max(a[0], b[0]), end = min(a[1], b[1]);
            if (start <= end) out.push_back({start, end});
        }
    return out;
}
--- Java
static int[][] intervalIntersection(int[][] firstList, int[][] secondList) {
    List<int[]> out = new ArrayList<>();
    for (int[] a : firstList)
        for (int[] b : secondList) {
            int start = Math.max(a[0], b[0]), end = Math.min(a[1], b[1]);
            if (start <= end) out.add(new int[]{start, end});
        }
    return out.toArray(new int[0][]);
}
--- Python
def interval_intersection(
    first_list: list[list[int]], second_list: list[list[int]]
) -> list[list[int]]:
    out = []
    for a in first_list:
        for b in second_list:
            start, end = max(a[0], b[0]), min(a[1], b[1])
            if start <= end:
                out.append([start, end])
    return out
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m · n)** | Every pair, for lists of m and n intervals. |
| Space | **O(1)** extra | Plus the output. |

**What slows it down:** [0, 2] is compared with [15, 24] and [25, 26], which are far past it. Both lists are sorted, so once an interval has ended, it's finished for good.

## 2. Optimal: two pointers, drop the one that ends first

**Idea.** Put one pointer on each list. Record the overlap of the two current intervals, if there is one. Then move on from the interval that **ends first**.

> [!IMPORTANT]
> **Why that one is finished:** say `a` ends first. Every later interval in the second list starts after `b` ends, which is later still. So nothing else can overlap `a`. But `b` may still overlap the next one in `a`'s list, so `b` stays.

1. `i = 0` in the first list, `j = 0` in the second.
2. While both lists have intervals left: `start = max(starts)`, `end = min(ends)`. If `start <= end`, add it.
3. If the first list's interval ends first, do `i++`. Otherwise do `j++`.

### Dry run

```trace
title: the two lists from the example
lang: cpp
vector<vector<int>> out;
int i = 0, j = 0;
while (i < (int)A.size() && j < (int)B.size()) {
    int start = max(A[i][0], B[j][0]), end = min(A[i][1], B[j][1]);
    if (start <= end) out.push_back({start, end});
    if (A[i][1] < B[j][1]) i++;
    else j++;
}
return out;
===
2 | A=[[0,2],[5,10],[13,23],[24,25]] B=[[1,5],[8,12],[15,24],[25,26]] out=[] i=0@A j=0@B | A is the first list, B the second.
5 | start=1 end=2 out=[[1,2]] | [0, 2] and [1, 5] overlap from 1 to 2.
6 | i=1@A | 2 < 5: [0, 2] ends first. Move on in A.
5 | start=5 end=5 out=[[1,2],[5,5]] | [5, 10] and [1, 5] share the point 5.
7 | j=1@B | 10 > 5: [1, 5] ends first. Move on in B.
5 | start=8 end=10 out=[[1,2],[5,5],[8,10]] | [5, 10] and [8, 12] overlap from 8 to 10.
6 | i=2@A | 10 < 12: move on in A.
4 | start=13 end=12 | [13, 23] and [8, 12]: 13 > 12, so no overlap.
7 | j=2@B | 23 > 12: move on in B.
5 | start=15 end=23 out=[[1,2],[5,5],[8,10],[15,23]] | [13, 23] and [15, 24] overlap from 15 to 23.
6 | i=3@A | 23 < 24: move on in A.
5 | start=24 end=24 out=[[1,2],[5,5],[8,10],[15,23],[24,24]] | [24, 25] and [15, 24] share the point 24.
7 | j=3@B | 25 > 24: move on in B.
5 | start=25 end=25 out=[[1,2],[5,5],[8,10],[15,23],[24,24],[25,25]] | [24, 25] and [25, 26] share the point 25.
6 | -i | 25 < 26: A is finished.
9 | -j -start -end | Return the six overlaps.
```

```code
--- C++
vector<vector<int>> intervalIntersection(vector<vector<int>>& firstList,
                                         vector<vector<int>>& secondList) {
    auto& A = firstList;
    auto& B = secondList;
    vector<vector<int>> out;
    int i = 0, j = 0;
    while (i < (int)A.size() && j < (int)B.size()) {
        int start = max(A[i][0], B[j][0]), end = min(A[i][1], B[j][1]);
        if (start <= end) out.push_back({start, end});
        if (A[i][1] < B[j][1]) i++;
        else j++;
    }
    return out;
}
--- Java
static int[][] intervalIntersection(int[][] firstList, int[][] secondList) {
    int[][] A = firstList, B = secondList;
    List<int[]> out = new ArrayList<>();
    int i = 0, j = 0;
    while (i < A.length && j < B.length) {
        int start = Math.max(A[i][0], B[j][0]);
        int end = Math.min(A[i][1], B[j][1]);
        if (start <= end) out.add(new int[]{start, end});
        if (A[i][1] < B[j][1]) i++;
        else j++;
    }
    return out.toArray(new int[0][]);
}
--- Python
def interval_intersection(
    first_list: list[list[int]], second_list: list[list[int]]
) -> list[list[int]]:
    A, B = first_list, second_list
    out = []
    i = j = 0
    while i < len(A) and j < len(B):
        start, end = max(A[i][0], B[j][0]), min(A[i][1], B[j][1])
        if start <= end:
            out.append([start, end])
        if A[i][1] < B[j][1]:
            i += 1
        else:
            j += 1
    return out
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m + n)** | Each step finishes one interval for good. |
| Space | **O(1)** extra | Two pointers, plus the output. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every pair | O(m · n) | O(1) | To show the overlap formula. |
| **Two pointers** | **O(m + n)** | **O(1)** | The expected answer. |

## Important points

> [!TIP]
> **max of the starts, min of the ends** is worth memorising. It gives the overlap of two intervals, and with a loop, of any number of them.

> [!NOTE]
> If both intervals end at the same point, it doesn't matter which pointer moves. The other interval is finished too, and it's dropped on the next step.

## Common mistakes

> [!MISTAKE]
> Moving the pointer of the interval that **starts** first. What counts is which one **ends** first: the longer one may still overlap something.

> [!MISTAKE]
> Moving **both** pointers after finding an overlap. [5, 10] overlaps both [1, 5] and [8, 12]; moving past it too soon loses the second one.

## Check yourself

```quiz
The current intervals are [3, 9] (first list) and [4, 6] (second list). What happens?
- Add [3, 9], then move on in the first list
+ Add [4, 6], then move on in the second list
- Add [4, 6], then move on in both lists
> The overlap is [max(3, 4), min(9, 6)] = [4, 6]. The second list's interval ends first, at 6.
```
