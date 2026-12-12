## The problem

*LeetCode 1572.* Given a square matrix `mat` (n × n), return the sum of the **primary diagonal** (top-left to bottom-right) and the **secondary diagonal** (top-right to bottom-left). If the two diagonals share a middle cell, count it **once**.

> [!EXAMPLE]
> **Input:**
>
> ```text
> 1 2 3
> 4 5 6
> 7 8 9
> ```
>
> **Output:** 25
>
> 1 + 5 + 9 + 3 + 7 = 25 (5 is counted once)

## How to think about it

**First idea: nested loops.** Visit every cell `(i, j)` and add it if it is on a diagonal:

| Diagonal | Rule for cell (i, j) | 3 × 3 cells |
| --- | --- | --- |
| primary | `i == j` | (0,0) (1,1) (2,2) |
| secondary | `i + j == n - 1` | (0,2) (1,1) (2,0) |

`if (i == j || i + j == n - 1)` adds each diagonal cell **once**, even the middle one. That is O(n²).

**Better: one loop.** Row `i` has exactly two diagonal cells: column `i` and column `n - 1 - i`. So one loop over the rows is enough:

```trace
title: 3 × 3 matrix
lang: cpp
int n = 3, sum = 0;
for (int i = 0; i < n; i++) {
    sum += mat[i][i];
    if (i != n - 1 - i) sum += mat[i][n - 1 - i];
}
===
1 | n=3 sum=0 |
2 | i=0 | Row 0: columns 0 and 2.
3 | sum=1 | mat[0][0] = 1.
4 | sum=4 | mat[0][2] = 3.
2 | i=1 | Row 1: column 1 and column 1, the same cell!
3 | sum=9 | mat[1][1] = 5.
4 | | i == n − 1 − i, so skip: don't count 5 twice.
2 | i=2 | Row 2: columns 2 and 0.
3 | sum=18 | mat[2][2] = 9.
4 | sum=25 | mat[2][0] = 7.
2 | i=3 | Done: 25.
```

## Code

```code
--- C++
class Solution {
public:
    int diagonalSum(vector<vector<int>>& mat) {
        int n = mat.size(), sum = 0;
        for (int i = 0; i < n; i++) {
            sum += mat[i][i];
            if (i != n - 1 - i) sum += mat[i][n - 1 - i];
        }
        return sum;
    }
};
--- Java
class Solution {
    public int diagonalSum(int[][] mat) {
        int n = mat.length, sum = 0;
        for (int i = 0; i < n; i++) {
            sum += mat[i][i];
            if (i != n - 1 - i) sum += mat[i][n - 1 - i];
        }
        return sum;
    }
}
--- Python
class Solution:
    def diagonalSum(self, mat: list[list[int]]) -> int:
        n = len(mat)
        total = 0
        for i in range(n):
            total += mat[i][i]
            if i != n - 1 - i:
                total += mat[i][n - 1 - i]
        return total
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** with one loop (the nested version is O(n²)) |
| Space | **O(1)** |

## Important points

> [!TIP]
> Before writing a nested loop over a grid, ask: "**do I really need every cell?**" Here only 2n cells matter, so one loop is enough.

> [!NOTE]
> The middle cell exists only when n is **odd**. For a 4 × 4 matrix, the diagonals don't meet, and the `if` is always true.

## Common mistakes

> [!MISTAKE]
> Adding both diagonals without the check: 5 is counted twice and the answer becomes 30.

## Check yourself

```quiz
In a 5 × 5 matrix, which column holds the secondary-diagonal cell of row 1?
- 1
+ 3
- 4
> n − 1 − i = 5 − 1 − 1 = 3.
```
