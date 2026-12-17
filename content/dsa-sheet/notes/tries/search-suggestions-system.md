## Understand the problem

Think of the search box in an online shop. You type a word letter by letter. After **every letter**, the shop suggests products that begin with the letters so far.

The rules for the suggestions:

- They have to **begin** with the typed letters.
- There are **at most 3**.
- If more than 3 fit, take the first 3 in **alphabetical order**, the order of a dictionary.

**Input:** `products`, a list of different words, and `searchWord`, the word that's typed. All the letters are small.

**Output:** a list with one entry for every typed letter. Each entry is the list of suggestions at this moment.

### Example 1

`products = ["pens", "cup", "pea", "pay", "pen"]` and `searchWord = "pen"`:

```diagram
title: What the shop suggests after each letter
step: Typed: p. These products fit: pay, pea, pen and pens
array suggestions: pay, pea, pen | hit: 0, 1, 2
text: Four fit, but only 3 are allowed. "pens" is the last one in the alphabet, so it's left out.
step: Typed: pe. These products fit: pea, pen and pens
array suggestions: pea, pen, pens | hit: 0, 1, 2
step: Typed: pen. These products fit: pen and pens
array suggestions: pen, pens | hit: 0, 1
text: The output is the list of all three: **[[pay, pea, pen], [pea, pen, pens], [pen, pens]]**.
```

### Example 2

`products = ["sock", "soap"]` and `searchWord = "sun"`:

| Typed | Suggestions |
| --- | --- |
| s | soap, sock |
| su | none |
| sun | none |

The output is `[[soap, sock], [], []]`. Every typed letter needs its entry, even if it's an **empty list**.

### Special inputs to keep in mind

- **Fewer than 3 products fit:** show only those.
- **Nothing fits any more:** from there on, all the lists are empty.
- **The typed word is longer than every product.**

## What you need to know first

### Alphabetical order

To compare two words, look at the first letter that's different:

- `pay` comes before `pea`, because a comes before e.
- `pen` comes before `pens`: if one word is the beginning of the other one, the shorter word comes first.

All three languages can sort words in this order with their normal sort function. With `<` in C++ and Python, and `compareTo` in Java, you can compare two words.

### In a sorted list, similar words are neighbours

```diagram
title: The products in alphabetical order
array sorted: cup, pay, pea, pen, pens | hit: 2, 3, 4
text: All the words that begin with "pe" are next to each other. That's true for every beginning.
```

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

## 1. Brute force: check all the products after every letter

### The idea

Sort the products first. After every letter, go through all of them from front to back, and take the first 3 that fit.

### The steps

1. Sort `products`.
2. For every `length` from 1 to the length of the typed word:
   - `prefix` = the first `length` letters.
   - Go through the sorted products. If one begins with `prefix`, and we don't have 3 yet, add it.
   - Add the found products to the result.

### Why does it work?

We go through the products in alphabetical order. So the first 3 that fit are exactly the ones that we need.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

vector<vector<string>> suggest(vector<string> products, const string& searchWord) {
    sort(products.begin(), products.end());
    vector<vector<string>> result;
    for (int length = 1; length <= (int)searchWord.size(); length++) {
        string prefix = searchWord.substr(0, length);
        vector<string> found;
        for (const string& product : products) {
            bool fits = product.substr(0, length) == prefix;
            if (fits && found.size() < 3) found.push_back(product);
        }
        result.push_back(found);
    }
    return result;
}

int main() {
    for (auto& list : suggest({"pens", "cup", "pea", "pay", "pen"}, "pen")) {
        for (auto& word : list) cout << word << " ";
        cout << "\n";
    }
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Main {
    static List<List<String>> suggest(String[] products, String searchWord) {
        Arrays.sort(products);
        List<List<String>> result = new ArrayList<>();
        for (int length = 1; length <= searchWord.length(); length++) {
            String prefix = searchWord.substring(0, length);
            List<String> found = new ArrayList<>();
            for (String product : products) {
                boolean fits = product.startsWith(prefix);
                if (fits && found.size() < 3) found.add(product);
            }
            result.add(found);
        }
        return result;
    }

    public static void main(String[] args) {
        String[] products = {"pens", "cup", "pea", "pay", "pen"};
        for (List<String> list : suggest(products, "pen")) System.out.println(list);
    }
}
--- Python
def suggest(products, search_word):
    products = sorted(products)
    result = []
    for length in range(1, len(search_word) + 1):
        prefix = search_word[:length]
        found = []
        for product in products:
            if product.startswith(prefix) and len(found) < 3:
                found.append(product)
        result.append(found)
    return result


for words in suggest(["pens", "cup", "pea", "pay", "pen"], "pen"):
    print(*words)
```

It prints three lines: `pay pea pen`, `pea pen pens` and `pen pens`. Java puts brackets and commas around them. (On LeetCode, the function has the name `suggestedProducts`.)

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `sort` | puts the words in alphabetical order | we'd take the wrong 3 words |
| `substr(0, length)` | the letters that are typed so far | – |
| `found.size() < 3` | stops taking words after the third one | the list would be too long |
| `result.push_back(found)` | also adds an empty list | entries would be missing |

### Dry run

The sorted products are cup, pay, pea, pen, pens.

| `prefix` | cup | pay | pea | pen | pens | Suggestions |
| --- | --- | --- | --- | --- | --- | --- |
| p | no | yes | yes | yes | yes, but full | pay, pea, pen |
| pe | no | no | yes | yes | yes | pea, pen, pens |
| pen | no | no | no | yes | yes | pen, pens |

### Time and space

Let n be the number of products, and L the length of the typed word. A product has about the same length.

**Time: O(n · L · log n)** for sorting, because comparing two words takes up to L steps. Then **O(n · L²)** for the search: L times through all the products, with up to L letters each.

**Space: O(n · L)** for our sorted copy of the list.

**The limitation:** after every letter, we look at all the products again. "cup" is checked three times, although it was out after the very first letter.

## 2. Better: binary search in the sorted list

### The idea

In the sorted list, all the words with the same beginning are neighbours. So we only need the **first** one of them. The other suggestions are right behind it.

```diagram
title: prefix = "pe"
array sorted: cup, pay, pea, pen, pens | at: start=2 | hit: 2, 3, 4 | off: 0, 1
text: `start` is the first word that isn't smaller than "pe". In alphabetical order, "pay" comes before "pe", and "pea" comes after it. From `start` on, we take up to 3 words, as long as they fit.
```

In a sorted list, we can find this place with **binary search**: look at the middle, throw away one half, and repeat.

### The steps

1. Sort `products`. `start` = 0, and `prefix` is empty.
2. For every typed letter:
   - Add it to `prefix`.
   - With binary search, find the first word that isn't smaller than `prefix`. Begin at the old `start`. That's the new `start`.
   - Look at the words at `start`, `start + 1` and `start + 2`. Take those that begin with `prefix`.

### Why does it work?

A word that begins with `prefix` is never smaller than `prefix`: it's the same, or longer. And every bigger word that **doesn't** begin with `prefix` comes after all those that do. So the fitting words stand together, and begin at `start`.

If the prefix gets longer, it also gets bigger in the alphabet. So `start` never moves to the left, and we may begin at the old place.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

vector<vector<string>> suggest(vector<string> products, const string& searchWord) {
    sort(products.begin(), products.end());
    vector<vector<string>> result;
    string prefix;
    auto start = products.begin();
    for (char letter : searchWord) {
        prefix += letter;
        start = lower_bound(start, products.end(), prefix);    // binary search
        vector<string> found;
        for (auto it = start; it != products.end() && it - start < 3; it++) {
            if (it->substr(0, prefix.size()) == prefix) found.push_back(*it);
        }
        result.push_back(found);
    }
    return result;
}

int main() {
    for (auto& list : suggest({"pens", "cup", "pea", "pay", "pen"}, "pen")) {
        for (auto& word : list) cout << word << " ";
        cout << "\n";
    }
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Main {
    static int lowerBound(String[] products, String prefix, int from) {
        int left = from, right = products.length;
        while (left < right) {                       // binary search
            int mid = (left + right) / 2;
            if (products[mid].compareTo(prefix) < 0) left = mid + 1;
            else right = mid;
        }
        return left;                                 // the first word >= prefix
    }

    static List<List<String>> suggest(String[] products, String searchWord) {
        Arrays.sort(products);
        List<List<String>> result = new ArrayList<>();
        int start = 0;
        for (int length = 1; length <= searchWord.length(); length++) {
            String prefix = searchWord.substring(0, length);
            start = lowerBound(products, prefix, start);
            List<String> found = new ArrayList<>();
            for (int i = start; i < products.length && i < start + 3; i++) {
                if (products[i].startsWith(prefix)) found.add(products[i]);
            }
            result.add(found);
        }
        return result;
    }

    public static void main(String[] args) {
        String[] products = {"pens", "cup", "pea", "pay", "pen"};
        for (List<String> list : suggest(products, "pen")) System.out.println(list);
    }
}
--- Python
from bisect import bisect_left


def suggest(products, search_word):
    products = sorted(products)
    result = []
    prefix = ""
    start = 0
    for letter in search_word:
        prefix += letter
        start = bisect_left(products, prefix, start)    # binary search
        found = []
        for product in products[start:start + 3]:
            if product.startswith(prefix):
                found.append(product)
        result.append(found)
    return result


for words in suggest(["pens", "cup", "pea", "pay", "pen"], "pen"):
    print(*words)
```

It prints the same three lines.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `lower_bound(…, prefix)` | finds the first word that isn't smaller than `prefix` | – |
| begin at the old `start` | the place never moves to the left | still right, but a bit slower |
| `it - start < 3` | looks at no more than 3 words | the list would be too long |
| `it != products.end()` | there may be fewer than 3 words left | we'd read behind the end |
| the check of the beginning | the next words may not fit | "sock" would be suggested for "su" |

`lower_bound` in C++ and `bisect_left` in Python are ready-made binary searches. In Java, we write it ourselves.

### Dry run

```diagram
title: The place of start
step: prefix = "p": the first word that isn't smaller is pay
array sorted: cup, pay, pea, pen, pens | at: start=1 | hit: 1, 2, 3 | off: 0
step: prefix = "pe": the first word that isn't smaller is pea
array sorted: cup, pay, pea, pen, pens | at: start=2 | hit: 2, 3, 4 | off: 0, 1
step: prefix = "pen": the first word that isn't smaller is pen itself
array sorted: cup, pay, pea, pen, pens | at: start=3 | hit: 3, 4 | off: 0, 1, 2
text: Green words are the suggestions. `start` only moves to the right.
```

### Time and space

**Time: O(n · L · log n)** for sorting. After that, one typed letter takes one binary search: about log n comparisons of words, with up to L steps each. Together, that's O(L² · log n).

**Space: O(n · L)** for the sorted copy.

**The limitation:** this is already good. But every letter still starts a new search, and compares the beginning again. The p of "pen" is compared after each letter.

## 3. Optimal: a trie that already knows the suggestions

### The intuition

With a trie, one typed letter is just **one step down**. All the words that fit are below the node where we are.

```diagram
title: The products in a trie
tree trie: ·, c, p, u, null, a, e, p, null, y, null, a, n, null, null, null, null, null, null, s | hit: 7, 9, 11, 12, 19 | on: 2, 6 | path: 0-2, 2-6
text: After typing "pe", we're at the e. Below it are all the words with this beginning: pea, pen and pens.
```

We could collect 3 words from the part below the node now. But there's a nicer way: let every node **remember** its 3 suggestions already while we build the trie.

If we insert the words in **alphabetical order**, that's very easy. Every word walks down, and leaves its name in each node, if there are fewer than 3 names yet. The first 3 that come by are the first 3 in the alphabet!

> [!IMPORTANT]
> Every node has a list `top` with at most 3 words. After typing a letter, the answer is already there.

### The steps

1. Sort `products`.
2. Insert the words in this order. In every node on the way: if `top` has fewer than 3 words, add this word.
3. Start at the root. For every typed letter:
   - Go to the child with this letter. The suggestions are its `top`.
   - If there's no such child, nothing fits. Then this entry is empty, and all the later ones are, too.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

struct Node {
    unordered_map<char, Node*> children;         // letter -> next node
    vector<string> top;                          // the first 3 words below
};

void insert(Node* root, const string& word) {
    Node* cur = root;
    for (char letter : word) {
        if (cur->children.count(letter) == 0) {
            cur->children[letter] = new Node();
        }
        cur = cur->children[letter];
        if (cur->top.size() < 3) cur->top.push_back(word);
    }
}

vector<vector<string>> suggest(vector<string> products, const string& searchWord) {
    sort(products.begin(), products.end());
    Node* root = new Node();
    for (const string& product : products) insert(root, product);
    vector<vector<string>> result;
    Node* cur = root;
    for (char letter : searchWord) {
        if (cur != nullptr) {                    // one step down, if possible
            auto next = cur->children.find(letter);
            cur = next == cur->children.end() ? nullptr : next->second;
        }
        if (cur == nullptr) result.push_back({});    // nothing fits
        else result.push_back(cur->top);
    }
    return result;
}

int main() {
    for (auto& list : suggest({"pens", "cup", "pea", "pay", "pen"}, "pen")) {
        for (auto& word : list) cout << word << " ";
        cout << "\n";
    }
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Node {
    Map<Character, Node> children = new HashMap<>();    // letter -> next node
    List<String> top = new ArrayList<>();        // the first 3 words below
}

public class Main {
    static void insert(Node root, String word) {
        Node cur = root;
        for (char letter : word.toCharArray()) {
            if (!cur.children.containsKey(letter)) {
                cur.children.put(letter, new Node());
            }
            cur = cur.children.get(letter);
            if (cur.top.size() < 3) cur.top.add(word);
        }
    }

    static List<List<String>> suggest(String[] products, String searchWord) {
        Arrays.sort(products);
        Node root = new Node();
        for (String product : products) insert(root, product);
        List<List<String>> result = new ArrayList<>();
        Node cur = root;
        for (char letter : searchWord.toCharArray()) {
            if (cur != null) cur = cur.children.get(letter);    // one step down
            if (cur == null) result.add(new ArrayList<>());    // nothing fits
            else result.add(cur.top);
        }
        return result;
    }

    public static void main(String[] args) {
        String[] products = {"pens", "cup", "pea", "pay", "pen"};
        for (List<String> list : suggest(products, "pen")) System.out.println(list);
    }
}
--- Python
class Node:
    def __init__(self):
        self.children = {}                       # letter -> next node
        self.top = []                            # the first 3 words below


def insert(root, word):
    cur = root
    for letter in word:
        if letter not in cur.children:
            cur.children[letter] = Node()
        cur = cur.children[letter]
        if len(cur.top) < 3:
            cur.top.append(word)


def suggest(products, search_word):
    root = Node()
    for product in sorted(products):
        insert(root, product)
    result = []
    cur = root
    for letter in search_word:
        if cur is not None:
            cur = cur.children.get(letter)       # one step down, or None
        result.append(cur.top if cur is not None else [])
    return result


for words in suggest(["pens", "cup", "pea", "pay", "pen"], "pen"):
    print(*words)
```

It prints `pay pea pen`, `pea pen pens` and `pen pens` again.

We don't need `isEnd` here: nobody asks if the typed letters are a whole word.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `sort` **before** `insert` | the words come by in alphabetical order | `top` would have any 3 words |
| `cur->top.size() < 3` | only the first 3 words stay | the lists would be too long, and need a lot of memory |
| `top.push_back` **after** the step down | the word belongs to the node of its letter | the suggestions would be one letter late |
| `… ? nullptr : next->second` | short for if and else: no such child gives "nothing", otherwise we take the child | – |
| `cur = nullptr` | from here on, nothing fits | a later letter could fit by accident |
| `if (cur != nullptr)` | no step from "nothing" | the program would crash |

### Dry run: building the trie

Every word leaves its name on the way down:

| Insert | Nodes on the way | What changes in `top` |
| --- | --- | --- |
| cup | c, cu, cup | all three get cup |
| pay | p, pa, pay | all three get pay |
| pea | p, pe, pea | p: pay, **pea** · pe: **pea** · pea: **pea** |
| pen | p, pe, pen | p: pay, pea, **pen** · pe: pea, **pen** · pen: **pen** |
| pens | p, pe, pen, pens | p is full · pe: pea, pen, **pens** · pen: pen, **pens** · pens: **pens** |

### Dry run: typing "pen"

```diagram
title: One step down for every letter
step: Typed: p. Go from the root to p.
tree trie: ·, c, p, u, null, a, e, p, null, y, null, a, n, null, null, null, null, null, null, s | on: 2 | path: 0-2 | at: cur=2
array top of p: pay, pea, pen | hit: 0, 1, 2
step: Typed: e. Go from p to e.
tree trie: ·, c, p, u, null, a, e, p, null, y, null, a, n, null, null, null, null, null, null, s | on: 2, 6 | path: 0-2, 2-6 | at: cur=6
array top of pe: pea, pen, pens | hit: 0, 1, 2
step: Typed: n. Go from e to n.
tree trie: ·, c, p, u, null, a, e, p, null, y, null, a, n, null, null, null, null, null, null, s | on: 2, 6, 12 | path: 0-2, 2-6, 6-12 | at: cur=12
array top of pen: pen, pens | hit: 0, 1
text: No searching and no comparing of words: the lists were already there.
```

Line by line:

```trace
title: searchWord = "pen"
lang: cpp
Node* cur = root;
for (char letter : searchWord) {
    if (cur != nullptr) {
        auto next = cur->children.find(letter);
        cur = next == cur->children.end() ? nullptr : next->second;
    }
    if (cur == nullptr) result.push_back({});
    else result.push_back(cur->top);
}
return result;
===
1 | cur=root result=[] | The trie is ready. Start at the root.
2 | letter=p | The first letter is typed.
4 | | The root has a child p.
5 | cur=p top=[pay,pea,pen] | One step down.
8 | result=[[pay,pea,pen]] | Its suggestions are the first entry.
2 | letter=e | The second letter.
4 | | p has a child e.
5 | cur=pe top=[pea,pen,pens] | One step down.
8 | result=[[pay,pea,pen],[pea,pen,pens]] | The second entry.
2 | letter=n | The third letter.
4 | | pe has a child n.
5 | cur=pen top=[pen,pens] | One step down.
8 | result=[[pay,pea,pen],[pea,pen,pens],[pen,pens]] | The third entry.
10 | ret | Every letter has its entry. Return the result.
```

What if nothing fits? With `searchWord = "pin"`:

| Letter | `cur` | Entry |
| --- | --- | --- |
| p | the node p | pay, pea, pen |
| i | p has no child i: "nothing" | empty |
| n | still "nothing" | empty |

### Why does it work?

A word is in the `top` of a node only if its way goes through this node. So it begins with the letters up to there.

The words come in alphabetical order. A node keeps the first 3 that go through it. So no other fitting word can come before them in the alphabet.

### Time and space

S is the number of letters in all the products, and L the length of the typed word.

**Time:** sorting takes O(n · L · log n). Building the trie takes O(S) steps. After that, **one typed letter takes O(1)**: one step down, and at most 3 words to copy.

**Space: O(S)** nodes, with at most 3 words each. In Java and Python, the lists only point to the words. In C++, they're copies. For very long words, you'd store the index of the word instead.

In total, the binary search is just as good for one single search. The trie wins if **many** people type into the same search box: it's built once, and then every letter is only one step.

## Compare the approaches

n is the number of products, L the length of a word, and S all the letters together. All three sort first: O(n · L · log n).

| Approach | After sorting, one letter takes | Extra memory |
| --- | --- | --- |
| Check all | O(n · L) | O(1) |
| Binary search | O(L · log n) | O(1) |
| **Trie with `top`** | **O(1)** | O(S) nodes |

> [!TIP]
> In an interview, the binary search is a very good answer, too: less code and less memory. Say both, and explain the difference.

## Edge cases

### Fewer than 3 products

If only "pen" is in the shop, every list has at most one word. `top` is simply shorter.

### The typed word goes on after the last product

`products = ["pen"]`, `searchWord = "pens"`: p, pe and pen suggest "pen". At the s, there's no child, so the last entry is **empty**.

### Nothing fits from the start

`searchWord = "zoo"`: the root has no child z. All three entries are empty. But there have to be **three**.

### A product is the beginning of another one

```diagram
title: products = ["pen", "pens"], typed: pen
array suggestions: pen, pens | hit: 0, 1
text: "pen" itself fits, too: it begins with "pen". And it comes first, because it's shorter.
```

## Common mistakes

> [!MISTAKE]
> **Inserting without sorting.** Then `top` has the first 3 words of the input, not the first 3 in the alphabet.

> [!MISTAKE]
> **Stopping when nothing fits.** The result needs one entry for every typed letter. So the empty lists have to be added, too.

> [!MISTAKE]
> **Going on after a missing child.** If `cur` stays at the last good node, a later letter could fit again. For "pien", we'd suddenly suggest words for "pen".

> [!MISTAKE]
> **Not checking the words after the binary search.** `start` only says where fitting words **would** begin. The word there may not fit at all.

> [!MISTAKE]
> **Searching for the letters anywhere in the word.** "open" isn't a suggestion for "pen".

## In an interview

### How to recognise it

- "Suggestions while typing", "autocomplete": many questions about beginnings, and each one is one letter longer.
- Only the first few results are needed: store them in the nodes.

### What to say

1. "I sort the products, so the first ones that fit are the right ones."
2. "Simple and good: binary search for the prefix, and then check the next 3 words."
3. "For many searches: a trie, where every node keeps its first 3 words. Then one letter is one step."
4. "If a child is missing, all the later lists are empty."

### Questions they may ask next

**"What if the most popular products should come first?"** Sort by popularity instead of the alphabet before inserting. Nothing else changes.

**"What if new products are added later?"** Then a word can't simply be appended to `top`. Insert it at its right place in the sorted list, and throw away the fourth word.

**"Can you do it without storing words in the nodes?"** Yes. Walk to the node of the prefix, and collect words from there with a DFS. Go through the children in alphabetical order, and stop after 3 words. That needs less memory, but more time per letter.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Implement Trie | the same trie, and `startsWith` |
| Replace Words | the beginnings of words in a trie |
| Map Sum Pairs | every node remembers something about the words below |
| Top K Frequent Elements | only the first few results count |

## Check yourself

```quiz
products = ["bat", "bag", "ball", "bad"]. What's suggested for "ba"?
- bat, bag, ball
+ bad, bag, ball
- bad, bag, ball, bat
> All four fit. In alphabetical order, the first three are bad, bag and ball.
```

```quiz
searchWord has 5 letters. How many lists does the result have?
+ Always 5
- At most 3
- As many as there are products
> Every typed letter gets its entry, even an empty one.
```

```quiz
Why do we sort the products before we insert them?
- A trie only works with sorted words
+ So the first 3 words that come by are the right ones
- To make the trie smaller
> Every node simply keeps the first 3 words that go through it.
```

```quiz
After "ca", nothing fits. What's suggested for "cat"?
+ Nothing
- The suggestions for "c"
- All the words with a t
> A word that begins with "cat" would also begin with "ca".
```

```quiz
Which comes first in alphabetical order?
- cart
+ car
> "car" is the beginning of "cart", so the shorter word comes first.
```
