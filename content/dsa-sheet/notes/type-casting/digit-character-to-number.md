## The problem

Convert a digit **character** like `'7'` into the **number** 7, and a number like 4 back into the character `'4'`. Then use it to turn the string `"472"` into the number 472.

> [!EXAMPLE]
> `'7'` → 7
>
> 4 → `'4'`
>
> `"472"` → 472

## How to think about it

The digit characters are stored as codes 48 to 57, **in order**:

| char | '0' | '1' | '2' | ... | '9' |
| --- | --- | --- | --- | --- | --- |
| code | 48 | 49 | 50 | ... | 57 |

So subtracting the code of `'0'` gives the digit's value, and adding it back gives the character:

- char → number: `c - '0'`
- number → char: `d + '0'` (then cast to char)

To build a whole number from a string, go left to right: **multiply what you have by 10 and add the next digit**.

```trace
title: "472" to 472
lang: cpp
string s = "472";
int num = 0;
for (char c : s) {
    num = num * 10 + (c - '0');
}
===
1 | s="472" | The text.
2 | num=0 | Start from 0.
3 | c='4' | First character.
4 | num=4 | 0 × 10 + 4 = 4.
3 | c='7' |
4 | num=47 | 4 × 10 + 7 = 47. Shifting left by one place, then adding.
3 | c='2' |
4 | num=472 | 47 × 10 + 2 = 472.
```

## Code

```code
--- C++
#include <iostream>
#include <string>
using namespace std;

int main() {
    char c = '7';
    int d = c - '0';            // 7
    char back = (char)(4 + '0'); // '4'

    string s = "472";
    int num = 0;
    for (char ch : s) num = num * 10 + (ch - '0');

    cout << d << " " << back << " " << num << "\n";   // 7 4 472
    // Built-ins: stoi(s) and to_string(num)
    return 0;
}
--- Java
public class Main {
    public static void main(String[] args) {
        char c = '7';
        int d = c - '0';              // 7
        char back = (char) (4 + '0'); // '4'

        String s = "472";
        int num = 0;
        for (char ch : s.toCharArray()) num = num * 10 + (ch - '0');

        System.out.println(d + " " + back + " " + num);
        // Built-ins: Integer.parseInt(s), Character.getNumericValue(c)
    }
}
--- Python
c = "7"
d = ord(c) - ord("0")      # 7   (or int(c))
back = chr(4 + ord("0"))   # '4' (or str(4))

s = "472"
num = 0
for ch in s:
    num = num * 10 + (ord(ch) - ord("0"))
print(d, back, num)        # 7 4 472
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** per character, O(L) for a string of length L |
| Space | **O(1)** |

## Important points

> [!INTERVIEW]
> The `num = num * 10 + digit` loop is exactly how **"String to Integer (atoi)"** (LeetCode 8) and **"Add Strings"** (LeetCode 415) work. Interviewers often forbid `stoi`/`parseInt`, so know the manual way.

> [!WARNING]
> For long strings, `num` overflows an int. Use `long long`, or check against `INT_MAX` before each step.

## Common mistakes

> [!MISTAKE]
> Forgetting the cast: `cout << 4 + '0';` prints 52, the code, because the result is an int. Cast to char to print '4'.

## Check yourself

```quiz
What does `num = num * 10 + (c - '0')` do for num = 38 and c = '5'?
- 43
+ 385
- 3810
> 38 × 10 = 380, plus 5 = 385. The new digit is added on the right.
```
