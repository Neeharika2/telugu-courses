## The problem

Merge k linked lists sorted in nondecreasing order into one sorted linked list. Return its head. Empty lists are allowed. The snippets assume the usual `ListNode` with `val` and `next`.

> [!EXAMPLE]
> **Input:** lists = [[1, 4], [1, 3], [2, 6]]
>
> **Output:** 1 → 1 → 2 → 3 → 4 → 6
>
> Both copies of 1 belong in the result. Let N be the total number of nodes.

## 1. Brute force — collect and sort

**Idea.** Walk every chain, gather its values, sort them together and build a new chain. A dummy node makes the first append work like all the others.

```code
--- C++
ListNode* mergeKLists(vector<ListNode*>& lists) {
    vector<int> a;
    for (auto p : lists)
        for (; p; p = p->next) a.push_back(p->val);
    sort(a.begin(), a.end());
    ListNode dummy(0);
    auto tail = &dummy;
    for (int x : a) {
        tail->next = new ListNode(x);
        tail = tail->next;
    }
    return dummy.next;
}
--- Java
static ListNode mergeKLists(ListNode[] lists) {
    List<Integer> a = new ArrayList<>();
    for (ListNode p : lists)
        for (; p != null; p = p.next) a.add(p.val);
    Collections.sort(a);
    ListNode dummy = new ListNode(0), tail = dummy;
    for (int x : a) {
        tail.next = new ListNode(x);
        tail = tail.next;
    }
    return dummy.next;
}
--- Python
def merge_k_lists(lists):
    a = []
    for p in lists:
        while p:
            a.append(p.val)
            p = p.next
    dummy = tail = ListNode(0)
    for x in sorted(a):
        tail.next = ListNode(x)
        tail = tail.next
    return dummy.next
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(k + N log(N+1))** | Scan the heads and sort N values. |
| Space | **O(N)** | Store values and allocate new nodes. |

## 2. Optimal — min-heap of list heads

**Idea.** If a list starts with 4, every node behind that 4 is at least 4. Only each remaining head needs to compete.

1. Push every nonempty head.
2. Pop the smallest node. Save its successor in the heap before changing links.
3. Link the popped node after `tail` and move `tail` forward. Repeat until no heads remain.

**On the example**, taking 1 from the first list exposes 4. The other 1 still wins the next comparison. This solution reuses the original nodes.

### Dry run

```trace
title: Merge three lists, showing the completed prefix
lang: cpp
while (!h.empty()) {
    auto p = h.top(); h.pop();
    if (p->next) h.push(p->next);
    tail->next = p;
    tail = p;
}
return dummy.next;
===
1 | h=[1,1,2] prefix=[] | One possible order for the tie.
2 | p=1 h=[1,2] | Take the first list’s head.
3 | h=[1,2,4] | Its successor is 4.
5 | prefix=[1] | Tail moves to the first 1.
2 | p=1 h=[2,4] | Take the second list’s head.
3 | h=[2,3,4] | Expose 3.
5 | prefix=[1,1] | Keep both copies.
2 | p=2 h=[3,4] | Third list now wins.
3 | h=[3,4,6] | Expose 6.
5 | prefix=[1,1,2] | Three nodes linked.
5 | p=3 h=[4,6] prefix=[1,1,2,3] | Second list ends.
5 | p=4 h=[6] prefix=[1,1,2,3,4] | First list ends.
5 | p=6 h=[] prefix=[1,1,2,3,4,6] | Last list ends.
7 | | Skip the dummy node.
```

```code
--- C++
ListNode* mergeKLists(vector<ListNode*>& lists) {
    auto later = [](ListNode* a, ListNode* b) { return a->val > b->val; };
    priority_queue<ListNode*, vector<ListNode*>, decltype(later)> h(later);
    for (auto p : lists) if (p) h.push(p);
    ListNode dummy(0);
    auto tail = &dummy;
    while (!h.empty()) {
        auto p = h.top(); h.pop();
        if (p->next) h.push(p->next);
        tail->next = p;
        tail = p;
    }
    return dummy.next;
}
--- Java
static ListNode mergeKLists(ListNode[] lists) {
    PriorityQueue<ListNode> h = new PriorityQueue<>(Comparator.comparingInt(p -> p.val));
    for (ListNode p : lists) if (p != null) h.offer(p);
    ListNode dummy = new ListNode(0), tail = dummy;
    while (!h.isEmpty()) {
        ListNode p = h.poll();
        if (p.next != null) h.offer(p.next);
        tail.next = p;
        tail = p;
    }
    return dummy.next;
}
--- Python
import heapq

def merge_k_lists(lists):
    h = [(p.val, i, p) for i, p in enumerate(lists) if p]
    heapq.heapify(h)
    dummy = tail = ListNode(0)
    while h:
        _, i, p = heapq.heappop(h)
        if p.next:
            heapq.heappush(h, (p.next.val, i, p.next))
        tail.next = p
        tail = p
    return dummy.next
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(k + N log(k+1))** | Inspect k heads and push and pop each node once. |
| Space | **O(k)** | At most one node from each chain. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Brute force — collect and sort | O(k + N log(N+1)) | O(N) | Keep the original chains intact. |
| Optimal — min-heap of list heads | O(k + N log(k+1)) | O(k) | Merge sorted, disjoint chains in place. |

## Important points

> [!IMPORTANT]
> The in-place version assumes the lists share no nodes.

> [!TIP]
> Python uses the list index to break ties. One live entry per list keeps that index unique.

> [!NOTE]
> Pairwise merging in balanced rounds also takes O(N log k) merge work for k ≥ 2.

## Common mistakes

> [!MISTAKE]
> Comparing pointers orders addresses instead of values.

> [!MISTAKE]
> Pushing an empty head leads to a null access.

> [!MISTAKE]
> Returning the dummy includes an extra zero.

## Check yourself

```quiz
What happens when every list is empty?
+ Return null
- Return a zero node
- Return k nodes
- Sort the heads
> The heap starts empty and dummy.next stays null.
```

```quiz
How many entries can three lists of 100 nodes each put in the heap at once?
+ 3
- 100
- 300
- 1
> Only the current head of each list competes.
```
