## The problem

Read a month number (1–12) and print how many days it has (use 28 for February, or 29 in a leap year if a year is given).

> [!EXAMPLE]
> 4 → 30
>
> 7 → 31
>
> 2 → 28

## How to think about it

There are only three answers, shared by many months:

| Days | Months |
| --- | --- |
| 31 | 1, 3, 5, 7, 8, 10, 12 |
| 30 | 4, 6, 9, 11 |
| 28 / 29 | 2 |

Writing twelve separate cases would repeat the same line again and again. Instead, use **fall-through on purpose**: stack the case labels that share an answer, and write the answer once.

```trace
title: month = 9
lang: cpp
int month = 9;
switch (month) {
    case 1: case 3: case 5: case 7: case 8: case 10: case 12:
        cout << 31; break;
    case 4: case 6: case 9: case 11:
        cout << 30; break;
    case 2:
        cout << 28; break;
    default: cout << "Invalid month";
}
===
1 | month=9 | The input.
5 | | Jump to the label case 9, in the second group.
6 | out:"30" | Run the group's shared line...
6 | | ...then break. Cases 2 and default are not run.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int month, year;
    cin >> month >> year;
    bool leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;

    switch (month) {
        case 1: case 3: case 5: case 7: case 8: case 10: case 12:
            cout << 31; break;
        case 4: case 6: case 9: case 11:
            cout << 30; break;
        case 2:
            cout << (leap ? 29 : 28); break;
        default:
            cout << "Invalid month";
    }
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int month = sc.nextInt(), year = sc.nextInt();
        boolean leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;

        int days = switch (month) {
            case 1, 3, 5, 7, 8, 10, 12 -> 31;
            case 4, 6, 9, 11 -> 30;
            case 2 -> leap ? 29 : 28;
            default -> -1;
        };
        System.out.println(days == -1 ? "Invalid month" : String.valueOf(days));
    }
}
--- Python
month, year = map(int, input().split())
leap = (year % 4 == 0 and year % 100 != 0) or year % 400 == 0

match month:
    case 1 | 3 | 5 | 7 | 8 | 10 | 12:
        print(31)
    case 4 | 6 | 9 | 11:
        print(30)
    case 2:
        print(29 if leap else 28)
    case _:
        print("Invalid month")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> Grouping cases is the **one good use of fall-through**. Keep the grouped labels on one line so a reader sees at once that they share the code.

> [!NOTE]
> A lookup array works here too: `int days[] = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};` then `days[month - 1]`, plus 1 for February in a leap year.

## Common mistakes

> [!MISTAKE]
> Forgetting the `break` after the 31-day group: month 1 would print 31 and then 30 and 28.

## Check yourself

```quiz
How many days does month 8 (August) have?
+ 31
- 30
> July (7) and August (8) both have 31 days, which is why 8 is in the first group.
```
