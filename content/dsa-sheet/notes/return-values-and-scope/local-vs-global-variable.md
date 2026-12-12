## The problem

Predict the output. A **global** `x` and a **local** `x` share a name.

```code
--- C++
#include <iostream>
using namespace std;

int x = 10;                 // global

void show() {
    cout << x << " ";       // which x?
}

int main() {
    int x = 5;              // local to main
    cout << x << " ";
    show();
    x = 7;
    cout << x << " ";
    show();
    return 0;
}
--- Java
public class Main {
    static int x = 10;              // class-level ("global")

    static void show() {
        System.out.print(x + " ");
    }

    public static void main(String[] args) {
        int x = 5;                  // local to main
        System.out.print(x + " ");
        show();
        x = 7;
        System.out.print(x + " ");
        show();
    }
}
--- Python
x = 10                  # global

def show():
    print(x, end=" ")

def main():
    x = 5               # local to main
    print(x, end=" ")
    show()
    x = 7
    print(x, end=" ")
    show()

main()
```

> [!EXAMPLE]
> **Output:** 5 10 7 10

## How to think about it

When code uses a name, the language looks for it **from the inside out**: first in the current function's locals, then in the global scope.

- Inside `main`, a local `x` exists, so `x` means **main's** x (it **shadows** the global).
- Inside `show`, there is **no** local x. It cannot see main's locals, so `x` means the **global** x.

```trace
title: Global x and main's x
lang: cpp
frame: main
int x = 10;
void show() { cout << x << " "; }
int main() {
    int x = 5;
    cout << x << " ";
    show();
    x = 7;
    cout << x << " ";
    show();
}
===
1 | globalX=10 | The global x (shown here as globalX) exists before main starts.
4 | x=5 | main's own x. Inside main, it hides the global one.
5 | out:"5 " | main's x.
6 | |
2 | call:"show()" | show has no local x, and can't see main's...
2 | out:"10 " | ...so it uses the global: 10.
6 | ret |
7 | x=7 | Changes main's x only. The global is still 10.
8 | out:"7 " |
2 | call:"show()" |
2 | out:"10 " | The global never changed.
9 | ret |
```

## Important points

> [!IMPORTANT]
> A function **can't see another function's local variables**. `show` doesn't know `main`'s x exists. Data moves between functions only through **parameters and return values** (or globals).

> [!NOTE]
> In C++, you can reach the hidden global explicitly with `::x`. In Python, assigning to a global inside a function needs `global x`; without it, `x = 7` creates a new local.

> [!TIP]
> In real code, avoid giving a local the same name as a global. Shadowing questions are popular in tests and MCQs exactly because the result surprises people.

## Common mistakes

> [!MISTAKE]
> Thinking `show()` prints main's value (5 and then 7). Scope is decided by **where the code is written**, not by who called it.

## Check yourself

```quiz
If main did `x = 7;` but had NO local x of its own (no `int x = 5;`), what would the second show() print?
- 10
+ 7
> Without a local x, main's `x = 7` changes the global, which show then prints.
```
