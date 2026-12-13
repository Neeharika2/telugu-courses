## The problem

Rotate the n × n `matrix` **90 degrees clockwise**, **in place** (don't make a second matrix).

> [!EXAMPLE]
> **Input:** matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
>
> **Output:** [[7, 4, 1], [8, 5, 2], [9, 6, 3]]

## How to think about it

**Where does each cell go?** After a clockwise turn, the **first row becomes the last column**, the second row becomes the second-to-last column, and so on. In indexes: cell `(r, c)` moves to `(c, n − 1 − r)`.

**With a second matrix** you'd just copy each cell to its new place: O(n²) time, O(n²) space. In place, two simple moves give the same result:

1. **Transpose:** swap `(r, c)` with `(c, r)`. Rows become columns.
2. **Reverse each row.** That mirrors left and right.

```boxes
title: Two steps make one clockwise turn
start = [1 2 3] [4 5 6] [7 8 9]
transpose = [1 4 7] [2 5 8] [3 6 9] : rows became columns
reverse each row = [7 4 1] [8 5 2] [9 6 3] : rotated
```

Why it works: the transpose sends (r, c) to (c, r); reversing the row sends column r to column n − 1 − r. Together: (r, c) → (c, n − 1 − r), exactly the rotation.

## Dry run

```trace
title: matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
lang: cpp
for (int r = 0; r < n; r++)
    for (int c = r + 1; c < n; c++)
        swap(matrix[r][c], matrix[c][r]);
for (auto& row : matrix)
    reverse(row.begin(), row.end());
===
1 | row0=[1,2,3] row1=[4,5,6] row2=[7,8,9] | The matrix, one row per line.
3 | r=0 c=1 row0[1]=4 row1[0]=2 | Swap (0, 1) with (1, 0). Only cells above the diagonal (c > r) start a swap.
3 | c=2 row0[2]=7 row2[0]=3 | Swap (0, 2) with (2, 0).
3 | r=1 c=2 row1[2]=8 row2[1]=6 | Swap (1, 2) with (2, 1). The transpose is done.
5 | -r -c row0=[7,4,1] | Reverse row 0.
5 | row1=[8,5,2] | Reverse row 1.
5 | row2=[9,6,3] | Reverse row 2. Rotated.
```

## Code

```code
--- C++
void rotate(vector<vector<int>>& matrix) {
    int n = matrix.size();
    for (int r = 0; r < n; r++)
        for (int c = r + 1; c < n; c++)
            swap(matrix[r][c], matrix[c][r]);
    for (auto& row : matrix)
        reverse(row.begin(), row.end());
}
--- Java
static void rotate(int[][] matrix) {
    int n = matrix.length;
    for (int r = 0; r < n; r++)
        for (int c = r + 1; c < n; c++) {
            int t = matrix[r][c];
            matrix[r][c] = matrix[c][r];
            matrix[c][r] = t;
        }
    for (int[] row : matrix)
        for (int lo = 0, hi = n - 1; lo < hi; lo++, hi--) {
            int t = row[lo];
            row[lo] = row[hi];
            row[hi] = t;
        }
}
--- Python
def rotate(matrix: list[list[int]]) -> None:
    n = len(matrix)
    for r in range(n):
        for c in range(r + 1, n):
            matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]
    for row in matrix:
        row.reverse()
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n²)**: every cell is touched a constant number of times |
| Space | **O(1)** |

## Important points

> [!TIP]
> Other turns use the same two moves:
> - **counter-clockwise** 90°: transpose, then reverse each **column** (or reverse each row first, then transpose);
> - **180°**: reverse each row, then reverse the order of the rows.

> [!IMPORTANT]
> The inner loop starts at `c = r + 1`. Starting at `c = 0` swaps every pair **twice**, which puts everything back where it started.

## Common mistakes

> [!MISTAKE]
> Reversing the **order of the rows** instead of reversing **each row**. Transpose + reverse the row order gives a **counter-clockwise** turn.

## Check yourself

```quiz
After rotating [[1, 2], [3, 4]] clockwise, what is the first row?
- [1, 3]
+ [3, 1]
- [2, 4]
> Transpose gives [[1, 3], [2, 4]]; reversing each row gives [[3, 1], [4, 2]].
```
