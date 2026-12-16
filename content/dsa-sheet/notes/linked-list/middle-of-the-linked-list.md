## The problem

You get `head`, the first node of a linked list with at least one node. Return its **middle node**. If the count is even, there are two middle nodes: return the **second** one.

> [!EXAMPLE]
> **Input:** 3 → 8 → 5 → 1 → 9 → null
>
> **Output:** the node 5. Two nodes come before it and two after it.

> [!EXAMPLE]
> **Input:** 3 → 8 → 5 → 1 → null
>
> **Output:** the node 5. The two middle nodes are 8 and 5, and 5 is the second.

## Which position is the middle?

Count positions from 0, as in an array. With n nodes, the node we want is at position **n / 2**, rounded down:

```boxes
title: the position of the middle
5 nodes = position 2 : 5 / 2, rounded down : the only middle
4 nodes = position 2 : 4 / 2 : the second of two middles
1 node = position 0 : 1 / 2, rounded down : the node itself
```

The only problem: a linked list doesn't tell you its length.

## 1. Brute force: store every node

**Idea.** An array can jump straight to any position. So put all the nodes in an array and pick the one in the middle.

1. Walk through the list and add each node to `nodes`.
2. Return `nodes[n / 2]`.

**On the first example:** nodes = [3, 8, 5, 1, 9], so n = 5. The position is 5 / 2 = 2, which holds the node **5**.

```code
--- C++
ListNode* middleNode(ListNode* head) {
    vector<ListNode*> nodes;
    for (ListNode* cur = head; cur; cur = cur->next) {
        nodes.push_back(cur);
    }
    return nodes[nodes.size() / 2];
}
--- Java
static ListNode middleNode(ListNode head) {
    List<ListNode> nodes = new ArrayList<>();
    for (ListNode cur = head; cur != null; cur = cur.next) {
        nodes.add(cur);
    }
    return nodes.get(nodes.size() / 2);
}
--- Python
def middle_node(head: ListNode) -> ListNode:
    nodes = []
    cur = head
    while cur:
        nodes.append(cur)
        cur = cur.next
    return nodes[len(nodes) // 2]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One walk over n nodes. |
| Space | **O(n)** | The array holds a link to every node. |

**What slows it down:** we store n nodes to use only one of them. All we really needed from the first walk was the **count**.

## 2. Better: count, then walk again

**Idea.** Count the nodes first. Then walk from the head again and stop at position n / 2.

1. Walk through the list and count the nodes: n.
2. Go back to the head and take `n / 2` steps.
3. Return the node you're at.

**On the first example:** the first walk gives n = 5. Then take 2 steps from the head: 3 → 8 → **5**.

```code
--- C++
ListNode* middleNode(ListNode* head) {
    int n = 0;
    for (ListNode* cur = head; cur; cur = cur->next) n++;
    ListNode* mid = head;
    for (int step = 0; step < n / 2; step++) mid = mid->next;
    return mid;
}
--- Java
static ListNode middleNode(ListNode head) {
    int n = 0;
    for (ListNode cur = head; cur != null; cur = cur.next) n++;
    ListNode mid = head;
    for (int step = 0; step < n / 2; step++) mid = mid.next;
    return mid;
}
--- Python
def middle_node(head: ListNode) -> ListNode:
    n = 0
    cur = head
    while cur:
        n += 1
        cur = cur.next
    mid = head
    for _ in range(n // 2):
        mid = mid.next
    return mid
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One full walk and one half walk: about 1.5 · n steps. |
| Space | **O(1)** | A counter and a pointer. |

**What slows it down:** it needs **two walks**. The first half of the list is visited twice.

## 3. Optimal: slow and fast pointers

**Idea.** Two people start together on the same road, and one walks **twice as fast**. When the fast one reaches the end, the slow one is exactly halfway.

1. Start both `slow` and `fast` at the head.
2. While `fast` can take two steps:
   - move `slow` by **one** node
   - move `fast` by **two** nodes
3. When `fast` can't go on, `slow` is at the middle.

`fast` can take two steps only if it's on a node **and** that node has a next one. That's the loop condition: `fast && fast->next`.

### Dry run: an odd number of nodes

The row shows the nodes in order. The small numbers below are their positions.

```trace
title: 3 → 8 → 5 → 1 → 9 → null
lang: cpp
ListNode *slow = head, *fast = head;
while (fast && fast->next) {
    slow = slow->next;
    fast = fast->next->next;
}
return slow;
===
1 | list=[3,8,5,1,9] slow=0@list fast=0@list | Both start at the first node.
2 | | fast is on node 3, and a node comes after it: go on.
3 | slow=1@list | slow takes one step, to node 8.
4 | fast=2@list | fast takes two steps, to node 5.
2 | | fast is on node 5, and a node comes after it: go on.
3 | slow=2@list | slow takes one step, to node 5.
4 | fast=4@list | fast takes two steps, to node 9.
2 | | Node 9 is the last one, so `fast->next` is null: stop.
6 | | slow is at node 5, with two nodes on each side. Return it.
```

### Dry run: an even number of nodes

```trace
title: 3 → 8 → 5 → 1 → null
lang: cpp
ListNode *slow = head, *fast = head;
while (fast && fast->next) {
    slow = slow->next;
    fast = fast->next->next;
}
return slow;
===
1 | list=[3,8,5,1] slow=0@list fast=0@list | Both start at the first node.
3 | slow=1@list | slow goes to node 8.
4 | fast=2@list | fast goes to node 5.
2 | | fast is on node 5, and node 1 comes after it: go on.
3 | slow=2@list | slow goes to node 5.
4 | fast=null | fast takes two steps: to node 1, then past the end.
2 | | fast is null: stop.
6 | | slow is at node 5, the second of the two middles. Return it.
```

```code
--- C++
ListNode* middleNode(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;
}
--- Java
static ListNode middleNode(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow;
}
--- Python
def middle_node(head: ListNode) -> ListNode:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One walk: `fast` reaches the end after about n / 2 rounds. |
| Space | **O(1)** | Two pointers. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Store every node | O(n) | O(n) | To state the idea. |
| Count, then walk | O(n), two walks | O(1) | Simple, and fine if two walks are allowed. |
| **Slow and fast** | **O(n), one walk** | **O(1)** | The expected answer. |

## Important points

> [!IMPORTANT]
> Why does it work? After k rounds, `slow` is at position k and `fast` is at position 2k. The loop stops when 2k reaches the end, so k is half of the list.

> [!TIP]
> Some problems need the **first** middle of an even list, for example to cut the list after it. Change the condition to `while (fast->next && fast->next->next)`. On 3 → 8 → 5 → 1, slow then stops at node 8.

> [!INTERVIEW]
> This is usually one step of a bigger problem. **Palindrome Linked List** and **Reorder List** both start by finding the middle this way.

## Common mistakes

> [!MISTAKE]
> Checking only `fast->next`. With an even count, `fast` ends up null, and reading `null->next` crashes. Check `fast` **first**, then `fast->next`.

> [!MISTAKE]
> Returning `slow->val`. The question asks for the **node**, not its value.

> [!MISTAKE]
> Starting `fast` at `head->next`. For an even count you then get the first middle instead of the second.

## Check yourself

```quiz
The list has 8 nodes. At which position (counting from 0) does slow stop?
- 3
+ 4
- 5
> After 4 rounds, fast has taken 8 steps and is past the end. slow has taken 4 steps, so it's at position 4, the second of the two middles.
```
