## The problem

Group the strings that are **anagrams** of each other: words made of exactly the same letters, like `eat`, `tea` and `ate`. Return the groups in any order.

> [!EXAMPLE]
> **Input:** strs = ["eat", "tea", "tan", "ate", "nat", "bat"]
>
> **Output:** [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]

## 1. Brute force: compare every pair of words

**Idea.** Two words are anagrams when they have the **same letter counts**. Take each word that isn't in a group yet, start a new group with it, and pull in every later word that is its anagram.

1. Keep `used[i]`: has word i already joined a group?
2. For each unused word `i`, start a new group `[strs[i]]`.
3. Compare it with every unused word `j > i`. If they're anagrams, add `strs[j]` to the group and mark it used.

```code
--- C++
bool isAnagram(const string& a, const string& b) {
    if (a.size() != b.size()) return false;
    int count[26] = {0};
    for (char c : a) count[c - 'a']++;
    for (char c : b)
        if (--count[c - 'a'] < 0) return false;
    return true;
}

vector<vector<string>> groupAnagrams(vector<string>& strs) {
    int n = strs.size();
    vector<bool> used(n, false);
    vector<vector<string>> groups;
    for (int i = 0; i < n; i++) {
        if (used[i]) continue;
        groups.push_back({strs[i]});
        for (int j = i + 1; j < n; j++) {
            if (!used[j] && isAnagram(strs[i], strs[j])) {
                groups.back().push_back(strs[j]);
                used[j] = true;
            }
        }
    }
    return groups;
}
--- Java
static boolean isAnagram(String a, String b) {
    if (a.length() != b.length()) return false;
    int[] count = new int[26];
    for (char c : a.toCharArray()) count[c - 'a']++;
    for (char c : b.toCharArray())
        if (--count[c - 'a'] < 0) return false;
    return true;
}

static List<List<String>> groupAnagrams(String[] strs) {
    int n = strs.length;
    boolean[] used = new boolean[n];
    List<List<String>> groups = new ArrayList<>();
    for (int i = 0; i < n; i++) {
        if (used[i]) continue;
        List<String> group = new ArrayList<>();
        group.add(strs[i]);
        for (int j = i + 1; j < n; j++) {
            if (!used[j] && isAnagram(strs[i], strs[j])) {
                group.add(strs[j]);
                used[j] = true;
            }
        }
        groups.add(group);
    }
    return groups;
}
--- Python
from collections import Counter

def group_anagrams(strs: list[str]) -> list[list[str]]:
    n = len(strs)
    used = [False] * n
    groups = []
    for i in range(n):
        if used[i]:
            continue
        group = [strs[i]]
        for j in range(i + 1, n):
            if not used[j] and Counter(strs[i]) == Counter(strs[j]):
                group.append(strs[j])
                used[j] = True
        groups.append(group)
    return groups
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n² · k)** | Up to n² pairs of words, each compared in O(k) (k = word length). |
| Space | **O(n)** | The `used` flags (plus the output). |

**What slows it down:** every word is compared with every other word. With 10⁴ words that's 5 × 10⁷ comparisons.

## 2. Better: sorted letters as the key

**Idea.** Give every word a **label that anagrams share**. Sorting the letters does it: anagrams always sort to the same string.

```boxes
title: Sorted letters as the group's key
eat = aet : key
tea = aet : key : same key as eat, so the same group
tan = ant : key
bat = abt : key : alone
```

Now one pass with a hash map is enough:

1. Keep a hash map from **key** to the **list of words** with that key.
2. For each word, sort its letters to get the key.
3. Add the word to that key's list (the map creates the list the first time).
4. The answer is all the lists in the map.

### Dry run

```trace
title: strs = ["eat", "tea", "tan", "ate", "nat", "bat"]
lang: cpp
unordered_map<string, vector<string>> groups;
for (string& s : strs) {
    string key = s;
    sort(key.begin(), key.end());
    groups[key].push_back(s);
}
===
1 | strs=["eat","tea","tan","ate","nat","bat"] groups=[] | The map starts empty. It's drawn here as "key: words".
2 | i=0@strs | s = "eat".
4 | key="aet" | Sort the letters.
5 | groups=["aet: eat"] | A new key: a new group.
2 | i=1@strs | s = "tea".
4 | key="aet" | The same key as "eat".
5 | groups=["aet: eat tea"] | Joins the first group.
2 | i=2@strs | s = "tan".
4 | key="ant" |
5 | groups=["aet: eat tea","ant: tan"] | A new group.
2 | i=3@strs | s = "ate".
4 | key="aet" |
5 | groups=["aet: eat tea ate","ant: tan"] |
2 | i=4@strs | s = "nat".
4 | key="ant" |
5 | groups=["aet: eat tea ate","ant: tan nat"] |
2 | i=5@strs | s = "bat".
4 | key="abt" |
5 | groups=["aet: eat tea ate","ant: tan nat","abt: bat"] |
2 | -i -key | Three groups: return the three lists.
```

```code
--- C++
vector<vector<string>> groupAnagrams(vector<string>& strs) {
    unordered_map<string, vector<string>> groups;
    for (string& s : strs) {
        string key = s;
        sort(key.begin(), key.end());
        groups[key].push_back(s);
    }
    vector<vector<string>> result;
    for (auto& entry : groups) result.push_back(entry.second);
    return result;
}
--- Java
static List<List<String>> groupAnagrams(String[] strs) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String s : strs) {
        char[] letters = s.toCharArray();
        Arrays.sort(letters);
        String key = new String(letters);
        groups.computeIfAbsent(key, k -> new ArrayList<>()).add(s);
    }
    return new ArrayList<>(groups.values());
}
--- Python
from collections import defaultdict

def group_anagrams(strs: list[str]) -> list[list[str]]:
    groups = defaultdict(list)
    for s in strs:
        key = "".join(sorted(s))
        groups[key].append(s)
    return list(groups.values())
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n · k log k)** | Each of the n words is sorted. |
| Space | **O(n · k)** | The map stores every word and its key. |

**What slows it down:** sorting each word costs O(k log k). There's a key that takes only O(k) to build.

## 3. Optimal: letter counts as the key

**Idea.** When the words use only lowercase letters, the **count of each letter** is also a key that anagrams share, and it's built in one O(k) pass over the word: no sorting.

```boxes
title: Count key for "tea"
a = 1
e = 1
t = 1 : every other letter is 0
key = "1#0#0#0#1#0#…#1#…" : 26 counts joined, the same for eat, tea and ate
```

1. For each word, count its letters into an array of 26.
2. Join the 26 counts into a string (with a separator, so 1,11 and 11,1 differ).
3. Use that string as the map key, exactly as in approach 2.

```code
--- C++
vector<vector<string>> groupAnagrams(vector<string>& strs) {
    unordered_map<string, vector<string>> groups;
    for (string& s : strs) {
        int count[26] = {0};
        for (char c : s) count[c - 'a']++;
        string key;
        for (int i = 0; i < 26; i++) key += to_string(count[i]) + '#';
        groups[key].push_back(s);
    }
    vector<vector<string>> result;
    for (auto& entry : groups) result.push_back(entry.second);
    return result;
}
--- Java
static List<List<String>> groupAnagrams(String[] strs) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String s : strs) {
        int[] count = new int[26];
        for (char c : s.toCharArray()) count[c - 'a']++;
        String key = Arrays.toString(count);
        groups.computeIfAbsent(key, k -> new ArrayList<>()).add(s);
    }
    return new ArrayList<>(groups.values());
}
--- Python
def group_anagrams(strs: list[str]) -> list[list[str]]:
    groups = {}
    for s in strs:
        count = [0] * 26
        for c in s:
            count[ord(c) - ord("a")] += 1
        groups.setdefault(tuple(count), []).append(s)
    return list(groups.values())
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n · k)** | One counting pass per word (plus 26 to build each key). |
| Space | **O(n · k)** | The map stores every word. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Compare every pair | O(n² · k) | O(n) | To state the idea. |
| Sorted key | O(n · k log k) | O(n · k) | The usual interview answer: short and clear. |
| **Count key** | **O(n · k)** | O(n · k) | When words are long, or the interviewer asks to beat the sort. |

## Important points

> [!INTERVIEW]
> The idea to say out loud is "a **canonical form**": a label that's the same for everything in a group and different across groups. The same trick groups shifted strings, equivalent fractions, and so on.

## Common mistakes

> [!MISTAKE]
> In Java, using `letters.toString()` as the key. That's the array's memory address, so every word gets its own group. Use `new String(letters)` (or `Arrays.toString(count)` for counts).

## Check yourself

```quiz
Which pair has the same sorted-letters key?
- "abc" and "abd"
+ "listen" and "silent"
- "aab" and "abb"
> Both sort to "eilnst". "aab" and "abb" use the same letters but different counts.
```
