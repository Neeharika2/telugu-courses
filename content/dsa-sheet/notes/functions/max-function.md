## The problem

Write `max2(a, b)` that returns the larger of two numbers. Then use it to find the larger of **three** numbers, without writing any new comparisons.

> [!EXAMPLE]
> max2(4, 9) → 9
>
> max of 4, 9, 7 → 9

## How to think about it

Once `max2` exists, you can **build on it**. The largest of three is "the larger of (the larger of a and b) and c":

```
max3(a, b, c) = max2( max2(a, b), c )
```

The inner call runs **first**; its result becomes an argument to the outer call.

```trace
title: max2(max2(4, 9), 7)
lang: cpp
int max2(int a, int b) {
    return (a > b) ? a : b;
}
int main() {
    int m = max2(max2(4, 9), 7);
    cout << m;
}
===
5 | | To call the outer max2, its first argument must be worked out first.
1 | call:"max2(4, 9)" a=4 b=9 | The inner call.
2 | | 4 > 9 is false, so return b = 9.
5 | ret | Back in main with the value 9.
1 | call:"max2(9, 7)" a=9 b=7 | Now the outer call, with 9 and 7.
2 | | 9 > 7: return a = 9.
5 | ret m=9 |
6 | out:"9" |
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int max2(int a, int b) {
    return (a > b) ? a : b;
}

int max3(int a, int b, int c) {
    return max2(max2(a, b), c);
}

int main() {
    int a, b, c;
    cin >> a >> b >> c;
    cout << max3(a, b, c) << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    static int max2(int a, int b) {
        return (a > b) ? a : b;
    }

    static int max3(int a, int b, int c) {
        return max2(max2(a, b), c);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();
        System.out.println(max3(a, b, c));
    }
}
--- Python
def max2(a, b):
    return a if a > b else b

def max3(a, b, c):
    return max2(max2(a, b), c)

a, b, c = map(int, input().split())
print(max3(a, b, c))
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)**: two comparisons |
| Space | **O(1)** |

## Important points

> [!TIP]
> Small functions **compose**: big jobs are built from calls to small ones. For an array, the same idea becomes a loop: `best = max2(best, arr[i])`.

> [!NOTE]
> The standard libraries already have this: `max(a, b)` in C++ (`<algorithm>`), `Math.max(a, b)` in Java, `max(a, b, c)` in Python. Write your own once to understand it, then use the built-in.

> [!NOTE]
> `(a > b) ? a : b` is the **ternary operator**: "if a > b then a, else b", as one expression.

## Common mistakes

> [!MISTAKE]
> Naming your function `max` in C++ after `using namespace std;`. It clashes with `std::max` and gives confusing errors. Use a different name like `max2`.

## Check yourself

```quiz
In `max2(max2(1, 8), max2(5, 3))`, how many times is max2 called?
- 2
+ 3
- 4
> Two inner calls (giving 8 and 5), then one outer call: max2(8, 5) = 8.
```
