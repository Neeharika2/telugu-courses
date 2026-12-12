## The problem

Print the letters **a to z** using a loop, without typing them out.

> [!EXAMPLE]
> **Output:** a b c d e f g h i j k l m n o p q r s t u v w x y z

## How to think about it

A `char` is a small number underneath (its ASCII code). `'a'` is 97, `'b'` is 98, ... `'z'` is 122, and they are **in order**. So you can loop over characters just like over numbers.

```boxes
title: Letters are numbers in order
'a' = 97 : char
'b' = 98 : char
'c' = 99 : char
'z' = 122 : char : 'a' + 25
```

```loop
title: From 'a' to 'z'
kind: for
init: char c = 'a'
cond: c <= 'z'
body: cout << c << " ";
update: c++
var: c
values: 'a' 'b' 'c' 'd' 'e' 'f' 'g' 'h' 'i' 'j' 'k' 'l' 'm' 'n' 'o' 'p' 'q' 'r' 's' 't' 'u' 'v' 'w' 'x' 'y' 'z' '{'
out: {c}_
```

The update `c++` moves to the next code. After `'z'` (122) comes `'{'` (123), which fails `c <= 'z'`.

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    for (char c = 'a'; c <= 'z'; c++) {
        cout << c << " ";
    }
    return 0;
}
--- Java
public class Main {
    public static void main(String[] args) {
        for (char c = 'a'; c <= 'z'; c++) {
            System.out.print(c + " ");
        }
    }
}
--- Python
for code in range(ord('a'), ord('z') + 1):
    print(chr(code), end=" ")

# or simply:
import string
print(*string.ascii_lowercase)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(26)** = O(1) |
| Space | **O(1)** |

## Important points

> [!TIP]
> `c - 'a'` turns a letter into its position: `'a' - 'a'` = 0, `'d' - 'a'` = 3. This is how many string problems use an `int count[26]` array, one slot per letter.

> [!NOTE]
> Python has no char type, so you switch between letters and codes with `ord()` and `chr()`.

## Common mistakes

> [!MISTAKE]
> In Java, `System.out.print(c + 1)` prints a **number** (98), because `char + int` is an int. Cast back: `(char)(c + 1)`.

## Check yourself

```quiz
What is `'e' - 'a'`?
- 5
+ 4
- 101
> 'e' is 101 and 'a' is 97. 101 − 97 = 4: e is at position 4 counting from 0.
```
