## The problem

Given a square `n × n` matrix `mat`, return the sum of its **two diagonals**: the primary diagonal (top-left to bottom-right) and the secondary diagonal (top-right to bottom-left). A cell on **both** diagonals (the centre, when n is odd) is counted **once**.

> [!EXAMPLE]
> **Input:** mat = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
>
> **Output:** 25
>
> Primary: 1 + 5 + 9. Secondary: 3 + 5 + 7. The 5 is shared, so 1 + 5 + 9 + 3 + 7 = 25.

## Which cells are on a diagonal?

```boxes
title: Diagonal tests for cell (i, j)
primary = i == j : top-left to bottom-right : (0,0), (1,1), (2,2)
secondary = i + j == n − 1 : top-right to bottom-left : (0,2), (1,1), (2,0)
centre = both true : odd n only : count it once
```

## 1. Brute force: check every cell

**Idea.** Visit all n² cells and add the ones on either diagonal. The `||` makes sure the centre is added only once.

1. For every `i`, `j`: if `i == j` **or** `i + j == n − 1`, add `mat[i][j]`.

**On the example:** the cells that pass are (0, 0) = 1, (0, 2) = 3, (1, 1) = 5, (2, 0) = 7, (2, 2) = 9. Sum **25**. The other 4 cells are checked and skipped.

```code
--- C++
int diagonalSum(vector<vector<int>>& mat) {
    int n = mat.size(), total = 0;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            if (i == j || i + j == n - 1) total += mat[i][j];
    return total;
}
--- Java
static int diagonalSum(int[][] mat) {
    int n = mat.length, total = 0;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            if (i == j || i + j == n - 1) total += mat[i][j];
    return total;
}
--- Python
def diagonal_sum(mat: list[list[int]]) -> int:
    n, total = len(mat), 0
    for i in range(n):
        for j in range(n):
            if i == j or i + j == n - 1:
                total += mat[i][j]
    return total
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every cell is checked. |
| Space | **O(1)** | A total. |

**What slows it down:** only about 2n of the n² cells matter, and we know exactly where they are.

## 2. Optimal: go straight to the diagonal cells

**Idea.** In row `i`, the primary cell is column `i` and the secondary cell is column `n − 1 − i`. Add both, for every row. When n is odd, the centre was added twice: subtract it once.

1. For each row `i`: add `mat[i][i]` and `mat[i][n − 1 − i]`.
2. If `n` is odd, subtract `mat[n / 2][n / 2]`.

### Dry run

```trace
title: mat = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
lang: cpp
int n = mat.size(), total = 0;
for (int i = 0; i < n; i++)
    total += mat[i][i] + mat[i][n - 1 - i];
if (n % 2 == 1) total -= mat[n / 2][n / 2];
return total;
===
1 | n=3 total=0 | row0 = [1, 2, 3], row1 = [4, 5, 6], row2 = [7, 8, 9].
2 | i=0 |
3 | total=4 | mat[0][0] = 1 and mat[0][2] = 3.
2 | i=1 |
3 | total=14 | mat[1][1] = 5 and mat[1][1] = 5: the centre, added twice.
2 | i=2 |
3 | total=30 | mat[2][2] = 9 and mat[2][0] = 7.
4 | total=25 | n is odd: subtract the centre 5 once.
5 | -i | Return 25.
```

```code
--- C++
int diagonalSum(vector<vector<int>>& mat) {
    int n = mat.size(), total = 0;
    for (int i = 0; i < n; i++)
        total += mat[i][i] + mat[i][n - 1 - i];
    if (n % 2 == 1) total -= mat[n / 2][n / 2];
    return total;
}
--- Java
static int diagonalSum(int[][] mat) {
    int n = mat.length, total = 0;
    for (int i = 0; i < n; i++)
        total += mat[i][i] + mat[i][n - 1 - i];
    if (n % 2 == 1) total -= mat[n / 2][n / 2];
    return total;
}
--- Python
def diagonal_sum(mat: list[list[int]]) -> int:
    n = len(mat)
    total = sum(mat[i][i] + mat[i][n - 1 - i] for i in range(n))
    if n % 2 == 1:
        total -= mat[n // 2][n // 2]
    return total
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Two cells per row. |
| Space | **O(1)** | A total. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Check every cell | O(n²) | O(1) | To state the idea. |
| **Two cells per row** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!TIP]
> The test `i + j == n − 1` (the anti-diagonal) comes back in N-Queens, where a queen attacks along both diagonals: cells with the same `i − j` share a primary-direction diagonal, and cells with the same `i + j` share an anti-diagonal.

## Common mistakes

> [!MISTAKE]
> Subtracting the centre for **even** n too. An even-sized matrix has no shared cell: for [[1, 2], [3, 4]], the answer is 1 + 4 + 2 + 3 = 10.

## Check yourself

```quiz
mat = [[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]]. What is the diagonal sum?
- 7
+ 8
- 16
> n = 4 is even: the diagonals share no cell. 4 + 4 = 8.
```
