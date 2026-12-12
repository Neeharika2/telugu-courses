## The problem

Given a year, say whether it is a **leap year** (has 29 days in February).

The rule:
- divisible by **400** → leap year
- otherwise, divisible by **100** → **not** a leap year
- otherwise, divisible by **4** → leap year
- otherwise → not a leap year

> [!EXAMPLE]
> 2024 → Leap
>
> 1900 → Not leap (divisible by 100 but not 400)
>
> 2000 → Leap (divisible by 400)
>
> 2023 → Not leap

## How to think about it

The rule has **exceptions inside exceptions**, so the order of checks is everything. Check the **most specific** rule first (400), then 100, then 4.

```flow
title: Leap year?
if: year % 400 == 0 => Leap
if: year % 100 == 0 => Not leap
if: year % 4 == 0 => Leap
else: Not leap
run: year = 2024 => 3
run: year = 1900 => 2
run: year = 2000 => 1
run: year = 2023 => else
```

The same rule as **one condition**:

```
(year % 4 == 0 && year % 100 != 0) || year % 400 == 0
```

Read it as: "divisible by 4 but not by 100, **or** divisible by 400".

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int year;
    cin >> year;
    bool leap = (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0);
    cout << (leap ? "Leap" : "Not leap") << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int year = new Scanner(System.in).nextInt();
        boolean leap = (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0);
        System.out.println(leap ? "Leap" : "Not leap");
    }
}
--- Python
year = int(input())
leap = (year % 4 == 0 and year % 100 != 0) or year % 400 == 0
print("Leap" if leap else "Not leap")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> Always test the four kinds of year: **2024** (div by 4), **1900** (div by 100, not 400), **2000** (div by 400), **2023** (none).

> [!TIP]
> Storing the result in a `bool` named `leap` makes the code read like the rule, and you can reuse it (for example, days in February = `leap ? 29 : 28`).

## Common mistakes

> [!MISTAKE]
> Only checking `year % 4 == 0`. That says 1900 was a leap year; it was not.

> [!MISTAKE]
> Checking 4 before 100 in an else-if chain. 1900 hits the `% 4` check first and wrongly answers Leap.

## Check yourself

```quiz
Is 2100 a leap year?
- Yes, it is divisible by 4
+ No
> 2100 is divisible by 100 but not by 400, so it is not a leap year.
```
