## What a function is

A **function** is a named block of code that does one job. You write it **once** and **call** it whenever you need that job done.

Think of a juice machine: you put fruit in (**parameters**), it does its work inside (the **body**), and juice comes out (the **return value**). You don't need to know how it works inside to use it.

```code
--- C++
// return type   name    parameters
int              square (int x) {
    return x * x;          // the value sent back
}

int main() {
    int a = square(5);     // a call: a = 25
    cout << square(3) + 1; // 10
}
--- Java
static int square(int x) {
    return x * x;
}

public static void main(String[] args) {
    int a = square(5);
    System.out.println(square(3) + 1);
}
--- Python
def square(x):
    return x * x

a = square(5)
print(square(3) + 1)
```

| Part | Example | Meaning |
| --- | --- | --- |
| return type | `int` | what kind of value comes back (`void` = nothing) |
| name | `square` | what you call it by; use a verb: `isPrime`, `findMax` |
| parameters | `(int x)` | the inputs, as variables inside the function |
| arguments | `square(5)` | the actual values you pass in a call |
| `return` | `return x * x;` | sends a value back **and ends the function** |

## What happens during a call

Each call gets its **own box of variables** (a **stack frame**). When the function returns, its box is thrown away and the program continues **right where the call was**.

```trace
title: Calling a function
lang: cpp
frame: main
int square(int x) {
    return x * x;
}
int main() {
    int a = 4;
    int b = square(a) + 1;
    cout << b;
}
===
5 | a=4 | main starts. Its frame holds a.
6 | | main reaches the call square(a)...
1 | call:"square(4)" x=4 | ...a new frame opens. x is a copy of a: 4.
2 | | Compute 4 × 4 = 16 and return it.
6 | ret b=17 | square's frame is gone. Back in main: 16 + 1 = 17.
7 | out:"17" |
```

## Why use functions?

- **No repetition.** Write `isPrime` once, use it in ten places. Fix a bug once.
- **Readable code.** `if (isPrime(n))` says what it does; twelve lines of loop don't.
- **Testable.** You can check a small function on its own.
- **It's how DSA problems are asked.** LeetCode gives you a function to complete: inputs as parameters, answer as the return value.

## void functions

A function that **does** something (prints, changes things) but gives back no value has return type `void` (in Python, it simply has no `return` value; it returns `None`).

```code
--- C++
void greet(string name) {
    cout << "Hello, " << name << "\n";
}
greet("Asha");
--- Java
static void greet(String name) {
    System.out.println("Hello, " + name);
}
greet("Asha");
--- Python
def greet(name):
    print("Hello,", name)

greet("Asha")
```

## Important points

> [!IMPORTANT]
> **Print vs return.** A function that `return`s a value lets the caller decide what to do with it. A function that prints can't be reused in a calculation. On LeetCode, you must **return**: printing gives a wrong answer.

> [!TIP]
> One function, one job. If you need "and" to describe it ("reads input **and** sorts **and** prints"), split it.

> [!NOTE]
> In C++, a function must be **declared before** it is used: define it above `main`, or write a prototype `int square(int x);` at the top.

## Common mistakes

> [!MISTAKE]
> Forgetting to `return` in a non-void C++ function. It compiles, but the caller gets garbage (undefined behaviour).

> [!MISTAKE]
> Writing code after `return` and expecting it to run. `return` ends the function on the spot.

> [!MISTAKE]
> Calling with the wrong number or order of arguments: `power(2, 10)` vs `power(10, 2)` are very different.

## Quick check

```quiz
`int f(int x) { return x + 1; cout << "hi"; }` What does `f(4)` do?
+ Returns 5 and prints nothing
- Prints hi and returns 5
- Returns 4
> return ends the function, so the print is never reached.
```
