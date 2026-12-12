## When you don't know how many rounds

A `for` loop is best when you know the count ("do this 10 times", "for each element"). A **`while` loop** is best when you only know the **stopping condition**: "keep going **until** the number becomes 0", "read **until** the user types 0".

```code
--- C++
while (condition) {
    // body
    // something in here must move the condition towards false!
}
--- Java
while (condition) {
    // body
}
--- Python
while condition:
    # body
```

The condition is checked **before** each round. If it is false at the very start, the body runs **zero** times.

```loop
title: Countdown from 5
kind: while
init: int n = 5
cond: n > 0
body: cout << n << " ";
update: n--
var: n
values: 5 4 3 2 1 0
out: {n}_
```

## A loop nobody can count in advance

How many times can you halve 40 before reaching 1? You don't need to know: the loop finds out.

```trace
title: Halve until 1
lang: cpp
int n = 40, steps = 0;
while (n > 1) {
    n = n / 2;
    steps++;
}
cout << steps;
===
1 | n=40 steps=0 | Start.
2 | | 40 > 1: true. Go in.
3 | n=20 |
4 | steps=1 |
2 | | 20 > 1: true.
3 | n=10 |
4 | steps=2 |
2 | | 10 > 1: true.
3 | n=5 |
4 | steps=3 |
2 | | 5 > 1: true.
3 | n=2 | Integer division: 5 / 2 = 2.
4 | steps=4 |
2 | | 2 > 1: true.
3 | n=1 |
4 | steps=5 |
2 | | 1 > 1: false. The loop ends.
6 | out:"5" | 5 halvings, a number the code discovered by running.
```

> [!NOTE]
> Halving n each round means the loop runs about **log₂(n)** times. This is where **O(log n)** comes from, the cost of binary search and of walking through the digits of a number.

## for and while are the same machine

Any `for` loop can be written as a `while` loop, and the other way round:

```code
--- C++
for (int i = 0; i < n; i++) {
    cout << i;
}

int i = 0;            // init
while (i < n) {       // condition
    cout << i;        // body
    i++;              // update
}
--- Java
for (int i = 0; i < n; i++) {
    System.out.print(i);
}

int i = 0;
while (i < n) {
    System.out.print(i);
    i++;
}
--- Python
for i in range(n):
    print(i)

i = 0
while i < n:
    print(i)
    i += 1
```

| Use `for` when | Use `while` when |
| --- | --- |
| you know the count or the range | you stop on a condition (n becomes 0, user types "quit") |
| walking an array by index | processing digits of a number |
| | two pointers moving towards each other |

## The digit-by-digit pattern

The most common while loop in DSA takes a number apart **one digit at a time**:

| Expression | Meaning | 472 |
| --- | --- | --- |
| `n % 10` | the last digit | 2 |
| `n / 10` | drop the last digit | 47 |
| `while (n > 0)` | until no digits are left | |

```code
--- C++
while (n > 0) {
    int digit = n % 10;
    // use digit
    n /= 10;
}
--- Java
while (n > 0) {
    int digit = n % 10;
    n /= 10;
}
--- Python
while n > 0:
    digit = n % 10
    n //= 10
```

## Infinite loops

If nothing in the body moves the condition towards false, the loop **never ends**, and your program hangs (or gets "Time Limit Exceeded" on a judge).

> [!WARNING]
> Before running a while loop, point at the line that makes progress: "**this** line makes `n` smaller, so `n > 0` will eventually be false."

> [!TIP]
> Sometimes an endless loop is on purpose: `while (true)` with a `break` inside when the job is done (see Break and continue).

## Common mistakes

> [!MISTAKE]
> Forgetting the update: `while (i < n) { cout << i; }` prints 0 forever.

> [!MISTAKE]
> A semicolon after the condition: `while (n > 0);` loops forever on an empty body.

> [!MISTAKE]
> In Python, `n = n / 10` makes a float (47.2, 4.72, ...) and the loop runs far too long. Use `//` for whole-number division.

## Quick check

```quiz
How many times does the body of `int n = 0; while (n > 0) { n--; }` run?
+ 0
- 1
- Forever
> The condition is checked first. 0 > 0 is false, so the body never runs.
```

```quiz
Which line takes away the last digit of n?
- n % 10
+ n / 10 (n // 10 in Python)
- n - 10
> n % 10 gives you the last digit; n / 10 removes it.
```
