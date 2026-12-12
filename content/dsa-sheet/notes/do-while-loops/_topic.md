## Run first, check after

A `do-while` loop is a `while` loop turned upside down: the body runs **first**, and the condition is checked **after** it. So the body always runs **at least once**.

```code
--- C++
do {
    // body: always runs at least once
} while (condition);   // note the semicolon
--- Java
do {
    // body
} while (condition);
--- Python
# Python has no do-while. The usual stand-in:
while True:
    # body
    if not condition:
        break
```

```loop
title: do-while that starts "already done"
kind: do-while
init: int n = 10
cond: n < 5
body: cout << n << " ";
update: n++
var: n
values: 10 11
out: {n}_
```

Even though `10 < 5` is false from the start, **10 is printed once**. A plain `while (n < 5)` would print nothing.

## while vs do-while

| | `while` | `do-while` |
| --- | --- | --- |
| Checks the condition | **before** each round | **after** each round |
| Minimum runs | 0 | **1** |
| Typical use | most loops | menus, "ask until valid", "play again?" |

```loop
title: Normal case: count 1 to 3
kind: do-while
init: int i = 1
cond: i <= 3
body: cout << i << " ";
update: i++
var: i
values: 1 2 3 4
out: {i}_
```

## When it is the natural fit

The do-while shines when you must **do something before you can even decide** whether to repeat:

- Show a menu, read a choice, repeat unless the choice is "Exit".
- Ask for input, repeat while the input is invalid.
- Play a round of a game, then ask "play again?".

In each case the first round **must** happen, so checking first would be pointless.

## Important points

> [!IMPORTANT]
> Don't forget the **semicolon** after `while (condition);` in a do-while. It is the only loop that needs one there.

> [!NOTE]
> do-while is rare in DSA problems. You need to recognise it and use it for input-driven programs, but most algorithm loops are `for` or `while`.

## Common mistakes

> [!MISTAKE]
> Using do-while when the body must not run for empty input, for example `do { sum += arr[i]; i++; } while (i < n);` with n = 0 reads `arr[0]`, which doesn't exist.

## Quick check

```quiz
`int x = 0; do { x++; } while (x < 0);` What is x afterwards?
- 0
+ 1
- The loop never ends
> The body runs once (x becomes 1), then 1 < 0 is false.
```
