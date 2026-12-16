## The problem

You get `head`, the first node of a linked list, and a number `k`. Split the list into groups of `k` nodes and **reverse each group**. If fewer than k nodes are left at the end, leave them as they are. Move the **nodes**, not the values, and return the new head.

> [!EXAMPLE]
> **Input:** 1 → 2 → 3 → 4 → 5 → null, k = 2
>
> **Output:** 2 → 1 → 4 → 3 → 5 → null
>
> The groups are 1 → 2 and 3 → 4. Node 5 is alone, so it stays.

> [!EXAMPLE]
> **Input:** 1 → 2 → 3 → 4 → 5 → null, k = 3
>
> **Output:** 3 → 2 → 1 → 4 → 5 → null

## 1. Brute force: store every node

**Idea.** In an array, reversing a block is easy. Put the nodes in an array, reverse each full block, and link everything again.

1. Add every node to `nodes`.
2. For i = 0, k, 2k, …: if a full block of k nodes starts at i, reverse it inside the array.
3. Link each node to the one after it in the array. The last one links to null.
4. Return `nodes[0]`.

**On the first example:** nodes = [1, 2, 3, 4, 5]. After reversing the blocks it's [2, 1, 4, 3, 5]. Linked in this order, that's the answer.

```code
--- C++
ListNode* reverseKGroup(ListNode* head, int k) {
    vector<ListNode*> nodes;
    for (ListNode* cur = head; cur; cur = cur->next) nodes.push_back(cur);
    int n = nodes.size();
    for (int i = 0; i + k <= n; i += k) {
        reverse(nodes.begin() + i, nodes.begin() + i + k);
    }
    for (int i = 0; i + 1 < n; i++) nodes[i]->next = nodes[i + 1];
    nodes[n - 1]->next = nullptr;
    return nodes[0];
}
--- Java
static ListNode reverseKGroup(ListNode head, int k) {
    List<ListNode> nodes = new ArrayList<>();
    for (ListNode cur = head; cur != null; cur = cur.next) nodes.add(cur);
    int n = nodes.size();
    for (int i = 0; i + k <= n; i += k) {
        Collections.reverse(nodes.subList(i, i + k));
    }
    for (int i = 0; i + 1 < n; i++) nodes.get(i).next = nodes.get(i + 1);
    nodes.get(n - 1).next = null;
    return nodes.get(0);
}
--- Python
def reverse_k_group(head: ListNode, k: int) -> ListNode:
    nodes = []
    cur = head
    while cur:
        nodes.append(cur)
        cur = cur.next
    n = len(nodes)
    for i in range(0, n - k + 1, k):
        nodes[i:i + k] = nodes[i:i + k][::-1]
    for i in range(n - 1):
        nodes[i].next = nodes[i + 1]
    nodes[-1].next = None
    return nodes[0]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Every node is stored, moved and linked once. |
| Space | **O(n)** | The array holds a link to every node. |

**What slows it down:** the array holds the whole list, but we work on only k nodes at a time. The follow-up asks for O(1) extra space.

## 2. Optimal: reverse each group in place

**Idea.** Handle one group at a time with the code from **Reverse Linked List**. The new part is joining the reversed group to the rest of the list at **both** ends.

Four names make this clear:

```boxes
title: the first group, k = 2
before = dummy : the node before the group
first = 1 : the group's first node
last = 2 : the group's last node
after = 3 : the node after the group
```

After the group is reversed, `last` is at its front and `first` is at its end. So `before` must link to `last`, and `first` must link to `after`.

1. Put a dummy node in front and set `before` to it.
2. Walk k steps from `before` to find `last`. If the list ends first, the group isn't full: stop.
3. Note `first` and `after`.
4. Reverse the nodes from first to last, starting with **`prev = after`** instead of null. The first node turned is `first`, so it gets linked to `after` at once. That's one of the two ends done.
5. Link `before` to `last`. That's the other end.
6. `first` is now the group's end, so it's the node before the next group: `before = first`. Go to step 2.

### Dry run

```trace
title: 1 → 2 → 3 → 4 → 5 → null, k = 2
lang: cpp
ListNode dummy(0);
dummy.next = head;
ListNode* before = &dummy;
while (true) {
    ListNode* last = before;
    for (int i = 0; i < k && last; i++) last = last->next;
    if (!last) break;
    ListNode* first = before->next;
    ListNode* after = last->next;
    ListNode *prev = after, *cur = first;
    while (cur != after) {
        ListNode* next = cur->next;
        cur->next = prev;
        prev = cur;
        cur = next;
    }
    before->next = last;
    before = first;
}
return dummy.next;
===
2 | k=2 list=dummy→1→2→3→4→5→null | Put a dummy in front of the list.
3 | before=dummy | The first group starts after the dummy.
6 | last=node_2 | Walk 2 steps from the dummy: node 2. The group is full.
8 | first=node_1 | The group starts at node 1.
9 | after=node_3 | Node 3 comes after the group.
10 | -list prev=3→4→5→null cur=1→2→3→4→5→null | Get ready to reverse. prev starts at node 3, not at null.
13 | cur=1→3→4→5→null | Turn node 1: it links to node 3, the node after the group.
14 | prev=1→3→4→5→null | Move prev.
15 | cur=2→3→4→5→null | Move cur to the saved node 2.
13 | cur=2→1→3→4→5→null | Turn node 2: it links to node 1.
14 | prev=2→1→3→4→5→null | Move prev.
15 | cur=3→4→5→null | cur is at node 3, which is `after`: the group is reversed.
17 | -prev -cur list=dummy→2→1→3→4→5→null | Link the dummy to node 2, the new front of the group.
18 | before=node_1 -first -last -after | Node 1 is the end of this group, so it's the node before the next one.
6 | last=node_4 | Walk 2 steps from node 1: 3, then 4. The group is full.
8 | first=node_3 | The group starts at node 3.
9 | after=node_5 | Node 5 comes after it.
10 | -list prev=5→null cur=3→4→5→null | Get ready to reverse 3 → 4.
13 | cur=3→5→null | Node 3 links to node 5.
14 | prev=3→5→null | Move prev.
15 | cur=4→5→null | Move cur to node 4.
13 | cur=4→3→5→null | Node 4 links to node 3.
14 | prev=4→3→5→null | Move prev.
15 | cur=5→null | cur is at node 5, which is `after`: done.
17 | -prev -cur list=dummy→2→1→4→3→5→null | Link node 1 to node 4.
18 | before=node_3 -first -last -after | Node 3 is the node before the next group.
6 | last=null | Walk 2 steps from node 3: 5, then null. The group isn't full.
7 | -last | Stop. Node 5 stays as it is.
20 | -before | Return the node after the dummy: 2 → 1 → 4 → 3 → 5.
```

```code
--- C++
ListNode* reverseKGroup(ListNode* head, int k) {
    ListNode dummy(0);
    dummy.next = head;
    ListNode* before = &dummy;
    while (true) {
        ListNode* last = before;
        for (int i = 0; i < k && last; i++) last = last->next;
        if (!last) break;  // fewer than k nodes are left

        ListNode* first = before->next;
        ListNode* after = last->next;
        ListNode *prev = after, *cur = first;
        while (cur != after) {
            ListNode* next = cur->next;
            cur->next = prev;
            prev = cur;
            cur = next;
        }
        before->next = last;
        before = first;
    }
    return dummy.next;
}
--- Java
static ListNode reverseKGroup(ListNode head, int k) {
    ListNode dummy = new ListNode(0);
    dummy.next = head;
    ListNode before = dummy;
    while (true) {
        ListNode last = before;
        for (int i = 0; i < k && last != null; i++) last = last.next;
        if (last == null) break;  // fewer than k nodes are left

        ListNode first = before.next;
        ListNode after = last.next;
        ListNode prev = after, cur = first;
        while (cur != after) {
            ListNode next = cur.next;
            cur.next = prev;
            prev = cur;
            cur = next;
        }
        before.next = last;
        before = first;
    }
    return dummy.next;
}
--- Python
def reverse_k_group(head: ListNode, k: int) -> ListNode:
    dummy = ListNode(0, head)
    before = dummy
    while True:
        last = before
        for _ in range(k):
            last = last.next
            if not last:
                return dummy.next  # fewer than k nodes are left

        first, after = before.next, last.next
        prev, cur = after, first
        while cur is not after:
            nxt = cur.next
            cur.next = prev
            prev = cur
            cur = nxt
        before.next = last
        before = first
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Each node is visited twice: once to find the end of its group, and once to reverse it. |
| Space | **O(1)** | A dummy node and a few pointers. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Store every node | O(n) | O(n) | To state the idea. |
| **Reverse each group in place** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!IMPORTANT]
> Check that the group is **full before** you reverse it. If you find out halfway that nodes are missing, you have to undo the work.

> [!TIP]
> Draw one group and write the four names under it: before, first, last, after. The whole solution is in that picture.

> [!INTERVIEW]
> **Swap Nodes in Pairs** (LeetCode 24) is this problem with k = 2. **Reverse Linked List II** (LeetCode 92) reverses just one group, from position left to position right.

## Common mistakes

> [!MISTAKE]
> Starting with `prev = null`. The end of the group then links to null, and the rest of the list is lost unless you join it again later.

> [!MISTAKE]
> Setting `before = last` after a group. `last` is at the **front** now. The group's end is `first`.

> [!MISTAKE]
> Reversing the last group even though it has fewer than k nodes.

## Check yourself

```quiz
The list is 1 → 2 → 3 → 4 → 5 → 6 → null and k = 3. After the first group is done, which node is before?
+ Node 1
- Node 3
- Node 4
> The list is now 3 → 2 → 1 → 4 → 5 → 6. Node 1 is the end of the first group, so the next group starts after it.
```
