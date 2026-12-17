## Understand the problem

You get a piece of text that contains only brackets. There are three types:

| Type | Opening bracket | Closing bracket |
| --- | --- | --- |
| round | `(` | `)` |
| square | `[` | `]` |
| curly | `{` | `}` |

Decide whether the brackets are used **correctly**. That means three things:

1. Every opening bracket is closed by a bracket of the **same type**.
2. Brackets are closed in the **right order**. The one opened last must be closed first.
3. Every closing bracket has an opening bracket that belongs to it.

**Input:** a string `s`. A **string** is a piece of text: a row of characters. LeetCode promises at least one character.

**Output:** `true` if the brackets are correct, otherwise `false`.

### Example 1: correct

```diagram
title: s = "{[]()}"
array s: {, [, ], (, ), } | on: 0, 5 | hit: 1, 2
text: `[` and `]` belong together, and so do `(` and `)`. The curly brackets go around both pairs. The answer is **true**.
```

### Example 2: the wrong order

```diagram
title: s = "([)]"
array s: (, [, ), ] | on: 1, 2
text: `[` was opened last, so it must be closed first. But the next closing bracket is `)`. The answer is **false**.
```

Every type has one opening and one closing bracket here. So **counting isn't enough**: the order matters.

Think of boxes inside boxes. You can't close the big box while a smaller one inside it is still open.

### Special inputs to keep in mind

- **Only opening brackets**, like `"(("`: nothing is closed, so it's false.
- **Starts with a closing bracket**, like `")("`: nothing is open yet, so it's false.
- **An odd number of characters:** always false, because correct brackets come in pairs.

## What you need to know first

### What is a stack?

Think of a pile of plates. You put a clean plate on **top**. When you need a plate, you take the **top** one. You can't pull one out of the middle.

A **stack** is a way to store values that follows exactly this rule. The last value you put in is the first one you get out. The English name for the rule is **LIFO**: *last in, first out*.

### The four operations

```diagram
title: Watch the top of the stack
stack new stack:
stack push 5: 5 | on: 0
stack push 8: 5, 8 | on: 1
stack push 3: 5, 8, 3 | on: 2
stack pop: 5, 8
text: The stack starts empty. Each **push** puts a value on top. **Pop** takes the top value off. 3 came in last, so it leaves first.
```

| Operation | What it does | Changes the stack? |
| --- | --- | --- |
| `push(x)` | puts `x` on top | yes |
| `pop()` | takes the top value off | yes |
| `top()` | tells you the top value | no |
| `empty()` | tells you if the stack has no values | no |

Every operation only touches the top. So each one takes the same small time, no matter how many values are below. We write that as **O(1)**.

### How is it stored inside?

A stack can be kept in a normal array. The **end** of the array is the top:

```diagram
title: The same stack, as an array
step: Three values
array values: 5, 8, 3 | at: top=2 | on: 2
step: After pop: the last value is gone
array values: 5, 8 | at: top=1 | on: 1
text: Adding or removing at the end is cheap, because no other value has to move.
```

### A stack in code

You don't have to build it yourself. Every language has one:

```code
--- C++
stack<int> st;           // needs #include <stack>
st.push(5);              // 5
st.push(8);              // 5 8
int x = st.top();        // x is 8, and the stack is still 5 8
st.pop();                // 5      (removes 8, but doesn't return it)
bool e = st.empty();     // false: 5 is still there
--- Java
Deque<Integer> st = new ArrayDeque<>();   // both from java.util
st.push(5);              // 5
st.push(8);              // 5 8
int x = st.peek();       // x is 8, and the stack is still 5 8
st.pop();                // 5      (removes 8 and returns it)
boolean e = st.isEmpty();   // false: 5 is still there
--- Python
st = []                  # a normal list works as a stack
st.append(5)             # [5]       append is push
st.append(8)             # [5, 8]
x = st[-1]               # x is 8: the last element is the top
st.pop()                 # [5]       (removes 8 and returns it)
e = len(st) == 0         # False: 5 is still there
```

> [!IMPORTANT]
> Never call `top()` or `pop()` on an **empty** stack. C++ may crash or give you rubbish, `peek()` in Java gives null, and Python stops with an error. Always check first if it's empty.

### Why does a stack fit brackets?

The bracket that was opened **last** must be closed **first**. That's "last in, first out": exactly what a stack does.

## 1. Brute force: keep deleting pairs

### The idea

Look at `"{[]()}"`. Two brackets that stand **side by side** and belong together, like `[]`, are certainly fine. So delete them. What's left must be correct too:

1. Look for `()`, `[]` or `{}` in the string.
2. If you find one, delete it, and look again from the beginning.
3. If there's no such pair any more, stop.
4. If the string is empty now, it was correct.

### Why does it work?

A correct string always has a pair standing side by side. Look at the **first closing** bracket in it. Everything before it is an opening bracket, so the one directly before it was opened last. They must belong together.

So a correct string can always be made shorter, until nothing is left. And deleting a pair never makes a wrong string correct: its order problem stays.

### The code

```code
--- C++
#include <iostream>
#include <string>
using namespace std;

bool isValid(string s) {
    while (true) {
        size_t at = s.find("()");                       // where is a pair?
        if (at == string::npos) at = s.find("[]");
        if (at == string::npos) at = s.find("{}");
        if (at == string::npos) break;                  // no pair is left
        s.erase(at, 2);                                 // delete 2 characters
    }
    return s.empty();
}

int main() {
    cout << boolalpha;             // print true and false as words
    cout << isValid("{[]()}") << "\n";
    cout << isValid("([)]") << "\n";
    return 0;
}
--- Java
public class Main {
    static boolean isValid(String s) {
        while (true) {
            int at = s.indexOf("()");                       // where is a pair?
            if (at == -1) at = s.indexOf("[]");
            if (at == -1) at = s.indexOf("{}");
            if (at == -1) break;                            // no pair is left
            s = s.substring(0, at) + s.substring(at + 2);   // leave out 2 characters
        }
        return s.isEmpty();
    }

    public static void main(String[] args) {
        System.out.println(isValid("{[]()}"));
        System.out.println(isValid("([)]"));
    }
}
--- Python
def is_valid(s):
    while True:
        at = s.find("()")                # where is a pair?
        if at == -1:
            at = s.find("[]")
        if at == -1:
            at = s.find("{}")
        if at == -1:                     # no pair is left
            break
        s = s[:at] + s[at + 2:]          # leave out 2 characters
    return s == ""


print(is_valid("{[]()}"))
print(is_valid("([)]"))
```

It prints `true` and then `false`. (Python writes them as `True` and `False`.)

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `while (true)` | repeats until `break` | we don't know how many pairs there are |
| `find("()")` | gives the position of the first `()` | in C++, `npos` means "not found". In Java and Python it's -1 |
| the next two lines | look for the other types | only if nothing was found yet |
| `break` | leaves the loop | nothing can be deleted any more |
| `erase(at, 2)` | deletes two characters from position `at` | the pair is done |
| `return s.empty()` | is nothing left? | leftovers are brackets without a partner |

### Dry run: `s = "{[]()}"`

```diagram
title: One pair disappears in every round
step: Round 1: find `()` at position 3
array s: {, [, ], (, ), } | on: 3, 4
step: Round 2: there's no `()`, but `[]` is at position 1
array s: {, [, ], } | on: 1, 2
step: Round 3: now `{` and `}` stand side by side, at position 0
array s: {, } | on: 0, 1
step: Round 4: the string is empty, so no pair is found. Stop.
text: Nothing is left: return **true**.
```

### Dry run: `s = "([)]"`

```diagram
title: No pair stands side by side
array s: (, [, ), ]
text: The neighbours are `([`, then `[)`, then `)]`. None of them is a pair, so the loop stops at once. The string isn't empty: return **false**.
```

### Time and space

Let n be the number of characters.

**Time: O(n²).** Each round deletes 2 characters, so there are up to n / 2 rounds. In each round, `find` and the deletion may walk over the whole string, which is up to n steps. That's about n / 2 × n. For 10,000 brackets, it's around 50 million steps.

**Space: O(n).** We work on a copy of the string.

**The limitation:** after every deletion, we search again **from the beginning**. But we've already seen that part. We need a way to remember which brackets are still open.

## 2. Optimal: a stack of open brackets

### The intuition

Read the string **once**, from left to right. Remember every bracket that is still open.

When a closing bracket comes, which open bracket must it belong to? Always the one that was opened **last**. With a stack, that one is on top:

```diagram
title: After reading { and [ of "{[]()}"
stack still open: {, [ | on: 1
text: The next bracket that closes must be `]`, because `[` is on top. The `{` has to wait.
```

### The steps

1. Start with an empty stack.
2. Read the characters one by one:
   - It's an **opening** bracket: push it.
   - It's a **closing** bracket: take the top bracket off. If the stack is empty, or the two don't match, return false.
3. At the end, return true only if the stack is **empty**.

### The code

```code
--- C++
#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool matches(char open, char close) {
    return (open == '(' && close == ')') ||
           (open == '[' && close == ']') ||
           (open == '{' && close == '}');
}

bool isValid(string s) {
    stack<char> st;                          // brackets that are still open
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') {
            st.push(c);                      // it opens: remember it
        } else {
            if (st.empty()) return false;    // nothing is open
            char open = st.top();
            st.pop();
            if (!matches(open, c)) return false;
        }
    }
    return st.empty();                       // is everything closed?
}

int main() {
    cout << boolalpha;             // print true and false as words
    cout << isValid("{[]()}") << "\n";
    cout << isValid("([)]") << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Deque;

public class Main {
    static boolean matches(char open, char close) {
        return (open == '(' && close == ')') ||
               (open == '[' && close == ']') ||
               (open == '{' && close == '}');
    }

    static boolean isValid(String s) {
        Deque<Character> st = new ArrayDeque<>();    // brackets that are still open
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') {
                st.push(c);                          // it opens: remember it
            } else {
                if (st.isEmpty()) return false;      // nothing is open
                char open = st.peek();
                st.pop();
                if (!matches(open, c)) return false;
            }
        }
        return st.isEmpty();                         // is everything closed?
    }

    public static void main(String[] args) {
        System.out.println(isValid("{[]()}"));
        System.out.println(isValid("([)]"));
    }
}
--- Python
def matches(opening, closing):
    return opening + closing in ("()", "[]", "{}")


def is_valid(s):
    st = []                          # brackets that are still open
    for c in s:
        if c in "([{":
            st.append(c)             # it opens: remember it
        else:
            if not st:               # nothing is open
                return False
            opening = st[-1]
            st.pop()
            if not matches(opening, c):
                return False
    return not st                    # is everything closed?


print(is_valid("{[]()}"))
print(is_valid("([)]"))
```

It prints `true` and then `false`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `matches` | tells if two brackets are the same type | `(]` would be accepted |
| `st` | holds the open brackets, the newest on top | we couldn't find the last one quickly |
| `for (char c : s)` | reads one character after another | – |
| `st.push(c)` | remembers an opening bracket | nothing could be matched later |
| `if (st.empty())` | a closing bracket with nothing open | `")"` would read an empty stack |
| `st.top()`, then `st.pop()` | looks at the last open bracket and removes it | it would be matched a second time |
| `return st.empty()` | checks for brackets that were never closed | `"(("` would be accepted |

### Dry run: `s = "{[]()}"`

The stack after each character:

```diagram
title: The stack grows and shrinks
stack start:
stack read {: { | on: 0
stack read [: {, [ | on: 1
stack read ]: {
stack read (: {, ( | on: 1
stack read ): {
stack read }:
text: Opening brackets are pushed. Each closing bracket removes its partner from the top. At the end the stack is empty: **true**.
```

The same as a table:

| `c` | Kind | Top before | What happens | Stack after |
| --- | --- | --- | --- | --- |
| `{` | opens | – | push | `{` |
| `[` | opens | `{` | push | `{ [` |
| `]` | closes | `[` | match, pop | `{` |
| `(` | opens | `{` | push | `{ (` |
| `)` | closes | `(` | match, pop | `{` |
| `}` | closes | `{` | match, pop | empty |

And line by line. In the boxes, the top of the stack is on the **right**:

```trace
title: s = "{[]()}"
lang: cpp
stack<char> st;
for (char c : s) {
    if (c == '(' || c == '[' || c == '{') {
        st.push(c);
    } else {
        if (st.empty()) return false;
        char open = st.top();
        st.pop();
        if (!matches(open, c)) return false;
    }
}
return st.empty();
===
1 | s=['{','[',']','(',')','}'] st=[] | Nothing is open yet, so the stack is empty.
2 | i=0@s c='{' | Read the first character.
3 | | It's an opening bracket.
4 | st=['{'] | Push it. The curly bracket is open now.
2 | i=1@s c='[' | Read the next character.
3 | | It opens too.
4 | st=['{','['] | Push it. It lies on top of the curly one.
2 | i=2@s c=']' | Read the next character.
3 | | It doesn't open, so it closes something.
6 | | The stack isn't empty, so something is open.
7 | open='[' | The bracket opened last is the square one.
8 | st=['{'] | Take it off.
9 | | [ and ] match. This pair is done.
2 | i=3@s c='(' -open | Read the next character.
3 | | It opens.
4 | st=['{','('] | Push it.
2 | i=4@s c=')' | Read the next character. It closes.
6 | | Something is open.
7 | open='(' | The bracket opened last is the round one.
8 | st=['{'] | Take it off.
9 | | ( and ) match.
2 | i=5@s c='}' -open | Read the last character. It closes.
6 | | The curly bracket is still open.
7 | open='{' | It's the one on top now.
8 | st=[] | Take it off.
9 | | { and } match.
12 | -i -c -open | The string is finished and the stack is empty: return true.
```

### Dry run: `s = "([)]"`

```diagram
title: The order is wrong
stack start:
stack read (: ( | on: 0
stack read [: (, [ | on: 1
text: The next character is `)`. The top is `[`. They don't match, so return **false** at once. The last `]` isn't even read.
```

### Why does it work?

At every moment, the stack holds exactly the brackets that are open, in the order they were opened. So the top is the only one that may be closed next.

There are only three ways to be wrong, and each has its own check:

| What's wrong | Example | Where it's found |
| --- | --- | --- |
| a closing bracket with no partner | `")"` | the stack is empty |
| the wrong type or order | `"([)]"` | `matches` says no |
| an opening bracket that's never closed | `"(("` | the stack isn't empty at the end |

### Time and space

**Time: O(n).** The loop reads each character once. For each one we do a few O(1) steps: at most one push, or one top and one pop. So 10,000 brackets need about 10,000 rounds, not 50 million steps.

**Space: O(n).** In the worst case all the brackets open, like `"(((("`. Then all n of them are on the stack.

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Keep deleting pairs | O(n²) | O(n) | to explain the idea |
| **Stack of open brackets** | **O(n)** | **O(n)** | **the expected answer** |

There's no useful approach in between. Once you remember the open brackets, you already have the stack.

## Edge cases

### Only opening brackets: `"(("`

```diagram
title: Nothing is ever closed
stack start:
stack read (: ( | on: 0
stack read (: (, ( | on: 1
text: The loop ends without a problem. But two brackets are still on the stack, so `st.empty()` is **false**.
```

### A closing bracket comes first: `")("`

The first character closes, but the stack is empty. The check `if (st.empty())` returns **false** at once.

### Only one character

`"("` stays on the stack, and `")"` finds an empty stack. Both are **false**.

### Deep nesting: `"([{}])"`

```diagram
title: Three levels deep
stack read (: (
stack read [: (, [
stack read {: (, [, { | on: 2
stack read }: (, [
stack read ]: (
stack read ):
text: The stack grows to three brackets, and then shrinks in the opposite order: **true**.
```

## Common mistakes

> [!MISTAKE]
> **Returning `true` at the end.** The string `"(("` never fails inside the loop. Return `st.empty()`.

> [!MISTAKE]
> **Not checking for an empty stack.** For `")"` there's no top to look at, and the program crashes. Check `empty()` **before** `top()`.

> [!MISTAKE]
> **Only counting.** Three counters would accept `"([)]"`: each type has one opening and one closing bracket. Counters don't know the order.

> [!MISTAKE]
> **Forgetting `pop()` in C++.** `top()` only looks at the value. Without `pop()`, the bracket stays open forever.

## In an interview

### How to recognise it

- Things are **opened and closed**, or sit **inside each other**: brackets, HTML tags, folders.
- The thing that started **last** must end **first**.

### What to say

1. "The last opened bracket must be closed first. That's last in, first out, so I'll use a stack."
2. "I push opening brackets. For a closing bracket, I compare it with the top."
3. "Three things can go wrong: nothing is open, the types differ, or something is left at the end."
4. "Every character is pushed and popped at most once, so it's O(n) time and O(n) space."

### Questions they may ask next

**"What if there's only one type, `(` and `)`?"** Then a counter is enough. Add 1 for `(`, and subtract 1 for `)`. It must never go below 0, and it must be 0 at the end. That needs only O(1) space.

**"Can you make the code shorter?"** Yes: when a bracket opens, push the **closing** bracket you expect. Then a closing bracket only has to be equal to the top, and you don't need `matches`.

**"Can you stop early?"** If the length is odd, return false before the loop.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Minimum Remove to Make Valid Parentheses | the stack tells you which brackets have no partner |
| Longest Valid Parentheses | positions on the stack instead of brackets |
| Generate Parentheses | builds correct strings instead of checking them |
| Decode String | nested brackets with something inside |

## Check yourself

```quiz
You push 1, 2 and 3 on an empty stack, then pop once. What is on top?
- 1
+ 2
- 3
> 3 came in last, so pop removes it. Then 2 is on top.
```

```quiz
s = "(])". Where does the stack solution return false?
- At the first character
+ At the second character
- After the loop
> ( is pushed. Then ] closes, but the top is (, so they don't match.
```

```quiz
Which string gets through the whole loop and fails only at the very end?
- ")("
+ "()["
- "(]"
> The [ is pushed and never closed. Only the last check, st.empty(), notices it.
```

```quiz
Why isn't it enough to count the brackets of each type?
+ "([)]" has the right counts but the wrong order
- Counting is slower than a stack
- There are too many types
> Each type has one opening and one closing bracket there. Only the order is wrong.
```

```quiz
What is on the stack, from bottom to top, after reading "{([]"?
- { ( [
+ { (
- { ( [ ]
> The [ was pushed, and ] removed it again. The other two are still open.
```
