## The problem

Check whether a string is a **palindrome** (reads the same forwards and backwards) using recursion.

> [!EXAMPLE]
> "racecar" → true
>
> "level" → true
>
> "hello" → false

## How to think about it

A string is a palindrome if:

- its **first and last** characters match, **and**
- the part **in between** is a palindrome.

That "part in between" is the smaller problem. Instead of cutting the string (which copies it), pass two indexes `l` and `r` and move them inwards.

**Base case:** when `l >= r`, zero or one character is left, which is always a palindrome.

```trace
title: isPal("racecar", 0, 6)
lang: cpp
bool isPal(string& s, int l, int r) {
    if (l >= r) return true;
    if (s[l] != s[r]) return false;
    return isPal(s, l + 1, r - 1);
}
===
1 | call:"isPal(0, 6)" s=['r','a','c','e','c','a','r'] l=0@s r=6@s |
3 | | 'r' == 'r'. Check the inside.
1 | call:"isPal(1, 5)" s=['r','a','c','e','c','a','r'] l=1@s r=5@s |
3 | | 'a' == 'a'.
1 | call:"isPal(2, 4)" s=['r','a','c','e','c','a','r'] l=2@s r=4@s |
3 | | 'c' == 'c'.
1 | call:"isPal(3, 3)" s=['r','a','c','e','c','a','r'] l=3@s r=3@s |
2 | | l >= r: only 'e' is left. Base case: true.
4 | ret | true travels back up...
4 | ret |
4 | ret |
4 | ret out:"true" | ...to the first call.
```

If any pair differs, `return false` stops at that level, and `false` travels back up the same way.

## Code

```code
--- C++
#include <iostream>
#include <string>
using namespace std;

bool isPal(const string& s, int l, int r) {
    if (l >= r) return true;
    if (s[l] != s[r]) return false;
    return isPal(s, l + 1, r - 1);
}

int main() {
    string s;
    cin >> s;
    cout << (isPal(s, 0, (int)s.size() - 1) ? "true" : "false") << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    static boolean isPal(String s, int l, int r) {
        if (l >= r) return true;
        if (s.charAt(l) != s.charAt(r)) return false;
        return isPal(s, l + 1, r - 1);
    }

    public static void main(String[] args) {
        String s = new Scanner(System.in).next();
        System.out.println(isPal(s, 0, s.length() - 1));
    }
}
--- Python
def is_pal(s: str, l: int, r: int) -> bool:
    if l >= r:
        return True
    if s[l] != s[r]:
        return False
    return is_pal(s, l + 1, r - 1)

s = input()
print(is_pal(s, 0, len(s) - 1))
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)**: about n/2 calls |
| Space | **O(n)** call stack (the loop version is O(1)) |

## Important points

> [!TIP]
> **Pass indexes, not substrings.** `isPal(s.substr(1, n - 2))` copies the string on every call, making it O(n²). Indexes `l` and `r` keep it O(n). In C++, also pass the string by reference (`const string&`).

> [!NOTE]
> The `l`/`r` moving inwards is the **two-pointer** technique, written recursively. The loop version is the same idea with `while (l < r)`.

> [!INTERVIEW]
> LeetCode 125 "Valid Palindrome" adds a twist: ignore non-letters and case. Skip characters with `isalnum` and compare with `tolower`.

## Common mistakes

> [!MISTAKE]
> Base case `l == r` only: for even-length strings ("abba"), l and r cross (l = 2, r = 1) without ever being equal, and the recursion runs off the ends. Use `l >= r`.

## Check yourself

```quiz
How many calls does isPal make for "abba" (including the first)?
- 2
+ 3
- 4
> (0,3): a = a. (1,2): b = b. (2,1): l ≥ r, base case. Three calls.
```
