## The problem

Predict the output. (C++)

```code
--- C++
#include <iostream>
using namespace std;

void f(int a, int& b, int* c) {
    a = a + 1;
    b = b + 1;
    *c = *c + 1;
}

int main() {
    int x = 1, y = 1, z = 1;
    f(x, y, &z);
    cout << x << " " << y << " " << z;
    return 0;
}
```

> [!EXAMPLE]
> **Output:** 1 2 2

## How to think about it

Look at each parameter **one by one**:

| Parameter | What it receives | Does `+ 1` reach main? |
| --- | --- | --- |
| `int a` | a **copy** of x | no |
| `int& b` | a **reference**: b is y | **yes** |
| `int* c` | the **address** of z; `*c` is z | **yes** |

```trace
title: f(x, y, &z)
lang: cpp
void f(int a, int& b, int* c) {
    a = a + 1;
    b = b + 1;
    *c = *c + 1;
}
int main() {
    int x = 1, y = 1, z = 1;
    f(x, y, &z);
    cout << x << " " << y << " " << z;
}
===
7 | x=1 y=1 z=1 |
8 | |
1 | call:"f(x, y, &z)" a=1 b=&y c=&z | a is a copy. b is y. c holds z's address.
2 | a=2 | Only the copy changes.
3 | ^y=2 | b is y, so y changes.
4 | ^z=2 | *c means "the box at the address in c": that's z.
5 | ret |
9 | out:"1 2 2" |
```

## References vs pointers

| | Reference `int& r = x;` | Pointer `int* p = &x;` |
| --- | --- | --- |
| Is | another name for x | a variable holding x's address |
| Use the value | `r` | `*p` (dereference) |
| Can be empty? | no, must refer to something | yes: `nullptr` |
| Can be re-pointed? | no, always the same x | yes: `p = &y;` |
| Pass to a function | `f(x)` | `f(&x)` |

```boxes
title: int x = 7; int* p = &x;
x = 7 : int : stored at address 0x1000
p = 0x1000 : int* : the address of x
*p = 7 : int : follow p to reach x
```

## Important points

> [!TIP]
> In modern C++, prefer **references** for "this function changes my variable" and `const&` for "big input I won't change". Pointers are for when "nothing" (`nullptr`) is a valid value, and for data structures like linked lists and trees.

> [!NOTE]
> The `&` symbol means two different things: in a **type** (`int& b`) it declares a reference; in an **expression** (`&z`) it takes an address.

## Common mistakes

> [!MISTAKE]
> Writing `c = c + 1` instead of `*c = *c + 1`: that moves the **pointer** to the next address and leaves z unchanged.

> [!MISTAKE]
> Dereferencing a null or uninitialised pointer (`int* p; *p = 5;`): undefined behaviour, usually a crash.

## Check yourself

```quiz
`int x = 5; int* p = &x; int& r = x; *p = 8; r = r + 1;` What is x?
- 5
- 8
+ 9
> *p = 8 sets x to 8. r is x, so r + 1 makes x 9.
```
