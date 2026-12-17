## Understand the problem

Build a class `Trie` that remembers words. It has three functions:

- `insert(word)` stores a word.
- `search(word)` says if exactly this word was stored.
- `startsWith(prefix)` says if **any** stored word begins with `prefix`.

A **prefix** is the beginning of a word. The word `tea` has the prefixes `t`, `te` and `tea`.

**Input:** the calls, one after the other. All the words have at least one letter, and only small letters.

**Output:** `true` or `false` for every `search` and every `startsWith`.

### Example 1

```diagram
title: After insert("tea"), insert("ten") and insert("to")
set stored words: tea, ten, to
text: `search("tea")` is **true**: we stored it. `search("te")` is **false**: nobody stored the word "te". But `startsWith("te")` is **true**, because "tea" and "ten" begin with it.
```

This is the most important difference in this problem: "te" is only a **beginning** here, and not a word.

### Example 2

```diagram
title: Now insert("te"), too
set stored words: tea, ten, to, te
text: Now `search("te")` is **true**. And `startsWith("ta")` is **false**: no stored word begins with "ta".
```

### Special inputs to keep in mind

- **A word that's the beginning of another one:** "te" and "tea". Both have to be found.
- **The same word twice:** nothing changes the second time.
- **A question before the first `insert`:** the answer is always `false`.

## What you need to know first

### A class keeps its data between the calls

A **class** puts data and functions together. An **object** is one thing that's built from it. The data in the object stays between the calls. So what `insert` stores is still there when `search` is called later.

### A tree

A **tree** has **nodes**, connected from top to bottom. The node at the top is the **root**. The nodes right below a node are its **children**. In a binary tree, a node has at most 2 children. Here, a node can have up to 26: one for each letter.

### A hash map

A **hash map** stores pairs of a key and a value, and finds the value of a key quickly, on average in O(1). We'll use a letter as the key, and the next node as the value:

```diagram
title: A hash map from letters to nodes
map children: e > node for e, o > node for o
text: "Is there a way with the letter e?" is one quick question to the map.
```

## 1. Brute force: a list of words

### The idea

Put every word into a list. For every question, go through the whole list.

### The steps

1. `insert`: append the word to the list.
2. `search`: compare the word with every word in the list.
3. `startsWith`: check for every word in the list whether it begins with the prefix.

### Why does it work?

All the stored words are in the list, and we look at every one of them. So we can't miss any.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

class Trie {
    vector<string> words;

public:
    void insert(const string& word) {
        words.push_back(word);
    }

    bool search(const string& word) {
        for (const string& w : words) {
            if (w == word) return true;          // exactly this word
        }
        return false;
    }

    bool startsWith(const string& prefix) {
        for (const string& w : words) {          // compare only the beginning
            if (w.substr(0, prefix.size()) == prefix) return true;
        }
        return false;
    }
};

int main() {
    Trie trie;
    trie.insert("tea");
    trie.insert("ten");
    trie.insert("to");
    cout << boolalpha;                               // prints true and false
    cout << trie.search("tea") << "\n";
    cout << trie.search("te") << "\n";
    cout << trie.startsWith("te") << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

class Trie {
    private List<String> words = new ArrayList<>();

    void insert(String word) {
        words.add(word);
    }

    boolean search(String word) {
        for (String w : words) {
            if (w.equals(word)) return true;     // exactly this word
        }
        return false;
    }

    boolean startsWith(String prefix) {
        for (String w : words) {                 // compare only the beginning
            if (w.startsWith(prefix)) return true;
        }
        return false;
    }
}

public class Main {
    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("tea");
        trie.insert("ten");
        trie.insert("to");
        System.out.println(trie.search("tea"));
        System.out.println(trie.search("te"));
        System.out.println(trie.startsWith("te"));
    }
}
--- Python
class Trie:
    def __init__(self):
        self.words = []

    def insert(self, word):
        self.words.append(word)

    def search(self, word):
        for w in self.words:
            if w == word:                        # exactly this word
                return True
        return False

    def starts_with(self, prefix):
        for w in self.words:                     # compare only the beginning
            if w.startswith(prefix):
                return True
        return False


trie = Trie()
trie.insert("tea")
trie.insert("ten")
trie.insert("to")
print(trie.search("tea"))
print(trie.search("te"))
print(trie.starts_with("te"))
```

It prints `true`, `false` and `true`, each on its own line. Python writes them with a capital letter: `True` and `False`. (On LeetCode, the Python function must have the name `startsWith`.)

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `w == word` | compares the whole words | – |
| `w.substr(0, prefix.size())` | cuts out the beginning, as long as the prefix | "tea" would never be equal to "te" |
| `return false` after the loop | no word fitted | with `return false` inside, only the first word would count |

### Dry run

The list is `tea, ten, to`.

| Call | We compare with | Result |
| --- | --- | --- |
| `search("tea")` | tea: equal | **true** |
| `search("te")` | tea, ten, to: none is equal | **false** |
| `startsWith("te")` | tea: begins with te | **true** |
| `startsWith("ta")` | tea, ten, to: none begins with ta | **false** |

### Time and space

Let n be the number of stored words, and L the length of a word.

**Time:** `insert` takes O(L), to copy the word. `search` and `startsWith` take **O(n · L)**: in the worst case, we compare with all the words.

**Space: O(S)**, where S is the number of letters in all the words.

**The limitation:** with 30,000 words and 30,000 questions, that's up to 900 million comparisons of words. Every question looks at all the words, also at those that begin with a completely different letter.

## 2. Better: a hash set with all the prefixes

### The idea

A **hash set** remembers values, and says in about O(1) if a value is there. One set for the words makes `search` fast. For `startsWith`, we store **every prefix** of every word in a second set:

```diagram
title: The two sets after tea, ten and to
set words: tea, ten, to
set prefixes: t, te, tea, ten, to
text: "tea" has the prefixes t, te and tea. "ten" adds only ten, because t and te are already there. "to" adds only to.
```

### The steps

1. `insert`: put the word into `words`. Then put its first letter, its first 2 letters, its first 3 letters, and so on into `prefixes`.
2. `search`: is the word in `words`?
3. `startsWith`: is the prefix in `prefixes`?

### Why does it work?

A stored word begins with `prefix` exactly when `prefix` is one of its prefixes. And we stored all of them.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <unordered_set>
using namespace std;

class Trie {
    unordered_set<string> words;
    unordered_set<string> prefixes;

public:
    void insert(const string& word) {
        words.insert(word);
        for (int length = 1; length <= (int)word.size(); length++) {
            prefixes.insert(word.substr(0, length));
        }
    }

    bool search(const string& word) {
        return words.count(word) > 0;
    }

    bool startsWith(const string& prefix) {
        return prefixes.count(prefix) > 0;
    }
};

int main() {
    Trie trie;
    trie.insert("tea");
    trie.insert("ten");
    trie.insert("to");
    cout << boolalpha;                               // prints true and false
    cout << trie.search("tea") << "\n";
    cout << trie.search("te") << "\n";
    cout << trie.startsWith("te") << "\n";
    return 0;
}
--- Java
import java.util.HashSet;
import java.util.Set;

class Trie {
    private Set<String> words = new HashSet<>();
    private Set<String> prefixes = new HashSet<>();

    void insert(String word) {
        words.add(word);
        for (int length = 1; length <= word.length(); length++) {
            prefixes.add(word.substring(0, length));
        }
    }

    boolean search(String word) {
        return words.contains(word);
    }

    boolean startsWith(String prefix) {
        return prefixes.contains(prefix);
    }
}

public class Main {
    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("tea");
        trie.insert("ten");
        trie.insert("to");
        System.out.println(trie.search("tea"));
        System.out.println(trie.search("te"));
        System.out.println(trie.startsWith("te"));
    }
}
--- Python
class Trie:
    def __init__(self):
        self.words = set()
        self.prefixes = set()

    def insert(self, word):
        self.words.add(word)
        for length in range(1, len(word) + 1):
            self.prefixes.add(word[:length])

    def search(self, word):
        return word in self.words

    def starts_with(self, prefix):
        return prefix in self.prefixes


trie = Trie()
trie.insert("tea")
trie.insert("ten")
trie.insert("to")
print(trie.search("tea"))
print(trie.search("te"))
print(trie.starts_with("te"))
```

It prints `true`, `false` and `true` again.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| two different sets | words and beginnings are separate | `search("te")` would be true |
| `length <= word.size()` | the whole word is a prefix of itself, too | `startsWith("tea")` would be false |
| `substr(0, length)` | the first `length` letters | – |

### Dry run

| Call | New in `words` | New in `prefixes` |
| --- | --- | --- |
| `insert("tea")` | tea | t, te, tea |
| `insert("ten")` | ten | ten |
| `insert("to")` | to | to |

Then `search("te")` asks the set `words`: not there, **false**. `startsWith("te")` asks the set `prefixes`: it's there, **true**.

### Time and space

**Time:** `search` and `startsWith` take **O(L)** on average, because the set has to read the whole text once. `insert` takes **O(L²)**: it copies texts with the lengths 1, 2, 3 … L.

**Space: O(L²)** for one word, if it shares nothing. For a word with 2,000 letters, the prefixes have 1 + 2 + … + 2,000 = about 2 million letters.

**The limitation:** the same letters are stored many times. The t of "tea" is in t, in te, and in tea.

## 3. Optimal: the trie

### The intuition

Every prefix is the one before it plus **one** letter: t, t**e**, te**a**. So we don't have to store the whole prefix again. We only store the new letter, and hang it below the old prefix.

That's a tree of letters, the **trie** (say "try"):

```diagram
title: A trie with tea, ten and to
tree trie: ·, t, null, e, o, a, n | hit: 4, 5, 6
text: The dot at the top is the **root**. It has no letter: nothing is read yet. Every way from the root down spells a prefix. All the words share the t, and "tea" and "ten" also share the e.
```

But how do we see that "tea" is a word, and "te" isn't? We need a mark. So every node has:

- **children**: a hash map from a letter to the next node
- **isEnd**: `true` if a word ends exactly here. These are the green nodes.

> [!IMPORTANT]
> If the way exists, it's a **prefix**. If the way exists **and** the last node has `isEnd`, it's a **word**.

### The steps

**`insert(word)`**

1. Start at the root.
2. For every letter: if there's no child with this letter, create it. Then go to this child.
3. At the last node, set `isEnd` to true.

**`search` and `startsWith`** both start with the same walk:

1. Start at the root.
2. For every letter: if there's no child with this letter, the way ends. The answer is `false`.
3. The whole text is read. `startsWith` returns `true` right away. `search` returns the `isEnd` of the last node.

That's why we write one helper function for the walk, `find`. It returns the last node, or "nothing" if the way ends too early.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <unordered_map>
using namespace std;

struct Node {
    unordered_map<char, Node*> children;         // letter -> next node
    bool isEnd = false;                          // does a word end here?
};

class Trie {
    Node* root = new Node();

    Node* find(const string& text) {             // walks down along the text
        Node* cur = root;
        for (char letter : text) {
            if (cur->children.count(letter) == 0) return nullptr;
            cur = cur->children[letter];
        }
        return cur;                              // the node of the last letter
    }

public:
    void insert(const string& word) {
        Node* cur = root;
        for (char letter : word) {
            if (cur->children.count(letter) == 0) {
                cur->children[letter] = new Node();    // a new branch
            }
            cur = cur->children[letter];         // one step down
        }
        cur->isEnd = true;
    }

    bool search(const string& word) {
        Node* node = find(word);
        return node != nullptr && node->isEnd;
    }

    bool startsWith(const string& prefix) {
        return find(prefix) != nullptr;
    }
};

int main() {
    Trie trie;
    trie.insert("tea");
    trie.insert("ten");
    trie.insert("to");
    cout << boolalpha;                               // prints true and false
    cout << trie.search("tea") << "\n";
    cout << trie.search("te") << "\n";
    cout << trie.startsWith("te") << "\n";
    trie.insert("te");
    cout << trie.search("te") << "\n";
    return 0;
}
--- Java
import java.util.HashMap;
import java.util.Map;

class Node {
    Map<Character, Node> children = new HashMap<>();    // letter -> next node
    boolean isEnd = false;                       // does a word end here?
}

class Trie {
    private Node root = new Node();

    private Node find(String text) {             // walks down along the text
        Node cur = root;
        for (char letter : text.toCharArray()) {
            if (!cur.children.containsKey(letter)) return null;
            cur = cur.children.get(letter);
        }
        return cur;                              // the node of the last letter
    }

    void insert(String word) {
        Node cur = root;
        for (char letter : word.toCharArray()) {
            if (!cur.children.containsKey(letter)) {
                cur.children.put(letter, new Node());    // a new branch
            }
            cur = cur.children.get(letter);      // one step down
        }
        cur.isEnd = true;
    }

    boolean search(String word) {
        Node node = find(word);
        return node != null && node.isEnd;
    }

    boolean startsWith(String prefix) {
        return find(prefix) != null;
    }
}

public class Main {
    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("tea");
        trie.insert("ten");
        trie.insert("to");
        System.out.println(trie.search("tea"));
        System.out.println(trie.search("te"));
        System.out.println(trie.startsWith("te"));
        trie.insert("te");
        System.out.println(trie.search("te"));
    }
}
--- Python
class Node:
    def __init__(self):
        self.children = {}                       # letter -> next node
        self.is_end = False                      # does a word end here?


class Trie:
    def __init__(self):
        self.root = Node()

    def find(self, text):                        # walks down along the text
        cur = self.root
        for letter in text:
            if letter not in cur.children:
                return None
            cur = cur.children[letter]
        return cur                               # the node of the last letter

    def insert(self, word):
        cur = self.root
        for letter in word:
            if letter not in cur.children:
                cur.children[letter] = Node()    # a new branch
            cur = cur.children[letter]           # one step down
        cur.is_end = True

    def search(self, word):
        node = self.find(word)
        return node is not None and node.is_end

    def starts_with(self, prefix):
        return self.find(prefix) is not None


trie = Trie()
trie.insert("tea")
trie.insert("ten")
trie.insert("to")
print(trie.search("tea"))
print(trie.search("te"))
print(trie.starts_with("te"))
trie.insert("te")
print(trie.search("te"))
```

It prints `true`, `false`, `true` and `true`: after `insert("te")`, the word is found.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `cur = root` | every word starts at the top | the words would hang below each other |
| `count(letter) == 0` in `insert` | creates a child only if it's missing | a new node would replace the old one, with all the words below it |
| `cur = children[letter]` | goes one step down | all the letters would hang on the root |
| `cur->isEnd = true` | marks the last node | no word would ever be found |
| `return nullptr` in `find` | the way ends too early | we'd go on from nothing: an error |
| `node->isEnd` in `search` | is it a word, or only a beginning? | `search("te")` would be true |

In C++, be careful with `children[letter]`: if the letter is missing, the map **creates** an empty entry. That's why `find` asks with `count` first.

### Dry run: inserting the words

```diagram
title: insert("tea"), insert("ten") and insert("to")
step: The empty trie: only the root
tree trie: ·
arrow: insert("tea")
step: t, e and a are missing. Create 3 nodes, and mark the a.
tree trie: ·, t, null, e, null, a | on: 1, 3 | hit: 5
vars: new nodes = 3
arrow: insert("ten")
step: t and e are already there. Only the n is new.
tree trie: ·, t, null, e, null, a, n | hit: 5, 6 | path: 0-1, 1-3, 3-6
vars: new nodes = 1
arrow: insert("to")
step: t is already there. Only the o is new.
tree trie: ·, t, null, e, o, a, n | hit: 4, 5, 6 | path: 0-1, 1-4
vars: new nodes = 1
text: Green nodes are the ends of words. The thick way shows where the last word went. Three words with 8 letters need only 5 nodes below the root.
```

### Dry run: the questions

```diagram
title: search("te") and startsWith("te")
step: Both walk the same way: from the root to t, and then to e
tree trie: ·, t, null, e, o, a, n | hit: 4, 5, 6 | on: 3 | path: 0-1, 1-3 | at: cur=3
text: The whole text "te" is read, and the way exists. So `startsWith("te")` is **true**. But the e isn't green: no word ends here. So `search("te")` is **false**.
step: After insert("te")
tree trie: ·, t, null, e, o, a, n | hit: 3, 4, 5, 6 | path: 0-1, 1-3 | at: cur=3
text: No new node was necessary. Only the mark at the e is new. Now `search("te")` is **true**.
```

And `startsWith("ta")`: from the root to t. Is there a child a? No: t only has the children e and o. So `find` returns nothing, and the answer is **false**.

Here's the walk for `insert("ten")`, line by line. "tea" is already in the trie:

```trace
title: insert("ten") after "tea"
lang: cpp
Node* cur = root;
for (char letter : word) {
    if (cur->children.count(letter) == 0) {
        cur->children[letter] = new Node();
    }
    cur = cur->children[letter];
}
cur->isEnd = true;
===
1 | word=ten cur=root children=[t] isEnd=false | Start at the root. It has one child, t.
2 | letter=t | The first letter.
3 | | There is a child t: nothing to create.
6 | cur=t children=[e] | Go down to t.
2 | letter=e | The second letter.
3 | | There is a child e: nothing to create.
6 | cur=e children=[a] | Go down to e.
2 | letter=n | The third letter.
3 | | There's no child n yet.
4 | children=[a,n] | Create it. Now e has two children.
6 | cur=n children=[] | Go down to the new node.
8 | -letter isEnd=true | The word is over: mark this node.
```

And now `search("te")`, with its helper function `find`. The trie has "tea", "ten" and "to":

```trace
title: search("te")
lang: cpp
Node* find(const string& text) {
    Node* cur = root;
    for (char letter : text) {
        if (cur->children.count(letter) == 0) return nullptr;
        cur = cur->children[letter];
    }
    return cur;
}
bool search(const string& word) {
    Node* node = find(word);
    return node != nullptr && node->isEnd;
}
===
10 | word=te | First, walk down along the word.
1 | call:"find(te)" text=te | The helper function starts.
2 | cur=root children=[t] isEnd=false | Start at the root.
3 | letter=t | The first letter.
4 | | There is a child t: the way goes on.
5 | cur=t children=[e,o] | Go down.
3 | letter=e | The second letter.
4 | | There is a child e: the way goes on.
5 | cur=e children=[a,n] | Go down.
7 | ret | The text is over. Return the node e.
10 | node=e isEnd=false | We got a node, so the way exists.
11 | | But isEnd is false: "te" is only a beginning. The answer is false.
```

### Why does it work?

- **Every prefix has exactly one node.** From a node, there's at most one child for each letter. So a text leads to exactly one place, or to none.
- **A node only exists if some word goes through it.** We create nodes only in `insert`. So if the way for a prefix exists, at least one word begins with it.
- **`isEnd` is only set at the last letter of a word.** So `search` finds exactly the stored words.

### Time and space

L is the length of the word or the prefix.

**Time: O(L)** for each of the three functions. Every letter is one step down, and every step asks the hash map once. It doesn't matter if there are 10 or 30,000 words in the trie!

**Space: O(S)**, where S is the number of letters in all the words. At worst, every letter gets its own node. With shared beginnings, it's less.

### Another way to store the children: an array

The words have only the 26 small letters. So instead of a hash map, you can use an array with 26 places: place 0 for a, place 1 for b, and so on.

```code
--- C++
struct Node {
    Node* children[26] = {};                     // 26 times "no child"
    bool isEnd = false;
};
// the place of a letter: letter - 'a'
--- Java
class Node {
    Node[] children = new Node[26];              // 26 times "no child"
    boolean isEnd = false;
}
// the place of a letter: letter - 'a'
--- Python
class Node:
    def __init__(self):
        self.children = [None] * 26              # 26 times "no child"
        self.is_end = False
# the place of a letter: ord(letter) - ord("a")
```

Letters are stored as numbers, and the numbers of a to z follow each other. So `'c' - 'a'` is 2.

| | Hash map | Array with 26 places |
| --- | --- | --- |
| Speed | a bit slower | faster |
| Memory | only for real children | 26 places for every node |
| Other letters | all are possible | only a to z |

Both are fine in an interview.

## Compare the approaches

n is the number of words, and L the length of the word in the call.

| Approach | `insert` | `search` | `startsWith` |
| --- | --- | --- | --- |
| List of words | O(L) | O(n · L) | O(n · L) |
| Set of prefixes | O(L²) | O(L) | O(L) |
| **Trie** | **O(L)** | **O(L)** | **O(L)** |

## Edge cases

### A word inside another word

```diagram
title: insert("tea") and insert("te")
tree trie: ·, t, null, e, null, a | hit: 3, 5
text: The e has a child, and it's the end of a word. Both at the same time is fine. So don't think that words only end at the bottom.
```

### The order doesn't matter

First "te" and then "tea": the second word only adds the a below the e. First "tea" and then "te": the second word only sets the mark. The trie is the same.

### The same word twice

`insert("to")` again walks the same way, creates nothing, and sets `isEnd` to true again. Nothing changes.

### An empty trie

`search("a")` asks the root for the child a. The root has no children, so the answer is **false**.

## Common mistakes

> [!MISTAKE]
> **Forgetting `isEnd` in `search`.** Then every beginning counts as a word, and `search("te")` is true although nobody stored it.

> [!MISTAKE]
> **Thinking that a word only ends at a node without children.** "te" ends in the middle of "tea".

> [!MISTAKE]
> **Always creating a new node in `insert`.** The old child would be replaced, and all the words below it would be lost. Check first if it's there.

> [!MISTAKE]
> **Moving the root.** Walk with an extra variable `cur`. If `root` itself moves, the next call starts in the middle of the tree.

> [!MISTAKE]
> **Creating nodes while searching.** In C++, `children[letter]` adds an entry if the letter is missing. After that, a prefix seems to exist that nobody stored.

## In an interview

### How to recognise it

- Many words, and many questions about their **beginnings**: "starts with", "autocomplete", "dictionary".
- Words are read letter by letter, and you want to stop as soon as no word fits any more.

### What to say

1. "I store the words in a tree of letters. Words with the same beginning share their nodes."
2. "Every node has a map of children, and a mark if a word ends there."
3. "`search` and `startsWith` use the same walk. Only `search` also checks the mark."
4. "All three take O(L), no matter how many words are stored."

### Questions they may ask next

**"Why not simply a hash set?"** For `search` alone, a set is just as good, and simpler. But a set can't answer "does any word begin with this?" without storing all the prefixes.

**"How would you delete a word?"** Walk down, and set `isEnd` to false. Then go back up, and remove nodes that have no children and aren't the end of another word.

**"How many words begin with a prefix?"** Keep a counter in every node. `insert` adds 1 to every node on its way. Then the counter at the end of the prefix is the answer.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Longest Common Prefix | walks down while there's only one child |
| Design Add and Search Words | a trie, and a dot that fits every letter |
| Replace Words | stops at the first end of a word |
| Map Sum Pairs | numbers in the nodes instead of marks |

## Check yourself

```quiz
Only "home" was inserted. What are search("ho") and startsWith("ho")?
- true and true
+ false and true
- false and false
> The way h-o exists, but no word ends at the o.
```

```quiz
The trie has "car". How many new nodes does insert("cart") create?
+ 1
- 3
- 4
> c, a and r are already there. Only the t is new.
```

```quiz
Does the time of search depend on the number of stored words?
- Yes, it checks every word
+ No, only on the length of the word
- Only if the words have the same beginning
> Every letter is one step down, no matter how many words there are.
```

```quiz
The trie has "sunny". What changes with insert("sun")?
- 3 new nodes
- Nothing at all
+ Only the mark at the first n
> The way s-u-n is already there. The word only needs its end mark.
```

```quiz
What does it mean if find returns nothing?
+ No stored word begins with this text
- The text is a word, but not a prefix
- The trie is empty
> At some letter, there was no child. So no word goes this way.
```
