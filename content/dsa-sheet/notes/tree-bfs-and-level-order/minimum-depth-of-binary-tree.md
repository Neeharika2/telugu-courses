## The problem

Given the root of a binary tree, return its **minimum depth**: the number of nodes on the shortest path from the root down to a **leaf**.

> [!EXAMPLE]
> **Input:** root = [3, 9, 20, null, null, 15, 7]
>
> **Output:** 2 — the path 3 → 9 has 2 nodes, and 9 is a leaf.
>
> **Input:** root = [2, null, 3, null, 4, null, 5, null, 6]
>
> **Output:** 5 — a chain with only one child at each level.

## How to think about it

**BFS is the natural fit.** Breadth-first search visits nodes in order of depth: depth 1, then depth 2, then depth 3. The **first leaf you meet** is therefore guaranteed to be at the minimum depth — no deeper level can have a nearer leaf.

Push `(node, depth)` pairs into a queue. When popping a node:

- if it has no left and no right child, return its depth;
- otherwise push each non-null child with `depth + 1`.

> [!IMPORTANT]
> Depth is counted in **nodes** here (the root has depth 1). If you count edges, the root is 0 and every answer is one smaller.

## Dry run

```trace
title: minimum depth of [3, 9, 20, null, null, 15, 7]
lang: cpp
if (!root) return 0;
queue<pair<TreeNode*, int>> q;
q.push({root, 1});
while (!q.empty()) {
    auto [node, depth] = q.front();
    q.pop();
    if (!node->left && !node->right) return depth;
    if (node->left) q.push({node->left, depth + 1});
    if (node->right) q.push({node->right, depth + 1});
}
return 0;
===
1 | root=3 | The tree is not empty.
2 | q={} | The queue holds (node, depth) pairs.
3 | q={(3,1)} | Start with the root at depth 1.
4 | | The queue is not empty.
5 | node=3 depth=1 | Look at the front: node 3.
6 | q={} | Remove it from the queue.
7 | | 3 has two children, so it is not a leaf.
8 | q={(9,2)} | Enqueue its left child 9 at depth 2.
9 | q={(9,2),(20,2)} | Enqueue its right child 20 at depth 2.
4 | | Next round of the queue.
5 | node=9 depth=2 | Front is node 9 at depth 2.
6 | q={(20,2)} |
7 | | 9 has no children: it is a leaf. Return depth 2.
```

## Code

```code
--- C++
int minDepth(TreeNode* root) {
    if (!root) return 0;
    queue<pair<TreeNode*, int>> q;
    q.push({root, 1});
    while (!q.empty()) {
        auto [node, depth] = q.front();
        q.pop();
        if (!node->left && !node->right) return depth;
        if (node->left) q.push({node->left, depth + 1});
        if (node->right) q.push({node->right, depth + 1});
    }
    return 0;
}
--- Java
static int minDepth(TreeNode root) {
    if (root == null) return 0;
    Queue<Object[]> q = new LinkedList<>();
    q.offer(new Object[] {root, 1});
    while (!q.isEmpty()) {
        Object[] cur = q.poll();
        TreeNode node = (TreeNode) cur[0];
        int depth = (int) cur[1];
        if (node.left == null && node.right == null) return depth;
        if (node.left != null) q.offer(new Object[] {node.left, depth + 1});
        if (node.right != null) q.offer(new Object[] {node.right, depth + 1});
    }
    return 0;
}
--- Python
from collections import deque

def min_depth(root) -> int:
    if root is None:
        return 0
    q = deque([(root, 1)])
    while q:
        node, depth = q.popleft()
        if node.left is None and node.right is None:
            return depth
        if node.left:
            q.append((node.left, depth + 1))
        if node.right:
            q.append((node.right, depth + 1))
    return 0
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Every node enters and leaves the queue once in the worst case. |
| Space | **O(n)** | The queue can hold one full level. |

## Important points

> [!TIP]
> A DFS solution also works, but you must handle a node with **one** child carefully:
> - if both children are null → return 1;
> - if only one child exists → return `1 + depth` of that child (do **not** take the min with the missing child's 0);
> - if both exist → `1 + min(left, right)`.

> [!INTERVIEW]
> That single-child trap is the classic follow-up. The BFS version avoids it because it checks `!left && !right` and only pushes real children.

> [!NOTE]
> For a chain, BFS still works but stores only one node at a time (O(1) queue space) even though the tree is O(n) tall. That is a case where BFS is friendlier than a deep recursion.

## Common mistakes

> [!MISTAKE]
> Writing `1 + min(minDepth(left), minDepth(right))` directly. When one child is null, `minDepth(null)` returns 0, so the formula thinks a leaf was found immediately, giving the wrong (too small) depth.

> [!MISTAKE]
> Returning when a node has only one child. A node is a leaf only when **both** children are null; keep searching from its single child.

> [!MISTAKE]
> Counting edges instead of nodes. In this problem the root alone has minimum depth 1.

## Check yourself

```quiz
What is the minimum depth of the tree [1, 2, 3, 4]? (1 has left 2 and right 3; 2 has left 4.)
+ 2
- 1
- 3
- 4
> Node 3 is a leaf at depth 2 (1 → 3). Node 4 is deeper (depth 3), so the minimum is 2.
```

```quiz
Why does BFS find the minimum depth before DFS would need extra care?
+ BFS visits nodes in increasing depth order, so the first leaf is the shallowest
- BFS visits leaves first
- BFS ignores non-leaf nodes
- BFS always uses less memory than DFS
> The queue processes level 1, then level 2, and so on. The first leaf popped cannot have a shallower leaf behind it.
```
