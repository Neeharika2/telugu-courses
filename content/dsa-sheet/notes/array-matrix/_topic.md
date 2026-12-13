## What a matrix is

A **matrix** (2D array, grid) is an array of **rows**, and each row is an array. `grid[r][c]` is the cell in **row r**, **column c**. Both start at 0.

```boxes
title: int grid[3][4]: 3 rows, 4 columns
grid[0] = [1, 2, 3, 4] : row 0
grid[1] = [5, 6, 7, 8] : row 1 : grid[1][2] = 7
grid[2] = [9, 10, 11, 12] : row 2 : the last cell is grid[2][3]
```

| Fact | C++ | Java | Python |
| --- | --- | --- | --- |
| make an m × n grid of 0s | `vector<vector<int>> g(m, vector<int>(n, 0));` | `int[][] g = new int[m][n];` | `g = [[0] * n for _ in range(m)]` |
| number of rows | `g.size()` | `g.length` | `len(g)` |
| number of columns | `g[0].size()` | `g[0].length` | `len(g[0])` |

> [!WARNING]
> In Python, `[[0] * n] * m` looks right but makes **m references to the same row**: changing one cell changes it in every row. Always build rows with a loop or comprehension.

## Walking a grid

The standard walk is **row by row**: the outer loop picks a row, the inner loop walks across it.

```trace
title: Sum of [[1, 2], [3, 4]]
lang: cpp
int total = 0;
for (int r = 0; r < m; r++) {
    for (int c = 0; c < n; c++) {
        total += grid[r][c];
    }
}
===
1 | row0=[1,2] row1=[3,4] total=0 | The grid, drawn one row at a time.
2 | r=0 |
3 | c=0@row0 |
4 | total=1 | grid[0][0] = 1
3 | c=1@row0 |
4 | total=3 | grid[0][1] = 2
2 | r=1 |
3 | c=0@row1 |
4 | total=6 | grid[1][0] = 3
3 | c=1@row1 |
4 | total=10 | grid[1][1] = 4. Every cell was visited once: O(m × n).
```

## Useful index facts

| Idea | Formula |
| --- | --- |
| the 4 neighbours of (r, c) | (r − 1, c), (r + 1, c), (r, c − 1), (r, c + 1), if inside the grid |
| is (r, c) inside? | `0 <= r < m` and `0 <= c < n` |
| main diagonal | cells where r == c |
| **transpose** (flip over the diagonal) | (r, c) ↔ (c, r) |

## Common mistakes

> [!MISTAKE]
> Mixing up rows and columns: `grid[c][r]` instead of `grid[r][c]`. On a square grid it may even look right; on a 3 × 4 grid it goes out of bounds. Name your loop variables `r` and `c`, not `i` and `j`.

## Quick check

```quiz
A grid has 3 rows and 5 columns. What is the last cell?
- grid[3][5]
+ grid[2][4]
- grid[4][2]
> Rows go 0..2 and columns go 0..4.
```
