## The problem

Find the longest string that is a **prefix of every word** in an array of lowercase strings. Return the empty string if there is no shared first character.

> [!EXAMPLE]
> **Input:** words = ["flower", "flow", "flight"]
>
> **Output:** `"fl"`
>
> All three start with f and l. The third letters are o, o and i.

## 1. Brute force — compare one column at a time

**Idea.** Read the first word from left to right. At position i, check whether every other word has that position and the same character. Stop at the first failure. This direct solution is already efficient for a single query.

```code
--- C++
string longestCommonPrefix(vector<string>& words) {
    if (words.empty()) return "";
    for (int i = 0; i < words[0].size(); i++)
        for (const auto& w : words)
            if (i == w.size() || w[i] != words[0][i])
                return words[0].substr(0, i);
    return words[0];
}
--- Java
static String longestCommonPrefix(String[] words) {
    if (words.length == 0) return "";
    String first = words[0];
    for (int i = 0; i < first.length(); i++)
        for (String w : words)
            if (i == w.length() || w.charAt(i) != first.charAt(i))
                return first.substring(0, i);
    return first;
}
--- Python
def longest_common_prefix(words):
    if not words:
        return ""
    for i, c in enumerate(words[0]):
        for w in words:
            if i == len(w) or w[i] != c:
                return words[0][:i]
    return words[0]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(S + n)** | At most S characters and n word boundaries are checked. |
| Space | **O(1) auxiliary** | Only positions and references, excluding the answer. |

## 2. Trie approach — follow the only child

**Idea.** Build a trie from all the words. As long as a node has exactly **one child** and **no word ends here**, every word must follow that edge.

```
root → f → l → o → w* → e → r*
            ↘ i → g → h → t*
```

1. Mark each complete word, including an empty word at the root.
2. Walk down the only available edge, appending its letter.
3. Stop at a branch, a word ending or a leaf.

For `["flow", "flower"]`, the path after w continues to e. The end marker at w is what stops the walk.

### Dry run

```trace
title: Follow the shared path of flower, flow and flight
lang: cpp
Node* p = &root;
while (!p->end && p->child.size() == 1) {
    auto it = p->child.begin();
    ans += it->first;
    p = &it->second;
}
return ans;
===
1 | p=root children=[f] ans="" | All paths start together.
3 | edge=f | Only one option.
4 | ans=f | Include it.
5 | p=f children=[l] | No word ends here.
4 | edge=l ans=fl | Include the next shared character.
5 | p=fl children=[i,o] | Two continuations.
2 | | The child count is two.
7 | | Return fl.
```

```code
--- C++
string longestCommonPrefix(vector<string>& words) {
    struct Node {
        map<char, Node> child;
        bool end = false;
    } root;
    for (const auto& w : words) {
        Node* p = &root;
        for (char c : w) p = &p->child[c];
        p->end = true;
    }
    string ans;
    Node* p = &root;
    while (!p->end && p->child.size() == 1) {
        auto it = p->child.begin();
        ans += it->first;
        p = &it->second;
    }
    return ans;
}
--- Java
static String longestCommonPrefix(String[] words) {
    class Node {
        Map<Character, Node> child = new HashMap<>();
        boolean end;
    }
    Node root = new Node();
    for (String w : words) {
        Node p = root;
        for (int i = 0; i < w.length(); i++)
            p = p.child.computeIfAbsent(w.charAt(i), key -> new Node());
        p.end = true;
    }
    StringBuilder ans = new StringBuilder();
    Node p = root;
    while (!p.end && p.child.size() == 1) {
        var edge = p.child.entrySet().iterator().next();
        ans.append(edge.getKey());
        p = edge.getValue();
    }
    return ans.toString();
}
--- Python
def longest_common_prefix(words):
    root = {}
    for w in words:
        p = root
        for c in w:
            p = p.setdefault(c, {})
        p["#"] = True
    ans = []
    p = root
    while "#" not in p and len(p) == 1:
        c, p = next(iter(p.items()))
        ans.append(c)
    return "".join(ans)
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(S + n) build, O(P+1) walk** | S total letters, n words and P shared letters with a fixed alphabet. |
| Space | **O(S+1)** | One root and at most one node per inserted letter. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Brute force — compare one column at a time | O(S + n) | O(1) auxiliary | One query on n words. |
| Trie approach — follow the only child | O(S + n) build, O(P+1) walk | O(S+1) | A trie is already available or needed for other queries. |

## Important points

> [!IMPORTANT]
> The common prefix starts at index zero in every word.

> [!TIP]
> Python reserves # as a marker outside the lowercase alphabet.

> [!NOTE]
> Identical words share the entire path.

## Common mistakes

> [!MISTAKE]
> Following a single child past an end marker ignores the shortest word.

> [!MISTAKE]
> Choosing the most popular branch excludes some words.

> [!MISTAKE]
> Reading the first word before checking for empty input can fail.

## Check yourself

```quiz
What is the common prefix of ["a", "ant", "and"]?
+ a
- an
- ant
- Empty string
> The first word ends immediately after a.
```

```quiz
What happens if an empty word is inserted?
+ The root becomes terminal
- It adds a space edge
- The trie is deleted
- Nothing changes
> An empty word ends before the first edge.
```
