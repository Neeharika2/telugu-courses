## The problem

Given an `R × C` matrix `M` of integers, find the **rectangle** (a block of consecutive rows and consecutive columns, at least one cell) with the **largest sum**, and return that sum.

> [!EXAMPLE]
> **Input:** R = 4, C = 5,
> M = [[1, 2, −1, −4, −20], [−8, −3, 4, 2, 1], [3, 8, 10, 1, 3], [−4, −1, 1, 7, −6]]
>
> **Output:** 29
>
> Rows 1–3, columns 1–3: (−3 + 4 + 2) + (8 + 10 + 1) + (−1 + 1 + 7) = 3 + 19 + 7 = 29.

## The key fact

Fix a **top row** and a **bottom row**. Every rectangle between them is a range of columns. If you add up each column from top to bottom, the matrix collapses into **one row of column sums**, and the best range of columns is just **Maximum Subarray** on that row.

```boxes
title: 2D → 1D
pick = top row and bottom row : fix : every pair, R² / 2 of them
collapse = colSum[c] = M[top][c] + … + M[bottom][c] : squash : one number per column
solve = Kadane on colSum : 1D : best range of columns
```

## 1. Brute force: every rectangle, with 2D prefix sums

**Idea.** A rectangle is chosen by `top ≤ bottom` and `left ≤ right`. Build a 2D prefix sum `P` so each rectangle's sum is 4 lookups, then try every rectangle.

```boxes
title: 2D prefix sums
P[i][j] = sum of the block M[0..i − 1][0..j − 1] : meaning : everything above and to the left
build = P[i + 1][j + 1] = M[i][j] + P[i][j + 1] + P[i + 1][j] − P[i][j] : one pass : the overlap is added twice, so subtract it once
rectangle = P[b + 1][r + 1] − P[t][r + 1] − P[b + 1][l] + P[t][l] : 4 lookups : rows t..b, columns l..r
```

1. Build `P` (size (R + 1) × (C + 1)).
2. For every `top`, `bottom`, `left`, `right`: compute the sum in O(1) and keep the largest.

**On the example**, the rectangle rows 1–3, columns 1–3 gives 29, and no other rectangle (there are 150 in all) beats it.

```code
--- C++
int maximumSumRectangle(int R, int C, vector<vector<int>> M) {
    vector<vector<int>> P(R + 1, vector<int>(C + 1, 0));
    for (int i = 0; i < R; i++)
        for (int j = 0; j < C; j++)
            P[i + 1][j + 1] = M[i][j] + P[i][j + 1] + P[i + 1][j] - P[i][j];
    int best = INT_MIN;
    for (int t = 0; t < R; t++)
        for (int b = t; b < R; b++)
            for (int l = 0; l < C; l++)
                for (int r = l; r < C; r++) {
                    int sum = P[b + 1][r + 1] - P[t][r + 1]
                            - P[b + 1][l] + P[t][l];
                    best = max(best, sum);
                }
    return best;
}
--- Java
static int maximumSumRectangle(int R, int C, int[][] M) {
    int[][] P = new int[R + 1][C + 1];
    for (int i = 0; i < R; i++)
        for (int j = 0; j < C; j++)
            P[i + 1][j + 1] = M[i][j] + P[i][j + 1] + P[i + 1][j] - P[i][j];
    int best = Integer.MIN_VALUE;
    for (int t = 0; t < R; t++)
        for (int b = t; b < R; b++)
            for (int l = 0; l < C; l++)
                for (int r = l; r < C; r++) {
                    int sum = P[b + 1][r + 1] - P[t][r + 1]
                            - P[b + 1][l] + P[t][l];
                    best = Math.max(best, sum);
                }
    return best;
}
--- Python
def maximum_sum_rectangle(R: int, C: int, M: list[list[int]]) -> int:
    P = [[0] * (C + 1) for _ in range(R + 1)]
    for i in range(R):
        for j in range(C):
            P[i + 1][j + 1] = M[i][j] + P[i][j + 1] + P[i + 1][j] - P[i][j]
    best = float("-inf")
    for t in range(R):
        for b in range(t, R):
            for l in range(C):
                for r in range(l, C):
                    total = P[b + 1][r + 1] - P[t][r + 1]
                    total += P[t][l] - P[b + 1][l]
                    best = max(best, total)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(R² · C²)** | Every pair of rows times every pair of columns. (Adding each rectangle cell by cell would be even worse: O(R³ · C³).) |
| Space | **O(R · C)** | The prefix table. |

**What slows it down:** for each pair of rows, it tries all C² column ranges. Kadane finds the best column range in O(C) instead.

## 2. Optimal: fix two rows, Kadane on the column sums

**Idea.** The "2D → 1D" trick from above:

1. For each `top` row: start `colSum` at all zeros.
2. For each `bottom` row from `top` down: add row `bottom` into `colSum` (so `colSum[c]` = column c summed from `top` to `bottom`).
3. Run Kadane on `colSum`: the best range of columns for these two rows.
4. Keep the best over all `(top, bottom)` pairs.

> [!NOTE]
> Growing `colSum` one row at a time (instead of re-adding all rows from `top`) is what keeps each `(top, bottom)` step at O(C).

### Dry run

```trace
title: M = [[2, -1], [-3, 4], [1, 2]]
lang: cpp
int best = INT_MIN;
for (int top = 0; top < R; top++) {
    vector<int> colSum(C, 0);
    for (int bottom = top; bottom < R; bottom++) {
        for (int c = 0; c < C; c++) colSum[c] += M[bottom][c];
        int cur = colSum[0], bestHere = colSum[0];
        for (int c = 1; c < C; c++) {
            cur = max(colSum[c], cur + colSum[c]);
            bestHere = max(bestHere, cur);
        }
        best = max(best, bestHere);
    }
}
return best;
===
1 | best=-∞ | R = 3 rows, C = 2 columns.
2 | top=0 |
3 | colSum=[0,0] |
4 | bottom=0 |
5 | colSum=[2,-1] | Add row 0.
9 | bestHere=2 | Kadane on [2, −1]: best is [2].
11 | best=2 |
4 | bottom=1 |
5 | colSum=[-1,3] | Add row 1: rows 0–1 summed per column.
9 | bestHere=3 | Kadane on [−1, 3]: best is [3] (column 1).
11 | best=3 |
4 | bottom=2 |
5 | colSum=[0,5] | Add row 2: rows 0–2.
9 | bestHere=5 | Kadane on [0, 5]: 0 + 5 = 5.
11 | best=5 |
2 | top=1 |
3 | colSum=[0,0] | Start over from row 1.
5 | bottom=1 colSum=[-3,4] |
9 | bestHere=4 | Kadane on [−3, 4]: [4].
11 | best=5 |
5 | bottom=2 colSum=[-2,6] | Rows 1–2.
9 | bestHere=6 | Kadane on [−2, 6]: [6], which is column 1 of rows 1–2: 4 + 2.
11 | best=6 |
2 | top=2 |
5 | bottom=2 colSum=[1,2] |
9 | bestHere=3 | Kadane on [1, 2]: 3.
14 | -top | Return 6.
```

```code
--- C++
int maximumSumRectangle(int R, int C, vector<vector<int>> M) {
    int best = INT_MIN;
    for (int top = 0; top < R; top++) {
        vector<int> colSum(C, 0);
        for (int bottom = top; bottom < R; bottom++) {
            for (int c = 0; c < C; c++) colSum[c] += M[bottom][c];
            int cur = colSum[0], bestHere = colSum[0];
            for (int c = 1; c < C; c++) {
                cur = max(colSum[c], cur + colSum[c]);
                bestHere = max(bestHere, cur);
            }
            best = max(best, bestHere);
        }
    }
    return best;
}
--- Java
static int maximumSumRectangle(int R, int C, int[][] M) {
    int best = Integer.MIN_VALUE;
    for (int top = 0; top < R; top++) {
        int[] colSum = new int[C];
        for (int bottom = top; bottom < R; bottom++) {
            for (int c = 0; c < C; c++) colSum[c] += M[bottom][c];
            int cur = colSum[0], bestHere = colSum[0];
            for (int c = 1; c < C; c++) {
                cur = Math.max(colSum[c], cur + colSum[c]);
                bestHere = Math.max(bestHere, cur);
            }
            best = Math.max(best, bestHere);
        }
    }
    return best;
}
--- Python
def maximum_sum_rectangle(R: int, C: int, M: list[list[int]]) -> int:
    best = float("-inf")
    for top in range(R):
        col_sum = [0] * C
        for bottom in range(top, R):
            for c in range(C):
                col_sum[c] += M[bottom][c]
            cur = best_here = col_sum[0]
            for c in range(1, C):
                cur = max(col_sum[c], cur + col_sum[c])
                best_here = max(best_here, cur)
            best = max(best, best_here)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(R² · C)** | R² / 2 row pairs, O(C) work for each. |
| Space | **O(C)** | The `colSum` row. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every rectangle + 2D prefix sums | O(R² · C²) | O(R · C) | To state the idea; the prefix table is worth knowing. |
| **Fix two rows + Kadane** | **O(R² · C)** | **O(C)** | The expected answer. |

## Important points

> [!TIP]
> If R is much bigger than C, fix two **columns** instead and collapse the rows. The cost becomes O(C² · R): always square the **smaller** side.

> [!INTERVIEW]
> "Fix two boundaries, collapse to 1D" is the standard way to lift a 1D array trick to a matrix. The next problem, Max Sum of Rectangle No Larger Than K, uses the same collapse with a different 1D step.

## Common mistakes

> [!MISTAKE]
> Resetting `colSum` for every `bottom`. It must be reset only when `top` changes; for a fixed `top`, each new `bottom` just **adds one row**.

> [!MISTAKE]
> Starting `best` at 0. If every cell is negative, the answer is the largest single cell, which is negative.

## Check yourself

```quiz
With top = 0 and bottom = 1, M = [[1, −2], [3, 4]]. What is colSum?
+ [4, 2]
- [−1, 7]
- [1, −2]
> Column 0: 1 + 3 = 4. Column 1: −2 + 4 = 2.
```
