## The problem

Print the **size in bytes** and the **smallest and largest value** of each basic type.

> [!EXAMPLE]
> **Output (C++, typical 64-bit machine):**
>
> int: 4 bytes, -2147483648 to 2147483647
>
> long long: 8 bytes, -9223372036854775808 to 9223372036854775807

## How to think about it

A type with **n bits** can store 2ⁿ different values. For signed whole numbers, half are negative:

| Type | Bits | Range |
| --- | --- | --- |
| `char` | 8 | −128 to 127 |
| `short` | 16 | −32,768 to 32,767 |
| `int` | 32 | −2³¹ to 2³¹ − 1 (about ±2.1 × 10⁹) |
| `long long` | 64 | −2⁶³ to 2⁶³ − 1 (about ±9.2 × 10¹⁸) |

Why is the top one smaller than the bottom (2147483647 vs −2147483648)? Because **0 takes one of the non-negative slots**.

```boxes
title: Box sizes
c = 1 : char : byte
s = 2 : short : bytes
i = 4 : int : bytes
ll = 8 : long long : bytes
d = 8 : double : bytes
```

## Code

```code
--- C++
#include <iostream>
#include <climits>
#include <cfloat>
using namespace std;

int main() {
    cout << "char: "      << sizeof(char)      << " bytes, " << CHAR_MIN  << " to " << CHAR_MAX  << endl;
    cout << "short: "     << sizeof(short)     << " bytes, " << SHRT_MIN  << " to " << SHRT_MAX  << endl;
    cout << "int: "       << sizeof(int)       << " bytes, " << INT_MIN   << " to " << INT_MAX   << endl;
    cout << "long long: " << sizeof(long long) << " bytes, " << LLONG_MIN << " to " << LLONG_MAX << endl;
    cout << "double: "    << sizeof(double)    << " bytes, up to " << DBL_MAX << endl;
    return 0;
}
--- Java
public class Main {
    public static void main(String[] args) {
        System.out.println("byte: "  + Byte.BYTES    + " bytes, " + Byte.MIN_VALUE    + " to " + Byte.MAX_VALUE);
        System.out.println("short: " + Short.BYTES   + " bytes, " + Short.MIN_VALUE   + " to " + Short.MAX_VALUE);
        System.out.println("int: "   + Integer.BYTES + " bytes, " + Integer.MIN_VALUE + " to " + Integer.MAX_VALUE);
        System.out.println("long: "  + Long.BYTES    + " bytes, " + Long.MIN_VALUE    + " to " + Long.MAX_VALUE);
        System.out.println("char: "  + Character.BYTES + " bytes (Unicode)");
        System.out.println("double: " + Double.BYTES + " bytes, up to " + Double.MAX_VALUE);
    }
}
--- Python
import sys

# Python ints have no fixed size: they grow as needed.
print(2 ** 100)                  # works fine
print(sys.maxsize)               # 9223372036854775807, the largest index size
print(sys.float_info.max)        # largest float, about 1.8e308
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> Remember two numbers: **int ≈ 2 × 10⁹** and **long long ≈ 9 × 10¹⁸**. Compare them with the constraints in a problem statement to choose the right type.

> [!TIP]
> In C++, `INT_MAX` and `INT_MIN` are handy starting values: start a running minimum at `INT_MAX` so the first real value always replaces it.

> [!NOTE]
> In C++ the exact sizes can depend on the machine (an `int` is at least 16 bits by the standard, but 32 on every modern system). Java fixes the sizes on every machine. A Java `char` is 2 bytes because it stores Unicode.

## Common mistakes

> [!MISTAKE]
> `INT_MAX + 1` is **not** a bigger number. It overflows to `INT_MIN`.

## Check yourself

```quiz
Roughly how large can an `int` get?
- 32,767
+ about 2.1 × 10⁹
- about 9.2 × 10¹⁸
- no limit
> 32 bits give a maximum of 2³¹ − 1 = 2,147,483,647.
```
