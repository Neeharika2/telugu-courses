## The problem

Return the **transpose** of the `m × n` matrix `matrix`: flip it over its main diagonal, so **rows become columns**. The result is `n × m`.

> [!EXAMPLE]
> **Input:** matrix = [[1, 2, 3], [4, 5, 6]]
>
> **Output:** [[1, 4], [2, 5], [3, 6]]
>
> Row 0 (1, 2, 3) becomes column 0; row 1 (4, 5, 6) becomes column 1.

## Where does each cell go?

```boxes
title: The one rule
cell (r, c) = moves to (c, r) : rule : row and column swap places
shape m × n = becomes n × m : size : a 2 × 3 matrix turns into 3 × 2
```

## 1. Optimal: build the transposed matrix

> [!NOTE]
> This problem has only one sensible approach. Every one of the m · n cells must be copied once, so O(m · n) is already the least work possible; there's no slower "brute force" worth learning. (For a **square** matrix you can also transpose **in place**: see the tip below.)

**Idea.** Make a new `n × m` matrix and copy every cell to its swapped position.

1. Create `result` with `n` rows and `m` columns.
2. For every `r` and `c`: `result[c][r] = matrix[r][c]`.
3. Return `result`.

### Dry run

```trace
title: matrix = [[1, 2, 3], [4, 5, 6]]
lang: cpp
int m = matrix.size(), n = matrix[0].size();
vector<vector<int>> result(n, vector<int>(m));
for (int r = 0; r < m; r++)
    for (int c = 0; c < n; c++)
        result[c][r] = matrix[r][c];
return result;
===
1 | m=2 n=3 | 2 rows, 3 columns.
2 | res0=[_,_] res1=[_,_] res2=[_,_] | The result is 3 × 2: one line per result row.
3 | r=0 | Row 0 of the input: 1, 2, 3.
5 | c=0 res0[0]=1 | (0, 0) → (0, 0).
5 | c=1 res1[0]=2 | (0, 1) → (1, 0).
5 | c=2 res2[0]=3 | (0, 2) → (2, 0). Row 0 is now column 0.
3 | r=1 | Row 1 of the input: 4, 5, 6.
5 | c=0 res0[1]=4 | (1, 0) → (0, 1).
5 | c=1 res1[1]=5 | (1, 1) → (1, 1).
5 | c=2 res2[1]=6 | (1, 2) → (2, 1). Row 1 is now column 1.
6 | -r -c | Return [[1, 4], [2, 5], [3, 6]].
```

```code
--- C++
vector<vector<int>> transpose(vector<vector<int>>& matrix) {
    int m = matrix.size(), n = matrix[0].size();
    vector<vector<int>> result(n, vector<int>(m));
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++)
            result[c][r] = matrix[r][c];
    return result;
}
--- Java
static int[][] transpose(int[][] matrix) {
    int m = matrix.length, n = matrix[0].length;
    int[][] result = new int[n][m];
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++)
            result[c][r] = matrix[r][c];
    return result;
}
--- Python
def transpose(matrix: list[list[int]]) -> list[list[int]]:
    m, n = len(matrix), len(matrix[0])
    result = [[0] * m for _ in range(n)]
    for r in range(m):
        for c in range(n):
            result[c][r] = matrix[r][c]
    return result
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m · n)** | Every cell is copied once. |
| Space | **O(m · n)** | The result matrix (required, since the shape changes). |

## Important points

> [!TIP]
> For a **square** matrix, transpose in place by swapping `(r, c)` with `(c, r)` for cells **above** the diagonal only (`c > r`). That's step one of **Rotate Image**.

> [!NOTE]
> In Python, `[list(row) for row in zip(*matrix)]` is a one-line transpose. Know it, but be ready to write the loops.

## Common mistakes

> [!MISTAKE]
> Creating the result with the **same** shape (`m × n`). For a non-square matrix the result is `n × m`, and writing `result[c][r]` runs off the end.

> [!MISTAKE]
> Transposing a square matrix in place with `c` starting at 0. Each pair gets swapped twice and the matrix ends up unchanged.

## Check yourself

```quiz
matrix is 4 × 2. What shape is its transpose?
- 4 × 2
+ 2 × 4
- 4 × 4
> Rows become columns: 4 rows of 2 become 2 rows of 4.
```
