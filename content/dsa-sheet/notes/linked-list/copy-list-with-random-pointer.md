## Understand the problem

You are given a linked list in which every node has **two** links:

- `next` leads to the following node, as usual.
- `random` leads to **any** node of the list, or to null. It can go forwards, backwards, or to the node itself.

**Make a complete copy of the list** and return its first node. The copy must be made of **new** nodes only. It has the same values, and its links have the same shape.

**Input:** `head`, a pointer to the first node. The list may be empty.

**Output:** a pointer to the first node of the **copy**. The old list must stay as it was.

### Example 1

Solid arrows are `next`. Dashed arrows are `random`.

```diagram
title: 7 → 2 → 5
list old list: [7] -> [2] -> [5] -> null | random: 0>2, 1>0
arrow: copy
list new list: [7′] -> [2′] -> [5′] -> null | random: 0>2, 1>0
text: 7's random is 5, 2's random is 7, and 5's random is null. The copies 7′, 2′ and 5′ are connected in the same way, but only **to each other**.
```

We write 7′ (say "seven prime") for the copy of 7. Its value is simply 7.

### Example 2: random can point to the node itself

```diagram
title: 3 → 8
list old list: [3] -> [8] -> null | random: 0>1, 1>1
arrow: copy
list new list: [3′] -> [8′] -> null | random: 0>1, 1>1
text: 8 points to itself, so 8′ must point to 8′, not to the old 8.
```

### A wrong answer

```diagram
title: A copy that still leads to the old list
list old list: [7] -> [2] -> [5] -> null | random: 0>2, 1>0
list wrong copy: [7′] -> [2′] -> [5] -> null | on: 2
text: 2′ points to the **old** node 5. If somebody changes the old list, this "copy" changes too. Every link of the copy must lead to a new node.
```

### Special inputs to keep in mind

- An **empty** list: return null.
- Several nodes can have the **same value**. So we can't find a node by its value.

## What you need to know first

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

### The node in this problem

It has one more field, `random`. The programs below start with this class and two small helpers. `build` makes a list, and `printList` shows each value together with the value its random link leads to.

```code
--- C++
struct Node {
    int val;
    Node* next;
    Node* random;
    Node(int x) : val(x), next(nullptr), random(nullptr) {}
};

// r[i] is the position of the node that random points to (-1 means null)
Node* build(vector<int> vals, vector<int> r) {
    vector<Node*> nodes;
    for (int v : vals) nodes.push_back(new Node(v));
    for (int i = 0; i < vals.size(); i++) {
        if (i + 1 < vals.size()) nodes[i]->next = nodes[i + 1];
        if (r[i] != -1) nodes[i]->random = nodes[r[i]];
    }
    return nodes.empty() ? nullptr : nodes[0];
}

// prints each value, and the value its random link leads to
void printList(Node* head) {
    for (Node* cur = head; cur != nullptr; cur = cur->next) {
        cout << cur->val << "->";
        if (cur->random != nullptr) cout << cur->random->val << " ";
        else cout << "null ";
    }
    cout << "\n";
}
--- Java
class Node {
    int val;
    Node next;
    Node random;
    Node(int x) { val = x; }
}

// r[i] is the position of the node that random points to (-1 means null)
static Node build(int[] vals, int[] r) {
    Node[] nodes = new Node[vals.length];
    for (int i = 0; i < vals.length; i++) nodes[i] = new Node(vals[i]);
    for (int i = 0; i < vals.length; i++) {
        if (i + 1 < vals.length) nodes[i].next = nodes[i + 1];
        if (r[i] != -1) nodes[i].random = nodes[r[i]];
    }
    return vals.length == 0 ? null : nodes[0];
}

// prints each value, and the value its random link leads to
static void printList(Node head) {
    for (Node cur = head; cur != null; cur = cur.next) {
        System.out.print(cur.val + "->");
        if (cur.random != null) System.out.print(cur.random.val + " ");
        else System.out.print("null ");
    }
    System.out.println();
}
--- Python
class Node:
    def __init__(self, val):
        self.val = val
        self.next = None
        self.random = None


# r[i] is the position of the node that random points to (-1 means None)
def build(vals, r):
    nodes = [Node(v) for v in vals]
    for i in range(len(vals)):
        if i + 1 < len(vals):
            nodes[i].next = nodes[i + 1]
        if r[i] != -1:
            nodes[i].random = nodes[r[i]]
    return nodes[0] if nodes else None


# prints each value, and the value its random link leads to
def print_list(head):
    cur = head
    while cur is not None:
        target = "null" if cur.random is None else cur.random.val
        print(f"{cur.val}->{target}", end=" ")
        cur = cur.next
    print()
```

For our example we call `build` with the values 7, 2, 5 and the positions 2, 0, −1. Position 2 means: the random link of 7 leads to node number 2 (counting from 0), which is 5.

### Copying a pointer is not copying a node

```diagram
title: Two very different lines
step: Node* a = old;   only the pointer is copied
list: [7] -> null | at: old=0 a=0
text: There's still **one** node, with two names. Changing `a.val` also changes `old.val`.
step: Node* a = new Node(old.val);   a new node is made
list: [7] .. [7′] | at: old=0 a=1 | hit: 1
text: Now there are **two** nodes. Changing one doesn't touch the other.
```

A copy made only of new nodes is called a **deep copy**. That's what this problem wants.

### Why is this problem hard?

Copying `val` and `next` is easy: walk along the list and create nodes. The trouble is `random`:

```diagram
title: We have just created 7′. Where should its random go?
list old list: [7] -> [2] -> [5] -> null | random: 0>2, 1>0 | at: cur=0
list new list: [7′] | on: 0
text: It should go to 5′. But 5′ **doesn't exist yet**. And later, when it does, the old node 7 still knows only the **old** 5.
```

So we need a quick answer to this question: **"Here is an old node. Where is its copy?"** The two solutions answer it in different ways.

## 1. Brute force: a map from old to new

### The idea

A **hash map** stores pairs. Each pair has a **key** and a **value**, and you can find the value quickly if you know the key. It's like a phone book: look up a name, get a number.

Our "phone book" is called `copyOf`. The key is an old node, and the value is its copy.

1. **First walk:** for every old node, create a copy with the same value. Store the pair (old node, copy) in the map. Don't set any links yet.
2. **Second walk:** now all the copies exist. For every old node `cur`:
   - the copy's `next` is the copy of `cur.next`
   - the copy's `random` is the copy of `cur.random`
3. Return the copy of `head`.

### Why does it work?

In the second walk, every copy already exists, so it doesn't matter whether `random` goes forwards or backwards. And the map is asked only for **copies**, so no link of the new list can lead to an old node.

### The code

```code
--- C++
#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

struct Node {
    int val;
    Node* next;
    Node* random;
    Node(int x) : val(x), next(nullptr), random(nullptr) {}
};

// r[i] is the position of the node that random points to (-1 means null)
Node* build(vector<int> vals, vector<int> r) {
    vector<Node*> nodes;
    for (int v : vals) nodes.push_back(new Node(v));
    for (int i = 0; i < vals.size(); i++) {
        if (i + 1 < vals.size()) nodes[i]->next = nodes[i + 1];
        if (r[i] != -1) nodes[i]->random = nodes[r[i]];
    }
    return nodes.empty() ? nullptr : nodes[0];
}

// prints each value, and the value its random link leads to
void printList(Node* head) {
    for (Node* cur = head; cur != nullptr; cur = cur->next) {
        cout << cur->val << "->";
        if (cur->random != nullptr) cout << cur->random->val << " ";
        else cout << "null ";
    }
    cout << "\n";
}

Node* copyRandomList(Node* head) {
    unordered_map<Node*, Node*> copyOf;
    copyOf[nullptr] = nullptr;               // the "copy" of null is null

    for (Node* cur = head; cur != nullptr; cur = cur->next) {
        copyOf[cur] = new Node(cur->val);    // create all the copies
    }
    for (Node* cur = head; cur != nullptr; cur = cur->next) {
        copyOf[cur]->next = copyOf[cur->next];
        copyOf[cur]->random = copyOf[cur->random];
    }
    return copyOf[head];
}

int main() {
    Node* head = build({7, 2, 5}, {2, 0, -1});
    Node* copy = copyRandomList(head);
    head->val = 99;      // change the old list
    printList(head);
    printList(copy);     // the copy must not change
    return 0;
}
--- Java
import java.util.HashMap;
import java.util.Map;

class Node {
    int val;
    Node next;
    Node random;
    Node(int x) { val = x; }
}

public class Main {
    // r[i] is the position of the node that random points to (-1 means null)
    static Node build(int[] vals, int[] r) {
        Node[] nodes = new Node[vals.length];
        for (int i = 0; i < vals.length; i++) nodes[i] = new Node(vals[i]);
        for (int i = 0; i < vals.length; i++) {
            if (i + 1 < vals.length) nodes[i].next = nodes[i + 1];
            if (r[i] != -1) nodes[i].random = nodes[r[i]];
        }
        return vals.length == 0 ? null : nodes[0];
    }

    // prints each value, and the value its random link leads to
    static void printList(Node head) {
        for (Node cur = head; cur != null; cur = cur.next) {
            System.out.print(cur.val + "->");
            if (cur.random != null) System.out.print(cur.random.val + " ");
            else System.out.print("null ");
        }
        System.out.println();
    }

    static Node copyRandomList(Node head) {
        Map<Node, Node> copyOf = new HashMap<>();
        copyOf.put(null, null);                  // the "copy" of null is null

        for (Node cur = head; cur != null; cur = cur.next) {
            copyOf.put(cur, new Node(cur.val));  // create all the copies
        }
        for (Node cur = head; cur != null; cur = cur.next) {
            copyOf.get(cur).next = copyOf.get(cur.next);
            copyOf.get(cur).random = copyOf.get(cur.random);
        }
        return copyOf.get(head);
    }

    public static void main(String[] args) {
        Node head = build(new int[]{7, 2, 5}, new int[]{2, 0, -1});
        Node copy = copyRandomList(head);
        head.val = 99;       // change the old list
        printList(head);
        printList(copy);     // the copy must not change
    }
}
--- Python
class Node:
    def __init__(self, val):
        self.val = val
        self.next = None
        self.random = None


# r[i] is the position of the node that random points to (-1 means None)
def build(vals, r):
    nodes = [Node(v) for v in vals]
    for i in range(len(vals)):
        if i + 1 < len(vals):
            nodes[i].next = nodes[i + 1]
        if r[i] != -1:
            nodes[i].random = nodes[r[i]]
    return nodes[0] if nodes else None


# prints each value, and the value its random link leads to
def print_list(head):
    cur = head
    while cur is not None:
        target = "null" if cur.random is None else cur.random.val
        print(f"{cur.val}->{target}", end=" ")
        cur = cur.next
    print()


def copy_random_list(head):
    copy_of = {None: None}               # the "copy" of None is None

    cur = head
    while cur is not None:
        copy_of[cur] = Node(cur.val)     # create all the copies
        cur = cur.next

    cur = head
    while cur is not None:
        copy_of[cur].next = copy_of[cur.next]
        copy_of[cur].random = copy_of[cur.random]
        cur = cur.next
    return copy_of[head]


head = build([7, 2, 5], [2, 0, -1])
copy = copy_random_list(head)
head.val = 99        # change the old list
print_list(head)
print_list(copy)     # the copy must not change
```

It prints two lines:

- `99->5 2->99 5->null` is the old list. Its first value was changed to 99 **after** copying.
- `7->5 2->7 5->null` is the copy. It didn't change, so it's a real deep copy.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| make `copyOf` | an empty map: old node → its copy | answers "where is the copy?" |
| null → null | the pair for "no node" | the last `next` and some `random` links are null |
| first loop | creates every copy | later, all of them can be found |
| set the copy's `next` | looks up the copy of `cur.next` | joins the copies in a row |
| set the copy's `random` | looks up the copy of `cur.random` | the new links lead to new nodes |
| `return copyOf[head]` | the copy of the first node | it's the head of the new list |

### Dry run: 7 → 2 → 5

```diagram
title: First the nodes, then the links
step: After the first walk: three new nodes, no links
list old list: [7] -> [2] -> [5] -> null | random: 0>2, 1>0
list new nodes: [7′:null] .. [2′:null] .. [5′:null]
map copyOf: 7 > 7′, 2 > 2′, 5 > 5′, null > null
```

In the second walk, every link of an old node is looked up in the map:

| `cur` | `cur.next` → its copy | `cur.random` → its copy |
| --- | --- | --- |
| 7 | 2 → **2′** | 5 → **5′** |
| 2 | 5 → **5′** | 7 → **7′** |
| 5 | null → **null** | null → **null** |

```diagram
title: The new list grows link by link
step: cur = 7: 7′.next = 2′ and 7′.random = 5′
list: [7′] => [2′] .. [5′] | random: 0>>2 | on: 0
step: cur = 2: 2′.next = 5′ and 2′.random = 7′
list: [7′] -> [2′] => [5′] | random: 0>2, 1>>0 | on: 1
step: cur = 5: both links of 5′ are null
list: [7′] -> [2′] -> [5′] => null | random: 0>2, 1>0 | on: 2
text: The copy is complete. Return 7′.
```

### Time and space

**Time: O(n).** Two walks through the list. Each look-up in a hash map takes about the same short time, however many pairs are inside.

**Space: O(n)** extra, for the map. The n new nodes are the **answer**, so we don't count them as extra space.

**The limitation:** the map exists only to answer "where is the copy?". If we could find the copy **without** a map, we'd need no extra memory.

## 2. Optimal: put each copy right behind its original

### The intuition

Where could a copy be, so that we always find it at once? **Directly behind its original.** Then the copy of any old node `x` is simply `x.next`.

```diagram
title: Every copy stands right behind its original
list: [7] -> [7′] -> [2] -> [2′] -> [5] -> [5′] -> null | hit: 1, 3, 5
text: The copy of 7 is `7.next`. The copy of 5 is `5.next`. The list itself does the job of the map.
```

The solution takes three walks:

1. **Insert** a copy behind every old node.
2. **Set the random links** of the copies.
3. **Separate** the two lists again.

### Walk 1: insert the copies

For an old node `cur`, create `copy`. It must come between `cur` and the node after it:

```diagram
title: Inserting 7′ between 7 and 2
step: Create the copy
list: [7] -> [2] -> [5] -> null | at: cur=0
list: [7′:null] | at: copy=0
step: copy.next = cur.next
list: [7′] => [2] -> [5] -> null | at: copy=0
text: Both 7 and 7′ point to 2 now. Nothing is lost.
step: cur.next = copy
list: [7] => [7′] -> [2] -> [5] -> null | at: cur=0 copy=1
text: The next old node is now **two** steps away: `cur = cur.next.next`.
```

### Walk 2: set the random links

Take an old node `cur`:

- its copy is `cur.next`
- its random node is `cur.random`
- the copy **of that random node** is `cur.random.next`

So the rule is: `cur.next.random = cur.random.next`.

```diagram
title: 7 points to 5, so 7′ must point to 5′
step: Follow 7's random link to 5
list: [7] -> [7′] -> [2] -> [2′] -> [5] -> [5′] -> null | random: 0>4 | at: cur=0 | on: 0, 4
step: One step further is 5′. Link 7′ to it.
list: [7] -> [7′] -> [2] -> [2′] -> [5] -> [5′] -> null | random: 0>4, 1>>5 | at: cur=0 | hit: 1, 5
text: If `cur.random` is null, there's nothing to do. The copy's random is already null.
```

### Walk 3: separate the two lists

Old and new nodes alternate now. For every old node we restore its old link, and we hang its copy at the end of the new list. A **dummy node** stands in front of the new list, and `tail` is its last node.

```diagram
title: The first step of separating
step: copy = cur.next
list: [7] -> [7′] -> [2] -> [2′] -> [5] -> [5′] -> null | at: cur=0 copy=1
step: cur.next = copy.next    (7 points to 2 again)
list old list: [7] => [2] -> [2′] -> [5] -> [5′] -> null | at: cur=0
step: tail.next = copy, and tail = copy
list new list: [D] => [7′] | at: dummy=0 tail=1
```

### Why can't walks 2 and 3 be done together?

Walk 2 needs **every** copy to stand behind its original, because a random link can go backwards. Suppose we had already separated 7 and 7′. Then we come to node 2, whose random is 7. Now `7.next` is 2, not 7′, so 2′ would get a wrong link into the old list.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int val;
    Node* next;
    Node* random;
    Node(int x) : val(x), next(nullptr), random(nullptr) {}
};

// r[i] is the position of the node that random points to (-1 means null)
Node* build(vector<int> vals, vector<int> r) {
    vector<Node*> nodes;
    for (int v : vals) nodes.push_back(new Node(v));
    for (int i = 0; i < vals.size(); i++) {
        if (i + 1 < vals.size()) nodes[i]->next = nodes[i + 1];
        if (r[i] != -1) nodes[i]->random = nodes[r[i]];
    }
    return nodes.empty() ? nullptr : nodes[0];
}

// prints each value, and the value its random link leads to
void printList(Node* head) {
    for (Node* cur = head; cur != nullptr; cur = cur->next) {
        cout << cur->val << "->";
        if (cur->random != nullptr) cout << cur->random->val << " ";
        else cout << "null ";
    }
    cout << "\n";
}

Node* copyRandomList(Node* head) {
    // 1. put each copy right behind its original
    for (Node* cur = head; cur != nullptr; cur = cur->next->next) {
        Node* copy = new Node(cur->val);
        copy->next = cur->next;
        cur->next = copy;
    }

    // 2. set the random links of the copies
    for (Node* cur = head; cur != nullptr; cur = cur->next->next) {
        if (cur->random != nullptr) {
            cur->next->random = cur->random->next;
        }
    }

    // 3. separate the two lists
    Node dummy(0);
    Node* tail = &dummy;
    for (Node* cur = head; cur != nullptr; cur = cur->next) {
        Node* copy = cur->next;
        cur->next = copy->next;      // restore the old link
        tail->next = copy;           // add the copy to the new list
        tail = copy;
    }
    return dummy.next;
}

int main() {
    Node* head = build({7, 2, 5}, {2, 0, -1});
    Node* copy = copyRandomList(head);
    head->val = 99;      // change the old list
    printList(head);
    printList(copy);     // the copy must not change
    return 0;
}
--- Java
class Node {
    int val;
    Node next;
    Node random;
    Node(int x) { val = x; }
}

public class Main {
    // r[i] is the position of the node that random points to (-1 means null)
    static Node build(int[] vals, int[] r) {
        Node[] nodes = new Node[vals.length];
        for (int i = 0; i < vals.length; i++) nodes[i] = new Node(vals[i]);
        for (int i = 0; i < vals.length; i++) {
            if (i + 1 < vals.length) nodes[i].next = nodes[i + 1];
            if (r[i] != -1) nodes[i].random = nodes[r[i]];
        }
        return vals.length == 0 ? null : nodes[0];
    }

    // prints each value, and the value its random link leads to
    static void printList(Node head) {
        for (Node cur = head; cur != null; cur = cur.next) {
            System.out.print(cur.val + "->");
            if (cur.random != null) System.out.print(cur.random.val + " ");
            else System.out.print("null ");
        }
        System.out.println();
    }

    static Node copyRandomList(Node head) {
        // 1. put each copy right behind its original
        for (Node cur = head; cur != null; cur = cur.next.next) {
            Node copy = new Node(cur.val);
            copy.next = cur.next;
            cur.next = copy;
        }

        // 2. set the random links of the copies
        for (Node cur = head; cur != null; cur = cur.next.next) {
            if (cur.random != null) {
                cur.next.random = cur.random.next;
            }
        }

        // 3. separate the two lists
        Node dummy = new Node(0);
        Node tail = dummy;
        for (Node cur = head; cur != null; cur = cur.next) {
            Node copy = cur.next;
            cur.next = copy.next;        // restore the old link
            tail.next = copy;            // add the copy to the new list
            tail = copy;
        }
        return dummy.next;
    }

    public static void main(String[] args) {
        Node head = build(new int[]{7, 2, 5}, new int[]{2, 0, -1});
        Node copy = copyRandomList(head);
        head.val = 99;       // change the old list
        printList(head);
        printList(copy);     // the copy must not change
    }
}
--- Python
class Node:
    def __init__(self, val):
        self.val = val
        self.next = None
        self.random = None


# r[i] is the position of the node that random points to (-1 means None)
def build(vals, r):
    nodes = [Node(v) for v in vals]
    for i in range(len(vals)):
        if i + 1 < len(vals):
            nodes[i].next = nodes[i + 1]
        if r[i] != -1:
            nodes[i].random = nodes[r[i]]
    return nodes[0] if nodes else None


# prints each value, and the value its random link leads to
def print_list(head):
    cur = head
    while cur is not None:
        target = "null" if cur.random is None else cur.random.val
        print(f"{cur.val}->{target}", end=" ")
        cur = cur.next
    print()


def copy_random_list(head):
    # 1. put each copy right behind its original
    cur = head
    while cur is not None:
        copy = Node(cur.val)
        copy.next = cur.next
        cur.next = copy
        cur = copy.next              # the next old node

    # 2. set the random links of the copies
    cur = head
    while cur is not None:
        if cur.random is not None:
            cur.next.random = cur.random.next
        cur = cur.next.next          # the next old node

    # 3. separate the two lists
    dummy = Node(0)
    tail = dummy
    cur = head
    while cur is not None:
        copy = cur.next
        cur.next = copy.next         # restore the old link
        tail.next = copy             # add the copy to the new list
        tail = copy
        cur = cur.next               # the next old node
    return dummy.next


head = build([7, 2, 5], [2, 0, -1])
copy = copy_random_list(head)
head.val = 99        # change the old list
print_list(head)
print_list(copy)     # the copy must not change
```

It prints the same two lines as before: `99->5 2->99 5->null` and `7->5 2->7 5->null`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| walk 1: `copy.next = cur.next` | the copy points to the next old node | do this first, or the rest of the list is lost |
| walk 1: `cur.next = copy` | the old node points to its copy | now "the copy of `cur`" is `cur.next` |
| `cur = cur.next.next` | jumps over the copy | only old nodes are handled |
| `if cur.random` isn't null | some nodes have no random link | `null.next` would crash |
| `cur.next.random = cur.random.next` | copy of `cur` → copy of `cur.random` | the main idea of this solution |
| walk 3: `cur.next = copy.next` | the old node skips its copy | the old list must be as before |
| walk 3: `tail.next = copy` | adds the copy to the new list | joins the copies together |
| walk 3: `cur = cur.next` | only **one** step | the old link is restored already |

### Dry run: 7 → 2 → 5

All three walks, line by line:

```trace
title: 7 → 2 → 5, random: 7 to 5, 2 to 7, 5 to null
lang: cpp
for (Node* cur = head; cur != nullptr; cur = cur->next->next) {
    Node* copy = new Node(cur->val);
    copy->next = cur->next;
    cur->next = copy;
}
for (Node* cur = head; cur != nullptr; cur = cur->next->next) {
    if (cur->random != nullptr)
        cur->next->random = cur->random->next;
}
Node dummy(0); Node* tail = &dummy;
for (Node* cur = head; cur != nullptr; cur = cur->next) {
    Node* copy = cur->next;
    cur->next = copy->next;
    tail->next = copy;
    tail = copy;
}
return dummy.next;
===
1 | list=7→2→5 cur=node_7 | Walk 1: insert the copies. Start at node 7.
2 | copy=node_7′ | Create 7′.
4 | list=7→7′→2→5 | 7′ now stands between 7 and 2.
1 | cur=node_2 -copy | Jump over the copy to the next old node.
2 | copy=node_2′ | Create 2′.
4 | list=7→7′→2→2′→5 | 2′ now stands between 2 and 5.
1 | cur=node_5 -copy | The next old node.
2 | copy=node_5′ | Create 5′.
4 | list=7→7′→2→2′→5→5′ | 5′ stands at the end. All the copies are in the list.
6 | cur=node_7 -copy | Walk 2: set the random links. Start at node 7 again.
8 | 7′.random=5′ | 7 points to 5. The node behind 5 is 5′, so 7′ points to 5′.
6 | cur=node_2 | The next old node.
8 | 2′.random=7′ | 2 points to 7. The node behind 7 is 7′, so 2′ points to 7′.
6 | cur=node_5 | The next old node.
7 | 5′.random=null | 5 has no random link, so nothing is set. 5′ keeps null.
10 | -cur new_list=D | Walk 3: separate the lists. The new list starts with a dummy.
11 | cur=node_7 | Start at node 7.
12 | copy=node_7′ | Its copy is right behind it.
13 | list=7→2→2′→5→5′ | 7 points to 2 again.
15 | new_list=D→7′ | 7′ joins the new list.
11 | cur=node_2 -copy | One step on is the next old node.
12 | copy=node_2′ | Its copy is right behind it.
13 | list=7→2→5→5′ | 2 points to 5 again.
15 | new_list=D→7′→2′ | 2′ joins the new list.
11 | cur=node_5 -copy | The next old node.
12 | copy=node_5′ | Its copy is right behind it.
13 | list=7→2→5 | 5 points to null again. The old list is as it was.
15 | new_list=D→7′→2′→5′ | 5′ joins the new list.
17 | -cur -copy | Return the node after the dummy: 7′.
```

The three big states in pictures:

```diagram
title: Insert, link, separate
step: After walk 1
list: [7] => [7′] => [2] => [2′] => [5] => [5′] => null | random: 0>4, 2>0
step: After walk 2: the copies have their own random links
list: [7] -> [7′] -> [2] -> [2′] -> [5] -> [5′] -> null | random: 1>>5, 3>>1 | hit: 1, 3, 5
text: The random links of the old nodes are still there. They're left out here, so that you can see the new ones.
step: After walk 3
list old list: [7] -> [2] -> [5] -> null | random: 0>2, 1>0
list new list: [7′] -> [2′] -> [5′] -> null | random: 0>2, 1>0 | hit: 0, 1, 2
```

### Time and space

**Time: O(n).** Three walks, and each node needs a few steps per walk.

**Space: O(1)** extra. The list itself remembers where the copies are. Only the new nodes are created, and they are the answer.

> [!NOTE]
> The old list is changed **while the function runs**, and repaired at the end. If another part of the program reads the list at the same moment, use the map solution instead.

## Compare the approaches

| Approach | Time | Extra space | Touches the old list? | When to use it |
| --- | --- | --- | --- | --- |
| Map from old to new | O(n) | O(n) | no | clear, safe, and often accepted |
| **Copies behind originals** | **O(n)** | **O(1)** | for a short time | **when they ask for O(1) space** |

## Edge cases

### An empty list

None of the loops run. The map version returns the copy of null, which is null. The other version returns `dummy.next`, which is null too.

### One node that points to itself

```diagram
title: A list with only 4, and 4's random is 4
step: After walk 1
list: [4] -> [4′] -> null | random: 0>0
step: Walk 2: cur.random.next is 4.next, which is 4′
list: [4] -> [4′] -> null | random: 0>0, 1>>1
text: 4′ points to itself, as it should.
```

### All random links are null

Walk 2 changes nothing. The result is a plain copy of the list.

### Equal values

For 1 → 1 → 1, the nodes look the same, but they're different boxes in memory. Both solutions use the **nodes**, never the values, so nothing gets mixed up.

## Common mistakes

> [!MISTAKE]
> **Linking a copy to an old node.** `copy.random = cur.random` compiles and prints the right values. But the link leads to the old list. It must be the **copy** of that node.

> [!MISTAKE]
> **Using the value as the key of the map.** Two nodes with the value 1 would share one copy. The key must be the node itself.

> [!MISTAKE]
> **Forgetting to check `cur.random`.** It can be null, and `cur.random.next` would crash.

> [!MISTAKE]
> **Setting the random links while separating.** Random links can go backwards, to nodes that are already separated. Finish walk 2 first.

> [!MISTAKE]
> **Not restoring the old list.** LeetCode checks it. After walk 3, every old node must point to the next **old** node again.

## In an interview

### How to recognise it

- You must copy something whose parts **point to each other** in any direction.
- The key question is "where is the copy of this one?". The first answer is always a map from old to new.

### What to say

1. "The random link may lead to a node I haven't copied yet. So I need to find the copy of any node quickly."
2. "A map from old node to new node does it in two walks, with O(n) space."
3. "To save the map, I put every copy directly behind its original. Then the copy of `x` is `x.next`."
4. Say the main line aloud: "the copy's random is `cur.random.next`". Then mention that you restore the old list.

### Questions they may ask next

**"Can you do it in one walk?"** Yes, with a map. When you need a copy that doesn't exist yet, create it at that moment and store it. Later you'll find it in the map.

**"Why not use the positions instead of a map?"** You'd have to count the position of each random node by walking from the head. That's O(n) per node, so O(n²) in total.

**"What if the structure is a graph?"** The map solution works in the same way. The trick with `x.next` works only for lists.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Clone Graph | a map from old node to new node |
| Clone Binary Tree With Random Pointer | the same idea on a tree |
| Reorder List, Odd Even Linked List | weave two lists together, or take them apart |

## Check yourself

```quiz
Why don't we set the random links while creating the copies in order?
- It would be slower
+ The copy we need may not exist yet
- Random links can't be copied
> A random link can go forwards. Its copy is created later. That's why the map version first creates all the copies.
```

```quiz
After walk 1, what is the copy of cur.random?
- cur.next.random
- cur.random
+ cur.random.next
> Every copy stands directly behind its original. So the copy of the node cur.random is the node after it.
```

```quiz
The list has 4 nodes. How many nodes are in the list after walk 1?
- 4
- 5
+ 8
> Each old node gets a copy right behind it.
```

```quiz
In walk 3 we move with cur = cur.next, but in walk 2 with cur = cur.next.next. Why?
+ In walk 3, cur.next has already been changed back to the next old node
- Walk 3 also visits the copies
- It doesn't matter which one we use
> We restore cur.next first. After that, one step is enough. In walk 2, the copy still stands in between.
```

```quiz
What is the extra space of the second solution, not counting the new list?
+ O(1)
- O(n)
> There's no map. The old list itself shows where each copy is.
```
