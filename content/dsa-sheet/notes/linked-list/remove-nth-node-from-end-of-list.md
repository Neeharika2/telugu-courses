## The problem

You get `head`, the first node of a linked list, and a number `n`. Remove the **nth node counted from the end** and return the head of the list. `n` is always between 1 and the length of the list.

> [!EXAMPLE]
> **Input:** 5 → 3 → 8 → 1 → 9 → null, n = 2
>
> **Output:** 5 → 3 → 8 → 9 → null
>
> Counted from the end, 9 is the 1st node and 1 is the 2nd. So the node 1 is removed.

## What does "remove" need?

A node is removed by making the node **before** it skip over it:

```boxes
title: removing the node 1
before = 8 → 1 → 9 : the link goes to node 1
after = 8 → 9 : node 8 now links straight to node 9
```

So we must stop at the node **before** the one to remove. In this example that's node 8.

But what if the **first** node has to go? Nothing comes before it. That's why every approach here starts with a **dummy** node in front of the head. Then every real node has a node before it.

## 1. Brute force: store every node

**Idea.** In an array, counting from the end is easy. So put the dummy and all the nodes in an array.

1. Add the dummy and every node to `nodes`.
2. The node to remove is at index `size - n`. The one before it is at `size - n - 1`.
3. Make that earlier node skip the next one.

**On the example:** nodes = [dummy, 5, 3, 8, 1, 9], so the size is 6. The node to remove is at index 6 − 2 = 4 (node 1). The one before it is at index 3 (node 8), so node 8 now links to node 9.

```code
--- C++
ListNode* removeNthFromEnd(ListNode* head, int n) {
    ListNode dummy(0);
    dummy.next = head;
    vector<ListNode*> nodes;
    for (ListNode* cur = &dummy; cur; cur = cur->next) {
        nodes.push_back(cur);
    }
    ListNode* before = nodes[nodes.size() - n - 1];
    before->next = before->next->next;
    return dummy.next;
}
--- Java
static ListNode removeNthFromEnd(ListNode head, int n) {
    ListNode dummy = new ListNode(0);
    dummy.next = head;
    List<ListNode> nodes = new ArrayList<>();
    for (ListNode cur = dummy; cur != null; cur = cur.next) {
        nodes.add(cur);
    }
    ListNode before = nodes.get(nodes.size() - n - 1);
    before.next = before.next.next;
    return dummy.next;
}
--- Python
def remove_nth_from_end(head: Optional[ListNode],
                        n: int) -> Optional[ListNode]:
    dummy = ListNode(0, head)
    nodes = []
    cur = dummy
    while cur:
        nodes.append(cur)
        cur = cur.next
    before = nodes[len(nodes) - n - 1]
    before.next = before.next.next
    return dummy.next
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(L)** | One walk. L is the length of the list. |
| Space | **O(L)** | The array holds a link to every node. |

**What slows it down:** the array stores every node, and we use only one of them.

## 2. Better: count, then walk again

**Idea.** If the list has L nodes, the nth node from the end has L − n nodes before it. So count first, then walk straight to the right place.

1. Count the nodes: L.
2. Start at the dummy and take `L - n` steps. You're now at the node **before** the one to remove.
3. Make it skip the next node.

**On the example:** L = 5, so take 5 − 2 = 3 steps from the dummy: 5, 3, 8. We're at node 8, just before node 1.

```code
--- C++
ListNode* removeNthFromEnd(ListNode* head, int n) {
    int length = 0;
    for (ListNode* cur = head; cur; cur = cur->next) length++;

    ListNode dummy(0);
    dummy.next = head;
    ListNode* before = &dummy;
    for (int step = 0; step < length - n; step++) before = before->next;
    before->next = before->next->next;
    return dummy.next;
}
--- Java
static ListNode removeNthFromEnd(ListNode head, int n) {
    int length = 0;
    for (ListNode cur = head; cur != null; cur = cur.next) length++;

    ListNode dummy = new ListNode(0);
    dummy.next = head;
    ListNode before = dummy;
    for (int step = 0; step < length - n; step++) before = before.next;
    before.next = before.next.next;
    return dummy.next;
}
--- Python
def remove_nth_from_end(head: Optional[ListNode],
                        n: int) -> Optional[ListNode]:
    length = 0
    cur = head
    while cur:
        length += 1
        cur = cur.next

    dummy = ListNode(0, head)
    before = dummy
    for _ in range(length - n):
        before = before.next
    before.next = before.next.next
    return dummy.next
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(L)** | One walk to count, and up to one more to reach the place. |
| Space | **O(1)** | A counter and two pointers. |

**What slows it down:** it walks the list **twice**. LeetCode's follow-up asks for one walk.

## 3. Optimal: two pointers, n nodes apart

**Idea.** Let `fast` start **n nodes ahead** of `slow`, and then move both at the same speed. The distance between them never changes. So when `fast` is at the **last** node, `slow` is n nodes before it, which is exactly the node before the one to remove.

1. Put both pointers at the dummy.
2. Move `fast` n steps ahead.
3. Move both one step at a time until `fast` is at the last node (`fast->next` is null).
4. `slow` is now just before the node to remove. Make it skip that node.

### Dry run

```trace
title: 5 → 3 → 8 → 1 → 9 → null, n = 2
lang: cpp
ListNode dummy(0);
dummy.next = head;
ListNode *slow = &dummy, *fast = &dummy;
for (int i = 0; i < n; i++) fast = fast->next;
while (fast->next) {
    slow = slow->next;
    fast = fast->next;
}
slow->next = slow->next->next;
return dummy.next;
===
2 | list=[dummy,5,3,8,1,9] n=2 | Put a dummy node in front of the list.
3 | slow=0@list fast=0@list | Both pointers start at the dummy.
4 | fast=2@list | Move fast 2 steps ahead, to node 3. From now on the gap stays 2.
5 | | Nodes come after fast: go on.
6 | slow=1@list | slow goes to node 5.
7 | fast=3@list | fast goes to node 8.
6 | slow=2@list | slow goes to node 3.
7 | fast=4@list | fast goes to node 1.
6 | slow=3@list | slow goes to node 8.
7 | fast=5@list | fast goes to node 9.
5 | | fast is at the last node: stop. slow is just before node 1.
9 | -fast list=[dummy,5,3,8,9] | Node 8 skips node 1 and links to node 9.
10 | -slow | Return what comes after the dummy: 5 → 3 → 8 → 9.
```

```code
--- C++
ListNode* removeNthFromEnd(ListNode* head, int n) {
    ListNode dummy(0);
    dummy.next = head;
    ListNode *slow = &dummy, *fast = &dummy;
    for (int i = 0; i < n; i++) fast = fast->next;
    while (fast->next) {
        slow = slow->next;
        fast = fast->next;
    }
    slow->next = slow->next->next;
    return dummy.next;
}
--- Java
static ListNode removeNthFromEnd(ListNode head, int n) {
    ListNode dummy = new ListNode(0);
    dummy.next = head;
    ListNode slow = dummy, fast = dummy;
    for (int i = 0; i < n; i++) fast = fast.next;
    while (fast.next != null) {
        slow = slow.next;
        fast = fast.next;
    }
    slow.next = slow.next.next;
    return dummy.next;
}
--- Python
def remove_nth_from_end(head: Optional[ListNode],
                        n: int) -> Optional[ListNode]:
    dummy = ListNode(0, head)
    slow = fast = dummy
    for _ in range(n):
        fast = fast.next
    while fast.next:
        slow = slow.next
        fast = fast.next
    slow.next = slow.next.next
    return dummy.next
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(L)** | `fast` walks through the list once. |
| Space | **O(1)** | A dummy node and two pointers. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Store every node | O(L) | O(L) | To state the idea. |
| Count, then walk | O(L), two walks | O(1) | Simple, and fine if two walks are allowed. |
| **Two pointers, n apart** | **O(L), one walk** | **O(1)** | The expected answer. |

## Important points

> [!IMPORTANT]
> "The nth from the end" in one walk means **two pointers with a fixed gap**. When the front one reaches the end, the back one is in the right place.

> [!NOTE]
> See what the dummy does when n equals the length. `fast` goes straight to the last node, the loop never runs, and `slow` is still at the dummy. The dummy then skips the first node. No special case is needed.

> [!INTERVIEW]
> In C++, the removed node stays in memory until you `delete` it. Say so, even if you leave it out. Java and Python clean it up for you.

## Common mistakes

> [!MISTAKE]
> Returning `head` instead of `dummy.next`. If the first node was the one removed, `head` still points to it.

> [!MISTAKE]
> Stopping when `fast` is null. Then slow has gone one node too far: it's **on** the node to remove, not before it.

> [!MISTAKE]
> Leaving out the dummy. Removing the first node then needs its own `if`, and that's easy to forget.

## Check yourself

```quiz
The list is 4 → 6 → 2 → null and n = 3. Where is slow when the node is removed?
+ At the dummy node
- At node 4
- At node 6
> The 3rd node from the end is the first node, 4. The node before it is the dummy.
```
