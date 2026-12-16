## The problem

Given two strings `s1` and `s2` (lowercase letters), return `true` if `s2` contains a **permutation of `s1`** as a contiguous substring. A permutation uses exactly the same letters, the same number of times, in any order.

> [!EXAMPLE]
> **Input:** s1 = "ab", s2 = "eidbaooo"
>
> **Output:** true
>
> "ba" (at index 3) is a permutation of "ab".

## The key fact

A permutation of `s1` has length **exactly `m = s1.length`**, and it has exactly the **same letter counts** as `s1`. So the question becomes:

> [!NOTE]
> **Is there a window of length m in s2 whose letter counts equal s1's letter counts?**

That's a **fixed-size** sliding window. The approaches differ only in how they compare a window with `s1`.

## 1. Brute force: sort every window

**Idea.** Two strings are permutations of each other exactly when they're equal **after sorting**. So sort `s1` once, then sort every window of length m and compare.

1. Sort `s1`.
2. For every start `i` from 0 to `n − m`: take `s2[i..i + m − 1]` and sort it.
3. If it equals sorted `s1`, return `true`.
4. No window matched: return `false`.

**On the example** (sorted s1 = "ab"):

| Window | Sorted | Match? |
| --- | --- | --- |
| ei | ei | no |
| id | di | no |
| db | bd | no |
| ba | **ab** | **yes** → return true |

```code
--- C++
bool checkInclusion(string s1, string s2) {
    int m = s1.size(), n = s2.size();
    sort(s1.begin(), s1.end());
    for (int i = 0; i + m <= n; i++) {
        string window = s2.substr(i, m);
        sort(window.begin(), window.end());
        if (window == s1) return true;
    }
    return false;
}
--- Java
static boolean checkInclusion(String s1, String s2) {
    int m = s1.length(), n = s2.length();
    char[] target = s1.toCharArray();
    Arrays.sort(target);
    for (int i = 0; i + m <= n; i++) {
        char[] window = s2.substring(i, i + m).toCharArray();
        Arrays.sort(window);
        if (Arrays.equals(window, target)) return true;
    }
    return false;
}
--- Python
def check_inclusion(s1: str, s2: str) -> bool:
    m, target = len(s1), sorted(s1)
    for i in range(len(s2) - m + 1):
        if sorted(s2[i:i + m]) == target:
            return True
    return False
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n · m log m)** | About n windows, each sorted. |
| Space | **O(m)** | A copy of the window. |

**What slows it down:** neighbouring windows share m − 1 letters, but each one is copied and sorted from scratch.

## 2. Better: slide the window, compare 26 counts

**Idea.** Instead of sorting, keep the window's **letter counts** in an array `have[26]`, and `s1`'s counts in `need[26]`. When the window slides, only two counts change.

1. Count `s1` into `need`.
2. Walk `i` over `s2`:
   - the letter coming in, `s2[i]`: `have[it]++`;
   - once the window is longer than m, the letter going out, `s2[i − m]`: `have[it]--`.
3. When the window has length m (`i ≥ m − 1`), compare `have` with `need`, all 26 entries. Equal → return `true`.

**On the example:** need = {a: 1, b: 1}. The windows "ei", "id", "db" have the wrong counts. At "ba", have = {a: 1, b: 1} = need → **true**.

```code
--- C++
bool checkInclusion(string s1, string s2) {
    int m = s1.size(), n = s2.size();
    if (m > n) return false;
    vector<int> need(26, 0), have(26, 0);
    for (char c : s1) need[c - 'a']++;
    for (int i = 0; i < n; i++) {
        have[s2[i] - 'a']++;
        if (i >= m) have[s2[i - m] - 'a']--;
        if (i >= m - 1 && have == need) return true;
    }
    return false;
}
--- Java
static boolean checkInclusion(String s1, String s2) {
    int m = s1.length(), n = s2.length();
    if (m > n) return false;
    int[] need = new int[26], have = new int[26];
    for (char c : s1.toCharArray()) need[c - 'a']++;
    for (int i = 0; i < n; i++) {
        have[s2.charAt(i) - 'a']++;
        if (i >= m) have[s2.charAt(i - m) - 'a']--;
        if (i >= m - 1 && Arrays.equals(have, need)) return true;
    }
    return false;
}
--- Python
def check_inclusion(s1: str, s2: str) -> bool:
    m, n = len(s1), len(s2)
    if m > n:
        return False
    need, have = [0] * 26, [0] * 26
    for c in s1:
        need[ord(c) - ord("a")] += 1
    for i in range(n):
        have[ord(s2[i]) - ord("a")] += 1
        if i >= m:
            have[ord(s2[i - m]) - ord("a")] -= 1
        if i >= m - 1 and have == need:
            return True
    return False
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(26 · n)** | Each step compares 26 counts. |
| Space | **O(1)** | Two arrays of 26. |

**What slows it down:** comparing all 26 counts each step, even though only two letters changed. That's already linear, and a fine answer. The optimal version keeps **one number** that says how far the window is from a match.

## 3. Optimal: a `missing` counter

**Idea.** Keep one array `need[c]` = how many more of letter `c` the window still needs (it goes **negative** when the window has extras). Also keep `missing` = how many letters of `s1` are still not covered by the window. A match is simply `missing == 0`.

1. Count `s1` into `need`. Set `missing = m`.
2. Letter **comes in** (`s2[i]`): if `need[it] > 0`, it fills a real need, so `missing--`. Either way, `need[it]--`.
3. Letter **goes out** (`s2[i − m]`, once `i ≥ m`): `need[it]++`. If it's now `> 0`, the window lost a letter it needed, so `missing++`.
4. If `missing == 0`, the window has every letter of `s1`. Its length is m, so it can't have anything else: return `true`.

```boxes
title: What need[c] means
need[c] > 0 = still missing : short : the window needs need[c] more of c
need[c] = 0 = exactly right : balanced : the window has as many c as s1
need[c] < 0 = extra copies : too many : the window has more c than s1
```

### Dry run

```trace
title: s1 = "ab", s2 = "eidbaooo"
lang: cpp
int m = s1.size(), n = s2.size();
if (m > n) return false;
int need[26] = {0};
for (char c : s1) need[c - 'a']++;
int missing = m;
for (int i = 0; i < n; i++) {
    if (need[s2[i] - 'a']-- > 0) missing--;
    if (i >= m && ++need[s2[i - m] - 'a'] > 0) missing++;
    if (missing == 0) return true;
}
return false;
===
1 | s2=["e","i","d","b","a","o","o","o"] m=2 n=8 |
2 | | m ≤ n: there is room for a window.
4 | need={a:1,b:1} | s1 needs one a and one b. Every other letter starts at 0.
5 | missing=2 | Two letters still to cover.
6 | i=0@s2 | e comes in.
7 | need={a:1,b:1,e:-1} | need[e] was 0, not > 0: e isn't needed. missing stays 2.
8 | | i < m: nothing leaves yet.
6 | i=1@s2 | i comes in. Window "ei".
7 | need={a:1,b:1,e:-1,i:-1} | Not needed. missing stays 2.
6 | i=2@s2 | d comes in. Window "id".
7 | need={a:1,b:1,e:-1,i:-1,d:-1} | Not needed.
8 | need={a:1,b:1,e:0,i:-1,d:-1} | e (s2[0]) leaves: need[e] goes back to 0, not > 0, so missing stays 2.
6 | i=3@s2 | b comes in. Window "db".
7 | need={a:1,b:0,e:0,i:-1,d:-1} missing=1 | need[b] was 1 > 0: b fills a real need.
8 | need={a:1,b:0,e:0,i:0,d:-1} | i (s2[1]) leaves: need[i] = 0, not > 0.
9 | | missing = 1: not yet.
6 | i=4@s2 | a comes in. Window "ba".
7 | need={a:0,b:0,e:0,i:0,d:-1} missing=0 | need[a] was 1 > 0: a fills the last need.
8 | need={a:0,b:0,e:0,i:0,d:0} | d (s2[2]) leaves: need[d] = 0.
9 | ret | missing = 0: "ba" is a permutation of "ab". Return true.
```

```code
--- C++
bool checkInclusion(string s1, string s2) {
    int m = s1.size(), n = s2.size();
    if (m > n) return false;
    int need[26] = {0};
    for (char c : s1) need[c - 'a']++;
    int missing = m;
    for (int i = 0; i < n; i++) {
        if (need[s2[i] - 'a']-- > 0) missing--;
        if (i >= m && ++need[s2[i - m] - 'a'] > 0) missing++;
        if (missing == 0) return true;
    }
    return false;
}
--- Java
static boolean checkInclusion(String s1, String s2) {
    int m = s1.length(), n = s2.length();
    if (m > n) return false;
    int[] need = new int[26];
    for (char c : s1.toCharArray()) need[c - 'a']++;
    int missing = m;
    for (int i = 0; i < n; i++) {
        if (need[s2.charAt(i) - 'a']-- > 0) missing--;
        if (i >= m && ++need[s2.charAt(i - m) - 'a'] > 0) missing++;
        if (missing == 0) return true;
    }
    return false;
}
--- Python
def check_inclusion(s1: str, s2: str) -> bool:
    m, n = len(s1), len(s2)
    if m > n:
        return False
    need = [0] * 26
    for c in s1:
        need[ord(c) - ord("a")] += 1
    missing = m
    for i in range(n):
        c = ord(s2[i]) - ord("a")
        if need[c] > 0:
            missing -= 1
        need[c] -= 1
        if i >= m:
            out = ord(s2[i - m]) - ord("a")
            need[out] += 1
            if need[out] > 0:
                missing += 1
        if missing == 0:
            return True
    return False
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n + m)** | Constant work per letter. |
| Space | **O(1)** | One array of 26. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Sort every window | O(n · m log m) | O(m) | To state the idea. |
| Slide + compare 26 counts | O(26 · n) | O(1) | Simple and already linear: a great answer. |
| **Slide + `missing` counter** | **O(n + m)** | **O(1)** | The tightest version; the same counter solves Minimum Window Substring. |

## Important points

> [!TIP]
> Why can `missing == 0` alone prove a match? The window has length m (once `i ≥ m − 1`), and `missing == 0` says it contains all m letters of `s1`. There's no room left for any other letter. (Before the window is full, `missing` can't reach 0, because fewer than m letters have come in.)

> [!INTERVIEW]
> This is the same window as **Find All Anagrams in a String**. The only change there: instead of returning `true` at the first match, collect every start index `i − m + 1`.

## Common mistakes

> [!MISTAKE]
> Removing `s2[i − m + 1]` instead of `s2[i − m]`. After `s2[i]` comes in, the window should be `s2[i − m + 1..i]`, so the letter that leaves is the one just before it: `s2[i − m]`.

> [!MISTAKE]
> Comparing counts before the window is full. With the 26-count compare, check only when `i ≥ m − 1`, or a short window that happens to match a prefix of the counts can confuse you.

## Check yourself

```quiz
s1 = "abc". The window is "bca". What is `missing`?
+ 0
- 1
- 3
> The window has one a, one b and one c: every letter of s1 is covered.
```

```quiz
In the optimal version, when does `missing` go up?
- When any letter leaves the window
+ When a letter leaves and its need[c] becomes greater than 0
- When a letter that isn't in s1 comes in
> Only losing a letter the window actually needed makes it worse. Losing an extra copy (need stays ≤ 0) changes nothing.
```
