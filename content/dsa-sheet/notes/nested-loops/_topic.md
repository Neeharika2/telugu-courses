## A loop inside a loop

A **nested loop** is a loop inside the body of another loop. For **every single round** of the outer loop, the inner loop runs **all the way through**.

Think of a clock: the minute hand (inner loop) goes round all 60 minutes for every **one** step of the hour hand (outer loop).

```code
--- C++
for (int i = 1; i <= 3; i++) {          // outer: rows
    for (int j = 1; j <= 4; j++) {      // inner: columns
        cout << "* ";
    }
    cout << "\n";                        // after each full inner loop
}
--- Java
for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= 4; j++) {
        System.out.print("* ");
    }
    System.out.println();
}
--- Python
for i in range(1, 4):
    for j in range(1, 5):
        print("*", end=" ")
    print()
```

```text
* * * *
* * * *
* * * *
```

## Watching the two counters

```trace
title: i from 1 to 2, j from 1 to 3
lang: cpp
for (int i = 1; i <= 2; i++) {
    for (int j = 1; j <= 3; j++) {
        cout << "(" << i << "," << j << ") ";
    }
    cout << "\n";
}
===
1 | i=1 | Outer round 1 starts.
2 | j=1 | The inner loop starts from the beginning.
3 | out:"(1,1) " |
2 | j=2 |
3 | out:"(1,2) " |
2 | j=3 |
3 | out:"(1,3) " |
2 | j=4 | 4 <= 3 fails: the inner loop is finished.
5 | -j out:"\n" | New line. j is gone; it only lived inside the inner loop.
1 | i=2 | Outer round 2.
2 | j=1 | The inner loop starts again from 1.
3 | out:"(2,1) " |
2 | j=2 |
3 | out:"(2,2) " |
2 | j=3 |
3 | out:"(2,3) " |
2 | j=4 |
5 | -j out:"\n" |
1 | i=3 | 3 <= 2 fails. Everything is done: 2 × 3 = 6 pairs printed.
```

> [!IMPORTANT]
> The inner loop **restarts from the beginning** on every outer round. The inner variable `j` is created fresh each time.

## How many times does the body run?

| Outer runs | Inner runs (each time) | Body runs in total |
| --- | --- | --- |
| n | m | **n × m** |
| n | n | **n²** |
| n | i (grows: 1, 2, ..., n) | 1 + 2 + ... + n = **n(n+1)/2**, still O(n²) |

That is why a nested loop over the same array is **O(n²)**. For n = 100,000, that is 10 billion steps, far too slow. Many DSA techniques (hashing, two pointers, sorting) exist just to remove a nested loop.

## Where you need nested loops

- **Grids / matrices:** row by row, column by column.
- **Every pair** of elements: `for i` and then `for j = i + 1`.
- **Patterns:** stars, number triangles.

```code
--- C++
// Every pair (i, j) with i < j: each pair once
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++)
        // use arr[i], arr[j]
--- Java
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++) {
        // use arr[i], arr[j]
    }
--- Python
for i in range(n):
    for j in range(i + 1, n):
        pass  # use arr[i], arr[j]
```

## Common mistakes

> [!MISTAKE]
> Using the **same variable** in both loops: `for (i...) for (i...)`. The inner loop changes the outer counter, and the output goes wrong or never ends.

> [!MISTAKE]
> Putting the newline **inside** the inner loop: every item ends up on its own line.

> [!MISTAKE]
> In a matrix, mixing up rows and columns: `matrix[j][i]` instead of `matrix[i][j]`. Name them `r` and `c` if it helps.

## Quick check

```quiz
How many times does the innermost line run? `for (i = 0; i < 4; i++) for (j = 0; j < 5; j++) count++;`
- 9
+ 20
- 25
> 4 outer rounds × 5 inner rounds = 20.
```

```quiz
With `for (i = 0; i < 4; i++) for (j = i + 1; j < 4; j++)`, how many pairs are visited?
- 16
- 4
+ 6
> i=0: 3 pairs, i=1: 2, i=2: 1, i=3: 0. Total 6 = 4 × 3 / 2.
```
