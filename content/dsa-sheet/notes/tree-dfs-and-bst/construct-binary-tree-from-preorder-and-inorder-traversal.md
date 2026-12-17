## The problem

Given two integer arrays `preorder` and `inorder` of a binary tree with **unique** values, reconstruct and return the tree.

> [!EXAMPLE]
> **Input:** preorder = [3, 9, 20, 15, 7], inorder = [9, 3, 15, 20, 7]
>
> **Output:** [3, 9, 20, null, null, 15, 7]

```
        3
       / \
      9  20
        /  \
       15   7
```

## How to think about it

Two facts do all the work:

1. **Preorder** visits the root **first**. So the next unused preorder value is always the root of the current subtree.
2. **Inorder** visits everything left of the root, then the root, then everything right. Finding the root's position in `inorder` tells you **how many nodes** belong to the left subtree and which values they are.

So the algorithm is:

1. Take the next value from `preorder` as the root.
2. Find that value's index `mid` in `inorder` (within the current range).
3. Build the **left** subtree from the part of `inorder` before `mid`.
4. Build the **right** subtree from the part after `mid`.

The next `mid - l` preorder values belong to the left subtree; the rest belong to the right. A global `idx` pointer over `preorder` handles that automatically because the left call consumes exactly its nodes before the right call runs.

## 1. Brute force: search for the root in inorder each time

**Idea.** Implement the steps directly. To find `mid`, scan the current inorder range until you see the root value. The recursion is correct, but those scans cost O(n) each.

```code
--- C++
TreeNode* build(vector<int>& pre, vector<int>& in, int pl, int pr, int il, int ir) {
    if (pl > pr) return nullptr;
    TreeNode* root = new TreeNode(pre[pl]);
    int mid = il;
    while (in[mid] != root->val) mid++;
    int leftSize = mid - il;
    root->left = build(pre, in, pl + 1, pl + leftSize, il, mid - 1);
    root->right = build(pre, in, pl + leftSize + 1, pr, mid + 1, ir);
    return root;
}

TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {
    return build(preorder, inorder, 0, preorder.size() - 1, 0, inorder.size() - 1);
}
--- Java
static TreeNode build(int[] pre, int[] in, int pl, int pr, int il, int ir) {
    if (pl > pr) return null;
    TreeNode root = new TreeNode(pre[pl]);
    int mid = il;
    while (in[mid] != root.val) mid++;
    int leftSize = mid - il;
    root.left = build(pre, in, pl + 1, pl + leftSize, il, mid - 1);
    root.right = build(pre, in, pl + leftSize + 1, pr, mid + 1, ir);
    return root;
}

static TreeNode buildTree(int[] preorder, int[] inorder) {
    return build(preorder, inorder, 0, preorder.length - 1, 0, inorder.length - 1);
}
--- Python
def build_tree(preorder: list[int], inorder: list[int]):
    pre_pos = 0

    def build(il: int, ir: int):
        nonlocal pre_pos
        if il > ir:
            return None
        root = TreeNode(preorder[pre_pos])
        pre_pos += 1
        mid = il
        while inorder[mid] != root.val:
            mid += 1
        root.left = build(il, mid - 1)
        root.right = build(mid + 1, ir)
        return root

    return build(0, len(inorder) - 1)
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | A skewed tree searches almost the whole inorder range at every node. |
| Space | **O(h)** | Recursion stack. |

## 2. Optimal: precompute each value's inorder index

**Idea.** The linear search is the only slow part. Build a hash map `pos: value -> index in inorder` once. Then `mid = pos[rootVal]` is O(1), and every node is processed once.

Use a single `idx` into `preorder` and build the current subtree from the inorder range `[l, r]`.

### Dry run

```trace
title: preorder = [3, 9, 20], inorder = [9, 3, 20] (a smaller example)
lang: cpp
unordered_map<int, int> pos;
int idx = 0;
TreeNode* build(int l, int r) {
    if (l > r) return nullptr;
    int rootVal = preorder[idx++];
    TreeNode* root = new TreeNode(rootVal);
    int mid = pos[rootVal];
    root->left = build(l, mid - 1);
    root->right = build(mid + 1, r);
    return root;
}
===
1 | preorder=[3,9,20] inorder=[9,3,20] idx=0 | pos maps each value to its inorder index: 9→0, 3→1, 20→2.
1 | pos={9:0,3:1,20:2} |
3 | l=0 r=2 idx=0 | Build the whole inorder range.
4 | | 0 <= 2: the range is not empty.
5 | rootVal=3 idx=1 | The first preorder value is the root.
6 | node=3 |
7 | mid=1 | 3 is at inorder index 1; left has 1 node, right has 1 node.
8 | l=0 r=0 | Build the left range [9] first.
4 | | 0 <= 0.
5 | rootVal=9 idx=2 |
6 | node=9 |
7 | mid=0 | 9 is at index 0 inside [0..0].
8 | l=0 r=-1 | 9's left range is empty.
4 | | l > r: return null for the left child.
9 | l=1 r=0 | 9's right range is empty too.
4 | | l > r: null for the right child.
10 | | Node 9 is built with two null children. Return it to the call for 3.
9 | l=2 r=2 | Back at 3: build the right range [20].
4 | | 2 <= 2.
5 | rootVal=20 idx=3 |
6 | node=20 |
7 | mid=2 |
8 | l=2 r=1 | 20's left range is empty.
4 | | null.
9 | l=3 r=2 | 20's right range is empty.
4 | | null.
10 | | Node 20 is built with two null children.
10 | | Node 3 is built with left 9 and right 20. Return the root.
```

```code
--- C++
unordered_map<int, int> pos;
int idx = 0;

TreeNode* build(int l, int r) {
    if (l > r) return nullptr;
    int rootVal = preorder[idx++];
    TreeNode* root = new TreeNode(rootVal);
    int mid = pos[rootVal];
    root->left = build(l, mid - 1);
    root->right = build(mid + 1, r);
    return root;
}

TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {
    for (int i = 0; i < (int)inorder.size(); i++) pos[inorder[i]] = i;
    idx = 0;
    return build(0, inorder.size() - 1);
}
--- Java
private Map<Integer, Integer> pos;
private int idx;
private int[] pre;

TreeNode build(int l, int r) {
    if (l > r) return null;
    int rootVal = pre[idx++];
    TreeNode root = new TreeNode(rootVal);
    int mid = pos.get(rootVal);
    root.left = build(l, mid - 1);
    root.right = build(mid + 1, r);
    return root;
}

TreeNode buildTree(int[] preorder, int[] inorder) {
    pre = preorder;
    idx = 0;
    pos = new HashMap<>();
    for (int i = 0; i < inorder.length; i++) pos.put(inorder[i], i);
    return build(0, inorder.length - 1);
}
--- Python
def build_tree(preorder: list[int], inorder: list[int]):
    pos = {val: i for i, val in enumerate(inorder)}
    idx = 0

    def build(l: int, r: int):
        nonlocal idx
        if l > r:
            return None
        root_val = preorder[idx]
        idx += 1
        root = TreeNode(root_val)
        mid = pos[root_val]
        root.left = build(l, mid - 1)
        root.right = build(mid + 1, r)
        return root

    return build(0, len(inorder) - 1)
```

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Linear search for each root | O(n²) | O(h) | Easy to write; fine for tiny inputs. |
| **Hash map of inorder positions** | **O(n)** | **O(n)** | The expected answer. |

## Important points

> [!IMPORTANT]
> Values are assumed **unique**, which is what lets a value map to exactly one inorder position. If duplicates were allowed, the split would be ambiguous and the problem would need more information.

> [!TIP]
> Taking from the front of `preorder` (a queue) or keeping a global `idx` both work. With `idx`, remember that the left subtree's recursion consumes its own preorder values before the right subtree starts.

> [!INTERVIEW]
> Follow-up: reconstruct from **inorder and postorder** (LC 106). The idea is the same, but the root comes from the **end** of postorder, so move the index from right to left.

## Common mistakes

> [!MISTAKE]
> Slicing the arrays into new lists at every call in Python or Java. It is still correct, but copying makes the complexity O(n²). Pass index ranges instead.

> [!MISTAKE]
> Forgetting the empty-range base case (`l > r`). Leaves need it to produce `null` children.

> [!MISTAKE]
> Using a preorder index for the right subtree without skipping the left subtree's size. If you pass explicit ranges, the right subtree starts at `pl + leftSize + 1`; if you use a single advancing `idx`, let the left recursion advance it naturally.

> [!MISTAKE]
> Swapping the left and right ranges. In inorder, `[l .. mid - 1]` is the left subtree and `[mid + 1 .. r]` is the right subtree.

## Check yourself

```quiz
For preorder = [1, 2] and inorder = [1, 2], what is the tree?
- 1 with a left child 2
+ 1 with a right child 2
- 2 with a left child 1
- A root 2 with children 1 and null
> Root is preorder[0] = 1. In inorder [1, 2], the root's index is 0, so the left part is empty and the right part is [2].
```

```quiz
Why does the optimal solution precompute a map from value to inorder index?
+ To find the root's position in O(1) instead of scanning the inorder range
- To avoid recursion entirely
- To check whether a value appears twice
- To find the tree's height
> The root's inorder index determines the left/right subtree sizes. A value→index map removes the O(n) linear search and makes the whole build O(n).
```
