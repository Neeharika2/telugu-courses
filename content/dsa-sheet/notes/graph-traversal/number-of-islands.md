## Understand the problem

You get a map as a **grid**: rows and columns of cells. `1` means land, and `0` means water.

An **island** is a group of land cells that are connected by going **up, down, left or right**. Diagonal doesn't count. Around the map, there's only water. How many islands are there?

**Input:** `grid`, rows with the characters `'1'` and `'0'`.

**Output:** the number of islands.

### Example 1

```diagram
title: A map with 3 islands
array row 0: 1, 1, 0, 0 | hit: 0, 1
array row 1: 0, 1, 0, 1 | hit: 1 | on: 3
array row 2: 1, 0, 0, 1 | on: 0, 3
text: The first island has the cells (0, 0), (0, 1) and (1, 1). The second one is on the right: (1, 3) and (2, 3). The third one is the single cell (2, 0). It touches the first island only at a corner, so it's an island of its own. The output is **3**.
```

### Example 2

```diagram
title: One island with a lake
array row 0: 1, 1, 1 | hit: 0, 1, 2
array row 1: 1, 0, 1 | hit: 0, 2
array row 2: 1, 1, 1 | hit: 0, 1, 2
text: All the land cells are connected around the water in the middle. The output is **1**.
```

### Special inputs to keep in mind

- **Only water:** there are 0 islands.
- **Only land:** there's exactly 1 island.
- **Land cells like on a chess board:** they only touch at corners. So every cell is an island of its own.

## What you need to know first

### The map is a graph

A **graph** has nodes, and edges that connect them. Here, every land cell is a node, and two land cells have an edge if they're direct neighbours:

```diagram
title: The land cells of Example 1 as a graph
graph land: (0 0) 0 0, (0 1) 1.2 0, (1 1) 1.2 1, (1 3) 3 1, (2 3) 3 2, (2 0) 0 2 | edges: 0-1, 1-2, 3-4
text: Three groups, and no edge between them. Such a group is called a **connected component**. So the question is: how many connected components does this graph have?
```

### Depth-first search (DFS) in a grid

From one cell, **DFS** visits everything that's connected with it: a function steps onto a cell, marks it, and calls itself for the 4 neighbours. At water, at the edge of the map, and at marked cells, it goes back.

That's exactly what happens in [Flood Fill](/courses/data-structures-and-algorithms/graph-traversal/flood-fill). If DFS is new to you, read it first. It shows every call slowly.

## The solution: find an island, and sink it

### A first idea, and why it's wrong

Can we just count the land cells that have no land above and no land to the left? That would be the corner of an island at the top left.

```diagram
title: This island has two such corners
array row 0: 0, 0, 1 | on: 2
array row 1: 1, 1, 1 | on: 0 | hit: 1, 2
text: (0, 2) has nothing above and water to its left. But (1, 0) has water above and nothing to its left, too. We'd count 2, although it's one island.
```

An island can have any shape. So looking at single cells isn't enough. We have to walk over the whole island.

### The intuition

Go through the map, cell by cell. When we find a land cell, we've found a **new island**: count it. But its other cells will come later in the loop, and they mustn't be counted again.

So we visit the whole island at once, and **sink** it: every `1` becomes a `0`. After that, the loop finds only water there.

> [!IMPORTANT]
> Every island is found once, and then it's gone. So the number of times that we **start** a DFS is the number of islands.

### The steps

1. Set `count` to 0.
2. Go through all the cells. Is the cell a `1`? Add 1 to `count`, and call `sink` for it.
3. `sink(r, c)`: is the cell outside, or not a `1`? Go back.
4. Otherwise, write a `0` there, and call `sink` for all the 4 neighbours.
5. At the end, return `count`.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

using Grid = vector<vector<char>>;

void sink(Grid& grid, int r, int c) {
    if (r < 0 || r == (int)grid.size()) return;       // outside
    if (c < 0 || c == (int)grid[0].size()) return;    // outside
    if (grid[r][c] != '1') return;               // water, or sunk already
    grid[r][c] = '0';                            // sink it: that's the mark
    sink(grid, r + 1, c);                        // down
    sink(grid, r - 1, c);                        // up
    sink(grid, r, c + 1);                        // right
    sink(grid, r, c - 1);                        // left
}

int numIslands(Grid& grid) {
    int count = 0;
    for (int r = 0; r < (int)grid.size(); r++) {
        for (int c = 0; c < (int)grid[0].size(); c++) {
            if (grid[r][c] == '1') {             // a new island
                count++;
                sink(grid, r, c);                // remove all of it
            }
        }
    }
    return count;
}

int main() {
    Grid grid = {{'1', '1', '0', '0'},
                 {'0', '1', '0', '1'},
                 {'1', '0', '0', '1'}};
    cout << numIslands(grid) << "\n";
    return 0;
}
--- Java
public class Main {
    static void sink(char[][] grid, int r, int c) {
        if (r < 0 || r == grid.length) return;       // outside
        if (c < 0 || c == grid[0].length) return;    // outside
        if (grid[r][c] != '1') return;               // water, or sunk already
        grid[r][c] = '0';                            // sink it: that's the mark
        sink(grid, r + 1, c);                        // down
        sink(grid, r - 1, c);                        // up
        sink(grid, r, c + 1);                        // right
        sink(grid, r, c - 1);                        // left
    }

    static int numIslands(char[][] grid) {
        int count = 0;
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[0].length; c++) {
                if (grid[r][c] == '1') {             // a new island
                    count++;
                    sink(grid, r, c);                // remove all of it
                }
            }
        }
        return count;
    }

    public static void main(String[] args) {
        char[][] grid = {{'1', '1', '0', '0'},
                         {'0', '1', '0', '1'},
                         {'1', '0', '0', '1'}};
        System.out.println(numIslands(grid));
    }
}
--- Python



def sink(grid, r, c):
    if r < 0 or r == len(grid):                  # outside
        return
    if c < 0 or c == len(grid[0]):               # outside
        return
    if grid[r][c] != "1":                        # water, or sunk already
        return
    grid[r][c] = "0"                             # sink it: that's the mark
    sink(grid, r + 1, c)                         # down
    sink(grid, r - 1, c)                         # up
    sink(grid, r, c + 1)                         # right
    sink(grid, r, c - 1)                         # left


def num_islands(grid):
    count = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == "1":                # a new island
                count += 1
                sink(grid, r, c)                 # remove all of it
    return count


grid = [list("1100"), list("0101"), list("1001")]
print(num_islands(grid))
```

It prints `3`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| the two checks for "outside" | come before the cell is read | the program can crash at the edge |
| `grid[r][c] != '1'` | stops at water, and at cells that are already sunk | the calls would never end |
| `grid[r][c] = '0'` **before** the 4 calls | the neighbours see that this cell is done | two neighbours would call each other forever |
| `count++` in the loop, not in `sink` | one for each **start** | we'd count cells instead of islands |
| `sink(grid, r, c)` | removes the whole island | each land cell would be counted: 6 instead of 3 |

### Dry run

```diagram
title: One island after the other disappears
step: The loop starts at (0, 0). It's a 1: a new island
array row 0: 1, 1, 0, 0 | on: 0
array row 1: 0, 1, 0, 1
array row 2: 1, 0, 0, 1
vars: count = 1
arrow: sink(0, 0) walks to (0, 1), and from there to (1, 1)
step: The first island is gone
array row 0: 0, 0, 0, 0 | off: 0, 1
array row 1: 0, 0, 0, 1 | off: 1 | on: 3
array row 2: 1, 0, 0, 1
arrow: the loop goes on, over water, until (1, 3). It's a 1: a new island
vars: count = 2
arrow: sink(1, 3) walks to (2, 3)
step: The second island is gone
array row 0: 0, 0, 0, 0
array row 1: 0, 0, 0, 0 | off: 3
array row 2: 1, 0, 0, 0 | off: 3 | on: 0
arrow: the next cell of the loop is (2, 0). It's a 1: a new island
vars: count = 3
arrow: sink(2, 0) finds no neighbour with a 1
step: Only water is left
array row 0: 0, 0, 0, 0
array row 1: 0, 0, 0, 0
array row 2: 0, 0, 0, 0 | off: 0
arrow: the loop finishes row 2 without finding anything. Return 3
```

What the loop finds in each cell:

| Cell | Value at this moment | What happens | count |
| --- | --- | --- | --- |
| (0, 0) | 1 | new island: sink (0, 0), (0, 1), (1, 1) | 1 |
| (0, 1) | 0 | it was sunk | 1 |
| (0, 2), (0, 3) | 0 | water | 1 |
| (1, 0) | 0 | water | 1 |
| (1, 1) | 0 | it was sunk | 1 |
| (1, 2) | 0 | water | 1 |
| (1, 3) | 1 | new island: sink (1, 3), (2, 3) | 2 |
| (2, 0) | 1 | new island: sink (2, 0) | 3 |
| (2, 1), (2, 2) | 0 | water | 3 |
| (2, 3) | 0 | it was sunk | 3 |

And every step, with the open calls. In the memory, `row0` to `row2` are the rows of the grid:

```trace
title: Counting the islands
lang: cpp
frame: numIslands
void sink(int r, int c) {
    if (outside(r, c) || grid[r][c] != '1') return;
    grid[r][c] = '0';
    sink(r + 1, c);
    sink(r - 1, c);
    sink(r, c + 1);
    sink(r, c - 1);
}
int numIslands() {
    for (each cell r, c)
        if (grid[r][c] == '1') {
            count++;
            sink(r, c);
        }
    return count;
}
===
10 | row0=[1,1,0,0] row1=[0,1,0,1] row2=[1,0,0,1] count=0 | Nothing is counted yet.
12 | count=1 | The cell (0, 0) is land: a new island.
1 | call:"sink(0, 0)" r=0 c=0 | Visit the whole island.
3 | ^row0=[0,1,0,0] | Sink (0, 0).
5 | | Down is water, and up is outside.
1 | call:"sink(0, 1)" r=0 c=1 | Right: that's land.
3 | ^row0=[0,0,0,0] | Sink (0, 1).
1 | call:"sink(1, 1)" r=1 c=1 | Down: that's land, too.
3 | ^row1=[0,0,0,1] | Sink (1, 1).
7 | | All its 4 neighbours are 0. The one above was land before, but we've sunk it.
8 | ret | Go back to (0, 1).
7 | | Up is outside, right is water, and left is sunk.
8 | ret | Go back to (0, 0).
7 | | Left is outside.
8 | ret | The first island is gone. Back to the loop.
12 | count=2 | The loop has found the next 1 at (1, 3): a new island.
1 | call:"sink(1, 3)" r=1 c=3 | Visit it.
3 | ^row1=[0,0,0,0] | Sink (1, 3).
1 | call:"sink(2, 3)" r=2 c=3 | Down: that's land.
3 | ^row2=[1,0,0,0] | Sink (2, 3).
7 | | No neighbour is land.
8 | ret | Go back to (1, 3).
7 | | Up and left are water, and right is outside.
8 | ret | The second island is gone.
12 | count=3 | The next cell is (2, 0), and it's land: a new island.
1 | call:"sink(2, 0)" r=2 c=0 | Visit it.
3 | ^row2=[0,0,0,0] | Sink (2, 0).
7 | | No neighbour is land.
8 | ret | The third island is gone.
15 | | The other cells are water. Return 3.
```

### Why does it work?

- **Every island is counted.** The loop looks at every cell. The first cell of an island that it finds is still a 1, because only a DFS on the same island could have sunk it.
- **No island is counted twice.** The DFS reaches every cell of the island, because they're all connected. So afterwards, none of them is a 1 any more.
- **Islands don't disturb each other.** Between two islands, there's always water, and the DFS stops there.

### Time and space

Let m be the number of rows, and n the number of columns.

**Time: O(m · n).** The loop looks at every cell once. And every land cell is sunk once, with 4 calls. In our example, these are 6 · 4 = 24 calls from land cells, and 3 from the loop.

**Space: O(m · n)** in the worst case, for the open calls. That happens if the whole map is one long island.

## Edge cases

### Only water

`[["0", "0"]]`: the loop never finds a 1. The output is 0.

### Only land

`[["1", "1"], ["1", "1"]]`: the first cell starts a DFS, and it sinks everything. The output is 1.

### Like a chess board

```diagram
title: 5 islands
array row 0: 1, 0, 1 | on: 0, 2
array row 1: 0, 1, 0 | on: 1
array row 2: 1, 0, 1 | on: 0, 2
text: No two land cells are direct neighbours. So each of the 5 cells is an island.
```

## Common mistakes

> [!MISTAKE]
> **Comparing with the number 1 instead of the character `'1'`.** The grid has characters. `grid[r][c] == 1` is never true, and the output is always 0.

> [!MISTAKE]
> **Counting inside of `sink`.** That gives the number of land cells, not of islands.

> [!MISTAKE]
> **Sinking only the direct neighbours of the first cell.** Islands can be large. The function has to call itself for every cell it finds.

> [!MISTAKE]
> **Sinking the cell after the 4 calls.** Then the neighbours still see a 1, and call back, without an end.

> [!MISTAKE]
> **Also going diagonally.** Then in Example 1, the single cell (2, 0) would belong to the first island.

## In an interview

### How to recognise it

- "How many **groups**, areas or islands are there?": count how often you have to start a DFS or BFS.
- It works for every graph: go through all the nodes, and start at each one that isn't marked yet.

### What to say

1. "I go through the grid. Each 1 that I find is a new island."
2. "Then a DFS sinks the whole island, so I don't count it again."
3. "The number of starts is the number of islands."
4. "Every cell is visited a constant number of times, so it's O(m · n)."

### Questions they may ask next

**"What if we mustn't change the grid?"** Use an extra table `visited`, with one yes or no for each cell. Or write the 1s back at the end.

**"What if the map is so large that the recursion gets too deep?"** Use BFS with your own queue. A queue in a grid stays much smaller than a long chain of calls.

**"What if new land appears one cell at a time, and we need the number after each step?"** Counting everything again would be slow. Union-Find can join the groups step by step. That's Number of Islands II.

**"How many different shapes are there?"** Write down the directions of every DFS, for example as a text. Two islands with the same shape give the same text. Put all of them into a set.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Flood Fill | the same DFS, but from one given cell |
| Max Area of Island | the DFS also returns how many cells it has sunk |
| Surrounded Regions | DFS from the border |
| Number of Provinces | counts the groups in a graph that isn't a grid |

## Check yourself

```quiz
How do we get the number of islands?
- We count the land cells
+ We count how often a DFS is started from the loop
- We count how often sink is called
> Each start finds one new island, and removes it.
```

```quiz
How many islands does [["1", "0"], ["0", "1"]] have?
- 1
+ 2
- 4
> The two land cells only touch at a corner.
```

```quiz
Why do we write a 0 into the visited cells?
+ So that neither the loop nor the DFS visits them again
- To save memory
- Because the output needs it
> It's our mark.
```

```quiz
The whole map is land, with 10 rows and 10 columns. How often does the loop start a DFS?
+ Once
- 10 times
- 100 times
> The first DFS sinks all the 100 cells.
```

```quiz
What does sink do when it's called for a water cell?
- It looks at its neighbours
+ It returns at once
- It counts a new island
> That's why a DFS never gets from one island to another.
```
