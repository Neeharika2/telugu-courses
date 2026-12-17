## Understand the problem

You are given a linked list. **Rearrange its nodes** in this order: the first node, then the last, then the second, then the second last, and so on, until all the nodes are used.

**Input:** `head`, a pointer to the first node. The list has at least one node.

**Output:** nothing is returned. You change the list itself. The first node stays first, so `head` is still correct afterwards.

You must move the **nodes**, by changing their `next` links. Changing the values inside them isn't allowed.

### Example 1: an even number of nodes

```diagram
title: 1 → 2 → 3 → 4
list before: [1] -> [2] -> [3] -> [4] -> null
arrow: first, last, second, second last
list after: [1] -> [4] -> [2] -> [3] -> null
```

### Example 2: an odd number of nodes

```diagram
title: 1 → 2 → 3 → 4 → 5
list before: [1] -> [2] -> [3] -> [4] -> [5] -> null
arrow: take one from the front, one from the back, and repeat
list after: [1] -> [5] -> [2] -> [4] -> [3] -> null
text: The middle node, 3, has no partner. It ends up last.
```

### See the pattern

Write the order as two rows. One row is taken from the front, the other from the back:

```diagram
title: Two rows, taken in turn
array from the front: 1, 2, 3 | under: 1st, 3rd, 5th
array from the back: 5, 4 | under: 2nd, 4th
text: Below each value is its place in the answer. The first row is the first half of the list. The second row is the second half, **backwards**. This is the key to the good solution.
```

### Special inputs to keep in mind

- **One** node or **two** nodes: nothing changes.
- The new last node must point to **null**. Otherwise the list becomes a cycle.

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

### Two tools from earlier questions

**Tool 1: find the middle** with slow and fast pointers. It's explained in [Middle of the Linked List](/courses/data-structures-and-algorithms/linked-list/middle-of-the-linked-list).

**Tool 2: reverse a list** with `prev`, `cur` and `next`. It's explained in [Reverse Linked List](/courses/data-structures-and-algorithms/linked-list/reverse-linked-list).

### What is new here: cutting a list in two

To get two separate lists, two lines are enough. Save where the second part begins. Then end the first part with null.

```diagram
title: Cutting after node 2
step: Before
list: [1] -> [2] -> [3] -> [4] -> null | at: end=1
step: second = end.next
list: [1] -> [2] -> [3] -> [4] -> null | at: end=1 second=2
step: end.next = null
list: [1] -> [2] => null .. [3] -> [4] -> null | at: end=1 second=2
text: The order matters. If you cut first, nobody knows where node 3 is any more.
```

## 1. Brute force: store every node

### The idea

We need nodes from **both ends**. A linked list can't walk backwards, but an array can be read from anywhere. So:

1. Put all the nodes into an array.
2. Put `left` on the first index and `right` on the last.
3. Link the left node to the right node, and move `left` inwards.
4. Link the right node to the **new** left node, and move `right` inwards.
5. Repeat until they meet. Set the `next` of the last node to null.

### Why does it work?

The links are made in exactly the order the problem asks for: front, back, next front, next back, and so on. The array keeps every node safe, so it doesn't matter that we overwrite the old links.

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

void reorderList(ListNode* head) {
    if (head == nullptr) return;
    vector<ListNode*> nodes;
    for (ListNode* cur = head; cur != nullptr; cur = cur->next) {
        nodes.push_back(cur);
    }

    int left = 0;
    int right = (int)nodes.size() - 1;
    while (left < right) {
        nodes[left]->next = nodes[right];    // front node -> back node
        left++;
        if (left == right) break;            // all nodes are used
        nodes[right]->next = nodes[left];    // back node -> next front node
        right--;
    }
    nodes[left]->next = nullptr;             // the new last node
}

int main() {
    ListNode* head = build({1, 2, 3, 4, 5});
    reorderList(head);
    printList(head);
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

    static void reorderList(ListNode head) {
        if (head == null) return;
        List<ListNode> nodes = new ArrayList<>();
        for (ListNode cur = head; cur != null; cur = cur.next) {
            nodes.add(cur);
        }

        int left = 0;
        int right = nodes.size() - 1;
        while (left < right) {
            nodes.get(left).next = nodes.get(right);   // front node -> back node
            left++;
            if (left == right) break;                  // all nodes are used
            nodes.get(right).next = nodes.get(left);   // back node -> next front node
            right--;
        }
        nodes.get(left).next = null;                   // the new last node
    }

    public static void main(String[] args) {
        ListNode head = build(1, 2, 3, 4, 5);
        reorderList(head);
        printList(head);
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


def reorder_list(head):
    if head is None:
        return
    nodes = []
    cur = head
    while cur is not None:
        nodes.append(cur)
        cur = cur.next

    left = 0
    right = len(nodes) - 1
    while left < right:
        nodes[left].next = nodes[right]    # front node -> back node
        left += 1
        if left == right:                  # all nodes are used
            break
        nodes[right].next = nodes[left]    # back node -> next front node
        right -= 1
    nodes[left].next = None                # the new last node


head = build([1, 2, 3, 4, 5])
reorder_list(head)
print_list(head)
```

It prints `1 5 2 4 3`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| first loop | stores every node | now both ends are easy to reach |
| front node → back node | makes the 1st link of the pair | after a front node comes a back node |
| `left++` | this front node is used | – |
| if they're equal, stop | only one node is left | without it, the node would be linked to itself |
| back node → front node | makes the 2nd link | after a back node comes the next front node |
| `right--` | this back node is used | – |
| the last line | ends the list with null | the new last node still has an old link |

### Dry run: 1 → 2 → 3 → 4 → 5

| Round | `left`, `right` | Link 1 | Link 2 | Afterwards |
| --- | --- | --- | --- | --- |
| 1 | 0, 4 | 1 → 5 | 5 → 2 | 1, 3 |
| 2 | 1, 3 | 2 → 4 | 4 → 3 | 2, 2 |

```diagram
title: The links grow from the front
step: After round 1
list: [1] => [5] => [2]
array nodes: 1, 2, 3, 4, 5 | at: left=1 right=3 | off: 0, 4
step: After round 2
list: [1] -> [5] -> [2] => [4] => [3]
array nodes: 1, 2, 3, 4, 5 | at: left=2 right=2 | off: 0, 1, 3, 4
step: left and right are equal. End the list at nodes[2].
list: [1] -> [5] -> [2] -> [4] -> [3] => null
text: Before this last line, node 3 still pointed to node 4, its old neighbour. That would be a cycle: 4 → 3 → 4 → 3 …
```

### Time and space

**Time: O(n).** One loop to store the nodes, and about n / 2 rounds to link them.

**Space: O(n).** The array holds a pointer to every node.

**The limitation:** the array exists only because we can't walk backwards. If we could read the second half backwards **without** an array, we'd need no extra memory.

## 2. Optimal: middle, reverse, merge

### The intuition

Look at the two rows again. The answer takes nodes in turn from:

- the **first half**: 1, 2, 3
- the **second half, backwards**: 5, 4

We know how to find the middle, and we know how to reverse a list. Then only one small job is left: take one node from each list in turn.

```diagram
title: The whole plan
step: 1. Cut the list in the middle
list first half: [1] -> [2] -> [3] -> null
list second half: [4] -> [5] -> null
step: 2. Reverse the second half
list first half: [1] -> [2] -> [3] -> null
list second half: [5] => [4] => null
step: 3. Take one from each in turn
list: [1] => [5] => [2] => [4] => [3] -> null
```

### Part 1: find the middle and cut

We want `slow` to stop on the **last node of the first half**, because that's where we cut. So the loop looks a little different from "Middle of the Linked List": we check `fast.next` and `fast.next.next`.

```diagram
title: Where slow stops
step: 5 nodes: the first half gets 3
list: [1] -> [2] -> [3] -> [4] -> [5] -> null | at: slow=2 fast=4 | on: 2
step: 4 nodes: both halves get 2
list: [1] -> [2] -> [3] -> [4] -> null | at: slow=1 fast=2 | on: 1
text: The first half is either as long as the second, or one node longer. That's what we need, because the answer starts with a node from the first half.
```

### Part 2: reverse the second half

This is the usual loop: save the next node, turn the link, move `prev`, move `cur`. At the end, `prev` is the front of the reversed list.

### Part 3: merge, one node from each in turn

`first` is the front of the first half, and `second` is the front of the reversed half. We are going to overwrite **both** their links. So we save both next nodes before we start:

```diagram
title: One round of the merge
step: Save both next nodes
list first half: [1] -> [2] -> [3] -> null | at: first=0 firstNext=1
list second half: [5] -> [4] -> null | at: second=0 secondNext=1
step: first.next = second, and second.next = firstNext
list joined: [1] => [5] => [2] -> [3] -> null | at: first=0 second=1 firstNext=2
list still waiting: [4] -> null | at: secondNext=0
step: first = firstNext, second = secondNext
list joined: [1] -> [5] -> [2] -> [3] -> null | at: first=2
list still waiting: [4] -> null | at: second=0
text: Node 5 is now between 1 and 2. The next round puts node 4 between 2 and 3.
```

So every round **pushes one node of the second list in behind a node of the first list**.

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

void reorderList(ListNode* head) {
    if (head == nullptr) return;

    // 1. slow stops on the last node of the first half
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast->next != nullptr && fast->next->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }

    // 2. cut, and reverse the second half
    ListNode* cur = slow->next;
    slow->next = nullptr;
    ListNode* prev = nullptr;
    while (cur != nullptr) {
        ListNode* next = cur->next;
        cur->next = prev;
        prev = cur;
        cur = next;
    }

    // 3. take one node from each half in turn
    ListNode* first = head;
    ListNode* second = prev;
    while (second != nullptr) {
        ListNode* firstNext = first->next;
        ListNode* secondNext = second->next;
        first->next = second;
        second->next = firstNext;
        first = firstNext;
        second = secondNext;
    }
}

int main() {
    ListNode* head = build({1, 2, 3, 4, 5});
    reorderList(head);
    printList(head);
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

    static void reorderList(ListNode head) {
        if (head == null) return;

        // 1. slow stops on the last node of the first half
        ListNode slow = head;
        ListNode fast = head;
        while (fast.next != null && fast.next.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }

        // 2. cut, and reverse the second half
        ListNode cur = slow.next;
        slow.next = null;
        ListNode prev = null;
        while (cur != null) {
            ListNode next = cur.next;
            cur.next = prev;
            prev = cur;
            cur = next;
        }

        // 3. take one node from each half in turn
        ListNode first = head;
        ListNode second = prev;
        while (second != null) {
            ListNode firstNext = first.next;
            ListNode secondNext = second.next;
            first.next = second;
            second.next = firstNext;
            first = firstNext;
            second = secondNext;
        }
    }

    public static void main(String[] args) {
        ListNode head = build(1, 2, 3, 4, 5);
        reorderList(head);
        printList(head);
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


def reorder_list(head):
    if head is None:
        return

    # 1. slow stops on the last node of the first half
    slow = head
    fast = head
    while fast.next is not None and fast.next.next is not None:
        slow = slow.next
        fast = fast.next.next

    # 2. cut, and reverse the second half
    cur = slow.next
    slow.next = None
    prev = None
    while cur is not None:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt

    # 3. take one node from each half in turn
    first = head
    second = prev
    while second is not None:
        first_next = first.next
        second_next = second.next
        first.next = second
        second.next = first_next
        first = first_next
        second = second_next


head = build([1, 2, 3, 4, 5])
reorder_list(head)
print_list(head)
```

It prints `1 5 2 4 3`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| return if `head` is null | nothing to do | `fast.next` would crash |
| first loop | moves `slow` to the end of the first half | we wouldn't know where to cut |
| `cur = slow.next` | remembers the second half | it would be lost after the cut |
| `slow.next = null` | cuts | the result would contain a cycle |
| second loop | reverses the second half | the back nodes would come in the wrong order |
| `second = prev` | the front of the reversed half | `cur` is null by now |
| save `firstNext`, `secondNext` | keeps both next nodes | the rest of both lists would be lost |
| `first.next = second` | the back node comes after the front node | – |
| `second.next = firstNext` | then the next front node | – |
| the last two lines | go to the next pair | – |

### Dry run: 1 → 2 → 3 → 4 → 5

**Part 1.** Round 1: slow goes to 2, fast goes to 3. Round 2: slow goes to 3, fast goes to 5. Now `fast.next` is null, so the loop ends. `slow` is on node 3.

**Part 2.** Cut after node 3 and reverse 4 → 5:

```diagram
title: Cut and reverse
step: After the cut
list: [1] -> [2] -> [3] => null .. [4] -> [5] -> null | at: slow=2 cur=3
step: Node 4 points to null
list: null <= [4] .. [5] -> null | at: prev=0 cur=1
step: Node 5 points back to node 4. cur is null, so stop.
list: null <- [4] <= [5] | at: prev=1
text: `prev` is on node 5. Starting from it, the reversed half reads 5 → 4.
```

**Part 3.** Merge. Here is every line of the two rounds. Each pointer box shows the chain you'd meet if you started walking from it.

```trace
title: Merging 1 → 2 → 3 with 5 → 4
lang: cpp
ListNode* first = head;
ListNode* second = prev;
while (second != nullptr) {
    ListNode* firstNext = first->next;
    ListNode* secondNext = second->next;
    first->next = second;
    second->next = firstNext;
    first = firstNext;
    second = secondNext;
}
===
1 | first=1→2→3 | first starts on the front of the first half.
2 | second=5→4 | second starts on the front of the reversed half.
3 | | second isn't null: round 1.
4 | firstNext=2→3 | Save what comes after node 1.
5 | secondNext=4 | Save what comes after node 5.
6 | first=1→5→4 | Node 1 now points to node 5.
7 | first=1→5→2→3 second=5→2→3 | Node 5 now points to node 2. It sits between 1 and 2.
8 | first=2→3 | first moves to node 2.
9 | second=4 | second moves to node 4.
3 | -firstNext -secondNext | second isn't null: round 2.
4 | firstNext=3 | Save what comes after node 2.
5 | secondNext=null | Nothing comes after node 4.
6 | first=2→4 | Node 2 now points to node 4.
7 | first=2→4→3 second=4→3 | Node 4 now points to node 3.
8 | first=3 | first moves to node 3.
9 | second=null | second becomes null.
3 | -firstNext -secondNext | second is null, so the loop ends. From the head: 1 → 5 → 2 → 4 → 3.
```

### Dry run: 1 → 2 → 3 → 4

```diagram
title: An even list
step: Cut: slow stopped on node 2
list first half: [1] -> [2] -> null
list second half: [3] -> [4] -> null
step: Reverse the second half
list second half: [4] => [3] => null
step: Round 1: push 4 in behind 1
list: [1] => [4] => [2] -> null
list still waiting: [3] -> null
step: Round 2: push 3 in behind 2
list: [1] -> [4] -> [2] => [3] => null
text: In round 2, `firstNext` is null. So `second.next = firstNext` ends the list correctly. The result is 1 → 4 → 2 → 3.
```

### Why does the merge stop at the right moment?

The first half is never shorter than the second. So when `second` becomes null, at most one node of the first half is left over. It's already linked correctly, and it already points to null because of the cut. That's why checking `second` is enough.

### Time and space

**Time: O(n).** Finding the middle takes about n / 2 rounds. So does reversing, and so does merging. Together that's about 1.5 × n rounds.

**Space: O(1).** Only a few pointers. No nodes are created.

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Store every node | O(n) | O(n) | easy to write, and correct |
| **Middle, reverse, merge** | **O(n)** | **O(1)** | **the expected answer** |

## Edge cases

### One node

```diagram
title: The list is just 7
list: [7] -> null | at: slow=0 fast=0
text: The first loop doesn't run. `cur = slow.next` is null, so there's no second half. `prev` stays null, and the merge doesn't run. The list is unchanged.
```

### Two nodes

```diagram
title: 1 → 2
step: Cut: one node in each half
list first half: [1] -> null
list second half: [2] -> null
step: One round of the merge
list: [1] => [2] => null
text: The list is the same as before, which is correct.
```

### Equal values

The values are never compared, so repeats change nothing.

## Common mistakes

> [!MISTAKE]
> **Forgetting the cut, `slow.next = null`.** The end of the first half would still point into the second half. With 1 → 2 → 3 → 4, the result is 1 → 4 → 2 → 3 → 3 → 3 …: node 3 points to itself, and printing the list never ends.

> [!MISTAKE]
> **Saving only one next node in the merge.** Both links are overwritten in each round, so both next nodes must be saved first.

> [!MISTAKE]
> **Cutting on the wrong side.** If the second half is longer than the first, `first` becomes null while `second` still has a node, and `first.next` crashes. Use the loop with `fast.next` and `fast.next.next`.

> [!MISTAKE]
> **Creating new nodes or swapping values.** The problem asks you to rearrange the nodes that are there.

## In an interview

### How to recognise it

- The answer needs nodes from the **front and the back in turn**.
- It must be done **in place**, with O(1) extra space.

### What to say

1. Write the result for 5 nodes: 1, 5, 2, 4, 3. "The odd places are the first half. The even places are the second half backwards."
2. "So it's three known steps: find the middle, reverse the second half, and merge."
3. Say why you cut: "Otherwise the list would contain a cycle."
4. Write three small functions if you like. It's easier to read and to test.

### Questions they may ask next

**"Can you do it with a stack?"** Yes. Push all the nodes, then pop them to get them from the back. It's the same idea as the array, with O(n) space.

**"How would you undo it?"** Take the nodes apart in turn into two lists, reverse the second one, and join them.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Palindrome Linked List | middle and reverse, then it compares instead of merging |
| Merge Two Sorted Lists | joins two lists, choosing by value and not in turn |
| Odd Even Linked List | takes a list apart into two lists and joins them |
| Reverse Linked List, Middle of the Linked List | the two tools used here |

## Check yourself

```quiz
What is 1 → 2 → 3 → 4 → 5 → 6 after reordering?
- 6 → 1 → 5 → 2 → 4 → 3
+ 1 → 6 → 2 → 5 → 3 → 4
- 1 → 6 → 5 → 2 → 3 → 4
> First, last, second, second last, third, third last.
```

```quiz
The list has 7 nodes. How many nodes are in the first half after the cut?
- 3
+ 4
> slow stops on the 4th node. With an odd length, the first half is one node longer.
```

```quiz
Why do we reverse the second half?
- To make the values sorted
+ Because its nodes are needed from the last to the first
- To find its length
> The back nodes are used in the order last, second last, third last. After reversing, we can read them with next.
```

```quiz
What happens if you forget slow.next = null?
- Nothing, the result is the same
- The last node is lost
+ The result can contain a cycle
> The end of the first half keeps its old link into the second half.
```

```quiz
In the merge, why do we save two next nodes?
+ Because both first.next and second.next are overwritten in the round
- Because the lists have different lengths
- To compare their values
> After the two new links, the rest of both lists can only be reached through the saved pointers.
```
