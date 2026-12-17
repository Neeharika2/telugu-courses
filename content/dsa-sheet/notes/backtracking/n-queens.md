## Understand the problem

A **queen** is the strongest piece in chess. She can move as far as she wants: along her row, along her column, and along both diagonals. Everything on these lines is **attacked**.

You get a number `n`. Place `n` queens on a board with `n` rows and `n` columns, so that **no queen attacks another one**. Return all the ways to do that.

```diagram
title: Everything that one queen attacks, x means attacked
array row 0: x, ., x, ., x | on: 0, 2, 4
array row 1: ., x, x, x, . | on: 1, 2, 3
array row 2: x, x, Q, x, x | on: 0, 1, 3, 4 | hit: 2
array row 3: ., x, x, x, . | on: 1, 2, 3
array row 4: x, ., x, ., x | on: 0, 2, 4
text: The row, the column and both diagonals. The cells with a dot are safe.
```

**Input:** `n`, the size of the board and the number of queens.

**Output:** a list of boards. Every board is a list of `n` texts, one for each row. `Q` is a queen, and `.` is an empty cell.

### Example 1

`n = 4`: there are exactly two ways.

```diagram
title: The first way
array row 0: ., Q, ., . | hit: 1
array row 1: ., ., ., Q | hit: 3
array row 2: Q, ., ., . | hit: 0
array row 3: ., ., Q, . | hit: 2
text: As output, that's [".Q..", "...Q", "Q...", "..Q."].
```

```diagram
title: The second way
array row 0: ., ., Q, . | hit: 2
array row 1: Q, ., ., . | hit: 0
array row 2: ., ., ., Q | hit: 3
array row 3: ., Q, ., . | hit: 1
text: It's the first one in a mirror. As output, that's ["..Q.", "Q...", "...Q", ".Q.."].
```

### Example 2

`n = 1`: one queen on one cell. The output is `[["Q"]]`.

### Special inputs to keep in mind

- **n = 2 and n = 3:** there's no way at all. The output is `[]`.
- **Larger n:** the number of ways grows quickly. For `n = 8`, the size of a real chess board, there are 92.

## What you need to know first

### There's exactly one queen in every row

Two queens in the same row attack each other. So each row has at most one queen. And we have n queens for n rows, so each row has **exactly** one.

That makes the problem much smaller. We don't ask "which cells have queens?", but only: "**In which column** is the queen of row 0? And of row 1? …"

So one list of columns describes the whole board:

```diagram
title: queens = [1, 3, 0, 2]
array queens: 1, 3, 0, 2
array row 0: ., Q, ., . | hit: 1
array row 1: ., ., ., Q | hit: 3
array row 2: Q, ., ., . | hit: 0
array row 3: ., ., Q, . | hit: 2
text: The index in queens is the row, and the value is the column. queens[1] = 3 means: in row 1, the queen is in column 3.
```

### When do two queens attack each other?

Because they're in different rows, only two checks are left:

- **The same column:** the two columns are equal.
- **The same diagonal:** they're as many rows apart as they're columns apart.

```diagram
title: Two queens on one diagonal
array row 0: Q, ., ., . | on: 0
array row 1: ., ., ., .
array row 2: ., ., Q, . | on: 2
text: From row 0 to row 2, that's 2 rows. From column 0 to column 2, that's 2 columns. 2 = 2, so they're on the same diagonal.
```

As code, that's `abs(r1 - r2) == abs(c1 - c2)`. `abs` removes the minus sign, because it doesn't matter which queen is further to the left.

### Backtracking, in short

**Backtracking** tries all the possibilities with one single list, `current`. It always has the same three parts:

1. **Choose:** put something into `current`.
2. **Go on:** call the function again, for the next decision.
3. **Undo:** take it out again. Now the next choice can be tried.

The function calls itself, so it's **recursive**: the outer call waits until the inner one is over, and then goes on where it stopped. Every recursion needs a case where it ends.

If this is new to you, read [Subsets](/courses/data-structures-and-algorithms/backtracking/subsets) first. It shows every step slowly.

Here, `current` is the list `queens`, and every call places the queen of one row.

## 1. Brute force: place all the queens, then check

### The idea

Try every column for every row. When all the queens are on the board, check all the pairs.

### The steps

1. `build(r)` places the queen of row `r`.
2. Are all the rows done? Check every pair of queens. If no pair attacks each other, draw the board, and put it into the result.
3. Otherwise, for each column: place the queen, call `build(r + 1)`, and take it away.

### Why does it work?

Every way to place one queen in each row is tried. The right ways are among them, and the check finds them.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

using Boards = vector<vector<string>>;

bool attacks(const vector<int>& queens, int r1, int r2) {
    if (queens[r1] == queens[r2]) return true;   // the same column
    return abs(r1 - r2) == abs(queens[r1] - queens[r2]);    // a diagonal
}

vector<string> draw(const vector<int>& queens) {
    int n = queens.size();
    vector<string> board(n, string(n, '.'));     // n rows with n dots
    for (int r = 0; r < n; r++) board[r][queens[r]] = 'Q';
    return board;
}

void build(int n, int r, vector<int>& queens, Boards& result) {
    if (r == n) {                                // all the queens are placed
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (attacks(queens, i, j)) return;    // a wrong board
            }
        }
        result.push_back(draw(queens));
        return;
    }
    for (int c = 0; c < n; c++) {
        queens.push_back(c);                     // choose
        build(n, r + 1, queens, result);         // the next row
        queens.pop_back();                       // undo
    }
}

Boards solveNQueens(int n) {
    vector<int> queens;                          // the column for each row
    Boards result;
    build(n, 0, queens, result);
    return result;
}

int main() {
    for (const vector<string>& board : solveNQueens(4)) {
        for (const string& row : board) cout << row << " ";
        cout << "\n";
    }
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static boolean attacks(List<Integer> queens, int r1, int r2) {
        int c1 = queens.get(r1), c2 = queens.get(r2);
        if (c1 == c2) return true;                   // the same column
        return Math.abs(r1 - r2) == Math.abs(c1 - c2);    // a diagonal
    }

    static List<String> draw(List<Integer> queens) {
        List<String> board = new ArrayList<>();
        for (int c : queens) {                       // dots, one Q, dots
            int after = queens.size() - 1 - c;
            board.add(".".repeat(c) + "Q" + ".".repeat(after));
        }
        return board;
    }

    static void build(int n, int r, List<Integer> queens,
                      List<List<String>> result) {
        if (r == n) {                                // all the queens are placed
            for (int i = 0; i < n; i++) {
                for (int j = i + 1; j < n; j++) {
                    if (attacks(queens, i, j)) return;    // a wrong board
                }
            }
            result.add(draw(queens));
            return;
        }
        for (int c = 0; c < n; c++) {
            queens.add(c);                           // choose
            build(n, r + 1, queens, result);         // the next row
            queens.remove(queens.size() - 1);        // undo
        }
    }

    static List<List<String>> solveNQueens(int n) {
        List<List<String>> result = new ArrayList<>();
        build(n, 0, new ArrayList<>(), result);
        return result;
    }

    public static void main(String[] args) {
        for (List<String> board : solveNQueens(4)) {
            System.out.println(String.join(" ", board));
        }
    }
}
--- Python
def attacks(queens, r1, r2):
    if queens[r1] == queens[r2]:                 # the same column
        return True
    return abs(r1 - r2) == abs(queens[r1] - queens[r2])    # a diagonal


def draw(queens):                                # dots, one Q, dots
    n = len(queens)
    return ["." * c + "Q" + "." * (n - 1 - c) for c in queens]


def build(n, r, queens, result):
    if r == n:                                   # all the queens are placed
        for i in range(n):
            for j in range(i + 1, n):
                if attacks(queens, i, j):        # a wrong board
                    return
        result.append(draw(queens))
        return
    for c in range(n):
        queens.append(c)                         # choose
        build(n, r + 1, queens, result)          # the next row
        queens.pop()                             # undo


def solve_n_queens(n):
    result = []
    build(n, 0, [], result)
    return result


for board in solve_n_queens(4):
    print(" ".join(board))
```

It prints one board in each line, with the rows next to each other:

```text
.Q.. ...Q Q... ..Q.
..Q. Q... ...Q .Q..
```

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `queens[r1] == queens[r2]` | the same column | `[0, 0]` would count as right |
| `abs(…) == abs(…)` | the same diagonal, in both directions | `[0, 1]` would count as right |
| `j = i + 1` | every pair once, and no queen with herself | a queen would attack herself |
| `draw` | makes the texts out of the columns | – |

### Dry run

For `n = 4`, there are 4 · 4 · 4 · 4 = 256 boards. Some of them:

| queens | Right? |
| --- | --- |
| [0, 0, 0, 0] | no: all in column 0 |
| [0, 0, 0, 1] | no: the first three are in column 0 |
| [0, 1, 2, 3] | no: all on one diagonal |
| **[1, 3, 0, 2]** | yes |
| **[2, 0, 3, 1]** | yes |

### Time and space

**Time: O(n² · n^n).** There are n^n boards, and checking one takes up to n² / 2 pairs.

**Space: O(n)** besides the output.

**The limitation:** after `[0, 0]`, it's already over. But we still try all the ways to place the other queens. For `n = 8`, there are 16,777,216 boards, and only 92 are right.

## 2. Better: check before placing

### The intuition

Before placing a queen, look at the queens in the rows **above**. If one of them attacks the cell, don't place the queen there. Then every board that's growing is right at any time, and at the end nothing has to be checked.

The rows below are still empty, so we only have to look up.

```diagram
title: n = 4: where can the queen of row 1 go?
array row 0: Q, ., ., . | hit: 0
array row 1: x, x, ., . | on: 2, 3 | off: 0, 1
text: Column 0 is attacked straight from above, and column 1 on the diagonal. Columns 2 and 3 are free, so we try both.
```

### The steps

They're the same as before, with one change: in the loop, first ask whether the cell is safe. If not, go to the next column.

### The code

Only `build` changes, and there's a new function `isSafe`:

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

using Boards = vector<vector<string>>;

bool isSafe(const vector<int>& queens, int r, int c) {
    for (int i = 0; i < r; i++) {                // all the queens above
        if (queens[i] == c) return false;        // the same column
        if (r - i == abs(c - queens[i])) return false;    // a diagonal
    }
    return true;
}

vector<string> draw(const vector<int>& queens) {
    int n = queens.size();
    vector<string> board(n, string(n, '.'));     // n rows with n dots
    for (int r = 0; r < n; r++) board[r][queens[r]] = 'Q';
    return board;
}

void build(int n, int r, vector<int>& queens, Boards& result) {
    if (r == n) {                                // all the queens are placed
        result.push_back(draw(queens));
        return;
    }
    for (int c = 0; c < n; c++) {
        if (!isSafe(queens, r, c)) continue;     // attacked: next column
        queens.push_back(c);                     // choose
        build(n, r + 1, queens, result);         // the next row
        queens.pop_back();                       // undo
    }
}

Boards solveNQueens(int n) {
    vector<int> queens;                          // the column for each row
    Boards result;
    build(n, 0, queens, result);
    return result;
}

int main() {
    for (const vector<string>& board : solveNQueens(4)) {
        for (const string& row : board) cout << row << " ";
        cout << "\n";
    }
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static boolean isSafe(List<Integer> queens, int r, int c) {
        for (int i = 0; i < r; i++) {                // all the queens above
            if (queens.get(i) == c) return false;    // the same column
            if (r - i == Math.abs(c - queens.get(i))) return false;    // a diagonal
        }
        return true;
    }

    static List<String> draw(List<Integer> queens) {
        List<String> board = new ArrayList<>();
        for (int c : queens) {                       // dots, one Q, dots
            int after = queens.size() - 1 - c;
            board.add(".".repeat(c) + "Q" + ".".repeat(after));
        }
        return board;
    }

    static void build(int n, int r, List<Integer> queens,
                      List<List<String>> result) {
        if (r == n) {                                // all the queens are placed
            result.add(draw(queens));
            return;
        }
        for (int c = 0; c < n; c++) {
            if (!isSafe(queens, r, c)) continue;     // attacked: next column
            queens.add(c);                           // choose
            build(n, r + 1, queens, result);         // the next row
            queens.remove(queens.size() - 1);        // undo
        }
    }

    static List<List<String>> solveNQueens(int n) {
        List<List<String>> result = new ArrayList<>();
        build(n, 0, new ArrayList<>(), result);
        return result;
    }

    public static void main(String[] args) {
        for (List<String> board : solveNQueens(4)) {
            System.out.println(String.join(" ", board));
        }
    }
}
--- Python
def is_safe(queens, r, c):
    for i in range(r):                           # all the queens above
        if queens[i] == c:                       # the same column
            return False
        if r - i == abs(c - queens[i]):          # a diagonal
            return False
    return True


def draw(queens):                                # dots, one Q, dots
    n = len(queens)
    return ["." * c + "Q" + "." * (n - 1 - c) for c in queens]


def build(n, r, queens, result):
    if r == n:                                   # all the queens are placed
        result.append(draw(queens))
        return
    for c in range(n):
        if not is_safe(queens, r, c):            # attacked: next column
            continue
        queens.append(c)                         # choose
        build(n, r + 1, queens, result)          # the next row
        queens.pop()                             # undo


def solve_n_queens(n):
    result = []
    build(n, 0, [], result)
    return result


for board in solve_n_queens(4):
    print(" ".join(board))
```

It prints the same two boards.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `i < r` | only looks at the rows that already have a queen | we'd read columns that don't exist yet |
| `r - i` | the distance in rows. It's never negative, because i is above r | – |
| `continue` | this column is attacked, but the next one may be free | with `break`, ways would be missed |
| no check at `r == n` | every queen was checked when she was placed | – |

### Dry run

The search tree for `n = 4`. The numbers are the list `queens`:

```diagram
title: The left half of the tree: the first queen is in column 0 or 1
tree queens: [ ], 0, 1, 0 2, 0 3, 1 3, null, null, null, 0 3 1, null, 1 3 0, null, null, null, 1 3 0 2 | hit: 15 | off: 3, 9
text: With the first queen in column 0, every way ends in a dead end: after "0 2" and after "0 3 1", no column is free in the next row. With the first queen in column 1, there's one way to the end. It's our first result. The other half of the tree, with column 2 or 3, is the same in a mirror.
```

As boards, until the first result is found:

```diagram
title: Dead ends, and the first result
step: 1. Column 0, then column 2
array row 0: Q, ., ., . | hit: 0
array row 1: ., ., Q, . | hit: 2
array row 2: x, x, x, x | off: 0, 1, 2, 3
text: In row 2, every column is attacked. Column 0 by the first queen, and 1, 2 and 3 by the second one.
arrow: go back to row 1, and take column 3
step: 2. Column 0, 3, then 1
array row 0: Q, ., ., . | hit: 0
array row 1: ., ., ., Q | hit: 3
array row 2: ., Q, ., . | hit: 1
array row 3: x, x, x, x | off: 0, 1, 2, 3
text: Now, row 3 has no free column. Row 2 has no other free column, and row 1 has tried all of them.
arrow: go back to row 0, and take column 1
step: 3. Column 1, 3, 0, 2
array row 0: ., Q, ., . | hit: 1
array row 1: ., ., ., Q | hit: 3
array row 2: Q, ., ., . | hit: 0
array row 3: ., ., Q, . | hit: 2
text: All 4 queens are placed, and nobody is attacked. That's the first result.
```

And the same with every step:

```trace
title: n = 4, until the first result
lang: cpp
frame: solveNQueens
void build(int r) {
    if (r == 4) { result.push_back(draw(queens)); return; }
    for (int c = 0; c < 4; c++) {
        if (!isSafe(r, c)) continue;
        queens.push_back(c);
        build(r + 1);
        queens.pop_back();
    }
}
===
1 | queens=[] results=0 | The board is empty.
1 | call:"build(0)" r=0 | Row 0.
5 | c=0 ^queens=[0] | Nothing attacks the first queen. Place her in column 0.
1 | call:"build(1)" r=1 | Row 1.
4 | c=1 | Columns 0 and 1 are attacked by the first queen.
5 | c=2 ^queens=[0,2] | Column 2 is safe.
1 | call:"build(2)" r=2 | Row 2.
4 | c=3 | All 4 columns are attacked. The loop ends without placing a queen.
9 | ret | A dead end. Go back.
7 | ^queens=[0] | Undo: take the queen out of column 2.
5 | c=3 ^queens=[0,3] | Column 3 is safe, too.
1 | call:"build(2)" r=2 | Row 2 again, with another board.
4 | c=0 | Column 0 is attacked by the first queen.
5 | c=1 ^queens=[0,3,1] | Column 1 is safe.
1 | call:"build(3)" r=3 | Row 3.
4 | c=3 | All 4 columns are attacked.
9 | ret | A dead end. Go back.
7 | ^queens=[0,3] | Undo column 1.
4 | c=3 | Columns 2 and 3 are attacked as well.
9 | ret | Go back to row 1.
7 | ^queens=[0] | Undo column 3. Row 1 has no more columns.
9 | ret | Go back to row 0.
7 | ^queens=[] | Undo column 0. With a queen in this corner, there's no solution.
5 | c=1 ^queens=[1] | Place the first queen in column 1.
1 | call:"build(1)" r=1 | Row 1.
4 | c=2 | Columns 0, 1 and 2 are attacked.
5 | c=3 ^queens=[1,3] | Column 3 is safe.
1 | call:"build(2)" r=2 | Row 2.
5 | c=0 ^queens=[1,3,0] | Column 0 is safe.
1 | call:"build(3)" r=3 | Row 3.
4 | c=1 | Columns 0 and 1 are attacked.
5 | c=2 ^queens=[1,3,0,2] | Column 2 is safe.
1 | call:"build(4)" r=4 | All the rows are done.
2 | ^results=1 | Draw the board, and put it into the result. Then the search goes on, until all the ways were tried.
```

### Time and space

**Time: O(n² · n!).** The columns are all different. So for the first queen there are n columns, for the second one at most n − 1, then n − 2, and so on: at most n! = n · (n − 1) · … · 1 ways. In every call, we check n columns, and every check looks at up to n queens.

**Space: O(n)** besides the output.

For `n = 8`, there are only 2,057 calls now, instead of 16,777,216 full boards.

**The limitation:** for every cell, we go through all the queens above again.

## 3. Optimal: remember the attacked lines

### The intuition

When a queen is placed, she blocks 3 lines: one column and two diagonals. Let's **mark** these lines. Then for a new cell, we only ask: is one of its 3 lines marked? That takes 3 looks, no matter how many queens there are.

For the column, that's easy: `cols[c]`. But how can we name a diagonal? Look at the numbers of the cells:

```diagram
title: r − c is the same on a diagonal that falls to the right
array row 0: 0, -1, -2, -3 | on: 0
array row 1: 1, 0, -1, -2 | on: 1
array row 2: 2, 1, 0, -1 | on: 2
array row 3: 3, 2, 1, 0 | on: 3
text: One step down and one to the right: r and c both grow by 1. So the difference r − c doesn't change.
```

```diagram
title: r + c is the same on a diagonal that rises to the right
array row 0: 0, 1, 2, 3 | on: 3
array row 1: 1, 2, 3, 4 | on: 2
array row 2: 2, 3, 4, 5 | on: 1
array row 3: 3, 4, 5, 6 | on: 0
text: One step down and one to the left: r grows by 1, and c gets smaller by 1. So the sum r + c doesn't change.
```

So every line has a number, and we need three lists of marks:

| List | Index | For n = 4 |
| --- | --- | --- |
| `cols` | c | 0 to 3 |
| `falling` | r − c + n − 1 | 0 to 6 |
| `rising` | r + c | 0 to 6 |

Why **+ n − 1**? r − c can be negative, down to −(n − 1), and a list has no negative index. Adding n − 1 moves everything up, so that the smallest number is 0. There are 2 · n − 1 diagonals in each direction.

### The steps

1. `build(r)` places the queen of row `r`.
2. Are all the rows done? Draw the board.
3. For each column `c`: compute the numbers of the two diagonals. Is the column or one of the diagonals marked? Go to the next column.
4. Place the queen, and mark her 3 lines.
5. Call `build(r + 1)`.
6. Take the queen away, and **remove the 3 marks**.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

using Boards = vector<vector<string>>;

vector<string> draw(const vector<int>& queens) {
    int n = queens.size();
    vector<string> board(n, string(n, '.'));     // n rows with n dots
    for (int r = 0; r < n; r++) board[r][queens[r]] = 'Q';
    return board;
}

void build(int n, int r, vector<int>& queens, vector<bool>& cols,
           vector<bool>& falling, vector<bool>& rising, Boards& result) {
    if (r == n) {                                // all the queens are placed
        result.push_back(draw(queens));
        return;
    }
    for (int c = 0; c < n; c++) {
        int f = r - c + n - 1;                   // number of the falling line
        int u = r + c;                           // number of the rising line
        if (cols[c] || falling[f] || rising[u]) continue;    // attacked
        queens.push_back(c);                     // choose
        cols[c] = falling[f] = rising[u] = true;
        build(n, r + 1, queens, cols, falling, rising, result);
        cols[c] = falling[f] = rising[u] = false;    // undo
        queens.pop_back();
    }
}

Boards solveNQueens(int n) {
    vector<int> queens;                          // the column for each row
    vector<bool> cols(n), falling(2 * n - 1), rising(2 * n - 1);
    Boards result;
    build(n, 0, queens, cols, falling, rising, result);
    return result;
}

int main() {
    for (const vector<string>& board : solveNQueens(4)) {
        for (const string& row : board) cout << row << " ";
        cout << "\n";
    }
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static List<String> draw(List<Integer> queens) {
        List<String> board = new ArrayList<>();
        for (int c : queens) {                       // dots, one Q, dots
            int after = queens.size() - 1 - c;
            board.add(".".repeat(c) + "Q" + ".".repeat(after));
        }
        return board;
    }

    static void build(int n, int r, List<Integer> queens, boolean[] cols,
                      boolean[] falling, boolean[] rising,
                      List<List<String>> result) {
        if (r == n) {                                // all the queens are placed
            result.add(draw(queens));
            return;
        }
        for (int c = 0; c < n; c++) {
            int f = r - c + n - 1;                   // number of the falling line
            int u = r + c;                           // number of the rising line
            if (cols[c] || falling[f] || rising[u]) continue;    // attacked
            queens.add(c);                           // choose
            cols[c] = falling[f] = rising[u] = true;
            build(n, r + 1, queens, cols, falling, rising, result);
            cols[c] = falling[f] = rising[u] = false;    // undo
            queens.remove(queens.size() - 1);
        }
    }

    static List<List<String>> solveNQueens(int n) {
        List<List<String>> result = new ArrayList<>();
        build(n, 0, new ArrayList<>(), new boolean[n],
              new boolean[2 * n - 1], new boolean[2 * n - 1], result);
        return result;
    }

    public static void main(String[] args) {
        for (List<String> board : solveNQueens(4)) {
            System.out.println(String.join(" ", board));
        }
    }
}
--- Python
def draw(queens):                                # dots, one Q, dots
    n = len(queens)
    return ["." * c + "Q" + "." * (n - 1 - c) for c in queens]


def build(n, r, queens, cols, falling, rising, result):
    if r == n:                                   # all the queens are placed
        result.append(draw(queens))
        return
    for c in range(n):
        f = r - c + n - 1                        # number of the falling line
        u = r + c                                # number of the rising line
        if cols[c] or falling[f] or rising[u]:   # attacked
            continue
        queens.append(c)                         # choose
        cols[c] = falling[f] = rising[u] = True
        build(n, r + 1, queens, cols, falling, rising, result)
        cols[c] = falling[f] = rising[u] = False    # undo
        queens.pop()


def solve_n_queens(n):
    result = []
    cols = [False] * n
    falling = [False] * (2 * n - 1)
    rising = [False] * (2 * n - 1)
    build(n, 0, [], cols, falling, rising, result)
    return result


for board in solve_n_queens(4):
    print(" ".join(board))
```

It prints the same two boards.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `r - c + n - 1` | the number of the falling diagonal, from 0 on | the index could be negative |
| `2 * n - 1` | there are that many diagonals in each direction | the list would be too short |
| the three marks with `= true` | this queen blocks her three lines | queens could attack each other |
| the three marks with `= false` | the lines are free again | after a dead end, free cells would look attacked, and ways would be missed |

We could also use three **sets**, and put the numbers of the blocked lines into them. Then negative numbers are no problem. Lists are a little faster.

### Dry run

The calls are exactly the same as in the second solution. Only the check is different. First, the dead end with the queens in columns 0 and 2:

| Queen (r, c) | cols | falling: r − c + 3 | rising: r + c |
| --- | --- | --- | --- |
| (0, 0) | 0 | 3 | 0 |
| (1, 2) | 2 | 2 | 3 |

```diagram
title: The marks after these two queens
array cols: yes, no, yes, no | on: 0, 2
array falling: no, no, yes, yes, no, no, no | on: 2, 3
array rising: yes, no, no, yes, no, no, no | on: 0, 3
```

Now row 2 asks for every column:

| Cell | cols | falling | rising | Free? |
| --- | --- | --- | --- | --- |
| (2, 0) | **0 is marked** | 5 | 2 | no |
| (2, 1) | 1 | 4 | **3 is marked** | no |
| (2, 2) | **2 is marked** | **3 is marked** | 4 | no |
| (2, 3) | 3 | **2 is marked** | 5 | no |

Nothing is free, so we go back. The marks of (1, 2) are removed: cols 2, falling 2 and rising 3 are free again.

Later, these are the marks on the way to the first result:

| Queen (r, c) | cols | falling | rising |
| --- | --- | --- | --- |
| (0, 1) | 1 | 2 | 1 |
| (1, 3) | 3 | 1 | 4 |
| (2, 0) | 0 | 5 | 2 |
| (3, 2) | 2 | 4 | 5 |

In every column of this table, all the numbers are different. That's exactly what "nobody is attacked" means.

### Why does it work?

- **Every result is right:** two queens in the same column or on the same diagonal would have the same number in one of the lists. The second one wouldn't have been placed. And the rows are different anyway.
- **No way is missing:** every board without attacks can be built from row 0 downwards, and on the way there's never an attack. So we never skip a step of it.

### Time and space

**Time: O(n · n!)** at most. There are at most about n! ways, as before, but now every column is checked in O(1). Often, people just say O(n!). In reality, it's far less, because the diagonals block a lot, too.

**Space: O(n)** besides the output: the list of queens, the marks, and n + 1 open calls.

## Compare the approaches

| Approach | Work for n = 8 | Checking one cell | Time |
| --- | --- | --- | --- |
| Place all, then check | 16,777,216 boards | – | O(n² · n^n) |
| Check before placing | 2,057 calls | O(n) | O(n² · n!) |
| **Marked lines** | 2,057 calls | **O(1)** | **O(n · n!)** |

All of them need O(n) extra space. The big jump is from the first to the second: wrong boards are stopped early. That's called **pruning**, like cutting off a dead branch of a tree.

## Edge cases

### n = 1

The queen is alone. The lists for the diagonals have 2 · 1 − 1 = 1 place. The output is `[["Q"]]`.

### n = 2 and n = 3

```diagram
title: n = 2: no way
array row 0: Q, . | hit: 0
array row 1: x, x | off: 0, 1
text: One queen already attacks the whole next row. The same happens with a queen in column 1. The output is the empty list.
```

For n = 3, the first two queens can be placed, for example in columns 0 and 2. But then the third row is fully attacked. Our code finds that out by itself, so no extra check is needed.

## Common mistakes

> [!MISTAKE]
> **Only checking one diagonal.** There are two directions. One has r − c, and the other one has r + c.

> [!MISTAKE]
> **Using r − c as an index, without + n − 1.** It can be negative. In Python, there's no error, because negative indexes count from the end. The list is long enough that it would even work by accident there. In C++ and Java, it breaks.

> [!MISTAKE]
> **Forgetting to remove one of the marks.** All three have to be removed, and also the queen herself.

> [!MISTAKE]
> **Trying all the cells of the board for every queen.** Then the same board is found in many orders. One queen for each row avoids that.

> [!MISTAKE]
> **Stopping at the first result.** The problem asks for all of them.

## In an interview

### How to recognise it

- "**Place** things, so that they don't disturb each other": backtracking, one row at a time.
- n is small, at most about 9.

### What to say

1. "There's exactly one queen in each row, so I only choose a column for each row."
2. "Before placing a queen, I check whether her column or one of her diagonals is blocked."
3. "Cells on the same diagonal have the same r − c or the same r + c, so each check takes O(1)."
4. "After the call, I remove the queen and her three marks."

### Questions they may ask next

**"Only the number of ways?"** That's N-Queens II. Count, instead of drawing the boards.

**"Only one way?"** Let `build` return true as soon as a board is complete, and stop the loops then. Sudoku Solver works like that.

**"Can it be faster?"** Every board has a mirror. So it's enough to try the left half of the first row, and to mirror the results. If n is odd, the middle column needs care. And the marks can be stored as the bits of three numbers, which makes the checks very fast.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Sudoku Solver | marks for rows, columns and boxes |
| Permutations | every column is used exactly once |
| Valid Sudoku | asks the same question: is this number already on this line? |
| Word Search | try, go on, undo, on a board |

## Check yourself

```quiz
What does queens = [2, 0, 3, 1] mean?
+ Row 0 has its queen in column 2, row 1 in column 0, and so on
- The queens are in the rows 2, 0, 3 and 1 of column 0
- Queen 2 is the first one
> The index is the row, and the value is the column.
```

```quiz
Which cell is on the same diagonal as (1, 3)?
- (2, 3)
+ (3, 1)
- (3, 2)
> 1 + 3 = 4, and 3 + 1 = 4: the same r + c.
```

```quiz
Why do we add n - 1 to r - c?
- The diagonals begin at n
+ r - c can be negative, and an index can't
- It makes the numbers unique
> The smallest value is −(n − 1). After adding n − 1, it's 0.
```

```quiz
Why don't we check the row?
+ We place exactly one queen in each row
- Queens don't attack along rows
- It would be too slow
> Each call places one queen, and then goes on to the next row.
```

```quiz
What's pruning?
- Removing the results that are there twice
+ Stopping a way as soon as it can't work any more
- Sorting the choices
> Here, an attacked cell is never tried, so everything below it is saved.
```
