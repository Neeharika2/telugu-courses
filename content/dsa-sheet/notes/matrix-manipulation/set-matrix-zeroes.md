## The problem

If a cell of the m × n `matrix` is **0**, set its **whole row and whole column** to 0. Do it in place.

> [!EXAMPLE]
> **Input:** matrix = [[1, 1, 1], [1, 0, 1], [1, 1, 1]]
>
> **Output:** [[1, 0, 1], [0, 0, 0], [1, 0, 1]]

## The trap: zeroing as you go

If you zero row 1 and column 1 the moment you see the 0, the **new** zeros look like original zeros when you reach them, and they wipe out more rows and columns. Soon the whole matrix is 0.

> [!IMPORTANT]
> Separate **finding** from **changing**. First find the original zeros, then change cells. The three approaches differ only in **how they remember** what they found.

## 1. Brute force: look for zeros in a copy

**Idea.** Keep an untouched copy. Find zeros in the **copy**, and write the changes into the **original**, so new zeros are never mistaken for old ones.

1. Copy the matrix.
2. For every cell of the copy that is 0, set that whole row and that whole column of the original to 0.

**On the example** ([[1, 1, 1], [1, 0, 1], [1, 1, 1]]): the copy has one 0, at (1, 1). Zero row 1 → [0, 0, 0]. Zero column 1 → the middle of every row. Result: [[1, 0, 1], [0, 0, 0], [1, 0, 1]].

```code
--- C++
void setZeroes(vector<vector<int>>& matrix) {
    int m = matrix.size(), n = matrix[0].size();
    vector<vector<int>> copy = matrix;
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++)
            if (copy[r][c] == 0) {
                for (int k = 0; k < n; k++) matrix[r][k] = 0;
                for (int k = 0; k < m; k++) matrix[k][c] = 0;
            }
}
--- Java
static void setZeroes(int[][] matrix) {
    int m = matrix.length, n = matrix[0].length;
    int[][] copy = new int[m][];
    for (int r = 0; r < m; r++) copy[r] = matrix[r].clone();
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++)
            if (copy[r][c] == 0) {
                for (int k = 0; k < n; k++) matrix[r][k] = 0;
                for (int k = 0; k < m; k++) matrix[k][c] = 0;
            }
}
--- Python
def set_zeroes(matrix: list[list[int]]) -> None:
    m, n = len(matrix), len(matrix[0])
    copy = [row[:] for row in matrix]
    for r in range(m):
        for c in range(n):
            if copy[r][c] == 0:
                for k in range(n):
                    matrix[r][k] = 0
                for k in range(m):
                    matrix[k][c] = 0
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m · n · (m + n))** | In the worst case every cell is 0, and each one clears a row and a column. |
| Space | **O(m · n)** | The copy. |

**What slows it down:** two zeros in the same row clear that row twice. All we need to know is **which rows** and **which columns** have a zero, not where every zero is.

## 2. Better: one flag per row and per column

**Idea.** Record the answer to "does this row have a 0?" and "does this column have a 0?" in two small arrays.

1. Make `zeroRow` (one flag per row) and `zeroCol` (one flag per column), all false.
2. **Pass 1:** visit every cell. If it's 0, mark its row and its column.
3. **Pass 2:** visit every cell again. If its row **or** its column is marked, set it to 0.

**On the example:** pass 1 finds the 0 at (1, 1), so zeroRow = [false, **true**, false] and zeroCol = [false, **true**, false]. Pass 2 zeroes all of row 1, plus (0, 1) and (2, 1), because their column is marked.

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

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m · n)** | Two passes. |
| Space | **O(m + n)** | Two flag arrays. |

**What slows it down:** nothing in time. But the follow-up asks for **O(1) extra space**, so the flags need to live somewhere else.

## 3. Optimal: keep the flags inside the matrix

**Idea.** Use **column 0** as `zeroRow` and **row 0** as `zeroCol`. If a cell (r, c) is 0, its row and column must become 0 anyway, so writing a 0 into `matrix[r][0]` and `matrix[0][c]` early does no harm.

Row 0 and column 0 now have two jobs, so first save whether **they** had a zero of their own:

1. Save two booleans: does row 0 contain a 0? Does column 0 contain a 0?
2. For every **other** cell that is 0, write 0 into `matrix[r][0]` and `matrix[0][c]`.
3. Zero every **other** cell whose row marker or column marker is 0.
4. **Last**, zero row 0 and column 0 if their booleans say so.

### Dry run

```trace
title: matrix = [[1, 1, 1], [1, 0, 1], [1, 1, 1]]
lang: cpp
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
===
1 | row0=[1,1,1] row1=[1,0,1] row2=[1,1,1] firstRowZero=false | Row 0 has no 0 of its own.
2 | firstColZero=false | Column 0 has no 0 of its own.
5 | r=1 c=1@row1 | Scan the inner cells. (1, 1) is 0.
6 | row1[0]=0 | Marker for row 1, stored in column 0.
7 | row0[1]=0 | Marker for column 1, stored in row 0.
11 | r=1 c=1@row1 | Second scan. Row marker matrix[1][0] is 0: (1, 1) stays 0.
11 | c=2@row1 row1[2]=0 | Row marker matrix[1][0] is 0: (1, 2) becomes 0.
11 | r=2 c=1@row2 row2[1]=0 | Row marker matrix[2][0] is 1, but column marker matrix[0][1] is 0: (2, 1) becomes 0.
11 | c=2@row2 | Both markers are 1: (2, 2) keeps its value.
12 | -c -r | firstRowZero is false: row 0 stays as it is, [1, 0, 1].
13 | | firstColZero is false: column 0 stays. Done: [[1, 0, 1], [0, 0, 0], [1, 0, 1]].
```

```code
--- C++
void setZeroes(vector<vector<int>>& matrix) {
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
static void setZeroes(int[][] matrix) {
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
def set_zeroes(matrix: list[list[int]]) -> None:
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

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m · n)** | Two passes, plus row 0 and column 0. |
| Space | **O(1)** | Two booleans. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Search in a copy | O(m · n · (m + n)) | O(m · n) | To show you saw the trap. |
| Row and column flags | O(m · n) | O(m + n) | Easy to get right: give this one first. |
| **Flags inside the matrix** | **O(m · n)** | **O(1)** | The expected final answer. |

## Important points

> [!INTERVIEW]
> The key sentence for the O(1) version: "I reuse the first row and first column as the markers, after saving whether they had zeros themselves."

## Common mistakes

> [!MISTAKE]
> In the O(1)-space version, zeroing row 0 and column 0 **before** the other cells. Then every column marker in row 0 reads 0, and the whole matrix is wiped. They must be done **last**.

## Check yourself

```quiz
A 4 × 5 matrix has exactly one 0. How many cells are 0 afterwards?
- 9
+ 8
- 20
> Its row has 5 cells and its column has 4, but the 0 itself is counted in both: 5 + 4 − 1 = 8.
```
