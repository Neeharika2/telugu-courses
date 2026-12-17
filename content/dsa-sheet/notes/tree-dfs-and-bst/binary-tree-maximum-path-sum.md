## The problem

A **path** is a sequence of nodes connected by edges, where each node appears at most once. It does not need to pass through the root, and it can be a single node.

Given the root of a binary tree, return the **maximum path sum** of any path.

> [!EXAMPLE]
> **Input:** root = [1, 2, 3]
>
> **Output:** 6 — the path 2 → 1 → 3.
>
> **Input:** root = [-10, 9, 20, null, null, 15, 7]
>
> **Output:** 42 — the path 15 → 20 → 7.

```
        -10
        /  \
       9    20
           / \
          15  7
```

## How to think about it

At each node, two different questions need two different values:

- **Best path that bends at this node:** `node.val + max(0, leftGain) + max(0, rightGain)`. It can take **both** children, because the path goes down one side, through the node, and down the other.
- **Best downward gain to report to the parent:** `node.val + max(0, leftGain, rightGain)`. A path going upward through the parent can only continue into **one** child, otherwise it would branch.

So the postorder function returns the **one-sided gain**, while a running `best` records the **two-sided path** at every node.

```boxes
title: Two values at every node
left gain = max(0, gain(left child)) : clamp : a negative branch is never worth taking
right gain = max(0, gain(right child)) : clamp : same on the right
path through node = node.val + left gain + right gain : update best : can use both sides
return to parent = node.val + max(left gain, right gain) : return : only one side may continue
```

> [!IMPORTANT]
> `max(0, ...)` is essential. A subtree with a negative gain would only lower the path, so we treat it as "take nothing from that side". And `best` starts at **negative infinity**, not 0, because the best path may be a single negative node.

## Dry run

```trace
title: max path sum of [-10, 9, 20, null, null, 15, 7]
lang: cpp
int best = INT_MIN;
int gain(TreeNode* node) {
    if (!node) return 0;
    int left = max(0, gain(node->left));
    int right = max(0, gain(node->right));
    best = max(best, node->val + left + right);
    return node->val + max(left, right);
}
===
1 | best=-INF | No path chosen yet; postorder visits the leaves first.
2 | node=9 | Leaf 9: both children are null.
4 | left=0 | null gain is 0, and max(0, 0) = 0.
5 | right=0 |
6 | best=9 | Path through 9: 9 + 0 + 0 = 9.
7 | gain=9 | The best downward path from 9 is 9.
2 | node=15 | Leaf 15.
4 | left=0 |
5 | right=0 |
6 | best=15 | 15 + 0 + 0 = 15, beating 9.
7 | gain=15 |
2 | node=7 | Leaf 7.
4 | left=0 |
5 | right=0 |
6 | best=15 | 7 + 0 + 0 = 7, not better than 15.
7 | gain=7 |
4 | node=20 left=15 | At 20: left gain 15, right gain 7.
5 | right=7 |
6 | best=42 | The path through 20 is 15 + 20 + 7 = 42.
7 | gain=35 | Going upward, take only one side: 20 + max(15, 7) = 35.
4 | node=-10 left=9 | At the root: left gain 9, right gain 35.
5 | right=35 |
6 | best=42 | Through -10: -10 + 9 + 35 = 34, less than 42.
7 | gain=25 | Return -10 + max(9, 35) = 25 upward.
8 | | Done. The answer is best = 42.
```

## Code

```code
--- C++
int best = INT_MIN;

int gain(TreeNode* node) {
    if (!node) return 0;
    int left = max(0, gain(node->left));
    int right = max(0, gain(node->right));
    best = max(best, node->val + left + right);
    return node->val + max(left, right);
}

int maxPathSum(TreeNode* root) {
    best = INT_MIN;
    gain(root);
    return best;
}
--- Java
private int best = Integer.MIN_VALUE;

private int gain(TreeNode node) {
    if (node == null) return 0;
    int left = Math.max(0, gain(node.left));
    int right = Math.max(0, gain(node.right));
    best = Math.max(best, node.val + left + right);
    return node.val + Math.max(left, right);
}

public int maxPathSum(TreeNode root) {
    best = Integer.MIN_VALUE;
    gain(root);
    return best;
}
--- Python
def max_path_sum(root) -> int:
    best = float("-inf")

    def gain(node) -> int:
        nonlocal best
        if node is None:
            return 0
        left = max(0, gain(node.left))
        right = max(0, gain(node.right))
        best = max(best, node.val + left + right)
        return node.val + max(left, right)

    gain(root)
    return best
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Every node is visited once. |
| Space | **O(h)** | Recursion stack: O(log n) balanced, O(n) skewed. |

## Important points

> [!IMPORTANT]
> Separate the two roles clearly: the **return value** is the best path that starts at this node and goes **down one side**; the **global `best`** is the best complete path, which may use **both** sides. Returning `node.val + left + right` upward would let a path branch twice, which is illegal.

> [!TIP]
> Reset `best` at the start of the public function if it lives on a class (Java/C++). Otherwise a second call on another tree keeps the previous answer.

> [!INTERVIEW]
> A brute force would try every pair of nodes (or start a path from every node), which is O(n²) or worse. The postorder gain trick answers both the "through me" candidate and the "upward" value in one pass.

## Common mistakes

> [!MISTAKE]
> Initializing `best = 0`. If every node is negative, like `[-3]`, the only valid path sum is `-3`, not 0. Start at negative infinity (or the root value).

> [!MISTAKE]
> Forgetting `max(0, ...)` on the children. A child subtree with a negative gain would drag the path down; skipping it is always better.

> [!MISTAKE]
> Returning the full through-node path upward. The parent can only continue one branch; return `node.val + max(left, right)`.

> [!MISTAKE]
> Assuming the path must include the root. The best path can be entirely in one subtree; that is why `best` is updated at **every** node.

## Check yourself

```quiz
What is the maximum path sum of the single-node tree [-3]?
+ -3
- 0
- 3
- undefined
> A path must contain at least one node. With `best = INT_MIN`, the candidate -3 + 0 + 0 updates best to -3.
```

```quiz
At a node with value 5, left gain 8 and right gain -10, what should be returned to its parent?
+ 13 (5 + 8)
- 3 (5 + 8 - 10)
- -5 (5 - 10)
- 5
> The right gain is clamped to 0 before use, so left = 8, right = 0. The value returned upward is 5 + max(8, 0) = 13.
```
