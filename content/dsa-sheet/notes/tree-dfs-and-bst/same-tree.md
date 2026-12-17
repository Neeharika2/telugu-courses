## The problem

Given the roots of two binary trees `p` and `q`, return `true` if they are **the same**: same shape and same values at every position.

> [!EXAMPLE]
> **Input:** p = [1, 2, 3], q = [1, 2, 3]
>
> **Output:** `true`
>
> **Input:** p = [1, 2], q = [1, null, 2]
>
> **Output:** `false` — 1's left child exists in the first tree but not the second.

## How to think about it

Compare the two trees **one node pair at a time**. For a pair `(p, q)`:

1. Both are `null` → they match (`true`).
2. Exactly one is `null` → one tree has a node the other doesn't (`false`).
3. Values are different → `false`.
4. Otherwise both exist and match → the left subtrees must match **and** the right subtrees must match.

```boxes
title: The four checks, in order
p null, q null = true : both empty : the subtrees below a leaf match
p null, q not = false : shape differs : one side has an extra node
p.val != q.val = false : values differ : same position, different number
p.val == q.val = compare left && right : recurse : this node matches
```

> [!IMPORTANT]
> The **`&&`** matters: both the left and the right subtrees must be the same. The order of the checks matters too: check `null` **before** reading `p->val`, or you will crash on a missing node.

## Dry run

```trace
title: compare [1, 2, 3] with [1, 2, 3]
lang: cpp
frame: isSameTree(1, 1)
bool isSameTree(TreeNode* p, TreeNode* q) {
    if (!p && !q) return true;
    if (!p || !q) return false;
    if (p->val != q->val) return false;
    return isSameTree(p->left, q->left) &&
           isSameTree(p->right, q->right);
}
===
1 | p=1 q=1 | Start with the two roots.
2 | | Both are not null.
4 | | Both roots have value 1.
5 | call:"isSameTree(2, 2)" p=2 q=2 | Compare the left children.
2 | | Both 2s exist.
4 | | Their values are equal.
5 | call:"isSameTree(null, null)" p=null q=null | 2's left children are both missing.
2 | ret | Both null: this pair matches (true).
6 | call:"isSameTree(null, null)" p=null q=null | 2's right children are both missing.
2 | ret | Both null: true.
5 | ret | The whole left subtree matches: true.
6 | call:"isSameTree(3, 3)" p=3 q=3 | Now the roots' right children.
2 | | Both 3s exist.
4 | | Values are equal.
6 | ret | 3 is a leaf with two null children, so it returns true.
5 | | Left was true and right is true: return true.
```

## Code

```code
--- C++
bool isSameTree(TreeNode* p, TreeNode* q) {
    if (!p && !q) return true;
    if (!p || !q) return false;
    if (p->val != q->val) return false;
    return isSameTree(p->left, q->left) &&
           isSameTree(p->right, q->right);
}
--- Java
static boolean isSameTree(TreeNode p, TreeNode q) {
    if (p == null && q == null) return true;
    if (p == null || q == null) return false;
    if (p.val != q.val) return false;
    return isSameTree(p.left, q.left) &&
           isSameTree(p.right, q.right);
}
--- Python
def is_same_tree(p: Optional[TreeNode], q: Optional[TreeNode]) -> bool:
    if p is None and q is None:
        return True
    if p is None or q is None:
        return False
    if p.val != q.val:
        return False
    return is_same_tree(p.left, q.left) and is_same_tree(p.right, q.right)
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(min(n, m))** | Stop at the first mismatch; otherwise visit every node of the smaller tree. |
| Space | **O(h)** | Recursion stack, h = tree height. |

## Important points

> [!TIP]
> Because of short-circuit `&&`, if the left subtrees differ, the right subtrees are never visited. That is why the stop-early behavior is free.

> [!INTERVIEW]
> Follow-up: "compare without recursion." Use a stack (or queue) of node **pairs**. Push `(p, q)`, pop, run the same four checks, then push `(p.left, q.left)` and `(p.right, q.right)`.

> [!NOTE]
> You can also solve this by serializing both trees **including `null` markers** and comparing the strings. Without the null markers, different shapes like `[1, 2]` and `[1, null, 2]` can produce the same traversal list.

## Common mistakes

> [!MISTAKE]
> Comparing values before checking for `null`. Reading `p->val` when `p` is null crashes.

> [!MISTAKE]
> Using `||` instead of `&&` in the recursive return. Both subtrees must match; `||` would accept a tree that matches on only one side.

> [!MISTAKE]
> Comparing only a preorder or inorder list without `null` markers. `[1, 2]` and `[1, null, 2]` have the same non-null preorder `[1, 2]` but different shapes.

## Check yourself

```quiz
Are the trees [1, 2, 3] and [1, 3, 2] the same?
- Yes, they have the same values
+ No, the left and right children are swapped
- Only their roots match
- Yes, if you sort the values first
> The root matches (1), but the left child of the first is 2 while the left child of the second is 3. They differ on the first non-root comparison.
```

```quiz
What does isSameTree(null, null) return?
+ true
- false
- It throws an error
- Only true if both trees are empty overall
> Two missing children are equal to each other; that is the base case that lets the recursion stop at leaves.
```
