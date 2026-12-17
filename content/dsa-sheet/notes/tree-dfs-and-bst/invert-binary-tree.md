## The problem

Given the root of a binary tree, **invert** it: mirror it left to right. Every node's left and right children are swapped, at every level.

> [!EXAMPLE]
> **Input:** root = [4, 2, 7, 1, 3, 6, 9]
>
> **Output:** [4, 7, 2, 9, 6, 3, 1]

Before:

```
        4
      /   \
     2     7
    / \   / \
   1   3 6   9
```

After:

```
        4
      /   \
     7     2
    / \   / \
   9   6 3   1
```

## How to think about it

Look at a single node. If both of its subtrees are **already mirrored**, what is left to do? Only **swap its two children**. That gives the recursion:

1. If the node is `null`, return `null`.
2. Swap `node->left` and `node->right`.
3. Invert the new left subtree (the old right one).
4. Invert the new right subtree (the old left one).
5. Return the node.

```boxes
title: At every node
before = left subtree, right subtree : children : mirror each side later
swap = right subtree, left subtree : one move : this node is now mirrored
after = both children inverted : finish : recursion handles the rest
```

> [!NOTE]
> Swapping before or after the recursive calls both work. If you swap first, remember to recurse on the **new** children; the code below does exactly that.

## Dry run

```trace
title: invert [4, 2, 7, 1, 3, 6, 9]
lang: cpp
frame: invertTree(4)
TreeNode* invertTree(TreeNode* node) {
    if (!node) return nullptr;
    swap(node->left, node->right);
    invertTree(node->left);
    invertTree(node->right);
    return node;
}
===
1 | node=4 left=2 right=7 | Start at the root; its children are 2 and 7.
2 | | 4 is not null.
3 | left=7 right=2 | Swap the root's children.
4 | call:"invertTree(7)" node=7 left=6 right=9 | Mirror the new left child (the old right subtree).
3 | left=9 right=6 | At 7, swap its children.
4 | call:"invertTree(9)" node=9 | 9 is a leaf: both its children are null.
6 | ret | A leaf mirrors to itself and returns to 7.
5 | call:"invertTree(6)" node=6 | Mirror 7's other child, also a leaf.
6 | ret | 6 returns to 7 as well.
6 | ret | 7's subtree is now mirrored: 7 with children 9 and 6. Return to the root.
4 | | Back at the root: its left subtree is finished.
5 | call:"invertTree(2)" node=2 left=1 right=3 | Mirror the root's new right child.
3 | left=3 right=1 | At 2, swap its children.
4 | call:"invertTree(3)" node=3 | 3 is a leaf.
6 | ret | 3 returns to 2.
5 | call:"invertTree(1)" node=1 | 1 is a leaf.
6 | ret | 1 returns to 2.
6 | ret | 2's subtree is mirrored: 2 with children 3 and 1. Return to the root.
6 | | Return the root 4. Every node's children are swapped: [4, 7, 2, 9, 6, 3, 1].
```

## Code

```code
--- C++
TreeNode* invertTree(TreeNode* node) {
    if (!node) return nullptr;
    swap(node->left, node->right);
    invertTree(node->left);
    invertTree(node->right);
    return node;
}
--- Java
static TreeNode invertTree(TreeNode node) {
    if (node == null) return null;
    TreeNode t = node.left;
    node.left = node.right;
    node.right = t;
    invertTree(node.left);
    invertTree(node.right);
    return node;
}
--- Python
def invert_tree(node: Optional[TreeNode]) -> Optional[TreeNode]:
    if node is None:
        return None
    node.left, node.right = node.right, node.left
    invert_tree(node.left)
    invert_tree(node.right)
    return node
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Every node is visited once and its children are swapped once. |
| Space | **O(h)** | Recursion stack: O(log n) balanced, O(n) for a chain. |

## Important points

> [!TIP]
> An iterative version with a queue or stack is just as short: pop a node, swap its children, push both children, repeat. Use it if the tree can be very deep.

> [!INTERVIEW]
> The classic follow-up is "does the order matter?" Preorder, inorder and postorder all work **if** the swap and the recursive calls agree on which pointers are read. Say the order you are using.

> [!NOTE]
> Swapping a leaf's two `null` children is harmless. That's why there is no special leaf case.

## Common mistakes

> [!MISTAKE]
> Only swapping the root's children. The whole point is that **every** node's children must be swapped, so recursion (or a loop over all nodes) is needed.

> [!MISTAKE]
> Swapping the children and then forgetting to update the local pointers when you recurse. In C++/Java you should read `node->left` and `node->right` **after** the swap, or save the old children first.

> [!MISTAKE]
> Returning `null` for a leaf. A leaf should return itself after the swap; only an actual `null` node returns `null`.

## Check yourself

```quiz
What is the inverted form of the tree [1, 2] (1 has a left child 2)?
- [1, 2]
+ [1, null, 2]
- [2, 1]
- [2, null, 1]
> 1's left child 2 moves to the right. The level-order form is [1, null, 2].
```

```quiz
Which traversal order works for inverting a tree?
+ Any DFS order, as long as every node is visited and its children are swapped
- Only inorder
- Only BFS
- Only postorder
> The operation at each node is independent: swap its children. Every node must be visited once, and any traversal order does that.
```
