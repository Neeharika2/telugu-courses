## The problem

Compute an electricity bill from the units used, with **slab rates**:

| Units | Rate |
| --- | --- |
| first 100 units | ₹1.50 per unit |
| next 100 (101–200) | ₹2.50 per unit |
| next 100 (201–300) | ₹4.00 per unit |
| above 300 | ₹6.00 per unit |

> [!EXAMPLE]
> **Input:** 250 units
>
> **Output:** ₹600.00
>
> (100 × 1.50) + (100 × 2.50) + (50 × 4.00) = 150 + 250 + 200 = 600

## How to think about it

Slabs mean **each part of the units is charged at its own rate**, not all units at the highest rate. 250 units is 100 cheap units, plus 100 medium units, plus 50 units at the third rate.

Find which slab the total falls in, then add the **full cost of all slabs below** plus the part in the current slab.

```flow
title: Which slab?
if: units <= 100 => units × 1.5
if: units <= 200 => 150 + (units − 100) × 2.5
if: units <= 300 => 400 + (units − 200) × 4
else: 800 + (units − 300) × 6
run: units = 80 => 1
run: units = 150 => 2
run: units = 250 => 3
run: units = 420 => else
```

The fixed numbers are the cost of full slabs: 100 × 1.5 = **150**; 150 + 100 × 2.5 = **400**; 400 + 100 × 4 = **800**.

## Code

```code
--- C++
#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int units;
    cin >> units;
    double bill;
    if (units <= 100)      bill = units * 1.5;
    else if (units <= 200) bill = 150 + (units - 100) * 2.5;
    else if (units <= 300) bill = 400 + (units - 200) * 4.0;
    else                   bill = 800 + (units - 300) * 6.0;

    cout << fixed << setprecision(2) << bill << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int units = new Scanner(System.in).nextInt();
        double bill;
        if (units <= 100)      bill = units * 1.5;
        else if (units <= 200) bill = 150 + (units - 100) * 2.5;
        else if (units <= 300) bill = 400 + (units - 200) * 4.0;
        else                   bill = 800 + (units - 300) * 6.0;
        System.out.printf("%.2f%n", bill);
    }
}
--- Python
units = int(input())
if units <= 100:
    bill = units * 1.5
elif units <= 200:
    bill = 150 + (units - 100) * 2.5
elif units <= 300:
    bill = 400 + (units - 200) * 4.0
else:
    bill = 800 + (units - 300) * 6.0
print(f"{bill:.2f}")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> Avoid typing the slab totals by hand if the rates may change: compute them from named constants (`SLAB1 = 100 * RATE1`, ...). One wrong hard-coded number breaks every bill above it.

> [!NOTE]
> Income tax slabs work exactly the same way. Interviewers sometimes ask this problem with tax brackets instead of units.

## Common mistakes

> [!MISTAKE]
> Charging **all** units at the slab's rate: 250 × 4 = 1000 instead of 600.

## Check yourself

```quiz
Bill for 120 units?
- 180
+ 200
- 300
> 100 × 1.5 = 150, plus 20 × 2.5 = 50. Total 200.
```
