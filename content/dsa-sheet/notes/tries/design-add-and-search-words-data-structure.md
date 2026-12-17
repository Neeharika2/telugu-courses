## The problem

Implement `WordDictionary` with `addWord` for lowercase words and `search` for patterns. Each dot `.` matches **exactly one letter**. The entire pattern must match a stored word.

> [!EXAMPLE]
> **Input:** add bad, dad, mad. Search pad, bad, .ad, b.., ..
>
> **Output:** [false, true, true, true, false]
>
> The first dot in .ad can stand for b, d or m. Two dots cannot match a three-letter word.

## 1. Brute force — test each word

**Idea.** Skip words of a different length. For each remaining word, compare the literal letters and accept any letter at a dot. Stop on the first complete match.

```code
--- C++
class WordDictionary {
    vector<string> words;
public:
    void addWord(const string& w) { words.push_back(w); }
    bool search(const string& s) {
        for (const auto& w : words) {
            if (w.size() != s.size()) continue;
            int i = 0;
            while (i < s.size() && (s[i] == '.' || s[i] == w[i])) i++;
            if (i == s.size()) return true;
        }
        return false;
    }
};
--- Java
static class WordDictionary {
    List<String> words = new ArrayList<>();
    void addWord(String w) { words.add(w); }
    boolean search(String s) {
        for (String w : words) {
            if (w.length() != s.length()) continue;
            int i = 0;
            while (i < s.length() && (s.charAt(i) == '.' || s.charAt(i) == w.charAt(i))) i++;
            if (i == s.length()) return true;
        }
        return false;
    }
}
--- Python
class WordDictionary:
    def __init__(self):
        self.words = []

    def addWord(self, w):
        self.words.append(w)

    def search(self, s):
        for w in self.words:
            if len(w) == len(s) and all(a == "." or a == b for a, b in zip(s, w)):
                return True
        return False
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(nL) worst search** | Up to n comparisons of L letters. Adding costs amortized O(L) or less. |
| Space | **O(S)** | Retain S letters. |

## 2. Trie and DFS — branch only at dots

**Idea.** Let `match(p, i)` mean that the remaining pattern starting at i can finish at a word ending below or at node p.

1. At the end of the pattern, return the node’s end flag.
2. A literal chooses just one edge. If it is missing, this branch fails.
3. A dot tries every existing child with `i+1`. Return true on the first successful branch. Return false only when all branches fail.

For a more revealing search, add `bed` and `dad` and look for `.ad`. The b path fails at a, so DFS must return to the root and try d.

### Dry run

```trace
title: Search .ad among bed and dad
lang: cpp
if (i == s.size()) return p.end;
if (s[i] == '.') {
    for (const auto& [c, next] : p.child)
        if (match(next, s, i+1)) return true;
    return false;
}
auto it = p.child.find(s[i]);
return it != p.child.end() && match(it->second, s, i+1);
===
2 | s=.ad i=0 p=root | Dot opens two branches.
3 | c=b | Try b first.
7 | p=b i=1 | Need a, but bed continues with e.
8 | found=false | Only this branch fails.
3 | p=root i=0 c=d | Try the next child.
7 | p=d i=1 | Find a.
7 | p=da i=2 | Find d.
1 | p=dad i=3 found=true | Pattern ends at a stored word.
4 | p=root i=0 | Propagate success immediately.
```

```code
--- C++
class WordDictionary {
    struct Node {
        map<char, Node> child;
        bool end = false;
    } root;
    bool match(const Node& p, const string& s, int i) {
        if (i == s.size()) return p.end;
        if (s[i] == '.') {
            for (const auto& [c, next] : p.child)
                if (match(next, s, i+1)) return true;
            return false;
        }
        auto it = p.child.find(s[i]);
        return it != p.child.end() && match(it->second, s, i+1);
    }
public:
    void addWord(const string& w) {
        Node* p = &root;
        for (char c : w) p = &p->child[c];
        p->end = true;
    }
    bool search(const string& s) { return match(root, s, 0); }
};
--- Java
static class WordDictionary {
    static class Node {
        Map<Character, Node> child = new HashMap<>();
        boolean end;
    }
    Node root = new Node();
    void addWord(String w) {
        Node p = root;
        for (int i = 0; i < w.length(); i++)
            p = p.child.computeIfAbsent(w.charAt(i), key -> new Node());
        p.end = true;
    }
    boolean search(String s) { return match(root, s, 0); }
    boolean match(Node p, String s, int i) {
        if (i == s.length()) return p.end;
        char c = s.charAt(i);
        if (c == '.') {
            for (Node next : p.child.values())
                if (match(next, s, i+1)) return true;
            return false;
        }
        Node next = p.child.get(c);
        return next != null && match(next, s, i+1);
    }
}
--- Python
class WordDictionary:
    def __init__(self):
        self.root = {}

    def addWord(self, w):
        p = self.root
        for c in w:
            p = p.setdefault(c, {})
        p["#"] = True

    def search(self, s):
        def match(p, i):
            if i == len(s):
                return "#" in p
            c = s[i]
            if c == ".":
                return any(match(child, i+1) for key, child in p.items() if key != "#")
            return c in p and match(p[c], i+1)
        return match(self.root, 0)
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(L) add, O(V) search** | V counts visited nodes. With d dots, V is bounded by both S + 1 and (L+1) × 26ᵈ. |
| Space | **O(S+1) stored, O(L+1) search stack** | One recursive level per consumed character. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Brute force — test each word | O(nL) worst search | O(S) | Small collections. |
| Trie and DFS — branch only at dots | O(L) add, O(V) search | O(S+1) stored, O(L+1) search stack | Repeated queries with selective literal prefixes. |

## Important points

> [!IMPORTANT]
> Each recursive step consumes one character, including a dot.

> [!TIP]
> With no dots this is ordinary trie lookup.

> [!NOTE]
> The Python marker is metadata. Skip it when exploring children.

## Common mistakes

> [!MISTAKE]
> Returning the first child’s result misses matches in later branches.

> [!MISTAKE]
> Accepting a path when the pattern ends without checking the marker allows partial matches.

> [!MISTAKE]
> Making a dot match zero letters changes the problem.

## Check yourself

```quiz
Only cat is stored. Which pattern matches?
+ c.t
- c.
- .cat
- c..t
> The dot consumes the single letter a.
```

```quiz
Why pass i+1 into every child of a dot?
+ Each branch consumes one pattern position
- A dot ends the word
- Children share one counter
- It skips the next letter
> Alternatives start at the same next index.
```
