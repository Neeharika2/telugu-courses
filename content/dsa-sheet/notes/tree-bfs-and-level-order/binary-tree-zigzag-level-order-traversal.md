## Understand the problem

You get a binary tree. Write down its values level by level, every level in its own list. But the **direction changes** after every level:

- level 1: from left to right,
- level 2: from right to left,
- level 3: from left to right again, and so on.

If you follow the values with your finger, it moves like a zigzag.

**Input:** `root`, the top node of the tree. It's null if the tree is empty.

**Output:** a list of lists, one for every level.

### Example 1

```diagram
title: root = [5, 3, 8, 1, 4, 7, 9]
tree: 5, 3, 8, 1, 4, 7, 9
array result: [5], [8 3], [1 4 7 9] | under: to the right, to the left, to the right | on: 1
text: Only level 2 is turned around. The output is `[[5], [8, 3], [1, 4, 7, 9]]`.
```

### Example 2

```diagram
title: root = [1, 2, 3, 4, null, null, 5]
tree: 1, 2, 3, 4, null, null, 5
array result: [1], [3 2], [4 5] | under: to the right, to the left, to the right | on: 1
text: The output is `[[1], [3, 2], [4, 5]]`.
```

### Special inputs to keep in mind

- **An empty tree:** the answer is an empty list, `[]`.
- **A chain:** every level has one value, so the direction doesn't matter.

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

The question without zigzag is [Binary Tree Level Order Traversal](/courses/data-structures-and-algorithms/tree-bfs-and-level-order/binary-tree-level-order-traversal). Here we only add one small idea to it.

### Places counted from the other end

A list with `size` places has the indices 0 to `size - 1`. The place `i`, counted from the **other end**, is:

`size - 1 - i`

```diagram
title: size = 4
array from the front: 0, 1, 2, 3 | under: i=0, i=1, i=2, i=3
array from the back: 3, 2, 1, 0 | under: i=0, i=1, i=2, i=3
text: For i = 0, we get 3, the last place. For i = 3, we get 0, the first place.
```

## The solution: visit in the normal order, but write to the other end

### The intuition

A first idea: "In every second level, let the children join the queue in the other order." That quickly gets confusing, because the order in the queue also decides the order of the **next** level.

There's an easier way. The queue stays exactly as it always was, from left to right. We only change **where we write** the value in the list of the level:

- left to right: the node number `i` goes to the place `i`,
- right to left: the node number `i` goes to the place `size - 1 - i`.

```diagram
title: Level 2: visit from left to right, write from right to left
tree: 5, 3, 8, 1, 4, 7, 9 | on: 1, 2 | off: 0
queue q: 3, 8 | on: 0, 1
step: i = 0: the node 3 goes to place 2 − 1 − 0, that's 1
array level: ·, 3 | on: 1
step: i = 1: the node 8 goes to place 2 − 1 − 1, that's 0
array level: 8, 3 | on: 0
text: The list is [8, 3], although we visited 3 first.
```

For this, the list must already have all its places when the level starts. We know how many we need: `size`.

A variable `leftToRight` remembers the direction. After every level, it's turned around: true becomes false, and false becomes true.

### The steps

1. If the tree is empty, return an empty list.
2. Put the root into the queue. Set `leftToRight = true`.
3. While the queue isn't empty, a new level starts:
   - Write down `size`, and create a list `level` with `size` places.
   - For `i` from 0 to `size - 1`: take the front node out. Compute its place: `i`, or `size - 1 - i`. Write the value there. Let its children join, the left one first.
   - Add `level` to the result, and turn `leftToRight` around.
4. Return the result.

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

vector<vector<int>> zigzagLevelOrder(TreeNode* root) {
    vector<vector<int>> result;
    if (root == nullptr) return result;
    queue<TreeNode*> q;
    q.push(root);
    bool leftToRight = true;
    while (!q.empty()) {
        int size = q.size();
        vector<int> level(size);                        // all the places, still 0
        for (int i = 0; i < size; i++) {
            TreeNode* node = q.front();
            q.pop();
            int place = leftToRight ? i : size - 1 - i;     // where to write
            level[place] = node->val;
            if (node->left != nullptr) q.push(node->left);  // always left first
            if (node->right != nullptr) q.push(node->right);
        }
        result.push_back(level);
        leftToRight = !leftToRight;                     // turn around
    }
    return result;
}

int main() {
    TreeNode* three = new TreeNode(3, new TreeNode(1), new TreeNode(4));
    TreeNode* eight = new TreeNode(8, new TreeNode(7), new TreeNode(9));
    TreeNode* root = new TreeNode(5, three, eight);
    for (const vector<int>& level : zigzagLevelOrder(root)) {
        for (int value : level) cout << value << " ";
        cout << "\n";                        // one line for every level
    }
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Queue;

class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int x) { val = x; }
    TreeNode(int x, TreeNode l, TreeNode r) { val = x; left = l; right = r; }
}

public class Main {
    static List<List<Integer>> zigzagLevelOrder(TreeNode root) {
        List<List<Integer>> result = new ArrayList<>();
        if (root == null) return result;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.add(root);
        boolean leftToRight = true;
        while (!q.isEmpty()) {
            int size = q.size();
            Integer[] level = new Integer[size];            // all the places, still empty
            for (int i = 0; i < size; i++) {
                TreeNode node = q.poll();
                int place = leftToRight ? i : size - 1 - i;     // where to write
                level[place] = node.val;
                if (node.left != null) q.add(node.left);        // always left first
                if (node.right != null) q.add(node.right);
            }
            result.add(Arrays.asList(level));               // the array as a list
            leftToRight = !leftToRight;                     // turn around
        }
        return result;
    }

    public static void main(String[] args) {
        TreeNode three = new TreeNode(3, new TreeNode(1), new TreeNode(4));
        TreeNode eight = new TreeNode(8, new TreeNode(7), new TreeNode(9));
        TreeNode root = new TreeNode(5, three, eight);
        System.out.println(zigzagLevelOrder(root));
    }
}
--- Python
from collections import deque


class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def zigzag_level_order(root):
    result = []
    if root is None:
        return result
    q = deque([root])
    left_to_right = True
    while q:
        size = len(q)
        level = [0] * size                        # all the places, still 0
        for i in range(size):
            node = q.popleft()
            place = i if left_to_right else size - 1 - i    # where to write
            level[place] = node.val
            if node.left is not None:             # always left first
                q.append(node.left)
            if node.right is not None:
                q.append(node.right)
        result.append(level)
        left_to_right = not left_to_right         # turn around
    return result


three = TreeNode(3, TreeNode(1), TreeNode(4))
eight = TreeNode(8, TreeNode(7), TreeNode(9))
root = TreeNode(5, three, eight)
print(zigzag_level_order(root))
```

Java and Python print `[[5], [8, 3], [1, 4, 7, 9]]`. C++ prints every level in its own line: `5`, then `8 3`, then `1 4 7 9`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `leftToRight` | remembers the direction of this level | – |
| `vector<int> level(size)` | creates all the places at once | we couldn't write to the last place first |
| `place = … ? i : size - 1 - i` | the normal place, or the one from the other end | it would be a normal level order |
| `level[place] = val` | writes the value there | – |
| left child joins first | the queue always runs from left to right | the next level would be mixed up |
| `!leftToRight` | changes true to false, and false to true | only one direction would be used |

The short form `condition ? a : b` means: "a if the condition is true, otherwise b". In Python, it's written `a if condition else b`.

### Dry run: root = [5, 3, 8, 1, 4, 7, 9]

```diagram
title: The queue never turns around, only the writing does
step: Level 1, left to right: 5 goes to place 0
tree: 5, 3, 8, 1, 4, 7, 9 | on: 0
queue q: 5 | on: 0
vars: leftToRight = true, size = 1
array level: 5 | on: 0
step: Level 2, right to left: 3 goes to place 1
tree: 5, 3, 8, 1, 4, 7, 9 | off: 0 | on: 1
queue q: 3, 8 | on: 0
vars: leftToRight = false, size = 2, i = 0
array level: ·, 3 | on: 1
step: Level 2: 8 goes to place 0
tree: 5, 3, 8, 1, 4, 7, 9 | off: 0, 1 | on: 2
queue q: 8, 1, 4 | on: 0
vars: leftToRight = false, size = 2, i = 1
array level: 8, 3 | on: 0
step: Level 3, left to right: 1, 4, 7 and 9 go to the places 0, 1, 2 and 3
tree: 5, 3, 8, 1, 4, 7, 9 | off: 0, 1, 2 | on: 3, 4, 5, 6
queue q: 1, 4, 7, 9 | on: 0, 1, 2, 3
vars: leftToRight = true, size = 4
array level: 1, 4, 7, 9 | on: 0, 1, 2, 3
text: The queue is empty after this level. Return `[[5], [8, 3], [1, 4, 7, 9]]`.
```

Every node, with its place:

| Node | Direction | size | i | Place |
| --- | --- | --- | --- | --- |
| 5 | → | 1 | 0 | 0 |
| 3 | ← | 2 | 0 | 2 − 1 − 0 = 1 |
| 8 | ← | 2 | 1 | 2 − 1 − 1 = 0 |
| 1 | → | 4 | 0 | 0 |
| 4 | → | 4 | 1 | 1 |
| 7 | → | 4 | 2 | 2 |
| 9 | → | 4 | 3 | 3 |

Line by line. `ltr` is short for `leftToRight`:

```trace
title: root = [5, 3, 8, 1, 4, 7, 9]
lang: cpp
q.push(root);
bool ltr = true;
while (!q.empty()) {
    int size = q.size();
    vector<int> level(size);
    for (int i = 0; i < size; i++) {
        TreeNode* node = q.front();
        q.pop();
        int place = ltr ? i : size - 1 - i;
        level[place] = node->val;
        if (node->left != nullptr) q.push(node->left);
        if (node->right != nullptr) q.push(node->right);
    }
    result.push_back(level);
    ltr = !ltr;
}
===
1 | result=[] q=[5] | The root joins the queue.
2 | ltr=true | Start from left to right.
4 | size=1 | Level 1 has one node.
5 | level=[0] | One place.
6 | i=0 | The only round.
8 | node=5 q=[] | 5 leaves the queue.
9 | place=0 | From left to right: the place is i.
10 | level=[5] | Write 5 to place 0.
12 | q=[3,8] | Both children join.
14 | result=[[5]] -i -node -place | Level 1 is complete.
15 | ltr=false | Turn around.
4 | size=2 | Level 2 has two nodes.
5 | level=[0,0] | Two places.
6 | i=0 | The first round.
8 | node=3 q=[8] | 3 leaves the queue.
9 | place=1 | From right to left: 2 − 1 − 0.
10 | level=[0,3] | Write 3 to place 1.
12 | q=[8,1,4] | Its children join, the left one first.
6 | i=1 | The second round.
8 | node=8 q=[1,4] | 8 leaves the queue.
9 | place=0 | 2 − 1 − 1.
10 | level=[8,3] | Write 8 to place 0.
12 | q=[1,4,7,9] | Its children join.
14 | result=[[5],[8,3]] -i -node -place | Level 2 is complete.
15 | ltr=true | Turn around again.
4 | size=4 | Level 3 has four nodes.
5 | level=[0,0,0,0] | Four places.
6 | i=0 | The first round.
8 | node=1 q=[4,7,9] | 1 leaves. It has no children.
9 | place=0 | From left to right: the place is i.
10 | level=[1,0,0,0] | Write 1 to place 0.
6 | i=1 | The second round.
8 | node=4 q=[7,9] | 4 leaves.
9 | place=1 | The place is i.
10 | level=[1,4,0,0] | Write 4 to place 1.
6 | i=2 | The third round.
8 | node=7 q=[9] | 7 leaves.
9 | place=2 | The place is i.
10 | level=[1,4,7,0] | Write 7 to place 2.
6 | i=3 | The fourth round.
8 | node=9 q=[] | 9 leaves.
9 | place=3 | The place is i.
10 | level=[1,4,7,9] | Write 9 to place 3.
14 | result=[[5],[8,3],[1,4,7,9]] -i -node -place | Level 3 is complete.
15 | ltr=false | Turn around.
3 | | The queue is empty: finished.
```

### Why does it work?

The queue does a normal level order. So `i` is always the number of the node in its level, counted from the left. For a level from right to left, the first node must be the last one in the list, the second node the second to last one, and so on. That's exactly the place `size - 1 - i`. Every place is used once, because every `i` gives another place.

### Time and space

Let n be the number of nodes.

**Time: O(n).** Every node joins and leaves the queue once, and its value is written once. Writing to the other end costs nothing extra.

**Space: O(w)** for the queue, where w is the number of nodes on the widest level. That's O(n) in the worst case. The result holds all n values, too.

## Edge cases

### An empty tree

The result is **`[]`**.

### A level with only one node

`size - 1 - i` is 1 − 1 − 0 = 0. The only value goes to place 0, in both directions.

### A level with gaps

```diagram
title: root = [1, 2, 3, null, 4, null, 5]
tree: 1, 2, 3, null, 4, null, 5
array result: [1], [3 2], [4 5] | under: to the right, to the left, to the right
text: Missing children don't join the queue, so they don't get a place. Level 3 has the size 2.
```

## Common mistakes

> [!MISTAKE]
> **Letting the right child join first in every second level.** Then the queue runs in another order, and the levels below get mixed up. The queue should always run from left to right.

> [!MISTAKE]
> **Writing `size - i` instead of `size - 1 - i`.** For i = 0, that's one place behind the end of the list.

> [!MISTAKE]
> **Turning the direction inside the inner loop.** It must change once after every level, and not after every node.

> [!MISTAKE]
> **Inserting every value at the front of the list.** In a normal list, all the other values must move one place each time. For a big level with k nodes, that's O(k²) steps.

## In an interview

### How to recognise it

- It's level order with a small change in the output.
- Ask yourself: do I really have to visit the nodes in another order, or only **write** them in another order?

### What to say

1. "I do a normal level order with a queue."
2. "I know the size of each level, so I can write every value directly to its place."
3. "For levels from right to left, the place is size − 1 − i."
4. "After each level, I turn the direction around."
5. "It's still O(n) time, and O(w) space for the queue."

### Questions they may ask next

**"Can you do it another way?"** Yes. Collect every level normally, and turn every second list around at the end. That's also O(n), because every value is moved at most once more. Or use a list that's fast at both ends (a deque) for the level.

**"Can you do it with two stacks?"** Yes. One stack holds the current level, and the other one collects the next level. In one direction the left child is pushed first, in the other direction the right child.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Binary Tree Level Order Traversal | the same without turning around |
| Level Order Traversal II | the levels from bottom to top |
| Binary Tree Right Side View | also needs the place of a node in its level |
| Zigzag Conversion | a zigzag, but with the letters of a text |

## Check yourself

```quiz
A level from right to left has size 5. Where does the node with i = 1 go?
- Place 1
+ Place 3
- Place 4
> 5 − 1 − 1 = 3.
```

```quiz
In which order do the children join the queue on a level from right to left?
+ Left first, as always
- Right first
- It depends on the level below
> Only the writing changes, and never the queue.
```

```quiz
What's the result for [1, 2, 3]?
- [[1], [2, 3]]
+ [[1], [3, 2]]
- [[3, 2], [1]]
> Level 2 runs from right to left.
```

```quiz
Level 4 of the tree: which direction?
- Left to right
+ Right to left
> Levels 1 and 3 run from left to right, levels 2 and 4 from right to left.
```

```quiz
Why do we create the list with all its places at the start of the level?
- It saves memory
+ Because we may have to write to the last place first
- Because the queue needs it
> You can only write to a place that exists.
```
