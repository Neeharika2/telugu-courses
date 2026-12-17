## Understand the problem

You get a **board**: rows and columns, with one letter in every cell. And you get one word. Can you spell the word on the board?

- Start at any cell.
- From letter to letter, go to a neighbour: **up, down, left or right**. Not diagonally.
- **No cell may be used twice.**

**Input:** `board`, the letters in rows and columns, and `word`, a text with at least one letter.

**Output:** `true` if the word is on the board, otherwise `false`.

### Example 1

`word = "care"`:

```diagram
title: The word is there
array row 0: c, a, r | hit: 0, 1, 2
array row 1: a, t, e | hit: 2
text: Start at the c. Go right to the a, right to the r, and down to the e. The output is **true**.
```

### Example 2

The same board, `word = "tat"`:

```diagram
title: The word isn't there
array row 0: c, a, r | on: 1
array row 1: a, t, e | on: 1
text: From the t, we can go to an a. But then we need a second t, and there's only one on the board. We mustn't use it twice. The output is **false**.
```

### Special inputs to keep in mind

- **Only one cell:** then only a word with one letter can be there.
- **The word has more letters than the board has cells:** it can't be there.
- **Many equal letters:** then there are many ways to try. That's the slow case.

## What you need to know first

### A cell has two numbers

`board[r][c]` is the cell in row `r` and column `c`. Both start with 0. The neighbours are:

| Direction | Row | Column |
| --- | --- | --- |
| down | r + 1 | c |
| up | r − 1 | c |
| right | r | c + 1 |
| left | r | c − 1 |

At the edge, some of them are outside of the board. A cell is inside if `r` is from 0 to rows − 1, and `c` from 0 to columns − 1.

### Backtracking, in short

**Backtracking** tries all the possibilities with one single list, `current`. It always has the same three parts:

1. **Choose:** put something into `current`.
2. **Go on:** call the function again, for the next decision.
3. **Undo:** take it out again. Now the next choice can be tried.

The function calls itself, so it's **recursive**: the outer call waits until the inner one is over, and then goes on where it stopped. Every recursion needs a case where it ends.

If this is new to you, read [Subsets](/courses/data-structures-and-algorithms/backtracking/subsets) first. It shows every step slowly.

On a board, the three parts look like this:

| Part | On the board |
| --- | --- |
| Choose | step onto a cell, and mark it as used |
| Go on | try the 4 neighbours for the next letter |
| Undo | remove the mark when we go back |

### Why do we have to remove the mark?

A mark only means: "this cell is part of the way that I'm on **right now**." If the way was wrong, another way may still need this cell.

```diagram
title: word = "tomato": the lower o is needed twice, on two ways
step: The first try: from the t down to the o
array row 0: t, o, m | on: 0
array row 1: o, t, a | on: 0
text: After t and o, we need an m. But next to this o, there's only a t. So this is a dead end: go back.
arrow: remove the mark from the lower o
step: The second try: from the t to the right
array row 0: t, o, m | hit: 0, 1, 2
array row 1: o, t, a | hit: 0, 1, 2
text: t, o, m, then down to the a, left to the t, and left to the **lower o**. It's the last letter of the word. If its mark were still there, we wouldn't find "tomato".
```

## 1. Brute force: spell every way, then compare

### The idea

From every cell, walk in every possible way until we have as many letters as the word. Then compare the letters with the word.

### The steps

1. Start once at every cell.
2. `walk(r, c)`: is the cell outside, or already used? Go back.
3. Otherwise, mark it, and add its letter to `current`.
4. Does `current` have as many letters as the word? Compare them. Otherwise, walk to all 4 neighbours.
5. Remove the letter and the mark.

### Why does it work?

If the word is on the board, then its way is one of all the ways with this length. We try all of them.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

using Board = vector<vector<char>>;

bool walk(const Board& board, const string& word, int r, int c,
          string& current, vector<vector<bool>>& used) {
    if (r < 0 || r == (int)board.size()) return false;       // outside
    if (c < 0 || c == (int)board[0].size()) return false;    // outside
    if (used[r][c]) return false;                // already on this way
    used[r][c] = true;                           // choose
    current.push_back(board[r][c]);
    bool found;
    if (current.size() == word.size()) {
        found = current == word;                 // long enough: compare
    } else {
        found = walk(board, word, r + 1, c, current, used) ||
                walk(board, word, r - 1, c, current, used) ||
                walk(board, word, r, c + 1, current, used) ||
                walk(board, word, r, c - 1, current, used);
    }
    current.pop_back();                          // undo
    used[r][c] = false;
    return found;
}

bool exist(const Board& board, const string& word) {
    int rows = board.size(), cols = board[0].size();
    vector<vector<bool>> used(rows, vector<bool>(cols, false));
    string current;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (walk(board, word, r, c, current, used)) return true;
        }
    }
    return false;
}

int main() {
    Board board = {{'c', 'a', 'r'}, {'a', 't', 'e'}};
    cout << boolalpha << exist(board, "care") << " ";
    cout << exist(board, "tat") << "\n";
    return 0;
}
--- Java
public class Main {
    static boolean walk(char[][] board, String word, int r, int c,
                        StringBuilder current, boolean[][] used) {
        if (r < 0 || r == board.length) return false;       // outside
        if (c < 0 || c == board[0].length) return false;    // outside
        if (used[r][c]) return false;                // already on this way
        used[r][c] = true;                           // choose
        current.append(board[r][c]);
        boolean found;
        if (current.length() == word.length()) {
            found = current.toString().equals(word);    // long enough: compare
        } else {
            found = walk(board, word, r + 1, c, current, used) ||
                    walk(board, word, r - 1, c, current, used) ||
                    walk(board, word, r, c + 1, current, used) ||
                    walk(board, word, r, c - 1, current, used);
        }
        current.deleteCharAt(current.length() - 1);    // undo
        used[r][c] = false;
        return found;
    }

    static boolean exist(char[][] board, String word) {
        boolean[][] used = new boolean[board.length][board[0].length];
        for (int r = 0; r < board.length; r++) {
            for (int c = 0; c < board[0].length; c++) {
                if (walk(board, word, r, c, new StringBuilder(), used)) {
                    return true;
                }
            }
        }
        return false;
    }

    public static void main(String[] args) {
        char[][] board = {{'c', 'a', 'r'}, {'a', 't', 'e'}};
        System.out.println(exist(board, "care") + " " + exist(board, "tat"));
    }
}
--- Python



def walk(board, word, r, c, current, used):
    if r < 0 or r == len(board):                 # outside
        return False
    if c < 0 or c == len(board[0]):              # outside
        return False
    if used[r][c]:                               # already on this way
        return False
    used[r][c] = True                            # choose
    current.append(board[r][c])
    if len(current) == len(word):
        found = "".join(current) == word         # long enough: compare
    else:
        found = (walk(board, word, r + 1, c, current, used) or
                 walk(board, word, r - 1, c, current, used) or
                 walk(board, word, r, c + 1, current, used) or
                 walk(board, word, r, c - 1, current, used))
    current.pop()                                # undo
    used[r][c] = False
    return found


def exist(board, word):
    rows, cols = len(board), len(board[0])
    used = [[False] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if walk(board, word, r, c, [], used):
                return True
    return False


board = [list("car"), list("ate")]
print(exist(board, "care"), exist(board, "tat"))
```

It prints `true false`. Python prints `True False`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `r < 0`, `r == board.size()` | checks the edge **before** reading the cell | we'd read outside of the board |
| `used[r][c]` | no cell twice | "tat" would be found |
| the sign for "or" between the four calls | as soon as one way works, the others aren't tried | – |
| `used[r][c] = false` | other ways may use this cell again | some words wouldn't be found |

### Dry run

The complete ways with 4 letters, beginning at the c:

| Way | Letters | Is it "care"? |
| --- | --- | --- |
| down, right, up | cata | no |
| down, right, right | cate | no |
| right, down, right | cate | no |
| right, down, left | cata | no |
| right, right, down | **care** | yes |

### Time and space

Let L be the number of letters in the word.

**Time: O(rows · columns · 3^L).** We start at every cell. The first step has 4 directions, and every later one has at most 3 new cells, because we come from the fourth.

**Space: O(rows · columns)** for `used`.

**The limitation:** after "cat", it's already clear that this isn't "care". But we still walk to the end. And if the c weren't at the beginning of the board, we'd also walk from all the other letters, although the word begins with a c.

## 2. Optimal: stop at the first wrong letter

### The intuition

Compare **every letter at once**, when stepping onto the cell. If it isn't the letter that we need now, go back immediately.

```diagram
title: Looking for "care" from the a below the c
array row 0: c, a, r | off: 0 | on: 1
array row 1: a, t, e | hit: 0 | on: 1
text: We have c and a, and need an r. Up is the c, which is used. Right is a t, and left and down are outside. No neighbour fits, so this a was wrong: go back to the c.
```

There's a second improvement: we don't need an extra table for the marks. We write a `#` **into the board** itself. The word has no `#`, so a marked cell never fits. When we go back, we write the letter back.

```diagram
title: Marks in the board
step: before
array row 0: c, a, r | on: 0
array row 1: a, t, e
arrow: step onto the c: remember the letter, write #
step: during the search
array row 0: #, a, r | on: 0
array row 1: a, t, e
arrow: the search from here is over: write the c back
step: after
array row 0: c, a, r | on: 0
array row 1: a, t, e
```

### The steps

1. `dfs(r, c, i)` answers: can we spell the word from its letter `i` on, if we step onto the cell (r, c)?
2. Is the cell outside? Or does it have another letter than `word[i]`? The answer is no.
3. Was it the last letter of the word? The answer is yes.
4. Mark the cell with `#`. Ask all 4 neighbours for the letter `i + 1`.
5. Write the letter back, and return the answer.
6. Do this from every cell, with `i = 0`.

**DFS** means depth-first search: we follow one way as deep as possible, before we try the next one.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

using Board = vector<vector<char>>;

bool dfs(Board& board, const string& word, int r, int c, int i) {
    if (r < 0 || r == (int)board.size()) return false;       // outside
    if (c < 0 || c == (int)board[0].size()) return false;    // outside
    if (board[r][c] != word[i]) return false;    // wrong letter, or marked
    if (i == (int)word.size() - 1) return true;  // that was the last letter
    char letter = board[r][c];
    board[r][c] = '#';                           // choose: mark the cell
    bool found = dfs(board, word, r + 1, c, i + 1) ||
                 dfs(board, word, r - 1, c, i + 1) ||
                 dfs(board, word, r, c + 1, i + 1) ||
                 dfs(board, word, r, c - 1, i + 1);
    board[r][c] = letter;                        // undo: remove the mark
    return found;
}

bool exist(Board& board, const string& word) {
    for (int r = 0; r < (int)board.size(); r++) {
        for (int c = 0; c < (int)board[0].size(); c++) {
            if (dfs(board, word, r, c, 0)) return true;
        }
    }
    return false;
}

int main() {
    Board board = {{'c', 'a', 'r'}, {'a', 't', 'e'}};
    cout << boolalpha << exist(board, "care") << " ";
    cout << exist(board, "tat") << "\n";
    return 0;
}
--- Java
public class Main {
    static boolean dfs(char[][] board, String word, int r, int c, int i) {
        if (r < 0 || r == board.length) return false;       // outside
        if (c < 0 || c == board[0].length) return false;    // outside
        if (board[r][c] != word.charAt(i)) return false;    // wrong, or marked
        if (i == word.length() - 1) return true;     // that was the last letter
        char letter = board[r][c];
        board[r][c] = '#';                           // choose: mark the cell
        boolean found = dfs(board, word, r + 1, c, i + 1) ||
                        dfs(board, word, r - 1, c, i + 1) ||
                        dfs(board, word, r, c + 1, i + 1) ||
                        dfs(board, word, r, c - 1, i + 1);
        board[r][c] = letter;                        // undo: remove the mark
        return found;
    }

    static boolean exist(char[][] board, String word) {
        for (int r = 0; r < board.length; r++) {
            for (int c = 0; c < board[0].length; c++) {
                if (dfs(board, word, r, c, 0)) return true;
            }
        }
        return false;
    }

    public static void main(String[] args) {
        char[][] board = {{'c', 'a', 'r'}, {'a', 't', 'e'}};
        System.out.println(exist(board, "care") + " " + exist(board, "tat"));
    }
}
--- Python



def dfs(board, word, r, c, i):
    if r < 0 or r == len(board):                 # outside
        return False
    if c < 0 or c == len(board[0]):              # outside
        return False
    if board[r][c] != word[i]:                   # wrong letter, or marked
        return False
    if i == len(word) - 1:                       # that was the last letter
        return True
    letter = board[r][c]
    board[r][c] = "#"                            # choose: mark the cell
    found = (dfs(board, word, r + 1, c, i + 1) or
             dfs(board, word, r - 1, c, i + 1) or
             dfs(board, word, r, c + 1, i + 1) or
             dfs(board, word, r, c - 1, i + 1))
    board[r][c] = letter                         # undo: remove the mark
    return found


def exist(board, word):
    for r in range(len(board)):
        for c in range(len(board[0])):
            if dfs(board, word, r, c, 0):
                return True
    return False


board = [list("car"), list("ate")]
print(exist(board, "care"), exist(board, "tat"))
```

It prints `true false`, the same as before.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| the two checks for "outside" | come first, before the cell is read | the program can crash at the edge |
| `board[r][c] != word[i]` | stops at a wrong letter, and also at a `#` | – |
| `i == word.size() - 1` | this letter fits, and it's the last one | a word like "a" on a board with one cell wouldn't be found |
| `board[r][c] = '#'` | nobody steps onto this cell twice on one way | "tat" would be found |
| `board[r][c] = letter` | the board is as before | later ways would miss letters |
| `return found` **after** writing back | the board is also repaired if the word was found | the board would stay damaged for the next word |

### Dry run

`word = "care"`. The directions are tried in the order down, up, right, left:

```diagram
title: The whole search for "care"
step: 1. Start at (0, 0). It's a c, the right letter
array row 0: #, a, r | on: 0
array row 1: a, t, e
arrow: next letter: a. Down is an a
step: 2. Step onto (1, 0), and look for an r
array row 0: #, a, r | off: 0
array row 1: #, t, e | on: 0
text: Down: outside. Up: #. Right: t. Left: outside. Nothing fits, so this is a dead end.
arrow: write the a back, and go back to the c
step: 3. Up from the c is outside. Right is an a
array row 0: #, #, r | on: 1 | off: 0
array row 1: a, t, e
text: Look for an r. Down: t. Up: outside. Right: r. It fits.
arrow: step to the right
step: 4. Step onto (0, 2), and look for an e
array row 0: #, #, # | on: 2 | off: 0, 1
array row 1: a, t, e
text: Down: e. It fits, and it's the last letter of the word.
arrow: the answer is yes. All the calls write their letters back
step: 5. The board is as before
array row 0: c, a, r | hit: 0, 1, 2
array row 1: a, t, e | hit: 2
```

Every call in a table:

| Call (r, c, i) | Needed | Found in the cell | Answer |
| --- | --- | --- | --- |
| (0, 0, 0) | c | c | asks the neighbours |
| (1, 0, 1) | a | a | asks the neighbours |
| (2, 0, 2) | r | outside | no |
| (0, 0, 2) | r | # | no |
| (1, 1, 2) | r | t | no |
| (1, −1, 2) | r | outside | no. So (1, 0, 1) says no |
| (−1, 0, 1) | a | outside | no |
| (0, 1, 1) | a | a | asks the neighbours |
| (1, 1, 2) | r | t | no |
| (−1, 1, 2) | r | outside | no |
| (0, 2, 2) | r | r | asks the neighbours |
| (1, 2, 3) | e | e | **yes**, the last letter |

And step by step, with the open calls. `board` and `word` aren't written as parameters:

```trace
title: Looking for "care"
lang: cpp
frame: exist
bool dfs(int r, int c, int i) {
    if (outside(r, c)) return false;
    if (board[r][c] != word[i]) return false;
    if (i == 3) return true;
    char letter = board[r][c];
    board[r][c] = '#';
    bool found = dfs(r + 1, c, i + 1) || dfs(r - 1, c, i + 1)
              || dfs(r, c + 1, i + 1) || dfs(r, c - 1, i + 1);
    board[r][c] = letter;
    return found;
}
===
1 | row0="car" row1="ate" word="care" | The board has two rows.
1 | call:"dfs(0, 0, 0)" r=0 c=0 i=0 | Start in the corner. We need the c.
3 | | The cell has a c. It fits.
6 | letter=c ^row0="#ar" | Remember the letter, and mark the cell.
1 | call:"dfs(1, 0, 1)" r=1 c=0 i=1 | Down. We need the a.
3 | | The cell has an a. It fits.
6 | letter=a ^row1="#te" | Mark it.
7 | | We need an r now. Down is outside, and up is a #.
8 | found=false | Right is a t, and left is outside. No way works.
9 | ^row1="ate" | Undo: write the a back.
10 | ret | The answer is no. Go back to the c.
7 | | Up from the c is outside.
1 | call:"dfs(0, 1, 1)" r=0 c=1 i=1 | Right. We need the a.
3 | | The cell has an a. It fits.
6 | letter=a ^row0="##r" | Mark it.
7 | | We need an r now. Down is a t, and up is outside.
1 | call:"dfs(0, 2, 2)" r=0 c=2 i=2 | Right. We need the r.
3 | | The cell has an r. It fits.
6 | letter=r ^row0="###" | Mark it.
1 | call:"dfs(1, 2, 3)" r=1 c=2 i=3 | Down. We need the e.
4 | | The cell has an e, and i is 3: that was the last letter.
4 | ret | The answer is yes.
9 | found=true ^row0="##r" | The other directions aren't tried any more. Write the r back.
10 | ret | Yes.
9 | found=true ^row0="#ar" | Write the a back.
10 | ret | Yes.
9 | found=true ^row0="car" | Write the c back.
10 | ret | Yes: "care" is on the board.
```

### Why does it work?

- **If the word is there,** its way begins in some cell. We start at every cell. On the right way, every letter fits, and no cell is marked. So we follow it to the end, unless another way was found before.
- **If we say yes,** then all the letters did fit, every step went to a neighbour, and the marks made sure that no cell was used twice.

### Time and space

**Time: O(rows · columns · 3^L)** in the worst case. That's a board like "aaaa…" with a word like "aaab": the letters always fit, until the last one. On a normal board, nearly every way stops after one or two letters.

**Space: O(L)** for the open calls, at most one for each letter. There's no extra table.

## Compare the approaches

| Approach | When does it stop? | Time (worst case) | Extra space |
| --- | --- | --- | --- |
| Spell, then compare | after L letters, always | O(rows · columns · 3^L) | O(rows · columns) |
| **Compare every letter** | at the first wrong letter | O(rows · columns · 3^L) | **O(L)** |

The formula is the same, because it describes the worst case. In practice, the second one is far faster.

## Edge cases

### A board with one cell

`board = [["a"]]`, `word = "a"`: the first letter fits, and it's the last one at the same time. The output is true. That's why we check for the last letter **before** going to the neighbours.

### The word is longer than the board

A board with 6 cells can't have a word with 7 letters. Our code gets that right without a check, because the cells run out. But one line in the beginning saves the whole search:

```cpp
if (word.size() > board.size() * board[0].size()) return false;
```

### The same cell would be needed twice

```diagram
title: word = "tat", after t and a
array row 0: c, #, r | on: 1
array row 1: a, #, e | off: 1
text: We stand on the upper a, and need a t. Below us, there's a # now. So the t can't be used again.
```

## Common mistakes

> [!MISTAKE]
> **Forgetting to write the letter back.** Then other ways find a `#`, where a letter should be, and words are missed.

> [!MISTAKE]
> **Reading the cell before checking the edge.** `board[-1][0]` doesn't exist. And in Python, it's even worse: `-1` means the last row, so there's no error, but a wrong answer.

> [!MISTAKE]
> **Returning early, before the letter is written back.** Something like `if (dfs(…)) return true;` between marking and undoing leaves a `#` in the board.

> [!MISTAKE]
> **Only starting at the first cell.** The word may begin anywhere.

> [!MISTAKE]
> **Using one `visited` table that's never cleaned.** A cell that was wrong for one way can be right for another.

## In an interview

### How to recognise it

- A board, and a **way** from neighbour to neighbour that has to follow a pattern.
- "The same cell may not be used twice": mark it, and **unmark** it when going back.

### What to say

1. "I start a depth-first search at every cell."
2. "At each step, I compare one letter, and stop at once if it's wrong."
3. "I mark the cell in the board with a `#`, and write the letter back afterwards."
4. "The time is O(rows · columns · 3^L), because after the first step there are at most 3 new directions. The space is O(L)."

### Questions they may ask next

**"How can you make it faster?"** Count the letters first: if the word needs more of a letter than the board has, return false at once. And if the last letter of the word is rarer on the board than the first one, search the word backwards. Then there are fewer starts.

**"What if we mustn't change the board?"** Use an extra table `used`, like in the first solution.

**"What if there are many words?"** Put all of them into a trie, and search for them together. That's Word Search II.

**"Why can't we use BFS?"** BFS follows many ways at the same time, and every way would need its own marks. With DFS, there's only one way at a time.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Word Search II | the same search for many words, with a trie |
| Number of Islands | DFS on a board, but the marks stay |
| Flood Fill | DFS on a board, from one cell |
| Sudoku Solver | writes into the board, and undoes it |

## Check yourself

```quiz
Why do we write the letter back?
- The output has to show the board
+ Another way may need this cell
- It makes the search faster
> The mark is only true for the way that we're on right now.
```

```quiz
A cell has a #. Why does the search stop there without an extra check?
+ The # isn't equal to any letter of the word
- It's outside of the board
- The # is the last letter
> So the check for a wrong letter does two jobs.
```

```quiz
Why is it 3^L, and not 4^L?
- The board has 3 columns
+ One of the 4 neighbours is the cell that we come from
- One direction is always outside
> That cell is marked, so there are at most 3 new ones. Only the first step has 4.
```

```quiz
What's checked first in dfs?
+ Whether the cell is inside of the board
- Whether the letter fits
- Whether it's the last letter
> Otherwise, we'd read a cell that doesn't exist.
```

```quiz
The board has only a's, and the word is "aaaaab". What happens?
- It's fast, because b isn't there
+ Nearly every way goes on until the last letter, so it's slow
- The program never ends
> That's the worst case. Counting the letters before the search would help here.
```
