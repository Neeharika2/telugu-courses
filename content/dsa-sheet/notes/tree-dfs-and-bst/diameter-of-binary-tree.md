## Understand the problem

You get a binary tree. Choose any two nodes, and walk from one to the other along the lines. Find the **longest** such way. Its length is called the **diameter** of the tree.

Two things are important:

- The length is the number of **lines** (they're called **edges**), and not the number of nodes.
- The way may go up and then down again. It **doesn't have to** go through the root.

**Input:** `root`, the top node of a tree with at least one node.

**Output:** the number of edges on the longest way between two nodes.

### Example 1

```diagram
title: root = [1, 2, 3, 4, 5]
tree: 1, 2, 3, 4, 5 | hit: 3, 1, 0, 2 | path: 1-3, 0-1, 0-2
text: The longest way is 4 → 2 → 1 → 3. It has 4 nodes and 3 edges. The output is **3**. (5 → 2 → 1 → 3 is just as long.)
```

### Example 2: not through the root

```diagram
title: root = [8, null, 4, 6, 5, 3, null, null, 2]
tree: 8, null, 4, 6, 5, 3, null, null, 2 | hit: 5, 3, 2, 4, 8 | path: 3-5, 2-3, 2-4, 4-8
text: The longest way is 3 → 6 → 4 → 5 → 2, with **4** edges. It doesn't use the root 8. The longest way that ends at 8 has only 3 edges.
```

### Special inputs to keep in mind

- **Only one node:** there are no edges, so the answer is 0.
- **A chain:** the longest way goes from one end to the other, with n − 1 edges.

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

### The height of a tree

The **height** of a subtree is its number of levels. An empty subtree has height 0. Otherwise it's 1 + the bigger height of its two subtrees.

```diagram
title: The height of every node
tree: 8, null, 4, 6, 5, 3, null, null, 2 | note: 0=4, 2=3, 3=2, 4=2, 5=1, 8=1
```

### A height is also a number of edges

Stand at a node. Its left subtree has height 2. How many edges can you walk down on this side?

```diagram
title: From node 4 down to the left
tree: 4, 6, nil, 3 | on: 0 | path: 0-1, 1-3 | note: 1=height 2
text: One edge leads from 4 to 6, and one from 6 to 3. That's 2 edges, the same as the height of the left subtree.
```

> [!IMPORTANT]
> From a node, you can walk down exactly as many edges on one side as that subtree is high.

## The solution: check every node as the turning point

### The intuition

Every way in a tree has a **highest node**. The way comes up to it on one side, turns, and goes down on the other side. Let's call it the **turning point**.

```diagram
title: The turning point is 4
tree: 8, null, 4, 6, 5, 3, null, null, 2 | on: 2 | path: 3-5, 2-3, 2-4, 4-8 | note: 3=height 2, 4=height 2
text: On the left, we can walk 2 edges down, and on the right 2 edges as well. So the longest way that turns at 4 has 2 + 2 = 4 edges.
```

So the longest way that turns at a node is:

> height of its left subtree + height of its right subtree

We don't know which node is the best turning point. So we try **every** node, and remember the biggest result.

### One walk is enough

The function that works out the height knows both heights at each node. So it can check the turning point on the way. It does two different things:

| What | Formula | For whom |
| --- | --- | --- |
| **update** the best way | left + right | our final answer |
| **return** the height | 1 + max(left, right) | the parent node |

Why are they different? A way can turn only **once**. If the parent wants to use this node for its own way, it can go down only on **one** side: the higher one.

```diagram
title: What node 4 does with left = 2 and right = 2
tree a way that turns here: 4, 6, 5, 3, null, null, 2 | on: 0 | path: 0-1, 1-3, 0-2, 2-6
tree what the parent can use: 8, nil, 4, 6, 5, 3, null, null, 2 | on: 0 | path: 0-2, 2-3, 3-5
text: On the left: both sides count, 2 + 2 = 4. On the right: coming from 8, we must choose one side.
```

### The steps

1. Set `best = 0`.
2. `height(node)`:
   - If `node` is null, return 0.
   - Get the heights `left` and `right` of both subtrees.
   - If `left + right` is bigger than `best`, remember it.
   - Return 1 + the bigger height.
3. Call `height(root)`, and then return `best`.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x, TreeNode* l = nullptr, TreeNode* r = nullptr)
        : val(x), left(l), right(r) {}
};

int height(TreeNode* node, int& best) {    // & : all the calls share one best
    if (node == nullptr) return 0;
    int left = height(node->left, best);
    int right = height(node->right, best);
    best = max(best, left + right);        // the longest way that turns here
    return 1 + max(left, right);           // the parent can use only one side
}

int diameterOfBinaryTree(TreeNode* root) {
    int best = 0;
    height(root, best);
    return best;
}

int main() {
    TreeNode* six = new TreeNode(6, new TreeNode(3));
    TreeNode* five = new TreeNode(5, nullptr, new TreeNode(2));
    TreeNode* root = new TreeNode(8, nullptr, new TreeNode(4, six, five));
    cout << diameterOfBinaryTree(root) << "\n";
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
    static int best;                           // all the calls share one best

    static int height(TreeNode node) {
        if (node == null) return 0;
        int left = height(node.left);
        int right = height(node.right);
        best = Math.max(best, left + right);   // the longest way that turns here
        return 1 + Math.max(left, right);      // the parent can use only one side
    }

    static int diameterOfBinaryTree(TreeNode root) {
        best = 0;
        height(root);
        return best;
    }

    public static void main(String[] args) {
        TreeNode six = new TreeNode(6, new TreeNode(3), null);
        TreeNode five = new TreeNode(5, null, new TreeNode(2));
        TreeNode root = new TreeNode(8, null, new TreeNode(4, six, five));
        System.out.println(diameterOfBinaryTree(root));
    }
}
--- Python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def diameter_of_binary_tree(root):
    best = 0

    def height(node):
        nonlocal best                    # use the best from outside
        if node is None:
            return 0
        left = height(node.left)
        right = height(node.right)
        best = max(best, left + right)   # the longest way that turns here
        return 1 + max(left, right)      # the parent can use only one side

    height(root)
    return best


six = TreeNode(6, TreeNode(3))
five = TreeNode(5, None, TreeNode(2))
root = TreeNode(8, None, TreeNode(4, six, five))
print(diameter_of_binary_tree(root))
```

It prints `4`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `best` is shared | each call can improve the same variable | every call would have its own one, and the result would be lost |
| `return 0` for null | an empty subtree has no edges to walk | we would read the links of nothing |
| `left`, `right` | how far we can walk down on each side | – |
| `left + right` | the longest way that turns here | – |
| `max(best, …)` | keeps the longest one so far | a later node with a shorter way would overwrite it |
| `1 + max(left, right)` | the height, for the parent | with `left + right`, the parent would get a way that turns twice |
| `best = 0` at the start | begins again for every tree | in Java, the old result would still be there |

How is `best` shared? In C++, `int& best` is a **reference**: a second name for the variable outside. In Java, it's a static variable. In Python, `nonlocal` says: "use the variable of the outer function".

### Dry run: root = [8, null, 4, 6, 5, 3, null, null, 2]

The numbers below the nodes are the heights that were returned.

```diagram
title: The heights travel up, and best grows
step: Go down to 3. It's a leaf: left = 0, right = 0.
tree: 8, null, 4, 6, 5, 3, null, null, 2 | on: 5 | note: 5=1
vars: left + right = 0, best = 0
step: Back at 6: left = 1, right = 0
tree: 8, null, 4, 6, 5, 3, null, null, 2 | on: 3 | off: 5 | note: 5=1, 3=2 | path: 3-5
vars: left + right = 1, best = 1
step: On the other side, go down to 2. It's a leaf.
tree: 8, null, 4, 6, 5, 3, null, null, 2 | on: 8 | off: 3, 5 | note: 5=1, 3=2, 8=1
vars: left + right = 0, best = 1
step: Back at 5: left = 0, right = 1
tree: 8, null, 4, 6, 5, 3, null, null, 2 | on: 4 | off: 3, 5, 8 | note: 5=1, 3=2, 8=1, 4=2 | path: 4-8
vars: left + right = 1, best = 1
step: Back at 4: left = 2, right = 2
tree: 8, null, 4, 6, 5, 3, null, null, 2 | hit: 2 | off: 3, 4, 5, 8 | note: 5=1, 3=2, 8=1, 4=2, 2=3 | path: 3-5, 2-3, 2-4, 4-8
vars: left + right = 4, best = 4 | hit: 1
step: Back at 8: left = 0, right = 3
tree: 8, null, 4, 6, 5, 3, null, null, 2 | on: 0 | off: 2, 3, 4, 5, 8 | note: 5=1, 3=2, 8=1, 4=2, 2=3, 0=4
vars: left + right = 3, best = 4
text: 3 isn't more than 4, so `best` stays. The answer is **4**. The height of the root, also 4 here, isn't the answer. It's only a coincidence that the two numbers are equal.
```

Line by line:

```trace
title: root = [8, null, 4, 6, 5, 3, null, null, 2]
lang: cpp
frame: main
int height(TreeNode* node, int& best) {
    if (node == nullptr) return 0;
    int left = height(node->left, best);
    int right = height(node->right, best);
    best = max(best, left + right);
    return 1 + max(left, right);
}
===
1 | best=0 | No way found yet. Every call uses this one variable.
1 | call:"height(8)" node=8 | Start at the root.
3 | left=0 | 8 has no left child: that call returns 0.
4 | call:"height(4)" node=4 | Go to the right child.
3 | call:"height(6)" node=6 | Go to its left child.
3 | call:"height(3)" node=3 | And again to the left.
4 | left=0 right=0 | 3 is a leaf: both calls return 0.
5 | | 0 + 0 = 0. best stays 0.
6 | | Return 1 + 0 = 1.
3 | ret left=1 | Back at 6.
4 | right=0 | 6 has no right child.
5 | ^best=1 | 1 + 0 = 1. That's a new best.
6 | | Return 1 + 1 = 2.
3 | ret left=2 | Back at 4.
4 | call:"height(5)" node=5 | Go to the right child.
3 | left=0 | 5 has no left child.
4 | call:"height(2)" node=2 | Go to the right.
4 | left=0 right=0 | 2 is a leaf.
5 | | 0 + 0 = 0. best stays 1.
6 | | Return 1.
4 | ret right=1 | Back at 5.
5 | | 0 + 1 = 1. best stays 1.
6 | | Return 1 + 1 = 2.
4 | ret right=2 | Back at 4. Both heights are known.
5 | ^best=4 | 2 + 2 = 4. That's a new best.
6 | | Return 1 + 2 = 3. (Only one side!)
4 | ret right=3 | Back at 8.
5 | | 0 + 3 = 3. best stays 4.
6 | | Return 1 + 3 = 4. Nobody needs this height.
7 | ret | The answer is best = 4.
```

### Why does it work?

Take the longest way in the tree. It has a highest node, its turning point. On each side it goes down as far as possible, otherwise there would be a longer one. So its length is the left height + the right height of that node. The function works this out at **every** node, so it can't miss it.

### Time and space

Let n be the number of nodes, and h the height of the tree.

**Time: O(n).** Every node is visited once. If we called a separate height function at each node, the same nodes would be counted again and again. That's O(n²) for a chain.

**Space: O(h)** for the waiting calls: O(log n) for a well-filled tree, O(n) for a chain.

## Edge cases

### One node

`left` and `right` are both 0, so the answer is **0**. There's a node, but no edge.

### A chain

```diagram
title: root = [1, 2, null, 3]
tree: 1, 2, null, 3 | on: 0 | path: 0-1, 1-3
text: At the root: left = 2, right = 0. The answer is **2**. The way doesn't have to turn at all: here the turning point is one of its ends.
```

### The root isn't the turning point

See Example 2. That's why `left + right` must be checked at every node, and not only at the root.

## Common mistakes

> [!MISTAKE]
> **Checking only the root.** In Example 2, the root gives 0 + 3 = 3, but the answer is 4.

> [!MISTAKE]
> **Returning `left + right`.** That's a way that has already turned. The parent can't add its own edge to it. Return `1 + max(left, right)`.

> [!MISTAKE]
> **Counting nodes instead of edges.** `1 + left + right` is the number of **nodes** on the way. This problem asks for edges.

> [!MISTAKE]
> **Returning the result of `height(root)`.** That's the height of the tree. The answer is in `best`.

> [!MISTAKE]
> **Passing `best` by value in C++.** Without the `&`, each call gets its own copy, and the result stays 0.

## In an interview

### How to recognise it

- You look for the best **way** (path) in a tree, between any two nodes.
- The best one may lie completely inside a subtree.

Then the function often returns one thing to the parent, and updates another thing on the side.

### What to say

1. "Every way has a highest node, where it turns."
2. "The longest way that turns at a node has left height + right height edges."
3. "I check that at every node while I work out the heights. The function returns the height, and updates the best."
4. "That's one walk: O(n) time and O(h) space."

### Questions they may ask next

**"What if every node has a value, and you want the biggest sum?"** It's the same plan. The function returns the best sum going down on one side, and updates the best sum with both sides. That's Binary Tree Maximum Path Sum.

**"What if a node can have many children?"** At each node, take the **two** biggest heights among all the children and add them.

**"Can you do it without a shared variable?"** Yes. Return two numbers from each call: the height, and the best way inside this subtree.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Binary Tree Maximum Path Sum | the same plan, with sums instead of heights |
| Balanced Binary Tree | also uses both heights at every node |
| Longest Univalue Path | a way where all the values must be equal |
| Maximum Depth of Binary Tree | the height on its own |

## Check yourself

```quiz
A node gets left = 3 and right = 2. What does it return to its parent?
- 5
+ 4
- 6
> 1 + max(3, 2) = 4. The sum 5 is only used for best.
```

```quiz
The same node, left = 3 and right = 2. How long is the longest way that turns here?
- 3
+ 5
- 6
> 3 edges down on one side, and 2 on the other side.
```

```quiz
What is the diameter of a tree with only one node?
+ 0
- 1
- 2
> The length is counted in edges, and there are none.
```

```quiz
Why can't we just take the two heights at the root?
- The root has no height
+ The longest way may lie completely inside a subtree
- It would be too slow
> In Example 2, the best way turns at 4, below the root.
```

```quiz
What is the diameter of [1, 2, 3, 4, null, null, 5]?
- 3
+ 4
- 5
> The way is 4 → 2 → 1 → 3 → 5. At the root, 2 + 2 = 4 edges.
```
