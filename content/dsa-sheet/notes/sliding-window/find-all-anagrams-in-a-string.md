## The problem

Given strings `s` and `p` (lowercase letters), return the **start indexes of all substrings of `s` that are anagrams of `p`**, in increasing order. An anagram uses exactly the same letters, the same number of times.

> [!EXAMPLE]
> **Input:** s = "cbaebabacd", p = "abc"
>
> **Output:** [0, 6]
>
> "cba" starts at 0 and "bac" starts at 6. Both are anagrams of "abc".

## The key fact

An anagram of `p` has length exactly **m = p.length** and the **same letter counts** as `p`. So check every window of length m in `s`, and collect the starts of the ones whose counts match.

> [!NOTE]
> If you've done **Permutation in String**, this is the same window. The only change: don't stop at the first match, **collect every start**.

## 1. Brute force: count every window from scratch

**Idea.** For each start `i`, count the letters of `s[i..i + m − 1]` into a fresh array and compare with `p`'s counts.

1. Count `p` into `need[26]`.
2. For every start `i` from 0 to `n − m`: count the window into a new `have[26]`.
3. If `have == need`, add `i` to the answer.

**On the example** (need = {a: 1, b: 1, c: 1}):

| Start | Window | Anagram? |
| --- | --- | --- |
| 0 | cba | **yes** |
| 1 | bae | no |
| 2 | aeb | no |
| 3 | eba | no |
| 4 | bab | no |
| 5 | aba | no |
| 6 | bac | **yes** |
| 7 | acd | no |

```code
--- C++
vector<int> findAnagrams(string s, string p) {
    int n = s.size(), m = p.size();
    vector<int> need(26, 0), result;
    for (char c : p) need[c - 'a']++;
    for (int i = 0; i + m <= n; i++) {
        vector<int> have(26, 0);
        for (int j = i; j < i + m; j++) have[s[j] - 'a']++;
        if (have == need) result.push_back(i);
    }
    return result;
}
--- Java
static List<Integer> findAnagrams(String s, String p) {
    int n = s.length(), m = p.length();
    int[] need = new int[26];
    for (char c : p.toCharArray()) need[c - 'a']++;
    List<Integer> result = new ArrayList<>();
    for (int i = 0; i + m <= n; i++) {
        int[] have = new int[26];
        for (int j = i; j < i + m; j++) have[s.charAt(j) - 'a']++;
        if (Arrays.equals(have, need)) result.add(i);
    }
    return result;
}
--- Python
def find_anagrams(s: str, p: str) -> list[int]:
    n, m = len(s), len(p)
    need = [0] * 26
    for c in p:
        need[ord(c) - ord("a")] += 1
    result = []
    for i in range(n - m + 1):
        have = [0] * 26
        for j in range(i, i + m):
            have[ord(s[j]) - ord("a")] += 1
        if have == need:
            result.append(i)
    return result
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n · m)** | About n windows, m letters counted in each. |
| Space | **O(1)** | Arrays of 26 (plus the answer). |

**What slows it down:** two neighbouring windows differ by just two letters, but each is counted from scratch.

## 2. Better: slide the window, compare 26 counts

**Idea.** Keep **one** `have[26]` for the current window. When it slides: the letter coming in gets `+1`, the letter going out gets `−1`. Then compare with `need`.

1. Count `p` into `need`.
2. Walk `i` over `s`: `have[s[i]]++`; if `i ≥ m`, `have[s[i − m]]--`.
3. Once the window is full (`i ≥ m − 1`), if `have == need`, record the start `i − m + 1`.

**On the example:** the window starts as "cba" (matches → 0). Sliding: "bae", "aeb", "eba", "bab", "aba" don't match; "bac" matches (start 6); "acd" doesn't. Answer [0, 6].

```code
--- C++
vector<int> findAnagrams(string s, string p) {
    int n = s.size(), m = p.size();
    vector<int> need(26, 0), have(26, 0), result;
    for (char c : p) need[c - 'a']++;
    for (int i = 0; i < n; i++) {
        have[s[i] - 'a']++;
        if (i >= m) have[s[i - m] - 'a']--;
        if (i >= m - 1 && have == need) result.push_back(i - m + 1);
    }
    return result;
}
--- Java
static List<Integer> findAnagrams(String s, String p) {
    int n = s.length(), m = p.length();
    int[] need = new int[26], have = new int[26];
    for (char c : p.toCharArray()) need[c - 'a']++;
    List<Integer> result = new ArrayList<>();
    for (int i = 0; i < n; i++) {
        have[s.charAt(i) - 'a']++;
        if (i >= m) have[s.charAt(i - m) - 'a']--;
        if (i >= m - 1 && Arrays.equals(have, need)) result.add(i - m + 1);
    }
    return result;
}
--- Python
def find_anagrams(s: str, p: str) -> list[int]:
    n, m = len(s), len(p)
    need, have = [0] * 26, [0] * 26
    for c in p:
        need[ord(c) - ord("a")] += 1
    result = []
    for i in range(n):
        have[ord(s[i]) - ord("a")] += 1
        if i >= m:
            have[ord(s[i - m]) - ord("a")] -= 1
        if i >= m - 1 and have == need:
            result.append(i - m + 1)
    return result
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(26 · n)** | Each step compares 26 counts. |
| Space | **O(1)** | Two arrays of 26 (plus the answer). |

**What slows it down:** 26 comparisons per step, though only two counts changed. A single `missing` counter tells the same thing in O(1).

## 3. Optimal: a `missing` counter

**Idea.** Exactly as in Permutation in String: `need[c]` = how many more `c` the window still needs (negative = extras), and `missing` = how many letters of `p` the window still lacks. A window of length m with `missing == 0` is an anagram.

1. Count `p` into `need`. `missing = m`.
2. Letter comes in (`s[i]`): if `need[it] > 0`, `missing--`. Then `need[it]--`.
3. Letter goes out (`s[i − m]`, once `i ≥ m`): `need[it]++`. If it's now `> 0`, `missing++`.
4. If `missing == 0`, record the start `i − m + 1`.

### Dry run

```trace
title: s = "cbaebabacd", p = "abc"
lang: cpp
int n = s.size(), m = p.size();
vector<int> need(26, 0), result;
for (char c : p) need[c - 'a']++;
int missing = m;
for (int i = 0; i < n; i++) {
    if (need[s[i] - 'a']-- > 0) missing--;
    if (i >= m && ++need[s[i - m] - 'a'] > 0) missing++;
    if (missing == 0) result.push_back(i - m + 1);
}
return result;
===
1 | s=["c","b","a","e","b","a","b","a","c","d"] n=10 m=3 |
3 | need={a:1,b:1,c:1} | p needs one each of a, b, c.
4 | missing=3 | result=[]
5 | i=0@s | c comes in.
6 | need={a:1,b:1,c:0} missing=2 | c was needed.
5 | i=1@s | b comes in.
6 | need={a:1,b:0,c:0} missing=1 | b was needed.
5 | i=2@s | a comes in. Window "cba".
6 | need={a:0,b:0,c:0} missing=0 | a was needed. Nothing leaves yet (i < m).
8 | result=[0] | missing = 0: "cba" is an anagram. Start 2 − 3 + 1 = 0.
5 | i=3@s | e comes in. need[e] = 0: not needed (it becomes −1).
7 | need={a:0,b:0,c:1} missing=1 | c (s[0]) leaves. need[c] = 1 > 0: the window lost a needed letter. Window "bae".
5 | i=4@s | b comes in: need[b] = 0, so it's an extra (−1).
7 | need={a:0,b:0,c:1} | b (s[1]) leaves: need[b] back to 0. Window "aeb". missing stays 1.
5 | i=5@s | a comes in: extra (need[a] = −1).
7 | | a (s[2]) leaves: need[a] back to 0. Window "eba". missing 1.
5 | i=6@s | b comes in: extra (need[b] = −1).
7 | | e (s[3]) leaves: need[e] back to 0. Window "bab". missing 1.
5 | i=7@s | a comes in: extra (need[a] = −1).
7 | | b (s[4]) leaves: need[b] back to 0. Window "aba". missing 1.
5 | i=8@s | c comes in.
6 | need={a:-1,b:0,c:0} missing=0 | need[c] was 1 > 0: c was needed.
7 | need={a:0,b:0,c:0} | a (s[5]) leaves: need[a] back to 0, not > 0. Window "bac".
8 | result=[0,6] | missing = 0: start 8 − 3 + 1 = 6.
5 | i=9@s | d comes in: extra (need[d] = −1).
7 | need={a:0,b:1,c:0} missing=1 | b (s[6]) leaves: need[b] = 1 > 0. Window "acd".
10 | ret | Return [0, 6].
```

```code
--- C++
vector<int> findAnagrams(string s, string p) {
    int n = s.size(), m = p.size();
    vector<int> need(26, 0), result;
    for (char c : p) need[c - 'a']++;
    int missing = m;
    for (int i = 0; i < n; i++) {
        if (need[s[i] - 'a']-- > 0) missing--;
        if (i >= m && ++need[s[i - m] - 'a'] > 0) missing++;
        if (missing == 0) result.push_back(i - m + 1);
    }
    return result;
}
--- Java
static List<Integer> findAnagrams(String s, String p) {
    int n = s.length(), m = p.length();
    int[] need = new int[26];
    for (char c : p.toCharArray()) need[c - 'a']++;
    List<Integer> result = new ArrayList<>();
    int missing = m;
    for (int i = 0; i < n; i++) {
        if (need[s.charAt(i) - 'a']-- > 0) missing--;
        if (i >= m && ++need[s.charAt(i - m) - 'a'] > 0) missing++;
        if (missing == 0) result.add(i - m + 1);
    }
    return result;
}
--- Python
def find_anagrams(s: str, p: str) -> list[int]:
    n, m = len(s), len(p)
    need = [0] * 26
    for c in p:
        need[ord(c) - ord("a")] += 1
    result, missing = [], m
    for i in range(n):
        c = ord(s[i]) - ord("a")
        if need[c] > 0:
            missing -= 1
        need[c] -= 1
        if i >= m:
            out = ord(s[i - m]) - ord("a")
            need[out] += 1
            if need[out] > 0:
                missing += 1
        if missing == 0:
            result.append(i - m + 1)
    return result
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n + m)** | Constant work per letter. |
| Space | **O(1)** | One array of 26 (plus the answer). |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Count every window | O(n · m) | O(1) | To state the idea. |
| Slide + compare 26 counts | O(26 · n) | O(1) | Simple and linear: a great answer. |
| **Slide + `missing` counter** | **O(n + m)** | **O(1)** | The tightest version. |

## Important points

> [!TIP]
> The start of the window that ends at `i` is `i − m + 1`. Write that down once; it's the most common off-by-one in this problem.

> [!NOTE]
> If `p` is longer than `s`, no window fits and the answer is empty. All three versions handle it: the loops simply never record anything.

## Common mistakes

> [!MISTAKE]
> Recording `i` (the window's **end**) instead of `i − m + 1` (its **start**).

> [!MISTAKE]
> Returning after the first match. That's Permutation in String; here every match is needed, including overlapping ones like "abab" with p = "ab" → [0, 1, 2].

## Check yourself

```quiz
s = "abab", p = "ab". What is the answer?
- [0, 2]
+ [0, 1, 2]
- [0]
> "ab" (0), "ba" (1) and "ab" (2) are all anagrams. Matches may overlap.
```
