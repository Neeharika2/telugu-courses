## Understand the problem

You get a list of short words, the **roots**, and a sentence.

A root is a short word that can be the beginning of a longer one. For example, `play` is the beginning of `players`.

Replace every word in the sentence that begins with a root by this root. If several roots fit, take the **shortest** one. If no root fits, the word stays as it is.

**Input:** `roots`, a list of words, and `sentence`, a text. The words in the sentence are separated by exactly one space. All the letters are small.

**Output:** the new sentence.

### Example 1

```diagram
title: roots = ["un", "under", "play"], sentence = "we understand players"
map words: we > we, understand > un, players > play
text: "understand" begins with "un" and with "under". Both are roots, so we take the shorter one, "un". "we" doesn't begin with any root, so it stays. The output is **"we un play"**.
```

### Example 2

```diagram
title: roots = ["a", "b"], sentence = "cab abc back"
map words: cab > cab, abc > a, back > b
text: "cab" has an a and a b inside, but it doesn't **begin** with one of them. So it stays. The output is **"cab a b"**.
```

### Special inputs to keep in mind

- **The word is shorter than the root:** the word "pla" isn't replaced by the root "play".
- **The word is a root itself:** "play" stays "play". Or a shorter root fits, and then we take that one.
- **No root fits any word:** the sentence stays the same.

## What you need to know first

### Splitting a sentence into words

We need the words one by one. Every language has a tool for this:

| Language | How to get the words |
| --- | --- |
| C++ | `stringstream stream(sentence);` and then `stream >> word` until nothing is left |
| Java | `sentence.split(" ")` |
| Python | `sentence.split()` |

```diagram
title: Splitting the sentence
array sentence: we understand players
arrow: split at the spaces
array words: we, understand, players
text: At the end, we put the new words together again, with one space between them.
```

A C++ `stringstream` is a text that you can read like the keyboard with `cin`: every `>>` gives the next word.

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

## 1. Brute force: try every root for every word

### The idea

For every word in the sentence, go through all the roots. Of those that are a beginning of the word, keep the shortest one.

### The steps

1. Split the sentence into words.
2. For every word: `best` = the word itself.
   - For every root: does the word begin with it, and is it shorter than `best`? Then `best` = this root.
3. Put all the `best` words together, with spaces between them.

### Why does it work?

We check every root, and remember the shortest one that fits. If none fits, `best` is still the word itself.

### The code

```code
--- C++
#include <iostream>
#include <sstream>
#include <string>
#include <vector>
using namespace std;

string replaceWords(const vector<string>& roots, const string& sentence) {
    stringstream stream(sentence);
    string word, result;
    while (stream >> word) {                     // the next word
        string best = word;
        for (const string& root : roots) {
            bool fits = word.substr(0, root.size()) == root;
            if (fits && root.size() < best.size()) best = root;
        }
        if (!result.empty()) result += " ";
        result += best;
    }
    return result;
}

int main() {
    cout << replaceWords({"un", "under", "play"}, "we understand players") << "\n";
    return 0;
}
--- Java
public class Main {
    static String replaceWords(String[] roots, String sentence) {
        String[] words = sentence.split(" ");
        for (int i = 0; i < words.length; i++) {     // the next word
            String best = words[i];
            for (String root : roots) {
                boolean fits = words[i].startsWith(root);
                if (fits && root.length() < best.length()) best = root;
            }
            words[i] = best;
        }
        return String.join(" ", words);
    }

    public static void main(String[] args) {
        String[] roots = {"un", "under", "play"};
        System.out.println(replaceWords(roots, "we understand players"));
    }
}
--- Python
def replace_words(roots, sentence):
    result = []
    for word in sentence.split():                # the next word
        best = word
        for root in roots:
            if word.startswith(root) and len(root) < len(best):
                best = root
        result.append(best)
    return " ".join(result)


print(replace_words(["un", "under", "play"], "we understand players"))
```

It prints `we un play`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `best = word` | if no root fits, the word stays | the word would be lost |
| `word.substr(0, root.size())` | the beginning of the word, as long as the root | – |
| `root.size() < best.size()` | only a shorter root may replace `best` | the last fitting root would win |
| `if (!result.empty())` | no space before the first word | the sentence would begin with a space |

### Dry run

| Word | un | under | play | Result |
| --- | --- | --- | --- | --- |
| we | no | no | no | we |
| understand | yes, `best` = un | yes, but longer | no | **un** |
| players | no | no | yes, `best` = play | **play** |

### Time and space

Let W be the number of words in the sentence, R the number of roots, and L the length of the longest word.

**Time: O(W · R · L).** Every word is compared with every root.

**Space: O(N)** for the new sentence, where N is its length.

**The limitation:** with 1,000 words and 1,000 roots, that's a million comparisons. Most of the roots don't even begin with the right letter.

## 2. Better: a hash set, and all the beginnings of a word

### The idea

Turn the question around. Don't go through the roots, but through the **beginnings of the word**, from short to long. And ask a hash set: "Is this a root?"

```diagram
title: The beginnings of "understand"
set roots: un, under, play | on: 0
array beginnings: u, un, und, unde, under | off: 2, 3, 4 | hit: 1
text: "u" isn't a root. "un" is one. Stop: every later beginning would be longer. The gray ones aren't checked any more.
```

### The steps

1. Put all the roots into a hash set.
2. For every word: for `length` = 1, 2, 3 …, take the first `length` letters. Are they in the set? Then that's the replacement. Stop.
3. If no beginning is a root, the word stays.

### Why does it work?

We try the beginnings from short to long. So the first one that's a root is the shortest one.

### The code

```code
--- C++
#include <iostream>
#include <sstream>
#include <string>
#include <unordered_set>
#include <vector>
using namespace std;

string shortestRoot(const unordered_set<string>& roots, const string& word) {
    for (int length = 1; length <= (int)word.size(); length++) {
        string beginning = word.substr(0, length);
        if (roots.count(beginning) > 0) return beginning;
    }
    return word;                                 // no root fits
}

string replaceWords(const vector<string>& roots, const string& sentence) {
    unordered_set<string> known(roots.begin(), roots.end());
    stringstream stream(sentence);
    string word, result;
    while (stream >> word) {
        if (!result.empty()) result += " ";
        result += shortestRoot(known, word);
    }
    return result;
}

int main() {
    cout << replaceWords({"un", "under", "play"}, "we understand players") << "\n";
    return 0;
}
--- Java
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

public class Main {
    static String shortestRoot(Set<String> roots, String word) {
        for (int length = 1; length <= word.length(); length++) {
            String beginning = word.substring(0, length);
            if (roots.contains(beginning)) return beginning;
        }
        return word;                                 // no root fits
    }

    static String replaceWords(String[] roots, String sentence) {
        Set<String> known = new HashSet<>(Arrays.asList(roots));
        String[] words = sentence.split(" ");
        for (int i = 0; i < words.length; i++) {
            words[i] = shortestRoot(known, words[i]);
        }
        return String.join(" ", words);
    }

    public static void main(String[] args) {
        String[] roots = {"un", "under", "play"};
        System.out.println(replaceWords(roots, "we understand players"));
    }
}
--- Python
def shortest_root(roots, word):
    for length in range(1, len(word) + 1):
        beginning = word[:length]
        if beginning in roots:
            return beginning
    return word                                  # no root fits


def replace_words(roots, sentence):
    known = set(roots)
    result = [shortest_root(known, word) for word in sentence.split()]
    return " ".join(result)


print(replace_words(["un", "under", "play"], "we understand players"))
```

It prints `we un play` again.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `known` | all the roots in a hash set | we'd have to go through the whole list |
| `length = 1` first | the shortest beginning comes first | a longer root could win |
| `return beginning` | stops at the first hit | – |
| `return word` | no beginning was a root | the word would be lost |

### Dry run

| Word | Beginnings that we check | Result |
| --- | --- | --- |
| we | w, we: not in the set | we |
| understand | u: no. un: yes! | **un** |
| players | p, pl, pla: no. play: yes! | **play** |

### Time and space

**Time: O(W · L²)** plus O(S) to fill the set, where S is the number of letters in all the roots. A word has up to L beginnings, and cutting out one of them takes up to L steps.

**Space: O(S)** for the set.

**The limitation:** for "players", we read the p four times: in p, pl, pla and play. And for "we", we also check "we", although no root begins with a w at all.

## 3. Optimal: a trie of the roots

### The intuition

Put the roots into a trie. Then a word walks down letter by letter. Every step is one letter longer, and we never read a letter twice:

```diagram
title: A trie with the roots un, under and play
tree trie: ·, u, p, n, null, l, null, d, null, a, null, e, null, y, null, r | hit: 3, 13, 15
text: The green nodes are the ends of roots: u-n, p-l-a-y and u-n-d-e-r. "under" goes through the end of "un".
```

On the way down, one of three things happens:

- **We reach a green node:** a root ends here. We came from the top, so it's the **shortest** one. Stop.
- **There's no child with the next letter:** no root fits. The word stays.
- **The word is over:** no root fits, either. The word stays.

> [!IMPORTANT]
> The first end of a root on the way down is always the shortest root. So we can stop there right away.

### The steps

1. Insert all the roots into a trie.
2. For every word, start at the root of the trie. For every letter:
   - Is there no child with this letter? Then return the word.
   - Go to the child. Is it the end of a root? Then return the letters up to here.
3. If the word is over, return the word.
4. Put everything together, with spaces between the words.

### The code

```code
--- C++
#include <iostream>
#include <sstream>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

struct Node {
    unordered_map<char, Node*> children;         // letter -> next node
    bool isEnd = false;                          // does a root end here?
};

void insert(Node* trie, const string& word) {
    Node* cur = trie;
    for (char letter : word) {
        if (cur->children.count(letter) == 0) {
            cur->children[letter] = new Node();
        }
        cur = cur->children[letter];
    }
    cur->isEnd = true;
}

string shortestRoot(Node* trie, const string& word) {
    Node* cur = trie;
    for (int i = 0; i < (int)word.size(); i++) {
        if (cur->children.count(word[i]) == 0) return word;    // no root fits
        cur = cur->children[word[i]];
        if (cur->isEnd) return word.substr(0, i + 1);    // the shortest one
    }
    return word;                                 // the word is over
}

string replaceWords(const vector<string>& roots, const string& sentence) {
    Node* trie = new Node();
    for (const string& root : roots) insert(trie, root);
    stringstream stream(sentence);
    string word, result;
    while (stream >> word) {
        if (!result.empty()) result += " ";
        result += shortestRoot(trie, word);
    }
    return result;
}

int main() {
    vector<string> roots = {"un", "under", "play"};
    cout << replaceWords(roots, "we understand players") << "\n";
    return 0;
}
--- Java
import java.util.HashMap;
import java.util.Map;

class Node {
    Map<Character, Node> children = new HashMap<>();    // letter -> next node
    boolean isEnd = false;                       // does a root end here?
}

public class Main {
    static void insert(Node trie, String word) {
        Node cur = trie;
        for (char letter : word.toCharArray()) {
            if (!cur.children.containsKey(letter)) {
                cur.children.put(letter, new Node());
            }
            cur = cur.children.get(letter);
        }
        cur.isEnd = true;
    }

    static String shortestRoot(Node trie, String word) {
        Node cur = trie;
        for (int i = 0; i < word.length(); i++) {
            char letter = word.charAt(i);
            if (!cur.children.containsKey(letter)) return word;    // no root fits
            cur = cur.children.get(letter);
            if (cur.isEnd) return word.substring(0, i + 1);    // the shortest one
        }
        return word;                                 // the word is over
    }

    static String replaceWords(String[] roots, String sentence) {
        Node trie = new Node();
        for (String root : roots) insert(trie, root);
        String[] words = sentence.split(" ");
        for (int i = 0; i < words.length; i++) {
            words[i] = shortestRoot(trie, words[i]);
        }
        return String.join(" ", words);
    }

    public static void main(String[] args) {
        String[] roots = {"un", "under", "play"};
        System.out.println(replaceWords(roots, "we understand players"));
    }
}
--- Python
class Node:
    def __init__(self):
        self.children = {}                       # letter -> next node
        self.is_end = False                      # does a root end here?


def insert(trie, word):
    cur = trie
    for letter in word:
        if letter not in cur.children:
            cur.children[letter] = Node()
        cur = cur.children[letter]
    cur.is_end = True


def shortest_root(trie, word):
    cur = trie
    for i, letter in enumerate(word):
        if letter not in cur.children:           # no root fits
            return word
        cur = cur.children[letter]
        if cur.is_end:                           # the shortest one
            return word[:i + 1]
    return word                                  # the word is over


def replace_words(roots, sentence):
    trie = Node()
    for root in roots:
        insert(trie, root)
    result = [shortest_root(trie, word) for word in sentence.split()]
    return " ".join(result)


print(replace_words(["un", "under", "play"], "we understand players"))
```

It prints `we un play`.

In the code, the top node of the tree has the name `trie`, because `root` already means a word from the list.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `insert(trie, root)` | puts every root into the trie | – |
| `count(word[i]) == 0` | no root goes on like this word | we'd go on from nothing |
| `cur->isEnd` **after** the step down | a root ends at this letter | – |
| `return` at the first end | the shortest root wins | "under" could win against "un" |
| `substr(0, i + 1)` | the letters 0 to i: that's i + 1 letters | one letter would be missing |
| the last `return word` | the word ended before any root did | "pla" would have no result |

### Dry run

```diagram
title: "understand" walks down the trie
step: The letter u: there's a child u. No root ends here: go on.
tree trie: ·, u, p, n, null, l, null, d, null, a, null, e, null, y, null, r | on: 1 | path: 0-1 | at: cur=1
step: The letter n: there's a child n, and a root ends here. Stop!
tree trie: ·, u, p, n, null, l, null, d, null, a, null, e, null, y, null, r | on: 1 | hit: 3 | path: 0-1, 1-3 | at: cur=3
text: We read 2 letters, so the replacement is **"un"**. We never get to "under": the walk already stopped above it.
```

```diagram
title: "we" and "players"
step: "we": the top node has the children u and p, but no w
tree trie: ·, u, p, n, null, l, null, d, null, a, null, e, null, y, null, r | at: cur=0
text: Stop at the first letter. No root begins with w, so **"we"** stays.
step: "players": p, l, a, y, and there a root ends
tree trie: ·, u, p, n, null, l, null, d, null, a, null, e, null, y, null, r | on: 2, 5, 9 | hit: 13 | path: 0-2, 2-5, 5-9, 9-13 | at: cur=13
text: The replacement is **"play"**. The letters e, r and s aren't read any more.
```

Line by line, for "understand":

```trace
title: shortestRoot("understand")
lang: cpp
Node* cur = trie;
for (int i = 0; i < (int)word.size(); i++) {
    if (cur->children.count(word[i]) == 0) return word;
    cur = cur->children[word[i]];
    if (cur->isEnd) return word.substr(0, i + 1);
}
return word;
===
1 | word=understand cur=top children=[u,p] isEnd=false | Start at the top of the trie.
2 | i=0 | The first letter is u.
3 | | There is a child u: go on.
4 | cur=u children=[n] | One step down.
5 | | No root ends here.
2 | i=1 | The second letter is n.
3 | | There is a child n: go on.
4 | cur=n children=[d] isEnd=true | One step down.
5 | ret | A root ends here. Return the first 2 letters: "un".
```

### Why does it work?

Every node on the way down stands for a beginning of the word. A root is a beginning of the word exactly when its end is on this way. We go from the top down, so the beginnings get longer and longer. The first end that we meet is the shortest root.

If the way stops because a child is missing, then no root goes on like this word. So there can't be a fitting one any further down.

### Time and space

S is the number of letters in all the roots, and N the number of letters in the sentence.

**Time: O(S + N).** Every letter of a root is one step in `insert`. Every letter in the sentence is read at most once for the walk, and once for the new sentence.

**Space: O(S)** for the trie, and O(N) for the new sentence.

With 1,000 roots and 1,000 words, the brute force had a million comparisons. Here, each word needs at most as many steps as it has letters.

## Compare the approaches

W is the number of words, R the number of roots, L the length of the longest word, S the letters in all the roots, and N the letters in the sentence.

| Approach | Time | Extra space | When is it good? |
| --- | --- | --- | --- |
| Every root | O(W · R · L) | O(1) | only a few roots |
| Hash set | O(S + W · L²) | O(S) | short words: simple and fast |
| **Trie** | **O(S + N)** | O(S) | many roots, long words |

## Edge cases

### The word is shorter than the root

The root is "play", and the word is "pla". The walk reaches the a, and the word is over. No root ended on the way, so "pla" stays.

### The word is exactly a root

The word "play" reaches the y, and the root ends there. The replacement is "play": nothing changes.

### A root with only one letter

```diagram
title: roots = ["a", "ab"]
tree trie: ·, a, null, b | hit: 1, 3
text: Every word that begins with an a becomes just "a". The root "ab" is never used, because the walk always stops above it.
```

### The same root twice

The second time, `insert` walks the same way, and sets the same mark again. Nothing changes.

## Common mistakes

> [!MISTAKE]
> **Taking the first fitting root in the list.** The list isn't sorted. "under" can come before "un", but "un" has to win.

> [!MISTAKE]
> **Walking on after the first end.** Then we'd find the longest root, not the shortest.

> [!MISTAKE]
> **Looking for the root anywhere in the word.** In "cab", the root "a" is in the middle. Only the beginning counts.

> [!MISTAKE]
> **Returning an empty text if no root fits.** Then the word disappears from the sentence. Return the word itself.

> [!MISTAKE]
> **Cutting with `i` instead of `i + 1`.** `i` is an index, and the number of letters is one more.

## In an interview

### How to recognise it

- Many short words, and the question is whether one of them is the **beginning** of a longer word.
- "The shortest one that fits": the first end on the way down a trie.

### What to say

1. "I put all the roots into a trie."
2. "Every word walks down letter by letter. At the first end of a root, I stop: that's the shortest one."
3. "If a child is missing, no root fits, and the word stays."
4. "Every letter is read about once, so it's O(S + N)."

### Questions they may ask next

**"What if the longest root should win?"** Don't stop at the first end. Remember the last end that you've seen, and walk on until a child is missing.

**"Can you save memory in the trie?"** Yes. If a root goes through the end of a shorter root, it's never used. So `insert` can stop at such an end. For our example, "under" wouldn't be stored.

**"What if the end of the word should be replaced?"** Insert the endings from back to front, and read every word from back to front, too.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Implement Trie | the same trie, with insert and search |
| Longest Common Prefix | also walks down, and stops at an end |
| Search Suggestions System | uses the beginning to find words |
| Word Break | cuts a text into known words |

## Check yourself

```quiz
roots = ["go", "gold"]. What happens to "golden"?
+ It becomes "go"
- It becomes "gold"
- It stays
> Both fit, and the shorter one wins.
```

```quiz
roots = ["art"]. What happens to "smart"?
- It becomes "art"
+ It stays
> "smart" only ends with "art". A root has to be at the beginning.
```

```quiz
Why may we stop at the first end in the trie?
- It's the only one
+ All the other ends on this way are longer roots
- The word is over there
> Every step down makes the beginning one letter longer.
```

```quiz
roots = ["bee"]. What happens to "be"?
+ It stays
- It becomes "bee"
- It becomes ""
> The word is over before the root ends. So the root isn't a beginning of it.
```

```quiz
We reach the end of a root at index i. How many letters does the replacement have?
- i
+ i + 1
- i - 1
> The indices 0 to i are i + 1 letters.
```
