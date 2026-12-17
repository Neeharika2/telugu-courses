## The problem

Given the root of a binary tree, return its **maximum depth**: the number of nodes on the longest path from the root down to a leaf.

> [!EXAMPLE]
> **Input:** root = [3, 9, 20, null, null, 15, 7]
>
> **Output:** 3
>
> The longest path is 3 → 20 → 15 (or 3 → 20 → 7), which has 3 nodes.

```
        3
       / \
      9  20
        /  \
       15   7
```

## How to think about it

The depth of a tree is built from the depths of its two subtrees:

- an **empty** tree (`null`) has depth **0**,
- any other node has depth **1 + the larger depth of its left and right subtrees**.

That is the whole solution. The recursion asks each child the same question and combines the two answers.

```boxes
title: What maxDepth returns
null = 0 : base case : the empty tree below a leaf
leaf = 1 : one node : 1 + max(0, 0)
node = 1 + max(left, right) : combine : the taller subtree decides the path
```

> [!IMPORTANT]
> Depth is counted in **nodes** here (LeetCode's convention): a single leaf has depth 1. If a question asks for **edges**, a leaf is 0 and every answer is one smaller.

## Dry run

```trace
title: depth of [3, 9, 20, null, null, 15, 7]
lang: cpp
frame: maxDepth(3)
int maxDepth(TreeNode* node) {
    if (!node) return 0;
    int left = maxDepth(node->left);
    int right = maxDepth(node->right);
    return 1 + max(left, right);
}
===
1 | node=3 | Start at the root.
2 | | 3 is not null.
3 | call:"maxDepth(9)" node=9 | Go down the left child first.
2 | | 9 is not null.
3 | call:"maxDepth(null)" node=null | 9's left child is null.
2 | ret left=0 | The empty tree returns 0 to 9.
4 | call:"maxDepth(null)" node=null | 9's right child is null too.
2 | ret right=0 | Another 0 comes back to 9.
5 | | 1 + max(0, 0) = 1. Return 1.
5 | ret left=1 | Back at the root: the left subtree has depth 1.
4 | call:"maxDepth(20)" node=20 | Now ask the right child, 20.
2 | | 20 is not null.
3 | call:"maxDepth(15)" node=15 | 20's left child is 15.
2 | | 15 is not null.
5 | | 15's two children are null, so its depth is 1 + max(0, 0) = 1. Return 1.
5 | ret left=1 | Back at 20: the left child has depth 1.
4 | call:"maxDepth(7)" node=7 | 20's right child is 7.
2 | | 7 is not null.
5 | | 7's children are also null, so its depth is 1. Return 1.
5 | ret right=1 | Back at 20: the right child has depth 1.
5 | | 1 + max(1, 1) = 2. Return 2.
5 | ret right=2 | Back at the root: the right subtree has depth 2.
5 | | 1 + max(1, 2) = 3. Return 3.
```

## Code

```code
--- C++
int maxDepth(TreeNode* node) {
    if (!node) return 0;
    int left = maxDepth(node->left);
    int right = maxDepth(node->right);
    return 1 + max(left, right);
}
--- Java
static int maxDepth(TreeNode node) {
    if (node == null) return 0;
    int left = maxDepth(node.left);
    int right = maxDepth(node.right);
    return 1 + Math.max(left, right);
}
--- Python
def max_depth(node: Optional[TreeNode]) -> int:
    if node is None:
        return 0
    left = max_depth(node.left)
    right = max_depth(node.right)
    return 1 + max(left, right)
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Every node is visited once. |
| Space | **O(h)** | Recursion stack: O(log n) for a balanced tree, O(n) for a chain. |

## Important points

> [!TIP]
> You can also solve this **level by level** with a queue (BFS): count how many rounds it takes until the queue is empty. Same O(n) time, O(n) space. Say which one you prefer before coding.

> [!INTERVIEW]
> The follow-up is usually "make it iterative" (`BFS` or an explicit stack). For a very skewed tree, recursion depth O(n) could overflow the call stack in some languages; BFS avoids that.

> [!NOTE]
> The diameter problem later uses the same `maxDepth` idea, but adds the left and right heights at every node instead of taking only the max.

## Common mistakes

> [!MISTAKE]
> Forgetting the `null` base case, or returning `1` for `null`. An empty child must contribute 0, or every path gains an extra node.

> [!MISTAKE]
> Counting only one side (only left or only right). The deeper side decides the answer: `1 + max(left, right)`.

> [!MISTAKE]
> Mixing nodes and edges. `[3, 9, 20, null, null, 15, 7]` has depth 3 in nodes and 2 in edges; this problem wants 3.

## Check yourself

```quiz
What is the maximum depth of the tree [1, null, 2, 3]? (1 has a right child 2; 2 has a left child 3.)
+ 3
- 2
- 1
- 4
> The only path is 1 → 2 → 3, which has 3 nodes.
```

```quiz
What should `maxDepth(null)` return?
- 1
+ 0
- -1
- null
> An empty tree has no nodes, so its depth is 0. A leaf returns 1 + max(0, 0) = 1.
```
