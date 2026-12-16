## The problem

In the `m × n` matrix, every **row** is sorted from left to right, and every **column** is sorted from top to bottom. Return `true` if `target` is in the matrix, otherwise `false`.

> [!EXAMPLE]
> **Input:** target = 5, matrix =
> [[1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24], [18, 21, 23, 26, 30]]
>
> **Output:** true

> [!NOTE]
> The rows don't continue one another: row 0 ends with 15, but row 1 starts with 2. So you **can't** treat the matrix as one long sorted list, as you can in **Search a 2D Matrix**.

## 1. Brute force: check every cell

**Idea.** Look at each cell until you find the target.

1. For every `r` and `c`: if `matrix[r][c] == target`, return `true`.
2. If no cell matched, return `false`.

**On the example** (target 5): read all of row 0 (1, 4, 7, 11, 15), then 2, then **5**: found at the 7th cell. For a target that isn't there, like 20, all 25 cells are read.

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

**What slows it down:** it never uses the fact that anything is sorted.

## 2. Better: binary search in each row

**Idea.** Each row is sorted, so search it with **binary search** instead of reading it all.

1. For each row, set `lo = 0`, `hi = n − 1`.
2. Compare the middle value with the target, and throw away the half that can't contain it.
3. Found → return `true`. After the last row, return `false`.

**On the example** (target 5):

- row 0: middle 7 is too big → left half; 1 is too small → right; 4 is too small → row 0 doesn't have it
- row 1: middle 8 is too big → left half; 2 is too small → right; **5** → found

```code
--- C++
bool searchMatrix(vector<vector<int>>& matrix, int target) {
    for (auto& row : matrix) {
        int lo = 0, hi = (int)row.size() - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (row[mid] == target) return true;
            if (row[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return false;
}
--- Java
static boolean searchMatrix(int[][] matrix, int target) {
    for (int[] row : matrix) {
        int lo = 0, hi = row.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (row[mid] == target) return true;
            if (row[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return false;
}
--- Python
def search_matrix(matrix: list[list[int]], target: int) -> bool:
    for row in matrix:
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
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m · log n)** | One binary search per row. |
| Space | **O(1)** | A few indexes. |

**What slows it down:** it uses the sorted **rows** but ignores the sorted **columns**. Each row's search starts over, learning nothing from the row above.

## 3. Optimal: start at the top-right corner

**Idea.** Stand on the **top-right** cell. Everything to its **left** is smaller, and everything **below** it is bigger. So one comparison always removes a whole row or a whole column:

1. Start at `r = 0`, `c = n − 1`.
2. If the cell equals the target, return `true`.
3. If the cell is **too big**, everything below it in this column is even bigger: drop the column, `c--`.
4. If the cell is **too small**, everything to its left in this row is even smaller: drop the row, `r++`.
5. If you walk off the matrix, return `false`.

> [!IMPORTANT]
> Why not start at the top-left? There, **both** moves (right and down) lead to bigger values, so when the cell is too small you can't tell which way to go. The top-right corner works because one move makes the value smaller and the other makes it bigger. The bottom-left corner works for the same reason.

### Dry run

```trace
title: target = 5
lang: cpp
int r = 0, c = (int)matrix[0].size() - 1;
while (r < (int)matrix.size() && c >= 0) {
    if (matrix[r][c] == target) return true;
    if (matrix[r][c] > target) c--;
    else r++;
}
return false;
===
1 | row0=[1,4,7,11,15] row1=[2,5,8,12,19] row2=[3,6,9,16,22] target=5 r=0 c=4@row0 | Start at the top-right corner: 15. (Rows 3 and 4 aren't shown: we never reach them.)
4 | c=3@row0 | 15 > 5: everything below 15 is bigger too. Drop column 4.
4 | c=2@row0 | 11 > 5: drop column 3.
4 | c=1@row0 | 7 > 5: drop column 2.
5 | r=1 c=1@row1 | 4 < 5: everything left of 4 is smaller too. Drop row 0 and move down.
3 | | matrix[1][1] = 5: found. Return true after looking at only 5 cells.
```

```code
--- C++
bool searchMatrix(vector<vector<int>>& matrix, int target) {
    int r = 0, c = (int)matrix[0].size() - 1;
    while (r < (int)matrix.size() && c >= 0) {
        if (matrix[r][c] == target) return true;
        if (matrix[r][c] > target) c--;
        else r++;
    }
    return false;
}
--- Java
static boolean searchMatrix(int[][] matrix, int target) {
    int r = 0, c = matrix[0].length - 1;
    while (r < matrix.length && c >= 0) {
        if (matrix[r][c] == target) return true;
        if (matrix[r][c] > target) c--;
        else r++;
    }
    return false;
}
--- Python
def search_matrix(matrix: list[list[int]], target: int) -> bool:
    r, c = 0, len(matrix[0]) - 1
    while r < len(matrix) and c >= 0:
        if matrix[r][c] == target:
            return True
        if matrix[r][c] > target:
            c -= 1
        else:
            r += 1
    return False
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m + n)** | Every step drops one row or one column, and there are only m + n of them. |
| Space | **O(1)** | Two indexes. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Check every cell | O(m · n) | O(1) | To state the idea. |
| Binary search per row | O(m · log n) | O(1) | Good when there are very few rows and very long ones. |
| **Walk from the top-right** | **O(m + n)** | **O(1)** | The expected answer. |

## Important points

> [!TIP]
> This is the two-pointer idea from **Two Sum II** in 2D: stand where one move makes the value smaller and the other makes it bigger, and each comparison rules something out for good.

> [!INTERVIEW]
> Say clearly which of the two matrix questions you have. If each row starts **after** the previous row ends, the matrix is one sorted list and a single binary search takes O(log(m · n)). If only rows and columns are sorted, as here, use the corner walk.

## Common mistakes

> [!MISTAKE]
> Doing one binary search over the whole matrix as a flat list. The flat list isn't sorted here: 15 is followed by 2.

> [!MISTAKE]
> Mixing up the moves. **Too big** → left (`c--`); **too small** → down (`r++`).

## Check yourself

```quiz
You're on the cell 12 and the target is 14. What do you do, starting from the top-right corner?
+ Move down: the rest of this row is smaller than 12
- Move left: look for a closer number
- Return false
> 12 is too small, and everything to its left is smaller still. The row can be dropped.
```
