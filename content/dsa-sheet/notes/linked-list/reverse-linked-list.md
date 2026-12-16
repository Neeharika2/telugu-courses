## The problem

You get `head`, the first node of a linked list. Each node has a value `val` and a link `next` to the following node. **Reverse** the list and return its new first node.

> [!EXAMPLE]
> **Input:** 1 → 2 → 3 → 4 → null
>
> **Output:** 4 → 3 → 2 → 1 → null

The list can also be empty. Then return null.

## 1. Brute force: copy the values

**Idea.** We can't walk a list backwards, but we can walk an **array** backwards. So save the values first, then write them back in the opposite order.

1. Walk through the list and store every value in `vals`.
2. Walk through the list again. Take the values from the **end** of `vals` and write them into the nodes.
3. Return the same head. The nodes haven't moved; only their values changed.

**On the example:** vals = [1, 2, 3, 4]. On the second walk, node 1 gets 4, node 2 gets 3, node 3 gets 2 and node 4 gets 1. The list now reads **4 → 3 → 2 → 1**.

```code
--- C++
ListNode* reverseList(ListNode* head) {
    vector<int> vals;
    for (ListNode* cur = head; cur; cur = cur->next) {
        vals.push_back(cur->val);
    }
    for (ListNode* cur = head; cur; cur = cur->next) {
        cur->val = vals.back();
        vals.pop_back();
    }
    return head;
}
--- Java
static ListNode reverseList(ListNode head) {
    Deque<Integer> vals = new ArrayDeque<>();
    for (ListNode cur = head; cur != null; cur = cur.next) {
        vals.push(cur.val);
    }
    for (ListNode cur = head; cur != null; cur = cur.next) {
        cur.val = vals.pop();
    }
    return head;
}
--- Python
def reverse_list(head: Optional[ListNode]) -> Optional[ListNode]:
    vals = []
    cur = head
    while cur:
        vals.append(cur.val)
        cur = cur.next
    cur = head
    while cur:
        cur.val = vals.pop()
        cur = cur.next
    return head
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Two walks over n nodes. |
| Space | **O(n)** | `vals` holds a copy of every value. |

**What slows it down:** the time is fine, but the extra array isn't needed. Interviewers also want to see the **links** change, not the values. In real code a node can hold a lot of data, and copying all of it is wasteful.

## 2. Optimal: turn each link around

**Idea.** Keep the nodes where they are and make every link point the other way: to the node **before** it.

Three pointers are enough:

```boxes
title: in the middle of the work, at node 3
prev = 2 → 1 → null : done : the part that's already reversed
cur = 3 → 4 → null : now : the node whose link we turn
next = 4 → null : saved : so the rest isn't lost
```

1. Start with `prev = null` and `cur = head`. The first node will become the last one, so it must point to null.
2. While `cur` isn't null, do four small steps, always in this order:
   - **save:** `next = cur->next`
   - **turn:** `cur->next = prev`
   - **move prev:** `prev = cur`
   - **move cur:** `cur = next`
3. When `cur` is null, every link is turned. `prev` is at the old last node: return it.

### Dry run

Each box shows a pointer and the chain of nodes you'd meet by walking from it.

```trace
title: 1 → 2 → 3 → 4 → null
lang: cpp
ListNode* prev = nullptr;
ListNode* cur = head;
while (cur) {
    ListNode* next = cur->next;
    cur->next = prev;
    prev = cur;
    cur = next;
}
return prev;
===
1 | prev=null | Nothing is reversed yet.
2 | cur=1→2→3→4→null | Start at the first node.
4 | next=2→3→4→null | Save the rest of the list.
5 | cur=1→null | Turn the link: node 1 points to null. It will be the last node.
6 | prev=1→null | The reversed part is now 1.
7 | cur=2→3→4→null | Go on with the saved part.
4 | next=3→4→null | Save the rest.
5 | cur=2→1→null | Turn the link: node 2 points back to node 1.
6 | prev=2→1→null | The reversed part is now 2 → 1.
7 | cur=3→4→null | Go on.
4 | next=4→null | Save the rest.
5 | cur=3→2→1→null | Node 3 points back to node 2.
6 | prev=3→2→1→null | The reversed part is now 3 → 2 → 1.
7 | cur=4→null | Go on.
4 | next=null | Nothing comes after node 4.
5 | cur=4→3→2→1→null | Node 4 points back to node 3.
6 | prev=4→3→2→1→null | All four nodes are reversed.
7 | cur=null | There are no more nodes.
9 | -next | cur is null, so the loop ends. Return prev: 4 → 3 → 2 → 1.
```

```code
--- C++
ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* cur = head;
    while (cur) {
        ListNode* next = cur->next;  // save
        cur->next = prev;            // turn
        prev = cur;                  // move both
        cur = next;
    }
    return prev;
}
--- Java
static ListNode reverseList(ListNode head) {
    ListNode prev = null;
    ListNode cur = head;
    while (cur != null) {
        ListNode next = cur.next;  // save
        cur.next = prev;           // turn
        prev = cur;                // move both
        cur = next;
    }
    return prev;
}
--- Python
def reverse_list(head: Optional[ListNode]) -> Optional[ListNode]:
    prev = None
    cur = head
    while cur:
        nxt = cur.next   # save
        cur.next = prev  # turn
        prev = cur       # move both
        cur = nxt
    return prev
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One walk, with four small steps per node. |
| Space | **O(1)** | Three pointers, however long the list is. |

## Also asked: the recursive way

**Idea.** Suppose the list **after** the first node is already reversed. Then only one node is left to fix: the first one must go to the end.

1. If the list is empty or has one node, it's already reversed: return it.
2. Let the function reverse everything after `head`. It returns `newHead`, the old last node.
3. `head->next` is still the second node, which is now the **end** of the reversed part. Make it point to head: `head->next->next = head`.
4. Head is now the last node, so `head->next = null`.

### Dry run of the recursion

```trace
title: 1 → 2 → 3 → null
lang: cpp
frame: reverseList(1)
ListNode* reverseList(ListNode* head) {
    if (!head || !head->next) return head;
    ListNode* newHead = reverseList(head->next);
    head->next->next = head;
    head->next = nullptr;
    return newHead;
}
===
1 | head=node_1 | The first call gets node 1.
3 | call:"reverseList(2)" head=node_2 | First reverse everything after node 1.
3 | call:"reverseList(3)" head=node_3 | First reverse everything after node 2.
2 | | Node 3 has nothing after it: return node 3.
3 | ret newHead=3→null | Back in the call for node 2. The part after it is reversed.
4 | newHead=3→2 | Node 3 now points to node 2. Node 2 still points to node 3 too.
5 | newHead=3→2→null | Cut that old link: node 2 is the end now.
6 | | Return newHead, which is still node 3.
3 | ret newHead=3→2→null | Back in the call for node 1.
4 | newHead=3→2→1 | Node 1 still points to node 2, so its next node gets a link to node 1.
5 | newHead=3→2→1→null | Cut the old link: node 1 is the end now.
6 | | Return node 3: 3 → 2 → 1.
```

```code
--- C++
ListNode* reverseList(ListNode* head) {
    if (!head || !head->next) return head;
    ListNode* newHead = reverseList(head->next);
    head->next->next = head;
    head->next = nullptr;
    return newHead;
}
--- Java
static ListNode reverseList(ListNode head) {
    if (head == null || head.next == null) return head;
    ListNode newHead = reverseList(head.next);
    head.next.next = head;
    head.next = null;
    return newHead;
}
--- Python
def reverse_list(head: Optional[ListNode]) -> Optional[ListNode]:
    if not head or not head.next:
        return head
    new_head = reverse_list(head.next)
    head.next.next = head
    head.next = None
    return new_head
```

It takes O(n) time, but also **O(n) space**: n calls are waiting at the same time.

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Copy the values | O(n) | O(n) | To state the idea. |
| **Turn each link** | **O(n)** | **O(1)** | The expected answer. |
| Recursion | O(n) | O(n) | When the interviewer asks for it. |

## Important points

> [!IMPORTANT]
> Remember the order: **save, turn, move, move**. After the turn, `cur->next` no longer leads to the rest of the list. Only the saved `next` does.

> [!NOTE]
> The empty list needs no special case. `cur` is null from the start, the loop never runs, and `prev`, which is null, is returned.

> [!INTERVIEW]
> Practise this until you can write it without thinking. It's a building block for **Palindrome Linked List**, **Reorder List** and **Reverse Nodes in k-Group**, all in this pattern.

## Common mistakes

> [!MISTAKE]
> Returning `cur` or `head`. At the end, `cur` is null and `head` is the **last** node. The new first node is `prev`.

> [!MISTAKE]
> Turning the link before saving the next node. The rest of the list is lost, and the loop stops after one node.

> [!MISTAKE]
> Forgetting `head->next = null` in the recursive version. The first two nodes then point at each other, and walking the list never ends.

## Check yourself

```quiz
The list is 5 → 6 → 7 → null. After the loop has run twice, where is prev and what can you reach from it?
- 5 → null
+ 6 → 5 → null
- 7 → 6 → 5 → null
> Each round turns one link. After two rounds, 5 and 6 are reversed, and cur is at node 7.
```
