## The problem

Read a number from 1 to 7 and print the day name (1 = Monday ... 7 = Sunday). Print "Invalid day" for anything else.

> [!EXAMPLE]
> 3 → Wednesday
>
> 9 → Invalid day

## How to think about it

Seven fixed values, each with its own answer, plus "anything else": a switch with seven cases and a `default`.

```trace
title: day = 6
lang: cpp
int day = 6;
switch (day) {
    case 1: cout << "Monday"; break;
    case 2: cout << "Tuesday"; break;
    case 3: cout << "Wednesday"; break;
    case 4: cout << "Thursday"; break;
    case 5: cout << "Friday"; break;
    case 6: cout << "Saturday"; break;
    case 7: cout << "Sunday"; break;
    default: cout << "Invalid day";
}
===
1 | day=6 | The input.
2 | | The switch jumps straight to the matching case. It does not test cases 1 to 5 one by one.
8 | out:"Saturday" | Print the name.
8 | | break: leave the switch.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int day;
    cin >> day;
    switch (day) {
        case 1: cout << "Monday"; break;
        case 2: cout << "Tuesday"; break;
        case 3: cout << "Wednesday"; break;
        case 4: cout << "Thursday"; break;
        case 5: cout << "Friday"; break;
        case 6: cout << "Saturday"; break;
        case 7: cout << "Sunday"; break;
        default: cout << "Invalid day";
    }
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int day = new Scanner(System.in).nextInt();
        String name = switch (day) {        // Java 14+ switch expression
            case 1 -> "Monday";
            case 2 -> "Tuesday";
            case 3 -> "Wednesday";
            case 4 -> "Thursday";
            case 5 -> "Friday";
            case 6 -> "Saturday";
            case 7 -> "Sunday";
            default -> "Invalid day";
        };
        System.out.println(name);
    }
}
--- Python
day = int(input())
names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
print(names[day - 1] if 1 <= day <= 7 else "Invalid day")
```

## A better way: a lookup array

When each case just **returns a value**, an array is shorter than a switch: put the answers in order and use the number as the index (minus 1, because arrays start at 0). The Python version above does this.

```boxes
title: names[day - 1]
names[0] = "Monday" : day 1
names[1] = "Tuesday" : day 2
names[5] = "Saturday" : day 6
names[6] = "Sunday" : day 7
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> When a switch only maps numbers to values, consider an **array** (or a map). Less code, and fewer places for a missing `break`.

> [!IMPORTANT]
> With the array, **check the range first**. `names[8]` is out of bounds: undefined behaviour in C++, an exception in Java and Python.

## Common mistakes

> [!MISTAKE]
> Forgetting the `- 1`: `names[day]` gives Tuesday for day 1, and crashes for day 7.

## Check yourself

```quiz
With `names = ["Mon", "Tue", ..., "Sun"]`, which index holds the name for day 5?
- 5
+ 4
- 6
> Arrays start at index 0, so day d is at index d − 1.
```
