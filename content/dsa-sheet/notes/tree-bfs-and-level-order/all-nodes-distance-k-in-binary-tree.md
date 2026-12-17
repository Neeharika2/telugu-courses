## The problem

Given a binary tree, a **target node** and `k`, return the values of all nodes exactly `k` edges from the target, in any order. You may travel up or down.

> [!EXAMPLE]
> **Input:** root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], target = 5, k = 2
>
> **Output:** [7, 4, 1]
>
> Paths through 2 reach 7 and 4. The path through 3 reaches 1.

## How to think about it

```
        3
       / \
      5   1
     / \ / \
    6  2 0  8
      / \
     7   4
```

Think of 5 as the starting station. The first move can reach **6, 2 or 3**. The tree only stores links to children, so we need to recover the route to 3.

1. Walk from the root and record the parent of each child.
2. Start a fresh BFS at the target. Mark it seen immediately.
3. For each layer, consider left, right and parent. Mark each new neighbour as you enqueue it.
4. Stop after k layers. The queue now contains the answer.

> [!IMPORTANT]
> Adding parent links lets you go backwards. Without a seen set, the walk 5 → 6 → 5 would incorrectly put 5 at distance two.

## Dry run

```trace
title: From node 5, take two steps
lang: cpp
while (k > 0 && !q.empty()) {
    int size = q.size();
    while (size--) {
        auto u = q.front(); q.pop();
        for (auto v : {u->left, u->right, parent[u]})
            if (v && seen.insert(v).second) q.push(v);
    }
    k--;
}
===
1 | q=[5] seen=[5] k=2 | Parent links are ready.
2 | size=1 | Only 5 is at distance zero.
4 | u=5 q=[] | Expand the target.
6 | q=[6,2,3] seen=[5,6,2,3] | Include its parent.
8 | k=1 | One more layer.
2 | size=3 | Freeze the frontier.
4 | u=6 q=[2,3] | Its only neighbour is already seen.
4 | u=2 q=[3] | Explore the children.
6 | q=[3,7,4] seen=[5,6,2,3,7,4] | Skip the link back to 5.
4 | u=3 q=[7,4] | Visit the original root.
6 | q=[7,4,1] seen=[5,6,2,3,7,4,1] | Only 1 is new.
8 | k=0 | Read these three values.
```

## Code

```code
--- C++
vector<int> distanceK(TreeNode* root, TreeNode* target, int k) {
    unordered_map<TreeNode*, TreeNode*> parent;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        auto u = q.front(); q.pop();
        for (auto v : {u->left, u->right}) {
            if (!v) continue;
            parent[v] = u;
            q.push(v);
        }
    }
    unordered_set<TreeNode*> seen{target};
    q.push(target);
    while (k > 0 && !q.empty()) {
        int size = q.size();
        while (size--) {
            auto u = q.front(); q.pop();
            for (auto v : {u->left, u->right, parent[u]})
                if (v && seen.insert(v).second) q.push(v);
        }
        k--;
    }
    vector<int> ans;
    while (!q.empty()) {
        ans.push_back(q.front()->val);
        q.pop();
    }
    return ans;
}
--- Java
static List<Integer> distanceK(TreeNode root, TreeNode target, int k) {
    Map<TreeNode, TreeNode> parent = new HashMap<>();
    Queue<TreeNode> q = new ArrayDeque<>();
    q.offer(root);
    while (!q.isEmpty()) {
        TreeNode u = q.poll();
        for (TreeNode v : new TreeNode[]{u.left, u.right}) {
            if (v == null) continue;
            parent.put(v, u);
            q.offer(v);
        }
    }
    Set<TreeNode> seen = new HashSet<>();
    seen.add(target);
    q.offer(target);
    while (k > 0 && !q.isEmpty()) {
        int size = q.size();
        while (size-- > 0) {
            TreeNode u = q.poll();
            for (TreeNode v : new TreeNode[]{u.left, u.right, parent.get(u)})
                if (v != null && seen.add(v)) q.offer(v);
        }
        k--;
    }
    List<Integer> ans = new ArrayList<>();
    for (TreeNode u : q) ans.add(u.val);
    return ans;
}
--- Python
from collections import deque

def distance_k(root, target, k):
    parent = {root: None}
    q = deque([root])
    while q:
        u = q.popleft()
        for v in (u.left, u.right):
            if v:
                parent[v] = u
                q.append(v)
    seen = {target}
    q.append(target)
    while k and q:
        for _ in range(len(q)):
            u = q.popleft()
            for v in (u.left, u.right, parent[u]):
                if v and v not in seen:
                    seen.add(v)
                    q.append(v)
        k -= 1
    return [u.val for u in q]
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n) expected** | Two traversals with constant average cost per hash operation. |
| Space | **O(n)** | The parent map, queue and seen set each hold at most n nodes. |

## Important points

> [!IMPORTANT]
> The target is an existing node reference. Distance counts edges.

> [!TIP]
> If k is zero, the initial queue already holds the answer.

> [!NOTE]
> If the frontier runs out early, return an empty list.

## Common mistakes

> [!MISTAKE]
> Starting the second BFS at the root measures depth from the wrong node.

> [!MISTAKE]
> Decrementing k after every pop mixes nodes at the same distance.

> [!MISTAKE]
> Looking only below the target misses siblings and ancestors.

## Check yourself

```quiz
How far apart are two siblings?
+ 2
- 0
- 1
- 3
> One edge goes up to their parent and one comes down.
```

```quiz
Which nodes are at distance 1 from 5 in the example?
+ 6, 2, 3
- 6, 2
- 3, 1
- 7, 4
> Both children and the parent share an edge with 5.
```
