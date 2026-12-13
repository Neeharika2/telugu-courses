## The idea: use maths instead of comparing every pair

"Find the missing number", "find the one that appears once", "is anything repeated?". The slow way compares every element with every other: **O(n²)**. This topic is a toolbox of tricks that answer these in **one pass**.

| Trick | Works because | Used in |
| --- | --- | --- |
| **Sum formula** | 0 + 1 + … + n = n(n + 1) / 2 | Missing Number |
| **XOR** | x ^ x = 0 and x ^ 0 = x | Single Number, Missing Number |
| **A set of seen values** | checking a set is O(1) on average | Contains Duplicate |
| **Voting** | a value that is more than half can't be cancelled out | Majority Element |
| **Index as a pointer** | values 1..n can be used as indexes | Find the Duplicate Number |

## XOR, step by step

XOR (`^`) compares two numbers **bit by bit**: a bit of the result is 1 when the two bits are **different**.

| a | b | a ^ b |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

Three facts make it useful:

1. **x ^ x = 0**: a number cancels itself.
2. **x ^ 0 = x**: XOR with 0 changes nothing.
3. **Order doesn't matter**: a ^ b ^ a = a ^ a ^ b = b.

So if you XOR a list where every value appears **twice** except one, all the pairs cancel and **only the single value is left**.

```trace
title: XOR of [5, 3, 5]
lang: cpp
int result = 0;
for (int x : nums) {
    result ^= x;
}
===
1 | nums=[5,3,5] result=0 |
2 | x=5 |
3 | result=5 | 0 ^ 5 = 5 (binary 000 ^ 101 = 101).
2 | x=3 |
3 | result=6 | 5 ^ 3 = 6 (101 ^ 011 = 110).
2 | x=5 |
3 | result=3 | 6 ^ 5 = 3 (110 ^ 101 = 011). The two 5s cancelled: only 3 is left.
```

## A set of seen values

A hash set (`unordered_set`, `HashSet`, `set`) answers "**have I seen x before?**" in O(1) on average. Walk the array, and before adding each value, check whether it's already in the set.

> [!TIP]
> A set costs **O(n) extra space**. When the question says "O(1) extra space", look for a maths trick (sum, XOR, voting) or a way to use the array's own indexes.

## Common mistakes

> [!MISTAKE]
> Summing many large numbers in an `int`. The total can overflow. Use `long long` (C++) or `long` (Java) for sums, or use XOR, which can't overflow.

## Quick check

```quiz
What is 9 ^ 9 ^ 4?
- 9
+ 4
- 0
> 9 ^ 9 = 0, and 0 ^ 4 = 4.
```
