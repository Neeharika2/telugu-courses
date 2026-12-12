## The problem

Read three integers and print their **average**, with its decimal part.

> [!EXAMPLE]
> **Input:** 4 5 8
>
> **Output:** 5.666667 (not 5)

## How to think about it

The sum `4 + 5 + 8 = 17` is an int, and 3 is an int. `17 / 3` in C++ or Java is **integer division** and gives 5. The decimals are thrown away **before** anything is stored, so even `double avg = sum / 3;` gives 5.0.

The fix is to make at least one side a decimal **before** dividing.

```trace
title: Three ways to divide 17 by 3
lang: cpp
int sum = 4 + 5 + 8;
double wrong = sum / 3;
double right1 = sum / 3.0;
double right2 = (double)sum / 3;
===
1 | sum=17 | The sum is an int.
2 | wrong=5.0 | int / int: 17 / 3 = 5, then stored as 5.0. The .666 is lost.
3 | right1=5.666667 | 3.0 is a double, so sum is widened: 17.0 / 3.0.
4 | right2=5.666667 | Cast sum first. Same result.
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int a, b, c;
    cin >> a >> b >> c;
    double avg = (a + b + c) / 3.0;
    cout << avg << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();
        double avg = (a + b + c) / 3.0;
        System.out.println(avg);
    }
}
--- Python
a, b, c = map(int, input().split())
avg = (a + b + c) / 3      # / is always decimal division in Python
print(avg)
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> The **type of the result variable does not matter**. What matters is the type of the operands at the moment of division.

> [!TIP]
> For large inputs, compute the sum in `long long` first, then divide by a double: `(double)sumLL / n`.

## Common mistakes

> [!MISTAKE]
> `(double)((a + b + c) / 3)`: the cast comes after the integer division, too late.

## Check yourself

```quiz
`int s = 10, n = 4;` Which gives 2.5?
- double x = s / n;
- double x = (double)(s / n);
+ double x = s / (double)n;
> Converting either operand before the division makes it a decimal division.
```
