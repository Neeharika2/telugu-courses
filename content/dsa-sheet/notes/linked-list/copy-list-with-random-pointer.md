## The problem

In this linked list, every `Node` has three fields: a value `val`, a link `next` to the following node, and a second link `random`. The random link can point to **any** node of the list, or to null.

Make a **deep copy**: a new list with new nodes, with the same values and the same shape. No link in the copy may lead to a node of the **old** list. Return the first node of the copy.

> [!EXAMPLE]
> **Input:** 7 → 2 → 5 → null, with these random links: 7 to 5, 2 to 7, 5 to null
>
> **Output:** three **new** nodes 7 → 2 → 5 → null, with the same random links between the new nodes

We'll write 7′, 2′ and 5′ for the copies of 7, 2 and 5.

## Why is this hard?

Copying `val` and `next` is easy: walk along and create nodes. The trouble is `random`. The copy 7′ must point to 5′, but when we create 7′, **the node 5′ doesn't exist yet**. And even later, the old node 7 only knows the **old** node 5. So we need a way to get from an old node to its copy.

```boxes
title: the question we must answer quickly
old node 5 = ? : where is its copy?
```

The two approaches answer this question in different ways.

## 1. Brute force: a map from old to new

**Idea.** Keep a hash map: the key is an old node, the value is its copy. Create all the copies first, and set the links afterwards.

1. Walk through the list. For every node, create a copy with the same value and store it in `copyOf`.
2. Walk through the list again. For every node `cur`:
   - the copy's next is `copyOf[cur->next]`
   - the copy's random is `copyOf[cur->random]`
3. Return the copy of the head.

**On the example:** after the first walk the map holds 7 : 7′, 2 : 2′ and 5 : 5′. In the second walk, node 7 has next 2 and random 5, so 7′ gets next 2′ and random 5′. Node 2 has next 5 and random 7, so 2′ gets next 5′ and random 7′. Node 5 has null for both, and so does 5′.

```code
--- C++
Node* copyRandomList(Node* head) {
    unordered_map<Node*, Node*> copyOf;
    copyOf[nullptr] = nullptr;
    for (Node* cur = head; cur; cur = cur->next) {
        copyOf[cur] = new Node(cur->val);
    }
    for (Node* cur = head; cur; cur = cur->next) {
        copyOf[cur]->next = copyOf[cur->next];
        copyOf[cur]->random = copyOf[cur->random];
    }
    return copyOf[head];
}
--- Java
static Node copyRandomList(Node head) {
    Map<Node, Node> copyOf = new HashMap<>();
    for (Node cur = head; cur != null; cur = cur.next) {
        copyOf.put(cur, new Node(cur.val));
    }
    for (Node cur = head; cur != null; cur = cur.next) {
        copyOf.get(cur).next = copyOf.get(cur.next);
        copyOf.get(cur).random = copyOf.get(cur.random);
    }
    return copyOf.get(head);
}
--- Python
def copy_random_list(head: "Optional[Node]") -> "Optional[Node]":
    copy_of = {None: None}
    cur = head
    while cur:
        copy_of[cur] = Node(cur.val)
        cur = cur.next
    cur = head
    while cur:
        copy_of[cur].next = copy_of[cur.next]
        copy_of[cur].random = copy_of[cur.random]
        cur = cur.next
    return copy_of[head]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Two walks, with O(1) work in the map per node on average. |
| Space | **O(n)** | The map holds all n nodes. (The new list itself isn't counted.) |

**What slows it down:** nothing in the time: it can't be better than O(n). But the map is extra memory, kept only to find "the copy of this node". We can store that answer in the list itself.

## 2. Optimal: put each copy right behind its original

**Idea.** Place every copy **directly after** the old node. Then "the copy of x" is simply `x->next`, and no map is needed.

```boxes
title: after the copies are inserted
mixed list = 7 → 7′ → 2 → 2′ → 5 → 5′ → null : each copy is right behind its original
```

It takes three walks:

1. **Insert the copies.** For each old node, create its copy and put it between that node and the next one.
2. **Set the random links.** For an old node `cur`:
   - its copy is `cur->next`
   - the copy must point to the copy of `cur->random`, which is `cur->random->next`
3. **Separate the two lists.** Give the old nodes their old links back, and join the copies into a list of their own.

### Dry run

```trace
title: 7 → 2 → 5, random: 7 to 5, 2 to 7, 5 to null
lang: cpp
for (Node* cur = head; cur; cur = cur->next->next) {
    Node* copy = new Node(cur->val);
    copy->next = cur->next;
    cur->next = copy;
}
for (Node* cur = head; cur; cur = cur->next->next) {
    if (cur->random) cur->next->random = cur->random->next;
}
Node dummy(0);
Node* tail = &dummy;
for (Node* cur = head; cur; cur = cur->next) {
    Node* copy = cur->next;
    cur->next = copy->next;
    tail->next = copy;
    tail = copy;
}
return dummy.next;
===
1 | list=7→2→5→null cur=node_7 | Walk 1: insert the copies. Start at node 7.
2 | copy=node_7′ | Create the copy 7′.
4 | list=7→7′→2→5→null | Put 7′ between 7 and 2.
1 | cur=node_2 -copy | Jump over the copy to the next old node.
4 | copy=node_2′ list=7→7′→2→2′→5→null | Put 2′ between 2 and 5.
1 | cur=node_5 -copy | The next old node.
4 | copy=node_5′ list=7→7′→2→2′→5→5′→null | Put 5′ after 5. All the copies are in the list.
6 | cur=node_7 -copy | Walk 2: set the random links. Start at node 7 again.
7 | 7′.random=5′ | 7 points to 5. The node after 5 is 5′, so 7′ points to 5′.
6 | cur=node_2 | The next old node.
7 | 2′.random=7′ | 2 points to 7. The node after 7 is 7′, so 2′ points to 7′.
6 | cur=node_5 | The next old node.
7 | 5′.random=null | 5 has no random link, so nothing is set: 5′ keeps null.
10 | copies=dummy cur=node_7 | Walk 3: separate the lists. The copies start behind a dummy.
13 | list=7→2→2′→5→5′→null | 7 links to 2 again.
14 | copies=dummy→7′ | 7′ joins the list of copies.
13 | cur=node_2 list=7→2→5→5′→null | 2 links to 5 again.
14 | copies=dummy→7′→2′ | 2′ joins the list of copies.
13 | cur=node_5 list=7→2→5→null | 5 links to null again. The old list is as it was.
14 | copies=dummy→7′→2′→5′ | 5′ joins the list of copies.
17 | -cur | Return the node after the dummy: 7′ → 2′ → 5′.
```

```code
--- C++
Node* copyRandomList(Node* head) {
    // 1. Put each copy right behind its original.
    for (Node* cur = head; cur; cur = cur->next->next) {
        Node* copy = new Node(cur->val);
        copy->next = cur->next;
        cur->next = copy;
    }
    // 2. Set the random links of the copies.
    for (Node* cur = head; cur; cur = cur->next->next) {
        if (cur->random) cur->next->random = cur->random->next;
    }
    // 3. Separate the two lists.
    Node dummy(0);
    Node* tail = &dummy;
    for (Node* cur = head; cur; cur = cur->next) {
        Node* copy = cur->next;
        cur->next = copy->next;
        tail->next = copy;
        tail = copy;
    }
    return dummy.next;
}
--- Java
static Node copyRandomList(Node head) {
    // 1. Put each copy right behind its original.
    for (Node cur = head; cur != null; cur = cur.next.next) {
        Node copy = new Node(cur.val);
        copy.next = cur.next;
        cur.next = copy;
    }
    // 2. Set the random links of the copies.
    for (Node cur = head; cur != null; cur = cur.next.next) {
        if (cur.random != null) cur.next.random = cur.random.next;
    }
    // 3. Separate the two lists.
    Node dummy = new Node(0);
    Node tail = dummy;
    for (Node cur = head; cur != null; cur = cur.next) {
        Node copy = cur.next;
        cur.next = copy.next;
        tail.next = copy;
        tail = copy;
    }
    return dummy.next;
}
--- Python
def copy_random_list(head: "Optional[Node]") -> "Optional[Node]":
    # 1. Put each copy right behind its original.
    cur = head
    while cur:
        copy = Node(cur.val)
        copy.next = cur.next
        cur.next = copy
        cur = copy.next
    # 2. Set the random links of the copies.
    cur = head
    while cur:
        if cur.random:
            cur.next.random = cur.random.next
        cur = cur.next.next
    # 3. Separate the two lists.
    dummy = tail = Node(0)
    cur = head
    while cur:
        copy = cur.next
        cur.next = copy.next
        tail.next = copy
        tail = copy
        cur = cur.next
    return dummy.next
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Three walks. |
| Space | **O(1)** | A few pointers besides the new list itself. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Map from old to new | O(n) | O(n) | The clearest. Give it first. |
| **Copy behind each original** | **O(n)** | **O(1)** | When O(1) extra space is asked for. |

## Important points

> [!IMPORTANT]
> Use separate walks. The random links can be set only when **every** copy exists, and the lists can be separated only when **every** random link is set.

> [!NOTE]
> The key of the map is the **node**, not its value. Two nodes can hold the same value, so a map keyed by value would mix them up.

> [!INTERVIEW]
> The same question, "I need the copy of something I've already seen", comes back in **Clone Graph**. The map solution works there almost unchanged.

## Common mistakes

> [!MISTAKE]
> Writing `copy->random = cur->random`. That links the new list into the **old** one, which isn't a deep copy.

> [!MISTAKE]
> Reading `cur->random->next` without checking. `random` can be null.

> [!MISTAKE]
> Not putting the old list back. The caller still owns it, and LeetCode checks that you haven't changed it.

## Check yourself

```quiz
In the mixed list 7 → 7′ → 2 → 2′ → 5 → 5′, node 5 gets a random link to itself. What should 5′.random be, and how do you find it?
- 5, with cur->random
+ 5′, with cur->random->next
- null, because it points to itself
> cur is node 5, and cur->random is node 5 too. The node after it is its copy, 5′.
```
