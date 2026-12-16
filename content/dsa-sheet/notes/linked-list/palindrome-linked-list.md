## The problem

You get `head`, the first node of a linked list. Return **true** if the values read the same from left to right and from right to left. Otherwise return **false**.

> [!EXAMPLE]
> **Input:** 4 → 7 → 9 → 7 → 4 → null
>
> **Output:** true

> [!EXAMPLE]
> **Input:** 4 → 7 → 7 → 5 → null
>
> **Output:** false, because the first value is 4 and the last is 5.

In an array this is easy: compare the first with the last, the second with the second last, and so on. A linked list has no way to walk **backwards**, and that's the whole difficulty.

## 1. Brute force: copy to an array

**Idea.** Copy the values into an array. There we can read from both ends.

1. Walk through the list and store every value in `vals`.
2. Put `l` at the start and `r` at the end.
3. While `l < r`, compare `vals[l]` with `vals[r]`. If they differ, return false. Otherwise move both inwards.
4. If no pair differs, return true.

**On the first example:** vals = [4, 7, 9, 7, 4]. 4 = 4, then 7 = 7. Now l and r meet at the 9 → **true**.

```code
--- C++
bool isPalindrome(ListNode* head) {
    vector<int> vals;
    for (ListNode* cur = head; cur; cur = cur->next) {
        vals.push_back(cur->val);
    }
    int l = 0, r = (int)vals.size() - 1;
    while (l < r) {
        if (vals[l] != vals[r]) return false;
        l++;
        r--;
    }
    return true;
}
--- Java
static boolean isPalindrome(ListNode head) {
    List<Integer> vals = new ArrayList<>();
    for (ListNode cur = head; cur != null; cur = cur.next) {
        vals.add(cur.val);
    }
    int l = 0, r = vals.size() - 1;
    while (l < r) {
        if (!vals.get(l).equals(vals.get(r))) return false;
        l++;
        r--;
    }
    return true;
}
--- Python
def is_palindrome(head: Optional[ListNode]) -> bool:
    vals = []
    cur = head
    while cur:
        vals.append(cur.val)
        cur = cur.next
    l, r = 0, len(vals) - 1
    while l < r:
        if vals[l] != vals[r]:
            return False
        l += 1
        r -= 1
    return True
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One walk to copy, and half a walk to compare. |
| Space | **O(n)** | The array holds every value. |

**What slows it down:** the time can't be beaten, because every value has to be read. But we copy the whole list only to read it backwards. If the second half were **reversed**, we could read it forwards.

## 2. Optimal: reverse the second half

**Idea.** Join two things you already know: **find the middle** with slow and fast pointers, and **reverse** a list. Then compare the two halves from front to back.

```boxes
title: 4 → 7 → 9 → 7 → 4
before = 4 → 7 → 9 → 7 → 4 : the middle is node 9
left half = 4 → 7 → 9 : read from the head
right half, reversed = 4 → 7 → 9 : read from the old last node
```

1. **Find the middle.** Move slow by 1 and fast by 2 until fast can't go on.
2. **Reverse** the list from `slow` to the end. `right` is the new first node of that half.
3. **Compare.** Walk `l` from the head and `r` from `right`. If two values differ, it isn't a palindrome. Stop when `r` is null.
4. **Put the list back** by reversing the right half again.

> [!NOTE]
> With an odd count, the middle node belongs to both halves: nothing has changed the link from the node before it. So 9 is compared with itself, which does no harm.

### Dry run

```trace
title: 4 → 7 → 9 → 7 → 4 → null
lang: cpp
ListNode *slow = head, *fast = head;
while (fast && fast->next) {
    slow = slow->next;
    fast = fast->next->next;
}
ListNode* right = reverseList(slow);
ListNode *l = head, *r = right;
bool same = true;
while (r && same) {
    if (l->val != r->val) same = false;
    l = l->next;
    r = r->next;
}
reverseList(right);
return same;
===
1 | list=[4,7,9,7,4] slow=0@list fast=0@list | Step 1: find the middle.
3 | slow=1@list | slow takes one step.
4 | fast=2@list | fast takes two steps.
3 | slow=2@list | slow is at node 9.
4 | fast=4@list | fast is at the last node, so it can't take two more steps.
2 | | The loop ends. slow is at the middle, node 9.
6 | -list -slow -fast left=[4,7,9] right=[4,7,9] | Step 2: reverse 9 → 7 → 4 into 4 → 7 → 9. The head still leads to 4 → 7 → 9.
7 | l=0@left r=0@right | Step 3: start at the front of both halves.
8 | same=true | No difference so far.
10 | | 4 and 4 are equal.
11 | l=1@left | Move l.
12 | r=1@right | Move r.
10 | | 7 and 7 are equal.
11 | l=2@left | Move l.
12 | r=2@right | Move r.
10 | | 9 and 9: this is the middle node, compared with itself.
11 | l=null | Node 9 is the last node of both halves.
12 | r=null | r is past the end.
9 | -l -r | r is null: everything was compared.
14 | -left -right list=[4,7,9,7,4] | Step 4: reverse the right half again. The list is as it was.
15 | | No pair was different: return true.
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

bool isPalindrome(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
    }
    ListNode* right = reverseList(slow);
    ListNode *l = head, *r = right;
    bool same = true;
    while (r && same) {
        if (l->val != r->val) same = false;
        l = l->next;
        r = r->next;
    }
    reverseList(right);  // put the list back
    return same;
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

static boolean isPalindrome(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    ListNode right = reverseList(slow);
    ListNode l = head, r = right;
    boolean same = true;
    while (r != null && same) {
        if (l.val != r.val) same = false;
        l = l.next;
        r = r.next;
    }
    reverseList(right);  // put the list back
    return same;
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

def is_palindrome(head: Optional[ListNode]) -> bool:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    right = reverse_list(slow)
    l, r = head, right
    same = True
    while r and same:
        if l.val != r.val:
            same = False
        l = l.next
        r = r.next
    reverse_list(right)  # put the list back
    return same
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Four short walks: find the middle, reverse, compare, reverse back. |
| Space | **O(1)** | Only a few pointers. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Copy to an array | O(n) | O(n) | Quick and safe. Give it first. |
| **Reverse the second half** | **O(n)** | **O(1)** | When O(1) space is asked for. |

## Important points

> [!IMPORTANT]
> Loop while **`r`** isn't null, not `l`. With an even count, the left side still leads on into the right half's last node, so it's one node longer.

> [!TIP]
> Why put the list back? The caller gave you a list to **check**, not to change. LeetCode accepts the answer without step 4, but an interviewer will like that you thought of it.

> [!INTERVIEW]
> Build it from small parts and say their names: "find the middle, reverse the second half, compare, restore". **Reorder List** uses the first two steps in the same way.

## Common mistakes

> [!MISTAKE]
> Returning false in the middle of the comparison. The second half then stays reversed. Save the result in `same`, restore the list, and return at the end.

> [!MISTAKE]
> Reversing the whole list and comparing it with the original. Reversing changes the links, so the original order no longer exists.

> [!MISTAKE]
> Comparing Java `Integer` objects with `!=` in the array version. That compares objects, not numbers. Use `equals`.

## Check yourself

```quiz
The list is 1 → 2 → 3 → 1 → null. Which pair of values shows that it isn't a palindrome?
- 1 and 1
+ 2 and 3
- 1 and 3
> slow stops at node 3, and the right half 3 → 1 becomes 1 → 3. The pairs are (1, 1), which is equal, and (2, 3), which isn't.
```
