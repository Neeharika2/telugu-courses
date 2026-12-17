## Understand the problem

Imagine vertical lines through a binary tree. All the nodes on the same line form a **column**. Return the columns, from left to right.

Where does a node stand?

- The root is in column 0 and row 0.
- A **left** child is one column further to the **left**: column − 1.
- A **right** child is one column further to the **right**: column + 1.
- Both children are one row below their parent: row + 1.

In every column, the nodes are sorted:

1. The higher node comes first (the smaller row).
2. If two nodes have the same column **and** the same row, the smaller value comes first.

**Input:** `root`, the top node of the tree (or null).

**Output:** a list with one list per column.

### Example 1

```diagram
title: root = [4, 7, 2, 1, 9, 5, 8]. Below every node, you see its column.
tree: 4, 7, 2, 1, 9, 5, 8 | on: 0, 4, 5 | note: 0=0, 1=-1, 2=1, 3=-2, 4=0, 5=0, 6=2
array columns: [1], [7], [4 5 9], [2], [8] | on: 2 | under: -2, -1, 0, 1, 2
text: 9 went left once and right once: −1 + 1 = 0. 5 went right and then left: also 0. So 9 and 5 stand in the **same place**: column 0, row 2. The smaller value comes first: 5, then 9. The output is **[[1], [7], [4, 5, 9], [2], [8]]**.
```

In the drawing, 9 and 5 stand next to each other. Otherwise, you couldn't read them. For the problem, they're in the same place.

### Example 2: the row is more important than the value

```diagram
title: root = [3, 1, null, null, 2]
tree: 3, 1, null, null, 2 | on: 0, 4 | note: 0=0, 1=-1, 4=0
array columns: [1], [3 2] | on: 1 | under: -1, 0
text: 3 and 2 are in column 0. 3 stands higher, so it comes first, even though 2 is smaller. The output is **[[1], [3, 2]]**.
```

### Special inputs to keep in mind

- **An empty tree:** return an empty list.
- **Negative columns:** everything to the left of the root has a column below 0.
- **Equal places:** two nodes can have the same column and row. Then their values decide.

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

### A queue, and walking level by level, in short

A **queue** is a line of waiting nodes: new ones join at the **back**, and the next one leaves at the **front**. First in, first out.

To visit a tree **level by level**, put the root into the queue. Then repeat: take the front node out, and let its children join at the back.

```diagram
title: One full level is waiting
tree: 8, 3, 12, 1, 6, null, 10 | on: 1, 2 | off: 0
queue q: 3, 12 | on: 0, 1
vars: size = 2
text: Look at the size of the queue when a level starts: 2. So exactly 2 nodes belong to this level. Their children join behind them, and they are the next level.
```

| Operation | C++ | Java | Python |
| --- | --- | --- | --- |
| join at the back | `q.push(x)` | `q.add(x)` | `q.append(x)` |
| look at the front | `q.front()` | `q.peek()` | `q[0]` |
| leave at the front | `q.pop()` | `q.poll()` | `q.popleft()` |

Every operation takes O(1) time. If queues are new to you, read [Minimum Depth of Binary Tree](/courses/data-structures-and-algorithms/tree-bfs-and-level-order/minimum-depth-of-binary-tree) first. It explains them slowly.

### Sorting by several rules

You know this from a phone book: first sort by the family name. Only if two family names are equal, look at the first name.

We write three numbers for every node: `(column, row, value)`. To compare two such triples, look at the first number. Only if it's equal, look at the second one. Only if that's equal too, look at the third one.

```diagram
title: Which triple comes first?
array A: 0, 2, 9 | on: 0, 1 | hit: 2 | under: column, row, value
array B: 0, 2, 5 | on: 0, 1 | hit: 2 | under: column, row, value
text: The columns are equal, and the rows are equal. So the values decide: 5 is smaller than 9. B comes before A.
```

C++ and Python compare such triples in exactly this way on their own. In Java, we write a small function for it.

## The solution: give every node its place, then sort

### A first idea, and why it's wrong

"Walk level by level, and put every node into the list of its column." Then the rows are right on their own. But look at Example 1: the walk meets 9 before 5, because 9 is further left in the tree. Column 0 would be [4, 9, 5], and that's wrong.

### The intuition

The problem tells us how to sort: first by column, then by row, then by value. So we do exactly that:

1. Walk through the tree, and write down `(column, row, value)` for every node.
2. Sort these triples.
3. Cut the sorted list wherever the column changes.

```diagram
title: The place of every node, written as (column;row)
tree: 4, 7, 2, 1, 9, 5, 8 | on: 4, 5 | note: 0=(0;0), 1=(-1;1), 2=(1;1), 3=(-2;2), 4=(0;2), 5=(0;2), 6=(2;2)
text: 9 and 5 have the same place.
```

### The steps

1. If the tree is empty, return an empty list.
2. Put the root into the queue, with column 0 and row 0.
3. While the queue isn't empty: take the front node out. Write down its triple. Its left child joins with `column - 1` and `row + 1`, its right child with `column + 1` and `row + 1`.
4. Sort the triples.
5. Go through them. If the column is a new one, start a new list. Add the value to the last list.

### The code

```code
--- C++
#include <algorithm>
#include <array>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x, TreeNode* l = nullptr, TreeNode* r = nullptr)
        : val(x), left(l), right(r) {}
};

struct Place {
    TreeNode* node;
    int col, row;
};

vector<vector<int>> verticalTraversal(TreeNode* root) {
    if (root == nullptr) return {};
    vector<array<int, 3>> items;                     // {column, row, value}
    queue<Place> q;
    q.push({root, 0, 0});
    while (!q.empty()) {
        auto [node, col, row] = q.front();
        q.pop();
        items.push_back({col, row, node->val});
        if (node->left != nullptr) q.push({node->left, col - 1, row + 1});
        if (node->right != nullptr) q.push({node->right, col + 1, row + 1});
    }
    sort(items.begin(), items.end());                // column, row, value
    vector<vector<int>> result;
    int lastCol = 0;
    for (auto [col, row, value] : items) {
        if (result.empty() || col != lastCol) {      // a new column starts
            result.push_back({});
            lastCol = col;
        }
        result.back().push_back(value);
    }
    return result;
}

int main() {
    TreeNode* seven = new TreeNode(7, new TreeNode(1), new TreeNode(9));
    TreeNode* two = new TreeNode(2, new TreeNode(5), new TreeNode(8));
    TreeNode* root = new TreeNode(4, seven, two);
    for (auto& column : verticalTraversal(root)) {
        for (int value : column) cout << value << " ";
        cout << "\n";
    }
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;

class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int x) { val = x; }
    TreeNode(int x, TreeNode l, TreeNode r) { val = x; left = l; right = r; }
}

public class Main {
    record Place(TreeNode node, int col, int row) {}

    static int compare(int[] a, int[] b) {               // column, row, value
        for (int i = 0; i < 3; i++) {
            if (a[i] != b[i]) return Integer.compare(a[i], b[i]);
        }
        return 0;
    }

    static List<List<Integer>> verticalTraversal(TreeNode root) {
        List<List<Integer>> result = new ArrayList<>();
        if (root == null) return result;
        List<int[]> items = new ArrayList<>();           // {column, row, value}
        Queue<Place> q = new ArrayDeque<>();
        q.add(new Place(root, 0, 0));
        while (!q.isEmpty()) {
            Place p = q.poll();
            TreeNode node = p.node();
            int col = p.col(), row = p.row();
            items.add(new int[]{col, row, node.val});
            if (node.left != null) q.add(new Place(node.left, col - 1, row + 1));
            if (node.right != null) q.add(new Place(node.right, col + 1, row + 1));
        }
        items.sort((a, b) -> compare(a, b));
        int lastCol = 0;
        for (int[] item : items) {
            if (result.isEmpty() || item[0] != lastCol) {   // a new column starts
                result.add(new ArrayList<>());
                lastCol = item[0];
            }
            result.get(result.size() - 1).add(item[2]);
        }
        return result;
    }

    public static void main(String[] args) {
        TreeNode seven = new TreeNode(7, new TreeNode(1), new TreeNode(9));
        TreeNode two = new TreeNode(2, new TreeNode(5), new TreeNode(8));
        TreeNode root = new TreeNode(4, seven, two);
        System.out.println(verticalTraversal(root));
    }
}
--- Python
from collections import deque


class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def vertical_traversal(root):
    if root is None:
        return []
    items = []                                # (column, row, value)
    q = deque([(root, 0, 0)])
    while q:
        node, col, row = q.popleft()
        items.append((col, row, node.val))
        if node.left is not None:
            q.append((node.left, col - 1, row + 1))
        if node.right is not None:
            q.append((node.right, col + 1, row + 1))
    items.sort()                              # column, row, value
    result = []
    last_col = 0
    for col, row, value in items:
        if not result or col != last_col:     # a new column starts
            result.append([])
            last_col = col
        result[-1].append(value)
    return result


seven = TreeNode(7, TreeNode(1), TreeNode(9))
two = TreeNode(2, TreeNode(5), TreeNode(8))
root = TreeNode(4, seven, two)
print(vertical_traversal(root))
```

C++ prints one column per line: `1`, `7`, `4 5 9`, `2`, `8`. Java and Python print the whole list: `[[1], [7], [4, 5, 9], [2], [8]]`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `Place` | a node together with its column and row | the queue would forget where a node stands |
| `{root, 0, 0}` | the root is in column 0, row 0 | – |
| `auto [node, col, row] = …` | unpacks the package into three variables | – |
| `items.push_back(…)` | writes the triple down | – |
| `col - 1`, `col + 1` | one step to the left or right | – |
| `row + 1` | one step down | we couldn't sort by height |
| `sort(…)` | by column, then row, then value | the order would be the order of the walk |
| `col != lastCol` | does a new column start here? | all the values would be in one list |
| `result.empty()` | the first value always starts a list | column 0 could be the first one, and then no list would exist |
| `result.back()` | the last list | – |

> [!IMPORTANT]
> The order inside the triple is the order of the rules: **column, row, value**. If you change it, the sorting is wrong.

### Dry run 1: root = [4, 7, 2, 1, 9, 5, 8]

**Part 1: collect the triples.**

```diagram
title: The walk, level by level
step: Row 0: the root is in column 0
tree: 4, 7, 2, 1, 9, 5, 8 | on: 0 | note: 0=0
array items: (0;0;4) | on: 0
step: Row 1: 7 is in column −1, and 2 is in column 1
tree: 4, 7, 2, 1, 9, 5, 8 | off: 0 | on: 1, 2 | note: 0=0, 1=-1, 2=1
array items: (0;0;4), (-1;1;7), (1;1;2) | on: 1, 2
step: Row 2: the children of 7 are in the columns −2 and 0, the children of 2 in the columns 0 and 2
tree: 4, 7, 2, 1, 9, 5, 8 | off: 0, 1, 2 | on: 3, 4, 5, 6 | note: 0=0, 1=-1, 2=1, 3=-2, 4=0, 5=0, 6=2
array items: (0;0;4), (-1;1;7), (1;1;2), (-2;2;1), (0;2;9), (0;2;5), (2;2;8) | on: 3, 4, 5, 6
text: Every triple means (column; row; value). 9 is still in front of 5 here.
```

**Part 2: sort, and cut.**

```diagram
title: From the triples to the columns
step: After sorting
array items: (-2;2;1), (-1;1;7), (0;0;4), (0;2;5), (0;2;9), (1;1;2), (2;2;8) | on: 2, 3, 4
text: Now 5 comes before 9: same column, same row, smaller value.
step: Cut where the column changes
array result: [1], [7], [4 5 9], [2], [8] | hit: 0, 1, 2, 3, 4 | under: -2, -1, 0, 1, 2
text: The result is **[[1], [7], [4, 5, 9], [2], [8]]**.
```

The cutting, triple after triple:

| Triple | New column? | result |
| --- | --- | --- |
| (−2, 2, 1) | yes, the first one | [[1]] |
| (−1, 1, 7) | yes | [[1], [7]] |
| (0, 0, 4) | yes | [[1], [7], [4]] |
| (0, 2, 5) | no, still 0 | [[1], [7], [4, 5]] |
| (0, 2, 9) | no, still 0 | [[1], [7], [4, 5, 9]] |
| (1, 1, 2) | yes | [[1], [7], [4, 5, 9], [2]] |
| (2, 2, 8) | yes | [[1], [7], [4, 5, 9], [2], [8]] |

### Dry run 2: root = [3, 1, null, null, 2], line by line

In the queue, `1:-1:1` means: the node 1, in column −1 and row 1.

```trace
title: root = [3, 1, null, null, 2]
lang: cpp
q.push({root, 0, 0});
while (!q.empty()) {
    auto [node, col, row] = q.front();
    q.pop();
    items.push_back({col, row, node->val});
    if (node->left != nullptr) q.push({node->left, col - 1, row + 1});
    if (node->right != nullptr) q.push({node->right, col + 1, row + 1});
}
sort(items.begin(), items.end());
int lastCol = 0;
for (auto [col, row, value] : items) {
    if (result.empty() || col != lastCol) {
        result.push_back({});
        lastCol = col;
    }
    result.back().push_back(value);
}
===
1 | q=[3:0:0] items=[] result=[] | The root joins: column 0, row 0.
3 | node=3 col=0 row=0 | Look at the front, and unpack it.
4 | q=[] | 3 leaves the queue.
5 | items=[[0,0,3]] | Write its triple down.
6 | q=[1:-1:1] | The left child joins: column 0 − 1, row 0 + 1.
7 | | There's no right child.
3 | node=1 col=-1 row=1 | Look at the front, and unpack it.
4 | q=[] | 1 leaves the queue.
5 | items=[[0,0,3],[-1,1,1]] | Write its triple down.
6 | | There's no left child.
7 | q=[2:0:2] | The right child joins: column −1 + 1, row 1 + 1.
3 | node=2 col=0 row=2 | Look at the front, and unpack it.
4 | q=[] | 2 leaves the queue.
5 | items=[[0,0,3],[-1,1,1],[0,2,2]] | Write its triple down. It has no children.
9 | items=[[-1,1,1],[0,0,3],[0,2,2]] -node -col -row | Sort. Column −1 comes first. In column 0, row 0 comes before row 2.
10 | lastCol=0 | Not important yet: the first triple always starts a list.
11 | col=-1 row=1 value=1 | The first triple.
13 | result=[[]] | The result is still empty: start a list.
14 | lastCol=-1 | Remember the column.
16 | result=[[1]] | Add the value.
11 | col=0 row=0 value=3 | The second triple.
13 | result=[[1],[]] | 0 isn't −1: start a new list.
14 | lastCol=0 | Remember the column.
16 | result=[[1],[3]] | Add the value.
11 | col=0 row=2 value=2 | The third triple.
12 | | Still column 0: no new list.
16 | result=[[1],[3,2]] | Add the value to the last list. Done.
```

### Why does it work?

Every node gets its correct column and row, because they're computed from the place of its parent, step by step from the root.

After sorting, all the nodes of one column stand directly behind each other, because the column is compared first. Inside a column, the nodes are in the order that the problem wants. So cutting at every change of the column gives exactly the answer.

The order of the walk doesn't matter. The sorting decides everything.

### Time and space

Let n be the number of nodes.

**Time: O(n log n).** The walk takes O(n). Sorting n triples takes O(n log n), and that's the biggest part. Cutting takes O(n).

**Space: O(n)** for the triples and the queue.

## Edge cases

### An empty tree

The first line returns **[]**.

### A left child that ends up on the right

```diagram
title: root = [1, 2, null, null, 3, null, 4]
tree: 1, 2, null, null, 3, null, 4 | hit: 6 | note: 0=0, 1=-1, 4=0, 6=1
array columns: [2], [1 3], [4] | hit: 2 | under: -1, 0, 1
text: 4 is in the left subtree of the root. But it went left once and right twice: column 1. So it stands to the right of the root.
```

### Two equal values in the same place

```diagram
title: root = [1, 2, 3, null, 6, 6]
tree: 1, 2, 3, null, 6, 6 | on: 4, 5 | note: 0=0, 1=-1, 2=1, 4=0, 5=0
text: Both are written down: column 0 is [1, 6, 6]. Nothing gets lost.
```

## Common mistakes

> [!MISTAKE]
> **Trusting the order of the walk.** The walk meets 9 before 5. Nodes in the same place have to be sorted by value.

> [!MISTAKE]
> **Sorting a whole column by value.** The row is more important. In Example 2, 3 has to stay in front of 2.

> [!MISTAKE]
> **Using the column as an index of an array.** Columns can be negative, and an array has no index −2.

> [!MISTAKE]
> **Using a hash map for the columns, and not sorting them.** A hash map doesn't keep its keys in order. The columns have to go from left to right.

## In an interview

### How to recognise it

- The **place** of a node matters: column, diagonal, seen from above or below.
- Then give every node coordinates on the way down. After that, it's only a question of sorting or grouping.

### What to say

1. "I give every node a column and a row. Left is column − 1, right is column + 1."
2. "I collect (column, row, value) and sort. That's exactly the order the problem asks for."
3. "Then I start a new list whenever the column changes."
4. "That's O(n log n) time because of the sorting, and O(n) space."

### Questions they may ask next

**"What if nodes in the same place should stay in the order from left to right?"** That's the problem Binary Tree Vertical Order Traversal. Then BFS already gives the right order. You only put each value into the list of its column, and that takes O(n) if you remember the smallest and the biggest column.

**"Can you do it with recursion?"** Yes. Pass the column and the row down. The order of the walk doesn't matter, because we sort afterwards.

**"What does the tree look like from above?"** For every column, take the node with the smallest row. From below, take the one with the biggest row.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Binary Tree Vertical Order Traversal | the same columns, without sorting by value |
| Top View, Bottom View of a Binary Tree | one node per column |
| Maximum Width of Binary Tree | also gives every node a position |
| Binary Tree Right Side View | one node per row instead of per column |

## Check yourself

```quiz
From the root, you go right, right, left. In which column and row are you?
- Column 3, row 1
+ Column 1, row 3
- Column 2, row 2
> 1 + 1 − 1 = 1, and three steps down.
```

```quiz
Column 0 has the triples (0, 2, 3) and (0, 1, 8). Which value comes first?
- 3
+ 8
> Row 1 is higher than row 2. The value only matters if the rows are equal, too.
```

```quiz
When does the value decide?
- Always
- If the columns are equal
+ If the column and the row are equal
> First the column, then the row, then the value.
```

```quiz
Why isn't a normal BFS enough?
- It doesn't visit all the nodes
+ It meets nodes in the same place from left to right, and not by value
- It can't compute the row
> In Example 1, it meets 9 before 5.
```

```quiz
Which part takes the most time?
- The walk through the tree
+ The sorting
- The cutting into columns
> Sorting takes O(n log n). The other parts take O(n).
```
