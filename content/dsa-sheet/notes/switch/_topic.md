## What a switch does

A `switch` picks one block to run based on the **exact value** of a single variable. It is a neat replacement for a long `if / else-if` chain that only checks `x == 1`, `x == 2`, `x == 3`, ...

```code
--- C++
switch (day) {
    case 1:  cout << "Monday";  break;
    case 2:  cout << "Tuesday"; break;
    case 3:  cout << "Wednesday"; break;
    default: cout << "Some other day";
}
--- Java
switch (day) {
    case 1:  System.out.println("Monday");  break;
    case 2:  System.out.println("Tuesday"); break;
    case 3:  System.out.println("Wednesday"); break;
    default: System.out.println("Some other day");
}
--- Python
# Python 3.10+ has match (similar idea)
match day:
    case 1:
        print("Monday")
    case 2:
        print("Tuesday")
    case 3:
        print("Wednesday")
    case _:
        print("Some other day")
```

| Part | Meaning |
| --- | --- |
| `switch (x)` | the value to look at |
| `case 2:` | "if x is 2, start running here" |
| `break;` | leave the switch now |
| `default:` | runs when no case matched (like `else`) |

## The big trap: fall-through

A `case` label only says **where to start**. Execution then continues **downwards through the following cases** until it meets a `break` (or the end). This is called **fall-through**.

```trace
title: Forgot the breaks (day = 2)
lang: cpp
int day = 2;
switch (day) {
    case 1: cout << "Mon ";
    case 2: cout << "Tue ";
    case 3: cout << "Wed ";
    default: cout << "Other";
}
===
1 | day=2 | day is 2.
2 | | Jump straight to the matching case.
4 | out:"Tue " | Start running at case 2.
5 | out:"Wed " | No break, so it keeps going into case 3!
6 | out:"Other" | ...and into default. Three things printed instead of one.
```

> [!IMPORTANT]
> **End every case with `break;`** unless you deliberately want fall-through. (Python's `match` has no fall-through, so it needs no break.)

## Fall-through on purpose: grouping cases

Sometimes fall-through is exactly what you want: several values that share one answer.

```code
--- C++
switch (c) {
    case 'a': case 'e': case 'i': case 'o': case 'u':
        cout << "Vowel";
        break;
    default:
        cout << "Consonant";
}
--- Java
switch (c) {
    case 'a': case 'e': case 'i': case 'o': case 'u':
        System.out.println("Vowel");
        break;
    default:
        System.out.println("Consonant");
}

// Java 14+ arrow form: no fall-through, no break needed
switch (c) {
    case 'a', 'e', 'i', 'o', 'u' -> System.out.println("Vowel");
    default -> System.out.println("Consonant");
}
--- Python
match c:
    case "a" | "e" | "i" | "o" | "u":
        print("Vowel")
    case _:
        print("Consonant")
```

## switch vs if-else

| Use a switch when | Use if-else when |
| --- | --- |
| comparing **one** variable with **fixed exact values** | checking **ranges** (`marks >= 90`) |
| there are many cases (menus, commands, day names) | combining conditions with `&&` / `\|\|` |
| values are ints, chars, enums (or strings in Java) | comparing doubles |

> [!NOTE]
> In C++, `switch` works only with integer-like types (int, char, enum). **Strings are not allowed** in a C++ switch. Java allows `String` since Java 7.

## Common mistakes

> [!MISTAKE]
> Missing `break` (see the trace above). This is the classic switch bug.

> [!MISTAKE]
> Trying a range: `case marks >= 90:` does not compile. Cases must be constant values.

> [!MISTAKE]
> Declaring a variable inside a case without braces in C++ (`case 1: int x = 5;`) gives a "jump to case label" error. Wrap the case body in `{ }`.

## Quick check

```quiz
`x = 1`. `switch (x) { case 1: print("A"); case 2: print("B"); break; case 3: print("C"); }` What prints?
- A
+ AB
- ABC
> It starts at case 1, falls through into case 2 (no break), then the break stops it before case 3.
```
