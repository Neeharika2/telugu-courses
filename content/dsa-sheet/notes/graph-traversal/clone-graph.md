## Understand the problem

You get one node of a **graph**. A graph has nodes, and edges that connect them. Here, every node is an object with two fields:

- `val`, its number
- `neighbors`, the list of the nodes that it's connected with

Make a **complete copy** of the graph, and return the copy of the given node.

Complete means: every node is new. No node of the copy may point to a node of the original. This is also called a **deep copy**.

**Input:** `node`, one node of the graph. From there, all the others can be reached.

**Output:** the copy of this node.

### Example 1

```diagram
title: A graph with 4 nodes, and its copy
graph original: 1 0 0, 2 0 1.4, 3 1.2 0.7, 4 2.4 0.7 | edges: 0-1, 0-2, 1-2, 2-3 | on: 0 | at: node=0
graph copy: 1' 0 0, 2' 0 1.4, 3' 1.2 0.7, 4' 2.4 0.7 | edges: 0-1, 0-2, 1-2, 2-3 | hit: 0 | at: output=0
text: The copy has the same numbers, and the same connections. I write 1' for the copy of 1. It's another object, at another place in the memory.
```

### Example 2

```diagram
title: This is not a complete copy
graph wrong: 1' 0 0.7, 2 1.4 0, 3 1.4 1.4, 4 2.6 1.4 | edges: 0>1, 0>2, 1-2, 2-3 | hit: 0 | off: 1, 2, 3
text: Here, only the first node is new. Its list still points to the **old** nodes 2 and 3. If somebody changes the old 2, the "copy" changes, too. That's called a shallow copy, and it isn't what we want.
```

### Special inputs to keep in mind

- **The graph is empty:** the input is `null`. The output is `null`, too.
- **Only one node, without neighbours:** one new node with an empty list.
- **Circles:** 1, 2, 3, 1 is a circle in our example. The program mustn't walk around in it forever.

## What you need to know first

### Variables with objects hold an arrow

In the memory, a node is stored at some place. A variable like `node` only holds an **arrow** to this place: a pointer in C++, a reference in Java and Python.

```diagram
title: Two ways to "copy"
step: b = a copies only the arrow
list object: [7] | at: a=0 b=0
text: There's still only one object. A change through b can be seen through a.
arrow: to get a second object, we have to create one
step: b = new Node(a.val)
list first: [7] | at: a=0
list second: [7] | at: b=0
text: Now there are two objects. They have the same number, but they're independent.
```

So for every old node, `new Node(...)` has to run **exactly once**.

### A map from old to new

A **hash map** stores pairs: a key and its value. You give it the key, and get the value back at once, in O(1) on average. Here, the key is an old node, and the value is its copy:

```diagram
title: The map copies
map copies: 1 > 1', 2 > 2' | on: 1
text: "Is there already a copy of 2?" Yes, it's 2'. "And of 3?" No, 3 isn't in the map.
```

The key is the node itself, so the arrow, and not its number.

| Question | C++ | Java | Python |
| --- | --- | --- | --- |
| is it in there? | `copies.count(x)` | `copies.containsKey(x)` | `x in copies` |
| read the value | `copies[x]` | `copies.get(x)` | `copies[x]` |
| store a pair | `copies[x] = y` | `copies.put(x, y)` | `copies[x] = y` |

### Depth-first search (DFS)

**DFS** visits all the nodes that can be reached. A function handles one node, and calls itself for each neighbour. Because of circles, it has to know which nodes were visited already. In this question, the map tells us that.

## The solution: DFS with a map from old to new

### A first idea, and why it's wrong

A function creates a copy of the node, and calls itself for all the neighbours:

```diagram
title: Copying without a memory
graph calls: copy(1) 0 0, copy(2) 1.9 0, copy(1) 3.8 0, copy(2) 5.7 0 | edges: 0>1, 1>2, 2>3 | off: 2, 3
text: The 1 calls the 2, and the 2 calls the 1 again, because it's its neighbour. This never ends. And each time, there'd be one more copy of the 1.
```

### The intuition

Imagine you copy a drawing of a city. Whenever you meet a place for the first time, you draw a new one, and write it down in a list: "old place, new place". If you come to the same place again on another road, you look at your list. You don't draw it again, you only draw the **road** to the copy that's already there.

So the function `copyOf(node)` promises: "I give you **the** copy of this node."

- Is it in the map already? Return it.
- Otherwise, create it, **write it into the map at once**, and then fill its list of neighbours.

> [!IMPORTANT]
> The copy has to be in the map **before** we go to the neighbours, although its own list is still empty. Only then, a neighbour that comes back to us finds it.

### The steps

1. Is the input `null`? Return `null`.
2. Create an empty map `copies`, and call `copyOf` for the given node.
3. `copyOf(node)`: is the node in the map? Return its copy.
4. Otherwise, create a new node with the same number, and store it in the map.
5. For each old neighbour: get its copy with `copyOf`, and add it to the new list.
6. Return the copy.

### The code

```code
--- C++
#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

struct Node {
    int val;
    vector<Node*> neighbors;
    Node(int v) : val(v) {}
};

Node* copyOf(Node* node, unordered_map<Node*, Node*>& copies) {
    if (copies.count(node)) return copies[node]; // it exists already
    Node* copy = new Node(node->val);            // a new object
    copies[node] = copy;                         // before the neighbours!
    for (Node* next : node->neighbors) {
        copy->neighbors.push_back(copyOf(next, copies));
    }
    return copy;
}

Node* cloneGraph(Node* node) {
    if (node == nullptr) return nullptr;         // an empty graph
    unordered_map<Node*, Node*> copies;          // old node -> new node
    return copyOf(node, copies);
}

void connect(Node* a, Node* b) {                 // only to build the example
    a->neighbors.push_back(b);
    b->neighbors.push_back(a);
}

int main() {
    vector<Node*> old;
    for (int v = 1; v <= 4; v++) old.push_back(new Node(v));
    connect(old[0], old[1]);                     // 1 and 2
    connect(old[0], old[2]);                     // 1 and 3
    connect(old[1], old[2]);                     // 2 and 3
    connect(old[2], old[3]);                     // 3 and 4

    Node* copy = cloneGraph(old[0]);             // the copy of 1
    Node* third = copy->neighbors[1];            // the copy of 3
    cout << third->val << " is connected with";
    for (Node* next : third->neighbors) cout << " " << next->val;
    cout << "\nSame object as the old one: " << boolalpha << (third == old[2]);
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Node {
    int val;
    List<Node> neighbors = new ArrayList<>();
    Node(int v) { val = v; }
}

public class Main {
    static Node copyOf(Node node, Map<Node, Node> copies) {
        if (copies.containsKey(node)) return copies.get(node);   // it exists
        Node copy = new Node(node.val);              // a new object
        copies.put(node, copy);                      // before the neighbours!
        for (Node next : node.neighbors) {
            copy.neighbors.add(copyOf(next, copies));
        }
        return copy;
    }

    static Node cloneGraph(Node node) {
        if (node == null) return null;               // an empty graph
        return copyOf(node, new HashMap<>());        // the map: old node -> new node
    }

    static void connect(Node a, Node b) {            // only to build the example
        a.neighbors.add(b);
        b.neighbors.add(a);
    }

    public static void main(String[] args) {
        Node[] old = new Node[4];
        for (int v = 1; v <= 4; v++) old[v - 1] = new Node(v);
        connect(old[0], old[1]);                     // 1 and 2
        connect(old[0], old[2]);                     // 1 and 3
        connect(old[1], old[2]);                     // 2 and 3
        connect(old[2], old[3]);                     // 3 and 4

        Node copy = cloneGraph(old[0]);              // the copy of 1
        Node third = copy.neighbors.get(1);          // the copy of 3
        System.out.print(third.val + " is connected with");
        for (Node next : third.neighbors) System.out.print(" " + next.val);
        System.out.println("\nSame object as the old one: " + (third == old[2]));
    }
}
--- Python



class Node:
    def __init__(self, val):
        self.val = val
        self.neighbors = []


def copy_of(node, copies):
    if node in copies:                           # it exists already
        return copies[node]
    copy = Node(node.val)                        # a new object
    copies[node] = copy                          # before the neighbours!
    for next_node in node.neighbors:
        copy.neighbors.append(copy_of(next_node, copies))
    return copy


def clone_graph(node):
    if node is None:                             # an empty graph
        return None
    return copy_of(node, {})                     # the map: old node -> new node


def connect(a, b):                               # only to build the example
    a.neighbors.append(b)
    b.neighbors.append(a)


old = [Node(v) for v in range(1, 5)]
connect(old[0], old[1])                      # 1 and 2
connect(old[0], old[2])                      # 1 and 3
connect(old[1], old[2])                      # 2 and 3
connect(old[2], old[3])                      # 3 and 4

copy = clone_graph(old[0])                   # the copy of 1
third = copy.neighbors[1]                    # the copy of 3
print(third.val, "is connected with", *[n.val for n in third.neighbors])
print("Same object as the old one:", third is old[2])
```

It prints:

```text
3 is connected with 1 2 4
Same object as the old one: false
```

Python prints `False`. The field is written `neighbors`, because LeetCode's class `Node` uses this spelling.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `node == nullptr` | an empty graph has nothing to copy | `node->val` would crash |
| `copies.count(node)` | gives back the copy that exists | endless calls in a circle, and double copies |
| `new Node(node->val)` | creates the new object | – |
| `copies[node] = copy` **before** the loop | a neighbour that comes back finds it | endless calls |
| `push_back(copyOf(next))` | the new list points to **new** nodes | with `push_back(next)`, it'd be a shallow copy |
| `&` at `copies` in C++ | all the calls use the same map | each call would have its own map, and forget the copies of the others |

### Dry run

The old lists are 1: [2, 3], 2: [1, 3], 3: [1, 2, 4] and 4: [3]. The arrows show which new lists are filled so far:

```diagram
title: The copy grows
step: 1. copyOf(1), then copyOf(2): both are new
graph copy: 1' 0 0, 2' 0 1.4 | on: 1 | hit: 0
map copies: 1 > 1', 2 > 2'
arrow: the first neighbour of 2 is the 1. It's in the map: add 1' to the list of 2'
step: 2. The first arrow
graph copy: 1' 0 0, 2' 0 1.4 | edges: 1>0 | on: 1 | hit: 0 | path: 1-0
map copies: 1 > 1', 2 > 2'
arrow: the second neighbour of 2 is the 3. It isn't in the map: copyOf(3) creates it
step: 3. 3' gets its arrows to 1' and 2'
graph copy: 1' 0 0, 2' 0 1.4, 3' 1.2 0.7 | edges: 1>0, 2>0, 2>1 | on: 2 | hit: 0, 1 | path: 2-0, 2-1
map copies: 1 > 1', 2 > 2', 3 > 3'
arrow: the third neighbour of 3 is the 4. It's new: copyOf(4) creates it, and 4' gets its arrow to 3'
step: 4. All the copies exist
graph copy: 1' 0 0, 2' 0 1.4, 3' 1.2 0.7, 4' 2.4 0.7 | edges: 1>0, 2>0, 2>1, 3>2 | on: 3 | hit: 0, 1, 2 | path: 3-2
map copies: 1 > 1', 2 > 2', 3 > 3', 4 > 4'
arrow: now the calls return, one after the other. 3' gets 4', then 2' gets 3', then 1' gets 2'. At last, the 1 asks for the 3: it's in the map
step: 5. Finished
graph copy: 1' 0 0, 2' 0 1.4, 3' 1.2 0.7, 4' 2.4 0.7 | edges: 0-1, 0-2, 1-2, 2-3 | hit: 0, 1, 2, 3
text: Each line stands for two arrows, one in each direction. All of them point to new nodes.
```

All the 9 calls:

| Call | Called by | In the map? | What happens |
| --- | --- | --- | --- |
| copyOf(1) | cloneGraph | no | create 1' |
| copyOf(2) | 1 | no | create 2' |
| copyOf(1) | 2 | **yes** | return 1' |
| copyOf(3) | 2 | no | create 3' |
| copyOf(1) | 3 | **yes** | return 1' |
| copyOf(2) | 3 | **yes** | return 2' |
| copyOf(4) | 3 | no | create 4' |
| copyOf(3) | 4 | **yes** | return 3' |
| copyOf(3) | 1 | **yes** | return 3' |

And every step, with the open calls. `copies` shows which nodes are in the map, and `list1` to `list4` are the new lists of neighbours. `add` is short for `neighbors.push_back`:

```trace
title: Cloning the graph
lang: cpp
frame: cloneGraph
Node* copyOf(Node* node) {
    if (copies.count(node)) return copies[node];
    Node* copy = new Node(node->val);
    copies[node] = copy;
    for (Node* next : node->neighbors) {
        copy->add(copyOf(next));
    }
    return copy;
}
===
1 | copies=[] list1=[] list2=[] list3=[] list4=[] | The map is empty.
1 | call:"copyOf(1)" node=1 | The given node.
4 | ^copies=[1] | 1 isn't in the map: create 1' and store it.
5 | next=2 | The first neighbour of 1.
1 | call:"copyOf(2)" node=2 | Ask for the copy of 2.
4 | ^copies=[1,2] | Not in the map: create 2' and store it.
6 | next=1 ^list2=[1] | 1 is in the map. So copyOf(1) returns 1' at once, and it joins the list of 2'.
5 | next=3 | The next neighbour of 2.
1 | call:"copyOf(3)" node=3 | Ask for the copy of 3.
4 | ^copies=[1,2,3] | Not in the map: create 3' and store it.
6 | next=1 ^list3=[1] | 1 is in the map.
6 | next=2 ^list3=[1,2] | 2 is in the map, too. Its list isn't complete yet, but that doesn't matter: we only need the arrow.
5 | next=4 | The next neighbour of 3.
1 | call:"copyOf(4)" node=4 | Ask for the copy of 4.
4 | ^copies=[1,2,3,4] | Not in the map: create 4' and store it.
6 | next=3 ^list4=[3] | 3 is in the map.
8 | ret | Return 4'.
6 | ^list3=[1,2,4] | It joins the list of 3'.
8 | ret | Return 3'.
6 | ^list2=[1,3] | It joins the list of 2'.
8 | ret | Return 2'.
6 | ^list1=[2] | It joins the list of 1'.
6 | next=3 ^list1=[2,3] | The second neighbour of 1 is the 3. It's in the map.
8 | ret | Return 1'. The copy is complete.
```

### Why does it work?

- **Every node is copied exactly once.** The first call creates the copy, and stores it at once. All the later calls find it in the map.
- **Every connection is copied.** For each entry in an old list, we add exactly one entry to the new list, in the same order.
- **No arrow leads back to the original.** The new lists only get results of `copyOf`, and these are always new nodes.
- **It ends,** because only the first call for a node runs the loop.

### Time and space

Let V be the number of nodes, and E the number of edges.

**Time: O(V + E).** Every node is created once. Every edge is in two lists, so there are 2 · E entries, and each of them makes one call. In our example: 2 · 4 + 1 from the beginning = 9 calls.

**Space: O(V)** for the map and the open calls. The copy itself needs O(V + E), but that's the output.

## Edge cases

### An empty graph

The input is `null`. Without the first check, `node->val` would crash.

### One node

`neighbors` is empty. So the loop doesn't run, and we return one new node with an empty list.

### Two nodes with the same number

In this question, all the numbers are different. But our map uses the node itself as the key, so it would work even with equal numbers. A map with `val` as the key would mix them up.

## Common mistakes

> [!MISTAKE]
> **Writing into the map after the loop.** Then, the circle 1, 2, 1 doesn't find the copy, and the calls never end.

> [!MISTAKE]
> **Adding the old neighbour to the new list.** `copy->neighbors.push_back(next)` compiles, and the numbers look right. But the copy points into the original.

> [!MISTAKE]
> **Using a visited set instead of a map.** Then we'd know that a node was copied, but not **where** its copy is.

> [!MISTAKE]
> **Creating a new node for every entry of a list.** The 3 is in three lists. That would give three different copies of it.

> [!MISTAKE]
> **Forgetting the `null` input.** An empty graph is a valid input. Reading its `val` crashes the program.

## In an interview

### How to recognise it

- "Make a deep copy" of something with arrows: a graph, or a list with extra pointers.
- Objects can be reached on several ways, or there are circles: use a **map from old to new**.

### What to say

1. "I traverse the graph with DFS, and keep a map from each old node to its copy."
2. "If a node is in the map, I return its copy. Otherwise I create it, and store it before I visit the neighbours. That handles circles."
3. "Each new list gets the copies of the neighbours."
4. "Every node and edge is handled once or twice, so it's O(V + E)."

### Questions they may ask next

**"Can you do it with BFS?"** Yes. Create the copy of the start, and put the old node into a queue. Take out a node. For each neighbour that isn't in the map: create its copy, and put the neighbour into the queue. In every case, add the copy to the new list.

**"What if the graph isn't connected?"** From one node, we only reach its own part. Then we'd need a list of all the nodes, and call `copyOf` for each of them, with the same map.

**"What if the graph is very large?"** A long chain means many open calls, and the memory for calls is limited. Use BFS then.

**"How would you test that it's a deep copy?"** Walk through both graphs at the same time. The numbers and the lengths of the lists must be equal, and no new node may be the same object as an old one.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Copy List with Random Pointer | the same map from old to new, for a linked list |
| Find if Path Exists in Graph | visits a graph with circles |
| Clone N-ary Tree | a copy without a map, because a tree has no circles |

## Check yourself

```quiz
When is the copy stored in the map?
+ Right after it's created, before the neighbours
- After all the neighbours are done
- Only if there's a circle
> A neighbour may come back to this node while we're still working on it.
```

```quiz
What does copyOf do if the node is in the map already?
- It creates a second copy
+ It returns the copy that exists
- It returns null
> So each node has exactly one copy.
```

```quiz
A node is in the lists of 5 other nodes. How many copies of it are created?
- 5
- 6
+ 1
> All 5 new lists point to the same copy.
```

```quiz
What's wrong with copy->neighbors = node->neighbors?
+ The new list points to the old nodes
- It doesn't compile
- The order of the neighbours changes
> Only the arrows are copied, not the nodes.
```

```quiz
Why does a tree need no such map?
- Trees are smaller
+ In a tree, each node can be reached from above on only one way
- Trees have no numbers
> Nobody comes to the same node twice.
```
