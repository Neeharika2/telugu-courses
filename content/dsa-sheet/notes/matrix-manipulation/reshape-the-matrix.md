## The problem

Reshape the `m × n` matrix `mat` into a new `r × c` matrix, filling it **row by row** with the same numbers in the same order (reading `mat` row by row too). If `r × c` is not equal to `m × n`, the reshape is impossible: return `mat` unchanged.

> [!EXAMPLE]
> **Input:** mat = [[1, 2], [3, 4]], r = 1, c = 4
>
> **Output:** [[1, 2, 3, 4]]
>
> With r = 2, c = 4 the output would be [[1, 2], [3, 4]] (8 cells don't fit 4 numbers).

## The key fact

Reading row by row gives the numbers a single order: 0, 1, 2, …, m·n − 1. Number `i` in that order sits at a fixed place in **both** matrices:

```boxes
title: One index, two matrices
in mat (n columns) = row i / n, column i % n : old place : integer division and remainder
in result (c columns) = row i / c, column i % c : new place : the same i, new width
```

## 1. Brute force: flatten into a list, then refill

**Idea.** Copy all numbers into one long list (row by row), then cut that list into rows of length `c`.

1. If `m · n ≠ r · c`, return `mat`.
2. Read `mat` row by row into `flat`.
3. Fill `result` row by row from `flat`.

**On the example** (mat = [[1, 2], [3, 4]], r = 1, c = 4): flat = [1, 2, 3, 4], cut into rows of 4: [[1, 2, 3, 4]].

```code
--- C++
vector<vector<int>> matrixReshape(vector<vector<int>>& mat, int r, int c) {
    int m = mat.size(), n = mat[0].size();
    if (m * n != r * c) return mat;
    vector<int> flat;
    for (auto& row : mat)
        for (int x : row) flat.push_back(x);
    vector<vector<int>> result(r, vector<int>(c));
    int k = 0;
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) result[i][j] = flat[k++];
    return result;
}
--- Java
static int[][] matrixReshape(int[][] mat, int r, int c) {
    int m = mat.length, n = mat[0].length;
    if (m * n != r * c) return mat;
    int[] flat = new int[m * n];
    int k = 0;
    for (int[] row : mat)
        for (int x : row) flat[k++] = x;
    int[][] result = new int[r][c];
    k = 0;
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) result[i][j] = flat[k++];
    return result;
}
--- Python
def matrix_reshape(mat: list[list[int]], r: int, c: int) -> list[list[int]]:
    m, n = len(mat), len(mat[0])
    if m * n != r * c:
        return mat
    flat = [x for row in mat for x in row]
    return [flat[i * c:(i + 1) * c] for i in range(r)]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m · n)** | Every number is copied twice. |
| Space | **O(m · n)** | The flat list, plus the result. |

**What slows it down:** the flat list is a middle step we don't need: the index math above tells us where each number goes directly.

## 2. Optimal: one index, mapped into both matrices

**Idea.** Walk `i` from 0 to `m·n − 1`. Read from `mat[i / n][i % n]` and write to `result[i / c][i % c]`.

1. If `m · n ≠ r · c`, return `mat`.
2. For each `i`: `result[i / c][i % c] = mat[i / n][i % n]`.

### Dry run

```trace
title: mat = [[1, 2, 3], [4, 5, 6]], r = 3, c = 2
lang: cpp
int m = mat.size(), n = mat[0].size();
if (m * n != r * c) return mat;
vector<vector<int>> result(r, vector<int>(c));
for (int i = 0; i < m * n; i++)
    result[i / c][i % c] = mat[i / n][i % n];
return result;
===
1 | m=2 n=3 r=3 c=2 | 2 × 3 into 3 × 2.
2 | | 6 = 6 cells: the reshape is possible.
3 | res0=[_,_] res1=[_,_] res2=[_,_] |
4 | i=0 |
5 | res0[0]=1 | Read mat[0 / 3][0 % 3] = mat[0][0]. Write result[0 / 2][0 % 2] = result[0][0].
4 | i=1 |
5 | res0[1]=2 | mat[0][1] → result[0][1].
4 | i=2 |
5 | res1[0]=3 | mat[0][2] → result[1][0]: result row 0 is full, so move down.
4 | i=3 |
5 | res1[1]=4 | mat[1][0] → result[1][1]: mat moves to its row 1.
4 | i=4 |
5 | res2[0]=5 | mat[1][1] → result[2][0].
4 | i=5 |
5 | res2[1]=6 | mat[1][2] → result[2][1].
6 | -i | Return [[1, 2], [3, 4], [5, 6]].
```

```code
--- C++
vector<vector<int>> matrixReshape(vector<vector<int>>& mat, int r, int c) {
    int m = mat.size(), n = mat[0].size();
    if (m * n != r * c) return mat;
    vector<vector<int>> result(r, vector<int>(c));
    for (int i = 0; i < m * n; i++)
        result[i / c][i % c] = mat[i / n][i % n];
    return result;
}
--- Java
static int[][] matrixReshape(int[][] mat, int r, int c) {
    int m = mat.length, n = mat[0].length;
    if (m * n != r * c) return mat;
    int[][] result = new int[r][c];
    for (int i = 0; i < m * n; i++)
        result[i / c][i % c] = mat[i / n][i % n];
    return result;
}
--- Python
def matrix_reshape(mat: list[list[int]], r: int, c: int) -> list[list[int]]:
    m, n = len(mat), len(mat[0])
    if m * n != r * c:
        return mat
    result = [[0] * c for _ in range(r)]
    for i in range(m * n):
        result[i // c][i % c] = mat[i // n][i % n]
    return result
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m · n)** | One pass. |
| Space | **O(1)** extra | Only the result, which the question asks for. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Flatten, then refill | O(m · n) | O(m · n) | Easiest to explain. |
| **Index math** | **O(m · n)** | **O(1)** | The expected answer. |

## Important points

> [!TIP]
> The pair "**row = i / width, column = i % width**" turns any 2D position into a 1D index and back. It shows up again in Search a 2D Matrix (binary search over a matrix as if it were one list).

## Common mistakes

> [!MISTAKE]
> Dividing by the wrong width. When reading `mat`, use its width `n`; when writing `result`, use the new width `c`.

> [!MISTAKE]
> Forgetting the impossible case. If `m · n ≠ r · c`, return the original matrix, not an empty one.

## Check yourself

```quiz
mat is 2 × 3 and we reshape to 3 × 2. Where does i = 3 come from in mat?
+ mat[1][0]
- mat[0][3]
- mat[1][1]
> Read with mat's width 3: row 3 / 3 = 1, column 3 % 3 = 0.
```
