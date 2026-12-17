## Understand the problem

You want to save a binary tree in a file, or send it to another computer. But a file can only hold text. So you need two functions:

- **serialize** turns a tree into a text.
- **deserialize** reads this text, and builds the same tree again.

**Input of serialize:** `root`, the top node of a tree (or null). **Output:** a text.

**Input of deserialize:** this text. **Output:** the root of a new tree with the same values in the same places.

How the text looks is **your decision**. The only rule: the tree must be the same at the end.

### Example 1

```diagram
title: From the tree to the text, and back
step: The tree
tree: 5, 3, 8, null, null, 6
arrow: serialize
array text: 5, 3, 8, #, #, 6, #, #, # | off: 3, 4, 6, 7, 8
arrow: deserialize
tree: 5, 3, 8, null, null, 6
text: In our format, the text is **"5 3 8 # # 6 # # #"**. The sign # means "there's no node here". We'll see soon why we need it.
```

### Example 2

```diagram
title: root = [1, null, 2]
tree: 1, nil, 2
array text: 1, #, 2, #, # | off: 1, 3, 4
text: The first # says: 1 has no left child. So 2 must be the right child.
```

### Special inputs to keep in mind

- **An empty tree:** the text must show that there's nothing, and we have to get null back.
- **Negative numbers and numbers with several digits:** `-12` is one value, and not three signs. So we need a space between the values.
- **Equal values:** the tree may contain the same value twice.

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

### Words of a text

We write the values into the text with a space between them. Each piece between the spaces is called a **token**. To read the text, we take one token after the other:

| Language | Prepare | Next token | Text to number |
| --- | --- | --- | --- |
| C++ | `stringstream in(text)` | `in >> token` | `stoi(token)` |
| Java | `text.split(" ")` | `tokens[i++]` | `Integer.parseInt(token)` |
| Python | `iter(text.split())` | `next(tokens)` | `int(token)` |

Each of them remembers how far we've read. So every token is read exactly once.

## The solution: level by level, with a sign for "nothing"

### A first idea, and why it's wrong

Why not only write down the values, level by level?

```diagram
title: Two different trees, the same values
tree A: 1, 2 | on: 1
tree B: 1, null, 2 | on: 2
array only the values: 1, 2
text: Both trees would give the text "1 2". When we read it, we can't know whether 2 is the left or the right child.
```

So the text must also say where a child is **missing**. We write `#` for it.

```diagram
title: With the sign for "nothing", the texts are different
array tree A: 1, 2, #, #, # | off: 2, 3, 4 | hit: 1
array tree B: 1, #, 2, #, # | off: 1, 3, 4 | hit: 2
text: After the root, two tokens follow for every node: first its left child, then its right child.
```

### The intuition

The whole trick is **one rule** that both functions follow:

> [!IMPORTANT]
> Take a node out of the queue. The next **two** tokens belong to its left and its right child.

The writer writes these two tokens. The reader reads them. Both have a queue, and in both queues the nodes wait in the same order. So they always talk about the same node.

```diagram
title: Which tokens belong to which node?
tree: 5, 3, 8, null, null, 6
array text: 5, 3, 8, #, #, 6, #, #, # | on: 1, 2 | hit: 5, 6 | off: 3, 4, 7, 8 | under: root, of 5, of 5, of 3, of 3, of 8, of 8, of 6, of 6
text: First the root alone. Then the children of 5, the children of 3, the children of 8, and the children of 6: always two.
```

### The steps of serialize

1. If the tree is empty, return `"#"`.
2. Write the value of the root. Put the root into the queue.
3. While the queue isn't empty: take the front node out. For its left child, then for its right child:
   - If it's missing, write `#`.
   - Otherwise, write its value, and let it join the queue.

### The steps of deserialize

1. Read the first token. If it's `#`, return null.
2. Make the root out of it, and put it into the queue.
3. While the queue isn't empty: take the front node out. Read one token for the left child, then one for the right child:
   - If it's `#`, there's nothing to do. The child stays null.
   - Otherwise, make a new node, hang it onto this side, and let it join the queue.
4. Return the root.

### The code

```code
--- C++
#include <iostream>
#include <queue>
#include <sstream>
#include <string>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x, TreeNode* l = nullptr, TreeNode* r = nullptr)
        : val(x), left(l), right(r) {}
};

string serialize(TreeNode* root) {
    if (root == nullptr) return "#";
    string text = to_string(root->val);
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        TreeNode* node = q.front();
        q.pop();
        for (TreeNode* child : {node->left, node->right}) {
            if (child == nullptr) {
                text += " #";                        // nothing here
            } else {
                text += " " + to_string(child->val);
                q.push(child);
            }
        }
    }
    return text;
}

TreeNode* deserialize(string text) {
    stringstream in(text);
    string token;
    in >> token;                                     // the root
    if (token == "#") return nullptr;
    TreeNode* root = new TreeNode(stoi(token));
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        TreeNode* node = q.front();
        q.pop();
        in >> token;                                 // its left child
        if (token != "#") {
            node->left = new TreeNode(stoi(token));
            q.push(node->left);
        }
        in >> token;                                 // its right child
        if (token != "#") {
            node->right = new TreeNode(stoi(token));
            q.push(node->right);
        }
    }
    return root;
}

int main() {
    TreeNode* eight = new TreeNode(8, new TreeNode(6));
    TreeNode* root = new TreeNode(5, new TreeNode(3), eight);
    string text = serialize(root);
    cout << text << "\n";
    TreeNode* copy = deserialize(text);
    cout << copy->right->left->val << "\n";
    cout << serialize(copy) << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Queue;

class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int x) { val = x; }
    TreeNode(int x, TreeNode l, TreeNode r) { val = x; left = l; right = r; }
}

public class Main {
    static String serialize(TreeNode root) {
        if (root == null) return "#";
        StringBuilder text = new StringBuilder();
        text.append(root.val);
        Queue<TreeNode> q = new ArrayDeque<>();
        q.add(root);
        while (!q.isEmpty()) {
            TreeNode node = q.poll();
            TreeNode[] children = {node.left, node.right};
            for (TreeNode child : children) {
                if (child == null) {
                    text.append(" #");                   // nothing here
                } else {
                    text.append(" ").append(child.val);
                    q.add(child);
                }
            }
        }
        return text.toString();
    }

    static TreeNode deserialize(String text) {
        String[] tokens = text.split(" ");
        int i = 0;
        String token = tokens[i++];                      // the root
        if (token.equals("#")) return null;
        TreeNode root = new TreeNode(Integer.parseInt(token));
        Queue<TreeNode> q = new ArrayDeque<>();
        q.add(root);
        while (!q.isEmpty()) {
            TreeNode node = q.poll();
            token = tokens[i++];                         // its left child
            if (!token.equals("#")) {
                node.left = new TreeNode(Integer.parseInt(token));
                q.add(node.left);
            }
            token = tokens[i++];                         // its right child
            if (!token.equals("#")) {
                node.right = new TreeNode(Integer.parseInt(token));
                q.add(node.right);
            }
        }
        return root;
    }

    public static void main(String[] args) {
        TreeNode eight = new TreeNode(8, new TreeNode(6), null);
        TreeNode root = new TreeNode(5, new TreeNode(3), eight);
        String text = serialize(root);
        System.out.println(text);
        TreeNode copy = deserialize(text);
        System.out.println(copy.right.left.val);
        System.out.println(serialize(copy));
    }
}
--- Python
from collections import deque


class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def serialize(root):
    if root is None:
        return "#"
    parts = [str(root.val)]
    q = deque([root])
    while q:
        node = q.popleft()
        for child in (node.left, node.right):
            if child is None:
                parts.append("#")                    # nothing here
            else:
                parts.append(str(child.val))
                q.append(child)
    return " ".join(parts)


def deserialize(text):
    tokens = iter(text.split())
    token = next(tokens)                             # the root
    if token == "#":
        return None
    root = TreeNode(int(token))
    q = deque([root])
    while q:
        node = q.popleft()
        token = next(tokens)                         # its left child
        if token != "#":
            node.left = TreeNode(int(token))
            q.append(node.left)
        token = next(tokens)                         # its right child
        if token != "#":
            node.right = TreeNode(int(token))
            q.append(node.right)
    return root


eight = TreeNode(8, TreeNode(6))
root = TreeNode(5, TreeNode(3), eight)
text = serialize(root)
print(text)
copy = deserialize(text)
print(copy.right.left.val)
print(serialize(copy))
```

It prints:

```text
5 3 8 # # 6 # # #
6
5 3 8 # # 6 # # #
```

The second line shows that the 6 is in the right place in the new tree: left child of the right child. The third line is the text of the new tree. It's the same as the first one.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `return "#"` | the text for an empty tree | we'd read the value of null: crash |
| `text += " #"` | marks a missing child | different trees could have the same text |
| `" "` before the value | separates the tokens | 1 and 2 would become 12 |
| `q.push(child)` | only real nodes join | a missing node has no children |
| `in >> token` | reads the next token, exactly once | – |
| `token != "#"` | is there a child? | `stoi("#")` would be an error |
| `stoi(token)` | turns the text "8" into the number 8 | – |
| `node->left = …` | hangs the new node into the tree | the node would be lost |

Java uses a `StringBuilder`, and Python a list. With them, adding a piece is cheap. With normal strings, those languages would copy the whole text every time.

### Dry run 1: serialize

```diagram
title: Writing [5, 3, 8, null, null, 6]
step: The root is written, and joins the queue
tree: 5, 3, 8, null, null, 6 | on: 0
queue q: 5 | on: 0
array text: 5 | on: 0
step: Node 5: both children exist. Write 3 and 8. Both join.
tree: 5, 3, 8, null, null, 6 | off: 0 | on: 1, 2
queue q: 3, 8 | on: 0, 1
array text: 5, 3, 8 | on: 1, 2
step: Node 3: both children are missing. Write # two times.
tree: 5, 3, 8, null, null, 6 | off: 0, 1 | on: 2
queue q: 8 | on: 0
array text: 5, 3, 8, #, # | on: 3, 4
step: Node 8: the left child is 6, the right one is missing. Write 6 and #.
tree: 5, 3, 8, null, null, 6 | off: 0, 1, 2 | on: 5
queue q: 6 | on: 0
array text: 5, 3, 8, #, #, 6, # | on: 5, 6
step: Node 6: both children are missing. The queue is empty, so we're done.
tree: 5, 3, 8, null, null, 6 | off: 0, 1, 2, 5
queue q:
array text: 5, 3, 8, #, #, 6, #, #, # | on: 7, 8
text: The text is **"5 3 8 # # 6 # # #"**.
```

Line by line. Here, the text is drawn as a list of tokens:

```trace
title: serialize([5, 3, 8, null, null, 6])
lang: cpp
string text = to_string(root->val);
q.push(root);
while (!q.empty()) {
    TreeNode* node = q.front();
    q.pop();
    for (TreeNode* child : {node->left, node->right}) {
        if (child == nullptr) {
            text += " #";
        } else {
            text += " " + to_string(child->val);
            q.push(child);
        }
    }
}
return text;
===
1 | text=[5] | Write the root.
2 | q=[5] | The root joins.
5 | node=5 q=[] | 5 leaves the queue.
6 | child=3 | Its left child.
10 | text=[5,3] | Write its value.
11 | q=[3] | It joins.
6 | child=8 | Its right child.
10 | text=[5,3,8] | Write its value.
11 | q=[3,8] | It joins.
5 | node=3 q=[8] -child | 3 leaves the queue.
6 | child=null | It has no left child.
8 | text=[5,3,8,#] | Write the sign for "nothing".
6 | child=null | It has no right child.
8 | text=[5,3,8,#,#] | The same again.
5 | node=8 q=[] -child | 8 leaves the queue.
6 | child=6 | Its left child.
10 | text=[5,3,8,#,#,6] | Write its value.
11 | q=[6] | It joins.
6 | child=null | It has no right child.
8 | text=[5,3,8,#,#,6,#] | Write #.
5 | node=6 q=[] -child | 6 leaves the queue.
6 | child=null | It has no left child.
8 | text=[5,3,8,#,#,6,#,#] | Write #.
6 | child=null | It has no right child.
8 | text=[5,3,8,#,#,6,#,#,#] | Write #.
15 | -node -child | The queue is empty: return the text.
```

### Dry run 2: deserialize

Now the other way. The blue tokens are the ones that we're reading.

```diagram
title: Reading "5 3 8 # # 6 # # #"
step: The first token is 5. That's the root.
array text: 5, 3, 8, #, #, 6, #, #, # | on: 0
tree new tree: 5 | on: 0
queue q: 5 | on: 0
step: Node 5 reads 3 and 8: its left and its right child
array text: 5, 3, 8, #, #, 6, #, #, # | off: 0 | on: 1, 2
tree new tree: 5, 3, 8 | on: 1, 2 | path: 0-1, 0-2
queue q: 3, 8 | on: 0, 1
step: Node 3 reads # and #: it has no children
array text: 5, 3, 8, #, #, 6, #, #, # | off: 0, 1, 2 | on: 3, 4
tree new tree: 5, 3, 8
queue q: 8
step: Node 8 reads 6 and #: only a left child
array text: 5, 3, 8, #, #, 6, #, #, # | off: 0, 1, 2, 3, 4 | on: 5, 6
tree new tree: 5, 3, 8, null, null, 6 | on: 5 | path: 2-5
queue q: 6 | on: 0
step: Node 6 reads # and #. The queue is empty, and so is the text.
array text: 5, 3, 8, #, #, 6, #, #, # | off: 0, 1, 2, 3, 4, 5, 6 | on: 7, 8
tree new tree: 5, 3, 8, null, null, 6 | hit: 0, 1, 2, 5
queue q:
text: The new tree is finished. It has the same form and the same values as the old one.
```

| Node from the queue | Token for left | Token for right | Queue afterwards |
| --- | --- | --- | --- |
| 5 | 3 | 8 | 3, 8 |
| 3 | # | # | 8 |
| 8 | 6 | # | 6 |
| 6 | # | # | empty |

Compare the queue with the one in dry run 1: it's the same after every node.

### Why does it work?

At the start, both queues hold only the root. In every round, the writer writes two tokens for its front node, and the reader reads exactly these two tokens for **its** front node. Both let the same children join, in the same order. So the queues stay the same, round after round. That means that every token is read for the node that it was written for.

### Time and space

Let n be the number of nodes.

**How long is the text?** The root has one token, and each of the n nodes writes two more. That's `2n + 1` tokens. In the example: 2 · 4 + 1 = 9.

**Time: O(n)** for both functions. Every node joins the queue once, and every token is written and read once.

**Space: O(n)** for the text and for the queue.

## Edge cases

### An empty tree

`serialize` returns `"#"`. `deserialize` reads `#` as the first token, and returns null.

### One node

```diagram
title: root = [-12]
tree: -12
array text: -12, #, # | off: 1, 2
text: Because of the spaces, -12 stays together as one token.
```

### A chain

```diagram
title: root = [1, null, 2, null, 3]
tree: 1, null, 2, null, 3
array text: 1, #, 2, #, 3, #, # | off: 1, 3, 5, 6
text: A chain of 3 nodes has 2 · 3 + 1 = 7 tokens. It never gets longer than that, however deep the tree is.
```

### Equal values

`[7, 7, null, 7]` isn't a problem. The place of a token in the text decides where the node belongs, and not its value.

## Common mistakes

> [!MISTAKE]
> **Not marking the missing children.** Then different trees have the same text, and nobody can tell them apart.

> [!MISTAKE]
> **Writing the values without a space.** `1`, `2` and `12` can't be told apart then.

> [!MISTAKE]
> **Letting missing children join the queue when reading.** They have no tokens in the text. The reader would take the tokens of other nodes.

> [!MISTAKE]
> **Reading the right child before the left one.** Writer and reader must use the same order.

> [!MISTAKE]
> **In Java: putting null into an `ArrayDeque`.** It doesn't allow null and stops with an error. Our code only puts real nodes into it.

## In an interview

### How to recognise it

- You have to save, send or copy a structure: "Design an algorithm to serialize…".
- The question behind it is always: what must be in the text so that it has **only one** meaning?

### What to say

1. "The values alone aren't enough. I also have to mark missing children."
2. "I write the tree level by level: two tokens for every node."
3. "The reader uses the same queue, and reads two tokens for every node."
4. "That's O(n) time and space for both."

### Questions they may ask next

**"Can you do it with recursion?"** Yes: write the node, then the left subtree, then the right subtree, with `#` for null. The reader does the same. It's shorter, but for a chain of 100,000 nodes the recursion could get too deep.

**"How is it shorter for a binary search tree?"** In a BST, the values in preorder are enough, without any `#`. The order of the values already tells you where each node belongs.

**"Can you make the text shorter?"** The `#` signs at the very end could be left out, if the reader treats the end of the text like `#`.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Serialize and Deserialize BST | the same task, without the signs |
| Construct Binary Tree from Preorder and Inorder | also builds a tree from lists |
| Encode and Decode Strings | a text that has only one meaning |
| Find Duplicate Subtrees | compares subtrees by their texts |

## Check yourself

```quiz
Why do we write # for missing children?
- To make the text longer
+ So that every tree has its own text
- To find the leaves faster
> Without it, [1, 2] and [1, null, 2] would look the same.
```

```quiz
How many tokens does the text of a tree with 10 nodes have?
- 10
- 20
+ 21
> 2 · 10 + 1 = 21: one for the root, and two for every node.
```

```quiz
What's the text of the tree [4, null, 9]?
- 4 9 # # #
+ 4 # 9 # #
- 4 # 9
> First the root 4. It has no left child (#) and the right child 9. Then 9 has no children: # #.
```

```quiz
The reader takes a node out of the queue. How many tokens does it read now?
- 1
+ 2
- It depends on the node
> Always two: one for the left child and one for the right child.
```

```quiz
Which tree does the text "2 # 3 1 # # #" describe?
+ 2 with the right child 3, which has the left child 1
- 2 with the left child 3, which has the right child 1
- 2 with the children 3 and 1
> 2 reads # and 3. Then 3 reads 1 and #. Then 1 reads # and #.
```
