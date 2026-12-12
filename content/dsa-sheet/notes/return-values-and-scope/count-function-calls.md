## The problem

Write a function `visit()` that prints **how many times it has been called** so far: "Called 1 time(s)", "Called 2 time(s)", ...

## How to think about it

A normal local variable is **created fresh** on every call, so it can't remember anything between calls:

```trace
title: A local counter: doesn't work
lang: cpp
void visit() {
    int count = 0;
    count++;
    cout << count << " ";
}
// main: visit(); visit(); visit();
===
1 | call:"visit()" |
2 | count=0 |
3 | count=1 |
4 | out:"1 " |
5 | ret | count dies with the frame.
1 | call:"visit()" |
2 | count=0 | A brand-new count, starting from 0 again.
3 | count=1 |
4 | out:"1 " |
5 | ret |
```

The counter must live **outside** a single call. Three ways:

| Way | How | Lives |
| --- | --- | --- |
| **static local** (C++) | `static int count = 0;` inside the function | whole program, but visible only inside the function |
| **static field** (Java) | `static int count = 0;` in the class | whole program |
| **global** / attribute (Python) | `global count`, or `visit.count` | whole program |

```trace
title: A static counter: works
lang: cpp
frame: static storage
void visit() {
    static int count = 0;
    count++;
    cout << count << " ";
}
// main: visit(); visit(); visit();
===
2 | count=0 | A static lives in its own storage, made once before the first call and never destroyed.
3 | count=1 | Call 1: count goes 0 → 1.
4 | out:"1 " |
5 | | Call 1 returns. count is NOT destroyed.
2 | | Call 2: the initialiser = 0 does not run again...
3 | count=2 | ...so count goes 1 → 2.
4 | out:"2 " |
3 | count=3 | Call 3.
4 | out:"3 " |
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

void visit() {
    static int count = 0;   // created once, keeps its value
    count++;
    cout << "Called " << count << " time(s)\n";
}

int main() {
    visit();
    visit();
    visit();
    return 0;
}
--- Java
public class Main {
    static int count = 0;    // belongs to the class, not to a call

    static void visit() {
        count++;
        System.out.println("Called " + count + " time(s)");
    }

    public static void main(String[] args) {
        visit();
        visit();
        visit();
    }
}
--- Python
count = 0

def visit():
    global count          # we assign to the global, so say so
    count += 1
    print(f"Called {count} time(s)")

visit()
visit()
visit()
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** per call |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> A `static` local in C++ is initialised **only once**. The line `static int count = 0;` is not "set to 0 every call", which is exactly why it works.

> [!WARNING]
> State that survives between calls (statics, globals) is handy for counters, but dangerous on judges like LeetCode: the same process runs many test cases, and the counter **doesn't reset** between them.

## Common mistakes

> [!MISTAKE]
> Python: writing `count += 1` without `global count` raises `UnboundLocalError`, because assigning makes Python treat `count` as a new local.

## Check yourself

```quiz
In C++, `void f() { static int n = 5; n++; cout << n; }` called twice prints?
- 66
+ 67
- 56
> n starts at 5 once. First call: 6. Second call: 7.
```
