## Understand the problem

You get a box of oranges as a **grid**. Every cell has one of three numbers:

| Number | Meaning |
| --- | --- |
| 0 | empty |
| 1 | a fresh orange |
| 2 | a rotten orange |

Every minute, each rotten orange infects its fresh neighbours: **up, down, left and right**. They're rotten, too, from then on.

After how many minutes is no fresh orange left?

**Input:** `grid`, rows with the numbers 0, 1 and 2.

**Output:** the smallest number of minutes. If some orange stays fresh forever, the output is −1.

### Example 1

```diagram
title: Two rotten oranges at the start
step: minute 0
array row 0: 2, 1, 1, 1 | on: 0
array row 1: 0, 0, 0, 1
array row 2: 1, 1, 1, 2 | on: 3
arrow: both infect their neighbours at the same time
step: minute 1
array row 0: 2, 2, 1, 1 | off: 0 | on: 1
array row 1: 0, 0, 0, 2 | on: 3
array row 2: 1, 1, 2, 2 | off: 3 | on: 2
arrow: the three new ones infect their neighbours
step: minute 2
array row 0: 2, 2, 2, 2 | off: 0, 1 | on: 2, 3
array row 1: 0, 0, 0, 2 | off: 3
array row 2: 1, 2, 2, 2 | off: 2, 3 | on: 1
arrow: only one fresh orange is left
step: minute 3
array row 0: 2, 2, 2, 2 | off: 0, 1, 2, 3
array row 1: 0, 0, 0, 2 | off: 3
array row 2: 2, 2, 2, 2 | off: 1, 2, 3 | on: 0
text: The green cells are the ones that have just become rotten. After minute 3, nothing is fresh any more. The output is **3**.
```

### Example 2

```diagram
title: An orange that nobody can reach
array row 0: 2, 1, 0, 1 | on: 0 | hit: 3
text: The first two oranges are next to each other. But the last one is behind an empty cell. It stays fresh forever, so the output is **−1**.
```

### Special inputs to keep in mind

- **No fresh orange at the start:** the output is 0. Nobody has to wait.
- **Fresh oranges, but no rotten one:** nothing ever happens, so it's −1.
- **A fresh orange behind empty cells:** −1.

## What you need to know first

### Breadth-first search (BFS) goes like a wave

**BFS** visits first everything that's 1 step away from the start, then everything that's 2 steps away, and so on. That's exactly how the rot spreads: 1 step per minute.

BFS uses a **queue**, a line where new ones join at the back, and the next one leaves at the front.

| Operation | C++ | Java | Python |
| --- | --- | --- | --- |
| join at the back | `q.push(x)` | `q.add(x)` | `q.append(x)` |
| leave at the front | `q.front()`, then `q.pop()` | `q.poll()` | `q.popleft()` |
| how many are waiting? | `q.size()` | `q.size()` | `len(q)` |

### Working in rounds

We want to count minutes. So we have to know where one minute ends, and the next one begins. The trick: at the beginning of a round, look how many are waiting. Take out **exactly** that many. Everything that joins meanwhile belongs to the next round.

```diagram
title: One round
step: 3 oranges are waiting, so this round takes out 3
queue q: A, B, C | on: 0, 1, 2
arrow: A infects D, B infects E and F, C infects nobody
step: A, B and C are out, and the new ones are waiting for the next round
queue q: D, E, F | on: 0, 1, 2
```

### The 4 directions as a table

Instead of writing the same code 4 times, we store the directions in two lists, and use a loop:

```diagram
title: Direction i changes the row by dr and the column by dc
array dr: 1, -1, 0, 0 | under: down, up, right, left
array dc: 0, 0, 1, -1 | under: down, up, right, left
text: For i = 2, the neighbour of (r, c) is (r + 0, c + 1). That's the cell to the right.
```

## The solution: BFS from all rotten oranges at once

### A first idea, and why it's slow

We could simulate every minute: go through the whole grid, find all the rotten oranges, and infect their neighbours. If the oranges form one long snake, this takes about m · n minutes, with m · n cells looked at each time. That's O((m · n)²).

But an orange only infects others **once**, in the minute after it became rotten. After that, all its neighbours are rotten or empty, and it has nothing more to do. So in each minute, we only need the oranges that have **just** become rotten.

### The intuition

The queue holds exactly these oranges. In the beginning, we don't put in one start, but **all** the rotten oranges. They're all at distance 0. Then the waves from all the starts spread at the same time. An orange that's reached by two waves belongs to the one that comes first.

This is called **multi-source BFS**: a BFS with several starts.

We also count the fresh oranges. When this number gets to 0, we're done. And if the queue gets empty before, the rest can't be reached.

### The steps

1. Go through the grid. Put every rotten orange into the queue, and count the fresh ones.
2. As long as there are fresh oranges, and the queue isn't empty: a new minute begins.
3. Take out everybody who was waiting at the beginning of the minute.
4. For each of them: look at the 4 neighbours. A fresh one becomes rotten, joins the queue, and `fresh` goes down by 1.
5. At the end: if `fresh` is 0, return the minutes. Otherwise, return −1.

### The code

```code
--- C++
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

int orangesRotting(vector<vector<int>> grid) {
    int rows = grid.size(), cols = grid[0].size();
    queue<pair<int, int>> q;                     // cells: row and column
    int fresh = 0;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] == 2) q.push({r, c}); // all the starts
            if (grid[r][c] == 1) fresh++;
        }
    }
    int dr[] = {1, -1, 0, 0};                    // down, up, right, left
    int dc[] = {0, 0, 1, -1};
    int minutes = 0;
    while (!q.empty() && fresh > 0) {
        minutes++;
        int waiting = q.size();                  // this minute's oranges
        for (int k = 0; k < waiting; k++) {
            auto [r, c] = q.front();
            q.pop();
            for (int i = 0; i < 4; i++) {
                int nr = r + dr[i], nc = c + dc[i];
                if (nr < 0 || nr == rows || nc < 0 || nc == cols) continue;
                if (grid[nr][nc] != 1) continue; // empty or rotten
                grid[nr][nc] = 2;                // infect it: that's the mark
                fresh--;
                q.push({nr, nc});                // it infects others next time
            }
        }
    }
    return fresh == 0 ? minutes : -1;
}

int main() {
    cout << orangesRotting({{2, 1, 1, 1}, {0, 0, 0, 1}, {1, 1, 1, 2}}) << " ";
    cout << orangesRotting({{2, 1, 0, 1}}) << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Queue;

public class Main {
    static int orangesRotting(int[][] grid) {
        int rows = grid.length, cols = grid[0].length;
        Queue<int[]> q = new ArrayDeque<>();         // cells: row and column
        int fresh = 0;
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (grid[r][c] == 2) q.add(new int[]{r, c});   // all the starts
                if (grid[r][c] == 1) fresh++;
            }
        }
        int[] dr = {1, -1, 0, 0};                    // down, up, right, left
        int[] dc = {0, 0, 1, -1};
        int minutes = 0;
        while (!q.isEmpty() && fresh > 0) {
            minutes++;
            int waiting = q.size();                  // this minute's oranges
            for (int k = 0; k < waiting; k++) {
                int[] cell = q.poll();
                for (int i = 0; i < 4; i++) {
                    int nr = cell[0] + dr[i], nc = cell[1] + dc[i];
                    if (nr < 0 || nr == rows || nc < 0 || nc == cols) continue;
                    if (grid[nr][nc] != 1) continue; // empty or rotten
                    grid[nr][nc] = 2;                // infect it: that's the mark
                    fresh--;
                    q.add(new int[]{nr, nc});        // it infects others next time
                }
            }
        }
        return fresh == 0 ? minutes : -1;
    }

    public static void main(String[] args) {
        int[][] first = {{2, 1, 1, 1}, {0, 0, 0, 1}, {1, 1, 1, 2}};
        int[][] second = {{2, 1, 0, 1}};
        System.out.println(orangesRotting(first) + " " + orangesRotting(second));
    }
}
--- Python
from collections import deque


def oranges_rotting(grid):
    rows, cols = len(grid), len(grid[0])
    q = deque()                                  # cells: row and column
    fresh = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 2:
                q.append((r, c))                 # all the starts
            if grid[r][c] == 1:
                fresh += 1
    directions = [(1, 0), (-1, 0), (0, 1), (0, -1)]   # down, up, right, left
    minutes = 0
    while q and fresh > 0:
        minutes += 1
        for _ in range(len(q)):                  # this minute's oranges
            r, c = q.popleft()
            for dr, dc in directions:
                nr, nc = r + dr, c + dc
                if nr < 0 or nr == rows or nc < 0 or nc == cols:
                    continue
                if grid[nr][nc] != 1:            # empty or rotten
                    continue
                grid[nr][nc] = 2                 # infect it: that's the mark
                fresh -= 1
                q.append((nr, nc))               # it infects others next time
    return minutes if fresh == 0 else -1


first = [[2, 1, 1, 1], [0, 0, 0, 1], [1, 1, 1, 2]]
second = [[2, 1, 0, 1]]
print(oranges_rotting(first), oranges_rotting(second))
```

It prints `3 -1`. In Python, `range(len(q))` is computed once, at the beginning of the loop. So it's the same as `waiting` in C++ and Java.

In C++, a cell is a `pair`, two values in one. `auto [r, c] = q.front()` takes it apart again.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| **all** the 2s join before the loop | all the waves start at the same time | the minutes would be too large |
| `fresh` | tells us when we're done, and if something is left | we couldn't return −1 |
| `fresh > 0` in the loop | stops after the last infection | one minute too many, see below |
| `waiting = q.size()` before the `for` | separates the minutes | new oranges would infect others in the same minute |
| `grid[nr][nc] = 2` when it joins | nobody can infect it a second time | it would join twice, and `fresh` would get too small |

> [!NOTE]
> Why one minute too many? The last orange that became rotten is still in the queue. Without `fresh > 0`, there'd be one more round for it. It would infect nobody, but `minutes` would go up.

### Dry run

```diagram
title: The queue, minute by minute
step: Start: both rotten oranges wait
array row 0: 2, 1, 1, 1 | on: 0
array row 1: 0, 0, 0, 1
array row 2: 1, 1, 1, 2 | on: 3
queue q: (0 0), (2 3)
vars: minutes = 0, fresh = 7
arrow: (0, 0) infects (0, 1). Then (2, 3) infects (1, 3) and (2, 2)
step: After minute 1
array row 0: 2, 2, 1, 1 | off: 0 | on: 1
array row 1: 0, 0, 0, 2 | on: 3
array row 2: 1, 1, 2, 2 | off: 3 | on: 2
queue q: (0 1), (1 3), (2 2)
vars: minutes = 1, fresh = 4
arrow: (0, 1) infects (0, 2). (1, 3) infects (0, 3). (2, 2) infects (2, 1)
step: After minute 2
array row 0: 2, 2, 2, 2 | off: 0, 1 | on: 2, 3
array row 1: 0, 0, 0, 2 | off: 3
array row 2: 1, 2, 2, 2 | off: 2, 3 | on: 1
queue q: (0 2), (0 3), (2 1)
vars: minutes = 2, fresh = 1
arrow: (0, 2) and (0, 3) find nobody. (2, 1) infects (2, 0)
step: After minute 3
array row 0: 2, 2, 2, 2 | off: 0, 1, 2, 3
array row 1: 0, 0, 0, 2 | off: 3
array row 2: 2, 2, 2, 2 | off: 1, 2, 3 | on: 0
queue q: (2 0)
vars: minutes = 3, fresh = 0
text: No fresh orange is left, so the loop ends. Return 3.
```

Every orange that leaves the queue:

| Minute | Out of the queue | Newly infected | fresh |
| --- | --- | --- | --- |
| 1 | (0, 0) | (0, 1) | 6 |
| 1 | (2, 3) | (1, 3), (2, 2) | 4 |
| 2 | (0, 1) | (0, 2) | 3 |
| 2 | (1, 3) | (0, 3) | 2 |
| 2 | (2, 2) | (2, 1) | 1 |
| 3 | (0, 2) | – | 1 |
| 3 | (0, 3) | – | 1 |
| 3 | (2, 1) | (2, 0) | **0** |

And every step. In the queue, `"23"` means row 2 and column 3:

```trace
title: Rotting Oranges
lang: cpp
while (!q.empty() && fresh > 0) {
    minutes++;
    int waiting = q.size();
    for (int k = 0; k < waiting; k++) {
        auto [r, c] = q.front(); q.pop();
        for (each fresh neighbour nr, nc) {
            grid[nr][nc] = 2;
            fresh--;
            q.push({nr, nc});
        }
    }
}
return fresh == 0 ? minutes : -1;
===
1 | row0=[2,1,1,1] row1=[0,0,0,1] row2=[1,1,1,2] q=["00","23"] fresh=7 minutes=0 | Both rotten oranges are waiting. 7 are fresh.
3 | minutes=1 waiting=2 | Minute 1 begins. 2 oranges belong to it.
5 | k=0 r=0 c=0 q=["23"] | Take out (0, 0).
9 | row0=[2,2,1,1] fresh=6 q=["23","01"] | Its right neighbour is fresh: infect it. It waits for the next minute.
5 | k=1 r=2 c=3 q=["01"] | Take out (2, 3).
9 | row1=[0,0,0,2] fresh=5 q=["01","13"] | The one above is fresh: infect it.
9 | row2=[1,1,2,2] fresh=4 q=["01","13","22"] | The one on the left is fresh, too.
3 | minutes=2 waiting=3 | Minute 1 is over. 3 oranges belong to minute 2.
5 | k=0 r=0 c=1 q=["13","22"] | Take out (0, 1).
9 | row0=[2,2,2,1] fresh=3 q=["13","22","02"] | Infect (0, 2).
5 | k=1 r=1 c=3 q=["22","02"] | Take out (1, 3).
9 | row0=[2,2,2,2] fresh=2 q=["22","02","03"] | Infect (0, 3) above.
5 | k=2 r=2 c=2 q=["02","03"] | Take out (2, 2).
9 | row2=[1,2,2,2] fresh=1 q=["02","03","21"] | Infect (2, 1).
3 | minutes=3 waiting=3 | Minute 3 begins.
5 | k=0 r=0 c=2 q=["03","21"] | Take out (0, 2). It has no fresh neighbour.
5 | k=1 r=0 c=3 q=["21"] | Take out (0, 3). It has none either.
5 | k=2 r=2 c=1 q=[] | Take out (2, 1).
9 | row2=[2,2,2,2] fresh=0 q=["20"] | Infect (2, 0). That was the last fresh one.
1 | | fresh is 0: the loop ends, although (2, 0) is still waiting.
13 | | Everything is rotten: return 3.
```

### Why does it work?

- **After minute t, exactly the oranges that are at most t steps away from a rotten one are rotten.** At the start, that's true for t = 0. And in each minute, the wave goes exactly one step further.
- **The queue only holds the newest ones.** Older ones have already infected all their neighbours.
- **−1 is right.** If the queue is empty, nobody can infect anybody any more. Fresh oranges that are left have no connection to a rotten one.

### Time and space

Let m be the number of rows, and n the number of columns.

**Time: O(m · n).** The first loop looks at every cell once. After that, every orange joins the queue at most once, and looks at 4 neighbours.

**Space: O(m · n)** for the queue. If all the oranges are rotten at the start, all of them are in there.

## Edge cases

### No fresh orange

`[[0, 2]]`: `fresh` is 0 from the beginning, so the loop doesn't start. The output is 0. The same for `[[0]]`.

### No rotten orange

`[[1, 1]]`: the queue is empty, so the loop doesn't start. But `fresh` is 2, so the output is −1.

### Only touching at a corner

```diagram
title: Diagonal doesn't count
array row 0: 2, 0 | on: 0
array row 1: 0, 1 | hit: 1
text: The fresh orange has only empty cells above and to the left. The output is −1.
```

## Common mistakes

> [!MISTAKE]
> **Using DFS.** It follows one way to its end first. Then an orange can be reached over a long detour, although another rotten one is right beside it. The minutes would be wrong.

> [!MISTAKE]
> **Running one BFS after the other, one for each rotten orange.** They all rot at the same time. So all of them have to be in the queue before the first minute.

> [!MISTAKE]
> **Writing `k < q.size()` in the loop.** The queue grows while we're working. The new oranges would be handled in the same minute.

> [!MISTAKE]
> **Counting one minute too many.** The last round, which infects nobody, mustn't count. We avoid it with `fresh > 0`.

> [!MISTAKE]
> **Forgetting −1.** When the queue is empty, check if something fresh is left.

## In an interview

### How to recognise it

- Something **spreads** step by step: rot, fire, water, a virus.
- "After how many steps is everything reached?", with several starts at the same time.

### What to say

1. "All rotten oranges start at the same time, so I put all of them into the queue first."
2. "Then I do BFS in rounds. One round is one minute."
3. "I count the fresh oranges, so I know when to stop, and whether some can't be reached."
4. "Every cell joins the queue at most once, so it's O(m · n)."

### Questions they may ask next

**"Why not DFS?"** We need the smallest number of steps to each orange. BFS reaches every cell on a shortest way first. DFS doesn't.

**"How would you get the minute for every single orange?"** Write the number into a second table when the orange joins the queue: the minute of the one that infects it, plus 1.

**"What if the input mustn't be changed?"** Work on a copy. Our C++ function gets one, because `grid` has no `&` there. In Java and Python, copy the rows first.

**"What if some oranges infect others more slowly?"** Then the steps have different lengths, and plain BFS isn't enough. Use Dijkstra's algorithm with a heap.

### Similar problems

| Problem | What it shares |
| --- | --- |
| 01 Matrix | BFS from all the 0s at once, with a distance for every cell |
| Walls and Gates | BFS from all the gates at once |
| Binary Tree Level Order Traversal | BFS in rounds, with the size of the queue |
| Number of Islands | the same neighbours, but without minutes |

## Check yourself

```quiz
What's in the queue before the first minute?
- The first rotten orange
+ All the rotten oranges
- All the fresh oranges
> They all start to infect others at the same time.
```

```quiz
What's the output for [[2, 1, 1, 1, 2]]?
+ 2
- 3
- 4
> Both ends infect their neighbour in minute 1. The middle follows in minute 2.
```

```quiz
Why do we store q.size() before the inner loop?
- It's faster
+ So that the new oranges only infect others in the next minute
- So that the queue never gets empty
> The stored number is the size of the current round.
```

```quiz
The queue is empty, and fresh is 2. What do we return?
- The minutes
- 0
+ −1
> These two oranges can't be reached by any rotten one.
```

```quiz
What's the output if there's no orange at all?
+ 0
- −1
- 1
> No fresh orange is left, and that's already true after 0 minutes.
```
