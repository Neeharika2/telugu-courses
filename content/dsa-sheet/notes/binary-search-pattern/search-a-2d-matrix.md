## The problem

In the `m × n` matrix, each **row** is sorted, and the first number of each row is **bigger than the last number of the row above**. Return `true` if `target` is in it, in **O(log(m · n))**.

> [!EXAMPLE]
> **Input:** matrix = [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], target = 16
>
> **Output:** true

**The key fact:** put the rows one after another, and you get a single sorted list: 1, 3, 5, 7, 10, 11, 16, 20, 23, 30, 34, 60.

## 1. Brute force: check every cell

**Idea.** Look at each cell until you find the target.

1. For every row and every cell in it: if it equals the target, return `true`.
2. Return `false` at the end.

**On the example:** 1, 3, 5, 7, 10, 11, then **16**: found at the 7th cell.

```code
--- C++
bool searchMatrix(vector<vector<int>>& matrix, int target) {
    for (auto& row : matrix)
        for (int x : row)
            if (x == target) return true;
    return false;
}
--- Java
static boolean searchMatrix(int[][] matrix, int target) {
    for (int[] row : matrix)
        for (int x : row)
            if (x == target) return true;
    return false;
}
--- Python
def search_matrix(matrix: list[list[int]], target: int) -> bool:
    for row in matrix:
        for x in row:
            if x == target:
                return True
    return False
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m · n)** | Every cell, in the worst case. |
| Space | **O(1)** | Nothing stored. |

**What slows it down:** it reads whole rows that can't contain the target. 16 is bigger than 7, the end of row 0, so row 0 could be skipped in one step.

## 2. Better: find the row, then search in it

**Idea.** The target can only be in **one** row: the first row whose **last** number is at least the target. Find it, then use binary search inside.

1. Go down the last column until `row[n − 1] >= target`.
2. If there's no such row, return `false`.
3. Do a normal binary search in that row, and return the result.

**On the example:** row 0 ends with 7 < 16: skip it. Row 1 ends with 20 >= 16: search [10, 11, 16, 20]. The middle 11 is too small, then **16** → found.

```code
--- C++
bool searchMatrix(vector<vector<int>>& matrix, int target) {
    for (auto& row : matrix) {
        if (row.back() < target) continue;
        int lo = 0, hi = (int)row.size() - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (row[mid] == target) return true;
            if (row[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return false;
    }
    return false;
}
--- Java
static boolean searchMatrix(int[][] matrix, int target) {
    for (int[] row : matrix) {
        if (row[row.length - 1] < target) continue;
        int lo = 0, hi = row.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (row[mid] == target) return true;
            if (row[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return false;
    }
    return false;
}
--- Python
def search_matrix(matrix: list[list[int]], target: int) -> bool:
    for row in matrix:
        if row[-1] < target:
            continue
        lo, hi = 0, len(row) - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            if row[mid] == target:
                return True
            if row[mid] < target:
                lo = mid + 1
            else:
                hi = mid - 1
        return False
    return False
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m + log n)** | Up to m rows are skipped one by one, then one binary search. |
| Space | **O(1)** | A few indexes. |

**What slows it down:** the rows are checked one at a time, although they're in sorted order too.

## 3. Optimal: one binary search over the whole matrix

**Idea.** Pretend the matrix is one sorted list of `m × n` numbers. You don't need to build the list: the position tells you the cell.

> Position `p` is the cell in row `p / n` and column `p % n`, where n is the number of **columns**.

For example, with n = 4, position 6 is row 6 / 4 = 1 and column 6 % 4 = 2, which holds 16.

1. `lo = 0`, `hi = m × n − 1`.
2. Take `mid`, and read `x = matrix[mid / n][mid % n]`.
3. Then it's a normal binary search: equal → `true`, too small → `lo = mid + 1`, too big → `hi = mid − 1`.
4. If the range becomes empty, return `false`.

### Dry run

```trace
title: target = 16
lang: cpp
int m = matrix.size(), n = matrix[0].size();
int lo = 0, hi = m * n - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    int x = matrix[mid / n][mid % n];
    if (x == target) return true;
    if (x < target) lo = mid + 1;
    else hi = mid - 1;
}
return false;
===
1 | row0=[1,3,5,7] row1=[10,11,16,20] row2=[23,30,34,60] target=16 m=3 n=4 | 3 rows and 4 columns: 12 numbers.
2 | lo=0 hi=11 | Positions 0 to 11.
4 | mid=5 | 0 + (11 − 0) / 2 = 5.
5 | x=11 col=1@row1 | Row 5 / 4 = 1, column 5 % 4 = 1: the value is 11.
7 | lo=6 | 11 < 16: go right. Positions 0 to 5 are out.
4 | mid=8 | 6 + (11 − 6) / 2 = 8.
5 | x=23 col=0@row2 | Row 8 / 4 = 2, column 8 % 4 = 0: the value is 23.
8 | hi=7 | 23 > 16: go left. Only positions 6 and 7 are left.
4 | mid=6 | 6 + (7 − 6) / 2 = 6.
5 | x=16 col=2@row1 | Row 6 / 4 = 1, column 6 % 4 = 2: the value is 16.
6 | | Found: return true, after 3 looks at 12 numbers.
```

```code
--- C++
bool searchMatrix(vector<vector<int>>& matrix, int target) {
    int m = matrix.size(), n = matrix[0].size();
    int lo = 0, hi = m * n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int x = matrix[mid / n][mid % n];
        if (x == target) return true;
        if (x < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return false;
}
--- Java
static boolean searchMatrix(int[][] matrix, int target) {
    int m = matrix.length, n = matrix[0].length;
    int lo = 0, hi = m * n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int x = matrix[mid / n][mid % n];
        if (x == target) return true;
        if (x < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return false;
}
--- Python
def search_matrix(matrix: list[list[int]], target: int) -> bool:
    m, n = len(matrix), len(matrix[0])
    lo, hi = 0, m * n - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        x = matrix[mid // n][mid % n]
        if x == target:
            return True
        if x < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return False
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(log(m · n))** | One binary search over m × n positions. |
| Space | **O(1)** | Nothing is copied. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Check every cell | O(m · n) | O(1) | To state the idea. |
| Find the row, then search | O(m + log n) | O(1) | A natural first improvement. |
| **One binary search** | **O(log(m · n))** | **O(1)** | The expected answer. |

## Important points

> [!INTERVIEW]
> Don't mix this up with **Search a 2D Matrix II**. There the rows don't continue one another, so the flat list isn't sorted, and you walk from the top-right corner instead, in O(m + n).

## Common mistakes

> [!MISTAKE]
> Dividing by the number of **rows**. Both formulas use the number of **columns**: `mid / n` and `mid % n`, with n = `matrix[0].size()`.

> [!MISTAKE]
> In Python, writing `mid / n`. That gives a float, which can't be used as an index. Use `//`.

## Check yourself

```quiz
A matrix has 3 rows and 5 columns. Which cell is position 7?
+ Row 1, column 2
- Row 2, column 1
- Row 1, column 1
> 7 / 5 = 1 and 7 % 5 = 2.
```
