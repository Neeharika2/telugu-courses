## The problem

Read two numbers and an operator (`+ - * /`). Print the result. Handle **division by zero** and **unknown operators**.

> [!EXAMPLE]
> 8 + 2 → 10
>
> 8 / 0 → Cannot divide by zero
>
> 8 ^ 2 → Unknown operator

## How to think about it

The operator is **one character** compared with **fixed values**, which is exactly what a switch is for. Each case does one calculation, then `break`s. `default` catches anything else.

Division needs an **extra check inside its case**: dividing by zero would crash (ints) or give infinity (doubles).

```trace
title: 8 / 0
lang: cpp
double a = 8, b = 0; char op = '/';
switch (op) {
    case '+': cout << a + b; break;
    case '-': cout << a - b; break;
    case '*': cout << a * b; break;
    case '/':
        if (b == 0) cout << "Cannot divide by zero";
        else cout << a / b;
        break;
    default: cout << "Unknown operator";
}
===
1 | a=8 b=0 op='/' | The input.
2 | | Look up op: jump straight to case '/'.
6 | | Inside the case, check the divisor first.
7 | out:"Cannot divide by zero" | b is 0, so no division happens.
9 | | break: leave the switch. default is not run.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    double a, b;
    char op;
    cin >> a >> op >> b;          // input like: 8 / 2

    switch (op) {
        case '+': cout << a + b; break;
        case '-': cout << a - b; break;
        case '*': cout << a * b; break;
        case '/':
            if (b == 0) cout << "Cannot divide by zero";
            else        cout << a / b;
            break;
        default:
            cout << "Unknown operator";
    }
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double a = sc.nextDouble();
        char op = sc.next().charAt(0);
        double b = sc.nextDouble();

        switch (op) {
            case '+': System.out.println(a + b); break;
            case '-': System.out.println(a - b); break;
            case '*': System.out.println(a * b); break;
            case '/':
                if (b == 0) System.out.println("Cannot divide by zero");
                else        System.out.println(a / b);
                break;
            default:
                System.out.println("Unknown operator");
        }
    }
}
--- Python
a, op, b = input().split()
a, b = float(a), float(b)

match op:
    case "+":
        print(a + b)
    case "-":
        print(a - b)
    case "*":
        print(a * b)
    case "/":
        print("Cannot divide by zero" if b == 0 else a / b)
    case _:
        print("Unknown operator")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> Always ask "**what input breaks this?**". Here: dividing by zero, and an operator you did not expect. Interviewers notice when you handle these without being told.

> [!TIP]
> The same switch-on-a-character idea is the heart of "Evaluate Reverse Polish Notation" (LeetCode 150), a common stack problem.

## Common mistakes

> [!MISTAKE]
> Forgetting `break` after `case '+'`: 8 + 2 would print 10, then 6, then 16, and so on.

## Check yourself

```quiz
Without the `b == 0` check, what does `8.0 / 0.0` give in C++ or Java (doubles)?
- A crash
+ inf (Infinity)
- 0
> Floating-point division by zero gives infinity. Integer division by zero crashes. Either way, check first.
```
