## Understand the problem

You get a map as a **grid**: rows and columns of cells. `1` means land, and `0` means water.

An **island** is a group of land cells that are connected by going **up, down, left or right**. Diagonal doesn't count. The **area** of an island is the number of its cells.

How large is the largest island?

**Input:** `grid`, rows with the numbers 1 and 0.

**Output:** the area of the largest island. If there's no island at all, the output is 0.

### Example 1

```diagram
title: A map with 2 islands
array row 0: 1, 0, 1, 0 | on: 0 | hit: 2
array row 1: 1, 0, 1, 1 | on: 0 | hit: 2, 3
array row 2: 0, 0, 0, 1 | hit: 3
text: The island on the left has 2 cells. The one on the right has 4 cells: (0, 2), (1, 2), (1, 3) and (2, 3). The output is **4**.
```

### Example 2

```diagram
title: Cells that only touch at corners
array row 0: 1, 0, 1 | on: 0, 2
array row 1: 0, 1, 0 | on: 1
text: There are three islands, and each of them has one cell. The output is **1**.
```

### Special inputs to keep in mind

- **Only water:** the output is 0.
- **Only land:** the output is the number of all cells.
- **Two islands of the same size:** we only return the area, so it doesn't matter which one we mean.

## What you need to know first

### Visiting an island with DFS

This question builds on [Number of Islands](/courses/data-structures-and-algorithms/graph-traversal/number-of-islands). There, we did this:

1. Go through the grid, cell by cell.
2. At a land cell, start a **DFS** (depth-first search): a function that visits a cell, and calls itself for the 4 neighbours.
3. Every visited cell is **sunk**: the 1 becomes a 0. That's the mark, so nobody visits it again.

Now we also want to know **how many** cells the DFS has visited.

### A function that returns a number

Until now, our DFS didn't return anything. But a function can give a result back to its caller. And a function that calls itself can put its result together from the results of its calls.

A small example: how many people are standing in a line, starting with you? Ask the person behind you the same question, and add 1 for yourself.

```cpp
int count(Person* person) {               // next: the one behind
    if (person == nullptr) return 0;      // nobody is here
    return 1 + count(person->next);       // me, and everybody behind me
}
```

```diagram
title: A line with 3 people
step: The question goes to the back
list line: [Ana] -> [Ben] -> [Cem] -> null
arrow: nobody stands behind Cem, so that answer is 0
step: The answers come back to the front
list line: [Ana] -> [Ben] -> [Cem] -> null
vars: Cem says = 1, Ben says = 2, Ana says = 3
text: Cem says 1 + 0. Ben says 1 + 1. Ana says 1 + 2. Nobody has seen the whole line, but the result is right.
```

On an island, it's the same. Only that a cell doesn't ask one neighbour, but four.

## The solution: every cell returns the size of its part

### A first idea, and why it's slow

For **every** land cell, we could measure its island with a fresh search, and take the largest result. That's right, but an island with 1000 cells would be measured 1000 times. In the worst case, that's O((m · n)²).

It's enough to measure each island **once**. Sinking the cells makes sure of that.

### The intuition

Each cell answers the question: "How many land cells do you find, starting from you?"

- I'm water, or I'm outside, or I'm sunk already: **0**.
- I'm land: **1** for myself, plus the answers of my 4 neighbours.

No cell is counted twice, because a cell sinks before it asks its neighbours. The second time, it answers 0.

> [!IMPORTANT]
> `area(r, c)` returns 1 + the 4 answers. The first cell of an island gets the sum of everything. That's the area of the whole island.

### The steps

1. Set `best` to 0.
2. Go through all the cells. For a land cell, call `area`, and keep the larger one of `best` and the result.
3. `area(r, c)`: is the cell outside, or not a 1? Return 0.
4. Otherwise, sink it, and start with `size = 1`.
5. Add the results of the 4 neighbours to `size`, and return it.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

using Grid = vector<vector<int>>;

int area(Grid& grid, int r, int c) {
    if (r < 0 || r == (int)grid.size()) return 0;       // outside
    if (c < 0 || c == (int)grid[0].size()) return 0;    // outside
    if (grid[r][c] != 1) return 0;               // water, or sunk already
    grid[r][c] = 0;                              // sink it: that's the mark
    int size = 1;                                // this cell
    size += area(grid, r + 1, c);                // down
    size += area(grid, r - 1, c);                // up
    size += area(grid, r, c + 1);                // right
    size += area(grid, r, c - 1);                // left
    return size;
}

int maxAreaOfIsland(Grid& grid) {
    int best = 0;
    for (int r = 0; r < (int)grid.size(); r++) {
        for (int c = 0; c < (int)grid[0].size(); c++) {
            if (grid[r][c] == 1) {               // a new island
                best = max(best, area(grid, r, c));
            }
        }
    }
    return best;
}

int main() {
    Grid grid = {{1, 0, 1, 0}, {1, 0, 1, 1}, {0, 0, 0, 1}};
    cout << maxAreaOfIsland(grid) << "\n";
    return 0;
}
--- Java
public class Main {
    static int area(int[][] grid, int r, int c) {
        if (r < 0 || r == grid.length) return 0;     // outside
        if (c < 0 || c == grid[0].length) return 0;  // outside
        if (grid[r][c] != 1) return 0;               // water, or sunk already
        grid[r][c] = 0;                              // sink it: that's the mark
        int size = 1;                                // this cell
        size += area(grid, r + 1, c);                // down
        size += area(grid, r - 1, c);                // up
        size += area(grid, r, c + 1);                // right
        size += area(grid, r, c - 1);                // left
        return size;
    }

    static int maxAreaOfIsland(int[][] grid) {
        int best = 0;
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[0].length; c++) {
                if (grid[r][c] == 1) {               // a new island
                    best = Math.max(best, area(grid, r, c));
                }
            }
        }
        return best;
    }

    public static void main(String[] args) {
        int[][] grid = {{1, 0, 1, 0}, {1, 0, 1, 1}, {0, 0, 0, 1}};
        System.out.println(maxAreaOfIsland(grid));
    }
}
--- Python



def area(grid, r, c):
    if r < 0 or r == len(grid):                  # outside
        return 0
    if c < 0 or c == len(grid[0]):               # outside
        return 0
    if grid[r][c] != 1:                          # water, or sunk already
        return 0
    grid[r][c] = 0                               # sink it: that's the mark
    size = 1                                     # this cell
    size += area(grid, r + 1, c)                 # down
    size += area(grid, r - 1, c)                 # up
    size += area(grid, r, c + 1)                 # right
    size += area(grid, r, c - 1)                 # left
    return size


def max_area_of_island(grid):
    best = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == 1:                  # a new island
                best = max(best, area(grid, r, c))
    return best


grid = [[1, 0, 1, 0], [1, 0, 1, 1], [0, 0, 0, 1]]
print(max_area_of_island(grid))
```

It prints `4`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `return 0` | a cell that isn't land adds nothing | the sum would be wrong |
| `grid[r][c] = 0` **before** the calls | no cell is counted twice | the calls would never end |
| `size = 1` | the cell counts itself | every island would have the area 0 |
| `size += …`, 4 times | collects the answers of the neighbours | parts of the island would be lost |
| `best = 0` at the start | the right answer if there's no land | – |
| `max(best, …)` | keeps the largest island | we'd return the **last** island |

### Dry run

The answers on the right island, from the last cell back to the first one:

```diagram
title: area(0, 2) collects the answers
step: 1. The calls walk over the island, and each cell sinks
graph calls: (0 2) 0 0, (1 2) 1.6 0, (1 3) 3.2 0, (2 3) 4.8 0 | edges: 0>1, 1>2, 2>3 | on: 0, 1, 2, 3
text: (0, 2) asks down, (1, 2) asks right, and (1, 3) asks down. All the other neighbours are water, outside or sunk: they answer 0.
arrow: (2, 3) finds nobody else, and returns 1
step: 2. Each cell adds 1 for itself, and returns the sum
graph answers: (0 2) 0 0, (1 2) 1.6 0, (1 3) 3.2 0, (2 3) 4.8 0 | edges: 3>2=1, 2>1=2, 1>0=3 | hit: 0, 1, 2, 3 | note: 0=returns 4
text: The numbers on the arrows are the answers. (0, 2) gets a 3 from below, adds 1, and returns **4** to the loop.
```

What the loop finds:

| Cell | Value at this moment | What happens | best |
| --- | --- | --- | --- |
| – | – | start | 0 |
| (0, 0) | 1 | area is 2, so best = max(0, 2) | 2 |
| (0, 1) | 0 | water | 2 |
| (0, 2) | 1 | area is 4, so best = max(2, 4) | **4** |
| (0, 3) | 0 | water | 4 |
| (1, 0) | 0 | it was sunk | 4 |
| all the others | 0 | water or sunk | 4 |

And every step with the open calls. Watch how `size` grows when an answer comes back:

```trace
title: The largest island
lang: cpp
frame: maxAreaOfIsland
int area(int r, int c) {
    if (outside(r, c) || grid[r][c] != 1) return 0;
    grid[r][c] = 0;
    int size = 1;
    size += area(r + 1, c);
    size += area(r - 1, c);
    size += area(r, c + 1);
    size += area(r, c - 1);
    return size;
}
int maxAreaOfIsland() {
    for (each cell r, c)
        if (grid[r][c] == 1)
            best = max(best, area(r, c));
    return best;
}
===
12 | row0=[1,0,1,0] row1=[1,0,1,1] row2=[0,0,0,1] best=0 | No island is known yet.
1 | call:"area(0, 0)" r=0 c=0 | (0, 0) is land: measure this island.
4 | ^row0=[0,0,1,0] size=1 | Sink it, and count it.
1 | call:"area(1, 0)" r=1 c=0 | Down: that's land.
4 | ^row1=[0,0,1,1] size=1 | Sink it, and count it.
8 | | All its 4 neighbours answer 0. The one above is sunk already.
9 | ret | It returns 1.
5 | size=2 | (0, 0) adds this 1.
8 | | Up, right and left answer 0.
9 | ret | It returns 2.
14 | best=2 | max(0, 2) = 2.
1 | call:"area(0, 2)" r=0 c=2 | The loop has found the next land cell.
4 | ^row0=[0,0,0,0] size=1 | Sink it, and count it.
1 | call:"area(1, 2)" r=1 c=2 | Down: land.
4 | ^row1=[0,0,0,1] size=1 | Sink it, and count it. Down and up answer 0.
1 | call:"area(1, 3)" r=1 c=3 | Right: land.
4 | ^row1=[0,0,0,0] size=1 | Sink it, and count it.
1 | call:"area(2, 3)" r=2 c=3 | Down: land.
4 | ^row2=[0,0,0,0] size=1 | Sink it, and count it. All its neighbours answer 0.
9 | ret | It returns 1.
5 | size=2 | (1, 3) adds it. The other directions answer 0.
9 | ret | It returns 2.
7 | size=3 | (1, 2) adds it. Left answers 0.
9 | ret | It returns 3.
5 | size=4 | (0, 2) adds it. The other directions answer 0.
9 | ret | It returns 4.
14 | best=4 | max(2, 4) = 4.
15 | | All the other cells are 0 now. Return 4.
```

### Why does it work?

- **Every cell of the island is counted.** All the cells are connected, so the DFS gets to each of them, and each one adds its own 1.
- **No cell is counted twice.** After the first visit, it's a 0, and answers 0.
- **Every island is measured.** The loop looks at all the cells, so it gets to each island. And `best` keeps the largest result.

### Time and space

Let m be the number of rows, and n the number of columns.

**Time: O(m · n).** The loop looks at every cell once. Every land cell is sunk once, and makes 4 calls. In our example, these are 6 · 4 = 24 calls from land cells, and 2 from the loop.

**Space: O(m · n)** in the worst case, for the open calls. That happens if the island is one long way through the whole map.

## Edge cases

### Only water

`[[0, 0, 0]]`: `area` is never called, and `best` is still 0. That's the right output.

### Only land

```diagram
title: Everything is one island
array row 0: 1, 1, 1 | hit: 0, 1, 2
array row 1: 1, 1, 1 | hit: 0, 1, 2
text: The first call at (0, 0) collects all the 6 cells. The output is 6.
```

### One cell

`[[1]]`: the cell counts itself, and its 4 neighbours are outside. The output is 1.

## Common mistakes

> [!MISTAKE]
> **Ignoring the results of the calls.** If you only write `area(grid, r + 1, c);` without `size +=`, the answer is thrown away. Every island would have the area 1.

> [!MISTAKE]
> **Sinking the cell after the calls.** Then the neighbours still see a 1, and call back, without an end.

> [!MISTAKE]
> **Returning the last area instead of the largest one.** Use `max`.

> [!MISTAKE]
> **Using a global counter, and not setting it back to 0.** Then the second island starts with the cells of the first one. With return values, this can't happen.

> [!MISTAKE]
> **Comparing with the character `'1'`.** In Number of Islands, the grid has characters. Here, it has numbers.

## In an interview

### How to recognise it

- A grid, and a question about the **size** of connected areas.
- "The largest group", "the most connected cells": DFS or BFS with a counter.

### What to say

1. "I go through the grid, and start a DFS at every land cell that's left."
2. "The DFS sinks the cell, and returns 1 plus the results of its 4 neighbours."
3. "I keep the maximum."
4. "Every cell is sunk at most once, so it's O(m · n)."

### Questions they may ask next

**"What if we mustn't change the grid?"** Use an extra table `visited`, with one yes or no for each cell.

**"Can you do it without recursion?"** Yes. Put the first cell into a queue or a stack. Take out a cell, add 1 to the area, sink its land neighbours, and put them in.

**"You may turn one single 0 into a 1. How large can the island get?"** Give each island its own number, and write down its area. Then look at every 0: add 1 and the areas of the **different** islands around it. That's Making A Large Island.

**"What about the perimeter?"** For every land cell, count the sides where water or the outside begins. No DFS is needed for that.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Number of Islands | the same DFS, but it counts the starts |
| Flood Fill | the same walk, from one given cell |
| Making A Large Island | uses the areas of all the islands |
| Maximum Depth of Binary Tree | also builds its answer from the answers of its calls |

## Check yourself

```quiz
What does area return for a water cell?
+ 0
- 1
- Nothing
> It doesn't add anything to the island.
```

```quiz
A land cell gets the answers 3, 0, 2 and 0 from its neighbours. What does it return?
- 5
+ 6
- 3
> It adds 1 for itself: 1 + 3 + 0 + 2 + 0.
```

```quiz
What's the output for [[1, 1, 0], [0, 0, 1], [0, 1, 1]]?
- 2
+ 3
- 5
> The island at the bottom right has (1, 2), (2, 1) and (2, 2). The one above has only 2 cells, and they touch only at a corner.
```

```quiz
Why doesn't a cell count twice, even if two neighbours ask it?
- It's only asked once
- max removes the second one
+ After the first visit it's a 0, so it answers 0
> Sinking is our mark.
```

```quiz
Why does best start with 0?
+ If there's no land, 0 is the right answer
- Because the indexes start at 0
- Any other number would work, too
> The area is never smaller than 0, and without an island, best never changes.
```
