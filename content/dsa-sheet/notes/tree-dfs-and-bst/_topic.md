## What is a binary tree?

A tree is a set of **nodes** connected by edges, with one **root** at the top. In a **binary tree**, every node has at most two children: a **left** child and a **right** child. A node with no children is a **leaf**.

```
        3
       / \
      9  20
        /  \
       15   7
```

This is `[3, 9, 20, null, null, 15, 7]` in LeetCode's level-order form:

- **root:** 3
- **leaves:** 9, 15, 7
- **height** of the tree: 3 levels (3 → 20 → 15)
- a **subtree** is any node together with everything below it: 20, 15, 7 is the right subtree of 3

Every node looks the same to a recursive function:

```code
--- C++
struct TreeNode {
    int val;
    TreeNode *left, *right;
};
--- Java
class TreeNode {
    int val;
    TreeNode left, right;
}
--- Python
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
```

> [!IMPORTANT]
> Most tree questions are the same three lines: handle `null`, solve the left subtree, solve the right subtree, then use the results. The only difference is what the function **returns** and what it **updates** on the way back up.

## The three depth-first orders

| Order | Visit order | Used for |
| --- | --- | --- |
| **Preorder** | node → left → right | copying a tree, prefix expressions |
| **Inorder** | left → node → right | sorting a **binary search tree** |
| **Postorder** | left → right → node | heights, diameters, anything that combines both subtrees |

All three are the same recursion, with the "use this node" line moved by one line.

## What should the recursion return?

```boxes
title: The three most common returns
height = 1 + max(left height, right height) : return : the number of levels below a node
balanced = left height − right height within 1 : return : use -1 for "unbalanced"
diameter = left height + right height : update : the best path may not pass through the root
```

- **Height / depth:** return a number from each subtree and take the max.
- **Balanced:** check the heights **and** the balance of both subtrees. Returning `-1` lets one pass handle both.
- **Diameter:** a path through the current node has `left height + right height` edges. Check that at **every** node, and return only the height upward.

> [!NOTE]
> Height is usually counted in **nodes** (a leaf has height 1) and diameter in **edges** (a single node has diameter 0). Read the question carefully and say which one you're using.

## Binary search trees (BST)

A **BST** adds an order rule: for every node,

- everything in the **left** subtree is **smaller**,
- everything in the **right** subtree is **larger**.

That makes **inorder** traversal visit the values in sorted order. Searching, inserting, finding the smallest and finding the kth smallest are all easy by choosing a side.

> [!MISTAKE]
> Checking only `left.val < node.val && node.val < right.val`. That checks children, not the whole subtree: a right-grandchild smaller than the root still breaks the BST. Pass **min and max bounds** down, or check that the inorder traversal is strictly increasing.

## Common mistakes

> [!MISTAKE]
> Missing the `node == null` base case. Every recursion must stop at the empty subtree below a leaf.

> [!MISTAKE]
> Changing shared state in the wrong order. Postorder means: read the answers from the children **first**, then compute the current answer.

> [!MISTAKE]
> Assuming the answer must pass through the root. For diameter and longest path questions, the best path may live entirely inside one subtree; check every node.

## Quick check

```quiz
Which traversal of a binary search tree visits the values in sorted order?
- Preorder
- Postorder
+ Inorder
- Level order
> Inorder visits left subtree, then node, then right subtree. For a BST that is smaller values first, then the node, then larger values.
```

```quiz
A function returns the height of a node's subtree. What should a leaf return if height is counted in nodes?
+ 1
- 0
- -1
- 2
> A leaf is one node, so its height is 1. An empty tree (null) is the one that has height 0.
```
