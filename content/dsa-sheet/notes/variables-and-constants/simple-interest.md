## The problem

Read the **principal** P (money borrowed), the yearly **rate** R (in %) and the **time** T (in years). Print the simple interest and the total amount to pay back.

```
Simple Interest  SI = (P × R × T) / 100
Total amount     A  = P + SI
```

> [!EXAMPLE]
> **Input:** P = 10000, R = 7.5, T = 2
>
> **Output:** SI = 1500.00, Amount = 11500.00

## How to think about it

Same pattern as every formula problem: **read → compute → print**.

1. Pick types. Rates like 7.5 have decimals, so use `double` for R, and for the results.
2. Write the formula exactly. The brackets show that you multiply first, then divide by 100.
3. Reuse a value you already computed: the amount uses `si`, you do not repeat the formula.

## Dry run

```trace
title: P = 10000, R = 7.5, T = 2
lang: cpp
double p = 10000, r = 7.5, t = 2;
double si = (p * r * t) / 100;
double amount = p + si;
cout << si << " " << amount;
===
1 | p=10000 r=7.5 t=2 | Three inputs in three boxes.
2 | si=1500 | 10000 × 7.5 × 2 = 150000, and 150000 / 100 = 1500.
3 | amount=11500 | Reuse si: 10000 + 1500 = 11500.
4 | out:"1500.00 11500.00" | Printed with 2 decimals.
```

## Code

```code
--- C++
#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double p, r, t;
    cin >> p >> r >> t;

    double si = (p * r * t) / 100.0;
    double amount = p + si;

    cout << fixed << setprecision(2);
    cout << "SI = " << si << ", Amount = " << amount << endl;
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double p = sc.nextDouble(), r = sc.nextDouble(), t = sc.nextDouble();

        double si = (p * r * t) / 100.0;
        double amount = p + si;

        System.out.printf("SI = %.2f, Amount = %.2f%n", si, amount);
    }
}
--- Python
p, r, t = map(float, input().split())

si = (p * r * t) / 100
amount = p + si

print(f"SI = {si:.2f}, Amount = {amount:.2f}")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> Give each intermediate result **its own named variable** (`si`, then `amount`). It reads like the maths, and when an answer is wrong you can print each step to find the mistake.

> [!NOTE]
> Writing `100.0` instead of `100` makes it obvious the division is a decimal division. With `double p, r, t` it already is, but the habit protects you when someone changes a type to `int` later.

## Common mistakes

> [!MISTAKE]
> **All ints:** with `int p = 1000, r = 3, t = 1`, `p * r * t / 100` gives 30, correct here, but with `p = 150` you get `4` instead of `4.5`. Integer division silently drops the `.5`.

> [!MISTAKE]
> Forgetting the `/ 100`: R is a percentage, so 7.5 means 7.5/100.

## Check yourself

```quiz
P = 2000, R = 5, T = 3. What is the simple interest?
- 30
+ 300
- 3000
- 2300
> (2000 × 5 × 3) / 100 = 30000 / 100 = 300.
```
