## The problem

Print the multiplication tables of 1 to 10 as a **grid**: row `i`, column `j` shows `i × j`.

```text
   1   2   3   4   5   6   7   8   9  10
   2   4   6   8  10  12  14  16  18  20
   3   6   9  12  15  18  21  24  27  30
  ...
  10  20  30  40  50  60  70  80  90 100
```

## How to think about it

A grid is rows of columns: the **outer** loop picks the row `i`, the **inner** loop walks the columns `j`, and after each row you print a **new line**.

To keep columns lined up, print every number in the **same width** (4 characters here).

```trace
title: A 3 × 3 version
lang: cpp
for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= 3; j++) {
        cout << setw(4) << i * j;
    }
    cout << "\n";
}
===
1 | i=1 | Row 1.
2 | j=1 |
3 | out:"   1" | Padded to width 4.
2 | j=2 |
3 | out:"   2" |
2 | j=3 |
3 | out:"   3" |
5 | -j out:"\n" | End of row 1.
1 | i=2 | Row 2.
2 | j=1 |
3 | out:"   2" |
2 | j=2 |
3 | out:"   4" |
2 | j=3 |
3 | out:"   6" |
5 | -j out:"\n" |
1 | i=3 |
2 | j=1 |
3 | out:"   3" |
2 | j=2 |
3 | out:"   6" |
2 | j=3 |
3 | out:"   9" |
5 | -j out:"\n" | The grid is complete.
```

## Code

```code
--- C++
#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    for (int i = 1; i <= 10; i++) {
        for (int j = 1; j <= 10; j++) {
            cout << setw(4) << i * j;
        }
        cout << "\n";
    }
    return 0;
}
--- Java
public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 10; i++) {
            for (int j = 1; j <= 10; j++) {
                System.out.printf("%4d", i * j);
            }
            System.out.println();
        }
    }
}
--- Python
for i in range(1, 11):
    for j in range(1, 11):
        print(f"{i * j:4}", end="")
    print()
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n²)** for an n × n grid (100 cells here) |
| Space | **O(1)** |

## Important points

> [!TIP]
> Pattern problems (star triangles, number pyramids) all use this shape. The trick is to describe **row i** in words first ("row i has i stars"), then turn that into the inner loop's limit.

> [!NOTE]
> `setw(4)`, `%4d` and `{x:4}` all mean "use at least 4 characters, padding on the left". See Print a neat table in the Input and output topic.

## Common mistakes

> [!MISTAKE]
> Printing the newline inside the inner loop: you get one number per line.

## Check yourself

```quiz
How many numbers does the full 10 × 10 grid print?
- 20
+ 100
- 55
> 10 rows × 10 columns.
```
