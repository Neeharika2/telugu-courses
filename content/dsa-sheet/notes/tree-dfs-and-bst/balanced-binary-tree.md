## Understand the problem

You get a binary tree. Find out if it's **balanced**.

Take any node, and look at its two subtrees. How many levels does each of them have? If the two numbers differ by **at most 1**, this node is fine. A tree is balanced if **every** node is fine.

**Input:** `root`, the top node of a tree. It can be `null`, an empty tree.

**Output:** `true` if the tree is balanced, otherwise `false`.

The number of levels of a subtree is called its **height** here. An empty subtree has height 0, and a leaf has height 1.

### Example 1: balanced

```diagram
title: root = [7, 3, 9, 1, 5]
tree: 7, 3, 9, 1, 5 | note: 0=2 and 1, 1=1 and 1, 2=0 and 0, 3=0 and 0, 4=0 and 0
text: Below each node, you see the heights of its left and right subtree. They never differ by more than 1. The output is **true**.
```

### Example 2: not balanced

```diagram
title: root = [7, 3, 9, 1, 5, null, null, 2]
tree: 7, 3, 9, 1, 5, null, null, 2 | on: 0 | note: 0=3 and 1, 1=2 and 1, 2=0 and 0, 3=1 and 0, 4=0 and 0
text: At the root, the left side has 3 levels, and the right side has only 1. They differ by 2. The output is **false**.
```

### Special inputs to keep in mind

- **An empty tree** is balanced.
- **One node** is balanced.
- **The root may be fine, while a node further down isn't.** We'll see an example in the edge cases.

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

The height of a node is **1 + the bigger height** of its two subtrees. An empty tree has height 0. That's the same number as in Maximum Depth of Binary Tree:

```diagram
title: The height of every node
tree: 7, 3, 9, 1, 5, null, null, 2 | note: 0=4, 1=3, 2=1, 3=2, 4=1, 7=1
text: The numbers grow from the bottom to the top. Node 1 has a child with height 1, so its own height is 1 + 1 = 2.
```

### The distance between two numbers

`abs(a - b)` tells you how far apart two numbers are, no matter which one is bigger. `abs` takes away a minus sign: abs(3 − 1) = 2, and abs(1 − 3) = abs(−2) = 2.

## The solution: one walk from the bottom to the top

### A first idea, and why it's slow

You could do exactly what the problem says. At each node, call a function that works out the height of both subtrees, and compare. Then do the same for the two children.

It gives the right answer, but it repeats a lot of work. To get the height of the root, you walk over all the nodes. For the height of its child, you walk over the same nodes again, and so on. In a chain of n nodes, that's about n + (n − 1) + … + 1 steps. So it's **O(n²)**.

### The intuition

Look at how a height is worked out. The function asks the left side, then the right side. At this moment, it has **both heights** in its hands. So it can compare them right there! One walk is enough.

But the function can only return **one** number. It has to say two things: "my height is 3", or "stop, something down here isn't balanced". A height is never negative. So we take **−1** as an alarm:

> `height(node)` returns the height, or **−1** if this subtree isn't balanced.

If a node gets a −1 from one of its children, it passes the alarm on at once. So the −1 travels up to the root.

```diagram
title: An alarm travels up
tree: 1, 2, 9, 3, null, null, null, 4 | on: 1 | note: 7=1, 3=2, 1=-1, 0=-1
text: Node 2 gets 2 from the left, and 0 from the right. That's too far apart, so it returns −1. The root passes the −1 on. It doesn't even have to look at the 9.
```

### The steps

`height(node)`:

1. If `node` is null, return 0.
2. Get the height of the left subtree. If it's −1, return −1.
3. Get the height of the right subtree. If it's −1, return −1.
4. If the two heights differ by more than 1, return −1.
5. Otherwise return 1 + the bigger height.

The tree is balanced if `height(root)` isn't −1.

### The code

```code
--- C++
#include <algorithm>
#include <cstdlib>
#include <iostream>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x, TreeNode* l = nullptr, TreeNode* r = nullptr)
        : val(x), left(l), right(r) {}
};

int height(TreeNode* node) {
    if (node == nullptr) return 0;
    int left = height(node->left);
    if (left == -1) return -1;             // pass the alarm on
    int right = height(node->right);
    if (right == -1) return -1;            // pass the alarm on
    if (abs(left - right) > 1) return -1;  // this node isn't balanced
    return 1 + max(left, right);
}

bool isBalanced(TreeNode* root) {
    return height(root) != -1;
}

int main() {
    TreeNode* three = new TreeNode(3, new TreeNode(1), new TreeNode(5));
    TreeNode* a = new TreeNode(7, three, new TreeNode(9));
    TreeNode* chain = new TreeNode(2, new TreeNode(3, new TreeNode(4)));
    TreeNode* b = new TreeNode(1, chain, new TreeNode(9));
    cout << boolalpha;                         // print true and false as words
    cout << isBalanced(a) << "\n";
    cout << isBalanced(b) << "\n";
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
    static int height(TreeNode node) {
        if (node == null) return 0;
        int left = height(node.left);
        if (left == -1) return -1;                  // pass the alarm on
        int right = height(node.right);
        if (right == -1) return -1;                 // pass the alarm on
        if (Math.abs(left - right) > 1) return -1;  // this node isn't balanced
        return 1 + Math.max(left, right);
    }

    static boolean isBalanced(TreeNode root) {
        return height(root) != -1;
    }

    public static void main(String[] args) {
        TreeNode three = new TreeNode(3, new TreeNode(1), new TreeNode(5));
        TreeNode a = new TreeNode(7, three, new TreeNode(9));
        TreeNode chain = new TreeNode(2, new TreeNode(3, new TreeNode(4), null), null);
        TreeNode b = new TreeNode(1, chain, new TreeNode(9));
        System.out.println(isBalanced(a));
        System.out.println(isBalanced(b));
    }
}
--- Python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def height(node):
    if node is None:
        return 0
    left = height(node.left)
    if left == -1:                   # pass the alarm on
        return -1
    right = height(node.right)
    if right == -1:                  # pass the alarm on
        return -1
    if abs(left - right) > 1:        # this node isn't balanced
        return -1
    return 1 + max(left, right)


def is_balanced(root):
    return height(root) != -1


three = TreeNode(3, TreeNode(1), TreeNode(5))
a = TreeNode(7, three, TreeNode(9))
chain = TreeNode(2, TreeNode(3, TreeNode(4)))
b = TreeNode(1, chain, TreeNode(9))
print(is_balanced(a))
print(is_balanced(b))
```

It prints `true` and `false`. Python writes them as `True` and `False`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `return 0` for null | an empty tree has height 0, and it's balanced | we would read the links of nothing |
| `if (left == -1)` | there's an alarm on the left: pass it on | −1 would be used like a real height, and the alarm could get lost |
| `if (right == -1)` | the same for the right side | – |
| `abs(left - right) > 1` | is **this** node out of balance? | – |
| `1 + max(left, right)` | the height, for the parent | the parent couldn't compare |
| `!= -1` in `isBalanced` | turns the number into true or false | – |

### Dry run 1: a balanced tree

```diagram
title: root = [7, 3, 9, 1, 5]
step: Go down to the left: 7, 3, 1. Node 1 is a leaf: 0 and 0. It returns 1.
tree: 7, 3, 9, 1, 5 | on: 3 | note: 3=1
stack calls: 7, 3, 1 | on: 2
step: Back at 3, and go right to 5. It's a leaf, too. It returns 1.
tree: 7, 3, 9, 1, 5 | on: 4 | off: 3 | note: 3=1, 4=1
stack calls: 7, 3, 5 | on: 2
step: Back at 3: left = 1, right = 1. The difference is 0. It returns 1 + 1 = 2.
tree: 7, 3, 9, 1, 5 | on: 1 | off: 3, 4 | note: 3=1, 4=1, 1=2
stack calls: 7, 3 | on: 1
step: Back at 7, and go right to 9. It's a leaf. It returns 1.
tree: 7, 3, 9, 1, 5 | on: 2 | off: 1, 3, 4 | note: 3=1, 4=1, 1=2, 2=1
stack calls: 7, 9 | on: 1
step: Back at 7: left = 2, right = 1. The difference is 1, that's allowed. It returns 3.
tree: 7, 3, 9, 1, 5 | hit: 0 | off: 1, 2, 3, 4 | note: 3=1, 4=1, 1=2, 2=1, 0=3
stack calls: 7 | hit: 0
text: 3 isn't −1, so the answer is **true**.
```

### Dry run 2: an alarm

```diagram
title: root = [1, 2, 9, 3, null, null, null, 4]
step: Go down to the left: 1, 2, 3, 4. Node 4 is a leaf. It returns 1.
tree: 1, 2, 9, 3, null, null, null, 4 | on: 7 | note: 7=1
stack calls: 1, 2, 3, 4 | on: 3
step: Back at 3: left = 1, right = 0. The difference is 1, that's allowed. It returns 2.
tree: 1, 2, 9, 3, null, null, null, 4 | on: 3 | off: 7 | note: 7=1, 3=2
stack calls: 1, 2, 3 | on: 2
step: Back at 2: left = 2, right = 0. The difference is 2. Alarm! It returns −1.
tree: 1, 2, 9, 3, null, null, null, 4 | on: 1 | off: 3, 7 | note: 7=1, 3=2, 1=-1
stack calls: 1, 2 | on: 1
step: Back at 1: left is −1. Return −1 at once.
tree: 1, 2, 9, 3, null, null, null, 4 | on: 0 | off: 1, 3, 7 | note: 7=1, 3=2, 1=-1, 0=-1
stack calls: 1 | on: 0
text: The 9 was never visited. The result is −1, so the answer is **false**.
```

The second one, line by line:

```trace
title: height of [1, 2, 9, 3, null, null, null, 4]
lang: cpp
frame: height(1)
int height(TreeNode* node) {
    if (node == nullptr) return 0;
    int left = height(node->left);
    if (left == -1) return -1;
    int right = height(node->right);
    if (right == -1) return -1;
    if (abs(left - right) > 1) return -1;
    return 1 + max(left, right);
}
===
1 | node=1 | Start at the root.
2 | | It isn't null.
3 | call:"height(2)" node=2 | Ask the left child.
2 | | It isn't null.
3 | call:"height(3)" node=3 | Ask its left child.
2 | | It isn't null.
3 | call:"height(4)" node=4 | Ask its left child.
2 | | It isn't null.
3 | left=0 | 4 has no left child: that call returns 0.
5 | right=0 | It has no right child either: 0.
7 | | abs(0 − 0) = 0. That's fine.
8 | | Return 1 + 0 = 1.
3 | ret left=1 | Back at 3.
4 | | 1 isn't −1: no alarm.
5 | right=0 | 3 has no right child: 0.
7 | | abs(1 − 0) = 1. That's fine.
8 | | Return 1 + 1 = 2.
3 | ret left=2 | Back at 2.
4 | | No alarm.
5 | right=0 | 2 has no right child: 0.
7 | | abs(2 − 0) = 2. That's more than 1: return −1.
3 | ret left=-1 | Back at the root.
4 | | Left is −1: return −1 at once. The right child 9 isn't visited.
```

### Why does it work?

Every node is checked when both of its heights are known. A −1 is only created at a node that isn't balanced, and then it's always passed on to the top. So `height(root)` is −1 exactly when some node isn't balanced.

This way of working, first the children and then the node itself, is called **postorder**.

### Time and space

Let n be the number of nodes, and h the height of the tree.

**Time: O(n).** Every node is visited at most once, with a few small steps.

**Space: O(h)** for the waiting calls. That's O(log n) for a balanced tree, and O(n) for a chain.

## Edge cases

### The root is fine, but a lower node isn't

```diagram
title: root = [1, 2, 3, 4, null, null, 5, 6, null, null, 7]
tree: 1, 2, 3, 4, null, null, 5, 6, null, null, 7 | on: 1, 2 | note: 0=3 and 3, 1=2 and 0, 2=0 and 2
text: At the root, both sides have height 3. But nodes 2 and 3 aren't balanced. The answer is **false**. So checking only the root isn't enough.
```

### An empty tree

`height(null)` returns 0. That isn't −1, so the answer is `true`.

### A chain of three nodes

In `[1, 2, null, 3]`, the root has heights 2 and 0. The answer is `false`. A chain of **two** nodes is still balanced: 1 and 0.

## Common mistakes

> [!MISTAKE]
> **Checking only the root.** Every node must be fine. Look at the first edge case.

> [!MISTAKE]
> **Not passing the −1 on.** Say the left child returns −1, and the right side is empty, with height 0. Compared like normal heights, they differ by only 1. That looks fine, and the alarm is lost.

> [!MISTAKE]
> **Calling a separate height function at every node.** The answer is right, but the same nodes are counted again and again: O(n²) for a chain.

> [!MISTAKE]
> **Comparing without `abs`.** `left - right > 1` doesn't notice when the **right** side is too high.

## In an interview

### How to recognise it

- Every node must fulfil a rule that depends on its **two subtrees**.
- You could work out the same value again and again, but the recursion already has it.

### What to say

1. "A tree is balanced if at every node, the heights of both sides differ by at most 1."
2. "Asking for the heights separately at every node is O(n²) for a chain."
3. "Instead, the function that works out the height also checks the node. It returns −1 if something is wrong."
4. "So each node is visited once: O(n)."

### Questions they may ask next

**"Can you avoid the special value −1?"** Yes. Return two things, the height and a true/false value, as a pair. Or keep a variable outside of the function, and set it to false when you find a bad node.

**"Why do people want balanced trees?"** In a balanced tree with n nodes, every way down has only about log n steps. So searching is fast. In a chain, it takes up to n steps.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Maximum Depth of Binary Tree | works out the same height |
| Diameter of Binary Tree | also uses both heights at every node |
| Binary Tree Maximum Path Sum | returns one thing, and checks another |
| Convert Sorted Array to Binary Search Tree | builds a balanced tree |

## Check yourself

```quiz
A node gets left = 3 and right = 1. What does it return?
- 4
- 3
+ -1
> 3 and 1 differ by 2. That's an alarm.
```

```quiz
A node gets left = 2 and right = 3. What does it return?
+ 4
- 3
- -1
> They differ by 1, which is allowed. The height is 1 + 3 = 4.
```

```quiz
A node gets left = -1. What happens next?
- It asks the right child
+ It returns -1 at once
- It returns 0
> Something further down isn't balanced. That can't be repaired any more.
```

```quiz
Why is -1 a good alarm value?
+ A height is never negative
- It's the smallest number
- It stands for null
> So it can't be mixed up with a real height.
```

```quiz
Both sides of the root have height 5. Is the tree balanced?
- Yes
- No
+ You can't know yet
> The nodes further down must be fine as well.
```
