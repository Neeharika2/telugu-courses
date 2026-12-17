## Understand the problem

A **prefix** is the beginning of a word. The word `care` has the prefixes `c`, `ca`, `car` and `care`. The empty text `""` is a prefix of every word, too.

You get a list of words. Find the longest prefix that **all** the words share. If they don't even share the first letter, return the empty text `""`.

**Input:** `words`, a list with at least one word. The words have only small letters.

**Output:** the longest common prefix, as a text.

### Example 1

```diagram
title: words = ["care", "card", "cat"]
array care: c, a, r, e | hit: 0, 1
array card: c, a, r, d | hit: 0, 1
array cat: c, a, t | hit: 0, 1
text: All the words start with `ca`. At index 2, there are two r's and a t, so it ends there. The output is **"ca"**.
```

`car` is longer, but only two of the three words start with it. **All** of them have to.

### Example 2

```diagram
title: words = ["ink", "in"]
array ink: i, n, k | hit: 0, 1
array in: i, n | hit: 0, 1
text: The second word ends after 2 letters. A common prefix can't be longer than the shortest word. The output is **"in"**.
```

### Example 3

```diagram
title: words = ["dog", "bird"]
array dog: d, o, g | on: 0
array bird: b, i, r, d | on: 0
text: The first letters are already different. The output is the empty text **""**. The d in "bird" doesn't help, because it isn't at the beginning.
```

### Special inputs to keep in mind

- **Only one word:** the whole word is the answer.
- **All the words are equal:** again, the whole word.
- **An empty word** `""` in the list: then the answer is `""`.

## What you need to know first

### Letters have an index

A text is like an array of letters. The first letter has the index 0:

```diagram
title: The word "care"
array word: c, a, r, e
text: `word[0]` is c, and `word[3]` is e. The length is 4, so the last index is 3. In Java, you write `word.charAt(0)`.
```

### Cutting out the beginning

All three languages can give us the first `i` letters of a text:

| Language | The first 2 letters of `word` |
| --- | --- |
| C++ | `word.substr(0, 2)` |
| Java | `word.substring(0, 2)` |
| Python | `word[:2]` |

For `care`, that's `ca`: the letters with the index 0 and 1.

## 1. Brute force: guess, and cut off one letter

### The idea

The answer is a prefix of the first word. So start with the **whole** first word as a guess. If some word doesn't start with it, cut off the last letter, and check all the words again.

### The steps

1. `prefix` = the first word.
2. Does every word start with `prefix`? Then return it.
3. Otherwise, remove its last letter, and go back to step 2.

### Why does it work?

We try all the prefixes of the first word, from long to short. So the first one that fits is the longest one. It always ends, because every word starts with the empty text.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

bool allStartWith(const vector<string>& words, const string& prefix) {
    for (const string& word : words) {
        if (word.substr(0, prefix.size()) != prefix) return false;
    }
    return true;
}

string longestCommonPrefix(const vector<string>& words) {
    string prefix = words[0];                    // the longest guess
    while (!allStartWith(words, prefix)) {
        prefix.pop_back();                       // cut off the last letter
    }
    return prefix;
}

int main() {
    cout << longestCommonPrefix({"care", "card", "cat"}) << "\n";
    return 0;
}
--- Java
public class Main {
    static boolean allStartWith(String[] words, String prefix) {
        for (String word : words) {
            if (!word.startsWith(prefix)) return false;
        }
        return true;
    }

    static String longestCommonPrefix(String[] words) {
        String prefix = words[0];                    // the longest guess
        while (!allStartWith(words, prefix)) {       // cut off the last letter
            prefix = prefix.substring(0, prefix.length() - 1);
        }
        return prefix;
    }

    public static void main(String[] args) {
        System.out.println(longestCommonPrefix(new String[]{"care", "card", "cat"}));
    }
}
--- Python
def all_start_with(words, prefix):
    for word in words:
        if not word.startswith(prefix):
            return False
    return True


def longest_common_prefix(words):
    prefix = words[0]                            # the longest guess
    while not all_start_with(words, prefix):
        prefix = prefix[:-1]                     # cut off the last letter
    return prefix


print(longest_common_prefix(["care", "card", "cat"]))
```

It prints `ca`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `prefix = words[0]` | the answer can't be longer than the first word | – |
| `word.substr(0, prefix.size())` | the beginning of the word, as long as the guess | we'd compare the whole word |
| `return false` | one word that doesn't fit is enough | – |
| `prefix.pop_back()` | makes the guess one letter shorter | the loop would never end |

If a word is shorter than the guess, `substr` gives the whole word. That's different from the guess, so the check fails. That's right.

### Dry run

| Guess | care | card | cat | Result |
| --- | --- | --- | --- | --- |
| care | yes | no | not checked | cut off the e |
| car | yes | yes | no | cut off the r |
| ca | yes | yes | yes | return **"ca"** |

### Time and space

Let n be the number of words, and L the length of the first word.

**Time: O(n · L²).** There are up to L + 1 guesses. For each guess, we compare up to L letters in each of the n words.

**Space: O(L)** for the guess.

**The limitation:** we compare the same letters again and again. The c at the beginning was checked in every round.

## 2. Optimal: compare letter by letter

### The intuition

Write the words below each other, and look at the **columns**:

```diagram
title: One column after the other
step: Column 0: c, c, c. All equal: go on.
array care: c, a, r, e | on: 0
array card: c, a, r, d | on: 0
array cat: c, a, t | on: 0
step: Column 1: a, a, a. All equal: go on.
array care: c, a, r, e | on: 1 | hit: 0
array card: c, a, r, d | on: 1 | hit: 0
array cat: c, a, t | on: 1 | hit: 0
step: Column 2: r, r, t. Not equal: stop.
array care: c, a, r, e | on: 2 | hit: 0, 1
array card: c, a, r, d | on: 2 | hit: 0, 1
array cat: c, a, t | on: 2 | hit: 0, 1
text: The green columns are the answer: **"ca"**. We never looked at column 3.
```

As long as all the letters in a column are equal, the prefix gets longer. At the first column with a different letter, or where a word is already over, the prefix ends.

### The steps

1. Go through the indices `i` of the first word. `letter` is its letter there.
2. For every word: is it already over at `i`, or does it have another letter? Then return the first `i` letters.
3. If the loop ends without a stop, the whole first word is the answer.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

string longestCommonPrefix(const vector<string>& words) {
    const string& first = words[0];
    for (int i = 0; i < (int)first.size(); i++) {      // one column
        char letter = first[i];
        for (const string& word : words) {
            if (i == (int)word.size() || word[i] != letter) {
                return first.substr(0, i);             // the columns before it
            }
        }
    }
    return first;                                      // the whole first word
}

int main() {
    cout << longestCommonPrefix({"care", "card", "cat"}) << "\n";
    cout << longestCommonPrefix({"ink", "in"}) << "\n";
    return 0;
}
--- Java
public class Main {
    static String longestCommonPrefix(String[] words) {
        String first = words[0];
        for (int i = 0; i < first.length(); i++) {         // one column
            char letter = first.charAt(i);
            for (String word : words) {
                if (i == word.length() || word.charAt(i) != letter) {
                    return first.substring(0, i);          // the columns before it
                }
            }
        }
        return first;                                      // the whole first word
    }

    public static void main(String[] args) {
        System.out.println(longestCommonPrefix(new String[]{"care", "card", "cat"}));
        System.out.println(longestCommonPrefix(new String[]{"ink", "in"}));
    }
}
--- Python
def longest_common_prefix(words):
    first = words[0]
    for i in range(len(first)):                        # one column
        letter = first[i]
        for word in words:
            if i == len(word) or word[i] != letter:
                return first[:i]                       # the columns before it
    return first                                       # the whole first word


print(longest_common_prefix(["care", "card", "cat"]))
print(longest_common_prefix(["ink", "in"]))
```

It prints `ca` and `in`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `i == word.size()` | this word is already over | we'd read behind its end |
| it stands **before** the `\|\|` | if it's true, the second part isn't checked | – |
| `word[i] != letter` | another letter in this column | – |
| `substr(0, i)` | the letters 0 to i − 1: all the equal columns | – |
| `return first` | no column was different | for one word, there'd be no answer |

### Dry run

```trace
title: words = ["care", "card", "cat"]
lang: cpp
for (int i = 0; i < (int)first.size(); i++) {
    char letter = first[i];
    for (const string& word : words) {
        if (i == (int)word.size() || word[i] != letter) {
            return first.substr(0, i);
        }
    }
}
return first;
===
1 | first=care i=0 | Column 0.
2 | letter=c | All the words need a c here.
4 | word=care | It has a c: fine. (The first word always fits.)
4 | word=card | It has a c: fine.
4 | word=cat | It has a c: fine. The column is complete.
1 | -word -letter i=1 | Column 1.
2 | letter=a | All the words need an a here.
4 | word=care | It has an a.
4 | word=card | It has an a.
4 | word=cat | It has an a. The column is complete.
1 | -word -letter i=2 | Column 2.
2 | letter=r | All the words need an r here.
4 | word=care | It has an r.
4 | word=card | It has an r.
4 | word=cat | It has a t! That's a different letter.
5 | ret | Return the first 2 letters of "care": "ca".
```

And for `["ink", "in"]`:

| `i` | `letter` | ink | in | What happens |
| --- | --- | --- | --- | --- |
| 0 | i | i | i | go on |
| 1 | n | n | n | go on |
| 2 | k | k | already over | return the first 2 letters: **"in"** |

### Why does it work?

When we stop at the index i, all the columns before it were equal. So the first i letters are a common prefix. A longer one isn't possible: it would need the column i, and there, one word has a different letter or no letter at all.

### Time and space

Let S be the number of letters in all the words together.

**Time: O(S)** at most: we look at every letter at most once, and usually at far fewer. If the common prefix has P letters, we look at only about n · (P + 1) letters.

**Space: O(1)**, besides the answer itself.

It can't be faster in general: to be sure that a letter is common, we have to look at it in every word.

## 3. With a trie: follow the only path

The second solution is the best one for this question. But this problem is also a good first look at a new data structure, the **trie**. The next problems are all about it.

### What is a trie?

A **trie** (say "try") is a tree that stores words, letter by letter. Words with the same beginning share the same path:

```diagram
title: A trie with the words care, card and cat
tree trie: ·, c, null, a, null, r, t, e, d | hit: 6, 7, 8
text: The dot at the top is the **root**. It has no letter. Every way from the root down spells a beginning of a word: c, ca, car, care … A green node is the **end of a word**.
```

Read it from the top: c, a, r, e is `care`. c, a, r, d is `card`. c, a, t is `cat`. All three share the nodes c and a, so these letters are stored only once.

Every node has two things:

- **children**: a hash map from a letter to the next node
- **isEnd**: does a word end here?

### The intuition

Look at the picture. From the root, there's only **one** way down: to c. And from there, only one: to a. But below a, the way splits into r and t.

That's exactly the place where the common prefix ends!

> [!IMPORTANT]
> Walk down from the root, as long as there's exactly one child and no word ends. The letters on this way are the common prefix.

**Why do we have to stop at the end of a word?** Look at `["ink", "in"]`:

```diagram
title: A trie with ink and in
tree trie: ·, i, null, n, null, k | hit: 3, 5
text: The way never splits. But the word `in` ends at the n. The k belongs only to `ink`. So we have to stop at the n: the answer is **"in"**.
```

### The steps

1. Create an empty root.
2. Insert every word: start at the root, and go down letter by letter. If a child is missing, create it. Mark the last node as the end of a word.
3. Start at the root again. While the node has exactly one child and isn't the end of a word: add the letter of the child to the prefix, and go there.
4. Return the prefix.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

struct Node {
    unordered_map<char, Node*> children;         // letter -> next node
    bool isEnd = false;                          // does a word end here?
};

void insert(Node* root, const string& word) {
    Node* cur = root;
    for (char letter : word) {
        if (cur->children.count(letter) == 0) {
            cur->children[letter] = new Node();  // a new branch
        }
        cur = cur->children[letter];             // one step down
    }
    cur->isEnd = true;
}

string longestCommonPrefix(const vector<string>& words) {
    Node* root = new Node();
    for (const string& word : words) insert(root, word);
    string prefix;
    Node* cur = root;
    while (cur->children.size() == 1 && !cur->isEnd) {
        auto [letter, child] = *cur->children.begin();    // the only child
        prefix += letter;
        cur = child;
    }
    return prefix;
}

int main() {
    cout << longestCommonPrefix({"care", "card", "cat"}) << "\n";
    cout << longestCommonPrefix({"ink", "in"}) << "\n";
    return 0;
}
--- Java
import java.util.HashMap;
import java.util.Map;

class Node {
    Map<Character, Node> children = new HashMap<>();    // letter -> next node
    boolean isEnd = false;                       // does a word end here?
}

public class Main {
    static void insert(Node root, String word) {
        Node cur = root;
        for (char letter : word.toCharArray()) {
            if (!cur.children.containsKey(letter)) {
                cur.children.put(letter, new Node());    // a new branch
            }
            cur = cur.children.get(letter);          // one step down
        }
        cur.isEnd = true;
    }

    static String longestCommonPrefix(String[] words) {
        Node root = new Node();
        for (String word : words) insert(root, word);
        StringBuilder prefix = new StringBuilder();
        Node cur = root;
        while (cur.children.size() == 1 && !cur.isEnd) {
            char letter = cur.children.keySet().iterator().next();    // the only child
            prefix.append(letter);
            cur = cur.children.get(letter);
        }
        return prefix.toString();
    }

    public static void main(String[] args) {
        System.out.println(longestCommonPrefix(new String[]{"care", "card", "cat"}));
        System.out.println(longestCommonPrefix(new String[]{"ink", "in"}));
    }
}
--- Python
class Node:
    def __init__(self):
        self.children = {}                       # letter -> next node
        self.is_end = False                      # does a word end here?


def insert(root, word):
    cur = root
    for letter in word:
        if letter not in cur.children:
            cur.children[letter] = Node()        # a new branch
        cur = cur.children[letter]               # one step down
    cur.is_end = True


def longest_common_prefix(words):
    root = Node()
    for word in words:
        insert(root, word)
    prefix = ""
    cur = root
    while len(cur.children) == 1 and not cur.is_end:
        letter = next(iter(cur.children))        # the only child
        prefix += letter
        cur = cur.children[letter]
    return prefix


print(longest_common_prefix(["care", "card", "cat"]))
print(longest_common_prefix(["ink", "in"]))
```

It prints `ca` and `in`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `cur = root` | every word starts at the top | the words would hang below each other |
| `count(letter) == 0` | is there no way with this letter yet? | a new node would replace the old branch |
| `cur = children[letter]` | goes one step down | all the letters would hang on the root |
| `isEnd = true` | marks the end of the word | `["ink", "in"]` would give "ink" |
| `children.size() == 1` | all the words go the same way | – |
| `!cur->isEnd` | no word is over yet | the prefix would be too long |

### Dry run: building the trie

```diagram
title: Inserting care, card and cat
step: Insert care: nothing is there yet, so we create 4 nodes
tree trie: ·, c, null, a, null, r, null, e | on: 1, 3, 5, 7
step: Insert card: c, a and r are already there. Only the d is new.
tree trie: ·, c, null, a, null, r, null, e, d | on: 8 | hit: 7
step: Insert cat: c and a are already there. Only the t is new.
tree trie: ·, c, null, a, null, r, t, e, d | on: 6 | hit: 7, 8
text: New nodes are blue, and the ends of the older words are green. The new e, d and t are ends of words, too.
```

### Dry run: walking down

```diagram
title: From the root, as long as there's only one way
step: The root has one child, c. Go there. prefix = "c"
tree trie: ·, c, null, a, null, r, t, e, d | hit: 1 | at: cur=1
step: c has one child, a. Go there. prefix = "ca"
tree trie: ·, c, null, a, null, r, t, e, d | hit: 1, 3 | at: cur=3
step: a has two children, r and t. Stop.
tree trie: ·, c, null, a, null, r, t, e, d | hit: 1, 3 | on: 5, 6 | at: cur=3
text: The answer is **"ca"**.
```

Line by line:

```trace
title: Walking down the trie of care, card and cat
lang: cpp
string prefix;
Node* cur = root;
while (cur->children.size() == 1 && !cur->isEnd) {
    auto [letter, child] = *cur->children.begin();
    prefix += letter;
    cur = child;
}
return prefix;
===
1 | prefix="" | Nothing is collected yet.
2 | cur=root children=[c] isEnd=false | Start at the root.
3 | | One child, and no word ends here: go on.
4 | letter=c | The only child is c.
5 | prefix="c" | Add the letter.
6 | cur=c children=[a] isEnd=false | Go down.
3 | -letter | One child, and no word ends here: go on.
4 | letter=a | The only child is a.
5 | prefix="ca" | Add the letter.
6 | cur=a children=[r,t] isEnd=false | Go down.
3 | -letter | Two children: the words go different ways. Stop.
8 | ret | Return "ca".
```

### Why does it work?

As long as there's only one child and no word is over, **every** word goes through this child. So its letter is common to all the words.

When we stop, there are two possible reasons. If there are several children, at least two words have different letters at this place. If a word ends, the prefix can't be longer than this word. In both cases, it can't go on.

### Time and space

**Time: O(S)**, where S is the number of letters in all the words. Every letter is one step in `insert`. The walk at the end has at most as many steps as the first word has letters.

**Space: O(S).** If the words share nothing, every letter gets its own node.

So for one single question, the trie needs **more** memory than the second solution, and isn't faster. It's worth it if you keep the trie and ask many questions about the same words.

## Compare the approaches

n is the number of words, L the length of the first word, and S the number of all the letters.

| Approach | Time | Space | When is it good? |
| --- | --- | --- | --- |
| Guess and cut | O(n · L²) | O(L) | the shortest code |
| **Letter by letter** | **O(S)** | **O(1)** | for this question, always |
| Trie | O(S) | O(S) | many questions about the same words |

## Edge cases

### Only one word

`["sun"]`: every column fits, because there's nothing else to compare. The answer is the whole word, **"sun"**. In the trie, the walk stops at the end of the word.

### All the words are equal

`["go", "go"]`: both words take the same way in the trie. No new node is created for the second one. The answer is **"go"**.

### An empty word

`["", "abc"]`: the first word has no letters, so the loop doesn't start, and the answer is **""**. In the trie, the root itself is the end of a word, so the walk stops right away.

### Nothing in common

```diagram
title: A trie with dog and bird
tree trie: ·, d, b, o, null, i, null, g, null, r, null, null, null, d | hit: 7, 13
text: The root already has two children. The walk doesn't even start, and the answer is **""**.
```

## Common mistakes

> [!MISTAKE]
> **Not checking if a word is over.** For `["ink", "in"]`, the code would read the letter 2 of "in". In Java and Python, that's an error. In C++, it can go unnoticed.

> [!MISTAKE]
> **Checking the letter first, and then the length.** The order in the condition matters: first `i == word.size()`, then `word[i]`.

> [!MISTAKE]
> **Looking for common letters anywhere in the word.** A prefix always starts at the index 0.

> [!MISTAKE]
> **Only comparing neighbours, and taking the longest result.** "care" and "card" share `car`, but the answer must fit **all** the words.

> [!MISTAKE]
> **Forgetting `isEnd` in the trie.** If one word is the beginning of another one, the way doesn't split there.

## In an interview

### How to recognise it

- "Common prefix", "starts with": look at the words column by column.
- Many questions about the beginnings of words ("autocomplete", "dictionary"): think of a **trie**.

### What to say

1. "I compare the words letter by letter, one column at a time."
2. "I stop at the first column where a word is over, or has another letter."
3. "That's O(S) time in the worst case, and O(1) extra space."
4. "If there were many questions about the same words, I'd build a trie."

### Questions they may ask next

**"Is there a way with sorting?"** Yes. Sort the words in alphabetical order. Then the first and the last word are the most different ones. Their common prefix is the answer for all the words. It's short to write, but sorting makes it slower.

**"What if new words come in all the time?"** Keep only the current answer. Compare it with each new word, and shorten it if necessary. A prefix can only get shorter.

**"What if words also leave again?"** Then a trie helps: count in every node how many words go through it. All the words share a node if its count is the number of words.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Implement Trie | the trie with insert and search |
| Replace Words | stops at the first end of a word in a trie |
| Search Suggestions System | words with the same beginning |
| Longest Common Subsequence | common letters, but not only at the beginning |

## Check yourself

```quiz
What's the longest common prefix of ["sand", "sale", "salt"]?
+ sa
- sal
- s
> "sand" has an n at index 2, and the others have an l.
```

```quiz
words = ["abc", "ab", "abcd"]. At which index do we stop?
- 1
+ 2
- 3
> "ab" is already over at index 2. The answer is "ab".
```

```quiz
What can the answer never be longer than?
- The longest word
+ The shortest word
- The number of words
> The prefix has to fit into every word.
```

```quiz
How many nodes does a trie with "tea" and "ten" have, without the root?
- 3
+ 4
- 6
> t and e are shared. Then there's an a and an n.
```

```quiz
In the trie, why isn't "exactly one child" enough to go on?
+ A word could end at this node
- The child could be the root
- One child means that the words are different
> For ["ink", "in"], the n has one child, but "in" is already over.
```
