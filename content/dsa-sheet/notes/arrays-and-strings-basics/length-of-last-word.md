## The problem

*LeetCode 58.* Given a string of words and spaces, return the length of the **last word**. There may be spaces at the end.

> [!EXAMPLE]
> "Hello World" → 5
>
> "␣␣fly me␣␣␣to␣␣␣the moon␣␣" → 4
>
> "luffy is still joyboy" → 6

## How to think about it

The last word is at the **end**, so start from the **end** and walk left:

1. **Skip** trailing spaces.
2. **Count** letters until you hit a space or the start of the string.

```trace
title: s = "Hi you  " (two trailing spaces)
lang: cpp
int i = s.size() - 1, len = 0;
while (i >= 0 && s[i] == ' ') i--;
while (i >= 0 && s[i] != ' ') {
    len++;
    i--;
}
return len;
===
1 | s=['H','i',' ','y','o','u',' ',' '] i=7@s len=0 | Start at the last character.
2 | | s[7] is a space: skip.
2 | i=6@s | s[6] is a space: skip.
2 | i=5@s | 'u' is a letter. Stop skipping.
4 | len=1 |
5 | i=4@s |
4 | len=2 | 'o'.
5 | i=3@s |
4 | len=3 | 'y'.
5 | i=2@s | s[2] is a space: the word has ended.
7 | out:"3" | The last word "you" has 3 letters.
```

## Code

```code
--- C++
class Solution {
public:
    int lengthOfLastWord(string s) {
        int i = (int)s.size() - 1, len = 0;
        while (i >= 0 && s[i] == ' ') i--;
        while (i >= 0 && s[i] != ' ') {
            len++;
            i--;
        }
        return len;
    }
};
--- Java
class Solution {
    public int lengthOfLastWord(String s) {
        int i = s.length() - 1, len = 0;
        while (i >= 0 && s.charAt(i) == ' ') i--;
        while (i >= 0 && s.charAt(i) != ' ') {
            len++;
            i--;
        }
        return len;
    }
}
--- Python
class Solution:
    def lengthOfLastWord(self, s: str) -> int:
        i, length = len(s) - 1, 0
        while i >= 0 and s[i] == " ":
            i -= 1
        while i >= 0 and s[i] != " ":
            length += 1
            i -= 1
        return length
        # one-liner: return len(s.split()[-1])
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** worst case, but usually only the end is looked at |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> Write `i >= 0 &&` **first** in each condition. If the string is all letters, `i` reaches -1, and `s[-1]` must never be read. `&&` stops at the first false part (short-circuit evaluation).

> [!TIP]
> "Start from the end" is often the simplest answer when the problem is about the **last** something.

## Common mistakes

> [!MISTAKE]
> Splitting on a single space (`s.split(" ")` in Java/Python) gives **empty strings** for repeated spaces, so the "last word" can be `""`. Python's `split()` with no argument handles this; Java needs `s.trim().split("\\s+")`.

## Check yourself

```quiz
What does lengthOfLastWord("a␣") return?
- 0
+ 1
- 2
> Skip the trailing space, then count "a".
```
