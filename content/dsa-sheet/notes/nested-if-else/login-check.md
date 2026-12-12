## The problem

A login form checks the **username first**. Only if the username exists does it check the **password**. Print one of: "Welcome", "Wrong password", or "User not found".

> [!EXAMPLE]
> Correct username and password → Welcome
>
> Correct username, wrong password → Wrong password
>
> Unknown username → User not found

## How to think about it

The password question **only makes sense once the user is found**, which is exactly what nested ifs are for. Each level has its **own** failure message.

```trace
title: username = "ravi", password = "abc"
lang: cpp
string user = "ravi", pass = "abc";
if (user == "ravi") {
    if (pass == "s3cret") cout << "Welcome";
    else cout << "Wrong password";
} else {
    cout << "User not found";
}
===
1 | user="ravi" pass="abc" | What the person typed.
2 | | Outer check: the user exists. Go inside.
3 | | Inner check: "abc" is not the saved password.
4 | out:"Wrong password" | The inner else runs. The outer else is skipped.
```

## Code

```code
--- C++
#include <iostream>
#include <string>
using namespace std;

int main() {
    const string SAVED_USER = "ravi";
    const string SAVED_PASS = "s3cret";

    string user, pass;
    cin >> user >> pass;

    if (user == SAVED_USER) {
        if (pass == SAVED_PASS) cout << "Welcome";
        else                    cout << "Wrong password";
    } else {
        cout << "User not found";
    }
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        final String SAVED_USER = "ravi";
        final String SAVED_PASS = "s3cret";

        Scanner sc = new Scanner(System.in);
        String user = sc.next(), pass = sc.next();

        if (user.equals(SAVED_USER)) {
            if (pass.equals(SAVED_PASS)) System.out.println("Welcome");
            else                         System.out.println("Wrong password");
        } else {
            System.out.println("User not found");
        }
    }
}
--- Python
SAVED_USER = "ravi"
SAVED_PASS = "s3cret"

user, password = input().split()
if user == SAVED_USER:
    if password == SAVED_PASS:
        print("Welcome")
    else:
        print("Wrong password")
else:
    print("User not found")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(L)**, L = length of the strings being compared |
| Space | **O(1)** |

## Important points

> [!WARNING]
> **In Java, compare strings with `.equals()`, never `==`.** `==` checks whether two variables point to the same object in memory, not whether the text is the same. It can say false for two identical strings.

> [!NOTE]
> Real websites deliberately say "Wrong username **or** password" for both failures, so an attacker cannot find out which usernames exist. Here we show both messages to practise nesting.

## Common mistakes

> [!MISTAKE]
> Checking the password even when the user is not found. It wastes work and, in real systems, leaks information.

## Check yourself

```quiz
In Java, `String a = new String("hi"); String b = new String("hi");` What is `a == b`?
- true
+ false
> They are two different objects, so == is false. a.equals(b) is true.
```
