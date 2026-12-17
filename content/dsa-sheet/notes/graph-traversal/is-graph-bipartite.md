## Understand the problem

You get a **graph**: some nodes, and edges that connect them. Can you split the nodes into **two groups**, so that every edge connects the two groups?

In other words: no edge may stay inside of a group. Such a graph is called **bipartite**. "Bi" means two, so it has two parts.

Think of two teams in a room. An edge means: "these two don't like each other". Can everybody be in a team without someone they don't like?

**Input:** `graph`, a list for every node. `graph[i]` has the neighbours of node i. The edges are undirected: if 1 is in the list of 0, then 0 is also in the list of 1.

**Output:** `true` if the split is possible, otherwise `false`.

### Example 1

`graph = [[1, 3], [0, 2], [1, 3], [0, 2, 4], [3]]`

```diagram
title: This graph can be split
step: the graph
graph graph: 0 1.4 0, 1 2.8 0, 2 2.8 1.2, 3 1.4 1.2, 4 0 1.2 | edges: 0-1, 1-2, 2-3, 0-3, 3-4
arrow: draw the same graph again: 0, 2 and 4 on the left, 1 and 3 on the right
step: the two groups
graph groups: 0 0 0, 2 0 1, 4 0 2, 1 2.4 0.5, 3 2.4 1.5 | edges: 0-3, 1-3, 1-4, 0-4, 2-4 | on: 0, 1, 2 | hit: 3, 4
text: Every edge goes from the left to the right. No edge connects two blue nodes or two green nodes. The output is **true**.
```

### Example 2

`graph = [[1, 2], [0, 2], [0, 1, 3], [2]]`

```diagram
title: A triangle can't be split
graph graph: 0 0 0, 1 0 1.2, 2 1.4 0.6, 3 2.8 0.6 | edges: 0-1, 0-2, 1-2, 2-3 | path: 0-1, 0-2, 1-2
text: 0 and 1 have to be in different groups. The 2 is connected with both of them, so it fits into neither group. The output is **false**.
```

### Special inputs to keep in mind

- **The graph has several separate parts:** each part has to be checked.
- **A node without neighbours:** it can be in any group.
- **No edges at all:** true. There's nothing that could go wrong.

## What you need to know first

### Adjacency list

The input is already an **adjacency list**: for every node, the list of its neighbours.

```diagram
title: The adjacency list of Example 1
map graph: 0 > 1 3, 1 > 0 2, 2 > 1 3, 3 > 0 2 4, 4 > 3
text: Every edge is in there twice, once for each of its ends.
```

### Breadth-first search (BFS)

**BFS** visits all the nodes that can be reached from a start. It uses a **queue**: new nodes join at the back, and the next one leaves at the front. A node that's marked doesn't join again. [Find if Path Exists in Graph](/courses/data-structures-and-algorithms/graph-traversal/find-if-path-exists-in-graph) shows it slowly.

Here, our mark has a second job: it's also the **colour** of the node.

| Value in `color` | Meaning |
| --- | --- |
| −1 | no colour yet, so not visited |
| 0 | the first group, blue in the pictures |
| 1 | the second group, green in the pictures |

The other colour of `x` is `1 - x`: from 0 we get 1, and from 1 we get 0.

## The solution: colour the graph with two colours

### A first idea, and why it's slow

We could try out every split. Each node can be in one of two groups, so n nodes have 2ⁿ splits. With 100 nodes, that's a number with 31 digits.

But most of it isn't a real choice. If a node is blue, then all its neighbours **must** be green.

### The intuition

Give the first node the colour 0. Then its neighbours have to be 1. Their neighbours have to be 0 again, and so on. Once the first colour is chosen, all the others follow.

So BFS walks through the graph, and gives each new node the opposite colour. Whenever it looks at a neighbour that has a colour **already**, there are two cases:

- The colours are different: that edge is fine.
- The colours are **equal**: that edge stays inside of a group. The split is impossible.

> [!NOTE]
> Does it matter that we start with 0? No. If a split works, then it also works with swapped colours.

### The steps

1. Give every node −1.
2. Go through all the nodes. If a node has no colour yet, a new part of the graph begins: give it 0, and put it into the queue.
3. Take out the front node, and look at its neighbours.
4. Without a colour: give it the opposite colour, and put it into the queue.
5. With the **same** colour as our node: return false.
6. If no edge was a problem, return true.

### The code

```code
--- C++
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

bool isBipartite(const vector<vector<int>>& graph) {
    int n = graph.size();
    vector<int> color(n, -1);                    // -1: no colour yet
    for (int start = 0; start < n; start++) {
        if (color[start] != -1) continue;        // its part is done already
        color[start] = 0;
        queue<int> q;
        q.push(start);
        while (!q.empty()) {
            int node = q.front();
            q.pop();
            for (int next : graph[node]) {
                if (color[next] == -1) {
                    color[next] = 1 - color[node];     // the other colour
                    q.push(next);
                } else if (color[next] == color[node]) {
                    return false;                // an edge inside of a group
                }
            }
        }
    }
    return true;
}

int main() {
    cout << boolalpha;
    cout << isBipartite({{1, 3}, {0, 2}, {1, 3}, {0, 2, 4}, {3}}) << " ";
    cout << isBipartite({{1, 2}, {0, 2}, {0, 1, 3}, {2}}) << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Queue;

public class Main {
    static boolean isBipartite(int[][] graph) {
        int n = graph.length;
        int[] color = new int[n];
        Arrays.fill(color, -1);                      // -1: no colour yet
        for (int start = 0; start < n; start++) {
            if (color[start] != -1) continue;        // its part is done already
            color[start] = 0;
            Queue<Integer> q = new ArrayDeque<>();
            q.add(start);
            while (!q.isEmpty()) {
                int node = q.poll();
                for (int next : graph[node]) {
                    if (color[next] == -1) {
                        color[next] = 1 - color[node];     // the other colour
                        q.add(next);
                    } else if (color[next] == color[node]) {
                        return false;                // an edge inside of a group
                    }
                }
            }
        }
        return true;
    }

    public static void main(String[] args) {
        int[][] first = {{1, 3}, {0, 2}, {1, 3}, {0, 2, 4}, {3}};
        int[][] second = {{1, 2}, {0, 2}, {0, 1, 3}, {2}};
        System.out.println(isBipartite(first) + " " + isBipartite(second));
    }
}
--- Python
from collections import deque


def is_bipartite(graph):
    color = [-1] * len(graph)                    # -1: no colour yet
    for start in range(len(graph)):
        if color[start] != -1:                   # its part is done already
            continue
        color[start] = 0
        q = deque([start])
        while q:
            node = q.popleft()
            for next_node in graph[node]:
                if color[next_node] == -1:
                    color[next_node] = 1 - color[node]   # the other colour
                    q.append(next_node)
                elif color[next_node] == color[node]:
                    return False                 # an edge inside of a group
    return True


first = [[1, 3], [0, 2], [1, 3], [0, 2, 4], [3]]
second = [[1, 2], [0, 2], [0, 1, 3], [2]]
print(is_bipartite(first), is_bipartite(second))
```

It prints `true false`. Python prints `True False`, and uses the name `next_node`, because `next` is already a function there.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `color` with −1 | shows who has no colour yet | we couldn't tell new nodes from old ones |
| the loop over `start` | begins again in every separate part | only the part of node 0 would be checked |
| `color[start] != -1` | skips parts that are finished | they'd be coloured again |
| `1 - color[node]` | the opposite colour | – |
| `color[next] == color[node]` | finds an edge inside of a group | we'd always return true |
| `return true` at the very end | only then, all the edges were checked | a problem in a later part would be missed |

### Dry run

Example 1. Blue means colour 0, and green means colour 1:

```diagram
title: The colours spread
step: Start: 0 gets the colour 0
graph graph: 0 1.4 0, 1 2.8 0, 2 2.8 1.2, 3 1.4 1.2, 4 0 1.2 | edges: 0-1, 1-2, 2-3, 0-3, 3-4 | on: 0
queue q: 0
arrow: take out the 0. Its neighbours 1 and 3 get the other colour
step: node = 0
graph graph: 0 1.4 0, 1 2.8 0, 2 2.8 1.2, 3 1.4 1.2, 4 0 1.2 | edges: 0-1, 1-2, 2-3, 0-3, 3-4 | on: 0 | hit: 1, 3 | path: 0-1, 0-3
queue q: 1, 3
arrow: take out the 1. The 0 is fine, and the 2 is new
step: node = 1
graph graph: 0 1.4 0, 1 2.8 0, 2 2.8 1.2, 3 1.4 1.2, 4 0 1.2 | edges: 0-1, 1-2, 2-3, 0-3, 3-4 | on: 0, 2 | hit: 1, 3 | path: 1-2
queue q: 3, 2
arrow: take out the 3. The 0 and the 2 are fine, and the 4 is new
step: node = 3
graph graph: 0 1.4 0, 1 2.8 0, 2 2.8 1.2, 3 1.4 1.2, 4 0 1.2 | edges: 0-1, 1-2, 2-3, 0-3, 3-4 | on: 0, 2, 4 | hit: 1, 3 | path: 3-4
queue q: 2, 4
arrow: take out the 2, then the 4. Their neighbours are all green
text: The queue is empty, and every node has a colour. Return true.
```

Each edge is checked from both sides:

| node | Its colour | Neighbours | What happens |
| --- | --- | --- | --- |
| 0 | 0 | 1, 3 | both are new: colour 1 |
| 1 | 1 | 0, 2 | 0 is fine, 2 is new: colour 0 |
| 3 | 1 | 0, 2, 4 | 0 and 2 are fine, 4 is new: colour 0 |
| 2 | 0 | 1, 3 | both are fine |
| 4 | 0 | 3 | fine |

Now Example 2, the triangle:

```diagram
title: The problem in the triangle
step: 0 is blue, so 1 and 2 have to be green
graph graph: 0 0 0, 1 0 1.2, 2 1.4 0.6, 3 2.8 0.6 | edges: 0-1, 0-2, 1-2, 2-3 | on: 0 | hit: 1, 2 | path: 0-1, 0-2
queue q: 1, 2
arrow: take out the 1. Its neighbour 2 has the same colour
step: node = 1: an edge between two green nodes
graph graph: 0 0 0, 1 0 1.2, 2 1.4 0.6, 3 2.8 0.6 | edges: 0-1, 0-2, 1-2, 2-3 | on: 0 | hit: 1, 2 | path: 1-2
text: We had no choice at any point. So there's no split at all, and we return false at once.
```

And both runs, step by step:

```trace
title: First the graph that works
lang: cpp
while (!q.empty()) {
    int node = q.front();
    q.pop();
    for (int next : graph[node]) {
        if (color[next] == -1) {
            color[next] = 1 - color[node];
            q.push(next);
        } else if (color[next] == color[node]) {
            return false;
        }
    }
}
===
1 | color=[0,-1,-1,-1,-1] q=[0] | Node 0 is the start, with the colour 0.
3 | node=0 q=[] | Take out the 0.
7 | next=1 color=[0,1,-1,-1,-1] q=[1] | The 1 is new: 1 − 0 = 1.
7 | next=3 color=[0,1,-1,1,-1] q=[1,3] | The 3 is new: it gets 1, too.
3 | node=1 q=[3] | Take out the 1. Its colour is 1.
8 | next=0 | The 0 has the colour 0. That's different: fine.
7 | next=2 color=[0,1,0,1,-1] q=[3,2] | The 2 is new: 1 − 1 = 0.
3 | node=3 q=[2] | Take out the 3. Its colour is 1.
8 | next=0 | The 0 is fine.
8 | next=2 | The 2 has the colour 0: fine. This edge closes the circle.
7 | next=4 color=[0,1,0,1,0] q=[2,4] | The 4 is new: it gets 0.
3 | node=2 q=[4] | Take out the 2. Its neighbours 1 and 3 have the colour 1: fine.
3 | node=4 q=[] | Take out the 4. Its neighbour 3 has the colour 1: fine.
12 | | The queue is empty. The other starts have a colour already, so the function returns true.
```

```trace
title: Now the triangle
lang: cpp
while (!q.empty()) {
    int node = q.front();
    q.pop();
    for (int next : graph[node]) {
        if (color[next] == -1) {
            color[next] = 1 - color[node];
            q.push(next);
        } else if (color[next] == color[node]) {
            return false;
        }
    }
}
===
1 | color=[0,-1,-1,-1] q=[0] | Node 0 is the start, with the colour 0.
3 | node=0 q=[] | Take out the 0.
7 | next=1 color=[0,1,-1,-1] q=[1] | The 1 is new: colour 1.
7 | next=2 color=[0,1,1,-1] q=[1,2] | The 2 is new: colour 1.
3 | node=1 q=[2] | Take out the 1. Its colour is 1.
8 | next=0 | The 0 has the colour 0: fine.
8 | next=2 | The 2 has the colour 1, and so does the 1.
9 | | An edge inside of a group: return false.
```

### Why does it work?

- **If we return true,** then each edge was checked, and its ends have different colours. The colours are the two groups.
- **If we return false,** no split is possible. In each part, the first colour is free, and all the others are forced. So if the forced colours don't fit, then nothing fits.

There's also a nice rule behind it. Walk along a circle, and change the colour with every step. You get back with the right colour only if the number of steps is **even**:

```diagram
title: Circles with 4 and with 3 nodes
graph even: A 0 0, B 1.4 0, C 1.4 1.2, D 0 1.2 | edges: 0-1, 1-2, 2-3, 0-3 | on: 0, 2 | hit: 1, 3
graph odd: A 0 0, B 1.4 0, C 0.7 1.2 | edges: 0-1, 1-2, 0-2 | on: 0 | hit: 1 | off: 2
text: The circle with 4 nodes works. With 3 nodes, there's no colour left for C. A graph is bipartite exactly when it has **no circle with an odd number of nodes**.
```

### Time and space

Let V be the number of nodes, and E the number of edges.

**Time: O(V + E).** Every node joins the queue once, and every edge is looked at twice, once from each side.

**Space: O(V)** for the colours and the queue.

## Edge cases

### Several parts

`graph = [[1], [0], [3, 4], [2, 4], [2, 3]]`

```diagram
title: The problem is in the second part
graph graph: 0 0 0, 1 0 1.2, 2 1.8 0, 3 3.2 0, 4 2.5 1.2 | edges: 0-1, 2-3, 2-4, 3-4 | on: 0 | hit: 1
text: From 0, we only get to the 1, and everything is fine there. The triangle is only found because the loop starts again at the 2. The output is false.
```

### A node without neighbours

`graph = [[]]`: the node gets the colour 0, its list is empty, and the output is true.

### A long circle

A circle with 5 nodes isn't bipartite either. BFS goes around it on both sides, and the two sides meet at an edge with two equal colours.

## Common mistakes

> [!MISTAKE]
> **Starting only at node 0.** The graph can have several parts. Use a loop over all the nodes.

> [!MISTAKE]
> **Only checking if a node was visited.** Meeting a visited node isn't a problem. The **colour** decides.

> [!MISTAKE]
> **Returning true as soon as the first part is finished.** The other parts have to be checked, too.

> [!MISTAKE]
> **Saying that every graph with a circle is wrong.** Circles with an even number of nodes are fine. Example 1 has one.

> [!MISTAKE]
> **Using 0 for "no colour", and also as a colour.** Take −1 for "no colour yet".

## In an interview

### How to recognise it

- "Split into **two groups**", so that certain pairs aren't together.
- "Can it be coloured with two colours?"
- "Is there a circle with an odd length?"

### What to say

1. "I try to colour the graph with two colours. If one node is blue, all its neighbours have to be green."
2. "I use BFS. New nodes get the opposite colour. If a neighbour has the same colour, it's not bipartite."
3. "The graph may have several parts, so I start at every node that has no colour yet."
4. "It's O(V + E)."

### Questions they may ask next

**"Can you do it with DFS?"** Yes. The function gets a node and its colour. It calls itself for new neighbours with the other colour, and it returns false if a neighbour has the same one.

**"How do you return the two groups?"** They're in `color`: all the nodes with 0, and all the nodes with 1.

**"What about three colours?"** That's much harder. With two colours, every step is forced. With three, there are real choices, and nobody knows a fast algorithm for all graphs. Small graphs can be solved with backtracking.

**"What if the edges come one after the other?"** Union-Find can do that: all the neighbours of a node have to be in the same group, and never in the group of the node itself.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Possible Bipartition | the same question, but you build the graph first |
| Find if Path Exists in Graph | the same BFS, without colours |
| Number of Islands | also starts again in every separate part |
| Course Schedule | also looks for circles, in a directed graph |

## Check yourself

```quiz
A node has the colour 1. Which colour do its new neighbours get?
+ 0
- 1
- −1
> The opposite one: 1 − 1 = 0.
```

```quiz
Which of these circles is bipartite?
- 3 nodes
- 5 nodes
+ 6 nodes
> The number of nodes has to be even, so that the colours fit at the end.
```

```quiz
BFS sees a neighbour that was visited already. What now?
- Return false at once
+ Compare the colours
- Give it a new colour
> Only equal colours are a problem.
```

```quiz
Why is there a loop over all the nodes around the BFS?
+ The graph can have several separate parts
- BFS forgets some neighbours
- Every node has to be the start once
> BFS only gets to the nodes that are connected with the start.
```

```quiz
A graph has 10 nodes and no edges. What's the output?
+ true
- false
- It depends on the numbers
> No edge can be inside of a group, if there are no edges.
```
