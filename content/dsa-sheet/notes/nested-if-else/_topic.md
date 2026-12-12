## An if inside an if

A **nested if** is an `if` placed inside another `if` (or `else`) block. The inner check only happens **after** the outer one has passed. It is the natural shape when one question only makes sense once another is answered.

Think of entering a building: **first** the guard checks you have a pass; **only then** does the lift check which floor you can go to.

```code
--- C++
if (hasPass) {
    if (floor <= allowedFloor) {
        cout << "Welcome";
    } else {
        cout << "Not allowed on this floor";
    }
} else {
    cout << "No entry";
}
--- Java
if (hasPass) {
    if (floor <= allowedFloor) {
        System.out.println("Welcome");
    } else {
        System.out.println("Not allowed on this floor");
    }
} else {
    System.out.println("No entry");
}
--- Python
if has_pass:
    if floor <= allowed_floor:
        print("Welcome")
    else:
        print("Not allowed on this floor")
else:
    print("No entry")
```

## Seeing the path

Here is the same decision traced. Notice that the inner check is skipped entirely when the outer one fails.

```trace
title: Two visitors
lang: cpp
bool hasPass = true; int floor = 7, allowed = 5;
if (hasPass) {
    if (floor <= allowed) cout << "Welcome";
    else cout << "Not allowed on this floor";
} else cout << "No entry";
===
1 | hasPass=true floor=7 allowed=5 | Visitor 1 has a pass and wants floor 7.
2 | | Outer check: hasPass is true, so we go inside.
3 | | Inner check: 7 <= 5 is false...
4 | out:"Not allowed on this floor" | ...so the inner else runs.
1 | hasPass=false | Visitor 2 has no pass.
5 | out:"\nNo entry" | The outer check fails. The inner check is never looked at.
```

## Nested if vs else-if chain vs &&

Many nested ifs can be flattened. These three are equivalent:

```code
--- C++
// Nested
if (age >= 18) {
    if (hasLicence) cout << "Can drive";
}

// Combined with &&
if (age >= 18 && hasLicence) cout << "Can drive";
--- Java
if (age >= 18) {
    if (hasLicence) System.out.println("Can drive");
}

if (age >= 18 && hasLicence) System.out.println("Can drive");
--- Python
if age >= 18:
    if has_licence:
        print("Can drive")

if age >= 18 and has_licence:
    print("Can drive")
```

**When nesting is better:** when each level has its **own else** with a different message ("No entry" vs "Not allowed on this floor"). With `&&` you cannot tell which part failed.

## Important points

> [!TIP]
> **Keep nesting shallow.** More than 2–3 levels is hard to read. Two common fixes: combine conditions with `&&`, or check the failure cases first and stop early ("guard clauses").

> [!WARNING]
> **The dangling else:** in C++ and Java, an `else` belongs to the **nearest** `if` without an else, whatever the indentation says. Always use braces `{ }` to make it clear.

## Common mistakes

> [!MISTAKE]
> ```
> if (a > 0)
>     if (b > 0) cout << "both positive";
> else cout << "a is not positive";   // actually pairs with if (b > 0)!
> ```
> Without braces, this else runs when a > 0 and b <= 0, the opposite of what it says.

## Quick check

```quiz
`if (x > 0) { if (x > 10) print("big"); else print("small"); } else print("not positive");` What prints for x = 5?
- big
+ small
- not positive
> The outer check passes (5 > 0). Inside, 5 > 10 fails, so the inner else prints "small".
```
