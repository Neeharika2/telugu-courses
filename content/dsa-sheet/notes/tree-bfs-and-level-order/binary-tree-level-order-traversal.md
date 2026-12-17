## The problem

Given the root of a binary tree, return its **level order traversal**: a list of levels, where each level contains the node values from left to right.

> [!EXAMPLE]
> **Input:** root = [3, 9, 20, null, null, 15, 7]
>
> **Output:** `[[3], [9, 20], [15, 7]]`

```
          3
        /   \
       9     20
            /  \
           15   7
```

## How to think about it

This is the **base BFS template** for trees. Keep a queue; before each round, record how many nodes are currently in it (`size = q.size()`). That `size` is exactly one level. Pop those nodes, collect their values in a `level` list, and push their children for the next round.

1. If the root is null, return an empty list.
2. Put the root in a queue.
3. While the queue has nodes:
   - `size = q.size()`
   - make an empty `level` list
   - repeat `size` times: pop a node, add its value to `level`, enqueue its non-null children
   - append `level` to `ans`
4. Return `ans`.

> [!IMPORTANT]
> Snapshot the queue size **before** the inner loop. Pushing the children changes the queue size; the snapshot is what separates one level from the next.

## Dry run

```trace
title: level order of [3, 9, 20, null, null, 15, 7]
lang: cpp
vector<vector<int>> ans;
if (!root) return ans;
queue<TreeNode*> q;
q.push(root);
while (!q.empty()) {
    int size = q.size();
    vector<int> level;
    for (int i = 0; i < size; i++) {
        TreeNode* node = q.front(); q.pop();
        level.push_back(node->val);
        if (node->left) q.push(node->left);
        if (node->right) q.push(node->right);
    }
    ans.push_back(level);
}
return ans;
===
1 | ans=[] root=3 | The result starts empty.
2 | | 3 is not null.
3 | q={} |
4 | q={3} | Start with the root.
5 | | The queue is not empty.
6 | size=1 | Level 0 has one node.
7 | level=[] |
8 | i=0 |
9 | node=3 q={} |
10 | level=[3] |
11 | q={9} | Push the left child.
12 | q={9,20} | Push the right child.
14 | ans=[[3]] | Append level 0.
5 | | Next round: the queue holds level 1.
6 | size=2 | Two nodes this time.
7 | level=[] |
8 | i=0 |
9 | node=9 q={20} |
10 | level=[9] |
8 | i=1 |
9 | node=20 q={} |
10 | level=[9,20] |
11 | q={15} |
12 | q={15,7} |
14 | ans=[[3],[9,20]] | Append level 1.
5 | | Next round: level 2 is 15 and 7.
6 | size=2 |
7 | level=[] |
8 | i=0 |
9 | node=15 q={7} |
10 | level=[15] |
8 | i=1 |
9 | node=7 q={} |
10 | level=[15,7] |
14 | ans=[[3],[9,20],[15,7]] | Append level 2.
5 | | Queue is empty: loop ends.
16 | | Return ans.
```

## Code

```code
--- C++
vector<vector<int>> levelOrder(TreeNode* root) {
    vector<vector<int>> ans;
    if (!root) return ans;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int size = q.size();
        vector<int> level;
        for (int i = 0; i < size; i++) {
            TreeNode* node = q.front();
            q.pop();
            level.push_back(node->val);
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        ans.push_back(level);
    }
    return ans;
}
--- Java
static List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> ans = new ArrayList<>();
    if (root == null) return ans;
    Queue<TreeNode> q = new LinkedList<>();
    q.offer(root);
    while (!q.isEmpty()) {
        int size = q.size();
        List<Integer> level = new ArrayList<>();
        for (int i = 0; i < size; i++) {
            TreeNode node = q.poll();
            level.add(node.val);
            if (node.left != null) q.offer(node.left);
            if (node.right != null) q.offer(node.right);
        }
        ans.add(level);
    }
    return ans;
}
--- Python
from collections import deque

def level_order(root) -> list[list[int]]:
    ans = []
    if root is None:
        return ans
    q = deque([root])
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        ans.append(level)
    return ans
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Every node is pushed and popped once. |
| Space | **O(n)** | The queue holds at most one level; the output stores all nodes. |

## Important points

> [!TIP]
> A DFS version also works: pass `depth` down, and append to `ans[depth]` (creating lists as needed). BFS is usually clearer because the level structure is explicit.

> [!INTERVIEW]
> Many questions are this exact loop with one line changed:
> - **Zigzag:** reverse odd levels.
> - **Right side view:** take the last node of each level.
> - **Average of levels:** sum each level and divide by its size.

> [!NOTE]
> An empty tree returns `[]` (not `[ ]` with a null value, and not `null`). Check `root == null` at the start.

## Common mistakes

> [!MISTAKE]
> Using `q.size()` directly in the inner loop condition. Since children are pushed inside the loop, `q.size()` changes and levels get mixed together.

> [!MISTAKE]
> Pushing `null` children into the queue. You will later call `node->val` on `null` or create fake levels. Guard each child with an `if`.

> [!MISTAKE]
> Returning a flat list of values instead of a list of levels. Level order is a list of lists; each inner list is one level.

## Check yourself

```quiz
What is the level order of [1, 2, 3, 4, 5]? (1 has left 2 and right 3; 2 has left 4 and right 5.)
- [[1], [2, 3, 4, 5]]
+ [[1], [2, 3], [4, 5]]
- [[1], [2], [3], [4], [5]]
- [[4, 5], [2, 3], [1]]
> Level 0 has 1. Level 1 has 2 and 3. Level 2 has 4 and 5 (children of 2).
```

```quiz
What does the snapshot `size = q.size()` represent?
+ The number of nodes on the current level
- The total number of nodes in the tree
- The number of leaves
- The height of the tree
> At the start of each round, the queue contains exactly the nodes of the current level. Freezing that count lets the inner loop process exactly one level.
```
