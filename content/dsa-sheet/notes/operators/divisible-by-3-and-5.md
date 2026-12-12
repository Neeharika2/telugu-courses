## The problem

Check whether a number is divisible by **both 3 and 5**.

> [!EXAMPLE]
> **Input:** 30 → Yes
>
> **Input:** 9 → No (divisible by 3 only)
>
> **Input:** 7 → No

## How to think about it

"a is divisible by b" means `a % b == 0`. We need **both** conditions to be true, so join them with **AND** (`&&`).

```flow
title: Divisible by 3 and 5?
if: n % 3 == 0 && n % 5 == 0 => Yes
else: No
run: n = 30 => 1
run: n = 9 => else
run: n = 10 => else
run: n = 7 => else
```

Another way: a number divisible by both 3 and 5 is divisible by their product **15** (because 3 and 5 share no common factor). So `n % 15 == 0` gives the same answer.

| n | n % 3 == 0 | n % 5 == 0 | AND |
| --- | --- | --- | --- |
| 30 | true | true | **true** |
| 9 | true | false | false |
| 10 | false | true | false |
| 7 | false | false | false |

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    if (n % 3 == 0 && n % 5 == 0) cout << "Yes\n";
    else                          cout << "No\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        System.out.println(n % 3 == 0 && n % 5 == 0 ? "Yes" : "No");
    }
}
--- Python
n = int(input())
print("Yes" if n % 3 == 0 and n % 5 == 0 else "No")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!NOTE]
> The `n % 15` shortcut works only because 3 and 5 are **coprime**. Divisible by both 4 and 6 does **not** mean divisible by 24 (12 is divisible by both). The general rule: divisible by both a and b ⇔ divisible by **lcm(a, b)**.

> [!TIP]
> This is the core of **FizzBuzz** (in the For loops topic). There, check the "both" case **first**, otherwise the single checks catch it earlier.

## Common mistakes

> [!MISTAKE]
> Using `||` (OR) instead of `&&`. Then 9 and 10 would both say Yes.

## Check yourself

```quiz
Which numbers are divisible by both 4 and 6?
- Only multiples of 24
+ Multiples of 12
- Multiples of 10
> lcm(4, 6) = 12. For example 12, 36 and 60 work, though 12 is not a multiple of 24.
```
