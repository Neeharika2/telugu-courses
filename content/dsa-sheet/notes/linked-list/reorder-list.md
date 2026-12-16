## The problem

You get `head`, the first node of a linked list. Change the order of the nodes to: **first, last, second, second last, third, …** and so on. Move the **nodes** themselves; don't copy values between them. Nothing is returned.

> [!EXAMPLE]
> **Input:** 1 → 2 → 3 → 4 → 5 → null
>
> **Output:** 1 → 5 → 2 → 4 → 3 → null

> [!EXAMPLE]
> **Input:** 1 → 2 → 3 → 4 → null
>
> **Output:** 1 → 4 → 2 → 3 → null

## 1. Brute force: store every node

**Idea.** We need nodes from both ends, but a linked list can't go backwards. An array can. Put the nodes in an array and link them from both ends inwards.

1. Add every node to `nodes`.
2. Put `l` at the first node and `r` at the last.
3. Link `nodes[l]` to `nodes[r]` and move l forward. Then link `nodes[r]` to the new `nodes[l]` and move r back.
4. Stop when l and r meet. That node is the last one now, so link it to null.

**On the first example:** link 1 to 5, 5 to 2, 2 to 4 and 4 to 3. Now l and r meet at node 3, so 3 links to null. The list is **1 → 5 → 2 → 4 → 3**.

```code
--- C++
void reorderList(ListNode* head) {
    vector<ListNode*> nodes;
    for (ListNode* cur = head; cur; cur = cur->next) nodes.push_back(cur);
    int l = 0, r = (int)nodes.size() - 1;
    while (l < r) {
        nodes[l]->next = nodes[r];
        l++;
        if (l == r) break;
        nodes[r]->next = nodes[l];
        r--;
    }
    nodes[l]->next = nullptr;
}
--- Java
static void reorderList(ListNode head) {
    List<ListNode> nodes = new ArrayList<>();
    for (ListNode cur = head; cur != null; cur = cur.next) nodes.add(cur);
    int l = 0, r = nodes.size() - 1;
    while (l < r) {
        nodes.get(l).next = nodes.get(r);
        l++;
        if (l == r) break;
        nodes.get(r).next = nodes.get(l);
        r--;
    }
    nodes.get(l).next = null;
}
--- Python
def reorder_list(head: ListNode) -> None:
    nodes = []
    cur = head
    while cur:
        nodes.append(cur)
        cur = cur.next
    l, r = 0, len(nodes) - 1
    while l < r:
        nodes[l].next = nodes[r]
        l += 1
        if l == r:
            break
        nodes[r].next = nodes[l]
        r -= 1
    nodes[l].next = None
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One walk to store the nodes, and one to link them. |
| Space | **O(n)** | The array holds a link to every node. |

**What slows it down:** the array is there only so we can read the second half **backwards**. If we **reverse** that half, we can read it forwards and need no array.

## 2. Optimal: middle, reverse, merge

**Idea.** The answer takes nodes in turn from two lists: the first half, and the second half **reversed**.

```boxes
title: 1 → 2 → 3 → 4 → 5
first half = 1 → 2 → 3 : as it is
second half = 4 → 5 : still in the old order
second half, reversed = 5 → 4 : last node first
answer = 1 → 5 → 2 → 4 → 3 : one from each, in turn
```

1. **Find the middle** with slow and fast pointers.
2. **Reverse** everything after the middle. Call the result `second`.
3. **Cut** the list after the middle: `slow->next = null`.
4. **Merge in turn.** While `second` still has nodes:
   - save what comes after each front node: `next1` and `next2`
   - link `first` to `second`, and `second` to `next1`
   - move both pointers to the saved nodes

With an odd count, the first half has one node more. It's the last node of the answer, and it's already in place.

### Dry run

`head` shows the whole list, as far as it's linked.

```trace
title: 1 → 2 → 3 → 4 → 5 → null
lang: cpp
ListNode *slow = head, *fast = head;
while (fast && fast->next) {
    slow = slow->next;
    fast = fast->next->next;
}
ListNode* second = reverseList(slow->next);
slow->next = nullptr;
ListNode* first = head;
while (second) {
    ListNode* next1 = first->next;
    ListNode* next2 = second->next;
    first->next = second;
    second->next = next1;
    first = next1;
    second = next2;
}
===
1 | list=[1,2,3,4,5] slow=0@list fast=0@list | Step 1: find the middle.
3 | slow=1@list | slow goes to node 2.
4 | fast=2@list | fast goes to node 3.
3 | slow=2@list | slow goes to node 3.
4 | fast=4@list | fast is at the last node: the loop ends. The middle is node 3.
6 | -fast second=5→4→null | Step 2: reverse what comes after node 3.
7 | -list -slow head=1→2→3→null | Step 3: cut the list after node 3.
8 | first=1→2→3→null | Step 4: merge. Start at the front of both halves.
10 | next1=2→3→null | Save what comes after node 1.
11 | next2=4→null | Save what comes after node 5.
12 | first=1→5→4→null head=1→5→4→null | Link node 1 to node 5.
13 | second=5→2→3→null first=1→5→2→3→null head=1→5→2→3→null | Link node 5 to node 2.
14 | first=2→3→null | Move on in the first half.
15 | second=4→null | Move on in the second half.
10 | next1=3→null | Save what comes after node 2.
11 | next2=null | Nothing comes after node 4.
12 | first=2→4→null head=1→5→2→4→null | Link node 2 to node 4.
13 | second=4→3→null first=2→4→3→null head=1→5→2→4→3→null | Link node 4 to node 3.
14 | first=3→null | Move on.
15 | second=null | The second half is used up: the loop ends.
16 | -next1 -next2 -first -second | Done: 1 → 5 → 2 → 4 → 3.
```

```code
--- C++
ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    while (head) {
        ListNode* next = head->next;
        head->next = prev;
        prev = head;
        head = next;
    }
    return prev;
}

void reorderList(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
    }
    ListNode* second = reverseList(slow->next);
    slow->next = nullptr;  // cut the list in two
    ListNode* first = head;
    while (second) {
        ListNode* next1 = first->next;
        ListNode* next2 = second->next;
        first->next = second;
        second->next = next1;
        first = next1;
        second = next2;
    }
}
--- Java
static ListNode reverseList(ListNode head) {
    ListNode prev = null;
    while (head != null) {
        ListNode next = head.next;
        head.next = prev;
        prev = head;
        head = next;
    }
    return prev;
}

static void reorderList(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    ListNode second = reverseList(slow.next);
    slow.next = null;  // cut the list in two
    ListNode first = head;
    while (second != null) {
        ListNode next1 = first.next;
        ListNode next2 = second.next;
        first.next = second;
        second.next = next1;
        first = next1;
        second = next2;
    }
}
--- Python
def reverse_list(head: Optional[ListNode]) -> Optional[ListNode]:
    prev = None
    while head:
        nxt = head.next
        head.next = prev
        prev = head
        head = nxt
    return prev

def reorder_list(head: ListNode) -> None:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    second = reverse_list(slow.next)
    slow.next = None  # cut the list in two
    first = head
    while second:
        next1, next2 = first.next, second.next
        first.next = second
        second.next = next1
        first, second = next1, next2
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Three short walks: find the middle, reverse, merge. |
| Space | **O(1)** | Only a few pointers. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Store every node | O(n) | O(n) | Simple. Give it first. |
| **Middle, reverse, merge** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!IMPORTANT]
> Nothing here is new. It's three small problems in a row: **Middle of the Linked List**, **Reverse Linked List**, and a merge that takes one node from each side. Many hard list problems are built like this.

> [!NOTE]
> Unlike Merge Two Sorted Lists, this merge doesn't compare values. It just takes turns.

> [!INTERVIEW]
> Write `reverseList` as its own function. The main code then reads like the plan you explained, and each part can be checked alone.

## Common mistakes

> [!MISTAKE]
> Forgetting to cut the list with `slow->next = null`. The middle node then still links to its old neighbour, and with three or more nodes the finished list ends in a **cycle**.

> [!MISTAKE]
> Saving only one of the two next nodes. Both links change in every round, so both must be saved first.

> [!MISTAKE]
> Swapping the values instead of moving the nodes. The question doesn't allow that.

## Check yourself

```quiz
The list is 1 → 2 → 3 → 4 → 5 → 6 → null. What's the second half after it's reversed?
- 6 → 5 → 4
+ 6 → 5
- 5 → 6
> slow stops at node 4, the second of the two middles. After it come 5 → 6, which become 6 → 5. The answer is 1 → 6 → 2 → 5 → 3 → 4.
```
