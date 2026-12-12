## The problem

Print the numbers **1 to N**, and then **N to 1**, using recursion (no loops).

> [!EXAMPLE]
> **Input:** N = 4
>
> 1 to N: 1 2 3 4
>
> N to 1: 4 3 2 1

## How to think about it

Both use the same calls `f(N) → f(N−1) → ... → f(0)`. What changes is **when** you print:

- **Print before the call:** you print while going **down**: N, N−1, ..., 1.
- **Print after the call:** you print while coming **back up**: 1, 2, ..., N.

```trace
title: printUp(3): print after the call
lang: cpp
void printUp(int n) {
    if (n == 0) return;
    printUp(n - 1);
    cout << n << " ";
}
===
1 | call:"printUp(3)" n=3 |
3 | | Before printing 3, finish printUp(2) first.
1 | call:"printUp(2)" n=2 |
3 | |
1 | call:"printUp(1)" n=1 |
3 | |
1 | call:"printUp(0)" n=0 |
2 | | Base case: return without printing.
4 | ret out:"1 " | Back in printUp(1): now print 1.
4 | ret out:"2 " | Back in printUp(2): print 2.
4 | ret out:"3 " | Back in printUp(3): print 3.
5 | ret | Output: 1 2 3.
```

```trace
title: printDown(3): print before the call
lang: cpp
void printDown(int n) {
    if (n == 0) return;
    cout << n << " ";
    printDown(n - 1);
}
===
1 | call:"printDown(3)" n=3 |
3 | out:"3 " | Print first...
4 | | ...then go smaller.
1 | call:"printDown(2)" n=2 |
3 | out:"2 " |
1 | call:"printDown(1)" n=1 |
3 | out:"1 " |
1 | call:"printDown(0)" n=0 |
2 | ret | Base case. Nothing is left to do on the way back.
5 | ret |
5 | ret |
5 | ret | Output: 3 2 1.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

void printUp(int n) {          // 1 .. n
    if (n == 0) return;
    printUp(n - 1);
    cout << n << " ";
}

void printDown(int n) {        // n .. 1
    if (n == 0) return;
    cout << n << " ";
    printDown(n - 1);
}

int main() {
    int n;
    cin >> n;
    printUp(n);
    cout << "\n";
    printDown(n);
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    static void printUp(int n) {
        if (n == 0) return;
        printUp(n - 1);
        System.out.print(n + " ");
    }

    static void printDown(int n) {
        if (n == 0) return;
        System.out.print(n + " ");
        printDown(n - 1);
    }

    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        printUp(n);
        System.out.println();
        printDown(n);
    }
}
--- Python
def print_up(n):
    if n == 0:
        return
    print_up(n - 1)
    print(n, end=" ")

def print_down(n):
    if n == 0:
        return
    print(n, end=" ")
    print_down(n - 1)

n = int(input())
print_up(n)
print()
print_down(n)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(N)** |
| Space | **O(N)** stack frames |

## Important points

> [!IMPORTANT]
> **Before the call = on the way down. After the call = on the way back up.** This single idea explains printing in order vs reverse, and later, preorder vs postorder in trees.

> [!NOTE]
> Another way to print 1..N: pass a second parameter `f(i, n)` that starts at 1 and stops when `i > n`, printing before the call. Both are fine.

## Common mistakes

> [!MISTAKE]
> Base case `if (n == 1) return;`: then 1 is never printed. Make sure the base case does the right thing for the smallest value.

## Check yourself

```quiz
`void f(int n) { if (n == 0) return; cout << n; f(n - 1); cout << n; }` What does f(2) print?
- 21
+ 2112
- 1221
> On the way down: 2, 1. On the way back up: 1, 2. Together: 2 1 1 2.
```
