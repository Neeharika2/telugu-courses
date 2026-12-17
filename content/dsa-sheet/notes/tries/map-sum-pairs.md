## The problem

Implement `MapSum` for lowercase keys. `insert(key, val)` **replaces** any old value of the key. `sum(prefix)` returns the total of the current values of all keys beginning with that prefix.

> [!EXAMPLE]
> **Input:** insert("apple", 3), sum("ap"), insert("app", 2), sum("ap"), insert("apple", 1), sum("ap")
>
> **Output:** [3, 5, 3]
>
> The last insertion replaces 3 with 1. The total becomes 1 + 2 = 3.

## 1. Brute force — scan the map

**Idea.** A dictionary naturally handles replacement. On a query, inspect each key and add its value only when the prefix matches. Even a prefix that matches nothing requires a full scan.

```code
--- C++
class MapSum {
    unordered_map<string,int> values;
public:
    void insert(const string& key, int val) { values[key] = val; }
    int sum(const string& prefix) {
        int total = 0;
        for (const auto& [key, val] : values)
            if (key.compare(0, prefix.size(), prefix) == 0) total += val;
        return total;
    }
};
--- Java
static class MapSum {
    Map<String, Integer> values = new HashMap<>();
    void insert(String key, int val) { values.put(key, val); }
    int sum(String prefix) {
        int total = 0;
        for (var e : values.entrySet())
            if (e.getKey().startsWith(prefix)) total += e.getValue();
        return total;
    }
}
--- Python
class MapSum:
    def __init__(self):
        self.values = {}

    def insert(self, key, val):
        self.values[key] = val

    def sum(self, prefix):
        return sum(v for k, v in self.values.items() if k.startswith(prefix))
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(L) expected insert, O(n(P+1)) query** | Hash L letters or check a prefix of length P against n keys. |
| Space | **O(S)** | S total characters in distinct keys. |

## 2. Optimal — update trie totals by the difference

**Idea.** At each node store the total for the prefix ending there. An update to apple affects exactly the root, a, ap, app, appl and apple.

1. Look up the old value of the **exact key**, using zero for a new key.
2. Compute `delta = newValue - oldValue`. Store the new value in the map.
3. Add delta to the root and every node on the key path.
4. For a query, return the total at the prefix node or zero if any edge is missing.

```
                 a    ap    app    appl    apple
apple = 3        3     3      3       3        3
app   = 2        5     5      5       3        3
apple = 1        3     3      3       1        1
```

The node for app contains both keys’ contributions. Its total cannot tell you what app alone used to be worth.

### Dry run

```trace
title: Overwrite apple from 3 to 1 while app stays 2
lang: cpp
int delta = val - values[key];
values[key] = val;
Node* p = &root;
p->total += delta;
for (char c : key) {
    p = &p->child[c];
    p->total += delta;
}
===
1 | key=apple val=1 old=3 delta=-2 | Remove two from every affected total.
2 | appleValue=1 appValue=2 | Save the new exact value.
3 | p=root | Before the update the root held 5.
4 | total=3 | Root total becomes 3.
7 | p=a total=3 | Both keys use a.
7 | p=ap total=3 | sum(ap) will return 3.
7 | p=app total=3 | This node still includes app’s own 2.
7 | p=appl total=1 | Only apple uses this node.
7 | p=apple total=1 | Finish the path.
```

```code
--- C++
class MapSum {
    struct Node {
        map<char, Node> child;
        int total = 0;
    } root;
    unordered_map<string,int> values;
public:
    void insert(const string& key, int val) {
        int delta = val - values[key];
        values[key] = val;
        Node* p = &root;
        p->total += delta;
        for (char c : key) {
            p = &p->child[c];
            p->total += delta;
        }
    }
    int sum(const string& prefix) const {
        const Node* p = &root;
        for (char c : prefix) {
            auto it = p->child.find(c);
            if (it == p->child.end()) return 0;
            p = &it->second;
        }
        return p->total;
    }
};
--- Java
static class MapSum {
    static class Node {
        Map<Character, Node> child = new HashMap<>();
        int total;
    }
    Node root = new Node();
    Map<String, Integer> values = new HashMap<>();
    void insert(String key, int val) {
        int delta = val - values.getOrDefault(key, 0);
        values.put(key, val);
        Node p = root;
        p.total += delta;
        for (int i = 0; i < key.length(); i++) {
            p = p.child.computeIfAbsent(key.charAt(i), c -> new Node());
            p.total += delta;
        }
    }
    int sum(String prefix) {
        Node p = root;
        for (int i = 0; i < prefix.length(); i++) {
            p = p.child.get(prefix.charAt(i));
            if (p == null) return 0;
        }
        return p.total;
    }
}
--- Python
class Node:
    def __init__(self):
        self.child = {}
        self.total = 0

class MapSum:
    def __init__(self):
        self.root = Node()
        self.values = {}

    def insert(self, key, val):
        delta = val - self.values.get(key, 0)
        self.values[key] = val
        p = self.root
        p.total += delta
        for c in key:
            if c not in p.child:
                p.child[c] = Node()
            p = p.child[c]
            p.total += delta

    def sum(self, prefix):
        p = self.root
        for c in prefix:
            if c not in p.child:
                return 0
            p = p.child[c]
        return p.total
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(L) expected insert, O(P+1) query** | Hash the key and walk one path. Child operations use a fixed alphabet. |
| Space | **O(S+1)** | The map and trie grow with distinct keys. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Brute force — scan the map | O(L) expected insert, O(n(P+1)) query | O(S) | Mostly writes and few sums. |
| Optimal — update trie totals by the difference | O(L) expected insert, O(P+1) query | O(S+1) | Frequent prefix totals and updates. |

## Important points

> [!IMPORTANT]
> A replacement with the same value has delta zero.

> [!TIP]
> Updating the root also supports an empty prefix query.

> [!NOTE]
> Negative deltas are normal even when all stored values are positive.

## Common mistakes

> [!MISTAKE]
> Adding the full value again double counts earlier insertions.

> [!MISTAKE]
> Reading the old value after overwriting it makes every delta zero.

> [!MISTAKE]
> Updating only the last node leaves shorter prefix totals stale.

## Check yourself

```quiz
Insert car = 5, cart = 2, then car = 1. What is sum("car")?
+ 3
- 8
- 1
- 7
> The exact key now contributes 1 and cart contributes 2.
```

```quiz
A key changes from 9 to 4. What reaches every prefix node?
+ -5
- 4
- 5
- 13
> The change is 4 − 9, so every affected total decreases by five.
```
