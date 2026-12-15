## The problem

Return the **largest number of vowels** (a, e, i, o, u) in any substring of `s` with length exactly `k`.

> [!EXAMPLE]
> **Input:** s = "abciiidef", k = 3
>
> **Output:** 3 ("iii")

## How to think about it

This is a fixed window again, but the summary is a **count of vowels** instead of a sum.

1. Count the vowels in the first k characters.
2. Slide: if the character coming in (`s[i]`) is a vowel, add 1; if the character going out (`s[i − k]`) is a vowel, subtract 1.
3. Keep the largest count. You can stop early if it reaches k: no window can do better.

## Dry run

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

## Code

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

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Two vowel checks per step. |
| Space | **O(1)** | A count and a best. |

## Important points

> [!TIP]
> In C++ a `bool` turns into 0 or 1 in arithmetic, and in Python `True` / `False` act as 1 / 0. That's why `isVowel(in) − isVowel(out)` works as a one-line update.

## Common mistakes

> [!MISTAKE]
> Recounting the vowels of every window with an inner loop. That's O(n·k), and with n and k up to 10⁵ it times out.

## Check yourself

```quiz
The window "bci" slides to "cii". What changes in the count?
+ +1: i comes in, b (not a vowel) goes out
- 0
- +2
> Only the two ends matter: one vowel in, no vowel out.
```
