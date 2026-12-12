## The problem

Read a decimal number and print it with **exactly 2 digits after the decimal point**.

> [!EXAMPLE]
> **Input:** 3.14159 → **Output:** 3.14
>
> **Input:** 7 → **Output:** 7.00
>
> **Input:** 2.675 → **Output:** 2.67 or 2.68 (see below)

## How to think about it

By default, languages print decimals in their own way: C++ prints `3.14159` as `3.14159` and `7.0` as `7`. Judges often ask for a fixed number of decimals, so you have to tell the printer exactly what format to use.

| Language | How to print 2 decimals |
| --- | --- |
| C++ | `cout << fixed << setprecision(2) << x;` |
| C / C++ | `printf("%.2f\n", x);` |
| Java | `System.out.printf("%.2f%n", x);` or `String.format("%.2f", x)` |
| Python | `print(f"{x:.2f}")` or `print("%.2f" % x)` |

`fixed` means "always use normal decimal notation", and `setprecision(2)` then means "2 digits after the point". **Without `fixed`**, `setprecision(2)` means 2 significant digits in total, so 3.14159 would print as `3.1`.

## Code

```code
--- C++
#include <iostream>
#include <iomanip>     // for setprecision
using namespace std;

int main() {
    double x;
    cin >> x;
    cout << fixed << setprecision(2) << x << "\n";
    // fixed stays on: every later double is also printed with 2 decimals
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        double x = new Scanner(System.in).nextDouble();
        System.out.printf("%.2f%n", x);
    }
}
--- Python
x = float(input())
print(f"{x:.2f}")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> Formatting only changes **how the number is shown**. The value inside the variable is not changed. If you need the rounded value for more maths, round it yourself: `round(x * 100) / 100.0`.

> [!NOTE]
> Why might 2.675 print as 2.67? Because 2.675 is stored as 2.67499999... in binary (see "Why is 0.1 + 0.2 not equal to 0.3?"), so rounding goes down. Judges that ask for decimals normally accept tiny differences like this.

## Common mistakes

> [!MISTAKE]
> Forgetting `fixed` in C++. `setprecision(2)` alone gives 2 **significant** digits: 123.456 prints as `1.2e+02`.

> [!MISTAKE]
> Doing integer division before printing: `printf("%.2f", 7 / 2)` is wrong, because `7 / 2` is the int 3. Use `7.0 / 2`.

## Check yourself

```quiz
What does `cout << fixed << setprecision(2) << 5.0;` print?
- 5
- 5.0
+ 5.00
> fixed with setprecision(2) always shows exactly two digits after the point.
```
