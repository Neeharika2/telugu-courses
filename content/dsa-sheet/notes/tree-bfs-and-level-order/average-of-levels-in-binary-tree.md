## Understand the problem

You get a binary tree. For every level, compute the **average** of its values.

The average is the sum of the values, divided by how many there are. For 4 and 11, it's (4 + 11) / 2 = 7.5.

**Input:** `root`, the top node of a tree with at least one node.

**Output:** a list of averages, one for every level, from top to bottom. They are decimal numbers.

### Example 1

```diagram
title: root = [8, 4, 11, 1, 7, null, 10]
tree: 8, 4, 11, 1, 7, null, 10
array average: 8, 7.5, 6 | under: level 1, level 2, level 3
text: Level 1: 8 / 1 = 8. Level 2: (4 + 11) / 2 = 7.5. Level 3: (1 + 7 + 10) / 3 = 6. The output is **[8, 7.5, 6]**.
```

### Example 2

```diagram
title: root = [2, null, 5]
tree: 2, null, 5
array average: 2, 5 | under: level 1, level 2
text: A missing child doesn't count. Level 2 has only one node, so its average is 5 / 1 = 5, and not 5 / 2.
```

### Special inputs to keep in mind

- **Only one node:** the list has one number.
- **Very big values:** the sum of a level can be too big for an `int`.
- **Negative values:** nothing special, the average can be negative, too.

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

### Dividing whole numbers

Be careful when you divide two whole numbers (`int`):

| Code | Result in C++ and Java | Why |
| --- | --- | --- |
| `15 / 2` | 7 | both are whole numbers, so the rest is cut off |
| `15.0 / 2` | 7.5 | one of them is a decimal number |

A variable for decimal numbers has the type `double`. In Python, `15 / 2` is always 7.5.

## The solution: one level at a time

### The intuition

We need the sum and the number of nodes of every level. If we walk level by level with a queue, we get both very easily:

- the **number** of nodes is the size of the queue when the level starts,
- the **sum** grows while we take these nodes out.

```diagram
title: Level 2 starts
tree: 8, 4, 11, 1, 7, null, 10 | on: 1, 2 | off: 0
queue q: 4, 11 | on: 0, 1
vars: size = 2, sum = 0
arrow: take out 2 nodes, and add up their values
queue q: 1, 7, 10
vars: size = 2, sum = 15
text: The average is 15 / 2 = 7.5. The children are waiting already: they are level 3.
```

### The steps

1. Put the root into the queue.
2. While the queue isn't empty, a new level starts:
   - Write down `size`, and set `sum = 0`.
   - `size` times: take the front node out, add its value to `sum`, and let its children join.
   - Add `sum / size` to the result.
3. Return the result.

### The code

```code
--- C++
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

vector<double> averageOfLevels(TreeNode* root) {
    vector<double> result;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int size = q.size();                   // the nodes of this level
        double sum = 0;                        // a decimal number, and big enough
        for (int i = 0; i < size; i++) {
            TreeNode* node = q.front();
            q.pop();
            sum += node->val;
            if (node->left != nullptr) q.push(node->left);
            if (node->right != nullptr) q.push(node->right);
        }
        result.push_back(sum / size);          // the level is finished
    }
    return result;
}

int main() {
    TreeNode* four = new TreeNode(4, new TreeNode(1), new TreeNode(7));
    TreeNode* eleven = new TreeNode(11, nullptr, new TreeNode(10));
    TreeNode* root = new TreeNode(8, four, eleven);
    for (double average : averageOfLevels(root)) cout << average << " ";
    cout << "\n";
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
    static List<Double> averageOfLevels(TreeNode root) {
        List<Double> result = new ArrayList<>();
        Queue<TreeNode> q = new ArrayDeque<>();
        q.add(root);
        while (!q.isEmpty()) {
            int size = q.size();                   // the nodes of this level
            double sum = 0;                        // a decimal number, and big enough
            for (int i = 0; i < size; i++) {
                TreeNode node = q.poll();
                sum += node.val;
                if (node.left != null) q.add(node.left);
                if (node.right != null) q.add(node.right);
            }
            result.add(sum / size);                // the level is finished
        }
        return result;
    }

    public static void main(String[] args) {
        TreeNode four = new TreeNode(4, new TreeNode(1), new TreeNode(7));
        TreeNode eleven = new TreeNode(11, null, new TreeNode(10));
        TreeNode root = new TreeNode(8, four, eleven);
        System.out.println(averageOfLevels(root));
    }
}
--- Python
from collections import deque


class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def average_of_levels(root):
    result = []
    q = deque([root])
    while q:
        size = len(q)                          # the nodes of this level
        total = 0
        for _ in range(size):
            node = q.popleft()
            total += node.val
            if node.left is not None:
                q.append(node.left)
            if node.right is not None:
                q.append(node.right)
        result.append(total / size)            # the level is finished
    return result


four = TreeNode(4, TreeNode(1), TreeNode(7))
eleven = TreeNode(11, None, TreeNode(10))
root = TreeNode(8, four, eleven)
print(average_of_levels(root))
```

C++ prints `8 7.5 6`. Java and Python print `[8.0, 7.5, 6.0]`.

(In Python, the variable is called `total`, because `sum` is already the name of a built-in function.)

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `size = q.size()` | the number of nodes on this level | we couldn't compute the average |
| `double sum = 0` | starts again at 0 for every level | the sum of the levels above would be added, too |
| `sum += node->val` | adds the value of this node | – |
| `!= nullptr` | only real children join | a missing child would be counted |
| `sum / size` | the average, as a decimal number | – |

Why is `sum` a `double`? For two reasons:

- `sum / size` then gives a decimal number: 7.5, and not 7.
- An `int` can hold at most about 2.1 billion. Two nodes with the value 2 000 000 000 are already too much for it. A `double` has no problem with that.

### Dry run: root = [8, 4, 11, 1, 7, null, 10]

```diagram
title: Three levels
step: Level 1 starts. One node: 8.
tree: 8, 4, 11, 1, 7, null, 10 | on: 0
queue q: 8 | on: 0
vars: size = 1, sum = 0
step: Level 1 is finished: 8 / 1 = 8. Two children have joined.
tree: 8, 4, 11, 1, 7, null, 10 | off: 0 | on: 1, 2
queue q: 4, 11 | on: 0, 1
vars: size = 1, sum = 8
array result: 8 | hit: 0
step: Level 2 is finished: (4 + 11) / 2 = 7.5. Three children have joined.
tree: 8, 4, 11, 1, 7, null, 10 | off: 0, 1, 2 | on: 3, 4, 6
queue q: 1, 7, 10 | on: 0, 1, 2
vars: size = 2, sum = 15
array result: 8, 7.5 | hit: 1
step: Level 3 is finished: (1 + 7 + 10) / 3 = 6. Nobody has joined.
tree: 8, 4, 11, 1, 7, null, 10 | off: 0, 1, 2, 3, 4, 6
queue q:
vars: size = 3, sum = 18
array result: 8, 7.5, 6 | hit: 2
text: The queue is empty, so there are no more levels. Return **[8, 7.5, 6]**.
```

Every single node:

| Node | sum | Who joins? | Queue after it |
| --- | --- | --- | --- |
| 8 | 8 | 4, 11 | 4, 11 |
| 4 | 4 | 1, 7 | 11, 1, 7 |
| 11 | 15 | 10 | 1, 7, 10 |
| 1 | 1 | – | 7, 10 |
| 7 | 8 | – | 10 |
| 10 | 18 | – | empty |

Line by line:

```trace
title: root = [8, 4, 11, 1, 7, null, 10]
lang: cpp
vector<double> result;
queue<TreeNode*> q;
q.push(root);
while (!q.empty()) {
    int size = q.size();
    double sum = 0;
    for (int i = 0; i < size; i++) {
        TreeNode* node = q.front();
        q.pop();
        sum += node->val;
        if (node->left != nullptr) q.push(node->left);
        if (node->right != nullptr) q.push(node->right);
    }
    result.push_back(sum / size);
}
===
1 | result=[] | No averages yet.
3 | q=[8] | The root joins the queue.
5 | size=1 | Level 1 has one node.
6 | sum=0 | Start adding from 0.
7 | i=0 | The only round.
8 | node=8 | Look at the front.
9 | q=[] | 8 leaves the queue.
10 | sum=8 | 0 + 8.
11 | q=[4] | The left child joins.
12 | q=[4,11] | The right child joins.
14 | result=[8] -i -node | 8 / 1 = 8.
5 | size=2 | Level 2 has two nodes.
6 | sum=0 | Start again from 0.
7 | i=0 | The first round.
8 | node=4 | Look at the front.
9 | q=[11] | 4 leaves the queue.
10 | sum=4 | 0 + 4.
11 | q=[11,1] | The left child joins.
12 | q=[11,1,7] | The right child joins.
7 | i=1 | The second round.
8 | node=11 | Look at the front.
9 | q=[1,7] | 11 leaves the queue.
10 | sum=15 | 4 + 11.
12 | q=[1,7,10] | There's no left child. The right child joins.
14 | result=[8,7.5] -i -node | 15 / 2 = 7.5.
5 | size=3 | Level 3 has three nodes.
6 | sum=0 | Start again from 0.
7 | i=0 | The first round.
8 | node=1 | Look at the front.
9 | q=[7,10] | 1 leaves. It has no children.
10 | sum=1 | 0 + 1.
7 | i=1 | The second round.
8 | node=7 | Look at the front.
9 | q=[10] | 7 leaves. It has no children.
10 | sum=8 | 1 + 7.
7 | i=2 | The third round.
8 | node=10 | Look at the front.
9 | q=[] | 10 leaves. It has no children.
10 | sum=18 | 8 + 10.
14 | result=[8,7.5,6] -i -node | 18 / 3 = 6.
4 | | The queue is empty: finished.
```

### Why does it work?

When a level starts, the queue contains exactly the nodes of this level. We take out exactly `size` nodes, so `sum` gets every value of the level once, and no value of another level. The children that joined in the meantime are exactly the next level. So it's true again for the next round.

### Time and space

Let n be the number of nodes.

**Time: O(n).** Every node joins the queue once and leaves it once.

**Space: O(w)** for the queue, where w is the number of nodes on the widest level. In the worst case, that's O(n). The result has one number for every level.

## Edge cases

### Only one node: [5]

Level 1 has the sum 5 and the size 1. The result is **[5]**.

### Very big values

```diagram
title: root = [1, 2000000000, 2000000000]
tree: 1, 2000000000, 2000000000
vars: sum = 4000000000, size = 2
text: The biggest int is 2147483647. In an int, the sum would become a wrong (even a negative) number. As a double, it's right, and the average is 2000000000.
```

### Negative values: [0, -3, -4]

Level 2: (−3 − 4) / 2 = **−3.5**. Nothing has to be changed for that.

## Common mistakes

> [!MISTAKE]
> **Dividing two whole numbers.** With `int sum`, the result of `15 / 2` is 7. Use `double`.

> [!MISTAKE]
> **Using an `int` for the sum.** It can overflow: the number gets too big for its place in memory, and turns into a wrong number.

> [!MISTAKE]
> **Dividing by `q.size()` at the end of the level.** Then the queue already holds the **next** level. Use the size that you saved at the start.

> [!MISTAKE]
> **Setting `sum = 0` only once, before the loop.** It must start again at 0 for every level.

## In an interview

### How to recognise it

- You need **one result for every level**: an average, a sum, the biggest value.
- Then use BFS with the saved level size. Only the line that uses the value changes.

### What to say

1. "I walk level by level with a queue, and save the size at the start of every level."
2. "I add up exactly that many values and divide by the size."
3. "I use a double, because of the decimal places, and because the sum could overflow."
4. "That's O(n) time, and the queue needs space for the widest level."

### Questions they may ask next

**"Can you do it without a queue?"** Yes, with recursion. Keep two lists: the sum and the number of nodes for every level. Pass the level down as a parameter. At the end, divide. This needs only O(h) space for the waiting calls, where h is the height, plus the lists.

**"What if you need the biggest value of every level?"** Keep `best` instead of `sum`, and compare every value with it. That's the problem Find Largest Value in Each Tree Row.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Binary Tree Level Order Traversal | returns all the values of each level |
| Find Largest Value in Each Tree Row | the maximum instead of the average |
| Maximum Level Sum of a Binary Tree | compares the sums of the levels |
| Minimum Depth of Binary Tree | the same loop, and it stops early |

## Check yourself

```quiz
What is the average of the level with 3, 4 and 6?
- 4
+ 4.33…
- 13
> 3 + 4 + 6 = 13, and 13 / 3 is about 4.33. With whole numbers, it would wrongly be 4.
```

```quiz
A level has three nodes with two children each. How long is the queue when the level is finished?
- 3
+ 6
- 9
> The three nodes have left, and their 6 children have joined.
```

```quiz
Why don't we divide by q.size() at the end?
+ It's the size of the next level by then
- It's always 0
- It's too slow
> The children have joined while we were working.
```

```quiz
What's the result for [2, null, 5]?
- [2, 2.5]
+ [2, 5]
- [3.5]
> The missing child isn't counted. Level 2 has one node.
```

```quiz
Where must sum be set to 0?
- Once, before the outer loop
+ At the start of every level
- For every node
> Every level has its own sum.
```
