## The problem

Return all elements of the m × n `matrix` in **spiral order**: along the top row, down the right column, back along the bottom row, up the left column, then the same again on the inner ring, and so on.

> [!EXAMPLE]
> **Input:** matrix = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]
>
> **Output:** [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]

## 1. Brute force: walk and turn, with a "visited" grid

**Idea.** Walk like a robot: start at (0, 0) facing **right**. Keep going straight; when the next cell is outside the matrix **or already visited**, turn **clockwise** (right → down → left → up → right). A second grid remembers which cells were visited.

1. `seen` = an m × n grid of `false`. Directions in clockwise order: right, down, left, up.
2. Repeat m · n times: take the current cell, mark it seen.
3. Look at the next cell straight ahead. If it's out of bounds or seen, turn clockwise.
4. Step forward.

**On the example** (3 × 4): right along 1, 2, 3, 4 → the next cell is off the edge, turn down: 8, 12 → turn left: 11, 10, 9 → turn up: 5 (1 above it is seen) → turn right: 6, 7. Result [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7].

```code
--- C++
vector<int> spiralOrder(vector<vector<int>>& matrix) {
    int m = matrix.size(), n = matrix[0].size();
    vector<vector<bool>> seen(m, vector<bool>(n, false));
    int dr[] = {0, 1, 0, -1}, dc[] = {1, 0, -1, 0};
    vector<int> result;
    int r = 0, c = 0, d = 0;
    for (int k = 0; k < m * n; k++) {
        result.push_back(matrix[r][c]);
        seen[r][c] = true;
        int nr = r + dr[d], nc = c + dc[d];
        if (nr < 0 || nr >= m || nc < 0 || nc >= n || seen[nr][nc]) {
            d = (d + 1) % 4;
            nr = r + dr[d];
            nc = c + dc[d];
        }
        r = nr;
        c = nc;
    }
    return result;
}
--- Java
static List<Integer> spiralOrder(int[][] matrix) {
    int m = matrix.length, n = matrix[0].length;
    boolean[][] seen = new boolean[m][n];
    int[] dr = {0, 1, 0, -1}, dc = {1, 0, -1, 0};
    List<Integer> result = new ArrayList<>();
    int r = 0, c = 0, d = 0;
    for (int k = 0; k < m * n; k++) {
        result.add(matrix[r][c]);
        seen[r][c] = true;
        int nr = r + dr[d], nc = c + dc[d];
        if (nr < 0 || nr >= m || nc < 0 || nc >= n || seen[nr][nc]) {
            d = (d + 1) % 4;
            nr = r + dr[d];
            nc = c + dc[d];
        }
        r = nr;
        c = nc;
    }
    return result;
}
--- Python
def spiral_order(matrix: list[list[int]]) -> list[int]:
    m, n = len(matrix), len(matrix[0])
    seen = [[False] * n for _ in range(m)]
    dr, dc = [0, 1, 0, -1], [1, 0, -1, 0]
    result, r, c, d = [], 0, 0, 0
    for _ in range(m * n):
        result.append(matrix[r][c])
        seen[r][c] = True
        nr, nc = r + dr[d], c + dc[d]
        if not (0 <= nr < m and 0 <= nc < n) or seen[nr][nc]:
            d = (d + 1) % 4
            nr, nc = r + dr[d], c + dc[d]
        r, c = nr, nc
    return result
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m · n)** | Each cell is visited once. |
| Space | **O(m · n)** | The `seen` grid. |

**What slows it down:** the time is already the best possible, but the `seen` grid is as big as the matrix. The cells already read always form **outer rings**, so four numbers can describe what's left.

## 2. Optimal: four shrinking boundaries

**Idea.** Keep four **boundaries** for the part of the matrix not read yet: `top`, `bottom`, `left`, `right`. Each side you read **shrinks** one boundary, like peeling a layer:

1. **Top row**, left → right, from `left` to `right`. Then `top++`.
2. **Right column**, top → bottom, from `top` to `bottom`. Then `right--`.
3. **Bottom row**, right → left, but only if a row is still left (`top <= bottom`). Then `bottom--`.
4. **Left column**, bottom → top, but only if a column is still left (`left <= right`). Then `left++`.
5. Repeat while `top <= bottom` and `left <= right`.

```boxes
title: The first ring of the 3 × 4 example
top row = 1 2 3 4 : then top = 1
right column = 8 12 : then right = 2
bottom row = 11 10 9 : then bottom = 1
left column = 5 : then left = 1
what is left = 6 7 : the inner ring: one row
```

> [!IMPORTANT]
> The checks in steps 3 and 4 matter when the last ring is a **single row or a single column**. Without them, that row is read twice: once left → right, then again right → left.

### Dry run

```trace
title: matrix = [[1,2,3,4],[5,6,7,8],[9,10,11,12]]
lang: cpp
int top = 0, bottom = m - 1, left = 0, right = n - 1;
while (top <= bottom && left <= right) {
    for (int c = left; c <= right; c++) result.push_back(matrix[top][c]);
    top++;
    for (int r = top; r <= bottom; r++) result.push_back(matrix[r][right]);
    right--;
    if (top <= bottom) {
        for (int c = right; c >= left; c--) result.push_back(matrix[bottom][c]);
        bottom--;
    }
    if (left <= right) {
        for (int r = bottom; r >= top; r--) result.push_back(matrix[r][left]);
        left++;
    }
}
===
1 | row0=[1,2,3,4] row1=[5,6,7,8] row2=[9,10,11,12] result=[] top=0 bottom=2 left=0 right=3 | The whole matrix is unread.
3 | result=[1,2,3,4] | Top row, columns 0 to 3.
4 | top=1 | Row 0 is done.
5 | result=[1,2,3,4,8,12] | Right column (3), rows 1 to 2.
6 | right=2 | Column 3 is done.
7 | | top 1 <= bottom 2: a bottom row is still unread.
8 | result=[1,2,3,4,8,12,11,10,9] | Bottom row (2), columns 2 down to 0.
9 | bottom=1 |
11 | | left 0 <= right 2: a left column is still unread.
12 | result=[1,2,3,4,8,12,11,10,9,5] | Left column (0), rows 1 up to 1.
13 | left=1 | The outer ring is finished.
2 | | top 1 <= bottom 1 and left 1 <= right 2: one more ring.
3 | result=[1,2,3,4,8,12,11,10,9,5,6,7] | Top row (1), columns 1 to 2.
4 | top=2 | Row 1 is done.
5 | | Right column: rows 2 to 1 is empty, nothing to read.
6 | right=1 |
7 | | top 2 > bottom 1: no bottom row left. Skip, so 6 and 7 aren't read twice.
11 | | left 1 <= right 1, but the loop from bottom 1 up to top 2 is empty.
13 | left=2 |
2 | | top > bottom: everything is read.
```

```code
--- C++
vector<int> spiralOrder(vector<vector<int>>& matrix) {
    vector<int> result;
    int top = 0, bottom = (int)matrix.size() - 1;
    int left = 0, right = (int)matrix[0].size() - 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) result.push_back(matrix[top][c]);
        top++;
        for (int r = top; r <= bottom; r++) result.push_back(matrix[r][right]);
        right--;
        if (top <= bottom) {
            for (int c = right; c >= left; c--)
                result.push_back(matrix[bottom][c]);
            bottom--;
        }
        if (left <= right) {
            for (int r = bottom; r >= top; r--)
                result.push_back(matrix[r][left]);
            left++;
        }
    }
    return result;
}
--- Java
static List<Integer> spiralOrder(int[][] matrix) {
    List<Integer> result = new ArrayList<>();
    int top = 0, bottom = matrix.length - 1;
    int left = 0, right = matrix[0].length - 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) result.add(matrix[top][c]);
        top++;
        for (int r = top; r <= bottom; r++) result.add(matrix[r][right]);
        right--;
        if (top <= bottom) {
            for (int c = right; c >= left; c--) result.add(matrix[bottom][c]);
            bottom--;
        }
        if (left <= right) {
            for (int r = bottom; r >= top; r--) result.add(matrix[r][left]);
            left++;
        }
    }
    return result;
}
--- Python
def spiral_order(matrix: list[list[int]]) -> list[int]:
    result = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            result.append(matrix[top][c])
        top += 1
        for r in range(top, bottom + 1):
            result.append(matrix[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                result.append(matrix[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                result.append(matrix[r][left])
            left += 1
    return result
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m · n)** | Each cell is read once. |
| Space | **O(1)** extra | Four boundaries (plus the output). |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Walk and turn + visited grid | O(m · n) | O(m · n) | Natural to think of; easy to get right. |
| **Four boundaries** | **O(m · n)** | **O(1)** | The expected answer. |

## Important points

> [!TIP]
> Test your code on the shapes that break spiral solutions: a **single row** [[1, 2, 3]], a **single column** [[1], [2], [3]], and a **non-square** matrix like the example.

> [!INTERVIEW]
> Related: **Spiral Matrix II** (LC 59) fills an n × n matrix with 1..n² in spiral order using the same four boundaries, writing instead of reading.

## Common mistakes

> [!MISTAKE]
> Leaving out the `top <= bottom` / `left <= right` checks. For [[1, 2, 3]] the answer would come out as [1, 2, 3, 2, 1].

## Check yourself

```quiz
What is the spiral order of [[1, 2], [3, 4]]?
- [1, 2, 3, 4]
+ [1, 2, 4, 3]
- [1, 3, 4, 2]
> Top row 1, 2; right column 4; bottom row (right to left) 3. Nothing is left.
```
