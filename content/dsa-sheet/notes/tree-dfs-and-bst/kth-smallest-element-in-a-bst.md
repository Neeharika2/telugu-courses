## Understand the problem

You get a **binary search tree** (a sorted tree, explained below) and a number `k`. Imagine all its values in a row, from small to big. Which one is in place `k`?

We count from 1: for k = 1 it's the smallest value, for k = 2 the second smallest, and so on.

**Input:** `root`, the top node of a binary search tree, and a number `k`. `k` is at least 1 and at most the number of nodes.

**Output:** the k-th smallest value.

### Example 1

```diagram
title: root = [8, 3, 12, 1, 6, 10], k = 3
tree: 8, 3, 12, 1, 6, 10 | hit: 4
arrow: all the values in a row, from small to big
array: 1, 3, 6, 8, 10, 12 | under: 1st, 2nd, 3rd, 4th, 5th, 6th | hit: 2
text: The third one is **6**.
```

### Example 2

`root = [2, 1, 3]`, `k = 1`. The values in a row are 1, 2, 3. The output is **1**.

### Special inputs to keep in mind

- **k = 1:** the smallest value. It's the node at the far left.
- **k = the number of nodes:** the biggest value, at the far right.
- **Only one node:** then k must be 1.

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

### A binary search tree

A **binary search tree** (BST) is a binary tree that's **sorted** in a special way. For **every** node:

- **all** the values in its left subtree are smaller than its own value,
- **all** the values in its right subtree are bigger.

```diagram
title: A binary search tree
tree: 8, 3, 12, 1, 6, 10 | on: 0 | note: 1=smaller than 8, 2=bigger than 8
text: Everything on the left of 8 (3, 1 and 6) is smaller than 8. Everything on the right (12 and 10) is bigger. The same is true at 3 and at 12.
```

### Inorder: first left, then the node, then right

There are several orders in which you can visit the nodes of a tree. **Inorder** means:

1. first the whole left subtree,
2. then the node itself,
3. then the whole right subtree.

The same rule is used inside every subtree.

```diagram
title: The order in which the nodes are visited
tree: 8, 3, 12, 1, 6, 10 | note: 3=1st, 1=2nd, 4=3rd, 0=4th, 5=5th, 2=6th
text: Before 8 can be visited, its whole left side must be finished. There, 1 comes before 3, and 6 comes after 3. Then it's 8's turn. Then comes the right side: 10 before 12.
```

Look at the values in this order: 1, 3, 6, 8, 10, 12. They are **sorted**!

> [!IMPORTANT]
> If you visit a binary search tree inorder, the values come out from small to big.

Why? Everything that's smaller than a node is on its left side, and it's visited **before** the node. Everything that's bigger is on the right, and it's visited **after** it.

With recursion, inorder is very short:

```code
--- C++
void inorder(TreeNode* node) {
    if (node == nullptr) return;
    inorder(node->left);          // all the smaller values
    cout << node->val << " ";     // this node
    inorder(node->right);         // all the bigger values
}
--- Java
static void inorder(TreeNode node) {
    if (node == null) return;
    inorder(node.left);                    // all the smaller values
    System.out.print(node.val + " ");      // this node
    inorder(node.right);                   // all the bigger values
}
--- Python
def inorder(node):
    if node is None:
        return
    inorder(node.left)            # all the smaller values
    print(node.val, end=" ")      # this node
    inorder(node.right)           # all the bigger values
```

### A stack, in short

A **stack** is like a pile of plates. You only work at the **top**:

```diagram
title: Push puts a value on top, pop takes the top value off
stack start: 5, 8
stack push 3: 5, 8, 3 | on: 2
stack pop: 5, 8
```

- **push(x)** puts `x` on top.
- **pop()** takes the top value off.
- **top()** looks at the top value without removing it. Java calls it `peek()`, and in Python it's `st[-1]`.
- **empty()** tells you if nothing is left.

The last value in is the first one out. Every operation takes O(1) time: one small step, however tall the pile is.

> [!IMPORTANT]
> Never read or pop an **empty** stack. Check `empty()` first.

If stacks are new to you, read [Valid Parentheses](/courses/data-structures-and-algorithms/stack-and-monotonic-stack/valid-parentheses) first. It explains them slowly.

## The solution: walk inorder, and stop at the k-th node

### The intuition

The inorder walk gives us the values from small to big. So we walk, and **count** the nodes. The k-th one is the answer. Then we can stop at once: the rest of the tree doesn't matter.

With recursion, stopping in the middle is a bit clumsy, because many calls are still waiting. So we do the walk with our **own stack**. Then a simple `return` is enough.

### What goes on the stack?

On the way down to the left, we pass nodes that we can't visit yet: their left side must come first. So we put them on the stack. They are waiting.

```diagram
title: Go to the left as far as possible
tree: 8, 3, 12, 1, 6, 10 | on: 0, 1, 3 | path: 0-1, 1-3
stack waiting: 8, 3, 1 | on: 2
text: 1 is on top. It has no left child, so nothing comes before it. 1 is the smallest value of the tree.
```

Now take the top node off and visit it. After that, it's the turn of its **right** subtree. There, we do the same again: go to the left as far as possible.

### The steps

1. Start with an empty stack and `node = root`.
2. Repeat:
   - While `node` isn't null: push it, and go to its left child.
   - Pop the top node. It's the next one in order. Subtract 1 from `k`.
   - If `k` is 0 now, return its value.
   - Go on with its right child: `node = node.right`.

### The code

```code
--- C++
#include <iostream>
#include <stack>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x, TreeNode* l = nullptr, TreeNode* r = nullptr)
        : val(x), left(l), right(r) {}
};

int kthSmallest(TreeNode* root, int k) {
    stack<TreeNode*> st;               // nodes that wait for their turn
    TreeNode* node = root;
    while (true) {
        while (node != nullptr) {      // to the left as far as possible
            st.push(node);
            node = node->left;
        }
        node = st.top();               // the next one in order
        st.pop();
        k--;
        if (k == 0) return node->val;
        node = node->right;            // then its right subtree
    }
}

int main() {
    TreeNode* root = new TreeNode(8,
        new TreeNode(3, new TreeNode(1), new TreeNode(6)),
        new TreeNode(12, new TreeNode(10)));
    cout << kthSmallest(root, 3) << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Deque;

class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int x) { val = x; }
    TreeNode(int x, TreeNode l, TreeNode r) { val = x; left = l; right = r; }
}

public class Main {
    static int kthSmallest(TreeNode root, int k) {
        Deque<TreeNode> st = new ArrayDeque<>();   // nodes that wait for their turn
        TreeNode node = root;
        while (true) {
            while (node != null) {         // to the left as far as possible
                st.push(node);
                node = node.left;
            }
            node = st.pop();               // the next one in order
            k--;
            if (k == 0) return node.val;
            node = node.right;             // then its right subtree
        }
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(8,
            new TreeNode(3, new TreeNode(1), new TreeNode(6)),
            new TreeNode(12, new TreeNode(10), null));
        System.out.println(kthSmallest(root, 3));
    }
}
--- Python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def kth_smallest(root, k):
    st = []                          # nodes that wait for their turn
    node = root
    while True:
        while node is not None:      # to the left as far as possible
            st.append(node)
            node = node.left
        node = st.pop()              # the next one in order
        k -= 1
        if k == 0:
            return node.val
        node = node.right            # then its right subtree


root = TreeNode(8,
                TreeNode(3, TreeNode(1), TreeNode(6)),
                TreeNode(12, TreeNode(10)))
print(kth_smallest(root, 3))
```

It prints `6`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `st` | the nodes we passed, but haven't visited yet | we couldn't go back up |
| the inner `while` | goes left until there's no child | smaller values would be skipped |
| `st.top()`, `pop` | takes the next node in order | – |
| `k--` | one more node is visited | – |
| `if (k == 0)` | this is the k-th one | the walk wouldn't stop |
| `node = node->right` | goes on with the bigger values below this node | 6 would never be found |

What if there's no right child? Then `node` is null. The inner loop does nothing, and the next node comes from the stack. That's the way back up.

The loop `while (true)` always ends, because `k` isn't bigger than the number of nodes.

### Dry run: root = [8, 3, 12, 1, 6, 10], k = 3

Green nodes are visited already.

```diagram
title: The stack and k
step: Go left from 8 as far as possible: push 8, 3 and 1
tree: 8, 3, 12, 1, 6, 10 | on: 0, 1, 3
stack st: 8, 3, 1 | on: 0, 1, 2
vars: k = 3
step: Pop 1. It's the 1st one. It has no right child.
tree: 8, 3, 12, 1, 6, 10 | on: 0, 1 | hit: 3 | note: 3=1st
stack st: 8, 3
vars: k = 2
step: Nothing to push. Pop 3. It's the 2nd one. Go to its right child, 6.
tree: 8, 3, 12, 1, 6, 10 | on: 0 | hit: 1, 3 | note: 3=1st, 1=2nd | at: node=4
stack st: 8
vars: k = 1
step: Push 6. It has no left child.
tree: 8, 3, 12, 1, 6, 10 | on: 0, 4 | hit: 1, 3 | note: 3=1st, 1=2nd
stack st: 8, 6 | on: 1
vars: k = 1
step: Pop 6. It's the 3rd one, and k is 0.
tree: 8, 3, 12, 1, 6, 10 | on: 0 | hit: 1, 3, 4 | note: 3=1st, 1=2nd, 4=3rd
stack st: 8
vars: k = 0 | hit: 0
text: Return **6**. The nodes 8, 10 and 12 were never visited.
```

Line by line. The stack holds nodes. Here you see their values, with the top on the right:

```trace
title: root = [8, 3, 12, 1, 6, 10], k = 3
lang: cpp
stack<TreeNode*> st;
TreeNode* node = root;
while (true) {
    while (node != nullptr) {
        st.push(node);
        node = node->left;
    }
    node = st.top();
    st.pop();
    k--;
    if (k == 0) return node->val;
    node = node->right;
}
===
1 | k=3 st=[] | Nobody is waiting.
2 | node=8 | Start at the root.
4 | | 8 isn't null.
5 | st=[8] | 8 has to wait for its left side.
6 | node=3 | Go left.
5 | st=[8,3] | 3 has to wait, too.
6 | node=1 | Go left.
5 | st=[8,3,1] | Push 1.
6 | node=null | 1 has no left child.
4 | | node is null: stop going left.
8 | node=1 | The top node is next.
9 | st=[8,3] | Take it off.
10 | k=2 | 1 was the 1st value.
11 | | k isn't 0.
12 | node=null | 1 has no right child.
4 | | node is null: nothing to push.
8 | node=3 | The next one from the stack.
9 | st=[8] | Take it off.
10 | k=1 | 3 was the 2nd value.
11 | | k isn't 0.
12 | node=6 | Go to the right child.
5 | st=[8,6] | Push 6.
6 | node=null | 6 has no left child.
8 | node=6 | The next one from the stack.
9 | st=[8] | Take it off.
10 | k=0 | 6 is the 3rd value.
11 | | k is 0: return 6.
```

### Why does it work?

The node on top of the stack has no left side that still has to be visited. So it's the smallest value that's left. We take it off, and then look at its right side. Those values are bigger than it, but smaller than the next node on the stack. So the order is always right.

### Time and space

Let h be the height of the tree.

**Time: O(h + k).** First we go down to the smallest value, at most h steps. Then we visit k nodes. If k is close to the number of nodes n, that's O(n).

**Space: O(h).** The stack only holds nodes on one way down from the root. That's O(log n) for a well-filled tree, O(n) for a chain.

## Edge cases

### A chain to the right: [1, null, 2, null, 3], k = 2

```diagram
title: Every node has only a right child
step: Push 1 and pop it at once: it's the 1st one
tree: 1, null, 2, null, 3 | hit: 0 | at: node=2 | note: 0=1st
step: Push 2 and pop it: it's the 2nd one
tree: 1, null, 2, null, 3 | hit: 0, 2 | note: 0=1st, 2=2nd
text: Return **2**.
```

### A chain to the left: [3, 2, null, 1], k = 1

All three nodes are pushed first. The top one is 1, the smallest. Return **1**.

### One node: [7], k = 1

Push 7, pop it, k = 0. Return **7**.

## Common mistakes

> [!MISTAKE]
> **Visiting the node before its left side.** That's another order (preorder), and the values aren't sorted: 8, 3, 1, 6, …

> [!MISTAKE]
> **Forgetting the right child.** After 1 and 3, the next value would be 8. The 6 would be skipped.

> [!MISTAKE]
> **Counting from 0.** k = 1 means the smallest value. First subtract 1 from `k`, then check for 0.

> [!MISTAKE]
> **Counting nodes while going down.** A node counts when it's **popped**, and not when it's pushed.

> [!MISTAKE]
> **Collecting all the values and sorting them.** It gives the right answer, but the tree is already sorted. You would visit all the nodes, even for k = 1, and sort for nothing.

## In an interview

### How to recognise it

- You have a binary **search** tree, and the question is about the **order** of its values: the smallest, the next bigger one, sorted output.
- Then think of inorder.

### What to say

1. "An inorder walk of a BST gives the values in sorted order."
2. "I do it with my own stack, so I can stop at the k-th node."
3. "It takes O(h + k) time and O(h) space."

### Questions they may ask next

**"What if the tree changes often, and you need the k-th smallest again and again?"** Store in each node how many nodes are in its left subtree. Call this number `c`. Then you can go down directly: if k = c + 1, it's this node. If k is smaller, go left. Otherwise go right, and look for number k − c − 1 there. That takes only O(h) time.

**"What about the k-th biggest value?"** Walk the other way round: first right, then the node, then left.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Binary Search Tree Iterator | the same stack, one node at a time |
| Validate Binary Search Tree | the inorder values must rise |
| Minimum Absolute Difference in BST | compares neighbours in inorder |
| Kth Largest Element in an Array | the same question, without a tree |

## Check yourself

```quiz
In which order does inorder visit [5, 2, 7]?
- 5, 2, 7
+ 2, 5, 7
- 2, 7, 5
> Left, then the node, then right.
```

```quiz
Where is the smallest value of a BST?
- At the root
+ Go left until there's no left child
- It's always a leaf
> It may still have a right child, so it isn't always a leaf.
```

```quiz
A node was just popped, and it has no right child. What comes next?
- The walk is finished
+ The next node on the stack
- The root
> node is null, so nothing is pushed. The waiting node on top is next.
```

```quiz
root = [8, 3, 12, 1, 6, 10], k = 5. What is the answer?
- 8
+ 10
- 12
> The order is 1, 3, 6, 8, 10, 12.
```

```quiz
Why do we use our own stack here?
+ We can stop as soon as the k-th node is found
- Recursion gives a wrong order
- It needs no memory
> Recursion gives the same order. But with our own stack, a simple return ends the walk.
```
