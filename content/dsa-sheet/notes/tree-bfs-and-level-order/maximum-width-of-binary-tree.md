## Understand the problem

You get a binary tree. How **wide** is its widest level?

The width of a level is the number of places from its first node to its last node. **Gaps between them count, too.** A gap is a place where a node could stand, but doesn't.

**Input:** `root`, the top node of the tree. It's null if the tree is empty.

**Output:** the width of the widest level.

### Example 1

```diagram
title: root = [6, 2, 8, 5, null, null, 4]
tree: 6, 2, 8, 5, nil, nil, 4 | hit: 3, 6
array level 3: 5, gap, gap, 4 | hit: 0, 3 | off: 1, 2 | under: 1st, 2nd, 3rd, 4th
text: Level 3 has only two nodes, 5 and 4. But there are two gaps between them. So its width is 4. The other levels have the widths 1 and 2. The output is **4**.
```

### Example 2: gaps at the edges don't count

```diagram
title: root = [6, null, 8, 3, 4]
tree: 6, nil, 8, 3, 4 | hit: 2, 3, 4
array level 3: gap, gap, 3, 4 | hit: 2, 3 | off: 0, 1 | under: –, –, 1st, 2nd
text: The places below the missing left child are outside: they come before the first node. So the width of level 3 is **2**.
```

### Special inputs to keep in mind

- **An empty tree:** the answer is 0.
- **A chain:** every level has one node, so the answer is 1.
- **Very deep trees:** the place numbers could get extremely big. We'll take care of that.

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

### Numbering the places of a level

Imagine a level where **no** node is missing. Number its places from left to right, starting with 0. If you know the place of a node, you can compute the places of its children:

- left child: `2 · place`
- right child: `2 · place + 1`

```diagram
title: The place number is written below every node
tree: 6, 2, 8, 5, 7, 1, 4 | note: 0=0, 1=0, 2=1, 3=0, 4=1, 5=2, 6=3
text: 8 has the place 1. Its children have the places 2 · 1 and 2 · 1 + 1, that's 2 and 3.
```

Why does it work? Every node to the left of 8 has room for two children. One node is to the left of 8, so two places are used before its own children start.

### Storing two things together

We want to keep a node **and** its place in the queue. Each language has a simple way to put two things into one package:

| Language | Create | Read |
| --- | --- | --- |
| C++ | `{node, place}` | `.first`, `.second` |
| Java | `new Item(node, place)` | `.node()`, `.place()` |
| Python | `(node, place)` | `a, b = package` |

In C++, the package is called a `pair`. In Java, we write a small `record` for it. That's a class that only holds values. In Python, it's a tuple.

## The solution: give every node its place number

### A first idea, and why it's wrong

"The width is the number of nodes on the level, so take the size of the queue." In Example 1, level 3 has 2 nodes, but its width is 4. The queue doesn't know about the gaps.

Putting null into the queue for every missing node would work for small trees. But in a deep tree, there can be billions of gaps.

### The intuition

We don't have to **store** the gaps. It's enough to know the **place** of the first and of the last node of a level:

`width = last place − first place + 1`

```diagram
title: Only two numbers matter
tree: 6, 2, 8, 5, null, null, 4 | hit: 3, 6 | note: 0=0, 1=0, 2=1, 3=0, 6=3
vars: first = 0, last = 3, width = 4 | hit: 2
text: 3 − 0 + 1 = 4. We add 1, because both ends belong to the level.
```

### The problem with big numbers

In every level, the place number can double. After 64 levels, it doesn't fit into any normal number type any more. But there's a simple way out: at the start of every level, **begin to count from 0 again**. Subtract the place of the first node from all the places of the level.

```diagram
title: Counting from 0 again
step: Level 2 of Example 2: the first node has the place 1
tree: 6, null, 8, 3, 4 | on: 2 | note: 0=0, 2=1
step: Subtract 1. The node 8 has the place 0 now, so its children get 0 and 1.
tree: 6, null, 8, 3, 4 | on: 2, 3, 4 | note: 0=0, 2=0, 3=0, 4=1
text: The distances between the nodes stay the same. Only the starting point has moved.
```

Now the places never get much bigger than the width itself. (The problem promises that the answer fits into an `int`.)

### The steps

1. If the tree is empty, return 0.
2. Put the root with the place 0 into the queue. Set `best = 0`.
3. While the queue isn't empty, a new level starts:
   - Write down `size`, and `first`, the place of the front node.
   - `size` times: take the front node out. Compute its new place: `place - first`. Its children join with the places `2 · place` and `2 · place + 1`.
   - After the loop, `place` belongs to the last node. Compare `place + 1` with `best`.
4. Return `best`.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <queue>
#include <utility>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x, TreeNode* l = nullptr, TreeNode* r = nullptr)
        : val(x), left(l), right(r) {}
};

int widthOfBinaryTree(TreeNode* root) {
    if (root == nullptr) return 0;
    queue<pair<TreeNode*, long long>> q;           // a node and its place
    q.push({root, 0});
    long long best = 0;
    while (!q.empty()) {
        int size = q.size();
        long long first = q.front().second;        // where this level begins
        long long place = 0;
        for (int i = 0; i < size; i++) {
            TreeNode* node = q.front().first;
            place = q.front().second - first;      // count from 0 again
            q.pop();
            if (node->left != nullptr) q.push({node->left, 2 * place});
            if (node->right != nullptr) q.push({node->right, 2 * place + 1});
        }
        best = max(best, place + 1);               // place of the last node
    }
    return best;
}

int main() {
    TreeNode* two = new TreeNode(2, new TreeNode(5));
    TreeNode* eight = new TreeNode(8, nullptr, new TreeNode(4));
    cout << widthOfBinaryTree(new TreeNode(6, two, eight)) << "\n";
    TreeNode* other = new TreeNode(8, new TreeNode(3), new TreeNode(4));
    cout << widthOfBinaryTree(new TreeNode(6, nullptr, other)) << "\n";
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
    record Item(TreeNode node, long place) {}          // a node and its place

    static int widthOfBinaryTree(TreeNode root) {
        if (root == null) return 0;
        Queue<Item> q = new ArrayDeque<>();
        q.add(new Item(root, 0));
        long best = 0;
        while (!q.isEmpty()) {
            int size = q.size();
            long first = q.peek().place();             // where this level begins
            long place = 0;
            for (int i = 0; i < size; i++) {
                Item item = q.poll();
                TreeNode node = item.node();
                place = item.place() - first;          // count from 0 again
                if (node.left != null) q.add(new Item(node.left, 2 * place));
                if (node.right != null) q.add(new Item(node.right, 2 * place + 1));
            }
            best = Math.max(best, place + 1);          // place of the last node
        }
        return (int) best;
    }

    public static void main(String[] args) {
        TreeNode two = new TreeNode(2, new TreeNode(5), null);
        TreeNode eight = new TreeNode(8, null, new TreeNode(4));
        System.out.println(widthOfBinaryTree(new TreeNode(6, two, eight)));
        TreeNode other = new TreeNode(8, new TreeNode(3), new TreeNode(4));
        System.out.println(widthOfBinaryTree(new TreeNode(6, null, other)));
    }
}
--- Python
from collections import deque


class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def width_of_binary_tree(root):
    if root is None:
        return 0
    q = deque([(root, 0)])                   # a node and its place
    best = 0
    while q:
        size = len(q)
        first = q[0][1]                      # where this level begins
        place = 0
        for _ in range(size):
            node, place = q.popleft()
            place -= first                   # count from 0 again
            if node.left is not None:
                q.append((node.left, 2 * place))
            if node.right is not None:
                q.append((node.right, 2 * place + 1))
        best = max(best, place + 1)          # place of the last node
    return best


two = TreeNode(2, TreeNode(5))
eight = TreeNode(8, None, TreeNode(4))
print(width_of_binary_tree(TreeNode(6, two, eight)))
other = TreeNode(8, TreeNode(3), TreeNode(4))
print(width_of_binary_tree(TreeNode(6, None, other)))
```

It prints `4` and `2`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `{root, 0}` | the root has the place 0 | – |
| `first` | the place of the first node of this level | gaps at the left edge would be counted |
| `place - first` | counts from 0 again | the numbers would get too big in deep trees |
| `2 * place`, `2 * place + 1` | the places of the children | the gaps would be lost |
| `place + 1` after the loop | the width of this level | – |
| `long long` (Java: `long`) | has room for big numbers | the places of the children could overflow |

Why is `place + 1` the width? After subtracting, the first node has the place 0. The last one has `place`. From 0 to `place`, there are `place + 1` places.

### Dry run 1: root = [6, 2, 8, 5, null, null, 4]

In the queue, the place stands in brackets behind the node.

```diagram
title: Level after level
step: Level 1: only the root, with the place 0
tree: 6, 2, 8, 5, null, null, 4 | on: 0 | note: 0=0
queue q: 6 (0) | on: 0
vars: first = 0, best = 0
step: Level 1 is finished: the width is 0 + 1. The children have joined.
tree: 6, 2, 8, 5, null, null, 4 | off: 0 | on: 1, 2 | note: 1=0, 2=1
queue q: 2 (0), 8 (1) | on: 0, 1
vars: first = 0, best = 1
step: Level 2 is finished: the last place is 1, so the width is 2.
tree: 6, 2, 8, 5, null, null, 4 | off: 0, 1, 2 | on: 3, 6 | note: 3=0, 6=3
queue q: 5 (0), 4 (3) | on: 0, 1
vars: first = 0, best = 2
text: 5 is the left child of the place 0: 2 · 0. And 4 is the right child of the place 1: 2 · 1 + 1.
step: Level 3 is finished: the last place is 3, so the width is 4.
tree: 6, 2, 8, 5, null, null, 4 | hit: 3, 6 | off: 0, 1, 2 | note: 3=0, 6=3
queue q:
vars: first = 0, best = 4 | hit: 1
text: The queue is empty. Return **4**.
```

Line by line. In the queue, `8:1` means: the node 8 with the place 1.

```trace
title: root = [6, 2, 8, 5, null, null, 4]
lang: cpp
q.push({root, 0});
long long best = 0;
while (!q.empty()) {
    int size = q.size();
    long long first = q.front().second;
    long long place = 0;
    for (int i = 0; i < size; i++) {
        TreeNode* node = q.front().first;
        place = q.front().second - first;
        q.pop();
        if (node->left != nullptr) q.push({node->left, 2 * place});
        if (node->right != nullptr) q.push({node->right, 2 * place + 1});
    }
    best = max(best, place + 1);
}
===
1 | q=[6:0] | The root joins with the place 0.
2 | best=0 | No level is finished yet.
4 | size=1 | Level 1 has one node.
5 | first=0 | It begins at the place 0.
7 | place=0 i=0 | The only round.
8 | node=6 | Look at the front.
9 | place=0 | 0 − 0.
10 | q=[] | 6 leaves the queue.
11 | q=[2:0] | The left child gets 2 · 0.
12 | q=[2:0,8:1] | The right child gets 2 · 0 + 1.
14 | best=1 -i -node | The width is 0 + 1.
4 | size=2 | Level 2 has two nodes.
5 | first=0 | It begins at the place 0.
7 | place=0 i=0 | The first round.
8 | node=2 | Look at the front.
9 | place=0 | 0 − 0.
10 | q=[8:1] | 2 leaves the queue.
11 | q=[8:1,5:0] | The left child gets 2 · 0.
12 | | There's no right child. Its place stays empty.
7 | i=1 | The second round.
8 | node=8 | Look at the front.
9 | place=1 | 1 − 0.
10 | q=[5:0] | 8 leaves the queue.
11 | | There's no left child.
12 | q=[5:0,4:3] | The right child gets 2 · 1 + 1.
14 | best=2 -i -node | The width is 1 + 1.
4 | size=2 | Level 3 has two nodes.
5 | first=0 | It begins at the place 0.
7 | place=0 i=0 | The first round.
8 | node=5 | Look at the front.
9 | place=0 | 0 − 0.
10 | q=[4:3] | 5 leaves. It has no children.
7 | i=1 | The second round.
8 | node=4 | Look at the front.
9 | place=3 | 3 − 0.
10 | q=[] | 4 leaves. It has no children.
14 | best=4 -i -node | The width is 3 + 1. That's a new best.
3 | | The queue is empty: return 4.
```

### Dry run 2: root = [6, null, 8, 3, 4]

Here `first` isn't always 0:

| Level | Queue at the start | first | New places | Width |
| --- | --- | --- | --- | --- |
| 1 | 6 (0) | 0 | 0 | 1 |
| 2 | 8 (1) | 1 | 0 | 1 |
| 3 | 3 (0), 4 (1) | 0 | 0, 1 | **2** |

The place 1 of the node 8 becomes 0. So its children get the places 0 and 1, and not 2 and 3. The result is **2**.

### Why does it work?

The place numbers are the same as in a full level, where every gap is counted. So `last − first + 1` includes the gaps between the first and the last node, and nothing outside.

Subtracting `first` moves all the places of the level by the same amount. Below, every child is moved by twice that amount, again all of them by the same. So the distances never change, and the widths stay right.

### Time and space

Let n be the number of nodes.

**Time: O(n).** Every node joins the queue once and leaves it once. The gaps cost nothing, because we only compute with them.

**Space: O(w)** for the queue, where w is the biggest number of nodes on one level. That's O(n) in the worst case.

## Edge cases

### An empty tree

The first line returns **0**.

### A chain to the right

```diagram
title: root = [1, null, 2, null, 3]
tree: 1, null, 2, null, 3 | note: 0=0, 2=1 → 0, 4=1 → 0
text: The place 1 becomes 0 on every level. So the numbers stay small, even if the chain has thousands of nodes. The result is **1**.
```

### A wide gap

```diagram
title: Two arms that go apart
tree: 1, 2, 3, 4, null, null, 5, 6, null, null, 7 | hit: 7, 10 | note: 7=0, 10=7
text: Level 4 has only two nodes, but its width is 7 − 0 + 1, that's **8**.
```

## Common mistakes

> [!MISTAKE]
> **Using the number of nodes as the width.** The gaps between the nodes are missing then.

> [!MISTAKE]
> **Not starting from 0 again.** After about 31 levels, the places don't fit into an `int` any more. After 63 levels, even a `long long` is too small.

> [!MISTAKE]
> **Forgetting the + 1.** From place 0 to place 3, there are 4 places.

> [!MISTAKE]
> **Counting the gaps at the edges.** The width begins at the first **node** and ends at the last **node**.

## In an interview

### How to recognise it

- The **position** of the nodes matters, and not only their number.
- Then number the places: `2 · place` and `2 · place + 1`. The same formula is used to store a binary heap in an array.

### What to say

1. "I do a level order walk, and store the place of every node with it."
2. "The children of place p are at 2p and 2p + 1."
3. "The width of a level is the last place minus the first place, plus 1."
4. "I start from 0 again on every level, so the numbers can't overflow."
5. "That's O(n) time and O(w) space."

### Questions they may ask next

**"Can you do it with recursion?"** Yes. Pass the level and the place down. For each level, remember the place of the first node that you meet there (if you go left first, that's the leftmost one). Then compare every node of this level with it.

**"What if gaps don't count?"** Then the width is simply the number of nodes: the size of the queue at the start of every level.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Binary Tree Level Order Traversal | the same loop, without places |
| Vertical Order Traversal | also gives every node a position |
| Check Completeness of a Binary Tree | looks for gaps in the levels |
| Count Complete Tree Nodes | uses the places of a full tree |

## Check yourself

```quiz
A node has the place 5. Which places do its children have?
- 5 and 6
+ 10 and 11
- 11 and 12
> 2 · 5 = 10, and 2 · 5 + 1 = 11.
```

```quiz
The first node of a level has the place 2, the last one has the place 7. How wide is the level?
- 5
+ 6
- 7
> 7 − 2 + 1 = 6.
```

```quiz
What's the width of the widest level in [1, 2, 3, 4]?
- 1
+ 2
- 4
> Level 2 has the nodes 2 and 3. Level 3 has only the 4, and gaps at the edge don't count.
```

```quiz
Why do we subtract the first place on every level?
+ So that the numbers stay small
- So that the gaps disappear
- To sort the nodes
> The distances stay the same, but the numbers can't overflow.
```

```quiz
Why don't we put the gaps into the queue?
- The queue can't hold null
+ In a deep tree, there can be far too many of them
- They don't count for the width
> Gaps do count. But the place numbers already tell us how many there are.
```
