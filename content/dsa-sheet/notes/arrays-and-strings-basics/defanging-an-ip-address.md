## The problem

*LeetCode 1108.* Given a valid IPv4 address, return a "defanged" version: every `.` replaced with `[.]`.

> [!EXAMPLE]
> **Input:** "1.1.1.1"
>
> **Output:** "1[.]1[.]1[.]1"

## How to think about it

Build a **new** string character by character: copy each character, but when it's a `.`, add `[.]` instead.

```trace
title: "10.0.1"
lang: cpp
string ans = "";
for (char c : address) {
    if (c == '.') ans += "[.]";
    else ans += c;
}
===
1 | ans="" |
2 | c='1' |
4 | ans="1" |
2 | c='0' |
4 | ans="10" |
2 | c='.' |
3 | ans="10[.]" | A dot becomes three characters.
2 | c='0' |
4 | ans="10[.]0" |
2 | c='.' |
3 | ans="10[.]0[.]" |
2 | c='1' |
4 | ans="10[.]0[.]1" |
```

## Code

```code
--- C++
class Solution {
public:
    string defangIPaddr(string address) {
        string ans;
        for (char c : address) {
            if (c == '.') ans += "[.]";
            else          ans += c;
        }
        return ans;
    }
};
--- Java
class Solution {
    public String defangIPaddr(String address) {
        StringBuilder sb = new StringBuilder();
        for (char c : address.toCharArray()) {
            if (c == '.') sb.append("[.]");
            else          sb.append(c);
        }
        return sb.toString();
    }
}
--- Python
class Solution:
    def defangIPaddr(self, address: str) -> str:
        parts = []
        for c in address:
            parts.append("[.]" if c == "." else c)
        return "".join(parts)
        # one-liner: return address.replace(".", "[.]")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(n)** for the new string |

## Important points

> [!IMPORTANT]
> In **Java**, build strings with `StringBuilder`, not `ans = ans + c` in a loop. Strings are immutable, so `+` copies the whole string every time: O(n²) for the loop.

> [!NOTE]
> The built-in `replace` is perfectly fine in practice. Writing the loop yourself is the point here: the same "build a new string" pattern solves many string problems that have no built-in.

## Common mistakes

> [!MISTAKE]
> In Java, `String.replaceAll(".", "[.]")` replaces **every character**: `replaceAll` uses a regular expression, where `.` means "any character". Use `replace` (no regex) instead.

## Check yourself

```quiz
How long is the defanged version of "255.100.50.0" (12 characters, 3 dots)?
- 12
- 15
+ 18
> Each dot (1 character) becomes 3 characters: 12 + 3 × 2 = 18.
```
