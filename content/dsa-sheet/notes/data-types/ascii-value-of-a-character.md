## The problem

Read a character and print its **ASCII value**. Then use the same idea to turn a digit character like `'7'` into the number 7.

> [!EXAMPLE]
> **Input:** `A`
>
> **Output:** 65
>
> **And:** `'7' - '0'` = 7

## How to think about it

Computers only store numbers. A `char` is really a small number, its **code**, and the screen shows the letter for that code. Some codes worth knowing:

| Character | Code | Pattern |
| --- | --- | --- |
| `'0'` … `'9'` | 48 … 57 | digits are in order |
| `'A'` … `'Z'` | 65 … 90 | capitals are in order |
| `'a'` … `'z'` | 97 … 122 | small letters are in order |

You do **not** need to memorise the numbers. What matters is that each group is **in order**, so subtraction gives a position:

- `c - '0'` is the digit's value (0–9).
- `c - 'a'` is the letter's position (0–25). That is how you index a count array of 26 letters.

## Dry run

```trace
title: Character codes
lang: cpp
char c = 'A';
int code = c;
char d = '7';
int digit = d - '0';
char next = c + 1;
===
1 | c='A' | A char box holding 'A' (stored as 65).
2 | code=65 | Putting a char into an int box shows its code.
3 | d='7' | The character 7, whose code is 55. Not the number 7!
4 | digit=7 | 55 - 48 = 7. Now it is a real number you can add.
5 | next='B' | 65 + 1 = 66, which is 'B'.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    char c;
    cin >> c;
    cout << "ASCII of " << c << " = " << (int)c << endl;

    char d = '7';
    int digit = d - '0';        // 7
    cout << digit + 1 << endl;  // 8 (real maths)
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        char c = sc.next().charAt(0);
        System.out.println("ASCII of " + c + " = " + (int) c);

        char d = '7';
        int digit = d - '0';          // 7
        System.out.println(digit + 1); // 8
    }
}
--- Python
c = input()[0]
print("ASCII of", c, "=", ord(c))   # ord: char -> code

d = "7"
digit = ord(d) - ord("0")           # 7  (or simply int(d))
print(digit + 1)                    # 8
print(chr(66))                      # chr: code -> char, prints B
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> `c - '0'` (digit value) and `c - 'a'` (letter index 0–25) are used in **hundreds** of string problems: counting letters, anagrams, parsing numbers from strings. Learn them now.

> [!TIP]
> To change case: `c - 'a' + 'A'` turns a small letter into a capital, and `c - 'A' + 'a'` does the opposite. The gap between them is always 32.

## Common mistakes

> [!MISTAKE]
> Writing `int digit = '7';`. That stores 55, the code, not 7. Always subtract `'0'`.

> [!MISTAKE]
> In Python, `'7' - '0'` is an error: strings cannot be subtracted. Use `ord()` or `int()`.

## Check yourself

```quiz
`s` is a string of small letters. Which index in an array of 26 counts the letter `s[i]`?
- s[i]
+ s[i] - 'a'
- s[i] - '0'
- s[i] + 'a'
> 'a' - 'a' = 0, 'b' - 'a' = 1, ... 'z' - 'a' = 25. Perfect indexes for an array of size 26.
```
