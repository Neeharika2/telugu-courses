## The problem

Implement a **prefix tree** for nonempty lowercase words. `insert` stores a word, `search` checks a complete word and `startsWith` checks whether any stored word begins with a given nonempty prefix.

> [!EXAMPLE]
> **Input:** insert("apple"), search("app"), startsWith("app"), insert("app"), search("app")
>
> **Output:** [false, true, true]
>
> The path for app already exists after inserting apple. Only the second insertion marks app as a complete word.

## 1. Brute force — scan stored words

**Idea.** Append each word to a list. Check equality for exact queries and compare the beginning of each word for prefix queries. A failed prefix query has to inspect the whole list.

```code
--- C++
class Trie {
    vector<string> words;
public:
    void insert(const string& w) { words.push_back(w); }
    bool search(const string& w) {
        return find(words.begin(), words.end(), w) != words.end();
    }
    bool startsWith(const string& s) {
        for (const auto& w : words) if (w.compare(0, s.size(), s) == 0) return true;
        return false;
    }
};
--- Java
static class Trie {
    List<String> words = new ArrayList<>();
    void insert(String w) { words.add(w); }
    boolean search(String w) { return words.contains(w); }
    boolean startsWith(String s) {
        for (String w : words) if (w.startsWith(s)) return true;
        return false;
    }
}
--- Python
class Trie:
    def __init__(self):
        self.words = []

    def insert(self, w):
        self.words.append(w)

    def search(self, w):
        return w in self.words

    def startsWith(self, s):
        return any(w.startswith(s) for w in self.words)
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(nL) query** | Compare up to L letters in n words. Insertion is amortized O(L) or less. |
| Space | **O(S)** | S total stored characters. |

## 2. Optimal — share a walk between queries

**Idea.** A word ending is one bit of information independent of whether the path continues.

1. For insertion, create only missing children. Set the final marker.
2. For lookup, follow existing children. A missing edge fails both queries immediately.
3. For a prefix, reaching the node suffices. For a word, also read its marker.

```
After apple    root → a → p → p  → l → e*
After app      root → a → p → p* → l → e*
```

Inserting app adds zero nodes and preserves apple.

### Dry run

```trace
title: Walk to app after inserting apple
lang: cpp
const Node* p = &root;
for (char c : s) {
    auto it = p->child.find(c);
    if (it == p->child.end()) return nullptr;
    p = &it->second;
}
return p;
===
1 | p=root s=app | Begin an exact or prefix lookup.
3 | c=a | Find the first edge.
5 | p=a | The child exists.
5 | c=p p=ap | Follow the first p.
5 | c=p p=app end=false | Second p exists without a marker.
7 | | startsWith succeeds. search reads false.
1 | p=root | Now insert app and repeat the lookup.
5 | c=a p=a | Existing edge.
5 | c=p p=ap | Existing edge.
5 | p=app end=true | The insertion changed only the marker.
7 | | Both queries succeed.
```

```code
--- C++
class Trie {
    struct Node {
        map<char, Node> child;
        bool end = false;
    } root;
    const Node* walk(const string& s) const {
        const Node* p = &root;
        for (char c : s) {
            auto it = p->child.find(c);
            if (it == p->child.end()) return nullptr;
            p = &it->second;
        }
        return p;
    }
public:
    void insert(const string& word) {
        Node* p = &root;
        for (char c : word) p = &p->child[c];
        p->end = true;
    }
    bool search(const string& word) const {
        auto p = walk(word);
        return p && p->end;
    }
    bool startsWith(const string& prefix) const {
        return walk(prefix) != nullptr;
    }
};
--- Java
static class Trie {
    static class Node {
        Map<Character, Node> child = new HashMap<>();
        boolean end;
    }
    Node root = new Node();
    Node walk(String s) {
        Node p = root;
        for (int i = 0; i < s.length(); i++) {
            p = p.child.get(s.charAt(i));
            if (p == null) return null;
        }
        return p;
    }
    void insert(String word) {
        Node p = root;
        for (int i = 0; i < word.length(); i++)
            p = p.child.computeIfAbsent(word.charAt(i), key -> new Node());
        p.end = true;
    }
    boolean search(String word) {
        Node p = walk(word);
        return p != null && p.end;
    }
    boolean startsWith(String prefix) {
        return walk(prefix) != null;
    }
}
--- Python
class Trie:
    def __init__(self):
        self.root = {}

    def walk(self, s):
        p = self.root
        for c in s:
            if c not in p:
                return None
            p = p[c]
        return p

    def insert(self, word):
        p = self.root
        for c in word:
            p = p.setdefault(c, {})
        p["#"] = True

    def search(self, word):
        p = self.walk(word)
        return p is not None and "#" in p

    def startsWith(self, prefix):
        return self.walk(prefix) is not None
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(L) per operation** | Follow at most L edges for a fixed alphabet. |
| Space | **O(S+1) stored, O(1) per walk** | Shared prefixes use a single path. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Brute force — scan stored words | O(nL) query | O(S) | Small dictionaries. |
| Optimal — share a walk between queries | O(L) per operation | O(S+1) stored, O(1) per walk | Many prefix and exact queries. |

## Important points

> [!IMPORTANT]
> Insertions are idempotent. Storing one word twice leaves its marker true.

> [!TIP]
> Use a read-only walk for queries so a failed lookup cannot create prefixes.

> [!NOTE]
> The root itself stores no letter.

## Common mistakes

> [!MISTAKE]
> Checking whether a node is a leaf rejects app after apple is inserted.

> [!MISTAKE]
> Replacing an existing child deletes longer words below it.

> [!MISTAKE]
> Starting the next operation at the last visited node changes its prefix.

## Check yourself

```quiz
After inserting tea, what is search("te")?
+ false
- true
- tea
- An error
> The path exists but no word ends there.
```

```quiz
After inserting tea and then te, does tea still exist?
+ Yes
- No
- Only as a prefix
- Only after reinserting tea
> Marking te leaves the a child in place.
```
