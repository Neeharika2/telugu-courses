## The problem

Read a letter and say whether it is a **vowel** (a, e, i, o, u) or a **consonant**. Accept upper and lower case.

> [!EXAMPLE]
> `e` → Vowel
>
> `K` → Consonant
>
> `U` → Vowel

## How to think about it

1. Make the letter **lowercase** first, so you only check 5 letters instead of 10.
2. A vowel is **any one** of five values, so join the checks with **OR** (`||`).
3. Optionally check that it is a letter at all.

```flow
title: Vowel or consonant
if: !isalpha(c) => Not a letter
if: c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u' => Vowel
else: Consonant
run: c = 'e' => 2
run: c = 'k' => else
run: c = '7' => 1
```

## Code

```code
--- C++
#include <iostream>
#include <cctype>
using namespace std;

int main() {
    char c;
    cin >> c;
    c = tolower(c);
    if (!isalpha(c)) cout << "Not a letter";
    else if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') cout << "Vowel";
    else cout << "Consonant";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        char c = Character.toLowerCase(new Scanner(System.in).next().charAt(0));
        if (!Character.isLetter(c)) System.out.println("Not a letter");
        else if ("aeiou".indexOf(c) != -1) System.out.println("Vowel");
        else System.out.println("Consonant");
    }
}
--- Python
c = input()[0].lower()
if not c.isalpha():
    print("Not a letter")
elif c in "aeiou":
    print("Vowel")
else:
    print("Consonant")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> Checking membership in a short string (`"aeiou".indexOf(c)` in Java, `c in "aeiou"` in Python) is shorter than five `||` comparisons and just as fast for 5 items. In C++ you can use a `switch` with five cases falling through (see the Switch topic).

> [!INTERVIEW]
> Vowel checks come up in string problems such as "Reverse Vowels of a String" (LeetCode 345) and "Count Vowel Substrings".

## Common mistakes

> [!MISTAKE]
> Writing `if (c == 'a' || 'e' || 'i' ...)`. The bare `'e'` is non-zero, so it is always true. Each comparison needs `c ==`.

## Check yourself

```quiz
Why is `if (c == 'a' || 'e')` always true in C++?
+ 'e' alone is a non-zero number, which counts as true
- Because 'a' equals 'e'
- It is not; it works correctly
> The right side is just 'e' (101), not c == 'e'. Any non-zero value is true.
```
