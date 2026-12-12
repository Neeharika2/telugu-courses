## Why types matter

Every variable has a **type**. The type decides two things:

1. **What kind of value fits in the box**: a whole number, a decimal, a letter, true/false, or text.
2. **How big the box is**, and so how large a value it can hold.

```boxes
title: The five basic types
count = 42 : int : whole number, 4 bytes
price = 99.75 : double : decimal, 8 bytes
grade = 'B' : char : one character
passed = true : bool : true or false
name = "Ravi" : string : text
```

## The types at a glance

| Type | Holds | Size | Example |
| --- | --- | --- | --- |
| `int` | whole numbers, about ±2.1 billion | 4 bytes | `int marks = 87;` |
| `long long` (C++) / `long` (Java) | whole numbers up to about ±9.2 × 10¹⁸ | 8 bytes | `long long big = 5000000000LL;` |
| `double` | decimals, ~15 correct digits | 8 bytes | `double pi = 3.14159;` |
| `float` | decimals, ~7 correct digits | 4 bytes | `float f = 2.5f;` |
| `char` | one character | 1 byte (C++), 2 (Java) | `char c = 'A';` |
| `bool` / `boolean` | `true` or `false` | 1 byte | `bool ok = true;` |
| `string` / `String` | text | varies | `string s = "hi";` |

> [!TIP]
> In DSA you mostly need just four: **int** for counts and indexes, **long long** when numbers get big, **double** for averages, and **string** for text. Prefer `double` over `float`; it is more precise and just as fast.

## Integer range and overflow

An `int` has 32 bits, so it can only hold values from **−2,147,483,648 to 2,147,483,647** (about ±2.1 × 10⁹). Go past the top and the value **wraps around** to a negative number. This is called **overflow**, and the program does not warn you.

```trace
title: Overflow: going past the top of int
lang: cpp
int a = 2147483647;
a = a + 1;
long long b = 2147483647;
b = b + 1;
===
1 | a=2147483647 | The largest value an int can hold.
2 | a=-2147483648 | One more does not fit, so it wraps around to the smallest int.
3 | b=2147483647 | Same value, in a long long (8 bytes).
4 | b=2147483648 | A long long has room, so the answer is correct.
```

> [!IMPORTANT]
> **Rule of thumb:** if a value can go above **10⁹** (sums of big arrays, products, factorials, counts of pairs), use `long long` in C++ or `long` in Java. Python integers never overflow.

## char is a small number

A `char` is stored as a number, its **ASCII code**. `'A'` is 65, `'a'` is 97, and `'0'` is 48. That is why you can do maths with characters:

| Expression | Value | Why |
| --- | --- | --- |
| `'A' + 1` | 66, which is `'B'` | the next code |
| `'7' - '0'` | 7 | turns a digit character into a number |
| `'a' - 'A'` | 32 | the gap between lower and upper case |

This trick shows up all the time in string problems.

## Code

```code
--- C++
#include <iostream>
#include <string>
using namespace std;

int main() {
    int marks = 87;
    long long population = 1400000000LL * 2;   // needs long long
    double average = 82.5;
    char grade = 'A';
    bool passed = true;
    string name = "Ravi";

    cout << name << " " << marks << " " << grade << " " << passed << endl;
    cout << population << " " << average << endl;
    cout << (int)grade << endl;                 // 65
    return 0;
}
--- Java
public class Main {
    public static void main(String[] args) {
        int marks = 87;
        long population = 1400000000L * 2;      // needs long
        double average = 82.5;
        char grade = 'A';
        boolean passed = true;
        String name = "Ravi";

        System.out.println(name + " " + marks + " " + grade + " " + passed);
        System.out.println(population + " " + average);
        System.out.println((int) grade);         // 65
    }
}
--- Python
marks = 87
population = 1400000000 * 2   # Python ints have no limit
average = 82.5
grade = "A"                   # a 1-letter string
passed = True
name = "Ravi"

print(name, marks, grade, passed)
print(population, average)
print(ord(grade))             # 65
```

## Common mistakes

> [!MISTAKE]
> **`long long x = a * b;` with int a and b still overflows.** The multiplication happens in `int` first, and only the (already wrong) result is stored. Write `(long long)a * b`.

> [!MISTAKE]
> **Single vs double quotes.** In C++ and Java, `'A'` is a char and `"A"` is a string. They are different types.

> [!MISTAKE]
> **Comparing decimals with `==`.** `0.1 + 0.2 == 0.3` is false. Compare with a small tolerance instead.

## Quick check

```quiz
Which type should hold the sum of 10⁵ numbers, each up to 10⁹?
- int
+ long long (C++) / long (Java)
- char
- float
> The sum can reach 10¹⁴, far above the int limit of about 2.1 × 10⁹. long long holds up to about 9.2 × 10¹⁸.
```

```quiz
What is the value of `'5' - '0'`?
- '5'
+ 5
- 53
- 48
> '5' is 53 and '0' is 48 in ASCII. 53 - 48 = 5.
```
