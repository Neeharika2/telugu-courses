## The problem

Given the root of a binary search tree and an integer `k`, return the **kth smallest value** (1-indexed).

> [!EXAMPLE]
> **Input:** root = [3, 1, 4, null, 2], k = 1
>
> **Output:** 1
>
> **Input:** root = [3, 1, 4, null, 2], k = 3
>
> **Output:** 3
>
> The inorder order is [1, 2, 3, 4]: the 1st is 1 and the 3rd is 3.

```
        3
       / \
      1   4
       \
        2
```

## 1. Brute force: collect the inorder list, then index it

**Idea.** Inorder traversal of a BST visits values in sorted order. Collect every value into a list and return `vals[k - 1]`.

```code
--- C++
void inorder(TreeNode* node, vector<int>& vals) {
    if (!node) return;
    inorder(node->left, vals);
    vals.push_back(node->val);
    inorder(node->right, vals);
}

int kthSmallest(TreeNode* root, int k) {
    vector<int> vals;
    inorder(root, vals);
    return vals[k - 1];
}
--- Java
static void inorder(TreeNode node, List<Integer> vals) {
    if (node == null) return;
    inorder(node.left, vals);
    vals.add(node.val);
    inorder(node.right, vals);
}

static int kthSmallest(TreeNode root, int k) {
    List<Integer> vals = new ArrayList<>();
    inorder(root, vals);
    return vals.get(k - 1);
}
--- Python
def kth_smallest(root, k: int) -> int:
    vals = []

    def inorder(node):
        if node is None:
            return
        inorder(node.left)
        vals.append(node.val)
        inorder(node.right)

    inorder(root)
    return vals[k - 1]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Visits every node. |
| Space | **O(n)** | Stores all values (plus recursion). |

## 2. Optimal: stop the inorder walk at the kth node

**Idea.** We don't need the whole list. Walk inorder **one node at a time** using an explicit stack, decrement `k` each time a node is visited, and return as soon as `k` reaches 0.

1. Push all left descendants of `cur`.
2. Pop the top: that is the next smallest value. Decrement `k`; if it is 0, return this value.
3. Move `cur` to the popped node's right child and repeat.

This uses O(h) stack space and stops after visiting k nodes: **O(h + k)** time.

### Dry run

```trace
title: kthSmallest on [3, 1, 4, null, 2], k = 2
lang: cpp
stack<TreeNode*> st;
TreeNode* cur = root;
while (cur || !st.empty()) {
    while (cur) {
        st.push(cur);
        cur = cur->left;
    }
    cur = st.top();
    st.pop();
    if (--k == 0) return cur->val;
    cur = cur->right;
}
return -1;
===
1 | st=[] root=3 k=2 | Start at the root; we want the 2nd smallest.
2 | cur=3 |
3 | | cur is not null.
4 | | Go as far left as possible.
5 | st=[3] | Push 3 on the way down.
6 | cur=1 |
4 | | 1 is not null too.
5 | st=[3,1] |
6 | cur=null | 1 has no left child.
3 | | Inner loop is done; the top of the stack is the smallest unvisited node.
8 | cur=1 |
9 | st=[3] | Pop 1.
10 | k=1 | --k: 2 becomes 1. Not the answer yet.
11 | cur=2 | Visit 1's right subtree next.
3 | | Outer loop continues with cur = 2.
4 | | 2 is not null: push it.
5 | st=[3,2] |
6 | cur=null |
8 | cur=2 |
9 | st=[3] |
10 | k=0 | --k: 1 becomes 0. This is the 2nd node visited: return 2.
```

```code
--- C++
int kthSmallest(TreeNode* root, int k) {
    stack<TreeNode*> st;
    TreeNode* cur = root;
    while (cur || !st.empty()) {
        while (cur) {
            st.push(cur);
            cur = cur->left;
        }
        cur = st.top();
        st.pop();
        if (--k == 0) return cur->val;
        cur = cur->right;
    }
    return -1;
}
--- Java
static int kthSmallest(TreeNode root, int k) {
    Deque<TreeNode> st = new ArrayDeque<>();
    TreeNode cur = root;
    while (cur != null || !st.isEmpty()) {
        while (cur != null) {
            st.push(cur);
            cur = cur.left;
        }
        cur = st.pop();
        if (--k == 0) return cur.val;
        cur = cur.right;
    }
    return -1;
}
--- Python
def kth_smallest(root, k: int) -> int:
    st = []
    cur = root
    while cur or st:
        while cur:
            st.append(cur)
            cur = cur.left
        cur = st.pop()
        k -= 1
        if k == 0:
            return cur.val
        cur = cur.right
    return -1
```

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Collect the whole inorder list | O(n) | O(n) | Simple, fine if k is close to n or the tree is small. |
| **Iterative inorder, stop early** | **O(h + k)** | **O(h)** | The expected answer; great when k is small. |

## Important points

> [!IMPORTANT]
> The traversal must be **inorder** (left → node → right). Preorder and postorder do not visit a BST in sorted order.

> [!TIP]
> The recursive version is also fine: recurse left, increment a counter when visiting a node, return when the counter equals k, then recurse right. The iterative one makes the "stop early" behavior obvious.

> [!INTERVIEW]
> Follow-up: "what if the BST is modified often and you need many kthSmallest queries?" Store the **size of each subtree** in its node. Then walk down: compare k with the left subtree size to decide whether to go left, stop at the node, or subtract and go right — O(h) per query.

## Common mistakes

> [!MISTAKE]
> Off-by-one with k. This problem is **1-indexed**: the smallest node is k = 1, so decrement before testing for 0 (`--k == 0` in C++/Java).

> [!MISTAKE]
> Returning the node instead of `node.val`. The function's return type is the value.

> [!MISTAKE]
> Forgetting to move to the right child after visiting a node. Without `cur = cur->right`, the traversal stops at the smallest node.

## Check yourself

```quiz
In the tree [5, 3, 6, 2, 4, null, null, 1], what is the 3rd smallest value?
+ 3
- 4
- 2
- 5
> The inorder order is 1, 2, 3, 4, 5, 6. The 3rd value is 3.
```

```quiz
What is the time complexity of the iterative early-stop solution for a tall BST and small k?
+ O(h + k)
- O(n log n)
- O(n²)
- O(1)
> It pushes at most h nodes to reach the smallest, then visits k nodes (popping and possibly pushing along the way), so O(h + k).
```
