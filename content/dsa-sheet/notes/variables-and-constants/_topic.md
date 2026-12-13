## What is a variable?

A **variable** is a named storage location in memory that holds one value.

```boxes
title: Three variables in memory
age = 21 : int : whole number
price = 49.5 : double : decimal number
grade = 'A' : char : one character
```

Every variable has exactly three things:

- **Name** → `age`
- **Type** → `int`
- **Value** → `21`

> [!NOTE]
> A box holds **one value at a time**. Putting a new value in throws the old one away. This one rule explains most "why did my answer change?" bugs.

## Declare, assign, update

| Step | Code | What happens |
| --- | --- | --- |
| Declare | `int score;` | A box named `score` is made |
| Assign | `score = 10;` | `10` goes into the box |
| Update | `score = score + 5;` | `15` replaces `10` |

Doing the first two in one line is called **initialising**: `int score = 10;`.

Watch the memory change, one line at a time:

```trace
title: A variable changes over time
lang: cpp
int score = 10;
score = score + 5;
score = 3;
int bonus = score * 2;
cout << score << " " << bonus;
===
1 | score=10 | A box named score is made, and 10 is put in it.
2 | score=15 | Right side first: score + 5 is 10 + 5 = 15. Then 15 replaces 10.
3 | score=3 | The old value 15 is gone. The box now holds 3.
4 | bonus=6 | A new box. score * 2 reads score (3), so bonus gets 6.
5 | out:"3 6" | Printing reads the boxes. Nothing changes.
```

> [!IMPORTANT]
> `=` means **"put the right side into the left box"**. It is not "equals" from maths. `score = score + 5` is perfectly fine: first work out the right side using the old value, then store it.

## The same thing in three languages

```code
--- C++
int age = 21;          // declare + assign
double height = 5.8;
char grade = 'A';
age = age + 1;         // update: 22
--- Java
int age = 21;          // declare + assign
double height = 5.8;
char grade = 'A';
age = age + 1;         // update: 22
--- Python
age = 21          # no type written: Python works it out
height = 5.8
grade = "A"       # Python has no separate char type
age = age + 1     # update: 22
```

> [!TIP]
> In C++ and Java you **must** write the type (`int`, `double`, ...). In Python you just write `name = value`, and the type comes from the value.

## Constants: values that must not change

Some values should never change while the program runs: `PI`, the number of days in a week, the maximum marks. Mark them as **constants** so nobody changes them by mistake.

```code
--- C++
const double PI = 3.14159;
const int DAYS_IN_WEEK = 7;
// PI = 3;   // error: assignment of read-only variable
--- Java
final double PI = 3.14159;
final int DAYS_IN_WEEK = 7;
// PI = 3;   // error: cannot assign a value to final variable
--- Python
PI = 3.14159        # by convention, CAPITALS mean "do not change"
DAYS_IN_WEEK = 7    # Python does not stop you; it is a promise
```

- **Safety:** changing a constant is a compile error in C++ and Java.
- **Readability:** `DAYS_IN_WEEK * 4` tells the reader more than `7 * 4`.
- **One place to edit:** change the value once, and every use updates.

## Naming rules

A name may use letters, digits and `_`, must **not start with a digit**, cannot be a keyword such as `int` or `class`, and is **case-sensitive** (`total` and `Total` are two different boxes).

| Name | Allowed? | Why |
| --- | --- | --- |
| `total_marks` | Yes | letters and `_` |
| `totalMarks` | Yes | camelCase, common in Java and C++ |
| `2marks` | No | starts with a digit |
| `total marks` | No | spaces are not allowed |
| `int` | No | a keyword |

> [!TIP]
> Pick names that say what the value **means**: `count`, `maxSum`, `left`, `right`. In interviews, clear names make your code easier to follow and easier to debug out loud.

## Common mistakes

> [!MISTAKE]
> - **Using a variable before giving it a value.** In C++, `int x; cout << x;` prints garbage. Java refuses to compile it. Always initialise: `int x = 0;`.
> - **Writing the assignment backwards.** `5 = x;` is an error. The box always goes on the **left**: `x = 5;`.
> - **Declaring the same name twice in one block.** `int x = 1; int x = 2;` is an error. To change it, just assign: `x = 2;`.

## Check yourself

> [!INTERVIEW]
> Basic questions about variables really check whether you can **trace values in your head**. Write a small table, one row per line and one column per variable, like the dry run above. It is the most useful habit in all of DSA.

```quiz
What does this print? `int a = 4; a = a * 3; a = a - 2; cout << a;`
- 4
- 12
+ 10
- 2
> a starts at 4, becomes 4 * 3 = 12, then 12 - 2 = 10. Each line replaces the old value.
```

```quiz
Which of these is a valid variable name in C++ and Java?
- 3total
- my total
+ my_total
- class
> Names cannot start with a digit, cannot contain spaces, and cannot be keywords. my_total is fine.
```

```quiz
You write `const int MAX = 100;` and later `MAX = 200;`. What happens?
- MAX becomes 200
- MAX stays 100 silently
+ The program does not compile
> A const (final in Java) cannot be assigned again. The compiler reports an error, which is exactly why constants are useful.
```
