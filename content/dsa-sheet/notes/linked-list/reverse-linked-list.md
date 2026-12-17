## Understand the problem

You are given a **linked list**: a chain of boxes where each box knows only the box after it. **Reverse the chain**, so that the last box becomes the first and every box points the other way.

**Input:** `head`, the first box of the list. (If "head" and "linked list" are new words, the next section explains them from zero.)

**Output:** the **new first box** after reversing.

### Example 1: four nodes

```diagram
title: Reverse 1 → 2 → 3 → 4
step: Input
list: [1] -> [2] -> [3] -> [4] -> null | at: head=0
arrow: reverse
step: Output
list: [4] -> [3] -> [2] -> [1] -> null | at: new_head=0
text: 4 was the last box and is now the first. 1 was the first box and is now the last.
```

We return the box holding 4, because that's where the reversed list starts.

### Example 2: two nodes

```diagram
title: Reverse 7 → 9
list: [7] -> [9] -> null | at: head=0
arrow: reverse
list: [9] -> [7] -> null | at: new_head=0
text: Only one real link exists here, the one between 7 and 9. It now goes from 9 to 7.
```

### Special inputs to keep in mind

- An **empty** list has no boxes at all. Its reverse is also empty.
- A list with **one** box looks the same after reversing.

We'll run the code on both in the **Edge cases** section.

## What you need to know first

Read this part slowly. Every linked list question uses these ideas.

### What is a linked list?

You may know the **array**: values kept side by side in memory, like seats in a row. A **linked list** also keeps values in an order, but the values can sit **anywhere** in memory. Each one carries a note saying where the next one is.

Think of a treasure hunt. The first clue tells you where the second clue is. The second clue tells you where the third one is. You can't jump straight to the third clue. You must follow them one by one.

### What is a node?

Each box in a linked list is called a **node**. A node has two parts:

```diagram
title: One node
list: [10]
text: The left part holds the **value** (10). The right part, with the dot, holds the link called **next**.
```

- `val` is the data: the number we want to store.
- `next` is the link: it says which node comes after this one.

In code, we describe a node once, and then we can make as many as we like:

```code
--- C++
struct ListNode {
    int val;          // the data
    ListNode* next;   // the link to the next node
    ListNode(int x) : val(x), next(nullptr) {}
};
--- Java
class ListNode {
    int val;          // the data
    ListNode next;    // the link to the next node
    ListNode(int x) { val = x; }
}
--- Python
class ListNode:
    def __init__(self, val):
        self.val = val     # the data
        self.next = None   # the link to the next node
```

The last part (`ListNode(int x)`, or `__init__` in Python) is the **constructor**. It runs when a new node is made. It stores the value, and the new node starts with no next node.

### What does `next` really hold?

Every node lives at some **address** in memory. An address is like a house number. `next` holds the address of the next node.

```diagram
title: Three nodes in memory (the addresses are made up)
list: [10:3008] -> [20:1040] -> [30:null] | under: at 2000, at 3008, at 1040 | at: head=0
text: Node 10 lives at 2000. Its next part says 3008, and that's exactly where node 20 lives. Node 20 says 1040, where node 30 lives.
```

The addresses 2000, 3008 and 1040 aren't in order, and they don't need to be. In an array the boxes must be neighbours. In a linked list only the links matter.

A variable that holds an address is called a **pointer** in C++ and a **reference** in Java and Python. These notes say "pointer" for all three. In pictures we draw it as an arrow and leave the address out.

### What is null?

The last node has nothing after it, so its `next` holds a special value that means "**no node here**". It's written `nullptr` in C++, `null` in Java and `None` in Python. These notes call it **null**.

Null is how we know the list has ended. You must never ask null for its `val` or `next`. There's no node there, so the program crashes.

### What is head?

`head` is a pointer to the **first** node. It's the only thing we're given. From it, we can reach every other node by following the links. If `head` is null, the list is empty.

> [!IMPORTANT]
> If you lose your only pointer to a node, you can't find that node again. Remember this: it's the main danger in this problem.

### How do we build a small list?

```code
--- C++
ListNode* head = new ListNode(1);
head->next = new ListNode(2);
head->next->next = new ListNode(3);
--- Java
ListNode head = new ListNode(1);
head.next = new ListNode(2);
head.next.next = new ListNode(3);
--- Python
head = ListNode(1)
head.next = ListNode(2)
head.next.next = ListNode(3)
```

```diagram
title: One picture per line of code
step: Line 1: make node 1. Its next is null.
list: [1] -> null | at: head=0
step: Line 2: make node 2 and store its address in node 1's next.
list: [1] => [2] -> null | at: head=0
step: Line 3: make node 3 and store its address in node 2's next.
list: [1] -> [2] => [3] -> null | at: head=0
text: The thick orange arrow is the link that has just been made.
```

`head->next` in C++ means "go to the node that head points to, and take its next part". Java and Python write it with a dot: `head.next`.

### How do we walk through a list?

Walking through all the nodes is called **traversing**. We use a second pointer, often called `temp` or `cur` (short for *current*), and leave `head` alone.

```code
--- C++
ListNode* cur = head;
while (cur != nullptr) {
    cout << cur->val << " ";
    cur = cur->next;   // step to the next node
}
--- Java
ListNode cur = head;
while (cur != null) {
    System.out.print(cur.val + " ");
    cur = cur.next;    // step to the next node
}
--- Python
cur = head
while cur is not None:
    print(cur.val, end=" ")
    cur = cur.next     # step to the next node
```

```diagram
title: cur walks, head stays
step: Start: cur points to the same node as head
list: [1] -> [2] -> [3] -> null | at: head=0 cur=0 | on: 0
step: After the first cur = cur.next
list: [1] -> [2] -> [3] -> null | at: head=0 cur=1 | on: 1
step: After the second
list: [1] -> [2] -> [3] -> null | at: head=0 cur=2 | on: 2
step: After the third: cur is null, so the loop ends
list: [1] -> [2] -> [3] -> null | at: head=0 cur=end
```

Why not move `head` itself? Then nothing would point to the first node any more, and we'd lose the way back to the start.

### Moving a pointer is not the same as changing a link

These two lines look alike, but they do very different things:

```diagram
title: The most important difference in linked lists
step: Before
list: [1] -> [2] -> [3] -> null | at: cur=0
step: cur = cur.next moves the pointer. The list stays the same.
list: [1] -> [2] -> [3] -> null | at: cur=1
step: cur.next = null (from the "Before" picture) changes the list itself.
list: [1:null] x [2] -> [3] -> null | at: cur=0
text: In the last picture the link from 1 to 2 is gone. Nodes 2 and 3 still exist, but you can't reach them from node 1.
```

- `cur = …` means "**I** look somewhere else now".
- `cur.next = …` means "**this node** points somewhere else now".

## 1. Brute force: copy the values

### The idea

We can't walk backwards in a linked list, because a node only knows what comes **after** it. But we **can** read an array from its end. So:

1. Walk through the list and save every value in an array called `vals`.
2. Walk through the list again. This time take values from the **end** of `vals` and write them into the nodes.
3. Return `head`. The nodes stay where they were, and only their values have changed.

### Why does it work?

The first node should end up with the last value, the second node with the second last value, and so on. Taking from the end of `vals` gives us the values in exactly that order.

Java and Python can do the same with their own containers. In Java we use a **stack**: a pile where you add on top and take from the top, so the last value added is the first one out.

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

ListNode* reverseList(ListNode* head) {
    vector<int> vals;

    ListNode* cur = head;          // first walk: save the values
    while (cur != nullptr) {
        vals.push_back(cur->val);
        cur = cur->next;
    }

    cur = head;                    // second walk: write them back
    while (cur != nullptr) {
        cur->val = vals.back();
        vals.pop_back();
        cur = cur->next;
    }
    return head;
}

int main() {
    ListNode* head = new ListNode(1);
    head->next = new ListNode(2);
    head->next->next = new ListNode(3);
    head->next->next->next = new ListNode(4);

    ListNode* cur = reverseList(head);
    while (cur != nullptr) {
        cout << cur->val << " ";
        cur = cur->next;
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Deque;

class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}

public class Main {
    static ListNode reverseList(ListNode head) {
        Deque<Integer> vals = new ArrayDeque<>();   // used as a stack

        ListNode cur = head;       // first walk: save the values
        while (cur != null) {
            vals.push(cur.val);
            cur = cur.next;
        }

        cur = head;                // second walk: write them back
        while (cur != null) {
            cur.val = vals.pop();
            cur = cur.next;
        }
        return head;
    }

    public static void main(String[] args) {
        ListNode head = new ListNode(1);
        head.next = new ListNode(2);
        head.next.next = new ListNode(3);
        head.next.next.next = new ListNode(4);

        ListNode cur = reverseList(head);
        while (cur != null) {
            System.out.print(cur.val + " ");
            cur = cur.next;
        }
        System.out.println();
    }
}
--- Python
class ListNode:
    def __init__(self, val):
        self.val = val
        self.next = None


def reverse_list(head):
    vals = []

    cur = head                  # first walk: save the values
    while cur is not None:
        vals.append(cur.val)
        cur = cur.next

    cur = head                  # second walk: write them back
    while cur is not None:
        cur.val = vals.pop()    # pop() takes the last value
        cur = cur.next
    return head


head = ListNode(1)
head.next = ListNode(2)
head.next.next = ListNode(3)
head.next.next.next = ListNode(4)

cur = reverse_list(head)
while cur is not None:
    print(cur.val, end=" ")
    cur = cur.next
print()
```

It prints `4 3 2 1`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| make `vals` | an empty container for the values | we need a copy that can be read from the end |
| `cur = head` | starts at the first node | `head` must stay put, because we return it |
| first loop | adds each node's value to `vals` | after it, `vals` holds the whole list |
| `cur = head` again | goes back to the first node | the first loop left `cur` at null |
| take the last value, store it in `cur` | puts the last unused value into this node | this is the actual reversing |
| `return head` | returns the same first node | the nodes never moved |

In C++, `back()` reads the last value and `pop_back()` removes it. In Python and Java, `pop()` does both at once.

### Dry run: 1 → 2 → 3 → 4

The first walk fills `vals` with 1, 2, 3, 4. This is the second walk:

```diagram
title: Writing the values back
step: Start of the second walk
list: [1] -> [2] -> [3] -> [4] -> null | at: cur=0 | on: 0
array vals: 1, 2, 3, 4 | on: 3
step: Round 1: take 4, write it into the first node
list: [4] -> [2] -> [3] -> [4] -> null | at: cur=0 | hit: 0
array vals: 1, 2, 3
step: Round 2: take 3, write it into the second node
list: [4] -> [3] -> [3] -> [4] -> null | at: cur=1 | hit: 1
array vals: 1, 2
step: Round 3: take 2, write it into the third node
list: [4] -> [3] -> [2] -> [4] -> null | at: cur=2 | hit: 2
array vals: 1
step: Round 4: take 1, write it into the last node
list: [4] -> [3] -> [2] -> [1] -> null | at: cur=3 | hit: 3
text: `vals` is empty now, `cur` becomes null and the loop ends. Look at the arrows: not a single one changed.
```

### Time and space

**Time: O(n)**, where n is the number of nodes. We walk through the list twice, which is 2 × n steps. Twice as many nodes means twice as many steps, so it grows in line with n.

**Space: O(n).** `vals` holds one extra value for every node. A list of 1,000 nodes needs 1,000 extra values.

**The limitation:** the speed is fine, but we're using memory we don't need. Also, real nodes can hold a lot of data, such as a whole student record, and copying all of it is wasteful. Interviewers usually want you to change the **links** instead of the values.

## 2. Optimal: turn each link around

There's no useful middle step here. We go straight from copying the values to using no extra container at all.

### The intuition

Look at the input and the result again, but this time keep every node in its place:

```diagram
title: The nodes stay, the arrows turn
list: [1] -> [2] -> [3] -> [4] -> null
arrow: turn every arrow around
list: null <= [1] <= [2] <= [3] <= [4] | at: new_head=3
text: Read the second row from the right: 4 → 3 → 2 → 1 → null. That's the reversed list.
```

So the whole job is this: **for every node, make `next` point to the node before it.** Two questions come up.

**Question 1: how do I know the node before me?** A node doesn't store that. So we remember it in a pointer called `prev` (short for *previous*).

**Question 2: if I turn the arrow, how do I reach the rest of the list?** This is the danger. See what happens if we turn an arrow carelessly:

```diagram
title: Turning the arrow without a plan
step: Before
list: [1] -> [2] -> [3] -> [4] -> null | at: cur=0
step: We turn node 1's arrow to null straight away
list: null <= [1] x [2] -> [3] -> [4] -> null | at: cur=0 | off: 1, 2, 3
text: Node 1 was the only way to reach node 2. Now nodes 2, 3 and 4 are lost.
```

The fix is to **save the next node first**, in a pointer called `next`.

### Three pointers

| Pointer | Where it stands | Its job |
| --- | --- | --- |
| `prev` | the node before `cur`; null at the start | the place `cur` should point to |
| `cur` | the node we're working on | its arrow gets turned now |
| `next` | the node after `cur` | keeps the rest of the list reachable |

### The steps

Start with `prev = null` and `cur = head`. While `cur` isn't null, do these four things **in this order**:

1. **Save:** `next = cur.next`
2. **Turn:** `cur.next = prev`
3. **Move prev:** `prev = cur`
4. **Move cur:** `cur = next`

When the loop ends, return `prev`.

Why does `prev` start as null? The first node becomes the **last** one, and the last node must point to null.

### One full round in pictures

We're in the middle of the work. Node 1 is already turned, and `cur` is at node 2:

```diagram
title: The round for node 2, one step at a time
step: Before the round
list: null <- [1] .. [2] -> [3] -> [4] -> null | at: prev=0 cur=1 | on: 1
step: 1. Save: next = cur.next
list: null <- [1] .. [2] -> [3] -> [4] -> null | at: prev=0 cur=1 next=2 | on: 2
text: `next` now holds node 3, so the rest of the list is safe. No arrow has changed.
step: 2. Turn: cur.next = prev
list: null <- [1] <= [2] .. [3] -> [4] -> null | at: prev=0 cur=1 next=2 | on: 1
text: Node 2 now points back to node 1. Its arrow to node 3 is gone, but `next` still stands on node 3.
step: 3. Move prev: prev = cur
list: null <- [1] <- [2] .. [3] -> [4] -> null | at: prev=1 cur=1 next=2 | on: 1
text: The reversed part now starts at node 2, so `prev` moves there. For a moment `prev` and `cur` are on the same node.
step: 4. Move cur: cur = next
list: null <- [1] <- [2] .. [3] -> [4] -> null | at: prev=1 cur=2 next=2 | on: 2
text: `cur` is on node 3. We're ready for the next round, and it's the same situation as "Before the round", one node further.
```

### Why does it work?

At the start of every round, the list is in two parts:

- everything **behind** `cur` is already reversed, and it starts at `prev`
- everything **from** `cur` onwards hasn't been touched yet

Each round takes one node from the second part and puts it at the front of the first part. When `cur` is null, the second part is empty. So the first part, starting at `prev`, is the whole list reversed. That's why we return `prev`.

### The code

```code
--- C++
#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* cur = head;
    while (cur != nullptr) {
        ListNode* next = cur->next;   // 1. save the rest
        cur->next = prev;             // 2. turn the arrow
        prev = cur;                   // 3. move prev
        cur = next;                   // 4. move cur
    }
    return prev;                      // the new first node
}

int main() {
    ListNode* head = new ListNode(1);
    head->next = new ListNode(2);
    head->next->next = new ListNode(3);
    head->next->next->next = new ListNode(4);

    ListNode* cur = reverseList(head);
    while (cur != nullptr) {
        cout << cur->val << " ";
        cur = cur->next;
    }
    cout << "\n";
    return 0;
}
--- Java
class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}

public class Main {
    static ListNode reverseList(ListNode head) {
        ListNode prev = null;
        ListNode cur = head;
        while (cur != null) {
            ListNode next = cur.next;   // 1. save the rest
            cur.next = prev;            // 2. turn the arrow
            prev = cur;                 // 3. move prev
            cur = next;                 // 4. move cur
        }
        return prev;                    // the new first node
    }

    public static void main(String[] args) {
        ListNode head = new ListNode(1);
        head.next = new ListNode(2);
        head.next.next = new ListNode(3);
        head.next.next.next = new ListNode(4);

        ListNode cur = reverseList(head);
        while (cur != null) {
            System.out.print(cur.val + " ");
            cur = cur.next;
        }
        System.out.println();
    }
}
--- Python
class ListNode:
    def __init__(self, val):
        self.val = val
        self.next = None


def reverse_list(head):
    prev = None
    cur = head
    while cur is not None:
        nxt = cur.next     # 1. save the rest
        cur.next = prev    # 2. turn the arrow
        prev = cur         # 3. move prev
        cur = nxt          # 4. move cur
    return prev            # the new first node


head = ListNode(1)
head.next = ListNode(2)
head.next.next = ListNode(3)
head.next.next.next = ListNode(4)

cur = reverse_list(head)
while cur is not None:
    print(cur.val, end=" ")
    cur = cur.next
print()
```

It prints `4 3 2 1`. In Python the saved pointer is called `nxt`, because `next` is already the name of a built-in function.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `prev = null` | nothing is reversed yet | the first node has nothing to point to |
| `cur = head` | start at the first node | – |
| `while cur` isn't null | one round for each node | reading `cur.next` from null would crash |
| `next = cur.next` | remembers the rest of the list | the rest is lost after the turn |
| `cur.next = prev` | turns this node's arrow | nothing gets reversed |
| `prev = cur` | the reversed part now starts here | the next node would point to the wrong place |
| `cur = next` | goes to the saved node | the loop would work on the same node forever |
| `return prev` | the old last node, now the first | see "Common mistakes" |

### Dry run: 1 → 2 → 3 → 4

In this player, each pointer box shows the chain you'd meet if you started walking from that pointer. Press play, or go step by step.

```trace
title: Reversing 1 → 2 → 3 → 4
lang: cpp
ListNode* prev = nullptr;
ListNode* cur = head;
while (cur != nullptr) {
    ListNode* next = cur->next;
    cur->next = prev;
    prev = cur;
    cur = next;
}
return prev;
===
1 | prev=null | Nothing is reversed yet.
2 | cur=1→2→3→4→null | Start at the first node.
3 | | cur is node 1, not null. Go into the loop.
4 | next=2→3→4→null | Save: next holds node 2 and everything after it.
5 | cur=1→null | Turn: node 1 points to prev, which is null. Node 1 will be the last node.
6 | prev=1→null | Move prev to node 1. The reversed part is 1.
7 | cur=2→3→4→null | Move cur to the saved node 2.
3 | | cur is node 2. Go on.
4 | next=3→4→null | Save: next holds node 3.
5 | cur=2→1→null | Turn: node 2 points back to node 1.
6 | prev=2→1→null | Move prev to node 2. The reversed part is 2 → 1.
7 | cur=3→4→null | Move cur to node 3.
3 | | cur is node 3. Go on.
4 | next=4→null | Save: next holds node 4.
5 | cur=3→2→1→null | Turn: node 3 points back to node 2.
6 | prev=3→2→1→null | Move prev to node 3. The reversed part is 3 → 2 → 1.
7 | cur=4→null | Move cur to node 4.
3 | | cur is node 4. Go on.
4 | next=null | Save: nothing comes after node 4, so next is null.
5 | cur=4→3→2→1→null | Turn: node 4 points back to node 3.
6 | prev=4→3→2→1→null | Move prev to node 4. Everything is reversed.
7 | cur=null | Move cur to next, which is null.
3 | -next | cur is null, so the loop ends.
9 | | Return prev: 4 → 3 → 2 → 1 → null.
```

The list itself, after each full round:

```diagram
title: The arrows turn one by one, from left to right
step: At the start
list: [1] -> [2] -> [3] -> [4] -> null | at: cur=0
text: `prev` is null.
step: After round 1
list: null <= [1] .. [2] -> [3] -> [4] -> null | at: prev=0 cur=1
step: After round 2
list: null <- [1] <= [2] .. [3] -> [4] -> null | at: prev=1 cur=2
step: After round 3
list: null <- [1] <- [2] <= [3] .. [4] -> null | at: prev=2 cur=3
step: After round 4
list: null <- [1] <- [2] <- [3] <= [4] | at: prev=3 | hit: 3
text: `cur` is null, so we stop. `prev` is on node 4: the new first node.
```

And the pointer values in a table:

| Round | `cur` at the start | `next` saved | `cur.next` becomes | `prev` after | `cur` after |
| --- | --- | --- | --- | --- | --- |
| 1 | node 1 | node 2 | null | node 1 | node 2 |
| 2 | node 2 | node 3 | node 1 | node 2 | node 3 |
| 3 | node 3 | node 4 | node 2 | node 3 | node 4 |
| 4 | node 4 | null | node 3 | node 4 | null |

### Time and space

**Time: O(n).** The loop runs once for each node, and each round does four small steps. For 4 nodes that's 4 rounds. For n nodes it's 4 × n steps, which grows in line with n. We can't do better, because every node's arrow must be changed.

**Space: O(1).** We use three pointers: `prev`, `cur` and `next`. It's three pointers for 4 nodes, and still three pointers for 5,000 nodes.

## Another way: recursion

Interviewers sometimes ask for this version too. A function is **recursive** when it calls itself on a smaller part of the problem.

### The idea

Imagine a helper has already reversed everything **after** the first node. What's left to do?

```diagram
title: The list is 1 → 2 → 3
step: The helper has reversed the part after node 1
list: [1] -> [2:null] <- [3] | at: head=0 newHead=2
text: Node 3 points to node 2, and node 2 points to null. Node 1 still points to node 2.
step: head.next.next = head makes node 2 point to node 1
list: [1] <= [2] <- [3] | at: head=0 newHead=2
text: `head.next` is node 2. So `head.next.next` is node 2's arrow. Node 1's own arrow still goes to node 2.
step: head.next = null ends the list at node 1
list: null <= [1] <- [2] <- [3] | at: head=0 newHead=2
text: Done: 3 → 2 → 1 → null. Return `newHead`.
```

And who is the helper? **The same function**, called with the node after head.

### The steps

1. If the list is empty or has only one node, it's already reversed. Return `head`. This is the **base case**, the point where the calls stop.
2. Call the function on `head.next`. It returns `newHead`, the last node of the original list.
3. Make the second node point back to `head`.
4. Set `head.next` to null.
5. Return `newHead`.

### The code

```code
--- C++
#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

ListNode* reverseList(ListNode* head) {
    if (head == nullptr || head->next == nullptr) {
        return head;                  // 0 or 1 node
    }
    ListNode* newHead = reverseList(head->next);
    head->next->next = head;          // the second node points back
    head->next = nullptr;             // head is the last node now
    return newHead;
}

int main() {
    ListNode* head = new ListNode(1);
    head->next = new ListNode(2);
    head->next->next = new ListNode(3);

    ListNode* cur = reverseList(head);
    while (cur != nullptr) {
        cout << cur->val << " ";
        cur = cur->next;
    }
    cout << "\n";
    return 0;
}
--- Java
class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}

public class Main {
    static ListNode reverseList(ListNode head) {
        if (head == null || head.next == null) {
            return head;              // 0 or 1 node
        }
        ListNode newHead = reverseList(head.next);
        head.next.next = head;        // the second node points back
        head.next = null;             // head is the last node now
        return newHead;
    }

    public static void main(String[] args) {
        ListNode head = new ListNode(1);
        head.next = new ListNode(2);
        head.next.next = new ListNode(3);

        ListNode cur = reverseList(head);
        while (cur != null) {
            System.out.print(cur.val + " ");
            cur = cur.next;
        }
        System.out.println();
    }
}
--- Python
class ListNode:
    def __init__(self, val):
        self.val = val
        self.next = None


def reverse_list(head):
    if head is None or head.next is None:
        return head               # 0 or 1 node
    new_head = reverse_list(head.next)
    head.next.next = head         # the second node points back
    head.next = None              # head is the last node now
    return new_head


head = ListNode(1)
head.next = ListNode(2)
head.next.next = ListNode(3)

cur = reverse_list(head)
while cur is not None:
    print(cur.val, end=" ")
    cur = cur.next
print()
```

It prints `3 2 1`.

### Dry run: 1 → 2 → 3

Each function call gets its own box in memory. A call waits until the call it made has finished.

```trace
title: The calls go down to node 3, then come back
lang: cpp
frame: reverseList(1)
ListNode* reverseList(ListNode* head) {
    if (head == nullptr || head->next == nullptr) return head;
    ListNode* newHead = reverseList(head->next);
    head->next->next = head;
    head->next = nullptr;
    return newHead;
}
===
1 | head=node_1 | The first call gets node 1.
2 | | Node 1 has a next node, so this isn't the base case.
3 | call:"reverseList(2)" head=node_2 | The first call waits. A second call gets node 2.
2 | | Node 2 has a next node too.
3 | call:"reverseList(3)" head=node_3 | The second call waits. A third call gets node 3.
2 | | Node 3 has nothing after it. Base case: return node 3.
3 | ret newHead=3→null | Back in the call for node 2. newHead is node 3.
4 | newHead=3→2 | Node 3 now points to node 2. Node 2's own arrow still goes to node 3.
5 | newHead=3→2→null | Node 2 now points to null.
6 | | Return newHead, still node 3.
3 | ret newHead=3→2→null | Back in the call for node 1.
4 | newHead=3→2→1 | Node 1's next is node 2, so node 2 now points to node 1.
5 | newHead=3→2→1→null | Node 1 now points to null.
6 | | Return node 3. The result is 3 → 2 → 1 → null.
```

Notice that `newHead` never changes on the way back. It's always node 3, passed up from call to call.

### Time and space

**Time: O(n).** There's one call for each node, with a few steps in each.

**Space: O(n).** The calls wait for each other, so n calls are in memory at the same time. A very long list can run out of room for them. Python, for example, stops at about 1,000 waiting calls by default. That's why the loop version is the better answer.

## Compare the approaches

| Approach | Time | Extra space | What changes | When to use it |
| --- | --- | --- | --- | --- |
| Copy the values | O(n) | O(n) | the values | to explain your first idea |
| **Turn each link** | **O(n)** | **O(1)** | the links | **the expected answer** |
| Recursion | O(n) | O(n) | the links | when the interviewer asks for it |

All three take O(n) time. The difference is the **memory**.

## Edge cases

### An empty list

`head` is null. `prev` starts as null, and `cur` is null too, so the loop never runs. We return `prev`, which is null: an empty list. No special code is needed.

### One node

```diagram
title: The list is just 5
step: Start: prev is null
list: [5] -> null | at: cur=0
step: After the only round
list: null <= [5] | at: prev=0 | hit: 0
text: Node 5 pointed to null before, and it points to null now. `cur` is null, so the loop ends. Return node 5.
```

### Two nodes

```diagram
title: The list is 7 → 9
step: Start
list: [7] -> [9] -> null | at: cur=0
step: After round 1
list: null <= [7] .. [9] -> null | at: prev=0 cur=1
step: After round 2
list: null <- [7] <= [9] | at: prev=1 | hit: 1
text: Return node 9. The list reads 9 → 7 → null.
```

### Repeated values

In 2 → 2 → 3 the code never compares values. It only changes links, so equal values make no difference. The result is 3 → 2 → 2.

## Common mistakes

> [!MISTAKE]
> **Turning the arrow before saving the next node.** After `cur.next = prev`, the old link is gone. If you then write `next = cur.next`, you get `prev`, not the rest of the list. On 1 → 2 → 3 → 4, `cur` becomes null after one round, and you return only node 1.

> [!MISTAKE]
> **Returning the wrong pointer.** When the loop ends, `cur` is null, so returning it gives an empty list. `head` still points to the **old** first node, which is now the last, so returning it gives a list with a single node. Return `prev`.

```diagram
title: Where every pointer stands at the end
list: null <- [1] <- [2] <- [3] <- [4] | at: head=0 prev=3 | hit: 3
text: From `head` you can only reach node 1 and then null. From `prev` you can reach all four nodes.
```

> [!MISTAKE]
> **Starting `prev` at `head` instead of null.** Then node 1 points to **itself** in the first round. Walking the result never ends: 4, 3, 2, 1, 1, 1 and so on.

> [!MISTAKE]
> **Moving `cur` before `prev`.** If you write `cur = next` first and `prev = cur` second, `prev` skips ahead to the same node as `cur`. The links no longer join up. Always move `prev` first.

> [!MISTAKE]
> **Forgetting `head.next = null` in the recursive version.** The first two nodes then point at each other, and walking the list never ends.

## In an interview

### How to recognise it

- The question says "reverse" about a linked list, or about a **part** of one.
- You need to read a list from its end, but the links only go forward.
- The problem asks for O(1) extra space, so you can't copy the values.

### What to say

1. "I could copy the values into an array, but that takes O(n) memory."
2. "Instead I'll make each node point to the one before it. I need `prev` for that, and I'll save `next` first so I don't lose the rest."
3. Draw three nodes and show one round with arrows. Then write the code.
4. Test it on an empty list and on one node.

> [!TIP]
> Practise until you can write the four lines without thinking: **save, turn, move prev, move cur**. They come back in many other questions.

### Questions they may ask next

**"Can you do it recursively? What does it cost?"** Yes, with O(n) memory for the waiting calls.

**"Can you reverse only the nodes from position 2 to position 4?"** Use the same four lines on that part. Then connect both ends to the rest of the list.

**"What if each node also has a link to the previous node?"** That's a **doubly linked list**. Swap `next` and `prev` inside every node, then return the old last node.

### Similar problems

| Problem | How reversing is used |
| --- | --- |
| Palindrome Linked List | reverse the second half, then compare it with the first half |
| Reorder List | reverse the second half, then mix the two halves |
| Reverse Nodes in k-Group | reverse k nodes at a time |

## Check yourself

```quiz
The list is 5 → 6 → 7 → null. After the loop has run twice, what do you read if you start at prev?
- 5 → null
+ 6 → 5 → null
- 7 → 6 → 5 → null
- 6 → 7 → null
> Each round turns one arrow. After two rounds, 5 and 6 are reversed, and cur is at node 7.
```

```quiz
Why do we save next before changing cur.next?
- To make the code faster
+ Because cur.next is the only way to reach the rest of the list
- Because next must be returned at the end
> Once the arrow is turned, nothing points to the rest of the list any more, except the pointer we saved.
```

```quiz
What does `cur = cur.next` do to the list?
+ Nothing. It only moves the pointer cur
- It removes a node
- It turns one link around
> Only a line of the form `something.next = …` changes a link.
```

```quiz
When the loop ends, where does head point?
- To the new first node
- To null
+ To the last node of the reversed list
> head never moved. It still points to the old first node, which is now the last one.
```

```quiz
How much extra memory does the loop version need for a list of 5,000 nodes?
- 5,000 values
- 5,000 pointers
+ Three pointers
> prev, cur and next are enough, however long the list is. That's O(1) space.
```
