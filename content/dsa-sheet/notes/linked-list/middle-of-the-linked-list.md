## Understand the problem

You are given the first node of a linked list. **Find the node in the middle and return it.**

If the number of nodes is odd, there's exactly one middle node. If it's even, two nodes share the middle. Then return the **second** of the two.

**Input:** `head`, a pointer to the first node. The list has at least one node.

**Output:** a pointer to the **middle node itself**, not just its value. Because that node is still linked to the nodes after it, the answer is often printed as "everything from the middle to the end".

### Example 1: an odd number of nodes

```diagram
title: 1 → 2 → 3 → 4 → 5
list: [1] -> [2] -> [3] -> [4] -> [5] -> null | at: head=0 middle=2 | hit: 2
text: Two nodes come before node 3 and two come after it. So node 3 is the middle.
```

We return node 3. If you print the list starting from it, you see 3 4 5.

### Example 2: an even number of nodes

```diagram
title: 1 → 2 → 3 → 4
list: [1] -> [2] -> [3] -> [4] -> null | at: head=0 middle=2 | on: 1 | hit: 2
text: Nodes 2 and 3 share the middle. The question wants the second one, so the answer is node 3.
```

We return node 3. Printed from there, the list reads 3 4.

### Which position is that?

Count positions from 0, like indexes in an array. Let n be the number of nodes.

| n | Middle position | How to get it |
| --- | --- | --- |
| 5 | 2 | 5 / 2 = 2.5, drop the .5 |
| 4 | 2 | 4 / 2 = 2 |
| 1 | 0 | 1 / 2 = 0.5, drop the .5 |

So the middle is always at position **n / 2, rounded down**. Whole-number division does that by itself: `n / 2` in C++ and Java, and `n // 2` in Python. For an even n, this formula already gives the second middle.

### Special inputs to keep in mind

- **One** node: it's its own middle.
- **Two** nodes: the answer is the second one.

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

### The node in code, and two small helpers

The programs in this note start with the same three pieces:

```code
--- C++
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

// makes a list from an array, starting with the last value
ListNode* build(vector<int> vals) {
    ListNode* head = nullptr;
    for (int i = vals.size() - 1; i >= 0; i--) {
        ListNode* node = new ListNode(vals[i]);
        node->next = head;   // point to what we have so far
        head = node;         // this node is the first one now
    }
    return head;
}

void printList(ListNode* head) {
    ListNode* cur = head;
    while (cur != nullptr) {
        cout << cur->val << " ";
        cur = cur->next;
    }
    cout << "\n";
}
--- Java
class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}

// makes a list from an array, starting with the last value
static ListNode build(int... vals) {
    ListNode head = null;
    for (int i = vals.length - 1; i >= 0; i--) {
        ListNode node = new ListNode(vals[i]);
        node.next = head;    // point to what we have so far
        head = node;         // this node is the first one now
    }
    return head;
}

static void printList(ListNode head) {
    ListNode cur = head;
    while (cur != null) {
        System.out.print(cur.val + " ");
        cur = cur.next;
    }
    System.out.println();
}
--- Python
class ListNode:
    def __init__(self, val):
        self.val = val
        self.next = None


# makes a list from an array, starting with the last value
def build(vals):
    head = None
    for val in reversed(vals):
        node = ListNode(val)
        node.next = head     # point to what we have so far
        head = node          # this node is the first one now
    return head


def print_list(head):
    cur = head
    while cur is not None:
        print(cur.val, end=" ")
        cur = cur.next
    print()
```

They only create and print lists, so you can test the code yourself. On LeetCode the node is already defined, and you write only the solution function.

### What is new here: two pointers at different speeds

So far one pointer walked through the list. But nothing stops us from using **two** pointers at the same time, and they don't need the same speed:

- `slow = slow.next` follows one link: **1 step**.
- `fast = fast.next.next` follows two links: **2 steps**.

```diagram
title: One round: slow takes 1 step, fast takes 2
step: Before
list: [1] -> [2] -> [3] -> [4] -> [5] -> null | at: slow=0 fast=0
step: After one round
list: [1] -> [2] -> [3] -> [4] -> [5] -> null | at: slow=1 fast=2 | on: 1, 2
```

Taking two steps needs care. `fast.next.next` first reads `fast.next`. If that is already null, there's no node to read a second `next` from, and the program crashes. So before a double step, **both** `fast` and `fast.next` must be real nodes.

## 1. Brute force: put the nodes in an array

### The idea

In an array, finding the middle is easy: it's at index n / 2. A linked list has no indexes, so let's **make** an array out of it.

1. Walk through the list and store a pointer to every node in an array called `nodes`.
2. Let n be the size of the array.
3. Return `nodes[n / 2]`.

### Why does it work?

The nodes enter the array in list order, so `nodes[0]` is the first node, `nodes[1]` is the second, and so on. Now "the node at position n / 2" is one direct lookup.

Notice that we store the **nodes** (their addresses), not their values. We must return a node.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

ListNode* build(vector<int> vals) {
    ListNode* head = nullptr;
    for (int i = vals.size() - 1; i >= 0; i--) {
        ListNode* node = new ListNode(vals[i]);
        node->next = head;
        head = node;
    }
    return head;
}

void printList(ListNode* head) {
    ListNode* cur = head;
    while (cur != nullptr) {
        cout << cur->val << " ";
        cur = cur->next;
    }
    cout << "\n";
}

ListNode* middleNode(ListNode* head) {
    vector<ListNode*> nodes;
    ListNode* cur = head;
    while (cur != nullptr) {
        nodes.push_back(cur);      // store the node itself
        cur = cur->next;
    }
    return nodes[nodes.size() / 2];
}

int main() {
    ListNode* head = build({1, 2, 3, 4, 5});
    printList(middleNode(head));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}

public class Main {
    static ListNode build(int... vals) {
        ListNode head = null;
        for (int i = vals.length - 1; i >= 0; i--) {
            ListNode node = new ListNode(vals[i]);
            node.next = head;
            head = node;
        }
        return head;
    }

    static void printList(ListNode head) {
        ListNode cur = head;
        while (cur != null) {
            System.out.print(cur.val + " ");
            cur = cur.next;
        }
        System.out.println();
    }

    static ListNode middleNode(ListNode head) {
        List<ListNode> nodes = new ArrayList<>();
        ListNode cur = head;
        while (cur != null) {
            nodes.add(cur);            // store the node itself
            cur = cur.next;
        }
        return nodes.get(nodes.size() / 2);
    }

    public static void main(String[] args) {
        ListNode head = build(1, 2, 3, 4, 5);
        printList(middleNode(head));
    }
}
--- Python
class ListNode:
    def __init__(self, val):
        self.val = val
        self.next = None


def build(vals):
    head = None
    for val in reversed(vals):
        node = ListNode(val)
        node.next = head
        head = node
    return head


def print_list(head):
    cur = head
    while cur is not None:
        print(cur.val, end=" ")
        cur = cur.next
    print()


def middle_node(head):
    nodes = []
    cur = head
    while cur is not None:
        nodes.append(cur)          # store the node itself
        cur = cur.next
    return nodes[len(nodes) // 2]


head = build([1, 2, 3, 4, 5])
print_list(middle_node(head))
```

It prints `3 4 5`: the middle node and everything after it.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| make `nodes` | an empty array of node pointers | it gives the list the indexes it doesn't have |
| `cur = head` | starts at the first node | we keep `head` as it is |
| the loop | adds each node, then steps forward | after it, every node has an index |
| `size / 2` | the middle position, rounded down | right for odd and even sizes |
| `return nodes[…]` | gives back that node | the answer is a node, not a number |

### Dry run: 1 → 2 → 3 → 4 → 5

| Round | `cur` | `nodes` after adding it | `cur` moves to |
| --- | --- | --- | --- |
| 1 | node 1 | [1] | node 2 |
| 2 | node 2 | [1, 2] | node 3 |
| 3 | node 3 | [1, 2, 3] | node 4 |
| 4 | node 4 | [1, 2, 3, 4] | node 5 |
| 5 | node 5 | [1, 2, 3, 4, 5] | null, so the loop ends |

```diagram
title: Now the middle is one lookup
array nodes: 1, 2, 3, 4, 5 | hit: 2
text: The size is 5, and 5 / 2 rounded down is 2. `nodes[2]` is node 3.
```

### Time and space

**Time: O(n).** The loop visits each of the n nodes once. The lookup at the end is one step.

**Space: O(n).** The array holds one pointer for every node. 1,000 nodes need 1,000 extra pointers.

**The limitation:** we store **all** the nodes to use only **one** of them.

## 2. Better: count, then walk

### The idea

We stored the nodes only to learn two things: how many there are, and which one is at position n / 2. Both can be done by walking, with no array.

1. First walk: count the nodes. Call the count n.
2. Second walk: start at `head` again and take **n / 2 steps**.
3. The node you're standing on is the middle.

### Why n / 2 steps?

After 0 steps you're at position 0. After 1 step you're at position 1. So after n / 2 steps you're at position n / 2, which is exactly the middle.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

ListNode* build(vector<int> vals) {
    ListNode* head = nullptr;
    for (int i = vals.size() - 1; i >= 0; i--) {
        ListNode* node = new ListNode(vals[i]);
        node->next = head;
        head = node;
    }
    return head;
}

void printList(ListNode* head) {
    ListNode* cur = head;
    while (cur != nullptr) {
        cout << cur->val << " ";
        cur = cur->next;
    }
    cout << "\n";
}

ListNode* middleNode(ListNode* head) {
    int n = 0;
    ListNode* cur = head;
    while (cur != nullptr) {       // first walk: count
        n++;
        cur = cur->next;
    }

    cur = head;
    for (int step = 0; step < n / 2; step++) {
        cur = cur->next;           // second walk: n / 2 steps
    }
    return cur;
}

int main() {
    ListNode* head = build({1, 2, 3, 4});
    printList(middleNode(head));
    return 0;
}
--- Java
class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}

public class Main {
    static ListNode build(int... vals) {
        ListNode head = null;
        for (int i = vals.length - 1; i >= 0; i--) {
            ListNode node = new ListNode(vals[i]);
            node.next = head;
            head = node;
        }
        return head;
    }

    static void printList(ListNode head) {
        ListNode cur = head;
        while (cur != null) {
            System.out.print(cur.val + " ");
            cur = cur.next;
        }
        System.out.println();
    }

    static ListNode middleNode(ListNode head) {
        int n = 0;
        ListNode cur = head;
        while (cur != null) {          // first walk: count
            n++;
            cur = cur.next;
        }

        cur = head;
        for (int step = 0; step < n / 2; step++) {
            cur = cur.next;            // second walk: n / 2 steps
        }
        return cur;
    }

    public static void main(String[] args) {
        ListNode head = build(1, 2, 3, 4);
        printList(middleNode(head));
    }
}
--- Python
class ListNode:
    def __init__(self, val):
        self.val = val
        self.next = None


def build(vals):
    head = None
    for val in reversed(vals):
        node = ListNode(val)
        node.next = head
        head = node
    return head


def print_list(head):
    cur = head
    while cur is not None:
        print(cur.val, end=" ")
        cur = cur.next
    print()


def middle_node(head):
    n = 0
    cur = head
    while cur is not None:         # first walk: count
        n += 1
        cur = cur.next

    cur = head
    for step in range(n // 2):     # second walk: n // 2 steps
        cur = cur.next
    return cur


head = build([1, 2, 3, 4])
print_list(middle_node(head))
```

It prints `3 4`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `n = 0` | the counter starts at zero | no node has been counted yet |
| first loop | adds 1 for each node | we can't know the length without walking |
| `cur = head` again | returns to the first node | the first walk left `cur` at null |
| second loop | moves `cur` exactly n / 2 times | stops at the middle position |
| `return cur` | gives back the node we stand on | that's the middle |

### Dry run: 1 → 2 → 3 → 4

The first walk counts 1, 2, 3, 4, so n = 4. Then n / 2 = 2 steps are needed.

```diagram
title: The second walk
step: Start at head (0 steps taken)
list: [1] -> [2] -> [3] -> [4] -> null | at: cur=0 | on: 0
step: After step 1
list: [1] -> [2] -> [3] -> [4] -> null | at: cur=1 | on: 1
step: After step 2: stop
list: [1] -> [2] -> [3] -> [4] -> null | at: cur=2 | hit: 2
text: Return node 3, the second of the two middle nodes.
```

### Time and space

**Time: O(n).** The first walk takes n steps and the second takes n / 2. Together that's 1.5 × n. Big O ignores the 1.5, so it's O(n).

**Space: O(1).** We use a pointer and two counters, whatever the length.

**The limitation:** this is a good solution. But it walks over the first half **twice**. Interviewers often ask: "Can you do it in **one** walk?"

## 3. Optimal: slow and fast pointers

### The intuition

Two friends start running from the same place along a road. One runs **twice as fast** as the other. When the fast one reaches the end of the road, where is the slow one? **Exactly halfway.**

So we don't need to know the length. Send a fast pointer ahead at double speed, and when it runs out of list, the slow pointer is standing on the middle.

### The steps

1. Put `slow` and `fast` both at `head`.
2. While `fast` is a real node **and** `fast.next` is a real node:
   - move `slow` one step
   - move `fast` two steps
3. Return `slow`.

### Why does it work?

After k rounds, `slow` has taken k steps and `fast` has taken 2 × k steps. So `slow` is always at **half** the distance of `fast`. The loop can end in two ways:

```diagram
title: How the loop ends
step: Odd number of nodes: fast stops on the last node
list: [1] -> [2] -> [3] -> [4] -> [5] -> null | at: slow=2 fast=4 | hit: 2 | on: 4
text: fast is at position 4, so slow is at position 2. `fast.next` is null, so the loop stops.
step: Even number of nodes: fast steps past the last node and becomes null
list: [1] -> [2] -> [3] -> [4] -> null | at: slow=2 fast=end | hit: 2
text: fast took 4 steps, so slow took 2. `fast` itself is null, so the loop stops. slow is on the second middle node, just as the question wants.
```

That's also why the loop has **two** conditions: one for each way of ending.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

ListNode* build(vector<int> vals) {
    ListNode* head = nullptr;
    for (int i = vals.size() - 1; i >= 0; i--) {
        ListNode* node = new ListNode(vals[i]);
        node->next = head;
        head = node;
    }
    return head;
}

void printList(ListNode* head) {
    ListNode* cur = head;
    while (cur != nullptr) {
        cout << cur->val << " ";
        cur = cur->next;
    }
    cout << "\n";
}

ListNode* middleNode(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;         // 1 step
        fast = fast->next->next;   // 2 steps
    }
    return slow;
}

int main() {
    ListNode* head = build({1, 2, 3, 4, 5});
    printList(middleNode(head));
    return 0;
}
--- Java
class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}

public class Main {
    static ListNode build(int... vals) {
        ListNode head = null;
        for (int i = vals.length - 1; i >= 0; i--) {
            ListNode node = new ListNode(vals[i]);
            node.next = head;
            head = node;
        }
        return head;
    }

    static void printList(ListNode head) {
        ListNode cur = head;
        while (cur != null) {
            System.out.print(cur.val + " ");
            cur = cur.next;
        }
        System.out.println();
    }

    static ListNode middleNode(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;          // 1 step
            fast = fast.next.next;     // 2 steps
        }
        return slow;
    }

    public static void main(String[] args) {
        ListNode head = build(1, 2, 3, 4, 5);
        printList(middleNode(head));
    }
}
--- Python
class ListNode:
    def __init__(self, val):
        self.val = val
        self.next = None


def build(vals):
    head = None
    for val in reversed(vals):
        node = ListNode(val)
        node.next = head
        head = node
    return head


def print_list(head):
    cur = head
    while cur is not None:
        print(cur.val, end=" ")
        cur = cur.next
    print()


def middle_node(head):
    slow = head
    fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next           # 1 step
        fast = fast.next.next      # 2 steps
    return slow


head = build([1, 2, 3, 4, 5])
print_list(middle_node(head))
```

It prints `3 4 5`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `slow = head`, `fast = head` | both start at position 0 | half of 0 is 0, so the "half" rule holds from the start |
| `fast` isn't null | fast hasn't run past the end | this ends the loop for an even length |
| `fast.next` isn't null | there's a node after fast | this ends the loop for an odd length |
| `slow = slow.next` | 1 step | fast has already passed this node, so slow never becomes null |
| `fast = fast.next.next` | 2 steps | keeps fast at double the distance |
| `return slow` | the halfway node | it's the middle |

**The order of the two checks matters.** The computer reads "A and B" from left to right, and if A is false it doesn't look at B. So `fast` is checked first. If it's null, the code never tries to read `fast.next`.

### Dry run: 1 → 2 → 3 → 4 → 5

```trace
title: Odd length: 1 → 2 → 3 → 4 → 5
lang: cpp
ListNode* slow = head;
ListNode* fast = head;
while (fast != nullptr && fast->next != nullptr) {
    slow = slow->next;
    fast = fast->next->next;
}
return slow;
===
1 | slow=node_1 | slow starts at the first node.
2 | fast=node_1 | fast starts there too.
3 | | fast is node 1, and node 2 comes after it. Both checks pass.
4 | slow=node_2 | slow takes one step.
5 | fast=node_3 | fast takes two steps: node 2, then node 3.
3 | | fast is node 3, and node 4 comes after it. Go on.
4 | slow=node_3 | slow takes one step.
5 | fast=node_5 | fast takes two steps: node 4, then node 5.
3 | | fast is node 5, but fast.next is null. The loop ends.
7 | | Return slow: node 3.
```

```diagram
title: The same run in pictures
step: Start
list: [1] -> [2] -> [3] -> [4] -> [5] -> null | at: slow=0 fast=0
step: After round 1
list: [1] -> [2] -> [3] -> [4] -> [5] -> null | at: slow=1 fast=2 | on: 1
step: After round 2
list: [1] -> [2] -> [3] -> [4] -> [5] -> null | at: slow=2 fast=4 | hit: 2
text: There's no node after `fast`, so we stop. `slow` is on the middle.
```

### Dry run: 1 → 2 → 3 → 4

| Round | `slow` before | `fast` before | May we go on? | `slow` after | `fast` after |
| --- | --- | --- | --- | --- | --- |
| 1 | node 1 | node 1 | yes: node 2 comes after fast | node 2 | node 3 |
| 2 | node 2 | node 3 | yes: node 4 comes after fast | node 3 | null |
| end | node 3 | null | no: fast is null | – | – |

```diagram
title: The same run in pictures
step: Start
list: [1] -> [2] -> [3] -> [4] -> null | at: slow=0 fast=0
step: After round 1
list: [1] -> [2] -> [3] -> [4] -> null | at: slow=1 fast=2 | on: 1
step: After round 2
list: [1] -> [2] -> [3] -> [4] -> null | at: slow=2 fast=end | hit: 2
text: fast went from node 3 to node 4, and from node 4 to null. Return `slow`, node 3.
```

### Time and space

**Time: O(n).** `fast` moves 2 steps each round, so there are about n / 2 rounds. Each round does a fixed, small amount of work. That's O(n), and we walk along the list only **once**.

**Space: O(1).** Two pointers, for any length.

In plain speed, this isn't a big win over counting first. Both follow about 1.5 × n links in total. The real gains are that it needs **one pass**, and that the slow and fast idea solves harder problems, like finding a loop in a list.

## Compare the approaches

| Approach | Time | Extra space | Walks along the list | When to use it |
| --- | --- | --- | --- | --- |
| Nodes in an array | O(n) | O(n) | 1 | as a first idea |
| Count, then walk | O(n) | O(1) | 2 (the second goes halfway) | simple and correct |
| **Slow and fast** | **O(n)** | **O(1)** | **1** | **the expected answer** |

## Edge cases

### One node

```diagram
title: The list is just 8
list: [8] -> null | at: slow,fast=0 | hit: 0
text: `fast.next` is null, so the loop never runs. Return node 8.
```

### Two nodes

```diagram
title: The list is 8 → 6
step: Start
list: [8] -> [6] -> null | at: slow=0 fast=0
step: After round 1
list: [8] -> [6] -> null | at: slow=1 fast=end | hit: 1
text: fast is null, so we stop. Return node 6, the second middle.
```

### An empty list

This problem promises at least one node. But in the slow and fast code, an empty list is safe too: `fast` is null from the start, the loop is skipped, and we return null. The array version would fail, because `nodes[0]` doesn't exist.

### Equal values

In 4 → 4 → 4 all the values are the same. That's no problem, because we look only at positions, never at values.

## Common mistakes

> [!MISTAKE]
> **Checking only `fast`.** With `while fast != null` alone, the list 1 → 2 → 3 fails. fast reaches node 3, the check passes, and then `fast.next.next` tries to read `next` from null. The program crashes.

> [!MISTAKE]
> **Checking in the wrong order.** `fast.next != null && fast != null` reads `fast.next` **before** knowing that fast is a real node. On 1 → 2, fast becomes null after one round, and the check itself crashes.

> [!MISTAKE]
> **Returning the value.** The question asks for the node. Return `slow`, not `slow.val`.

> [!MISTAKE]
> **Starting `fast` at `head.next` without noticing the change.** Then an even list gives the **first** middle node. That's useful in other problems, but wrong here.

```diagram
title: 1 → 2 → 3 → 4 when fast starts one node ahead
step: Start
list: [1] -> [2] -> [3] -> [4] -> null | at: slow=0 fast=1
step: After round 1
list: [1] -> [2] -> [3] -> [4] -> null | at: slow=1 fast=3 | on: 1
text: fast has no next node, so the loop ends. slow is on node 2, the **first** middle node.
```

## In an interview

### How to recognise it

- The question mentions the **middle** or **half** of a linked list.
- You need to split a list into two equal parts.
- The length isn't given, and you're asked for **one pass** or no extra memory.

### What to say

1. "I could count the nodes and then walk half of them. That's two passes."
2. "In one pass: a slow pointer moves one step and a fast one moves two. When fast reaches the end, slow is in the middle."
3. Say out loud how the loop ends: fast on the last node for an odd length, fast null for an even length.
4. Test with 1, 2, 3 and 4 nodes.

### Questions they may ask next

**"What if I want the first middle node for an even length?"** Change the loop condition to "`fast.next` and `fast.next.next` are both real nodes". Then fast stops one round earlier. The list must not be empty here.

**"How do you delete the middle node?"** You need the node **before** it. Keep a third pointer, `prev`, one step behind `slow`. At the end, write `prev.next = slow.next`. (With only one node there's no `prev`, so the list becomes empty.)

**"What if the list has a loop?"** Then fast never reaches an end. It keeps going round and meets slow again. That's how you detect a loop.

### Similar problems

| Problem | How the middle is used |
| --- | --- |
| Palindrome Linked List | compare the first half with the reversed second half |
| Reorder List | split in the middle, then mix the halves |
| Sort List | split in the middle, sort each half, then merge |
| Linked List Cycle II | the same slow and fast pointers, on a list with a loop |

## Check yourself

```quiz
The list has 6 nodes: 10 → 20 → 30 → 40 → 50 → 60. Which node is returned?
- 30
+ 40
- 50
> 6 / 2 = 3, and position 3 (counting from 0) holds 40. It's the second of the two middle nodes, 30 and 40.
```

```quiz
fast has just moved and is now at position 8. Where is slow?
- Position 2
+ Position 4
- Position 7
- Position 8
> slow has taken half as many steps as fast, so it's at half the position.
```

```quiz
Why does the loop check `fast` before `fast.next`?
- It makes the loop faster
+ If fast is null, reading fast.next would crash
- The order makes no difference
> "A and B" is read from left to right. When fast is null, the first check is false and the second one is skipped.
```

```quiz
The list has 7 nodes. Where is fast when the loop ends?
- It's null
+ On the last node
- On the middle node
> For an odd length, fast lands exactly on the last node. Its next is null, and that ends the loop.
```

```quiz
What does the slow and fast version save compared with counting first?
- Memory, from O(n) to O(1)
+ The second pass over the list
- Nothing at all
> Both use O(1) memory. Slow and fast finds the middle in a single pass.
```
