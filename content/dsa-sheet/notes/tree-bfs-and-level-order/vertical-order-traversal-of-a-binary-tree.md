## The problem

Return the nodes of a binary tree grouped by **column**, from left to right. Within each column use increasing row. When two nodes share both coordinates, put the smaller value first.

> [!EXAMPLE]
> **Input:** root = [1, 2, 3, 4, 6, 5, 7]
>
> **Output:** [[4], [2], [1, 5, 6], [3], [7]]
>
> BFS reaches 6 before 5. They share the same position, so 5 comes first in the answer.

## How to think about it

```
           1
         /   \
        2     3
       / \   / \
      4   6 5   7
```

A left step followed by a right step cancels out horizontally. So does right followed by left. That puts 6 and 5 under 1.

1. Start at column 0, row 0. Both children move down one row. Left subtracts one column and right adds one.
2. Use BFS to collect **(column, row, value)** triples.
3. Sort the triples in that order. Scan once, opening a new list whenever the column changes.

> [!TIP]
> Write the sorting keys in the same order as the rules. A smaller value can win a tie only after column and row match.

## Dry run

```trace
title: Group the sorted triples
lang: cpp
sort(items.begin(), items.end());
for (auto [col, row, val] : items) {
    if (ans.empty() || col != prev) ans.push_back({});
    ans.back().push_back(val);
    prev = col;
}
===
1 | middle=[1,5,6] | At row 2 in column 0, 5 moves ahead of 6.
3 | col=-2 row=2 val=4 ans=[[]] | Open the first column.
4 | ans=[[4]] | Append 4.
5 | prev=-2 | Remember the column.
4 | col=-1 row=1 val=2 ans=[[4],[2]] | New column.
5 | prev=-1 | Save -1.
4 | col=0 row=0 val=1 ans=[[4],[2],[1]] | The root starts column zero.
5 | prev=0 | Remember zero.
4 | row=2 val=5 ans=[[4],[2],[1,5]] | Same column, deeper row.
4 | val=6 ans=[[4],[2],[1,5,6]] | Same row, larger value.
4 | col=1 row=1 val=3 ans=[[4],[2],[1,5,6],[3]] | Start the next column.
5 | prev=1 | Remember one.
4 | col=2 row=2 val=7 ans=[[4],[2],[1,5,6],[3],[7]] | Final column.
```

## Code

```code
--- C++
vector<vector<int>> verticalTraversal(TreeNode* root) {
    vector<array<int, 3>> items;
    queue<tuple<TreeNode*, int, int>> q;
    if (root) q.push({root, 0, 0});
    while (!q.empty()) {
        auto [u, col, row] = q.front(); q.pop();
        items.push_back({col, row, u->val});
        if (u->left) q.push({u->left, col-1, row+1});
        if (u->right) q.push({u->right, col+1, row+1});
    }
    vector<vector<int>> ans;
    int prev = 0;
    sort(items.begin(), items.end());
    for (auto [col, row, val] : items) {
        if (ans.empty() || col != prev) ans.push_back({});
        ans.back().push_back(val);
        prev = col;
    }
    return ans;
}
--- Java
static List<List<Integer>> verticalTraversal(TreeNode root) {
    record Entry(TreeNode node, int col, int row) {}
    Queue<Entry> q = new ArrayDeque<>();
    List<int[]> items = new ArrayList<>();
    if (root != null) q.offer(new Entry(root, 0, 0));
    while (!q.isEmpty()) {
        Entry e = q.poll();
        TreeNode u = e.node();
        int c = e.col(), r = e.row();
        items.add(new int[]{c, r, u.val});
        if (u.left != null) q.offer(new Entry(u.left, c-1, r+1));
        if (u.right != null) q.offer(new Entry(u.right, c+1, r+1));
    }
    items.sort(Arrays::compare);
    List<List<Integer>> ans = new ArrayList<>();
    int prev = 0;
    for (int[] item : items) {
        if (ans.isEmpty() || item[0] != prev) ans.add(new ArrayList<>());
        ans.get(ans.size()-1).add(item[2]);
        prev = item[0];
    }
    return ans;
}
--- Python
from collections import deque

def vertical_traversal(root):
    items = []
    q = deque([(root, 0, 0)] if root else [])
    while q:
        u, col, row = q.popleft()
        items.append((col, row, u.val))
        if u.left:
            q.append((u.left, col-1, row+1))
        if u.right:
            q.append((u.right, col+1, row+1))
    ans = []
    prev = None
    for col, row, val in sorted(items):
        if col != prev:
            ans.append([])
        ans[-1].append(val)
        prev = col
    return ans
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | Sorting dominates the two linear passes. |
| Space | **O(n)** | Each node contributes one triple. |

## Important points

> [!IMPORTANT]
> Keep duplicate triples. Two distinct nodes can share coordinates and value.

> [!TIP]
> Java 16+ supports the local record. Arrays.compare compares integer arrays from left to right.

> [!NOTE]
> DFS also works if you collect and sort the same triples.

## Common mistakes

> [!MISTAKE]
> Sorting an entire column by value can put a leaf above the root.

> [!MISTAKE]
> Using BFS arrival order for ties puts 6 before 5 in the example.

> [!MISTAKE]
> Grouping by row gives ordinary level order.

## Check yourself

```quiz
Where does left, right, right from the root end up in (column, row) order?
+ (1, 3)
- (3, 1)
- (-1, 3)
- (0, 3)
> The column changes by −1 + 1 + 1 and the row increases three times.
```

```quiz
A root of 9 shares its column with 2 and 1 at row two. What is the column?
+ [9, 1, 2]
- [1, 2, 9]
- [9, 2, 1]
- [1, 9, 2]
> Row takes priority. Only the two deeper nodes compete by value.
```
