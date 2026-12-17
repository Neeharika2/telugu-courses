## The problem

Imagine standing on the **right side** of a binary tree. Return the values of the nodes you can see, from top to bottom. Equivalently: return the **rightmost node of every level**.

> [!EXAMPLE]
> **Input:** root = [1, 2, 3, null, 5, null, 4]
>
> **Output:** [1, 3, 4]
>
> Level 0: 1. Level 1: 2, 3 → rightmost is 3. Level 2: 5, 4 → rightmost is 4.

```
        1
      /   \
     2     3
      \     \
       5     4
```

## How to think about it

Use the BFS level loop. Because we push **left first, then right**, each level is processed left-to-right. The **last node processed** on a level is therefore the rightmost one.

1. Run BFS with the level-size snapshot.
2. For each level, loop over exactly `size` nodes.
3. When `i == size - 1`, append the node's value to the answer.

Children can be pushed in the usual left-then-right order; only the last node of each level matters for the answer.

> [!TIP]
> A DFS variant is also short: visit the **right** child before the left, keep the current depth, and add the node's value if this is the first time you reach that depth (`depth == ans.size()`). The first node reached at each depth from the right is the right view.

## Dry run

```trace
title: right side view of [1, 2, 3, null, 5, null, 4]
lang: cpp
vector<int> ans;
if (!root) return ans;
queue<TreeNode*> q;
q.push(root);
while (!q.empty()) {
    int size = q.size();
    for (int i = 0; i < size; i++) {
        TreeNode* node = q.front(); q.pop();
        if (i == size - 1) ans.push_back(node->val);
        if (node->left) q.push(node->left);
        if (node->right) q.push(node->right);
    }
}
return ans;
===
1 | ans=[] root=1 | The tree is not empty.
2 | | 1 is not null.
3 | q={} |
4 | q={1} | Start at the root.
5 | | Process one level at a time.
6 | size=1 | Level 0 has 1 node.
7 | i=0 |
8 | node=1 q={} |
9 | ans=[1] | i == size - 1: this is the rightmost node of level 0.
10 | q={2} | Push the left child.
11 | q={2,3} | Push the right child.
5 | | Next level: 2 and 3.
6 | size=2 |
7 | i=0 |
8 | node=2 q={3} |
9 | | i=0 is not size - 1 (1), so skip.
10 | | 2 has no left child.
11 | q={3,5} | Push 2's right child, 5.
7 | i=1 |
8 | node=3 q={5} |
9 | ans=[1,3] | i == 1 == size - 1: 3 is rightmost on level 1.
10 | | 3 has no left child.
11 | q={5,4} | Push 3's right child, 4.
5 | | Next level: 5 and 4.
6 | size=2 |
7 | i=0 |
8 | node=5 q={4} |
9 | | Not the last node of this level.
10 | | No children.
11 | | No children.
7 | i=1 |
8 | node=4 q={} |
9 | ans=[1,3,4] | Last node on level 2.
5 | | Queue is empty.
14 | | Return ans.
```

## Code

```code
--- C++
vector<int> rightSideView(TreeNode* root) {
    vector<int> ans;
    if (!root) return ans;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int size = q.size();
        for (int i = 0; i < size; i++) {
            TreeNode* node = q.front(); q.pop();
            if (i == size - 1) ans.push_back(node->val);
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
    }
    return ans;
}
--- Java
static List<Integer> rightSideView(TreeNode root) {
    List<Integer> ans = new ArrayList<>();
    if (root == null) return ans;
    Queue<TreeNode> q = new LinkedList<>();
    q.offer(root);
    while (!q.isEmpty()) {
        int size = q.size();
        for (int i = 0; i < size; i++) {
            TreeNode node = q.poll();
            if (i == size - 1) ans.add(node.val);
            if (node.left != null) q.offer(node.left);
            if (node.right != null) q.offer(node.right);
        }
    }
    return ans;
}
--- Python
from collections import deque

def right_side_view(root) -> list[int]:
    ans = []
    if root is None:
        return ans
    q = deque([root])
    while q:
        size = len(q)
        for i in range(size):
            node = q.popleft()
            if i == size - 1:
                ans.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
    return ans
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Every node is popped once. |
| Space | **O(n)** | The queue can hold one full level. |

## Important points

> [!IMPORTANT]
> The right view is **not** "follow the right child from the root". A right child may be missing while the left subtree still has nodes at that depth. The view is defined per **level**, not per branch.

> [!TIP]
> The recursive right-first DFS version uses O(h) stack space instead of O(width) queue space:
> `dfs(node, depth)`: if `node == null` return; if `depth == ans.size()` push `node.val`; `dfs(node.right, depth + 1)`; `dfs(node.left, depth + 1)`.

> [!NOTE]
> The length of the answer equals the height of the tree (number of levels), because there is always at least one node on every level from the root down to the deepest level.

## Common mistakes

> [!MISTAKE]
> Adding the right child of every node. The right view is the rightmost node **per level**; a node with no right child still contributes its left descendant at the next level.

> [!MISTAKE]
> Adding the **first** node of each level (that would be the **left** side view, since the queue goes left-to-right).

> [!MISTAKE]
> Adding a node for every iteration without checking `i == size - 1`. You get every node instead of one per level.

## Check yourself

```quiz
What is the right side view of [1, 2, null, 3]? (1 has left 2; 2 has left 3.)
+ [1, 2, 3]
- [1]
- [1, 2]
- [1, null, 3]
> Every level has just one node: 1 at level 0, 2 at level 1, and 3 at level 2. All are visible from the right.
```

```quiz
Why is the last node processed on each level the rightmost one?
+ Because children are pushed left-first, so BFS processes every level left-to-right
- Because the queue sorts values
- Because the right child is always visited first
- Because the tree is a BST
> The queue is FIFO. Pushing the left child before the right child means each level is popped in left-to-right order, so the last pop is the rightmost node.
```
