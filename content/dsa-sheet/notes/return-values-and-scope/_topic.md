## Return values

`return` does two things at once: it **sends a value back** to the caller and **ends the function** right there.

```code
--- C++
int absolute(int x) {
    if (x < 0) return -x;   // ends here for negatives
    return x;               // only reached when x >= 0
}
--- Java
static int absolute(int x) {
    if (x < 0) return -x;
    return x;
}
--- Python
def absolute(x):
    if x < 0:
        return -x
    return x
```

| Return type | What comes back | Example |
| --- | --- | --- |
| `int`, `double`, `bool`, ... | one value of that type | `isPrime(7)` → true |
| `void` (C++/Java) | nothing; `return;` just ends early | `printArray(arr)` |
| Python | any value; `None` if there is no `return` | |

**One function returns one value.** To give back two things (like min **and** max), return a pair/array/object, or (in C++) write into reference parameters. See "Return both the min and the max".

## Scope: where a variable lives

A variable's **scope** is the part of the code where it exists. The rule in C++ and Java: a variable lives from its declaration **to the closing `}` of the block** it was declared in.

```trace
title: Variables appear and disappear
lang: cpp
int main() {
    int a = 1;
    if (a > 0) {
        int b = 2;
        cout << a + b;
    }
    for (int i = 0; i < 1; i++) { }
    cout << a;
}
===
2 | a=1 | a lives until the end of main.
4 | b=2 | b is created inside the if block.
5 | out:"3" | Inside the block, both a and b are visible.
6 | -b | The } of the if block: b is destroyed. Using b below is a compile error.
7 | i=0 | i exists only inside the for loop.
7 | -i | The loop ends, and i is gone too.
8 | out:"1" | a is still alive.
```

| Kind | Declared | Lives |
| --- | --- | --- |
| **local** | inside a function or block | until that block's `}` |
| **parameter** | in the function's `( )` | until the function returns |
| **global** | outside all functions | the whole program |

## Each call has its own locals

Two different functions can both have a variable named `x`. They are **different boxes**: each call gets a fresh frame, and a function **cannot see** another function's locals.

```trace
title: Two x's that never meet
lang: cpp
void change(int x) {
    x = 100;
}
int main() {
    int x = 5;
    change(x);
    cout << x;
}
===
5 | x=5 | main's x.
6 | |
1 | call:"change(5)" x=5 | change gets its own x, a copy holding 5.
2 | x=100 | Only change's x becomes 100.
3 | ret | change's frame is thrown away, along with its x.
7 | out:"5" | main's x was never touched.
```

## Shadowing

If an inner block declares a variable with the **same name** as an outer one, the inner one **hides** (shadows) the outer one inside that block. This is legal but confusing. Avoid it.

## Python's scope rules

Python has **function** scope, not block scope: a variable created inside an `if` or `for` is still visible after it, until the function ends. To **assign** to a global variable inside a function, you must write `global name` first.

## Important points

> [!TIP]
> **Declare variables in the smallest scope that works.** A loop counter should live only in the loop. Fewer live variables means fewer bugs.

> [!WARNING]
> **Avoid global variables** for passing data around. Any function can change them, so bugs become hard to trace. Pass parameters and return values instead. (On LeetCode, globals also keep their values between test cases unless you reset them!)

## Common mistakes

> [!MISTAKE]
> Using a variable after its block has ended: `for (int i = 0; ...) {} cout << i;` doesn't compile in C++/Java.

> [!MISTAKE]
> Forgetting a `return` on some path: `int sign(int x) { if (x > 0) return 1; if (x < 0) return -1; }` returns garbage for 0 in C++. Make sure **every path** returns.

## Quick check

```quiz
`int f() { int count = 0; count++; return count; }` What do three calls f(), f(), f() return?
+ 1, 1, 1
- 1, 2, 3
- 0, 0, 0
> count is a local: a fresh one is created at 0 on every call.
```
