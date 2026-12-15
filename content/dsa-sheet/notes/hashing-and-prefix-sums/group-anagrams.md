## The problem

Group the strings that are **anagrams** of each other: words made of exactly the same letters, like `eat`, `tea` and `ate`. Return the groups in any order.

> [!EXAMPLE]
> **Input:** strs = ["eat", "tea", "tan", "ate", "nat", "bat"]
>
> **Output:** [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]

## How to think about it

**Brute force:** compare every pair of words ("are these two anagrams?") and join them into groups. That's O(n²) comparisons, each costing O(k) for words of length k.

**Give every word a label that anagrams share.** If two words are anagrams, **sorting their letters gives the same string**:

```boxes
title: Sorted letters as the group's key
eat = aet : key
tea = aet : key : same key as eat, so the same group
tan = ant : key
bat = abt : key : alone
```

So one pass is enough:

1. Keep a hash map from **key** to the **list of words** with that key.
2. For each word, sort its letters to get the key.
3. Add the word to that key's list (the map creates the list the first time).
4. The answer is all the lists in the map.

## Dry run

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

## Code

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

## A faster key: letter counts

Sorting each word costs O(k log k). When the words use only lowercase letters, a **count of each letter** is also a key that anagrams share, and it takes O(k) to build:

```boxes
title: Count key for "tea"
a = 1
e = 1
t = 1 : every other letter is 0
key = "1#0#0#0#1#0#…#1#…" : 26 counts joined, the same for eat, tea and ate
```

```code
--- C++
vector<vector<string>> groupAnagramsByCount(vector<string>& strs) {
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
static List<List<String>> groupAnagramsByCount(String[] strs) {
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
def group_anagrams_by_count(strs: list[str]) -> list[list[str]]:
    groups = {}
    for s in strs:
        count = [0] * 26
        for c in s:
            count[ord(c) - ord("a")] += 1
        groups.setdefault(tuple(count), []).append(s)
    return list(groups.values())
```

> [!NOTE]
> The `#` between counts matters: without it, counts 1, 11 and 11, 1 would both read "111".

## Complexity

| Key | Time | Space |
| --- | --- | --- |
| sorted letters | **O(n · k log k)** | O(n · k) |
| letter counts | **O(n · k)** | O(n · k) |

Here n is the number of words and k the length of the longest word.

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
