## Making decisions

So far every line ran, top to bottom. A **conditional statement** lets the program choose: run this block **only if** a condition is true.

```code
--- C++
if (condition) {
    // runs when condition is true
} else if (otherCondition) {
    // runs when the first was false and this one is true
} else {
    // runs when every condition above was false
}
--- Java
if (condition) {
    // runs when condition is true
} else if (otherCondition) {
    // runs when the first was false and this one is true
} else {
    // runs when every condition above was false
}
--- Python
if condition:
    # runs when condition is true
    pass
elif other_condition:
    # runs when the first was false and this one is true
    pass
else:
    # runs when every condition above was false
    pass
```

## How an if / else-if / else chain runs

The conditions are checked **top to bottom**. The **first** one that is true wins: its block runs, and **every other branch is skipped**, even if a later condition is also true. If none is true, `else` runs.

Press play, then try the other inputs with the buttons on the top right:

```flow
title: Grade from marks
if: marks >= 90 => Grade A
if: marks >= 75 => Grade B
if: marks >= 50 => Grade C
else: Fail
run: marks = 95 => 1
run: marks = 80 => 2
run: marks = 62 => 3
run: marks = 30 => else
```

> [!IMPORTANT]
> With `marks = 95`, the conditions `marks >= 75` and `marks >= 50` are **also** true, but they are never checked. Only one branch of a chain can run. This is why the **order** of the conditions matters.

## if-else-if vs separate ifs

These look similar but behave differently:

```code
--- C++
// One chain: at most ONE message
if (x > 0)       cout << "positive ";
else if (x > 10) cout << "big ";        // never reached for x > 0!

// Separate ifs: EACH is checked
if (x > 0)  cout << "positive ";
if (x > 10) cout << "big ";              // x = 20 prints both
--- Java
if (x > 0)       System.out.print("positive ");
else if (x > 10) System.out.print("big ");   // never reached for x > 0!

if (x > 0)  System.out.print("positive ");
if (x > 10) System.out.print("big ");         // x = 20 prints both
--- Python
if x > 0:
    print("positive")
elif x > 10:
    print("big")         # never reached for x > 0!

if x > 0:
    print("positive")
if x > 10:
    print("big")         # x = 20 prints both
```

Use a **chain** when the cases exclude each other (grades, signs). Use **separate ifs** when several things can be true at once.

## The ternary operator

For a simple choice between two values, there is a one-line form:

| Language | Form |
| --- | --- |
| C++ / Java | `int big = (a > b) ? a : b;` |
| Python | `big = a if a > b else b` |

## Important points

> [!TIP]
> **Order from most specific to least specific.** For grades, check `>= 90` before `>= 75`. If you checked `>= 50` first, everyone with 50 or more would get C.

> [!TIP]
> **Always use braces `{ }`** in C++ and Java, even for one line. Without them, only the first line belongs to the if, and adding a second line later causes bugs.

## Common mistakes

> [!MISTAKE]
> `if (x = 5)` instead of `if (x == 5)`. In C++ it assigns 5 and is always true.

> [!MISTAKE]
> A stray semicolon: `if (x > 0); { ... }`. The `;` is an empty statement, so the block always runs.

> [!MISTAKE]
> Python indentation: the lines inside an `if` must be indented the same amount. Mixing tabs and spaces causes errors.

## Quick check

```quiz
`x = 15`. What prints? `if (x > 10) print("A"); else if (x > 5) print("B"); else print("C");`
+ A
- B
- A and B
- C
> x > 10 is true, so A prints and the rest of the chain is skipped.
```

```quiz
Marks are 85. The chain checks `>= 50` (C), then `>= 75` (B), then `>= 90` (A). What grade comes out?
- A
- B
+ C
> 85 >= 50 is true and checked first, so the chain stops at C. The order of the checks is wrong.
```
