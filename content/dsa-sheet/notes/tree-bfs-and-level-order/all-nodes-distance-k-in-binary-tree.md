## Understand the problem

You get a binary tree, one of its nodes (the **target**) and a number `k`. Find all the nodes that are exactly `k` steps away from the target.

One step goes along one line of the tree. You may go **down** to a child, and you may also go **up** to the parent.

**Input:** `root`, the node `target`, and `k`, which is 0 or bigger. The target is in the tree, and all the values are different.

**Output:** a list with the values of all the nodes at distance `k`, in any order.

### Example 1

```diagram
title: root = [7, 2, 9, 5, 4, null, 1, null, null, 8, 6], target = 2, k = 2
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | on: 1 | hit: 9, 10, 2 | at: target=1 | note: 0=1, 3=1, 4=1, 9=2, 10=2, 2=2, 6=3
text: The number below a node is its distance from 2. The nodes 8, 6 and 9 have the distance 2. The output is **[8, 6, 9]**.
```

Look at the 9: the way goes **up** to 7 first, and then down again. That's the difficult part of this problem.

### Example 2

```diagram
title: The same tree, target = 1, k = 3
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | on: 6 | hit: 1 | at: target=6 | path: 2-6, 0-2, 0-1
text: 1 → 9 → 7 → 2. That's the only node 3 steps away. The output is **[2]**.
```

### Special inputs to keep in mind

- **k = 0:** only the target itself is 0 steps away.
- **k is too big:** there's no such node. The answer is an empty list.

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

### A hash map and a hash set, in short

- A **hash map** stores pairs: for a **key**, it gives you a **value**. We'll ask it: "Who's the parent of this node?"
- A **hash set** stores things without a value. We'll ask it: "Have I been at this node already?"

Both answer in O(1) time on average: one small step, however much is stored in them.

```diagram
title: The parent of every node
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6
map parent: 2 > 7, 9 > 7, 5 > 2, 4 > 2, 1 > 9, 8 > 4, 6 > 4
text: The arrow means "has the parent". The root 7 has no parent, so it has the parent null.
```

## The solution: walk in all directions from the target

### The intuition

Throw a stone into the water. The waves go away from it in circles: first one step, then two steps, then three. We do the same from the target. After `k` waves, we have exactly the nodes at distance `k`.

```diagram
title: The waves around 2
step: Wave 0: only the target
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | hit: 1
step: Wave 1: one step down or up
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | off: 1 | hit: 0, 3, 4 | path: 1-3, 1-4, 0-1
step: Wave 2: one step further, away from the target
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | off: 0, 1, 3, 4 | hit: 2, 9, 10 | path: 4-9, 4-10, 0-2
```

A wave is the same as a level: all its nodes have the same distance. So the queue with the saved `size` works here, too. But there are two new problems.

### Problem 1: how do we get up?

A node knows its children, but not its parent. So we prepare a map first: we walk through the whole tree once, and write down the parent of every node.

After that, every node has up to **three** neighbours: left child, right child, and parent.

### Problem 2: how do we avoid going back?

From 2, we go down to 4. One of the neighbours of 4 is its parent: 2! Without care, the next wave would go back to the target.

So we remember every node that we have seen, in a set. A node joins the queue only if it's new.

```diagram
title: Without a set, the wave comes back
tree: 2, 5, 4 | on: 0, 2 | path: 0-2
text: 2 → 4 → 2 would count as 2 steps. But the distance from 2 to itself is 0.
```

### The steps

1. Walk through the tree, and store the parent of every node in a map.
2. Put the target into the queue and into the set `seen`.
3. Repeat `k` times, as long as the queue isn't empty:
   - Write down `size`, the number of nodes in this wave.
   - `size` times: take the front node out. Look at its left child, its right child and its parent. Each one that exists and isn't in `seen` joins the queue and the set.
4. Now the queue contains exactly the nodes at distance `k`. Return their values.

### The code

```code
--- C++
#include <iostream>
#include <queue>
#include <unordered_map>
#include <unordered_set>
#include <vector>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x, TreeNode* l = nullptr, TreeNode* r = nullptr)
        : val(x), left(l), right(r) {}
};

using Parents = unordered_map<TreeNode*, TreeNode*>;  // node -> its parent

void storeParents(TreeNode* node, TreeNode* above, Parents& parent) {
    if (node == nullptr) return;
    parent[node] = above;
    storeParents(node->left, node, parent);
    storeParents(node->right, node, parent);
}

vector<int> distanceK(TreeNode* root, TreeNode* target, int k) {
    Parents parent;
    storeParents(root, nullptr, parent);              // the root has no parent
    queue<TreeNode*> q;
    unordered_set<TreeNode*> seen;
    q.push(target);
    seen.insert(target);
    while (k > 0 && !q.empty()) {
        int size = q.size();                          // one wave
        for (int i = 0; i < size; i++) {
            TreeNode* node = q.front();
            q.pop();
            for (TreeNode* next : {node->left, node->right, parent[node]}) {
                if (next == nullptr || seen.count(next)) continue;
                seen.insert(next);                    // it's new
                q.push(next);
            }
        }
        k--;                                          // one step further
    }
    vector<int> result;
    while (!q.empty()) {                              // the last wave
        result.push_back(q.front()->val);
        q.pop();
    }
    return result;
}

int main() {
    TreeNode* four = new TreeNode(4, new TreeNode(8), new TreeNode(6));
    TreeNode* two = new TreeNode(2, new TreeNode(5), four);
    TreeNode* nine = new TreeNode(9, nullptr, new TreeNode(1));
    TreeNode* root = new TreeNode(7, two, nine);
    for (int value : distanceK(root, two, 2)) cout << value << " ";
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Set;

class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int x) { val = x; }
    TreeNode(int x, TreeNode l, TreeNode r) { val = x; left = l; right = r; }
}

public class Main {
    static void storeParents(TreeNode node, TreeNode above,
                             Map<TreeNode, TreeNode> parent) {
        if (node == null) return;
        parent.put(node, above);
        storeParents(node.left, node, parent);
        storeParents(node.right, node, parent);
    }

    static List<Integer> distanceK(TreeNode root, TreeNode target, int k) {
        Map<TreeNode, TreeNode> parent = new HashMap<>();      // node -> its parent
        storeParents(root, null, parent);                      // the root has no parent
        Queue<TreeNode> q = new ArrayDeque<>();
        Set<TreeNode> seen = new HashSet<>();
        q.add(target);
        seen.add(target);
        while (k > 0 && !q.isEmpty()) {
            int size = q.size();                               // one wave
            for (int i = 0; i < size; i++) {
                TreeNode node = q.poll();
                TreeNode[] neighbours = {node.left, node.right, parent.get(node)};
                for (TreeNode next : neighbours) {
                    if (next == null || seen.contains(next)) continue;
                    seen.add(next);                            // it's new
                    q.add(next);
                }
            }
            k--;                                               // one step further
        }
        List<Integer> result = new ArrayList<>();
        for (TreeNode node : q) result.add(node.val);          // the last wave
        return result;
    }

    public static void main(String[] args) {
        TreeNode four = new TreeNode(4, new TreeNode(8), new TreeNode(6));
        TreeNode two = new TreeNode(2, new TreeNode(5), four);
        TreeNode nine = new TreeNode(9, null, new TreeNode(1));
        TreeNode root = new TreeNode(7, two, nine);
        System.out.println(distanceK(root, two, 2));
    }
}
--- Python
from collections import deque


class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def store_parents(node, above, parent):
    if node is None:
        return
    parent[node] = above                          # node -> its parent
    store_parents(node.left, node, parent)
    store_parents(node.right, node, parent)


def distance_k(root, target, k):
    parent = {}
    store_parents(root, None, parent)             # the root has no parent
    q = deque([target])
    seen = {target}
    while k > 0 and q:
        for _ in range(len(q)):                   # one wave
            node = q.popleft()
            for neighbour in (node.left, node.right, parent[node]):
                if neighbour is None or neighbour in seen:
                    continue
                seen.add(neighbour)               # it's new
                q.append(neighbour)
        k -= 1                                    # one step further
    return [node.val for node in q]               # the last wave


four = TreeNode(4, TreeNode(8), TreeNode(6))
two = TreeNode(2, TreeNode(5), four)
nine = TreeNode(9, None, TreeNode(1))
root = TreeNode(7, two, nine)
print(distance_k(root, two, 2))
```

It prints `8 6 9`. Java and Python put brackets and commas around it: `[8, 6, 9]`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `storeParents` | writes down the parent of every node | we couldn't go up |
| `seen.insert(target)` | the target is known from the start | the second wave would come back to it |
| `k > 0` | one round for every step | – |
| `!q.empty()` | stops if there are no more nodes | – |
| `size` | the number of nodes in this wave | nodes of the next wave would be mixed in |
| left, right, parent | all three directions | – |
| `seen.count(next)` | was it seen already? Then skip it | the walk would go back and forth |
| `k--` | one step further away | – |

`continue` means: skip the rest of this round, and go on with the next neighbour.

The map and the set store the **nodes** themselves (their place in memory), and not the values.

### Dry run: target = 2, k = 2

The map of the parents is ready: 2 → 7, 9 → 7, 5 → 2, 4 → 2, 1 → 9, 8 → 4, 6 → 4.

```diagram
title: Two waves
step: Start: the queue holds only the target
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | hit: 1
queue q: 2 | hit: 0
vars: k = 2
set seen: 2
step: Wave 1: the neighbours of 2 are 5, 4 and the parent 7. All are new.
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | off: 1 | hit: 0, 3, 4 | path: 1-3, 1-4, 0-1
queue q: 5, 4, 7 | hit: 0, 1, 2
vars: k = 1
set seen: 2, 5, 4, 7 | on: 1, 2, 3
step: Wave 2, node 5: no children, and its parent 2 is in seen. Nobody joins.
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | off: 1, 3 | hit: 0, 4
queue q: 4, 7
step: Wave 2, node 4: its children 8 and 6 are new. Its parent 2 is in seen.
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | off: 1, 3, 4 | hit: 0 | on: 9, 10 | path: 4-9, 4-10
queue q: 7, 8, 6 | hit: 0 | on: 1, 2
step: Wave 2, node 7: its left child 2 is in seen. Its right child 9 is new. It has no parent.
tree: 7, 2, 9, 5, 4, null, 1, null, null, 8, 6 | off: 0, 1, 3, 4 | on: 2, 9, 10 | path: 4-9, 4-10, 0-2
queue q: 8, 6, 9 | on: 0, 1, 2
vars: k = 0 | hit: 0
set seen: 2, 5, 4, 7, 8, 6, 9 | on: 4, 5, 6
text: k is 0, so stop. The queue is the answer: **[8, 6, 9]**. The node 1 was never reached. It's 3 steps away.
```

Line by line:

```trace
title: target = 2, k = 2
lang: cpp
q.push(target);
seen.insert(target);
while (k > 0 && !q.empty()) {
    int size = q.size();
    for (int i = 0; i < size; i++) {
        TreeNode* node = q.front();
        q.pop();
        for (TreeNode* next : {node->left, node->right, parent[node]}) {
            if (next == nullptr || seen.count(next)) continue;
            seen.insert(next);
            q.push(next);
        }
    }
    k--;
}
===
1 | k=2 q=[2] | The target joins.
2 | seen={2} | Remember it.
4 | size=1 | Wave 0 has one node.
7 | i=0 node=2 q=[] | 2 leaves the queue.
8 | next=5 | Its left child.
11 | seen={2,5} q=[5] | It's new: it joins.
8 | next=4 | Its right child.
11 | seen={2,5,4} q=[5,4] | It's new: it joins.
8 | next=7 | Its parent.
11 | seen={2,5,4,7} q=[5,4,7] | It's new: it joins.
14 | k=1 -i -node -next | One step is done.
4 | size=3 | Wave 1 has three nodes.
7 | i=0 node=5 q=[4,7] | 5 leaves the queue.
8 | next=2 | Both children are null. The parent is 2.
9 | | 2 is in seen: skip it.
7 | i=1 node=4 q=[7] | 4 leaves the queue.
8 | next=8 | Its left child.
11 | seen={2,5,4,7,8} q=[7,8] | It's new: it joins.
8 | next=6 | Its right child.
11 | seen={2,5,4,7,8,6} q=[7,8,6] | It's new: it joins.
8 | next=2 | Its parent.
9 | | 2 is in seen: skip it.
7 | i=2 node=7 q=[8,6] | 7 leaves the queue.
8 | next=2 | Its left child.
9 | | 2 is in seen: skip it.
8 | next=9 | Its right child.
11 | seen={2,5,4,7,8,6,9} q=[8,6,9] | It's new: it joins. (The parent of 7 is null.)
14 | k=0 -i -node -next | Two steps are done.
3 | | k is 0: stop. The queue holds the answer 8, 6, 9.
```

### Why does it work?

In a tree, there's exactly one way from the target to any other node. In every wave, we go one step further along all the ways at the same time. The set makes sure that we never turn around. So after `k` waves, the queue holds exactly the nodes whose way has `k` steps.

### Time and space

Let n be the number of nodes.

**Time: O(n).** Storing the parents visits every node once. The waves visit every node at most once, and look at no more than 3 neighbours each time. The map and the set take O(1) on average.

**Space: O(n)** for the map with the parents, the set and the queue.

## Edge cases

### k = 0

The loop doesn't run. The queue still holds the target. The result is **[2]** for the target 2.

### k is too big

```diagram
title: target = 1, k = 5 in the tree [7, 2, 1]
tree: 7, 2, 1 | on: 2
text: After two waves, all the nodes are seen. In the next round, nobody joins, and the queue is empty. The result is **[]**.
```

### The target is the root

Then there's no way up. The waves are simply the levels of the tree.

### The target is a leaf

Then the first step can only go up, to the parent.

## Common mistakes

> [!MISTAKE]
> **Only looking below the target.** Then the nodes on the other side, like the 9 in Example 1, are missing.

> [!MISTAKE]
> **Forgetting the set `seen`.** The walk goes back to nodes that it already knows, and their distances are wrong.

> [!MISTAKE]
> **Marking a node only when it leaves the queue.** Mark it when it joins. Otherwise, in structures with several ways to a node, it could join twice. It's a good habit for graphs.

> [!MISTAKE]
> **Counting one round too many.** After round 1, the queue holds the nodes at distance 1. So for distance k, we need exactly k rounds.

## In an interview

### How to recognise it

- You have to walk in a tree **upwards**, too.
- "Exactly k steps away" or "how long does it take to reach every node": that's BFS from this point.
- With the parent links, the tree becomes a **graph**: a net of points where you can go in every direction.

### What to say

1. "I store the parent of every node first, so that I can go up."
2. "Then I do a BFS from the target, with three neighbours for every node."
3. "A set keeps me from going back."
4. "After k rounds, the queue is the answer."
5. "That's O(n) time and O(n) space."

### Questions they may ask next

**"Can you do it without the parent map?"** Yes, with recursion. A function returns how far a node is above the target. At every ancestor of the target, you collect the nodes on the **other** side with the remaining distance. It's O(n) as well, but easier to get wrong.

**"How long does it take until a fire that starts at the target burns the whole tree?"** Do the same, and count the rounds until nobody joins any more. That's the problem Amount of Time for Binary Tree to Be Infected.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Time for a Binary Tree to Be Infected | the same waves, until the end |
| Closest Leaf in a Binary Tree | BFS up and down, until the first leaf |
| Binary Tree Level Order Traversal | the waves start at the root |
| Lowest Common Ancestor | also about ways that go up and down |

## Check yourself

```quiz
How many neighbours can a node have here?
- 1
- 2
+ 3
> Left child, right child and parent.
```

```quiz
The target is 8 in Example 1. Which node is 1 step away?
+ 4
- 6
- 2
> 8 is a leaf, so the only step goes up to its parent 4.
```

```quiz
And which nodes are 2 steps away from 8?
- Only 2
+ 6 and 2
- 5 and 7
> From 4, you can go to the other child 6, or up to 2.
```

```quiz
What does the queue hold after k rounds?
+ Exactly the nodes at distance k
- All the nodes up to distance k
- The parents
> All the nearer nodes have already left it.
```

```quiz
Why do we need the set?
- To sort the nodes
+ So that the walk doesn't go back
- To find the parent
> Every child has its parent as a neighbour, and we may have just come from there.
```
