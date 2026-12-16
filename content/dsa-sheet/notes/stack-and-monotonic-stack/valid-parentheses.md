## The problem

The string `s` contains only the brackets `(`, `)`, `[`, `]`, `{` and `}`. Return **true** if it's valid:

- every opening bracket is closed by the **same type** of bracket
- the brackets are closed in the **right order**: the one opened last is closed first
- no closing bracket is left without an opening one

> [!EXAMPLE]
> **Input:** s = "{[]()}"
>
> **Output:** true

> [!EXAMPLE]
> **Input:** s = "([)]"
>
> **Output:** false. The `[` was opened last, so it has to be closed before the `(`.

## 1. Brute force: keep deleting pairs

**Idea.** In a valid string, some opening bracket always has its partner **right next to it**: "()", "[]" or "{}". Delete that pair and the rest must be valid too. Repeat until nothing can be deleted.

1. Look for "()", "[]" or "{}" in the string, and delete what you find.
2. Repeat as long as something was deleted.
3. If the string is empty at the end, it was valid.

**On the first example:** "{[]()}" → delete "[]" and "()" → "{}" → delete "{}" → "" is empty → **true**.

**On the second example:** "([)]" has no pair side by side. Nothing can be deleted, and the string isn't empty → **false**.

```code
--- C++
bool isValid(string s) {
    bool changed = true;
    while (changed) {
        changed = false;
        for (string pair : {"()", "[]", "{}"}) {
            size_t at = s.find(pair);
            if (at != string::npos) {
                s.erase(at, 2);
                changed = true;
            }
        }
    }
    return s.empty();
}
--- Java
static boolean isValid(String s) {
    int before = -1;
    while (before != s.length()) {
        before = s.length();
        s = s.replace("()", "").replace("[]", "").replace("{}", "");
    }
    return s.isEmpty();
}
--- Python
def is_valid(s: str) -> bool:
    before = -1
    while before != len(s):
        before = len(s)
        s = s.replace("()", "").replace("[]", "").replace("{}", "")
    return not s
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Up to n / 2 rounds, for example with "((((…))))", and each one reads the string again. |
| Space | **O(n)** | The shorter copies of the string. |

**What slows it down:** after each deletion it starts again **from the beginning**. But a deletion can only create a new pair at the place where the old one was.

## 2. Optimal: a stack

**Idea.** Read the string once. A closing bracket must match the **last** opening bracket that's still open, and a stack gives us exactly that one.

A small trick keeps the code short: when a bracket opens, push the **closing** bracket we expect for it. Then a closing bracket only has to be **equal** to the top.

1. For each character `c`:
   - an opening bracket: push its closing partner
   - a closing bracket: if the stack is empty, or the top isn't `c`, return false. Otherwise pop.
2. At the end, the stack must be **empty**. If something is left, a bracket was never closed.

### Dry run

```trace
title: s = "{[]()}"
lang: cpp
stack<char> st;
for (char c : s) {
    if (c == '(') st.push(')');
    else if (c == '[') st.push(']');
    else if (c == '{') st.push('}');
    else if (st.empty() || st.top() != c) return false;
    else st.pop();
}
return st.empty();
===
1 | s=['{','[',']','(',')','}'] st=[] | st holds the closing brackets we're waiting for.
2 | i=0@s c='{' | Read the first character.
5 | st=['}'] | It opens, so we now expect a }.
2 | i=1@s c='[' | Read the next one.
4 | st=['}',']'] | It opens. Now a ] must come before the }.
2 | i=2@s c=']' | Read the next one.
6 | | It closes. The top is ], which is the same.
7 | st=['}'] | Pop: this pair is done.
2 | i=3@s c='(' | Read the next one.
3 | st=['}',')'] | It opens, so expect a ).
2 | i=4@s c=')' | Read the next one.
7 | st=['}'] | The top is ), which is the same: pop.
2 | i=5@s c='}' | Read the last one.
7 | st=[] | The top is }, which is the same: pop.
9 | -i -c | Nothing is left open: return true.
```

### Dry run: the wrong order

```trace
title: s = "([)]"
lang: cpp
stack<char> st;
for (char c : s) {
    if (c == '(') st.push(')');
    else if (c == '[') st.push(']');
    else if (c == '{') st.push('}');
    else if (st.empty() || st.top() != c) return false;
    else st.pop();
}
return st.empty();
===
1 | s=['(','[',')',']'] st=[] | Nothing is open yet.
3 | i=0@s c='(' st=[')'] | ( opens: expect a ).
4 | i=1@s c='[' st=[')',']'] | [ opens: expect a ] first.
6 | i=2@s c=')' | ) closes, but the top is ]. They're different: return false.
```

```code
--- C++
bool isValid(string s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(') st.push(')');
        else if (c == '[') st.push(']');
        else if (c == '{') st.push('}');
        else if (st.empty() || st.top() != c) return false;
        else st.pop();
    }
    return st.empty();
}
--- Java
static boolean isValid(String s) {
    Deque<Character> st = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(') st.push(')');
        else if (c == '[') st.push(']');
        else if (c == '{') st.push('}');
        else if (st.isEmpty() || st.peek() != c) return false;
        else st.pop();
    }
    return st.isEmpty();
}
--- Python
def is_valid(s: str) -> bool:
    partner = {"(": ")", "[": "]", "{": "}"}
    st = []
    for c in s:
        if c in partner:
            st.append(partner[c])
        elif not st or st[-1] != c:
            return False
        else:
            st.pop()
    return not st
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Each character is read once, and pushed and popped at most once. |
| Space | **O(n)** | If all the brackets open, like "((((", all of them are on the stack. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Keep deleting pairs | O(n²) | O(n) | To state the idea. |
| **Stack** | **O(n)** | **O(n)** | The expected answer. |

## Important points

> [!IMPORTANT]
> There are three ways to fail, and the code checks all of them: the **wrong type** (the top is different), a closing bracket **too many** (the stack is empty), and an opening bracket **too many** (the stack isn't empty at the end).

> [!TIP]
> A string with an odd length can't be valid. `if (s.size() % 2 == 1) return false;` is a nice quick check at the start.

> [!INTERVIEW]
> "Why not just count the brackets?" With only one type, a counter is enough. With three types it isn't: "([)]" has the right counts, but the wrong order.

## Common mistakes

> [!MISTAKE]
> Returning `true` at the end instead of `st.empty()`. The string "((" never fails inside the loop, but it isn't valid.

> [!MISTAKE]
> Reading the top without checking for an empty stack. The string ")" crashes the program.

> [!MISTAKE]
> Checking `st.top() != c` before `st.empty()`. The order matters: the empty check must come first.

## Check yourself

```quiz
s = "(])". When does the stack solution return false?
- At the first character
+ At the second character
- At the end, because the stack isn't empty
> ( pushes a ). The second character is ], but the top is ), so it returns false at once.
```
