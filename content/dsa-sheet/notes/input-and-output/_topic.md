## Input and output in one picture

A program **reads** values from the keyboard (or a test file), **works** on them, and **prints** the result. On coding sites the judge types the input for you and compares your printed output with the expected answer, character by character.

```trace
title: Read two numbers, print their sum
lang: cpp
int a, b;
cin >> a >> b;
int sum = a + b;
cout << "Sum = " << sum << endl;
===
1 | a=? b=? | Two empty boxes. Their values are unknown until we read them.
2 | a=12 b=30 | The user typed "12 30". cin skips spaces and fills a, then b.
3 | sum=42 | Work on the values.
4 | out:"Sum = 42\n" | Print a label, the value, and a new line.
```

## Reading and printing in each language

| | C++ | Java | Python |
| --- | --- | --- | --- |
| Read an int | `cin >> n;` | `n = sc.nextInt();` | `n = int(input())` |
| Read two ints on one line | `cin >> a >> b;` | `a = sc.nextInt(); b = sc.nextInt();` | `a, b = map(int, input().split())` |
| Read a word | `cin >> s;` | `s = sc.next();` | `s = input()` |
| Read a whole line | `getline(cin, s);` | `s = sc.nextLine();` | `s = input()` |
| Print with new line | `cout << x << endl;` or `"\n"` | `System.out.println(x);` | `print(x)` |
| Print without new line | `cout << x;` | `System.out.print(x);` | `print(x, end="")` |

```code
--- C++
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;                          // reads one number
    cout << "You typed " << n << "\n";
    return 0;
}
--- Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();          // reads one number
        System.out.println("You typed " + n);
    }
}
--- Python
n = int(input())                       # input() always gives a string
print("You typed", n)
```

> [!IMPORTANT]
> In Python, `input()` **always returns text**. `input()` of "5" is the string `"5"`, so `"5" + 1` is an error. Convert first: `int(input())`.

## How input is split

`cin >>` and `Scanner.nextInt()` skip any spaces and new lines between values. So these three inputs are read the same way by `cin >> a >> b >> c`:

```
1 2 3          1          1 2
               2          3
               3
```

Python's `input()` is different: it reads **one whole line** at a time. If the numbers are on one line, use `input().split()`.

## Fast input and output

When the input has around 10⁵ or more numbers, the default I/O can be too slow.

```code
--- C++
int main() {
    ios::sync_with_stdio(false);   // faster cin/cout
    cin.tie(nullptr);
    // ... use "\n" instead of endl: endl also flushes, which is slow
}
--- Java
import java.io.*;
import java.util.*;

// BufferedReader is much faster than Scanner for big inputs
BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
StringTokenizer st = new StringTokenizer(br.readLine());
int n = Integer.parseInt(st.nextToken());
--- Python
import sys
input = sys.stdin.readline     # much faster for many lines
n = int(input())
```

## Common mistakes

> [!MISTAKE]
> **Extra or missing spaces and lines.** The judge compares output exactly. `"Sum=42"` and `"Sum = 42"` are different answers. Print exactly the format asked.

> [!MISTAKE]
> **Printing prompts like "Enter a number:" on coding sites.** The judge does not expect them, so your answer becomes wrong. Prompts are fine only in your own programs.

> [!MISTAKE]
> **`getline` right after `cin >> n`** reads an empty line (the leftover new line). See the problem "Read a full name with spaces" for the fix.

## Quick check

```quiz
In Python, the user types `7`. What is the type of `x` after `x = input()`?
- int
+ str
- float
> input() always returns a string. Use int(input()) to get a number.
```

```quiz
Input is "4 9" on one line. Which Python line reads both as ints?
- a, b = int(input())
+ a, b = map(int, input().split())
- a = int(input()); b = int(input())
> split() breaks the line into ["4", "9"], and map(int, ...) converts each one.
```
