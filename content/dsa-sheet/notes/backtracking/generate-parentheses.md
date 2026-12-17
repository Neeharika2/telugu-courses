## Understand the problem

You get a number `n`. Build all the **valid** texts with `n` pairs of parentheses: n times `(` and n times `)`.

**Valid** means: every `(` is closed by a `)` that comes **later**. And no `)` appears without an open `(` before it.

**Input:** `n`, the number of pairs, at least 1.

**Output:** a list of all the valid texts, in any order.

### Example 1

`n = 2`:

```diagram
title: Both valid texts with 2 pairs
array one inside the other: (, (, ), ) | hit: 0, 1, 2, 3
array side by side: (, ), (, ) | hit: 0, 1, 2, 3
text: The output is **["(())", "()()"]**.
```

```diagram
title: These aren't valid
array closed too early: (, ), ), ( | off: 0, 1 | on: 2
text: At index 2, nothing is open any more. So there's nothing to close.
array never closed: (, (, (, ) | on: 0, 1
text: In the end, two parentheses are still open.
```

### Example 2

`n = 3`: the output is `["((()))", "(()())", "(())()", "()(())", "()()()"]`.

### Special inputs to keep in mind

- **`n = 1`:** there's only `["()"]`.
- **A larger n:** the number of texts grows quickly. For `n = 8`, there are already 1,430.

## What you need to know first

### When is a text valid?

Walk from left to right, and count the parentheses that are **open** right now. A `(` adds 1, and a `)` subtracts 1:

```diagram
title: Counting in "(()())"
array text: (, (, ), (, ), )
array open now: 1, 2, 1, 2, 1, 0 | hit: 5
text: The number never falls below 0, and in the end it's 0. So the text is valid.
array text: (, ), ), (
array open now: 1, 0, -1, 0 | on: 2
text: Here, it's −1 at index 2. So the text isn't valid, even though it ends with 0.
```

There are two rules:

1. The number is **never negative**.
2. In the end, it's **exactly 0**.

### Backtracking, in short

**Backtracking** tries all the possibilities with one single list, `current`. It always has the same three parts:

1. **Choose:** put something into `current`.
2. **Go on:** call the function again, for the next decision.
3. **Undo:** take it out again. Now the next choice can be tried.

The function calls itself, so it's **recursive**: the outer call waits until the inner one is over, and then goes on where it stopped. Every recursion needs a case where it ends.

If this is new to you, read [Subsets](/courses/data-structures-and-algorithms/backtracking/subsets) first. It shows every step slowly.

Here, `current` is a text, and we add one character at each step.

## 1. Brute force: build every text, and check it

### The idea

Every text has 2 · n positions. On every position, there can be a `(` or a `)`. Build all of them, and keep only the valid ones.

### The steps

1. Does `current` have 2 · n characters? Check it with the counting rule. Is it valid? Put it into the result. Go back.
2. Otherwise, add a `(`, go on, and remove it.
3. Then add a `)`, go on, and remove it.

### Why does it work?

All the possible texts are built. The valid ones are among them, and the check finds them.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

bool isValid(const string& text) {
    int open = 0;                                // how many are open now
    for (char c : text) {
        if (c == '(') open++;
        else open--;
        if (open < 0) return false;              // closed too early
    }
    return open == 0;                            // everything is closed
}

void build(int n, string& current, vector<string>& result) {
    if ((int)current.size() == 2 * n) {          // the text is full
        if (isValid(current)) result.push_back(current);
        return;
    }
    for (char c : {'(', ')'}) {                  // both are always tried
        current.push_back(c);                    // choose
        build(n, current, result);               // go on
        current.pop_back();                      // undo
    }
}

vector<string> generateParenthesis(int n) {
    string current;
    vector<string> result;
    build(n, current, result);
    return result;
}

int main() {
    for (const string& text : generateParenthesis(3)) cout << text << " ";
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static boolean isValid(CharSequence text) {
        int open = 0;                                // how many are open now
        for (int i = 0; i < text.length(); i++) {
            if (text.charAt(i) == '(') open++;
            else open--;
            if (open < 0) return false;              // closed too early
        }
        return open == 0;                            // everything is closed
    }

    static void build(int n, StringBuilder current, List<String> result) {
        if (current.length() == 2 * n) {             // the text is full
            if (isValid(current)) result.add(current.toString());
            return;
        }
        for (char c : new char[]{'(', ')'}) {        // both are always tried
            current.append(c);                       // choose
            build(n, current, result);               // go on
            current.deleteCharAt(current.length() - 1);    // undo
        }
    }

    static List<String> generateParenthesis(int n) {
        List<String> result = new ArrayList<>();
        build(n, new StringBuilder(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(generateParenthesis(3));
    }
}
--- Python
def is_valid(text):
    open_now = 0                                 # how many are open now
    for c in text:
        open_now += 1 if c == "(" else -1
        if open_now < 0:                         # closed too early
            return False
    return open_now == 0                         # everything is closed


def build(n, current, result):
    if len(current) == 2 * n:                    # the text is full
        if is_valid(current):
            result.append("".join(current))
        return
    for c in "()":                               # both are always tried
        current.append(c)                        # choose
        build(n, current, result)                # go on
        current.pop()                            # undo


def generate_parenthesis(n):
    result = []
    build(n, [], result)
    return result


print(generate_parenthesis(3))
```

It prints `((())) (()()) (())() ()(()) ()()()`. Java and Python put brackets and commas around it.

In Python, `current` is a list of characters, because a text can't be changed there. `"".join(current)` glues them together.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `open < 0` | a `)` came too early | "())(" would count as valid |
| `open == 0` in the end | everything is closed | "(((" and so on would count as valid |
| `current.size() == 2 * n` | all the positions are filled: stop | it would go on forever |
| `current.pop_back()` | removes the last character again | the text would stay full after the first way |

### Dry run

For `n = 2`, there are 2 · 2 · 2 · 2 = 16 texts. The 8 that begin with `)` are never valid. These are the others:

| Text | Open now | Valid? |
| --- | --- | --- |
| (((( | 1, 2, 3, 4 | no, the end isn't 0 |
| ((() | 1, 2, 3, 2 | no, the end isn't 0 |
| (()( | 1, 2, 1, 2 | no, the end isn't 0 |
| **(())** | 1, 2, 1, 0 | yes |
| ()(( | 1, 0, 1, 2 | no, the end isn't 0 |
| **()()** | 1, 0, 1, 0 | yes |
| ())( | 1, 0, −1 | no, closed too early |
| ())) | 1, 0, −1 | no, closed too early |

### Time and space

**Time: O(n · 4^n).** There are 2^(2n) = 4^n texts, and checking one takes 2 · n steps.

**Space: O(n)** besides the output.

**The limitation:** half of all the texts begin with `)`. That's already wrong after one character, but we still build them to the end. For `n = 8`, we check 65,536 texts, and only 1,430 are valid.

## 2. Optimal: only add what's allowed

### The intuition

Don't check at the end. Ask **before every step** what's allowed. For that, we count:

- `open`: how many `(` are in the text?
- `close`: how many `)` are in the text?

| May I add … | Rule | Why? |
| --- | --- | --- |
| a `(` ? | `open < n` | there are only n of them |
| a `)` ? | `close < open` | at least one has to be open right now |

```diagram
title: What's allowed next, for n = 3?
array current: (, (, )
array counts: open = 2, close = 1
text: open < 3, so a ( is allowed. And close < open, so a ) is allowed as well. There are two ways.
array current: (, )
array counts: open = 1, close = 1
text: Nothing is open right now, because close isn't smaller than open. Only a ( is allowed.
```

With these two rules, a text can never go wrong. So when it's full, it's surely valid.

```diagram
title: The decision tree for n = 2
tree current: start, (, null, ((, (), ((), null, ()(, null, (()), null, ()() | hit: 9, 11
text: To the left, a ( is added, and to the right a ). But if only one of them is allowed, it's always drawn on the left. There are only 8 nodes, and both leaves are results. No way is a dead end.
```

### The steps

1. `build(open, close)`: does `current` have 2 · n characters? Put it into the result, and go back.
2. Is `open < n`? Add a `(`, call `build(open + 1, close)`, and undo.
3. Is `close < open`? Add a `)`, call `build(open, close + 1)`, and undo.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

void build(int n, int open, int close, string& current, vector<string>& result) {
    if ((int)current.size() == 2 * n) {          // the text is full
        result.push_back(current);               // this makes a copy
        return;
    }
    if (open < n) {                              // a ( is left
        current.push_back('(');                  // choose
        build(n, open + 1, close, current, result);    // go on
        current.pop_back();                      // undo
    }
    if (close < open) {                          // something is open
        current.push_back(')');                  // choose
        build(n, open, close + 1, current, result);    // go on
        current.pop_back();                      // undo
    }
}

vector<string> generateParenthesis(int n) {
    string current;
    vector<string> result;
    build(n, 0, 0, current, result);
    return result;
}

int main() {
    for (const string& text : generateParenthesis(3)) cout << text << " ";
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static void build(int n, int open, int close, StringBuilder current,
                      List<String> result) {
        if (current.length() == 2 * n) {             // the text is full
            result.add(current.toString());          // this makes a copy
            return;
        }
        if (open < n) {                              // a ( is left
            current.append('(');                     // choose
            build(n, open + 1, close, current, result);    // go on
            current.deleteCharAt(current.length() - 1);    // undo
        }
        if (close < open) {                          // something is open
            current.append(')');                     // choose
            build(n, open, close + 1, current, result);    // go on
            current.deleteCharAt(current.length() - 1);    // undo
        }
    }

    static List<String> generateParenthesis(int n) {
        List<String> result = new ArrayList<>();
        build(n, 0, 0, new StringBuilder(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(generateParenthesis(3));
    }
}
--- Python
def build(n, opened, closed, current, result):
    if len(current) == 2 * n:                    # the text is full
        result.append("".join(current))          # a new text
        return
    if opened < n:                               # a ( is left
        current.append("(")                      # choose
        build(n, opened + 1, closed, current, result)    # go on
        current.pop()                            # undo
    if closed < opened:                          # something is open
        current.append(")")                      # choose
        build(n, opened, closed + 1, current, result)    # go on
        current.pop()                            # undo


def generate_parenthesis(n):
    result = []
    build(n, 0, 0, [], result)
    return result


print(generate_parenthesis(3))
```

It prints `((())) (()()) (())() ()(()) ()()()`, the same as before. In Python, the counters are called `opened` and `closed`, because `open` is already the name of a function there.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `open < n` | at most n times a `(` | "((((" would be built |
| `close < open` | only closes what's open | "())(" would be built |
| two separate `if`s, without `else` | both ways are tried, if both are allowed | only "((()))" would be found |
| `open + 1` in the call | gives the new number to the next call. Our own `open` stays the same, so there's nothing to undo | – |
| `current.pop_back()` | the text is shared by all the calls, so it has to be undone | the second way would start with a wrong text |

### Dry run

All 8 calls for `n = 2`:

| current | open | close | What happens |
| --- | --- | --- | --- |
| "" | 0 | 0 | only a ( is allowed |
| ( | 1 | 0 | both are allowed. First add a ( |
| (( | 2 | 0 | open is 2, so only a ) is allowed |
| (() | 2 | 1 | only a ) is allowed |
| **(())** | 2 | 2 | full: into the result. Go back to "(", and now add a ) |
| () | 1 | 1 | nothing is open, so only a ( is allowed |
| ()( | 2 | 1 | only a ) is allowed |
| **()()** | 2 | 2 | full: into the result. Done |

And the same with every single step. Only `open` and `close` are written as parameters:

```trace
title: All the valid texts for n = 2
lang: cpp
frame: generateParenthesis
void build(int open, int close) {
    if (current.size() == 4) { result.push_back(current); return; }
    if (open < 2) {
        current.push_back('(');
        build(open + 1, close);
        current.pop_back();
    }
    if (close < open) {
        current.push_back(')');
        build(open, close + 1);
        current.pop_back();
    }
}
===
1 | current="" result=[] | The text is empty.
1 | call:"build(0, 0)" open=0 close=0 | Nothing is in the text.
3 | | 0 < 2: a ( is allowed.
4 | ^current="(" | Add it.
1 | call:"build(1, 0)" open=1 close=0 | One is open.
3 | | 1 < 2: a ( is allowed.
4 | ^current="((" | Add it.
1 | call:"build(2, 0)" open=2 close=0 | Two are open.
3 | | 2 < 2 is false: no more (.
8 | | 0 < 2: a ) is allowed.
9 | ^current="(()" | Add it.
1 | call:"build(2, 1)" open=2 close=1 | One is still open.
8 | | 1 < 2: a ) is allowed.
9 | ^current="(())" | Add it.
1 | call:"build(2, 2)" open=2 close=2 | The text has 4 characters.
2 | ^result=["(())"] | Put it into the result.
2 | ret | Go back.
11 | ^current="(()" | Undo.
13 | ret | Nothing else was allowed here. Go back.
11 | ^current="((" | Undo.
13 | ret | Go back to build(1, 0).
6 | ^current="(" | Undo the second (.
8 | | 0 < 1: a ) is allowed, too. This is the second way.
9 | ^current="()" | Add it.
1 | call:"build(1, 1)" open=1 close=1 | Nothing is open.
3 | | 1 < 2: a ( is allowed.
4 | ^current="()(" | Add it.
1 | call:"build(2, 1)" open=2 close=1 | One is open.
8 | | 1 < 2: a ) is allowed.
9 | ^current="()()" | Add it.
1 | call:"build(2, 2)" open=2 close=2 | The text has 4 characters.
2 | ^result=["(())","()()"] | Put it into the result.
2 | ret | Go back.
11 | ^current="()(" | Undo.
13 | ret | Go back to build(1, 1).
6 | ^current="()" | Undo.
8 | | 1 < 1 is false: nothing is open, so no ).
13 | ret | Go back to build(1, 0).
11 | ^current="(" | Undo.
13 | ret | Both ways were tried. Go back.
6 | ^current="" | Undo the first (.
8 | | 0 < 0 is false: a text can't begin with a ).
13 | ret | Done. Both texts are found.
```

### Why does it work?

- **Nothing is wrong.** Because of `close < open`, the number of open ones never gets negative. And a full text has 2 · n characters with at most n times `(` and at most n times `)`. So it has exactly n of each, and everything is closed.
- **Nothing is missing.** In a valid text, every single step follows both rules. So there's a way through the tree to it.
- **Nothing is there twice.** Two ways are different at some position, so their texts are different, too.

### Time and space

The number of valid texts has a name: the **Catalan numbers**.

| n | Valid texts | All texts (4^n) |
| --- | --- | --- |
| 1 | 1 | 4 |
| 2 | 2 | 16 |
| 3 | 5 | 64 |
| 4 | 14 | 256 |
| 8 | 1,430 | 65,536 |

**Time: O(4^n / √n).** The number of valid texts grows about like 4^n / (n · √n), and each one has 2 · n characters. In an interview, it's enough to say: "It's the number of results times their length, and below 4^n."

**Space: O(n)** besides the output. `current` has at most 2 · n characters, and at most 2 · n + 1 calls are open.

## Compare the approaches

| Approach | Texts built for n = 8 | Time | Extra space |
| --- | --- | --- | --- |
| Build all, then check | 65,536 | O(n · 4^n) | O(n) |
| **Only add what's allowed** | 1,430 | O(4^n / √n) | O(n) |

## Edge cases

### One pair

`n = 1`: first, only a `(` is allowed, and then only a `)`. The output is `["()"]`.

### Everything nested, and everything side by side

```diagram
title: The first and the last result for n = 3
array first result: (, (, (, ), ), )
array open now: 1, 2, 3, 2, 1, 0
text: We always try the ( first. So the first result opens everything at once.
array last result: (, ), (, ), (, )
array open now: 1, 0, 1, 0, 1, 0
text: In the last result, everything is closed as early as possible.
```

### The first and the last character

A valid text always begins with `(` and ends with `)`. Our rules do that by themselves: in the beginning, `0 < 0` is false.

## Common mistakes

> [!MISTAKE]
> **Writing `close < n` instead of `close < open`.** Then "())(" is built, and it isn't valid.

> [!MISTAKE]
> **Using `else if` for the second way.** Then a `)` is only tried if no `(` is allowed. Only the first result would be found.

> [!MISTAKE]
> **Changing `open` with `open++` before the call, and not undoing it.** Then the check for the `)` uses a wrong number. Giving `open + 1` to the call is safer.

> [!MISTAKE]
> **Forgetting to remove the character.** `current` is shared by all the calls, so the texts would get too long.

## In an interview

### How to recognise it

- "**Generate all** valid …": backtracking.
- If you can see from the beginning of a text that it can't become valid any more, check at every step, and not at the end.

### What to say

1. "A text is valid if there are never more closing than opening ones, and the same number in the end."
2. "So I keep two counters. I add an opening one if there are fewer than n, and a closing one if there are fewer than opening ones."
3. "Then every full text is valid, and I never build a dead end."

### Questions they may ask next

**"What if there are several kinds, like ( ), [ ] and { }?"** Then you have to know **which** one was opened last. Keep a stack of the open ones. A closing one is only allowed if it fits the top of the stack.

**"Only the number of valid texts?"** That's the Catalan number. It can be computed with dynamic programming in O(n²), without building any text.

**"How do you check whether a given text is valid?"** With one counter, like in the brute force. With several kinds, you need a stack: that's Valid Parentheses.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Valid Parentheses | checks a text instead of building it |
| Letter Combinations of a Phone Number | builds texts character by character |
| Subsets | two choices at each step |
| Unique Binary Search Trees | the same Catalan numbers |

## Check yourself

```quiz
n = 3, and current is "(()". What may come next?
- Only a )
+ A ( or a )
- Only a (
> open is 2, so one ( is left. And close is 1, so one is still open.
```

```quiz
Why don't we check the text when it's full?
+ The rules at each step already make sure that it's valid
- The check would be too difficult
- The check happens in result.push_back
> No wrong text is ever started.
```

```quiz
Why is there an undo for current, but not for open?
- open is undone automatically at the end of the program
+ open + 1 is only given to the next call, our own open never changes
- open is always 0
> current is one text that all the calls share. open is a separate variable in every call.
```

```quiz
How many valid texts are there for n = 3?
- 3
+ 5
- 6
> ((())), (()()), (())(), ()(()) and ()()().
```

```quiz
The rule close < open is missing, and we use close < n. Which wrong text appears for n = 2?
- "((()"
- "(((("
+ "())("
> There are two of each, but the second ) closes nothing.
```
