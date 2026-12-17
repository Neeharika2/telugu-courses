## Understand the problem

You get a binary tree. Write down its values **level by level**, from top to bottom. Inside a level, go from left to right. Every level gets its own list.

**Input:** `root`, the top node of the tree. It's null if the tree is empty.

**Output:** a list of lists. The first inner list is level 1, the second one is level 2, and so on.

### Example 1

```diagram
title: root = [6, 2, 9, 4, null, 7, 5]
tree: 6, 2, 9, 4, null, 7, 5
array result: [6], [2 9], [4 7 5] | under: level 1, level 2, level 3
text: The output is `[[6], [2, 9], [4, 7, 5]]`. Look at level 3: 4 has another parent than 7 and 5. That doesn't matter. All three are on the same level.
```

### Example 2

```diagram
title: root = [1, 2, null, 3]
tree: 1, 2, null, 3
array result: [1], [2], [3] | under: level 1, level 2, level 3
text: In a chain, every level has only one value.
```

### Special inputs to keep in mind

- **An empty tree:** the answer is an empty list, `[]`.
- **Only the root:** one level with one value, like `[[1]]`.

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

### A queue, and walking level by level, in short

A **queue** is a line of waiting nodes: new ones join at the **back**, and the next one leaves at the **front**. First in, first out.

To visit a tree **level by level**, put the root into the queue. Then repeat: take the front node out, and let its children join at the back.

```diagram
title: One full level is waiting
tree: 8, 3, 12, 1, 6, null, 10 | on: 1, 2 | off: 0
queue q: 3, 12 | on: 0, 1
vars: size = 2
text: Look at the size of the queue when a level starts: 2. So exactly 2 nodes belong to this level. Their children join behind them, and they are the next level.
```

| Operation | C++ | Java | Python |
| --- | --- | --- | --- |
| join at the back | `q.push(x)` | `q.add(x)` | `q.append(x)` |
| look at the front | `q.front()` | `q.peek()` | `q[0]` |
| leave at the front | `q.pop()` | `q.poll()` | `q.popleft()` |

Every operation takes O(1) time. If queues are new to you, read [Minimum Depth of Binary Tree](/courses/data-structures-and-algorithms/tree-bfs-and-level-order/minimum-depth-of-binary-tree) first. It explains them slowly.

### A list of lists

The result is a list, and every item of it is a list itself:

```code
--- C++
vector<vector<int>> result;        // empty
vector<int> level = {2, 9};
result.push_back(level);           // result has one item now: the list {2, 9}
--- Java
List<List<Integer>> result = new ArrayList<>();    // empty
List<Integer> level = new ArrayList<>();
level.add(2);
level.add(9);
result.add(level);                 // result has one item now: the list [2, 9]
--- Python
result = []                        # empty
level = [2, 9]
result.append(level)               # result has one item now: the list [2, 9]
```

## The solution: take out one level at a time

### The intuition

The queue gives us the nodes in exactly the order that we want: level by level, from left to right. We only have to know where to **cut**. And that's easy: when a level starts, the size of the queue tells us how many nodes belong to it.

So for every level, we start a new list, put exactly `size` values into it, and add the list to the result.

```diagram
title: What if we don't cut?
queue without cutting: 6, 2, 9, 4, 7, 5
arrow: write down the size at the start of every level: 1, 2, 3
array with cutting: [6], [2 9], [4 7 5] | under: size 1, size 2, size 3
text: The order is the same. The sizes tell us where one level ends and the next one starts.
```

### Why are the nodes in the right order from left to right?

For every node, the **left** child joins before the **right** child. And the nodes of a level are visited from left to right. So all the children of the first node join before the children of the second node.

```diagram
title: The children join in order
tree: 6, 2, 9, 4, null, 7, 5 | off: 0, 1, 2 | on: 3, 5, 6
queue q: 4, 7, 5 | on: 0, 1, 2
text: 2 was visited first, so its child 4 is in front. Then came 9, with 7 and then 5.
```

### The steps

1. If the tree is empty, return an empty list.
2. Put the root into the queue.
3. While the queue isn't empty, a new level starts:
   - Write down `size`, and start an empty list `level`.
   - `size` times: take the front node out, write its value into `level`, and let its children join, the left one first.
   - Add `level` to the result.
4. Return the result.

### The code

```code
--- C++
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x, TreeNode* l = nullptr, TreeNode* r = nullptr)
        : val(x), left(l), right(r) {}
};

vector<vector<int>> levelOrder(TreeNode* root) {
    vector<vector<int>> result;
    if (root == nullptr) return result;        // no levels
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int size = q.size();                   // the nodes of this level
        vector<int> level;                     // a new list for it
        for (int i = 0; i < size; i++) {
            TreeNode* node = q.front();
            q.pop();
            level.push_back(node->val);
            if (node->left != nullptr) q.push(node->left);     // left first
            if (node->right != nullptr) q.push(node->right);
        }
        result.push_back(level);               // the level is complete
    }
    return result;
}

int main() {
    TreeNode* two = new TreeNode(2, new TreeNode(4));
    TreeNode* nine = new TreeNode(9, new TreeNode(7), new TreeNode(5));
    TreeNode* root = new TreeNode(6, two, nine);
    for (const vector<int>& level : levelOrder(root)) {
        for (int value : level) cout << value << " ";
        cout << "\n";                        // one line for every level
    }
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;

class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int x) { val = x; }
    TreeNode(int x, TreeNode l, TreeNode r) { val = x; left = l; right = r; }
}

public class Main {
    static List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> result = new ArrayList<>();
        if (root == null) return result;           // no levels
        Queue<TreeNode> q = new ArrayDeque<>();
        q.add(root);
        while (!q.isEmpty()) {
            int size = q.size();                   // the nodes of this level
            List<Integer> level = new ArrayList<>();   // a new list for it
            for (int i = 0; i < size; i++) {
                TreeNode node = q.poll();
                level.add(node.val);
                if (node.left != null) q.add(node.left);       // left first
                if (node.right != null) q.add(node.right);
            }
            result.add(level);                     // the level is complete
        }
        return result;
    }

    public static void main(String[] args) {
        TreeNode two = new TreeNode(2, new TreeNode(4), null);
        TreeNode nine = new TreeNode(9, new TreeNode(7), new TreeNode(5));
        TreeNode root = new TreeNode(6, two, nine);
        System.out.println(levelOrder(root));
    }
}
--- Python
from collections import deque


class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def level_order(root):
    result = []
    if root is None:                           # no levels
        return result
    q = deque([root])
    while q:
        size = len(q)                          # the nodes of this level
        level = []                             # a new list for it
        for _ in range(size):
            node = q.popleft()
            level.append(node.val)
            if node.left is not None:          # left first
                q.append(node.left)
            if node.right is not None:
                q.append(node.right)
        result.append(level)                   # the level is complete
    return result


two = TreeNode(2, TreeNode(4))
nine = TreeNode(9, TreeNode(7), TreeNode(5))
root = TreeNode(6, two, nine)
print(level_order(root))
```

Java and Python print `[[6], [2, 9], [4, 7, 5]]`. C++ prints every level in its own line: `6`, then `2 9`, then `4 7 5`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `return result` for null | an empty tree has no levels | we would read the value of nothing |
| `size = q.size()` | the number of nodes on this level | all the values would land in one list |
| `level` is created inside the loop | every level gets a fresh list | the levels above would be in it, too |
| `level.push_back(val)` | writes the value down | – |
| left before right | keeps the order from left to right | every level would be turned around |
| `result.push_back(level)` | the level is complete | – |

### Dry run: root = [6, 2, 9, 4, null, 7, 5]

```diagram
title: Level after level
step: Level 1 starts. The queue holds only the root.
tree: 6, 2, 9, 4, null, 7, 5 | on: 0
queue q: 6 | on: 0
vars: size = 1
step: Level 1 is complete. The children of 6 are waiting.
tree: 6, 2, 9, 4, null, 7, 5 | off: 0 | on: 1, 2
queue q: 2, 9 | on: 0, 1
array result: [6] | hit: 0
step: Level 2, first half: 2 is out, and its child 4 has joined behind 9.
tree: 6, 2, 9, 4, null, 7, 5 | off: 0, 1 | on: 2 | hit: 3
queue q: 9, 4 | on: 0 | hit: 1
vars: size = 2
array level: 2
step: Level 2 is complete. 9 is out, and 7 and 5 have joined.
tree: 6, 2, 9, 4, null, 7, 5 | off: 0, 1, 2 | on: 3, 5, 6
queue q: 4, 7, 5 | on: 0, 1, 2
array result: [6], [2 9] | hit: 1
step: Level 3 is complete. 4, 7 and 5 had no children.
tree: 6, 2, 9, 4, null, 7, 5 | off: 0, 1, 2, 3, 5, 6
queue q:
array result: [6], [2 9], [4 7 5] | hit: 2
text: The queue is empty. Return `[[6], [2, 9], [4, 7, 5]]`.
```

Line by line:

```trace
title: root = [6, 2, 9, 4, null, 7, 5]
lang: cpp
queue<TreeNode*> q;
q.push(root);
while (!q.empty()) {
    int size = q.size();
    vector<int> level;
    for (int i = 0; i < size; i++) {
        TreeNode* node = q.front();
        q.pop();
        level.push_back(node->val);
        if (node->left != nullptr) q.push(node->left);
        if (node->right != nullptr) q.push(node->right);
    }
    result.push_back(level);
}
===
1 | result=[] q=[] | No levels yet, and nobody is waiting.
2 | q=[6] | The root joins.
4 | size=1 | Level 1 has one node.
5 | level=[] | A new, empty list.
6 | i=0 | The only round.
7 | node=6 | Look at the front.
8 | q=[] | 6 leaves the queue.
9 | level=[6] | Write down its value.
10 | q=[2] | The left child joins.
11 | q=[2,9] | The right child joins.
13 | result=[[6]] -i -node | Level 1 is complete.
4 | size=2 | Level 2 has two nodes.
5 | level=[] | A new, empty list.
6 | i=0 | The first round.
7 | node=2 | Look at the front.
8 | q=[9] | 2 leaves the queue.
9 | level=[2] | Write down its value.
10 | q=[9,4] | The left child joins behind 9.
11 | | There's no right child.
6 | i=1 | The second round.
7 | node=9 | Look at the front.
8 | q=[4] | 9 leaves the queue.
9 | level=[2,9] | Write down its value.
10 | q=[4,7] | The left child joins.
11 | q=[4,7,5] | The right child joins.
13 | result=[[6],[2,9]] -i -node | Level 2 is complete.
4 | size=3 | Level 3 has three nodes.
5 | level=[] | A new, empty list.
6 | i=0 | The first round.
7 | node=4 | Look at the front.
8 | q=[7,5] | 4 leaves. It has no children.
9 | level=[4] | Write down its value.
6 | i=1 | The second round.
7 | node=7 | Look at the front.
8 | q=[5] | 7 leaves. It has no children.
9 | level=[4,7] | Write down its value.
6 | i=2 | The third round.
7 | node=5 | Look at the front.
8 | q=[] | 5 leaves. It has no children.
9 | level=[4,7,5] | Write down its value.
13 | result=[[6],[2,9],[4,7,5]] -i -node | Level 3 is complete.
3 | | The queue is empty: finished.
```

### Why does it work?

It's true at the start of every round of the outer loop: **the queue holds exactly the nodes of one level, from left to right.**

- At the first round, that's the root alone.
- During a round, we take out this whole level. Its children join, from left to right. They are exactly the next level. So the sentence is also true for the next round.

### Time and space

Let n be the number of nodes.

**Time: O(n).** Every node joins the queue once, leaves it once, and its value is written down once.

**Space: O(w)** for the queue, where w is the number of nodes on the widest level. In a full tree, the last level has about n / 2 nodes, so that's O(n) in the worst case. The result holds all n values, too.

## Edge cases

### An empty tree

`root` is null. The result is **`[]`**, and not `[[]]`: there are no levels at all.

### Only the root: [1]

One round with `size = 1`. The result is **`[[1]]`**.

### A level with gaps

```diagram
title: root = [1, 2, 3, null, 4, 5]
tree: 1, 2, 3, null, 4, 5
array result: [1], [2 3], [4 5] | under: level 1, level 2, level 3
text: The missing children leave no gaps in the result. 4 and 5 simply stand next to each other.
```

## Common mistakes

> [!MISTAKE]
> **Asking for `q.size()` again in every round of the inner loop.** The queue grows while you work. Save the size before the loop.

> [!MISTAKE]
> **Creating `level` outside the outer loop.** Then the old values are still in it. In Java and Python, it's even worse: all the items of the result would be the **same** list.

> [!MISTAKE]
> **Putting null into the queue.** Check every child before it joins.

> [!MISTAKE]
> **Forgetting the empty tree.** Then the first `node->val` reads the value of nothing, and the program crashes.

## In an interview

### How to recognise it

- The words "level by level", "row by row", or "for every depth".
- This loop is the base for many problems: averages, zigzag order, the view from the right, the widest level. Learn it well, and you only have to change one or two lines.

### What to say

1. "I use BFS with a queue."
2. "At the start of a level, the size of the queue is the number of nodes on this level."
3. "I take out exactly that many nodes, and their children form the next level."
4. "That's O(n) time, and the queue needs O(w) space."

### Questions they may ask next

**"Return the levels from bottom to top."** Do the same, and turn the result around at the end.

**"Can you do it with recursion?"** Yes. Pass the level down as a parameter. If you come to a level for the first time, add a new list to the result. Then write the value into the list of this level. If you visit the left side first, the order is right, too.

**"What if every node has many children?"** Then let all the children join, from left to right. Nothing else changes.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Level Order Traversal II | the same, from bottom to top |
| Zigzag Level Order Traversal | every second level runs from right to left |
| Average of Levels | one number instead of a list |
| N-ary Tree Level Order Traversal | nodes with many children |

## Check yourself

```quiz
What is the result for [1, 2, 3, 4]?
- [[1], [2, 3, 4]]
+ [[1], [2, 3], [4]]
- [[1], [2], [3], [4]]
> 4 is the left child of 2, so it's on level 3.
```

```quiz
What does the queue hold when level 3 starts?
+ Exactly the nodes of level 3
- All the nodes that were visited
- Level 2 and level 3
> Level 2 has left completely, and its children have joined.
```

```quiz
What happens if the right child joins first?
- Nothing
+ Every level is written from right to left
- Some nodes are lost
> The queue keeps the order in which the nodes joined.
```

```quiz
What should the function return for an empty tree?
- [[]]
- null
+ []
> There are no levels, so the list is empty.
```

```quiz
A full tree has 4 levels with 1, 2, 4 and 8 nodes. How long does the queue get at most?
- 4
+ 8
- 15
> It's longest when the last level is waiting.
```
