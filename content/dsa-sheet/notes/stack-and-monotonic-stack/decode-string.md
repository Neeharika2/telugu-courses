## The problem

Decode an encoded string. The rules are:

- letters are written as they are,
- `k[text]` means `text` repeated `k` times,
- brackets can be **nested**, like `3[a2[c]]`.

Return the decoded string. The input is always valid.

> [!EXAMPLE]
> **Input:** s = `"3[a2[c]]"`
>
> **Output:** `"accaccacc"`
>
> Inside the outer bracket, `2[c]` becomes `"cc"`, so the outer group is `"acc"`. Then `3["acc"]` is `"accaccacc"`.

## 1. Brute force: expand the innermost bracket each time

**Idea.** Ignore the nesting and always expand the **first complete bracket** you can find. An innermost group has no brackets inside it, so it is easy to expand.

1. Find the first `]`.
2. Walk left to its matching `[`, and keep walking left over digits to read `k`.
3. Replace `k[...]` with the inside text repeated `k` times.
4. Repeat until there is no `]` left.

**On the example:** `3[a2[c]]` → find `2[c]` → `3[acc]` → `accaccacc`. Two small expansions instead of one nested parse.

```code
--- C++
string decodeString(string s) {
    while (true) {
        int close = s.find(']');
        if (close == (int)string::npos) return s;

        int open = close - 1;
        while (s[open] != '[') open--;

        int j = open - 1;
        while (j >= 0 && isdigit(s[j])) j--;
        int k = stoi(s.substr(j + 1, open - j - 1));

        string inside = s.substr(open + 1, close - open - 1);
        string repeated;
        for (int r = 0; r < k; r++) repeated += inside;

        s = s.substr(0, j + 1) + repeated + s.substr(close + 1);
    }
}
--- Java
static String decodeString(String s) {
    while (true) {
        int close = s.indexOf(']');
        if (close == -1) return s;

        int open = close - 1;
        while (s.charAt(open) != '[') open--;

        int j = open - 1;
        while (j >= 0 && Character.isDigit(s.charAt(j))) j--;
        int k = Integer.parseInt(s.substring(j + 1, open));

        String inside = s.substring(open + 1, close);
        StringBuilder repeated = new StringBuilder();
        for (int r = 0; r < k; r++) repeated.append(inside);

        s = s.substring(0, j + 1) + repeated + s.substring(close + 1);
    }
}
--- Python
def decode_string(s: str) -> str:
    while True:
        close = s.find("]")
        if close == -1:
            return s

        open_ = s.rfind("[", 0, close)
        j = open_ - 1
        while j >= 0 and s[j].isdigit():
            j -= 1
        k = int(s[j + 1:open_])

        inside = s[open_ + 1:close]
        s = s[:j + 1] + inside * k + s[close + 1:]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Each expansion rebuilds the whole string, and there can be O(n) nested groups. |
| Space | **O(n)** | The string being rebuilt. |

**What slows it down:** scanning from the start for `]` and rebuilding the string over and over. A single left-to-right pass does not need to look back.

## 2. Optimal: one pass with a stack

**Idea.** Read the string once. When a new bracket opens, **pause** the current group and start a new empty one. When a bracket closes, finish the group, repeat it, and attach it to the paused group.

Keep:

- `cur`: the text of the group we are currently building,
- `digits`: the number read before `[`,
- a stack of `(previous cur, repeat count)` pairs.

| Character | What to do |
| --- | --- |
| digit | add it to `digits` (handles numbers like `12`) |
| letter | append it to `cur` |
| `[` | push `(cur, digits)`, reset both `cur` and `digits` |
| `]` | pop the previous text and `k`, repeat `cur` `k` times, then set `cur = previous + cur` |

### Dry run

```trace
title: s = "3[a2[c]]"
lang: cpp
string cur = "", digits = "";
stack<pair<string, int>> st;   // (text before '[', repeat)
for (char ch : s) {
    if (isdigit(ch)) {
        digits += ch;
    } else if (ch == '[') {
        st.push({cur, stoi(digits)});
        cur = "";
        digits = "";
    } else if (ch == ']') {
        auto [prev, k] = st.top();
        st.pop();
        string t = cur;
        while (--k) cur += t;
        cur = prev + cur;
    } else {
        cur += ch;
    }
}
return cur;
===
1 | cur="" digits="" | Start outside any bracket.
2 | st={} | Nothing paused yet.
3 | ch=3 | A digit: it is part of the repeat count.
5 | digits="3" |
3 | ch=[ | The bracket opens a new group.
7 | st={("",3)} | Pause the outer group (still empty) with count 3.
8 | cur="" digits="" | Start fresh inside the bracket.
3 | ch=a |
17 | cur="a" |
3 | ch=2 |
5 | digits="2" |
3 | ch=[ | A nested group opens.
7 | st={("",3),("a",2)} | Pause "a" with count 2.
8 | cur="" digits="" |
3 | ch=c |
17 | cur="c" |
3 | ch=] | The inner group closes.
12 | k=2 st={("",3)} | Pop ("a", 2).
14 | cur="cc" | Repeat "c" twice.
15 | cur="acc" | Attach it after the paused "a".
3 | ch=] | The outer group closes.
12 | k=3 st={} | Pop ("", 3).
14 | cur="accaccacc" | Repeat "acc" three times.
15 | cur="accaccacc" | The previous text was empty.
20 | | End of the string. Return "accaccacc".
```

```code
--- C++
string decodeString(string s) {
    string cur, digits;
    stack<pair<string, int>> st;  // (text before '[', repeat)
    for (char ch : s) {
        if (isdigit(ch)) {
            digits += ch;
        } else if (ch == '[') {
            st.push({cur, stoi(digits)});
            cur = "";
            digits = "";
        } else if (ch == ']') {
            auto [prev, k] = st.top();
            st.pop();
            string t = cur;
            while (--k) cur += t;
            cur = prev + cur;
        } else {
            cur += ch;
        }
    }
    return cur;
}
--- Java
static String decodeString(String s) {
    StringBuilder cur = new StringBuilder();
    int k = 0;
    Deque<Object[]> st = new ArrayDeque<>();  // {previous StringBuilder, repeat}
    for (char ch : s.toCharArray()) {
        if (Character.isDigit(ch)) {
            k = k * 10 + (ch - '0');
        } else if (ch == '[') {
            st.push(new Object[] {cur, k});
            cur = new StringBuilder();
            k = 0;
        } else if (ch == ']') {
            Object[] top = st.pop();
            StringBuilder prev = (StringBuilder) top[0];
            int repeat = (int) top[1];
            String group = cur.toString();
            cur = prev;
            for (int r = 0; r < repeat; r++) cur.append(group);
        } else {
            cur.append(ch);
        }
    }
    return cur.toString();
}
--- Python
def decode_string(s: str) -> str:
    cur = ""
    digits = ""
    st = []  # (text before '[', repeat)
    for ch in s:
        if ch.isdigit():
            digits += ch
        elif ch == "[":
            st.append((cur, int(digits)))
            cur = ""
            digits = ""
        elif ch == "]":
            prev, k = st.pop()
            cur = prev + cur * k
        else:
            cur += ch
    return cur
```

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Expand innermost bracket repeatedly | O(n²) | O(n) | Quick to write, easy to see that it is correct. |
| **One pass with a stack** | **O(n)** | O(n) | The expected answer. |

## Important points

> [!TIP]
> Read counts one digit at a time: `digits = digits * 10 + (ch - '0')`. That handles `12[a]`, not just single-digit counts.

> [!INTERVIEW]
> The recursive solution (a function that returns the text and the index where it stopped) is also O(n). If you write it, mention the call stack uses O(depth) space; the explicit stack makes the same idea visible.

> [!NOTE]
> How do letters after a closing bracket work? They are simply appended to `cur`, which now holds the finished outer group. For example, `2[ab]c` ends with `"ababc"`.

## Common mistakes

> [!MISTAKE]
> Supporting only one-digit numbers. `10[a]` needs the digit-by-digit accumulation; `stoi(digits)` alone would read only the last digit if you overwrite `digits` each time.

> [!MISTAKE]
> Forgetting to restore the paused text. After repeating a group, the result must be `previous + repeated`, not just `repeated`; otherwise `2[a3[b]]` loses the `a`.

> [!MISTAKE]
> Reversing the repetition count on the stack. Read `k` **before** `[`, and apply it when the matching `]` is reached.

## Check yourself

```quiz
What is the decoded result of "2[ab3[c]]"?
+ "abcccabccc"
- "abccc"
- "ababccc"
- "abccabcc"
> The inner group is "abccc" (three c's after ab). Repeat it twice: "abcccabccc".
```

```quiz
What does the stack store when a '[' is read?
- Every character seen so far
+ The text built before this bracket, and the repeat count before it
- The decoded string and the index of '['
- Only the repeat count
> The stack pauses the current group: both the text so far and its repeat count are needed when the matching ']' arrives.
```
