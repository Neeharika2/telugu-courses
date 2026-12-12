## The problem

*LeetCode 709.* Given a string `s`, return it with every **uppercase letter changed to lowercase**. Do it without the built-in `tolower`/`toLowerCase`.

> [!EXAMPLE]
> **Input:** s = "Hello World!"
>
> **Output:** "hello world!"

## How to think about it

Capitals `'A'..'Z'` have codes 65–90, and small letters `'a'..'z'` have 97–122. Each small letter is exactly **32 more** than its capital (`'a' - 'A' = 32`).

So for each character:

1. If it is a capital (`c >= 'A' && c <= 'Z'`), add 32 (or `'a' - 'A'`).
2. Otherwise (small letters, digits, spaces, symbols) leave it alone.

```flow
title: One character at a time
if: c >= 'A' && c <= 'Z' => c + 32 (make it small)
else: keep c as it is
run: c = 'H' => 1
run: c = 'e' => else
run: c = '!' => else
```

## Dry run

```trace
title: s = "Hi!"
lang: cpp
string s = "Hi!";
for (int i = 0; i < s.size(); i++) {
    if (s[i] >= 'A' && s[i] <= 'Z')
        s[i] = s[i] + 32;
}
===
1 | s=['H','i','!'] | Look at the string as an array of characters.
2 | i=0@s | i points at 'H'.
3 | | 'H' (72) is between 65 and 90: a capital.
4 | s[0]='h' | 72 + 32 = 104, which is 'h'.
2 | i=1@s |
3 | | 'i' is not a capital. Nothing to do.
2 | i=2@s |
3 | | '!' is not a capital either.
5 | -i | Done: "hi!".
```

## Code

```code
--- C++
class Solution {
public:
    string toLowerCase(string s) {
        for (char &c : s) {                 // & so we change the real character
            if (c >= 'A' && c <= 'Z') c = c - 'A' + 'a';
        }
        return s;
    }
};
--- Java
class Solution {
    public String toLowerCase(String s) {
        char[] chars = s.toCharArray();     // Strings cannot be changed in Java
        for (int i = 0; i < chars.length; i++) {
            if (chars[i] >= 'A' && chars[i] <= 'Z') chars[i] = (char) (chars[i] + 32);
        }
        return new String(chars);
    }
}
--- Python
class Solution:
    def toLowerCase(self, s: str) -> str:
        out = []
        for c in s:
            if "A" <= c <= "Z":
                c = chr(ord(c) + 32)
            out.append(c)
        return "".join(out)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)**, one look at each character |
| Space | **O(1)** extra in C++; O(n) in Java and Python because strings cannot be changed in place |

## Important points

> [!IMPORTANT]
> **Java and Python strings are immutable** (cannot be changed). You build a new one, from a `char[]` in Java or a list in Python. C++ `string` can be changed in place.

> [!TIP]
> `c - 'A' + 'a'` says what it means more clearly than `c + 32`. Both work.

## Common mistakes

> [!MISTAKE]
> In C++, writing `for (char c : s)` without `&`. You change a **copy**, and s stays the same.

> [!MISTAKE]
> Adding 32 to every character. `'!' + 32` is `'A'`, which is wrong. Check the range first.

## Check yourself

```quiz
What is `'G' - 'A' + 'a'`?
+ 'g'
- 'G'
- 'h'
> 'G' is 6 places after 'A', so adding that to 'a' gives 'g'.
```
