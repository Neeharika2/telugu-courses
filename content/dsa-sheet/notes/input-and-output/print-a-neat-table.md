## The problem

Read N students, each with a name and marks. Print them as a **neat table**: names left-aligned in a column 10 characters wide, and marks right-aligned in a column 5 wide.

> [!EXAMPLE]
> **Input:** `3`, then `Ravi 87`, `Sita 92`, `Krishna 8`
>
> **Output:**
>
> ```text
> Ravi         87
> Sita         92
> Krishna       8
> ```

## How to think about it

To line up columns, every value must take the **same width**, padded with spaces. All three languages let you set a width:

| | Left-aligned, width 10 | Right-aligned, width 5 |
| --- | --- | --- |
| C++ | `left << setw(10) << name` | `right << setw(5) << marks` |
| printf (C, C++, Java) | `%-10s` | `%5d` |
| Python | `f"{name:<10}"` | `f"{marks:>5}"` |

`setw` applies only to the **next** value printed, so you write it before each column.

```boxes
title: One printed row, cell by cell
name = "Ravi␣␣␣␣␣␣" : width 10 : left-aligned, padded right
marks = "␣␣␣87" : width 5 : right-aligned, padded left
```

## Code

```code
--- C++
#include <iostream>
#include <iomanip>
#include <string>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        string name;
        int marks;
        cin >> name >> marks;
        cout << left << setw(10) << name
             << right << setw(5) << marks << "\n";
    }
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            String name = sc.next();
            int marks = sc.nextInt();
            System.out.printf("%-10s%5d%n", name, marks);
        }
    }
}
--- Python
n = int(input())
for _ in range(n):
    name, marks = input().split()
    print(f"{name:<10}{int(marks):>5}")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(N)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> Numbers are usually right-aligned so the units, tens and hundreds line up. Text is usually left-aligned.

> [!NOTE]
> If a value is **longer** than the width, it is printed in full, and the column gets pushed. Choose a width larger than the longest value.

## Common mistakes

> [!MISTAKE]
> Writing `setw(10)` once and expecting it to apply to every value. In C++ it resets after one value. (`left`/`right` do stay on.)

## Check yourself

```quiz
What does `printf("%5d|", 42)` print?
- 42␣␣␣|
+ ␣␣␣42| (three spaces, then 42)
- 00042|
> %5d pads on the left with spaces to a width of 5, so numbers line up on the right.
```
