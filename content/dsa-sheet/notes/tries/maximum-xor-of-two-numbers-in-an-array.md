## Understand the problem

You get an array of numbers. Choose two of them, and compute their **XOR**. Find the biggest result that's possible.

**XOR** compares two numbers **bit by bit**. A bit is a 0 or a 1. If the two bits are **different**, the result is 1. If they're the same, it's 0. In code, XOR is the sign `^`.

**Input:** `nums`, with numbers from 0 up to 2³¹ − 1 (about 2 billion). There's at least one number.

**Output:** the biggest XOR of two numbers.

### Example 1

`nums = [2, 8, 5, 9]`. Every number is written with 4 bits here:

```diagram
title: 8 XOR 5
array 8: 1, 0, 0, 0 | hit: 0, 1, 3 | under: eights, fours, twos, ones
array 5: 0, 1, 0, 1 | hit: 0, 1, 3 | under: eights, fours, twos, ones
arrow: different bits give 1 and equal bits give 0
array result: 1, 1, 0, 1 | under: eights, fours, twos, ones
text: The result is 8 + 4 + 0 + 1 = 13. No other pair gives more, so the output is **13**.
```

### Example 2

`nums = [4, 6, 7]`: 4 ^ 6 = 2, 4 ^ 7 = 3 and 6 ^ 7 = 1. The output is **3**.

The two **biggest** numbers aren't always the best pair! 6 and 7 are almost equal in their bits, so their XOR is tiny. We need numbers that are as **different** as possible.

### Special inputs to keep in mind

- **Only one number:** it can be paired with itself. Equal bits give only zeros, so the result is 0.
- **All the numbers are equal:** again 0.
- **There can be 200,000 numbers.** Trying all the pairs takes too long.

## What you need to know first

### Numbers in bits

Computers store numbers with zeros and ones. From right to left, the places are worth 1, 2, 4, 8 and so on. Each place is worth double.

```diagram
title: The number 5 with 4 bits
array bits: 0, 1, 0, 1 | under: 8, 4, 2, 1 | on: 1, 3
text: 4 + 1 = 5. The places are counted from the right, starting with 0. So the 4 is at the place 2, and the 8 at the place 3.
```

### Reading one bit

`(num >> bit) & 1` gives the bit at the place `bit`:

- `>> bit` pushes all the bits to the right by `bit` places. The ones that fall out are gone.
- `& 1` keeps only the last bit.

```diagram
title: The bit at the place 2 of the number 5
array num: 0, 1, 0, 1 | on: 1
arrow: >> 2
array pushed: 0, 0, 0, 1 | on: 3
arrow: & 1
array bit: 1 | hit: 0
```

### Setting one bit

`1 << bit` is a number with only one 1, at the place `bit`. For `bit` = 3, that's 1000 = 8. With `result |= 1 << bit`, we set this bit in `result`.

### A bit further left is worth more than all the bits behind it together

1000 is 8. But 0111 is only 4 + 2 + 1 = 7. So a result with a 1 at the front always beats a result with a 0 there. **The bits at the front decide first.** This is the key to the fast solution.

### A trie

A **trie** is a tree that usually stores words, letter by letter. Words with the same beginning share the same path. If tries are new to you, read [Implement Trie](/courses/data-structures-and-algorithms/tries/implement-trie-prefix-tree) first. Here, we'll store numbers, bit by bit.

## 1. Brute force: try every pair

### The idea

Compute the XOR for every pair of numbers, and remember the biggest result.

### The steps

1. `best` = 0.
2. For every number, and for every number after it: compute the XOR. If it's bigger than `best`, remember it.
3. Return `best`.

### Why does it work?

We try all the pairs. 2 ^ 8 is the same as 8 ^ 2, so every pair is needed only once.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int findMaximumXOR(const vector<int>& nums) {
    int best = 0;
    int n = nums.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {        // every number after it
            best = max(best, nums[i] ^ nums[j]);
        }
    }
    return best;
}

int main() {
    cout << findMaximumXOR({2, 8, 5, 9}) << "\n";
    return 0;
}
--- Java
public class Main {
    static int findMaximumXOR(int[] nums) {
        int best = 0;
        for (int i = 0; i < nums.length; i++) {
            for (int j = i + 1; j < nums.length; j++) {    // every number after it
                best = Math.max(best, nums[i] ^ nums[j]);
            }
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(findMaximumXOR(new int[]{2, 8, 5, 9}));
    }
}
--- Python
def find_maximum_xor(nums):
    best = 0
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):        # every number after it
            best = max(best, nums[i] ^ nums[j])
    return best


print(find_maximum_xor([2, 8, 5, 9]))
```

It prints `13`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `best = 0` | right for only one number | – |
| `j = i + 1` | only the numbers after `i` | with 0, every pair would be computed twice |
| `nums[i] ^ nums[j]` | the XOR of the pair | – |

### Dry run

| Pair | In bits | XOR | `best` |
| --- | --- | --- | --- |
| 2, 8 | 0010 ^ 1000 = 1010 | 10 | 10 |
| 2, 5 | 0010 ^ 0101 = 0111 | 7 | 10 |
| 2, 9 | 0010 ^ 1001 = 1011 | 11 | 11 |
| 8, 5 | 1000 ^ 0101 = 1101 | 13 | **13** |
| 8, 9 | 1000 ^ 1001 = 0001 | 1 | 13 |
| 5, 9 | 0101 ^ 1001 = 1100 | 12 | 13 |

### Time and space

**Time: O(n²).** n numbers have n · (n − 1) / 2 pairs.

**Space: O(1).**

**The limitation:** with 200,000 numbers, there are about 20 billion pairs. That's far too slow.

## 2. Optimal: a trie of bits

### The intuition

Take one number, for example 8 = 1000. What would be its **perfect partner**? The one where every bit is different: 0111. That would give 1111.

This partner may not exist. But the bits at the front are worth more. So we choose from front to back:

- First bit: 8 has a 1. Is there any number that begins with **0**? Then we only look at those.
- Second bit: 8 has a 0. Among them, is there one with a **1** here? And so on.

"Is there a number that begins with these bits?" That's the question a **trie** can answer. So we put all the numbers into a trie, bit by bit, with the front bit at the top:

```diagram
title: The numbers 2, 8, 5 and 9 in a trie of bits
tree trie: ·, 0, 1, 0, 1, 0, null, null, 1, 0, null, 0, null, 0, null, null, 1, 0, 1 | hit: 13, 16, 17, 18 | note: 13=2, 16=5, 17=8, 18=9
text: The way to the 5 is 0, 1, 0, 1. The numbers 8 = 1000 and 9 = 1001 share the first three bits. Every node has at most two children: one for the 0, and one for the 1.
```

Now a number walks down, and always tries to take the **opposite** bit:

- The opposite child is there: great. Take it. This bit of the result is a 1.
- It isn't there: then we have to take the child with the same bit. This bit of the result is a 0.

> [!IMPORTANT]
> It's always right to take the opposite bit if it's possible. A 1 at this place is worth more than everything that can still come behind it.

### The steps

1. Insert all the numbers into the trie, from the highest bit (place 30) down to the place 0.
2. For every number `num`, walk down from the root. For every bit:
   - `want` = the opposite of this bit of `num`.
   - If the child `want` exists, go there, and set this bit in `result`.
   - Otherwise, go to the other child.
3. The biggest `result` is the answer.

Why the place 30? The numbers are smaller than 2³¹, so the places 0 to 30 are enough.

All the numbers must have the **same number of bits** in the trie. So 2 gets many zeros at the front. Only then are the same places on the same level.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

const int TOP_BIT = 30;                          // numbers are below 2^31

struct Node {
    Node* child[2] = {nullptr, nullptr};         // for the bits 0 and 1
};

void insert(Node* root, int num) {
    Node* cur = root;
    for (int bit = TOP_BIT; bit >= 0; bit--) {
        int b = (num >> bit) & 1;                // the bit at this place
        if (cur->child[b] == nullptr) cur->child[b] = new Node();
        cur = cur->child[b];
    }
}

int bestXor(Node* root, int num) {
    Node* cur = root;
    int result = 0;
    for (int bit = TOP_BIT; bit >= 0; bit--) {
        int b = (num >> bit) & 1;
        int want = 1 - b;                        // the opposite bit
        if (cur->child[want] != nullptr) {
            result |= 1 << bit;                  // different: a 1 in the result
            cur = cur->child[want];
        } else {
            cur = cur->child[b];                 // equal: a 0 in the result
        }
    }
    return result;
}

int findMaximumXOR(const vector<int>& nums) {
    Node* root = new Node();
    for (int num : nums) insert(root, num);
    int best = 0;
    for (int num : nums) best = max(best, bestXor(root, num));
    return best;
}

int main() {
    cout << findMaximumXOR({2, 8, 5, 9}) << "\n";
    cout << findMaximumXOR({4, 6, 7}) << "\n";
    return 0;
}
--- Java
class Node {
    Node[] child = new Node[2];                  // for the bits 0 and 1
}

public class Main {
    static final int TOP_BIT = 30;                   // numbers are below 2^31

    static void insert(Node root, int num) {
        Node cur = root;
        for (int bit = TOP_BIT; bit >= 0; bit--) {
            int b = (num >> bit) & 1;                // the bit at this place
            if (cur.child[b] == null) cur.child[b] = new Node();
            cur = cur.child[b];
        }
    }

    static int bestXor(Node root, int num) {
        Node cur = root;
        int result = 0;
        for (int bit = TOP_BIT; bit >= 0; bit--) {
            int b = (num >> bit) & 1;
            int want = 1 - b;                        // the opposite bit
            if (cur.child[want] != null) {
                result |= 1 << bit;                  // different: a 1 in the result
                cur = cur.child[want];
            } else {
                cur = cur.child[b];                  // equal: a 0 in the result
            }
        }
        return result;
    }

    static int findMaximumXOR(int[] nums) {
        Node root = new Node();
        for (int num : nums) insert(root, num);
        int best = 0;
        for (int num : nums) best = Math.max(best, bestXor(root, num));
        return best;
    }

    public static void main(String[] args) {
        System.out.println(findMaximumXOR(new int[]{2, 8, 5, 9}));
        System.out.println(findMaximumXOR(new int[]{4, 6, 7}));
    }
}
--- Python
TOP_BIT = 30                                     # numbers are below 2^31


class Node:
    def __init__(self):
        self.child = [None, None]                # for the bits 0 and 1


def insert(root, num):
    cur = root
    for bit in range(TOP_BIT, -1, -1):
        b = (num >> bit) & 1                     # the bit at this place
        if cur.child[b] is None:
            cur.child[b] = Node()
        cur = cur.child[b]


def best_xor(root, num):
    cur = root
    result = 0
    for bit in range(TOP_BIT, -1, -1):
        b = (num >> bit) & 1
        want = 1 - b                             # the opposite bit
        if cur.child[want] is not None:
            result |= 1 << bit                   # different: a 1 in the result
            cur = cur.child[want]
        else:
            cur = cur.child[b]                   # equal: a 0 in the result
    return result


def find_maximum_xor(nums):
    root = Node()
    for num in nums:
        insert(root, num)
    best = 0
    for num in nums:
        best = max(best, best_xor(root, num))
    return best


print(find_maximum_xor([2, 8, 5, 9]))
print(find_maximum_xor([4, 6, 7]))
```

It prints `13` and `3`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `child[2]` | only two letters are possible here: 0 and 1 | – |
| `bit = TOP_BIT; bit >= 0; bit--` | from the front bit to the last one | from back to front, the small bits would decide first |
| `(num >> bit) & 1` | reads one bit | – |
| `want = 1 - b` | turns 0 into 1, and 1 into 0 | we'd look for equal bits: the smallest XOR |
| `result \|= 1 << bit` | sets this bit in the result | the result would stay 0 |
| `else cur = child[b]` | the only way that's left | we'd stay at the old node |

In the `else` part, `child[b]` always exists: every node above the last level has at least one child, because every number has all 31 bits.

### Dry run: the number 8

For the example, 4 bits are enough, so we start at the place 3. 8 is 1000.

```diagram
title: 8 = 1000 looks for its best partner
step: Place 3: 8 has a 1, so we want a 0. It's there.
tree trie: ·, 0, 1, 0, 1, 0, null, null, 1, 0, null, 0, null, 0, null, null, 1, 0, 1 | on: 1 | path: 0-1 | note: 13=2, 16=5, 17=8, 18=9
array result: 1, ?, ?, ? | hit: 0
text: The numbers 8 and 9 are out of the game now. Only 2 and 5 are still below us.
step: Place 2: 8 has a 0, so we want a 1. It's there.
tree trie: ·, 0, 1, 0, 1, 0, null, null, 1, 0, null, 0, null, 0, null, null, 1, 0, 1 | on: 1, 4 | path: 0-1, 1-4 | note: 13=2, 16=5, 17=8, 18=9
array result: 1, 1, ?, ? | hit: 1
step: Place 1: 8 has a 0, so we want a 1. There's only a 0. We have to take it.
tree trie: ·, 0, 1, 0, 1, 0, null, null, 1, 0, null, 0, null, 0, null, null, 1, 0, 1 | on: 1, 4, 9 | path: 0-1, 1-4, 4-9 | note: 13=2, 16=5, 17=8, 18=9
array result: 1, 1, 0, ? | on: 2
step: Place 0: 8 has a 0, so we want a 1. It's there.
tree trie: ·, 0, 1, 0, 1, 0, null, null, 1, 0, null, 0, null, 0, null, null, 1, 0, 1 | on: 1, 4, 9 | hit: 16 | path: 0-1, 1-4, 4-9, 9-16 | note: 13=2, 16=5, 17=8, 18=9
array result: 1, 1, 0, 1 | hit: 3
text: We arrived at the 5. The result is 1101 = 8 + 4 + 1 = **13**.
```

Line by line:

```trace
title: bestXor(8), with 4 bits (TOP_BIT = 3)
lang: cpp
Node* cur = root;
int result = 0;
for (int bit = TOP_BIT; bit >= 0; bit--) {
    int b = (num >> bit) & 1;
    int want = 1 - b;
    if (cur->child[want] != nullptr) {
        result |= 1 << bit;
        cur = cur->child[want];
    } else {
        cur = cur->child[b];
    }
}
return result;
===
1 | num=8 cur=root | 8 is 1000 in bits. Start at the root.
2 | result=0 | No bits are set yet.
3 | bit=3 | The front bit. It's worth 8.
4 | b=1 | 8 has a 1 here.
5 | want=0 | We want the opposite.
6 | | The root has a child 0.
7 | result=8 | Set the bit that's worth 8.
8 | cur=0 | One step down: 2 and 5 are still possible.
3 | bit=2 | This bit is worth 4.
4 | b=0 | 8 has a 0 here.
5 | want=1 | We want a 1.
6 | | There is a child 1.
7 | result=12 | 8 + 4 = 12.
8 | cur=01 | One step down: only the 5 is left.
3 | bit=1 | This bit is worth 2.
4 | b=0 | 8 has a 0 here.
5 | want=1 | We want a 1.
6 | | There's no child 1.
10 | cur=010 | Take the child 0. The result doesn't get this bit.
3 | bit=0 | The last bit. It's worth 1.
4 | b=0 | 8 has a 0 here.
5 | want=1 | We want a 1.
6 | | There is a child 1.
7 | result=13 | 12 + 1 = 13.
8 | cur=0101 | This is the number 5.
13 | ret | All the bits are done. Return 13.
```

### Dry run: all the numbers

| `num` | Bits | The walk down | Partner | Result | `best` |
| --- | --- | --- | --- | --- | --- |
| 2 | 0010 | 1, 0, 0, 1 | 9 | 1011 = 11 | 11 |
| 8 | 1000 | 0, 1, 0, 1 | 5 | 1101 = 13 | **13** |
| 5 | 0101 | 1, 0, 0, 0 | 8 | 1101 = 13 | 13 |
| 9 | 1001 | 0, 1, 0, 1 | 5 | 1100 = 12 | 13 |

### Why does it work?

**Every walk finds the best partner for its number.** Compare two possible partners, A and B. At the first place where they're different, one of them gives a 1 in the result, and the other one gives a 0. The 1 is worth more than all the places behind it together. So the one with the 1 wins, no matter what comes later. That's the one that the walk takes.

**We do this for every number.** The best pair has two numbers, and the walk of each of them finds the other one, or an equally good one.

Can a number find itself? Yes, if all its bits are the same on the whole way. Then the result is 0, and this doesn't do any harm.

### Time and space

**Time: O(31 · n)**, which is **O(n)**. Every number walks down twice: once for `insert`, and once for `bestXor`. Every walk has 31 steps.

**Space: O(31 · n)** nodes at most. Numbers with the same front bits share their nodes.

With 200,000 numbers, that's about 12 million steps. The brute force had 20 billion pairs.

## Compare the approaches

| Approach | Time | Space | When is it good? |
| --- | --- | --- | --- |
| Every pair | O(n²) | O(1) | up to a few thousand numbers |
| **Trie of bits** | **O(31 · n)** | O(31 · n) | many numbers |

## Edge cases

### Only one number

`[7]`: the trie has only one way. 7 can never take the opposite bit, so the result is **0**.

### Equal numbers

`[6, 6, 6]`: all three have the same way. Again, no bit can be different: **0**.

### A zero in the array

`[0, 12]`: 0 ^ 12 = **12**. A 0 has only zeros, so every 1 of the other number stays.

### Numbers of very different sizes

```diagram
title: 1 and 8 need the same number of bits
array 8: 1, 0, 0, 0 | under: 8, 4, 2, 1
array 1: 0, 0, 0, 1 | under: 8, 4, 2, 1
text: 1 ^ 8 = 1001 = 9. If 1 were stored as just "1", it would stand on the level of the eights, and the result would be wrong.
```

## Common mistakes

> [!MISTAKE]
> **Taking the two biggest numbers.** For `[4, 6, 7]`, 6 ^ 7 is only 1. XOR is about differences, not about size.

> [!MISTAKE]
> **Going from the last bit to the first.** Then the small bits decide, and the big ones are left to chance.

> [!MISTAKE]
> **Skipping the zeros at the front.** All the numbers have to begin at the same place, or the levels don't fit.

> [!MISTAKE]
> **Starting at the wrong place.** The numbers go up to 2³¹ − 1, so the highest place is 30. Starting at 31 would touch the bit for the minus sign.

> [!MISTAKE]
> **Forgetting the brackets.** Write `(num >> bit) & 1`. It's easier to read, and you don't have to know which sign is computed first.

## In an interview

### How to recognise it

- "The biggest XOR" of pairs, or of a number with many others.
- The bits at the front decide first: choose them greedily, with a **trie of bits**.

### What to say

1. "XOR is big if the two numbers are different in their front bits."
2. "I store all the numbers in a trie, from the highest bit to the lowest."
3. "Every number walks down, and takes the opposite bit if it can. That's always right, because one front bit is worth more than all the later ones."
4. "Each walk has 31 steps, so it's O(n)."

### Questions they may ask next

**"Is there a way without a trie?"** Yes, with a hash set. Build the answer from the front. For every place, guess that the bit is a 1. Put the front parts of all the numbers into a set. If two of them have the guessed front part as their XOR, the 1 is possible. Otherwise, the bit is a 0. To check this, use that `a ^ guess = b` is the same as `a ^ b = guess`.

**"What if every question has a limit: the partner may be at most m?"** Sort the questions by `m`, and the numbers by size. Before each question, insert only the numbers up to `m`. That's "Maximum XOR With an Element From Array".

**"How do you find the smallest XOR of two numbers?"** Sort the numbers. The smallest XOR is always between two neighbours.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Implement Trie | the same tree, with letters instead of bits |
| Maximum XOR With an Element From Array | the same walk, with a limit |
| Single Number | XOR, and why equal numbers give 0 |
| Counting Bits | reads numbers bit by bit |

## Check yourself

```quiz
What's 6 ^ 3? (6 is 110, 3 is 011)
- 9
+ 5
- 2
> 110 and 011 are different at the first and the last place: 101 = 5.
```

```quiz
The number has a 0 at some place. Which child do we want?
- The child 0
+ The child 1
- It doesn't matter
> Different bits give a 1 in the result.
```

```quiz
Why may we always take the opposite bit, without looking further down?
+ This bit is worth more than all the later bits together
- The opposite child always exists
- All the numbers below have the same bits
> For example, 1000 is 8, and 0111 is only 7.
```

```quiz
nums = [5, 5]. What's the result?
- 10
- 5
+ 0
> Equal bits always give 0.
```

```quiz
What do we do if the opposite child is missing?
- Stop, the result is 0
+ Take the other child, and this bit of the result is 0
- Go back up
> Later bits can still be different. 8 and 5 had that at the place 1.
```
