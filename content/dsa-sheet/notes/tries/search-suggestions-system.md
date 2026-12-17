## The problem

Given distinct lowercase product names and a search word, return up to **three lexicographically smallest** matching names after each typed letter. Every suggestion must begin with the entire prefix typed so far.

> [!EXAMPLE]
> **Input:** products = ["mouse", "mobile", "mop", "monitor", "mousepad"], searchWord = "mouz"
>
> **Output:** [["mobile","monitor","mop"], ["mobile","monitor","mop"], ["mouse","mousepad"], []]
>
> m and mo each have five matches. Only two start with mou. None starts with mouz.

## 1. Brute force — scan a sorted catalog

**Idea.** Sort the products once. After each keystroke scan from the start and stop after three matches. For mou the scan must pass mobile, monitor and mop before reaching mouse.

```code
--- C++
vector<vector<string>> suggestedProducts(vector<string>& products, string word) {
    sort(products.begin(), products.end());
    vector<vector<string>> ans;
    string prefix;
    for (char c : word) {
        prefix += c;
        ans.emplace_back();
        for (const auto& s : products) {
            if (s.compare(0, prefix.size(), prefix) == 0) ans.back().push_back(s);
            if (ans.back().size() == 3) break;
        }
    }
    return ans;
}
--- Java
static List<List<String>> suggestedProducts(String[] products, String word) {
    Arrays.sort(products);
    List<List<String>> ans = new ArrayList<>();
    for (int i = 1; i <= word.length(); i++) {
        String prefix = word.substring(0, i);
        List<String> row = new ArrayList<>();
        for (String s : products) {
            if (s.startsWith(prefix)) row.add(s);
            if (row.size() == 3) break;
        }
        ans.add(row);
    }
    return ans;
}
--- Python
def suggested_products(products, word):
    products.sort()
    ans = []
    prefix = ""
    for c in word:
        prefix += c
        row = []
        for s in products:
            if s.startswith(prefix):
                row.append(s)
            if len(row) == 3:
                break
        ans.append(row)
    return ans
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(nL log(n+1) + nm²)** | n products of length at most L, m typed letters. Comparing prefixes costs up to 1 + … + m per product. |
| Space | **O(n + m) auxiliary** | Sort workspace and the current prefix, excluding output. |

## 2. Better — binary search for the first match

**Idea.** In a sorted catalog, all names beginning with a prefix are consecutive. Find the first name greater than or equal to the prefix. Check only that position and the next two. Stop as soon as the prefix fails.

```code
--- C++
vector<vector<string>> suggestedProducts(vector<string>& products, string word) {
    sort(products.begin(), products.end());
    vector<vector<string>> ans;
    string prefix;
    for (char c : word) {
        prefix += c;
        auto it = lower_bound(products.begin(), products.end(), prefix);
        ans.emplace_back();
        while (it != products.end() && ans.back().size() < 3) {
            if (it->compare(0, prefix.size(), prefix) != 0) break;
            ans.back().push_back(*it++);
        }
    }
    return ans;
}
--- Java
static List<List<String>> suggestedProducts(String[] products, String word) {
    Arrays.sort(products);
    List<List<String>> ans = new ArrayList<>();
    for (int i = 1; i <= word.length(); i++) {
        String prefix = word.substring(0, i);
        int j = Arrays.binarySearch(products, prefix);
        if (j < 0) j = -j-1;
        List<String> row = new ArrayList<>();
        while (j < products.length && row.size() < 3 && products[j].startsWith(prefix))
            row.add(products[j++]);
        ans.add(row);
    }
    return ans;
}
--- Python
from bisect import bisect_left

def suggested_products(products, word):
    products.sort()
    ans = []
    prefix = ""
    for c in word:
        prefix += c
        j = bisect_left(products, prefix)
        ans.append([s for s in products[j:j+3] if s.startswith(prefix)])
    return ans
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(nL log(n+1) + m² log(n+1))** | Each search compares O(log(n+1)) strings with the current prefix, for n ≥ 1. |
| Space | **O(n + m) auxiliary** | Sorting and the prefix. |

## 3. Optimal query time — cache three suggestions per trie node

**Idea.** Insert products in alphabetical order. Each prefix sees its matching names in that same order. Save the first three product indices that pass through each node.

1. Sort the catalog. Walk every product from the root.
2. If a node already has three suggestions, skip updating its list but **keep walking**. A longer prefix might still need this product.
3. While typing, move just one edge per character and read the cached indices. A missing edge means all further rows are empty.

For mouse, the m and mo lists are already full. Continuing past mo is how mouse becomes the first suggestion for mou.

### Dry run

```trace
title: Type mouz after sorting the products
lang: cpp
Node* p = &root;
for (char c : word) {
    ans.emplace_back();
    if (p) {
        auto it = p->child.find(c);
        p = it == p->child.end() ? nullptr : &it->second;
    }
    if (p) for (int i : p->ids) ans.back().push_back(products[i]);
}
===
1 | p=root | Sorted order is mobile, monitor, mop, mouse, mousepad.
3 | c=m row=[] | Create the first row.
6 | p=m ids=[0,1,2] | Five matches, three cached.
8 | row=[mobile,monitor,mop] | Return the first three.
6 | c=o p=mo ids=[0,1,2] | Same first three.
8 | row=[mobile,monitor,mop] | Second row.
6 | c=u p=mou ids=[3,4] | Two names remain.
8 | row=[mouse,mousepad] | No padding needed.
3 | c=z row=[] | Always create a row.
6 | p=null | No z edge.
8 | | Keep the empty row.
```

```code
--- C++
vector<vector<string>> suggestedProducts(vector<string>& products, string word) {
    struct Node {
        map<char, Node> child;
        vector<int> ids;
    } root;
    sort(products.begin(), products.end());
    for (int i = 0; i < products.size(); i++) {
        Node* p = &root;
        for (char c : products[i]) {
            p = &p->child[c];
            if (p->ids.size() < 3) p->ids.push_back(i);
        }
    }
    vector<vector<string>> ans;
    Node* p = &root;
    for (char c : word) {
        ans.emplace_back();
        if (p) {
            auto it = p->child.find(c);
            p = it == p->child.end() ? nullptr : &it->second;
        }
        if (p) for (int i : p->ids) ans.back().push_back(products[i]);
    }
    return ans;
}
--- Java
static List<List<String>> suggestedProducts(String[] products, String word) {
    class Node {
        Map<Character, Node> child = new HashMap<>();
        List<Integer> ids = new ArrayList<>();
    }
    Node root = new Node();
    Arrays.sort(products);
    for (int i = 0; i < products.length; i++) {
        Node p = root;
        for (char c : products[i].toCharArray()) {
            p = p.child.computeIfAbsent(c, key -> new Node());
            if (p.ids.size() < 3) p.ids.add(i);
        }
    }
    List<List<String>> ans = new ArrayList<>();
    Node p = root;
    for (char c : word.toCharArray()) {
        List<String> row = new ArrayList<>();
        if (p != null) p = p.child.get(c);
        if (p != null) for (int i : p.ids) row.add(products[i]);
        ans.add(row);
    }
    return ans;
}
--- Python
class Node:
    def __init__(self):
        self.child = {}
        self.ids = []

def suggested_products(products, word):
    products.sort()
    root = Node()
    for i, s in enumerate(products):
        p = root
        for c in s:
            if c not in p.child:
                p.child[c] = Node()
            p = p.child[c]
            if len(p.ids) < 3:
                p.ids.append(i)
    ans = []
    p = root
    for c in word:
        if p is not None:
            p = p.child.get(c)
        ans.append([products[i] for i in p.ids] if p else [])
    return ans
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(nL log(n+1) + S) build, O(m + output) query** | S total product letters. Include the cost of copying returned strings in C++. |
| Space | **O(S + m) auxiliary** | At most three indices per node and temporary character buffers. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Brute force — scan a sorted catalog | O(nL log(n+1) + nm²) | O(n + m) auxiliary | A small catalog. |
| Better — binary search for the first match | O(nL log(n+1) + m² log(n+1)) | O(n + m) auxiliary | One search with limited extra memory. |
| Optimal query time — cache three suggestions per trie node | O(nL log(n+1) + S) build, O(m + output) query | O(S + m) auxiliary | Repeated searches on a stable catalog. |

## Important points

> [!IMPORTANT]
> The examples sort the input in place. Reuse the built index across requests for a stable catalog.

> [!TIP]
> A complete product can also prefix another one. The shorter word comes first.

> [!NOTE]
> Caching indices keeps long names out of the trie nodes.

## Common mistakes

> [!MISTAKE]
> Caching the first three unsorted arrivals gives the wrong ranking.

> [!MISTAKE]
> Stopping insertion at a full node loses deeper matches.

> [!MISTAKE]
> Breaking the query loop on the first miss omits required empty rows.

## Check yourself

```quiz
The only product is cat. What rows does car produce?
+ [[cat],[cat],[]]
- [[cat],[cat]]
- [[],[],[]]
- [[cat],[cat],[cat]]
> c and ca match, car fails.
```

```quiz
Why do we keep inserting after a node has three suggestions?
+ A longer prefix may still need this product
- The current cache needs four
- To reverse the ranking
- To remove duplicates
> mouse is outside the first three for mo but qualifies for mou.
```
