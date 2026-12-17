## Understand the problem

You get a binary tree. Some values can be **negative**. Find the path with the biggest sum, and return this sum.

What's a **path**? You start at any node, walk along the lines to the next node, and stop at any node. You may go up and down, but you may **not visit a node twice**.

- A path may be anywhere in the tree. It doesn't have to go through the root.
- A path may be only **one node**. But it can't be empty.

**Input:** `root`, the top node of a tree with at least one node.

**Output:** one number: the biggest sum of all the paths.

### Example 1

```diagram
title: root = [-8, 5, 10, -2, null, 7, 4]
tree: -8, 5, 10, -2, null, 7, 4 | hit: 2, 5, 6 | path: 2-5, 2-6
text: The best path is 7 → 10 → 4. Its sum is 7 + 10 + 4 = **21**.
```

Why doesn't the best path go further up? It would have to leave out one of the two sides, 7 or 4. (Otherwise it would pass the 10 twice.) And the −8 makes the sum smaller:

```diagram
title: Another path in the same tree
tree: -8, 5, 10, -2, null, 7, 4 | on: 0, 1, 2, 5 | path: 0-1, 0-2, 2-5
text: 5 → −8 → 10 → 7. Its sum is 5 − 8 + 10 + 7 = 14. That's less than 21.
```

### Example 2: only negative values

```diagram
title: root = [-3, -5]
tree: -3, -5 | hit: 0
text: Every longer path is worse. The best path is only the node −3, so the output is **-3**. It isn't 0, because a path needs at least one node.
```

### Special inputs to keep in mind

- **Only one node:** its value is the answer, also if it's negative.
- **All values negative:** the biggest single value.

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

### What isn't a path?

```diagram
title: This is not a path
tree: -8, 5, 10, -2, null, 7, 4 | on: 0, 2, 5, 6 | path: 0-2, 2-5, 2-6
text: Three lines meet at the 10. You can't walk over all of them without passing the 10 twice. At every node, a path can use at most **two** lines.
```

### "max" with 0

`max(0, x)` means: take x if it's positive, otherwise take 0. So `max(0, 7)` is 7, and `max(0, -2)` is 0. We'll use it to leave out parts that only make the sum smaller.

## The solution: every path has a highest node

### The intuition

Every path has one **highest** node, the one that's nearest to the root. From there, it goes down on the left, or on the right, or on both sides, or nowhere.

```diagram
title: The highest node of the path is 10
tree: -8, 5, 10, -2, null, 7, 4 | hit: 2 | on: 5, 6 | path: 2-5, 2-6
text: The path comes up from 7, turns at 10, and goes down to 4.
```

So let's ask at every node: "What's the best path that has **this node** as its highest one?" The biggest of these answers is the result.

To answer, the node must know two numbers:

- `left`: the best sum of a way that starts at the left child and goes **only down**,
- `right`: the same for the right child.

### Leave out what's negative

Nobody forces us to go down on a side. If the best way on a side has a negative sum, we leave this side out. Then it counts 0:

`left = max(0, gain(left child))`

```diagram
title: At the node 5
tree: 5, -2 | on: 0 | off: 1 | note: 1=-2
vars: left = 0, right = 0
text: The left child returns −2, and max(0, −2) is 0. There's no right child. With the −2, the sum would be 3. Without it, it's 5. So leave it out.
```

### Two different numbers at every node

This is the heart of the problem. Please read it slowly:

| Number | What it means | How it's computed |
| --- | --- | --- |
| the path that **turns** here | may use both sides | value + left + right |
| what we **return** to the parent | may use only one side | value + max(left, right) |

```diagram
title: The two numbers at the node 10
step: The path that turns here: 10 + 7 + 4 = 21
tree: 10, 7, 4 | hit: 0, 1, 2 | path: 0-1, 0-2
text: This is a finished path. Compare its sum with the best one so far.
step: The way for the parent: 10 + 7 = 17
tree: -8, null, 10, 7, 4 | on: 2, 3 | path: 0-2, 2-3 | at: parent=0
text: The path comes from the parent into 10. Then it can only go on to **one** side. So take the better one.
```

We already know this idea from [Diameter of Binary Tree](/courses/data-structures-and-algorithms/tree-dfs-and-bst/diameter-of-binary-tree). There we counted lines, and here we add values.

### The steps

Set `best` to the smallest possible number. Then `gain(node)`:

1. If `node` is null, return 0: there's nothing to win.
2. `left = max(0, gain(node.left))`.
3. `right = max(0, gain(node.right))`.
4. Compare `value + left + right` with `best`, and keep the bigger one.
5. Return `value + max(left, right)`.

The answer is `best`, and **not** what the first call returns.

### The code

```code
--- C++
#include <algorithm>
#include <climits>
#include <iostream>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x, TreeNode* l = nullptr, TreeNode* r = nullptr)
        : val(x), left(l), right(r) {}
};

int gain(TreeNode* node, int& best) {          // & : all the calls share one best
    if (node == nullptr) return 0;
    int left = max(0, gain(node->left, best));     // leave out negative sides
    int right = max(0, gain(node->right, best));
    best = max(best, node->val + left + right);    // the path that turns here
    return node->val + max(left, right);           // the parent: only one side
}

int maxPathSum(TreeNode* root) {
    int best = INT_MIN;                        // smaller than every sum
    gain(root, best);
    return best;
}

int main() {
    TreeNode* five = new TreeNode(5, new TreeNode(-2));
    TreeNode* ten = new TreeNode(10, new TreeNode(7), new TreeNode(4));
    TreeNode* root = new TreeNode(-8, five, ten);
    cout << maxPathSum(root) << "\n";
    cout << maxPathSum(new TreeNode(-3, new TreeNode(-5))) << "\n";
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
    static int best;                               // all the calls share one best

    static int gain(TreeNode node) {
        if (node == null) return 0;
        int left = Math.max(0, gain(node.left));       // leave out negative sides
        int right = Math.max(0, gain(node.right));
        best = Math.max(best, node.val + left + right);    // the path that turns here
        return node.val + Math.max(left, right);       // the parent: only one side
    }

    static int maxPathSum(TreeNode root) {
        best = Integer.MIN_VALUE;                  // smaller than every sum
        gain(root);
        return best;
    }

    public static void main(String[] args) {
        TreeNode five = new TreeNode(5, new TreeNode(-2), null);
        TreeNode ten = new TreeNode(10, new TreeNode(7), new TreeNode(4));
        TreeNode root = new TreeNode(-8, five, ten);
        System.out.println(maxPathSum(root));
        System.out.println(maxPathSum(new TreeNode(-3, new TreeNode(-5), null)));
    }
}
--- Python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def max_path_sum(root):
    best = float("-inf")                       # smaller than every sum

    def gain(node):
        nonlocal best                          # use the best from outside
        if node is None:
            return 0
        left = max(0, gain(node.left))         # leave out negative sides
        right = max(0, gain(node.right))
        best = max(best, node.val + left + right)    # the path that turns here
        return node.val + max(left, right)     # the parent: only one side

    gain(root)
    return best


five = TreeNode(5, TreeNode(-2))
ten = TreeNode(10, TreeNode(7), TreeNode(4))
root = TreeNode(-8, five, ten)
print(max_path_sum(root))
print(max_path_sum(TreeNode(-3, TreeNode(-5))))
```

It prints `21` and `-3`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `best = INT_MIN` | starts below every possible sum | with 0, a tree of negative values would give 0 |
| `return 0` for null | no child, nothing to win | – |
| `max(0, …)` | leaves out a side that only costs | negative parts would stay in the path |
| `val + left + right` | the best path with this node as its highest one | paths that use both sides would be missed |
| `val + max(left, right)` | the best way down from this node | with both sides, it wouldn't be a path any more |
| `return best` | the best path of the whole tree | the first call's result only knows ways that start at the root |

### Dry run: root = [-8, 5, 10, -2, null, 7, 4]

The text below a node is what it returned.

```diagram
title: Gains go up, best keeps the record
step: Node −2: left = 0, right = 0. Path: −2 + 0 + 0. It returns −2.
tree: -8, 5, 10, -2, null, 7, 4 | on: 3 | note: 3=-2
stack calls: -8, 5, -2 | on: 2
vars: best = -2
step: Node 5: left = max(0, −2), so 0. Path: 5 + 0 + 0. It returns 5.
tree: -8, 5, 10, -2, null, 7, 4 | on: 1 | note: 3=-2, 1=5
stack calls: -8, 5 | on: 1
vars: best = 5
step: Node 7: no children. Path: 7. It returns 7.
tree: -8, 5, 10, -2, null, 7, 4 | on: 5 | note: 3=-2, 1=5, 5=7
stack calls: -8, 10, 7 | on: 2
vars: best = 7
step: Node 4: no children. Path: 4. That's not better than 7. It returns 4.
tree: -8, 5, 10, -2, null, 7, 4 | on: 6 | note: 3=-2, 1=5, 5=7, 6=4
stack calls: -8, 10, 4 | on: 2
vars: best = 7
step: Node 10: left = 7, right = 4. Path: 10 + 7 + 4. It returns 10 + 7.
tree: -8, 5, 10, -2, null, 7, 4 | hit: 2, 5, 6 | path: 2-5, 2-6 | note: 3=-2, 1=5, 5=7, 6=4, 2=17
stack calls: -8, 10 | hit: 1
vars: best = 21 | hit: 0
step: Node −8: left = 5, right = 17. Path: −8 + 5 + 17, that's only 14.
tree: -8, 5, 10, -2, null, 7, 4 | on: 0 | hit: 2, 5, 6 | note: 1=5, 2=17, 0=9
stack calls: -8 | on: 0
vars: best = 21
text: The root returns −8 + 17, which is 9. Nobody needs this number. The answer is `best`: **21**.
```

Line by line:

```trace
title: root = [-8, 5, 10, -2, null, 7, 4]
lang: cpp
frame: maxPathSum
int gain(TreeNode* node, int& best) {
    if (node == nullptr) return 0;
    int left = max(0, gain(node->left, best));
    int right = max(0, gain(node->right, best));
    best = max(best, node->val + left + right);
    return node->val + max(left, right);
}
===
1 | best=-∞ | Nothing found yet. All the calls share this best.
1 | call:"gain(-8)" node=-8 | Start at the root.
3 | call:"gain(5)" node=5 | First the left side.
3 | call:"gain(-2)" node=-2 | Left again.
3 | left=0 | There's no left child: 0.
4 | right=0 | There's no right child: 0.
5 | ^best=-2 | −2 + 0 + 0 is −2. That's more than −∞.
6 | | Return −2 + 0, that's −2.
3 | ret left=0 | Back at 5: max(0, −2) is 0. Leave the −2 out.
4 | right=0 | There's no right child: 0.
5 | ^best=5 | 5 + 0 + 0 is 5. That's a new best.
6 | | Return 5 + 0, that's 5.
3 | ret left=5 | Back at −8: the left side is worth 5.
4 | call:"gain(10)" node=10 | Now the right side.
3 | call:"gain(7)" node=7 | First its left child.
3 | left=0 | There's no left child: 0.
4 | right=0 | There's no right child: 0.
5 | ^best=7 | 7 + 0 + 0 is 7. That's a new best.
6 | | Return 7.
3 | ret left=7 | Back at 10: the left side is worth 7.
4 | call:"gain(4)" node=4 | Now its right child.
3 | left=0 | There's no left child: 0.
4 | right=0 | There's no right child: 0.
5 | | 4 + 0 + 0 is 4. That's less than 7, so best stays.
6 | | Return 4.
4 | ret right=4 | Back at 10: the right side is worth 4.
5 | ^best=21 | 10 + 7 + 4 is 21. That's a new best.
6 | | Return 10 + max(7, 4), that's 17.
4 | ret right=17 | Back at −8: the right side is worth 17.
5 | | −8 + 5 + 17 is 14. That's less than 21, so best stays.
6 | | Return −8 + 17, that's 9.
1 | ret | The answer is best: 21.
```

### Why does it work?

Every path has exactly one highest node. When we're at this node, we compute the best path that turns there. We do this at **every** node, so no path is forgotten. The biggest result is kept in `best`.

And why are `left` and `right` right? A way down from a child either stops there, or goes on to one side. `value + max(left, right)` covers all of this: if both sides are negative, both are 0, and the way stops at the node itself.

### Time and space

Let n be the number of nodes, and h the height of the tree.

**Time: O(n).** Every node is visited once, with a few additions and comparisons.

**Space: O(h)** for the waiting calls: O(log n) for a well-filled tree, O(n) for a chain.

## Edge cases

### Only negative values: [-3, -5]

| Node | left | right | Path | best | Returns |
| --- | --- | --- | --- | --- | --- |
| -5 | 0 | 0 | -5 | -5 | -5 |
| -3 | 0 | 0 | -3 | **-3** | -3 |

The result is **-3**. That works because `best` starts below every sum.

### A negative node in the middle

```diagram
title: root = [10, -3, null, 20]
tree: 10, -3, null, 20 | hit: 0, 1, 3 | path: 0-1, 1-3 | note: 3=20, 1=17
text: The −3 is worth it, because it connects 10 and 20. The sum is 10 − 3 + 20 = **27**.
```

So a negative **node** may be in the best path. Only a side with a negative **sum** is left out.

### One node: [4]

The path is the node itself. The result is **4**.

## Common mistakes

> [!MISTAKE]
> **Returning value + left + right to the parent.** Then three lines would meet at this node. That isn't a path.

> [!MISTAKE]
> **Starting with `best = 0`.** For a tree with only negative values, you would get 0. But an empty path isn't allowed.

> [!MISTAKE]
> **Forgetting `max(0, …)`.** Then a bad side pulls the sum down, although you could leave it out.

> [!MISTAKE]
> **Returning the result of the first call.** It's the best way down from the root (9 in our example), and not the best path (21).

## In an interview

### How to recognise it

- The question asks for the best or longest **path** between any two nodes of a tree.
- Then every path has a highest node. Use one function that **returns** the best way down, and a shared variable that **keeps** the best complete path.

### What to say

1. "Every path has a highest node. I compute the best path for each possible highest node."
2. "For that, I need the best way down on the left and on the right. I leave out negative ones."
3. "I return only one side to the parent, because a path can't split."
4. "best starts at the smallest number, because all the values may be negative."
5. "It takes O(n) time and O(h) space."

### Questions they may ask next

**"Can you return the path itself?"** Yes. Remember at every node which side you used (left, right or none), and remember the node where the best path turns. At the end, walk down from there on both sides.

**"What if the path must go from one leaf to another leaf?"** Then you can't leave out a side any more. If a node has two children, both sides must be used for a path that turns there. Be careful with nodes that have only one child: no path can turn there.

**"What if the sums get very big?"** Then use a 64-bit type, like `long long` in C++ or `long` in Java.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Diameter of Binary Tree | the same idea, with the number of lines |
| Longest Univalue Path | a side only counts if its values are equal |
| Maximum Subarray | also leaves out a part with a negative sum |
| Path Sum | also adds up values on the way |

## Check yourself

```quiz
What is the answer for [1, 2, 3]?
- 5
+ 6
- 4
> The path 2 → 1 → 3 turns at the root: 2 + 1 + 3.
```

```quiz
A node has the value 4, left = 6 and right = 9. What does it return to its parent?
- 19
+ 13
- 10
> Only one side is allowed: 4 + 9.
```

```quiz
The same node: which number is compared with best?
+ 19
- 13
- 15
> The path that turns here may use both sides: 4 + 6 + 9.
```

```quiz
Why does best not start at 0?
- 0 is too big for an int
+ If all values are negative, the answer is negative, too
- It would be slower
> With 0, the program would report a sum that no path has.
```

```quiz
A child returns −7. What does its parent use for this side?
- −7
- 7
+ 0
> max(0, −7) is 0: this side is left out.
```
