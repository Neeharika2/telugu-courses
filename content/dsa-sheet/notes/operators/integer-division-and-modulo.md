## The problem

Predict the output, then run it:

```code
--- C++
cout << 7 / 2 << endl;
cout << 7.0 / 2 << endl;
cout << -7 / 2 << endl;
cout << -7 % 3 << endl;
--- Java
System.out.println(7 / 2);
System.out.println(7.0 / 2);
System.out.println(-7 / 2);
System.out.println(-7 % 3);
--- Python
print(7 // 2)
print(7 / 2)
print(-7 // 2)
print(-7 % 3)
```

## The answers

| Expression | C++ / Java | Python | Why |
| --- | --- | --- | --- |
| `7 / 2` | **3** | `7 // 2` = **3** | int ÷ int is integer division |
| `7.0 / 2` | **3.5** | `7 / 2` = **3.5** | a decimal on either side makes it decimal division |
| `-7 / 2` | **-3** | `-7 // 2` = **-4** | C++/Java cut toward 0; Python rounds down (toward −∞) |
| `-7 % 3` | **-1** | **2** | the remainder must match the division above |

## How to think about it

**Rule 1: the types decide.** The computer looks at the two operands **before** dividing. Two ints → integer division, decimals dropped. At least one double → normal division.

**Rule 2: the remainder follows the quotient.** For any a and b, this is always true:

```
a == (a / b) * b + (a % b)
```

So once you know how the language rounds `a / b`, the remainder is fixed:

```trace
title: -7 divided by 3 in C++ and Java
lang: cpp
int a = -7, b = 3;
int q = a / b;
int r = a % b;
int check = q * b + r;
===
1 | a=-7 b=3 | -7 / 3 is -2.33...
2 | q=-2 | C++ and Java cut toward zero: -2.33 becomes -2.
3 | r=-1 | It must satisfy -7 = (-2) × 3 + r, so r = -1.
4 | check=-7 | -2 × 3 + (-1) = -7. The rule holds.
```

In Python, `-7 // 3` rounds **down** to -3, so the remainder is `-7 - (-3 × 3) = 2`.

## Important points

> [!IMPORTANT]
> To get a decimal answer from two ints, convert **one of them before** dividing: `(double)a / b`. Writing `(double)(a / b)` is too late; the decimals are already gone.

> [!TIP]
> Need a remainder that is never negative (for example, a circular index)? In C++/Java use `((a % m) + m) % m`.

> [!NOTE]
> **Rounding up a division** (how many boxes of size b for a items?): `(a + b - 1) / b` for positive ints. You will use this one often.

## Common mistakes

> [!MISTAKE]
> `double avg = sum / n;` with int `sum` and `n`. The division happens in ints first, so 7 / 2 becomes 3.0, not 3.5.

## Check yourself

```quiz
In Java, `int a = 5, b = 2; double x = a / b;` What is x?
- 2.5
+ 2.0
- 3.0
> a / b is computed as ints first (2), and only then stored as 2.0.
```

```quiz
How many pages of 10 lines are needed for 23 lines?
- 23 / 10 = 2
+ (23 + 10 - 1) / 10 = 3
- 23 % 10 = 3
> Rounding up: (a + b - 1) / b. 32 / 10 = 3 pages.
```
