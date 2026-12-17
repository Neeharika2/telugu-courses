## The problem

Given a dictionary of lowercase roots and a sentence of space-separated words, replace each word with its **shortest dictionary prefix**. Keep the original word when no root matches.

> [!EXAMPLE]
> **Input:** dictionary = ["cat", "cattle", "bat", "rat"], sentence = "the cattle was rattled by the battery"
>
> **Output:** `"the cat was rat by the bat"`
>
> Both cat and cattle match cattle. The shorter root cat wins.

## 1. Brute force — test every root

**Idea.** For each word, start with the whole word as the best answer. Replace it whenever a shorter root matches the beginning. Comparing lengths makes the result independent of dictionary order.

```code
--- C++
string replaceWords(vector<string>& roots, string sentence) {
    istringstream in(sentence);
    string word, ans;
    while (in >> word) {
        string best = word;
        for (const auto& r : roots)
            if (r.size() < best.size() && word.compare(0, r.size(), r) == 0)
                best = r;
        if (!ans.empty()) ans += ' ';
        ans += best;
    }
    return ans;
}
--- Java
static String replaceWords(List<String> roots, String sentence) {
    StringJoiner ans = new StringJoiner(" ");
    for (String word : sentence.split(" ")) {
        String best = word;
        for (String r : roots)
            if (r.length() < best.length() && word.startsWith(r)) best = r;
        ans.add(best);
    }
    return ans.toString();
}
--- Python
def replace_words(roots, sentence):
    ans = []
    for word in sentence.split():
        best = word
        for r in roots:
            if len(r) < len(best) and word.startswith(r):
                best = r
        ans.append(best)
    return " ".join(ans)
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(T + WDL)** | W words, D roots and maximum root length L. T is sentence length. |
| Space | **O(T)** | Token and output storage. |

## 2. Optimal — stop at the first word ending

**Idea.** The trie presents prefixes in order of length. The first complete root along the path is automatically the shortest.

1. Insert every root and mark its last node.
2. Restart at the trie root for each sentence word. Follow its letters until a marker or a missing edge.
3. At a marker, emit the prefix immediately. At a missing edge or an unmarked finish, keep the entire word.

**On the example**, `c → a → t` reaches a marker after three letters. The remaining `tle` needs no lookup.

### Dry run

```trace
title: Shorten cattle and keep the
lang: cpp
Node* p = &root;
for (int i = 0; i < word.size(); i++) {
    auto it = p->child.find(word[i]);
    if (it == p->child.end()) break;
    p = &it->second;
    if (p->end) { word.resize(i+1); break; }
}
===
1 | word=cattle p=root | Start fresh.
5 | i=0 p=c end=false | A prefix, but no root yet.
5 | i=1 p=ca | Still no marker.
5 | i=2 p=cat end=true | The first complete root.
6 | word=cat | Keep indices 0 through 2.
1 | word=the p=root | Restart for another word.
3 | i=0 letter=t | No root starts with t.
4 | | Leave the word unchanged.
```

```code
--- C++
string replaceWords(vector<string>& roots, string sentence) {
    struct Node {
        map<char, Node> child;
        bool end = false;
    } root;
    for (const auto& r : roots) {
        Node* p = &root;
        for (char c : r) p = &p->child[c];
        p->end = true;
    }
    istringstream in(sentence);
    string word, ans;
    while (in >> word) {
        Node* p = &root;
        for (int i = 0; i < word.size(); i++) {
            auto it = p->child.find(word[i]);
            if (it == p->child.end()) break;
            p = &it->second;
            if (p->end) { word.resize(i+1); break; }
        }
        if (!ans.empty()) ans += ' ';
        ans += word;
    }
    return ans;
}
--- Java
static String replaceWords(List<String> roots, String sentence) {
    class Node {
        Map<Character, Node> child = new HashMap<>();
        boolean end;
    }
    Node root = new Node();
    for (String r : roots) {
        Node p = root;
        for (int i = 0; i < r.length(); i++)
            p = p.child.computeIfAbsent(r.charAt(i), key -> new Node());
        p.end = true;
    }
    StringJoiner ans = new StringJoiner(" ");
    for (String word : sentence.split(" ")) {
        Node p = root;
        for (int i = 0; i < word.length(); i++) {
            p = p.child.get(word.charAt(i));
            if (p == null) break;
            if (p.end) {
                word = word.substring(0, i+1);
                break;
            }
        }
        ans.add(word);
    }
    return ans.toString();
}
--- Python
def replace_words(roots, sentence):
    root = {}
    for r in roots:
        p = root
        for c in r:
            p = p.setdefault(c, {})
        p["#"] = True

    def shorten(word):
        p = root
        for i, c in enumerate(word):
            if c not in p:
                break
            p = p[c]
            if "#" in p:
                return word[:i+1]
        return word

    return " ".join(shorten(w) for w in sentence.split())
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(S + T)** | Build from S root letters and scan at most T sentence characters for a fixed alphabet. |
| Space | **O(S + T)** | Trie, split words and result. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Brute force — test every root | O(T + WDL) | O(T) | A tiny dictionary. |
| Optimal — stop at the first word ending | O(S + T) | O(S + T) | Many words or overlapping roots. |

## Important points

> [!IMPORTANT]
> A matching root must start at the first character.

> [!TIP]
> Words appear in the same order in the output.

> [!NOTE]
> The examples assume single spaces between lowercase words.

## Common mistakes

> [!MISTAKE]
> Continuing to a deeper marker chooses a longer root.

> [!MISTAKE]
> Returning the partial path on a missing edge invents a root.

> [!MISTAKE]
> Reusing the previous word’s cursor starts in the wrong subtree.

## Check yourself

```quiz
Roots are ["ab", "a", "abc"]. What replaces abcd?
+ a
- ab
- abc
- abcd
> The first marked node is a.
```

```quiz
With root cat, what replaces scatter?
+ scatter
- cat
- s
- scat
> The letters cat occur inside the word, away from the beginning.
```
