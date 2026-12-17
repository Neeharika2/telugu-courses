## Understand the problem

You are given **two linked lists**. Each one is already **sorted**: its values go from small to large. **Join them into one sorted list** and return its first node.

**Input:** `list1` and `list2`, pointers to the first nodes of the two lists. One of them, or both, may be empty.

**Output:** the first node of the merged list. It must contain **all** the nodes of both lists, in sorted order.

### Example 1

```diagram
title: 1 → 4 → 5 and 2 → 3
list list1: [1] -> [4] -> [5] -> null
list list2: [2] -> [3] -> null
arrow: merge
list result: [1] -> [2] -> [3] -> [4] -> [5] -> null
text: 3 nodes and 2 nodes give 5 nodes. Nothing is lost and nothing is added.
```

### Example 2: equal values

```diagram
title: 1 → 2 and 1 → 3
list list1: [1] -> [2] -> null
list list2: [1] -> [3] -> null
arrow: merge
list result: [1] -> [1] -> [2] -> [3] -> null
text: Both 1s stay in the answer. "Merge" doesn't mean "remove repeats".
```

### Special inputs to keep in mind

- One list is **empty**: the answer is simply the other list.
- **Both** are empty: the answer is an empty list.
- One list can be much **longer** than the other.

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

### What is new here: the smallest value is always at a front

Because each list is sorted, its smallest value is its **first** node. So the smallest value of **both lists together** must be one of the two first nodes. It can't be hiding anywhere else.

```diagram
title: Only two nodes can be the smallest
list list1: [1] -> [4] -> [5] -> null | on: 0
list list2: [2] -> [3] -> null | on: 0
text: Compare just 1 and 2. The smaller one, 1, is the first node of the answer. 3, 4 and 5 don't matter yet, because each has a smaller or equal node in front of it.
```

After we take node 1, list1 starts at node 4. The same rule works again: compare only the new fronts, 4 and 2.

## 1. Brute force: collect and sort

### The idea

Forget that the lists are sorted, and forget that they are lists.

1. Walk through both lists and put every value in one array.
2. Sort the array.
3. Make a new linked list from the sorted values.

### Why does it work?

The array holds every value from both lists exactly once. After sorting they're in the right order, so a list made from them is the merged list.

### The code

We build the new list from the **last** value to the first, exactly like the `build` helper: each new node points to the part that's already made.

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

ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
    vector<int> vals;
    for (ListNode* cur = list1; cur != nullptr; cur = cur->next) {
        vals.push_back(cur->val);
    }
    for (ListNode* cur = list2; cur != nullptr; cur = cur->next) {
        vals.push_back(cur->val);
    }
    sort(vals.begin(), vals.end());

    ListNode* head = nullptr;
    for (int i = (int)vals.size() - 1; i >= 0; i--) {
        ListNode* node = new ListNode(vals[i]);
        node->next = head;
        head = node;
    }
    return head;
}

int main() {
    ListNode* list1 = build({1, 4, 5});
    ListNode* list2 = build({2, 3});
    printList(mergeTwoLists(list1, list2));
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

    static ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        List<Integer> vals = new ArrayList<>();
        for (ListNode cur = list1; cur != null; cur = cur.next) {
            vals.add(cur.val);
        }
        for (ListNode cur = list2; cur != null; cur = cur.next) {
            vals.add(cur.val);
        }
        Collections.sort(vals);

        ListNode head = null;
        for (int i = vals.size() - 1; i >= 0; i--) {
            ListNode node = new ListNode(vals.get(i));
            node.next = head;
            head = node;
        }
        return head;
    }

    public static void main(String[] args) {
        ListNode list1 = build(1, 4, 5);
        ListNode list2 = build(2, 3);
        printList(mergeTwoLists(list1, list2));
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


def merge_two_lists(list1, list2):
    vals = []
    cur = list1
    while cur is not None:
        vals.append(cur.val)
        cur = cur.next
    cur = list2
    while cur is not None:
        vals.append(cur.val)
        cur = cur.next
    vals.sort()

    head = None
    for val in reversed(vals):
        node = ListNode(val)
        node.next = head
        head = node
    return head


list1 = build([1, 4, 5])
list2 = build([2, 3])
print_list(merge_two_lists(list1, list2))
```

It prints `1 2 3 4 5`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| make `vals` | an empty array | one place for all the values |
| first loop | adds the values of list1 | – |
| second loop | adds the values of list2 | now every value is in `vals` |
| the sort line | puts them in order | list2's values must move in between list1's |
| `head = null` | the new list starts empty | the last node must point to null |
| last loop, from the back | makes a node and puts it in front | the smallest value is added last, so it ends up first |

### Dry run: 1 → 4 → 5 and 2 → 3

```diagram
title: From two lists to one
step: After both loops
array vals: 1, 4, 5, 2, 3
step: After sorting
array vals: 1, 2, 3, 4, 5
step: Building from the back: first node 5
list: [5] => null | at: head=0
step: Then node 4 in front of it
list: [4] => [5] -> null | at: head=0
step: Then 3, 2 and 1 in the same way
list: [1] => [2] -> [3] -> [4] -> [5] -> null | at: head=0
```

### Time and space

Let n be the number of nodes in list1 and m the number in list2. Together there are n + m nodes.

**Time: O((n + m) log(n + m)).** Collecting and building take n + m steps each. Sorting N values takes about N × log N steps, and here N is n + m. The sort is the biggest part.

**Space: O(n + m).** The array holds every value once, and we also make n + m **new** nodes.

**The limitation:** the two lists were **already sorted**, and we threw that away. Sorting does a lot of work to find an order that was almost there.

## 2. Better: recursion

### The idea

Look at the two front nodes. The smaller one is the first node of the answer. What comes after it?

```diagram
title: The same problem, one node smaller
step: Compare the fronts: 1 is smaller than 2
list list1: [1] -> [4] -> [5] -> null | hit: 0
list list2: [2] -> [3] -> null | on: 0
arrow: node 1 is the first node of the answer. After it comes the merge of what is left:
list what is left of list1: [4] -> [5] -> null
list list2: [2] -> [3] -> null
```

"Merge what is left" is the **same problem** on smaller lists. So the function can call **itself** for it. That's called **recursion**.

### The steps

1. If list1 is empty, return list2. If list2 is empty, return list1. These are the **base cases**, where the calls stop.
2. If list1's front is smaller or equal, it comes first. Set its `next` to the merge of "the rest of list1" and list2. Return list1's front.
3. Otherwise list2's front comes first. Do the same with the lists swapped.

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

ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
    if (list1 == nullptr) return list2;
    if (list2 == nullptr) return list1;

    if (list1->val <= list2->val) {
        list1->next = mergeTwoLists(list1->next, list2);
        return list1;
    } else {
        list2->next = mergeTwoLists(list1, list2->next);
        return list2;
    }
}

int main() {
    ListNode* list1 = build({1, 4, 5});
    ListNode* list2 = build({2, 3});
    printList(mergeTwoLists(list1, list2));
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

    static ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        if (list1 == null) return list2;
        if (list2 == null) return list1;

        if (list1.val <= list2.val) {
            list1.next = mergeTwoLists(list1.next, list2);
            return list1;
        } else {
            list2.next = mergeTwoLists(list1, list2.next);
            return list2;
        }
    }

    public static void main(String[] args) {
        ListNode list1 = build(1, 4, 5);
        ListNode list2 = build(2, 3);
        printList(mergeTwoLists(list1, list2));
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


def merge_two_lists(list1, list2):
    if list1 is None:
        return list2
    if list2 is None:
        return list1

    if list1.val <= list2.val:
        list1.next = merge_two_lists(list1.next, list2)
        return list1
    else:
        list2.next = merge_two_lists(list1, list2.next)
        return list2


list1 = build([1, 4, 5])
list2 = build([2, 3])
print_list(merge_two_lists(list1, list2))
```

It prints `1 2 3 4 5`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| list1 is null: return list2 | nothing left to compare | the rest of list2 is already sorted |
| list2 is null: return list1 | the same, the other way round | – |
| `list1.val <= list2.val` | asks which front is smaller | the smaller one must come first |
| `list1.next = merge(…)` | joins this node to the merge of the rest | the recursive call gives back the first node of that merge |
| `return list1` | this node is the first of the merged part | the caller will link to it |

### Dry run: 1 → 4 → 5 and 2 → 3

First the calls go down. Each one picks a node and waits:

| Call | Fronts compared | Picks | Then calls itself with |
| --- | --- | --- | --- |
| 1 | 1 and 2 | node 1 | 4 → 5 and 2 → 3 |
| 2 | 4 and 2 | node 2 | 4 → 5 and 3 |
| 3 | 4 and 3 | node 3 | 4 → 5 and an empty list |
| 4 | none, list2 is null | – | no more calls: return 4 → 5 |

Then the answers come back up, and each waiting call links its node:

```diagram
title: On the way back
step: Call 4 returns
list: [4] -> [5] -> null
step: Call 3 links node 3 in front and returns it
list: [3] => [4] -> [5] -> null
step: Call 2 links node 2 in front
list: [2] => [3] -> [4] -> [5] -> null
step: Call 1 links node 1 in front. Done.
list: [1] => [2] -> [3] -> [4] -> [5] -> null
```

### Time and space

**Time: O(n + m).** Every call picks one node for good, so there are at most n + m calls. Each does a few steps.

**Space: O(n + m).** Every call waits for the next one, so up to n + m calls are in memory at the same time.

**The limitation:** no new nodes and no sorting, which is better. But the waiting calls still use memory, and very long lists can have too many of them for the computer's limit.

## 3. Optimal: a dummy node and a tail

### The intuition

Imagine two queues of people, each sorted by height. You want to make one sorted queue. You look at the two people in front, send the shorter one to the end of the new queue, and repeat.

We need to know where the **end of the new queue** is. A pointer called `tail` always stands on the last node of the finished part.

### Why a dummy node?

At the start the new list is empty, so there's no last node for `tail` to stand on. The very first node would need special code: "if the new list is empty, set the head, otherwise link after the tail".

A small trick avoids that. We make one **extra node** and put it in front. It's called a **dummy** node. Its value is never used.

```diagram
title: tail has a place to stand from the beginning
step: Without a dummy: nothing to link to
text: The new list is empty, and `tail` is null. Writing `tail.next = …` would crash.
step: With a dummy
list: [D] -> null | at: dummy=0 tail=0
step: The first real node is added like any other
list: [D] => [1] | at: dummy=0 tail=1
text: At the end, the real list starts **after** the dummy. So we return `dummy.next`.
```

### The steps

1. Make the dummy node. Put `tail` on it.
2. While **both** lists still have nodes:
   - compare the two front nodes
   - link the smaller one after `tail`, and move that list's pointer to its next node
   - move `tail` to the node just added
3. One list is now empty. Link **everything** that's left of the other list after `tail`, in one step.
4. Return `dummy.next`.

### Why can we attach the rest in one step?

When one list runs out, the other list's remaining nodes are already linked to each other and already sorted. And all of them are at least as big as everything we've placed. So one link is enough.

```diagram
title: One link brings the whole rest along
step: list2 is empty, and list1 still has 4 → 5
list answer so far: [D] -> [1] -> [2] -> [3] | at: tail=3
list list1: [4] -> [5] -> null
step: tail.next = list1
list answer: [D] -> [1] -> [2] -> [3] => [4] -> [5] -> null
```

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

ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
    ListNode dummy(0);               // its value is never used
    ListNode* tail = &dummy;

    while (list1 != nullptr && list2 != nullptr) {
        if (list1->val <= list2->val) {
            tail->next = list1;      // link the smaller node
            list1 = list1->next;     // that list moves on
        } else {
            tail->next = list2;
            list2 = list2->next;
        }
        tail = tail->next;           // stand on the new last node
    }

    if (list1 != nullptr) {
        tail->next = list1;          // attach the rest in one step
    } else {
        tail->next = list2;
    }
    return dummy.next;
}

int main() {
    ListNode* list1 = build({1, 4, 5});
    ListNode* list2 = build({2, 3});
    printList(mergeTwoLists(list1, list2));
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

    static ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        ListNode dummy = new ListNode(0);   // its value is never used
        ListNode tail = dummy;

        while (list1 != null && list2 != null) {
            if (list1.val <= list2.val) {
                tail.next = list1;       // link the smaller node
                list1 = list1.next;      // that list moves on
            } else {
                tail.next = list2;
                list2 = list2.next;
            }
            tail = tail.next;            // stand on the new last node
        }

        if (list1 != null) {
            tail.next = list1;           // attach the rest in one step
        } else {
            tail.next = list2;
        }
        return dummy.next;
    }

    public static void main(String[] args) {
        ListNode list1 = build(1, 4, 5);
        ListNode list2 = build(2, 3);
        printList(mergeTwoLists(list1, list2));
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


def merge_two_lists(list1, list2):
    dummy = ListNode(0)              # its value is never used
    tail = dummy

    while list1 is not None and list2 is not None:
        if list1.val <= list2.val:
            tail.next = list1        # link the smaller node
            list1 = list1.next       # that list moves on
        else:
            tail.next = list2
            list2 = list2.next
        tail = tail.next             # stand on the new last node

    if list1 is not None:
        tail.next = list1            # attach the rest in one step
    else:
        tail.next = list2
    return dummy.next


list1 = build([1, 4, 5])
list2 = build([2, 3])
print_list(merge_two_lists(list1, list2))
```

It prints `1 2 3 4 5`.

In C++, `ListNode dummy(0)` makes a node without `new`, and `&dummy` means "the address of dummy". That node disappears by itself when the function ends. This is safe, because we return `dummy.next`, not the dummy.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| make `dummy` | an extra first node | the first real node would need its own special code |
| `tail` = dummy | the last node of the finished part | we wouldn't know where to link the next node |
| `while` both aren't null | continues while there are two fronts | comparing with null would crash |
| `list1.val <= list2.val` | picks the smaller front | the order would be wrong |
| `tail.next = list1` | links that node into the answer | the node would be left out |
| `list1 = list1.next` | this list's front is the next node now | the same node would be picked again, forever |
| `tail = tail.next` | moves to the node just added | the next link would overwrite the last one |
| attach the rest | adds what's left of one list | the biggest values would be missing |
| `return dummy.next` | skips the dummy | the answer would start with a fake 0 |

### Dry run: 1 → 4 → 5 and 2 → 3

```trace
title: Merging 1 → 4 → 5 and 2 → 3
lang: cpp
ListNode dummy(0); ListNode* tail = &dummy;
while (list1 != nullptr && list2 != nullptr) {
    if (list1->val <= list2->val) {
        tail->next = list1; list1 = list1->next;
    } else {
        tail->next = list2; list2 = list2->next;
    }
    tail = tail->next;
}
tail->next = (list1 != nullptr) ? list1 : list2;
return dummy.next;
===
1 | list1=1→4→5 list2=2→3 tail=dummy answer=D | Make the dummy. tail stands on it.
2 | | Both lists have nodes. Go into the loop.
3 | | Is 1 ≤ 2? Yes.
4 | answer=D→1 list1=4→5 | Link node 1 after the dummy. list1 moves to node 4.
8 | tail=node_1 | tail moves to node 1.
2 | | Both lists still have nodes.
3 | | Is 4 ≤ 2? No.
6 | answer=D→1→2 list2=3 | Link node 2 after node 1. list2 moves to node 3.
8 | tail=node_2 | tail moves to node 2.
2 | | Both lists still have nodes.
3 | | Is 4 ≤ 3? No.
6 | answer=D→1→2→3 list2=null | Link node 3. list2 has no more nodes.
8 | tail=node_3 | tail moves to node 3.
2 | | list2 is null, so the loop ends.
10 | answer=D→1→2→3→4→5 | list1 still has 4 → 5. One link attaches both nodes.
11 | | Return dummy.next: 1 → 2 → 3 → 4 → 5.
```

The same run in pictures:

```diagram
title: Three rounds, then the rest
step: Start
list answer: [D] -> null | at: tail=0
list list1: [1] -> [4] -> [5] -> null | on: 0
list list2: [2] -> [3] -> null | on: 0
step: Round 1: 1 ≤ 2, take node 1 from list1
list answer: [D] => [1] | at: tail=1
list list1: [4] -> [5] -> null | on: 0
list list2: [2] -> [3] -> null | on: 0
step: Round 2: 2 is smaller than 4, take node 2 from list2
list answer: [D] -> [1] => [2] | at: tail=2
list list1: [4] -> [5] -> null | on: 0
list list2: [3] -> null | on: 0
step: Round 3: 3 is smaller than 4, take node 3 from list2
list answer: [D] -> [1] -> [2] => [3] | at: tail=3
list list1: [4] -> [5] -> null
text: list2 is empty, so the loop ends.
step: Attach the rest of list1
list answer: [D] -> [1] -> [2] -> [3] => [4] -> [5] -> null | hit: 4, 5
```

> [!NOTE]
> Right after round 1, node 1's `next` still points to node 4, because that's how it was in list1. That's fine. In round 2, `tail.next = …` overwrites that link. `list1` has already moved to node 4, so nothing is lost.

### Why does it work?

At the start of every round, two things are true:

1. The finished part, from the dummy to `tail`, is sorted.
2. Every node still waiting in either list is at least as big as `tail`'s node.

We add the **smallest** waiting node, so both stay true. At the end, all the nodes are in the finished part, and it's sorted.

### Time and space

**Time: O(n + m).** Each round moves one node into the answer, and a node is never moved twice. So there are at most n + m rounds. Attaching the rest is a single step.

**Space: O(1).** We made one dummy node and one pointer. The answer uses the **old nodes** with new links, so it needs no new memory.

## Compare the approaches

| Approach | Time | Extra space | Uses the sorted order? | When to use it |
| --- | --- | --- | --- | --- |
| Collect and sort | O((n + m) log(n + m)) | O(n + m) | no | as a first idea |
| Recursion | O(n + m) | O(n + m) for waiting calls | yes | short code, when lists aren't very long |
| **Dummy and tail** | **O(n + m)** | **O(1)** | yes | **the expected answer** |

## Edge cases

### One list is empty

```diagram
title: list1 is empty, list2 is 2 → 6
step: The loop never runs
list answer: [D] -> null | at: tail=0
list list2: [2] -> [6] -> null
step: Attach list2
list answer: [D] => [2] -> [6] -> null
text: Return `dummy.next`, which is node 2.
```

### Both lists are empty

The loop doesn't run. Then `tail.next = list2` stores null. We return `dummy.next`, which is null: an empty list.

### All values of one list are smaller

For 1 → 2 and 8 → 9, the loop takes 1 and 2. Then list1 is empty and 8 → 9 is attached in one step.

### Equal values

```diagram
title: Both fronts are 1
list list1: [1] -> [2] -> null | hit: 0
list list2: [1] -> [3] -> null | on: 0
text: We ask `list1.val <= list2.val`. 1 ≤ 1 is true, so list1's node goes first. list2's 1 is taken in the next round, because 2 ≤ 1 is false.
```

## Common mistakes

> [!MISTAKE]
> **Forgetting to move `tail`.** Then every round writes to `dummy.next` again and overwrites the node before. Most of the answer is lost.

> [!MISTAKE]
> **Forgetting the rest.** The loop stops as soon as **one** list is empty. Take 1 → 5 and 2 → 3: after the loop, the answer is 1 → 2 → 3 and node 5 is still waiting in list1. Without the last step, 5 never makes it into the answer.

> [!MISTAKE]
> **Returning `dummy`.** The answer would begin with the fake 0. Return `dummy.next`.

> [!MISTAKE]
> **Using `||` instead of `&&` in the loop.** With "list1 **or** list2 has nodes", one of them can be null inside the loop, and reading its `val` crashes.

> [!MISTAKE]
> **Moving the list pointer before linking.** If you write `list1 = list1.next` first and `tail.next = list1` second, you link the **next** node and lose the one you meant.

## In an interview

### How to recognise it

- Two inputs that are **already sorted** must become one sorted output.
- The question lets you change the links, so you don't need new nodes.
- You're **building** a list from left to right. That's the sign for a dummy node and a tail.

### What to say

1. "The smallest remaining value is always one of the two fronts, so I only compare those."
2. "I'll use a dummy node, so the first node needs no special case."
3. "When one list ends, I attach the rest of the other in one step."
4. Then test: one empty list, two empty lists, and equal values.

### Questions they may ask next

**"Can you do it recursively?"** Yes, see the second approach. Say that it uses O(n + m) memory for the waiting calls.

**"What if there are k sorted lists, not two?"** Compare the k front nodes. A **min-heap** gives the smallest one quickly. Or merge the lists two at a time.

**"What if the output must not contain repeats?"** Link a node only if its value is different from `tail`'s value. Be careful at the first node, where `tail` is the dummy.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Merge k Sorted Lists | the same idea with k fronts and a heap |
| Merge Sorted Array | the same comparison on arrays, filled from the back |
| Sort List | splits a list in half, sorts both, then merges them with this code |
| Reorder List | joins two lists by taking one node from each in turn |

## Check yourself

```quiz
list1 = 2 → 5 and list2 = 1 → 3 → 9. Which node is taken in round 3?
- 2
+ 3
- 5
- 9
> Round 1 takes 1 and round 2 takes 2. Now the fronts are 5 and 3, so 3 is taken.
```

```quiz
Why do we use a dummy node?
- It stores the length of the answer
+ So the first real node can be added with the same code as the others
- It makes the code faster
> Without it, tail would be null at the start, and the first node would need a special case.
```

```quiz
list1 has 1,000 nodes left and list2 has just become empty. How many links do we change to finish?
+ 1
- 999
- 1,000
> The remaining nodes are already linked to each other and sorted. Linking tail to the first of them is enough.
```

```quiz
What is returned at the end?
- dummy
+ dummy.next
- tail
> The dummy holds no real value. The answer begins right after it. tail is near the end of the list.
```

```quiz
Why is the extra space of the dummy-and-tail version O(1)?
- Because the lists are short
- Because the values are copied into the dummy
+ Because the answer reuses the old nodes and only changes their links
> No new nodes are made except the one dummy, however long the lists are.
```
