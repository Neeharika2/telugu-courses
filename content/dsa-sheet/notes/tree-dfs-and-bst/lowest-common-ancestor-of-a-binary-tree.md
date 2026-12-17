## Understand the problem

You get a binary tree and two of its nodes, `p` and `q`. Find their **lowest common ancestor**.

Let's take the name apart:

- An **ancestor** of a node is any node above it, on the way up to the root: its parent, the parent's parent, and so on. In this problem, a node also counts as an ancestor **of itself**.
- **Common** means: an ancestor of p **and** of q.
- **Lowest** means: the one that's farthest away from the root.

In other words: walk up from p and from q. Where do the two ways meet first?

**Input:** `root`, and the two nodes `p` and `q`. They are different, and both are in the tree. All the values in the tree are different.

**Output:** the node that's the lowest common ancestor. It's often called **LCA**.

### Example 1

```diagram
title: p = 5, q = 6
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | on: 3, 10 | hit: 1 | at: p=3 q=10 | path: 1-3, 4-10, 1-4
text: The ancestors of 5 are 5, 2 and 7. The ancestors of 6 are 6, 4, 2 and 7. In common they have 2 and 7. The lower one is **2**.
```

### Example 2: one node is above the other

```diagram
title: p = 4, q = 6
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | hit: 4 | on: 10 | at: p=4 q=10 | path: 4-10
text: 4 is above 6, and 4 counts as its own ancestor. So the answer is **4**.
```

### Example 3: on both sides of the root

```diagram
title: p = 8, q = 1
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | hit: 0 | on: 9, 6 | at: p=9 q=6 | path: 4-9, 1-4, 0-1, 0-2, 2-6
text: The two ways meet only at the root. The answer is **7**.
```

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

### Comparing nodes

`node == p` asks: "Is this **the same node**?" It compares the place in memory, not only the value. That's what we need here: `p` and `q` are links to two nodes of this tree. In Python, the same question is `node is p`.

### "Found" and "nothing found"

A function can return a node to say "I found something", and `null` to say "there's nothing here". We'll use this a lot.

## The solution: ask both subtrees what they found

### The intuition

Imagine that p and q are two lost children in a big family house. At each node, you ask the left side and the right side: "Have you seen p or q?"

Each side answers with a node, or with null. There are three cases:

```diagram
title: Case 1: both sides found something
tree: 2, 5, 4, null, null, 8, 6 | hit: 0 | on: 1, 6 | note: 1=p, 6=q
vars: left = 5, right = 6
text: One of them is on the left, and the other one is on the right. So the two ways meet **here**. This node is the answer.
```

```diagram
title: Case 2: only one side found something
tree: 4, 8, 6 | on: 2 | note: 2=q
vars: left = null, right = 6
text: This node isn't the meeting point. Pass the 6 on to the parent.
```

```diagram
title: Case 3: nobody found anything
tree: 9, nil, 1 | off: 0, 2
vars: left = null, right = null
text: Return null: "nothing here".
```

### When does a call stop?

- The node is **null**: there's nothing here. Return null.
- The node **is p or q**: return it at once. We don't have to look below it.

Why may we stop there? Say we stand at p. If q is somewhere below, then p itself is the answer, and returning p is right. If q isn't below, then we have found p, and q will be found somewhere else.

### The steps

`lca(node)`:

1. If `node` is null, or if it's p or q, return `node`.
2. Ask the left subtree, and then the right subtree.
3. If both found something, return `node`.
4. Otherwise return the one that isn't null. (If both are null, return null.)

### The code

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

TreeNode* lowestCommonAncestor(TreeNode* node, TreeNode* p, TreeNode* q) {
    if (node == nullptr || node == p || node == q) return node;
    TreeNode* left = lowestCommonAncestor(node->left, p, q);
    TreeNode* right = lowestCommonAncestor(node->right, p, q);
    if (left != nullptr && right != nullptr) return node;   // they meet here
    if (left != nullptr) return left;                       // pass it on
    return right;                                           // a node, or null
}

int main() {
    TreeNode* five = new TreeNode(5);
    TreeNode* six = new TreeNode(6);
    TreeNode* four = new TreeNode(4, new TreeNode(8), six);
    TreeNode* two = new TreeNode(2, five, four);
    TreeNode* nine = new TreeNode(9, nullptr, new TreeNode(1));
    TreeNode* root = new TreeNode(7, two, nine);
    cout << lowestCommonAncestor(root, five, six)->val << "\n";
    cout << lowestCommonAncestor(root, four, six)->val << "\n";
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
    static TreeNode lowestCommonAncestor(TreeNode node, TreeNode p, TreeNode q) {
        if (node == null || node == p || node == q) return node;
        TreeNode left = lowestCommonAncestor(node.left, p, q);
        TreeNode right = lowestCommonAncestor(node.right, p, q);
        if (left != null && right != null) return node;         // they meet here
        if (left != null) return left;                          // pass it on
        return right;                                           // a node, or null
    }

    public static void main(String[] args) {
        TreeNode five = new TreeNode(5);
        TreeNode six = new TreeNode(6);
        TreeNode four = new TreeNode(4, new TreeNode(8), six);
        TreeNode two = new TreeNode(2, five, four);
        TreeNode nine = new TreeNode(9, null, new TreeNode(1));
        TreeNode root = new TreeNode(7, two, nine);
        System.out.println(lowestCommonAncestor(root, five, six).val);
        System.out.println(lowestCommonAncestor(root, four, six).val);
    }
}
--- Python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def lowest_common_ancestor(node, p, q):
    if node is None or node is p or node is q:
        return node
    left = lowest_common_ancestor(node.left, p, q)
    right = lowest_common_ancestor(node.right, p, q)
    if left is not None and right is not None:    # they meet here
        return node
    if left is not None:                          # pass it on
        return left
    return right                                  # a node, or None


five = TreeNode(5)
six = TreeNode(6)
four = TreeNode(4, TreeNode(8), six)
two = TreeNode(2, five, four)
nine = TreeNode(9, None, TreeNode(1))
root = TreeNode(7, two, nine)
print(lowest_common_ancestor(root, five, six).val)
print(lowest_common_ancestor(root, four, six).val)
```

It prints `2` and `4`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `node == nullptr` | nothing here: return null | we would read the links of nothing |
| `node == p`, `node == q` | found one: return it | nobody would ever find anything |
| `left`, `right` | what each side has found | – |
| both aren't null | p and q are on different sides: this is the LCA | the meeting point would be missed |
| `return left` | passes on what the left side found | the parent wouldn't know about it |
| `return right` | the right side's answer, or null if nobody found anything | – |

Please note: the returned node can mean two things. It's either "I found p or q", or "I already found the LCA". In both cases, the parent does the same: it passes the node on.

### Dry run 1: p = 5, q = 6

The text below a node is what it returned.

```diagram
title: Who found what?
step: Go down to the left: 7, 2, 5. Node 5 is p. Return it at once.
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | on: 3 | note: 3=5
stack calls: 7, 2, 5 | on: 2
step: Back at 2: left = 5. Now ask the right side: 4, and then its left child 8. Nothing is there.
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | on: 9 | note: 3=5, 9=null
stack calls: 7, 2, 4, 8 | on: 3
step: The right child of 4 is 6. That's q. Return it.
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | on: 10 | note: 3=5, 9=null, 10=6
stack calls: 7, 2, 4, 6 | on: 3
step: Back at 4: left = null, right = 6. Only one side found something. Pass the 6 on.
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | on: 4 | note: 3=5, 9=null, 10=6, 4=6
stack calls: 7, 2, 4 | on: 2
step: Back at 2: left = 5, right = 6. Both sides found something. They meet here! Return 2.
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | hit: 1 | note: 3=5, 10=6, 4=6, 1=2
stack calls: 7, 2 | hit: 1
step: Back at 7: left = 2. The right side, 9 and 1, finds nothing. Pass the 2 on.
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | on: 0 | hit: 1 | note: 1=2, 2=null, 6=null, 0=2
stack calls: 7 | on: 0
text: The result is **2**.
```

Line by line:

```trace
title: p = 5, q = 6
lang: cpp
frame: lca(7)
TreeNode* lca(TreeNode* node, TreeNode* p, TreeNode* q) {
    if (node == nullptr || node == p || node == q) return node;
    TreeNode* left = lca(node->left, p, q);
    TreeNode* right = lca(node->right, p, q);
    if (left != nullptr && right != nullptr) return node;
    if (left != nullptr) return left;
    return right;
}
===
1 | node=7 | Start at the root. p is 5 and q is 6 in every call.
2 | | 7 isn't null, and it isn't p or q.
3 | call:"lca(2)" node=2 | Ask the left side.
2 | | 2 isn't p or q.
3 | call:"lca(5)" node=5 | Ask the left side of 2.
2 | | This is p: return 5.
3 | ret left=5 | Back at 2: the left side found 5.
4 | call:"lca(4)" node=4 | Ask the right side of 2.
2 | | 4 isn't p or q.
3 | call:"lca(8)" node=8 | Ask the left side of 4.
2 | | 8 isn't p or q.
4 | left=null right=null | 8 has no children: both calls return null.
7 | | Nothing was found: return null.
3 | ret left=null | Back at 4: nothing on the left.
4 | call:"lca(6)" node=6 | Ask the right side of 4.
2 | | This is q: return 6.
4 | ret right=6 | Back at 4: the right side found 6.
5 | | Only one of them isn't null.
6 | | left is null.
7 | | Pass the 6 on.
4 | ret right=6 | Back at 2: the right side found 6.
5 | | Both found something: return 2. This is the LCA.
3 | ret left=2 | Back at 7: the left side answers 2.
4 | call:"lca(9)" node=9 | Ask the right side of 7.
2 | | 9 isn't p or q.
4 | left=null right=null | There's no left child, and the right child 1 finds nothing either.
7 | | Return null.
4 | ret right=null | Back at 7: nothing on the right.
5 | | Only one of them isn't null.
6 | | left is 2: return it. That's the answer.
```

### Dry run 2: p = 4, q = 6

```diagram
title: q is below p
step: Go down: 7, 2, 5. Nothing at 5. Then go to 4. That's p: return it at once.
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | on: 4 | note: 3=null, 4=4 | off: 9, 10
stack calls: 7, 2, 4 | on: 2
text: The nodes below 4 aren't visited at all. So the function never sees q!
step: Back at 2: left = null, right = 4. Pass the 4 on.
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | on: 1 | note: 3=null, 4=4, 1=4 | off: 9, 10
stack calls: 7, 2 | on: 1
step: Back at 7: left = 4. The right side finds nothing. Pass the 4 on.
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | on: 0 | hit: 4 | note: 1=4, 4=4, 2=null, 6=null, 0=4 | off: 9, 10
stack calls: 7 | on: 0
text: The result is **4**. It's right, because we know that q is in the tree. If it isn't anywhere else, it must be below 4.
```

### Why does it work?

Look at the LCA itself. There are two possibilities:

- **p and q are on different sides of it.** Then each side finds exactly one of them, and this node returns itself.
- **The LCA is p or q itself.** Then the call stops there and returns it.

Above the LCA, only one side contains p and q. The other side returns null. So the LCA is passed on up to the root, and nobody changes it.

### Time and space

Let n be the number of nodes, and h the height of the tree.

**Time: O(n).** Every node is visited at most once.

**Space: O(h)** for the waiting calls: O(log n) for a well-filled tree, O(n) for a chain.

## Edge cases

### The root is p or q

Then the first line returns the root at once. That's right, because everything else is below it.

### p and q are neighbours

```diagram
title: p = 8, q = 6
tree: 4, 8, 6 | hit: 0 | on: 1, 2 | note: 1=p, 2=q
text: Both children of 4 are found. The LCA is their parent, 4.
```

### A chain

In a chain, one of the two nodes is always above the other. So the upper one is the LCA, as in dry run 2.

### What if q isn't in the tree?

Here, the problem promises that both are there. Without this promise, our function would return p, and that would be wrong. Then you would have to check that both were really found.

## Common mistakes

> [!MISTAKE]
> **Forgetting that a node is its own ancestor.** For p = 4 and q = 6, the answer is 4, not 2.

> [!MISTAKE]
> **Returning true or false instead of the node.** "Found" isn't enough. The parent must know **which** node was found, so that it can pass on the LCA.

> [!MISTAKE]
> **Returning null when only one side found something.** Then the good news gets lost on the way up. Return the side that isn't null.

> [!MISTAKE]
> **Using the rule for search trees.** In a binary **search** tree, you can decide by the values if you must go left or right. This tree isn't sorted, so you must look at both sides.

## In an interview

### How to recognise it

- The question is about **two nodes** of a tree, and where their ways meet.
- The distance between two nodes, or the way from one to the other, also goes through the LCA.

### What to say

1. "I ask both subtrees if they found p or q."
2. "If both found something, the current node is the LCA."
3. "If only one did, I pass its answer up."
4. "Every node is visited at most once: O(n) time and O(h) space."

### Questions they may ask next

**"What if the tree is a binary search tree?"** Then it's easier. Start at the root. If both values are smaller, go left. If both are bigger, go right. Otherwise this is the LCA. It takes O(h) time.

**"What if every node knows its parent?"** Then collect all the ancestors of p in a set. Walk up from q. The first node that's in the set is the LCA.

**"What if there are many questions for the same tree?"** Then it's worth preparing the tree first, so that each question takes only O(log n) time. The method is called *binary lifting*.

### Similar problems

| Problem | What it shares |
| --- | --- |
| LCA of a Binary Search Tree | the same question, with sorted values |
| All Nodes Distance K in Binary Tree | also walks up and down from a node |
| Path Sum | also passes information through the recursion |
| Intersection of Two Linked Lists | also: where do two ways meet? |

## Check yourself

Use the tree from the examples: 7 at the top, with 2 (children 5 and 4) and 9 (right child 1). 4 has the children 8 and 6.

```quiz
What is the LCA of 8 and 5?
+ 2
- 4
- 7
> 5 is on the left of 2, and 8 is on the right of 2, below 4.
```

```quiz
What is the LCA of 9 and 1?
- 7
+ 9
- 1
> 1 is below 9, and 9 is its own ancestor.
```

```quiz
A node gets left = null and right = 6. What does it return?
- Itself
- null
+ The node 6
> Only one side found something. So this isn't the meeting point, and the answer is passed on.
```

```quiz
Why may the function stop when it reaches p?
- Because q can't be below p
+ Because p is the right answer if q is below it
- Because p is always the LCA
> If q is somewhere else, both will meet at a higher node.
```

```quiz
Both sides return null. What does it mean?
+ Neither p nor q is in this subtree
- The LCA was already found
- The tree is empty
> So the node returns null as well.
```
