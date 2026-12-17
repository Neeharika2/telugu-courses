## What is a trie?

A **trie** stores strings one character per edge. Start at the empty root. Following a path spells a prefix. A star marks the end of a stored word.

```
          root
         /    \
        c      d
        |      |
        a      o
       / \     |
      r*  t*   g*
      |
      t*
```

The words are **car, cart, cat, dog**. The first three share the path `ca`. The node for `car` has both a star and a child.

## One walk, three questions

```boxes
title: Follow c, then a
path exists = yes : prefix : ca starts at least one word
end marker = no : exact : ca itself was never inserted
next letters = r and t : branch : either can continue the prefix
```

| Operation | What to do at a missing edge | What to do after the last character |
| --- | --- | --- |
| Insert | Create a child | Mark a word ending |
| Search | Return false | Check the end marker |
| Starts with | Return false | Return true |
| Shortest root | Keep the original word | Stop early at the first marker |

## Build the shared path

The root represents the empty prefix. Each node below it represents exactly one longer prefix. Here is the insertion routine. The C++ examples use value-owned child maps so the tree is released with its root.

```code
--- C++
struct Node {
    map<char, Node> child;
    bool end = false;
};

void insert(Node& root, const string& word) {
    Node* p = &root;
    for (char c : word) p = &p->child[c];
    p->end = true;
}
--- Java
static class Node {
    Map<Character, Node> child = new HashMap<>();
    boolean end;
}
static void insert(Node root, String word) {
    Node p = root;
    for (char c : word.toCharArray())
        p = p.child.computeIfAbsent(c, key -> new Node());
    p.end = true;
}
--- Python
class Node:
    def __init__(self):
        self.child = {}
        self.end = False

def insert(root, word):
    p = root
    for c in word:
        if c not in p.child:
            p.child[c] = Node()
        p = p.child[c]
    p.end = True
```

### Dry run

```trace
title: Insert cart after car
lang: cpp
Node* p = &root;
for (char c : word) p = &p->child[c];
p->end = true;
===
1 | word=cart p=root nodes=4 | Count the root and the existing c, a, r nodes.
2 | c=c p=c | Reuse c.
2 | c=a p=ca | Reuse a.
2 | c=r p=car | The earlier word still ends here.
2 | c=t p=cart nodes=5 | Create just one child.
3 | end=true | Both car and cart are now words.
```

## How much does a trie cost?

A word of length L takes L steps. With a fixed lowercase alphabet each child lookup takes bounded time. A child array uses 26 slots per node. A map stores only existing edges. For a variable alphabet of size A, an ordered map takes O(log(A+1)) per step.

For S total characters there are at most S + 1 nodes, including the root. Shared prefixes reduce this count. If all you need is exact membership, a hash set is usually simpler.

## What changes from problem to problem?

| Problem | What to remember at each node |
| --- | --- |
| Longest common prefix | Number of children and word endings |
| Implement Trie | Exact end marker |
| Wildcard search | All children to explore for a dot |
| Replace words | The first end marker on the path |
| Search suggestions | Up to three sorted completions |
| Map Sum | Total value of keys passing through |
| Maximum XOR | Two possible bit edges |
| Word Search II | Which prefix the board walk has reached |

## Common mistakes

> [!MISTAKE]
> Treating every visited prefix as a word. The path for `ca` exists without a star.

> [!MISTAKE]
> Creating children during lookup. Use a presence check before indexing a C++ map.

> [!MISTAKE]
> Sharing a single mutable children map between nodes. Every prefix needs its own outgoing edges.

## Quick check

```quiz
How many new nodes does inserting cat after car require?
+ 1
- 0
- 2
- 3
> The c and a nodes already exist. Only t is new.
```

```quiz
Can a stored word end at an internal node?
+ Yes
- Only at the root
- Only with two children
- Never
> The r in car is terminal and also leads to cart.
```
