## Understand the problem

A **cache** is a small, fast store. It keeps a few things you may need again soon, so that you don't have to fetch them from a slow place. A browser, for example, keeps the pictures of pages you visited a moment ago.

A cache is small, so it fills up. Then something old must go to make room for something new. An **LRU** cache throws out the **L**east **R**ecently **U**sed item: the one that nobody has touched for the longest time.

**Your task:** build a class `LRUCache` with these three functions:

| Function | What it must do |
| --- | --- |
| `LRUCache(capacity)` | start empty, with room for `capacity` items (at least 1) |
| `get(key)` | return the value of the key, or **-1** if the key isn't there |
| `put(key, value)` | store the pair. If the key exists, change its value. If there are now too many items, remove the least recently used one |

Two rules are easy to miss:

- **Both** `get` and `put` count as "using" a key.
- Both must run in **O(1)** time on average. That means: equally fast for 10 items and for 10 million.

### Example 1: seven calls, capacity 2

The items are drawn from the one used **longest ago** (left) to the one used **last** (right). `1=10` means key 1 with value 10.

```diagram
title: Who has to go when key 3 arrives?
step: put(1, 10) and put(2, 20)
array items: 1=10, 2=20 | under: oldest, newest
step: get(1) returns 10. Key 1 has just been used, so it becomes the newest.
array items: 2=20, 1=10 | under: oldest, newest | on: 1
step: put(3, 30). The cache is full, so the oldest item goes: key 2.
array items: 1=10, 3=30 | under: oldest, newest | on: 1
step: get(2) returns -1, because key 2 is gone. Nothing moves.
array items: 1=10, 3=30 | under: oldest, newest
step: put(1, 11). Key 1 exists: change its value, and it becomes the newest.
array items: 3=30, 1=11 | under: oldest, newest | on: 1
step: get(3) returns 30, and key 3 becomes the newest.
array items: 1=11, 3=30 | under: oldest, newest | on: 1
```

Notice the third step. Key 1 is older than key 2 by **arrival**, but it was **used** later. So key 2 goes, not key 1.

### Example 2: changing a value never removes anything

With capacity 2, after `put(1, 10)`, `put(2, 20)` and `put(1, 15)`, the cache still holds both keys. The third call added no new key, so nothing had to go.

### Special inputs to keep in mind

- **Capacity 1:** every new key throws out the only item.
- `get` on a key that was never stored, or was thrown out: return -1.
- A value may be the same as another value. Only the keys are unique.

## What you need to know first

### A class keeps data between calls

A **class** is a plan for an object that has its own data and its own functions. `LRUCache cache(2);` creates one cache. After that, `cache.put(…)` and `cache.get(…)` work on the data stored **inside** that object, and it stays there from one call to the next.

### Linked lists in short

A **linked list** is a chain of boxes called **nodes**. Every node has two parts: `val`, the data, and `next`, a link that says where the next node is.

```diagram
title: A linked list, and where its nodes might sit in memory
step: How we draw it
list: [10] -> [20] -> [30] -> null | at: head=0
step: What is really stored (the addresses are made up)
list: [10:3008] -> [20:1040] -> [30:null] | under: at 2000, at 3008, at 1040 | at: head=0
text: An **address** is like a house number in memory. Node 10 stores 3008 in its `next`, and that's where node 20 lives. The nodes don't have to sit side by side.
```

- A **pointer** is a variable that holds the address of a node. Java and Python call it a reference. We draw it as a small arrow under the node.
- `head` is the pointer to the **first** node. It's all we are given.
- **null** means "no node here". The last node's `next` is null. It's `nullptr` in C++ and `None` in Python.
- There are **no indexes**. To reach the third node, you must start at `head` and follow two links.

To visit every node, we use an extra pointer, often called `temp` or `cur` (for *current*). It starts at `head` and follows `next` until it becomes null:

```diagram
title: Walking through a list with cur = cur.next
step: Start
list: [10] -> [20] -> [30] -> null | at: head=0 cur=0 | on: 0
step: After one move
list: [10] -> [20] -> [30] -> null | at: head=0 cur=1 | on: 1
step: After two moves
list: [10] -> [20] -> [30] -> null | at: head=0 cur=2 | on: 2
step: After three moves, cur is null: the walk is over
list: [10] -> [20] -> [30] -> null | at: head=0 cur=end
```

Keep these two kinds of line apart:

- `cur = cur.next` moves **your pointer**. The list stays the same.
- `cur.next = other` changes **the list**. That node now points somewhere else.

If any of this is new, read [Reverse Linked List](/courses/data-structures-and-algorithms/linked-list/reverse-linked-list) first. It explains every idea slowly, with more pictures.

### A hash map

A **hash map** stores pairs of a **key** and a **value**. If you know the key, it finds the value at once, however many pairs there are. That's O(1) on average. It's called `unordered_map` in C++, `HashMap` in Java and `dict` in Python.

But a hash map has **no useful order**. It can't tell you which key was used longest ago.

### What is new here: a doubly linked list

In a normal list, a node knows only the node after it. In a **doubly linked list**, every node has two links: `next` to the node after it, and `prev` to the node **before** it.

```diagram
title: One link against two links
step: A normal (singly) linked list
list: [A] -> [B] -> [C] -> null
step: A doubly linked list
list: [A] <-> [B] <-> [C]
text: The left part of a node is `prev`, and the right part is `next`. From B you can go to C and also back to A.
```

### Why do we want the second link?

Suppose you hold a pointer to B and want to take B out. Two links must change: A's `next` and C's `prev`.

```diagram
title: Taking B out
step: Before
list: [A] <-> [B] <-> [C] | at: node=1 | on: 1
step: node.prev.next = node.next, and node.next.prev = node.prev
list: [A] <=> [C] .. [B:] | on: 2
text: `node.prev` is A and `node.next` is C. They now point to each other, so a walk along the list never meets B.
```

In a normal list, B doesn't know A. You'd have to walk from the head to find it, and that takes O(n). With `prev`, it takes **two lines**, wherever B is.

### Two dummy nodes

The first node has no node before it, and the last has no node after it. To avoid special cases, we put a **dummy node** at each end. They hold no item and never move.

```diagram
title: Every real node has a neighbour on both sides
step: An empty cache
list: [head] <-> [tail] | off: 0, 1
step: A cache with two items
list: [head] <-> [2=20] <-> [1=10] <-> [tail] | off: 0, 3
```

## 1. Brute force: an array in order of use

### The idea

Keep the items in an array, sorted by use. The **oldest** is at the front, and the **newest** is at the back, as in the pictures above.

- **get:** search the array for the key. If it's there, move that item to the back and return its value.
- **put:** if the key is there, remove its old item. Otherwise, if the array is full, remove the **first** item. Then add the new item at the back.

### Why does it work?

Every used item goes to the back, so the items that aren't used slide slowly to the front. The first item is always the one that hasn't been used for the longest time.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

struct Item {
    int key;
    int value;
};

class LRUCache {
    int capacity;
    vector<Item> items;          // the oldest first, the newest last

    int find(int key) {          // the index of the key, or -1
        for (int i = 0; i < (int)items.size(); i++) {
            if (items[i].key == key) return i;
        }
        return -1;
    }

public:
    LRUCache(int capacity) : capacity(capacity) {}

    int get(int key) {
        int i = find(key);
        if (i == -1) return -1;
        Item item = items[i];
        items.erase(items.begin() + i);
        items.push_back(item);               // it's the newest now
        return item.value;
    }

    void put(int key, int value) {
        int i = find(key);
        if (i != -1) {
            items.erase(items.begin() + i);  // remove its old item
        } else if ((int)items.size() == capacity) {
            items.erase(items.begin());      // full: remove the oldest
        }
        items.push_back({key, value});
    }
};

int main() {
    LRUCache cache(2);
    cache.put(1, 10);
    cache.put(2, 20);
    cout << cache.get(1) << " ";
    cache.put(3, 30);
    cout << cache.get(2) << " ";
    cache.put(1, 11);
    cout << cache.get(3) << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

class Item {
    int key;
    int value;
    Item(int key, int value) { this.key = key; this.value = value; }
}

class LRUCache {
    private int capacity;
    private List<Item> items = new ArrayList<>();  // the oldest first

    LRUCache(int capacity) { this.capacity = capacity; }

    private int find(int key) {              // the index of the key, or -1
        for (int i = 0; i < items.size(); i++) {
            if (items.get(i).key == key) return i;
        }
        return -1;
    }

    public int get(int key) {
        int i = find(key);
        if (i == -1) return -1;
        Item item = items.remove(i);
        items.add(item);                     // it's the newest now
        return item.value;
    }

    public void put(int key, int value) {
        int i = find(key);
        if (i != -1) {
            items.remove(i);                 // remove its old item
        } else if (items.size() == capacity) {
            items.remove(0);                 // full: remove the oldest
        }
        items.add(new Item(key, value));
    }
}

public class Main {
    public static void main(String[] args) {
        LRUCache cache = new LRUCache(2);
        cache.put(1, 10);
        cache.put(2, 20);
        System.out.print(cache.get(1) + " ");
        cache.put(3, 30);
        System.out.print(cache.get(2) + " ");
        cache.put(1, 11);
        System.out.println(cache.get(3));
    }
}
--- Python
class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.items = []              # (key, value) pairs, the oldest first

    def find(self, key):             # the index of the key, or -1
        for i in range(len(self.items)):
            if self.items[i][0] == key:
                return i
        return -1

    def get(self, key):
        i = self.find(key)
        if i == -1:
            return -1
        item = self.items.pop(i)
        self.items.append(item)      # it's the newest now
        return item[1]

    def put(self, key, value):
        i = self.find(key)
        if i != -1:
            self.items.pop(i)        # remove its old item
        elif len(self.items) == self.capacity:
            self.items.pop(0)        # full: remove the oldest
        self.items.append((key, value))


cache = LRUCache(2)
cache.put(1, 10)
cache.put(2, 20)
print(cache.get(1), end=" ")
cache.put(3, 30)
print(cache.get(2), end=" ")
cache.put(1, 11)
print(cache.get(3))
```

It prints `10 -1 30`: the results of the three `get` calls from Example 1.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `items` | all the items, in order of use | the order tells us who must go |
| `find(key)` | walks through the array | an array can't jump to a key |
| `get`: remove and add at the back | makes the item the newest | reading counts as using |
| `put`, the key exists | removes its old item | the same key must not be stored twice |
| `put`, the array is full | removes index 0 | that's the oldest item |
| add at the back | the new item is the newest | – |

The test for "full" is in an `else`. If the key exists already, one item was just removed, so there's room.

### Dry run

| Call | Found at | What happens | `items` afterwards |
| --- | --- | --- | --- |
| put(1, 10) | – | add | 1=10 |
| put(2, 20) | – | add | 1=10, 2=20 |
| get(1) | index 0 | move to the back, return **10** | 2=20, 1=10 |
| put(3, 30) | – | full: remove 2=20, then add | 1=10, 3=30 |
| get(2) | – | return **-1** | 1=10, 3=30 |
| put(1, 11) | index 0 | remove 1=10, then add 1=11 | 3=30, 1=11 |
| get(3) | index 0 | move to the back, return **30** | 1=11, 3=30 |

### Time and space

Let C be the capacity.

**Time: O(C) for each call.** Two things are slow. **Searching** may look at all C items. And when you **remove** an item from the front or the middle of an array, all the items behind it must shift one place to the left.

```diagram
title: Removing the first item moves all the others
array before: 1, 2, 3, 4, 5 | on: 0
arrow: remove index 0: four items must move
array after: 2, 3, 4, 5 | on: 0, 1, 2, 3
```

**Space: O(C).** At most C items.

**The limitation:** the problem asks for O(1). We must find a key without searching, and move an item without shifting.

## 2. Better: a hash map with the time of use

### The idea

A hash map removes the **searching**. The key leads straight to its value. But a map has no order. So next to each value, we write down **when** it was last used.

1. Keep a counter `time`. It grows by 1 with every call, like a clock.
2. **get:** look up the key. If it's there, set its time to now and return the value.
3. **put:** if the key is new and the map is full, find the item with the **smallest** time and remove it. Then store the value with the time now.

### Why does it work?

Every call has a different time. The smallest time belongs to the item that was used longest ago. That's exactly the least recently used one.

### The code

```code
--- C++
#include <iostream>
#include <unordered_map>
using namespace std;

struct Item {
    int value;
    int lastUse;
};

class LRUCache {
    int capacity;
    int time = 0;                        // our clock
    unordered_map<int, Item> items;      // key -> value and last use

public:
    LRUCache(int capacity) : capacity(capacity) {}

    int get(int key) {
        time++;
        if (items.count(key) == 0) return -1;
        items[key].lastUse = time;
        return items[key].value;
    }

    void put(int key, int value) {
        time++;
        if (items.count(key) == 0 && (int)items.size() == capacity) {
            int oldestKey = -1;
            int oldestTime = time;
            for (auto& entry : items) {            // look at every item
                if (entry.second.lastUse < oldestTime) {
                    oldestTime = entry.second.lastUse;
                    oldestKey = entry.first;
                }
            }
            items.erase(oldestKey);
        }
        items[key] = {value, time};
    }
};

int main() {
    LRUCache cache(2);
    cache.put(1, 10);
    cache.put(2, 20);
    cout << cache.get(1) << " ";
    cache.put(3, 30);
    cout << cache.get(2) << " ";
    cache.put(1, 11);
    cout << cache.get(3) << "\n";
    return 0;
}
--- Java
import java.util.HashMap;
import java.util.Map;

class Item {
    int value;
    int lastUse;
    Item(int value, int lastUse) { this.value = value; this.lastUse = lastUse; }
}

class LRUCache {
    private int capacity;
    private int time = 0;                                // our clock
    private Map<Integer, Item> items = new HashMap<>();  // key -> item

    LRUCache(int capacity) { this.capacity = capacity; }

    public int get(int key) {
        time++;
        if (!items.containsKey(key)) return -1;
        items.get(key).lastUse = time;
        return items.get(key).value;
    }

    public void put(int key, int value) {
        time++;
        if (!items.containsKey(key) && items.size() == capacity) {
            int oldestKey = -1;
            int oldestTime = time;
            for (int k : items.keySet()) {               // look at every item
                if (items.get(k).lastUse < oldestTime) {
                    oldestTime = items.get(k).lastUse;
                    oldestKey = k;
                }
            }
            items.remove(oldestKey);
        }
        items.put(key, new Item(value, time));
    }
}

public class Main {
    public static void main(String[] args) {
        LRUCache cache = new LRUCache(2);
        cache.put(1, 10);
        cache.put(2, 20);
        System.out.print(cache.get(1) + " ");
        cache.put(3, 30);
        System.out.print(cache.get(2) + " ");
        cache.put(1, 11);
        System.out.println(cache.get(3));
    }
}
--- Python
class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.time = 0                # our clock
        self.items = {}              # key -> [value, last use]

    def get(self, key):
        self.time += 1
        if key not in self.items:
            return -1
        self.items[key][1] = self.time
        return self.items[key][0]

    def put(self, key, value):
        self.time += 1
        if key not in self.items and len(self.items) == self.capacity:
            oldest_key = None
            oldest_time = self.time
            for k in self.items:     # look at every item
                if self.items[k][1] < oldest_time:
                    oldest_time = self.items[k][1]
                    oldest_key = k
            del self.items[oldest_key]
        self.items[key] = [value, self.time]


cache = LRUCache(2)
cache.put(1, 10)
cache.put(2, 20)
print(cache.get(1), end=" ")
cache.put(3, 30)
print(cache.get(2), end=" ")
cache.put(1, 11)
print(cache.get(3))
```

It prints `10 -1 30`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `time++` | the clock ticks with every call | every use gets its own number |
| `get`: not in the map | returns -1 | – |
| `get`: set `lastUse` | writes down this use | reading counts as using |
| `put`: new key **and** full | only then something must go | changing a value removes nothing |
| the loop over all items | finds the smallest `lastUse` | the map has no order, so we must look at all |
| store value and time | adds or changes the item | – |

### Dry run

| `time` | Call | Map afterwards (key → value, last use) |
| --- | --- | --- |
| 1 | put(1, 10) | 1 → 10, 1 |
| 2 | put(2, 20) | 1 → 10, 1 and 2 → 20, 2 |
| 3 | get(1) returns **10** | 1 → 10, **3** and 2 → 20, 2 |
| 4 | put(3, 30) | full. The smallest time is 2, so key 2 goes: 1 → 10, 3 and 3 → 30, 4 |
| 5 | get(2) returns **-1** | no change |
| 6 | put(1, 11) | 1 → **11, 6** and 3 → 30, 4 |
| 7 | get(3) returns **30** | 1 → 11, 6 and 3 → 30, **7** |

### Time and space

**Time:** `get` is **O(1)**. `put` is **O(C)** when the cache is full and the key is new, because the loop looks at every item.

**Space: O(C).**

**The limitation:** a busy cache is full almost all the time, so the slow case of `put` happens again and again. We need something that always **knows** which item is the oldest.

## 3. Optimal: a hash map and a doubly linked list

### The intuition

Each approach solved half of the problem. So let's use two structures, each for what it does best:

| Structure | Good at | Bad at |
| --- | --- | --- |
| hash map | finding a key in O(1) | knowing the order |
| doubly linked list | keeping an order, and moving a node in O(1) | finding a key |

The clever part is how we connect them: **the map's value is a pointer to the node in the list**.

```diagram
title: The map leads straight into the list
list list, newest first: [head] <-> [2=20] <-> [1=10] <-> [tail] | off: 0, 3
map map: 1 > node of 1, 2 > node of 2
text: Looking for key 1? The map gives you its node at once. No walk along the list is needed. And since the node knows both its neighbours, you can take it out in O(1).
```

In the list, the **newest** item stands right after `head`, and the **oldest** stands right before `tail`.

### Two small helpers

All the work on the list is done by two helpers. Let's look at them slowly.

**`unlink(node)`** takes a node out, as you saw above. Its two neighbours get linked to each other.

**`addFront(node)`** puts a node between `head` and the node that was first. Four links must be set:

```diagram
title: addFront: putting node 3=30 in front of 1=10
step: Before
list: [head] <-> [1=10] <-> [tail] | off: 0, 2
list: [3=30] | at: node=0
step: Lines 1 and 2: node.prev = head, then node.next = head.next
text: The new node now knows both its neighbours: `head` and 1=10. But they don't know it yet.
step: Lines 3 and 4: head.next.prev = node, then head.next = node
list: [head] <=> [3=30] <=> [1=10] <-> [tail] | off: 0, 3 | hit: 1
text: `head.next` is still 1=10 in line 3, so 1=10 learns about the new node. Line 4 changes `head.next`, so it must come **last**.
```

### The steps

**get(key):**

1. If the key isn't in the map, return -1.
2. Take its node from the map.
3. `unlink` it and `addFront` it. Now it's the newest.
4. Return its value.

**put(key, value):**

1. If the key is in the map: change the node's value, `unlink` it, `addFront` it. Done.
2. If the cache is full: the oldest node is `tail.prev`. `unlink` it, and delete **its key** from the map.
3. Create a new node, `addFront` it, and store it in the map.

### The code

```code
--- C++
#include <iostream>
#include <unordered_map>
using namespace std;

struct Node {
    int key;
    int value;
    Node* prev;
    Node* next;
    Node(int k, int v) : key(k), value(v), prev(nullptr), next(nullptr) {}
};

class LRUCache {
    int capacity;
    unordered_map<int, Node*> nodes;   // key -> its node in the list
    Node* head;                        // dummy: the newest is after it
    Node* tail;                        // dummy: the oldest is before it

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
        if (nodes.count(key) == 0) return -1;
        Node* node = nodes[key];
        unlink(node);
        addFront(node);                // it's the newest now
        return node->value;
    }

    void put(int key, int value) {
        if (nodes.count(key) > 0) {    // the key exists: change it
            Node* node = nodes[key];
            node->value = value;
            unlink(node);
            addFront(node);
            return;
        }
        if ((int)nodes.size() == capacity) {   // full: remove the oldest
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

int main() {
    LRUCache cache(2);
    cache.put(1, 10);
    cache.put(2, 20);
    cout << cache.get(1) << " ";
    cache.put(3, 30);
    cout << cache.get(2) << " ";
    cache.put(1, 11);
    cout << cache.get(3) << "\n";
    return 0;
}
--- Java
import java.util.HashMap;
import java.util.Map;

class Node {
    int key;
    int value;
    Node prev;
    Node next;
    Node(int key, int value) { this.key = key; this.value = value; }
}

class LRUCache {
    private int capacity;
    private Map<Integer, Node> nodes = new HashMap<>();  // key -> its node
    private Node head = new Node(0, 0);   // dummy: the newest is after it
    private Node tail = new Node(0, 0);   // dummy: the oldest is before it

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
        if (!nodes.containsKey(key)) return -1;
        Node node = nodes.get(key);
        unlink(node);
        addFront(node);                   // it's the newest now
        return node.value;
    }

    public void put(int key, int value) {
        if (nodes.containsKey(key)) {     // the key exists: change it
            Node node = nodes.get(key);
            node.value = value;
            unlink(node);
            addFront(node);
            return;
        }
        if (nodes.size() == capacity) {   // full: remove the oldest
            Node oldest = tail.prev;
            unlink(oldest);
            nodes.remove(oldest.key);
        }
        Node node = new Node(key, value);
        addFront(node);
        nodes.put(key, node);
    }
}

public class Main {
    public static void main(String[] args) {
        LRUCache cache = new LRUCache(2);
        cache.put(1, 10);
        cache.put(2, 20);
        System.out.print(cache.get(1) + " ");
        cache.put(3, 30);
        System.out.print(cache.get(2) + " ");
        cache.put(1, 11);
        System.out.println(cache.get(3));
    }
}
--- Python
class Node:
    def __init__(self, key, value):
        self.key = key
        self.value = value
        self.prev = None
        self.next = None


class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.nodes = {}              # key -> its node in the list
        self.head = Node(0, 0)       # dummy: the newest is after it
        self.tail = Node(0, 0)       # dummy: the oldest is before it
        self.head.next = self.tail
        self.tail.prev = self.head

    def unlink(self, node):
        node.prev.next = node.next
        node.next.prev = node.prev

    def add_front(self, node):
        node.prev = self.head
        node.next = self.head.next
        self.head.next.prev = node
        self.head.next = node

    def get(self, key):
        if key not in self.nodes:
            return -1
        node = self.nodes[key]
        self.unlink(node)
        self.add_front(node)         # it's the newest now
        return node.value

    def put(self, key, value):
        if key in self.nodes:        # the key exists: change it
            node = self.nodes[key]
            node.value = value
            self.unlink(node)
            self.add_front(node)
            return
        if len(self.nodes) == self.capacity:   # full: remove the oldest
            oldest = self.tail.prev
            self.unlink(oldest)
            del self.nodes[oldest.key]
        node = Node(key, value)
        self.add_front(node)
        self.nodes[key] = node


cache = LRUCache(2)
cache.put(1, 10)
cache.put(2, 20)
print(cache.get(1), end=" ")
cache.put(3, 30)
print(cache.get(2), end=" ")
cache.put(1, 11)
print(cache.get(3))
```

It prints `10 -1 30`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `key` inside the node | the node knows its own key | we couldn't delete the oldest key from the map |
| `head` and `tail` | two dummies, linked to each other | the first and last items would need special code |
| `unlink` | links the two neighbours to each other | – |
| `addFront` | sets four links, `head.next` last | the old first node would be lost |
| `get`: unlink + addFront | makes the node the newest | the wrong item would be thrown out later |
| `put`: the key exists, `return` | changes the value, then stops | it would go on and remove an item for nothing |
| `tail.prev` | the oldest node, found at once | we'd have to search for it, as in approach 2 |
| delete `oldest.key` from the map | the map forgets it too | `get` would find a node that isn't in the list |
| `delete oldest` (C++ only) | gives the memory back | the memory would fill up slowly |

### Dry run: the seven calls

```diagram
title: Newest on the left, oldest on the right
step: Start: empty
list: [head] <-> [tail] | off: 0, 1
map map: 
step: put(1, 10): new, and there's room
list: [head] <=> [1=10] <=> [tail] | off: 0, 2 | on: 1
map map: 1 > node | on: 0
step: put(2, 20): new, and there's room
list: [head] <=> [2=20] <=> [1=10] <-> [tail] | off: 0, 3 | on: 1
map map: 1 > node, 2 > node | on: 1
step: get(1): the map gives the node. Unlink it, and add it at the front. Returns 10.
list: [head] <=> [1=10] <=> [2=20] <=> [tail] | off: 0, 3 | hit: 1
map map: 1 > node, 2 > node
step: put(3, 30): full. The oldest is tail.prev, key 2. Remove it from the list and from the map.
list: [head] <-> [1=10] <=> [tail] | off: 0, 2
map map: 1 > node
step: … then add the new node at the front
list: [head] <=> [3=30] <=> [1=10] <-> [tail] | off: 0, 3 | on: 1
map map: 1 > node, 3 > node | on: 1
step: get(2): not in the map. Returns -1. Nothing moves.
list: [head] <-> [3=30] <-> [1=10] <-> [tail] | off: 0, 3
map map: 1 > node, 3 > node
step: put(1, 11): the key exists. Change the value, and move the node to the front.
list: [head] <=> [1=11] <=> [3=30] <=> [tail] | off: 0, 3 | on: 1
map map: 1 > node, 3 > node
step: get(3): unlink, add at the front. Returns 30.
list: [head] <=> [3=30] <=> [1=11] <=> [tail] | off: 0, 3 | hit: 1
map map: 1 > node, 3 > node
```

### Dry run: every link in get(1)

Let's slow down the third call, `get(1)`. Before it, the list is head ⇄ 2 ⇄ 1 ⇄ tail. The boxes show what each link holds.

```trace
title: get(1), line by line
lang: cpp
int get(int key) {
    if (nodes.count(key) == 0) return -1;
    Node* node = nodes[key];
    // unlink(node)
    node->prev->next = node->next;
    node->next->prev = node->prev;
    // addFront(node)
    node->prev = head;
    node->next = head->next;
    head->next->prev = node;
    head->next = node;
    return node->value;
}
===
1 | key=1 head.next=node_2 2.next=node_1 tail.prev=node_1 | The start: head ⇄ 2 ⇄ 1 ⇄ tail.
2 | | Key 1 is in the map, so go on.
3 | node=node_1 | The map gives the node of key 1. Its prev is node 2, and its next is tail.
5 | 2.next=tail | node.prev is node 2. Its next skips node 1 and goes to tail.
6 | tail.prev=node_2 | node.next is tail. Its prev goes to node 2. The list is head ⇄ 2 ⇄ tail.
8 | 1.prev=head | Now put node 1 at the front. Its prev is head.
9 | 1.next=node_2 | Its next is the node that is first now: node 2.
10 | 2.prev=node_1 | head.next is still node 2. Its prev goes to node 1.
11 | head.next=node_1 | head's next goes to node 1. The list is head ⇄ 1 ⇄ 2 ⇄ tail.
12 | returned=10 | Return the value of node 1.
```

### Why does it work?

After every call, two things are true:

1. The map and the list hold **the same keys**. Every time a node is added or removed, both are changed.
2. The list is ordered **by last use**. Every used node goes to the front, and the order of the others doesn't change.

So `tail.prev` is always the least recently used item.

### Time and space

**Time: O(1) for each call, on average.** Every call does one or two look-ups in the map, and changes at most six links. None of this depends on how many items there are. (We say "on average" because of the hash map.)

**Space: O(C).** At most C nodes, C entries in the map, and two dummies.

## Compare the approaches

| Approach | `get` | `put` | When to use it |
| --- | --- | --- | --- |
| Array in order of use | O(C) | O(C) | to explain the rules |
| Map with the time of use | O(1) | O(C) when full | to show why a map alone isn't enough |
| **Map and doubly linked list** | **O(1)** | **O(1)** | **the expected answer** |

## Edge cases

### Capacity 1

```diagram
title: put(1, 10), then put(2, 20)
step: After the first call
list: [head] <-> [1=10] <-> [tail] | off: 0, 2
step: The second call: tail.prev is node 1. It goes.
list: [head] <=> [tail] | off: 0, 1
step: Then node 2 comes in
list: [head] <=> [2=20] <=> [tail] | off: 0, 2 | on: 1
text: Thanks to the dummies, the list can become empty in between without any special code.
```

### Using the item that is already the newest

`unlink` takes it out, and `addFront` puts it back in the same place. The order doesn't change. This costs a few extra steps, but it's correct.

### The same key many times

`put(1, 10)`, `put(1, 11)`, `put(1, 12)` with any capacity: there's still only one item, with the value 12.

## Common mistakes

> [!MISTAKE]
> **Not moving the node in `get`.** Reading a key counts as using it. Without the move, our example would throw out key 1 and not key 2.

> [!MISTAKE]
> **Removing an item when the key already exists.** `put` on an existing key adds nothing, so nothing has to go. Check for the key **before** you check whether the cache is full.

> [!MISTAKE]
> **Removing the node only from the list.** The map would still lead to the old node, and `get` would return a value that was thrown out.

> [!MISTAKE]
> **Forgetting the key in the node.** At `tail.prev` you have a node, not a key. If the node stores only the value, you can't delete the right entry from the map.

> [!MISTAKE]
> **The wrong order in `addFront`.** If `head.next = node` comes before the other lines, `head.next` is already the new node. Then the new node gets linked to itself, and the rest of the list is lost.

## In an interview

### How to recognise it

- "Design a structure" where **several** operations must all be O(1).
- One structure finds quickly, and the other keeps an order. When no single structure does both, **combine two**.

### What to say

1. "I need to find a key in O(1), so I use a hash map."
2. "I also need to know the oldest item and move items in O(1). A doubly linked list does that."
3. "The map's value is the node itself, so I can go from the key straight into the list."
4. Write `unlink` and `addFront` first. After that, `get` and `put` are only a few calls.

### Questions they may ask next

**"Why not a singly linked list?"** To take a node out, you need the node before it. Without `prev`, you'd have to search for it.

**"Doesn't your language have this already?"** Yes: `LinkedHashMap` in Java and `OrderedDict` in Python. Mention them, but be ready to build it yourself. That's the point of the question.

**"What if many threads use the cache at the same time?"** Two calls could change the links together and break the list. Put a lock around `get` and `put`.

**"What if items should also expire after some time?"** Store the end time in the node. In `get`, if it has passed, remove the node and return -1.

### Similar problems

| Problem | What it shares |
| --- | --- |
| LFU Cache | removes the item used the **fewest times**. It needs one list per count |
| All O'one Data Structure | a map together with a doubly linked list |
| Insert Delete GetRandom O(1) | combines two structures: a map and an array |
| Design Linked List | practice with `prev` and `next` |

## Check yourself

```quiz
Capacity 2. After put(1, 1), put(2, 2), put(1, 5), put(3, 3), which keys are in the cache?
- 2 and 3
+ 1 and 3
- 1 and 2
> put(1, 5) uses key 1 again, so key 2 becomes the oldest. put(3, 3) then removes key 2.
```

```quiz
Why is the list doubly linked?
- So that we can print it backwards
+ So that a node can be removed without searching for the node before it
- Because the map needs two links
> The node before must get a new next. With prev, the node knows it already.
```

```quiz
Why does each node store its key and not only its value?
+ To delete the right entry from the map when the oldest node is removed
- To sort the list by key
- To check that the value is correct
> At tail.prev we have only the node. Its key tells us which map entry must go.
```

```quiz
The cache is full. Which call makes an item disappear?
- get(5), and 5 isn't in the cache
- put(1, 99), and 1 is in the cache
+ put(7, 70), and 7 isn't in the cache
> Only a new key needs room. get never adds anything, and put on an existing key only changes it.
```

```quiz
Where is the least recently used item in our list?
- head.next
+ tail.prev
- It must be searched
> Used nodes go to the front, after head. So the one that hasn't been used for the longest time ends up just before tail.
```
