## Understand the problem

Imagine that you stand on the **right side** of a binary tree and look at it. On every level, you see only one node: the one that's farthest to the right. It hides all the others of its level.

Write down the values that you see, from top to bottom.

**Input:** `root`, the top node of the tree. It's null if the tree is empty.

**Output:** a list with one value for every level.

### Example 1

```diagram
title: root = [4, 2, 7, 1, 3, null, null, null, null, 6]
tree: 4, 2, 7, 1, 3, null, null, null, null, 6 | hit: 0, 2, 4, 9
array result: 4, 7, 3, 6 | under: level 1, level 2, level 3, level 4
text: On level 2, 7 hides the 2. On level 3, 3 hides the 1. On level 4, there's only the 6. The output is **[4, 7, 3, 6]**.
```

Look at 3 and 6: they are in the **left** part of the tree! You can still see them from the right, because the right part ends at 7. Nothing is in the way.

### Example 2

```diagram
title: root = [1, 2]
tree: 1, 2 | hit: 0, 1
array result: 1, 2 | under: level 1, level 2
text: 2 is a left child, but it's the only node on its level. So you see it. The output is **[1, 2]**.
```

### Special inputs to keep in mind

- **An empty tree:** the answer is an empty list, `[]`.
- **A chain**, to the left or to the right: you see every node.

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

## The solution: the last node of every level

### A first idea, and why it's wrong

"Start at the root and always go to the right child." Try it with Example 1:

```diagram
title: Only following the right children
tree: 4, 2, 7, 1, 3, null, null, null, null, 6 | on: 0, 2 | path: 0-2 | note: 4=missed, 9=missed
text: We would get [4, 7]. But 3 and 6 are visible, too. The way along the right children can end too early.
```

### The intuition

We need exactly one node from every level: the last one, if you read the level from left to right.

A walk with a queue visits every level from left to right. And we know how many nodes the level has: `size`. So the last one is the node with the number `i = size - 1`. Only this one goes into the result.

```diagram
title: Level 3 has two nodes
tree: 4, 2, 7, 1, 3, null, null, null, null, 6 | off: 0, 1, 2 | on: 3 | hit: 4 | note: 3=i is 0, 4=i is 1
vars: size = 2, size - 1 = 1 | hit: 1
text: The node with i = 1 is the last one of the level. So 3 is visible, and 1 isn't.
```

### The steps

1. If the tree is empty, return an empty list.
2. Put the root into the queue.
3. While the queue isn't empty, a new level starts:
   - Write down `size`.
   - For `i` from 0 to `size - 1`: take the front node out. If `i` is `size - 1`, write down its value. Let its children join, the left one first.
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

vector<int> rightSideView(TreeNode* root) {
    vector<int> result;
    if (root == nullptr) return result;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int size = q.size();                             // nodes on this level
        for (int i = 0; i < size; i++) {
            TreeNode* node = q.front();
            q.pop();
            if (i == size - 1) result.push_back(node->val);  // the last one
            if (node->left != nullptr) q.push(node->left);
            if (node->right != nullptr) q.push(node->right);
        }
    }
    return result;
}

int main() {
    TreeNode* three = new TreeNode(3, new TreeNode(6));
    TreeNode* two = new TreeNode(2, new TreeNode(1), three);
    TreeNode* root = new TreeNode(4, two, new TreeNode(7));
    for (int value : rightSideView(root)) cout << value << " ";
    cout << "\n";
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
    static List<Integer> rightSideView(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        if (root == null) return result;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.add(root);
        while (!q.isEmpty()) {
            int size = q.size();                             // nodes on this level
            for (int i = 0; i < size; i++) {
                TreeNode node = q.poll();
                if (i == size - 1) result.add(node.val);     // the last one
                if (node.left != null) q.add(node.left);
                if (node.right != null) q.add(node.right);
            }
        }
        return result;
    }

    public static void main(String[] args) {
        TreeNode three = new TreeNode(3, new TreeNode(6), null);
        TreeNode two = new TreeNode(2, new TreeNode(1), three);
        TreeNode root = new TreeNode(4, two, new TreeNode(7));
        System.out.println(rightSideView(root));
    }
}
--- Python
from collections import deque


class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def right_side_view(root):
    result = []
    if root is None:
        return result
    q = deque([root])
    while q:
        size = len(q)                        # nodes on this level
        for i in range(size):
            node = q.popleft()
            if i == size - 1:                # the last one
                result.append(node.val)
            if node.left is not None:
                q.append(node.left)
            if node.right is not None:
                q.append(node.right)
    return result


three = TreeNode(3, TreeNode(6))
two = TreeNode(2, TreeNode(1), three)
root = TreeNode(4, two, TreeNode(7))
print(right_side_view(root))
```

It prints `4 7 3 6`. Java and Python put brackets and commas around it: `[4, 7, 3, 6]`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `return result` for null | an empty tree has no levels | we would read the value of nothing |
| `size = q.size()` | the number of nodes on this level | we wouldn't know which one is the last |
| `i == size - 1` | true only for the last node of the level | all the values would be written down |
| left child, then right child | keeps every level in the order from left to right | the last node would be the one on the left |

Please note: **all** the nodes must let their children join, also the hidden ones. In Example 1, the 2 is hidden. But its child 3 is visible.

### Dry run: root = [4, 2, 7, 1, 3, null, null, null, null, 6]

```diagram
title: The last node of every level is green
step: Level 1: only the root
tree: 4, 2, 7, 1, 3, null, null, null, null, 6 | hit: 0
queue q: 4 | hit: 0
vars: size = 1
array result: 4
step: Level 2: 2 and 7. The last one is 7.
tree: 4, 2, 7, 1, 3, null, null, null, null, 6 | off: 0 | on: 1 | hit: 2
queue q: 2, 7 | on: 0 | hit: 1
vars: size = 2
array result: 4, 7 | on: 1
step: Level 3: 1 and 3 have joined, both from the hidden 2. The last one is 3.
tree: 4, 2, 7, 1, 3, null, null, null, null, 6 | off: 0, 1, 2 | on: 3 | hit: 4
queue q: 1, 3 | on: 0 | hit: 1
vars: size = 2
array result: 4, 7, 3 | on: 2
step: Level 4: only the 6
tree: 4, 2, 7, 1, 3, null, null, null, null, 6 | off: 0, 1, 2, 3, 4 | hit: 9
queue q: 6 | hit: 0
vars: size = 1
array result: 4, 7, 3, 6 | on: 3
text: After that, the queue is empty. Return **[4, 7, 3, 6]**.
```

Every single node:

| Node | size | i | Last one? | Who joins? |
| --- | --- | --- | --- | --- |
| 4 | 1 | 0 | **yes** | 2, 7 |
| 2 | 2 | 0 | no | 1, 3 |
| 7 | 2 | 1 | **yes** | – |
| 1 | 2 | 0 | no | – |
| 3 | 2 | 1 | **yes** | 6 |
| 6 | 1 | 0 | **yes** | – |

Line by line:

```trace
title: root = [4, 2, 7, 1, 3, null, null, null, null, 6]
lang: cpp
q.push(root);
while (!q.empty()) {
    int size = q.size();
    for (int i = 0; i < size; i++) {
        TreeNode* node = q.front();
        q.pop();
        if (i == size - 1) result.push_back(node->val);
        if (node->left != nullptr) q.push(node->left);
        if (node->right != nullptr) q.push(node->right);
    }
}
===
1 | result=[] q=[4] | The root joins the queue.
3 | size=1 | Level 1 has one node.
4 | i=0 | The only round.
5 | node=4 | Look at the front.
6 | q=[] | 4 leaves the queue.
7 | result=[4] | i is size − 1: the last one. Write it down.
8 | q=[2] | The left child joins.
9 | q=[2,7] | The right child joins.
3 | size=2 -i -node | Level 2 has two nodes.
4 | i=0 | The first round.
5 | node=2 | Look at the front.
6 | q=[7] | 2 leaves the queue.
7 | | i is 0, not 1: it's hidden.
8 | q=[7,1] | But its left child joins.
9 | q=[7,1,3] | Its right child joins, too.
4 | i=1 | The second round.
5 | node=7 | Look at the front.
6 | q=[1,3] | 7 leaves. It has no children.
7 | result=[4,7] | i is size − 1: write down 7.
3 | size=2 -i -node | Level 3 has two nodes.
4 | i=0 | The first round.
5 | node=1 | Look at the front.
6 | q=[3] | 1 leaves. It has no children.
7 | | i is 0, not 1: it's hidden.
4 | i=1 | The second round.
5 | node=3 | Look at the front.
6 | q=[] | 3 leaves the queue.
7 | result=[4,7,3] | i is size − 1: write down 3.
8 | q=[6] | Its left child joins.
3 | size=1 -i -node | Level 4 has one node.
4 | i=0 | The only round.
5 | node=6 | Look at the front.
6 | q=[] | 6 leaves. It has no children.
7 | result=[4,7,3,6] | The last one of its level. Write it down.
2 | -i -node | The queue is empty: finished.
```

### Why does it work?

When a level starts, the queue holds exactly its nodes, from left to right. So the node that leaves last is the one on the right. That's the one you see. Every level has at least one node, so every level gives exactly one value.

### Time and space

Let n be the number of nodes.

**Time: O(n).** Every node joins the queue once and leaves it once. We can't skip the hidden nodes, because they can have visible children.

**Space: O(w)** for the queue, where w is the number of nodes on the widest level. That's O(n) in the worst case.

## Edge cases

### An empty tree

The result is **`[]`**.

### A chain to the left

```diagram
title: root = [1, 2, null, 3]
tree: 1, 2, null, 3 | hit: 0, 1, 3
array result: 1, 2, 3
text: Every node is alone on its level, so you see all of them.
```

### The left side is deeper

That's Example 1: below the 7, you look through to the left part of the tree.

## Common mistakes

> [!MISTAKE]
> **Following only the right children.** If the right side ends earlier, you still see nodes from the left side.

> [!MISTAKE]
> **Only letting the children of visible nodes join.** In Example 1, 3 is a child of the hidden 2. It would be lost.

> [!MISTAKE]
> **Comparing `i` with `q.size() - 1`.** The queue has changed in the meantime. Compare with the saved `size`.

> [!MISTAKE]
> **Forgetting the empty tree.** Then null lands in the queue, and reading its value crashes the program.

## In an interview

### How to recognise it

- You need **one special node from every level**: the last, the first, the biggest.
- That's level order. Only the line that writes the result changes.

### What to say

1. "From the right side, I see the last node of every level."
2. "I do a level order walk, and write down the node with i = size − 1."
3. "Going only to the right isn't enough, because the left side can be deeper."
4. "That's O(n) time and O(w) space for the queue."

### Questions they may ask next

**"Can you do it with recursion?"** Yes. Visit the node first, then the **right** child, and then the left child, and pass the level down. The first node that you meet on a level is the visible one. So if the result has no value for this level yet, add it. This needs O(h) space, where h is the height of the tree.

**"What about the view from the left?"** Take the first node of every level: `i == 0`.

**"When is recursion better here?"** For a wide tree that isn't deep, the call stack is smaller than the queue. For a long chain, it's the other way round: the queue holds only one node.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Binary Tree Level Order Traversal | the same loop with all the values |
| Find Bottom Left Tree Value | the first node of the last level |
| Find Largest Value in Each Tree Row | one value for every level |
| Vertical Order Traversal | also looks at the tree from another side |

## Check yourself

```quiz
What do you see from the right in [1, 2, 3, 4]?
- [1, 3]
+ [1, 3, 4]
- [1, 2, 4]
> 4 is alone on level 3, so it's visible.
```

```quiz
A level has 4 nodes. For which i do we write down the value?
- 0
+ 3
- 4
> The last index is size − 1.
```

```quiz
Why must hidden nodes let their children join?
+ Their children may be visible
- Otherwise the queue is empty too early on level 1
- It isn't necessary
> If nobody stands to the right of them on their level, you see them.
```

```quiz
How many values does the result have?
- As many as the tree has leaves
+ As many as the tree has levels
- Always 4
> You see exactly one node on every level.
```

```quiz
What do you have to change for the view from the left?
- Use a stack
+ Take the node with i = 0
- Start at the last level
> The first node of every level is the one farthest to the left.
```
