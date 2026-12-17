## Understand the problem

You get a binary tree. Turn it into its **mirror image**: everything that was on the left goes to the right, and everything on the right goes to the left.

This must happen at **every** node, and not only at the top.

**Input:** `root`, the top node of a tree. It can be `null`, an empty tree.

**Output:** the root of the mirrored tree. It's the same root node as before.

### Example 1

```diagram
title: root = [5, 2, 8, 1, 3, null, 9]
tree before: 5, 2, 8, 1, 3, null, 9
tree after: 5, 8, 2, 9, null, 3, 1
text: Imagine a mirror standing between the two trees. 2 and 8 have changed sides. And below them, 1 and 3 have changed sides, too. The 9 was a right child, and now it's a left child.
```

### Example 2

```diagram
title: root = [1, 2]
tree before: 1, 2
tree after: 1, null, 2
text: 1 had only a left child. Now it has only a right child.
```

### Special inputs to keep in mind

- **An empty tree:** there's nothing to do. Return `null`.
- **Only one node:** its mirror image is the same.
- **A node with one child:** the child must change sides as well.

## What you need to know first

### A binary tree, in short

A **binary tree** is made of **nodes**. Every node has a value, and up to two **children**: a left one and a right one.

```diagram
title: Written as a list: [4, 9, 1, null, null, 7]
tree: 4, 9, 1, null, null, 7
text: 4 is the **root**, the node at the top. 9 and 7 are **leaves**: they have no children. 1 and 7 together are the **right subtree** of 4.
```

- The list names the nodes level by level, from left to right. `null` means "there's no child here".
- In the code, every node has `val`, `left` and `right`. A missing child is `null` (`nullptr` in C++, `None` in Python).

```code
--- C++
struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x, TreeNode* l = nullptr, TreeNode* r = nullptr)
        : val(x), left(l), right(r) {}
};
--- Java
class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int x) { val = x; }
    TreeNode(int x, TreeNode l, TreeNode r) { val = x; left = l; right = r; }
}
--- Python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
```

### Recursion, in short

Every subtree is a small tree itself. So a function can solve a tree by calling **itself** for the left and for the right subtree. That's called **recursion**. It needs a **base case** where it stops: usually an empty tree.

While a call waits for the answer of another call, the computer keeps it on the **call stack**.

If trees or recursion are new to you, read [Maximum Depth of Binary Tree](/courses/data-structures-and-algorithms/tree-dfs-and-bst/maximum-depth-of-binary-tree) first. It explains both slowly.

### Swapping two values

To swap two variables, you need a third one. Otherwise the first value gets lost:

```diagram
title: Swap the links left and right
step: Start
vars: left = 2, right = 8
step: temp = left: keep a copy
vars: left = 2, right = 8, temp = 2 | on: 2
step: left = right: now the copy is needed
vars: left = 8, right = 8, temp = 2 | on: 0
step: right = temp: the old left value comes back
vars: left = 8, right = 2, temp = 2 | on: 1
```

In a tree, `left` and `right` are links to other nodes. If you swap the links, everything that hangs **below** them moves along. You don't have to move the nodes one by one.

## The solution: swap at every node

### The intuition

Start at the root, and swap its two links:

```diagram
title: After swapping only at the root
tree before: 5, 2, 8, 1, 3, null, 9
tree after the swap at 5: 5, 8, 2, null, 9, 1, 3 | on: 0 | hit: 1, 2
text: The two subtrees have changed sides, but inside they still look the same as before: 1 is still on the left of 2, and 9 is still on the right of 8.
```

What's left to do? The two subtrees must be mirrored **themselves**. That's the same problem again, only smaller. So the function calls itself for both of them.

### The base case

An empty tree has nothing to swap. Return `null`.

### The steps

1. If `node` is null, return null.
2. Swap the left and the right link of `node`.
3. Mirror the new left subtree with the same function.
4. Mirror the new right subtree.
5. Return `node`.

### The code

To see the result, the program prints the tree: first the node, then its left subtree, then its right subtree. (This order is called **preorder**.)

```code
--- C++
#include <iostream>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x, TreeNode* l = nullptr, TreeNode* r = nullptr)
        : val(x), left(l), right(r) {}
};

TreeNode* invertTree(TreeNode* node) {
    if (node == nullptr) return nullptr;   // nothing to swap
    TreeNode* temp = node->left;           // keep the old left link
    node->left = node->right;
    node->right = temp;
    invertTree(node->left);                // do the same one level lower
    invertTree(node->right);
    return node;
}

void printTree(TreeNode* node) {
    if (node == nullptr) return;
    cout << node->val << " ";
    printTree(node->left);
    printTree(node->right);
}

int main() {
    TreeNode* two = new TreeNode(2, new TreeNode(1), new TreeNode(3));
    TreeNode* eight = new TreeNode(8, nullptr, new TreeNode(9));
    TreeNode* root = new TreeNode(5, two, eight);
    printTree(invertTree(root));
    return 0;
}
--- Java
class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int x) { val = x; }
    TreeNode(int x, TreeNode l, TreeNode r) { val = x; left = l; right = r; }
}

public class Main {
    static TreeNode invertTree(TreeNode node) {
        if (node == null) return null;         // nothing to swap
        TreeNode temp = node.left;             // keep the old left link
        node.left = node.right;
        node.right = temp;
        invertTree(node.left);                 // do the same one level lower
        invertTree(node.right);
        return node;
    }

    static void printTree(TreeNode node) {
        if (node == null) return;
        System.out.print(node.val + " ");
        printTree(node.left);
        printTree(node.right);
    }

    public static void main(String[] args) {
        TreeNode two = new TreeNode(2, new TreeNode(1), new TreeNode(3));
        TreeNode eight = new TreeNode(8, null, new TreeNode(9));
        TreeNode root = new TreeNode(5, two, eight);
        printTree(invertTree(root));
    }
}
--- Python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def invert_tree(node):
    if node is None:                 # nothing to swap
        return None
    temp = node.left                 # keep the old left link
    node.left = node.right
    node.right = temp
    invert_tree(node.left)           # do the same one level lower
    invert_tree(node.right)
    return node


def print_tree(node):
    if node is None:
        return
    print(node.val, end=" ")
    print_tree(node.left)
    print_tree(node.right)


two = TreeNode(2, TreeNode(1), TreeNode(3))
eight = TreeNode(8, None, TreeNode(9))
root = TreeNode(5, two, eight)
print_tree(invert_tree(root))
```

It prints `5 8 9 2 3 1`. That's the mirrored tree: 5, then 8 with its child 9, then 2 with its children 3 and 1.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `if (node == nullptr)` | the base case: an empty tree | we would read the links of nothing, and crash |
| `temp = node->left` | remembers the old left link | the next line overwrites it, and the whole left subtree is lost |
| `node->left = node->right` | the right subtree goes to the left | – |
| `node->right = temp` | the old left subtree goes to the right | both links would lead to the same subtree |
| the two calls | mirror the subtrees | only the top level would be swapped |
| `return node` | the caller gets the root back | – |

The results of the two inner calls aren't needed. They change the nodes themselves.

### Dry run

The blue node is the one that swaps now. Grey nodes are finished.

```diagram
title: The tree after each swap
step: Start
tree: 5, 2, 8, 1, 3, null, 9
step: Node 5: the left link was 2, the right link was 8. Swap them.
tree: 5, 8, 2, null, 9, 1, 3 | on: 0 | path: 0-1, 0-2
stack calls: 5 | on: 0
step: Go left, to 8. Its left link was null, its right link was 9. Swap them.
tree: 5, 8, 2, 9, null, 1, 3 | on: 1 | path: 1-3
stack calls: 5, 8 | on: 1
step: Go left, to 9. Both links are null. Swapping them changes nothing.
tree: 5, 8, 2, 9, null, 1, 3 | on: 3
stack calls: 5, 8, 9 | on: 2
step: 9 is finished. The right link of 8 is null, so 8 is finished, too. Back at 5, go right, to 2. Swap 1 and 3.
tree: 5, 8, 2, 9, null, 3, 1 | on: 2 | off: 1, 3 | path: 2-5, 2-6
stack calls: 5, 2 | on: 1
step: Go to 3, and then to 1. They have no children, so nothing changes.
tree: 5, 8, 2, 9, null, 3, 1 | on: 5, 6 | off: 1, 3
stack calls: 5, 2, 3 or 1 | on: 2
step: Everything is finished. Return the root 5.
tree: 5, 8, 2, 9, null, 3, 1 | hit: 0, 1, 2, 3, 5, 6
```

Line by line. `left` and `right` are the two links of the current node:

```trace
title: invertTree of [5, 2, 8, 1, 3, null, 9]
lang: cpp
frame: invertTree(5)
TreeNode* invertTree(TreeNode* node) {
    if (node == nullptr) return nullptr;
    TreeNode* temp = node->left;
    node->left = node->right;
    node->right = temp;
    invertTree(node->left);
    invertTree(node->right);
    return node;
}
===
1 | node=5 left=2 right=8 | Start at the root.
2 | | 5 isn't null.
3 | temp=2 | Keep the old left link.
4 | left=8 | The left link leads to 8 now. So both links lead to 8 for a moment.
5 | right=2 | The right link gets the old left one. The swap at 5 is done.
6 | call:"invertTree(8)" node=8 left=null right=9 | Go to the new left child, 8.
2 | | 8 isn't null.
3 | temp=null | Keep the old left link. It's empty.
4 | left=9 | The left link leads to 9 now.
5 | right=null | The right link is empty now.
6 | call:"invertTree(9)" node=9 left=null right=null | Go to 9.
2 | | 9 isn't null.
5 | temp=null | Its links are both null. After the swap, they still are.
7 | | Both calls for null return at once.
8 | | Return 9.
6 | ret | Back at 8.
7 | | The right link of 8 is null. That call returns at once.
8 | | Return 8. This subtree is finished.
6 | ret | Back at 5.
7 | call:"invertTree(2)" node=2 left=1 right=3 | Go to the new right child, 2.
2 | | 2 isn't null.
3 | temp=1 | Keep the old left link.
4 | left=3 | The left link leads to 3 now.
5 | right=1 | The right link leads to 1 now.
6 | call:"invertTree(3)" node=3 left=null right=null | 3 is a leaf: nothing changes.
8 | | Return 3.
6 | ret | Back at 2.
7 | call:"invertTree(1)" node=1 left=null right=null | 1 is a leaf: nothing changes.
8 | | Return 1.
7 | ret | Back at 2.
8 | | Return 2. This subtree is finished.
7 | ret | Back at 5.
8 | | Return 5, the root of the mirrored tree.
```

### Why does it work?

In a mirror image, two things must be true: the two subtrees have changed sides, and each of them is mirrored itself. The swap does the first part, and the two calls do the second one. For an empty tree, nothing has to be done. So it's right for every tree, from the smallest to the biggest.

### Time and space

Let n be the number of nodes, and h the depth of the tree.

**Time: O(n).** Every node is visited once, and a swap is only three steps.

**Space: O(h)** for the waiting calls. That's O(log n) for a well-filled tree, and O(n) for a chain. No new nodes are made.

## Edge cases

### An empty tree

`invertTree(null)` returns `null` at once.

### One node

Both links are null. They are swapped, and nothing changes.

### A chain

```diagram
title: root = [1, 2, null, 3]
tree before: 1, 2, null, 3
tree after: 1, null, 2, null, 3
text: At each node, the only child goes to the other side.
```

### A tree that's its own mirror image

```diagram
title: root = [1, 2, 2, 3, null, null, 3]
tree before: 1, 2, 2, 3, null, null, 3
tree after: 1, 2, 2, 3, null, null, 3
text: The result looks the same. Such a tree is called **symmetric**.
```

## Common mistakes

> [!MISTAKE]
> **Forgetting `temp`:** `node->left = node->right; node->right = node->left;`. After the first line, the old left link is gone. Both links lead to the same subtree.

> [!MISTAKE]
> **Swapping only at the root.** The subtrees must be mirrored as well. Look again at the picture "After swapping only at the root".

> [!MISTAKE]
> **Swapping the values instead of the links.** In Example 1, 2 has two children and 8 has only one. If you swap only the numbers, the **shape** of the tree stays the same, and that's wrong.

> [!MISTAKE]
> **Swapping between the two calls:** left call, swap, right call. After the swap, the subtree on the right is the one that was just mirrored. It would be mirrored twice, and the other one never. Swap **before** both calls, or **after** both.

## In an interview

### How to recognise it

- The same small change must be made at **every** node.
- After the change at one node, the two subtrees are the same problem again.

### What to say

1. "I swap the two links at the root."
2. "Then I do the same for both subtrees."
3. "An empty tree is the base case."
4. "Every node is visited once: O(n) time, and O(h) for the call stack."

### Questions they may ask next

**"Can you do it without recursion?"** Yes. Put the root in a queue or on a stack. As long as there are nodes, take one out, swap its links, and put its children in. The order doesn't matter, as long as every node is swapped exactly once.

**"What if the old tree must not change?"** Then make a new node at each step: its left child is the mirror image of the old right subtree, and its right child is the mirror image of the old left one. That needs O(n) extra space.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Symmetric Tree | is a tree its own mirror image? |
| Same Tree | walks through two trees at the same time |
| Maximum Depth of Binary Tree | the same recursion, but with an answer from each side |
| Flip Equivalent Binary Trees | are two trees equal, if swaps are allowed? |

## Check yourself

```quiz
What is the mirror image of [1, 2, 3, 4]?
- [1, 3, 2, 4]
+ [1, 3, 2, null, null, null, 4]
- [4, 3, 2, 1]
> 2 and 3 change sides. 4 was the left child of 2, and now it's the right child of 2.
```

```quiz
Why do we need temp?
+ Because the first assignment overwrites the old left link
- To count the nodes
- To make a copy of the tree
> Without it, the old left subtree couldn't be reached any more.
```

```quiz
What happens at a leaf?
- The function crashes
- The leaf is removed
+ Its two empty links are swapped, and nothing changes
> A leaf doesn't need a special case.
```

```quiz
If you invert a tree twice, what do you get?
- An empty tree
+ The original tree
- Only the left half
> Every pair of links is swapped twice, so it's back where it was.
```

```quiz
How often is each node visited?
+ Once
- Twice
- As often as its depth
> That's why the time is O(n).
```
