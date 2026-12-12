## Two ways to jump inside a loop

| Keyword | What it does | Everyday version |
| --- | --- | --- |
| `break` | **leaves the loop** immediately | "Found my keys, stop searching the house." |
| `continue` | **skips the rest of this round**, goes to the next one | "This shirt is dirty, skip it, look at the next." |

```code
--- C++
for (int i = 1; i <= 10; i++) {
    if (i == 3) continue;   // skip 3
    if (i == 6) break;      // stop at 6
    cout << i << " ";
}
// 1 2 4 5
--- Java
for (int i = 1; i <= 10; i++) {
    if (i == 3) continue;
    if (i == 6) break;
    System.out.print(i + " ");
}
// 1 2 4 5
--- Python
for i in range(1, 11):
    if i == 3:
        continue
    if i == 6:
        break
    print(i, end=" ")
# 1 2 4 5
```

```trace
title: Skip 3, stop at 6
lang: cpp
for (int i = 1; i <= 10; i++) {
    if (i == 3) continue;
    if (i == 6) break;
    cout << i << " ";
}
cout << "done";
===
1 | i=1 |
4 | out:"1 " |
1 | i=2 |
4 | out:"2 " |
1 | i=3 |
2 | | continue: jump straight to i++. The print is skipped.
1 | i=4 |
4 | out:"4 " |
1 | i=5 |
4 | out:"5 " |
1 | i=6 |
3 | | break: leave the loop now. 7 to 10 are never visited.
6 | -i out:"done" | The program carries on after the loop.
```

## Where does continue jump to?

| Loop | After `continue`, it goes to |
| --- | --- |
| `for` | the **update** (`i++`), then the condition |
| `while` / `do-while` | the **condition** directly |

> [!WARNING]
> In a `while` loop, if the update (`i++`) is **after** the `continue`, it gets skipped too, and the loop can run forever:
>
> ```
> while (i < 10) {
>     if (i == 3) continue;   // i stays 3 forever!
>     i++;
> }
> ```

## break in nested loops

`break` only leaves the **innermost** loop it is in. The outer loop keeps going.

```code
--- C++
for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 3; j++) {
        if (j == 1) break;     // leaves the j loop only
        cout << i << j << " ";
    }
}
// 00 10 20
--- Java
outer:
for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 3; j++) {
        if (j == 1) break;          // inner only
        if (i == 2) break outer;    // Java: a labelled break leaves both
        System.out.print("" + i + j + " ");
    }
}
// 00 10
--- Python
found = False
for i in range(3):
    for j in range(3):
        if i * j == 2:
            found = True
            break          # inner only
    if found:
        break              # use a flag to leave the outer loop too
```

> [!TIP]
> To leave **both** loops: use a flag (shown in Python), Java's labelled `break outer`, or put the loops in a **function** and `return`. The function is usually cleanest.

## Why they matter in DSA

- **break = early exit.** Searching for something? Once you find it, stop. In the best case you save almost all the work.
- **continue = skip invalid items** without wrapping the whole body in an `if`, which keeps code flat and readable.

## Common mistakes

> [!MISTAKE]
> Thinking `break` leaves an `if`. It leaves the nearest **loop** (or `switch`), not the `if`.

> [!MISTAKE]
> Putting `break` inside a `switch` inside a loop and expecting it to leave the loop: it only leaves the switch.

## Quick check

```quiz
What does this print? `for (i = 1; i <= 5; i++) { if (i % 2 == 0) continue; print(i); }`
- 2 4
+ 1 3 5
- 1
> Even numbers skip the print. Odd ones are printed.
```

```quiz
What does this print? `for (i = 1; i <= 5; i++) { if (i % 2 == 0) break; print(i); }`
+ 1
- 1 3 5
- Nothing
> 1 is printed, then i = 2 triggers break and the loop ends.
```
