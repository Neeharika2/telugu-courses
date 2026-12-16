## The problem

Return the **largest number of vowels** (a, e, i, o, u) in any substring of `s` with length exactly `k`.

> [!EXAMPLE]
> **Input:** s = "abciiidef", k = 3
>
> **Output:** 3 ("iii")

## 1. Brute force: count the vowels in every window

**Idea.** Look at each window of length k and count its vowels with a loop. Keep the largest count.

1. For every start `i` from 0 to `n − k`:
2. Count the vowels in `s[i..i + k − 1]`.
3. Keep the largest count.

**On the example** (s = "abciiidef", k = 3):

| Window | Vowels |
| --- | --- |
| abc | 1 |
| bci | 1 |
| cii | 2 |
| iii | **3** |
| iid | 2 |
| ide | 2 |
| def | 1 |

```code
--- C++
bool isVowel(char c) {
    return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u';
}

int maxVowels(string s, int k) {
    int n = s.size(), best = 0;
    for (int i = 0; i + k <= n; i++) {
        int count = 0;
        for (int j = i; j < i + k; j++)
            if (isVowel(s[j])) count++;
        best = max(best, count);
    }
    return best;
}
--- Java
static boolean isVowel(char c) {
    return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u';
}

static int maxVowels(String s, int k) {
    int n = s.length(), best = 0;
    for (int i = 0; i + k <= n; i++) {
        int count = 0;
        for (int j = i; j < i + k; j++)
            if (isVowel(s.charAt(j))) count++;
        best = Math.max(best, count);
    }
    return best;
}
--- Python
def max_vowels(s: str, k: int) -> int:
    vowels = set("aeiou")
    best = 0
    for i in range(len(s) - k + 1):
        count = 0
        for j in range(i, i + k):
            if s[j] in vowels:
                count += 1
        best = max(best, count)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n · k)** | About n windows, k checks each. |
| Space | **O(1)** | A count and a best. |

**What slows it down:** neighbouring windows share k − 1 characters, and they're all checked again.

## 2. Better: prefix counts of vowels

**Idea.** Same trick as prefix sums: `pre[i]` = number of vowels in the first `i` characters. Then the vowels in a window are one subtraction: `pre[i + k] − pre[i]`.

1. Build `pre` (length n + 1): `pre[i + 1] = pre[i] + (1 if s[i] is a vowel else 0)`.
2. For each start `i`, the window's count is `pre[i + k] − pre[i]`.
3. Keep the largest.

**On the example:** pre = [0, 1, 1, 1, 2, 3, 4, 4, 5, 5].

- i = 0 ("abc"): pre[3] − pre[0] = 1 − 0 = 1
- i = 2 ("cii"): pre[5] − pre[2] = 3 − 1 = 2
- i = 3 ("iii"): pre[6] − pre[3] = 4 − 1 = **3**

```code
--- C++
bool isVowel(char c) {
    return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u';
}

int maxVowels(string s, int k) {
    int n = s.size();
    vector<int> pre(n + 1, 0);
    for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + isVowel(s[i]);
    int best = 0;
    for (int i = 0; i + k <= n; i++) best = max(best, pre[i + k] - pre[i]);
    return best;
}
--- Java
static boolean isVowel(char c) {
    return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u';
}

static int maxVowels(String s, int k) {
    int n = s.length();
    int[] pre = new int[n + 1];
    for (int i = 0; i < n; i++)
        pre[i + 1] = pre[i] + (isVowel(s.charAt(i)) ? 1 : 0);
    int best = 0;
    for (int i = 0; i + k <= n; i++)
        best = Math.max(best, pre[i + k] - pre[i]);
    return best;
}
--- Python
def max_vowels(s: str, k: int) -> int:
    vowels = set("aeiou")
    n = len(s)
    pre = [0] * (n + 1)
    for i in range(n):
        pre[i + 1] = pre[i] + (s[i] in vowels)
    return max(pre[i + k] - pre[i] for i in range(n - k + 1))
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass to build, one to check. |
| Space | **O(n)** | The prefix array. |

**What slows it down:** the time is fine, but the array isn't needed: a sliding window keeps the count in one variable.

## 3. Optimal: a fixed-size sliding window

**Idea.** The same fixed window as Maximum Average Subarray, but the running value is a **vowel count** instead of a sum.

1. Count the vowels in the first k characters.
2. Slide right one step at a time:
   - the character coming in, `s[i]`: if it's a vowel, **+1**;
   - the character going out, `s[i − k]`: if it's a vowel, **−1**.
3. Keep the largest count. (You may stop early once it equals k: no window can do better.)

### Dry run

```trace
title: s = "abciiidef", k = 3
lang: cpp
int count = 0;
for (int i = 0; i < k; i++) count += isVowel(s[i]);
int best = count;
for (int i = k; i < n; i++) {
    count += isVowel(s[i]) - isVowel(s[i - k]);
    best = max(best, count);
}
return best;
===
1 | s=["a","b","c","i","i","i","d","e","f"] k=3 count=0 |
2 | count=1 | "abc" has one vowel (a).
3 | best=1 |
4 | i=3@s | i comes in (+1), a goes out (−1).
5 | count=1 | "bci".
4 | i=4@s | i comes in, b goes out.
5 | count=2 | "cii".
6 | best=2 |
4 | i=5@s | i comes in, c goes out.
5 | count=3 | "iii".
6 | best=3 | Every character is a vowel: the best possible.
4 | i=6@s | d comes in (+0), i goes out (−1).
5 | count=2 | "iid".
4 | i=7@s | e comes in, i goes out.
5 | count=2 | "ide".
4 | i=8@s | f comes in, i goes out.
5 | count=1 | "def".
8 | -i | Return 3.
```

```code
--- C++
bool isVowel(char c) {
    return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u';
}

int maxVowels(string s, int k) {
    int count = 0;
    for (int i = 0; i < k; i++) count += isVowel(s[i]);
    int best = count;
    for (int i = k; i < (int)s.size(); i++) {
        count += isVowel(s[i]) - isVowel(s[i - k]);
        best = max(best, count);
    }
    return best;
}
--- Java
static boolean isVowel(char c) {
    return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u';
}

static int maxVowels(String s, int k) {
    int count = 0;
    for (int i = 0; i < k; i++) if (isVowel(s.charAt(i))) count++;
    int best = count;
    for (int i = k; i < s.length(); i++) {
        if (isVowel(s.charAt(i))) count++;
        if (isVowel(s.charAt(i - k))) count--;
        best = Math.max(best, count);
    }
    return best;
}
--- Python
def max_vowels(s: str, k: int) -> int:
    vowels = set("aeiou")
    count = sum(1 for c in s[:k] if c in vowels)
    best = count
    for i in range(k, len(s)):
        count += (s[i] in vowels) - (s[i - k] in vowels)
        best = max(best, count)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Two vowel checks per step. |
| Space | **O(1)** | A count and a best. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Count every window | O(n · k) | O(1) | To state the idea. |
| Prefix counts | O(n) | O(n) | When many different windows will be asked about. |
| **Sliding window** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!TIP]
> In C++ a `bool` turns into 0 or 1 in arithmetic, and in Python `True` / `False` act as 1 / 0. That's why `isVowel(in) − isVowel(out)` works as a one-line update.

## Common mistakes

> [!MISTAKE]
> Removing the wrong character. When `s[i]` comes in, the window becomes `s[i − k + 1..i]`, so the one that leaves is `s[i − k]`, not `s[i − k + 1]`.

## Check yourself

```quiz
The window "bci" slides to "cii". What changes in the count?
+ +1: i comes in, b (not a vowel) goes out
- 0
- +2
> Only the two ends matter: one vowel in, no vowel out.
```
