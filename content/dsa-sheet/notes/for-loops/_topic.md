## Why loops?

Printing 1 to 5 with five `cout` lines works. Printing 1 to 1,000,000 does not. A **loop** repeats a block of code while a condition stays true, so a few lines can do a million steps.

The `for` loop is the one to use when you **know how many times** to repeat (or the range to walk through).

## The three parts of a for loop

```code
--- C++
for (int i = 1; i <= 5; i++) {
    cout << i << " ";
}
// 1 2 3 4 5
--- Java
for (int i = 1; i <= 5; i++) {
    System.out.print(i + " ");
}
// 1 2 3 4 5
--- Python
for i in range(1, 6):      # 1 up to 6, not including 6
    print(i, end=" ")
# 1 2 3 4 5
```

| Part | Example | When it runs |
| --- | --- | --- |
| **init** | `int i = 1` | once, before everything |
| **condition** | `i <= 5` | before **every** round; false → the loop ends |
| **body** | `cout << i` | each round, when the condition is true |
| **update** | `i++` | after each body run, then back to the condition |

Watch the order: **init → check → body → update → check → body → update → ... → check fails → exit.**

```loop
title: Print 1 to 5
kind: for
init: int i = 1
cond: i <= 5
body: cout << i << " ";
update: i++
var: i
values: 1 2 3 4 5 6
out: {i}_
```

> [!IMPORTANT]
> The condition is checked **one more time than the body runs**. For 1 to 5, the body runs 5 times, and the 6th check (`6 <= 5`) fails and ends the loop. After the loop, `i` is 6.

## Counting patterns

| Goal | C++ / Java | Python |
| --- | --- | --- |
| 0 to n−1 (array indexes) | `for (int i = 0; i < n; i++)` | `for i in range(n)` |
| 1 to n | `for (int i = 1; i <= n; i++)` | `for i in range(1, n + 1)` |
| n down to 1 | `for (int i = n; i >= 1; i--)` | `for i in range(n, 0, -1)` |
| every 2nd number | `for (int i = 0; i < n; i += 2)` | `for i in range(0, n, 2)` |
| each item of an array | `for (int x : arr)` | `for x in arr` |

> [!TIP]
> **`i < n` from 0** is the standard for arrays: it runs exactly n times and visits indexes 0 to n−1. Get comfortable with it; you will write it thousands of times.

## Accumulator pattern

Most loop problems follow one shape: **start a result, update it each round, use it after the loop**.

```trace
title: Sum of 1 to 4
lang: cpp
int sum = 0;
for (int i = 1; i <= 4; i++) {
    sum += i;
}
cout << sum;
===
1 | sum=0 | The result starts at 0 (the "nothing yet" value for a sum).
2 | i=1 | Init, then check 1 <= 4: true.
3 | sum=1 | Add i.
2 | i=2 | Update i++, check 2 <= 4: true.
3 | sum=3 |
2 | i=3 |
3 | sum=6 |
2 | i=4 |
3 | sum=10 |
2 | i=5 | Check 5 <= 4: false. The loop ends.
5 | -i out:"10" | i only existed inside the loop. Print the result.
```

Use the right starting value: **0 for a sum or count**, **1 for a product**, the **first element** (or a very large/small value) for a min/max.

## Time cost

A loop that runs n times does **O(n)** work. Two loops one after another are O(n + n) = O(n). A loop **inside** a loop is O(n × n) = O(n²); see the Nested loops topic.

> [!INTERVIEW]
> Before coding, say how many times your loop runs. "This loop runs n times, so it's O(n)" is the start of every complexity answer.

## Common mistakes

> [!MISTAKE]
> **Off by one:** `i <= n` vs `i < n`. For array indexes, `i <= n` reads one past the end. Test with n = 1.

> [!MISTAKE]
> **A semicolon after the header:** `for (int i = 0; i < n; i++);` runs an empty body n times, then the block below runs once.

> [!MISTAKE]
> **Changing the loop variable inside the body** (`i = i + 2` inside a `for` with `i++`). It skips values in confusing ways. Put all changes in the update part.

## Quick check

```quiz
How many times does the body of `for (int i = 3; i < 10; i += 3)` run?
- 2
+ 3
- 4
> i takes 3, 6, 9. The next value 12 fails i < 10. Three runs.
```

```quiz
What is `i` after `for (i = 0; i < 4; i++) {}` finishes (i declared outside)?
- 3
+ 4
- 5
> The loop stops when the check 4 < 4 fails, so i is 4.
```
