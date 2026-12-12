## What is type casting?

**Type casting** (or type conversion) means turning a value of one type into another: an `int` into a `double`, a `double` into an `int`, a `char` into its code, a string into a number.

There are two kinds:

| Kind | Who does it | Example |
| --- | --- | --- |
| **Implicit** (automatic) | the compiler, when it is safe | `double d = 5;` → 5.0 |
| **Explicit** (a cast) | you, by writing the type | `int n = (int)3.99;` → 3 |

## Implicit conversion: the small type is widened

When an expression mixes types, the smaller type is **promoted** to the bigger one, so nothing is lost:

```
char  →  int  →  long long  →  float  →  double
```

```trace
title: Mixed types are widened
lang: cpp
int a = 7;
double b = 2;
double c = a / b;
int d = a / 2;
===
1 | a=7 | An int.
2 | b=2.0 | The int 2 is widened to 2.0 automatically when stored in a double.
3 | c=3.5 | int / double: a is widened to 7.0 first, so this is decimal division.
4 | d=3 | int / int stays integer division. No widening happens.
```

## Explicit casts: you ask for it

Going the other way (double → int) can **lose information**, so you must ask for it. Casting a double to int **cuts off** the decimal part (it does not round).

```code
--- C++
double price = 99.99;
int rupees = (int)price;            // 99  (cut, not rounded)
double avg = (double)7 / 2;         // 3.5
char c = (char)66;                  // 'B'
int code = (int)'a';                // 97
--- Java
double price = 99.99;
int rupees = (int) price;           // 99
double avg = (double) 7 / 2;        // 3.5
char c = (char) 66;                 // 'B'
int code = (int) 'a';               // 97
--- Python
price = 99.99
rupees = int(price)                 # 99
avg = 7 / 2                         # 3.5 ( / is always decimal)
c = chr(66)                         # 'B'
code = ord("a")                     # 97
```

> [!IMPORTANT]
> **Cast before the operation, not after.** `(double)(7 / 2)` is 3.0, because 7 / 2 was already done in ints. `(double)7 / 2` is 3.5.

## Strings and numbers

A string like `"123"` is text, not a number. You must convert it:

| | String → number | Number → string |
| --- | --- | --- |
| C++ | `stoi("123")`, `stoll`, `stod` | `to_string(123)` |
| Java | `Integer.parseInt("123")`, `Double.parseDouble` | `String.valueOf(123)` or `"" + 123` |
| Python | `int("123")`, `float("1.5")` | `str(123)` |

## Rounding properly

Casting cuts toward zero. When you want true rounding, use the round function:

| Value | `(int)x` | `round(x)` | `floor(x)` | `ceil(x)` |
| --- | --- | --- | --- | --- |
| 3.7 | 3 | 4 | 3 | 4 |
| 3.2 | 3 | 3 | 3 | 4 |
| -3.7 | -3 | -4 | -4 | -3 |

## Common mistakes

> [!MISTAKE]
> **Narrowing overflow:** `int x = (int)3e10;` does not fit in an int, so the result is garbage (C++) or the max int (Java).

> [!MISTAKE]
> **`(int)` to round.** `(int)2.9` is 2. Use `round()` if you want 3.

> [!MISTAKE]
> **Converting text that is not a number:** `stoi("abc")` throws an error, and so does `int("abc")` in Python.

## Quick check

```quiz
What is `(int)-2.8` in C++ or Java?
- -3
+ -2
- 2
> A cast cuts off the decimal part, moving toward zero. -2.8 becomes -2. floor(-2.8) would give -3.
```

```quiz
Which gives 2.5?
- (double)(5 / 2)
+ (double)5 / 2
- (int)5.0 / 2
> Only the second converts before dividing, so the division is done with decimals.
```
