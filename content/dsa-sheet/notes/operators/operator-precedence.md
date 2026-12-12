## The problem

Predict the value of each expression (all ints):

```code
--- C++
int a = 10, b = 3, c = 2;
cout << a + b * c << endl;          // ?
cout << a / b * c << endl;          // ?
cout << a % b + c * 2 << endl;      // ?
cout << (a > b && b > c || a < c) << endl;  // ?
--- Java
int a = 10, b = 3, c = 2;
System.out.println(a + b * c);
System.out.println(a / b * c);
System.out.println(a % b + c * 2);
System.out.println(a > b && b > c || a < c);
--- Python
a, b, c = 10, 3, 2
print(a + b * c)
print(a // b * c)
print(a % b + c * 2)
print(a > b and b > c or a < c)
```

**Output:** `16`, `6`, `5`, `true` (1 in C++)

## How to think about it

Operators run in order of **precedence** (priority). Equal priority runs **left to right**.

| Priority | Operators |
| --- | --- |
| 1 (first) | `( )` brackets |
| 2 | `!`, unary `-`, `++`, `--` |
| 3 | `*` `/` `%` |
| 4 | `+` `-` |
| 5 | `<` `<=` `>` `>=` |
| 6 | `==` `!=` |
| 7 | `&&` |
| 8 (last) | `\|\|` |

Let's work through `a / b * c` and `a % b + c * 2`:

```trace
title: Step by step
lang: cpp
int a = 10, b = 3, c = 2;
int x = a / b * c;
int y = a % b + c * 2;
bool z = a > b && b > c || a < c;
===
1 | a=10 b=3 c=2 | The three inputs.
2 | | / and * have equal priority, so go left to right: 10 / 3 = 3 first...
2 | x=6 | ...then 3 * 2 = 6. (Not 10 / 6!)
3 | | % and * run before +: 10 % 3 = 1, and 2 * 2 = 4.
3 | y=5 | Then the + : 1 + 4 = 5.
4 | | Comparisons first: 10 > 3 is true, 3 > 2 is true, 10 < 2 is false.
4 | z=true | Then && : true && true = true. The || runs last: true || false = true.
```

## Important points

> [!IMPORTANT]
> `a / b * c` is `(a / b) * c`, **not** `a / (b * c)`. Same priority means left to right.

> [!TIP]
> Nobody remembers the whole table. Remember three things: **brackets first**, **multiply/divide before add/subtract**, **`&&` before `||`**. For anything else, add brackets.

> [!WARNING]
> Bitwise operators have surprisingly **low** priority in C++ and Java: `x & 1 == 0` means `x & (1 == 0)`. Always bracket them: `(x & 1) == 0`.

## Common mistakes

> [!MISTAKE]
> Writing `average = a + b / 2` when you mean `(a + b) / 2`. Division runs first, so only b is halved.

## Check yourself

```quiz
What is `2 + 3 * 4 - 6 / 2` with ints?
- 7
+ 11
- 17
> 3 * 4 = 12 and 6 / 2 = 3 run first. Then 2 + 12 - 3 = 11.
```

```quiz
`true || false && false` gives?
+ true
- false
> && runs before ||: false && false = false, then true || false = true.
```
