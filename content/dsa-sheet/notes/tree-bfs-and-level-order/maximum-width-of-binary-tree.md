## The problem

Find the **maximum width** of any level. Count every slot from the first real node to the last real node, including gaps between them. An empty tree has width 0.

> [!EXAMPLE]
> **Input:** root = [1, 3, 2, 5, 3, null, 9]
>
> **Output:** 4
>
> The last level spans [5, 3, null, 9]. Three nodes occupy four slots.

## How to think about it

```
           1
         /   \
        3     2
       / \     \
      5   3     9
slot  0   1   2 3
```

The queue size loses the gap before 9. Give each node a **position** as if the level were full. A parent at `p` owns slots `2*p` and `2*p+1` on the next level.

1. Start with the root at position 0. Save the queue size and the first position on each level.
2. Subtract that first position from every position before computing child positions.
3. After the last pop, the leftmost position is effectively 0, so the width is `last + 1`. Keep the largest width.

> [!TIP]
> Positions 12 and 15 become 0 and 3. Their children all shift by 24 slots, so every distance stays the same. This keeps even a long chain of right children manageable.

## Dry run

```trace
title: Widths of the three levels
lang: cpp
while (!q.empty()) {
    int size = q.size();
    auto base = q.front().second;
    for (int i = 0; i < size; i++) {
        auto [node, pos] = q.front(); q.pop();
        last = pos - base;
        if (node->left) q.push({node->left, 2*last});
        if (node->right) q.push({node->right, 2*last+1});
    }
    best = max(best, last+1);
}
===
2 | size=1 best=0 | Start with the root.
3 | base=0 | First slot on this level.
6 | node=1 last=0 | The root has no gap before it.
8 | slots=[0,1] | Both children exist.
10 | best=1 | Width is 0 + 1.
2 | size=2 | Process 3 and 2.
6 | node=3 last=0 | Left parent.
8 | slots=[0,1] | Its children occupy both slots.
6 | node=2 last=1 | Right parent.
8 | slots=[0,1,3] | Only its right child exists.
10 | best=2 | Finish the second level.
2 | size=3 | Three real nodes remain.
6 | node=5 last=0 | Start of the level.
6 | node=3 last=1 | Next occupied slot.
6 | node=9 last=3 | Slot 2 was empty.
10 | best=4 | Include the gap.
```

## Code

```code
--- C++
int widthOfBinaryTree(TreeNode* root) {
    if (!root) return 0;
    queue<pair<TreeNode*, long long>> q;
    q.push({root, 0});
    long long best = 0, last = 0;
    while (!q.empty()) {
        int size = q.size();
        auto base = q.front().second;
        for (int i = 0; i < size; i++) {
            auto [node, pos] = q.front(); q.pop();
            last = pos - base;
            if (node->left) q.push({node->left, 2*last});
            if (node->right) q.push({node->right, 2*last+1});
        }
        best = max(best, last+1);
    }
    return (int)best;
}
--- Java
static int widthOfBinaryTree(TreeNode root) {
    if (root == null) return 0;
    record Slot(TreeNode node, long pos) {}
    Queue<Slot> q = new ArrayDeque<>();
    q.offer(new Slot(root, 0));
    long best = 0, last = 0;
    while (!q.isEmpty()) {
        int size = q.size();
        long base = q.peek().pos();
        for (int i = 0; i < size; i++) {
            Slot slot = q.poll();
            TreeNode node = slot.node();
            last = slot.pos() - base;
            if (node.left != null) q.offer(new Slot(node.left, 2*last));
            if (node.right != null) q.offer(new Slot(node.right, 2*last+1));
        }
        best = Math.max(best, last+1);
    }
    return (int)best;
}
--- Python
from collections import deque

def width_of_binary_tree(root):
    if root is None:
        return 0
    q = deque([(root, 0)])
    best = 0
    while q:
        base = q[0][1]
        for _ in range(len(q)):
            node, pos = q.popleft()
            last = pos - base
            if node.left:
                q.append((node.left, 2*last))
            if node.right:
                q.append((node.right, 2*last+1))
        best = max(best, last+1)
    return best
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Each real node enters the queue once. |
| Space | **O(w)** | w is the largest number of real nodes on a level. |

## Important points

> [!IMPORTANT]
> Use wide intermediate positions even when the answer fits a signed 32-bit integer.

> [!TIP]
> A one-node level always has width 1.

> [!NOTE]
> The Java example uses a local record (Java 16+).

## Common mistakes

> [!MISTAKE]
> Enqueuing all missing slots can make the queue grow exponentially.

> [!MISTAKE]
> Subtracting the current front on every pop resets every position to zero. Freeze the base once.

> [!MISTAKE]
> Forgetting the +1 drops one endpoint.

## Check yourself

```quiz
Nodes occupy slots 5 and 9. What is the width?
+ 5
- 4
- 2
- 10
> Both endpoints count, so 9 − 5 + 1 = 5.
```

```quiz
What is the maximum width of a right-only chain of 50 nodes?
+ 1
- 50
- 49
- 2
> Each level contains exactly one occupied slot.
```
