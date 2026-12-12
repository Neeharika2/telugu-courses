## The problem

*LeetCode 1342.* Given `num`, count the steps to reduce it to 0. In one step: if it is **even**, divide by 2; if it is **odd**, subtract 1.

> [!EXAMPLE]
> **Input:** num = 14
>
> **Output:** 6
>
> 14 → 7 → 6 → 3 → 2 → 1 → 0

## How to think about it

The rules are given; the number of steps is unknown. So: **while** num is not 0, apply the rule and count.

```flow
title: One step
if: num % 2 == 0 => num = num / 2
else: num = num - 1
run: num = 14 => 1
run: num = 7 => else
```

```trace
title: num = 14
lang: cpp
int num = 14, steps = 0;
while (num > 0) {
    if (num % 2 == 0) num /= 2;
    else num -= 1;
    steps++;
}
===
1 | num=14 steps=0 |
3 | num=7 | 14 is even: halve.
5 | steps=1 |
4 | num=6 | 7 is odd: subtract 1.
5 | steps=2 |
3 | num=3 |
5 | steps=3 |
4 | num=2 |
5 | steps=4 |
3 | num=1 |
5 | steps=5 |
4 | num=0 |
5 | steps=6 |
2 | | 0 > 0 is false. The answer is 6.
```

## Code

```code
--- C++
class Solution {
public:
    int numberOfSteps(int num) {
        int steps = 0;
        while (num > 0) {
            if (num % 2 == 0) num /= 2;
            else              num -= 1;
            steps++;
        }
        return steps;
    }
};
--- Java
class Solution {
    public int numberOfSteps(int num) {
        int steps = 0;
        while (num > 0) {
            if (num % 2 == 0) num /= 2;
            else              num -= 1;
            steps++;
        }
        return steps;
    }
}
--- Python
class Solution:
    def numberOfSteps(self, num: int) -> int:
        steps = 0
        while num > 0:
            if num % 2 == 0:
                num //= 2
            else:
                num -= 1
            steps += 1
        return steps
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(log num)**: at least every second step halves the number |
| Space | **O(1)** |

## Important points

> [!NOTE]
> Why O(log n)? An odd number becomes even after one step, and then it is halved. So at worst every **two** steps halve the number.

> [!INTERVIEW]
> Bit view (a nice follow-up): in binary, "divide by 2" removes the last bit, and "subtract 1" on an odd number clears the last 1-bit. So the answer is (number of bits) + (number of 1-bits) − 1.

## Common mistakes

> [!MISTAKE]
> Returning `steps` for `num = 0` incorrectly: the loop must run 0 times and return 0. `while (num > 0)` handles it.

## Check yourself

```quiz
How many steps for num = 8?
- 3
+ 4
- 8
> 8 → 4 → 2 → 1 → 0: three halvings and one subtraction.
```
