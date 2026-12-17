## Understand the problem

A **palindrome** reads the same forwards and backwards. The word "level" is a palindrome, and so is the number 1221.

You are given a linked list. **Return true if its values form a palindrome, and false if they don't.**

**Input:** `head`, a pointer to the first node. The list has at least one node.

**Output:** only `true` or `false`.

### Example 1: an even number of nodes

```diagram
title: 1 → 2 → 2 → 1
list: [1] -> [2] -> [2] -> [1] -> null | hit: 0, 1, 2, 3
text: Forwards: 1, 2, 2, 1. Backwards: 1, 2, 2, 1. They are the same, so the answer is **true**.
```

### Example 2: an odd number of nodes

```diagram
title: 1 → 2 → 3 → 2 → 1
list: [1] -> [2] -> [3] -> [2] -> [1] -> null | hit: 0, 1, 3, 4 | on: 2
text: The first matches the last, and the second matches the fourth. The middle node, 3, has no partner and doesn't need one. The answer is **true**.
```

### Example 3: not a palindrome

```diagram
title: 1 → 2 → 3
list: [1] -> [2] -> [3] -> null | on: 0, 2
text: Forwards: 1, 2, 3. Backwards: 3, 2, 1. The first and the last are different, so the answer is **false**.
```

### What must match?

We can say it with pairs: the 1st value must equal the last, the 2nd must equal the 2nd last, and so on, until we meet in the middle. If **one** pair is different, the answer is false.

### Special inputs to keep in mind

- **One** node is always a palindrome.
- **Two** nodes are a palindrome only if they're equal.

## What you need to know first

### Linked lists in short

A **linked list** is a chain of boxes called **nodes**. Every node has two parts: `val`, the data, and `next`, a link that says where the next node is.

```diagram
title: A linked list, and where its nodes might sit in memory
step: How we draw it
list: [10] -> [20] -> [30] -> null | at: head=0
step: What is really stored (the addresses are made up)
list: [10:3008] -> [20:1040] -> [30:null] | under: at 2000, at 3008, at 1040 | at: head=0
text: An **address** is like a house number in memory. Node 10 stores 3008 in its `next`, and that's where node 20 lives. The nodes don't have to sit side by side.
```

- A **pointer** is a variable that holds the address of a node. Java and Python call it a reference. We draw it as a small arrow under the node.
- `head` is the pointer to the **first** node. It's all we are given.
- **null** means "no node here". The last node's `next` is null. It's `nullptr` in C++ and `None` in Python.
- There are **no indexes**. To reach the third node, you must start at `head` and follow two links.

To visit every node, we use an extra pointer, often called `temp` or `cur` (for *current*). It starts at `head` and follows `next` until it becomes null:

```diagram
title: Walking through a list with cur = cur.next
step: Start
list: [10] -> [20] -> [30] -> null | at: head=0 cur=0 | on: 0
step: After one move
list: [10] -> [20] -> [30] -> null | at: head=0 cur=1 | on: 1
step: After two moves
list: [10] -> [20] -> [30] -> null | at: head=0 cur=2 | on: 2
step: After three moves, cur is null: the walk is over
list: [10] -> [20] -> [30] -> null | at: head=0 cur=end
```

Keep these two kinds of line apart:

- `cur = cur.next` moves **your pointer**. The list stays the same.
- `cur.next = other` changes **the list**. That node now points somewhere else.

If any of this is new, read [Reverse Linked List](/courses/data-structures-and-algorithms/linked-list/reverse-linked-list) first. It explains every idea slowly, with more pictures.

### The node in code, and two small helpers

The programs in this note start with the same three pieces:

```code
--- C++
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

// makes a list from an array, starting with the last value
ListNode* build(vector<int> vals) {
    ListNode* head = nullptr;
    for (int i = vals.size() - 1; i >= 0; i--) {
        ListNode* node = new ListNode(vals[i]);
        node->next = head;   // point to what we have so far
        head = node;         // this node is the first one now
    }
    return head;
}

void printList(ListNode* head) {
    ListNode* cur = head;
    while (cur != nullptr) {
        cout << cur->val << " ";
        cur = cur->next;
    }
    cout << "\n";
}
--- Java
class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}

// makes a list from an array, starting with the last value
static ListNode build(int... vals) {
    ListNode head = null;
    for (int i = vals.length - 1; i >= 0; i--) {
        ListNode node = new ListNode(vals[i]);
        node.next = head;    // point to what we have so far
        head = node;         // this node is the first one now
    }
    return head;
}

static void printList(ListNode head) {
    ListNode cur = head;
    while (cur != null) {
        System.out.print(cur.val + " ");
        cur = cur.next;
    }
    System.out.println();
}
--- Python
class ListNode:
    def __init__(self, val):
        self.val = val
        self.next = None


# makes a list from an array, starting with the last value
def build(vals):
    head = None
    for val in reversed(vals):
        node = ListNode(val)
        node.next = head     # point to what we have so far
        head = node          # this node is the first one now
    return head


def print_list(head):
    cur = head
    while cur is not None:
        print(cur.val, end=" ")
        cur = cur.next
    print()
```

They only create and print lists, so you can test the code yourself. On LeetCode the node is already defined, and you write only the solution function.

### Why is this hard with a linked list?

In an array, we'd put one finger at the start and one at the end, and move both inwards. In a linked list the links go only **forward**:

```diagram
title: The last node can't go back
list: [1] -> [2] -> [2] -> [1] -> null | at: left=0 right=3
text: `left` can move to the next node. But `right` would have to move to the node **before** it, and a node doesn't know what's before it.
```

Both solutions below get around this. The first copies the values into an array. The second turns half of the links around.

### Two tools from earlier questions

**Tool 1: find the middle.** Move `slow` one step and `fast` two steps at a time. When `fast` reaches the end, `slow` is in the middle. It's explained in [Middle of the Linked List](/courses/data-structures-and-algorithms/linked-list/middle-of-the-linked-list).

```diagram
title: When fast can't go on, slow is in the middle
list: [1] -> [2] -> [3] -> [2] -> [1] -> null | at: slow=2 fast=4 | hit: 2
```

**Tool 2: reverse a list.** Walk along the list and make every node point to the one before it. Use three pointers, in this order: save `next`, turn the link, move `prev`, move `cur`. It's explained in [Reverse Linked List](/courses/data-structures-and-algorithms/linked-list/reverse-linked-list).

```diagram
title: One node turned, the rest still waiting
list: null <- [3] .. [2] -> [1] -> null | at: prev=0 cur=1
```

## 1. Brute force: copy to an array

### The idea

1. Walk through the list and put every value in an array called `vals`.
2. Put `left` on the first index and `right` on the last index.
3. Compare the two values. If they're different, return false.
4. Move `left` one to the right and `right` one to the left. Repeat until they meet.
5. If no pair was different, return true.

### Why does it work?

The array has the same values in the same order, so it's a palindrome exactly when the list is. And in an array, moving `right` backwards is easy: `right--`.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

ListNode* build(vector<int> vals) {
    ListNode* head = nullptr;
    for (int i = vals.size() - 1; i >= 0; i--) {
        ListNode* node = new ListNode(vals[i]);
        node->next = head;
        head = node;
    }
    return head;
}

void printList(ListNode* head) {
    ListNode* cur = head;
    while (cur != nullptr) {
        cout << cur->val << " ";
        cur = cur->next;
    }
    cout << "\n";
}

bool isPalindrome(ListNode* head) {
    vector<int> vals;
    ListNode* cur = head;
    while (cur != nullptr) {
        vals.push_back(cur->val);
        cur = cur->next;
    }

    int left = 0;
    int right = (int)vals.size() - 1;
    while (left < right) {
        if (vals[left] != vals[right]) return false;
        left++;
        right--;
    }
    return true;
}

int main() {
    ListNode* head = build({1, 2, 2, 1});
    cout << (isPalindrome(head) ? "true" : "false") << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}

public class Main {
    static ListNode build(int... vals) {
        ListNode head = null;
        for (int i = vals.length - 1; i >= 0; i--) {
            ListNode node = new ListNode(vals[i]);
            node.next = head;
            head = node;
        }
        return head;
    }

    static void printList(ListNode head) {
        ListNode cur = head;
        while (cur != null) {
            System.out.print(cur.val + " ");
            cur = cur.next;
        }
        System.out.println();
    }

    static boolean isPalindrome(ListNode head) {
        List<Integer> vals = new ArrayList<>();
        ListNode cur = head;
        while (cur != null) {
            vals.add(cur.val);
            cur = cur.next;
        }

        int left = 0;
        int right = vals.size() - 1;
        while (left < right) {
            if (!vals.get(left).equals(vals.get(right))) return false;
            left++;
            right--;
        }
        return true;
    }

    public static void main(String[] args) {
        ListNode head = build(1, 2, 2, 1);
        System.out.println(isPalindrome(head));
    }
}
--- Python
class ListNode:
    def __init__(self, val):
        self.val = val
        self.next = None


def build(vals):
    head = None
    for val in reversed(vals):
        node = ListNode(val)
        node.next = head
        head = node
    return head


def print_list(head):
    cur = head
    while cur is not None:
        print(cur.val, end=" ")
        cur = cur.next
    print()


def is_palindrome(head):
    vals = []
    cur = head
    while cur is not None:
        vals.append(cur.val)
        cur = cur.next

    left = 0
    right = len(vals) - 1
    while left < right:
        if vals[left] != vals[right]:
            return False
        left += 1
        right -= 1
    return True


head = build([1, 2, 2, 1])
print(is_palindrome(head))
```

It prints `true` (`True` in Python).

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| first loop | copies every value into `vals` | now we can read from both ends |
| `left = 0`, `right = size - 1` | the first and the last index | the first pair to compare |
| `while left < right` | goes on while there's a pair left | when they meet, only the middle is left, and it has no partner |
| values are different: return false | one bad pair is enough | the list can't be a palindrome |
| move both inwards | goes to the next pair | – |
| `return true` | all pairs matched | – |

In Java, `vals` holds `Integer` **objects**. Use `.equals()` to compare their values. `!=` would compare whether they're the same object, and it can give a wrong answer for numbers above 127.

### Dry run: 1 → 2 → 2 → 1

```diagram
title: Two pairs to check
step: Round 1: compare 1 and 1. Equal.
array vals: 1, 2, 2, 1 | at: left=0 right=3 | hit: 0, 3
step: Round 2: compare 2 and 2. Equal.
array vals: 1, 2, 2, 1 | at: left=1 right=2 | hit: 1, 2 | off: 0, 3
text: Next, `left` becomes 2 and `right` becomes 1. `left` is no longer smaller, so the loop ends. Return **true**.
```

### Dry run: 1 → 2 → 3

```diagram
title: The first pair is already different
array vals: 1, 2, 3 | at: left=0 right=2 | on: 0, 2
text: 1 and 3 are different. Return **false** at once.
```

### Time and space

**Time: O(n).** Copying takes n steps. Comparing takes at most n / 2 rounds.

**Space: O(n).** The array holds a copy of every value.

**The limitation:** the time is as good as possible. The memory isn't. The usual follow-up question is: "Can you do it with O(1) extra space?"

## 2. Optimal: reverse the second half

### The intuition

We'd like to walk from the end towards the middle. The links go the wrong way for that. So let's **turn the links of the second half around**. Then we can walk from the end to the middle, using `next` as usual.

```diagram
title: The whole plan in three pictures
step: The list
list: [1] -> [2] -> [2] -> [1] -> null
step: Turn the links of the second half
list: [1] -> [2] -> [2:null] <= [1]
step: Walk from both ends towards the middle
list: [1] -> [2] -> [2:null] <- [1] | at: first=0 second=3 | hit: 0, 3
text: Now **both** pointers move with `next`, and they move towards each other.
```

### The steps

1. **Find the middle** with slow and fast pointers. `slow` ends on the middle node (the second one if the length is even).
2. **Reverse** the part from `slow` to the end. The result starts at the old last node. Call it `second`.
3. Put `first` on `head`.
4. While `second` isn't null: compare the two values. If they're different, return false. Move both one step.
5. If every pair matched, return true.

### What happens to the middle node in an odd list?

```diagram
title: 1 → 2 → 3 → 2 → 1 after reversing from the middle
list: [1] -> [2] -> [3:null] <= [2] <= [1] | at: first=0 second=4 | on: 2
text: Node 2 (on the left) still points to node 3, because we didn't touch the first half. The right side also ends at node 3.
```

Both walks reach the middle node at the same time, in the last round. It's compared with **itself**, which is always equal. So the odd case needs no special code.

### Why do we check only `second` in the loop?

The reversed part always ends with null, so it's safe to stop there. In an even list like 1 → 2 → 2 → 1, the reversed part has 2 nodes. After 2 rounds `second` is null and all the pairs are checked. `first` is then on the middle node, and we must **not** go on from there.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

ListNode* build(vector<int> vals) {
    ListNode* head = nullptr;
    for (int i = vals.size() - 1; i >= 0; i--) {
        ListNode* node = new ListNode(vals[i]);
        node->next = head;
        head = node;
    }
    return head;
}

void printList(ListNode* head) {
    ListNode* cur = head;
    while (cur != nullptr) {
        cout << cur->val << " ";
        cur = cur->next;
    }
    cout << "\n";
}

bool isPalindrome(ListNode* head) {
    // 1. find the middle
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }

    // 2. reverse from the middle to the end
    ListNode* prev = nullptr;
    ListNode* cur = slow;
    while (cur != nullptr) {
        ListNode* next = cur->next;
        cur->next = prev;
        prev = cur;
        cur = next;
    }

    // 3. compare from both ends
    ListNode* first = head;
    ListNode* second = prev;
    while (second != nullptr) {
        if (first->val != second->val) return false;
        first = first->next;
        second = second->next;
    }
    return true;
}

int main() {
    ListNode* head = build({1, 2, 3, 2, 1});
    cout << (isPalindrome(head) ? "true" : "false") << "\n";
    return 0;
}
--- Java
class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}

public class Main {
    static ListNode build(int... vals) {
        ListNode head = null;
        for (int i = vals.length - 1; i >= 0; i--) {
            ListNode node = new ListNode(vals[i]);
            node.next = head;
            head = node;
        }
        return head;
    }

    static void printList(ListNode head) {
        ListNode cur = head;
        while (cur != null) {
            System.out.print(cur.val + " ");
            cur = cur.next;
        }
        System.out.println();
    }

    static boolean isPalindrome(ListNode head) {
        // 1. find the middle
        ListNode slow = head;
        ListNode fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }

        // 2. reverse from the middle to the end
        ListNode prev = null;
        ListNode cur = slow;
        while (cur != null) {
            ListNode next = cur.next;
            cur.next = prev;
            prev = cur;
            cur = next;
        }

        // 3. compare from both ends
        ListNode first = head;
        ListNode second = prev;
        while (second != null) {
            if (first.val != second.val) return false;
            first = first.next;
            second = second.next;
        }
        return true;
    }

    public static void main(String[] args) {
        ListNode head = build(1, 2, 3, 2, 1);
        System.out.println(isPalindrome(head));
    }
}
--- Python
class ListNode:
    def __init__(self, val):
        self.val = val
        self.next = None


def build(vals):
    head = None
    for val in reversed(vals):
        node = ListNode(val)
        node.next = head
        head = node
    return head


def print_list(head):
    cur = head
    while cur is not None:
        print(cur.val, end=" ")
        cur = cur.next
    print()


def is_palindrome(head):
    # 1. find the middle
    slow = head
    fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next

    # 2. reverse from the middle to the end
    prev = None
    cur = slow
    while cur is not None:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt

    # 3. compare from both ends
    first = head
    second = prev
    while second is not None:
        if first.val != second.val:
            return False
        first = first.next
        second = second.next
    return True


head = build([1, 2, 3, 2, 1])
print(is_palindrome(head))
```

It prints `true` (`True` in Python). In Java, `first.val` is a plain `int`, so `!=` is correct here.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| first loop | moves `slow` to the middle | only the second half must be turned |
| `prev = null` | the new end of the reversed part | the middle node must point to null, so the walk can stop |
| `cur = slow` | reversing starts at the middle | the first half keeps its links |
| the four lines in the second loop | save, turn, move `prev`, move `cur` | reverses one link per round |
| `second = prev` | the old last node | after reversing, `cur` is null and `prev` is the new front |
| `while second` isn't null | one round for each node of the reversed part | this part is never shorter than the number of pairs |
| values are different: return false | one bad pair is enough | – |
| move both | towards the middle | – |

### Dry run: 1 → 2 → 2 → 1

**Step 1: find the middle.**

| Round | `slow` after | `fast` after | What happens |
| --- | --- | --- | --- |
| start | 1st node | 1st node | – |
| 1 | 2nd node | 3rd node | there's a node after fast, so go on |
| 2 | 3rd node | null | fast is null, so stop |

```diagram
title: slow is on the second of the two middle nodes
list: [1] -> [2] -> [2] -> [1] -> null | at: slow=2 fast=end | on: 2
```

**Step 2: reverse from slow.**

```diagram
title: Two links to turn
step: Before: prev is null, cur is the 3rd node
list: [1] -> [2] -> [2] -> [1] -> null | at: cur=2 | on: 2
step: After round 1: the 3rd node points to null
list: [1] -> [2] -> [2:null] .. [1] -> null | at: prev=2 cur=3
step: After round 2: the last node points back to the 3rd
list: [1] -> [2] -> [2:null] <= [1] | at: prev=3
text: `cur` is null, so the loop ends. `prev` is the front of the reversed part.
```

**Step 3: compare.**

```diagram
title: Both pointers walk towards the middle
step: Round 1: 1 and 1 are equal
list: [1] -> [2] -> [2:null] <- [1] | at: first=0 second=3 | hit: 0, 3
step: Round 2: 2 and 2 are equal
list: [1] -> [2] -> [2:null] <- [1] | at: first=1 second=2 | hit: 1, 2 | off: 0, 3
text: `second` moves to null, so the loop ends. Return **true**.
```

### Dry run: 1 → 2 → 3 → 2 → 1

In this player, each pointer box shows the chain you'd meet if you started walking from it.

```trace
title: An odd palindrome, all three steps
lang: cpp
// 1. find the middle
while (fast != nullptr && fast->next != nullptr) {
    slow = slow->next; fast = fast->next->next;
}
// 2. reverse from the middle
while (cur != nullptr) {
    ListNode* next = cur->next;
    cur->next = prev;
    prev = cur; cur = next;
}
// 3. compare
while (second != nullptr) {
    if (first->val != second->val) return false;
    first = first->next; second = second->next;
}
return true;
===
1 | slow=1→2→3→2→1 fast=1→2→3→2→1 | Both pointers start at the first node.
3 | slow=2→3→2→1 fast=3→2→1 | Round 1: slow takes 1 step, fast takes 2.
3 | slow=3→2→1 fast=1→null | Round 2: slow is on node 3. fast is on the last node.
2 | -fast | There is no node after fast, so the loop ends. slow is the middle.
5 | -slow prev=null cur=3→2→1 | Start reversing at the middle node.
8 | next=2→1 cur=3→null | Save the rest. Node 3 now points to null.
9 | prev=3→null cur=2→1 | Move both pointers.
8 | next=1→null cur=2→3→null | Save the rest. Node 2 points back to node 3.
9 | prev=2→3→null cur=1→null | Move both pointers.
8 | next=null cur=1→2→3→null | The last node points back to node 2.
9 | prev=1→2→3→null cur=null | cur is null: the second half is reversed.
11 | -prev -cur -next first=1→2→3→null second=1→2→3→null | first starts at head, second at the old last node.
13 | | 1 and 1 are equal.
14 | first=2→3→null second=2→3→null | Move both.
13 | | 2 and 2 are equal.
14 | first=3→null second=3→null | Both are now on the same middle node.
13 | | 3 is compared with itself. Equal.
14 | first=null second=null | Move both.
16 | | second is null, so every pair matched. Return true.
```

### Dry run: 1 → 2 → 3, which is not a palindrome

```diagram
title: The comparison fails at once
step: slow stops at node 2, and the part 2 → 3 is reversed
list: [1] -> [2:null] <= [3] | at: first=0 second=2 | on: 0, 2
text: 1 and 3 are different. Return **false**.
```

### Why does it work?

After the reversal, `second` gives the values in the order last, second last, third last, and so on. `first` gives them in the order first, second, third. So round k compares the k-th value from the front with the k-th value from the back. That's exactly the definition of a palindrome.

### Time and space

**Time: O(n).** Finding the middle takes about n / 2 rounds. Reversing takes about n / 2 rounds, and so does comparing. Together that's about 1.5 × n rounds, which is O(n).

**Space: O(1).** We only use a handful of pointers. The links are changed inside the list itself.

> [!NOTE]
> This solution **changes the list**: its second half stays reversed. If somebody else still needs the list, put it back. See "Questions they may ask next".

## Compare the approaches

| Approach | Time | Extra space | Changes the list? | When to use it |
| --- | --- | --- | --- | --- |
| Copy to an array | O(n) | O(n) | no | simple and safe, if memory isn't a problem |
| **Reverse the second half** | **O(n)** | **O(1)** | yes, unless you restore it | **when the interviewer asks for O(1) space** |

## Edge cases

### One node

```diagram
title: The list is just 7
list: null <- [7] | at: first=0 second=0 | hit: 0
text: The node is compared with itself. Return **true**.
```

### Two nodes

```diagram
title: 1 → 2
step: slow stops at node 2, and "reversing" a single node changes nothing
list: [1] -> [2] -> null | at: first=0 second=1 | on: 0, 1
text: 1 and 2 are different, so return **false**. For 5 → 5 the same steps give **true**.
```

### The difference is close to the middle

```diagram
title: 1 → 2 → 3 → 1
step: After reversing the second half
list: [1] -> [2] -> [3:null] <- [1] | at: first=1 second=2 | on: 1, 2 | off: 0, 3
text: The outer pair, 1 and 1, matches. The inner pair, 2 and 3, doesn't. So matching ends are not enough. We must check **every** pair.
```

## Common mistakes

> [!MISTAKE]
> **Comparing before reversing.** Walking `first` from the head and `slow` from the middle compares 1, 2 with 2, 1 in our example. That checks if the two halves are the **same**, not if they're mirrored.

> [!MISTAKE]
> **Looping on `first` instead of `second`.** In an even list, the first half still points into the middle node. `first` is then not null when `second` already is, and reading `second.val` crashes.

> [!MISTAKE]
> **Reversing the whole list.** Then the original order is gone, and there's nothing left to compare with. Reverse only from `slow`.

> [!MISTAKE]
> **Starting the comparison at `slow`.** After reversing, `slow` is the **end** of the reversed part. The front is `prev`, the old last node.

> [!MISTAKE]
> **Comparing `Integer` objects with `!=` in Java.** In the array version, use `.equals()`.

## In an interview

### How to recognise it

- The word "palindrome", or a question that needs the **first and last** nodes together.
- A linked list where you must read from the end, with O(1) extra space. That points to "middle, then reverse".

### What to say

1. "The easy way is to copy the values into an array and compare from both ends. That's O(n) space."
2. "For O(1) space, I find the middle, reverse the second half, and compare both halves node by node."
3. "In an odd list, the middle node is compared with itself, so I don't need a special case."
4. Say that the list is changed, and offer to restore it.

### Questions they may ask next

**"Can you leave the list as it was?"** Yes. Reverse the second half **once more** after comparing. The first half still points to the middle node, so nothing else must be joined:

```diagram
title: Restoring 1 → 2 → 2 → 1
step: After comparing
list: [1] -> [2] -> [2:null] <- [1]
step: After reversing the second half again
list: [1] -> [2] -> [2] => [1] -> null
text: Don't return false in the middle of the loop then. Remember the result in a variable, restore the list, and return the result at the end.
```

**"Why not use recursion?"** It's possible: the calls reach the last node first, and compare on the way back. But the waiting calls use O(n) memory.

**"What if it's a string or an array?"** Then two indexes from both ends are enough, as in the first approach.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Valid Palindrome | two pointers from both ends, on a string |
| Reorder List | find the middle, reverse the second half, then mix the halves |
| Middle of the Linked List, Reverse Linked List | the two tools used here |

## Check yourself

```quiz
The list is 4 → 7 → 9 → 7 → 4. Where does slow stop?
- On the first 7
+ On 9
- On the second 7
> There are 5 nodes, so the middle is at position 2 (counting from 0). That's node 9.
```

```quiz
After reversing the second half of 1 → 2 → 2 → 1, which node does `second` start on?
- The first node
- The middle node
+ The old last node
> After a reversal, prev is on the old last node. That's the front of the reversed part.
```

```quiz
Why is the middle node of an odd list no problem?
- The loop skips it
+ It's compared with itself, which is always equal
- It's removed from the list
> Both halves end at the same middle node, so both pointers reach it in the same round.
```

```quiz
Is 1 → 3 → 2 → 1 a palindrome?
- Yes, because the first and last values are equal
+ No, because 3 and 2 don't match
> The outer pair matches, but the inner pair is 3 and 2. One bad pair makes the answer false.
```

```quiz
What does the O(1) space solution cost us?
- More time than the array version
+ The list is changed while we work
- It works only for even lengths
> Both take O(n) time. Reversing the second half changes the links, so we may have to restore them.
```
