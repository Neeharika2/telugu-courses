## What operators do

An **operator** takes one or two values and produces a new value. You already know most of them from maths; a few behave differently in code, and those are the ones interviews test.

## Arithmetic operators

| Operator | Meaning | `17 ? 5` gives |
| --- | --- | --- |
| `+` | add | 22 |
| `-` | subtract | 12 |
| `*` | multiply | 85 |
| `/` | divide | **3** (with ints!) |
| `%` | remainder (modulo) | 2 |

> [!IMPORTANT]
> **Integer division drops the decimal part.** In C++ and Java, `17 / 5` is `3`, not 3.4, because both sides are ints. If either side is a decimal (`17.0 / 5`), you get 3.4. In Python, `/` always gives a decimal and `//` is integer division.

The **`%` (modulo)** operator gives the remainder. It is everywhere in DSA:

| Use | Expression |
| --- | --- |
| Is n even? | `n % 2 == 0` |
| Last digit of n | `n % 10` |
| Remove the last digit | `n / 10` |
| Is a divisible by b? | `a % b == 0` |
| Wrap around a circle of size k | `(i + 1) % k` |

```trace
title: Taking a number apart with % and /
lang: cpp
int n = 4729;
int last = n % 10;
n = n / 10;
last = n % 10;
n = n / 10;
===
1 | n=4729 | Start with 4729.
2 | last=9 | 4729 % 10 is the remainder when dividing by 10: the last digit.
3 | n=472 | 4729 / 10 = 472 (the .9 is dropped). The last digit is removed.
4 | last=2 | Do it again: the new last digit.
5 | n=47 | And so on, until n becomes 0.
```

## Relational operators

They compare two values and give **true or false**: `==`, `!=`, `<`, `>`, `<=`, `>=`.

> [!MISTAKE]
> `=` **assigns**, `==` **compares**. `if (x = 5)` in C++ puts 5 into x and is always true. Java refuses to compile it, but C++ allows it silently.

## Logical operators

They combine true/false values.

| Operator | Name | True when |
| --- | --- | --- |
| `&&` (`and` in Python) | AND | both sides are true |
| `\|\|` (`or` in Python) | OR | at least one side is true |
| `!` (`not` in Python) | NOT | the value is false |

**Short-circuit:** `&&` stops as soon as the left side is false, and `||` stops as soon as the left side is true. The right side is then **never run**. This lets you write safe checks like `x != 0 && 10 / x > 1`.

## Increment, decrement and shortcuts

| Write | Means |
| --- | --- |
| `x++` / `++x` | `x = x + 1` |
| `x--` / `--x` | `x = x - 1` |
| `x += 5` | `x = x + 5` |
| `x *= 2` | `x = x * 2` |
| `x %= 7` | `x = x % 7` |

`x++` gives the **old** value and then increases x; `++x` increases first and gives the **new** value. On a line of its own, they do the same thing. Python has no `++`; write `x += 1`.

## Precedence: which runs first

Just like maths, `*`, `/` and `%` run before `+` and `-`. Then comparisons, then `&&`, then `||`.

```
2 + 3 * 4        is  2 + 12  = 14
(2 + 3) * 4      is  5 * 4   = 20
a > 0 || b > 0 && c > 0     is   a > 0 || (b > 0 && c > 0)
```

> [!TIP]
> When in doubt, **add brackets**. They cost nothing and make the meaning clear to the reader and to you.

## Code

```code
--- C++
int a = 17, b = 5;
cout << a / b << " " << a % b << endl;        // 3 2
cout << (double)a / b << endl;                // 3.4
cout << (a > b && b > 0) << endl;             // 1 (true)
--- Java
int a = 17, b = 5;
System.out.println(a / b + " " + a % b);      // 3 2
System.out.println((double) a / b);           // 3.4
System.out.println(a > b && b > 0);           // true
--- Python
a, b = 17, 5
print(a // b, a % b)      # 3 2
print(a / b)              # 3.4
print(a > b and b > 0)    # True
```

## Quick check

```quiz
In C++, what is `9 / 2 * 2`?
+ 8
- 9
- 9.0
> Left to right: 9 / 2 = 4 (integer division), then 4 * 2 = 8.
```

```quiz
What is `25 % 7`?
- 3
+ 4
- 3.57
> 7 goes into 25 three times (21), leaving a remainder of 4.
```
