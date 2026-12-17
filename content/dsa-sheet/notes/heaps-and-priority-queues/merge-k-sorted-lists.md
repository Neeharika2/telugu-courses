## Understand the problem

You get `k` linked lists. Every one of them is already **sorted**: its values go from small to big. Join all of them into **one** sorted list, and return its first node.

**Input:** `lists`, an array with the first node of every list. Some lists can be empty.

**Output:** the first node of the merged list. It has all the nodes of all the lists.

### Example 1

```diagram
title: Three lists, k = 3
list list 1: [2] -> [6] -> null
list list 2: [1] -> [5] -> [8] -> null
list list 3: [3] -> [4] -> null
arrow: merge
list result: [1] -> [2] -> [3] -> [4] -> [5] -> [6] -> [8] -> null
text: 2 + 3 + 2 nodes give 7 nodes. Nothing is lost, and nothing is added.
```

### Example 2

```diagram
title: One empty list, and equal values
list list 1: null
list list 2: [1] -> null
list list 3: [1] -> [2] -> null
arrow: merge
list result: [1] -> [1] -> [2] -> null
text: The empty list adds nothing. Both 1's stay in the answer.
```

### Special inputs to keep in mind

- **No lists at all** (k = 0): the answer is an empty list, null.
- **All the lists are empty:** the answer is also null.
- **Only one list:** it's already the answer.
- **Very different lengths:** one list can have 500 nodes, and another one only 1.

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

### The dummy node

When we build a new list, the first node is a special case: there's no node before it that could point to it. The trick is to start with an extra node, the **dummy**. Its value is never used.

`tail` always points to the last node of the new list. To add a node, we write `tail.next = node`, and then move `tail` to it:

```diagram
title: Adding the nodes 1 and 2
step: Start: only the dummy
list: [dummy] -> null | at: tail=0
step: tail.next = node 1, then tail moves
list: [dummy] -> [1] -> null | at: tail=1 | on: 1
step: tail.next = node 2, then tail moves
list: [dummy] -> [1] -> [2] -> null | at: tail=2 | on: 2
text: At the end, the real list starts behind the dummy. So we return `dummy.next`.
```

### A heap, in short

A **heap** keeps its most important value at the top, even while values come and go. There are two kinds:

```diagram
title: The same values in a min-heap and in a max-heap
tree min-heap: 2, 3, 8, 10, 5 | hit: 0
tree max-heap: 10, 8, 5, 2, 3 | hit: 0
text: In a **min-heap**, the smallest value is at the top, and every parent is at most as big as its children. In a **max-heap**, it's the other way round. The rest isn't sorted: only the top is certain.
```

| Operation | C++ | Java | Python | Time |
| --- | --- | --- | --- | --- |
| add | `push(x)` | `add(x)` | `heappush(h, x)` | O(log n) |
| look at the top | `top()` | `peek()` | `h[0]` | O(1) |
| take out the top | `pop()` | `poll()` | `heappop(h)` | O(log n) |

- **C++** has a max-heap: `priority_queue<int>`. For a min-heap, you write `priority_queue<int, vector<int>, greater<int>>`.
- **Java and Python** have a min-heap. For a max-heap, the order is turned around: `Collections.reverseOrder()` in Java, and a minus sign in front of every value in Python.

If heaps are new to you, read [Last Stone Weight](/courses/data-structures-and-algorithms/heaps-and-priority-queues/last-stone-weight) first. It shows step by step how values climb and sink.

The programs below start with the node and two small helpers: `build` makes a list from an array, and `printList` prints a list.

## 1. Brute force: collect and sort

### The idea

Forget that the lists are sorted. Put all the values into one array, sort it, and build a new list from it.

### The steps

1. Walk through every list, and put every value into an array.
2. Sort the array.
3. Create a new node for every value, and link them one after the other.

### Why does it work?

The array has every value of every list exactly once. After sorting, the values are in the right order, and the new list keeps this order.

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

ListNode* mergeKLists(const vector<ListNode*>& lists) {
    vector<int> values;
    for (ListNode* cur : lists) {
        while (cur != nullptr) {
            values.push_back(cur->val);
            cur = cur->next;
        }
    }
    sort(values.begin(), values.end());
    ListNode dummy(0);
    ListNode* tail = &dummy;                     // the last node so far
    for (int value : values) {
        tail->next = new ListNode(value);
        tail = tail->next;
    }
    return dummy.next;
}

int main() {
    printList(mergeKLists({build({2, 6}), build({1, 5, 8}), build({3, 4})}));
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

    static ListNode mergeKLists(ListNode[] lists) {
        List<Integer> values = new ArrayList<>();
        for (ListNode cur : lists) {
            while (cur != null) {
                values.add(cur.val);
                cur = cur.next;
            }
        }
        Collections.sort(values);
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;                       // the last node so far
        for (int value : values) {
            tail.next = new ListNode(value);
            tail = tail.next;
        }
        return dummy.next;
    }

    public static void main(String[] args) {
        ListNode[] lists = {build(2, 6), build(1, 5, 8), build(3, 4)};
        printList(mergeKLists(lists));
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


def merge_k_lists(lists):
    values = []
    for cur in lists:
        while cur is not None:
            values.append(cur.val)
            cur = cur.next
    values.sort()
    dummy = ListNode(0)
    tail = dummy                                 # the last node so far
    for value in values:
        tail.next = ListNode(value)
        tail = tail.next
    return dummy.next


print_list(merge_k_lists([build([2, 6]), build([1, 5, 8]), build([3, 4])]))
```

It prints `1 2 3 4 5 6 8`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `while (cur != nullptr)` | walks to the end of one list. For an empty list, it does nothing | an empty list would crash the program |
| `sort(…)` | puts all the values in order | – |
| `dummy` | gives the first real node something to hang on | the first node needs its own special code |
| `tail = tail->next` | moves to the new last node | every node would overwrite the one before |
| `return dummy.next` | skips the dummy | the answer would start with an extra 0 |

### Dry run

| Step | Result |
| --- | --- |
| after list 1 | 2, 6 |
| after list 2 | 2, 6, 1, 5, 8 |
| after list 3 | 2, 6, 1, 5, 8, 3, 4 |
| sorted | 1, 2, 3, 4, 5, 6, 8 |
| new list | **1 → 2 → 3 → 4 → 5 → 6 → 8** |

### Time and space

Let N be the number of **all** the nodes together.

**Time: O(N log N).** Collecting takes N steps, sorting takes N log N, and building takes N.

**Space: O(N)** for the array and the new nodes.

**The limitation:** the lists were already sorted, and we threw that away. We also created N new nodes, although we already had all of them.

## 2. Better: merge one list after the other

### The idea

We know how to merge **two** sorted lists: compare both fronts, take the smaller one, and repeat. This is the problem [Merge Two Sorted Lists](/courses/data-structures-and-algorithms/linked-list/merge-two-sorted-lists).

So start with an empty result. Merge it with list 1. Merge that with list 2, and so on.

```diagram
title: One list after the other
step: The result after list 1
list result: [2] -> [6] -> null
step: Merged with list 2 (1, 5, 8)
list result: [1] -> [2] -> [5] -> [6] -> [8] -> null | on: 0, 2, 4
step: Merged with list 3 (3, 4)
list result: [1] -> [2] -> [3] -> [4] -> [5] -> [6] -> [8] -> null | on: 2, 3
text: The new nodes are blue. The result gets longer and longer.
```

### The steps

1. `result = null`.
2. For every list: `result = mergeTwo(result, list)`.
3. Return `result`.

### Why does it work?

After every step, `result` is sorted, and has exactly the nodes of the lists so far. After the last list, it has all of them.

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

ListNode* mergeTwo(ListNode* a, ListNode* b) {
    ListNode dummy(0);
    ListNode* tail = &dummy;
    while (a != nullptr && b != nullptr) {
        if (a->val <= b->val) {                  // take the smaller front
            tail->next = a;
            a = a->next;
        } else {
            tail->next = b;
            b = b->next;
        }
        tail = tail->next;
    }
    tail->next = (a != nullptr) ? a : b;         // the rest is already sorted
    return dummy.next;
}

ListNode* mergeKLists(const vector<ListNode*>& lists) {
    ListNode* result = nullptr;
    for (ListNode* list : lists) result = mergeTwo(result, list);
    return result;
}

int main() {
    printList(mergeKLists({build({2, 6}), build({1, 5, 8}), build({3, 4})}));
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

    static ListNode mergeTwo(ListNode a, ListNode b) {
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) {                    // take the smaller front
                tail.next = a;
                a = a.next;
            } else {
                tail.next = b;
                b = b.next;
            }
            tail = tail.next;
        }
        tail.next = (a != null) ? a : b;             // the rest is already sorted
        return dummy.next;
    }

    static ListNode mergeKLists(ListNode[] lists) {
        ListNode result = null;
        for (ListNode list : lists) result = mergeTwo(result, list);
        return result;
    }

    public static void main(String[] args) {
        ListNode[] lists = {build(2, 6), build(1, 5, 8), build(3, 4)};
        printList(mergeKLists(lists));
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


def merge_two(a, b):
    dummy = ListNode(0)
    tail = dummy
    while a is not None and b is not None:
        if a.val <= b.val:                       # take the smaller front
            tail.next = a
            a = a.next
        else:
            tail.next = b
            b = b.next
        tail = tail.next
    tail.next = a if a is not None else b        # the rest is already sorted
    return dummy.next


def merge_k_lists(lists):
    result = None
    for head in lists:
        result = merge_two(result, head)
    return result


print_list(merge_k_lists([build([2, 6]), build([1, 5, 8]), build([3, 4])]))
```

It prints `1 2 3 4 5 6 8`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `a->val <= b->val` | takes the smaller front | the result wouldn't be sorted |
| `a = a->next` | this list has a new front | the loop would never end |
| `tail->next = a or b` | hangs on the rest of the list that's left | its nodes would be lost |
| `result = nullptr` | the merge with an empty list gives the first list | – |

### Dry run

| Merge | Comparisons | The result after it |
| --- | --- | --- |
| nothing with 2 → 6 | none | 2 → 6 |
| 2 → 6 with 1 → 5 → 8 | 2 and 1, 2 and 5, 6 and 5, 6 and 8 | 1 → 2 → 5 → 6 → 8 |
| 1 → 2 → 5 → 6 → 8 with 3 → 4 | 1 and 3, 2 and 3, 5 and 3, 5 and 4 | 1 → 2 → 3 → 4 → 5 → 6 → 8 |

Look at the nodes 1 and 2: they were compared again in the last merge, although their place was already clear.

### Time and space

**Time: O(N · k).** The nodes of the first lists are walked through again and again, up to once for every one of the k lists.

An example: 1,000 lists with 100 nodes each. The merges look at up to 200, 300, 400, … and finally 100,000 nodes. Together, that's about 50,000,000 steps for only 100,000 nodes.

**Space: O(1).** We only change links, and create no new nodes except the dummy.

**The limitation:** we always compare only **two** fronts. If we could look at **all** the fronts at once, every node would be handled only one time.

## 3. Optimal: a min-heap with all the fronts

### The intuition

Every list is sorted, so its smallest node is at its front. That means: the smallest node of **all** must be one of the k fronts.

```diagram
title: Only the three fronts can be the smallest
list list 1: [2] -> [6] -> null | on: 0
list list 2: [1] -> [5] -> [8] -> null | on: 0
list list 3: [3] -> [4] -> null | on: 0
text: The fronts are 2, 1 and 3. The smallest one is 1. The nodes 6, 5, 8 and 4 don't matter yet.
```

Looking through all the k fronts again for every node would be slow. A **min-heap** with the fronts gives us the smallest one quickly.

After we take a node, the next node of **its** list becomes the new front. It goes into the heap.

> [!IMPORTANT]
> The heap holds at most one node per list: its front. Take the smallest, and push the one behind it.

The pattern is called **k-way merge**: k sorted lists flow together into one.

### The steps

1. Push the first node of every list that isn't empty into a min-heap. It's ordered by the values.
2. Create a dummy, and let `tail` point to it.
3. While the heap isn't empty:
   - Pop the node with the smallest value.
   - Hang it behind `tail`, and move `tail` to it.
   - If there's a node behind it in its old list, push that one.
4. Return `dummy.next`.

### The code

```code
--- C++
#include <iostream>
#include <queue>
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

ListNode* mergeKLists(const vector<ListNode*>& lists) {
    auto bigger = [](ListNode* a, ListNode* b) { return a->val > b->val; };
    priority_queue<ListNode*, vector<ListNode*>, decltype(bigger)> heap(bigger);
    for (ListNode* head : lists) {
        if (head != nullptr) heap.push(head);    // the front of every list
    }
    ListNode dummy(0);
    ListNode* tail = &dummy;                     // the last node so far
    while (!heap.empty()) {
        ListNode* node = heap.top();             // the smallest front
        heap.pop();
        tail->next = node;
        tail = node;
        if (node->next != nullptr) heap.push(node->next);    // the new front
    }
    return dummy.next;
}

int main() {
    printList(mergeKLists({build({2, 6}), build({1, 5, 8}), build({3, 4})}));
    printList(mergeKLists({nullptr, build({1}), build({1, 2})}));
    return 0;
}
--- Java
import java.util.PriorityQueue;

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

    static ListNode mergeKLists(ListNode[] lists) {
        PriorityQueue<ListNode> heap =
            new PriorityQueue<>((a, b) -> Integer.compare(a.val, b.val));
        for (ListNode head : lists) {
            if (head != null) heap.add(head);        // the front of every list
        }
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;                       // the last node so far
        while (!heap.isEmpty()) {
            ListNode node = heap.poll();             // the smallest front
            tail.next = node;
            tail = node;
            if (node.next != null) heap.add(node.next);    // the new front
        }
        return dummy.next;
    }

    public static void main(String[] args) {
        ListNode[] lists = {build(2, 6), build(1, 5, 8), build(3, 4)};
        printList(mergeKLists(lists));
        ListNode[] more = {null, build(1), build(1, 2)};
        printList(mergeKLists(more));
    }
}
--- Python
import heapq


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


def merge_k_lists(lists):
    heap = []                                    # (value, list number, node)
    for i, head in enumerate(lists):
        if head is not None:                     # the front of every list
            heapq.heappush(heap, (head.val, i, head))
    dummy = ListNode(0)
    tail = dummy                                 # the last node so far
    while heap:
        _, i, node = heapq.heappop(heap)         # the smallest front
        tail.next = node
        tail = node
        if node.next is not None:                # the new front
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next


print_list(merge_k_lists([build([2, 6]), build([1, 5, 8]), build([3, 4])]))
print_list(merge_k_lists([None, build([1]), build([1, 2])]))
```

It prints `1 2 3 4 5 6 8` and `1 1 2`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `bigger` | C++: compares two nodes by their values, and makes it a min-heap | it would compare the addresses of the nodes |
| `head != nullptr` | leaves out the empty lists | we'd ask an empty node for its value: a crash |
| `heap.top()`, `pop()` | the smallest of all the fronts | – |
| `tail->next = node` | hangs the node behind the new list | – |
| `tail = node` | it's the last node now | the next node would overwrite it |
| `heap.push(node->next)` | the next node of the same list is its front now | the rest of this list would be lost |

**Why the list number in Python?** `heapq` compares pairs from left to right. If two values are equal, it compares the next part. Two nodes can't be compared, so Python would stop with an error. The list number is different for every entry in the heap, so the comparison never gets to the nodes.

**Do we break a link too early?** When we write `tail->next = node`, we change the link of the node **before** it. Its old `next` is already in the heap, so nothing is lost.

### Dry run

The green part of a list is already in the result. The blue node is its front in the heap. (Right after a pop, the last node of the result still points to its old neighbour. The next round overwrites that link, so we already draw the list as finished there.)

```diagram
title: The fronts race
step: Start: the fronts 2, 1 and 3 are in the heap
list list 1: [2] -> [6] -> null | on: 0
list list 2: [1] -> [5] -> [8] -> null | on: 0
list list 3: [3] -> [4] -> null | on: 0
tree heap: 1, 2, 3 | hit: 0
step: Pop 1. Behind it is 5: push it.
list list 1: [2] -> [6] -> null | on: 0
list list 2: [1] -> [5] -> [8] -> null | hit: 0 | on: 1
list list 3: [3] -> [4] -> null | on: 0
tree heap: 2, 3, 5 | hit: 0
list result: [1] -> null | at: tail=0
step: Pop 2. Behind it is 6: push it.
list list 1: [2] -> [6] -> null | hit: 0 | on: 1
list list 2: [1] -> [5] -> [8] -> null | hit: 0 | on: 1
list list 3: [3] -> [4] -> null | on: 0
tree heap: 3, 5, 6 | hit: 0
list result: [1] -> [2] -> null | at: tail=1
step: Pop 3. Behind it is 4: push it.
list list 1: [2] -> [6] -> null | hit: 0 | on: 1
list list 2: [1] -> [5] -> [8] -> null | hit: 0 | on: 1
list list 3: [3] -> [4] -> null | hit: 0 | on: 1
tree heap: 4, 6, 5 | hit: 0
list result: [1] -> [2] -> [3] -> null | at: tail=2
step: Pop 4. There's nothing behind it: list 3 is finished.
list list 1: [2] -> [6] -> null | hit: 0 | on: 1
list list 2: [1] -> [5] -> [8] -> null | hit: 0 | on: 1
list list 3: [3] -> [4] -> null | hit: 0, 1
tree heap: 5, 6 | hit: 0
list result: [1] -> [2] -> [3] -> [4] -> null | at: tail=3
step: Pop 5. Behind it is 8: push it.
tree heap: 6, 8 | hit: 0
list result: [1] -> [2] -> [3] -> [4] -> [5] -> null | at: tail=4
step: Pop 6, and then 8. Nothing is behind them, so the heap is empty.
list result: [1] -> [2] -> [3] -> [4] -> [5] -> [6] -> [8] -> null | at: tail=6
text: Every node was in the heap exactly once. The lists are drawn as they were at the start. The result uses the same nodes.
```

Line by line. The heap and the result show only the values:

```trace
title: 2 → 6, 1 → 5 → 8 and 3 → 4
lang: cpp
while (!heap.empty()) {
    ListNode* node = heap.top();
    heap.pop();
    tail->next = node;
    tail = node;
    if (node->next != nullptr) heap.push(node->next);
}
return dummy.next;
===
1 | heap=[1,2,3] result=[] | The fronts of the three lists.
2 | node=1 | The smallest front, from list 2.
3 | heap=[2,3] | It leaves the heap.
5 | result=[1] | It's the first real node.
6 | heap=[2,3,5] | Behind it is 5.
2 | node=2 | From list 1.
3 | heap=[3,5] | It leaves the heap.
5 | result=[1,2] | Hang it behind the 1.
6 | heap=[3,5,6] | Behind it is 6.
2 | node=3 | From list 3.
3 | heap=[5,6] | It leaves the heap.
5 | result=[1,2,3] | Hang it behind the 2.
6 | heap=[4,5,6] | Behind it is 4.
2 | node=4 | List 3 wins again.
3 | heap=[5,6] | It leaves the heap.
5 | result=[1,2,3,4] | Hang it behind the 3.
6 | | Nothing is behind it: list 3 is finished.
2 | node=5 | From list 2.
3 | heap=[6] | It leaves the heap.
5 | result=[1,2,3,4,5] | Hang it behind the 4.
6 | heap=[6,8] | Behind it is 8.
2 | node=6 | From list 1.
3 | heap=[8] | It leaves the heap.
5 | result=[1,2,3,4,5,6] | Hang it behind the 5.
6 | | List 1 is finished.
2 | node=8 | The last node.
3 | heap=[] | The heap is empty now.
5 | result=[1,2,3,4,5,6,8] | Hang it behind the 6.
6 | | List 2 is finished.
8 | -node | Skip the dummy, and return the node 1.
```

### Why does it work?

**Every pop gives the smallest node that's left.** All the nodes that we haven't taken are at a front or behind one. Behind a front, the values are at least as big. So nothing is smaller than the smallest front.

**Nothing is lost.** When a node leaves the heap, the node behind it comes in. So every node gets its turn.

**The list ends correctly.** The last node that we pop has nothing behind it, or we would have pushed something. So its `next` is already null.

### Time and space

**Time: O(N log k).** Every one of the N nodes is pushed once and popped once. The heap never has more than k nodes, so each of these steps takes O(log k).

In our example with 1,000 lists and 100 nodes each, that's about 100,000 · 10 = 1,000,000 steps, instead of 50,000,000.

**Space: O(k)** for the heap. We use the old nodes again, and create only the dummy.

## Compare the approaches

N is the number of all the nodes, and k is the number of lists.

| Approach | Time | Space | When is it good? |
| --- | --- | --- | --- |
| Collect and sort | O(N log N) | O(N) | the simplest code |
| One after the other | O(N · k) | O(1) | only a few lists |
| **Min-heap** | **O(N log k)** | O(k) | many lists |

## Edge cases

### No lists, or only empty ones

`lists = []` or `lists = [null, null]`: nothing is pushed. The loop doesn't run, and `dummy.next` is still null. That's the right answer.

### Only one list

The heap always has one node. Every node is pushed and popped, and the list stays as it was.

### Equal values

```diagram
title: 1 → 1 and 1
list list 1: [1] -> [1] -> null
list list 2: [1] -> null
list result: [1] -> [1] -> [1] -> null
text: It doesn't matter which 1 comes first. All three are in the result.
```

### One long and one short list

`[5]` and `[1, 2, 3, 9]`: the 5 waits in the heap, until 1, 2 and 3 are done. Then it's the smallest. After that, only list 2 is left.

## Common mistakes

> [!MISTAKE]
> **Pushing empty lists.** An empty list has no front. Asking it for its value crashes the program.

> [!MISTAKE]
> **Pushing all the nodes at once.** The result is right, but the heap has N nodes instead of k. That's O(N log N) again.

> [!MISTAKE]
> **Forgetting the comparison by value.** Without it, C++ compares the addresses of the nodes, and the order is random.

> [!MISTAKE]
> **Leaving out the list number in Python.** It works until two values are equal. Then Python tries to compare two nodes, and stops with an error.

> [!MISTAKE]
> **Returning the dummy.** The answer starts behind it: `dummy.next`.

## In an interview

### How to recognise it

- Several **sorted** lists, arrays or files have to become one.
- "The next smallest one is always at one of the fronts": put the fronts into a min-heap.

### What to say

1. "The smallest node must be one of the k fronts, because every list is sorted."
2. "I keep the fronts in a min-heap. I pop the smallest, append it, and push its next node."
3. "Every node goes through a heap with at most k nodes. That's O(N log k) time and O(k) space."

### Questions they may ask next

**"Can you do it without a heap?"** Yes: merge the lists in pairs. First 1 with 2, 3 with 4, and so on. Then merge the results in pairs, until one list is left:

```diagram
title: Merging in pairs, with 4 lists
step: Start
array lists: A, B, C, D
step: Round 1: two merges
array lists: A+B, C+D
step: Round 2: one merge
array lists: A+B+C+D | hit: 0
text: The number of lists halves in every round, so there are about log k rounds. Each round touches every node at most once. That's O(N log k) too, without a heap.
```

**"What if the lists are huge files that don't fit into the memory?"** The heap needs only one value per file. Read the next value of a file only when its front leaves. Big sorting programs work like that.

**"What if the lists were arrays?"** Store the value, the number of the array and the index in the heap. Then push index + 1.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Merge Two Sorted Lists | the same with two fronts |
| Find K Pairs with Smallest Sums | the fronts of the rows in a min-heap |
| Smallest Range Covering Elements from K Lists | one front per list |
| Kth Smallest Element in a Sorted Matrix | k sorted rows |

## Check yourself

```quiz
There are 4 lists with 50 nodes each. How many nodes can be in the heap at the same time?
+ 4
- 50
- 200
> One front per list.
```

```quiz
The fronts are 7, 3 and 5. Behind the 3 is a 4. What's in the heap after one round?
- 7 and 5
+ 7, 5 and 4
- 7, 5, 4 and 3
> 3 leaves, and the node behind it comes in.
```

```quiz
What do we do when the node that we popped has nothing behind it?
- Push null
+ Nothing: its list is finished
- Stop the loop
> The other lists go on until the heap is empty.
```

```quiz
Why is merging one list after the other slower?
+ The first nodes are walked through again and again
- It creates too many new nodes
- The result isn't sorted
> The result gets longer, and every merge starts at its front.
```

```quiz
What's the time of the heap solution, with N nodes in k lists?
- O(N · k)
- O(k log N)
+ O(N log k)
> N pushes and pops, in a heap with at most k nodes.
```
