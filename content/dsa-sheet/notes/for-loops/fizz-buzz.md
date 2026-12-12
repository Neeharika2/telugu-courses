## The problem

*LeetCode 412.* For every number from 1 to n, output:

- `"FizzBuzz"` if it is divisible by **both 3 and 5**
- `"Fizz"` if divisible by 3
- `"Buzz"` if divisible by 5
- the number itself otherwise

Return the answers as a list of strings.

> [!EXAMPLE]
> **Input:** n = 15
>
> **Output:** 1, 2, Fizz, 4, Buzz, Fizz, 7, 8, Fizz, Buzz, 11, Fizz, 13, 14, FizzBuzz

## How to think about it

Two ideas combine here: a **loop** over 1..n, and an **if / else-if chain** for each number.

The only trap is **order**. 15 is divisible by 3, by 5, and by both. If you check `% 3` first, 15 prints "Fizz" and the chain stops. The **most specific** case ("both") must come first.

```flow
title: One number
if: i % 15 == 0 => FizzBuzz
if: i % 3 == 0 => Fizz
if: i % 5 == 0 => Buzz
else: the number itself
run: i = 15 => 1
run: i = 9 => 2
run: i = 10 => 3
run: i = 7 => else
```

`i % 15 == 0` is the same as `i % 3 == 0 && i % 5 == 0`, because 3 and 5 share no factors.

## Dry run of the loop

```trace
title: n = 5
lang: cpp
for (int i = 1; i <= n; i++) {
    if (i % 15 == 0) ans.push_back("FizzBuzz");
    else if (i % 3 == 0) ans.push_back("Fizz");
    else if (i % 5 == 0) ans.push_back("Buzz");
    else ans.push_back(to_string(i));
}
===
1 | i=1 | Start at 1.
5 | out:"1 " | Not divisible by 15, 3 or 5: the number itself.
1 | i=2 |
5 | out:"2 " |
1 | i=3 |
3 | out:"Fizz " | 3 % 15 is not 0, but 3 % 3 is.
1 | i=4 |
5 | out:"4 " |
1 | i=5 |
4 | out:"Buzz " | Fails the 15 and 3 checks, passes 5 % 5.
1 | i=6 | 6 <= 5 is false. The answer is [1, 2, Fizz, 4, Buzz].
```

## Code

```code
--- C++
class Solution {
public:
    vector<string> fizzBuzz(int n) {
        vector<string> ans;
        for (int i = 1; i <= n; i++) {
            if (i % 15 == 0)     ans.push_back("FizzBuzz");
            else if (i % 3 == 0) ans.push_back("Fizz");
            else if (i % 5 == 0) ans.push_back("Buzz");
            else                 ans.push_back(to_string(i));
        }
        return ans;
    }
};
--- Java
class Solution {
    public List<String> fizzBuzz(int n) {
        List<String> ans = new ArrayList<>();
        for (int i = 1; i <= n; i++) {
            if (i % 15 == 0)     ans.add("FizzBuzz");
            else if (i % 3 == 0) ans.add("Fizz");
            else if (i % 5 == 0) ans.add("Buzz");
            else                 ans.add(String.valueOf(i));
        }
        return ans;
    }
}
--- Python
class Solution:
    def fizzBuzz(self, n: int) -> list[str]:
        ans = []
        for i in range(1, n + 1):
            if i % 15 == 0:
                ans.append("FizzBuzz")
            elif i % 3 == 0:
                ans.append("Fizz")
            elif i % 5 == 0:
                ans.append("Buzz")
            else:
                ans.append(str(i))
        return ans
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)**: one loop, constant work per number |
| Space | **O(n)** for the answer list (O(1) extra) |

## Important points

> [!IMPORTANT]
> **Most specific condition first.** This is the lesson of FizzBuzz, and it applies to every else-if chain you write.

> [!INTERVIEW]
> FizzBuzz is famous as a screening question because many people get the order wrong or print instead of return. A follow-up: "What if we add 7 → Bazz?" A clean answer builds the string: start empty, append "Fizz" if `% 3`, "Buzz" if `% 5`, "Bazz" if `% 7`, and use the number if it is still empty. No special "both" case needed.

## Common mistakes

> [!MISTAKE]
> Checking `% 3` before `% 15`: 15, 30, 45 come out as "Fizz".

> [!MISTAKE]
> Starting the loop at 0. The problem asks for 1 to n.

## Check yourself

```quiz
What is the answer for i = 30?
- Fizz
- Buzz
+ FizzBuzz
> 30 is divisible by both 3 and 5, and that check comes first.
```
