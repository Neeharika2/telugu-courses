## Understand the problem

Think of the paint bucket in a drawing program: you click on a spot, and the whole area with the same colour gets a new colour.

You get an **image**: rows and columns of cells, also called pixels. Each number is a colour. You also get a start cell and a new colour.

Give the new colour to the start cell, and to every cell that's **connected** with it and has the same old colour. Connected means: you can walk there by going **up, down, left or right**, only over cells with the old colour. Not diagonally.

**Input:** `image`, the start cell `(sr, sc)` with its row and column, and `color`, the new colour.

**Output:** the changed image.

### Example 1

The start cell is in row 0 and column 1, and the new colour is 3:

```diagram
title: A click on the cell (0, 1)
step: before
array row 0: 1, 1, 0 | on: 1
array row 1: 2, 1, 0
array row 2: 1, 0, 1
arrow: fill with 3
step: after
array row 0: 3, 3, 0 | hit: 0, 1
array row 1: 2, 3, 0 | hit: 1
array row 2: 1, 0, 1
text: Three cells were connected, and they're 3 now. The two 1s in the last row stay. One of them touches our area only at a corner, and that doesn't count.
```

### Example 2

```diagram
title: image = [[5, 5]], start (0, 0), new colour 5
array row 0: 5, 5
text: The start cell already has the new colour. So nothing has to change.
```

This harmless example is the most common reason for a wrong solution. We'll see why.

### Special inputs to keep in mind

- **The new colour is the old colour:** nothing changes, and the program must not run forever.
- **The image has only one cell:** only this cell is filled.
- **The whole image has one colour:** every cell is filled.

## What you need to know first

### An image is a graph

A **graph** has nodes and edges between them. Here, every cell is a node. There's an edge between two cells if they're next to each other **and** have the same colour.

```diagram
title: The image as a graph, with the colours as labels
graph image: 1 0 0, 1 1 0, 0 2 0, 2 0 1, 1 1 1, 0 2 1, 1 0 2, 0 1 2, 1 2 2 | edges: 0-1, 1-4, 2-5 | on: 1 | hit: 0, 4
text: From the start cell, we can reach two other cells along the edges. Such a group is called a **connected component**. Flood Fill means: visit the whole component of the start cell.
```

We don't have to store this graph. The neighbours of a cell can be computed:

| Direction | Row | Column |
| --- | --- | --- |
| down | r + 1 | c |
| up | r − 1 | c |
| right | r | c + 1 |
| left | r | c − 1 |

### Depth-first search (DFS)

**DFS** visits everything that can be reached from a start. It follows one way as far as possible. At a dead end, it goes back, and tries the next way.

It's written as a function that calls itself for every neighbour. The computer remembers the open calls on a **stack**, so it always knows where to go back to.

In a graph, you can walk in circles: from one cell to the right, and from there to the left again. So every visited cell needs a **mark**, and marked cells aren't visited again.

## The solution: fill a cell, then its neighbours

### A first idea, and why it's wrong

We could go through the whole image, and change every 1 into a 3. But then the two 1s in the last row would change, too, although they aren't connected with the start. So it's not enough to look at the colour. We have to **walk** from the start cell.

### The intuition

Every cell does the same small job:

1. Am I inside of the image, and do I have the old colour? If not, there's nothing to do.
2. Otherwise, I take the new colour, and tell all my 4 neighbours to do the same.

What about the marks? We get them **for free**: a filled cell has the new colour, and not the old one any more. So if somebody asks it again, it fails the first check.

> [!IMPORTANT]
> This only works if the new colour is different from the old one. If both are equal, a filled cell looks like an unfilled one. Then two neighbours would call each other forever. So we check that in the beginning.

### The steps

1. Remember the old colour of the start cell.
2. Is it equal to the new colour? Return the image as it is.
3. Call `dfs` for the start cell.
4. `dfs(r, c)`: is the cell outside? Go back.
5. Does it have another colour than the old one? Go back.
6. Give it the new colour. Call `dfs` for the cells below, above, right and left.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

using Image = vector<vector<int>>;

void dfs(Image& image, int r, int c, int oldColor, int newColor) {
    if (r < 0 || r == (int)image.size()) return;       // outside
    if (c < 0 || c == (int)image[0].size()) return;    // outside
    if (image[r][c] != oldColor) return;         // other colour, or filled
    image[r][c] = newColor;                      // fill, and mark as visited
    dfs(image, r + 1, c, oldColor, newColor);    // down
    dfs(image, r - 1, c, oldColor, newColor);    // up
    dfs(image, r, c + 1, oldColor, newColor);    // right
    dfs(image, r, c - 1, oldColor, newColor);    // left
}

Image floodFill(Image image, int sr, int sc, int color) {
    int oldColor = image[sr][sc];
    if (oldColor != color) {                     // otherwise, nothing changes
        dfs(image, sr, sc, oldColor, color);
    }
    return image;
}

int main() {
    Image image = {{1, 1, 0}, {2, 1, 0}, {1, 0, 1}};
    for (const vector<int>& row : floodFill(image, 0, 1, 3)) {
        for (int value : row) cout << value << " ";
        cout << "\n";
    }
    return 0;
}
--- Java
public class Main {
    static void dfs(int[][] image, int r, int c, int oldColor, int newColor) {
        if (r < 0 || r == image.length) return;      // outside
        if (c < 0 || c == image[0].length) return;   // outside
        if (image[r][c] != oldColor) return;         // other colour, or filled
        image[r][c] = newColor;                      // fill, and mark as visited
        dfs(image, r + 1, c, oldColor, newColor);    // down
        dfs(image, r - 1, c, oldColor, newColor);    // up
        dfs(image, r, c + 1, oldColor, newColor);    // right
        dfs(image, r, c - 1, oldColor, newColor);    // left
    }

    static int[][] floodFill(int[][] image, int sr, int sc, int color) {
        int oldColor = image[sr][sc];
        if (oldColor != color) {                     // otherwise, nothing changes
            dfs(image, sr, sc, oldColor, color);
        }
        return image;
    }

    public static void main(String[] args) {
        int[][] image = {{1, 1, 0}, {2, 1, 0}, {1, 0, 1}};
        for (int[] row : floodFill(image, 0, 1, 3)) {
            for (int value : row) System.out.print(value + " ");
            System.out.println();
        }
    }
}
--- Python



def dfs(image, r, c, old_color, new_color):
    if r < 0 or r == len(image):                 # outside
        return
    if c < 0 or c == len(image[0]):              # outside
        return
    if image[r][c] != old_color:                 # other colour, or filled
        return
    image[r][c] = new_color                      # fill, and mark as visited
    dfs(image, r + 1, c, old_color, new_color)   # down
    dfs(image, r - 1, c, old_color, new_color)   # up
    dfs(image, r, c + 1, old_color, new_color)   # right
    dfs(image, r, c - 1, old_color, new_color)   # left


def flood_fill(image, sr, sc, color):
    old_color = image[sr][sc]
    if old_color != color:                       # otherwise, nothing changes
        dfs(image, sr, sc, old_color, color)
    return image


image = [[1, 1, 0], [2, 1, 0], [1, 0, 1]]
for row in flood_fill(image, 0, 1, 3):
    print(*row)
```

It prints the filled image:

```text
3 3 0
2 3 0
1 0 1
```

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `r < 0`, `r == image.size()` | stops above the first and below the last row | we'd read a cell that doesn't exist |
| the edge check comes **first** | only then, `image[r][c]` is safe | the program can crash |
| `image[r][c] != oldColor` | stops at other colours, and at cells that are already filled | everything would be filled, without an end |
| `newColor` is written **before** the 4 calls | the neighbours see that this cell is done | two neighbours would call each other forever |
| `oldColor != color` | protects against equal colours | endless calls in Example 2 |

### Dry run

```diagram
title: The way through the image, with old colour 1 and new colour 3
step: 1. dfs(0, 1): the colour is 1. Fill it
array row 0: 1, 3, 0 | on: 1
array row 1: 2, 1, 0
array row 2: 1, 0, 1
stack open calls: (0 1)
arrow: first direction: down
step: 2. dfs(1, 1): the colour is 1. Fill it
array row 0: 1, 3, 0 | hit: 1
array row 1: 2, 3, 0 | on: 1
array row 2: 1, 0, 1
stack open calls: (0 1), (1 1)
text: Down is a 0, up is a 3 now, right is a 0, and left is a 2. Nobody has the old colour.
arrow: go back to (0, 1). Up is outside, and right is a 0. The last direction: left
step: 3. dfs(0, 0): the colour is 1. Fill it
array row 0: 3, 3, 0 | hit: 1 | on: 0
array row 1: 2, 3, 0 | hit: 1
array row 2: 1, 0, 1
stack open calls: (0 1), (0 0)
text: Down is a 2, up is outside, right is a 3, and left is outside.
arrow: go back to (0, 1). All its directions are done
step: 4. Finished
array row 0: 3, 3, 0 | hit: 0, 1
array row 1: 2, 3, 0 | hit: 1
array row 2: 1, 0, 1
```

All the 13 calls in a table:

| Call | Called by | Cell | What happens |
| --- | --- | --- | --- |
| dfs(0, 1) | floodFill | 1 | **fill** |
| dfs(1, 1) | (0, 1), down | 1 | **fill** |
| dfs(2, 1) | (1, 1), down | 0 | other colour |
| dfs(0, 1) | (1, 1), up | 3 | already filled |
| dfs(1, 2) | (1, 1), right | 0 | other colour |
| dfs(1, 0) | (1, 1), left | 2 | other colour |
| dfs(−1, 1) | (0, 1), up | – | outside |
| dfs(0, 2) | (0, 1), right | 0 | other colour |
| dfs(0, 0) | (0, 1), left | 1 | **fill** |
| dfs(1, 0) | (0, 0), down | 2 | other colour |
| dfs(−1, 0) | (0, 0), up | – | outside |
| dfs(0, 1) | (0, 0), right | 3 | already filled |
| dfs(0, −1) | (0, 0), left | – | outside |

And every step, with the memory. Only `r` and `c` are written as parameters:

```trace
title: Flood Fill from (0, 1), with the new colour 3
lang: cpp
frame: floodFill
void dfs(int r, int c) {
    if (outside(r, c)) return;
    if (image[r][c] != 1) return;
    image[r][c] = 3;
    dfs(r + 1, c);
    dfs(r - 1, c);
    dfs(r, c + 1);
    dfs(r, c - 1);
}
===
1 | row0=[1,1,0] row1=[2,1,0] row2=[1,0,1] | The old colour is 1.
1 | call:"dfs(0, 1)" r=0 c=1 | The start cell.
4 | ^row0=[1,3,0] | It has the old colour: fill it.
1 | call:"dfs(1, 1)" r=1 c=1 | Down.
4 | ^row1=[2,3,0] | It has the old colour: fill it.
5 | | Down is the cell (2, 1) with a 0. That call returns at once.
6 | | Up is the cell (0, 1). It's a 3 now, so that call returns, too.
7 | | Right is a 0.
8 | | Left is a 2.
9 | ret | All 4 directions are done. Go back to (0, 1).
6 | | Up is outside of the image.
7 | | Right is a 0.
1 | call:"dfs(0, 0)" r=0 c=0 | Left.
4 | ^row0=[3,3,0] | It has the old colour: fill it.
5 | | Down is a 2.
6 | | Up is outside.
7 | | Right is the 3 that we've just written.
8 | | Left is outside.
9 | ret | Go back to (0, 1).
9 | ret | All the directions of the start cell are done. The image is filled.
```

### Why does it work?

- **Every connected cell is filled.** There's a way to it from the start, over cells with the old colour. When one cell on this way is filled, it calls the next one. So the colour walks along the whole way.
- **No other cell is filled.** A cell is only called by a filled neighbour, and only filled if it has the old colour. So it's connected with the start.
- **It ends.** Every cell is filled at most once, because it doesn't have the old colour afterwards. And only a filled cell makes new calls.

### Time and space

Let m be the number of rows, and n the number of columns.

**Time: O(m · n).** Each cell is filled at most once. Each filled cell makes 4 calls, so there are at most 4 · m · n + 1 calls.

**Space: O(m · n)** for the open calls. In the worst case, the way goes through the whole image like a snake, and all these calls are open at the same time. There's no extra table for the marks.

## Edge cases

### The new colour is the old colour

`[[5, 5]]` with the new colour 5. Without the check in the beginning:

```text
dfs(0, 0) fills 5 with 5, and calls dfs(0, 1)
dfs(0, 1) fills 5 with 5, and calls dfs(0, 0)
dfs(0, 0) has the colour 5, so it looks unfilled …
```

This never ends. The program crashes when the memory for the calls is full. That's called a **stack overflow**.

### One cell

`[[7]]` with the new colour 2: the cell is filled, and all the 4 neighbours are outside. The result is `[[2]]`.

### The start cell is alone

```diagram
title: Start (1, 1), new colour 9
array row 0: 4, 4, 4
array row 1: 4, 8, 4 | on: 1
array row 2: 4, 4, 4
text: No neighbour has an 8. Only the cell in the middle becomes a 9.
```

## Common mistakes

> [!MISTAKE]
> **Not checking whether both colours are equal.** It works in nearly all the tests, and then there's an endless recursion.

> [!MISTAKE]
> **Comparing with `image[sr][sc]` inside of `dfs`.** After the first step, the start cell has the new colour. So the old colour is lost. Store it in a variable first.

> [!MISTAKE]
> **Filling the cell after the 4 calls.** Then the neighbours still see the old colour, and call back. The mark has to be set before.

> [!MISTAKE]
> **Going diagonally.** Only the 4 direct neighbours count.

> [!MISTAKE]
> **Mixing up rows and columns.** The first index is the row, and `image.size()` is the number of rows. The number of columns is `image[0].size()`.

## In an interview

### How to recognise it

- A grid, one start cell, and "everything that's **connected**".
- You have to visit an area, and the shape of the area isn't known.

### What to say

1. "I start at the given cell, and do a depth-first search over cells with the old colour."
2. "The new colour is also my mark for visited cells, so I don't need extra memory for that."
3. "If both colours are equal, I return at once. Otherwise, the recursion wouldn't end."
4. "Every cell is filled at most once, so it's O(m · n)."

### Questions they may ask next

**"What if the image is very large?"** Then the recursion can get too deep. Use your own queue or stack instead: put the start cell in, take a cell out, fill its neighbours, and put them in. With a queue, that's BFS. The time is the same.

**"What if the original image mustn't be changed?"** Make a copy, and fill the copy. In our C++ code, `floodFill` already gets a copy, because `image` has no `&` there.

**"What if diagonal neighbours count, too?"** Then there are 8 directions instead of 4. Nothing else changes.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Number of Islands | Flood Fill from every piece of land that's left |
| Max Area of Island | Flood Fill that also counts the cells |
| Word Search | DFS on a board, but the marks are removed again |
| Rotting Oranges | spreads on a grid, but step by step, with BFS |

## Check yourself

```quiz
Which cells are filled, for image = [[2, 2, 1], [1, 1, 2]] with the start (0, 0) and the colour 9?
+ (0, 0) and (0, 1)
- All the cells with a 2
- Only (0, 0)
> The 2 in the corner at the bottom touches (0, 1) only diagonally.
```

```quiz
Why don't we need a list of visited cells?
- Cells may be visited several times
+ A filled cell doesn't have the old colour any more
- The image is small
> The new colour does the job of the mark.
```

```quiz
What happens without the check for equal colours?
- The image is filled twice
- Nothing is filled
+ The calls never end
> A filled cell would still have the old colour, so the neighbours call each other again and again.
```

```quiz
When is a cell filled?
+ Before its neighbours are called
- After its neighbours are called
- When the whole area is known
> So that the neighbours already see the mark.
```

```quiz
How many calls can a filled cell make?
- 1
+ 4
- 8
> One for each direction. Most of them return at once.
```
