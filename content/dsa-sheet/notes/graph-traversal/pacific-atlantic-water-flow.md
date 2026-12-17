## Understand the problem

You get a map of an island as a grid. Each number is the **height** of a cell. There are two oceans around it:

- the **Pacific** touches the **top** and the **left** edge
- the **Atlantic** touches the **bottom** and the **right** edge

It rains everywhere. From a cell, the water flows to a neighbour (up, down, left, right) if the neighbour is **lower or equally high**. From a cell at the edge, it flows into the ocean there.

From which cells can the water reach **both** oceans?

**Input:** `heights`, the rows of the map.

**Output:** a list of all these cells, each one as `[row, column]`. The order doesn't matter.

### Example 1

```diagram
title: The Pacific is above and on the left, the Atlantic is below and on the right
array row 0: 1, 2, 5 | on: 2
array row 1: 3, 6, 2 | on: 1
array row 2: 5, 2, 1 | on: 0
text: The output has the three green cells: **[[0, 2], [1, 1], [2, 0]]**.
```

Let's check the 6 in the middle:

```diagram
title: Two ways down from the 6
graph water: Pacific 0 0, 2 1.6 0, 6 3 0, 2 4.4 0, Atlantic 6.2 0 | edges: 2>1, 1>0, 2>3, 3>4 | on: 2 | hit: 0, 4
text: To the left in the picture: up to the 2 in row 0, and from there over the top edge into the Pacific. To the right: to the 2 in column 2, and over the right edge into the Atlantic. So the 6 reaches both.
```

The 5 in the corner (0, 2) touches both oceans itself: the top edge and the right edge. The same goes for (2, 0).

And why isn't the 3 in the output? It's at the left edge, so it reaches the Pacific. But its neighbours are 1, 6 and 5. The water can only go to the 1, and from there only into the Pacific.

### Example 2

```diagram
title: heights = [[4, 1, 7]]
array row 0: 4, 1, 7 | on: 0, 1, 2
text: With only one row, every cell is at the top **and** at the bottom edge. So all of them are in the output: [[0, 0], [0, 1], [0, 2]].
```

### Special inputs to keep in mind

- **One row or one column:** every cell touches both oceans.
- **All heights are equal:** water flows between equal heights, so every cell is in the output.
- **A hole:** a low cell with higher neighbours. Its water can't get out.

## What you need to know first

### Depth-first search (DFS) in a grid

A function visits a cell, marks it, and calls itself for the 4 neighbours. It goes back if a cell is outside, already marked, or not allowed. This way, it visits everything that can be reached from the start. [Flood Fill](/courses/data-structures-and-algorithms/graph-traversal/flood-fill) shows this in detail.

### Several starts with the same marks

You can start a DFS from many cells, one after the other, with the **same** table of marks. At the end, the table shows everything that can be reached from **at least one** of the starts. And no cell is visited twice.

### Walking backwards

If there's a way from A down to B, then you can walk the same way from B up to A:

```diagram
title: The same way in both directions
step: The water flows down, or stays level
graph flow: 6 0 0, 4 1.4 0, 4 2.8 0, 1 4.2 0, sea 5.7 0 | edges: 0>1, 1>2, 2>3, 3>4 | on: 0 | hit: 4
arrow: turn all the arrows around
step: We climb from the sea, up or level
graph climb: 6 0 0, 4 1.4 0, 4 2.8 0, 1 4.2 0, sea 5.7 0 | edges: 4>3, 3>2, 2>1, 1>0 | on: 4 | hit: 0
text: Forwards, the next cell has to be lower or equal. Backwards, it has to be **higher or equal**.
```

## The solution: climb up from each ocean

### A first idea, and why it's slow

For every cell, we could let the water flow, and see whether it gets to both oceans. That's right. But each of the m · n cells needs its own search, and one search can visit the whole map. That's O((m · n)²). On a map with 200 · 200 = 40000 cells, it can be more than a billion steps.

### The intuition

We ask the question the other way round. Not "where does the water of this cell go?", but "**which cells can send water to this ocean?**"

1. Start at all the cells at the edge of the Pacific, and climb up. Mark everything you reach.
2. Do the same from the Atlantic, with a second table.
3. A cell with **both** marks can send its water to both oceans.

These are only 2 searches instead of m · n.

### The steps

1. Create two tables, `pacific` and `atlantic`. Nothing is marked.
2. For every cell in the first row and in the first column, start `climb` with the table `pacific`.
3. For every cell in the last row and in the last column, start `climb` with the table `atlantic`.
4. `climb(r, c, last)`: go back if the cell is outside, already marked, or **lower** than `last`, the cell we're coming from.
5. Otherwise, mark it, and climb on to the 4 neighbours.
6. Collect all the cells that are marked in both tables.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

using Grid = vector<vector<int>>;
using Marks = vector<vector<bool>>;

void climb(const Grid& heights, int r, int c, int last, Marks& reached) {
    if (r < 0 || r == (int)heights.size()) return;       // outside
    if (c < 0 || c == (int)heights[0].size()) return;    // outside
    if (reached[r][c]) return;                   // already marked
    if (heights[r][c] < last) return;            // we only climb up, or level
    reached[r][c] = true;
    int here = heights[r][c];
    climb(heights, r + 1, c, here, reached);     // down
    climb(heights, r - 1, c, here, reached);     // up
    climb(heights, r, c + 1, here, reached);     // right
    climb(heights, r, c - 1, here, reached);     // left
}

Grid pacificAtlantic(const Grid& heights) {
    int rows = heights.size(), cols = heights[0].size();
    Marks pacific(rows, vector<bool>(cols, false));
    Marks atlantic(rows, vector<bool>(cols, false));
    for (int c = 0; c < cols; c++) {
        climb(heights, 0, c, 0, pacific);            // the top edge
        climb(heights, rows - 1, c, 0, atlantic);    // the bottom edge
    }
    for (int r = 0; r < rows; r++) {
        climb(heights, r, 0, 0, pacific);            // the left edge
        climb(heights, r, cols - 1, 0, atlantic);    // the right edge
    }
    Grid result;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (pacific[r][c] && atlantic[r][c]) result.push_back({r, c});
        }
    }
    return result;
}

int main() {
    Grid heights = {{1, 2, 5}, {3, 6, 2}, {5, 2, 1}};
    for (const vector<int>& cell : pacificAtlantic(heights)) {
        cout << "[" << cell[0] << ", " << cell[1] << "] ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static void climb(int[][] heights, int r, int c, int last,
                      boolean[][] reached) {
        if (r < 0 || r == heights.length) return;        // outside
        if (c < 0 || c == heights[0].length) return;     // outside
        if (reached[r][c]) return;                   // already marked
        if (heights[r][c] < last) return;            // we only climb up, or level
        reached[r][c] = true;
        int here = heights[r][c];
        climb(heights, r + 1, c, here, reached);     // down
        climb(heights, r - 1, c, here, reached);     // up
        climb(heights, r, c + 1, here, reached);     // right
        climb(heights, r, c - 1, here, reached);     // left
    }

    static List<List<Integer>> pacificAtlantic(int[][] heights) {
        int rows = heights.length, cols = heights[0].length;
        boolean[][] pacific = new boolean[rows][cols];
        boolean[][] atlantic = new boolean[rows][cols];
        for (int c = 0; c < cols; c++) {
            climb(heights, 0, c, 0, pacific);            // the top edge
            climb(heights, rows - 1, c, 0, atlantic);    // the bottom edge
        }
        for (int r = 0; r < rows; r++) {
            climb(heights, r, 0, 0, pacific);            // the left edge
            climb(heights, r, cols - 1, 0, atlantic);    // the right edge
        }
        List<List<Integer>> result = new ArrayList<>();
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (pacific[r][c] && atlantic[r][c]) result.add(List.of(r, c));
            }
        }
        return result;
    }

    public static void main(String[] args) {
        int[][] heights = {{1, 2, 5}, {3, 6, 2}, {5, 2, 1}};
        for (List<Integer> cell : pacificAtlantic(heights)) {
            System.out.print(cell + " ");
        }
        System.out.println();
    }
}
--- Python



def climb(heights, r, c, last, reached):
    if r < 0 or r == len(heights):               # outside
        return
    if c < 0 or c == len(heights[0]):            # outside
        return
    if reached[r][c]:                            # already marked
        return
    if heights[r][c] < last:                     # we only climb up, or level
        return
    reached[r][c] = True
    here = heights[r][c]
    climb(heights, r + 1, c, here, reached)      # down
    climb(heights, r - 1, c, here, reached)      # up
    climb(heights, r, c + 1, here, reached)      # right
    climb(heights, r, c - 1, here, reached)      # left


def pacific_atlantic(heights):
    rows, cols = len(heights), len(heights[0])
    pacific = [[False] * cols for _ in range(rows)]
    atlantic = [[False] * cols for _ in range(rows)]
    for c in range(cols):
        climb(heights, 0, c, 0, pacific)             # the top edge
        climb(heights, rows - 1, c, 0, atlantic)     # the bottom edge
    for r in range(rows):
        climb(heights, r, 0, 0, pacific)             # the left edge
        climb(heights, r, cols - 1, 0, atlantic)     # the right edge
    result = []
    for r in range(rows):
        for c in range(cols):
            if pacific[r][c] and atlantic[r][c]:
                result.append([r, c])
    return result


heights = [[1, 2, 5], [3, 6, 2], [5, 2, 1]]
print(*pacific_atlantic(heights))
```

It prints `[0, 2] [1, 1] [2, 0]`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `heights[r][c] < last` | backwards, the next cell must be higher or equal | we'd mark cells whose water can't come down here |
| `last = 0` at the edge | from the sea, we can step onto every height, because no height is below 0 | – |
| `reached[r][c]` | no cell is visited twice | two equal heights would call each other forever |
| **two** tables | each ocean has its own marks | we wouldn't know which ocean a mark belongs to |
| `pacific && atlantic` | both marks are needed | we'd collect cells with only one ocean |

### Dry run

First, the Pacific. The first start, (0, 0) with the height 1, already reaches a lot:

| Cell | Height | Coming from | What happens |
| --- | --- | --- | --- |
| (0, 0) | 1 | the sea | mark |
| (1, 0) | 3 | 1, going down | 3 ≥ 1: mark |
| (2, 0) | 5 | 3, going down | 5 ≥ 3: mark |
| (2, 1) | 2 | 5, going right | 2 < 5: go back |
| (1, 1) | 6 | 3, going right | 6 ≥ 3: mark |
| (2, 1), (0, 1), (1, 2) | 2 | 6 | 2 < 6: go back, three times |
| (0, 1) | 2 | 1, going right | 2 ≥ 1: mark |
| (0, 2) | 5 | 2, going right | 5 ≥ 2: mark |
| (1, 2) | 2 | 5, going down | 2 < 5: go back |

The other calls find cells that are outside or marked already. That's also true for the other starts at the top and on the left.

Now both tables together:

```diagram
title: Green means marked
step: 1. Pacific: from the top and from the left
array row 0: 1, 2, 5 | hit: 0, 1, 2
array row 1: 3, 6, 2 | hit: 0, 1
array row 2: 5, 2, 1 | hit: 0
arrow: a second search, with its own table
step: 2. Atlantic: from the bottom and from the right
array row 0: 1, 2, 5 | hit: 2
array row 1: 3, 6, 2 | hit: 1, 2
array row 2: 5, 2, 1 | hit: 0, 1, 2
arrow: which cells are green in both pictures?
step: 3. The output
array row 0: 1, 2, 5 | on: 2 | off: 0, 1
array row 1: 3, 6, 2 | on: 1 | off: 0, 2
array row 2: 5, 2, 1 | on: 0 | off: 1, 2
```

And the Atlantic, step by step. In the memory, `a0` to `a2` are the rows of the table `atlantic`, and 1 means marked. The heights are 1 2 5, then 3 6 2, then 5 2 1:

```trace
title: Climbing up from the Atlantic
lang: cpp
frame: pacificAtlantic
void climb(int r, int c, int last) {
    if (outside(r, c) || reached[r][c]) return;
    if (heights[r][c] < last) return;
    reached[r][c] = true;
    int here = heights[r][c];
    climb(r + 1, c, here);
    climb(r - 1, c, here);
    climb(r, c + 1, here);
    climb(r, c - 1, here);
}
===
1 | a0=[0,0,0] a1=[0,0,0] a2=[0,0,0] | Nothing is marked. We begin with the bottom edge.
1 | call:"climb(2, 0)" r=2 c=0 last=0 | The first start.
5 | here=5 ^a2=[1,0,0] | Mark it. Its height is 5.
7 | | Up is a 3, and that's lower than 5. Go back.
8 | | Right is a 2, also lower.
10 | ret | Nothing more to find from here.
1 | call:"climb(2, 1)" r=2 c=1 last=0 | The next start at the bottom.
5 | here=2 ^a2=[1,1,0] | Mark it. Its height is 2.
1 | call:"climb(1, 1)" r=1 c=1 last=2 | Up is the 6.
5 | here=6 ^a1=[0,1,0] | 6 is higher than 2: mark it.
9 | | All the neighbours of the 6 are lower, or marked already.
10 | ret | Back to (2, 1).
8 | | Right is a 1, lower than 2. Left is marked.
10 | ret | This start is done.
1 | call:"climb(2, 2)" r=2 c=2 last=0 | The last start at the bottom.
5 | here=1 ^a2=[1,1,1] | Mark it. Its height is 1.
1 | call:"climb(1, 2)" r=1 c=2 last=1 | Up is a 2.
5 | here=2 ^a1=[0,1,1] | 2 is higher than 1: mark it.
1 | call:"climb(0, 2)" r=0 c=2 last=2 | Up is a 5.
5 | here=5 ^a0=[0,0,1] | 5 is higher than 2: mark it.
9 | | Left is a 2, lower than 5.
10 | ret | Back to (1, 2).
9 | | Left is the 6. It's marked already.
10 | ret | Back to (2, 2).
10 | ret | The bottom edge is done.
2 | | The starts at the right edge, (0, 2), (1, 2) and (2, 2), are all marked already. So they return at once.
```

### Why does it work?

- **Every marked cell can send its water to this ocean.** We came there from the sea, only going up or level. In the other direction, that's a way down or level into the sea.
- **Every cell that can send its water there gets marked.** Take its way to the sea, and turn it around. It starts at the edge, and it only goes up or level. The DFS follows it.
- **Both marks** together mean: there's a way to each of the two oceans. These can be two different ways.

### Time and space

Let m be the number of rows, and n the number of columns.

**Time: O(m · n).** Each of the two searches marks a cell at most once, and a marked cell makes 4 calls. On top of that, there's one call for each cell at the edge. The last loop looks at every cell once.

**Space: O(m · n)** for the two tables and the open calls.

## Edge cases

### All heights are equal

`[[3, 3], [3, 3]]`: we can climb "level" everywhere. So both searches mark everything, and all the 4 cells are in the output. Without `reached`, two cells would call each other forever here.

### A hole

```diagram
title: The 1 in the middle
array row 0: 9, 9, 9 | on: 0, 1, 2
array row 1: 9, 1, 9 | on: 0, 2 | off: 1
array row 2: 9, 9, 9 | on: 0, 1, 2
text: All its neighbours are higher, so its water stays there. From the sea, we get to the 9s, but we mustn't step down to the 1. All the cells are in the output, except for the middle.
```

### One cell

`[[7]]`: it touches both oceans. The output is `[[0, 0]]`.

## Common mistakes

> [!MISTAKE]
> **Keeping the rule "lower or equal" when going backwards.** From the sea, the next cell has to be **higher** or equal.

> [!MISTAKE]
> **Using `<=` in the check `heights[r][c] < last`.** Then equal heights would be blocked. But water does flow between equal heights.

> [!MISTAKE]
> **Using only one table for both oceans.** The second search would stop at the marks of the first one.

> [!MISTAKE]
> **Starting only at one edge for each ocean.** The Pacific has the top **and** the left edge, and the Atlantic has the bottom **and** the right one.

> [!MISTAKE]
> **Looking for one way that touches both oceans.** The water can split, and go two different ways.

## In an interview

### How to recognise it

- "From which cells can you reach the edge, or a goal?" Many starts, few goals: search **backwards** from the goals.
- Two conditions at the same time: one search for each, and then compare the marks.

### What to say

1. "Starting from every cell would be O((m · n)²). So I turn it around, and start at the oceans."
2. "Backwards, I only go to cells that are higher or equal."
3. "I do this once for the Pacific and once for the Atlantic, with separate tables."
4. "The output has the cells that are marked in both. It's O(m · n)."

### Questions they may ask next

**"Can you use BFS?"** Yes. Put all the cells at the edges of one ocean into a queue, and spread from there, with the same rule. That's a BFS with several starts. It also avoids very deep recursion on a large map.

**"What if there are more oceans?"** One table for each ocean. Or one number per cell, with one bit for each ocean.

**"What if water also flows diagonally?"** Then there are 8 neighbours instead of 4. The rest stays the same.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Surrounded Regions | also searches from the edge to the inside |
| Number of Enclaves | which land cells can't reach the edge? |
| Rotting Oranges | also has many starts at once |
| Flood Fill | the same DFS, from one start |

## Check yourself

```quiz
We climb from the sea, and stand on a cell with the height 4. Which neighbours may we visit?
- The ones with at most 4
+ The ones with at least 4
- Only the ones with exactly 5
> Their water can flow down to us, or level.
```

```quiz
Why is it faster to start at the oceans?
+ There are only 2 searches instead of one for each cell
- Water flows faster downwards
- The edges have fewer neighbours
> All the starts of one ocean share their marks, so each cell is visited once for each ocean.
```

```quiz
The cell in the corner at the top right is (0, n − 1). Which oceans does it touch?
- Only the Pacific
- None
+ Both of them
> The top edge belongs to the Pacific, and the right edge to the Atlantic.
```

```quiz
What's the output for [[5, 5]]?
+ Both cells
- No cell
- Only the first cell
> With only one row, every cell touches the top and the bottom edge.
```

```quiz
What happens if we use one table for both searches?
- It's the same, but with less memory
+ We can't tell which ocean reached a cell
- Every cell gets marked twice
> And the second search would stop at all the marks of the first one.
```
