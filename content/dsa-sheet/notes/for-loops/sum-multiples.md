## The problem

*LeetCode 2652.* Given n, return the sum of all numbers from 1 to n that are divisible by **3, 5 or 7**.

> [!EXAMPLE]
> **Input:** n = 7
>
> **Output:** 21
>
> The numbers are 3, 5, 6, 7. Their sum is 21.

## How to think about it

Walk through 1..n. For each number, ask one question: "is it divisible by **at least one** of 3, 5, 7?" "At least one" means **OR**.

Each number is added **once**, even if it is divisible by several (15 is divisible by 3 and 5, but counts once).

```flow
title: Add i to the sum?
if: i % 3 == 0 || i % 5 == 0 || i % 7 == 0 => add i
else: skip
run: i = 6 => 1
run: i = 15 => 1
run: i = 4 => else
```

```trace
title: n = 7
lang: cpp
int sum = 0;
for (int i = 1; i <= 7; i++) {
    if (i % 3 == 0 || i % 5 == 0 || i % 7 == 0)
        sum += i;
}
===
1 | sum=0 | Nothing added yet.
2 | i=1 |
3 | | 1 fails all three checks. Skip.
2 | i=2 |
3 | | 2 fails too.
2 | i=3 |
4 | sum=3 | 3 % 3 == 0. Add it.
2 | i=4 |
3 | | 4: skip.
2 | i=5 |
4 | sum=8 | 5 % 5 == 0. Add it.
2 | i=6 |
4 | sum=14 | 6 % 3 == 0.
2 | i=7 |
4 | sum=21 | 7 % 7 == 0.
2 | i=8 | 8 <= 7 is false. The answer is 21.
```

## Code

```code
--- C++
class Solution {
public:
    int sumOfMultiples(int n) {
        int sum = 0;
        for (int i = 1; i <= n; i++) {
            if (i % 3 == 0 || i % 5 == 0 || i % 7 == 0) sum += i;
        }
        return sum;
    }
};
--- Java
class Solution {
    public int sumOfMultiples(int n) {
        int sum = 0;
        for (int i = 1; i <= n; i++) {
            if (i % 3 == 0 || i % 5 == 0 || i % 7 == 0) sum += i;
        }
        return sum;
    }
}
--- Python
class Solution:
    def sumOfMultiples(self, n: int) -> int:
        total = 0
        for i in range(1, n + 1):
            if i % 3 == 0 or i % 5 == 0 or i % 7 == 0:
                total += i
        return total
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(1)** |

## Important points

> [!TIP]
> **Loop + filter + accumulate** is a pattern you will see constantly: go over every item, keep only those that pass a test, and add (or count) them.

> [!INTERVIEW]
> Follow-up: "Can you do it in O(1)?" Yes, with the sum formula for multiples (`k × m(m+1)/2` where `m = n / k`) and **inclusion–exclusion**: add the 3s, 5s, 7s; subtract the 15s, 21s, 35s (counted twice); add back the 105s. Knowing this idea exists is enough at this stage.

## Common mistakes

> [!MISTAKE]
> Three separate `if`s that each add `i`: 15 gets added twice. Use one condition joined with `||`.

## Check yourself

```quiz
For n = 10, which numbers are added?
- 3, 5, 6, 7, 9
+ 3, 5, 6, 7, 9, 10
- 3, 6, 9
> 10 is divisible by 5, so it is included too. The sum is 40.
```
