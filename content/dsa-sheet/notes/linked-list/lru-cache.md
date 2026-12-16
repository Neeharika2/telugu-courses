## The problem

A **cache** is a small, fast store with room for only `capacity` items. When it's full and a new item arrives, something has to go. An **LRU** cache removes the **least recently used** item: the one nobody has touched for the longest time.

Build a class `LRUCache` with:

- `LRUCache(capacity)`: start with an empty cache
- `get(key)`: return the value, or -1 if the key isn't there
- `put(key, value)`: add the key or change its value; if there are now too many items, remove the least recently used one

Both `get` and `put` count as **using** the key. Both should take **O(1)** time on average.

> [!EXAMPLE]
> **With capacity 2:**
>
> put(1, 10), put(2, 20), get(1) → **10**
>
> put(3, 30): the cache is full. Key 1 was used a moment ago, so key **2** goes.
>
> get(2) → **-1**, get(3) → **30**

## 1. Brute force: a list in order of use

**Idea.** Keep the items in an array, ordered by use: the oldest at the front, the newest at the back.

1. **get:** search the array for the key. If it's there, move the item to the back and return its value.
2. **put:** if the key is there, remove the old item. Otherwise, if the array is full, remove the **first** item, which is the oldest. Then add the new item at the back.

**On the example:** after the two puts the order is [1, 2]. get(1) moves 1 to the back: [2, 1]. put(3) finds the cache full and removes the front item, 2: [1, 3].

```code
--- C++
class LRUCache {
    int capacity;
    vector<pair<int, int>> items;  // key, value; the newest at the back

    int find(int key) {
        for (int i = 0; i < (int)items.size(); i++) {
            if (items[i].first == key) return i;
        }
        return -1;
    }

public:
    LRUCache(int capacity) : capacity(capacity) {}

    int get(int key) {
        int i = find(key);
        if (i == -1) return -1;
        pair<int, int> item = items[i];
        items.erase(items.begin() + i);
        items.push_back(item);
        return item.second;
    }

    void put(int key, int value) {
        int i = find(key);
        if (i != -1) items.erase(items.begin() + i);
        else if ((int)items.size() == capacity) items.erase(items.begin());
        items.push_back({key, value});
    }
};
--- Java
class LRUCache {
    private final int capacity;
    private final List<int[]> items = new ArrayList<>();  // newest at the back

    LRUCache(int capacity) { this.capacity = capacity; }

    private int find(int key) {
        for (int i = 0; i < items.size(); i++) {
            if (items.get(i)[0] == key) return i;
        }
        return -1;
    }

    public int get(int key) {
        int i = find(key);
        if (i == -1) return -1;
        int[] item = items.remove(i);
        items.add(item);
        return item[1];
    }

    public void put(int key, int value) {
        int i = find(key);
        if (i != -1) items.remove(i);
        else if (items.size() == capacity) items.remove(0);
        items.add(new int[] {key, value});
    }
}
--- Python
class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.items = []  # [key, value]; the newest at the back

    def find(self, key: int) -> int:
        for i, (k, _) in enumerate(self.items):
            if k == key:
                return i
        return -1

    def get(self, key: int) -> int:
        i = self.find(key)
        if i == -1:
            return -1
        item = self.items.pop(i)
        self.items.append(item)
        return item[1]

    def put(self, key: int, value: int) -> None:
        i = self.find(key)
        if i != -1:
            self.items.pop(i)
        elif len(self.items) == self.capacity:
            self.items.pop(0)
        self.items.append([key, value])
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(C)** per call | C is the capacity. Searching, and shifting the items after a removal, both walk through the array. |
| Space | **O(C)** | At most C items. |

**What slows it down:** two things. **Finding** a key means searching, and **moving** an item means shifting the others.

## 2. Better: a hash map with the time of use

**Idea.** A hash map finds a key at once. Next to each value, store **when** it was last used.

1. Keep a counter `time`. It grows by 1 with every call.
2. **get:** look up the key. If it's there, set its time to now and return the value.
3. **put:** if the key is new and the map is full, search for the item with the **smallest** time and remove it. Then store the value with the current time.

**On the example:** the calls happen at times 1, 2, 3 and 4. After get(1), key 1 has time 3 and key 2 has time 2. put(3) removes the smallest time: key 2.

```code
--- C++
class LRUCache {
    int capacity, time = 0;
    unordered_map<int, pair<int, int>> items;  // key -> value, last use

public:
    LRUCache(int capacity) : capacity(capacity) {}

    int get(int key) {
        time++;
        if (!items.count(key)) return -1;
        items[key].second = time;
        return items[key].first;
    }

    void put(int key, int value) {
        time++;
        if (!items.count(key) && (int)items.size() == capacity) {
            auto oldest = items.begin();
            for (auto it = items.begin(); it != items.end(); ++it) {
                if (it->second.second < oldest->second.second) oldest = it;
            }
            items.erase(oldest);
        }
        items[key] = {value, time};
    }
};
--- Java
class LRUCache {
    private final int capacity;
    private int time = 0;
    // key -> value, last use
    private final Map<Integer, int[]> items = new HashMap<>();

    LRUCache(int capacity) { this.capacity = capacity; }

    public int get(int key) {
        time++;
        if (!items.containsKey(key)) return -1;
        items.get(key)[1] = time;
        return items.get(key)[0];
    }

    public void put(int key, int value) {
        time++;
        if (!items.containsKey(key) && items.size() == capacity) {
            int oldest = -1, oldestTime = Integer.MAX_VALUE;
            for (Map.Entry<Integer, int[]> e : items.entrySet()) {
                if (e.getValue()[1] < oldestTime) {
                    oldestTime = e.getValue()[1];
                    oldest = e.getKey();
                }
            }
            items.remove(oldest);
        }
        items.put(key, new int[] {value, time});
    }
}
--- Python
class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.time = 0
        self.items = {}  # key -> [value, last use]

    def get(self, key: int) -> int:
        self.time += 1
        if key not in self.items:
            return -1
        self.items[key][1] = self.time
        return self.items[key][0]

    def put(self, key: int, value: int) -> None:
        self.time += 1
        if key not in self.items and len(self.items) == self.capacity:
            oldest = min(self.items, key=lambda k: self.items[k][1])
            del self.items[oldest]
        self.items[key] = [value, self.time]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | `get`: **O(1)**; `put`: **O(C)** when full | Finding a key is instant, but finding the **oldest** one means looking at every item. |
| Space | **O(C)** | At most C items in the map. |

**What slows it down:** the map has no order. We need something that always **knows** which item is the oldest, and lets us move any item in O(1).

## 3. Optimal: a hash map and a doubly linked list

**Idea.** Use two structures, each for what it does best:

- a **hash map** finds the node of a key at once
- a **doubly linked list** keeps the nodes in order of use: the newest at the front, the oldest at the back

Why **doubly** linked? To take a node out of the middle, you need the node before it. With a `prev` link, the node knows it already, so it can be removed in O(1).

```boxes
title: after put(1, 10) and put(2, 20)
list = head ⇄ 2:20 ⇄ 1:10 ⇄ tail : newest to oldest
map = 1, 2 : each key leads to its node
```

`head` and `tail` are two dummy nodes. With them, every real node always has a neighbour on both sides, so there are no special cases.

Two small helpers do all the work on the list:

- `unlink(node)`: join its two neighbours, so that the node is out
- `addFront(node)`: put the node right after `head`

Then:

1. **get:** if the key isn't in the map, return -1. Otherwise unlink its node, add it at the front, and return its value.
2. **put, the key exists:** change the value, then move the node to the front in the same way.
3. **put, a new key:** if the cache is full, the oldest node is `tail->prev`: unlink it and delete its key from the map. Then create the new node, add it at the front and store it in the map.

### Dry run

`list` goes from the newest to the oldest, and each item is written as key:value.

```trace
title: capacity = 2
lang: cpp
LRUCache cache(2);
cache.put(1, 10);
cache.put(2, 20);
cache.get(1);
cache.put(3, 30);
cache.get(2);
cache.put(1, 11);
===
1 | list=head⇄tail keys=[] | An empty cache: only the two dummies.
2 | list=head⇄1:10⇄tail keys=[1] | Key 1 is new and there's room: add it at the front.
3 | list=head⇄2:20⇄1:10⇄tail keys=[1,2] | Key 2 is new and there's room: add it at the front. Key 1 is the oldest now.
4 | | The map leads straight to the node of key 1.
4 | list=head⇄2:20⇄tail | Unlink it.
4 | list=head⇄1:10⇄2:20⇄tail returned=10 | Add it at the front. Key 2 is the oldest now. Return 10.
5 | -returned | Key 3 is new, but the cache is full.
5 | list=head⇄1:10⇄tail keys=[1] | The node before tail is the oldest: key 2. Unlink it and delete it from the map.
5 | list=head⇄3:30⇄1:10⇄tail keys=[1,3] | Add key 3 at the front.
6 | returned=-1 | Key 2 isn't in the map: return -1. The order doesn't change.
7 | -returned list=head⇄3:30⇄1:11⇄tail | Key 1 exists: change its value to 11. Nothing has to be removed.
7 | list=head⇄1:11⇄3:30⇄tail | Move it to the front.
```

```code
--- C++
class LRUCache {
    struct Node {
        int key, val;
        Node *prev = nullptr, *next = nullptr;
        Node(int k, int v) : key(k), val(v) {}
    };

    int capacity;
    unordered_map<int, Node*> nodes;
    Node *head, *tail;  // two dummies: the newest is after head

    void unlink(Node* node) {
        node->prev->next = node->next;
        node->next->prev = node->prev;
    }

    void addFront(Node* node) {
        node->prev = head;
        node->next = head->next;
        head->next->prev = node;
        head->next = node;
    }

public:
    LRUCache(int capacity) : capacity(capacity) {
        head = new Node(0, 0);
        tail = new Node(0, 0);
        head->next = tail;
        tail->prev = head;
    }

    int get(int key) {
        if (!nodes.count(key)) return -1;
        Node* node = nodes[key];
        unlink(node);
        addFront(node);
        return node->val;
    }

    void put(int key, int value) {
        if (nodes.count(key)) {
            Node* node = nodes[key];
            node->val = value;
            unlink(node);
            addFront(node);
            return;
        }
        if ((int)nodes.size() == capacity) {
            Node* oldest = tail->prev;
            unlink(oldest);
            nodes.erase(oldest->key);
            delete oldest;
        }
        Node* node = new Node(key, value);
        addFront(node);
        nodes[key] = node;
    }
};
--- Java
class LRUCache {
    private static class Node {
        int key, val;
        Node prev, next;
        Node(int key, int val) { this.key = key; this.val = val; }
    }

    private final int capacity;
    private final Map<Integer, Node> nodes = new HashMap<>();
    private final Node head = new Node(0, 0);  // the newest is after head
    private final Node tail = new Node(0, 0);  // the oldest is before tail

    LRUCache(int capacity) {
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }

    private void unlink(Node node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    private void addFront(Node node) {
        node.prev = head;
        node.next = head.next;
        head.next.prev = node;
        head.next = node;
    }

    public int get(int key) {
        Node node = nodes.get(key);
        if (node == null) return -1;
        unlink(node);
        addFront(node);
        return node.val;
    }

    public void put(int key, int value) {
        Node node = nodes.get(key);
        if (node != null) {
            node.val = value;
            unlink(node);
            addFront(node);
            return;
        }
        if (nodes.size() == capacity) {
            Node oldest = tail.prev;
            unlink(oldest);
            nodes.remove(oldest.key);
        }
        node = new Node(key, value);
        addFront(node);
        nodes.put(key, node);
    }
}
--- Python
class Node:
    def __init__(self, key: int, val: int):
        self.key, self.val = key, val
        self.prev = self.next = None

class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.nodes = {}
        self.head, self.tail = Node(0, 0), Node(0, 0)  # two dummies
        self.head.next, self.tail.prev = self.tail, self.head

    def unlink(self, node: Node) -> None:
        node.prev.next = node.next
        node.next.prev = node.prev

    def add_front(self, node: Node) -> None:
        node.prev, node.next = self.head, self.head.next
        self.head.next.prev = node
        self.head.next = node

    def get(self, key: int) -> int:
        if key not in self.nodes:
            return -1
        node = self.nodes[key]
        self.unlink(node)
        self.add_front(node)
        return node.val

    def put(self, key: int, value: int) -> None:
        if key in self.nodes:
            node = self.nodes[key]
            node.val = value
            self.unlink(node)
            self.add_front(node)
            return
        if len(self.nodes) == self.capacity:
            oldest = self.tail.prev
            self.unlink(oldest)
            del self.nodes[oldest.key]
        node = Node(key, value)
        self.add_front(node)
        self.nodes[key] = node
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(1)** per call, on average | One lookup in the map and a few links to change. |
| Space | **O(C)** | At most C nodes, plus the two dummies. |

## Compare the approaches

| Approach | get | put | When to use it |
| --- | --- | --- | --- |
| List in order of use | O(C) | O(C) | To state the idea. |
| Map with the time of use | O(1) | O(C) when full | To show why a map alone isn't enough. |
| **Map and doubly linked list** | **O(1)** | **O(1)** | The expected answer. |

## Important points

> [!IMPORTANT]
> Each structure fixes the other's weakness. The list keeps the order but can't search; the map searches but has no order. The map's value is the **node**, so one lookup takes you to the right place in the list.

> [!NOTE]
> Why does the node store its **key** too? When the oldest node is removed from the list, its key must also be deleted from the map. The node is the only one that knows it.

> [!TIP]
> Java's `LinkedHashMap` and Python's `OrderedDict` already combine a map with an order. Mention them, but be ready to build it yourself: that's the point of the question.

> [!INTERVIEW]
> Write `unlink` and `addFront` first. After that, `get` and `put` are only a few calls, and there's little left to get wrong.

## Common mistakes

> [!MISTAKE]
> Not moving the node in `get`. Reading a key counts as using it, so it must go to the front.

> [!MISTAKE]
> Removing the oldest item even when the key already exists. Then nothing new is added, so nothing has to go.

> [!MISTAKE]
> Deleting the node from the list but not from the map. A later `get` then finds a key that was already thrown out.

## Check yourself

```quiz
Capacity 2. After put(1, 1), put(2, 2), put(1, 5), put(3, 3), which keys are in the cache?
- 2 and 3
+ 1 and 3
- 1 and 2
> put(1, 5) uses key 1 again, so key 2 becomes the oldest. put(3, 3) then removes key 2.
```
