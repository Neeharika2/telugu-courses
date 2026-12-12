## The problem

The first line has a number (an age). The second line has a **full name with spaces**, like `Ravi Kumar Reddy`. Read both and print them.

> [!EXAMPLE]
> **Input:**
>
> `21`
>
> `Ravi Kumar Reddy`
>
> **Output:** Ravi Kumar Reddy is 21

## How to think about it

`cin >> s` reads **one word**: it stops at the first space. To read a whole line you need `getline(cin, s)` (C++) or `nextLine()` (Java).

But mixing them has a trap. After `cin >> age` reads `21`, the **Enter key (new line) is still waiting** in the input. The next `getline` sees that new line straight away and returns an **empty string**.

```trace
title: The leftover new line
lang: cpp
int age; string name;
cin >> age;
getline(cin, name);
===
1 | age=? name="" | The input waiting is: 21⏎Ravi Kumar Reddy⏎
2 | age=21 | cin reads 21 and stops. Still waiting: ⏎Ravi Kumar Reddy⏎
3 | name="" | getline reads up to the first ⏎, which comes immediately. Empty name!
```

**The fix:** throw away the rest of the first line before calling `getline`.

```trace
title: The fix: ignore the leftover new line
lang: cpp
int age; string name;
cin >> age;
cin.ignore();
getline(cin, name);
===
1 | age=? name="" | Same input: 21⏎Ravi Kumar Reddy⏎
2 | age=21 | Still waiting: ⏎Ravi Kumar Reddy⏎
3 | | cin.ignore() throws away one character: the ⏎.
4 | name="Ravi Kumar Reddy" | Now getline reads the real line.
```

## Code

```code
--- C++
#include <iostream>
#include <string>
using namespace std;

int main() {
    int age;
    string name;
    cin >> age;
    cin.ignore();              // skip the new line after the number
    getline(cin, name);        // reads the whole line, spaces included
    cout << name << " is " << age << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int age = sc.nextInt();
        sc.nextLine();                 // skip the rest of the first line
        String name = sc.nextLine();   // reads the whole line
        System.out.println(name + " is " + age);
    }
}
--- Python
age = int(input())
name = input()          # input() always reads a full line: no trap here
print(name, "is", age)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(L)**, L = length of the line |
| Space | **O(L)** |

## Important points

> [!IMPORTANT]
> The trap appears whenever a **word/number read** (`cin >>`, `nextInt()`) is followed by a **line read** (`getline`, `nextLine()`). Always add `cin.ignore()` / `sc.nextLine()` in between.

> [!TIP]
> If there may be extra spaces after the number, `cin >> ws` (skip all whitespace) is safer than `cin.ignore()`: `getline(cin >> ws, name);`.

## Common mistakes

> [!MISTAKE]
> Using `cin >> name` for a full name. It only reads "Ravi".

## Check yourself

```quiz
After `cin >> n;`, why does the next `getline(cin, s)` return an empty string?
- getline is broken
+ The new line after n is still in the input, and getline stops at it
- n is too big
> cin >> leaves the Enter key in the input. getline reads up to that new line, which is right there.
```
