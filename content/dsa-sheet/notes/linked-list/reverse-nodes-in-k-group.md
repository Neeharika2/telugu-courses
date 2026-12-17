## Understand the problem

You are given a linked list and a number `k`. Cut the list, from the left, into groups of `k` nodes. **Reverse every full group.** If fewer than `k` nodes are left at the end, they stay as they are.

**Input:** `head`, a pointer to the first node, and a number `k`. LeetCode promises that `k` is at least 1 and at most the number of nodes.

**Output:** the first node of the changed list.

You must change the **links**. Swapping the values inside the nodes isn't allowed.

### Example 1: k = 2

```diagram
title: 1 → 2 → 3 → 4 → 5 with k = 2
list before: [1] -> [2] -> [3] -> [4] -> [5] -> null | under: group 1, group 1, group 2, group 2, rest | on: 0, 1 | hit: 2, 3
arrow: reverse each full group
list after: [2] -> [1] -> [4] -> [3] -> [5] -> null | on: 0, 1 | hit: 2, 3
text: 1 → 2 became 2 → 1, and 3 → 4 became 4 → 3. Node 5 is alone, so it stays.
```

### Example 2: k = 3

```diagram
title: The same list with k = 3
list before: [1] -> [2] -> [3] -> [4] -> [5] -> null | under: group 1, group 1, group 1, rest, rest | on: 0, 1, 2
arrow: only the first group is full
list after: [3] -> [2] -> [1] -> [4] -> [5] -> null | on: 0, 1, 2
text: 4 → 5 has only two nodes. It must **not** be reversed.
```

### Special inputs to keep in mind

- **k = 1:** every group has one node. Reversing one node changes nothing.
- **k = the length:** the whole list is one group, so it's simply reversed.
- **No rest:** with 4 nodes and k = 2, both groups are full and nothing is left over.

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

### Reversing a list, in short

Walk along the list, and make every node point to the one before it. Three pointers are enough: `prev`, `cur` and `next`. For each node:

1. `next = cur.next`: save the way forward
2. `cur.next = prev`: turn the link
3. `prev = cur`: move `prev`
4. `cur = next`: move `cur`

It's explained slowly in [Reverse Linked List](/courses/data-structures-and-algorithms/linked-list/reverse-linked-list). In this problem we use the same four lines, but only for `k` nodes at a time.

### A dummy node

The first group gets a new first node, so the **head changes**. To avoid special code for it, we put an extra node in front, called a **dummy**. Then every group has a node before it, even the first one:

```diagram
title: The node before group 1 is the dummy
list: [D] -> [1] -> [2] -> [3] -> [4] -> [5] -> null | at: dummy=0 | off: 0 | on: 1, 2
```

At the end, `dummy.next` is the new first node.

## 1. Brute force: store every node

### The idea

Reversing a block is easy in an array: swap the two ends and move inwards. So:

1. Put all the nodes into an array called `nodes`.
2. Go through the array in steps of `k`. Reverse every block that has `k` nodes.
3. Link each node to the next one in the array. The last one gets null.

### Why does it work?

After step 2, the array holds the nodes in exactly the order the answer needs. Step 3 makes the links follow the array. The old links don't matter any more, because all of them are overwritten.

### The code

```code
--- C++
#include <algorithm>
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

ListNode* reverseKGroup(ListNode* head, int k) {
    vector<ListNode*> nodes;
    for (ListNode* cur = head; cur != nullptr; cur = cur->next) {
        nodes.push_back(cur);
    }
    int n = nodes.size();

    for (int start = 0; start + k <= n; start += k) {    // full blocks only
        reverse(nodes.begin() + start, nodes.begin() + start + k);
    }

    for (int i = 0; i + 1 < n; i++) {
        nodes[i]->next = nodes[i + 1];
    }
    nodes[n - 1]->next = nullptr;
    return nodes[0];
}

int main() {
    ListNode* head = build({1, 2, 3, 4, 5});
    printList(reverseKGroup(head, 2));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Collections;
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

    static ListNode reverseKGroup(ListNode head, int k) {
        List<ListNode> nodes = new ArrayList<>();
        for (ListNode cur = head; cur != null; cur = cur.next) {
            nodes.add(cur);
        }
        int n = nodes.size();

        for (int start = 0; start + k <= n; start += k) {    // full blocks only
            Collections.reverse(nodes.subList(start, start + k));
        }

        for (int i = 0; i + 1 < n; i++) {
            nodes.get(i).next = nodes.get(i + 1);
        }
        nodes.get(n - 1).next = null;
        return nodes.get(0);
    }

    public static void main(String[] args) {
        ListNode head = build(1, 2, 3, 4, 5);
        printList(reverseKGroup(head, 2));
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


def reverse_k_group(head, k):
    nodes = []
    cur = head
    while cur is not None:
        nodes.append(cur)
        cur = cur.next
    n = len(nodes)

    for start in range(0, n - k + 1, k):                 # full blocks only
        nodes[start:start + k] = reversed(nodes[start:start + k])

    for i in range(n - 1):
        nodes[i].next = nodes[i + 1]
    nodes[n - 1].next = None
    return nodes[0]


head = build([1, 2, 3, 4, 5])
print_list(reverse_k_group(head, 2))
```

It prints `2 1 4 3 5`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| first loop | stores every node | now we can jump to any position |
| `start + k <= n` | the block from `start` is full | a shorter rest must not be reversed |
| reverse the block | changes the order **in the array** | the links are still the old ones |
| the loop over `i` | links each node to the next one | now the links follow the array |
| the last node gets null | ends the list | its old link may lead back into the list |
| `return nodes[0]` | the new first node | – |

### Dry run: 1 → 2 → 3 → 4 → 5, k = 2

```diagram
title: Reverse the blocks, then link
step: Store the nodes
array nodes: 1, 2, 3, 4, 5
step: start = 0: 0 + 2 ≤ 5, so reverse this block
array nodes: 2, 1, 3, 4, 5 | on: 0, 1
step: start = 2: 2 + 2 ≤ 5, so reverse this block
array nodes: 2, 1, 4, 3, 5 | on: 2, 3
step: start = 4: 4 + 2 is 6, more than 5. Stop: the rest isn't full.
array nodes: 2, 1, 4, 3, 5 | off: 4
step: Link them in this order
list: [2] => [1] => [4] => [3] => [5] => null
```

### Time and space

Let n be the number of nodes.

**Time: O(n).** Storing, reversing and linking each handle every node once.

**Space: O(n).** The array holds a pointer to every node.

**The limitation:** the problem asks for O(1) extra space. Reversing a piece of a linked list needs no array, as you know from Reverse Linked List.

## 2. Optimal: reverse each group in place

### The intuition

Think of a train. To turn around a few carriages in the middle, you uncouple them, turn them, and couple them again **at both ends**.

Turning a group is the code you already know. The new part is the coupling. For that we need four pointers:

```diagram
title: The four pointers around a group (k = 3)
list: [D] -> [1] -> [2] -> [3] -> [4] -> [5] -> null | at: before=0 first=1 kth=3 after=4 | on: 1, 2, 3
text: `before` is the node in front of the group. `first` and `kth` are the first and last nodes of the group. `after` is the node behind it.
```

After the reversal, the list must look like this:

```diagram
title: The goal
list: [D] => [3] => [2] => [1] => [4] -> [5] -> null | at: before=0 kth=1 first=3 after=4 | on: 1, 2, 3
text: `before` points to `kth`, and `first` points to `after`. So **kth is the new front** of the group, and **first is its new end**.
```

### One group, step by step

**Step 1. Is there a full group?** Start on `before` and take `k` steps. If you reach null on the way, fewer than `k` nodes are left, and we're done.

**Step 2. Reverse the group.** We use the four known lines, with one small trick: `prev` doesn't start as null. It starts as **`after`**. So the first node we turn gets linked to the rest of the list at once:

```diagram
title: Reversing 1 → 2 → 3, with prev starting on node 4
step: Start: prev = after, cur = first
list: [D] -> [1] -> [2] -> [3] -> [4] -> [5] -> null | at: before=0 cur=1 prev=4
step: Turn node 1: it points to node 4
list: [D] -> [1] .. [2] -> [3] -> [4] -> [5] -> null | jump: 1>>4 | at: before=0 prev=1 cur=2
step: Turn node 2: it points to node 1
list: [D] -> [1] <= [2] .. [3] -> [4] -> [5] -> null | jump: 1>4 | at: before=0 prev=2 cur=3
step: Turn node 3: it points to node 2
list: [D] -> [1] <- [2] <= [3] .. [4] -> [5] -> null | jump: 1>4 | at: before=0 prev=3 cur=4
text: `cur` has reached `after`, so the group is done. One end is joined already: 1 → 4.
```

**Step 3. Join the front.** `before` still points to node 1. It must point to the new front, `kth`:

```diagram
title: before.next = kth
list: [D] .. [1] <- [2] <- [3] .. [4] -> [5] -> null | jump: 0>>3, 1>4 | at: before=0 first=1 kth=3
text: Follow the arrows from D: 3, 2, 1, 4, 5. The group is reversed and joined at both ends.
```

**Step 4. Go to the next group.** The node in front of the next group is the **end** of this one. That's `first`. So `before = first`.

```diagram
title: The same list, drawn in its new order
list: [D] -> [3] -> [2] -> [1] -> [4] -> [5] -> null | at: before=3 | off: 0
text: From `before` (node 1), three more steps would go past the end. So there's no second full group, and we stop.
```

### The steps

1. Put a dummy in front of the head. `before` starts on it.
2. Take `k` steps from `before` to find `kth`. If it's null, return `dummy.next`.
3. Remember `first = before.next` and `after = kth.next`.
4. Reverse from `first` up to `after`, with `prev` starting as `after`.
5. `before.next = kth`, then `before = first`. Go back to step 2.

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

ListNode* reverseKGroup(ListNode* head, int k) {
    ListNode dummy(0);
    dummy.next = head;
    ListNode* before = &dummy;            // the node in front of the group

    while (true) {
        // 1. find the last node of the group
        ListNode* kth = before;
        for (int i = 0; i < k && kth != nullptr; i++) {
            kth = kth->next;
        }
        if (kth == nullptr) break;        // fewer than k nodes are left

        // 2. reverse the group
        ListNode* first = before->next;
        ListNode* after = kth->next;
        ListNode* prev = after;           // joins the end to the rest
        ListNode* cur = first;
        while (cur != after) {
            ListNode* next = cur->next;
            cur->next = prev;
            prev = cur;
            cur = next;
        }

        // 3. join the front, and go to the next group
        before->next = kth;
        before = first;
    }
    return dummy.next;
}

int main() {
    ListNode* head = build({1, 2, 3, 4, 5});
    printList(reverseKGroup(head, 2));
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

    static ListNode reverseKGroup(ListNode head, int k) {
        ListNode dummy = new ListNode(0);
        dummy.next = head;
        ListNode before = dummy;              // the node in front of the group

        while (true) {
            // 1. find the last node of the group
            ListNode kth = before;
            for (int i = 0; i < k && kth != null; i++) {
                kth = kth.next;
            }
            if (kth == null) break;           // fewer than k nodes are left

            // 2. reverse the group
            ListNode first = before.next;
            ListNode after = kth.next;
            ListNode prev = after;            // joins the end to the rest
            ListNode cur = first;
            while (cur != after) {
                ListNode next = cur.next;
                cur.next = prev;
                prev = cur;
                cur = next;
            }

            // 3. join the front, and go to the next group
            before.next = kth;
            before = first;
        }
        return dummy.next;
    }

    public static void main(String[] args) {
        ListNode head = build(1, 2, 3, 4, 5);
        printList(reverseKGroup(head, 2));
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


def reverse_k_group(head, k):
    dummy = ListNode(0)
    dummy.next = head
    before = dummy                   # the node in front of the group

    while True:
        # 1. find the last node of the group
        kth = before
        for _ in range(k):
            kth = kth.next
            if kth is None:          # fewer than k nodes are left
                return dummy.next

        # 2. reverse the group
        first = before.next
        after = kth.next
        prev = after                 # joins the end to the rest
        cur = first
        while cur is not after:
            nxt = cur.next
            cur.next = prev
            prev = cur
            cur = nxt

        # 3. join the front, and go to the next group
        before.next = kth
        before = first


head = build([1, 2, 3, 4, 5])
print_list(reverse_k_group(head, 2))
```

It prints `2 1 4 3 5`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `before` = dummy | the node in front of the first group | the first group would need special code |
| the `for` loop | takes `k` steps to `kth` | we wouldn't know if the group is full |
| stop if `kth` is null | leaves the rest alone | a short rest would be reversed too |
| save `first` and `after` | the two ends we must join | after the reversal they're hard to find |
| `prev = after` | the first turned node points to the rest | the rest of the list would be cut off |
| `while cur != after` | turns exactly `k` links | with `cur != null`, it would reverse the whole rest |
| `before.next = kth` | joins the part in front to the new front | the reversed nodes would be skipped |
| `before = first` | `first` is the group's end now | the next round would start in the wrong place |

### Dry run: 1 → 2 → 3 → 4 → 5, k = 2

The main pointers in each round:

| Round | `before` | `first` | `kth` | `after` | List afterwards |
| --- | --- | --- | --- | --- | --- |
| 1 | D | 1 | 2 | 3 | 2 → 1 → 3 → 4 → 5 |
| 2 | 1 | 3 | 4 | 5 | 2 → 1 → 4 → 3 → 5 |
| 3 | 3 | – | null | – | only 1 node left: stop |

```diagram
title: Round by round
step: Round 1: the group is 1, 2
list: [D] -> [1] -> [2] -> [3] -> [4] -> [5] -> null | at: before=0 first=1 kth=2 after=3 | on: 1, 2
step: Reversed and joined at both ends
list: [D] => [2] => [1] => [3] -> [4] -> [5] -> null | at: before=2 | on: 1, 2
step: Round 2: the group is 3, 4
list: [D] -> [2] -> [1] -> [3] -> [4] -> [5] -> null | at: before=2 first=3 kth=4 after=5 | on: 3, 4
step: Reversed and joined at both ends
list: [D] -> [2] -> [1] => [4] => [3] => [5] -> null | at: before=4 | on: 3, 4
step: Round 3: two steps from before go past node 5 to null
list: [D] -> [2] -> [1] -> [4] -> [3] -> [5] -> null | at: before=4 kth=end
text: Fewer than 2 nodes are left, so stop. Return `dummy.next`, which is node 2.
```

Now the second round line by line. Each box shows the chain you'd meet if you started walking from that pointer.

```trace
title: Round 2: reversing 3 → 4
lang: cpp
ListNode* first = before->next;
ListNode* after = kth->next;
ListNode* prev = after;
ListNode* cur = first;
while (cur != after) {
    ListNode* next = cur->next;
    cur->next = prev;
    prev = cur;
    cur = next;
}
before->next = kth;
before = first;
===
1 | before=1→3→4→5 kth=4→5 first=3→4→5 | before is node 1, the end of the last group. The group starts at node 3.
2 | after=5 | The node behind the group is 5.
3 | prev=5 | prev starts on the node behind the group, not on null.
4 | cur=3→4→5 | cur starts on the first node of the group.
5 | | cur isn't after: turn node 3.
6 | next=4→5 | Save the way forward.
7 | cur=3→5 first=3→5 before=1→3→5 | Node 3 now points to node 5. That joins the end of the group to the rest.
8 | prev=3→5 | prev moves to node 3.
9 | cur=4→5 | cur moves to node 4.
5 | -next | cur isn't after: turn node 4.
6 | next=5 | Save the way forward.
7 | cur=4→3→5 kth=4→3→5 | Node 4 now points to node 3.
8 | prev=4→3→5 | prev moves to node 4.
9 | cur=5 | cur moves to node 5.
5 | -next | cur is after. The group is reversed.
11 | before=1→4→3→5 | Node 1 now points to node 4, the new front of the group.
12 | before=3→5 | before moves to node 3, the new end of the group.
```

### Why does it work?

Before every round, two things are true:

1. Everything up to `before` is finished: the groups are reversed and joined correctly.
2. Everything after `before` is still in its old order.

One round moves the next `k` nodes from the second part to the first. When fewer than `k` are left, they should keep their old order, and they do, because we haven't touched them.

### Time and space

**Time: O(n).** It looks like a loop inside a loop, so why not more? Count per node: each node is visited at most once while looking for `kth`, and at most once while turning links. That's about 2 × n steps in total, whatever `k` is.

**Space: O(1).** One dummy and a handful of pointers.

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Store every node | O(n) | O(n) | to check your answers, or as a first idea |
| **Reverse each group in place** | **O(n)** | **O(1)** | **the expected answer** |

## Edge cases

### k = 1

Every group has one node: `first` and `kth` are the same. The node is linked to `after`, which it already was. Nothing changes.

### k is equal to the length

```diagram
title: 1 → 2 → 3 with k = 3
step: The group is the whole list. after is null.
list: [D] -> [1] -> [2] -> [3] -> null | at: before=0 first=1 kth=3 after=end
step: After the round
list: [D] => [3] => [2] => [1] => null | at: before=3
text: `prev` started as `after`, which is null here. So node 1 points to null: the list ends correctly.
```

### Nothing is left over

```diagram
title: 1 → 2 → 3 → 4 with k = 2
step: After two rounds
list: [D] -> [2] -> [1] -> [4] -> [3] -> null | at: before=4 kth=null
text: The first step from `before` already gives null, so we stop.
```

## Common mistakes

> [!MISTAKE]
> **Reversing the short rest.** Always find `kth` **before** you change any link. If it's null, leave the rest alone.

> [!MISTAKE]
> **Starting with `prev = null`.** The end of the group would then point to null, and the rest of the list would be lost. You'd have to repair it afterwards with `first.next = after`.

> [!MISTAKE]
> **Forgetting `before.next = kth`.** The node in front still points to `first`, which is now the **end** of the group. The other nodes of the group are skipped.

> [!MISTAKE]
> **Setting `before = kth`.** After the reversal, `kth` is at the **front** of the group. The end is `first`.

> [!MISTAKE]
> **Returning `head`.** The old head is now the end of the first group. Return `dummy.next`.

## In an interview

### How to recognise it

- "**Groups of k**" or "in pairs" in a linked list.
- A part of a list must be reversed while the rest stays joined.

### What to say

1. "For each group I do four things: check that it's full, reverse it, join both ends, and move on."
2. Draw one group with the names `before`, `first`, `kth` and `after`. It makes the code much easier to write.
3. "I start `prev` on `after`, so the end of the group is joined at once."
4. "Each node is visited twice, so it's O(n) time and O(1) space."

### Questions they may ask next

**"Can you do it recursively?"** Yes: reverse the first group, and link its end to the answer for the rest of the list. It's shorter, but there's one waiting call per group, so it needs O(n / k) memory.

**"What if the short rest should be reversed too?"** Then don't stop when `kth` is null. Reverse until the end of the list.

**"What if k = 2?"** That's the problem Swap Nodes in Pairs. This code solves it without changes.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Swap Nodes in Pairs | the same problem with k = 2 |
| Reverse Linked List II | reverses one part of a list and joins both ends |
| Reverse Linked List | the four lines inside the loop |
| Reverse Nodes in Even Length Groups | finds groups of growing size and reverses some of them |

## Check yourself

```quiz
What is 1 → 2 → 3 → 4 → 5 → 6 → 7 with k = 3?
- 3 → 2 → 1 → 6 → 5 → 4 → 7, and then 7 is removed
+ 3 → 2 → 1 → 6 → 5 → 4 → 7
- 7 → 6 → 5 → 4 → 3 → 2 → 1
> There are two full groups. Node 7 is alone, so it stays at the end.
```

```quiz
Why does prev start as after and not as null?
+ So that the end of the reversed group points to the rest of the list
- Because null can't be stored in prev
- To make the loop stop earlier
> The first node we turn becomes the end of the group. It must lead to the node behind the group.
```

```quiz
After a group is reversed, where is the node that used to be first?
- At the front of the group
+ At the end of the group
- It's removed
> A reversal swaps the ends. That's why before = first is correct for the next round.
```

```quiz
Why do we look for kth before we change any link?
+ To leave the last nodes alone if there are fewer than k
- Because kth is null otherwise
- To count the nodes of the list
> If the group isn't full, nothing must change. Checking first saves us from repairing it later.
```

```quiz
There's a loop inside a loop. Why is the time still O(n)?
- Because k is always small
+ Because each node is handled a fixed number of times in total
- Because the inner loop stops early
> Each node is passed once while looking for kth, and turned once. The size of k doesn't matter.
```
