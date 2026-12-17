## Understand the problem

You get a binary tree. Find out if it's a correct **binary search tree** (BST).

A binary search tree is sorted. At every node:

- **all** the values in the left subtree are **smaller** than the node's value,
- **all** the values in the right subtree are **bigger**.

Equal values aren't allowed here.

**Input:** `root`, the top node of a tree with at least one node.

**Output:** `true` if the tree is a correct BST, otherwise `false`.

### Example 1: correct

```diagram
title: root = [8, 3, 12, 1, 6, 10]
tree: 8, 3, 12, 1, 6, 10
text: Left of 8 are 3, 1 and 6, all smaller than 8. Right of 8 are 12 and 10, both bigger. At 3: 1 is smaller, and 6 is bigger. At 12: 10 is smaller. The output is **true**.
```

### Example 2: the trap

```diagram
title: root = [8, 3, 12, 1, 9]
tree: 8, 3, 12, 1, 9 | on: 4, 0
text: 9 is the right child of 3, and it's bigger than 3. That looks fine. But 9 is also in the **left** subtree of **8**, and 9 isn't smaller than 8. The output is **false**.
```

This example is the whole difficulty of the problem. Comparing each node only with its two children isn't enough!

### Special inputs to keep in mind

- **Only one node** is a correct BST.
- **Equal values**, like `[5, 5]`: not allowed, so `false`.
- **Very big or very small values**, up to the limits of `int`.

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

### An allowed range

"Bigger than 3 and smaller than 8" describes a **range**: the numbers between 3 and 8. We write it as **(3, 8)**. The two limits themselves don't belong to it.

If there's no limit on one side, we write ∞ ("infinity"): (8, ∞) means everything bigger than 8, and (−∞, 8) means everything smaller than 8.

In the pictures, a semicolon stands between the two limits: (3;8).

## The solution: carry the allowed range down

### The intuition

Go down from the root, and remember what each ancestor demands.

- The root may have **any** value: (−∞, ∞).
- If you go **left** from a node, all the values there must be smaller than it. So its value becomes the new **upper** limit.
- If you go **right**, its value becomes the new **lower** limit.

```diagram
title: The allowed range of every node
tree: 8, 3, 12, 1, 6, 10 | note: 0=(-∞;∞), 1=(-∞;8), 2=(8;∞), 3=(-∞;3), 4=(3;8), 5=(8;12)
text: Look at 6. We went left from 8, so it must be less than 8. Then we went right from 3, so it must be more than 3. Together: between 3 and 8.
```

Now the trap from Example 2 is easy to see:

```diagram
title: The 9 isn't allowed here
tree: 8, 3, 12, 1, 9 | on: 4 | path: 0-1, 1-4 | note: 0=(-∞;∞), 1=(-∞;8), 4=(3;8)
text: The range at this place is (3; 8). 9 is bigger than 3, but not smaller than 8. So the tree isn't a correct BST.
```

The limit from 8 isn't forgotten, although 8 isn't the direct parent of 9. That's the point of the range.

### The steps

`valid(node, low, high)`:

1. If `node` is null, return true. An empty tree breaks no rule.
2. If the value isn't between `low` and `high`, return false.
3. Check the left subtree with the range (`low`, value).
4. Check the right subtree with the range (value, `high`).
5. Return true only if both are correct.

Start with the root and the range (−∞, ∞).

### The code

```code
--- C++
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

bool valid(TreeNode* node, long long low, long long high) {
    if (node == nullptr) return true;                  // nothing breaks a rule
    if (node->val <= low || node->val >= high) return false;
    return valid(node->left, low, node->val)           // must be smaller than node
        && valid(node->right, node->val, high);        // must be bigger than node
}

bool isValidBST(TreeNode* root) {
    return valid(root, LLONG_MIN, LLONG_MAX);          // no limits at first
}

int main() {
    TreeNode* a = new TreeNode(8,
        new TreeNode(3, new TreeNode(1), new TreeNode(6)),
        new TreeNode(12, new TreeNode(10)));
    TreeNode* b = new TreeNode(8,
        new TreeNode(3, new TreeNode(1), new TreeNode(9)),
        new TreeNode(12));
    cout << boolalpha;                       // print true and false as words
    cout << isValidBST(a) << "\n";
    cout << isValidBST(b) << "\n";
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
    static boolean valid(TreeNode node, long low, long high) {
        if (node == null) return true;                     // nothing breaks a rule
        if (node.val <= low || node.val >= high) return false;
        return valid(node.left, low, node.val)             // must be smaller than node
            && valid(node.right, node.val, high);          // must be bigger than node
    }

    static boolean isValidBST(TreeNode root) {
        return valid(root, Long.MIN_VALUE, Long.MAX_VALUE);    // no limits at first
    }

    public static void main(String[] args) {
        TreeNode a = new TreeNode(8,
            new TreeNode(3, new TreeNode(1), new TreeNode(6)),
            new TreeNode(12, new TreeNode(10), null));
        TreeNode b = new TreeNode(8,
            new TreeNode(3, new TreeNode(1), new TreeNode(9)),
            new TreeNode(12));
        System.out.println(isValidBST(a));
        System.out.println(isValidBST(b));
    }
}
--- Python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def valid(node, low, high):
    if node is None:                     # nothing breaks a rule
        return True
    if node.val <= low or node.val >= high:
        return False
    return (valid(node.left, low, node.val)          # must be smaller than node
            and valid(node.right, node.val, high))   # must be bigger than node


def is_valid_bst(root):
    return valid(root, float("-inf"), float("inf"))  # no limits at first


a = TreeNode(8,
             TreeNode(3, TreeNode(1), TreeNode(6)),
             TreeNode(12, TreeNode(10)))
b = TreeNode(8,
             TreeNode(3, TreeNode(1), TreeNode(9)),
             TreeNode(12))
print(is_valid_bst(a))
print(is_valid_bst(b))
```

It prints `true` and `false`. Python writes them as `True` and `False`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `return true` for null | an empty subtree is fine | a leaf could never be correct |
| `val <= low` | too small, or equal | with `<`, equal values would be allowed |
| `val >= high` | too big, or equal | the 9 in Example 2 wouldn't be noticed |
| `valid(left, low, val)` | the upper limit becomes this value, the lower one stays | – |
| `valid(right, val, high)` | the lower limit becomes this value, the upper one stays | if you forget `high`, you forget what the ancestors demand |
| `&&` | both sides must be correct | one good side would be enough |

Why `long long` (in Java: `long`)? A node may hold the biggest possible `int`. If `high` were the same number, this node would wrongly be called "too big". The bigger type has room for limits outside of all `int` values. Python can use real infinity.

### Dry run: root = [8, 3, 12, 1, 9]

The range of each visited node is written below it.

```diagram
title: The trap is found
step: 8 may have any value. It's fine. Go left, with the range (−∞, 8).
tree: 8, 3, 12, 1, 9 | on: 0 | note: 0=(-∞;∞)
stack calls: 8 | on: 0
step: 3 is smaller than 8. It's fine. Go left, with the range (−∞, 3).
tree: 8, 3, 12, 1, 9 | on: 1 | hit: 0 | note: 1=(-∞;8)
stack calls: 8, 3 | on: 1
step: 1 is smaller than 3. It's fine. It has no children, so it returns true.
tree: 8, 3, 12, 1, 9 | on: 3 | hit: 0, 1 | note: 3=(-∞;3)
stack calls: 8, 3, 1 | on: 2
step: Back at 3. Go right, with the range (3, 8). But 9 isn't smaller than 8!
tree: 8, 3, 12, 1, 9 | on: 4 | hit: 0, 1, 3 | note: 4=(3;8)
stack calls: 8, 3, 9 | on: 2
text: Return false. The false is passed up to the root. Because of `&&`, the 12 isn't looked at any more.
```

Line by line:

```trace
title: root = [8, 3, 12, 1, 9]
lang: cpp
frame: valid(8)
bool valid(TreeNode* node, long long low, long long high) {
    if (node == nullptr) return true;
    if (node->val <= low || node->val >= high) return false;
    return valid(node->left, low, node->val)
        && valid(node->right, node->val, high);
}
===
1 | node=8 low=-∞ high=∞ | Start at the root, without limits.
2 | | It isn't null.
3 | | 8 is between −∞ and ∞.
4 | call:"valid(3)" node=3 low=-∞ high=8 | Go left. The upper limit is 8 now.
2 | | It isn't null.
3 | | 3 is between −∞ and 8.
4 | call:"valid(1)" node=1 low=-∞ high=3 | Go left again. The upper limit is 3 now.
2 | | It isn't null.
3 | | 1 is between −∞ and 3.
5 | | Both children are null, so both parts are true. Return true.
4 | ret left=true | Back at 3: the left side is fine.
5 | call:"valid(9)" node=9 low=3 high=8 | Go right. The lower limit is 3. The upper limit 8 is still there.
2 | | It isn't null.
3 | | 9 ≥ 8: that's not allowed. Return false.
5 | ret right=false | Back at 3: the right side isn't fine. Return false.
4 | ret left=false | Back at 8: the left side isn't fine.
5 | | The right side isn't checked any more. Return false.
```

### Dry run of the correct tree: [8, 3, 12, 1, 6, 10]

| Node | Range | Inside? |
| --- | --- | --- |
| 8 | (−∞, ∞) | yes |
| 3 | (−∞, 8) | yes |
| 1 | (−∞, 3) | yes |
| 6 | (3, 8) | yes |
| 12 | (8, ∞) | yes |
| 10 | (8, 12) | yes |

All the nodes are inside their ranges, so the answer is **true**.

### Why does it work?

A value must be smaller than **every** ancestor where we went left, and bigger than **every** ancestor where we went right. Each step down makes the range smaller, so `high` is always the smallest of the upper limits, and `low` is the biggest of the lower limits. If a value fits between these two, it fits all the ancestors.

### Time and space

Let n be the number of nodes, and h the height of the tree.

**Time: O(n).** Every node is visited at most once, with two comparisons.

**Space: O(h)** for the waiting calls: O(log n) for a well-filled tree, O(n) for a chain.

## Another way to see it: read the tree in order

Visit a BST like this: first the whole left subtree, then the node, and then the whole right subtree. This is called **inorder**. Then the values come out **sorted**.

```diagram
title: Reading both trees in order
array correct tree: 1, 3, 6, 8, 10, 12
array the trap: 1, 3, 9, 8, 12 | on: 2, 3
text: In the second one, 8 comes after 9. The values don't rise, so the tree isn't a correct BST.
```

So you can also check this: is each value bigger than the one before it? You only have to remember the last value. It takes O(n) time as well. [Kth Smallest Element in a BST](/courses/data-structures-and-algorithms/tree-dfs-and-bst/kth-smallest-element-in-a-bst) explains this order step by step.

## Edge cases

### Equal values

```diagram
title: root = [5, 5]
tree: 5, 5 | on: 1 | note: 1=(-∞;5)
text: The left child must be **smaller** than 5. 5 isn't. The answer is **false**.
```

### A chain

`[1, null, 2, null, 3]` is correct. The ranges are (−∞, ∞), (1, ∞) and (2, ∞).

### The biggest int

`[2147483647]` has only one node, so it's correct. With `INT_MAX` as the first upper limit, the check `val >= high` would wrongly say false.

## Common mistakes

> [!MISTAKE]
> **Comparing a node only with its children.** In Example 2, every parent and child fit together. But the 9 is on the wrong side of the 8.

> [!MISTAKE]
> **Forgetting one limit on the way down.** When you go right, the upper limit must stay. Pass `high` on, and not ∞.

> [!MISTAKE]
> **Allowing equal values.** Use `<=` and `>=` for "not allowed".

> [!MISTAKE]
> **Using `int` limits.** Then a node with the biggest or smallest `int` value gives a wrong answer.

## In an interview

### How to recognise it

- A rule must be true for a node and **all of its ancestors**, and not only its parent.
- So carry the information **down** as a parameter. (In the height problems, the information came **up** as a return value.)

### What to say

1. "It isn't enough to compare a node with its children. All the values in the left subtree must be smaller."
2. "So I pass down the allowed range. Going left changes the upper limit, going right the lower one."
3. "I use 64-bit limits, because a node may hold the biggest int."
4. "Every node is checked once: O(n) time, O(h) space."

### Questions they may ask next

**"Do you know another way?"** Yes: read the tree inorder, and check that the values always rise.

**"What if equal values are allowed on the right side?"** Then change only one comparison: going right, a value may be equal to the lower limit. So use `val < low` instead of `val <= low`.

**"Two nodes of a BST were swapped by mistake. How do you find them?"** Read the tree inorder. The places where the values fall show you the two nodes. That's the problem Recover Binary Search Tree.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Kth Smallest Element in a BST | uses the sorted order of a BST |
| Recover Binary Search Tree | finds the two nodes that break the rule |
| Search in a Binary Search Tree | uses the rule to find a value quickly |
| Count Good Nodes in Binary Tree | also carries a limit down from the ancestors |

## Check yourself

```quiz
You go left from 20, and then right from 7. What is the allowed range?
- (20, 7)
+ (7, 20)
- (7, ∞)
> Left of 20 means smaller than 20. Right of 7 means bigger than 7.
```

```quiz
Is [10, 5, 15, null, null, 6, 20] a correct BST?
- Yes
+ No
> 6 is in the right subtree of 10, but it's smaller than 10. Its range is (10, 15).
```

```quiz
When you go to the right child, which limit changes?
+ The lower one
- The upper one
- Both
> All the values on the right must be bigger than this node.
```

```quiz
What does the function return for an empty subtree?
+ true
- false
- The range
> An empty tree breaks no rule.
```

```quiz
In which order do the values come out, if you read a correct BST inorder?
- From big to small
+ From small to big
- Level by level
> Left first (all smaller), then the node, then right (all bigger).
```
