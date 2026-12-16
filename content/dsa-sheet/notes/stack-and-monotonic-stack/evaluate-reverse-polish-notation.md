## The problem

In **Reverse Polish Notation**, the operator comes **after** its two numbers: `6 2 /` means 6 / 2. No brackets are needed.

You get an array of strings, `tokens`. Each one is a whole number or one of the operators `+`, `-`, `*` and `/`. Work out the result. Division drops the part after the decimal point: 7 / 2 = 3 and −7 / 2 = −3. The input is always valid.

> [!EXAMPLE]
> **Input:** tokens = ["10", "6", "2", "/", "-", "3", "*"]
>
> **Output:** 21
>
> It means (10 − 6 / 2) · 3 = (10 − 3) · 3 = 21.

## How do you read it?

Go from left to right. Every operator works on the **two values just before it**, and its result takes their place:

```boxes
title: step by step
10 6 2 / - 3 * = 6 / 2 is 3 : the first operator is /
10 3 - 3 * = 10 − 3 is 7 : the next operator is -
7 3 * = 7 · 3 is 21 : the last operator is *
```

## 1. Brute force: replace in the list

**Idea.** Do exactly that on the list of tokens.

1. Find the **first** operator in the list, at index i.
2. Its two numbers are at i − 2 and i − 1. Work out the result.
3. Put the result at i − 2, and delete the two tokens after it.
4. Repeat until one token is left. That's the answer.

**On the example:** the list goes from 7 tokens to 5, then to 3, and then to 1, as in the picture above → **21**.

```code
--- C++
int evalRPN(vector<string>& tokens) {
    vector<string> t = tokens;
    while (t.size() > 1) {
        int i = 0;
        while (t[i] != "+" && t[i] != "-" && t[i] != "*" && t[i] != "/") i++;
        int a = stoi(t[i - 2]), b = stoi(t[i - 1]), r;
        if (t[i] == "+") r = a + b;
        else if (t[i] == "-") r = a - b;
        else if (t[i] == "*") r = a * b;
        else r = a / b;
        t[i - 2] = to_string(r);
        t.erase(t.begin() + i - 1, t.begin() + i + 1);
    }
    return stoi(t[0]);
}
--- Java
static int evalRPN(String[] tokens) {
    List<String> t = new ArrayList<>(Arrays.asList(tokens));
    while (t.size() > 1) {
        int i = 0;
        while (!"+-*/".contains(t.get(i))) i++;
        int a = Integer.parseInt(t.get(i - 2));
        int b = Integer.parseInt(t.get(i - 1));
        int r;
        switch (t.get(i)) {
            case "+": r = a + b; break;
            case "-": r = a - b; break;
            case "*": r = a * b; break;
            default: r = a / b;
        }
        t.set(i - 2, String.valueOf(r));
        t.remove(i);
        t.remove(i - 1);
    }
    return Integer.parseInt(t.get(0));
}
--- Python
def eval_rpn(tokens: list[str]) -> int:
    t = tokens[:]
    while len(t) > 1:
        i = 0
        while t[i] not in ("+", "-", "*", "/"):
            i += 1
        a, b = int(t[i - 2]), int(t[i - 1])
        if t[i] == "+":
            r = a + b
        elif t[i] == "-":
            r = a - b
        elif t[i] == "*":
            r = a * b
        else:
            r = int(a / b)  # drops the part after the decimal point
        t[i - 2:i + 1] = [str(r)]
    return int(t[0])
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | For each operator, it searches from the start and shifts the rest of the list. |
| Space | **O(n)** | A copy of the tokens. |

**What slows it down:** it goes back to the start after every operator, although everything before that point is only numbers that are waiting.

## 2. Optimal: a stack of numbers

**Idea.** Read the tokens once. Numbers have to **wait** until their operator comes, and an operator always takes the **two most recent** numbers. The most recent first: that's a stack.

1. A number: push it.
2. An operator: pop **b** first, then **a**. Push the result of `a op b`.
3. At the end, one number is left on the stack: the answer.

> [!IMPORTANT]
> The **first** number you pop is the **right** one. For `6 2 /`, the pops give b = 2 and then a = 6, and the result is a / b = 3. With + and ∗ the order doesn't matter, but with − and / it does.

### Dry run

```trace
title: tokens = ["10", "6", "2", "/", "-", "3", "*"]
lang: cpp
vector<int> st;
for (string& t : tokens) {
    if (t != "+" && t != "-" && t != "*" && t != "/") {
        st.push_back(stoi(t));
        continue;
    }
    int b = st.back(); st.pop_back();
    int a = st.back(); st.pop_back();
    if (t == "+") st.push_back(a + b);
    else if (t == "-") st.push_back(a - b);
    else if (t == "*") st.push_back(a * b);
    else st.push_back(a / b);
}
return st.back();
===
1 | tokens=[10,6,2,/,-,3,*] st=[] | st holds the numbers that are waiting.
4 | i=0@tokens st=[10] | 10 is a number: push it.
4 | i=1@tokens st=[10,6] | 6 is a number: push it.
4 | i=2@tokens st=[10,6,2] | 2 is a number: push it.
7 | i=3@tokens b=2 st=[10,6] | / is an operator. The first pop gives b = 2.
8 | a=6 st=[10] | The second pop gives a = 6.
12 | st=[10,3] | a / b = 6 / 2 = 3: push it.
7 | i=4@tokens -a b=3 st=[10] | - is an operator. The first pop gives b = 3.
8 | a=10 st=[] | The second pop gives a = 10.
10 | st=[7] | a - b = 10 - 3 = 7: push it.
4 | i=5@tokens -a -b st=[7,3] | 3 is a number: push it.
7 | i=6@tokens b=3 st=[7] | * is an operator. The first pop gives b = 3.
8 | a=7 st=[] | The second pop gives a = 7.
11 | st=[21] | a * b = 7 * 3 = 21: push it.
14 | -i -a -b | Every token is read. The one number left is the answer: 21.
```

```code
--- C++
int evalRPN(vector<string>& tokens) {
    vector<int> st;
    for (string& t : tokens) {
        if (t != "+" && t != "-" && t != "*" && t != "/") {
            st.push_back(stoi(t));
            continue;
        }
        int b = st.back(); st.pop_back();
        int a = st.back(); st.pop_back();
        if (t == "+") st.push_back(a + b);
        else if (t == "-") st.push_back(a - b);
        else if (t == "*") st.push_back(a * b);
        else st.push_back(a / b);
    }
    return st.back();
}
--- Java
static int evalRPN(String[] tokens) {
    Deque<Integer> st = new ArrayDeque<>();
    for (String t : tokens) {
        if (!"+-*/".contains(t)) {
            st.push(Integer.parseInt(t));
            continue;
        }
        int b = st.pop();
        int a = st.pop();
        switch (t) {
            case "+": st.push(a + b); break;
            case "-": st.push(a - b); break;
            case "*": st.push(a * b); break;
            default: st.push(a / b);
        }
    }
    return st.pop();
}
--- Python
def eval_rpn(tokens: list[str]) -> int:
    st = []
    for t in tokens:
        if t not in ("+", "-", "*", "/"):
            st.append(int(t))
            continue
        b = st.pop()
        a = st.pop()
        if t == "+":
            st.append(a + b)
        elif t == "-":
            st.append(a - b)
        elif t == "*":
            st.append(a * b)
        else:
            st.append(int(a / b))  # drops the part after the decimal point
    return st[-1]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Each token is read once, with O(1) work. |
| Space | **O(n)** | At most about half of the tokens wait on the stack. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Replace in the list | O(n²) | O(n) | To state the idea. |
| **Stack of numbers** | **O(n)** | **O(n)** | The expected answer. |

## Important points

> [!NOTE]
> This is how simple calculators work: they first turn `(10 − 6 / 2) · 3` into this notation, and then evaluate it with a stack. The order of the tokens already says what to do first, so no brackets are needed.

> [!INTERVIEW]
> If you're asked to handle normal expressions with brackets, look at **Basic Calculator** (LeetCode 224 and 227). They use a stack too.

## Common mistakes

> [!MISTAKE]
> Swapping a and b. `10 3 -` is 10 − 3 = 7, not 3 − 10. Name the first pop `b` and the second `a`, and you can't go wrong.

> [!MISTAKE]
> Using `//` in Python. It rounds **down**, so −7 // 2 gives −4. The question wants −3, which is what `int(a / b)` gives.

> [!MISTAKE]
> Testing "is it a number?" by looking at the first character only. The token "-11" starts with a minus, but it's a number. Compare with the four operators instead.

## Check yourself

```quiz
tokens = ["4", "9", "3", "-", "*"]. What's the result?
- 12
+ 24
- 33
> 9 3 - is 9 − 3 = 6. Then 4 6 * is 24.
```
