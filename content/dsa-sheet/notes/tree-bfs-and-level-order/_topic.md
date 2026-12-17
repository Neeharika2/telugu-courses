## What is breadth-first search (BFS)?

A tree traversal can go:

- **DFS (depth-first):** go as deep as possible down one branch, then backtrack. Usually a recursion (or a stack).
- **BFS (breadth-first):** visit **all nodes of the current level** before moving to the next level. Always a **queue** (first in, first out).

```
          3
        /   \
       9     20
            /  \
           15   7
```

BFS order: **3**, then **9, 20**, then **15, 7**. This is also called **level order**.

## The one idea that makes all BFS tree problems easy

A queue alone doesn't tell you where one level ends and the next begins. Before processing a level, **freeze the queue size**:

```boxes
title: The level-size snapshot
size = q.size() : snapshot : the number of nodes on this level, before adding children
for i = 0 .. size - 1 : loop : pop exactly size nodes, push their children
queue now holds = next level : result : no mixing between levels
```

```code
--- C++
queue<TreeNode*> q;
if (root) q.push(root);
while (!q.empty()) {
    int size = q.size();        // freeze this level
    vector<int> level;
    for (int i = 0; i < size; i++) {
        TreeNode* node = q.front();
        q.pop();
        level.push_back(node->val);
        if (node->left) q.push(node->left);
        if (node->right) q.push(node->right);
    }
    // use `level` here
}
--- Java
Queue<TreeNode> q = new LinkedList<>();
if (root != null) q.offer(root);
while (!q.isEmpty()) {
    int size = q.size();        // freeze this level
    List<Integer> level = new ArrayList<>();
    for (int i = 0; i < size; i++) {
        TreeNode node = q.poll();
        level.add(node.val);
        if (node.left != null) q.offer(node.left);
        if (node.right != null) q.offer(node.right);
    }
    // use `level` here
}
--- Python
from collections import deque

q = deque([root] if root else [])
while q:
    size = len(q)               # freeze this level
    level = []
    for _ in range(size):
        node = q.popleft()
        level.append(node.val)
        if node.left:
            q.append(node.left)
        if node.right:
            q.append(node.right)
    # use `level` here
```

### Dry run of the queue

```trace
title: level order on [3, 9, 20, null, null, 15, 7]
lang: cpp
queue<TreeNode*> q;
q.push(root);
vector<vector<int>> ans;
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
1 | q=[] | BFS keeps the waiting nodes in a queue.
2 | q=[3] | Start with the root.
4 | | The queue is not empty.
5 | size=1 | Freeze the level size: 1 node on this level.
6 | level=[] |
7 | i=0 | Process exactly size nodes.
8 | node=3 q=[] | Take the front of the queue.
9 | level=[3] |
10 | q=[9] | Enqueue 3's left child.
11 | q=[9,20] | Enqueue 3's right child.
12 | | The for loop ends: one node was processed.
13 | ans=[[3]] | Level 0 done.
4 | | Loop again: the queue holds the next level.
5 | size=2 | Freeze 2 nodes.
6 | level=[] |
7 | i=0 |
8 | node=9 q=[20] |
9 | level=[9] |
7 | i=1 |
8 | node=20 q=[] |
9 | level=[9,20] |
10 | q=[15] | Enqueue 20's left child.
11 | q=[15,7] | Enqueue 20's right child.
12 | | Both nodes of this level are processed.
13 | ans=[[3],[9,20]] | Level 1 done, in left-to-right order.
4 | | Next level: 15 and 7.
15 | | Continue the same way: ans becomes [[3], [9, 20], [15, 7]].
```

## Which BFS questions use this template?

| Question | What changes in the template |
| --- | --- |
| **Binary Tree Level Order Traversal** | return every `level` |
| **Average of Levels** | take `sum(level) / level.size()` |
| **Right Side View** | keep the **last** node of each level |
| **Zigzag Level Order** | reverse the odd levels |
| **Minimum Depth** | stop at the first leaf |
| **Maximum Width** | number positions in the full tree and subtract the ends |

> [!IMPORTANT]
> Capture `size = q.size()` **before** the inner loop. If you check `q.size()` in the loop condition while also pushing children, the loop will keep consuming the next level too.

## BFS vs DFS

| | BFS | DFS |
| --- | --- | --- |
| Structure | queue | recursion / stack |
| Visits | level by level | branch by branch |
| Space | O(width), up to O(n) | O(height), up to O(n) |
| Best for | shortest level, views, averages | heights, paths, subtree answers |

## Common mistakes

> [!MISTAKE]
> Pushing `null` children into the queue. Only push a child if it is not null; then every node you pop is real.

> [!MISTAKE]
> Using the queue size after pushing children. Snapshot the size at the start of each level.

> [!MISTAKE]
> Mixing up the level order direction. In level order you push **left first, then right**, so each level comes out left to right; `Right Side View` takes the last item, `Left Side View` would take the first.

## Quick check

```quiz
What order does BFS visit the example tree [3, 9, 20, null, null, 15, 7] in?
+ 3, 9, 20, 15, 7
- 3, 9, 15, 7, 20
- 9, 20, 15, 7, 3
- 15, 7, 20, 9, 3
> BFS completes level 0 (3), then level 1 (9, 20), then level 2 (15, 7).
```

```quiz
For a tree with a queue of [9, 20] at the start of a level, what should the level-size snapshot be?
+ 2
- 1
- 0
- It changes as children are added
> Freeze the size at the start: 2 means pop 9 and 20, and any children they add belong to the next level.
```
