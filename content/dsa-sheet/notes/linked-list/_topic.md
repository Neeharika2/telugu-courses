## What is a linked list?

An array keeps its values side by side. A **linked list** keeps each value in its own **node**, and every node holds a link to the next one. The last node links to **null**: nothing comes after it.

You get only the first node, called `head`. To reach any other node, follow the links one by one.

```code
--- C++
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};
--- Java
class ListNode {
    int val;
    ListNode next;
    ListNode(int val) { this.val = val; }
}
--- Python
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
```

All the notes in this pattern use this class. LeetCode already defines it for you, so don't paste it there.

| | Array | Linked list |
| --- | --- | --- |
| Read the value at position i | O(1) | O(n): walk there from the head |
| Insert or remove after a node you already hold | O(n): shift the rest | O(1): change a link or two |
| Go backwards | yes | no, only `next` |

> [!IMPORTANT]
> `cur = cur->next` only **moves your pointer**. The list doesn't change. `cur->next = other` **changes the list**: it makes that node point somewhere else. Almost every bug here comes from mixing up these two.

## Tool 1: turn the links around (prev, cur, next)

To reverse a list, make every node point to the one **before** it. A node doesn't know what's before it, so carry that along in `prev`.

1. Save the next node, because the link to it is about to be lost.
2. Point the current node back to `prev`.
3. Move `prev` and `cur` one node forward.

Used in **Reverse Linked List**, and as one step of Palindrome Linked List, Reorder List and Reverse Nodes in k-Group.

## Tool 2: slow and fast pointers

Walk with two pointers at once: `slow` takes **1** step while `fast` takes **2**.

- In a list that ends, `fast` reaches the end when `slow` is exactly **halfway**. That finds the middle in one pass.
- In a list with a **cycle**, there's no end. `fast` keeps going round until it catches `slow`. That proves there's a cycle.

## Tool 3: a dummy node

When you build a list or might remove its first node, the head becomes a special case. Avoid that by putting an extra node **in front**:

1. Create `dummy`. Its value is never used.
2. Do all the work after it, with the same code for every node.
3. Return `dummy.next`, the real first node.

## Which tool for which question?

| The question asks for | Use |
| --- | --- |
| reversing all or part of a list | prev, cur, next |
| the middle, or splitting in two halves | slow and fast |
| whether there's a cycle, or where it starts | slow and fast |
| the nth node from the end | two pointers, n nodes apart |
| merging, or removing nodes (maybe the first one) | a dummy node |

## Common mistakes

> [!MISTAKE]
> Reading `node->next` when `node` is null. Before every `x->next`, ask: can x be null here? For `fast->next->next`, both `fast` and `fast->next` must exist.

> [!MISTAKE]
> Changing a link before saving the node it pointed to. The rest of the list is then lost.

> [!MISTAKE]
> Moving `head` itself while you walk. Use another pointer, or you can't get back to the start.

## Quick check

```quiz
cur is at the first node of 5 → 8 → 2. What does `cur->next = cur->next->next` do?
- It moves cur to the node 2
+ It removes the node 8 from the list
- It reverses the list
> It changes a link: node 5 now points straight to node 2, so 8 is skipped. cur is still at 5.
```
