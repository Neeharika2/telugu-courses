## The problem

Write a **codec**. `serialize` turns a binary tree into a string. `deserialize` reads that string and rebuilds a tree with the same values and shape. You choose the format.

> [!EXAMPLE]
> **Input:** root = [1, null, 2, -3]
>
> **Output:** `"1 # 2 -3 # # #"` → [1, null, 2, -3]
>
> The first # reserves the missing left child of 1. The next value, 2, belongs on the right.

## How to think about it

```
    1          1
     \        /
      2      2
     /      /
   -3     -3
```

Both trees give the same list of values in BFS order. To tell them apart, **record empty slots**.

1. **Write** the root, then the two children of each real parent in queue order. Write `#` for an empty slot and never expand it.
2. **Read** the first token as the root. A single `#` means an empty tree.
3. Pop a real parent, consume exactly two tokens in left-to-right order, and enqueue each real child.

> [!TIP]
> The writer and reader visit real parents in exactly the same order. That is why the next two tokens always belong to the parent at the front.

## Dry run

```trace
title: Decode 1 # 2 -3 # # #
lang: cpp
while (!q.empty()) {
    auto u = q.front(); q.pop();
    u->left = read();
    u->right = read();
    if (u->left) q.push(u->left);
    if (u->right) q.push(u->right);
}
===
1 | q=[1] i=1 | The root consumed token 0.
2 | u=1 q=[] | Read its pair.
3 | left=null i=2 | The marker still consumes a token.
4 | right=2 i=3 | Attach 2 on the right.
6 | q=[2] | Only real parents enter the reader queue.
2 | u=2 q=[] | Read the next pair.
3 | left=-3 i=4 | Parse the signed value.
4 | right=null i=5 | Missing right child.
5 | q=[-3] | One parent remains.
2 | u=-3 q=[] | Process the leaf.
3 | left=null i=6 | Empty left slot.
4 | right=null i=7 | All tokens consumed.
1 | q=[] | Return the saved root.
```

## Code

```code
--- C++
class Codec {
public:
    string serialize(TreeNode* root) {
        ostringstream out;
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            auto u = q.front(); q.pop();
            if (out.tellp() > 0) out << ' ';
            if (!u) {
                out << '#';
                continue;
            }
            out << u->val;
            q.push(u->left);
            q.push(u->right);
        }
        return out.str();
    }

    TreeNode* deserialize(string data) {
        istringstream in(data);
        auto read = [&]() -> TreeNode* {
            string s;
            in >> s;
            return s == "#" ? nullptr : new TreeNode(stoi(s));
        };
        auto root = read();
        if (!root) return nullptr;
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            auto u = q.front(); q.pop();
            u->left = read();
            u->right = read();
            if (u->left) q.push(u->left);
            if (u->right) q.push(u->right);
        }
        return root;
    }
};
--- Java
static class Codec {
    String serialize(TreeNode root) {
        StringJoiner out = new StringJoiner(" ");
        Queue<TreeNode> q = new LinkedList<>();
        q.offer(root);
        while (!q.isEmpty()) {
            TreeNode u = q.poll();
            if (u == null) {
                out.add("#");
                continue;
            }
            out.add(Integer.toString(u.val));
            q.offer(u.left);
            q.offer(u.right);
        }
        return out.toString();
    }

    TreeNode read(String s) {
        return s.equals("#") ? null : new TreeNode(Integer.parseInt(s));
    }

    TreeNode deserialize(String data) {
        String[] tokens = data.split(" ");
        TreeNode root = read(tokens[0]);
        if (root == null) return null;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        int i = 1;
        while (!q.isEmpty()) {
            TreeNode u = q.poll();
            u.left = read(tokens[i++]);
            u.right = read(tokens[i++]);
            if (u.left != null) q.offer(u.left);
            if (u.right != null) q.offer(u.right);
        }
        return root;
    }
}
--- Python
from collections import deque

class Codec:
    def serialize(self, root):
        tokens = []
        q = deque([root])
        while q:
            u = q.popleft()
            if u is None:
                tokens.append("#")
                continue
            tokens.append(str(u.val))
            q.extend([u.left, u.right])
        return " ".join(tokens)

    def deserialize(self, data):
        tokens = iter(data.split())

        def read():
            s = next(tokens)
            return None if s == "#" else TreeNode(int(s))

        root = read()
        if root is None:
            return None
        q = deque([root])
        while q:
            u = q.popleft()
            u.left = read()
            u.right = read()
            if u.left:
                q.append(u.left)
            if u.right:
                q.append(u.right)
        return root
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One root token plus two tokens per real node, assuming fixed-width integers. |
| Space | **O(n)** | The queue and token buffers are linear. |

## Important points

> [!IMPORTANT]
> The reader expects complete strings produced by this writer, including trailing markers.

> [!TIP]
> Java’s LinkedList accepts null entries for writing. ArrayDeque works for the reader because it stores only real nodes.

> [!NOTE]
> Test a round trip by comparing structure and values, since the rebuilt nodes have new identities.

## Common mistakes

> [!MISTAKE]
> Dropping a middle marker shifts the children that follow.

> [!MISTAKE]
> Expanding a missing child into two more missing children keeps the queue alive forever.

> [!MISTAKE]
> Reading one character at a time breaks negative and multi-digit values.

## Check yourself

```quiz
How is a single node with value 10 written?
+ 10 # #
- 10
- 1 0 #
- # 10 #
> The root is followed by two empty child slots.
```

```quiz
How many tokens represent four real nodes?
+ 9
- 4
- 8
- 7
> The root takes one token and the four parents supply eight child slots.
```
