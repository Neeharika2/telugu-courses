## The problem

Write two functions:

- `sumOfDigits(n)`: the sum of the digits of n.
- `isPalindrome(n)`: true if n reads the same backwards (121, 4554).

> [!EXAMPLE]
> sumOfDigits(4729) → 22 (4 + 7 + 2 + 9)
>
> isPalindrome(121) → true
>
> isPalindrome(123) → false

## How to think about it

Both use the **digit loop** from While loops: `n % 10` gives the last digit, `n / 10` removes it.

- **Sum of digits:** add each last digit.
- **Palindrome:** build the **reversed number** with `rev = rev * 10 + digit`, then compare it with the original.

```trace
title: isPalindrome(121)
lang: cpp
bool isPalindrome(int n) {
    int original = n, rev = 0;
    while (n > 0) {
        rev = rev * 10 + n % 10;
        n /= 10;
    }
    return rev == original;
}
===
1 | call:"isPalindrome(121)" n=121 |
2 | original=121 rev=0 | Keep a copy: n is about to be destroyed.
4 | rev=1 | 0 × 10 + 1.
5 | n=12 |
4 | rev=12 | 1 × 10 + 2. The digits pile up in reverse.
5 | n=1 |
4 | rev=121 | 12 × 10 + 1.
5 | n=0 |
7 | | 121 == 121: return true.
7 | ret out:"true" |
```

## Code

```code
--- C++
#include <iostream>
using namespace std;

int sumOfDigits(int n) {
    int sum = 0;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }
    return sum;
}

bool isPalindrome(int n) {
    if (n < 0) return false;
    long long original = n, rev = 0;
    while (n > 0) {
        rev = rev * 10 + n % 10;
        n /= 10;
    }
    return rev == original;
}

int main() {
    int n;
    cin >> n;
    cout << sumOfDigits(n) << " " << (isPalindrome(n) ? "true" : "false") << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    static int sumOfDigits(int n) {
        int sum = 0;
        while (n > 0) {
            sum += n % 10;
            n /= 10;
        }
        return sum;
    }

    static boolean isPalindrome(int n) {
        if (n < 0) return false;
        long original = n, rev = 0;
        while (n > 0) {
            rev = rev * 10 + n % 10;
            n /= 10;
        }
        return rev == original;
    }

    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        System.out.println(sumOfDigits(n) + " " + isPalindrome(n));
    }
}
--- Python
def sum_of_digits(n: int) -> int:
    total = 0
    while n > 0:
        total += n % 10
        n //= 10
    return total

def is_palindrome(n: int) -> bool:
    if n < 0:
        return False
    original, rev = n, 0
    while n > 0:
        rev = rev * 10 + n % 10
        n //= 10
    return rev == original

n = int(input())
print(sum_of_digits(n), is_palindrome(n))
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(d)** each, d = number of digits |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> **Save the original** before the loop. The loop changes n down to 0, so without a copy you have nothing to compare `rev` with.

> [!NOTE]
> Changing `n` inside the function does **not** change the caller's variable: n is a copy (pass by value, coming up in topic 1.16).

> [!INTERVIEW]
> This is LeetCode 9, "Palindrome Number". Negative numbers are never palindromes ("-121" backwards is "121-"). Use `long long` for `rev`: reversing a large int can overflow.

## Common mistakes

> [!MISTAKE]
> Comparing `rev == n` after the loop: n is 0 by then, so only 0 would be a palindrome.

## Check yourself

```quiz
What does sumOfDigits(1005) return?
- 15
+ 6
- 1005
> 1 + 0 + 0 + 5 = 6.
```
