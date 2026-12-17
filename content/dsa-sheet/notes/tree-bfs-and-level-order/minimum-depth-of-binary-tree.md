## Understand the problem

You get a binary tree. Start at the root and walk down to a **leaf**. A leaf is a node without children. How many nodes are on the **shortest** way?

This number is called the **minimum depth**. We count nodes, and the root counts as 1.

**Input:** `root`, the top node of the tree. It's null if the tree is empty.

**Output:** the number of nodes on the shortest way from the root to a leaf.

### Example 1

```diagram
title: root = [8, 3, 12, 1, 6, null, null, 4]
tree: 8, 3, 12, 1, 6, null, null, 4 | hit: 0, 2 | path: 0-2 | note: 2=leaf, 4=leaf, 7=leaf
text: There are three leaves: 12, 6 and 4. The way to 12 has 2 nodes: 8 and 12. The ways to 6 and 4 are longer. The output is **2**.
```

### Example 2: be careful with a missing child

```diagram
title: root = [1, null, 2, null, 3]
tree: 1, nil, 2, nil, 3 | hit: 0, 2, 4 | path: 0-2, 2-4 | note: 4=leaf
text: 1 has no left child, but it isn't a leaf, because it has a right child. The only leaf is 3. The output is **3**, and not 1.
```

### Special inputs to keep in mind

- **An empty tree:** the answer is 0.
- **Only the root:** it's a leaf itself. The answer is 1.
- **Chains**, like Example 2: there's only one way.

## What you need to know first

### A binary tree, in short

A **binary tree** is made of **nodes**. Every node has a value, and up to two **children**: a left one and a right one.

```diagram
title: Written as a list: [4, 9, 1, null, null, 7]
tree: 4, 9, 1, null, null, 7
text: 4 is the **root**, the node at the top. 9 and 7 are **leaves**: they have no children. 1 and 7 together are the **right subtree** of 4.
```

- The list names the nodes level by level, from left to right. `null` means "there's no child here".
- In the code, every node has `val`, `left` and `right`. A missing child is `null` (`nullptr` in C++, `None` in Python).

```code
--- C++
struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x, TreeNode* l = nullptr, TreeNode* r = nullptr)
        : val(x), left(l), right(r) {}
};
--- Java
class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int x) { val = x; }
    TreeNode(int x, TreeNode l, TreeNode r) { val = x; left = l; right = r; }
}
--- Python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
```

### Recursion, in short

Every subtree is a small tree itself. So a function can solve a tree by calling **itself** for the left and for the right subtree. That's called **recursion**. It needs a **base case** where it stops: usually an empty tree.

While a call waits for the answer of another call, the computer keeps it on the **call stack**.

If trees or recursion are new to you, read [Maximum Depth of Binary Tree](/courses/data-structures-and-algorithms/tree-dfs-and-bst/maximum-depth-of-binary-tree) first. It explains both slowly.

### Levels

All the nodes with the same distance from the root form a **level**:

```diagram
title: The levels of the tree
tree: 8, 3, 12, 1, 6, null, null, 4 | note: 0=level 1, 1=level 2, 2=level 2, 3=level 3, 4=level 3, 7=level 4
text: The depth of a node is the number of its level. So we look for the first level that has a leaf.
```

### What's a queue?

A **queue** works like the line at a ticket counter:

- New people join at the **back**.
- The person at the **front** is served next, and leaves the line.

```diagram
title: Join at the back, leave at the front
step: Start: 5 came first, then 8
queue q: 5, 8
step: 3 joins at the back
queue q: 5, 8, 3 | on: 2
step: The front one leaves. That's the 5.
queue q: 8, 3
text: The first one in is also the first one out. (In a stack, it's the other way round: the **last** one in is the first one out.)
```

This is how you use a queue in code:

```code
--- C++
queue<int> q;
q.push(5);                    // join at the back
q.push(8);
int x = q.front();            // look at the front: 5
q.pop();                      // the front one leaves
bool nobody = q.empty();      // false: 8 is still there
int size = q.size();          // 1
--- Java
Queue<Integer> q = new ArrayDeque<>();
q.add(5);                     // join at the back
q.add(8);
int x = q.poll();             // the front one leaves, and you get it: 5
boolean nobody = q.isEmpty(); // false: 8 is still there
int size = q.size();          // 1
--- Python
from collections import deque

q = deque()
q.append(5)                   # join at the back
q.append(8)
x = q.popleft()               # the front one leaves, and you get it: 5
nobody = len(q) == 0          # False: 8 is still there
size = len(q)                 # 1
```

In C++ you need two steps: `front()` only looks, and `pop()` only removes. Every operation takes O(1) time: one small step, however long the queue is.

In Python, please don't use a normal list as a queue. `list.pop(0)` has to move all the other values one place to the left, and that's slow.

## The solution: walk level by level

### A first idea, and why it does too much

We could look at all the ways from the root to a leaf, and take the shortest one. That's correct, but it visits **every** node. Imagine a root with a leaf on its left, and a million nodes on its right. After one look to the left, the answer is clear. Why walk through the million?

### The intuition

Walk through the tree **level by level**: first the root, then all its children, then all their children, and so on. The **first leaf** that we meet is on the highest possible level. So we can stop at once.

This way of walking is called **breadth-first search**, or **BFS**: first in breadth, then in depth.

### How does the queue help?

The queue remembers which nodes must still be visited, in the right order. When we visit a node, its children join at the back. So they wait until all the nodes of the current level are finished.

```diagram
title: The queue keeps the levels in order
step: Only the root is waiting
tree: 8, 3, 12, 1, 6, null, null, 4 | on: 0
queue q: 8 | on: 0
step: Visit 8. Its children 3 and 12 join.
tree: 8, 3, 12, 1, 6, null, null, 4 | off: 0 | on: 1, 2
queue q: 3, 12 | on: 0, 1
step: Visit 3. Its children 1 and 6 join, but behind 12!
tree: 8, 3, 12, 1, 6, null, null, 4 | off: 0, 1 | on: 2 | hit: 3, 4
queue q: 12, 1, 6 | on: 0 | hit: 1, 2
text: 12 is on level 2, and 1 and 6 are on level 3. So 12 comes first. That's exactly what we want.
```

### How do we know where a level ends?

In the last picture, nodes of two levels are in the queue together. Where does one level end, and where does the next one start?

There's a simple trick:

> [!IMPORTANT]
> At the moment when a level starts, the queue contains **exactly the nodes of this level**. So write down its size, and take out exactly that many nodes.

All the nodes that join in the meantime belong to the next level.

### The steps

1. If the tree is empty, return 0.
2. Put the root into the queue. Set `depth = 0`.
3. While the queue isn't empty, a new level starts:
   - Add 1 to `depth`.
   - Write down `size`, the number of nodes in the queue.
   - Do this `size` times: take the front node out. If it's a leaf, return `depth`. Otherwise its children join the queue.

### The code

```code
--- C++
#include <iostream>
#include <queue>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x, TreeNode* l = nullptr, TreeNode* r = nullptr)
        : val(x), left(l), right(r) {}
};

int minDepth(TreeNode* root) {
    if (root == nullptr) return 0;
    queue<TreeNode*> q;
    q.push(root);
    int depth = 0;
    while (!q.empty()) {
        depth++;                               // a new level starts
        int size = q.size();                   // this many nodes belong to it
        for (int i = 0; i < size; i++) {
            TreeNode* node = q.front();
            q.pop();
            if (node->left == nullptr && node->right == nullptr) {
                return depth;                  // the first leaf
            }
            if (node->left != nullptr) q.push(node->left);
            if (node->right != nullptr) q.push(node->right);
        }
    }
    return depth;                              // never reached
}

int main() {
    TreeNode* one = new TreeNode(1, new TreeNode(4));
    TreeNode* three = new TreeNode(3, one, new TreeNode(6));
    TreeNode* root = new TreeNode(8, three, new TreeNode(12));
    TreeNode* two = new TreeNode(2, nullptr, new TreeNode(3));
    TreeNode* chain = new TreeNode(1, nullptr, two);
    cout << minDepth(root) << "\n";
    cout << minDepth(chain) << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Queue;

class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int x) { val = x; }
    TreeNode(int x, TreeNode l, TreeNode r) { val = x; left = l; right = r; }
}

public class Main {
    static int minDepth(TreeNode root) {
        if (root == null) return 0;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.add(root);
        int depth = 0;
        while (!q.isEmpty()) {
            depth++;                               // a new level starts
            int size = q.size();                   // this many nodes belong to it
            for (int i = 0; i < size; i++) {
                TreeNode node = q.poll();
                if (node.left == null && node.right == null) {
                    return depth;                  // the first leaf
                }
                if (node.left != null) q.add(node.left);
                if (node.right != null) q.add(node.right);
            }
        }
        return depth;                              // never reached
    }

    public static void main(String[] args) {
        TreeNode one = new TreeNode(1, new TreeNode(4), null);
        TreeNode three = new TreeNode(3, one, new TreeNode(6));
        TreeNode root = new TreeNode(8, three, new TreeNode(12));
        TreeNode chain = new TreeNode(1, null, new TreeNode(2, null, new TreeNode(3)));
        System.out.println(minDepth(root));
        System.out.println(minDepth(chain));
    }
}
--- Python
from collections import deque


class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def min_depth(root):
    if root is None:
        return 0
    q = deque([root])
    depth = 0
    while q:                                   # while the queue isn't empty
        depth += 1                             # a new level starts
        size = len(q)                          # this many nodes belong to it
        for _ in range(size):
            node = q.popleft()
            if node.left is None and node.right is None:
                return depth                   # the first leaf
            if node.left is not None:
                q.append(node.left)
            if node.right is not None:
                q.append(node.right)
    return depth                               # never reached


three = TreeNode(3, TreeNode(1, TreeNode(4)), TreeNode(6))
root = TreeNode(8, three, TreeNode(12))
chain = TreeNode(1, None, TreeNode(2, None, TreeNode(3)))
print(min_depth(root))
print(min_depth(chain))
```

It prints `2` and `3`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `root == nullptr` | an empty tree has depth 0 | we would read the children of nothing |
| `q.push(root)` | the first level is only the root | the loop would never start |
| `depth++` | one level deeper | – |
| `size = q.size()` | the number of nodes on this level | – |
| `q.front()`, `q.pop()` | takes the next node out | the same node would be visited forever |
| both children are null | it's a leaf: finished | – |
| `!= nullptr` before `push` | only real nodes join | null would land in the queue |

Why must `size` be saved **before** the inner loop? Because the queue grows while we work. With `i < q.size()`, the loop would also count nodes of the next level.

The last `return` is never reached, because every tree that isn't empty has a leaf. C++ and Java still want a value at the end of the function.

### Dry run: root = [8, 3, 12, 1, 6, null, null, 4]

```diagram
title: Until the first leaf
step: Level 1 starts. One node is waiting.
tree: 8, 3, 12, 1, 6, null, null, 4 | on: 0
queue q: 8 | on: 0
vars: depth = 1, size = 1
step: Take 8 out. It isn't a leaf. 3 and 12 join.
tree: 8, 3, 12, 1, 6, null, null, 4 | off: 0
queue q: 3, 12
vars: depth = 1, size = 1
step: Level 2 starts. Two nodes are waiting.
tree: 8, 3, 12, 1, 6, null, null, 4 | off: 0 | on: 1, 2
queue q: 3, 12 | on: 0, 1
vars: depth = 2, size = 2
step: Take 3 out. It isn't a leaf. 1 and 6 join.
tree: 8, 3, 12, 1, 6, null, null, 4 | off: 0, 1 | on: 2
queue q: 12, 1, 6 | on: 0
vars: depth = 2, size = 2
step: Take 12 out. It has no children: a leaf!
tree: 8, 3, 12, 1, 6, null, null, 4 | off: 0, 1 | hit: 2
queue q: 1, 6
vars: depth = 2, size = 2 | hit: 0
text: Return **2**. The nodes 1, 6 and 4 were never visited.
```

Line by line. The queue holds nodes. Here you see their values, with the front on the left:

```trace
title: root = [8, 3, 12, 1, 6, null, null, 4]
lang: cpp
queue<TreeNode*> q;
q.push(root);
int depth = 0;
while (!q.empty()) {
    depth++;
    int size = q.size();
    for (int i = 0; i < size; i++) {
        TreeNode* node = q.front();
        q.pop();
        if (node->left == nullptr && node->right == nullptr) {
            return depth;
        }
        if (node->left != nullptr) q.push(node->left);
        if (node->right != nullptr) q.push(node->right);
    }
}
===
1 | q=[] | Nobody is waiting.
2 | q=[8] | The root joins.
3 | depth=0 | No level has started yet.
4 | | The queue isn't empty.
5 | depth=1 | Level 1 starts.
6 | size=1 | One node belongs to it.
7 | i=0 | The first and only round.
8 | node=8 | Look at the front.
9 | q=[] | 8 leaves the queue.
10 | | 8 has children: it isn't a leaf.
13 | q=[3] | Its left child joins.
14 | q=[3,12] | Its right child joins.
7 | -i -node | i is 1, so the level is finished.
4 | | The queue isn't empty.
5 | depth=2 | Level 2 starts.
6 | size=2 | Two nodes belong to it.
7 | i=0 | The first round.
8 | node=3 | Look at the front.
9 | q=[12] | 3 leaves the queue.
10 | | 3 has children: it isn't a leaf.
13 | q=[12,1] | Its left child joins at the back.
14 | q=[12,1,6] | Its right child joins, too.
7 | i=1 | The second round.
8 | node=12 | Look at the front.
9 | q=[1,6] | 12 leaves the queue.
10 | | Both children are null: 12 is a leaf.
11 | | Return 2.
```

### Why does it work?

The queue gives us the nodes in the order of their levels: no node of level 3 comes before a node of level 2. So when we meet the first leaf, all the levels above are finished, and there was no leaf on them. No way to a leaf can be shorter.

### Time and space

Let n be the number of nodes.

**Time: O(n)** in the worst case. Every node joins the queue at most once, and leaves it at most once. Often we stop much earlier.

**Space: O(w)**, where w is the number of nodes on the widest level. The queue never holds more than the rest of one level and the beginning of the next one. In a full tree, about half of all the nodes are on the last level. So in the worst case, that's O(n).

## Edge cases

### An empty tree

`root` is null. The first line returns **0**.

### Only the root: [5]

```diagram
title: The root is a leaf
tree: 5 | hit: 0
vars: depth = 1
text: Level 1 starts, 5 is taken out, and it has no children. The result is **1**.
```

### A chain

In Example 2, every level has only one node. Only the last node is a leaf, so the result is the number of nodes: **3**.

## Common mistakes

> [!MISTAKE]
> **Taking the recursion from Maximum Depth, and writing min instead of max.** `1 + min(left, right)` gives 1 for Example 2, because the missing left child counts as 0. But a missing child isn't a leaf.

> [!MISTAKE]
> **Calling a node with one child a leaf.** A leaf has **no** children. So both must be null.

> [!MISTAKE]
> **Asking for `q.size()` again in every round.** The queue changes inside the loop. Save the size first.

> [!MISTAKE]
> **Using a stack instead of a queue.** A stack goes deep first. Then the first leaf isn't always the nearest one.

## In an interview

### How to recognise it

- Words like **shortest**, **nearest** or **minimum number of steps** in a tree.
- Breadth-first search visits near things first, so it can stop early.

### What to say

1. "I walk through the tree level by level with a queue."
2. "The first leaf I meet has the smallest depth, so I return at once."
3. "A node with only one child isn't a leaf."
4. "It takes O(n) time in the worst case, and the queue needs space for the widest level."

### Questions they may ask next

**"Can you do it with recursion?"** Yes. If one child is missing, only the other side counts: `1 + the depth of the other side`. If both exist, it's `1 + min(left, right)`. It's short, but it always visits all the nodes.

**"When is recursion better here?"** If the tree is very wide, but not deep. Then the call stack is small, while the queue would be big.

**"How do you return the way itself?"** Remember the parent of every node, for example in a map. When you find the leaf, walk up from it to the root, and turn the list around.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Maximum Depth of Binary Tree | the longest way instead of the shortest one |
| Binary Tree Level Order Traversal | the same loop, and it collects all the levels |
| All Nodes Distance K in Binary Tree | also counts steps with BFS |
| Word Ladder | the shortest way, but in a graph |

## Check yourself

```quiz
4, 9 and 2 join an empty queue, in this order. Which one leaves first?
+ 4
- 9
- 2
> First in, first out.
```

```quiz
What is the minimum depth of [1, 2]?
- 1
+ 2
- 0
> 1 has a child, so it isn't a leaf. The only leaf is 2.
```

```quiz
A level starts, and 3 nodes are in the queue. What does it mean?
- The tree has 3 levels
+ This level has exactly 3 nodes
- 3 nodes were visited already
> The nodes of the level before are all gone, and their children are waiting.
```

```quiz
Why may we stop at the first leaf?
+ All the levels above it have no leaf
- It's always on the left side
- The queue is empty then
> BFS visits the levels from top to bottom.
```

```quiz
What's the biggest number of nodes in the queue, roughly?
- The height of the tree
- Always 2
+ The number of nodes on the widest level
> The queue holds neighbours of the same level, plus the first children of the next one.
```
