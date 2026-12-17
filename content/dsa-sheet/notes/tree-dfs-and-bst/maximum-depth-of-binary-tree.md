## Understand the problem

You get a **binary tree**. Find out how many **levels** it has. That number is called the **maximum depth**.

In other words: start at the top, and walk down to the node that's farthest away. How many nodes do you visit on the way?

**Input:** `root`, the node at the top of the tree. If the tree is empty, it's `null`.

**Output:** the number of nodes on the longest way from the top to the bottom.

If words like "root" or "node" are new to you, don't worry. The next section explains them.

### Example 1

```diagram
title: root = [4, 9, 1, null, null, 7, null, null, 3]
tree: 4, 9, 1, null, null, 7, null, null, 3 | hit: 0, 2, 5, 8 | path: 0-2, 2-5, 5-8 | note: 0=level 1, 2=level 2, 5=level 3, 8=level 4
text: The longest way down is 4 → 1 → 7 → 3. It has 4 nodes, so the output is **4**.
```

The way 4 → 9 has only 2 nodes. It's shorter, so it doesn't count.

### Example 2

```diagram
title: root = [5, 2, 6]
tree: 5, 2, 6 | note: 0=level 1, 1=level 2, 2=level 2
text: Both ways down have 2 nodes. The output is **2**.
```

### Special inputs to keep in mind

- **An empty tree** (`root` is `null`): there are no nodes, so the answer is 0.
- **Only one node:** the answer is 1.
- **Every node has only one child:** the tree looks like a chain. Then the answer is the number of nodes.

## What you need to know first

### What is a binary tree?

Think of a family tree. At the top there's one person. Below them are their children, then the children's children, and so on.

A **tree** in programming looks the same. It's made of **nodes**, and each node holds a value. In a **binary** tree, every node has **at most two** children: a **left** one and a **right** one.

```diagram
title: The parts of a binary tree
tree: 4, 9, 1, null, null, 7, null, null, 3 | at: root=0 | note: 1=leaf, 8=leaf
text: The lines show who is whose child. They are always read from the top to the bottom.
```

| Word | Meaning | In the picture |
| --- | --- | --- |
| **root** | the node at the top | 4 |
| **child** | a node directly below another one | 9 and 1 are the children of 4 |
| **parent** | the node directly above | 1 is the parent of 7 |
| **leaf** | a node without any children | 9 and 3 |
| **subtree** | a node with everything below it | 1, 7 and 3 |

Look at the last word again. It's the most important one for us:

> [!IMPORTANT]
> If you take any node with everything below it, you get a **smaller tree**. A tree is made of trees!

```diagram
title: The tree of 4, taken apart
tree left subtree: 9
tree right subtree: 1, 7, null, null, 3
text: The root 4 has a left subtree with one node, and a right subtree with three nodes. Both are complete trees.
```

### A tree written as a list

In the examples, you see lists like `[4, 9, 1, null, null, 7, null, null, 3]`. The nodes are written **level by level**, from left to right. `null` means: there's no child at this place.

| Values in the list | Meaning |
| --- | --- |
| 4 | the root |
| 9, 1 | the left and right child of 4 |
| null, null | 9 has no children |
| 7, null | 1 has a left child 7, and no right child |
| null, 3 | 7 has no left child, but a right child 3 |

The list is only for us to read. Your function gets the root node.

### A node in the code

Every node keeps its value and two links, one to each child. If a child is missing, the link is `null`. It's called `nullptr` in C++ and `None` in Python.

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

So you can go from a node to its children with `node.left` and `node.right` (in C++: `node->left`). You can't go back up.

```diagram
title: All the links, also the empty ones
tree: 4, 9, 1, nil, nil, 7, nil, nil, 3, nil, nil
text: Every node has exactly two links. The links of a leaf are both null.
```

### Recursion: a function that calls itself

Here's a small function that adds up all the numbers from n down to 1:

```code
--- C++
int sumTo(int n) {
    if (n == 0) return 0;         // the base case: nothing to add
    return n + sumTo(n - 1);      // a smaller problem
}
--- Java
static int sumTo(int n) {
    if (n == 0) return 0;         // the base case: nothing to add
    return n + sumTo(n - 1);      // a smaller problem
}
--- Python
def sum_to(n):
    if n == 0:                    # the base case: nothing to add
        return 0
    return n + sum_to(n - 1)      # a smaller problem
```

`sumTo(2)` can't give its answer at once. It needs `sumTo(1)` first, and that one needs `sumTo(0)`. So the calls **wait** for each other. The computer puts the waiting calls on a pile, the **call stack**:

```diagram
title: sumTo(2)
stack 1: sumTo(2) | on: 0
stack 2: sumTo(2), sumTo(1) | on: 1
stack 3: sumTo(2), sumTo(1), sumTo(0) | on: 2
text: Each call starts another one. sumTo(0) is the base case. It can answer at once: 0.
arrow: now the answers go back, from the top to the bottom
stack 4: sumTo(2), 1 + 0 = 1 | hit: 1
stack 5: 2 + 1 = 3 | hit: 0
text: sumTo(1) gets the 0 and answers 1. sumTo(2) gets the 1 and answers 3.
```

Two things are needed for every recursion:

1. A **base case**: a problem so small that you know the answer. Without it, the calls would never stop.
2. The **smaller problem**: each call must come closer to the base case.

> [!TIP]
> Don't try to follow every call in your head while you write the code. Ask only: "If the smaller calls give me the right answers, what do I do with them?"

## The solution: ask both subtrees

### The intuition

You stand at the root. You want to know how deep the tree is, but you can't see far. So you ask your two children: "How deep is **your** subtree?"

- The left child says: 1.
- The right child says: 3.

The longest way goes through the deeper side. And you are one more node on that way:

> depth = 1 + the bigger one of the two answers

```diagram
title: The root gets two answers
tree: 4, 9, 1, null, null, 7, null, null, 3 | on: 0 | note: 1=answer 1, 2=answer 3
vars: left = 1, right = 3, depth = 4
text: 1 + max(1, 3) = **4**. The root doesn't need to know what the subtrees look like. The two numbers are enough.
```

And how do the children know their answers? They do exactly the same, and ask **their** children. That's recursion.

### The base case

At some point, there's no child any more. Then the call gets `null`, an empty tree. An empty tree has no nodes, so its depth is **0**.

Does that fit for a leaf? A leaf has two empty subtrees: 1 + max(0, 0) = **1**. Yes: one node, one level.

### The steps

1. If `node` is null, return 0.
2. Work out the depth of the left subtree, with the same function.
3. Work out the depth of the right subtree.
4. Return 1 + the bigger one.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x, TreeNode* l = nullptr, TreeNode* r = nullptr)
        : val(x), left(l), right(r) {}
};

int maxDepth(TreeNode* node) {
    if (node == nullptr) return 0;         // an empty tree has no levels
    int left = maxDepth(node->left);       // how deep is the left side?
    int right = maxDepth(node->right);     // how deep is the right side?
    return 1 + max(left, right);           // this node, and the deeper side
}

int main() {
    // 7 has no left child, but a right child 3
    TreeNode* seven = new TreeNode(7, nullptr, new TreeNode(3));
    TreeNode* root = new TreeNode(4, new TreeNode(9), new TreeNode(1, seven));
    cout << maxDepth(root) << "\n";
    return 0;
}
--- Java
class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int x) { val = x; }
    TreeNode(int x, TreeNode l, TreeNode r) { val = x; left = l; right = r; }
}

public class Main {
    static int maxDepth(TreeNode node) {
        if (node == null) return 0;            // an empty tree has no levels
        int left = maxDepth(node.left);        // how deep is the left side?
        int right = maxDepth(node.right);      // how deep is the right side?
        return 1 + Math.max(left, right);      // this node, and the deeper side
    }

    public static void main(String[] args) {
        // 7 has no left child, but a right child 3
        TreeNode seven = new TreeNode(7, null, new TreeNode(3));
        TreeNode root = new TreeNode(4, new TreeNode(9), new TreeNode(1, seven, null));
        System.out.println(maxDepth(root));
    }
}
--- Python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def max_depth(node):
    if node is None:                 # an empty tree has no levels
        return 0
    left = max_depth(node.left)      # how deep is the left side?
    right = max_depth(node.right)    # how deep is the right side?
    return 1 + max(left, right)      # this node, and the deeper side


# 7 has no left child, but a right child 3
seven = TreeNode(7, None, TreeNode(3))
root = TreeNode(4, TreeNode(9), TreeNode(1, seven))
print(max_depth(root))
```

It prints `4`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `if (node == nullptr)` | the base case: an empty tree | we would read `left` from nothing, and the program crashes |
| `return 0` | an empty tree has no levels | with 1, every way would be one too long |
| `left` | the answer of the left subtree | – |
| `right` | the answer of the right subtree | the longest way could be on that side |
| `max(left, right)` | only the longer way counts | with a sum, we would count nodes of both sides |
| `1 +` | this node is a level, too | the answer would always be 0 |

Every call has its **own** `node`, `left` and `right`. They have the same names, but they don't disturb each other.

### Dry run

The blue node is the one that works now. The stack shows which calls are waiting for it. The numbers below the nodes are finished answers.

```diagram
title: The whole run for [4, 9, 1, null, null, 7, null, null, 3]
step: Start at the root 4, and ask the left child first
tree: 4, 9, 1, null, null, 7, null, null, 3 | on: 0
stack calls: 4 | on: 0
step: 9 has no children. Both sides answer 0, so 9 answers 1 + max(0, 0) = 1.
tree: 4, 9, 1, null, null, 7, null, null, 3 | on: 1 | note: 1=1
stack calls: 4, 9 | on: 1
step: Back at 4: left = 1. Now it asks its right child 1.
tree: 4, 9, 1, null, null, 7, null, null, 3 | on: 2 | off: 1 | note: 1=1
stack calls: 4, 1 | on: 1
step: 1 asks its left child 7
tree: 4, 9, 1, null, null, 7, null, null, 3 | on: 5 | off: 1 | note: 1=1
stack calls: 4, 1, 7 | on: 2
step: 7 has no left child: left = 0. It asks its right child 3, and 3 answers 1.
tree: 4, 9, 1, null, null, 7, null, null, 3 | on: 8 | off: 1 | note: 1=1, 8=1
stack calls: 4, 1, 7, 3 | on: 3
step: Back at 7: 1 + max(0, 1) = 2
tree: 4, 9, 1, null, null, 7, null, null, 3 | on: 5 | off: 1, 8 | note: 1=1, 8=1, 5=2
stack calls: 4, 1, 7 | on: 2
step: Back at 1: left = 2. There's no right child, so right = 0. It answers 1 + max(2, 0) = 3.
tree: 4, 9, 1, null, null, 7, null, null, 3 | on: 2 | off: 1, 5, 8 | note: 1=1, 8=1, 5=2, 2=3
stack calls: 4, 1 | on: 1
step: Back at 4: 1 + max(1, 3) = 4
tree: 4, 9, 1, null, null, 7, null, null, 3 | hit: 0 | off: 1, 2, 5, 8 | note: 1=1, 8=1, 5=2, 2=3, 0=4
stack calls: 4 | hit: 0
text: The answers travel from the bottom to the top. The last one is the result: **4**.
```

Line by line. Every box on the right is one call with its own variables:

```trace
title: maxDepth of [4, 9, 1, null, null, 7, null, null, 3]
lang: cpp
frame: maxDepth(4)
int maxDepth(TreeNode* node) {
    if (node == nullptr) return 0;
    int left = maxDepth(node->left);
    int right = maxDepth(node->right);
    return 1 + max(left, right);
}
===
1 | node=4 | Start at the root.
2 | | 4 isn't null.
3 | call:"maxDepth(9)" node=9 | Ask the left child. 4 waits.
2 | | 9 isn't null.
3 | call:"maxDepth(null)" node=null | Ask the left child of 9. There is none.
2 | | It's null: return 0.
3 | ret left=0 | Back at 9: the left side is empty.
4 | call:"maxDepth(null)" node=null | Ask the right child of 9. There is none.
2 | | Return 0.
4 | ret right=0 | Back at 9: the right side is empty, too.
5 | | 1 + max(0, 0) = 1. Return 1.
3 | ret left=1 | Back at 4: the left subtree has depth 1.
4 | call:"maxDepth(1)" node=1 | Now ask the right child.
2 | | 1 isn't null.
3 | call:"maxDepth(7)" node=7 | Ask the left child of 1.
2 | | 7 isn't null.
3 | call:"maxDepth(null)" node=null | 7 has no left child.
2 | | Return 0.
3 | ret left=0 | Back at 7.
4 | call:"maxDepth(3)" node=3 | Ask the right child of 7. Now four calls are open.
2 | | 3 isn't null.
3 | call:"maxDepth(null)" node=null | 3 has no left child.
2 | | Return 0.
3 | ret left=0 | Back at 3.
4 | call:"maxDepth(null)" node=null | 3 has no right child.
2 | | Return 0.
4 | ret right=0 | Back at 3.
5 | | 1 + max(0, 0) = 1. Return 1.
4 | ret right=1 | Back at 7: the right subtree has depth 1.
5 | | 1 + max(0, 1) = 2. Return 2.
3 | ret left=2 | Back at 1: the left subtree has depth 2.
4 | call:"maxDepth(null)" node=null | 1 has no right child.
2 | | Return 0.
4 | ret right=0 | Back at 1.
5 | | 1 + max(2, 0) = 3. Return 3.
4 | ret right=3 | Back at 4: the right subtree has depth 3.
5 | | 1 + max(1, 3) = 4. Return 4: that's the answer.
```

### Why does it work?

For an empty tree, 0 is right. For any other tree, the longest way down starts at its root and goes on in one of the two subtrees. If both answers are right, then 1 + the bigger one is right as well. So the answers are right from the bottom up to the root.

This way of walking goes **deep** into one side before it looks at the other one. It's called **depth-first search**, or **DFS**.

### Time and space

Let n be the number of nodes, and h the depth of the tree.

**Time: O(n).** There's one call for every node, and one for every empty place below them. A tree with n nodes always has n + 1 empty places. That's 2n + 1 calls, and each does only a few small steps.

**Space: O(h).** We make no list or array. But the waiting calls need memory on the call stack. At most h + 1 calls are open at the same time: the way from the root down to an empty place.

```diagram
title: How big is h?
tree full tree: 1, 2, 3, 4, 5, 6, 7
tree chain: 1, 2, null, 3, null, 4
text: The full tree has 7 nodes, but only 3 levels. Its depth is about log n. The chain has 4 nodes and 4 levels: its depth is n.
```

So it's O(log n) for a well-filled tree, and O(n) for a chain.

## Edge cases

### An empty tree

`maxDepth(null)` returns 0 at once. No special check is needed.

### One node

```diagram
title: root = [8]
tree: 8, nil, nil
text: Both sides answer 0. So the result is 1 + max(0, 0) = **1**.
```

### A chain

```diagram
title: root = [1, null, 2, null, 3]
tree: 1, nil, 2, nil, 3, nil, nil | hit: 0
text: The left side is always empty and answers 0. So the right side decides: 1, then 2, then **3**.
```

## Common mistakes

> [!MISTAKE]
> **Forgetting the base case.** Then the function reads `node->left` from an empty node, and the program crashes.

> [!MISTAKE]
> **Returning 1 for an empty tree.** Then even a leaf would have depth 2.

> [!MISTAKE]
> **Adding both sides:** `1 + left + right`. That's the number of **all** nodes, and not the longest way.

> [!MISTAKE]
> **Counting the lines instead of the nodes.** The way 4 → 1 → 7 → 3 has 4 nodes, but only 3 lines (they're called **edges**). This problem counts nodes. Read the question carefully, because others count edges.

## In an interview

### How to recognise it

- The question asks for something about the **whole** tree.
- You can answer it for a node, if you know the answers of its two subtrees.

Many tree problems have this same plan:

1. What's the answer for an empty tree?
2. Ask the left and the right subtree.
3. Put the two answers together.

### What to say

1. "The depth of an empty tree is 0."
2. "Otherwise it's 1 plus the bigger depth of the two subtrees."
3. "Every node is visited once, so it takes O(n) time. The call stack needs O(h)."

### Questions they may ask next

**"Can you do it without recursion?"** Yes. Go through the tree level by level with a queue, and count the levels. This is called **breadth-first search** (BFS). You can see it in [Binary Tree Level Order Traversal](/courses/data-structures-and-algorithms/tree-bfs-and-level-order/binary-tree-level-order-traversal).

**"What's the problem with a very long chain?"** With 100,000 nodes in a chain, 100,000 calls wait on the call stack. In some languages, it gets too full and the program stops. The way with a queue doesn't have this problem.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Minimum Depth of Binary Tree | the shortest way to a leaf, with a small trap |
| Balanced Binary Tree | compares the two depths at every node |
| Diameter of Binary Tree | adds the two depths at every node |
| Same Tree | the same recursion, on two trees at once |

## Check yourself

```quiz
What is the maximum depth of [1, 2, 3, 4]?
- 2
+ 3
- 4
> The longest way is 1 → 2 → 4. It has 3 nodes.
```

```quiz
A node gets left = 2 and right = 5. What does it return?
- 5
+ 6
- 8
> 1 + max(2, 5) = 6.
```

```quiz
What does the function return for an empty tree?
+ 0
- 1
- null
> There are no nodes, so there are no levels.
```

```quiz
Which node of a tree gets its answer ready last?
+ The root
- The leaf on the left
- The deepest leaf
> The root waits for both of its subtrees. The answers travel from the bottom to the top.
```

```quiz
How much memory does the call stack need for a chain of n nodes?
- O(1)
- O(log n)
+ O(n)
> Every node waits for the one below it. So all n calls are open at the same time.
```
