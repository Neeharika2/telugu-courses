## Understand the problem

You are given a linked list and a number `n`. **Remove the nth node counted from the end**, and return the head of the list.

**Input:** `head`, a pointer to the first node, and a number `n`. LeetCode promises that `n` is valid: it's at least 1 and at most the number of nodes.

**Output:** the first node of the list after removing one node.

Counting from the end starts at **1**: the last node is the 1st from the end, the one before it is the 2nd, and so on.

### Example 1

```diagram
title: 1 → 2 → 3 → 4 → 5 and n = 2
list before: [1] -> [2] -> [3] -> [4] -> [5] -> null | under: 5th, 4th, 3rd, 2nd, 1st | on: 3
arrow: the 2nd node from the end is node 4. Remove it.
list after: [1] -> [2] -> [3] => [5] -> null
text: Only one arrow changed: node 3 now points to node 5.
```

### Example 2: remove the last node

```diagram
title: 1 → 2 and n = 1
list before: [1] -> [2] -> null | under: 2nd, 1st | on: 1
arrow: the 1st node from the end is the last node
list after: [1] => null
```

### Example 3: remove the first node

```diagram
title: 1 → 2 and n = 2
list before: [1] -> [2] -> null | under: 2nd, 1st | on: 0
arrow: the 2nd node from the end is the first node
list after: [2] -> null
text: The **head** itself is removed. So we must return a different node than the one we were given.
```

### Special inputs to keep in mind

- A list with **one** node and n = 1: the answer is an empty list.
- n equal to the length: the first node is removed, as in example 3.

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

### How do you remove a node?

You don't delete the box. You make the node **before** it point past it:

```diagram
title: Removing node 3
step: Stand on the node before it
list: [2] -> [3] -> [4] -> null | at: before=0 | on: 1
step: before.next = before.next.next
list: [2] => [4] -> null | at: before=0
text: `before.next` is node 3, and `before.next.next` is node 4. Nothing points to node 3 any more, so a walk along the list never sees it.
```

So the real task is: **find the node just before the one to remove**.

### What if there's no node before it?

The first node has nobody in front of it. To avoid a special case, we put a **dummy node** in front of the list. It's an extra node whose value is never used.

```diagram
title: With a dummy, every real node has a node before it
step: Remove node 1 from 1 → 2
list: [D] -> [1] -> [2] -> null | at: dummy=0 before=0 | on: 1
step: dummy.next = dummy.next.next
list: [D] => [2] -> null | at: dummy=0
text: The same line of code works for the first node too. At the end we return `dummy.next`, which is node 2.
```

### Why is "from the end" hard?

The links go only forward, so we can't start at the last node and count back. And we don't know how long the list is until we have walked through it.

## 1. Brute force: store every node

### The idea

In an array, counting from the end is easy. So put the dummy and all the nodes into an array called `nodes`.

Let `size` be the length of this array. The last node is at index `size - 1`, so the nth node from the end is at index `size - n`. And the node **before** it is at index `size - n - 1`.

```diagram
title: 1 → 2 → 3 → 4 → 5 and n = 2
array nodes: D, 1, 2, 3, 4, 5 | at: before=3 | on: 3 | hit: 4
text: size is 6. The node to remove is at index 6 − 2 = 4, and the node before it is at index 3. (The array holds the nodes themselves. We write only their values.)
```

### Why does it work?

The array keeps the nodes in order, and it lets us jump to any index at once. Because the dummy is at index 0, the node before the one we remove always exists.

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

ListNode* removeNthFromEnd(ListNode* head, int n) {
    ListNode dummy(0);
    dummy.next = head;

    vector<ListNode*> nodes;
    for (ListNode* cur = &dummy; cur != nullptr; cur = cur->next) {
        nodes.push_back(cur);
    }

    ListNode* before = nodes[nodes.size() - n - 1];
    before->next = before->next->next;     // skip the nth node
    return dummy.next;
}

int main() {
    ListNode* head = build({1, 2, 3, 4, 5});
    printList(removeNthFromEnd(head, 2));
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

    static ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0);
        dummy.next = head;

        List<ListNode> nodes = new ArrayList<>();
        for (ListNode cur = dummy; cur != null; cur = cur.next) {
            nodes.add(cur);
        }

        ListNode before = nodes.get(nodes.size() - n - 1);
        before.next = before.next.next;        // skip the nth node
        return dummy.next;
    }

    public static void main(String[] args) {
        ListNode head = build(1, 2, 3, 4, 5);
        printList(removeNthFromEnd(head, 2));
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


def remove_nth_from_end(head, n):
    dummy = ListNode(0)
    dummy.next = head

    nodes = []
    cur = dummy
    while cur is not None:
        nodes.append(cur)
        cur = cur.next

    before = nodes[len(nodes) - n - 1]
    before.next = before.next.next         # skip the nth node
    return dummy.next


head = build([1, 2, 3, 4, 5])
print_list(remove_nth_from_end(head, 2))
```

It prints `1 2 3 5`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| make `dummy`, `dummy.next = head` | puts an extra node in front | the first node gets a node before it |
| the loop from `dummy` | stores every node, the dummy first | now we can jump to any index |
| `nodes[size - n - 1]` | the node before the nth from the end | only this node's link must change |
| `before.next = before.next.next` | skips one node | that's the removal |
| `return dummy.next` | the first real node | it may not be the old head |

### Dry run: 1 → 2 → 3 → 4 → 5, n = 2

```diagram
title: Store, jump, skip
step: After the loop, nodes has 6 entries
array nodes: D, 1, 2, 3, 4, 5
vars: size = 6, n = 2
step: before = nodes[6 - 2 - 1] = nodes[3], which is node 3
list: [D] -> [1] -> [2] -> [3] -> [4] -> [5] -> null | at: before=3 | on: 4
step: before.next = before.next.next
list: [D] -> [1] -> [2] -> [3] => [5] -> null | at: before=3
text: Return `dummy.next`: 1 → 2 → 3 → 5.
```

### Time and space

Let L be the number of nodes. (The letter n is already used in this problem.)

**Time: O(L).** One walk through the list. The jump and the skip are single steps.

**Space: O(L).** The array holds L + 1 pointers.

**The limitation:** we store all the nodes but use only one of them.

## 2. Better: count, then walk again

### The idea

We don't need the array. We only need to know **how many steps** to take.

If the list has L nodes, then L − n nodes come before the one we remove. So starting on the dummy, L − n steps bring us to the node just before it.

```diagram
title: L = 5 and n = 2: take 5 − 2 = 3 steps from the dummy
list: [D] -> [1] -> [2] -> [3] -> [4] -> [5] -> null | at: start=0 before=3 | on: 4
text: 3 steps: D → 1 → 2 → 3. The next node, 4, is the one to remove.
```

### The steps

1. Walk through the list and count the nodes. Call the result `length`.
2. Put `before` on the dummy, and move it `length - n` steps.
3. Skip the next node.
4. Return `dummy.next`.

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

ListNode* removeNthFromEnd(ListNode* head, int n) {
    int length = 0;                        // first walk: count
    for (ListNode* cur = head; cur != nullptr; cur = cur->next) {
        length++;
    }

    ListNode dummy(0);
    dummy.next = head;
    ListNode* before = &dummy;             // second walk: find the place
    for (int i = 0; i < length - n; i++) {
        before = before->next;
    }
    before->next = before->next->next;     // skip the nth node
    return dummy.next;
}

int main() {
    ListNode* head = build({1, 2, 3, 4, 5});
    printList(removeNthFromEnd(head, 2));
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

    static ListNode removeNthFromEnd(ListNode head, int n) {
        int length = 0;                        // first walk: count
        for (ListNode cur = head; cur != null; cur = cur.next) {
            length++;
        }

        ListNode dummy = new ListNode(0);
        dummy.next = head;
        ListNode before = dummy;               // second walk: find the place
        for (int i = 0; i < length - n; i++) {
            before = before.next;
        }
        before.next = before.next.next;        // skip the nth node
        return dummy.next;
    }

    public static void main(String[] args) {
        ListNode head = build(1, 2, 3, 4, 5);
        printList(removeNthFromEnd(head, 2));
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


def remove_nth_from_end(head, n):
    length = 0                             # first walk: count
    cur = head
    while cur is not None:
        length += 1
        cur = cur.next

    dummy = ListNode(0)
    dummy.next = head
    before = dummy                         # second walk: find the place
    for _ in range(length - n):
        before = before.next
    before.next = before.next.next         # skip the nth node
    return dummy.next


head = build([1, 2, 3, 4, 5])
print_list(remove_nth_from_end(head, 2))
```

It prints `1 2 3 5`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| first loop | counts the nodes | "from the end" needs the length |
| `before` = dummy | starts in front of the first node | 0 steps must mean "remove the head" |
| the loop of `length - n` steps | walks to the node before | the next one is the nth from the end |
| `before.next = before.next.next` | skips one node | that's the removal |

### Dry run: 1 → 2 → 3 → 4 → 5, n = 2

The first walk gives `length = 5`, so the second walk takes 5 − 2 = 3 steps:

| `i` | `before` moves | Node after `before` |
| --- | --- | --- |
| start | on D | 1 |
| 0 | D → 1 | 2 |
| 1 | 1 → 2 | 3 |
| 2 | 2 → 3 | **4, the one to remove** |

Then node 3 is linked to node 5, as in the picture above.

### Time and space

**Time: O(L).** The first walk takes L steps and the second takes L − n. Together that's less than 2L.

**Space: O(1).** A counter, a dummy and two pointers.

**The limitation:** this is already a good answer. But it reads the list **twice**. LeetCode's follow-up question is: "Can you do it in one pass?", which means one walk.

## 3. Optimal: two pointers, n nodes apart

### The intuition

Two people walk along a path at the same speed, with a rope of fixed length between them. When the one in front reaches the end, the other is exactly one rope length before the end.

Let the rope be **n** nodes long:

- `fast` walks in front and looks for the end.
- `slow` follows, always n nodes behind.

When `fast` is on the **last** node, `slow` is n nodes before it. And that's exactly the node **before** the one we want to remove:

```diagram
title: The distance between them never changes
step: fast is on the last node, and slow is n = 2 nodes behind
list: [D] -> [1] -> [2] -> [3] -> [4] -> [5] -> null | at: slow=3 fast=5 | on: 4
text: The last node is the 1st from the end. Going back 1 node gives the 2nd from the end (node 4). Going back 2 nodes gives the node before it (node 3). That's `slow`.
```

### The steps

1. Make a dummy in front of the head. Put `slow` and `fast` on it.
2. Move **only** `fast`, n steps. Now it's n nodes ahead.
3. Move **both**, one step at a time, until `fast` is on the last node.
4. `slow` is on the node before the one to remove. Skip that node.
5. Return `dummy.next`.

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

ListNode* removeNthFromEnd(ListNode* head, int n) {
    ListNode dummy(0);
    dummy.next = head;
    ListNode* slow = &dummy;
    ListNode* fast = &dummy;

    for (int i = 0; i < n; i++) {     // fast goes n nodes ahead
        fast = fast->next;
    }
    while (fast->next != nullptr) {   // until fast is on the last node
        slow = slow->next;
        fast = fast->next;
    }

    slow->next = slow->next->next;    // skip the nth node
    return dummy.next;
}

int main() {
    ListNode* head = build({1, 2, 3, 4, 5});
    printList(removeNthFromEnd(head, 2));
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

    static ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0);
        dummy.next = head;
        ListNode slow = dummy;
        ListNode fast = dummy;

        for (int i = 0; i < n; i++) {     // fast goes n nodes ahead
            fast = fast.next;
        }
        while (fast.next != null) {       // until fast is on the last node
            slow = slow.next;
            fast = fast.next;
        }

        slow.next = slow.next.next;       // skip the nth node
        return dummy.next;
    }

    public static void main(String[] args) {
        ListNode head = build(1, 2, 3, 4, 5);
        printList(removeNthFromEnd(head, 2));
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


def remove_nth_from_end(head, n):
    dummy = ListNode(0)
    dummy.next = head
    slow = dummy
    fast = dummy

    for _ in range(n):                # fast goes n nodes ahead
        fast = fast.next
    while fast.next is not None:      # until fast is on the last node
        slow = slow.next
        fast = fast.next

    slow.next = slow.next.next        # skip the nth node
    return dummy.next


head = build([1, 2, 3, 4, 5])
print_list(remove_nth_from_end(head, 2))
```

It prints `1 2 3 5`.

> [!NOTE]
> In C++, the removed node still takes up memory. To free it, save it first: `ListNode* gone = slow->next;`, then skip it, then `delete gone;`. Java and Python clean up by themselves.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `dummy.next = head` | puts the dummy in front | removing the first node would need special code |
| both start on `dummy` | the distance is 0 | – |
| the `for` loop | moves only fast, n steps | there would be no distance between them |
| `while fast.next` isn't null | stops with fast **on** the last node | if fast went on to null, slow would be one node too far |
| move both | keeps the distance at n | – |
| `slow.next = slow.next.next` | skips the nth node from the end | – |
| `return dummy.next` | the first node of the new list | if the head was removed, `head` would be wrong |

### Dry run: 1 → 2 → 3 → 4 → 5, n = 2

```diagram
title: First fast alone, then both together
step: Start: both on the dummy
list: [D] -> [1] -> [2] -> [3] -> [4] -> [5] -> null | at: slow=0 fast=0
step: fast takes n = 2 steps
list: [D] -> [1] -> [2] -> [3] -> [4] -> [5] -> null | at: slow=0 fast=2
text: The distance is 2 now, and it stays 2.
step: Both move: round 1
list: [D] -> [1] -> [2] -> [3] -> [4] -> [5] -> null | at: slow=1 fast=3
step: Round 2
list: [D] -> [1] -> [2] -> [3] -> [4] -> [5] -> null | at: slow=2 fast=4
step: Round 3: fast.next is null, so the loop ends
list: [D] -> [1] -> [2] -> [3] -> [4] -> [5] -> null | at: slow=3 fast=5 | on: 4
step: slow.next = slow.next.next
list: [D] -> [1] -> [2] -> [3] => [5] -> null | at: slow=3 fast=4
text: Node 3 skips node 4. Return `dummy.next`, which is node 1.
```

The same run, line by line:

```trace
title: Removing the 2nd node from the end
lang: cpp
ListNode* slow = &dummy; ListNode* fast = &dummy;
for (int i = 0; i < n; i++) {
    fast = fast->next;
}
while (fast->next != nullptr) {
    slow = slow->next;
    fast = fast->next;
}
slow->next = slow->next->next;
return dummy.next;
===
1 | n=2 list=[D,1,2,3,4,5] slow=0@list fast=0@list | Both start on the dummy.
3 | i=0 fast=1@list | fast takes its first step alone.
3 | i=1 fast=2@list | fast takes its second step. It's now n = 2 nodes ahead.
5 | -i | fast is on node 2, and there's a node after it. Go into the loop.
6 | slow=1@list | slow takes a step.
7 | fast=3@list | fast takes a step. The distance is still 2.
6 | slow=2@list | fast isn't on the last node yet. slow takes a step.
7 | fast=4@list | fast takes a step, to node 4.
6 | slow=3@list | There's one more node. slow takes a step, to node 3.
7 | fast=5@list | fast takes a step, to node 5.
5 | | fast.next is null: fast is on the last node. The loop ends.
9 | list=[D,1,2,3,5] fast=4@list | slow is on node 3. It now points to node 5, so node 4 is gone.
10 | | Return 1 → 2 → 3 → 5.
```

### Dry run: remove the first node, 1 → 2 with n = 2

```diagram
title: slow never leaves the dummy
step: fast takes 2 steps and is already on the last node
list: [D] -> [1] -> [2] -> null | at: slow=0 fast=2 | on: 1
step: slow.next = slow.next.next
list: [D] => [2] -> null | at: slow=0
text: The `while` loop didn't run at all. Return `dummy.next`, which is node 2. No special code was needed.
```

### Why does it work?

The `for` loop makes the distance n. After that, both move one step in every round, so it stays n.

At the end, fast is on the last node, which is the **1st** from the end. A node n places before it is the **(n + 1)th** from the end. And that node's `next` is the nth from the end: exactly the one to remove.

### Time and space

**Time: O(L).** `fast` walks from the dummy to the last node once, which is L steps. `slow` takes L − n steps in the same time.

**Space: O(1).** One dummy and two pointers.

## Compare the approaches

| Approach | Time | Extra space | Walks through the list | When to use it |
| --- | --- | --- | --- | --- |
| Store every node | O(L) | O(L) | 1 | as a first idea |
| Count, then walk | O(L) | O(1) | 2 | simple and fully correct |
| **Two pointers** | **O(L)** | **O(1)** | **1** | **when they ask for one pass** |

An honest remark: the last two do about the same number of steps, because `slow` also walks. "One pass" matters when the list can be read only once, for example data arriving over a network.

## Edge cases

### One node, n = 1

```diagram
title: The list becomes empty
step: fast takes 1 step and is on the last node
list: [D] -> [9] -> null | at: slow=0 fast=1 | on: 1
step: slow.next = slow.next.next
list: [D] => null | at: slow=0
text: `slow.next.next` is null here, so the dummy points to null. We return null: an empty list.
```

### Remove the last node, n = 1

```diagram
title: 1 → 2 → 3 and n = 1
step: fast is only 1 node ahead
list: [D] -> [1] -> [2] -> [3] -> null | at: slow=2 fast=3 | on: 3
step: After the skip
list: [D] -> [1] -> [2] => null | at: slow=2
```

### n is equal to the length

The first node is removed. You saw it in the second dry run: `slow` stays on the dummy.

## Common mistakes

> [!MISTAKE]
> **Being one node off.** If the loop runs `while fast` isn't null, `slow` ends **on** the node to remove, not before it. Then you skip the wrong node. Check it with a tiny list, like 1 → 2 with n = 1.

> [!MISTAKE]
> **No dummy node.** With `slow = head`, there's no node before the first one. Removing the head then needs its own `if`, and it's easy to forget.

> [!MISTAKE]
> **Returning `head`.** If the first node was removed, `head` still points to the removed node. Return `dummy.next`.

> [!MISTAKE]
> **Counting from 0.** The last node is the **1st** from the end, not the 0th.

## In an interview

### How to recognise it

- "**From the end**" or "the last k nodes" in a linked list.
- The question asks for **one pass**. That points to two pointers with a fixed distance.

### What to say

1. "To remove a node, I need the node before it."
2. "If `fast` is n nodes ahead of `slow`, then when `fast` is on the last node, `slow` is just before the node to remove."
3. "I start both on a dummy, so removing the head needs no special case."
4. Test aloud with one node and n = 1, and with n equal to the length.

### Questions they may ask next

**"What if n can be bigger than the length?"** Then `fast` becomes null during the `for` loop. Check for that, and return the list unchanged.

**"Find the nth node from the end, without removing it."** The same idea, with `slow` and `fast` starting on the head. Go on until `fast` is null.

**"What if the list has links in both directions?"** Then you can walk back n − 1 steps from the last node.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Middle of the Linked List | two pointers, but with different speeds |
| Rotate List | finds the place k nodes from the end and cuts there |
| Swapping Nodes in a Linked List | finds the kth node from the start and from the end |
| Delete the Middle Node | finds the node **before** the one to remove |

## Check yourself

```quiz
The list is 5 → 6 → 7 → 8 and n = 3. Which node is removed?
- 5
+ 6
- 7
> From the end: 8 is the 1st, 7 is the 2nd, 6 is the 3rd.
```

```quiz
When the while loop ends, where is slow?
- On the node to remove
+ On the node just before the one to remove
- On the last node
> We need the node before, because its next must change.
```

```quiz
Why do both pointers start on the dummy and not on the head?
- It makes the loop shorter
+ So that removing the first node works with the same code
- Because head may be null
> If the first node must go, slow stays on the dummy, and dummy.next is changed.
```

```quiz
The list has 6 nodes and n = 2. How many steps does slow take?
- 2
+ 4
- 6
> fast takes 2 steps alone and then 4 more to reach the 6th node. slow takes only those 4.
```

```quiz
What should the function return for the list 9 with n = 1?
- The node 9
- The dummy
+ null, an empty list
> dummy.next is null after the only node is skipped.
```
