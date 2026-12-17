## What is a graph?

A **graph** is a set of things, together with the connections between them.

- The things are called **nodes**. They can be cities, people, web pages, or cells of a board.
- The connections are called **edges**. They can be roads, friendships, or links.

```diagram
title: Five people, and who knows whom
graph friends: Ana 0 0, Ben 1.4 0, Cem 0.7 1, Dia 2.8 0, Eli 2.8 1 | edges: 0-1, 0-2, 1-2, 3-4
text: Ana, Ben and Cem all know each other. Dia and Eli know each other, but nobody from the other group.
```

You already know one kind of graph: a **tree**. But a graph can do more:

| | Tree | Graph |
| --- | --- | --- |
| Where does it start? | at the root | anywhere. There's no root |
| Ways between two nodes | exactly one | none, one, or many |
| Can you walk in a circle? | no | yes |
| Is everything connected? | yes | not always |

The **circles** are the reason why we need one new idea in this topic: we have to remember where we've been.

## Some words that you'll need

- **Neighbours:** two nodes with an edge between them.
- **Path:** a way from node to node along the edges.
- **Connected component:** a group of nodes that can all reach each other, and nobody else. The picture above has two.
- **Undirected:** an edge works in both directions, like a friendship.
- **Directed:** an edge has a direction, like a one-way street. It's drawn as an arrow.

```diagram
title: The same nodes, undirected and directed
graph undirected: 0 0 0, 1 1.2 0, 2 0.6 1 | edges: 0-1, 1-2, 2-0
graph directed: 0 0 0, 1 1.2 0, 2 0.6 1 | edges: 0>1, 1>2
text: On the left, you can go from 2 to 0. On the right, you can't, because no arrow leaves the 2.
```

## How is a graph stored?

### As a list of neighbours

For every node, we keep a list of its neighbours. That's called an **adjacency list**. "Adjacent" means "next to each other".

```diagram
title: A graph and its adjacency list
graph graph: 0 0 0, 1 1.2 0, 2 0 1, 3 1.2 1 | edges: 0-1, 0-2, 1-3, 2-3
map neighbours: 0 > 1 2, 1 > 0 3, 2 > 0 3, 3 > 1 2
text: Every edge is there twice. The edge between 0 and 1 is in the list of 0 **and** in the list of 1, because you can walk in both directions.
```

### As a board

In many problems, the graph is hidden in a **grid**, a board with rows and columns. Every cell is a node, and its neighbours are the cells above, below, left and right.

```diagram
title: Cells are nodes, too
array row 0: a, b, c | on: 1
array row 1: d, e, f | on: 0, 2 | hit: 1
array row 2: g, h, i | on: 1
text: The cell e in the middle has 4 neighbours: b, d, f and h. A corner, like a, has only 2.
```

Nothing has to be stored then. From a cell (r, c), we can compute the neighbours: (r + 1, c), (r − 1, c), (r, c + 1) and (r, c − 1).

## Two ways to visit everything

### DFS: first deep

**Depth-first search** follows one way as far as possible. Then it goes back, and tries the next one. It's written with recursion, or with a stack.

### BFS: first near

**Breadth-first search** goes like a wave in the water: first all the neighbours, then their neighbours, and so on. It needs a queue.

```diagram
title: The same graph, the numbers below show the order of the visits
graph DFS from A: A 1 0, B 0 1, C 2 1, D 0 2, E 2 2 | edges: 0-1, 0-2, 1-3, 2-4 | on: 0 | note: 0=1., 1=2., 3=3., 2=4., 4=5.
graph BFS from A: A 1 0, B 0 1, C 2 1, D 0 2, E 2 2 | edges: 0-1, 0-2, 1-3, 2-4 | on: 0 | note: 0=1., 1=2., 2=3., 3=4., 4=5.
text: DFS goes from A to B and at once on to D. BFS first visits both neighbours of A, and only then D and E.
```

### When do I take which?

| The question | Take |
| --- | --- |
| Can I reach it? How many groups are there? How big is the group? | DFS or BFS, both work |
| What's the **shortest** way, or the smallest number of steps? | BFS |
| How long does it take until something has spread everywhere? | BFS, with several starts at once |

Why does BFS find the shortest way? It visits all the nodes with distance 1, then all with distance 2, and so on. So it arrives at every node as early as possible.

## The visited mark

Without a mark, we'd walk in circles forever:

```diagram
title: 0, 1, 2, 0, 1, 2, …
graph circle: 0 0 0, 1 1.2 0, 2 0.6 1 | edges: 0-1, 1-2, 2-0 | on: 0
text: From 0, we go to 1, then to 2. A neighbour of 2 is 0, so we'd start again from the beginning.
```

So every node gets a mark when we reach it. Marked nodes aren't visited again. It's either a list `visited`, or in a grid, we change the cell itself.

With DFS, the basic pattern looks like this:

```text
dfs(node):
    if node is marked: return
    mark node
    for every neighbour:
        dfs(neighbour)
```

In Backtracking, we **removed** the mark when going back. Here, **it stays**. We only want to know whether a node can be reached. Once we've been there, there's nothing new to find.

## Several starts at once

Sometimes, something spreads from many places at the same time: a fire, water, or rotten oranges. Then we put **all** the starts into the queue at the beginning. This is called **multi-source BFS**.

```diagram
title: Two starts. The number says after how many steps a cell is reached
array row 0: 0, 1, 2, 2 | hit: 0
array row 1: 1, 2, 2, 1
array row 2: 2, 2, 1, 0 | hit: 3
text: Both waves grow at the same time. Every cell gets the number from the start that's nearest.
```

## How long does it take?

Let V be the number of nodes, and E the number of edges. (V comes from "vertex", another word for node.)

**Time: O(V + E).** Every node is visited once, and every edge is looked at at most twice, once from each side.

**Space: O(V)** for the marks, and for the stack or the queue.

In a grid with m rows and n columns, there are m · n nodes, and every node has at most 4 edges. So it's **O(m · n)**.

## What changes from problem to problem?

| Problem | What's special? |
| --- | --- |
| Flood Fill | one start in a grid. The new colour is the mark |
| Find if Path Exists in Graph | build the adjacency list first |
| Number of Islands | count how often we have to start |
| Max Area of Island | DFS returns how many cells it has found |
| Rotting Oranges | several starts, and the answer is the number of waves |
| Clone Graph | a map from every old node to its copy |
| Pacific Atlantic Water Flow | start at the end, and walk backwards |
| 01 Matrix | several starts, and write down the distances |
| Is Graph Bipartite? | colour the neighbours with two colours |
| Word Ladder | the graph isn't given. Words with one different letter are neighbours |

## Common mistakes

> [!MISTAKE]
> **Forgetting to mark.** The program never ends, or the stack overflows.

> [!MISTAKE]
> **In BFS, marking a node only when it's taken out of the queue.** Until then, other neighbours can put it into the queue again and again. Mark it when you put it **in**.

> [!MISTAKE]
> **Storing an undirected edge only once.** Then you can walk along it in one direction only.

> [!MISTAKE]
> **Starting only at one node,** although the graph has several components. Then some nodes are never reached.

## Check yourself

```quiz
What's a connected component?
- A node with many neighbours
+ A group of nodes that can all reach each other, and nobody else
- An edge with two ends
> A graph can have several of them.
```

```quiz
You're looking for the smallest number of steps. What do you take?
+ BFS
- DFS
- It doesn't matter
> BFS reaches near nodes before far ones. DFS may find a long way first.
```

```quiz
An undirected edge goes between 4 and 7. Where is it in the adjacency list?
- Only in the list of 4
- Only in the list of 7
+ In both lists
> You can walk along it in both directions.
```

```quiz
Why don't we remove the marks when going back, like in Backtracking?
- We do remove them
+ We only want to know what can be reached, and one visit is enough for that
- The marks are too expensive
> In Backtracking, the same cell can be part of many different ways. Here, only the visit counts.
```
