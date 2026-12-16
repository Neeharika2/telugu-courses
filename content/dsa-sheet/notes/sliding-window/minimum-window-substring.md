## The problem

Given strings `s` and `t`, return the **shortest substring of `s`** that contains **every character of `t`**, including duplicates (if `t` has two a's, the window needs at least two a's). If there's no such substring, return `""`. Letters are case-sensitive.

> [!EXAMPLE]
> **Input:** s = "ADOBECODEBANC", t = "ABC"
>
> **Output:** "BANC"
>
> "BANC" contains A, B and C, and no shorter substring does.

## The key fact

Call a window **good** when it **covers** `t`: for every character, the window has at least as many as `t` does. Two things make this a sliding-window problem:

- If a window is good, any **bigger** window around it is good too.
- So for each right end, we want the **latest left** that's still good, which means: grow `right` until good, then shrink `left` while still good.

## 1. Brute force: grow from every start until covered

**Idea.** For every start `i`, grow `j` to the right, counting letters. As soon as the window covers `t`, that's the shortest good window starting at `i` (any longer one from `i` is longer). Keep the shortest over all starts.

1. Count `t` into `need`.
2. For every start `i`: fresh counts `have`. For `j` from `i`: add `s[j]`.
3. After each add, check every character: is `have[c] ≥ need[c]`? If yes, record `j − i + 1` and stop this start.

**On the example:**

| Start | First good window | Length |
| --- | --- | --- |
| 0 | ADOBEC | 6 |
| 1 | DOBECODEBA | 10 |
| 5 | CODEBA | 6 |
| 6 | ODEBANC | 7 |
| 8 | EBANC | 5 |
| 9 | **BANC** | **4** |
| 10 | (ANC: no B after it) | none |

(Starts 2–4 and 7 are in the code's search too; they find longer windows.) Shortest: **"BANC"**.

```code
--- C++
bool covers(const vector<int>& have, const vector<int>& need) {
    for (int c = 0; c < 128; c++)
        if (have[c] < need[c]) return false;
    return true;
}

string minWindow(string s, string t) {
    vector<int> need(128, 0);
    for (char c : t) need[c]++;
    int n = s.size(), bestStart = 0, bestLen = INT_MAX;
    for (int i = 0; i < n; i++) {
        vector<int> have(128, 0);
        for (int j = i; j < n; j++) {
            have[s[j]]++;
            if (covers(have, need)) {
                if (j - i + 1 < bestLen) {
                    bestStart = i;
                    bestLen = j - i + 1;
                }
                break;
            }
        }
    }
    return bestLen == INT_MAX ? "" : s.substr(bestStart, bestLen);
}
--- Java
static boolean covers(int[] have, int[] need) {
    for (int c = 0; c < 128; c++)
        if (have[c] < need[c]) return false;
    return true;
}

static String minWindow(String s, String t) {
    int[] need = new int[128];
    for (char c : t.toCharArray()) need[c]++;
    int n = s.length(), bestStart = 0, bestLen = Integer.MAX_VALUE;
    for (int i = 0; i < n; i++) {
        int[] have = new int[128];
        for (int j = i; j < n; j++) {
            have[s.charAt(j)]++;
            if (covers(have, need)) {
                if (j - i + 1 < bestLen) {
                    bestStart = i;
                    bestLen = j - i + 1;
                }
                break;
            }
        }
    }
    if (bestLen == Integer.MAX_VALUE) return "";
    return s.substring(bestStart, bestStart + bestLen);
}
--- Python
def min_window(s: str, t: str) -> str:
    need = [0] * 128
    for c in t:
        need[ord(c)] += 1
    best = ""
    for i in range(len(s)):
        have = [0] * 128
        for j in range(i, len(s)):
            have[ord(s[j])] += 1
            if all(have[c] >= need[c] for c in range(128)):
                if not best or j - i + 1 < len(best):
                    best = s[i:j + 1]
                break
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(128 · n²)** | n starts, up to n steps each, and each step checks 128 counts. |
| Space | **O(1)** | Two arrays of 128. |

**What slows it down:** every start rebuilds its counts and grows again over letters we've already counted.

## 2. Better: one sliding window, check coverage each step

**Idea.** Use one window and never restart:

1. Move `right` one step: `have[s[right]]++`.
2. While the window covers `t` (check all 128 counts):
   - record it if it's the shortest so far;
   - remove `s[left]` (`have[it]--`) and move `left`.
3. Repeat until `right` reaches the end.

**On the example:** `right` grows until "ADOBEC" covers t (record 6); dropping A breaks it. `right` keeps growing to "DOBECODEBA"; `left` shrinks it to "CODEBA" (6), then dropping C breaks it. `right` adds N and C: "ODEBANC"; `left` shrinks to "EBANC" (5), then "BANC" (4), then dropping B breaks it. Answer **"BANC"**. The dry run below follows exactly these steps.

```code
--- C++
bool covers(const vector<int>& have, const vector<int>& need) {
    for (int c = 0; c < 128; c++)
        if (have[c] < need[c]) return false;
    return true;
}

string minWindow(string s, string t) {
    vector<int> need(128, 0), have(128, 0);
    for (char c : t) need[c]++;
    int left = 0, bestStart = 0, bestLen = INT_MAX;
    for (int right = 0; right < (int)s.size(); right++) {
        have[s[right]]++;
        while (covers(have, need)) {
            if (right - left + 1 < bestLen) {
                bestStart = left;
                bestLen = right - left + 1;
            }
            have[s[left]]--;
            left++;
        }
    }
    return bestLen == INT_MAX ? "" : s.substr(bestStart, bestLen);
}
--- Java
static boolean covers(int[] have, int[] need) {
    for (int c = 0; c < 128; c++)
        if (have[c] < need[c]) return false;
    return true;
}

static String minWindow(String s, String t) {
    int[] need = new int[128], have = new int[128];
    for (char c : t.toCharArray()) need[c]++;
    int left = 0, bestStart = 0, bestLen = Integer.MAX_VALUE;
    for (int right = 0; right < s.length(); right++) {
        have[s.charAt(right)]++;
        while (covers(have, need)) {
            if (right - left + 1 < bestLen) {
                bestStart = left;
                bestLen = right - left + 1;
            }
            have[s.charAt(left)]--;
            left++;
        }
    }
    if (bestLen == Integer.MAX_VALUE) return "";
    return s.substring(bestStart, bestStart + bestLen);
}
--- Python
def min_window(s: str, t: str) -> str:
    need, have = [0] * 128, [0] * 128
    for c in t:
        need[ord(c)] += 1
    left, best = 0, ""
    for right in range(len(s)):
        have[ord(s[right])] += 1
        while all(have[c] >= need[c] for c in range(128)):
            if not best or right - left + 1 < len(best):
                best = s[left:right + 1]
            have[ord(s[left])] -= 1
            left += 1
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(128 · n)** | Each pointer moves at most n times; each step checks 128 counts. |
| Space | **O(1)** | Two arrays of 128. |

**What slows it down:** the 128-count check runs on every step, although only one letter changed. One counter can say "covered or not" in O(1).

## 3. Optimal: a `missing` counter

**Idea.** Keep one array `need[c]` = how many more `c` the window still needs (negative means extras), and `missing` = how many characters of `t` the window still lacks. The window covers `t` exactly when `missing == 0`.

1. Count `t` into `need`. `missing = t.length`.
2. `right` adds `s[right]`: if `need[it] > 0`, it fills a real need: `missing--`. Then `need[it]--`.
3. While `missing == 0` (the window is good):
   - record it if it's the shortest so far;
   - remove `s[left]`: `need[it]++`; if it's now `> 0`, the window just lost a needed letter: `missing++`;
   - `left++`.
4. Return the shortest recorded window, or `""`.

```boxes
title: What need[c] means
need[c] > 0 = still missing : short : the window needs need[c] more of c
need[c] = 0 = exactly enough : balanced : removing one more c would break the window
need[c] < 0 = extra copies : spare : the window can lose −need[c] copies of c and stay good
```

### Dry run

```trace
title: s = "ADOBECODEBANC", t = "ABC"
lang: cpp
vector<int> need(128, 0);
for (char c : t) need[c]++;
int missing = t.size(), left = 0;
int bestStart = 0, bestLen = INT_MAX;
for (int right = 0; right < (int)s.size(); right++) {
    if (need[s[right]]-- > 0) missing--;
    while (missing == 0) {
        if (right - left + 1 < bestLen) {
            bestStart = left;
            bestLen = right - left + 1;
        }
        if (++need[s[left]] > 0) missing++;
        left++;
    }
}
return bestLen == INT_MAX ? "" : s.substr(bestStart, bestLen);
===
1 | s=["A","D","O","B","E","C","O","D","E","B","A","N","C"] |
2 | need={A:1,B:1,C:1} | t needs one A, one B, one C.
3 | missing=3 left=0@s |
4 | bestLen=∞ |
5 | right=0@s | A comes in.
6 | need={A:0,B:1,C:1} missing=2 | A was needed.
5 | right=1@s | D, then O (right = 2): not in t, need goes negative, missing stays 2.
5 | right=3@s | B comes in.
6 | need={A:0,B:0,C:1} missing=1 | B was needed.
5 | right=5@s | E (right = 4) isn't needed. Now C comes in.
6 | need={A:0,B:0,C:0} missing=0 | C was needed. The window "ADOBEC" covers t.
8 | bestStart=0 bestLen=6 | First good window: length 6.
12 | need={A:1,B:0,C:0} missing=1 | A (s[0]) leaves. need[A] = 1 > 0: the window lost its only A.
13 | left=1@s | missing = 1: stop shrinking.
5 | right=9@s | O, D, E (6–8) aren't needed. B comes in, but need[B] is 0: an extra B (−1). missing stays 1.
5 | right=10@s | A comes in.
6 | need={A:0,B:-1,C:0} missing=0 | A was needed. Window "DOBECODEBA" (length 10) is good.
8 | | 10 is not shorter than 6: no record.
13 | left=2@s | D leaves: it was extra, still good. Length 9, no record.
13 | left=3@s | O leaves: still good. Length 8.
12 | need={A:0,B:0,C:0} | B (s[3]) leaves: need[B] goes from −1 to 0, not > 0. The second B still covers it.
13 | left=4@s | Window "ECODEBA", length 7: still good.
13 | left=5@s | E leaves. Window "CODEBA", length 6: not shorter than 6.
12 | need={A:0,B:0,C:1} missing=1 | C (s[5]) leaves: need[C] = 1 > 0. The window lost its only C.
13 | left=6@s | Stop shrinking.
5 | right=12@s | N (11) isn't needed. C comes in.
6 | need={A:0,B:0,C:0} missing=0 | Window "ODEBANC" (length 7) is good, but 7 > 6.
13 | left=7@s | O leaves. Window "DEBANC", length 6: not shorter.
13 | left=8@s | D leaves. Window "EBANC".
8 | bestStart=8 bestLen=5 | Length 5: a new best.
13 | left=9@s | E leaves. Window "BANC".
8 | bestStart=9 bestLen=4 | Length 4: a new best.
12 | need={A:0,B:1,C:0} missing=1 | B (s[9]) leaves: need[B] = 1 > 0. Stop.
13 | left=10@s | right is at the end: the loop is over.
16 | ret | Return s.substr(9, 4) = "BANC".
```

```code
--- C++
string minWindow(string s, string t) {
    vector<int> need(128, 0);
    for (char c : t) need[c]++;
    int missing = t.size(), left = 0;
    int bestStart = 0, bestLen = INT_MAX;
    for (int right = 0; right < (int)s.size(); right++) {
        if (need[s[right]]-- > 0) missing--;
        while (missing == 0) {
            if (right - left + 1 < bestLen) {
                bestStart = left;
                bestLen = right - left + 1;
            }
            if (++need[s[left]] > 0) missing++;
            left++;
        }
    }
    return bestLen == INT_MAX ? "" : s.substr(bestStart, bestLen);
}
--- Java
static String minWindow(String s, String t) {
    int[] need = new int[128];
    for (char c : t.toCharArray()) need[c]++;
    int missing = t.length(), left = 0;
    int bestStart = 0, bestLen = Integer.MAX_VALUE;
    for (int right = 0; right < s.length(); right++) {
        if (need[s.charAt(right)]-- > 0) missing--;
        while (missing == 0) {
            if (right - left + 1 < bestLen) {
                bestStart = left;
                bestLen = right - left + 1;
            }
            if (++need[s.charAt(left)] > 0) missing++;
            left++;
        }
    }
    if (bestLen == Integer.MAX_VALUE) return "";
    return s.substring(bestStart, bestStart + bestLen);
}
--- Python
def min_window(s: str, t: str) -> str:
    need = [0] * 128
    for c in t:
        need[ord(c)] += 1
    missing, left = len(t), 0
    best_start, best_len = 0, float("inf")
    for right in range(len(s)):
        c = ord(s[right])
        if need[c] > 0:
            missing -= 1
        need[c] -= 1
        while missing == 0:
            if right - left + 1 < best_len:
                best_start, best_len = left, right - left + 1
            out = ord(s[left])
            need[out] += 1
            if need[out] > 0:
                missing += 1
            left += 1
    if best_len == float("inf"):
        return ""
    return s[best_start:best_start + best_len]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n + m)** | `right` and `left` each move at most n times, with O(1) work per move. |
| Space | **O(1)** | One array of 128. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Grow from every start | O(128 · n²) | O(1) | To state the idea. |
| Window + full coverage check | O(128 · n) | O(1) | Easier to get right; already linear. |
| **Window + `missing` counter** | **O(n + m)** | **O(1)** | The expected final answer. |

## Important points

> [!TIP]
> This is the general shape for "**shortest** window that satisfies something": grow `right` until the window is good, then shrink `left` **while** it stays good, recording inside the shrink loop. ("Longest" windows do the opposite: shrink while bad, record after.)

> [!INTERVIEW]
> `missing` counts characters **with duplicates**. For t = "AAB", missing starts at 3, and only the first two A's that come in lower it; a third A is an extra.

## Common mistakes

> [!MISTAKE]
> Recording the window **after** the shrink loop. By then the window has just become **not** good. Record inside the loop, before removing `s[left]`.

> [!MISTAKE]
> Using a 26-letter array. `s` and `t` can mix uppercase and lowercase, so use 128 (all ASCII) or a map.

> [!MISTAKE]
> Lowering `missing` for every letter of `t` that comes in, even extras. Only lower it when `need[c] > 0` before the decrement, or duplicates get counted twice.

## Check yourself

```quiz
s = "a", t = "aa". What is the answer?
+ "" (no window has two a's)
- "a"
- "aa"
> t needs two a's, but s has only one. missing never reaches 0.
```

```quiz
In the optimal version, where is the shortest window recorded?
+ Inside the shrink loop, while missing == 0, before removing s[left]
- After the shrink loop ends
- Every time right moves
> While missing == 0 the window is good. Once the loop ends, it has just stopped being good.
```
