## The problem

Given a number `n`, build an `n × n` matrix filled with **1, 2, 3, …, n²** in **spiral order**: along the top row, down the right column, back along the bottom row, up the left column, then inwards.

> [!EXAMPLE]
> **Input:** n = 3
>
> **Output:** [[1, 2, 3], [8, 9, 4], [7, 6, 5]]

This is **Spiral Matrix** in reverse: there you read cells in spiral order, here you write them.

## 1. Brute force: walk and turn

**Idea.** Walk one cell at a time, starting at (0, 0) and facing **right**. Write the next number in each cell. When the cell ahead is outside the matrix or **already filled**, turn clockwise.

1. Fill the matrix with 0, which means "empty".
2. For each number from 1 to n²: write it in the current cell.
3. Look one cell ahead. If it's outside or not empty, turn: right → down → left → up → right.
4. Step forward.

**On the example** (n = 3):

- facing right: write 1, 2, 3, then the edge: turn
- facing down: write 4, 5, then the edge: turn
- facing left: write 6, 7, then the edge: turn
- facing up: write 8, then 1 is already there: turn
- facing right: write **9** in the centre. Done.

```code
--- C++
vector<vector<int>> generateMatrix(int n) {
    vector<vector<int>> grid(n, vector<int>(n, 0));
    int dr[] = {0, 1, 0, -1}, dc[] = {1, 0, -1, 0};
    int r = 0, c = 0, d = 0;
    for (int value = 1; value <= n * n; value++) {
        grid[r][c] = value;
        int nr = r + dr[d], nc = c + dc[d];
        if (nr < 0 || nr >= n || nc < 0 || nc >= n || grid[nr][nc] != 0) {
            d = (d + 1) % 4;
            nr = r + dr[d];
            nc = c + dc[d];
        }
        r = nr;
        c = nc;
    }
    return grid;
}
--- Java
static int[][] generateMatrix(int n) {
    int[][] grid = new int[n][n];
    int[] dr = {0, 1, 0, -1}, dc = {1, 0, -1, 0};
    int r = 0, c = 0, d = 0;
    for (int value = 1; value <= n * n; value++) {
        grid[r][c] = value;
        int nr = r + dr[d], nc = c + dc[d];
        if (nr < 0 || nr >= n || nc < 0 || nc >= n || grid[nr][nc] != 0) {
            d = (d + 1) % 4;
            nr = r + dr[d];
            nc = c + dc[d];
        }
        r = nr;
        c = nc;
    }
    return grid;
}
--- Python
def generate_matrix(n: int) -> list[list[int]]:
    grid = [[0] * n for _ in range(n)]
    dr, dc = [0, 1, 0, -1], [1, 0, -1, 0]
    r = c = d = 0
    for value in range(1, n * n + 1):
        grid[r][c] = value
        nr, nc = r + dr[d], c + dc[d]
        if not (0 <= nr < n and 0 <= nc < n) or grid[nr][nc] != 0:
            d = (d + 1) % 4
            nr, nc = r + dr[d], c + dc[d]
        r, c = nr, nc
    return grid
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Each cell is written once. |
| Space | **O(1)** extra | The output itself shows which cells are filled. |

**What slows it down:** honestly, nothing in big-O: both approaches are O(n²). But this one checks the edges and the next cell on **every** step, and it depends on 0 meaning "empty". The boundary version is cleaner, and it's the same code as Spiral Matrix.

## 2. Optimal: four shrinking boundaries

**Idea.** Keep `top`, `bottom`, `left` and `right` around the part that's still empty. Fill one side at a time, then move that boundary inwards.

1. `value = 1`. Repeat while `top <= bottom` and `left <= right`:
2. **Top row**, left → right. Then `top++`.
3. **Right column**, top → bottom. Then `right--`.
4. **Bottom row**, right → left. Then `bottom--`.
5. **Left column**, bottom → top. Then `left++`.

> [!NOTE]
> Spiral Matrix needs an extra `if` before the bottom row and the left column. A **square** doesn't: its last ring is either a 2 × 2 block or a single cell, and for a single cell the later loops simply run zero times.

### Dry run

```trace
title: n = 3
lang: cpp
vector<vector<int>> grid(n, vector<int>(n));
int top = 0, bottom = n - 1, left = 0, right = n - 1, value = 1;
while (top <= bottom && left <= right) {
    for (int c = left; c <= right; c++) grid[top][c] = value++;
    top++;
    for (int r = top; r <= bottom; r++) grid[r][right] = value++;
    right--;
    for (int c = right; c >= left; c--) grid[bottom][c] = value++;
    bottom--;
    for (int r = bottom; r >= top; r--) grid[r][left] = value++;
    left++;
}
return grid;
===
1 | row0=[0,0,0] row1=[0,0,0] row2=[0,0,0] | An empty 3 × 3 matrix, one line per row.
2 | top=0 bottom=2 left=0 right=2 value=1 | Everything is still empty.
4 | row0=[1,2,3] value=4 | Top row, left to right: 1, 2, 3.
5 | top=1 | Row 0 is finished.
6 | row1[2]=4 row2[2]=5 value=6 | Right column, from row 1 down to row 2: 4, 5.
7 | right=1 | Column 2 is finished.
8 | row2[1]=6 row2[0]=7 value=8 | Bottom row, from column 1 back to column 0: 6, 7.
9 | bottom=1 | Row 2 is finished.
10 | row1[0]=8 value=9 | Left column, from row 1 up to row 1: just 8.
11 | left=1 | Column 0 is finished.
3 | | top = bottom = 1 and left = right = 1: one cell is left.
4 | row1[1]=9 value=10 | Top row of the inner ring: 9.
5 | top=2 | Now top > bottom, so the right column loop runs zero times.
7 | right=0 | right < left, so the bottom row loop runs zero times too.
13 | | Return [[1, 2, 3], [8, 9, 4], [7, 6, 5]].
```

```code
--- C++
vector<vector<int>> generateMatrix(int n) {
    vector<vector<int>> grid(n, vector<int>(n));
    int top = 0, bottom = n - 1, left = 0, right = n - 1, value = 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) grid[top][c] = value++;
        top++;
        for (int r = top; r <= bottom; r++) grid[r][right] = value++;
        right--;
        for (int c = right; c >= left; c--) grid[bottom][c] = value++;
        bottom--;
        for (int r = bottom; r >= top; r--) grid[r][left] = value++;
        left++;
    }
    return grid;
}
--- Java
static int[][] generateMatrix(int n) {
    int[][] grid = new int[n][n];
    int top = 0, bottom = n - 1, left = 0, right = n - 1, value = 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) grid[top][c] = value++;
        top++;
        for (int r = top; r <= bottom; r++) grid[r][right] = value++;
        right--;
        for (int c = right; c >= left; c--) grid[bottom][c] = value++;
        bottom--;
        for (int r = bottom; r >= top; r--) grid[r][left] = value++;
        left++;
    }
    return grid;
}
--- Python
def generate_matrix(n: int) -> list[list[int]]:
    grid = [[0] * n for _ in range(n)]
    top, bottom, left, right, value = 0, n - 1, 0, n - 1, 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            grid[top][c] = value
            value += 1
        top += 1
        for r in range(top, bottom + 1):
            grid[r][right] = value
            value += 1
        right -= 1
        for c in range(right, left - 1, -1):
            grid[bottom][c] = value
            value += 1
        bottom -= 1
        for r in range(bottom, top - 1, -1):
            grid[r][left] = value
            value += 1
        left += 1
    return grid
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Each cell is written once. |
| Space | **O(1)** extra | Four boundaries and a counter, plus the output. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Walk and turn | O(n²) | O(1) | Natural to think of; more checks per step. |
| **Four boundaries** | **O(n²)** | **O(1)** | The expected answer: one method for both spiral questions. |

## Important points

> [!TIP]
> Check your code with **n = 1** (one cell), **n = 2** (one ring, no centre) and **n = 3** (one ring and a centre). If those three work, every size does.

## Common mistakes

> [!MISTAKE]
> Moving a boundary **before** filling its side. Fill first, then shrink; otherwise the side is skipped.

> [!MISTAKE]
> Letting two sides both write the same corner. Shrinking the boundary straight after each side is what makes the next side start one cell later.

## Check yourself

```quiz
n = 4. Which number is at the end of the top row, and which one comes just below it?
- 4, then 8
+ 4, then 5
- 3, then 4
> The top row is 1, 2, 3, 4. The right column continues from there with 5.
```
