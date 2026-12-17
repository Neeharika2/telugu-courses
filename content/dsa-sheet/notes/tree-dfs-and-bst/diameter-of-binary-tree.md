## The problem

Given the root of a binary tree, return the **diameter** of the tree: the number of **edges** on the longest path between any two nodes. The path does **not** have to pass through the root.

> [!EXAMPLE]
> **Input:** root = [1, 2, 3, 4, 5]
>
> **Output:** 3
>
> The path 4 → 2 → 1 → 3 has 3 edges. The path 4 → 2 → 5 has only 2 edges.

```
        1
       / \
      2   3
     / \
    4   5
```

## How to think about it

Any path has a **highest node** where it turns from going up to the left to going down to the right. For that node, the longest path through it is:

```
left subtree height + right subtree height
```

where a child's height is measured in **nodes** (a leaf has height 1, null has height 0). Then:

- `height(node)` returns `1 + max(left height, right height)`,
- at the same time, update a running `best = max(best, left height + right height)`.

Why does `left + right` give **edges**? If the left child has height 2 (say 2 → 4), reaching the deepest left leaf takes 2 edges from the current node: one to the child, one more down. So the left height in nodes is exactly its edge contribution.

```boxes
title: At every node, in postorder
left height = nodes on the deepest left path : read : from the left child
right height = nodes on the deepest right path : read : from the right child
through node = left height + right height : update : edges of the path bending here
return = 1 + max(left, right) : return : height in nodes, for the parent
```

> [!IMPORTANT]
> The diameter is updated at **every** node, not just the root. The best path may live entirely inside one subtree.

## Dry run

```trace
title: diameter of [1, 2, 3, 4, 5]
lang: cpp
int best = 0;
int height(TreeNode* node) {
    if (!node) return 0;
    int left = height(node->left);
    int right = height(node->right);
    best = max(best, left + right);
    return 1 + max(left, right);
}
===
1 | best=0 node=1 | Start with no path chosen; postorder visits the leaves first.
3 | node=4 | Leaf 4: its children are null, so their heights are 0.
4 | left=0 | 4 has no left child.
5 | right=0 | 4 has no right child.
6 | best=0 | 0 + 0 = 0 edges bend at 4.
7 | h=1 | Return height 1 (counted in nodes).
3 | node=5 | Leaf 5: the same.
4 | left=0 |
5 | right=0 |
6 | best=0 | No path bends at 5.
7 | h=1 | Return height 1.
4 | node=2 left=1 | Back at 2: the left child (4) has height 1.
5 | right=1 | The right child (5) also has height 1.
6 | best=2 | 1 + 1 = 2 edges: the path 4 → 2 → 5.
7 | h=2 | Height of 2 is 1 + max(1, 1) = 2 nodes.
3 | node=3 | Leaf 3.
4 | left=0 |
5 | right=0 |
6 | best=2 | No path bends at 3.
7 | h=1 | Return height 1.
4 | node=1 left=2 | At the root: left subtree height 2.
5 | right=1 | Right subtree height 1.
6 | best=3 | 2 + 1 = 3 edges: the path 4 → 2 → 1 → 3.
7 | h=3 | Height of the root is 3 nodes.
8 | | The helper is done. Return best = 3.
```

## Code

```code
--- C++
int diameterOfBinaryTree(TreeNode* root) {
    int best = 0;
    function<int(TreeNode*)> height = [&](TreeNode* node) -> int {
        if (!node) return 0;
        int left = height(node->left);
        int right = height(node->right);
        best = max(best, left + right);
        return 1 + max(left, right);
    };
    height(root);
    return best;
}
--- Java
private int best = 0;

public int diameterOfBinaryTree(TreeNode root) {
    best = 0;
    height(root);
    return best;
}

private int height(TreeNode node) {
    if (node == null) return 0;
    int left = height(node.left);
    int right = height(node.right);
    best = Math.max(best, left + right);
    return 1 + Math.max(left, right);
}
--- Python
def diameter_of_binary_tree(root: Optional[TreeNode]) -> int:
    best = 0

    def height(node: Optional[TreeNode]) -> int:
        nonlocal best
        if node is None:
            return 0
        left = height(node.left)
        right = height(node.right)
        best = max(best, left + right)
        return 1 + max(left, right)

    height(root)
    return best
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Every node is visited once, and each node does O(1) work. |
| Space | **O(h)** | Recursion stack: O(log n) balanced, O(n) for a chain. |

## Important points

> [!IMPORTANT]
> Height is counted in **nodes** here (leaf = 1), and diameter is counted in **edges** (single node = 0). That is why the update is `left + right` with no `+ 1`.

> [!TIP]
> In Java and C++, if the function is a method on a class, make `best` a field (or reset it at the start) so repeated calls to `diameterOfBinaryTree` do not carry over a previous answer.

> [!INTERVIEW]
> If asked to return the **path** itself, store the two deepest leaf endpoints (or parent pointers) and rebuild the path. The height logic is unchanged.

## Common mistakes

> [!MISTAKE]
> Only checking `height(root->left) + height(root->right)`. The longest path can be completely inside one subtree; update `best` at every node.

> [!MISTAKE]
> Adding 1 to the diameter: `left + right + 1` counts **nodes** on the path, not edges. For [1, 2, 3, 4, 5] the answer is 3 edges, not 4.

> [!MISTAKE]
> Confusing height and depth. Height looks **down** from a node to its deepest leaf; depth looks **up** to the root. `height(null) = 0`, `height(leaf) = 1`.

> [!MISTAKE]
> Forgetting to reset `best` between calls when it is stored on an object. A second call could return the previous, larger diameter.

## Check yourself

```quiz
What is the diameter (in edges) of a tree with only one node?
+ 0
- 1
- -1
- undefined
> The longest path between two nodes is just that node with no edges, so the diameter is 0. Its height is 1.
```

```quiz
For the tree [1, 2, 3, 4, 5] in the example, what two values does node 2 update?
- best = 1, height = 1
+ best = 2, height = 2
- best = 3, height = 2
- best = 2, height = 1
> At node 2, left height is 1 (node 4) and right height is 1 (node 5). The path through 2 has 1 + 1 = 2 edges, and the height returned is 1 + max(1, 1) = 2 nodes.
```
