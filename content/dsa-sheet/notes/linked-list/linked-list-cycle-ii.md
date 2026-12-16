## The problem

In some linked lists, the last node doesn't point to null. It points **back** to an earlier node, so walking along the list never ends. That's a **cycle**.

You get `head`. Return the **node where the cycle begins**. If there's no cycle, return null. Don't change the list.

> [!EXAMPLE]
> **Input:** 7 → 1 → 4 → 9 → 2 → 6, and node 6 points back to node 4
>
> **Output:** the node 4
>
> Walking gives 7, 1, 4, 9, 2, 6, 4, 9, 2, 6, 4, … The first node you meet again is 4.

LeetCode describes the cycle with a number `pos`. It's only there to explain the test: your function doesn't receive it.

## 1. Brute force: remember every node

**Idea.** Walk through the list and remember each node you visit. The first node you meet **for the second time** is where the cycle begins.

1. Create an empty set `seen`.
2. At each node: if it's already in `seen`, return it. Otherwise add it and move on.
3. If you reach null, there's no cycle: return null.

**On the example:** 7, 1, 4, 9, 2 and 6 are all new. After 6 comes 4, which is already in the set → return the node **4**.

```code
--- C++
ListNode* detectCycle(ListNode* head) {
    unordered_set<ListNode*> seen;
    for (ListNode* cur = head; cur; cur = cur->next) {
        if (seen.count(cur)) return cur;
        seen.insert(cur);
    }
    return nullptr;
}
--- Java
static ListNode detectCycle(ListNode head) {
    Set<ListNode> seen = new HashSet<>();
    for (ListNode cur = head; cur != null; cur = cur.next) {
        if (seen.contains(cur)) return cur;
        seen.add(cur);
    }
    return null;
}
--- Python
def detect_cycle(head: Optional[ListNode]) -> Optional[ListNode]:
    seen = set()
    cur = head
    while cur:
        if cur in seen:
            return cur
        seen.add(cur)
        cur = cur.next
    return None
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Every node is visited once, plus one more step. |
| Space | **O(n)** | The set can hold all n nodes. |

**What slows it down:** the time is already good, but the set grows with the list. LeetCode's follow-up asks for **O(1)** space.

## 2. Optimal: slow and fast pointers

This method is called **Floyd's cycle finding**. It has two parts.

### Part 1: is there a cycle?

Move `slow` by 1 node and `fast` by 2.

- **No cycle:** fast reaches null. Return null.
- **A cycle:** both end up going round in it. In every round, fast comes **one node closer** to slow from behind. So it can't jump over slow: it must land on the same node.

### Part 2: where does it begin?

When they meet, do this:

1. Put a new pointer `p` at the head. Leave `slow` where they met.
2. Move both by **1** node at a time.
3. The node where `p` and `slow` meet is the **beginning of the cycle**.

### Why does part 2 work?

It looks like magic, but it takes only a few lines. Call the number of steps from the head to the beginning of the cycle **L**.

1. Say they met after slow took **k** steps. Fast took twice as many: 2k.
2. Both are at the same node, so the extra k steps of fast were only **full laps** of the cycle. So taking k steps inside the cycle brings you back to the same node.
3. Now p walks **L** steps from the head. It's at the beginning of the cycle.
4. In the same time, slow also walks L steps. In total it has taken **k + L** steps from the head. That's L steps, which lead to the beginning, plus k steps of full laps, which change nothing. So slow is at the beginning too.

They can't meet earlier, because until then p isn't in the cycle yet.

```boxes
title: the numbers in our example
L = 2 steps : 7 → 1 → 4 : from the head to the beginning
one lap = 4 steps : 4 → 9 → 2 → 6 → back to 4
k = 4 steps : slow's steps until they met : exactly one full lap
```

### Dry run

The row shows the nodes in order. After position 5 (node 6), the next node is position 2 (node 4).

```trace
title: 7 → 1 → 4 → 9 → 2 → 6 → back to 4
lang: cpp
ListNode *slow = head, *fast = head;
while (fast && fast->next) {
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
1 | list=[7,1,4,9,2,6] slow=0@list fast=0@list | Part 1: both start at the head.
3 | slow=1@list | slow takes one step, to node 1.
4 | fast=2@list | fast takes two steps, to node 4.
5 | | They're at different nodes: go on.
3 | slow=2@list | slow goes to node 4.
4 | fast=4@list | fast goes past 9 to node 2.
5 | | Different nodes: go on.
3 | slow=3@list | slow goes to node 9.
4 | fast=2@list | fast goes past 6, and then back to node 4.
5 | | Different nodes: go on.
3 | slow=4@list | slow goes to node 2.
4 | fast=4@list | fast goes past 9 to node 2.
5 | | The same node: there is a cycle. slow took k = 4 steps.
6 | -fast p=0@list | Part 2: put p at the head. slow stays at node 2.
7 | | p is at 7 and slow is at 2: not the same.
8 | p=1@list | p goes to node 1.
9 | slow=5@list | slow goes to node 6.
7 | | Not the same yet.
8 | p=2@list | p goes to node 4.
9 | slow=2@list | slow goes from node 6 back to node 4.
7 | | They meet at node 4.
11 | | Return node 4, the beginning of the cycle.
```

```code
--- C++
ListNode* detectCycle(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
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
    return nullptr;
}
--- Java
static ListNode detectCycle(ListNode head) {
    ListNode slow = head, fast = head;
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
    return null;
}
--- Python
def detect_cycle(head: Optional[ListNode]) -> Optional[ListNode]:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:         # part 1: there is a cycle
            p = head             # part 2: find its beginning
            while p is not slow:
                p = p.next
                slow = slow.next
            return p
    return None
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | slow takes at most n steps before they meet, and at most n more in part 2. |
| Space | **O(1)** | Three pointers. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Remember every node | O(n) | O(n) | To state the idea. |
| **Slow and fast** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!IMPORTANT]
> The node where slow and fast meet is usually **not** the beginning of the cycle. In the dry run they met at node 2, but the cycle begins at node 4. Part 2 is always needed.

> [!NOTE]
> **Linked List Cycle** (LeetCode 141) asks only whether there's a cycle. That's part 1 alone: return true when they meet, and false when fast reaches the end.

> [!INTERVIEW]
> Expect the question "why does restarting from the head work?". Remember the key sentence: **fast took k extra steps, and those were full laps**. **Find the Duplicate Number** can be solved in the same way.

## Common mistakes

> [!MISTAKE]
> Comparing `slow` and `fast` **before** moving them. Both start at the head, so they'd be equal at once. Move first, then compare.

> [!MISTAKE]
> Comparing values instead of nodes. Two different nodes can hold the same value. Compare the nodes themselves: `slow == fast`, not `slow->val == fast->val`.

> [!MISTAKE]
> Moving by 2 in part 2. There, both pointers take **one** step at a time.

## Check yourself

```quiz
The last node points back to the head, so the whole list is a cycle of n nodes. Where do slow and fast meet?
+ At the head
- At the middle node
- At the last node
> The extra steps of fast must be full laps of n, so slow has taken n steps, which brings it back to the head. In part 2, p is already equal to slow, and the head is returned at once.
```
