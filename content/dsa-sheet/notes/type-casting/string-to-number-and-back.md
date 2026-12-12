## The problem

Convert the string `"2024"` into a number, add 1, and convert the result back into a string. Also handle a decimal string like `"3.75"`.

> [!EXAMPLE]
> `"2024"` → 2024 → 2025 → `"2025"`
>
> `"3.75"` → 3.75

## How to think about it

`"2024"` is **text**: four characters. `"2024" + 1` is not 2025. In C++ it does pointer maths, in Java it gives `"20241"`, and in Python it is an error. You must convert explicitly.

```boxes
title: Same digits, different types
text = "2024" : string : 4 characters
num = 2024 : int : a number you can add to
```

| | String → int | String → double | Number → string |
| --- | --- | --- | --- |
| C++ | `stoi(s)` (`stoll` for long long) | `stod(s)` | `to_string(n)` |
| Java | `Integer.parseInt(s)` (`Long.parseLong`) | `Double.parseDouble(s)` | `String.valueOf(n)` |
| Python | `int(s)` | `float(s)` | `str(n)` |

## Code

```code
--- C++
#include <iostream>
#include <string>
using namespace std;

int main() {
    string s = "2024";
    int year = stoi(s);              // 2024
    string next = to_string(year + 1);
    cout << next << "\n";            // 2025

    double price = stod("3.75");
    cout << price * 2 << "\n";       // 7.5
    return 0;
}
--- Java
public class Main {
    public static void main(String[] args) {
        String s = "2024";
        int year = Integer.parseInt(s);
        String next = String.valueOf(year + 1);
        System.out.println(next);            // 2025

        double price = Double.parseDouble("3.75");
        System.out.println(price * 2);       // 7.5
    }
}
--- Python
s = "2024"
year = int(s)
nxt = str(year + 1)
print(nxt)              # 2025

price = float("3.75")
print(price * 2)        # 7.5
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(L)**, L = number of characters |
| Space | **O(L)** for the new string |

## Important points

> [!WARNING]
> Converting text that is not a valid number **throws an error**: `stoi("12a")` reads 12 and stops in C++, but `stoi("abc")` throws; `Integer.parseInt("12a")` and `int("12a")` throw. Real programs check the input or catch the error.

> [!TIP]
> To count the digits of a number, `to_string(n).size()` (or `len(str(n))`) is quick to write. To get digit `i`, use `to_string(n)[i] - '0'`.

## Common mistakes

> [!MISTAKE]
> In Java, `"Total: " + 2 + 3` gives `"Total: 23"`: once a string is on the left, `+` joins text. Write `"Total: " + (2 + 3)`.

## Check yourself

```quiz
In Java, what is `"5" + 3`?
- 8
+ "53"
- an error
> With a String on either side, + joins text. Convert first: Integer.parseInt("5") + 3 = 8.
```
