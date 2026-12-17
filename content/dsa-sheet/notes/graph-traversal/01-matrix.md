## Understand the problem

You get a grid with zeros and ones. For **every** cell, find the distance to the **nearest 0**.

The distance is the number of steps. One step goes up, down, left or right, not diagonally. You may walk over ones and zeros.

**Input:** `mat`, the rows of the grid. There's at least one 0 in it.

**Output:** a grid of the same size, with the distance of each cell.

### Example 1

```diagram
title: Every cell gets its distance
step: the input
array row 0: 0, 0, 1 | on: 0, 1
array row 1: 1, 1, 1
array row 2: 1, 1, 1
arrow: how many steps is it to the nearest 0?
step: the output
array row 0: 0, 0, 1 | on: 0, 1
array row 1: 1, 1, 2
array row 2: 2, 2, 3 | hit: 2
text: A cell with a 0 has the distance 0. The corner at the bottom right needs 3 steps: for example left, up, up.
```

### Example 2

```diagram
title: The nearest 0 counts
step: the input
array row 0: 0, 1, 1, 1, 0 | on: 0, 4
arrow: the zeros are on both sides
step: the output
array row 0: 0, 1, 2, 1, 0 | on: 0, 4
text: The cell with index 3 is 3 steps away from the 0 on the left, but only 1 step from the 0 on the right. So its distance is 1.
```

### Special inputs to keep in mind

- **Only zeros:** every distance is 0.
- **Only a single 0:** all the cells measure their distance to it.
- **One row or one column:** there are only two directions, but the program is the same.

## What you need to know first

### Breadth-first search (BFS) measures distances

**BFS** starts at a cell, and spreads like a wave. First, it visits all the cells with the distance 1, then all the ones with the distance 2, and so on. So when it comes to a cell **for the first time**, it has come on a shortest way.

```diagram
title: BFS from the 0 on the left
array steps: 0, 1, 2, 3 | on: 0 | at: wave=1
text: The wave gets to index 1 after 1 step, and to index 2 after 2 steps. Each new cell is one step further away than the cell that discovers it.
```

BFS uses a **queue**: new cells join at the back, and the next one leaves at the front. So the cells leave in the same order in which they've joined: the near ones first.

| Operation | C++ | Java | Python |
| --- | --- | --- | --- |
| join at the back | `q.push(x)` | `q.add(x)` | `q.append(x)` |
| leave at the front | `q.front()`, then `q.pop()` | `q.poll()` | `q.popleft()` |

### The 4 directions as a table

`dr` says how the row changes, and `dc` how the column changes. Direction i leads from `(r, c)` to `(r + dr[i], c + dc[i])`.

```diagram
title: The same table as in Rotting Oranges
array dr: 1, -1, 0, 0 | under: down, up, right, left
array dc: 0, 0, 1, -1 | under: down, up, right, left
```

## The solution: BFS from all the zeros at once

### A first idea, and why it's slow

For every 1, we could start a BFS, and stop at the first 0. That's right. But if there's only one 0 in a corner, most of these searches walk over a large part of the grid. With m · n cells, that's O((m · n)²).

### The intuition

We turn the question around. The ones don't search for a 0. Instead, **all the zeros** send out a wave at the same time.

The first wave that gets to a cell comes from its nearest 0. So the cell's distance is known at once, and it never changes again. That's the idea of [Rotting Oranges](/courses/data-structures-and-algorithms/graph-traversal/rotting-oranges): there, the rotten oranges were the starts. Here, the zeros are.

```diagram
title: Two waves meet
array mat: 0, 1, 1, 1, 0 | on: 0, 4
array distance: 0, 1, 2, 1, 0 | on: 0, 4 | hit: 2
text: One wave comes from the left, and one from the right. They meet in the middle. No cell is visited twice.
```

We don't even need to count rounds. If a cell has the distance d, then it gives the distance d + 1 to all the neighbours that it discovers.

### The steps

1. Create a table `dist`, and fill it with −1. That means: not visited yet.
2. For every 0 in the grid: write the distance 0, and put the cell into the queue.
3. As long as the queue isn't empty: take out the front cell.
4. For each of its 4 neighbours that's inside and still has −1: its distance is the distance of our cell + 1. Put it into the queue.
5. Return `dist`.

### The code

```code
--- C++
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

vector<vector<int>> updateMatrix(const vector<vector<int>>& mat) {
    int rows = mat.size(), cols = mat[0].size();
    vector<vector<int>> dist(rows, vector<int>(cols, -1));  // -1: not visited
    queue<pair<int, int>> q;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (mat[r][c] == 0) {                // every 0 is a start
                dist[r][c] = 0;
                q.push({r, c});
            }
        }
    }
    int dr[] = {1, -1, 0, 0};                    // down, up, right, left
    int dc[] = {0, 0, 1, -1};
    while (!q.empty()) {
        auto [r, c] = q.front();
        q.pop();
        for (int i = 0; i < 4; i++) {
            int nr = r + dr[i], nc = c + dc[i];
            if (nr < 0 || nr == rows || nc < 0 || nc == cols) continue;
            if (dist[nr][nc] != -1) continue;    // already visited
            dist[nr][nc] = dist[r][c] + 1;       // one step further away
            q.push({nr, nc});
        }
    }
    return dist;
}

int main() {
    vector<vector<int>> mat = {{0, 0, 1}, {1, 1, 1}, {1, 1, 1}};
    for (const vector<int>& row : updateMatrix(mat)) {
        for (int value : row) cout << value << " ";
        cout << "\n";
    }
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Queue;

public class Main {
    static int[][] updateMatrix(int[][] mat) {
        int rows = mat.length, cols = mat[0].length;
        int[][] dist = new int[rows][cols];
        Queue<int[]> q = new ArrayDeque<>();
        for (int r = 0; r < rows; r++) {
            Arrays.fill(dist[r], -1);                // -1: not visited
            for (int c = 0; c < cols; c++) {
                if (mat[r][c] == 0) {                // every 0 is a start
                    dist[r][c] = 0;
                    q.add(new int[]{r, c});
                }
            }
        }
        int[] dr = {1, -1, 0, 0};                    // down, up, right, left
        int[] dc = {0, 0, 1, -1};
        while (!q.isEmpty()) {
            int[] cell = q.poll();
            int r = cell[0], c = cell[1];
            for (int i = 0; i < 4; i++) {
                int nr = r + dr[i], nc = c + dc[i];
                if (nr < 0 || nr == rows || nc < 0 || nc == cols) continue;
                if (dist[nr][nc] != -1) continue;    // already visited
                dist[nr][nc] = dist[r][c] + 1;       // one step further away
                q.add(new int[]{nr, nc});
            }
        }
        return dist;
    }

    public static void main(String[] args) {
        int[][] mat = {{0, 0, 1}, {1, 1, 1}, {1, 1, 1}};
        for (int[] row : updateMatrix(mat)) {
            for (int value : row) System.out.print(value + " ");
            System.out.println();
        }
    }
}
--- Python
from collections import deque


def update_matrix(mat):
    rows, cols = len(mat), len(mat[0])
    dist = [[-1] * cols for _ in range(rows)]    # -1: not visited
    q = deque()
    for r in range(rows):
        for c in range(cols):
            if mat[r][c] == 0:                   # every 0 is a start
                dist[r][c] = 0
                q.append((r, c))
    directions = [(1, 0), (-1, 0), (0, 1), (0, -1)]   # down, up, right, left
    while q:
        r, c = q.popleft()
        for dr, dc in directions:
            nr, nc = r + dr, c + dc
            if nr < 0 or nr == rows or nc < 0 or nc == cols:
                continue
            if dist[nr][nc] != -1:               # already visited
                continue
            dist[nr][nc] = dist[r][c] + 1        # one step further away
            q.append((nr, nc))
    return dist


mat = [[0, 0, 1], [1, 1, 1], [1, 1, 1]]
for row in update_matrix(mat):
    print(*row)
```

It prints the distances:

```text
0 0 1
1 1 2
2 2 3
```

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `dist` is filled with −1 | shows which cells weren't visited yet | with 0, they'd look like real zeros |
| **all** the zeros join before the loop | all the waves start together | a cell could get the distance to a 0 that isn't its nearest one |
| `dist[nr][nc] != -1` | the first wave wins | a later wave could write a larger number, and the loop would never end |
| `dist[r][c] + 1` | one step more than the cell we come from | – |
| `q.push({nr, nc})` | the new cell spreads the wave | only the direct neighbours of the zeros would get a number |

### Dry run

A dot means: still −1. The green cells have just got their number:

```diagram
title: The waves from both zeros
step: Start: both zeros wait in the queue
array row 0: 0, 0, · | on: 0, 1
array row 1: ·, ·, ·
array row 2: ·, ·, ·
queue q: (0 0), (0 1)
arrow: take out (0, 0) and (0, 1). They discover (1, 0), (1, 1) and (0, 2)
step: All the cells with the distance 1
array row 0: 0, 0, 1 | on: 2 | off: 0, 1
array row 1: 1, 1, · | on: 0, 1
array row 2: ·, ·, ·
queue q: (1 0), (1 1), (0 2)
arrow: take out these three. They discover (2, 0), (2, 1) and (1, 2)
step: All the cells with the distance 2
array row 0: 0, 0, 1 | off: 0, 1, 2
array row 1: 1, 1, 2 | on: 2 | off: 0, 1
array row 2: 2, 2, · | on: 0, 1
queue q: (2 0), (2 1), (1 2)
arrow: take out these three. (2, 1) discovers (2, 2)
step: The last cell has the distance 3
array row 0: 0, 0, 1 | off: 0, 1, 2
array row 1: 1, 1, 2 | off: 0, 1, 2
array row 2: 2, 2, 3 | on: 2 | off: 0, 1
queue q: (2 2)
arrow: take out (2, 2). All its neighbours have a number. The queue is empty
```

Every cell that leaves the queue:

| Out of the queue | Its distance | Discovers | Their distance |
| --- | --- | --- | --- |
| (0, 0) | 0 | (1, 0) | 1 |
| (0, 1) | 0 | (1, 1), (0, 2) | 1 |
| (1, 0) | 1 | (2, 0) | 2 |
| (1, 1) | 1 | (2, 1), (1, 2) | 2 |
| (0, 2) | 1 | – | |
| (2, 0) | 2 | – | |
| (2, 1) | 2 | (2, 2) | 3 |
| (1, 2) | 2 | – | |
| (2, 2) | 3 | – | |

Look at the second column: the distances never go down. That's why the first visit is always a shortest way.

And every step. `d0` to `d2` are the rows of `dist`, and in the queue, `"12"` means row 1 and column 2:

```trace
title: 01 Matrix
lang: cpp
while (!q.empty()) {
    auto [r, c] = q.front();
    q.pop();
    for (each neighbour nr, nc) {
        if (dist[nr][nc] != -1) continue;
        dist[nr][nc] = dist[r][c] + 1;
        q.push({nr, nc});
    }
}
return dist;
===
1 | d0=[0,0,-1] d1=[-1,-1,-1] d2=[-1,-1,-1] q=["00","01"] | Both zeros have the distance 0, and they're waiting.
3 | r=0 c=0 q=["01"] | Take out (0, 0).
7 | d1=[1,-1,-1] q=["01","10"] | Down is new: 0 + 1 = 1.
5 | | Right is the other 0. It has a number already: skip it.
3 | r=0 c=1 q=["10"] | Take out (0, 1).
7 | d1=[1,1,-1] q=["10","11"] | Down is new: 1.
7 | d0=[0,0,1] q=["10","11","02"] | Right is new: 1.
3 | r=1 c=0 q=["11","02"] | Take out (1, 0). Its distance is 1.
7 | d2=[2,-1,-1] q=["11","02","20"] | Down is new: 1 + 1 = 2.
3 | r=1 c=1 q=["02","20"] | Take out (1, 1).
7 | d2=[2,2,-1] q=["02","20","21"] | Down is new: 2.
7 | d1=[1,1,2] q=["02","20","21","12"] | Right is new: 2.
3 | r=0 c=2 q=["20","21","12"] | Take out (0, 2). The cell below has its 2 already, and nothing else is new.
3 | r=2 c=0 q=["21","12"] | Take out (2, 0). Nothing is new.
3 | r=2 c=1 q=["12"] | Take out (2, 1). Its distance is 2.
7 | d2=[2,2,3] q=["12","22"] | Right is new: 2 + 1 = 3.
3 | r=1 c=2 q=["22"] | Take out (1, 2). Nothing is new.
3 | r=2 c=2 q=[] | Take out (2, 2). Nothing is new.
10 | | The queue is empty: return the distances.
```

### Why does it work?

- **The near cells come first.** At the start, the queue only holds cells with the distance 0. They add cells with the distance 1 at the back. When all the zeros are out, these add the cells with the distance 2, and so on.
- **So the first visit is a shortest way.** If there were a shorter way to a cell, then a cell nearer to a 0 would have discovered it before.
- **Every cell gets a number.** There's at least one 0, and from there, you can walk to every cell of the grid.

> [!TIP]
> You can imagine one extra node that's connected with all the zeros. Then it's a normal BFS from this single node, only that all the distances are 1 larger.

### Time and space

Let m be the number of rows, and n the number of columns.

**Time: O(m · n).** Every cell joins the queue exactly once, and looks at 4 neighbours.

**Space: O(m · n)** for the queue. The table `dist` is the output.

## Edge cases

### Only zeros

`[[0, 0], [0, 0]]`: all the cells join the queue at the start. None of them discovers anything, so all the distances stay 0.

### A single 0

```diagram
title: The 0 is in a corner
array row 0: 3, 2, 1
array row 1: 2, 1, 0 | on: 2
text: These are the distances. There's only one wave, so it's a normal BFS.
```

### No 0 at all

The question promises that there's at least one 0. Without it, the queue would be empty, and we'd return a table full of −1.

## Common mistakes

> [!MISTAKE]
> **Starting a BFS from every 1.** It's right, but too slow for large grids.

> [!MISTAKE]
> **Running one BFS after the other for each 0, with the same marks.** The first 0 would give its distance to all the cells, although other zeros may be nearer.

> [!MISTAKE]
> **Using DFS.** It may come to a cell on a detour first. Then the number is too large.

> [!MISTAKE]
> **Filling `dist` with 0.** Then nobody knows which cells are visited. Use −1.

> [!MISTAKE]
> **Setting the distance only when a cell leaves the queue.** Then a cell can join several times. Set it when the cell **joins**.

## In an interview

### How to recognise it

- "The distance to the **nearest** …", and it's asked for **every** cell.
- All the steps have the same length: BFS. Several goals: put all of them into the queue at the start.

### What to say

1. "Instead of searching from every 1, I start one BFS from all the zeros at once."
2. "The first time a cell is reached, it's from its nearest 0."
3. "Its distance is the distance of the cell that discovers it, plus 1."
4. "Every cell joins the queue once, so it's O(m · n)."

### Questions they may ask next

**"Can you do it without a queue?"** Yes, with two passes over the grid. A shortest way to a 0 can be put together from steps up and left, and steps down and right. First, go from the top left to the bottom right: each cell takes the smaller one of its upper and its left neighbour, plus 1. Then go back from the bottom right: compare with the lower and the right neighbour. That's also O(m · n), with no extra memory beside the output.

**"What if diagonal steps are allowed?"** Then there are 8 directions. The BFS stays the same.

**"What if we want to know which 0 is the nearest?"** Store the cell of the 0, too. Every discovered cell takes it over from the cell that discovers it.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Rotting Oranges | also starts from many cells, and asks for the largest distance |
| Walls and Gates | distance to the nearest gate, with walls between |
| As Far from Land as Possible | BFS from all the land cells |
| Shortest Path in Binary Matrix | BFS for one start and one goal |

## Check yourself

```quiz
Which cells are in the queue before the loop?
+ All the cells with a 0
- All the cells with a 1
- Only the cell (0, 0)
> Every 0 is a start with the distance 0.
```

```quiz
What's the output for [[1, 1, 0, 1]]?
- [[1, 1, 0, 1]]
+ [[2, 1, 0, 1]]
- [[1, 2, 0, 1]]
> The first cell needs 2 steps to the 0.
```

```quiz
Why is the first visit of a cell the right one?
- The queue is sorted by the rows
- Every cell has only one neighbour
+ The cells leave the queue in the order of their distance
> So no shorter way can come later.
```

```quiz
A cell with the distance 4 discovers a new neighbour. What's the neighbour's distance?
- 3
- 4
+ 5
> One step more.
```

```quiz
What does −1 in dist mean?
+ The cell wasn't visited yet
- The cell has a 0
- The cell can't be reached
> It's our mark. At the end, no −1 is left.
```
