## The problem

The first line has **T**, the number of test cases. Each of the next T lines has two numbers `a` and `b`. For each test case, print `a + b` on its own line.

> [!EXAMPLE]
> **Input:**
>
> `3` then `1 2`, `10 20`, `5 -5`
>
> **Output:** `3`, `30`, `0` (each on its own line)

## How to think about it

Many judges (Codeforces, CodeChef, GFG) put several tests in one input. The pattern is always the same: **an outer loop that runs T times, and inside it, solve one test**.

```loop
title: Answer T = 3 test cases
kind: while
init: int t = 3
cond: t > 0
body: read a, b and print a + b
update: t--
var: t
values: 3 2 1 0
out: answered_one\n
```

The `while (t--)` form is a short way to say "repeat T times". It checks t, then reduces it by one.

> [!TIP]
> Write the solution for **one** test first, inside a function `solve()`. Then call it T times. It keeps the code clean, and you will never forget to reset a variable.

## Code

```code
--- C++
#include <iostream>
using namespace std;

void solve() {
    long long a, b;
    cin >> a >> b;
    cout << a + b << "\n";
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int t;
    cin >> t;
    while (t--) {
        solve();
    }
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    static Scanner sc = new Scanner(System.in);

    static void solve() {
        long a = sc.nextLong(), b = sc.nextLong();
        System.out.println(a + b);
    }

    public static void main(String[] args) {
        int t = sc.nextInt();
        while (t-- > 0) {
            solve();
        }
    }
}
--- Python
def solve():
    a, b = map(int, input().split())
    print(a + b)

t = int(input())
for _ in range(t):
    solve()
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(T)** here; in general T × (the cost of one test) |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> **Reset everything for each test.** Counters, sums and arrays from the previous test must not leak into the next one. Declaring them inside `solve()` does this automatically.

> [!NOTE]
> You can print each answer as soon as you compute it. The judge only looks at the final full output, not when it appeared.

## Common mistakes

> [!MISTAKE]
> A global `sum` that is never reset. Test 1 is right, and every later test is wrong.

> [!MISTAKE]
> `while (t--)` in Java does not compile, because Java needs a boolean. Write `while (t-- > 0)`.

## Check yourself

```quiz
How many times does `while (t--)` run when t starts at 3?
- 2
+ 3
- 4
> It checks 3 (true), 2 (true), 1 (true), then 0 (false). Three runs.
```
