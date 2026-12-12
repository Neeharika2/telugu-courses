## The problem

Ask the user for their age. If it is not between **1 and 120**, show an error and **ask again**, until a valid age is entered.

> [!EXAMPLE]
> Enter age: -5 → Invalid, try again.
>
> Enter age: 200 → Invalid, try again.
>
> Enter age: 21 → Age saved: 21

## How to think about it

You **must ask at least once**: there is nothing to check before the first answer. That is exactly what a do-while gives you: ask, then check, then repeat if needed.

```trace
title: User types -5, 200, 21
lang: cpp
int age;
do {
    cout << "Enter age: ";
    cin >> age;
    if (age < 1 || age > 120) cout << "Invalid, try again.\n";
} while (age < 1 || age > 120);
cout << "Age saved: " << age;
===
1 | | age has no value yet. A while loop could not check it.
3 | out:"Enter age: " | Round 1: always runs.
4 | age=-5 |
5 | out:"Invalid, try again.\n" |
6 | | -5 < 1: invalid, so repeat.
3 | out:"Enter age: " |
4 | age=200 |
5 | out:"Invalid, try again.\n" |
6 | | 200 > 120: repeat.
3 | out:"Enter age: " |
4 | age=21 |
5 | | 21 is in range: no error.
6 | | Condition is false: leave the loop.
7 | out:"Age saved: 21" |
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int age;
    do {
        cout << "Enter age: ";
        cin >> age;
        if (age < 1 || age > 120) cout << "Invalid, try again.\n";
    } while (age < 1 || age > 120);
    cout << "Age saved: " << age << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int age;
        do {
            System.out.print("Enter age: ");
            age = sc.nextInt();
            if (age < 1 || age > 120) System.out.println("Invalid, try again.");
        } while (age < 1 || age > 120);
        System.out.println("Age saved: " + age);
    }
}
--- Python
while True:
    age = int(input("Enter age: "))
    if 1 <= age <= 120:
        break
    print("Invalid, try again.")
print("Age saved:", age)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(k)**, k = attempts the user makes |
| Space | **O(1)** |

## Important points

> [!TIP]
> Put the valid range in **one place** (a helper `isValid(age)` or named constants) so the error check and the loop condition can't drift apart.

> [!WARNING]
> If the user types letters instead of a number, `cin` fails and the loop can spin forever. Real programs also check that reading succeeded (`if (!(cin >> age))`). In Python, `int("abc")` raises `ValueError`; catch it with `try / except`.

## Common mistakes

> [!MISTAKE]
> Writing the condition the wrong way round: `while (age >= 1 && age <= 120)` repeats when the age is **valid**. The loop condition must describe "**keep asking**", that is, the invalid case.

## Check yourself

```quiz
The user types 50 first. How many times is "Enter age: " shown?
+ 1
- 2
- 0
> The body runs once, 50 is valid, and the loop ends.
```
