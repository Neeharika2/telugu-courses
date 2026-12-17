## Understand the problem

In a normal linked list, the last node points to null, so a walk along the list ends. In some lists, the last node points **back to an earlier node** instead. Then the walk goes round and round, and never ends. This is called a **cycle**.

You are given `head`. **Return the node where the cycle begins.** If there is no cycle, return null. You must not change the list.

**Input:** `head`, a pointer to the first node. The list may be empty.

**Output:** a **node** (not a value and not a position), or null.

### Example 1: a cycle

```diagram
title: The last node, 2, points back to node 4
list: [7] -> [1] -> [4] -> [9] -> [2] | jump: 4>2 | hit: 2 | at: head=0
text: Follow the arrows: 7, 1, 4, 9, 2, 4, 9, 2, 4, 9, 2, … The nodes 4, 9 and 2 form the cycle. You enter it at node **4**, so node 4 is the answer.
```

### Example 2: no cycle

```diagram
title: The last node points to null
list: [7] -> [1] -> [4] -> null | at: head=0
text: The walk ends. There is no cycle, so return **null**.
```

### Example 3: the whole list is a cycle

```diagram
title: The last node points back to the first
list: [3] -> [8] -> [5] | jump: 2>0 | hit: 0 | at: head=0
text: You're in the cycle from the very first node. The answer is node **3**, the head.
```

### Special inputs to keep in mind

- An **empty** list has no cycle.
- **One** node can point to itself. That's a cycle of one node.
- Two different nodes can hold the **same value**. So we must compare nodes, never values.

LeetCode describes the cycle with a number called `pos`. It's only there to explain the test. Your function doesn't receive it.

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

### What is new here: a list with no end

Our usual walk is "repeat `cur = cur.next` until `cur` is null". In a list with a cycle, `cur` is **never** null. The loop would run forever:

```diagram
title: A walk that never ends
step: After 4 moves, cur is on the last node
list: [7] -> [1] -> [4] -> [9] -> [2] | jump: 4>2 | at: cur=4 | on: 4
step: After 5 moves, cur is back on node 4
list: [7] -> [1] -> [4] -> [9] -> [2] | jump: 4>2 | at: cur=2 | on: 2
text: From here on it only visits 4, 9, 2, 4, 9, 2, … So we need another way to know when to stop.
```

Two words we'll use below:

- The **tail part** is the nodes before the cycle. Here that's 7 and 1.
- A **lap** is one full trip round the cycle. Here one lap is 3 steps: 4 → 9 → 2 → 4.

### Same node, or same value?

`a == b` on two pointers asks: "do both point to the **same box** in memory?" `a.val == b.val` asks only: "is the same number written in both boxes?"

```diagram
title: Same value, different nodes
list: [5] -> [6] -> [5] -> null | under: at 2000, at 3008, at 1040 | at: a=0 b=2 | on: 0, 2
text: `a.val == b.val` is true, because both hold 5. But `a == b` is false, because they live at different addresses. In Python, write `a is b` to compare the nodes.
```

In this problem we always compare the **nodes**.

## 1. Brute force: remember every node

### The idea

Imagine walking through a forest and tying a ribbon to every tree you pass. The first tree that **already has a ribbon** is the place where your path began to repeat.

We do the same with nodes. The "ribbons" are kept in a **hash set**: a collection that can quickly tell you whether something is already inside.

1. Make an empty set called `seen`.
2. Start at `head`. At each node, ask: is this node in `seen`?
3. If yes, return it. The cycle begins here.
4. If no, add it to `seen` and move on.
5. If you reach null, there's no cycle. Return null.

### Why does it work?

The nodes are visited in the order of the arrows. The first node that can be reached **twice** is the one that has two arrows coming in: one from the tail part, and one from the last node. That's exactly where the cycle begins.

### The code

To test it, `main` builds 7 → 1 → 4 → 9 → 2 and then links the last node back to node 4 by hand.

```code
--- C++
#include <iostream>
#include <unordered_set>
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

ListNode* detectCycle(ListNode* head) {
    unordered_set<ListNode*> seen;
    ListNode* cur = head;
    while (cur != nullptr) {
        if (seen.count(cur) > 0) return cur;   // been here before
        seen.insert(cur);
        cur = cur->next;
    }
    return nullptr;                            // the walk ended
}

int main() {
    ListNode* head = build({7, 1, 4, 9, 2});
    ListNode* start = head->next->next;       // node 4
    start->next->next->next = start;          // node 2 points back to node 4
    ListNode* answer = detectCycle(head);
    if (answer == nullptr) cout << "no cycle\n";
    else cout << answer->val << "\n";
    return 0;
}
--- Java
import java.util.HashSet;
import java.util.Set;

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

    static ListNode detectCycle(ListNode head) {
        Set<ListNode> seen = new HashSet<>();
        ListNode cur = head;
        while (cur != null) {
            if (seen.contains(cur)) return cur;    // been here before
            seen.add(cur);
            cur = cur.next;
        }
        return null;                               // the walk ended
    }

    public static void main(String[] args) {
        ListNode head = build(7, 1, 4, 9, 2);
        ListNode start = head.next.next;          // node 4
        start.next.next.next = start;             // node 2 points back to node 4
        ListNode answer = detectCycle(head);
        System.out.println(answer == null ? "no cycle" : answer.val);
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


def detect_cycle(head):
    seen = set()
    cur = head
    while cur is not None:
        if cur in seen:          # been here before
            return cur
        seen.add(cur)
        cur = cur.next
    return None                  # the walk ended


head = build([7, 1, 4, 9, 2])
start = head.next.next           # node 4
start.next.next.next = start     # node 2 points back to node 4
answer = detect_cycle(head)
print("no cycle" if answer is None else answer.val)
```

It prints `4`.

> [!MISTAKE]
> Don't call `printList` on a list with a cycle. It walks until null, so it would never stop.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| set of **nodes** | stores the addresses, not the values | two nodes may hold the same value |
| `while cur` isn't null | walks along the list | a list without a cycle ends here |
| is `cur` in `seen`? return it | the first repeated node | that's where the cycle begins |
| add `cur` to `seen` | ties the ribbon | so we recognise it later |
| `cur = cur.next` | moves on | – |
| return null | the walk reached an end | a list with a cycle has no end |

Check **before** you add. If you add the node first, it's always in the set, and the code would return the head at once.

### Dry run: 7 → 1 → 4 → 9 → 2 → back to 4

| Step | `cur` | Already in `seen`? | `seen` afterwards |
| --- | --- | --- | --- |
| 1 | 7 | no | 7 |
| 2 | 1 | no | 7, 1 |
| 3 | 4 | no | 7, 1, 4 |
| 4 | 9 | no | 7, 1, 4, 9 |
| 5 | 2 | no | 7, 1, 4, 9, 2 |
| 6 | 4 | **yes** | return node 4 |

```diagram
title: Two of the six steps
step: Step 5: node 2 is new, so add it
list: [7] -> [1] -> [4] -> [9] -> [2] | jump: 4>2 | at: cur=4 | on: 4
set seen: 7, 1, 4, 9, 2 | on: 4
step: Step 6: cur follows the arrow back to node 4
list: [7] -> [1] -> [4] -> [9] -> [2] | jump: 4>2 | at: cur=2 | hit: 2
set seen: 7, 1, 4, 9, 2 | hit: 2
text: Node 4 is already in the set. Return it. (The set holds the nodes. We only write their values here to keep the picture short.)
```

### Time and space

**Time: O(n).** Each of the n nodes is visited once, and then one more step finds the repeat. Looking in a hash set takes about the same short time, however many nodes are inside.

**Space: O(n).** In the worst case, all n nodes are in the set.

**The limitation:** the speed is fine, but we remember every node. The follow-up question is: "Can you do it with O(1) extra space?"

## 2. Optimal: slow and fast pointers

This is called **Floyd's cycle finding**. It has two parts. Part 1 finds out **whether** there's a cycle. Part 2 finds **where** it begins.

### Part 1: is there a cycle?

Two runners start together. `slow` takes 1 step per round, and `fast` takes 2.

- **On a straight road** (no cycle), fast gets to the end first. They never meet again.
- **On a round track** (a cycle), fast can't get away. It comes round again and catches slow from behind.

### Can fast jump over slow?

No. Once both are in the cycle, look at how many steps fast is **behind** slow. In each round, slow moves 1 away and fast moves 2 closer. So the gap shrinks by exactly **1**:

```diagram
title: The gap goes 2, 1, 0
step: fast is 2 steps behind slow
list: [a] -> [b] -> [c] -> [d] -> [e] | jump: 4>0 | at: fast=0 slow=2
step: One round later: 1 step behind
list: [a] -> [b] -> [c] -> [d] -> [e] | jump: 4>0 | at: fast=2 slow=3
step: One more round: they are on the same node
list: [a] -> [b] -> [c] -> [d] -> [e] | jump: 4>0 | at: fast=4 slow=4 | hit: 4
text: A gap that shrinks by 1 each time must pass through 0. So they always land on the same node.
```

### Part 2: where does the cycle begin?

They usually meet somewhere **inside** the cycle, not at its beginning. To find the beginning:

1. Put a new pointer `p` on `head`. Leave `slow` where they met.
2. Move **both** by 1 step at a time.
3. The node where `p` and `slow` meet is the beginning of the cycle.

```diagram
title: Part 2 on our example
step: slow and fast met on node 9. Put p on the head.
list: [7] -> [1] -> [4] -> [9] -> [2] | jump: 4>2 | at: p=0 slow=3 | on: 0, 3
step: After 1 step each
list: [7] -> [1] -> [4] -> [9] -> [2] | jump: 4>2 | at: p=1 slow=4 | on: 1, 4
step: After 2 steps each
list: [7] -> [1] -> [4] -> [9] -> [2] | jump: 4>2 | at: p=2 slow=2 | hit: 2
text: They meet on node 4, and that's the beginning of the cycle.
```

### Why does part 2 work?

It looks like magic, so let's go slowly. Two numbers are enough:

- **L** is the number of steps from the head to the beginning of the cycle. Here L = 2 (7 → 1 → 4).
- **k** is the number of steps slow took until they met. Here k = 3.

**Step 1.** Fast moves twice as quickly, so it took 2k steps. That's **k steps more** than slow.

**Step 2.** Both stand on the **same node**. So fast's k extra steps brought it back to the same place. The only way to do that is to run **full laps**. So k is one lap, or two laps, or more, but always a whole number of laps. Here k = 3, and one lap is 3 steps.

**Step 3.** Now let p walk L steps from the head. By the meaning of L, p is at the beginning of the cycle.

**Step 4.** In the same time, slow walks L steps too. Counted from the head, slow has then taken **k + L** steps. Think of them in the other order: first L steps, which lead to the beginning of the cycle, and then k steps, which are full laps and end in the same place. So slow is **also at the beginning**.

```boxes
title: the numbers in our example
L = 2 steps : 7 → 1 → 4 : from the head to the beginning of the cycle
one lap = 3 steps : 4 → 9 → 2 → back to 4
k = 3 steps : slow's steps until the meeting : exactly one lap
k + L = 5 steps : 7 → 1 → 4 → 9 → 2 → 4 : slow ends at the beginning
```

Could they meet earlier? No. Until p has taken L steps, it's still in the tail part, and slow is in the cycle.

### The steps

1. Put `slow` and `fast` on `head`.
2. While `fast` and `fast.next` aren't null: move slow 1 step and fast 2 steps.
3. If they're now on the same node, there's a cycle. Do part 2: put `p` on `head`, move `p` and `slow` 1 step at a time until they meet, and return that node.
4. If the loop ends because fast reached the end, return null.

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

ListNode* detectCycle(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;

    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;

        if (slow == fast) {          // part 1: there is a cycle
            ListNode* p = head;      // part 2: find its beginning
            while (p != slow) {
                p = p->next;
                slow = slow->next;
            }
            return p;
        }
    }
    return nullptr;                  // fast reached the end: no cycle
}

int main() {
    ListNode* head = build({7, 1, 4, 9, 2});
    ListNode* start = head->next->next;       // node 4
    start->next->next->next = start;          // node 2 points back to node 4
    ListNode* answer = detectCycle(head);
    if (answer == nullptr) cout << "no cycle\n";
    else cout << answer->val << "\n";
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

    static ListNode detectCycle(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;

        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;

            if (slow == fast) {          // part 1: there is a cycle
                ListNode p = head;       // part 2: find its beginning
                while (p != slow) {
                    p = p.next;
                    slow = slow.next;
                }
                return p;
            }
        }
        return null;                     // fast reached the end: no cycle
    }

    public static void main(String[] args) {
        ListNode head = build(7, 1, 4, 9, 2);
        ListNode start = head.next.next;          // node 4
        start.next.next.next = start;             // node 2 points back to node 4
        ListNode answer = detectCycle(head);
        System.out.println(answer == null ? "no cycle" : answer.val);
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


def detect_cycle(head):
    slow = head
    fast = head

    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next

        if slow is fast:             # part 1: there is a cycle
            p = head                 # part 2: find its beginning
            while p is not slow:
                p = p.next
                slow = slow.next
            return p

    return None                      # fast reached the end: no cycle


head = build([7, 1, 4, 9, 2])
start = head.next.next           # node 4
start.next.next.next = start     # node 2 points back to node 4
answer = detect_cycle(head)
print("no cycle" if answer is None else answer.val)
```

It prints `4`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `slow` and `fast` on `head` | both start together | the proof counts steps from the head |
| `while fast` and `fast.next` aren't null | makes fast's two steps safe | in a list without a cycle, fast meets null |
| move slow by 1, fast by 2 | one round of the race | the gap shrinks by 1 in each round |
| `if slow == fast` | the same **node** | there is a cycle |
| `p = head` | starts part 2 | p will walk the L steps |
| `while p != slow` | both move by 1 | after L steps, both are at the beginning |
| `return p` | the beginning of the cycle | – |
| return null at the end | fast found the end | a list with an end has no cycle |

### Dry run: 7 → 1 → 4 → 9 → 2 → back to 4

Part 1 takes three rounds:

| Round | `slow` moves | `fast` moves | Same node? |
| --- | --- | --- | --- |
| start | on 7 | on 7 | not checked |
| 1 | 7 → 1 | 7 → 1 → 4 | no |
| 2 | 1 → 4 | 4 → 9 → 2 | no |
| 3 | 4 → 9 | 2 → 4 → 9 | **yes, node 9** |

```diagram
title: The three rounds of part 1
step: Start
list: [7] -> [1] -> [4] -> [9] -> [2] | jump: 4>2 | at: slow=0 fast=0
step: Round 1
list: [7] -> [1] -> [4] -> [9] -> [2] | jump: 4>2 | at: slow=1 fast=2
step: Round 2
list: [7] -> [1] -> [4] -> [9] -> [2] | jump: 4>2 | at: slow=2 fast=4
step: Round 3: fast goes from 2 back to 4, and then to 9
list: [7] -> [1] -> [4] -> [9] -> [2] | jump: 4>2 | at: slow=3 fast=3 | on: 3
text: They met on node 9. There **is** a cycle. But node 9 isn't its beginning, so part 2 follows.
```

Now both parts step by step. The row shows the nodes in order. After position 4 (node 2), the next node is position 2 (node 4).

```trace
title: 7 → 1 → 4 → 9 → 2 → back to 4
lang: cpp
ListNode* slow = head; ListNode* fast = head;
while (fast != nullptr && fast->next != nullptr) {
    slow = slow->next;
    fast = fast->next->next;
    if (slow == fast) {
        ListNode* p = head;
        while (p != slow) {
            p = p->next;
            slow = slow->next;
        }
        return p;
    }
}
return nullptr;
===
1 | list=[7,1,4,9,2] slow=0@list fast=0@list | Part 1: both start at the head.
3 | slow=1@list | Round 1: slow takes one step, to node 1.
4 | fast=2@list | fast takes two steps, to node 4.
5 | | They're on different nodes: go on.
3 | slow=2@list | Round 2: slow goes to node 4.
4 | fast=4@list | fast goes past 9 to node 2.
5 | | Different nodes: go on.
3 | slow=3@list | Round 3: slow goes to node 9.
4 | fast=3@list | fast goes back to node 4, and then to node 9.
5 | | The same node: there is a cycle. slow took k = 3 steps.
6 | -fast p=0@list | Part 2: put p on the head. slow stays on node 9.
7 | | p is on 7 and slow is on 9: not the same.
8 | p=1@list | p goes to node 1.
9 | slow=4@list | slow goes to node 2.
7 | | Not the same yet.
8 | p=2@list | p goes to node 4.
9 | slow=2@list | slow follows the arrow from node 2 back to node 4.
7 | | They are on the same node.
11 | | Return node 4, the beginning of the cycle.
```

### Dry run: 7 → 1 → 4, no cycle

```diagram
title: fast finds the end
step: Round 1: slow moves to 1, fast moves to 4
list: [7] -> [1] -> [4] -> null | at: slow=1 fast=2
text: `fast` isn't null, but `fast.next` is. So the loop ends, and we return **null**.
```

### Time and space

**Time: O(n).** Follow slow. It needs L steps to get into the cycle. After that, the gap between fast and slow is smaller than one lap, and it shrinks by 1 per round, so they meet before slow has finished its first lap. So part 1 takes at most n rounds. Part 2 takes L rounds, which is at most n too.

**Space: O(1).** Three pointers, however long the list is.

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Remember every node | O(n) | O(n) | easy to explain, easy to get right |
| **Slow and fast** | **O(n)** | **O(1)** | **the expected answer** |

## Edge cases

### An empty list, or one node without a cycle

With `head = null`, the loop condition is false at once. With one node, `fast.next` is null. Both return null.

### One node that points to itself

```diagram
title: A cycle of one node
list: [5] | jump: 0>0 | at: slow=0 fast=0 | hit: 0
text: In round 1, both pointers follow the arrow and land on node 5 again. They're equal. `p` starts on node 5 too, so part 2 needs no steps. Return node 5.
```

### The whole list is a cycle

```diagram
title: 3 → 8 → 5 → back to 3
step: They meet after 3 rounds, on the head
list: [3] -> [8] -> [5] | jump: 2>0 | at: slow=0 p=0 | hit: 0
text: L is 0 here. `p` is already equal to `slow`, so the head is returned at once.
```

### A long way to a short cycle

```diagram
title: L = 3, and one lap is 2 steps
step: They meet after k = 4 steps, which is 2 laps
list: [1] -> [2] -> [3] -> [4] -> [5] | jump: 4>3 | at: slow=4 fast=4 | on: 4
step: Part 2: after L = 3 steps each
list: [1] -> [2] -> [3] -> [4] -> [5] | jump: 4>3 | at: p=3 slow=3 | hit: 3
text: While p walks to node 4, slow goes 5 → 4 → 5 → 4. It runs extra laps, and that's fine. They still meet at the beginning.
```

## Common mistakes

> [!MISTAKE]
> **Returning the node where slow and fast meet.** In our example that's node 9, but the cycle begins at node 4. Part 2 is always needed.

> [!MISTAKE]
> **Comparing before moving.** Both start on `head`, so they're equal at once, and the code would report a cycle in every list. Move first, then compare.

> [!MISTAKE]
> **Comparing values.** `slow.val == fast.val` can be true for two different nodes. Compare the nodes: `slow == fast`.

> [!MISTAKE]
> **Moving `fast` by 2 in part 2.** There, both pointers take **one** step at a time. The proof needs both to walk exactly L steps.

> [!MISTAKE]
> **Checking only `fast.next`.** If the list has an even length and no cycle, `fast` itself becomes null, and reading `fast.next` crashes. Check `fast` first, then `fast.next`.

> [!MISTAKE]
> **Starting `fast` one node ahead.** It still finds out whether there's a cycle. But then "fast took twice as many steps" is no longer true, and part 2 gives wrong answers.

## In an interview

### How to recognise it

- Something is followed step by step, and it may **repeat forever**: links, or numbers where each one leads to the next.
- The question asks for O(1) extra space, so a set isn't allowed.

### What to say

1. "With a hash set it's easy: the first node I see twice is the answer. That's O(n) space."
2. "For O(1) space, I use slow and fast. If they meet, there's a cycle."
3. "Then I restart one pointer from the head and move both by one. They meet at the beginning."
4. Expect "**Why** does that work?". The key sentence is: **fast took k extra steps and ended on the same node, so k is a whole number of laps**.

### Questions they may ask next

**"Only tell me if there is a cycle."** That's part 1 alone: return true when they meet, and false when fast reaches the end.

**"How long is the cycle?"** After they meet, keep `slow` still, and walk `fast` one step at a time until it's back. Count the steps.

**"How would you remove the cycle?"** Find its beginning. Then walk round to the node whose `next` is the beginning, and set its `next` to null.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Linked List Cycle | part 1 of this solution |
| Find the Duplicate Number | an array read as links. The duplicate is where the cycle begins |
| Happy Number | each number leads to the next, and they may go in a cycle |
| Middle of the Linked List | slow and fast, without a cycle |

## Check yourself

```quiz
In a cycle, why can't fast jump over slow?
- Because fast stops at the last node
+ Because the gap between them shrinks by exactly 1 in each round
- Because slow waits for fast
> Fast moves 2 and slow moves 1, so fast gets 1 step closer each time. The gap must reach 0.
```

```quiz
slow and fast have met. What do you do next?
- Return the node where they met
+ Put a pointer on the head, and move it and slow by 1 until they meet
- Move fast by 2 until it reaches the head
> The meeting node only proves that there's a cycle. The second walk finds where it begins.
```

```quiz
Why do we compare nodes and not values?
- Comparing nodes is faster
+ Two different nodes can hold the same value
- Values can't be compared in a cycle
> With 5 → 6 → 5 → null, the values repeat, but there's no cycle.
```

```quiz
There are L = 4 steps from the head to the beginning of the cycle. How many steps does p take in part 2?
+ 4
- 8
- It depends on the length of the cycle
> p starts at the head, and they meet at the beginning of the cycle. That's exactly L steps away.
```

```quiz
The list has no cycle. How does the loop end?
- slow and fast meet on the last node
- It never ends
+ fast, or the node after it, is null
> fast reaches the end first. Then we return null.
```
