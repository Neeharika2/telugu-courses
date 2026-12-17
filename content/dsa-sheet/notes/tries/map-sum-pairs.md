## Understand the problem

Build a class `MapSum` that stores words with numbers. It has two functions:

- `insert(key, val)` stores the word `key` with the number `val`. If the word is already there, the **old number is replaced**.
- `sum(prefix)` adds up the numbers of all the words that begin with `prefix`.

**Input:** the calls, one after the other. The words have only small letters, and the numbers are positive.

**Output:** one number for every `sum`.

### Example 1

```diagram
title: insert("ape", 3), insert("apt", 2) and insert("an", 4)
map stored: ape > 3, apt > 2, an > 4
text: `sum("ap")` adds the numbers of "ape" and "apt": 3 + 2 = **5**. "an" doesn't begin with "ap". And `sum("a")` takes all three: 3 + 2 + 4 = **9**.
```

### Example 2

```diagram
title: Now insert("ape", 1): the word is already there
map stored: ape > 1, apt > 2, an > 4 | on: 0
text: The 3 is **replaced** by the 1. It isn't added. So now `sum("ap")` is 1 + 2 = **3**.
```

This is the trap in this problem: the same word can be inserted again with another number.

### Special inputs to keep in mind

- **No word begins with the prefix:** the sum is 0.
- **The prefix is a whole word:** this word counts, too. `sum("ape")` is 1 now.
- **The new number is smaller than the old one:** the sums have to go down.

## What you need to know first

### A hash map

A **hash map** stores pairs of a key and a value. With the key, it finds the value quickly, on average in O(1) for short keys. If you store a key again, the old value is replaced.

| | C++ | Java | Python |
| --- | --- | --- | --- |
| store | `values[key] = 3` | `values.put(key, 3)` | `values[key] = 3` |
| read, with 0 if it's missing | `values[key]` | `values.getOrDefault(key, 0)` | `values.get(key, 0)` |

In C++, `values[key]` creates the entry with a 0 if it's missing.

### The difference between new and old

If a 3 becomes a 1, what happens to a sum that contains it? We don't have to add everything up again. It changes by `new − old`:

```diagram
title: One number in a sum changes
array numbers: 3, 2, 4 | on: 0
vars: sum = 9
arrow: the 3 becomes a 1: the difference is 1 − 3 = −2
array numbers: 1, 2, 4 | on: 0
vars: sum = 7
text: 9 + (−2) = 7. That's the same as 1 + 2 + 4.
```

We'll call this difference `delta`. That's the usual name for a change.

### A trie, in short

A **trie** (say "try") is a tree that stores words, letter by letter. Words with the same beginning share the same path:

```diagram
title: A trie with the words tea, ten and to
tree trie: ·, t, null, e, o, a, n | hit: 4, 5, 6
text: The dot at the top is the **root**. It has no letter. Every way from the root down spells the beginning of a word. A green node is the **end of a word**: t-e-a, t-e-n and t-o.
```

Every node has two things:

- **children**: a hash map from a letter to the next node
- **isEnd**: does a word end here?

To **insert** a word, start at the root and go down letter by letter. If a child is missing, create it. At the last letter, set `isEnd` to true.

If tries are new to you, read [Implement Trie](/courses/data-structures-and-algorithms/tries/implement-trie-prefix-tree) first. It builds one step by step.

## 1. Brute force: go through all the words

### The idea

Store the pairs in a hash map. For `sum`, go through all the words, and add the numbers of those that begin with the prefix.

### The steps

1. `insert`: store the pair. The map replaces an old number by itself.
2. `sum`: start with `total` = 0. For every stored word: does it begin with `prefix`? Then add its number.

### Why does it work?

The map always has the current number of every word. And `sum` looks at all of them.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <unordered_map>
using namespace std;

class MapSum {
    unordered_map<string, int> values;           // word -> number

public:
    void insert(const string& key, int val) {
        values[key] = val;                       // replaces an old number
    }

    int sum(const string& prefix) {
        int total = 0;
        for (auto& [key, val] : values) {
            if (key.substr(0, prefix.size()) == prefix) total += val;
        }
        return total;
    }
};

int main() {
    MapSum map;
    map.insert("ape", 3);
    map.insert("apt", 2);
    map.insert("an", 4);
    cout << map.sum("ap") << "\n";
    map.insert("ape", 1);
    cout << map.sum("ap") << "\n";
    return 0;
}
--- Java
import java.util.HashMap;
import java.util.Map;

class MapSum {
    private Map<String, Integer> values = new HashMap<>();    // word -> number

    void insert(String key, int val) {
        values.put(key, val);                    // replaces an old number
    }

    int sum(String prefix) {
        int total = 0;
        for (String key : values.keySet()) {
            if (key.startsWith(prefix)) total += values.get(key);
        }
        return total;
    }
}

public class Main {
    public static void main(String[] args) {
        MapSum map = new MapSum();
        map.insert("ape", 3);
        map.insert("apt", 2);
        map.insert("an", 4);
        System.out.println(map.sum("ap"));
        map.insert("ape", 1);
        System.out.println(map.sum("ap"));
    }
}
--- Python
class MapSum:
    def __init__(self):
        self.values = {}                         # word -> number

    def insert(self, key, val):
        self.values[key] = val                   # replaces an old number

    def sum(self, prefix):
        total = 0
        for key, val in self.values.items():
            if key.startswith(prefix):
                total += val
        return total


pairs = MapSum()
pairs.insert("ape", 3)
pairs.insert("apt", 2)
pairs.insert("an", 4)
print(pairs.sum("ap"))
pairs.insert("ape", 1)
print(pairs.sum("ap"))
```

It prints `5` and `3`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `values[key] = val` | stores or replaces | with `+=`, "ape" would have 4 |
| `key.substr(0, prefix.size())` | the beginning of the word, as long as the prefix | – |
| `total += val` | adds the number of a fitting word | – |

### Dry run

| Call | Words that fit | Result |
| --- | --- | --- |
| `sum("ap")` | ape 3, apt 2 | **5** |
| `insert("ape", 1)` | – | ape has 1 now |
| `sum("ap")` | ape 1, apt 2 | **3** |

### Time and space

Let n be the number of stored words, and L the length of a word.

**Time:** `insert` takes O(L). `sum` takes **O(n · L)**, because it looks at every word.

**Space: O(S)**, where S is the number of letters in all the words.

**The limitation:** if `sum` is called often, we add up the same numbers again and again. We could store the sums.

## 2. Better: store the sum of every prefix

### The idea

Keep a second hash map. It has the finished sum for **every prefix** of every word. Then `sum` is only one look into this map.

```diagram
title: The sums after the three calls
map sums: a > 9, ap > 5, ape > 3, apt > 2, an > 4
text: "ape" with its 3 is a part of three sums: a, ap and ape.
```

If a word gets a new number, all the sums of its prefixes change by the same `delta` = new − old.

### The steps

1. `insert`:
   - `delta` = `val` − the old number of `key`. For a new word, the old number is 0.
   - Store `val` as the new number.
   - Add `delta` to the sum of every prefix of `key`.
2. `sum`: return the stored sum of `prefix`, or 0 if there's none.

### Why does it work?

A word counts for exactly those sums whose prefix is a beginning of the word. And these are the ones that we change.

With `delta`, the old number goes out of the sum, and the new one comes in. Both happen in one step.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <unordered_map>
using namespace std;

class MapSum {
    unordered_map<string, int> values;           // word -> number
    unordered_map<string, int> sums;             // prefix -> sum

public:
    void insert(const string& key, int val) {
        int delta = val - values[key];           // new minus old
        values[key] = val;
        for (int length = 1; length <= (int)key.size(); length++) {
            sums[key.substr(0, length)] += delta;
        }
    }

    int sum(const string& prefix) {
        auto found = sums.find(prefix);
        return found == sums.end() ? 0 : found->second;
    }
};

int main() {
    MapSum map;
    map.insert("ape", 3);
    map.insert("apt", 2);
    map.insert("an", 4);
    cout << map.sum("ap") << "\n";
    map.insert("ape", 1);
    cout << map.sum("ap") << "\n";
    return 0;
}
--- Java
import java.util.HashMap;
import java.util.Map;

class MapSum {
    private Map<String, Integer> values = new HashMap<>();    // word -> number
    private Map<String, Integer> sums = new HashMap<>();      // prefix -> sum

    void insert(String key, int val) {
        int delta = val - values.getOrDefault(key, 0);    // new minus old
        values.put(key, val);
        for (int length = 1; length <= key.length(); length++) {
            String prefix = key.substring(0, length);
            sums.put(prefix, sums.getOrDefault(prefix, 0) + delta);
        }
    }

    int sum(String prefix) {
        return sums.getOrDefault(prefix, 0);
    }
}

public class Main {
    public static void main(String[] args) {
        MapSum map = new MapSum();
        map.insert("ape", 3);
        map.insert("apt", 2);
        map.insert("an", 4);
        System.out.println(map.sum("ap"));
        map.insert("ape", 1);
        System.out.println(map.sum("ap"));
    }
}
--- Python
class MapSum:
    def __init__(self):
        self.values = {}                         # word -> number
        self.sums = {}                           # prefix -> sum

    def insert(self, key, val):
        delta = val - self.values.get(key, 0)    # new minus old
        self.values[key] = val
        for length in range(1, len(key) + 1):
            prefix = key[:length]
            self.sums[prefix] = self.sums.get(prefix, 0) + delta

    def sum(self, prefix):
        return self.sums.get(prefix, 0)


pairs = MapSum()
pairs.insert("ape", 3)
pairs.insert("apt", 2)
pairs.insert("an", 4)
print(pairs.sum("ap"))
pairs.insert("ape", 1)
print(pairs.sum("ap"))
```

It prints `5` and `3` again.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `val - values[key]` | the change | with `val` alone, the old number would stay in the sums |
| `delta` **before** `values[key] = val` | needs the old number | `delta` would always be 0 |
| `length <= key.size()` | the whole word is a prefix, too | `sum("ape")` would be 0 |
| `found == sums.end() ? 0 : …` | a prefix that nobody has gives 0 | – |

### Dry run

| Call | `delta` | a | ap | ape | apt | an |
| --- | --- | --- | --- | --- | --- | --- |
| `insert("ape", 3)` | 3 − 0 = 3 | 3 | 3 | 3 | – | – |
| `insert("apt", 2)` | 2 − 0 = 2 | 5 | 5 | 3 | 2 | – |
| `insert("an", 4)` | 4 − 0 = 4 | 9 | 5 | 3 | 2 | 4 |
| `insert("ape", 1)` | 1 − 3 = −2 | 7 | 3 | 1 | 2 | 4 |

### Time and space

**Time:** `sum` takes **O(L)**: the map has to read the prefix once. `insert` takes **O(L²)**, because it cuts out texts with the lengths 1, 2, 3 … L.

**Space:** up to **O(L²)** letters for one word.

**The limitation:** the prefixes "a", "ap" and "ape" are stored as three separate texts, although each one is just the one before it plus one letter.

## 3. Optimal: a trie with the sums in the nodes

### The intuition

In a trie, every node **is** a prefix. So we don't have to store the prefixes as texts. We simply write the sum into the node:

```diagram
title: Every node has the sum of all the words that go through it
tree trie: ·, a, null, p, n, e, t | hit: 4, 5, 6 | note: 1=9, 3=5, 4=4, 5=3, 6=2
text: The a has 9, because all three words go through it: 3 + 2 + 4. Through the p go "ape" and "apt": 3 + 2 = 5. Green nodes are the ends of words.
```

- `insert` walks down along the word, and adds `delta` to every node on its way.
- `sum` walks down along the prefix, and reads the number at the end.

The old number of a word is still kept in a hash map. We need it for `delta`.

### The steps

1. `insert(key, val)`:
   - `delta` = `val` − the old number, or − 0 for a new word. Store `val`.
   - Start at the root. For every letter: create the child if it's missing, go there, and add `delta` to its `sum`.
2. `sum(prefix)`:
   - Start at the root, and walk down along the prefix.
   - Is a child missing? Then no word begins like this: return 0.
   - Return the `sum` of the last node.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <unordered_map>
using namespace std;

struct Node {
    unordered_map<char, Node*> children;         // letter -> next node
    int sum = 0;                                 // of all the words through here
};

class MapSum {
    Node* root = new Node();
    unordered_map<string, int> values;           // word -> number

public:
    void insert(const string& key, int val) {
        int delta = val - values[key];           // new minus old
        values[key] = val;
        Node* cur = root;
        for (char letter : key) {
            if (cur->children.count(letter) == 0) {
                cur->children[letter] = new Node();
            }
            cur = cur->children[letter];
            cur->sum += delta;                   // every node on the way
        }
    }

    int sum(const string& prefix) {
        Node* cur = root;
        for (char letter : prefix) {
            if (cur->children.count(letter) == 0) return 0;
            cur = cur->children[letter];
        }
        return cur->sum;
    }
};

int main() {
    MapSum map;
    map.insert("ape", 3);
    map.insert("apt", 2);
    map.insert("an", 4);
    cout << map.sum("ap") << "\n";
    map.insert("ape", 1);
    cout << map.sum("ap") << "\n";
    cout << map.sum("b") << "\n";
    return 0;
}
--- Java
import java.util.HashMap;
import java.util.Map;

class Node {
    Map<Character, Node> children = new HashMap<>();    // letter -> next node
    int sum = 0;                                 // of all the words through here
}

class MapSum {
    private Node root = new Node();
    private Map<String, Integer> values = new HashMap<>();    // word -> number

    void insert(String key, int val) {
        int delta = val - values.getOrDefault(key, 0);    // new minus old
        values.put(key, val);
        Node cur = root;
        for (char letter : key.toCharArray()) {
            if (!cur.children.containsKey(letter)) {
                cur.children.put(letter, new Node());
            }
            cur = cur.children.get(letter);
            cur.sum += delta;                    // every node on the way
        }
    }

    int sum(String prefix) {
        Node cur = root;
        for (char letter : prefix.toCharArray()) {
            if (!cur.children.containsKey(letter)) return 0;
            cur = cur.children.get(letter);
        }
        return cur.sum;
    }
}

public class Main {
    public static void main(String[] args) {
        MapSum map = new MapSum();
        map.insert("ape", 3);
        map.insert("apt", 2);
        map.insert("an", 4);
        System.out.println(map.sum("ap"));
        map.insert("ape", 1);
        System.out.println(map.sum("ap"));
        System.out.println(map.sum("b"));
    }
}
--- Python
class Node:
    def __init__(self):
        self.children = {}                       # letter -> next node
        self.sum = 0                             # of all the words through here


class MapSum:
    def __init__(self):
        self.root = Node()
        self.values = {}                         # word -> number

    def insert(self, key, val):
        delta = val - self.values.get(key, 0)    # new minus old
        self.values[key] = val
        cur = self.root
        for letter in key:
            if letter not in cur.children:
                cur.children[letter] = Node()
            cur = cur.children[letter]
            cur.sum += delta                     # every node on the way

    def sum(self, prefix):
        cur = self.root
        for letter in prefix:
            if letter not in cur.children:
                return 0
            cur = cur.children[letter]
        return cur.sum


pairs = MapSum()
pairs.insert("ape", 3)
pairs.insert("apt", 2)
pairs.insert("an", 4)
print(pairs.sum("ap"))
pairs.insert("ape", 1)
print(pairs.sum("ap"))
print(pairs.sum("b"))
```

It prints `5`, `3` and `0`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `int sum = 0` in the node | a new node has no words yet | – |
| `delta = val - values[key]` | the change for all the sums | inserting a word twice would count it twice |
| `cur->sum += delta` **after** the step down | changes the node of this letter | the sums would be in the wrong nodes |
| `+= delta` in **every** node | the word counts for all its prefixes | only the sum of the whole word would be right |
| `return 0` | no word goes this way | we'd go on from nothing |

### Dry run

```diagram
title: The sums in the nodes
step: insert("ape", 3): the word is new, so delta = 3
tree trie: ·, a, null, p, null, e | on: 1, 3, 5 | note: 1=3, 3=3, 5=3 | path: 0-1, 1-3, 3-5
step: insert("apt", 2): new, so delta = 2. Add it at a, p and t.
tree trie: ·, a, null, p, null, e, t | on: 1, 3, 6 | note: 1=5, 3=5, 5=3, 6=2 | path: 0-1, 1-3, 3-6
step: insert("an", 4): new, so delta = 4. Add it at a and n.
tree trie: ·, a, null, p, n, e, t | on: 1, 4 | note: 1=9, 3=5, 4=4, 5=3, 6=2 | path: 0-1, 1-4
text: Now `sum("ap")` walks from the root to a, and then to p. There it reads **5**.
step: insert("ape", 1): the old number is 3, so delta = 1 − 3 = −2
tree trie: ·, a, null, p, n, e, t | on: 1, 3, 5 | note: 1=7, 3=3, 4=4, 5=1, 6=2 | path: 0-1, 1-3, 3-5
text: All three sums on the way go down by 2. The t and the n don't change. Now `sum("ap")` reads **3**.
```

The last `insert`, line by line:

```trace
title: insert("ape", 1), when "ape" already has the 3
lang: cpp
int delta = val - values[key];
values[key] = val;
Node* cur = root;
for (char letter : key) {
    if (cur->children.count(letter) == 0) {
        cur->children[letter] = new Node();
    }
    cur = cur->children[letter];
    cur->sum += delta;
}
===
1 | key=ape val=1 values={ape:3,apt:2,an:4} delta=-2 | The old number is 3. The change is 1 − 3 = −2.
2 | values={ape:1,apt:2,an:4} | Store the new number.
3 | cur=root | Start at the root.
4 | letter=a | The first letter.
5 | | The child a is there.
8 | cur=a sum=9 | One step down. Its sum is 9.
9 | sum=7 | 9 − 2 = 7.
4 | letter=p | The second letter.
5 | | The child p is there.
8 | cur=ap sum=5 | One step down. Its sum is 5.
9 | sum=3 | 5 − 2 = 3.
4 | letter=e | The third letter.
5 | | The child e is there.
8 | cur=ape sum=3 | One step down. Its sum is 3.
9 | sum=1 | 3 − 2 = 1. The word is over, and all its sums are right again.
```

### Why does it work?

For every node, this is always true: **`sum` is the total of the numbers of all the words that go through it.**

- At the beginning, it's true: there are no words, and no nodes.
- `insert` changes the number of one word by `delta`. This word goes through exactly the nodes on its way. All of them get `delta`, and no others. So it stays true.

The words that begin with `prefix` are exactly those that go through its last node. So its `sum` is the answer.

### Time and space

L is the length of the word or the prefix.

**Time: O(L)** for both functions. Every letter is one step down.

**Space: O(S)** for the nodes and for the hash map with the numbers, where S is the number of letters in all the words.

## Compare the approaches

n is the number of words, and L the length of the word or the prefix.

| Approach | `insert` | `sum` | When is it good? |
| --- | --- | --- | --- |
| Go through all | O(L) | O(n · L) | `sum` is called rarely |
| Sums in a map | O(L²) | O(L) | short words |
| **Sums in a trie** | **O(L)** | **O(L)** | always |

## Edge cases

### The same word with the same number

`insert("an", 4)` again: `delta` is 4 − 4 = 0. We add 0 everywhere, and nothing changes.

### No word fits

`sum("b")`: the root has no child b. The result is **0**. The same is true before the first `insert`.

### The prefix is longer than the words

`sum("apes")`: after the e, there's no child s. The result is **0**, although "ape" is stored. "ape" doesn't begin with "apes".

### A word inside another word

```diagram
title: insert("an", 4) and insert("ant", 5)
tree trie: ·, a, null, n, null, t | hit: 3, 5 | note: 1=9, 3=9, 5=5
text: `sum("an")` is **9**: the word "an" itself counts, and "ant", too. `sum("ant")` is **5**.
```

## Common mistakes

> [!MISTAKE]
> **Adding `val` instead of `delta`.** If "ape" first has the 3 and then the 1, the sums would have 4 for it. The old number has to go out.

> [!MISTAKE]
> **Storing the new number before computing `delta`.** Then the old one is already gone, and `delta` is always 0.

> [!MISTAKE]
> **Changing only the last node.** Then `sum("ap")` doesn't know about "ape". Every node on the way needs the change.

> [!MISTAKE]
> **Returning an error if nothing fits.** The sum of no numbers is 0.

> [!MISTAKE]
> **Replacing the sum in the nodes with `val`.** Other words go through the same nodes. Their numbers would be lost.

## In an interview

### How to recognise it

- A question about **all the words with the same beginning**: how many, how much, which one is the biggest.
- Then store the answer in the nodes of a trie, and keep it right with every `insert`.

### What to say

1. "Every node of the trie is a prefix. I store the sum of all its words there."
2. "When a word gets a new number, I add the difference between new and old to every node on its way."
3. "For the old number, I keep a hash map."
4. "Both functions take O(L)."

### Questions they may ask next

**"Can you do it without the second hash map?"** Yes. Store the number of the word in its last node. Then `insert` walks down twice: first to read the old number, and then to add `delta`.

**"How would you delete a word?"** It's an `insert` with the number 0. The nodes stay there, but they don't add anything.

**"What if we want the biggest number instead of the sum?"** That's harder, because a difference doesn't help. If the biggest number gets smaller, you have to look at all the children again, from the bottom up.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Implement Trie | the same walk down |
| Search Suggestions System | every node remembers something about its words |
| Range Sum Query | finished sums instead of adding again |
| Design Add and Search Words | a class with a trie inside |

## Check yourself

```quiz
insert("sun", 5), insert("sum", 2). What's sum("su")?
+ 7
- 5
- 2
> Both words begin with "su": 5 + 2.
```

```quiz
After that, insert("sun", 8). What's delta?
- 8
+ 3
- 13
> New minus old: 8 − 5.
```

```quiz
What's sum("su") now?
- 15
- 8
+ 10
> 7 + 3 = 10. That's also 8 + 2.
```

```quiz
Which nodes change with insert("cat", 1)?
+ c, ca and cat
- Only cat
- All the nodes
> The word counts for all its prefixes.
```

```quiz
What does sum return for a prefix that no word has?
- −1
+ 0
- An error
> The sum of no numbers is 0.
```
