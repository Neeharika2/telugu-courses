## The problem

A phrase is a **palindrome** if, after turning uppercase letters into lowercase and **removing everything that isn't a letter or a digit**, it reads the same forwards and backwards. Return whether `s` is one.

> [!EXAMPLE]
> **Input:** s = "A man, a plan, a canal: Panama"
>
> **Output:** true ("amanaplanacanalpanama")
>
> **Input:** s = "race a car"
>
> **Output:** false ("raceacar")

## 1. Brute force: clean a copy, then compare with its reverse

**Idea.** Do exactly what the definition says: build a new string with only the letters and digits, lowercased, and check that it equals its reverse.

1. Walk `s`. Keep each letter or digit, lowercased, in a new string `clean`.
2. Reverse `clean`.
3. Return whether the two are equal.

```code
--- C++
bool isPalindrome(string s) {
    string clean;
    for (char c : s)
        if (isalnum((unsigned char)c))
            clean += (char)tolower((unsigned char)c);
    string reversed(clean.rbegin(), clean.rend());
    return clean == reversed;
}
--- Java
static boolean isPalindrome(String s) {
    StringBuilder clean = new StringBuilder();
    for (char c : s.toCharArray())
        if (Character.isLetterOrDigit(c))
            clean.append(Character.toLowerCase(c));
    String forward = clean.toString();
    return forward.equals(clean.reverse().toString());
}
--- Python
def is_palindrome(s: str) -> bool:
    clean = [c.lower() for c in s if c.isalnum()]
    return clean == clean[::-1]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass to clean, one to reverse and compare. |
| Space | **O(n)** | The cleaned copy and its reverse. |

**What slows it down:** the time is already fine, but it builds two extra strings. The interviewer's follow-up is "can you do it **without the copy**?"

## 2. Optimal: two pointers that skip what doesn't count

**Idea.** Compare the string from both ends directly, skipping characters that aren't letters or digits:

1. `l` starts at the first character, `r` at the last.
2. If `s[l]` isn't a letter or digit, skip it: `l++`. Same for `s[r]`: `r--`.
3. Otherwise compare them **ignoring case**. Different → not a palindrome.
4. Same → move both inwards.
5. When `l` and `r` meet or cross, every pair matched: it's a palindrome.

### Dry run

```trace
title: s = "Ab,c:bA"
lang: cpp
int l = 0, r = n - 1;
while (l < r) {
    if (!isalnum(s[l])) { l++; continue; }
    if (!isalnum(s[r])) { r--; continue; }
    if (tolower(s[l]) != tolower(s[r])) return false;
    l++;
    r--;
}
return true;
===
1 | s=['A','b',',','c',':','b','A'] l=0@s r=6@s | Cleaned, this is "abcba".
2 | | l < r.
5 | | 'A' and 'A' match.
6 | l=1@s |
7 | r=5@s |
5 | | 'b' and 'b' match.
6 | l=2@s |
7 | r=4@s |
3 | l=3@s | ',' isn't a letter or digit: skip it.
4 | r=3@s | ':' isn't either: skip it.
2 | | l == r: the middle character needs no partner.
9 | | Every pair matched. Return true.
```

```code
--- C++
bool isPalindrome(string s) {
    int l = 0, r = (int)s.size() - 1;
    while (l < r) {
        if (!isalnum((unsigned char)s[l])) { l++; continue; }
        if (!isalnum((unsigned char)s[r])) { r--; continue; }
        if (tolower((unsigned char)s[l]) != tolower((unsigned char)s[r]))
            return false;
        l++;
        r--;
    }
    return true;
}
--- Java
static boolean isPalindrome(String s) {
    int l = 0, r = s.length() - 1;
    while (l < r) {
        char a = s.charAt(l), b = s.charAt(r);
        if (!Character.isLetterOrDigit(a)) { l++; continue; }
        if (!Character.isLetterOrDigit(b)) { r--; continue; }
        if (Character.toLowerCase(a) != Character.toLowerCase(b)) return false;
        l++;
        r--;
    }
    return true;
}
--- Python
def is_palindrome(s: str) -> bool:
    l, r = 0, len(s) - 1
    while l < r:
        if not s[l].isalnum():
            l += 1
        elif not s[r].isalnum():
            r -= 1
        elif s[l].lower() != s[r].lower():
            return False
        else:
            l += 1
            r -= 1
    return True
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Every step moves at least one pointer. |
| Space | **O(1)** | No copy. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Clean copy + reverse | O(n) | O(n) | Quick to write; fine as a first answer. |
| **Two pointers** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!TIP]
> In C++, cast to `unsigned char` before calling `isalnum` / `tolower`. Passing a negative `char` (from a non-ASCII byte) to them is undefined behaviour.

> [!INTERVIEW]
> The follow-up is often **Valid Palindrome II** (LC 680): may you delete **one** character? On the first mismatch, try skipping `s[l]` or skipping `s[r]`, and check whether the rest is a palindrome.

## Common mistakes

> [!MISTAKE]
> Skipping only spaces. Commas, colons and other symbols must be skipped too, and **digits must be kept**: "0P" is not a palindrome.

## Check yourself

```quiz
Is "0P" a valid palindrome?
- true
+ false
> Both are kept (a digit and a letter). Lowercased they are '0' and 'p', which differ.
```
