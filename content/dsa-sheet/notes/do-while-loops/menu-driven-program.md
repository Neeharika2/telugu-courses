## The problem

Show a menu again and again until the user chooses **Exit**:

```
1. Add
2. Subtract
3. Exit
```

For 1 or 2, read two numbers and print the result. For anything else, show "Invalid choice".

## How to think about it

Two tools you already know fit together:

- a **do-while** loop, because the menu must be shown **at least once**;
- a **switch** on the choice, because the choice is one of a few fixed values.

The loop repeats **while choice != 3**.

```trace
title: User picks 1 (with 4 and 6), then 7, then 3
lang: cpp
int choice;
do {
    cout << "1.Add 2.Subtract 3.Exit: ";
    cin >> choice;
    switch (choice) {
        case 1: /* read a, b */ cout << a + b; break;
        case 2: cout << a - b; break;
        case 3: cout << "Bye"; break;
        default: cout << "Invalid choice";
    }
} while (choice != 3);
===
3 | out:"1.Add 2.Subtract 3.Exit: " | Round 1 always shows the menu.
4 | choice=1 |
6 | a=4 b=6 out:"10\n" | Add.
11 | | 1 != 3: show the menu again.
3 | out:"1.Add 2.Subtract 3.Exit: " |
4 | choice=7 |
9 | out:"Invalid choice\n" | No case for 7: default.
11 | | 7 != 3: again.
3 | out:"1.Add 2.Subtract 3.Exit: " |
4 | choice=3 |
8 | out:"Bye" |
11 | | 3 != 3 is false. The program ends.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int choice;
    do {
        cout << "\n1. Add\n2. Subtract\n3. Exit\nChoice: ";
        cin >> choice;
        switch (choice) {
            case 1: {
                int a, b;
                cin >> a >> b;
                cout << "Result: " << a + b << "\n";
                break;
            }
            case 2: {
                int a, b;
                cin >> a >> b;
                cout << "Result: " << a - b << "\n";
                break;
            }
            case 3:
                cout << "Bye\n";
                break;
            default:
                cout << "Invalid choice\n";
        }
    } while (choice != 3);
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int choice;
        do {
            System.out.print("\n1. Add\n2. Subtract\n3. Exit\nChoice: ");
            choice = sc.nextInt();
            switch (choice) {
                case 1 -> {
                    int a = sc.nextInt(), b = sc.nextInt();
                    System.out.println("Result: " + (a + b));
                }
                case 2 -> {
                    int a = sc.nextInt(), b = sc.nextInt();
                    System.out.println("Result: " + (a - b));
                }
                case 3 -> System.out.println("Bye");
                default -> System.out.println("Invalid choice");
            }
        } while (choice != 3);
    }
}
--- Python
while True:
    choice = int(input("\n1. Add\n2. Subtract\n3. Exit\nChoice: "))
    if choice == 3:
        print("Bye")
        break
    elif choice in (1, 2):
        a, b = map(int, input().split())
        print("Result:", a + b if choice == 1 else a - b)
    else:
        print("Invalid choice")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(k)**, k = choices the user makes |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> In C++, a case that **declares variables** needs braces `case 1: { int a, b; ... }`. Without them you get "jump to case label".

> [!TIP]
> Bank-account, library and student-record programs in college labs all use this exact skeleton: **do-while + switch**. Learn it once and reuse it.

## Common mistakes

> [!MISTAKE]
> Writing `(a + b)` without brackets inside a Java string: `"Result: " + a + b` prints "Result: 46" for 4 and 6, joining them as text.

## Check yourself

```quiz
If the user types 3 straight away, how many times is the menu shown?
+ 1
- 0
- 2
> do-while always runs the body once, then 3 != 3 is false.
```
