## The problem

Print a name **N times** using recursion, no loops.

> [!EXAMPLE]
> **Input:** name = "Ravi", N = 3
>
> **Output:**
>
> Ravi
>
> Ravi
>
> Ravi

## How to think about it

"Print N times" = "print once, then print N − 1 times". The base case is N = 0: print nothing.

```trace
title: printName("Ravi", 3)
lang: cpp
void printName(string name, int n) {
    if (n == 0) return;
    cout << name << "\n";
    printName(name, n - 1);
}
===
1 | call:"printName(3)" name="Ravi" n=3 |
3 | out:"Ravi\n" | Print once...
4 | | ...then ask for the remaining 2.
1 | call:"printName(2)" name="Ravi" n=2 |
3 | out:"Ravi\n" |
1 | call:"printName(1)" name="Ravi" n=1 |
3 | out:"Ravi\n" |
1 | call:"printName(0)" name="Ravi" n=0 |
2 | ret | n = 0: stop.
5 | ret |
5 | ret |
5 | ret | Three lines printed, four calls made.
```

## Code

```code
--- C++
#include <iostream>
#include <string>
using namespace std;

void printName(const string& name, int n) {
    if (n == 0) return;
    cout << name << "\n";
    printName(name, n - 1);
}

int main() {
    string name;
    int n;
    cin >> name >> n;
    printName(name, n);
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    static void printName(String name, int n) {
        if (n == 0) return;
        System.out.println(name);
        printName(name, n - 1);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.next();
        int n = sc.nextInt();
        printName(name, n);
    }
}
--- Python
def print_name(name: str, n: int) -> None:
    if n == 0:
        return
    print(name)
    print_name(name, n - 1)

name = input()
n = int(input())
print_name(name, n)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(N)** |
| Space | **O(N)** call stack |

## Important points

> [!TIP]
> This is the "hello world" of recursion. If you can explain why it stops (n gets smaller each call and the base case is n == 0), you understand the core idea.

> [!WARNING]
> Try N = 100000 in Python: you'll hit `RecursionError` (default limit 1000). In C++ and Java, very large N overflows the stack too. For simple repetition, a loop is the better tool. Recursion is for learning, and for problems that are naturally recursive.

## Common mistakes

> [!MISTAKE]
> Calling `printName(name, n)` instead of `n - 1`: the problem never gets smaller, so it never stops.

## Check yourself

```quiz
printName("A", 0) prints how many lines?
+ 0
- 1
> The base case returns immediately.
```
