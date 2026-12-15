## The problem

If a cell of the m × n `matrix` is **0**, set its **whole row and whole column** to 0. Do it in place.

> [!EXAMPLE]
> **Input:** matrix = [[1, 1, 1], [1, 0, 1], [1, 1, 1]]
>
> **Output:** [[1, 0, 1], [0, 0, 0], [1, 0, 1]]

## How to think about it

**The trap: zeroing as you go.** If you zero row 1 and column 1 the moment you see the 0, the **new** zeros look like original zeros when you reach them, and they wipe out more rows and columns. Soon the whole matrix is 0.

> [!IMPORTANT]
> Separate **finding** from **changing**: first record which rows and columns must become 0, then change them in a second pass.

**Step by step:**

1. Make two marker arrays: `zeroRow` (one flag per row) and `zeroCol` (one flag per column), all false.
2. **Pass 1:** visit every cell. If it's 0, mark its row and its column.
3. **Pass 2:** visit every cell again. If its row **or** its column is marked, set it to 0.

## Dry run

```trace
title: matrix = [[1, 1, 1], [1, 0, 1], [1, 1, 1]]
lang: cpp
vector<bool> zeroRow(m, false), zeroCol(n, false);
for (int r = 0; r < m; r++)
    for (int c = 0; c < n; c++)
        if (matrix[r][c] == 0) {
            zeroRow[r] = true;
            zeroCol[c] = true;
        }
for (int r = 0; r < m; r++)
    for (int c = 0; c < n; c++)
        if (zeroRow[r] || zeroCol[c]) matrix[r][c] = 0;
===
1 | row0=[1,1,1] row1=[1,0,1] row2=[1,1,1] zeroRow=[false,false,false] zeroCol=[false,false,false] | The matrix, one row at a time, and the two marker arrays.
4 | r=1 c=1@row1 | Pass 1 checks every cell. The only 0 is at row 1, column 1.
5 | zeroRow[1]=true | Mark row 1.
6 | zeroCol[1]=true | Mark column 1. Nothing in the matrix has changed yet.
10 | r=0 c=1@row0 row0[1]=0 | Pass 2. Row 0 isn't marked, but column 1 is.
10 | r=1 c=0@row1 row1[0]=0 | Row 1 is marked: every cell in it becomes 0.
10 | c=2@row1 row1[2]=0 | (row1[1] was already 0.)
10 | r=2 c=1@row2 row2[1]=0 | Column 1 again.
10 | -c | Done: [[1, 0, 1], [0, 0, 0], [1, 0, 1]].
```

## Code

```code
--- C++
void setZeroes(vector<vector<int>>& matrix) {
    int m = matrix.size(), n = matrix[0].size();
    vector<bool> zeroRow(m, false), zeroCol(n, false);
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++)
            if (matrix[r][c] == 0) {
                zeroRow[r] = true;
                zeroCol[c] = true;
            }
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++)
            if (zeroRow[r] || zeroCol[c]) matrix[r][c] = 0;
}
--- Java
static void setZeroes(int[][] matrix) {
    int m = matrix.length, n = matrix[0].length;
    boolean[] zeroRow = new boolean[m], zeroCol = new boolean[n];
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++)
            if (matrix[r][c] == 0) {
                zeroRow[r] = true;
                zeroCol[c] = true;
            }
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++)
            if (zeroRow[r] || zeroCol[c]) matrix[r][c] = 0;
}
--- Python
def set_zeroes(matrix: list[list[int]]) -> None:
    m, n = len(matrix), len(matrix[0])
    zero_row, zero_col = [False] * m, [False] * n
    for r in range(m):
        for c in range(n):
            if matrix[r][c] == 0:
                zero_row[r] = zero_col[c] = True
    for r in range(m):
        for c in range(n):
            if zero_row[r] or zero_col[c]:
                matrix[r][c] = 0
```

## Follow-up: O(1) extra space

The interviewer may ask you to drop the two marker arrays. The trick is to store the marks **inside the matrix**: use **row 0** as `zeroCol` and **column 0** as `zeroRow`.

1. First remember, in two booleans, whether row 0 and column 0 **themselves** contain a 0 (their cells are about to be used as markers).
2. For every other cell that is 0, write 0 into `matrix[r][0]` and `matrix[0][c]`.
3. Zero every other cell whose row marker or column marker is 0.
4. Finally zero row 0 and column 0 if the two booleans say so.

```code
--- C++
void setZeroesConstantSpace(vector<vector<int>>& matrix) {
    int m = matrix.size(), n = matrix[0].size();
    bool firstRowZero = false, firstColZero = false;
    for (int c = 0; c < n; c++) if (matrix[0][c] == 0) firstRowZero = true;
    for (int r = 0; r < m; r++) if (matrix[r][0] == 0) firstColZero = true;
    for (int r = 1; r < m; r++)
        for (int c = 1; c < n; c++)
            if (matrix[r][c] == 0) {
                matrix[r][0] = 0;
                matrix[0][c] = 0;
            }
    for (int r = 1; r < m; r++)
        for (int c = 1; c < n; c++)
            if (matrix[r][0] == 0 || matrix[0][c] == 0) matrix[r][c] = 0;
    if (firstRowZero) for (int c = 0; c < n; c++) matrix[0][c] = 0;
    if (firstColZero) for (int r = 0; r < m; r++) matrix[r][0] = 0;
}
--- Java
static void setZeroesConstantSpace(int[][] matrix) {
    int m = matrix.length, n = matrix[0].length;
    boolean firstRowZero = false, firstColZero = false;
    for (int c = 0; c < n; c++) if (matrix[0][c] == 0) firstRowZero = true;
    for (int r = 0; r < m; r++) if (matrix[r][0] == 0) firstColZero = true;
    for (int r = 1; r < m; r++)
        for (int c = 1; c < n; c++)
            if (matrix[r][c] == 0) {
                matrix[r][0] = 0;
                matrix[0][c] = 0;
            }
    for (int r = 1; r < m; r++)
        for (int c = 1; c < n; c++)
            if (matrix[r][0] == 0 || matrix[0][c] == 0) matrix[r][c] = 0;
    if (firstRowZero) for (int c = 0; c < n; c++) matrix[0][c] = 0;
    if (firstColZero) for (int r = 0; r < m; r++) matrix[r][0] = 0;
}
--- Python
def set_zeroes_constant_space(matrix: list[list[int]]) -> None:
    m, n = len(matrix), len(matrix[0])
    first_row_zero = any(matrix[0][c] == 0 for c in range(n))
    first_col_zero = any(matrix[r][0] == 0 for r in range(m))
    for r in range(1, m):
        for c in range(1, n):
            if matrix[r][c] == 0:
                matrix[r][0] = matrix[0][c] = 0
    for r in range(1, m):
        for c in range(1, n):
            if matrix[r][0] == 0 or matrix[0][c] == 0:
                matrix[r][c] = 0
    if first_row_zero:
        for c in range(n):
            matrix[0][c] = 0
    if first_col_zero:
        for r in range(m):
            matrix[r][0] = 0
```

## Complexity

| Version | Time | Space |
| --- | --- | --- |
| marker arrays | **O(m × n)** | O(m + n) |
| markers inside the matrix | **O(m × n)** | **O(1)** |

## Important points

> [!INTERVIEW]
> Give the marker-array version first: it's easy to get right. Then offer the O(1)-space version as the improvement. The key sentence: "I reuse the first row and column as the markers, after saving whether they had zeros themselves."

## Common mistakes

> [!MISTAKE]
> In the O(1) version, zeroing row 0 and column 0 **before** the other cells. Then every column marker in row 0 reads 0, and the whole matrix is wiped. They must be done **last**.

## Check yourself

```quiz
A 4 × 5 matrix has exactly one 0. How many cells are 0 afterwards?
- 9
+ 8
- 20
> Its row has 5 cells and its column has 4, but the 0 itself is counted in both: 5 + 4 − 1 = 8.
```
