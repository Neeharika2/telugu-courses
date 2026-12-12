## The problem

Read marks (0–100) and print the grade:

| Marks | Grade |
| --- | --- |
| 90 and above | A |
| 80 – 89 | B |
| 70 – 79 | C |
| 60 – 69 | D |
| below 60 | F |

> [!EXAMPLE]
> **Input:** 84 → **Output:** B

## How to think about it

The ranges are **one after another**, so an else-if chain is perfect. Check from the **top grade down**. Each `else if` only runs when every check above it failed, so you do not need to write the upper limit:

- `else if (marks >= 80)` already knows `marks < 90`, because the first check failed.

```flow
title: Grade from marks
if: marks >= 90 => A
if: marks >= 80 => B
if: marks >= 70 => C
if: marks >= 60 => D
else: F
run: marks = 84 => 2
run: marks = 90 => 1
run: marks = 61 => 4
run: marks = 45 => else
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int marks;
    cin >> marks;

    if (marks >= 90)      cout << "A";
    else if (marks >= 80) cout << "B";
    else if (marks >= 70) cout << "C";
    else if (marks >= 60) cout << "D";
    else                  cout << "F";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int marks = new Scanner(System.in).nextInt();
        char grade;
        if (marks >= 90)      grade = 'A';
        else if (marks >= 80) grade = 'B';
        else if (marks >= 70) grade = 'C';
        else if (marks >= 60) grade = 'D';
        else                  grade = 'F';
        System.out.println(grade);
    }
}
--- Python
marks = int(input())

if marks >= 90:
    print("A")
elif marks >= 80:
    print("B")
elif marks >= 70:
    print("C")
elif marks >= 60:
    print("D")
else:
    print("F")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)**: at most 4 comparisons |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> Test the **boundaries**: 90, 89, 80, 79, 60, 59, 0 and 100. Most bugs in range problems are at the edges (`>` vs `>=`).

> [!TIP]
> If the input might be invalid (like -5 or 120), check that **first**: `if (marks < 0 || marks > 100) print "Invalid"`.

## Common mistakes

> [!MISTAKE]
> Checking from the bottom up with `>=`: `if (marks >= 60) D else if (marks >= 70) C ...`. Everyone with 60+ gets D.

> [!MISTAKE]
> Separate `if`s instead of `else if`: 95 would print A, B, C and D.

## Check yourself

```quiz
Marks = 80. Which grade?
- A
+ B
- C
> 80 >= 90 fails, 80 >= 80 is true, so B. Boundaries belong to the higher grade here because of >=.
```
