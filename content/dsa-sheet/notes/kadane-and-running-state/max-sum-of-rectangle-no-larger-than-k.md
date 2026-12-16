## The problem

Given an `m × n` matrix and an integer `k`, return the **largest sum of a rectangle** in the matrix whose sum is **no larger than `k`**. It's guaranteed that at least one rectangle has a sum ≤ k.

> [!EXAMPLE]
> **Input:** matrix = [[1, 0, 1], [0, −2, 3]], k = 2
>
> **Output:** 2
>
> The rectangle [[0, 1], [−2, 3]] has sum 2, and no rectangle with sum ≤ 2 is bigger.

## The key fact

This is **Maximum Sum Rectangle** with a cap. The same collapse works: fix a **top** and **bottom** row, add up each column into `colSum`, and the question becomes 1D:

> [!NOTE]
> **In the array `colSum`, find the largest subarray sum that is ≤ k.**

Kadane can't do this step: the best sum ≤ k is not built from the best sum ending at the previous index. Prefix sums with a **sorted set** can.

## 1. Brute force: every rectangle, with 2D prefix sums

**Idea.** Build a 2D prefix table (see Maximum Sum Rectangle), then try every rectangle and keep the largest sum that is ≤ k.

1. Build `P` so any rectangle's sum is 4 lookups.
2. For every `top ≤ bottom`, `left ≤ right`: if the sum ≤ k, keep the largest.

**On the example:** there are 18 rectangles. Row 0 in full ([1, 0, 1]) sums to 2, and so does [[0, 1], [−2, 3]]. No rectangle with a sum ≤ 2 is bigger, so the answer is **2**.

```code
--- C++
int maxSumSubmatrix(vector<vector<int>>& matrix, int k) {
    int R = matrix.size(), C = matrix[0].size();
    vector<vector<int>> P(R + 1, vector<int>(C + 1, 0));
    for (int i = 0; i < R; i++)
        for (int j = 0; j < C; j++)
            P[i + 1][j + 1] = matrix[i][j] + P[i][j + 1]
                            + P[i + 1][j] - P[i][j];
    int best = INT_MIN;
    for (int t = 0; t < R; t++)
        for (int b = t; b < R; b++)
            for (int l = 0; l < C; l++)
                for (int r = l; r < C; r++) {
                    int sum =
                        P[b + 1][r + 1] - P[t][r + 1] - P[b + 1][l] + P[t][l];
                    if (sum <= k) best = max(best, sum);
                }
    return best;
}
--- Java
static int maxSumSubmatrix(int[][] matrix, int k) {
    int R = matrix.length, C = matrix[0].length;
    int[][] P = new int[R + 1][C + 1];
    for (int i = 0; i < R; i++)
        for (int j = 0; j < C; j++)
            P[i + 1][j + 1] = matrix[i][j] + P[i][j + 1]
                            + P[i + 1][j] - P[i][j];
    int best = Integer.MIN_VALUE;
    for (int t = 0; t < R; t++)
        for (int b = t; b < R; b++)
            for (int l = 0; l < C; l++)
                for (int r = l; r < C; r++) {
                    int sum =
                        P[b + 1][r + 1] - P[t][r + 1] - P[b + 1][l] + P[t][l];
                    if (sum <= k) best = Math.max(best, sum);
                }
    return best;
}
--- Python
def max_sum_submatrix(matrix: list[list[int]], k: int) -> int:
    R, C = len(matrix), len(matrix[0])
    P = [[0] * (C + 1) for _ in range(R + 1)]
    for i in range(R):
        for j in range(C):
            P[i + 1][j + 1] = matrix[i][j] + P[i][j + 1]
            P[i + 1][j + 1] += P[i + 1][j] - P[i][j]
    best = float("-inf")
    for t in range(R):
        for b in range(t, R):
            for l in range(C):
                for r in range(l, C):
                    s = P[b + 1][r + 1] - P[t][r + 1] - P[b + 1][l] + P[t][l]
                    if s <= k:
                        best = max(best, s)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(R² · C²)** | Every pair of rows times every pair of columns. |
| Space | **O(R · C)** | The prefix table. |

**What slows it down:** for each pair of rows it tries all C² column ranges. With a sorted set, the best range for each right end is found in O(log C).

## 2. Optimal: fix two rows, then prefix sums + a sorted set

**Idea.** After collapsing to `colSum`, walk the columns keeping the running **prefix sum** `p`. A subarray ending here has sum `p − q`, where `q` is an earlier prefix sum (including 0 for "from the start"). We want:

```boxes
title: The 1D step
want = p − q ≤ k : cap : the subarray sum must not pass k
same as = q ≥ p − k : rearranged : q must be at least p − k
best q = the smallest earlier prefix ≥ p − k : choose : it makes p − q as large as possible
```

A sorted set of earlier prefixes answers "smallest value ≥ p − k" in O(log C): `lower_bound` in C++, `ceiling` in Java, `bisect` in Python.

1. For each pair `top ≤ bottom`, build `colSum` (growing it one row at a time).
2. `seen = {0}`, `p = 0`.
3. For each column: `p += colSum[c]`; find the smallest `q` in `seen` with `q ≥ p − k`; if it exists, `best = max(best, p − q)`; insert `p` into `seen`.

### Dry run

```trace
title: matrix = [[1, 0, 1], [0, -2, 3]], k = 2
lang: cpp
int R = matrix.size(), C = matrix[0].size();
int best = INT_MIN;
for (int top = 0; top < R; top++) {
    vector<int> colSum(C, 0);
    for (int bottom = top; bottom < R; bottom++) {
        for (int c = 0; c < C; c++) colSum[c] += matrix[bottom][c];
        set<int> seen = {0};
        int prefix = 0;
        for (int c = 0; c < C; c++) {
            prefix += colSum[c];
            auto it = seen.lower_bound(prefix - k);
            if (it != seen.end()) best = max(best, prefix - *it);
            seen.insert(prefix);
        }
    }
}
return best;
===
1 | R=2 C=3 k=2 |
2 | best=-∞ |
3 | top=0 |
5 | bottom=0 |
6 | colSum=[1,0,1] | Row 0 alone.
7 | seen={0} | The empty prefix.
8 | prefix=0 |
9 | c=0 |
10 | prefix=1 |
11 | | Need q ≥ 1 − 2 = −1. Smallest such q in {0} is 0.
12 | best=1 | Sum 1 − 0 = 1: the column [1].
13 | seen={0,1} |
9 | c=1 |
10 | prefix=1 | Need q ≥ −1 → q = 0. Sum 1. No change.
13 | seen={0,1} | 1 is already there.
9 | c=2 |
10 | prefix=2 | Need q ≥ 0 → q = 0.
12 | best=2 | Sum 2 − 0 = 2: all of row 0. It equals k, the best possible.
13 | seen={0,1,2} |
5 | bottom=1 |
6 | colSum=[1,-2,4] | Rows 0–1 added per column.
10 | c=0 prefix=1 | Need q ≥ −1 → 0. Sum 1.
10 | c=1 prefix=-1 | Need q ≥ −3 → 0. Sum −1.
10 | c=2 prefix=3 | Need q ≥ 1 → seen = {−1, 0, 1}, so q = 1. Sum 3 − 1 = 2: columns 1–2, i.e. [[0, 1], [−2, 3]].
3 | top=1 |
6 | bottom=1 colSum=[0,-2,3] | Row 1 alone. Its best sum ≤ 2 is 1 ([−2, 3]); best stays 2.
17 | -c | Return 2.
```

```code
--- C++
int maxSumSubmatrix(vector<vector<int>>& matrix, int k) {
    int R = matrix.size(), C = matrix[0].size();
    int best = INT_MIN;
    for (int top = 0; top < R; top++) {
        vector<int> colSum(C, 0);
        for (int bottom = top; bottom < R; bottom++) {
            for (int c = 0; c < C; c++) colSum[c] += matrix[bottom][c];
            set<int> seen = {0};
            int prefix = 0;
            for (int c = 0; c < C; c++) {
                prefix += colSum[c];
                auto it = seen.lower_bound(prefix - k);
                if (it != seen.end()) best = max(best, prefix - *it);
                seen.insert(prefix);
            }
        }
    }
    return best;
}
--- Java
static int maxSumSubmatrix(int[][] matrix, int k) {
    int R = matrix.length, C = matrix[0].length;
    int best = Integer.MIN_VALUE;
    for (int top = 0; top < R; top++) {
        int[] colSum = new int[C];
        for (int bottom = top; bottom < R; bottom++) {
            for (int c = 0; c < C; c++) colSum[c] += matrix[bottom][c];
            TreeSet<Integer> seen = new TreeSet<>();
            seen.add(0);
            int prefix = 0;
            for (int c = 0; c < C; c++) {
                prefix += colSum[c];
                Integer q = seen.ceiling(prefix - k);
                if (q != null) best = Math.max(best, prefix - q);
                seen.add(prefix);
            }
        }
    }
    return best;
}
--- Python
import bisect

def max_sum_submatrix(matrix: list[list[int]], k: int) -> int:
    R, C = len(matrix), len(matrix[0])
    best = float("-inf")
    for top in range(R):
        col_sum = [0] * C
        for bottom in range(top, R):
            for c in range(C):
                col_sum[c] += matrix[bottom][c]
            seen, prefix = [0], 0
            for c in range(C):
                prefix += col_sum[c]
                i = bisect.bisect_left(seen, prefix - k)
                if i < len(seen):
                    best = max(best, prefix - seen[i])
                bisect.insort(seen, prefix)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(R² · C log C)** | R² / 2 row pairs; for each, C set lookups and inserts. |
| Space | **O(C)** | `colSum` and the set. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every rectangle + 2D prefix sums | O(R² · C²) | O(R · C) | To state the idea. |
| **Fix two rows + sorted prefix set** | **O(R² · C log C)** | **O(C)** | The expected answer. |

## Important points

> [!TIP]
> As in Maximum Sum Rectangle, square the **smaller** side: if there are many more rows than columns, fix two columns and collapse the rows instead.

> [!NOTE]
> Python has no built-in sorted set, so the code keeps a sorted list with `bisect.insort`. Each insert is O(C) in the worst case, which is fine for C ≤ 100; in an interview, say that a balanced tree (or `sortedcontainers.SortedList`) would make it O(log C).

> [!INTERVIEW]
> Explain why Kadane fails here: the best subarray sum **≤ k** ending at index c is not "the best ending at c − 1, extended or restarted". A sum just under k might come from a range Kadane already threw away.

## Common mistakes

> [!MISTAKE]
> Forgetting to put **0** in the set before the loop. Without it, subarrays that start at column 0 are never counted.

> [!MISTAKE]
> Searching for the largest `q ≤ p − k`. That makes `p − q ≥ k`, the wrong side of the cap. You want the **smallest** `q ≥ p − k`.

## Check yourself

```quiz
colSum = [3, −1, 2], k = 3. What is the largest subarray sum ≤ 3?
+ 3
- 4
- 2
> [3] = 3 and [3, −1] = 2 and [−1, 2] = 1 and [3, −1, 2] = 4 (too big). The largest that fits is 3.
```

```quiz
The prefix p = 5, k = 2, and seen = {0, 2, 4, 7}. Which q is used?
- 2
+ 4
- 7
> We need q ≥ 5 − 2 = 3. The smallest such q is 4, giving a sum of 5 − 4 = 1.
```
