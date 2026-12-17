## Understand the problem

You get **two** binary trees. Find out if they are **the same**.

Two trees are the same if:

- they have the same **shape**: wherever one tree has a node, the other one has a node, too;
- and the nodes at the same place have the same **value**.

**Input:** `p` and `q`, the roots of the two trees. Each of them can be `null`, an empty tree.

**Output:** `true` if the trees are the same, otherwise `false`.

### Example 1: the same

```diagram
title: p = [6, 3, 8, null, 4], q = [6, 3, 8, null, 4]
tree p: 6, 3, 8, null, 4 | hit: 0, 1, 2, 4
tree q: 6, 3, 8, null, 4 | hit: 0, 1, 2, 4
text: Put one picture on top of the other. Everything matches. The output is **true**.
```

### Example 2: a different shape

```diagram
title: p = [6, 3, 8, null, 4], q = [6, 3, 8, 4]
tree p: 6, 3, 8, nil, 4 | on: 4
tree q: 6, 3, 8, 4, nil | on: 3
text: Both trees have the same four values. But in p, 4 is the **right** child of 3. In q, it's the **left** child. The output is **false**.
```

### Example 3: a different value

```diagram
title: p = [1, 2, 5], q = [1, 2, 7]
tree p: 1, 2, 5 | on: 2
tree q: 1, 2, 7 | on: 2
text: The shape is the same, but 5 isn't 7. The output is **false**.
```

### Special inputs to keep in mind

- **Both trees are empty:** they are the same. The answer is `true`.
- **Only one tree is empty:** they are different. The answer is `false`.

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

### "And" stops early

`a && b` (in Python: `a and b`) is true only if **both** parts are true. The computer looks at `a` first. If `a` is false, the whole thing can't be true any more. So `b` isn't even looked at.

| `a` | `b` | `a && b` |
| --- | --- | --- |
| true | true | true |
| true | false | false |
| false | not looked at | false |

That will save us work: as soon as we find one difference, we can stop.

## The solution: walk through both trees together

### The intuition

Take two pictures, and put one finger on each root. Compare the two nodes under your fingers. If they match, move **both** fingers to the left child, and compare again. Then do the same on the right side.

```diagram
title: Both fingers always stand at the same place
tree p: 6, 3, 8, null, 4 | at: p=1 | on: 1
tree q: 6, 3, 8, null, 4 | at: q=1 | on: 1
text: When `p` goes left, `q` goes left as well. So we always compare nodes that should be equal.
```

When are two trees the same? If

1. the two roots have the same value,
2. the two **left** subtrees are the same,
3. and the two **right** subtrees are the same.

Points 2 and 3 are the same question again, for smaller trees. That's recursion.

### The base cases

A finger can also reach an empty place. There are four cases:

| `p` | `q` | Answer |
| --- | --- | --- |
| null | null | true: both trees end here |
| null | a node | false: only q goes on |
| a node | null | false: only p goes on |
| a node | a node | compare the values, then go on |

### The steps

1. If both nodes are null, return true.
2. If only one of them is null, return false.
3. If the values are different, return false.
4. Return true only if the left subtrees are the same **and** the right subtrees are the same.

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

bool isSameTree(TreeNode* p, TreeNode* q) {
    if (p == nullptr && q == nullptr) return true;    // both end here
    if (p == nullptr || q == nullptr) return false;   // only one ends here
    if (p->val != q->val) return false;               // different values
    return isSameTree(p->left, q->left) && isSameTree(p->right, q->right);
}

int main() {
    TreeNode* a = new TreeNode(6,
        new TreeNode(3, nullptr, new TreeNode(4)),
        new TreeNode(8));
    TreeNode* b = new TreeNode(6,
        new TreeNode(3, nullptr, new TreeNode(4)),
        new TreeNode(8));
    TreeNode* c = new TreeNode(6,
        new TreeNode(3, new TreeNode(4)),
        new TreeNode(8));
    cout << boolalpha;               // print true and false as words
    cout << isSameTree(a, b) << "\n";
    cout << isSameTree(a, c) << "\n";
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
    static boolean isSameTree(TreeNode p, TreeNode q) {
        if (p == null && q == null) return true;          // both end here
        if (p == null || q == null) return false;         // only one ends here
        if (p.val != q.val) return false;                 // different values
        return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
    }

    public static void main(String[] args) {
        TreeNode a = new TreeNode(6,
            new TreeNode(3, null, new TreeNode(4)),
            new TreeNode(8));
        TreeNode b = new TreeNode(6,
            new TreeNode(3, null, new TreeNode(4)),
            new TreeNode(8));
        TreeNode c = new TreeNode(6,
            new TreeNode(3, new TreeNode(4), null),
            new TreeNode(8));
        System.out.println(isSameTree(a, b));
        System.out.println(isSameTree(a, c));
    }
}
--- Python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def is_same_tree(p, q):
    if p is None and q is None:      # both end here
        return True
    if p is None or q is None:       # only one ends here
        return False
    if p.val != q.val:               # different values
        return False
    return is_same_tree(p.left, q.left) and is_same_tree(p.right, q.right)


a = TreeNode(6, TreeNode(3, None, TreeNode(4)), TreeNode(8))
b = TreeNode(6, TreeNode(3, None, TreeNode(4)), TreeNode(8))
c = TreeNode(6, TreeNode(3, TreeNode(4)), TreeNode(8))
print(is_same_tree(a, b))
print(is_same_tree(a, c))
```

It prints `true` and `false`. Python writes them as `True` and `False`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| both are null | this place is empty in both trees | two leaves could never be equal |
| one is null | the shapes are different | we would read the value of an empty node, and crash |
| the values differ | no need to look any further | only the shape would be compared |
| `… && …` | both sides must be the same | with `\|\|` ("or"), one equal side would be enough |

> [!IMPORTANT]
> The **order** of the checks matters. After the first two, we know that both nodes exist. Only then it's safe to read `p->val` and `q->val`.

`p == nullptr || q == nullptr` is also true if both are null. But that case was already answered in the line before. So here, it means "exactly one".

### Dry run 1: the same trees

```diagram
title: p = q = [6, 3, 8, null, 4]
step: Compare 6 and 6: equal. Go left.
tree p: 6, 3, 8, null, 4 | on: 0
tree q: 6, 3, 8, null, 4 | on: 0
step: Compare 3 and 3: equal. Their left sides are both null: true. Go right.
tree p: 6, 3, 8, null, 4 | on: 1 | hit: 0
tree q: 6, 3, 8, null, 4 | on: 1 | hit: 0
step: Compare 4 and 4: equal. They have no children, so this answer is true.
tree p: 6, 3, 8, null, 4 | on: 4 | hit: 0, 1
tree q: 6, 3, 8, null, 4 | on: 4 | hit: 0, 1
step: The left side is done. Go right, and compare 8 and 8: equal, and no children. True.
tree p: 6, 3, 8, null, 4 | on: 2 | hit: 0, 1, 4
tree q: 6, 3, 8, null, 4 | on: 2 | hit: 0, 1, 4
text: Both sides of the root are true, so the answer is **true**.
```

### Dry run 2: a different shape

```diagram
title: p = [6, 3, 8, null, 4], q = [6, 3, 8, 4]
step: Compare 6 and 6, then 3 and 3: equal
tree p: 6, 3, 8, nil, 4 | hit: 0, 1
tree q: 6, 3, 8, 4, nil | hit: 0, 1
step: Go left from 3. In p there's nothing, and in q there's the 4.
tree p: 6, 3, 8, nil, 4 | hit: 0, 1 | at: p=3
tree q: 6, 3, 8, 4, nil | hit: 0, 1 | on: 3 | at: q=3
text: Only one of them is null: **false**. The right side of 3 and the node 8 aren't looked at any more.
```

Line by line:

```trace
title: p = [6, 3, 8, null, 4], q = [6, 3, 8, 4]
lang: cpp
frame: same(6, 6)
bool isSameTree(TreeNode* p, TreeNode* q) {
    if (p == nullptr && q == nullptr) return true;
    if (p == nullptr || q == nullptr) return false;
    if (p->val != q->val) return false;
    return isSameTree(p->left, q->left)
        && isSameTree(p->right, q->right);
}
===
1 | p=6 q=6 | Start at both roots.
2 | | They aren't both null.
3 | | None of them is null.
4 | | 6 and 6 are equal. Go on.
5 | call:"same(3, 3)" p=3 q=3 | Compare the left children.
2 | | They aren't both null.
3 | | None of them is null.
4 | | 3 and 3 are equal. Go on.
5 | call:"same(null, 4)" p=null q=4 | Compare the left children of 3.
2 | | p is null, but q isn't.
3 | | Exactly one of them is null: return false.
5 | ret result=false | Back at 3: the left part is false. So the right part isn't called at all.
5 | | Return false.
5 | ret result=false | Back at 6: the left part is false. The 8s are never compared.
5 | | Return false: the trees are different.
```

### Why does it work?

The function compares every pair of places, until it finds a difference. If there's one, some call returns false, and `&&` carries this false up to the root. If no call finds a difference, then all the places match, and the trees are the same.

### Time and space

Let n be the number of nodes in the **smaller** tree.

**Time: O(n).** Each pair of nodes is compared once. As soon as one tree ends, we stop there. If there's a difference early on, it's much faster.

**Space: O(h)** for the waiting calls, where h is the depth of the less deep tree. That's O(log n) for well-filled trees, and O(n) for chains.

## Edge cases

| `p` | `q` | Answer | Why |
| --- | --- | --- | --- |
| null | null | true | both are empty |
| null | [1] | false | only one is empty |
| [1] | [1] | true | same value, no children |
| [1, 2] | [1, null, 2] | false | the 2 is on different sides |

### The difference is at the very end

```diagram
title: p = [1, 2, 3, null, null, null, 4], q = [1, 2, 3, null, null, null, 5]
tree p: 1, 2, 3, null, null, null, 4 | hit: 0, 1, 2 | on: 6
tree q: 1, 2, 3, null, null, null, 5 | hit: 0, 1, 2 | on: 6
text: The last pair is different. Only now do we know that the answer is **false**. Here, all the nodes must be compared.
```

## Common mistakes

> [!MISTAKE]
> **Reading the values first.** `p->val != q->val` crashes if `p` or `q` is null. Check for null before.

> [!MISTAKE]
> **Comparing the nodes themselves:** `p == q`. That asks: "Is it the same node in memory?" Two different trees have different nodes, even if they look the same. Compare the values.

> [!MISTAKE]
> **Comparing only the lists of values.** In Example 2, both trees contain 3, 4, 6 and 8. You must compare the **shape** as well.

> [!MISTAKE]
> **Using "or" instead of "and"** at the end. Both sides must match, not just one of them.

## In an interview

### How to recognise it

- You have **two** trees (or two halves of one tree), and they must match.
- Walk through both at the same time, with one function that gets two nodes.

### What to say

1. "I compare the two roots, and then the left and the right subtrees."
2. "If both are null, they match. If only one is null, they don't."
3. "I check for null before I read the values."
4. "Each pair is visited once, so it's O(n) time, and O(h) space for the call stack."

### Questions they may ask next

**"Can you do it without recursion?"** Yes. Keep **pairs** of nodes on a stack or in a queue. Take one pair out, do the same checks, and put the two pairs of children in.

**"How would you check if one tree is inside another?"** For every node of the big tree, ask: is the tree from here the same as the small one? That's the problem Subtree of Another Tree. With n and m nodes, it takes O(n × m) time.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Symmetric Tree | compares the left side of one half with the right side of the other |
| Subtree of Another Tree | uses this function at every node |
| Invert Binary Tree | one function that visits every node |
| Merge Two Binary Trees | also walks through two trees together |

## Check yourself

```quiz
p = null and q = null. What does the function return?
+ true
- false
- It crashes
> Two empty trees are the same.
```

```quiz
p = [1, 2], q = [1, null, 2]. Are they the same?
- Yes, they have the same values
+ No, the 2 is on different sides
> The left side of p has a node, and the left side of q is empty. That gives false.
```

```quiz
Why must the null checks come before the values are compared?
- It's faster
+ An empty node has no value to read
- The order doesn't matter
> Reading the value of null crashes the program.
```

```quiz
The left subtrees are different. What happens with the right ones?
+ They aren't looked at
- They are compared first
- They decide the answer
> The first part of "and" is false, so the second part is skipped.
```

```quiz
One tree has 5 nodes, and the other one has 1,000. How many pairs of real nodes are compared at most?
+ 5
- 1,000
- 5,000
> Where the small tree ends, the function returns at once.
```
