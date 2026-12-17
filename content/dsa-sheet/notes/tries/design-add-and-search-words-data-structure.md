## Understand the problem

Build a class `WordDictionary` with two functions:

- `addWord(word)` stores a word.
- `search(word)` says if a stored word fits. Here, `word` may have **dots**. A dot `.` fits **any one letter**.

**Input:** the calls, one after the other. The stored words have only small letters. The searched words have small letters and dots.

**Output:** `true` or `false` for every `search`.

### Example 1

```diagram
title: The words bad, ban and cat are stored. search(".at")
array search: ., a, t | on: 0
array cat: c, a, t | hit: 0, 1, 2
text: The dot can be a c. Then it's the word "cat". So the output is **true**.
```

### Example 2

```diagram
title: The same words. search("c.d")
array search: c, ., d | on: 1
array cat: c, a, t | hit: 0, 1 | on: 2
text: "cat" begins with c, and the dot can be the a. But then we need a d, and "cat" has a t. "bad" has the d, but it doesn't begin with c. The output is **false**.
```

### Example 3

`search("ba")` is **false**: "bad" and "ban" begin with it, but no stored word is exactly "ba".

`search("..")` is also **false**: two dots need a word with exactly 2 letters. All the stored words have 3.

### Special inputs to keep in mind

- **Only dots:** `...` fits every word with 3 letters.
- **A dot at the end:** `ba.` fits "bad" and "ban".
- **A dot is never "no letter".** It stands for exactly one letter.

## What you need to know first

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

### A function that calls itself

A **recursive** function calls itself with a smaller task. It needs two parts:

- a **base case**: a task that's so small that the answer is clear
- the **recursive call**: do one step, and let the same function do the rest

Here, the task is: "Does the rest of the word fit below this node?" One step is one letter. After it, the rest is one letter shorter.

## 1. Brute force: compare with every word

### The idea

Put the words into a list. For a search, compare with every word in the list, letter by letter. A dot fits every letter.

### The steps

1. `addWord`: append the word to the list.
2. `search`: for every stored word:
   - Does it have another length? Then it doesn't fit.
   - Compare letter by letter. Is the searched letter a dot, or are both letters equal? Then go on. Otherwise, this word doesn't fit.
   - If all the letters fit, return `true`.
3. If no word fits, return `false`.

### Why does it work?

It's exactly the rule of the problem, checked for every stored word.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

class WordDictionary {
    vector<string> words;

    bool fits(const string& stored, const string& word) {
        if (stored.size() != word.size()) return false;
        for (int i = 0; i < (int)word.size(); i++) {
            if (word[i] != '.' && word[i] != stored[i]) return false;
        }
        return true;                             // every letter fits
    }

public:
    void addWord(const string& word) {
        words.push_back(word);
    }

    bool search(const string& word) {
        for (const string& stored : words) {
            if (fits(stored, word)) return true;
        }
        return false;
    }
};

int main() {
    WordDictionary dictionary;
    dictionary.addWord("bad");
    dictionary.addWord("ban");
    dictionary.addWord("cat");
    cout << boolalpha;                               // prints true and false
    cout << dictionary.search(".at") << "\n";
    cout << dictionary.search("c.d") << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

class WordDictionary {
    private List<String> words = new ArrayList<>();

    private boolean fits(String stored, String word) {
        if (stored.length() != word.length()) return false;
        for (int i = 0; i < word.length(); i++) {
            char letter = word.charAt(i);
            if (letter != '.' && letter != stored.charAt(i)) return false;
        }
        return true;                             // every letter fits
    }

    void addWord(String word) {
        words.add(word);
    }

    boolean search(String word) {
        for (String stored : words) {
            if (fits(stored, word)) return true;
        }
        return false;
    }
}

public class Main {
    public static void main(String[] args) {
        WordDictionary dictionary = new WordDictionary();
        dictionary.addWord("bad");
        dictionary.addWord("ban");
        dictionary.addWord("cat");
        System.out.println(dictionary.search(".at"));
        System.out.println(dictionary.search("c.d"));
    }
}
--- Python
class WordDictionary:
    def __init__(self):
        self.words = []

    def fits(self, stored, word):
        if len(stored) != len(word):
            return False
        for i in range(len(word)):
            if word[i] != "." and word[i] != stored[i]:
                return False
        return True                              # every letter fits

    def add_word(self, word):
        self.words.append(word)

    def search(self, word):
        for stored in self.words:
            if self.fits(stored, word):
                return True
        return False


dictionary = WordDictionary()
dictionary.add_word("bad")
dictionary.add_word("ban")
dictionary.add_word("cat")
print(dictionary.search(".at"))
print(dictionary.search("c.d"))
```

It prints `true` and `false`. Python writes them with a capital letter: `True` and `False`. (On LeetCode, the Python function must have the name `addWord`.)

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| the check of the length | a dot is exactly one letter, so the lengths must be equal | "ba" would fit "bad" |
| `word[i] != '.'` | a dot never makes a word wrong | `.at` would fit nothing |
| `return false` after the loop | no word fitted | – |

### Dry run

`search(".at")`:

| Stored word | Letter 0: `.` | Letter 1: `a` | Letter 2: `t` | Result |
| --- | --- | --- | --- | --- |
| bad | fits | a = a, fits | d, doesn't fit | next word |
| ban | fits | a = a, fits | n, doesn't fit | next word |
| cat | fits | a = a, fits | t = t, fits | **true** |

### Time and space

Let n be the number of stored words, and L the length of the searched word.

**Time:** `addWord` takes O(L). `search` takes **O(n · L)**.

**Space: O(S)**, where S is the number of letters in all the stored words.

**The limitation:** "bad" and "ban" begin with the same letters, but we compare the b and the a for each of them again. And a search without any dot still looks at all the words.

## 2. Optimal: a trie, and all the children for a dot

### The intuition

Put the words into a trie:

```diagram
title: A trie with bad, ban and cat
tree trie: ·, b, c, a, null, a, null, d, n, t | hit: 7, 8, 9
text: The green nodes are the ends of words. "bad" and "ban" share the b and the a.
```

Now walk down along the searched word. There are two cases for each letter:

- **A normal letter:** there's only one way: the child with this letter. If it's missing, this way is wrong.
- **A dot:** every child could be the right one. So we try **all** of them, one after the other.

```diagram
title: What does a dot mean at the root?
tree trie: ·, b, c, a, null, a, null, d, n, t | on: 1, 2 | path: 0-1, 0-2
text: The dot fits the b and the c. So there are two ways. If one of them leads to the goal, the answer is true.
```

If a way turns out to be wrong, we go back, and try the next child. This is called **backtracking**. With a recursive function, the going back happens by itself: the call returns `false`, and the loop in the calling function takes the next child.

### The steps

**`fits(node, i)`** answers: "Do the letters from index `i` on fit somewhere below `node`?"

1. Is `i` behind the last letter? Then everything is read. The answer is the `isEnd` of `node`: a word has to end exactly here.
2. Is the letter at `i` a dot? Then ask `fits(child, i + 1)` for every child. If one of them says yes, the answer is `true`. If none does, it's `false`.
3. Otherwise, is there a child with this letter? If not, the answer is `false`. If yes, the answer is `fits(child, i + 1)`.

`search(word)` starts with `fits(root, 0)`.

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

class WordDictionary {
    Node* root = new Node();

    // do the letters from index i on fit below this node?
    bool fits(Node* node, const string& word, int i) {
        if (i == (int)word.size()) return node->isEnd;
        if (word[i] == '.') {
            for (auto [letter, child] : node->children) {    // try all of them
                if (fits(child, word, i + 1)) return true;
            }
            return false;                        // no child leads to a word
        }
        if (node->children.count(word[i]) == 0) return false;
        return fits(node->children[word[i]], word, i + 1);
    }

public:
    void addWord(const string& word) {
        Node* cur = root;
        for (char letter : word) {
            if (cur->children.count(letter) == 0) {
                cur->children[letter] = new Node();
            }
            cur = cur->children[letter];
        }
        cur->isEnd = true;
    }

    bool search(const string& word) {
        return fits(root, word, 0);
    }
};

int main() {
    WordDictionary dictionary;
    dictionary.addWord("bad");
    dictionary.addWord("ban");
    dictionary.addWord("cat");
    cout << boolalpha;                               // prints true and false
    cout << dictionary.search(".at") << "\n";
    cout << dictionary.search("c.d") << "\n";
    cout << dictionary.search("ba") << "\n";
    cout << dictionary.search("...") << "\n";
    return 0;
}
--- Java
import java.util.HashMap;
import java.util.Map;

class Node {
    Map<Character, Node> children = new HashMap<>();    // letter -> next node
    boolean isEnd = false;                       // does a word end here?
}

class WordDictionary {
    private Node root = new Node();

    // do the letters from index i on fit below this node?
    private boolean fits(Node node, String word, int i) {
        if (i == word.length()) return node.isEnd;
        char letter = word.charAt(i);
        if (letter == '.') {
            for (Node child : node.children.values()) {    // try all of them
                if (fits(child, word, i + 1)) return true;
            }
            return false;                        // no child leads to a word
        }
        if (!node.children.containsKey(letter)) return false;
        return fits(node.children.get(letter), word, i + 1);
    }

    void addWord(String word) {
        Node cur = root;
        for (char letter : word.toCharArray()) {
            if (!cur.children.containsKey(letter)) {
                cur.children.put(letter, new Node());
            }
            cur = cur.children.get(letter);
        }
        cur.isEnd = true;
    }

    boolean search(String word) {
        return fits(root, word, 0);
    }
}

public class Main {
    public static void main(String[] args) {
        WordDictionary dictionary = new WordDictionary();
        dictionary.addWord("bad");
        dictionary.addWord("ban");
        dictionary.addWord("cat");
        System.out.println(dictionary.search(".at"));
        System.out.println(dictionary.search("c.d"));
        System.out.println(dictionary.search("ba"));
        System.out.println(dictionary.search("..."));
    }
}
--- Python
class Node:
    def __init__(self):
        self.children = {}                       # letter -> next node
        self.is_end = False                      # does a word end here?


class WordDictionary:
    def __init__(self):
        self.root = Node()

    # do the letters from index i on fit below this node?
    def fits(self, node, word, i):
        if i == len(word):
            return node.is_end
        if word[i] == ".":
            for child in node.children.values():    # try all of them
                if self.fits(child, word, i + 1):
                    return True
            return False                         # no child leads to a word
        if word[i] not in node.children:
            return False
        return self.fits(node.children[word[i]], word, i + 1)

    def add_word(self, word):
        cur = self.root
        for letter in word:
            if letter not in cur.children:
                cur.children[letter] = Node()
            cur = cur.children[letter]
        cur.is_end = True

    def search(self, word):
        return self.fits(self.root, word, 0)


dictionary = WordDictionary()
dictionary.add_word("bad")
dictionary.add_word("ban")
dictionary.add_word("cat")
print(dictionary.search(".at"))
print(dictionary.search("c.d"))
print(dictionary.search("ba"))
print(dictionary.search("..."))
```

It prints `true`, `false`, `false` and `true`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `i == word.size()` | all the letters are read: the base case | we'd read behind the end of the word |
| `return node->isEnd` | a word has to end exactly here | "ba" would be found |
| the loop over `children` | a dot can be every one of these letters | – |
| `if (fits(…)) return true` | one good way is enough | – |
| `return false` **after** the loop | only when all the children failed | we'd give up after the first child |
| `count(word[i]) == 0` | there's no way with this letter | we'd go on from nothing |
| `i + 1` | the next letter | the recursion would look at the same letter again |

`return fits(child, …)` inside the loop would be wrong: it returns the answer of the first child, even if it's `false`.

### Dry run: `search(".at")`

```diagram
title: The first way is wrong, so we go back and try the second one
step: Index 0 is a dot. Try the first child, b.
tree trie: ·, b, c, a, null, a, null, d, n, t | on: 1 | path: 0-1 | at: node=1
step: Index 1 is an a. b has a child a. Go there.
tree trie: ·, b, c, a, null, a, null, d, n, t | on: 1, 3 | path: 0-1, 1-3 | at: node=3
step: Index 2 is a t. But this a only has the children d and n. So it's false: go back.
tree trie: ·, b, c, a, null, a, null, d, n, t | off: 1, 3, 7, 8 | at: node=0
step: Back at the root: the dot tries the second child, c.
tree trie: ·, b, c, a, null, a, null, d, n, t | on: 2 | off: 1, 3, 7, 8 | path: 0-2 | at: node=2
step: Index 1 is an a: go there. Index 2 is a t: go there. The word is over.
tree trie: ·, b, c, a, null, a, null, d, n, t | on: 2, 5 | hit: 9 | off: 1, 3, 7, 8 | path: 0-2, 2-5, 5-9 | at: node=9
text: A word ends at this t. So the answer is **true**. The gray part was tried, and didn't fit.
```

The same as a list of calls. The further to the right, the deeper in the trie:

```text
fits(root, 0)        "." -> try all the children
    fits(b, 1)       "a" -> there's a child a
        fits(a, 2)   "t" -> no child t              false
    fits(b, 1)                                      false
    fits(c, 1)       "a" -> there's a child a
        fits(a, 2)   "t" -> there's a child t
            fits(t, 3)   all read, a word ends here  true
```

Line by line:

```trace
title: search(".at") in the trie of bad, ban and cat
lang: cpp
bool fits(Node* node, const string& word, int i) {
    if (i == (int)word.size()) return node->isEnd;
    if (word[i] == '.') {
        for (auto [letter, child] : node->children) {
            if (fits(child, word, i + 1)) return true;
        }
        return false;
    }
    if (node->children.count(word[i]) == 0) return false;
    return fits(node->children[word[i]], word, i + 1);
}
===
1 | call:"fits(root,0)" node=root i=0 | The search starts at the root. The word is ".at".
3 | | word[0] is a dot.
4 | letter=b | The first child of the root is b.
5 | | Does the rest, "at", fit below b?
1 | call:"fits(b,1)" node=b i=1 | A new call for the node b.
9 | | word[1] is an a, and b has a child a.
10 | | Does the rest, "t", fit below it?
1 | call:"fits(a,2)" node=a i=2 | This is the a below the b.
9 | ret | word[2] is a t. The children are d and n: no t. Return false.
10 | ret | So b returns false, too.
4 | letter=c | Back at the root. The dot tries the next child, c.
5 | | Does the rest, "at", fit below c?
1 | call:"fits(c,1)" node=c i=1 | A new call for the node c.
9 | | word[1] is an a, and c has a child a.
10 | | Does the rest, "t", fit below it?
1 | call:"fits(a,2)" node=a i=2 | This is the a below the c.
9 | | word[2] is a t, and there's a child t.
10 | | One more step down.
1 | call:"fits(t,3)" node=t i=3 | The last node.
2 | ret | i is 3, so all the letters are read. A word ends here: return true.
10 | ret | true goes up.
10 | ret | true goes up again.
5 | ret | The dot found a good way. The answer is true.
```

A hash map has no fixed order, so your program may try c first. The answer is the same.

### Dry run: `search("c.d")`

| Call | Letter | What happens |
| --- | --- | --- |
| `fits(root, 0)` | c | there's a child c: go there |
| `fits(c, 1)` | `.` | the only child is a: try it |
| `fits(a, 2)` | d | the only child is t: no d, return false |
| back in `fits(c, 1)` | `.` | no more children: return false |
| back in `fits(root, 0)` | c | the answer is **false** |

We never looked at "bad" and "ban", because they don't begin with c.

### Why does it work?

- **We don't miss anything.** A dot tries all the children, and a normal letter has only one possible child. So we try every way that could fit.
- **We don't find anything wrong.** Every step down fits the searched letter. And at the end, `isEnd` checks that a whole word is over.

### Time and space

L is the length of the searched word.

**`addWord`: O(L)** time.

**`search` without a dot: O(L)**. There's only one way down.

**`search` with dots:** every dot can split into up to 26 ways. With d dots, that's at most about 26^d ways of length L. But it's never more than the trie has nodes: every node is visited at most once. So for `....`, we look at the whole upper part of the trie.

**Space: O(S)** for the trie, where S is the number of letters in all the words. The calls need O(L) more, because they're at most L + 1 deep.

In the original problem, a searched word has at most 2 dots. So that's at most 26 · 26 = 676 ways.

## Compare the approaches

n is the number of words, L the length of the searched word, and d the number of dots.

| Approach | `addWord` | `search` without dots | `search` with dots |
| --- | --- | --- | --- |
| Compare with all | O(L) | O(n · L) | O(n · L) |
| **Trie** | **O(L)** | **O(L)** | **O(26^d · L)**, at most all the nodes |

## Edge cases

### A dot at the end

`search("ba.")`: from b to a, and then the dot tries d. All the letters are read, and "bad" ends there: **true**.

### Too few letters

`search("ba")`: the way exists, but `isEnd` is false at the a. The answer is **false**.

### Too many letters

`search("cats")`: after the t, we need a child s. There's none: **false**. And `search("cat.")` is false, too: the t has no children, so the loop for the dot doesn't find anything.

### Nothing is stored yet

The root has no children. Every search returns **false**.

## Common mistakes

> [!MISTAKE]
> **Returning the answer of the first child for a dot.** If it's `false`, the other children still have to be tried. Only `true` may be returned from inside the loop.

> [!MISTAKE]
> **Returning `true` when all the letters are read.** It also has to be the end of a word. Return `isEnd`.

> [!MISTAKE]
> **Storing the dot in the trie.** The dots are only in the searched words. `addWord` gets normal words.

> [!MISTAKE]
> **Letting a dot stand for "no letter".** After a dot, we always go exactly one step down.

> [!MISTAKE]
> **Changing `i` in the loop.** With `i++` inside the loop, the second child would start at the wrong letter. Pass `i + 1` to the call, and leave `i` as it is.

## In an interview

### How to recognise it

- A dictionary with many searches, and the searched word has **placeholders** that fit any letter.
- "Try all the possibilities, but only for the letters that aren't clear": a trie with backtracking.

### What to say

1. "I store the words in a trie. Then a normal letter has only one way down."
2. "For a dot, I try all the children with a recursive function."
3. "At the end of the word, I check if a stored word ends there."
4. "Without dots it's O(L). With dots, the number of ways grows, but never above the number of nodes."

### Questions they may ask next

**"Can you do it without recursion?"** Yes. Keep a list of all the nodes that are possible right now. Start with the root. For every letter, collect the fitting children of all the nodes in the list. At the end, check if one of them has `isEnd`. That's a level order walk.

**"What if a star fits any number of letters, also none?"** Then there are two choices for the star: stay at the same star and go one step down, or skip the star. It's the problem "Wildcard Matching".

**"What if most words have different lengths?"** In the first solution, put the words into groups by their length. Then a search only compares with one group.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Implement Trie | the same trie without dots |
| Word Search II | walks down a trie while it tries several ways |
| Regular Expression Matching | dots and stars in the searched text |
| Word Search | tries several ways, and goes back if one is wrong |

## Check yourself

```quiz
"dog" and "dig" are stored. What's search("d.g")?
+ true
- false
> The dot can be the o or the i.
```

```quiz
Only "sun" is stored. What's search("su")?
- true
+ false
> The way s-u exists, but no word ends at the u.
```

```quiz
When may the loop for a dot return false?
- When the first child doesn't fit
+ When no child fits
- Never
> One child that fails says nothing about the others.
```

```quiz
How many children are tried for a normal letter?
+ At most one
- All of them
- 26
> Only the child with this letter can fit.
```

```quiz
"a", "ab" and "abc" are stored. Which search is false?
- search(".")
- search("a.c")
+ search("....")
> Four dots need a word with exactly 4 letters.
```
