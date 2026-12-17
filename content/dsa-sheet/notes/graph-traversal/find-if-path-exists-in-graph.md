## Understand the problem

You get a **graph**: some nodes, and edges that connect them. Think of cities and roads. You also get a start and a goal. Is there any way from the start to the goal?

The nodes have the numbers from 0 to n − 1. The edges are **undirected**: you can use every road in both directions.

**Input:**

- `n`, the number of nodes
- `edges`, a list of pairs. `[a, b]` means: there's an edge between a and b
- `source`, the start, and `destination`, the goal

**Output:** `true` if you can get from `source` to `destination`, otherwise `false`.

### Example 1

`n = 7`, `edges = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [5, 6]]`, `source = 0`, `destination = 4`:

```diagram
title: From 0 to 4
graph graph: 0 0 0.5, 1 1.2 0, 2 1.2 1, 3 2.4 0.5, 4 3.6 0.5, 5 4.8 0, 6 4.8 1 | edges: 0-1, 0-2, 1-3, 2-3, 3-4, 5-6 | on: 0 | hit: 4 | path: 0-1, 1-3, 3-4
text: One way is 0, 1, 3, 4. There's a second one over the 2. One is enough, so the output is **true**.
```

### Example 2

The same graph, with `destination = 6`:

```diagram
title: From 0 to 6
graph graph: 0 0 0.5, 1 1.2 0, 2 1.2 1, 3 2.4 0.5, 4 3.6 0.5, 5 4.8 0, 6 4.8 1 | edges: 0-1, 0-2, 1-3, 2-3, 3-4, 5-6 | on: 0 | off: 6
text: The nodes 5 and 6 are connected with each other, but with nobody else. So there's no way, and the output is **false**.
```

### Special inputs to keep in mind

- **The start is the goal:** we're already there. The output is true, even without any edge.
- **No edges at all:** then you can't go anywhere.
- **Circles:** 0, 1, 3, 2, 0 is a circle in our example. The program mustn't walk around in it forever.

## What you need to know first

### From a list of edges to a list of neighbours

The input is a list of pairs. If we stand on node 3 and want to know where we can go, we'd have to search through **all** the pairs. And again for the next node.

So we prepare the data first. For every node, we make a list of its neighbours. That's called an **adjacency list**:

```diagram
title: Building the adjacency list
step: 1. Every node has an empty list
map neighbours: 0 > -, 1 > -, 2 > -, 3 > -
text: The nodes 4, 5 and 6 have empty lists, too. They follow in the last step.
arrow: the edge [0, 1]: 1 is a neighbour of 0, and 0 is a neighbour of 1
step: 2. One edge makes two entries
map neighbours: 0 > 1, 1 > 0, 2 > -, 3 > - | on: 0, 1
arrow: the edge [0, 2]
step: 3. The list of 0 gets longer
map neighbours: 0 > 1 2, 1 > 0, 2 > 0, 3 > - | on: 0, 2
arrow: then [1, 3], [2, 3], [3, 4] and [5, 6]
step: 4. Finished
map neighbours: 0 > 1 2, 1 > 0 3, 2 > 0 3, 3 > 1 2 4, 4 > 3, 5 > 6, 6 > 5
text: 6 edges make 12 entries. To find out where we can go from 3, one look is enough now: 1, 2 and 4.
```

In code, it's a list of lists. `neighbours[3]` is the list with 1, 2 and 4.

### Breadth-first search (BFS)

**BFS** visits everything that can be reached from a start. It goes like a wave: first the neighbours of the start, then their neighbours, and so on.

It needs two things:

- a **queue** with the nodes that we've discovered, but haven't looked at yet. A queue is a line: new ones join at the back, and the next one leaves at the front.
- a list **visited**, with one yes or no for every node. A node that's already marked doesn't join the queue again.

| Operation | C++ | Java | Python |
| --- | --- | --- | --- |
| join at the back | `q.push(x)` | `q.add(x)` | `q.append(x)` |
| leave at the front | `q.front()`, then `q.pop()` | `q.poll()` | `q.popleft()` |

## The solution: visit everything that can be reached

### A first idea, and why it's slow

We could try out all the ways from the start: go to a neighbour, from there to the next one, and so on, without using a node twice on the same way. But the number of ways can be gigantic. In a graph with 20 nodes where everybody is connected with everybody, there are far more than a million billion of them.

We don't need the ways. We only want to know: **which nodes can be reached?** For that, it's enough to visit every node **once**.

### The intuition

Imagine you drop ink on the start node, and it flows along the edges. It colours the neighbours, then their neighbours, until it can't reach anything new. Is the goal coloured?

### The steps

1. Build the adjacency list.
2. Mark the start as visited, and put it into the queue.
3. As long as the queue isn't empty: take the front node out.
4. Is it the goal? Return true.
5. For each of its neighbours that isn't marked yet: mark it, and put it into the queue.
6. The queue is empty, and we never saw the goal: return false.

### The code

```code
--- C++
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

bool validPath(int n, const vector<vector<int>>& edges, int source,
               int destination) {
    vector<vector<int>> neighbours(n);           // n empty lists
    for (const vector<int>& edge : edges) {
        neighbours[edge[0]].push_back(edge[1]);  // in one direction
        neighbours[edge[1]].push_back(edge[0]);  // and in the other one
    }
    vector<bool> visited(n, false);
    queue<int> q;
    visited[source] = true;
    q.push(source);
    while (!q.empty()) {
        int node = q.front();                    // the next one in the line
        q.pop();
        if (node == destination) return true;    // we've arrived
        for (int next : neighbours[node]) {
            if (visited[next]) continue;         // already discovered
            visited[next] = true;                // mark it at once
            q.push(next);
        }
    }
    return false;                                // everything was visited
}

int main() {
    vector<vector<int>> edges = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}, {5, 6}};
    cout << boolalpha << validPath(7, edges, 0, 4) << " ";
    cout << validPath(7, edges, 0, 6) << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;

public class Main {
    static boolean validPath(int n, int[][] edges, int source, int destination) {
        List<List<Integer>> neighbours = new ArrayList<>();
        for (int i = 0; i < n; i++) neighbours.add(new ArrayList<>());
        for (int[] edge : edges) {
            neighbours.get(edge[0]).add(edge[1]);    // in one direction
            neighbours.get(edge[1]).add(edge[0]);    // and in the other one
        }
        boolean[] visited = new boolean[n];
        Queue<Integer> q = new ArrayDeque<>();
        visited[source] = true;
        q.add(source);
        while (!q.isEmpty()) {
            int node = q.poll();                     // the next one in the line
            if (node == destination) return true;    // we've arrived
            for (int next : neighbours.get(node)) {
                if (visited[next]) continue;         // already discovered
                visited[next] = true;                // mark it at once
                q.add(next);
            }
        }
        return false;                                // everything was visited
    }

    public static void main(String[] args) {
        int[][] edges = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}, {5, 6}};
        System.out.print(validPath(7, edges, 0, 4) + " ");
        System.out.println(validPath(7, edges, 0, 6));
    }
}
--- Python
from collections import deque


def valid_path(n, edges, source, destination):
    neighbours = [[] for _ in range(n)]          # n empty lists
    for a, b in edges:
        neighbours[a].append(b)                  # in one direction
        neighbours[b].append(a)                  # and in the other one
    visited = [False] * n
    visited[source] = True
    q = deque([source])
    while q:
        node = q.popleft()                       # the next one in the line
        if node == destination:                  # we've arrived
            return True
        for next_node in neighbours[node]:
            if visited[next_node]:               # already discovered
                continue
            visited[next_node] = True            # mark it at once
            q.append(next_node)
    return False                                 # everything was visited


edges = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [5, 6]]
print(valid_path(7, edges, 0, 4), valid_path(7, edges, 0, 6))
```

It prints `true false`. Python prints `True False`. In Python, the variable is called `next_node`, because `next` is already the name of a function there.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| **two** lines for each edge | the edge can be used in both directions | from 3 to 0, there'd be no way |
| `visited[source] = true` | the start is discovered, too | it would join the queue a second time |
| `node == destination` | stops as soon as the goal leaves the queue | – |
| `visited[next]` | no node joins twice | the circle 0, 1, 3, 2 would never end |
| mark when it **joins**, not when it leaves | two nodes can have the same neighbour | the 3 would join twice: once from the 1, once from the 2 |
| `return false` after the loop | all the nodes that can be reached were visited | – |

### Dry run

From 0 to 4. Blue is the node that we're looking at, and green means visited:

```diagram
title: BFS from 0
step: Start: 0 is marked and waits in the queue
graph graph: 0 0 0.5, 1 1.2 0, 2 1.2 1, 3 2.4 0.5, 4 3.6 0.5, 5 4.8 0, 6 4.8 1 | edges: 0-1, 0-2, 1-3, 2-3, 3-4, 5-6 | hit: 0
queue q: 0
arrow: take out the 0. Its neighbours are 1 and 2, and both are new
step: 1. node = 0
graph graph: 0 0 0.5, 1 1.2 0, 2 1.2 1, 3 2.4 0.5, 4 3.6 0.5, 5 4.8 0, 6 4.8 1 | edges: 0-1, 0-2, 1-3, 2-3, 3-4, 5-6 | on: 0 | hit: 1, 2 | path: 0-1, 0-2
queue q: 1, 2 | on: 0, 1
arrow: take out the 1. The 0 is marked already, the 3 is new
step: 2. node = 1
graph graph: 0 0 0.5, 1 1.2 0, 2 1.2 1, 3 2.4 0.5, 4 3.6 0.5, 5 4.8 0, 6 4.8 1 | edges: 0-1, 0-2, 1-3, 2-3, 3-4, 5-6 | on: 1 | hit: 0, 2, 3 | path: 1-3
queue q: 2, 3 | on: 1
arrow: take out the 2. Its neighbours 0 and 3 are both marked already
step: 3. node = 2: nothing new
graph graph: 0 0 0.5, 1 1.2 0, 2 1.2 1, 3 2.4 0.5, 4 3.6 0.5, 5 4.8 0, 6 4.8 1 | edges: 0-1, 0-2, 1-3, 2-3, 3-4, 5-6 | on: 2 | hit: 0, 1, 3
queue q: 3
arrow: take out the 3. The 1 and the 2 are marked, the 4 is new
step: 4. node = 3
graph graph: 0 0 0.5, 1 1.2 0, 2 1.2 1, 3 2.4 0.5, 4 3.6 0.5, 5 4.8 0, 6 4.8 1 | edges: 0-1, 0-2, 1-3, 2-3, 3-4, 5-6 | on: 3 | hit: 0, 1, 2, 4 | path: 3-4
queue q: 4 | on: 0
arrow: take out the 4. It's the goal: return true
```

The same in a table:

| node | Its neighbours | New ones | Queue afterwards |
| --- | --- | --- | --- |
| – | – | 0 | 0 |
| 0 | 1, 2 | 1, 2 | 1, 2 |
| 1 | 0, 3 | 3 | 2, 3 |
| 2 | 0, 3 | – | 3 |
| 3 | 1, 2, 4 | 4 | 4 |
| 4 | | | it's the goal: **true** |

With the goal 6, the first five rows are the same. Then the 4 is taken out. Its only neighbour, the 3, is marked already. Now the queue is empty, and the answer is **false**. The nodes 5 and 6 were never visited.

And every step of the search. In `visited`, 1 means yes:

```trace
title: Is there a way from 0 to 4?
lang: cpp
while (!q.empty()) {
    int node = q.front();
    q.pop();
    if (node == destination) return true;
    for (int next : neighbours[node]) {
        if (visited[next]) continue;
        visited[next] = true;
        q.push(next);
    }
}
return false;
===
1 | destination=4 visited=[1,0,0,0,0,0,0] q=[0] | The start is marked, and it's in the queue.
3 | node=0 q=[] | Take out the 0.
4 | | It isn't the goal.
7 | next=1 visited=[1,1,0,0,0,0,0] | The neighbour 1 is new: mark it.
8 | q=[1] | It joins the queue.
7 | next=2 visited=[1,1,1,0,0,0,0] | The neighbour 2 is new: mark it.
8 | q=[1,2] | It joins the queue.
3 | node=1 q=[2] | Take out the 1. It isn't the goal.
6 | next=0 | The neighbour 0 is marked already: skip it.
7 | next=3 visited=[1,1,1,1,0,0,0] | The neighbour 3 is new: mark it.
8 | q=[2,3] | It joins the queue.
3 | node=2 q=[3] | Take out the 2. It isn't the goal.
6 | next=0 | The 0 is marked: skip it.
6 | next=3 | The 3 is marked as well, because the 1 has discovered it. Skip it.
3 | node=3 q=[] | Take out the 3. It isn't the goal.
6 | next=1 | The 1 is marked: skip it.
6 | next=2 | The 2 is marked: skip it.
7 | next=4 visited=[1,1,1,1,1,0,0] | The neighbour 4 is new: mark it.
8 | q=[4] | It joins the queue.
3 | node=4 q=[] | Take out the 4.
4 | | It's the goal: return true.
```

### Why does it work?

- **If we return true,** then we've reached the goal by only walking along edges. So there's a way.
- **If there's a way, we find it.** The start joins the queue. And when a node on the way leaves the queue, the next one on the way gets marked, if it isn't already. So the marks go along the whole way, up to the goal.
- **It ends,** because every node joins the queue at most once.

### Time and space

Let V be the number of nodes (here, n), and E the number of edges.

**Time: O(V + E).** Building the lists takes one step for each node and each edge. In the search, every node leaves the queue at most once. And every edge is looked at at most twice, once from each side.

**Space: O(V + E).** The adjacency list has 2 · E entries. `visited` and the queue have at most V.

## Edge cases

### The start is the goal

`n = 1`, `edges = []`, from 0 to 0: the 0 joins the queue, leaves it, and it's the goal. The output is true. That's why we check the node **when it leaves**, and the start isn't a special case.

### No edges

`n = 3`, `edges = []`, from 0 to 2: the 0 has no neighbours. The queue is empty after one round, so the output is false.

### The goal has no edges

```diagram
title: From 0 to 2
graph graph: 0 0 0, 1 1.2 0, 2 2.4 0 | edges: 0-1 | on: 0 | off: 2
text: The 2 is in no list at all. It can't be discovered, so the output is false.
```

## Common mistakes

> [!MISTAKE]
> **Adding each edge only in one direction.** `[0, 1]` also means that you can go from 1 to 0.

> [!MISTAKE]
> **Forgetting `visited`.** The 0 puts the 1 into the queue, the 1 puts the 0 into it, and so on, forever. With a goal that can't be reached, the program never ends.

> [!MISTAKE]
> **Marking a node only when it leaves the queue.** The result is still right, but nodes join several times. In a large graph, the queue gets huge.

> [!MISTAKE]
> **Only looking at the direct neighbours of the start.** The way may have many steps.

> [!MISTAKE]
> **In Python, writing `[[]] * n`.** Then there's only **one** list, and all the nodes share it. Write `[[] for _ in range(n)]`.

## In an interview

### How to recognise it

- "Is there a way from A to B?", "are these two connected?": BFS or DFS from A.
- The input is a list of pairs: build an adjacency list first.

### What to say

1. "I turn the edges into an adjacency list, and add every edge in both directions."
2. "Then I run a BFS from the source, with a queue and a visited list."
3. "If I reach the destination, I return true. If the queue gets empty before, there's no path."
4. "Every node and every edge is handled a constant number of times, so it's O(V + E)."

### Questions they may ask next

**"Can you use DFS, too?"** Yes. Instead of the queue, a function calls itself for every neighbour that isn't marked. For the question "can I reach it?", both are equally good.

**"What's the length of the shortest way?"** Then BFS is the right choice. Store the distance of every node: the distance of the node that discovered it, plus 1.

**"What if there are many questions for the same graph?"** Then don't search every time. Find the groups of connected nodes once, and give each group a number. Two nodes are connected if their numbers are equal. **Union-Find** is a data structure for exactly that, and it even works while new edges are being added.

**"What if the edges are directed?"** Then add each edge only in its own direction. The search stays the same.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Flood Fill | visits everything that's connected, in a grid |
| Number of Islands | counts the connected groups |
| Clone Graph | BFS or DFS over a graph with circles |
| Number of Provinces | counts the groups, also with Union-Find |

## Check yourself

```quiz
How many entries does the adjacency list have for 5 undirected edges?
- 5
+ 10
- 25
> Every edge is in two lists, once for each of its ends.
```

```quiz
When do we mark a node as visited?
+ When it joins the queue
- When it leaves the queue
- When all its neighbours are done
> Then no other node can put it into the queue a second time.
```

```quiz
The queue is empty, and the goal wasn't found. What do we know?
- The graph has no edges
- We have to start again from another node
+ The goal can't be reached from the start
> Everything that can be reached has been in the queue.
```

```quiz
In our example, the 3 is a neighbour of 1 and of 2. Who puts it into the queue?
+ Only the 1, because it's looked at first
- Both of them
- Only the 2
> When the 2 looks at it, the 3 is marked already.
```

```quiz
Why is the time O(V + E), and not O(V · E)?
- The queue is fast
+ For each node, we only look at its own edges, and not at all of them
- E is always smaller than V
> All the lists together have 2 · E entries, and each entry is looked at once.
```
