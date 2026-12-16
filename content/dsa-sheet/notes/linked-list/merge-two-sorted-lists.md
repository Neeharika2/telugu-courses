## The problem

You get two linked lists, `a` and `b`. Each one is already **sorted** from small to big. Join them into **one sorted list** and return its first node. Either list can be empty.

> [!EXAMPLE]
> **Input:** a = 1 → 3 → 8 → null, b = 2 → 3 → 5 → null
>
> **Output:** 1 → 2 → 3 → 3 → 5 → 8 → null

## 1. Brute force: collect and sort

**Idea.** Ignore that the lists are sorted. Put all the values in one array, sort it, and build a new list.

1. Walk through a, then b, and add every value to `vals`.
2. Sort `vals`.
3. Create one new node for each value and link them in order.

**On the example:** vals = [1, 3, 8, 2, 3, 5]. Sorted, that's [1, 2, 3, 3, 5, 8]. The new list is **1 → 2 → 3 → 3 → 5 → 8**.

```code
--- C++
ListNode* mergeTwoLists(ListNode* a, ListNode* b) {
    vector<int> vals;
    for (ListNode* cur = a; cur; cur = cur->next) vals.push_back(cur->val);
    for (ListNode* cur = b; cur; cur = cur->next) vals.push_back(cur->val);
    sort(vals.begin(), vals.end());

    ListNode dummy(0);
    ListNode* tail = &dummy;
    for (int v : vals) {
        tail->next = new ListNode(v);
        tail = tail->next;
    }
    return dummy.next;
}
--- Java
static ListNode mergeTwoLists(ListNode a, ListNode b) {
    List<Integer> vals = new ArrayList<>();
    for (ListNode cur = a; cur != null; cur = cur.next) vals.add(cur.val);
    for (ListNode cur = b; cur != null; cur = cur.next) vals.add(cur.val);
    Collections.sort(vals);

    ListNode dummy = new ListNode(0);
    ListNode tail = dummy;
    for (int v : vals) {
        tail.next = new ListNode(v);
        tail = tail.next;
    }
    return dummy.next;
}
--- Python
def merge_two_lists(a: Optional[ListNode],
                    b: Optional[ListNode]) -> Optional[ListNode]:
    vals = []
    for cur in (a, b):
        while cur:
            vals.append(cur.val)
            cur = cur.next
    vals.sort()

    dummy = tail = ListNode(0)
    for v in vals:
        tail.next = ListNode(v)
        tail = tail.next
    return dummy.next
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O((m + n) · log(m + n))** | Sorting all the values. m and n are the lengths of the lists. |
| Space | **O(m + n)** | The array and the new nodes. |

**What slows it down:** it sorts numbers that are **already in order** inside each list. The smallest number left is always at the front of a or at the front of b, so one comparison is enough to find it.

## 2. Better: recursion

**Idea.** Compare the two front nodes. The smaller one comes first in the answer. What follows it is the **same problem** again, with one node fewer.

1. If a is empty, the answer is b. If b is empty, the answer is a.
2. If `a->val <= b->val`: a's node comes first. Its next node is the merge of the **rest of a** with b.
3. Otherwise b's node comes first. Its next node is the merge of a with the **rest of b**.

**On the example:** 1 comes first, then merge (3 → 8, 2 → 3 → 5). 2 comes next, then merge (3 → 8, 3 → 5). This goes on until b is empty. What's left of a, the node 8, goes at the end. The answer is **1 → 2 → 3 → 3 → 5 → 8**.

```code
--- C++
ListNode* mergeTwoLists(ListNode* a, ListNode* b) {
    if (!a) return b;
    if (!b) return a;
    if (a->val <= b->val) {
        a->next = mergeTwoLists(a->next, b);
        return a;
    }
    b->next = mergeTwoLists(a, b->next);
    return b;
}
--- Java
static ListNode mergeTwoLists(ListNode a, ListNode b) {
    if (a == null) return b;
    if (b == null) return a;
    if (a.val <= b.val) {
        a.next = mergeTwoLists(a.next, b);
        return a;
    }
    b.next = mergeTwoLists(a, b.next);
    return b;
}
--- Python
def merge_two_lists(a: Optional[ListNode],
                    b: Optional[ListNode]) -> Optional[ListNode]:
    if not a:
        return b
    if not b:
        return a
    if a.val <= b.val:
        a.next = merge_two_lists(a.next, b)
        return a
    b.next = merge_two_lists(a, b.next)
    return b
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m + n)** | Each call puts one node in its place. |
| Space | **O(m + n)** | Up to m + n calls wait on the call stack. |

**What slows it down:** nothing is copied any more, but all those waiting calls still use memory. With very long lists they can even overflow the stack. A loop does the same work without them.

## 3. Optimal: a dummy node and a tail

**Idea.** Build the answer from left to right. `tail` is always the last node of the finished part. In each round, hook the smaller front node behind it.

The first node would be a special case, because there's no tail yet. A **dummy** node in front removes that problem:

```boxes
title: after two rounds
finished part = dummy → 1 → 2 : tail is at node 2
a = 3 → 8 → null : what's left of a
b = 3 → 5 → null : what's left of b
```

1. Create `dummy` and set `tail` to it.
2. While **both** lists still have nodes:
   - hook the smaller front node behind tail: `tail->next = a` or `tail->next = b`
   - move that list one node forward
   - move `tail` to the node you've just added
3. One list is now empty. Hook the **whole rest** of the other one behind tail. It's already sorted, so nothing more is needed.
4. Return `dummy.next`, because the dummy itself isn't part of the answer.

### Dry run

`built` shows the finished part, from the dummy up to the newest node.

```trace
title: a = 1 → 3 → 8, b = 2 → 3 → 5
lang: cpp
ListNode dummy(0);
ListNode* tail = &dummy;
while (a && b) {
    if (a->val <= b->val) {
        tail->next = a;
        a = a->next;
    } else {
        tail->next = b;
        b = b->next;
    }
    tail = tail->next;
}
tail->next = a ? a : b;
return dummy.next;
===
1 | a=1→3→8→null b=2→3→5→null built=dummy | The finished part has only the dummy.
2 | tail=dummy | tail is the last node of the finished part.
5 | built=dummy→1 | 1 <= 2: hook node 1 from a.
6 | a=3→8→null | a moves on.
11 | tail=node_1 | tail moves to the new last node.
8 | built=dummy→1→2 | 3 > 2: hook node 2 from b.
9 | b=3→5→null | b moves on.
11 | tail=node_2 |
5 | built=dummy→1→2→3 | 3 <= 3: they're equal, so take the one from a.
6 | a=8→null | a moves on.
11 | tail=node_3 |
8 | built=dummy→1→2→3→3 | 8 > 3: hook node 3 from b.
9 | b=5→null | b moves on.
11 | tail=node_3 | This is the second 3, the one from b.
8 | built=dummy→1→2→3→3→5 | 8 > 5: hook node 5 from b.
9 | b=null | b is empty now.
11 | tail=node_5 |
3 | | b is null: the loop ends.
13 | built=dummy→1→2→3→3→5→8→null | Hook what's left of a: just the node 8.
14 | | Return the node after the dummy: 1 → 2 → 3 → 3 → 5 → 8.
```

```code
--- C++
ListNode* mergeTwoLists(ListNode* a, ListNode* b) {
    ListNode dummy(0);
    ListNode* tail = &dummy;
    while (a && b) {
        if (a->val <= b->val) {
            tail->next = a;
            a = a->next;
        } else {
            tail->next = b;
            b = b->next;
        }
        tail = tail->next;
    }
    tail->next = a ? a : b;
    return dummy.next;
}
--- Java
static ListNode mergeTwoLists(ListNode a, ListNode b) {
    ListNode dummy = new ListNode(0);
    ListNode tail = dummy;
    while (a != null && b != null) {
        if (a.val <= b.val) {
            tail.next = a;
            a = a.next;
        } else {
            tail.next = b;
            b = b.next;
        }
        tail = tail.next;
    }
    tail.next = a != null ? a : b;
    return dummy.next;
}
--- Python
def merge_two_lists(a: Optional[ListNode],
                    b: Optional[ListNode]) -> Optional[ListNode]:
    dummy = tail = ListNode(0)
    while a and b:
        if a.val <= b.val:
            tail.next = a
            a = a.next
        else:
            tail.next = b
            b = b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m + n)** | Each round puts one node in its place. |
| Space | **O(1)** | One dummy node and one pointer. The nodes of a and b are reused. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Collect and sort | O((m + n) · log(m + n)) | O(m + n) | To state the idea. |
| Recursion | O(m + n) | O(m + n) | Short to write, fine for small lists. |
| **Dummy and tail** | **O(m + n)** | **O(1)** | The expected answer. |

## Important points

> [!IMPORTANT]
> `dummy` never moves; `tail` does. At the end, `tail` is far from the start, and only `dummy.next` still knows where the answer begins.

> [!NOTE]
> Empty lists need no special case. If a is empty, the loop never runs, and `tail->next = b` gives the whole of b.

> [!INTERVIEW]
> This is the merge step of **merge sort**. The same code is used to sort a linked list, and to merge k sorted lists two at a time.

## Common mistakes

> [!MISTAKE]
> Forgetting `tail = tail->next`. The next node then replaces the one you've just added, and nodes get lost.

> [!MISTAKE]
> Using `while (a || b)`. When one list is empty, reading its `val` crashes. Loop while **both** have nodes, then hook the rest.

> [!MISTAKE]
> Returning `dummy`. The answer would start with an extra 0. Return `dummy.next`.

## Check yourself

```quiz
a = 1 → 2 → null and b = 5 → 6 → 7 → null. How many rounds does the loop run?
+ 2
- 3
- 5
> Nodes 1 and 2 are taken from a, and then a is empty. The rest of b, 5 → 6 → 7, is hooked on in one go.
```
