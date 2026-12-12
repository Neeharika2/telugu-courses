## The problem

Read a number and say whether it is **positive**, **negative**, or **zero**.

> [!EXAMPLE]
> 12 → Positive
>
> -4 → Negative
>
> 0 → Zero

## How to think about it

Every number falls into **exactly one** of three groups, so this is a three-way chain. Two checks are enough; the third case is whatever is left.

```flow
title: Sign of a number
if: n > 0 => Positive
if: n < 0 => Negative
else: Zero
run: n = 12 => 1
run: n = -4 => 2
run: n = 0 => else
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    if (n > 0)      cout << "Positive";
    else if (n < 0) cout << "Negative";
    else            cout << "Zero";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        if (n > 0)      System.out.println("Positive");
        else if (n < 0) System.out.println("Negative");
        else            System.out.println("Zero");
    }
}
--- Python
n = int(input())
if n > 0:
    print("Positive")
elif n < 0:
    print("Negative")
else:
    print("Zero")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> When the cases **cover everything**, let the last one be a plain `else`. It cannot be missed, and there is one less condition to get wrong.

> [!NOTE]
> Zero is neither positive nor negative. Forgetting the zero case is the most common bug here, so always test 0.

## Common mistakes

> [!MISTAKE]
> `if (n >= 0) Positive else Negative`. Then 0 is called positive.

## Check yourself

```quiz
How many conditions do you need to write to split numbers into positive, negative and zero?
- 1
+ 2
- 3
> Check two of the cases; the third is the else.
```
