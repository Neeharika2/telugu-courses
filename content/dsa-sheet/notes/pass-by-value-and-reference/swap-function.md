## The problem

Write a function `swap(a, b)` that exchanges two variables of the caller. First see why the **by-value** version fails, then fix it.

> [!EXAMPLE]
> Before: x = 1, y = 2
>
> After swap(x, y): x = 2, y = 1

## Why the obvious version fails

```trace
title: swap by value
lang: cpp
void swap(int a, int b) {
    int temp = a;
    a = b;
    b = temp;
}
int main() {
    int x = 1, y = 2;
    swap(x, y);
    cout << x << " " << y;
}
===
7 | x=1 y=2 |
8 | |
1 | call:"swap(x, y)" a=1 b=2 | a and b are copies.
2 | temp=1 |
3 | a=2 |
4 | b=1 | The copies are swapped perfectly...
5 | ret | ...and then thrown away.
9 | out:"1 2" | x and y never changed.
```

## The fix: pass by reference

Add `&` so that `a` **is** x and `b` **is** y.

```trace
title: swap by reference
lang: cpp
void swap(int& a, int& b) {
    int temp = a;
    a = b;
    b = temp;
}
int main() {
    int x = 1, y = 2;
    swap(x, y);
    cout << x << " " << y;
}
===
7 | x=1 y=2 |
8 | |
1 | call:"swap(x, y)" a=&x b=&y | a and b are other names for x and y.
2 | temp=1 | temp is an ordinary local copy of x.
3 | ^x=2 | a = b writes y's value into x.
4 | ^y=1 | b = temp writes 1 into y.
5 | ret |
9 | out:"2 1" | Swapped.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

void swapValues(int& a, int& b) {
    int temp = a;
    a = b;
    b = temp;
}

int main() {
    int x = 1, y = 2;
    swapValues(x, y);
    cout << x << " " << y << "\n";   // 2 1
    // (C++ already has std::swap(x, y))
    return 0;
}
--- Java
// Java can't swap two int variables through a function:
// ints are passed by value and there are no references to them.
// Swap inside an array instead (the array reference is shared):
public class Main {
    static void swap(int[] arr, int i, int j) {
        int temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;
    }

    public static void main(String[] args) {
        int[] arr = {1, 2};
        swap(arr, 0, 1);
        System.out.println(arr[0] + " " + arr[1]);   // 2 1
    }
}
--- Python
# Python returns both values and reassigns them in one line:
def swap(a, b):
    return b, a

x, y = 1, 2
x, y = swap(x, y)      # or simply: x, y = y, x
print(x, y)            # 2 1
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> "Swap two elements of an array" (`swap(arr, i, j)`) is the version you'll use constantly: in reversing, sorting, partitioning. It works in **every** language because the array is shared.

> [!NOTE]
> In C++ you rarely write your own: `std::swap(x, y)` and `swap(arr[i], arr[j])` are built in. Naming yours `swap` clashes with `std::swap` when you write `using namespace std;`, which is why the code above uses `swapValues`.

## Common mistakes

> [!MISTAKE]
> Swapping without `temp`: `a = b; b = a;` makes both equal to b's old value.

## Check yourself

```quiz
In the by-value version, what are a and b just before the function returns?
- a = 1, b = 2
+ a = 2, b = 1
> The copies are swapped. The problem is only that the copies are thrown away.
```
