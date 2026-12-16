## The problem

Each cell of the `m × n` `board` is **live** (1) or **dead** (0). A cell's **neighbours** are the up to 8 cells around it, diagonals included. Compute the next state of **every cell at the same time**, and write it into `board` **in place**:

| Cell now | Live neighbours | Next state |
| --- | --- | --- |
| live | fewer than 2 | dead |
| live | 2 or 3 | **live** |
| live | more than 3 | dead |
| dead | exactly 3 | **live** |
| dead | anything else | dead |

> [!EXAMPLE]
> **Input:** board = [[0, 1, 0], [0, 0, 1], [1, 1, 1], [0, 0, 0]]
>
> **Output:** [[0, 0, 0], [1, 0, 1], [0, 1, 1], [0, 1, 0]]

The table shortens to one line: a cell is live next if it has **3** live neighbours, or if it's live now and has **2**.

## The trap: "at the same time"

If you overwrite a cell with its new value, its neighbours will count the **new** value instead of the old one, and get the wrong answer. Every count must use the **old** board. The two approaches differ in how they keep the old values.

## 1. Brute force: count on a copy

**Idea.** Keep an untouched copy of the board. Count neighbours in the **copy**, write results into the **original**.

1. Copy `board` into `old`.
2. For every cell, count the live neighbours in `old`.
3. Write the next state into `board`.

**On the example:**

- (0, 1) is live with 1 live neighbour → too few, it **dies**
- (1, 0) is dead with 3 live neighbours → it's **born**
- (1, 2) is live with 3 → it **stays live**
- (2, 0) is live with 1 → it **dies**
- (3, 1) is dead with 3 → it's **born**

```code
--- C++
void gameOfLife(vector<vector<int>>& board) {
    int m = board.size(), n = board[0].size();
    vector<vector<int>> old = board;
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++) {
            int live = 0;
            for (int i = max(0, r - 1); i <= min(m - 1, r + 1); i++)
                for (int j = max(0, c - 1); j <= min(n - 1, c + 1); j++)
                    live += old[i][j];
            live -= old[r][c];
            board[r][c] = (live == 3 || (old[r][c] == 1 && live == 2)) ? 1 : 0;
        }
}
--- Java
static void gameOfLife(int[][] board) {
    int m = board.length, n = board[0].length;
    int[][] old = new int[m][];
    for (int r = 0; r < m; r++) old[r] = board[r].clone();
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++) {
            int live = 0;
            for (int i = Math.max(0, r - 1); i <= Math.min(m - 1, r + 1); i++)
                for (int j = Math.max(0, c - 1);
                     j <= Math.min(n - 1, c + 1); j++)
                    live += old[i][j];
            live -= old[r][c];
            board[r][c] = (live == 3 || (old[r][c] == 1 && live == 2)) ? 1 : 0;
        }
}
--- Python
def game_of_life(board: list[list[int]]) -> None:
    m, n = len(board), len(board[0])
    old = [row[:] for row in board]
    for r in range(m):
        for c in range(n):
            live = -old[r][c]
            for i in range(max(0, r - 1), min(m, r + 2)):
                for j in range(max(0, c - 1), min(n, c + 2)):
                    live += old[i][j]
            alive = live == 3 or (old[r][c] == 1 and live == 2)
            board[r][c] = 1 if alive else 0
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m · n)** | At most 9 cells are read for each cell. |
| Space | **O(m · n)** | The copy. |

**What slows it down:** nothing in time. But the question asks for **in place**, and each cell only holds a 0 or a 1, so an `int` has plenty of room for a second value. There's no useful middle step.

## 2. Optimal: store the old and the new state in one cell

**Idea.** Use two bits of each number. The **last bit** stays the old state. The **second bit** stores the new state, which adds 2 to the cell:

| Cell value | Old state | New state |
| --- | --- | --- |
| 0 | dead | dead |
| 1 | live | dead |
| 2 | dead | **live** |
| 3 | live | **live** |

- To read the **old** state, even after a cell has been updated: `cell & 1` (0 and 2 give 0; 1 and 3 give 1).
- To keep only the **new** state at the end: `cell >> 1` (0 and 1 give 0; 2 and 3 give 1).

**Steps:**

1. For every cell, count live neighbours with `& 1`, so it's always the old state.
2. If the cell will be live, set its second bit: `board[r][c] |= 2`.
3. After **all** cells are done, shift every cell: `board[r][c] >>= 1`.

### Dry run

```trace
title: board = [[0, 1, 0], [0, 0, 1], [1, 1, 1], [0, 0, 0]]
lang: cpp
for (int r = 0; r < m; r++)
    for (int c = 0; c < n; c++) {
        int live = 0;
        for (int i = max(0, r - 1); i <= min(m - 1, r + 1); i++)
            for (int j = max(0, c - 1); j <= min(n - 1, c + 1); j++)
                live += board[i][j] & 1;
        live -= board[r][c] & 1;
        if (live == 3 || (live == 2 && (board[r][c] & 1))) board[r][c] |= 2;
    }
for (auto& row : board)
    for (int& x : row) x >>= 1;
===
1 | row0=[0,1,0] row1=[0,0,1] row2=[1,1,1] row3=[0,0,0] | The board, one line per row.
7 | r=0 c=0@row0 live=1 | Dead with 1 live neighbour: stays dead (0).
7 | c=1@row0 live=1 | Live with 1: it dies. The second bit isn't set, so the cell stays 1.
7 | c=2@row0 live=2 | Dead with 2: stays dead.
8 | r=1 c=0@row1 live=3 row1[0]=2 | Dead with 3: born. 0 becomes 2 (old dead, new live).
7 | c=1@row1 live=5 | Dead with 5: stays dead. Its neighbour row1[0] is 2, but 2 & 1 = 0, so it's still counted as dead.
8 | c=2@row1 live=3 row1[2]=3 | Live with 3: stays live. 1 becomes 3.
7 | r=2 c=0@row2 live=1 | Live with 1: it dies. The cell stays 1.
8 | c=1@row2 live=3 row2[1]=3 | Live with 3: stays live. row1[2] is 3, and 3 & 1 = 1: counted as live, correctly.
8 | c=2@row2 live=2 row2[2]=3 | Live with 2: stays live.
7 | r=3 c=0@row3 live=2 | Dead with 2: stays dead.
8 | c=1@row3 live=3 row3[1]=2 | Dead with 3: born.
7 | c=2@row3 live=2 | Dead with 2: stays dead.
11 | -r -c -live row0=[0,0,0] | Shift every cell: 0 → 0, 1 → 0.
11 | row1=[1,0,1] | 2 → 1, 0 → 0, 3 → 1.
11 | row2=[0,1,1] | 1 → 0, 3 → 1, 3 → 1.
11 | row3=[0,1,0] | 0 → 0, 2 → 1, 0 → 0. Done.
```

```code
--- C++
void gameOfLife(vector<vector<int>>& board) {
    int m = board.size(), n = board[0].size();
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++) {
            int live = 0;
            for (int i = max(0, r - 1); i <= min(m - 1, r + 1); i++)
                for (int j = max(0, c - 1); j <= min(n - 1, c + 1); j++)
                    live += board[i][j] & 1;
            live -= board[r][c] & 1;
            if (live == 3 || (live == 2 && (board[r][c] & 1)))
                board[r][c] |= 2;
        }
    for (auto& row : board)
        for (int& x : row) x >>= 1;
}
--- Java
static void gameOfLife(int[][] board) {
    int m = board.length, n = board[0].length;
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++) {
            int live = 0;
            for (int i = Math.max(0, r - 1); i <= Math.min(m - 1, r + 1); i++)
                for (int j = Math.max(0, c - 1);
                     j <= Math.min(n - 1, c + 1); j++)
                    live += board[i][j] & 1;
            live -= board[r][c] & 1;
            if (live == 3 || (live == 2 && (board[r][c] & 1) == 1))
                board[r][c] |= 2;
        }
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++) board[r][c] >>= 1;
}
--- Python
def game_of_life(board: list[list[int]]) -> None:
    m, n = len(board), len(board[0])
    for r in range(m):
        for c in range(n):
            live = -(board[r][c] & 1)
            for i in range(max(0, r - 1), min(m, r + 2)):
                for j in range(max(0, c - 1), min(n, c + 2)):
                    live += board[i][j] & 1
            if live == 3 or (live == 2 and board[r][c] & 1):
                board[r][c] |= 2
    for r in range(m):
        for c in range(n):
            board[r][c] >>= 1
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m · n)** | At most 9 reads per cell, then one shift per cell. |
| Space | **O(1)** | The new state lives in a spare bit. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Count on a copy | O(m · n) | O(m · n) | Simple; a fine first answer. |
| **Two bits per cell** | **O(m · n)** | **O(1)** | The expected in-place answer. |

## Important points

> [!TIP]
> `max(0, r − 1)` and `min(m − 1, r + 1)` keep the 3 × 3 block inside the board, so corners and edges need no special cases. The block includes the cell itself, which is why it's subtracted afterwards.

> [!INTERVIEW]
> A common follow-up is an **infinite** board. Store only the **live** cells in a hash set, and count neighbours with a hash map: every live cell adds 1 to each of its 8 neighbours.

## Common mistakes

> [!MISTAKE]
> Counting with `board[i][j]` instead of `board[i][j] & 1`. A cell that was just born holds 2 and would be counted as two live neighbours.

> [!MISTAKE]
> Counting the cell itself as its own neighbour. Subtract its old state after adding up the block.

## Check yourself

```quiz
During the first pass, a cell holds the value 1. What does it mean?
- It was dead and will be live
+ It is live now, and either isn't processed yet or will be dead
- It will stay live
> The last bit is the old state (live). The second bit is only set when the cell will be live next.
```
