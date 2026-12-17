## The problem

Given the root of a binary tree, return `true` if it is a valid **binary search tree (BST)**.

A BST requires, for **every** node:

- every value in its **left** subtree is **strictly smaller**,
- every value in its **right** subtree is **strictly larger**.

> [!EXAMPLE]
> **Input:** root = [2, 1, 3] → **Output:** `true`
>
> **Input:** root = [5, 1, 4, null, null, 3, 6] → **Output:** `false`
>
> The root is 5, but 4 is in its right subtree; every value on the right must be greater than 5.

## 1. Brute force: check the whole subtree against each node

**Idea.** Follow the definition literally. For each node, scan **every** value in its left subtree and make sure it is smaller; scan every value in its right subtree and make sure it is larger. Then check both children recursively.

```code
--- C++
bool allLess(TreeNode* node, int limit) {
    if (!node) return true;
    if (node->val >= limit) return false;
    return allLess(node->left, limit) && allLess(node->right, limit);
}

bool allGreater(TreeNode* node, int limit) {
    if (!node) return true;
    if (node->val <= limit) return false;
    return allGreater(node->left, limit) && allGreater(node->right, limit);
}

bool isValidBST(TreeNode* root) {
    if (!root) return true;
    if (root->left && !allLess(root->left, root->val)) return false;
    if (root->right && !allGreater(root->right, root->val)) return false;
    return isValidBST(root->left) && isValidBST(root->right);
}
--- Java
static boolean allLess(TreeNode node, int limit) {
    if (node == null) return true;
    if (node.val >= limit) return false;
    return allLess(node.left, limit) && allLess(node.right, limit);
}

static boolean allGreater(TreeNode node, int limit) {
    if (node == null) return true;
    if (node.val <= limit) return false;
    return allGreater(node.left, limit) && allGreater(node.right, limit);
}

static boolean isValidBST(TreeNode root) {
    if (root == null) return true;
    if (root.left != null && !allLess(root.left, root.val)) return false;
    if (root.right != null && !allGreater(root.right, root.val)) return false;
    return isValidBST(root.left) && isValidBST(root.right);
}
--- Python
def all_less(node, limit: int) -> bool:
    if node is None:
        return True
    if node.val >= limit:
        return False
    return all_less(node.left, limit) and all_less(node.right, limit)

def all_greater(node, limit: int) -> bool:
    if node is None:
        return True
    if node.val <= limit:
        return False
    return all_greater(node.left, limit) and all_greater(node.right, limit)

def is_valid_bst(root) -> bool:
    if root is None:
        return True
    if root.left and not all_less(root.left, root.val):
        return False
    if root.right and not all_greater(root.right, root.val):
        return False
    return is_valid_bst(root.left) and is_valid_bst(root.right)
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | In a chain of n nodes, each node scans the rest of the chain. |
| Space | **O(h)** | Recursion stack. |

## 2. Better: an inorder traversal must be strictly increasing

**Idea.** A BST's inorder traversal visits values in sorted order. Flatten the tree with inorder, then check that every value is **greater than** the previous one.

```code
--- C++
void inorder(TreeNode* node, vector<int>& vals) {
    if (!node) return;
    inorder(node->left, vals);
    vals.push_back(node->val);
    inorder(node->right, vals);
}

bool isValidBST(TreeNode* root) {
    vector<int> vals;
    inorder(root, vals);
    for (int i = 1; i < (int)vals.size(); i++)
        if (vals[i] <= vals[i - 1]) return false;
    return true;
}
--- Java
static void inorder(TreeNode node, List<Integer> vals) {
    if (node == null) return;
    inorder(node.left, vals);
    vals.add(node.val);
    inorder(node.right, vals);
}

static boolean isValidBST(TreeNode root) {
    List<Integer> vals = new ArrayList<>();
    inorder(root, vals);
    for (int i = 1; i < vals.size(); i++)
        if (vals.get(i) <= vals.get(i - 1)) return false;
    return true;
}
--- Python
def is_valid_bst(root) -> bool:
    vals = []

    def inorder(node):
        if node is None:
            return
        inorder(node.left)
        vals.append(node.val)
        inorder(node.right)

    inorder(root)
    return all(vals[i] < vals[i + 1] for i in range(len(vals) - 1))
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One traversal and one scan. |
| Space | **O(n)** | The list stores every value. |

## 3. Optimal: pass (low, high) bounds down

**Idea.** Each node doesn't only need to compare with its parent; it must stay inside the interval set by **all** its ancestors. Pass a `low` and `high` bound down:

- the left child gets `(low, node.val)`,
- the right child gets `(node.val, high)`,
- the node must satisfy `low < node.val < high`.

Use `long` (or nullable bounds) so values equal to `INT_MIN` / `INT_MAX` are not rejected by an artificial sentinel.

### Dry run

```trace
title: root = [5, 1, 4, null, null, 3, 6]
lang: cpp
frame: valid(5, -INF, INF)
bool valid(TreeNode* node, long low, long high) {
    if (!node) return true;
    if (node->val <= low || node->val >= high) return false;
    return valid(node->left, low, node->val) &&
           valid(node->right, node->val, high);
}
===
1 | node=5 low=-INF high=INF | Start at the root with no bounds.
2 | | 5 is not null.
3 | | 5 is greater than -INF and less than INF.
4 | call:"valid(1, -INF, 5)" node=1 low=-INF high=5 | The left subtree must be below 5.
2 | | 1 is not null.
3 | | -INF < 1 < 5: valid.
4 | call:"valid(null, -INF, 1)" node=null | 1's left child is null.
2 | ret | Empty subtree: true.
5 | call:"valid(null, 1, 5)" node=null | 1's right child is null.
2 | ret | Empty subtree: true.
4 | ret | Both children of 1 are valid: return true.
5 | call:"valid(4, 5, INF)" node=4 low=5 high=INF | The right subtree of 5 must be above 5.
2 | | 4 is not null.
3 | | 4 <= 5: it violates the lower bound. Return false.
3 | ret | Back at the root: the right side returned false.
4 | | The && short-circuits: the tree is not a valid BST.
```

```code
--- C++
bool valid(TreeNode* node, long low, long high) {
    if (!node) return true;
    if (node->val <= low || node->val >= high) return false;
    return valid(node->left, low, node->val) &&
           valid(node->right, node->val, high);
}

bool isValidBST(TreeNode* root) {
    return valid(root, LONG_MIN, LONG_MAX);
}
--- Java
static boolean valid(TreeNode node, long low, long high) {
    if (node == null) return true;
    if (node.val <= low || node.val >= high) return false;
    return valid(node.left, low, node.val) &&
           valid(node.right, node.val, high);
}

static boolean isValidBST(TreeNode root) {
    return valid(root, Long.MIN_VALUE, Long.MAX_VALUE);
}
--- Python
def is_valid_bst(root) -> bool:
    def valid(node, low: float, high: float) -> bool:
        if node is None:
            return True
        if node.val <= low or node.val >= high:
            return False
        return valid(node.left, low, node.val) and valid(node.right, node.val, high)

    return valid(root, float("-inf"), float("inf"))
```

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Check every subtree at every node | O(n²) | O(h) | Follows the definition literally. |
| Inorder + sorted check | O(n) | O(n) | Simple if extra memory is fine. |
| **Bounds passed down** | **O(n)** | **O(h)** | The expected answer. |

## Important points

> [!IMPORTANT]
> The bounds are **strict**: `node->val <= low || node->val >= high` is invalid. Duplicate values are not allowed in a valid BST (LeetCode's definition).

> [!TIP]
> The inorder approach can be made O(h) space with a single `prev` value during traversal: keep the last visited value and reject if `current <= prev`. That is the same idea as the bounds version, written with an inorder stack.

> [!INTERVIEW]
> The classic trap is checking only `left.val < node.val && node.val < right.val`. The right-grandchild of 5 in the example (4, then 3) passes the local checks at its parent but violates the root's bound.

## Common mistakes

> [!MISTAKE]
> Using `int` sentinels `INT_MIN` / `INT_MAX` with `<=` / `>=`. A valid tree containing `INT_MIN` or `INT_MAX` would be rejected. Use `long` bounds (`LONG_MIN` / `LONG_MAX`) or nullable bounds.

> [!MISTAKE]
> Checking only immediate children. Every value in the left subtree must be smaller than the node, not just the left child.

> [!MISTAKE]
> Using a non-strict comparison (`vals[i] < vals[i-1]`), which would accept duplicates. A BST needs strictly increasing inorder values.

## Check yourself

```quiz
Is [2, 2, 2] a valid BST under the strict definition?
- Yes, duplicates are allowed
+ No, the right child must be strictly greater than the node
- Only if the duplicates are on the left
- It depends on the traversal
> Both the left child 2 is not strictly smaller than 2 and the right child 2 is not strictly greater. So it is invalid.
```

```quiz
Why does the bounds solution pass low and high values down instead of checking only the parent?
+ Because a node must satisfy all ancestor constraints, not just its own parent
- Because recursion cannot compare parent and child
- Because low and high store the subtree size
- To make the code iterative
> A node deep in a subtree can be locally correct against its parent yet still be on the wrong side of an ancestor. The bounds carry every ancestor's constraint.
```
