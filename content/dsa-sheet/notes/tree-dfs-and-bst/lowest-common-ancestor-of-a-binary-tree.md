## The problem

Given a binary tree and two nodes `p` and `q`, return their **lowest common ancestor (LCA)**: the lowest node in the tree that has both `p` and `q` as descendants. A node is considered a descendant of itself.

> [!EXAMPLE]
> **Tree:** [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]
>
> **Queries:**
> - p = 5, q = 1 → **3** (the root is the first node with both below it)
> - p = 5, q = 4 → **5** (5 itself is an ancestor of 4)

```
          3
        /   \
       5     1
      / \   / \
     6   2 0   8
        / \
       7   4
```

## How to think about it

Search from the root and use **postorder**: find out what each subtree reports before deciding for the current node.

For a node `node`:

1. If `node` is `null`, or `node` is `p`, or `node` is `q` → return `node` immediately. (If we found one target, the other is either below it or somewhere else; the parent will combine the answers.)
2. Recursively search the left subtree → `left`.
3. Recursively search the right subtree → `right`.
4. If **both** `left` and `right` are non-null, then `p` and `q` were found in **different** subtrees. The current node is the lowest one connecting them → return `node`.
5. Otherwise only one side found something; return that side's result (it is the LCA if both were there, or the single target that needs to travel up).

```boxes
title: What a subtree reports to its parent
neither p nor q found = null : return : nothing to combine
one of them found = that node : return : pass the target upward
both found in different children = current node : return : this is the LCA
current node is p or q = current node : return early : it is its own ancestor
```

> [!IMPORTANT]
> Compare **node identity** (`node == p`), not values (`node->val == p->val`). In general a binary tree can have duplicate values; the two target nodes are specific objects.

## Dry run

```trace
title: LCA of 5 and 4 in the example tree
lang: cpp
frame: lowestCommonAncestor(3)
TreeNode* lowestCommonAncestor(TreeNode* node, TreeNode* p, TreeNode* q) {
    if (!node || node == p || node == q) return node;
    TreeNode* left = lowestCommonAncestor(node->left, p, q);
    TreeNode* right = lowestCommonAncestor(node->right, p, q);
    if (left && right) return node;
    return left ? left : right;
}
===
1 | node=3 p=5 q=4 | Start at the root.
2 | | 3 is neither p nor q.
3 | call:"lowestCommonAncestor(5)" node=5 | Search the left subtree.
2 | | Node 5 IS p, so return it immediately.
2 | ret left=5 | Back at 3: the left subtree returned node 5.
4 | call:"lowestCommonAncestor(1)" node=1 | Search the right subtree.
2 | | 1 is neither p nor q. Its subtree (0 and 8) contains neither target, so it returns null.
6 | ret right=null | Back at 3: the right subtree found nothing.
5 | | left is 5 and right is null, so both are not non-null.
6 | | Only the left side found something: return 5. (5 is the LCA of 5 and 4.)
```

For **p = 5, q = 1**, the left call returns 5 and the right call returns 1; both are non-null at the root, so step 5 returns **3**.

## Code

```code
--- C++
TreeNode* lowestCommonAncestor(TreeNode* node, TreeNode* p, TreeNode* q) {
    if (!node || node == p || node == q) return node;
    TreeNode* left = lowestCommonAncestor(node->left, p, q);
    TreeNode* right = lowestCommonAncestor(node->right, p, q);
    if (left && right) return node;
    return left ? left : right;
}
--- Java
static TreeNode lowestCommonAncestor(TreeNode node, TreeNode p, TreeNode q) {
    if (node == null || node == p || node == q) return node;
    TreeNode left = lowestCommonAncestor(node.left, p, q);
    TreeNode right = lowestCommonAncestor(node.right, p, q);
    if (left != null && right != null) return node;
    return left != null ? left : right;
}
--- Python
def lowest_common_ancestor(node, p, q):
    if node is None or node is p or node is q:
        return node
    left = lowest_common_ancestor(node.left, p, q)
    right = lowest_common_ancestor(node.right, p, q)
    if left is not None and right is not None:
        return node
    return left if left is not None else right
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Each node is visited at most once. |
| Space | **O(h)** | Recursion stack, h = tree height. |

## Important points

> [!TIP]
> The early `node == p || node == q` return is what makes "a node is its own ancestor" work. If `p = 5` and `q = 4`, the recursion stops at 5 and never needs to find 4 explicitly; 4 being below 5 makes 5 the answer.

> [!INTERVIEW]
> If the tree is a **binary search tree** (LC 235), the solution is even simpler: walk down from the root; the first node whose value lies between `p.val` and `q.val` (inclusive) is the LCA. No recursion needed.

> [!NOTE]
> Another general solution builds **parent pointers** (with a map from node to parent), marks all ancestors of `p`, then walks up from `q` to the first marked node. It is also O(n) time but uses O(n) extra space, which is why the postorder return is preferred.

## Common mistakes

> [!MISTAKE]
> Returning the current node whenever **one** side is non-null. That returns the root for almost every query. The current node is the answer only when **both** sides report a target (or the node itself is a target).

> [!MISTAKE]
> Comparing values (`node->val == p->val`). Two different nodes can have the same value; use references/identity.

> [!MISTAKE]
> Forgetting the `node == null` base case. Once you reach past a leaf, you must return `null`, not dereference a missing child.

## Check yourself

```quiz
In the example tree, what is the LCA of 6 and 4?
+ 5
- 3
- 2
- 1
> 6 is in the left subtree of 5, and 4 is in the right subtree of 5 (under 2). The first node where the two targets split is 5.
```

```quiz
What does the recursive function return when the left call returns null and the right call returns a node?
- The current node
- null
+ The node returned by the right call
- The root of the whole tree
> Only one side found a target, so that result is passed upward unchanged. The current node becomes the answer only when both sides return something.
```
