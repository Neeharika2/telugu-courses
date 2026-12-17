## The problem

A binary tree is **height-balanced** if, for **every** node, the heights of its left and right subtrees differ by at most 1.

Given the root, return `true` if the tree is height-balanced.

> [!EXAMPLE]
> **Input:** root = [3, 9, 20, null, null, 15, 7]
>
> **Output:** `true` — at 3 the two sides have heights 1 and 2; at 20 they are 1 and 1.
>
> **Input:** root = [1, 2, 2, 3, 3, null, null, 4, 4]
>
> **Output:** `false` — at node 2, the left subtree has height 2 and the right is empty (0).

## 1. Brute force: check every node, height from scratch each time

**Idea.** Write a separate `height(node)` function. At each node, compare the heights of its two children; if the difference is more than 1, return `false`. Otherwise check that both children are balanced too.

```code
--- C++
int height(TreeNode* node) {
    if (!node) return 0;
    return 1 + max(height(node->left), height(node->right));
}

bool isBalanced(TreeNode* root) {
    if (!root) return true;
    if (abs(height(root->left) - height(root->right)) > 1) return false;
    return isBalanced(root->left) && isBalanced(root->right);
}
--- Java
static int height(TreeNode node) {
    if (node == null) return 0;
    return 1 + Math.max(height(node.left), height(node.right));
}

static boolean isBalanced(TreeNode root) {
    if (root == null) return true;
    if (Math.abs(height(root.left) - height(root.right)) > 1) return false;
    return isBalanced(root.left) && isBalanced(root.right);
}
--- Python
def height(node: Optional[TreeNode]) -> int:
    if node is None:
        return 0
    return 1 + max(height(node.left), height(node.right))

def is_balanced(root: Optional[TreeNode]) -> bool:
    if root is None:
        return True
    if abs(height(root.left) - height(root.right)) > 1:
        return False
    return is_balanced(root.left) and is_balanced(root.right)
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | `height` walks a subtree, and it is called again at every node below it. |
| Space | **O(h)** | Recursion stack. |

**What slows it down:** the same subtree heights are computed over and over. A postorder pass can return the height **and** the balance answer at the same time.

## 2. Optimal: one postorder pass with a -1 sentinel

**Idea.** `check(node)` returns the height of the subtree normally, but returns **`-1`** as soon as it finds an unbalanced node. The parent can then stop immediately: if one child is already broken, the whole tree is not balanced.

1. `null` → height 0.
2. Check the left child. If it returns `-1`, return `-1`.
3. Check the right child. If it returns `-1`, return `-1`.
4. If `abs(left - right) > 1`, return `-1`.
5. Otherwise return `1 + max(left, right)`.

### Dry run

```trace
title: height(1) on 1 → left 2 → left 3 → left 4
lang: cpp
frame: height(1)
int height(TreeNode* node) {
    if (!node) return 0;
    int left = height(node->left);
    if (left == -1) return -1;
    int right = height(node->right);
    if (right == -1) return -1;
    if (abs(left - right) > 1) return -1;
    return 1 + max(left, right);
}
bool isBalanced(TreeNode* root) {
    return height(root) != -1;
}
===
1 | node=1 | Start at the root of the chain 1 → 2 → 3 → 4.
2 | | 1 is not null.
3 | call:"height(2)" node=2 | Go down the left child.
2 | | 2 is not null.
3 | call:"height(3)" node=3 | Go down again.
2 | | 3 is not null.
3 | call:"height(4)" node=4 | Go down again.
2 | | 4 is not null.
3 | call:"height(null)" node=null | 4's left child is null.
2 | ret left=0 | null has height 0.
5 | call:"height(null)" node=null | 4's right child is null.
2 | ret right=0 |
7 | | abs(0 − 0) = 0: balanced here.
8 | | 1 + max(0, 0) = 1. Return 1.
8 | ret left=1 | Back at node 3: its left subtree has height 1.
5 | call:"height(null)" node=null | 3's right child is null.
2 | ret right=0 |
7 | | abs(1 − 0) = 1: still balanced at node 3.
8 | | 1 + max(1, 0) = 2. Return 2.
8 | ret left=2 | Back at node 2: its left subtree has height 2.
5 | call:"height(null)" node=null | 2's right child is null.
2 | ret right=0 |
7 | | abs(2 − 0) = 2 > 1: node 2 is unbalanced!
7 | ret left=-1 | Return -1 to node 1 instead of a height.
4 | | Node 1 sees left == -1 and returns -1 immediately, without visiting its right side.
4 | ret | The whole call returns -1.
11 | | isBalanced checks the result != -1: false.
```

```code
--- C++
int height(TreeNode* node) {
    if (!node) return 0;
    int left = height(node->left);
    if (left == -1) return -1;
    int right = height(node->right);
    if (right == -1) return -1;
    if (abs(left - right) > 1) return -1;
    return 1 + max(left, right);
}

bool isBalanced(TreeNode* root) {
    return height(root) != -1;
}
--- Java
static int height(TreeNode node) {
    if (node == null) return 0;
    int left = height(node.left);
    if (left == -1) return -1;
    int right = height(node.right);
    if (right == -1) return -1;
    if (Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
}

static boolean isBalanced(TreeNode root) {
    return height(root) != -1;
}
--- Python
def height(node: Optional[TreeNode]) -> int:
    if node is None:
        return 0
    left = height(node.left)
    if left == -1:
        return -1
    right = height(node.right)
    if right == -1:
        return -1
    if abs(left - right) > 1:
        return -1
    return 1 + max(left, right)

def is_balanced(root: Optional[TreeNode]) -> bool:
    return height(root) != -1
```

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Height from scratch at every node | O(n²) | O(h) | Easy to see what "balanced" means. |
| **Postorder with -1 sentinel** | **O(n)** | **O(h)** | The expected answer. |

## Important points

> [!IMPORTANT]
> `-1` is a sentinel, not a real height. Null nodes have height 0, so every valid subtree height is at least 1. Check `left == -1` / `right == -1` **before** doing arithmetic on them.

> [!TIP]
> The postorder `height` is the same helper you need for **Maximum Depth** and **Diameter**. If you already wrote it, add the balance check inside it instead of starting over.

> [!INTERVIEW]
> The follow-up "why is the first version O(n²)?" is answered by a chain: node 1 calls `height` on the whole chain, node 2 calls it again on the rest, and so on.

## Common mistakes

> [!MISTAKE]
> Only checking the balance at the root. Balance must hold at **every** node; a tree can have a balanced root but an unbalanced child.

> [!MISTAKE]
> Mixing up heights and balance. The height of a node can be large (say 5) while the tree is perfectly balanced; the balance check is the **difference** between the two child heights.

> [!MISTAKE]
> Returning -1 from a child and then continuing to use it as a height. Check the sentinel immediately, or `1 + max(-1, ...)` produces nonsense.

## Check yourself

```quiz
Is the tree [1, 2, 2, 3, 3, null, null, 4, 4] balanced?
- Yes, because the root's two sides have equal heights
+ No, because some nodes below the root have a height difference greater than 1
- Yes, because every leaf is at the same depth
- Only if you remove the 4s
> The root's two children look alike, but lower down the subtree heights differ by 2, so the tree is not height-balanced.
```

```quiz
What is the height of a null child in this solution?
+ 0
- 1
- -1
- null
> Null means "no nodes", so its height is 0. A leaf returns 1 + max(0, 0) = 1.
```
