## The problem

*LeetCode 2469.* You are given a temperature in **Celsius** (a decimal number). Return it in **Kelvin** and in **Fahrenheit**, as an array `[kelvin, fahrenheit]`.

| Scale | Formula |
| --- | --- |
| Kelvin | `celsius + 273.15` |
| Fahrenheit | `celsius × 1.80 + 32.00` |

> [!EXAMPLE]
> **Input:** celsius = 36.50
>
> **Output:** [309.65, 97.70]

## How to think about it

This is "**formula to code**": turn each formula into one line. No loops, no conditions. What matters:

- The input and outputs are **decimals**, so use `double`.
- LeetCode wants the answer **returned** from a function, not printed. You fill in a function and return an array of two values.

## Dry run

```trace
title: celsius = 36.5
lang: cpp
double celsius = 36.5;
double kelvin = celsius + 273.15;
double fahrenheit = celsius * 1.80 + 32.00;
return {kelvin, fahrenheit};
===
1 | celsius=36.5 | The input.
2 | kelvin=309.65 | 36.5 + 273.15 = 309.65.
3 | fahrenheit=97.7 | Multiply first: 36.5 × 1.8 = 65.7, then add 32: 97.7.
4 | ans=[309.65,97.7] | Both values go back in an array.
```

> [!NOTE]
> In `celsius * 1.80 + 32.00`, multiplication happens **before** addition, the same as in maths. You do not need brackets here, but adding them never hurts: `(celsius * 1.80) + 32.00`.

## Code

```code
--- C++
class Solution {
public:
    vector<double> convertTemperature(double celsius) {
        double kelvin = celsius + 273.15;
        double fahrenheit = celsius * 1.80 + 32.00;
        return {kelvin, fahrenheit};
    }
};
--- Java
class Solution {
    public double[] convertTemperature(double celsius) {
        double kelvin = celsius + 273.15;
        double fahrenheit = celsius * 1.80 + 32.00;
        return new double[]{kelvin, fahrenheit};
    }
}
--- Python
class Solution:
    def convertTemperature(self, celsius: float) -> list[float]:
        kelvin = celsius + 273.15
        fahrenheit = celsius * 1.80 + 32.00
        return [kelvin, fahrenheit]
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(1)** |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> **Returning vs printing.** On LeetCode you never read input or print output yourself; the judge calls your function and checks what it returns. In a normal program (or on GFG/HackerRank) you read and print.

> [!TIP]
> LeetCode accepts decimal answers within 10⁻⁵ of the expected value, so small floating-point differences like 309.65000000000003 are fine.

## Common mistakes

> [!MISTAKE]
> Writing `celsius * 9 / 5 + 32` with an `int` celsius. In C++/Java `9 / 5` style integer maths can cut off decimals. Keep everything in `double`.

> [!MISTAKE]
> Returning `[fahrenheit, kelvin]`. Read the required **order** of outputs carefully.

## Check yourself

```quiz
What is 0 °C in Fahrenheit, using `c * 1.80 + 32.00`?
- 0
+ 32
- 273.15
- 1.8
> 0 × 1.8 = 0, then 0 + 32 = 32.
```
