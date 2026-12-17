## Understand the problem

A **Sudoku** is a board with 9 rows and 9 columns. It's divided into 9 boxes with 3 rows and 3 columns each. Some cells already have a digit. Fill the empty ones, so that:

- every **row** has each digit from 1 to 9 exactly once,
- every **column** has each digit from 1 to 9 exactly once,
- every **box** has each digit from 1 to 9 exactly once.

**Input:** `board`, 9 rows with 9 characters. `.` means empty. There's always exactly one solution.

**Output:** nothing is returned. The board itself is filled.

### Example 1

```diagram
title: The puzzle: 31 digits are given, and 50 cells are empty
array row 0: 5, ., ., ., ., ., 8, 2, .
array row 1: ., ., 1, ., 7, ., 4, 3, .
array row 2: ., ., ., ., ., 2, ., 6, 7
array row 3: ., ., ., 2, ., ., ., ., .
array row 4: 2, ., ., 6, 4, 7, ., 9, .
array row 5: ., 7, 4, 3, ., ., ., ., 5
array row 6: 1, ., 6, ., 3, ., ., ., 2
array row 7: ., ., ., 1, 6, 5, ., ., .
array row 8: 7, ., ., ., 2, 8, ., 5, .
```

```diagram
title: The solution
array row 0: 5, 6, 7, 4, 9, 3, 8, 2, 1 | hit: 0, 6, 7
array row 1: 8, 2, 1, 5, 7, 6, 4, 3, 9 | hit: 2, 4, 6, 7
array row 2: 4, 3, 9, 8, 1, 2, 5, 6, 7 | hit: 5, 7, 8
array row 3: 3, 9, 8, 2, 5, 1, 6, 7, 4 | hit: 3
array row 4: 2, 1, 5, 6, 4, 7, 3, 9, 8 | hit: 0, 3, 4, 5, 7
array row 5: 6, 7, 4, 3, 8, 9, 2, 1, 5 | hit: 1, 2, 3, 8
array row 6: 1, 5, 6, 7, 3, 4, 9, 8, 2 | hit: 0, 2, 4, 8
array row 7: 9, 8, 2, 1, 6, 5, 7, 4, 3 | hit: 3, 4, 5
array row 8: 7, 4, 3, 9, 2, 8, 1, 5, 6 | hit: 0, 4, 5, 7
text: The green digits were given. Every row, every column and every box has the digits from 1 to 9 once.
```

### Example 2: a small Sudoku

To see every step, we'll use a small version: 4 rows and 4 columns, the digits 1 to 4, and boxes with 2 rows and 2 columns.

```diagram
title: A small Sudoku and its solution
step: puzzle
array row 0: ., 3, ., .
array row 1: 4, ., 2, 3
array row 2: ., 4, 1, 2
array row 3: ., ., 3, 4
step: solution, the given digits are green
array row 0: 2, 3, 4, 1 | hit: 1
array row 1: 4, 1, 2, 3 | hit: 0, 2, 3
array row 2: 3, 4, 1, 2 | hit: 1, 2, 3
array row 3: 1, 2, 3, 4 | hit: 2, 3
text: Look at the first box: 2, 3, 4 and 1. Each digit is there once. The same is true for every row, every column, and every other box.
```

### Special inputs to keep in mind

- **The board is already full:** there's nothing to do.
- **Only a few digits are given:** then more ways have to be tried. A puzzle with exactly one solution has at least 17 given digits.

## What you need to know first

### Which box does a cell belong to?

We number the boxes from 0 to 8, from left to right and from the top to the bottom:

```diagram
title: The number of the box for every cell
array rows 0 to 2: 0, 0, 0, 1, 1, 1, 2, 2, 2
array rows 3 to 5: 3, 3, 3, 4, 4, 4, 5, 5, 5
array rows 6 to 8: 6, 6, 6, 7, 7, 7, 8, 8, 8
text: The numbers below the cells are the columns.
```

With whole numbers, `7 / 3` is 2, because the rest is dropped. So `r / 3` says in which row of boxes we are, and `c / 3` in which column of boxes:

```cpp
int box = (r / 3) * 3 + c / 3;    // row 7, column 4: 2 * 3 + 1 = 7
```

In Python, dividing without the rest is written as `//`.

### One number for every cell

To walk through all the 81 cells, we give every cell a number from 0 to 80, row by row:

```cpp
int r = cell / 9;    // cell 22: 22 / 9 = 2, row 2
int c = cell % 9;    // cell 22: the rest is 4, column 4
```

So the next cell is always `cell + 1`, and 81 means: all the cells are done.

### Backtracking, in short

**Backtracking** tries all the possibilities with one single list, `current`. It always has the same three parts:

1. **Choose:** put something into `current`.
2. **Go on:** call the function again, for the next decision.
3. **Undo:** take it out again. Now the next choice can be tried.

The function calls itself, so it's **recursive**: the outer call waits until the inner one is over, and then goes on where it stopped. Every recursion needs a case where it ends.

If this is new to you, read [Subsets](/courses/data-structures-and-algorithms/backtracking/subsets) first. It shows every step slowly.

Here, we write into the board itself:

| Part | In a Sudoku |
| --- | --- |
| Choose | write a digit into the empty cell |
| Go on | solve the rest of the board |
| Undo | write the `.` back, and try the next digit |

## 1. Brute force: fill everything, then check

### The idea

Write a digit into every empty cell, in every possible combination. For each full board, check all the rows, columns and boxes.

### Why doesn't anybody do that?

Every empty cell has 9 possible digits. Our example has 50 empty cells. So there are

```text
9 · 9 · 9 · … · 9  (50 times)  =  9^50  ≈  5 · 10^47  boards
```

Even a computer that checks a billion boards each second would need far longer than the universe exists. So we don't write this program. But the number shows why the next idea is so important.

**The limitation:** if the first two cells already have the same digit in one row, we still fill the other 48 cells in every possible way.

## 2. Better: check before writing

### The intuition

Go from cell to cell. Only write a digit if it **isn't yet** in this row, this column, or this box. If no digit is possible, then an earlier cell must be wrong. Go back there, and try its next digit.

```diagram
title: Which digits are possible in the first cell of the small Sudoku?
array row 0: ?, 3, ., . | on: 0, 1
array row 1: 4, ., 2, 3 | on: 0
array row 2: ., 4, 1, 2
array row 3: ., ., 3, 4
text: The 3 is in the same row, and the 4 in the same column. So 1 and 2 are possible. We try the 1 first. If that goes wrong later, we come back, and try the 2.
```

### The function says yes or no

N-Queens looked for **all** the ways. Here, there's only one solution, and we want to **stop** when we've found it. So `solve` returns a bool:

- `true`: the rest of the board could be filled. Stop everything, and leave the digits where they are.
- `false`: it isn't possible with the digits so far. The caller has to try something else.

### The steps

1. `solve(cell)` fills the board from this cell on. Is `cell` 81? Then everything is filled: return true.
2. Does the cell already have a digit? Go on with the next cell.
3. Otherwise, for each digit from 1 to 9: is it allowed here? Write it, and call `solve(cell + 1)`.
4. Did that work? Return true. If not, write the `.` back, and try the next digit.
5. No digit worked: return false.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

using Board = vector<vector<char>>;

bool isFree(const Board& board, int r, int c, char digit) {
    for (int i = 0; i < 9; i++) {
        if (board[r][i] == digit) return false;  // in this row
        if (board[i][c] == digit) return false;  // in this column
        int br = r / 3 * 3 + i / 3;              // a cell of the same box
        int bc = c / 3 * 3 + i % 3;
        if (board[br][bc] == digit) return false;
    }
    return true;
}

bool solve(Board& board, int cell) {
    if (cell == 81) return true;                 // every cell is filled
    int r = cell / 9, c = cell % 9;
    if (board[r][c] != '.') return solve(board, cell + 1);    // given
    for (char digit = '1'; digit <= '9'; digit++) {
        if (!isFree(board, r, c, digit)) continue;
        board[r][c] = digit;                     // choose
        if (solve(board, cell + 1)) return true; // solved: keep the digit
        board[r][c] = '.';                       // undo
    }
    return false;                                // no digit works here
}

void solveSudoku(Board& board) {
    solve(board, 0);
}

int main() {
    vector<string> rows = {"5.....82.", "..1.7.43.", ".....2.67",
                           "...2.....", "2..647.9.", ".743....5",
                           "1.6.3...2", "...165...", "7...28.5."};
    Board board;
    for (const string& row : rows) board.push_back({row.begin(), row.end()});
    solveSudoku(board);
    for (const vector<char>& row : board) {
        for (char digit : row) cout << digit;
        cout << "\n";
    }
    return 0;
}
--- Java
public class Main {
    static boolean isFree(char[][] board, int r, int c, char digit) {
        for (int i = 0; i < 9; i++) {
            if (board[r][i] == digit) return false;  // in this row
            if (board[i][c] == digit) return false;  // in this column
            int br = r / 3 * 3 + i / 3;              // a cell of the same box
            int bc = c / 3 * 3 + i % 3;
            if (board[br][bc] == digit) return false;
        }
        return true;
    }

    static boolean solve(char[][] board, int cell) {
        if (cell == 81) return true;                 // every cell is filled
        int r = cell / 9, c = cell % 9;
        if (board[r][c] != '.') return solve(board, cell + 1);    // given
        for (char digit = '1'; digit <= '9'; digit++) {
            if (!isFree(board, r, c, digit)) continue;
            board[r][c] = digit;                     // choose
            if (solve(board, cell + 1)) return true; // solved: keep the digit
            board[r][c] = '.';                       // undo
        }
        return false;                                // no digit works here
    }

    static void solveSudoku(char[][] board) {
        solve(board, 0);
    }

    public static void main(String[] args) {
        String[] rows = {"5.....82.", "..1.7.43.", ".....2.67",
                         "...2.....", "2..647.9.", ".743....5",
                         "1.6.3...2", "...165...", "7...28.5."};
        char[][] board = new char[9][];
        for (int r = 0; r < 9; r++) board[r] = rows[r].toCharArray();
        solveSudoku(board);
        for (char[] row : board) System.out.println(new String(row));
    }
}
--- Python



def is_free(board, r, c, digit):
    for i in range(9):
        if board[r][i] == digit:                 # in this row
            return False
        if board[i][c] == digit:                 # in this column
            return False
        br = r // 3 * 3 + i // 3                 # a cell of the same box
        bc = c // 3 * 3 + i % 3
        if board[br][bc] == digit:
            return False
    return True


def solve(board, cell):
    if cell == 81:                               # every cell is filled
        return True
    r, c = cell // 9, cell % 9
    if board[r][c] != ".":                       # given
        return solve(board, cell + 1)
    for digit in "123456789":
        if not is_free(board, r, c, digit):
            continue
        board[r][c] = digit                      # choose
        if solve(board, cell + 1):               # solved: keep the digit
            return True
        board[r][c] = "."                        # undo
    return False                                 # no digit works here


def solve_sudoku(board):
    solve(board, 0)


rows = ["5.....82.", "..1.7.43.", ".....2.67",
        "...2.....", "2..647.9.", ".743....5",
        "1.6.3...2", "...165...", "7...28.5."]
board = [list(row) for row in rows]
solve_sudoku(board)
for row in board:
    print("".join(row))
```

It prints the solution from Example 1, one row in each line:

```text
567493821
821576439
439812567
398251674
215647398
674389215
156734982
982165743
743928156
```

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `cell == 81` | there's no cell left: the board is solved | we'd read behind the last row |
| `board[r][c] != '.'` | given digits are never changed | the puzzle would be destroyed |
| `r / 3 * 3` | the first row of this box: 0, 3 or 6 | – |
| `i / 3` and `i % 3` | while i goes from 0 to 8, they go through the 9 cells of the box | – |
| `if (solve(…)) return true;` | stop as soon as it's solved | the solution would be found, and then **erased** again |
| `return false` at the end | tells the caller: one of the earlier digits is wrong | – |

### How `i` walks through a box

For the cell in row 4 and column 7, the box begins at row 3 and column 6:

| i | i / 3 | i % 3 | Cell |
| --- | --- | --- | --- |
| 0, 1, 2 | 0 | 0, 1, 2 | (3, 6), (3, 7), (3, 8) |
| 3, 4, 5 | 1 | 0, 1, 2 | (4, 6), (4, 7), (4, 8) |
| 6, 7, 8 | 2 | 0, 1, 2 | (5, 6), (5, 7), (5, 8) |

### Dry run

The small Sudoku. Everything works in the same way, only with 4 instead of 9, and 2 instead of 3:

```diagram
title: The whole way to the solution
step: 1. (0, 0): 1 is the first digit that's allowed
array row 0: 1, 3, ., . | on: 0
array row 1: 4, ., 2, 3
array row 2: ., 4, 1, 2
array row 3: ., ., 3, 4
arrow: (0, 1) is given. Go on with (0, 2)
step: 2. (0, 2): only 4 is allowed, because 2, 1 and 3 are in this column
array row 0: 1, 3, 4, . | on: 2
array row 1: 4, ., 2, 3
array row 2: ., 4, 1, 2
array row 3: ., ., 3, 4
arrow: go on with (0, 3)
step: 3. (0, 3): nothing is allowed
array row 0: 1, 3, 4, ? | on: 3
array row 1: 4, ., 2, 3
array row 2: ., 4, 1, 2
array row 3: ., ., 3, 4
text: 1, 3 and 4 are in the row, and 2 is in the column. It's a dead end, so return false.
arrow: go back to (0, 2). It has no other digit, so erase the 4. Go back to (0, 0), and erase the 1
step: 4. (0, 0): the next allowed digit is 2
array row 0: 2, 3, ., . | on: 0
array row 1: 4, ., 2, 3
array row 2: ., 4, 1, 2
array row 3: ., ., 3, 4
arrow: (0, 2) gets a 4 again. And now, (0, 3) can have the 1
step: 5. Row 0 is full
array row 0: 2, 3, 4, 1 | hit: 0, 1, 2, 3
array row 1: 4, ., 2, 3
array row 2: ., 4, 1, 2
array row 3: ., ., 3, 4
arrow: (1, 1) gets 1, (2, 0) gets 3, (3, 0) gets 1, (3, 1) gets 2
step: 6. Solved
array row 0: 2, 3, 4, 1 | hit: 0, 1, 2, 3
array row 1: 4, 1, 2, 3 | hit: 0, 1, 2, 3
array row 2: 3, 4, 1, 2 | hit: 0, 1, 2, 3
array row 3: 1, 2, 3, 4 | hit: 0, 1, 2, 3
```

Every decision in a table:

| Cell | In its row, column or box | Digit | What happens |
| --- | --- | --- | --- |
| (0, 0) | 3, 4 | 1 | go on |
| (0, 2) | 1, 2, 3 | 4 | go on |
| (0, 3) | 1, 2, 3, 4 | – | dead end |
| (0, 2) | 1, 2, 3 | – | erase the 4, no other digit |
| (0, 0) | 3, 4 | 2 | erase the 1, write the 2 |
| (0, 2) | 1, 2, 3 | 4 | go on |
| (0, 3) | 2, 3, 4 | 1 | go on |
| (1, 1) | 2, 3, 4 | 1 | go on |
| (2, 0) | 1, 2, 4 | 3 | go on |
| (3, 0) | 2, 3, 4 | 1 | go on |
| (3, 1) | 1, 3, 4 | 2 | the board is solved |

And the dead end with every single step. The cells have the numbers 0 to 15 here:

```trace
title: The dead end in the small Sudoku
lang: cpp
frame: solveSudoku
bool solve(int cell) {
    if (cell == 16) return true;
    int r = cell / 4, c = cell % 4;
    if (board[r][c] != '.') return solve(cell + 1);
    for (char digit = '1'; digit <= '4'; digit++) {
        if (!isFree(r, c, digit)) continue;
        board[r][c] = digit;
        if (solve(cell + 1)) return true;
        board[r][c] = '.';
    }
    return false;
}
===
1 | row0=".3.." row1="4.23" | The first two rows of the board. Only row 0 will change.
1 | call:"solve(0)" cell=0 | Row 0, column 0. It's empty.
7 | digit=1 ^row0="13.." | 1 is allowed: write it.
1 | call:"solve(1)" cell=1 | Row 0, column 1.
4 | | There's already a 3. Go on with the next cell.
1 | call:"solve(2)" cell=2 | Row 0, column 2. It's empty.
6 | digit=3 | 1 and 3 are in the row, and 2 is in the column. Skip them.
7 | digit=4 ^row0="134." | 4 is allowed: write it.
1 | call:"solve(3)" cell=3 | Row 0, column 3. It's empty.
6 | digit=4 | 1, 3 and 4 are in the row, and 2 is in the column. Nothing is allowed.
11 | ret | A dead end: return false.
9 | ^row0="13.." | Undo: erase the 4. There's no digit after it.
11 | ret | Return false.
4 | ret | The given cell can't change anything: it also returns false.
9 | ^row0=".3.." | Undo: erase the 1.
7 | digit=2 ^row0="23.." | The next digit, 2, is allowed: write it.
1 | call:"solve(1)" cell=1 | The 3 is given: go on.
1 | call:"solve(2)" cell=2 | Row 0, column 2.
7 | digit=4 ^row0="234." | Only the 4 is allowed again.
1 | call:"solve(3)" cell=3 | Row 0, column 3.
7 | digit=1 ^row0="2341" | Now the 1 isn't in the row any more. Write it, and go on with row 1.
```

### Time and space

Let m be the number of empty cells.

**Time: O(9^m)** in the worst case, because every empty cell has at most 9 digits. But the checks cut off nearly everything. For our example with 50 empty cells, only 803 digits are written, and 753 of them are erased again.

**Space: O(m)**, at most 82 calls are open. Since a Sudoku always has 81 cells, you can also say O(1).

**The limitation:** every check looks at 27 cells: 9 in the row, 9 in the column, and 9 in the box. And that happens for all the 9 digits of every cell that we try.

## 3. Optimal: remember the used digits

### The intuition

It's the same trick as in N-Queens: don't search for the digit, but **mark** it. We need 3 tables:

- `rows[r][d]`: is the digit d already in row r?
- `cols[c][d]`: is the digit d already in column c?
- `boxes[b][d]`: is the digit d already in box b?

Then a check takes 3 looks, and not 27.

```diagram
title: The marks of row 0 in the example: 5, 2 and 8 are given
array rows 0: -, no, yes, no, no, yes, no, no, yes, no | on: 2, 5, 8 | off: 0
arrow: write a 3 into the cell (0, 1)
array rows 0: -, no, yes, yes, no, yes, no, no, yes, no | on: 2, 5, 8 | hit: 3 | off: 0
text: The index is the digit, so the place 0 isn't used. The same happens in cols[1] and boxes[0]. When the 3 is erased, all three marks become "no" again.
```

### The steps

1. Go once through the board, and mark all the given digits.
2. Do the same backtracking as before. The check looks at the 3 marks.
3. Writing a digit also sets its 3 marks. Erasing it removes them.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

using Board = vector<vector<char>>;
using Marks = vector<vector<bool>>;

bool solve(Board& board, int cell, Marks& rows, Marks& cols, Marks& boxes) {
    if (cell == 81) return true;                 // every cell is filled
    int r = cell / 9, c = cell % 9, b = r / 3 * 3 + c / 3;
    if (board[r][c] != '.') {                    // given
        return solve(board, cell + 1, rows, cols, boxes);
    }
    for (int d = 1; d <= 9; d++) {
        if (rows[r][d] || cols[c][d] || boxes[b][d]) continue;    // used
        board[r][c] = '0' + d;                   // choose
        rows[r][d] = cols[c][d] = boxes[b][d] = true;
        if (solve(board, cell + 1, rows, cols, boxes)) return true;
        rows[r][d] = cols[c][d] = boxes[b][d] = false;    // undo
        board[r][c] = '.';
    }
    return false;                                // no digit works here
}

void solveSudoku(Board& board) {
    Marks rows(9, vector<bool>(10)), cols = rows, boxes = rows;
    for (int r = 0; r < 9; r++) {                // mark the given digits
        for (int c = 0; c < 9; c++) {
            if (board[r][c] == '.') continue;
            int d = board[r][c] - '0';
            rows[r][d] = cols[c][d] = boxes[r / 3 * 3 + c / 3][d] = true;
        }
    }
    solve(board, 0, rows, cols, boxes);
}

int main() {
    vector<string> rows = {"5.....82.", "..1.7.43.", ".....2.67",
                           "...2.....", "2..647.9.", ".743....5",
                           "1.6.3...2", "...165...", "7...28.5."};
    Board board;
    for (const string& row : rows) board.push_back({row.begin(), row.end()});
    solveSudoku(board);
    for (const vector<char>& row : board) {
        for (char digit : row) cout << digit;
        cout << "\n";
    }
    return 0;
}
--- Java
public class Main {
    static boolean solve(char[][] board, int cell, boolean[][] rows,
                         boolean[][] cols, boolean[][] boxes) {
        if (cell == 81) return true;                 // every cell is filled
        int r = cell / 9, c = cell % 9, b = r / 3 * 3 + c / 3;
        if (board[r][c] != '.') {                    // given
            return solve(board, cell + 1, rows, cols, boxes);
        }
        for (int d = 1; d <= 9; d++) {
            if (rows[r][d] || cols[c][d] || boxes[b][d]) continue;    // used
            board[r][c] = (char) ('0' + d);          // choose
            rows[r][d] = cols[c][d] = boxes[b][d] = true;
            if (solve(board, cell + 1, rows, cols, boxes)) return true;
            rows[r][d] = cols[c][d] = boxes[b][d] = false;    // undo
            board[r][c] = '.';
        }
        return false;                                // no digit works here
    }

    static void solveSudoku(char[][] board) {
        boolean[][] rows = new boolean[9][10];
        boolean[][] cols = new boolean[9][10];
        boolean[][] boxes = new boolean[9][10];
        for (int r = 0; r < 9; r++) {                // mark the given digits
            for (int c = 0; c < 9; c++) {
                if (board[r][c] == '.') continue;
                int d = board[r][c] - '0';
                rows[r][d] = cols[c][d] = boxes[r / 3 * 3 + c / 3][d] = true;
            }
        }
        solve(board, 0, rows, cols, boxes);
    }

    public static void main(String[] args) {
        String[] rows = {"5.....82.", "..1.7.43.", ".....2.67",
                         "...2.....", "2..647.9.", ".743....5",
                         "1.6.3...2", "...165...", "7...28.5."};
        char[][] board = new char[9][];
        for (int r = 0; r < 9; r++) board[r] = rows[r].toCharArray();
        solveSudoku(board);
        for (char[] row : board) System.out.println(new String(row));
    }
}
--- Python



def solve(board, cell, rows, cols, boxes):
    if cell == 81:                               # every cell is filled
        return True
    r, c = cell // 9, cell % 9
    b = r // 3 * 3 + c // 3
    if board[r][c] != ".":                       # given
        return solve(board, cell + 1, rows, cols, boxes)
    for d in range(1, 10):
        if rows[r][d] or cols[c][d] or boxes[b][d]:    # used
            continue
        board[r][c] = str(d)                     # choose
        rows[r][d] = cols[c][d] = boxes[b][d] = True
        if solve(board, cell + 1, rows, cols, boxes):
            return True
        rows[r][d] = cols[c][d] = boxes[b][d] = False    # undo
        board[r][c] = "."
    return False                                 # no digit works here


def solve_sudoku(board):
    rows = [[False] * 10 for _ in range(9)]
    cols = [[False] * 10 for _ in range(9)]
    boxes = [[False] * 10 for _ in range(9)]
    for r in range(9):                           # mark the given digits
        for c in range(9):
            if board[r][c] == ".":
                continue
            d = int(board[r][c])
            rows[r][d] = cols[c][d] = boxes[r // 3 * 3 + c // 3][d] = True
    solve(board, 0, rows, cols, boxes)


rows = ["5.....82.", "..1.7.43.", ".....2.67",
        "...2.....", "2..647.9.", ".743....5",
        "1.6.3...2", "...165...", "7...28.5."]
board = [list(row) for row in rows]
solve_sudoku(board)
for row in board:
    print("".join(row))
```

It prints the same solution.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `vector<bool>(10)` | places 0 to 9, so that the digit is the index. Place 0 isn't used | the digit 9 would be outside of the list |
| marking the given digits first | the search knows them from the beginning | digits would be there twice |
| `'0' + d` | makes the character '7' out of the number 7 | – |
| the three marks with `= true` | this digit is used now | the next cells would use it again |
| the three marks with `= false` | together with erasing the digit | digits would look used, although they aren't. The puzzle couldn't be solved |

### Dry run

The calls are the same as in the second solution. Here's what happens to the marks in the small Sudoku, on the way into the dead end and back:

| Step | rows[0] | Also marked |
| --- | --- | --- |
| In the beginning | 3 | cols[0]: 4, boxes[0]: 3 and 4 |
| (0, 0) gets 1 | 1, 3 | 1 in cols[0] and boxes[0] |
| (0, 2) gets 4 | 1, 3, 4 | 4 in cols[2] and boxes[1] |
| (0, 3): nothing is free | 1, 3, 4 | 2 is in cols[3] and boxes[1] |
| Erase the 4 | 1, 3 | 4 isn't in cols[2] and boxes[1] any more |
| Erase the 1 | 3 | everything is as in the beginning |
| (0, 0) gets 2 | 2, 3 | 2 in cols[0] and boxes[0] |

### Why does it work?

- **If we return true,** every cell has a digit. And each digit was only written if it wasn't yet in its row, column and box. So the board follows all the rules.
- **We don't miss the solution:** for every empty cell, all the allowed digits are tried. The right digit is never forbidden, as long as the digits before it are right. And a wrong digit is erased again, because the rest can't be filled with it.

### Time and space

**Time: O(9^m)** in the worst case, as before, where m is the number of empty cells. But now, a check takes 3 looks instead of 27.

**Space: O(1)**: three tables with 90 places each, and at most 82 open calls. Their size doesn't depend on the puzzle.

## Compare the approaches

| Approach | Digits written in the example | One check |
| --- | --- | --- |
| Fill everything, then check | up to 50 · 9^50 | 27 groups at the end |
| Check before writing | 803 | 27 cells |
| **With marks** | 803 | **3 looks** |

The big jump comes from checking **before** writing. The marks make each check cheaper.

## Edge cases

### The board is already full

Every cell is given, so each call only goes on to the next one. At 81, we return true. Nothing is changed.

### Only one cell is empty

The other 8 digits of its row are marked. So there's only one digit left, and it's right.

### A board that can't be solved

The problem promises that this doesn't happen. But if it did, `solve(0)` would return false at the end, and all the cells that we had filled would be empty again.

## Common mistakes

> [!MISTAKE]
> **Ignoring what `solve` returns.** Without `if (solve(…)) return true;`, the loop goes on after the board is solved, and erases everything again.

> [!MISTAKE]
> **Forgetting `return false` at the end.** If no digit works, the caller has to know that. In C++, a missing return gives a random answer.

> [!MISTAKE]
> **Computing the box as `r / 3 + c / 3`.** Then several boxes have the same number, like box 1 and box 3. The row has to be multiplied by 3.

> [!MISTAKE]
> **Erasing the digit, but not its marks.** Or only removing two of the three. They always belong together.

> [!MISTAKE]
> **Trying digits in the given cells.** The given digits are fixed.

## In an interview

### How to recognise it

- "**Fill** something, so that all the rules are kept": try, go on, undo.
- There's only **one** solution to find: the function returns true or false, and stops at true.

### What to say

1. "I go through the cells. In each empty one, I try the digits from 1 to 9 that are still allowed."
2. "If the rest of the board can be filled, I return true. If not, I erase the digit, and try the next one."
3. "For the check, I keep marks for each row, column and box, so it takes O(1)."
4. "The worst case is 9 to the power of the empty cells, but the rules cut off nearly all of it."

### Questions they may ask next

**"How can you make it much faster?"** Don't take the cells in order. Always take the empty cell with the **fewest allowed digits**. If a cell has only one, there's nothing to guess. And if it has none, we notice the dead end at once. People who solve a Sudoku on paper do the same.

**"How do you check that there's only one solution?"** Count the solutions, instead of stopping at the first one. Stop when the second one is found.

**"Can the marks be smaller?"** Yes: 9 marks fit into the bits of one number. Then "row or column or box" is one operation.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Valid Sudoku | the same marks, but nothing is filled |
| N-Queens | marks for lines, but looks for all the solutions |
| Word Search | changes the board, undoes it, and stops at true |
| Combination Sum | choose, go on, undo |

## Check yourself

```quiz
In which box is the cell in row 5 and column 6?
- 3
+ 5
- 6
> 5 / 3 = 1 and 6 / 3 = 2, so it's 1 · 3 + 2 = 5.
```

```quiz
solve returns false. What does that mean for the caller?
- The Sudoku has no solution
+ The digit that it has just written is wrong, or an earlier one
- The board is full
> So it erases its digit, and tries the next one. If there's none left, it returns false, too.
```

```quiz
Why don't we undo anything when solve returns true?
+ The board is solved, and the digits have to stay
- The marks are removed automatically
- We do undo it, at the very end
> We return at once, before the line that erases.
```

```quiz
What are cell / 9 and cell % 9 for cell = 40?
- Row 5, column 4
+ Row 4, column 4
- Row 4, column 0
> 4 · 9 = 36, and the rest is 4. It's the cell in the middle.
```

```quiz
Why do the lists of marks have 10 places?
- Every row has 10 cells
- One place is for the empty cells
+ So that the digit 9 can be used as an index
> Place 0 stays unused.
```
