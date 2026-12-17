## The problem

Given the root of a binary tree, return its **zigzag level order traversal**: level by level, but alternate the direction — left to right on level 0, right to left on level 1, left to right on level 2, and so on.

> [!EXAMPLE]
> **Input:** root = [3, 9, 20, null, null, 15, 7]
>
> **Output:** `[[3], [20, 9], [15, 7]]`
>
> Level 0: [3] left→right. Level 1: [20, 9] right→left. Level 2: [15, 7] left→right.

```
          3
        /   \
       9     20
            /  \
           15   7
```

## How to think about it

It is the normal BFS level loop with **one twist**: place each node's value into the level array at the correct end instead of always appending.

1. Keep a boolean `leftToRight`, starting `true`.
2. Snapshot the level size and create a `level` array of that size.
3. For each node at index `i` in the level:
   - position `idx = leftToRight ? i : size - 1 - i`
   - `level[idx] = node.val`
   - push its children left-to-right as usual
4. Append `level` and flip `leftToRight`.

The queue always processes children in left-to-right order. Only the **placement into the result array** flips.

> [!IMPORTANT]
> Flip `leftToRight` **after** finishing the whole level, not inside the node loop. Flipping inside would scramble the current level.

## Dry run

```trace
title: zigzag of [3, 9, 20, null, null, 15, 7]
lang: cpp
vector<vector<int>> ans;
if (!root) return ans;
queue<TreeNode*> q;
q.push(root);
bool leftToRight = true;
while (!q.empty()) {
    int size = q.size();
    vector<int> level(size);
    for (int i = 0; i < size; i++) {
        TreeNode* node = q.front(); q.pop();
        int idx = leftToRight ? i : size - 1 - i;
        level[idx] = node->val;
        if (node->left) q.push(node->left);
        if (node->right) q.push(node->right);
    }
    ans.push_back(level);
    leftToRight = !leftToRight;
}
return ans;
===
1 | ans=[] root=3 | The result starts empty; the tree is not empty.
2 | | 3 is not null.
3 | q={} |
4 | q={3} | Start with the root.
5 | leftToRight=true | Level 0 is left-to-right.
6 | | Process one level per round.
7 | size=1 |
8 | level=[0] | One placeholder slot.
9 | i=0 |
10 | node=3 q={} |
11 | idx=0 | leftToRight: index = i = 0.
12 | level=[3] |
13 | q={9} |
14 | q={9,20} |
16 | ans=[[3]] |
17 | leftToRight=false | Level 1 will go right-to-left.
6 | | Next level has 9 and 20.
7 | size=2 |
8 | level=[0,0] | Two placeholder slots.
9 | i=0 |
10 | node=9 q={20} |
11 | idx=1 | right-to-left: index = size - 1 - i = 1.
12 | level=[0,9] |
9 | i=1 |
10 | node=20 q={} |
11 | idx=0 |
12 | level=[20,9] |
13 | q={15} |
14 | q={15,7} |
16 | ans=[[3],[20,9]] |
17 | leftToRight=true | Level 2 goes left-to-right again.
6 | | Last level has 15 and 7.
7 | size=2 |
8 | level=[0,0] |
9 | i=0 |
10 | node=15 q={7} |
11 | idx=0 |
12 | level=[15,0] |
9 | i=1 |
10 | node=7 q={} |
11 | idx=1 |
12 | level=[15,7] |
16 | ans=[[3],[20,9],[15,7]] |
19 | | Queue is empty. Return ans.
```

## Code

```code
--- C++
vector<vector<int>> zigzagLevelOrder(TreeNode* root) {
    vector<vector<int>> ans;
    if (!root) return ans;
    queue<TreeNode*> q;
    q.push(root);
    bool leftToRight = true;
    while (!q.empty()) {
        int size = q.size();
        vector<int> level(size);
        for (int i = 0; i < size; i++) {
            TreeNode* node = q.front();
            q.pop();
            int idx = leftToRight ? i : size - 1 - i;
            level[idx] = node->val;
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        ans.push_back(level);
        leftToRight = !leftToRight;
    }
    return ans;
}
--- Java
static List<List<Integer>> zigzagLevelOrder(TreeNode root) {
    List<List<Integer>> ans = new ArrayList<>();
    if (root == null) return ans;
    Queue<TreeNode> q = new LinkedList<>();
    q.offer(root);
    boolean leftToRight = true;
    while (!q.isEmpty()) {
        int size = q.size();
        List<Integer> level = new ArrayList<>(Collections.nCopies(size, 0));
        for (int i = 0; i < size; i++) {
            TreeNode node = q.poll();
            int idx = leftToRight ? i : size - 1 - i;
            level.set(idx, node.val);
            if (node.left != null) q.offer(node.left);
            if (node.right != null) q.offer(node.right);
        }
        ans.add(level);
        leftToRight = !leftToRight;
    }
    return ans;
}
--- Python
from collections import deque

def zigzag_level_order(root) -> list[list[int]]:
    ans = []
    if root is None:
        return ans
    q = deque([root])
    left_to_right = True
    while q:
        size = len(q)
        level = [0] * size
        for i in range(size):
            node = q.popleft()
            idx = i if left_to_right else size - 1 - i
            level[idx] = node.val
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        ans.append(level)
        left_to_right = not left_to_right
    return ans
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Every node is placed and every child is enqueued once. |
| Space | **O(n)** | The queue holds one level; the result stores all nodes. |

## Important points

> [!TIP]
> Another clean version builds the level normally (left to right) and calls `reverse(level.begin(), level.end())` after the loop when the direction is right-to-left. Both are O(n); the index-placement version does not need a second pass over the level.

> [!INTERVIEW]
> Don't reverse the **children order** when pushing to the queue. That would change the order of the next level too. Keep the queue left-to-right and only change where values are written in `level`.

> [!NOTE]
> Level numbers start at 0. Level 0 is left-to-right, level 1 is reversed, level 2 is normal, and so on.

## Common mistakes

> [!MISTAKE]
> Reversing both even and odd levels. Only odd-indexed levels are reversed (0-indexed), which is why the boolean starts `true` for level 0.

> [!MISTAKE]
> Flipping the direction for every node instead of once per level. Flip it after the inner loop finishes.

> [!MISTAKE]
> Appending every value and reversing the level *before* children are processed. Reversing must happen after the whole level is built (or place by index as above).

## Check yourself

```quiz
What is the zigzag order of [1, 2, 3, 4, 5]? (1 has left 2 and right 3; 2 has left 4 and right 5.)
+ [[1], [3, 2], [4, 5]]
- [[1], [2, 3], [5, 4]]
- [[1], [3, 2], [5, 4]]
- [[1], [2, 3], [4, 5]]
> Level 0 is [1], level 1 is right-to-left [3, 2], level 2 is left-to-right [4, 5].
```

```quiz
What should happen to `leftToRight` at the end of each level?
+ It should be toggled once
- It should be toggled for every node
- It should be reset to true
- It should stay false after the first level
> The direction alternates per level: true → false → true → ... Toggle it once after appending the level.
```
