## Understand the problem

Somebody had a binary tree and wrote down its values **twice**, in two different orders:

- `preorder`: first the node, then its left subtree, then its right subtree.
- `inorder`: first the left subtree, then the node, then its right subtree.

(Both orders are explained below.) The tree itself is lost. Build it again from the two lists.

**Input:** the two arrays `preorder` and `inorder`. They contain the same values, and all the values are different.

**Output:** the root of the tree.

### Example 1

```diagram
title: From two lists to a tree
array preorder: 7, 2, 5, 4, 9, 1
array inorder: 5, 2, 4, 7, 9, 1
arrow: build the tree
tree: 7, 2, 9, 5, 4, null, 1
text: If you walk through this tree in preorder, you get the first list. If you walk through it in inorder, you get the second one. No other tree gives these two lists.
```

### Example 2

```diagram
title: preorder = [1, 2], inorder = [2, 1]
tree: 1, 2
text: 1 comes first in preorder, so it's the root. In inorder, 2 stands before 1, so 2 is on the **left**. With inorder = [1, 2], it would be on the right.
```

### Special inputs to keep in mind

- **Only one value:** a tree with only one node.
- **Chains:** every node has only one child.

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

### Preorder and inorder

Both orders visit every node once. The only difference is **when** the node itself is visited:

| Order | 1st | 2nd | 3rd |
| --- | --- | --- | --- |
| Preorder | **the node** | left subtree | right subtree |
| Inorder | left subtree | **the node** | right subtree |

```diagram
title: The number below a node says when it's visited
text: Preorder: 7, 2, 5, 4, 9, 1
tree: 7, 2, 9, 5, 4, null, 1 | note: 0=1st, 1=2nd, 3=3rd, 4=4th, 2=5th, 6=6th
text: The node comes first, and then everything below it.
step: Inorder: 5, 2, 4, 7, 9, 1
tree: 7, 2, 9, 5, 4, null, 1 | note: 3=1st, 1=2nd, 4=3rd, 0=4th, 2=5th, 6=6th
text: The whole left side comes first, then the node, and then the whole right side.
```

### A hash map, in short

A **hash map** stores pairs: a **key** and its **value**. If you ask for a key, you get its value at once, without searching. On average, this takes O(1) time: one small step, however big the map is.

We'll use it to answer this question: "At which index does the value 4 stand in `inorder`?"

```diagram
title: where: value > index in inorder
array inorder: 5, 2, 4, 7, 9, 1
map where: 5 > 0, 2 > 1, 4 > 2, 7 > 3, 9 > 4, 1 > 5
```

## The solution: preorder names the root, inorder splits the rest

### The intuition

Each list tells us one thing.

**1. Preorder tells us the root.** It's always the **first** value, because preorder visits the node before everything else.

**2. Inorder tells us what's left and what's right.** Find the root there. Everything **before** it belongs to the left subtree. Everything **after** it belongs to the right subtree.

```diagram
title: The first cut
array preorder: 7, 2, 5, 4, 9, 1 | hit: 0 | at: root=0
array inorder: 5, 2, 4, 7, 9, 1 | hit: 3 | on: 0, 1, 2 | at: root=3 | under: left, left, left, root, right, right
text: 7 is the root. 5, 2 and 4 are in its left subtree, 9 and 1 in its right subtree.
```

Now we have two smaller problems: build a tree from 5, 2, 4, and build a tree from 9, 1. They are solved in the same way. So this is recursion.

### Which value is the next root?

Preorder is: the node, then the **whole** left subtree, then the **whole** right subtree.

```diagram
title: The blocks in preorder
array preorder: 7, 2, 5, 4, 9, 1 | hit: 0 | on: 1, 2, 3 | under: root, left, left, left, right, right
text: After 7 comes the root of the left subtree, 2. And when the left subtree is complete, the root of the right subtree comes next: 9.
```

So if we always build **the left subtree first**, we can simply read `preorder` from left to right. A variable `next` points to the value that's used next. Every new node moves it one step further.

### A part of inorder

Every call builds the tree for one part of `inorder`: from index `left` to index `right`. Both ends belong to it. If `left` is bigger than `right`, the part is **empty**, and there's no node.

### The steps

First, store the index of every value of `inorder` in the map `where`. Set `next = 0`. Then call `build(0, n − 1)`.

`build(left, right)`:

1. If `left > right`, the part is empty. Return null.
2. Take `preorder[next]`, and move `next` one step. This value is the root of this part.
3. Look up its index in inorder: `mid`.
4. Build the left subtree from the part `left` to `mid − 1`.
5. Build the right subtree from the part `mid + 1` to `right`.
6. Return the node.

### The code

The function `show` is only there to look at the result. For every node with children, it prints the node and its children. A dash means "no child".

```code
--- C++
#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x, TreeNode* l = nullptr, TreeNode* r = nullptr)
        : val(x), left(l), right(r) {}
};

TreeNode* build(vector<int>& preorder, int& next, unordered_map<int, int>& where,
                int left, int right) {
    if (left > right) return nullptr;              // an empty part
    int value = preorder[next];                    // the root of this part
    next++;
    TreeNode* node = new TreeNode(value);
    int mid = where[value];                        // its place in inorder
    node->left = build(preorder, next, where, left, mid - 1);     // left first!
    node->right = build(preorder, next, where, mid + 1, right);
    return node;
}

TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {
    unordered_map<int, int> where;
    int n = inorder.size();
    for (int i = 0; i < n; i++) where[inorder[i]] = i;
    int next = 0;                                  // the next unused value
    return build(preorder, next, where, 0, n - 1);
}

void show(TreeNode* node) {
    if (node == nullptr) return;
    if (node->left == nullptr && node->right == nullptr) return;   // a leaf
    cout << node->val << ": ";
    if (node->left != nullptr) cout << node->left->val; else cout << "-";
    cout << " ";
    if (node->right != nullptr) cout << node->right->val; else cout << "-";
    cout << "\n";
    show(node->left);
    show(node->right);
}

int main() {
    vector<int> preorder = {7, 2, 5, 4, 9, 1};
    vector<int> inorder = {5, 2, 4, 7, 9, 1};
    show(buildTree(preorder, inorder));
    return 0;
}
--- Java
import java.util.HashMap;
import java.util.Map;

class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int x) { val = x; }
    TreeNode(int x, TreeNode l, TreeNode r) { val = x; left = l; right = r; }
}

public class Main {
    static int[] pre;                                  // the preorder list
    static int next;                                   // the next unused value
    static Map<Integer, Integer> where;                // value -> index in inorder

    static TreeNode build(int left, int right) {
        if (left > right) return null;                 // an empty part
        int value = pre[next];                         // the root of this part
        next++;
        TreeNode node = new TreeNode(value);
        int mid = where.get(value);                    // its place in inorder
        node.left = build(left, mid - 1);              // left first!
        node.right = build(mid + 1, right);
        return node;
    }

    static TreeNode buildTree(int[] preorder, int[] inorder) {
        pre = preorder;
        next = 0;
        where = new HashMap<>();
        for (int i = 0; i < inorder.length; i++) where.put(inorder[i], i);
        return build(0, inorder.length - 1);
    }

    static void show(TreeNode node) {
        if (node == null) return;
        if (node.left == null && node.right == null) return;           // a leaf
        String l = node.left != null ? "" + node.left.val : "-";
        String r = node.right != null ? "" + node.right.val : "-";
        System.out.println(node.val + ": " + l + " " + r);
        show(node.left);
        show(node.right);
    }

    public static void main(String[] args) {
        int[] preorder = {7, 2, 5, 4, 9, 1};
        int[] inorder = {5, 2, 4, 7, 9, 1};
        show(buildTree(preorder, inorder));
    }
}
--- Python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def build_tree(preorder, inorder):
    where = {}                               # value -> index in inorder
    for i, value in enumerate(inorder):
        where[value] = i
    next_index = 0                           # the next unused value

    def build(left, right):
        nonlocal next_index                  # use the variable from outside
        if left > right:                     # an empty part
            return None
        value = preorder[next_index]         # the root of this part
        next_index += 1
        node = TreeNode(value)
        mid = where[value]                   # its place in inorder
        node.left = build(left, mid - 1)     # left first!
        node.right = build(mid + 1, right)
        return node

    return build(0, len(inorder) - 1)


def show(node):
    if node is None or (node.left is None and node.right is None):
        return
    l = node.left.val if node.left else "-"
    r = node.right.val if node.right else "-"
    print(f"{node.val}: {l} {r}")
    show(node.left)
    show(node.right)


preorder = [7, 2, 5, 4, 9, 1]
inorder = [5, 2, 4, 7, 9, 1]
show(build_tree(preorder, inorder))
```

It prints:

```text
7: 2 9
2: 5 4
9: - 1
```

Read it like this: 7 has the children 2 and 9. 2 has the children 5 and 4. 9 has no left child, and its right child is 1.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `where` | knows the index of every value in inorder | we would have to search each time |
| `left > right` | the part is empty: no node | the calls would never stop |
| `preorder[next]` | the root of this part | – |
| `next++` | the value is used now | every node would get the same value |
| `mid` | cuts the part into left and right | – |
| `mid - 1`, `mid + 1` | leaves out the root itself | the root would be built again and again |
| left before right | preorder has the left subtree first | the values would land in the wrong places |

All the calls must share **one** `next`. In C++, the `&` in `int& next` does that: the function works on the original variable, not on a copy. In Java, `next` stands outside of the functions. In Python, `nonlocal` says: "Use the variable of the function around me."

### Dry run: preorder = [7, 2, 5, 4, 9, 1], inorder = [5, 2, 4, 7, 9, 1]

In every step, the part of `inorder` that the call works on is bright.

```diagram
title: One node after the other
step: build(0, 5): the root is 7. In inorder, it's at index 3.
array preorder: 7, 2, 5, 4, 9, 1 | hit: 0 | at: next=0
array inorder: 5, 2, 4, 7, 9, 1 | hit: 3 | at: left=0 mid=3 right=5
tree: 7 | hit: 0
step: build(0, 2), the left part of 7: the root is 2, at index 1.
array preorder: 7, 2, 5, 4, 9, 1 | hit: 1 | at: next=1 | off: 0
array inorder: 5, 2, 4, 7, 9, 1 | hit: 1 | at: left=0 mid=1 right=2 | off: 3, 4, 5
tree: 7, 2 | hit: 1
step: build(0, 0), the left part of 2: the root is 5. Nothing is left over, so it's a leaf.
array preorder: 7, 2, 5, 4, 9, 1 | hit: 2 | at: next=2 | off: 0, 1
array inorder: 5, 2, 4, 7, 9, 1 | hit: 0 | at: mid=0 | off: 1, 2, 3, 4, 5
tree: 7, 2, null, 5 | hit: 3
step: build(2, 2), the right part of 2: the root is 4. It's a leaf.
array preorder: 7, 2, 5, 4, 9, 1 | hit: 3 | at: next=3 | off: 0, 1, 2
array inorder: 5, 2, 4, 7, 9, 1 | hit: 2 | at: mid=2 | off: 0, 1, 3, 4, 5
tree: 7, 2, null, 5, 4 | hit: 4
step: build(4, 5), the right part of 7: the root is 9. There's nothing on its left.
array preorder: 7, 2, 5, 4, 9, 1 | hit: 4 | at: next=4 | off: 0, 1, 2, 3
array inorder: 5, 2, 4, 7, 9, 1 | hit: 4 | at: mid=4 right=5 | off: 0, 1, 2, 3
tree: 7, 2, 9, 5, 4 | hit: 2
step: build(5, 5), the right part of 9: the root is 1. It's a leaf.
array preorder: 7, 2, 5, 4, 9, 1 | hit: 5 | at: next=5 | off: 0, 1, 2, 3, 4
array inorder: 5, 2, 4, 7, 9, 1 | hit: 5 | at: mid=5 | off: 0, 1, 2, 3, 4
tree: 7, 2, 9, 5, 4, null, 1 | hit: 6
text: All the values are used. The tree is complete.
```

The same as a table. "Empty" means that the call returns null:

| Call | Root | mid | Left part | Right part |
| --- | --- | --- | --- | --- |
| build(0, 5) | 7 | 3 | 0 to 2 | 4 to 5 |
| build(0, 2) | 2 | 1 | 0 to 0 | 2 to 2 |
| build(0, 0) | 5 | 0 | empty | empty |
| build(2, 2) | 4 | 2 | empty | empty |
| build(4, 5) | 9 | 4 | empty | 5 to 5 |
| build(5, 5) | 1 | 5 | empty | empty |

### Line by line, with a small tree

Here is every single line for preorder = [2, 5, 4] and inorder = [5, 2, 4]. To keep it short, only `left` and `right` are written in the calls. `next` belongs to all of them.

```trace
title: preorder = [2, 5, 4], inorder = [5, 2, 4]
lang: cpp
frame: shared
TreeNode* build(int left, int right) {
    if (left > right) return nullptr;
    int value = preorder[next];
    next++;
    TreeNode* node = new TreeNode(value);
    int mid = where[value];
    node->left = build(left, mid - 1);
    node->right = build(mid + 1, right);
    return node;
}
===
1 | preorder=[2,5,4] inorder=[5,2,4] next=0 | These are shared by all the calls. The map says: 5 is at index 0, 2 at index 1, and 4 at index 2.
1 | call:"build(0,2)" left=0 right=2 | Build the tree from the whole list.
2 | | The part isn't empty.
3 | value=2 | preorder[0] is 2. That's the root.
4 | ^next=1 | 2 is used.
5 | node=2 | Create the node.
6 | mid=1 | 2 is at index 1 in inorder.
7 | call:"build(0,0)" left=0 right=0 | The left part goes from 0 to 0.
2 | | It isn't empty.
3 | value=5 | preorder[1] is 5.
4 | ^next=2 | 5 is used.
5 | node=5 | Create the node.
6 | mid=0 | 5 is at index 0.
7 | | build(0, -1) is empty: the left child is null.
8 | | build(1, 0) is empty: the right child is null.
9 | | Return the node 5.
7 | ret node.left=5 | Back at 2: its left child is 5.
8 | call:"build(2,2)" left=2 right=2 | The right part goes from 2 to 2.
2 | | It isn't empty.
3 | value=4 | preorder[2] is 4.
4 | ^next=3 | 4 is used. All the values are used now.
5 | node=4 | Create the node.
6 | mid=2 | 4 is at index 2.
7 | | build(2, 1) is empty: the left child is null.
8 | | build(3, 2) is empty: the right child is null.
9 | | Return the node 4.
8 | ret node.right=4 | Back at 2: its right child is 4.
9 | | Return the node 2. It's the root of the finished tree.
```

### Why does it work?

Look at any call. Its part of `inorder` contains exactly the values of one subtree. `next` points to the first value of this subtree in `preorder`, and that's its root.

The left call uses up exactly the values of the left subtree, one for every node. So afterwards, `next` points to the first value of the right subtree. That's why the order of the two calls matters.

All the values are different, so there's only one place for the cut. That's why there's only one possible tree.

### Time and space

Let n be the number of nodes.

**Time: O(n).** Filling the map takes n steps. Then every node is created once, and its index is looked up in O(1) on average.

Without the map, we would search `inorder` for every root. In a chain, that's up to n + (n − 1) + … + 1 steps, which is O(n²).

**Space: O(n)** for the map. The waiting calls take O(h), where h is the height of the tree. The new tree itself has n nodes, too.

## Edge cases

### Only one value: [3] and [3]

3 is the root. Both parts are empty. The tree is only the node 3.

### A chain to the left

```diagram
title: preorder = [3, 2, 1], inorder = [1, 2, 3]
array inorder: 1, 2, 3 | hit: 2 | on: 0, 1 | under: left, left, root
tree: 3, 2, null, 1
text: Every root stands at the end of its part. So the right part is always empty.
```

### A chain to the right

```diagram
title: preorder = [1, 2, 3], inorder = [1, 2, 3]
array inorder: 1, 2, 3 | hit: 0 | on: 1, 2 | under: root, right, right
tree: 1, null, 2, null, 3
text: Both lists are the same. Every root stands at the start of its part, so the left part is always empty.
```

## Common mistakes

> [!MISTAKE]
> **Building the right subtree first.** Then the right subtree gets the values of the left one. In preorder, the left subtree comes first.

> [!MISTAKE]
> **Giving every call its own copy of `next`.** Then the right call doesn't know how many values the left call has used. The variable must be shared.

> [!MISTAKE]
> **Leaving the root in one of the parts.** The parts end at `mid - 1` and start at `mid + 1`. Otherwise the calls never end.

> [!MISTAKE]
> **Searching the root with a loop.** It's correct, but slow: O(n²) for a chain. The map makes it O(n).

> [!MISTAKE]
> **Copying parts of the arrays for each call.** That's also correct, but every copy costs time and memory. Two indices are enough.

## In an interview

### How to recognise it

- You get the result of one or two tree walks, and you need the tree back.
- Ask yourself: which list tells me the **root**, and which one tells me what's **left and right** of it?

### What to say

1. "The first value in preorder is the root."
2. "Its place in inorder splits the other values into the left and the right subtree."
3. "I store the inorder indices in a hash map, so I don't have to search."
4. "I build the left side first, because preorder lists it first."
5. "That's O(n) time and O(n) space."

### Questions they may ask next

**"What if you get inorder and postorder?"** Postorder is: left, right, node. So the root is the **last** value. Read postorder from the back, and build the **right** subtree first.

**"Is preorder alone enough?"** No. [1, 2] could be a 1 with a left child 2, or with a right child 2. For a binary search tree it's enough, because the sorted values are the inorder list.

**"What if values can repeat?"** Then there can be several places for the cut, and more than one possible tree. So the lists aren't enough.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Construct Binary Tree from Inorder and Postorder | the same, read from the back |
| Construct BST from Preorder | the sorted order replaces the inorder list |
| Serialize and Deserialize Binary Tree | also builds a tree from a list |
| Convert Sorted Array to BST | also cuts a list at the root |

## Check yourself

```quiz
Which value is always the root?
+ The first one in preorder
- The first one in inorder
- The middle one in inorder
> Preorder visits the node before its subtrees.
```

```quiz
preorder = [4, 1, 8], inorder = [1, 4, 8]. Where does the 8 belong?
- Left child of 4
+ Right child of 4
- Right child of 1
> In inorder, 8 stands after the root 4. So it's on the right side.
```

```quiz
The root stands at index 5 of the part from 2 to 9. Which part belongs to the left subtree?
+ 2 to 4
- 2 to 5
- 6 to 9
> Everything before the root, without the root itself.
```

```quiz
Why is the left subtree built first?
- It's always smaller
+ Its values come first in preorder
- It makes no difference
> `next` reads preorder from left to right: first the node, then the left subtree, then the right one.
```

```quiz
What does the hash map save us?
- The recursion
- Building the nodes
+ Searching for the root in inorder
> It gives us the index in O(1) on average.
```
