## Understand the problem

Normally we write the operator **between** two numbers: `6 / 2`. In **Reverse Polish Notation** (RPN), the operator comes **after** its two numbers: `6 2 /`.

You get a calculation written in this way. Work out the result.

**Input:** an array of strings, `tokens`. A **token** is one piece of the calculation. It's either a whole number, like `"10"` or `"-3"`, or one of the four operators `"+"`, `"-"`, `"*"` and `"/"`.

**Output:** the result, a whole number.

Three things are promised:

- The calculation is always valid: every operator has its two numbers.
- Nothing is divided by zero.
- All the results fit into a normal 32-bit `int`.

And one rule: **division cuts off the part after the decimal point.** So 7 / 2 = 3, and −7 / 2 = −3.

### Example 1

```diagram
title: tokens = ["2", "3", "+", "4", "*"]
array tokens: 2, 3, +, 4, * | on: 0, 1, 2
text: The `+` belongs to the two numbers before it: 2 + 3 = 5. Then 5 and 4 are multiplied: 5 × 4 = **20**. In normal writing, this is (2 + 3) × 4.
```

### Example 2

```diagram
title: tokens = ["10", "6", "2", "/", "-", "3", "*"]
array tokens: 10, 6, 2, /, -, 3, * | on: 1, 2, 3
text: 6 / 2 = 3. Then 10 − 3 = 7. Then 7 × 3 = **21**. In normal writing, this is (10 − 6 / 2) × 3.
```

Notice that **no brackets** are needed. The order of the tokens already says what to do first.

### Special inputs to keep in mind

- **Only one token**, like `["18"]`: there's no operator, so the result is 18.
- **Negative numbers**, like `"-11"`: this token starts with a minus, but it's a **number**, not an operator.
- **Division with a negative result:** −7 / 2 is −3, not −4.

## What you need to know first

### How to read RPN

Go from left to right. When you meet an operator, it works on the **two values directly before it**. Its result takes the place of all three:

```diagram
title: Three tokens become one value
step: The first operator is `/`
array: 10, 6, 2, /, -, 3, * | on: 1, 2, 3
arrow: 6 / 2 = 3
array: 10, 3, -, 3, * | on: 1
text: The 3 is a normal value now. The next operator, `-`, will use 10 and 3.
```

### A stack, in short

A **stack** is like a pile of plates. You only work at the **top**:

```diagram
title: Push puts a value on top, pop takes the top value off
stack start: 5, 8
stack push 3: 5, 8, 3 | on: 2
stack pop: 5, 8
```

- **push(x)** puts `x` on top.
- **pop()** takes the top value off.
- **top()** looks at the top value without removing it. Java calls it `peek()`, and in Python it's `st[-1]`.
- **empty()** tells you if nothing is left.

The last value in is the first one out. Every operation takes O(1) time: one small step, however tall the pile is.

> [!IMPORTANT]
> Never read or pop an **empty** stack. Check `empty()` first.

If stacks are new to you, read [Valid Parentheses](/courses/data-structures-and-algorithms/stack-and-monotonic-stack/valid-parentheses) first. It explains them slowly.

### From text to a number

The tokens are **strings**, so `"10"` is a piece of text: the characters 1 and 0. You can't calculate with text. It has to be turned into a number first:

| Language | Code | Result |
| --- | --- | --- |
| C++ | `stoi("10")` | the number 10 |
| Java | `Integer.parseInt("10")` | the number 10 |
| Python | `int("10")` | the number 10 |

All three also understand `"-11"`.

### Dividing whole numbers

In C++ and Java, dividing two `int` values cuts off the decimals: `-7 / 2` is `-3`. That's exactly what we need.

Python is different. `-7 / 2` gives `-3.5`, and `-7 // 2` rounds **down** to `-4`. So in Python we write `int(a / b)`, which cuts off the decimals.

## 1. Brute force: replace in the list

### The idea

Do exactly what you'd do on paper:

1. Find the **first** operator in the list.
2. Its two numbers stand directly before it. Calculate the result.
3. Replace these three tokens with the result.
4. Repeat until only one token is left. That's the answer.

### Why does it work?

Everything before the **first** operator is a number. So its two values are ready, and nothing has to be calculated before it. Each round removes one operator, and the meaning of the calculation stays the same.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

bool isOperator(const string& t) {
    return t == "+" || t == "-" || t == "*" || t == "/";
}

int calculate(int a, int b, const string& op) {
    if (op == "+") return a + b;
    if (op == "-") return a - b;
    if (op == "*") return a * b;
    return a / b;                            // cuts off the decimals
}

int evalRPN(vector<string> tokens) {
    while (tokens.size() > 1) {
        int i = 0;
        while (!isOperator(tokens[i])) i++;  // find the first operator
        int a = stoi(tokens[i - 2]);
        int b = stoi(tokens[i - 1]);
        tokens[i - 2] = to_string(calculate(a, b, tokens[i]));
        tokens.erase(tokens.begin() + i - 1, tokens.begin() + i + 1);
    }
    return stoi(tokens[0]);
}

int main() {
    cout << evalRPN({"10", "6", "2", "/", "-", "3", "*"}) << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Main {
    static boolean isOperator(String t) {
        return t.equals("+") || t.equals("-") || t.equals("*") || t.equals("/");
    }

    static int calculate(int a, int b, String op) {
        if (op.equals("+")) return a + b;
        if (op.equals("-")) return a - b;
        if (op.equals("*")) return a * b;
        return a / b;                            // cuts off the decimals
    }

    static int evalRPN(String[] input) {
        List<String> tokens = new ArrayList<>(Arrays.asList(input));
        while (tokens.size() > 1) {
            int i = 0;
            while (!isOperator(tokens.get(i))) i++;   // find the first operator
            int a = Integer.parseInt(tokens.get(i - 2));
            int b = Integer.parseInt(tokens.get(i - 1));
            tokens.set(i - 2, String.valueOf(calculate(a, b, tokens.get(i))));
            tokens.remove(i);                         // the operator
            tokens.remove(i - 1);                     // the second number
        }
        return Integer.parseInt(tokens.get(0));
    }

    public static void main(String[] args) {
        System.out.println(evalRPN(new String[] {"10", "6", "2", "/", "-", "3", "*"}));
    }
}
--- Python
def is_operator(t):
    return t in ("+", "-", "*", "/")


def calculate(a, b, op):
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "*":
        return a * b
    return int(a / b)                # cuts off the decimals


def eval_rpn(tokens):
    tokens = tokens[:]               # a copy: don't change the input
    while len(tokens) > 1:
        i = 0
        while not is_operator(tokens[i]):    # find the first operator
            i += 1
        a = int(tokens[i - 2])
        b = int(tokens[i - 1])
        tokens[i - 2] = str(calculate(a, b, tokens[i]))
        del tokens[i - 1:i + 1]      # the second number and the operator
    return int(tokens[0])


print(eval_rpn(["10", "6", "2", "/", "-", "3", "*"]))
```

It prints `21`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `isOperator` | tells operators from numbers | `"-3"` must count as a number |
| `calculate` | does one calculation | keeps the main function short |
| `while (tokens.size() > 1)` | repeats until one value is left | that one is the answer |
| the inner `while` | finds the first operator, at `i` | its two numbers are ready |
| `tokens[i - 2] = …` | the result replaces the first number | – |
| `erase`, `remove`, `del` | delete the second number and the operator | they've been used |

### Dry run

```diagram
title: The list gets shorter by two tokens in every round
step: Round 1: the first operator is at i = 3. Calculate 6 / 2 = 3.
array tokens: 10, 6, 2, /, -, 3, * | on: 1, 2, 3 | at: i=3
step: Round 2: the first operator is at i = 2. Calculate 10 − 3 = 7.
array tokens: 10, 3, -, 3, * | on: 0, 1, 2 | at: i=2
step: Round 3: the first operator is at i = 2. Calculate 7 × 3 = 21.
array tokens: 7, 3, * | on: 0, 1, 2 | at: i=2
step: One token is left: stop
array tokens: 21 | hit: 0
text: Return **21**.
```

### Time and space

Let n be the number of tokens.

**Time: O(n²).** There are about n / 2 operators, so about n / 2 rounds. In each round we search from the beginning and move the rest of the list, which is up to n steps.

**Space: O(n)** for the copy of the list.

**The limitation:** after every calculation, we go back to the **beginning** and walk over the same numbers again.

## 2. Optimal: a stack of numbers

### The intuition

Read the tokens only once. When you see a number, you can't do anything with it yet. It has to **wait** for its operator.

When an operator comes, which numbers does it need? The **two most recent** ones that are still waiting. The most recent first: that's a stack.

```diagram
title: When the first operator arrives in 10 6 2 /
stack waiting: 10, 6, 2 | on: 1, 2
text: `/` takes the two on top: 2 and 6. The 10 keeps waiting below. Then the result 3 goes on the stack, because it's a value that waits for the next operator.
```

### The order matters

The number on **top** came last, so it's the **right** side of the calculation:

```diagram
title: 6 2 / means 6 / 2
stack before: 6, 2
stack after b = pop: 6
stack after a = pop:
vars: a = 6, b = 2
text: The **first** pop gives `b`, the right number. The **second** pop gives `a`, the left number. Then we calculate `a / b` = 6 / 2 = 3.
```

For `+` and `*`, the order makes no difference. For `-` and `/`, it does: 2 / 6 would be 0.

### The steps

1. Start with an empty stack.
2. Read the tokens from left to right:
   - It's a **number**: push it.
   - It's an **operator**: pop `b`, then pop `a`. Calculate `a op b`, and push the result.
3. At the end, exactly one number is on the stack. That's the answer.

### The code

```code
--- C++
#include <iostream>
#include <stack>
#include <string>
#include <vector>
using namespace std;

bool isOperator(const string& t) {
    return t == "+" || t == "-" || t == "*" || t == "/";
}

int calculate(int a, int b, const string& op) {
    if (op == "+") return a + b;
    if (op == "-") return a - b;
    if (op == "*") return a * b;
    return a / b;                    // cuts off the decimals
}

int evalRPN(vector<string> tokens) {
    stack<int> st;                   // numbers that wait for an operator
    for (const string& t : tokens) {
        if (!isOperator(t)) {
            st.push(stoi(t));
        } else {
            int b = st.top();        // the right number comes first
            st.pop();
            int a = st.top();
            st.pop();
            st.push(calculate(a, b, t));
        }
    }
    return st.top();
}

int main() {
    cout << evalRPN({"10", "6", "2", "/", "-", "3", "*"}) << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Deque;

public class Main {
    static boolean isOperator(String t) {
        return t.equals("+") || t.equals("-") || t.equals("*") || t.equals("/");
    }

    static int calculate(int a, int b, String op) {
        if (op.equals("+")) return a + b;
        if (op.equals("-")) return a - b;
        if (op.equals("*")) return a * b;
        return a / b;                    // cuts off the decimals
    }

    static int evalRPN(String[] tokens) {
        Deque<Integer> st = new ArrayDeque<>();   // numbers that wait for an operator
        for (String t : tokens) {
            if (!isOperator(t)) {
                st.push(Integer.parseInt(t));
            } else {
                int b = st.pop();        // the right number comes first
                int a = st.pop();
                st.push(calculate(a, b, t));
            }
        }
        return st.peek();
    }

    public static void main(String[] args) {
        System.out.println(evalRPN(new String[] {"10", "6", "2", "/", "-", "3", "*"}));
    }
}
--- Python
def is_operator(t):
    return t in ("+", "-", "*", "/")


def calculate(a, b, op):
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "*":
        return a * b
    return int(a / b)                # cuts off the decimals


def eval_rpn(tokens):
    st = []                          # numbers that wait for an operator
    for t in tokens:
        if not is_operator(t):
            st.append(int(t))
        else:
            b = st.pop()             # the right number comes first
            a = st.pop()
            st.append(calculate(a, b, t))
    return st[-1]


print(eval_rpn(["10", "6", "2", "/", "-", "3", "*"]))
```

It prints `21`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `stack<int> st` | holds the numbers that wait | – |
| `!isOperator(t)` | is it a number? | `stoi("+")` would stop the program with an error |
| `stoi(t)` | turns text into a number | you can't calculate with text |
| `b` first, then `a` | right number, then left number | 10 − 3 would become 3 − 10 |
| `st.pop()` after each `top()` (C++) | removes the used number | it would be used twice |
| `st.push(calculate(…))` | the result waits for the next operator | it would be lost |
| `return st.top()` | the only number left | – |

### Dry run: 10 6 2 / - 3 *

```diagram
title: The stack after every token
stack read 10: 10 | on: 0
stack read 6: 10, 6 | on: 1
stack read 2: 10, 6, 2 | on: 2
stack read /: 10, 3 | hit: 1
stack read -: 7 | hit: 0
stack read 3: 7, 3 | on: 1
stack read *: 21 | hit: 0
text: Blue values are numbers that were pushed. Green values are results: 6 / 2 = 3, then 10 − 3 = 7, then 7 × 3 = **21**.
```

As a table:

| Token | `b` | `a` | Calculation | Stack after |
| --- | --- | --- | --- | --- |
| `10` | – | – | – | 10 |
| `6` | – | – | – | 10 6 |
| `2` | – | – | – | 10 6 2 |
| `/` | 2 | 6 | 6 / 2 = 3 | 10 3 |
| `-` | 3 | 10 | 10 − 3 = 7 | 7 |
| `3` | – | – | – | 7 3 |
| `*` | 3 | 7 | 7 × 3 = 21 | 21 |

And line by line. In the boxes, the top of the stack is on the right:

```trace
title: tokens = ["10", "6", "2", "/", "-", "3", "*"]
lang: cpp
stack<int> st;
for (const string& t : tokens) {
    if (!isOperator(t)) {
        st.push(stoi(t));
    } else {
        int b = st.top();
        st.pop();
        int a = st.top();
        st.pop();
        st.push(calculate(a, b, t));
    }
}
return st.top();
===
1 | tokens=[10,6,2,/,-,3,*] st=[] | No number is waiting yet.
2 | i=0@tokens | Read the first token: 10.
4 | st=[10] | It's a number: push it.
2 | i=1@tokens | Read 6.
4 | st=[10,6] | It's a number: push it.
2 | i=2@tokens | Read 2.
4 | st=[10,6,2] | It's a number: push it.
2 | i=3@tokens | Read /. It's an operator.
6 | b=2 | The top is the right number: b = 2.
7 | st=[10,6] | Take it off.
8 | a=6 | The new top is the left number: a = 6.
9 | st=[10] | Take it off.
10 | st=[10,3] | 6 / 2 = 3. Push the result.
2 | i=4@tokens -a -b | Read -. It's an operator.
6 | b=3 | The top is b = 3, the result from before.
7 | st=[10] | Take it off.
8 | a=10 | a = 10. It has waited since the start.
9 | st=[] | Take it off.
10 | st=[7] | 10 − 3 = 7. Push the result.
2 | i=5@tokens -a -b | Read 3.
4 | st=[7,3] | It's a number: push it.
2 | i=6@tokens | Read *. It's an operator.
6 | b=3 | b = 3.
7 | st=[7] | Take it off.
8 | a=7 | a = 7.
9 | st=[] | Take it off.
10 | st=[21] | 7 × 3 = 21. Push the result.
13 | -i -a -b | All the tokens are read. One number is left: return 21.
```

### Why does it work?

At every moment, the stack holds the values that are calculated but not used yet, from left to right. An operator in RPN always belongs to the two values directly before it. Those are exactly the two on top.

Every number adds one value to the stack. Every operator takes two and gives one back. In a valid calculation, exactly one value is left at the end.

### Time and space

**Time: O(n).** Each token is read once. A number needs one push. An operator needs two pops, one calculation and one push. That's a fixed number of steps per token.

**Space: O(n).** In the worst case all the numbers come first, like `1 2 3 4 + + +`. Then about half of the tokens wait on the stack.

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Replace in the list | O(n²) | O(n) | to explain how RPN is read |
| **Stack of numbers** | **O(n)** | **O(n)** | **the expected answer** |

## Edge cases

### Only one token: ["18"]

The loop pushes 18, and there's no operator. The stack holds one number: return **18**.

### A negative number: ["4", "-11", "+"]

```diagram
title: "-11" is a number
stack read 4: 4 | on: 0
stack read -11: 4, -11 | on: 1
stack read +: -7 | hit: 0
text: `isOperator` compares the **whole** token with `"-"`. The token `"-11"` is different, so it's pushed as a number. 4 + (−11) = **−7**.
```

### Division with a negative result: ["-7", "2", "/"]

−7 / 2 is −3.5. Cutting off the decimals gives **−3**. C++ and Java do this on their own, and in Python `int(a / b)` does it.

### All the numbers first: ["1", "2", "3", "4", "+", "+", "+"]

```diagram
title: The stack gets high, and then shrinks
stack 4 numbers: 1, 2, 3, 4
stack read +: 1, 2, 7 | hit: 2
stack read +: 1, 9 | hit: 1
stack read +: 10 | hit: 0
text: 3 + 4 = 7, then 2 + 7 = 9, then 1 + 9 = **10**.
```

## Common mistakes

> [!MISTAKE]
> **Mixing up `a` and `b`.** The first pop is the **right** number. With the order swapped, `10 3 -` gives −7 and not 7.

> [!MISTAKE]
> **Looking only at the first character.** `"-11"` starts with a minus, but it's a number. Compare the whole token.

> [!MISTAKE]
> **Using `//` in Python.** It rounds down, so `-7 // 2` is −4. The problem wants −3: use `int(a / b)`.

> [!MISTAKE]
> **Forgetting to push the result.** The next operator needs it as one of its two numbers.

## In an interview

### How to recognise it

- Values must **wait**, and the **most recent** ones are used first.
- A calculation, or a formula in some special notation, must be evaluated.

### What to say

1. "An operator uses the two most recent values, so I keep the waiting values on a stack."
2. "The first pop is the right number, the second one is the left number."
3. "I push the result back, because the next operator may need it."
4. "Each token is handled once: O(n) time, O(n) space."

### Questions they may ask next

**"Why would anybody write calculations like this?"** Because a computer can evaluate them with one stack and one pass. It needs no brackets and no rules like "multiply before you add". Many calculators turn your input into RPN first.

**"How do you evaluate normal notation, like (10 − 6 / 2) × 3?"** Use a second stack for the operators that have to wait. An operator waits while a stronger one, like `*` or `/`, may still come after it.

**"What if the input could be invalid?"** Before an operator, check that the stack has at least two values. At the end, check that exactly one is left.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Basic Calculator II | normal notation without brackets, numbers on a stack |
| Basic Calculator | normal notation with brackets |
| Valid Parentheses | the newest entry is needed first |
| Decode String | unfinished parts wait on a stack |

## Check yourself

```quiz
tokens = ["4", "9", "3", "-", "*"]. What is the result?
- 12
+ 24
- 33
> 9 3 - means 9 − 3 = 6. Then 4 6 * is 24.
```

```quiz
You pop twice for the operator "-" and get 5 first, then 8. What do you calculate?
- 5 − 8
+ 8 − 5
- It doesn't matter
> The first pop is the right number b = 5. The second is the left number a = 8. So it's a − b = 8 − 5 = 3.
```

```quiz
What is on the stack, from bottom to top, after "2", "5", "1", "+"?
+ 2, 6
- 2, 5, 1
- 8
> The + takes 1 and 5 and pushes 6. The 2 is still waiting below.
```

```quiz
Why is "-11" handled as a number?
- Because it has no operator after it
+ Because the whole token is compared with "-", and it's different
- Because negative numbers can't be pushed
> isOperator is only true if the token is exactly "+", "-", "*" or "/".
```

```quiz
What must −9 / 4 give in this problem?
+ −2
- −3
- −2.25
> −9 / 4 is −2.25. Cutting off the decimals gives −2. Rounding down would give −3, which is wrong here.
```
