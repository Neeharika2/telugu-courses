## The problem

Predict each value:

```code
--- C++
cout << (int)3.99 << endl;
cout << (char)65 << endl;
cout << (int)'a' << endl;
cout << (int)-3.99 << endl;
cout << 'a' + 1 << endl;
cout << (char)('a' + 1) << endl;
--- Java
System.out.println((int) 3.99);
System.out.println((char) 65);
System.out.println((int) 'a');
System.out.println((int) -3.99);
System.out.println('a' + 1);
System.out.println((char) ('a' + 1));
--- Python
print(int(3.99))
print(chr(65))
print(ord("a"))
print(int(-3.99))
print(ord("a") + 1)
print(chr(ord("a") + 1))
```

## The answers

| Expression | Output | Why |
| --- | --- | --- |
| `(int)3.99` | **3** | casting to int **cuts off** the decimals, it does not round |
| `(char)65` | **A** | 65 is the code of 'A' |
| `(int)'a'` | **97** | the code of 'a' |
| `(int)-3.99` | **-3** | cuts **toward zero**, so -3.99 becomes -3 (not -4) |
| `'a' + 1` | **98** | char + int is an int, so the number is printed |
| `(char)('a' + 1)` | **b** | cast the result back to char to see the letter |

## How to think about it

Two rules explain everything here:

1. **double → int truncates toward zero.** It simply drops everything after the point.
2. **A char is a small number.** Arithmetic on a char gives an int; printing an int shows digits, printing a char shows a letter.

```trace
title: What each cast does
lang: cpp
int a = (int)3.99;
char b = (char)65;
int c = 'a';
int d = (int)-3.99;
int e = 'a' + 1;
char f = 'a' + 1;
===
1 | a=3 | .99 is dropped, not rounded up.
2 | b='A' | Code 65 shown as a letter.
3 | c=97 | A char put in an int box shows its code.
4 | d=-3 | Toward zero: -3.99 becomes -3.
5 | e=98 | 97 + 1 = 98, an int.
6 | f='b' | The same 98, but in a char box, so it shows as 'b'.
```

## Important points

> [!IMPORTANT]
> To round to the nearest whole number, use `round(x)` (C++/Java `Math.round`, Python `round`). For rounding down use `floor`, for up use `ceil`.

> [!NOTE]
> Python's `round(2.5)` gives **2**, not 3. It uses "banker's rounding" (round half to even). C++ `round(2.5)` gives 3.

## Common mistakes

> [!MISTAKE]
> Expecting `(int)-3.99` to be -4. That is `floor`, not a cast.

## Check yourself

```quiz
What does `cout << (char)('A' + 2);` print?
+ C
- 67
- A2
> 'A' + 2 = 67, and casting to char shows it as the letter C.
```

```quiz
What is `(int)7.5 + (int)-7.5`?
+ 0
- 1
- -1
> 7.5 becomes 7 and -7.5 becomes -7 (both toward zero), so 7 + (-7) = 0.
```
