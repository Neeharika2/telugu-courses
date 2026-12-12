## The problem

Read one character and say whether it is an **uppercase letter**, a **lowercase letter**, a **digit**, or a **special symbol**.

> [!EXAMPLE]
> **Input:** `g` → lowercase
>
> **Input:** `7` → digit
>
> **Input:** `#` → special symbol

## How to think about it

Characters are stored as codes, and each group sits in a **continuous range**:

| Group | Range check |
| --- | --- |
| Uppercase | `c >= 'A' && c <= 'Z'` |
| Lowercase | `c >= 'a' && c <= 'z'` |
| Digit | `c >= '0' && c <= '9'` |
| Anything else | special symbol |

So the answer is an **if / else-if chain** of range checks, with `else` catching everything left over.

## Dry run

```flow
title: What kind of character is it?
if: c >= 'A' && c <= 'Z' => Uppercase
if: c >= 'a' && c <= 'z' => Lowercase
if: c >= '0' && c <= '9' => Digit
else: Special symbol
run: c = 'R' => 1
run: c = 'g' => 2
run: c = '7' => 3
run: c = '#' => else
```

Use the buttons to try each input. Notice that the checks stop at the **first** true condition.

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    char c;
    cin >> c;

    if (c >= 'A' && c <= 'Z')      cout << "Uppercase";
    else if (c >= 'a' && c <= 'z') cout << "Lowercase";
    else if (c >= '0' && c <= '9') cout << "Digit";
    else                           cout << "Special symbol";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        char c = new Scanner(System.in).next().charAt(0);

        if (c >= 'A' && c <= 'Z')      System.out.println("Uppercase");
        else if (c >= 'a' && c <= 'z') System.out.println("Lowercase");
        else if (c >= '0' && c <= '9') System.out.println("Digit");
        else                           System.out.println("Special symbol");
    }
}
--- Python
c = input()[0]

if "A" <= c <= "Z":
    print("Uppercase")
elif "a" <= c <= "z":
    print("Lowercase")
elif "0" <= c <= "9":
    print("Digit")
else:
    print("Special symbol")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> Each language has ready-made helpers: `isupper`, `islower`, `isdigit`, `isalpha`, `isalnum` in C++ (`<cctype>`); `Character.isUpperCase`, `isDigit`, `isLetterOrDigit` in Java; `c.isupper()`, `c.isdigit()` in Python. Use them in real code, but know the range check behind them.

> [!INTERVIEW]
> "Valid Palindrome" (LeetCode 125) needs exactly this: skip anything that is not a letter or digit, and compare letters ignoring case.

## Common mistakes

> [!MISTAKE]
> Using `||` instead of `&&`: `c >= 'A' || c <= 'Z'` is true for **every** character. A range check needs both ends to be true.

> [!MISTAKE]
> Comparing with numbers like `c >= 65`. It works, but `c >= 'A'` says what you mean and is easier to check.

## Check yourself

```quiz
Which condition is true only for digits?
- c >= '0' || c <= '9'
+ c >= '0' && c <= '9'
- c >= 0 && c <= 9
> Both ends of the range must hold, so use &&. And compare with the characters '0' and '9', not the numbers 0 and 9.
```
