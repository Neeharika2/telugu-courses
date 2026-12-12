## The problem

You are given two numbers `a` and `b`. Swap them, so `a` holds the old value of `b` and `b` holds the old value of `a`.

> [!EXAMPLE]
> **Input:** a = 5, b = 9
>
> **Output:** a = 9, b = 5

## How to think about it

Picture two glasses: one of milk, one of juice. To swap them you need a **third, empty glass**. Pour the milk into it, pour the juice into the milk glass, then pour the milk from the spare glass into the juice glass.

Variables work the same way. If you write `a = b;` first, the old value of `a` is **lost** (a box holds one value at a time). So we first copy `a` into a spare box, `temp`.

1. `temp = a` saves a copy of a.
2. `a = b` lets a take b's value. The old a is safe in temp.
3. `b = temp` gives b the old a.

## Dry run

Press play, or step through with the arrows.

```trace
title: Swap 5 and 9 with temp
lang: cpp
int a = 5, b = 9;
int temp = a;
a = b;
b = temp;
cout << a << " " << b;
===
1 | a=5 b=9 | Two boxes: a holds 5, b holds 9.
2 | temp=5 | Save a copy of a in temp before it gets overwritten.
3 | a=9 | a now takes b's value. The old 5 is not lost: temp still has it.
4 | b=5 | b takes the saved value from temp. The swap is done.
5 | out:"9 5" | a = 9 and b = 5.
```

## What goes wrong without temp

```trace
title: The wrong way: no spare box
lang: cpp
int a = 5, b = 9;
a = b;
b = a;
cout << a << " " << b;
===
1 | a=5 b=9 | Same start.
2 | a=9 | a is overwritten with 9. The 5 is gone for ever.
3 | b=9 | b copies a, which is already 9.
4 | out:"9 9" | Both are 9. The original 5 was lost on line 2.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;

    int temp = a;   // 1. save a
    a = b;          // 2. a gets b
    b = temp;       // 3. b gets the old a

    cout << a << " " << b << endl;
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt();

        int temp = a;   // 1. save a
        a = b;          // 2. a gets b
        b = temp;       // 3. b gets the old a

        System.out.println(a + " " + b);
    }
}
--- Python
a, b = map(int, input().split())

temp = a   # 1. save a
a = b      # 2. a gets b
b = temp   # 3. b gets the old a

print(a, b)

# Python also has a one-line swap:
# a, b = b, a
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)**: three assignments, whatever the numbers are |
| Space | **O(1)**: one extra variable |

## Important points

> [!IMPORTANT]
> The order matters. **Save first, overwrite second.** Any time you are about to overwrite a value you still need, copy it first.

> [!TIP]
> This works for **any** type: ints, doubles, strings, even whole objects. The XOR and +/- tricks in the next problem only work for numbers.

> [!INTERVIEW]
> In real code, use the language's helper: `swap(a, b)` in C++ and `a, b = b, a` in Python. Java has no swap for two plain variables, so the temp version is what you write. You will use this inside sorting algorithms all the time: swapping `arr[i]` and `arr[j]`.

## Common mistakes

> [!MISTAKE]
> Writing `a = b; b = a;`. As the second dry run shows, both end up with the same value.

> [!MISTAKE]
> Writing `temp = b; a = b; b = temp;`. Here temp saves the wrong value. Always save the variable that is **overwritten next**.

## Check yourself

```quiz
After `int x = 3, y = 7; int t = x; x = y; y = t;`, what are x and y?
- x = 3, y = 7
+ x = 7, y = 3
- x = 7, y = 7
- x = 3, y = 3
> t saves 3, x becomes 7, then y gets the saved 3.
```

```quiz
Which line must come first in the swap?
+ temp = a
- a = b
- b = temp
> If a = b ran first, a's original value would be lost before anyone saved it.
```
