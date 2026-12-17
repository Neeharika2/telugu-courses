## The problem

Given the root of a binary tree, return the **average value of the nodes on each level**, from top to bottom. Answers within `10⁻⁵` of the actual average are accepted.

> [!EXAMPLE]
> **Input:** root = [3, 9, 20, null, null, 15, 7]
>
> **Output:** [3.0, 14.5, 11.0]
>
> Level 0: 3 → 3.0. Level 1: (9 + 20) / 2 = 14.5. Level 2: (15 + 7) / 2 = 11.0.

```
          3
        /   \
       9     20
            /  \
           15   7
```

## How to think about it

BFS with the **level-size snapshot**:

1. Before processing a level, store `size = q.size()`.
2. Pop exactly `size` nodes, adding their values to a `sum`.
3. `size` is the number of nodes on this level, so the average is `sum / size`.
4. Children pushed during this loop are processed in the next round.

Two details matter:

- Take the snapshot **before** the loop; `q.size()` grows when you push children.
- Divide as a floating-point number. In C++/Java, `sum / size` with two integers truncates the decimal part.

## Dry run

```trace
title: averages of [3, 9, 20, null, null, 15, 7]
lang: cpp
if (!root) return {};
queue<TreeNode*> q;
q.push(root);
vector<double> ans;
while (!q.empty()) {
    int size = q.size();
    long sum = 0;
    for (int i = 0; i < size; i++) {
        TreeNode* node = q.front(); q.pop();
        sum += node->val;
        if (node->left) q.push(node->left);
        if (node->right) q.push(node->right);
    }
    ans.push_back((double)sum / size);
}
return ans;
===
1 | root=3 | The tree is not empty.
2 | q={} |
3 | q={3} | Start at the root.
5 | | Process one level per round.
6 | size=1 | This level has 1 node.
7 | sum=0 |
8 | i=0 |
9 | node=3 q={} | Pop 3.
10 | sum=3 |
11 | q={9} | Push the left child.
12 | q={9,20} | Push the right child.
14 | ans=[3.0] | 3 / 1 = 3.0.
5 | | Next round: the queue holds level 1.
6 | size=2 | Two nodes: 9 and 20.
7 | sum=0 |
8 | i=0 |
9 | node=9 q={20} |
10 | sum=9 |
8 | i=1 |
9 | node=20 q={} |
10 | sum=29 | 9 + 20 = 29.
11 | q={15} |
12 | q={15,7} |
14 | ans=[3.0,14.5] | 29 / 2 = 14.5.
5 | | Last level: 15 and 7.
6 | size=2 |
7 | sum=0 |
8 | i=0 |
9 | node=15 q={7} |
10 | sum=15 |
8 | i=1 |
9 | node=7 q={} |
10 | sum=22 | 15 + 7 = 22.
14 | ans=[3.0,14.5,11.0] | 22 / 2 = 11.0.
16 | | Return ans.
```

## Code

```code
--- C++
vector<double> averageOfLevels(TreeNode* root) {
    vector<double> ans;
    if (!root) return ans;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int size = q.size();
        long sum = 0;
        for (int i = 0; i < size; i++) {
            TreeNode* node = q.front(); q.pop();
            sum += node->val;
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        ans.push_back((double)sum / size);
    }
    return ans;
}
--- Java
static List<Double> averageOfLevels(TreeNode root) {
    List<Double> ans = new ArrayList<>();
    if (root == null) return ans;
    Queue<TreeNode> q = new LinkedList<>();
    q.offer(root);
    while (!q.isEmpty()) {
        int size = q.size();
        long sum = 0;
        for (int i = 0; i < size; i++) {
            TreeNode node = q.poll();
            sum += node.val;
            if (node.left != null) q.offer(node.left);
            if (node.right != null) q.offer(node.right);
        }
        ans.add((double) sum / size);
    }
    return ans;
}
--- Python
from collections import deque

def average_of_levels(root) -> list[float]:
    ans = []
    if root is None:
        return ans
    q = deque([root])
    while q:
        size = len(q)
        total = 0
        for _ in range(size):
            node = q.popleft()
            total += node.val
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        ans.append(total / size)
    return ans
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Every node is queued, popped and summed once. |
| Space | **O(n)** | The queue holds one level at a time; up to O(n) in the worst case. |

## Important points

> [!IMPORTANT]
> Use `long` (or 64-bit) for `sum`. Node values can be large and a level can have many nodes, so an `int` sum can overflow. The division must be floating point: cast `sum` to `double`, or Java/Python will use their respective division rules.

> [!TIP]
> With only one node, the answer is a single element: `[root.val]`. With an empty tree, return `[]`.

> [!INTERVIEW]
> The follow-up is often "what if the values can be negative?" Nothing changes; the average is still the arithmetic mean of the level, and `sum / size` handles negatives correctly.

## Common mistakes

> [!MISTAKE]
> Writing `for (int i = 0; i < q.size(); i++)`. `q.size()` grows when you push children, so the loop never leaves the current level (or runs forever on a full level). Always snapshot `size` first.

> [!MISTAKE]
> Integer division: `sum / size` in C++ or Java with `int sum` drops the decimals. Cast to `double` first.

> [!MISTAKE]
> Forgetting to reset `sum` at the start of each level. A running total across levels gives wrong averages after the first row.

## Check yourself

```quiz
What is the output for the tree [1, 2, 3]?
- [1.0, 2.0, 3.0]
+ [1.0, 2.5]
- [1.0, 2.0]
- [1.0, 2.0, 2.5]
> Level 0 is [1] → 1.0. Level 1 is [2, 3] → (2 + 3) / 2 = 2.5. There are only two levels.
```

```quiz
Why snapshot `size = q.size()` before the level loop?
+ Because pushing children changes `q.size()` during the loop
- Because the queue can only be read once
- Because `q.size()` is O(n)
- To sort the level
> The snapshot fixes how many nodes belong to this level. Children pushed inside the loop will be processed on the next round.
```
