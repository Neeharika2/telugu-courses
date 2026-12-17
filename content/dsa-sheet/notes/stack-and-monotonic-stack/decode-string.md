## Understand the problem

Somebody has shortened a text with a simple rule:

> `k[text]` means: write `text` **k times**.

So `3[ab]` stands for `ababab`. You get a shortened text, and you must write it out in full.

Three more things:

- Letters **outside** of brackets are simply copied: `x2[y]z` is `xyyz`.
- Brackets can be **inside** other brackets: `2[a3[b]]`. This is called **nested**.
- A count can have **more than one digit**: `12[a]` means 12 times `a`.

**Input:** a string `s`. It's always valid: every bracket is closed, there's always a number before `[`, and digits are only used for counts.

**Output:** the full text.

### Example 1

```diagram
title: s = "2[a3[b]]c"
array s: 2, [, a, 3, [, b, ], ], c | on: 3, 4, 5, 6
arrow: the inner part first: 3[b] is bbb
array: 2, [, a, b, b, b, ], c | on: 0, 1, 2, 3, 4, 5, 6
arrow: then the outer part: 2[abbb] is abbbabbb
array result: a, b, b, b, a, b, b, b, c | hit: 0, 1, 2, 3, 4, 5, 6, 7
text: The `c` at the end is outside of the brackets, so it's written only once. The output is `"abbbabbbc"`.
```

### Example 2

`s = "3[x]2[yz]"`. There are two groups **next to** each other. `3[x]` is `xxx`, and `2[yz]` is `yzyz`. The output is `"xxxyzyz"`.

### Special inputs to keep in mind

- **No brackets:** `"abc"` stays `"abc"`.
- **A count with several digits**, like `10[a]`.
- **Letters after an inner group:** in `2[a3[b]c]`, the `c` belongs to the outer group.

## What you need to know first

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

### Building a number from its digits

The program reads one character at a time. So how does it read the number 12? When the next digit comes, the old digits move one place to the left. That's the same as multiplying by 10:

| Character | `k = k * 10 + digit` | `k` |
| --- | --- | --- |
| start | – | 0 |
| `1` | 0 × 10 + 1 | 1 |
| `2` | 1 × 10 + 2 | 12 |

In C++ and Java, a character like `'2'` is stored as a code number. `ch - '0'` turns it into the real number 2, because the digits have codes that follow each other.

### Adding to a text

Adding one letter at the end is cheap in C++ (`text += ch`) and in Java with a `StringBuilder` (`append`). A `StringBuilder` is a text that can be changed.

In Python, a string can't be changed. `text += ch` may copy the whole text each time. So we collect the letters in a **list**, and make one string out of it at the end with `"".join(…)`.

## 1. Brute force: write out one bracket at a time

### The idea

A group with **no brackets inside** is easy: just repeat its text. So:

1. Find the **first** `]` in the string.
2. Go left from there to the nearest `[`. Between them there are only letters.
3. Read the number in front of `[`.
4. Replace all of it, like `3[b]`, with the repeated text.
5. Start again, until there's no `]` left.

### Why does it work?

Take the first closing bracket. The nearest `[` on its left must be its partner, because no other bracket was closed before. So there's nothing nested between them. After each round, the string has one pair of brackets less, and it still means the same text.

### The code

```code
--- C++
#include <cctype>
#include <iostream>
#include <string>
using namespace std;

string decodeString(string s) {
    while (true) {
        int close = s.find(']');             // the first closing bracket
        if (close == (int)string::npos) return s;   // none is left
        int open = s.rfind('[', close);      // its partner, to the left
        int start = open;                    // where does the number begin?
        while (start > 0 && isdigit(s[start - 1])) start--;

        int k = stoi(s.substr(start, open - start));
        string text = s.substr(open + 1, close - open - 1);
        string repeated;
        for (int r = 0; r < k; r++) repeated += text;

        s = s.substr(0, start) + repeated + s.substr(close + 1);
    }
}

int main() {
    cout << decodeString("2[a3[b]]c") << "\n";
    return 0;
}
--- Java
public class Main {
    static String decodeString(String s) {
        while (true) {
            int close = s.indexOf(']');          // the first closing bracket
            if (close == -1) return s;           // none is left
            int open = s.lastIndexOf('[', close);    // its partner, to the left
            int start = open;                    // where does the number begin?
            while (start > 0 && Character.isDigit(s.charAt(start - 1))) start--;

            int k = Integer.parseInt(s.substring(start, open));
            String text = s.substring(open + 1, close);
            StringBuilder repeated = new StringBuilder();
            for (int r = 0; r < k; r++) repeated.append(text);

            s = s.substring(0, start) + repeated + s.substring(close + 1);
        }
    }

    public static void main(String[] args) {
        System.out.println(decodeString("2[a3[b]]c"));
    }
}
--- Python
def decode_string(s):
    while True:
        close = s.find("]")              # the first closing bracket
        if close == -1:                  # none is left
            return s
        open_at = s.rfind("[", 0, close)     # its partner, to the left
        start = open_at                  # where does the number begin?
        while start > 0 and s[start - 1].isdigit():
            start -= 1

        k = int(s[start:open_at])
        text = s[open_at + 1:close]
        s = s[:start] + text * k + s[close + 1:]


print(decode_string("2[a3[b]]c"))
```

It prints `abbbabbbc`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `close` | the place of the first `]` | this group has no brackets inside |
| nothing found | return `s` | everything is written out |
| `open` | the nearest `[` before `close` | `rfind` and `lastIndexOf` search to the left |
| the loop over `start` | goes left over all the digits | the count may be 12, not only 2 |
| `k` and `text` | the number and the letters between the brackets | – |
| the last line | everything before + repeated text + everything after | puts the new string together |

### Dry run

```diagram
title: s = "2[a3[b]]c"
step: Round 1: the first `]` is at 6, its `[` is at 4, and the number starts at 3
array s: 2, [, a, 3, [, b, ], ], c | at: start=3 open=4 close=6 | on: 3, 4, 5, 6
text: k = 3 and text = b. Replace `3[b]` with `bbb`.
step: Round 2: the first `]` is at 6, its `[` is at 1, and the number starts at 0
array s: 2, [, a, b, b, b, ], c | at: start=0 open=1 close=6 | on: 0, 1, 2, 3, 4, 5, 6
text: k = 2 and text = abbb. Replace `2[abbb]` with `abbbabbb`.
step: Round 3: there's no `]` any more
array s: a, b, b, b, a, b, b, b, c | hit: 0, 1, 2, 3, 4, 5, 6, 7, 8
text: Return `"abbbabbbc"`.
```

### Time and space

Let n be the length of `s`, and m the length of the finished text.

**Time: O(n × m).** There can be about n / 4 pairs of brackets, like in `2[a]2[b]2[c]…`. In each round we search from the beginning and build the **whole** string again. That's up to m characters.

**Space: O(m)** for the new strings.

**The limitation:** the finished text at the front is searched and copied again in every round, although it doesn't change any more.

## 2. Optimal: one pass with a stack

### The intuition

Read the string once. When a `[` comes, a new inner group begins. You have to **pause** the text you're writing, and go on with it after the `]`.

Think of sheets of paper on your desk:

- `[` → put a **new empty sheet** on top, and write on that one.
- A letter → write it on the **top** sheet.
- `]` → the top sheet is finished. Take it off, and copy its text k times onto the sheet **below**.

The group that was opened last is finished first. So the sheets are a stack. We call it `texts`.

```diagram
title: In the middle of "2[a3[b]]c", after reading 2[a3[b
stack texts: "", a, b | on: 2
stack counts: 2, 3
text: The top sheet says `b`. When `]` comes, `b` is copied 3 times onto the sheet with `a`. The sheet at the bottom is the final result, still empty.
```

The numbers have to wait as well, until their group is finished. They go on a second stack, `counts`.

### The steps

1. Put one empty text on `texts`. It's the sheet for the final result. Set `k = 0`.
2. Read the characters one by one:
   - A **digit**: `k = k * 10 + digit`.
   - `[`: push `k` on `counts`, push an empty text on `texts`, and set `k = 0`.
   - `]`: pop the finished text `group` and its number `times`. Add `group` to the new top text, `times` times.
   - A **letter**: add it to the top text.
3. At the end, only the result sheet is left. Return it.

### The code

```code
--- C++
#include <cctype>
#include <iostream>
#include <stack>
#include <string>
using namespace std;

string decodeString(string s) {
    stack<int> counts;                   // how often each open group is repeated
    stack<string> texts;                 // the top is the text we write on now
    texts.push("");                      // the sheet for the result
    int k = 0;
    for (char ch : s) {
        if (isdigit(ch)) {
            k = k * 10 + (ch - '0');
        } else if (ch == '[') {
            counts.push(k);              // the number waits
            texts.push("");              // a new empty sheet
            k = 0;
        } else if (ch == ']') {
            string group = texts.top();  // this group is finished
            texts.pop();
            int times = counts.top();
            counts.pop();
            for (int r = 0; r < times; r++) {
                texts.top() += group;    // copy it onto the sheet below
            }
        } else {
            texts.top() += ch;           // a letter
        }
    }
    return texts.top();
}

int main() {
    cout << decodeString("2[a3[b]]c") << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Deque;

public class Main {
    static String decodeString(String s) {
        Deque<Integer> counts = new ArrayDeque<>();        // how often each open group is repeated
        Deque<StringBuilder> texts = new ArrayDeque<>();   // the top is the text we write on now
        texts.push(new StringBuilder());     // the sheet for the result
        int k = 0;
        for (char ch : s.toCharArray()) {
            if (Character.isDigit(ch)) {
                k = k * 10 + (ch - '0');
            } else if (ch == '[') {
                counts.push(k);              // the number waits
                texts.push(new StringBuilder());   // a new empty sheet
                k = 0;
            } else if (ch == ']') {
                StringBuilder group = texts.pop();   // this group is finished
                int times = counts.pop();
                for (int r = 0; r < times; r++) {
                    texts.peek().append(group);      // copy it onto the sheet below
                }
            } else {
                texts.peek().append(ch);     // a letter
            }
        }
        return texts.peek().toString();
    }

    public static void main(String[] args) {
        System.out.println(decodeString("2[a3[b]]c"));
    }
}
--- Python
def decode_string(s):
    counts = []                          # how often each open group is repeated
    texts = [[]]                         # lists of letters; the top is written on now
    k = 0
    for ch in s:
        if ch.isdigit():
            k = k * 10 + int(ch)
        elif ch == "[":
            counts.append(k)             # the number waits
            texts.append([])             # a new empty sheet
            k = 0
        elif ch == "]":
            group = texts.pop()          # this group is finished
            times = counts.pop()
            texts[-1] += group * times   # copy it onto the sheet below
        else:
            texts[-1].append(ch)         # a letter
    return "".join(texts[0])             # one string from all the letters


print(decode_string("2[a3[b]]c"))
```

It prints `abbbabbbc`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `texts.push("")` at the start | the sheet for the result | letters outside of brackets would have no place |
| `k * 10 + …` | builds the number digit by digit | `12[a]` would give 2 times `a` |
| `counts.push(k)` | the number waits for its `]` | an inner number would overwrite it |
| `texts.push("")` at `[` | starts a new inner text | the outer text would be repeated as well |
| `k = 0` | gets ready for the next number | in `2[a3[b]]`, the 3 would become 23 |
| `group`, then `pop` | takes the finished text off | we couldn't reach the sheet below |
| `texts.top() += group` | adds it `times` times to the outer text | – |
| `return texts.top()` | only the result sheet is left | – |

### Dry run: s = "2[a3[b]]c"

```diagram
title: The two stacks after each step
step: Start: one empty sheet for the result
stack texts: ""
stack counts:
step: Read `2` and `[`: the 2 waits, and a new sheet starts
stack texts: "", "" | on: 1
stack counts: 2 | on: 0
step: Read `a`: write it on the top sheet
stack texts: "", a | on: 1
stack counts: 2
step: Read `3` and `[`: the 3 waits, and a new sheet starts
stack texts: "", a, "" | on: 2
stack counts: 2, 3 | on: 1
step: Read `b`: write it on the top sheet
stack texts: "", a, b | on: 2
stack counts: 2, 3
step: Read `]`: take off b and 3. Copy b 3 times onto the sheet with a.
stack texts: "", abbb | hit: 1
stack counts: 2
step: Read `]`: take off abbb and 2. Copy abbb 2 times onto the result sheet.
stack texts: abbbabbb | hit: 0
stack counts:
step: Read `c`: write it on the top sheet, the result
stack texts: abbbabbbc | on: 0
stack counts:
text: Return `"abbbabbbc"`.
```

Line by line. The tops are on the right:

```trace
title: s = "2[a3[b]]c"
lang: cpp
stack<int> counts;
stack<string> texts;
texts.push("");
int k = 0;
for (char ch : s) {
    if (isdigit(ch)) {
        k = k * 10 + (ch - '0');
    } else if (ch == '[') {
        counts.push(k);
        texts.push("");
        k = 0;
    } else if (ch == ']') {
        string group = texts.top();
        texts.pop();
        int times = counts.top();
        counts.pop();
        for (int r = 0; r < times; r++) {
            texts.top() += group;
        }
    } else {
        texts.top() += ch;
    }
}
return texts.top();
===
1 | counts=[] | No number is waiting.
3 | texts=[""] | One empty sheet, for the result.
4 | k=0 | No digit was read yet.
5 | ch='2' | Read the first character. It's a digit.
7 | k=2 | 0 × 10 + 2 = 2.
5 | ch='[' | A group begins.
9 | counts=[2] | The 2 waits for the end of this group.
10 | texts=["",""] | Put a new empty sheet on top.
11 | k=0 | Ready for the next number.
5 | ch='a' | A letter.
21 | texts=["","a"] | Write it on the top sheet.
5 | ch='3' | A digit.
7 | k=3 | 0 × 10 + 3 = 3.
5 | ch='[' | An inner group begins.
9 | counts=[2,3] | The 3 waits too.
10 | texts=["","a",""] | Another empty sheet. The one with a is paused.
11 | k=0 | Ready for the next number.
5 | ch='b' | A letter.
21 | texts=["","a","b"] | Write it on the top sheet.
5 | ch=']' | The inner group is finished.
13 | group="b" | Its text is b.
14 | texts=["","a"] | Take the sheet off. The one with a is on top again.
15 | times=3 | Its number is 3.
16 | counts=[2] | Take it off.
18 | r=0 texts=["","ab"] | The first copy of b.
18 | r=1 texts=["","abb"] | The second copy.
18 | r=2 texts=["","abbb"] | The third copy. That was 3 times.
5 | ch=']' -group -times -r | The outer group is finished.
13 | group="abbb" | Its text is abbb.
14 | texts=[""] | Take the sheet off. The result is on top.
15 | times=2 | Its number is 2.
16 | counts=[] | Take it off.
18 | r=0 texts=["abbb"] | The first copy of abbb.
18 | r=1 texts=["abbbabbb"] | The second copy. That was 2 times.
5 | ch='c' -group -times -r | A letter outside of all the brackets.
21 | texts=["abbbabbbc"] | Write it on the top sheet. That's the result.
24 | -ch -k | Everything is read. Return the only text that's left.
```

### Why does it work?

At every moment, there's one sheet for the result and one for each bracket that is **still open**. The top sheet belongs to the innermost one. A `]` always closes the innermost bracket, so it's right to finish the top sheet.

Both stacks are pushed at `[` and popped at `]`. So the number on top of `counts` always belongs to the text on top of `texts`.

### Time and space

Let n be the length of `s`, m the length of the result, and d the greatest depth of nesting. For `2[a3[b]]`, d is 2.

**Time: O(n + d × m).** Reading takes n steps. The rest is copying letters. A letter is copied once for every bracket around it, so at most d times. With counts of 2 or more, the inner texts are much shorter than the result, and all the copying together is only about 2 × m.

Nothing that's finished is searched or copied again. For `2[a]2[b]2[c]…`, d is 1, so the time is just O(n + m).

**Space: O(n + m).** The sheets together never hold more than about the result, plus the waiting numbers.

> [!NOTE]
> Why is m in the time? The result can be much longer than the input. `100[a]` has 6 characters, but you have to write 100 letters.

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Write out one bracket at a time | O(n × m) | O(m) | to explain the rule |
| **One pass with a stack** | **O(n + d × m)** | **O(n + m)** | **the expected answer** |

Here n is the length of the input, m the length of the result, and d the depth.

## Edge cases

### A number with two digits: "12[a]"

`1` gives k = 1, and `2` gives k = 1 × 10 + 2 = **12**. So `a` is written 12 times.

### Two groups next to each other: "3[x]2[yz]"

```diagram
title: Both groups are copied onto the result sheet
stack after 3[x: "", x | on: 1
stack after ]: xxx | hit: 0
stack after 2[yz: xxx, yz | on: 1
stack after ]: xxxyzyz | hit: 0
text: After the first group, only the result sheet is left. The second group starts a new sheet on top of it.
```

### Letters after an inner group: "2[a3[b]c]"

```diagram
title: The c goes on the sheet of the outer group
stack after 2[a3[b: "", a, b | on: 2
stack after ]: "", abbb | hit: 1
stack after c: "", abbbc | on: 1
stack after ]: abbbcabbbc | hit: 0
```

### No brackets: "abc"

Every letter is written on the result sheet. The output is the same as the input.

## Common mistakes

> [!MISTAKE]
> **Reading only one digit.** For `12[a]`, `k = ch - '0'` ends with 2. It must be `k * 10 + digit`.

> [!MISTAKE]
> **Forgetting `k = 0` after `[`.** The digits of the next number would be added to the old one: 2 and 3 become 23.

> [!MISTAKE]
> **Replacing the outer text instead of adding to it.** In `2[a3[b]]`, the `a` was there before. The group must be added **behind** it.

> [!MISTAKE]
> **Looking for the first `[` instead of the nearest one** in the brute force. The partner of the first `]` is the **nearest** `[` on its left.

## In an interview

### How to recognise it

- Something is **nested**, and an inner part must be finished before the outer part can go on.
- You have to **pause** your work and come back to it later.

### What to say

1. "When a bracket opens, I pause the current text and start a new one. That's a stack."
2. "When it closes, I repeat the finished text and add it to the one below."
3. "Numbers can have several digits, so I build them with k × 10 + digit."
4. "The time depends on the length of the result, because I have to write it."

### Questions they may ask next

**"Can you do it with recursion?"** Yes. A function reads characters until it meets a `]`. At a `[`, it calls itself for the inner group. The paused texts are then kept by the waiting calls, and not by your own stack. It's the same idea.

**"What if you need only the character at position i, and the result is huge?"** Then don't build the text. Work only with the lengths. That's the problem Decoded String at Index.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Number of Atoms | nested brackets with counts, for chemical formulas |
| Basic Calculator | an inner bracket pauses the outer calculation |
| Mini Parser | builds nested lists from a text |
| Valid Parentheses | the last bracket opened is closed first |

## Check yourself

```quiz
What is "2[x2[y]]"?
- xyxy
+ xyyxyy
- xxyyyy
> The inner part 2[y] is yy, so the outer text is xyy. Written twice, that's xyyxyy.
```

```quiz
What happens when a "[" is read?
- The text on top is repeated
+ The number and a new empty text are pushed
- The number is added to the text
> The number has to wait until the group is finished, and the group gets its own sheet.
```

```quiz
How many texts are on the stack after reading "2[a3[b"?
- 1
- 2
+ 3
> One for the result, and one for each of the two open brackets.
```

```quiz
Why is the first text pushed before the loop starts?
+ Letters outside of brackets, and finished groups, need a place
- A stack must never be empty in C++
- It stores the first number
> It's the sheet for the final result, below all the groups.
```

```quiz
After "4" and "5", what is k?
- 5
- 9
+ 45
> k becomes 4, and then 4 × 10 + 5 = 45.
```
