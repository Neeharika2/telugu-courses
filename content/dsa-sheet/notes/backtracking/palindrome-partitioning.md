## Understand the problem

A **palindrome** is a text that reads the same from left to right and from right to left, like "noon" or "bob". A single letter is always a palindrome.

You get a text `s`. Cut it into pieces, so that **every piece is a palindrome**. Return all the ways to do that.

**Input:** `s`, a text with small letters.

**Output:** a list of all the ways. Each way is a list of pieces.

### Example 1

`s = "noon"`:

```diagram
title: Three ways to cut "noon"
array 3 cuts: n, o, o, n | hit: 0, 1, 2, 3
text: Every letter is a piece. That always works.
array 2 cuts: n, oo, n | hit: 0, 1, 2
text: "oo" is a palindrome, too.
array no cut: noon | hit: 0
text: The whole text is a palindrome, so it may stay in one piece. The output is **[[n, o, o, n], [n, oo, n], [noon]]**.
```

```diagram
title: This way isn't allowed
array pieces: no, on | on: 0, 1
text: Backwards, "no" is "on". So it isn't a palindrome.
```

### Example 2

`s = "ab"`: only `[["a", "b"]]`. "ab" isn't a palindrome, so there has to be a cut.

### Special inputs to keep in mind

- **One letter:** `"x"` gives `[["x"]]`.
- **All the letters are equal:** in `"aaa"`, every piece is a palindrome. So every way to cut is allowed.
- **There's always at least one way:** cut after every letter.

## What you need to know first

### Is this piece a palindrome?

Put one finger on the first letter, and one on the last. Compare, and move both towards the middle:

```diagram
title: Checking "noon"
array s: n, o, o, n | at: left=0 right=3 | on: 0, 3
text: n and n are equal. Move both.
array s: n, o, o, n | at: left=1 right=2 | on: 1, 2 | hit: 0, 3
text: o and o are equal. Now the fingers have met: it's a palindrome. If two letters are different, we can stop at once.
```

### Pieces as two indexes

A piece is described by its first and its last index, `start` and `end`. The piece from 1 to 2 in "noon" is "oo". It has `end - start + 1` letters, which is 2 − 1 + 1 = 2.

### How many ways to cut are there?

Between n letters, there are n − 1 gaps. In every gap, we can cut or not cut. So there are 2^(n − 1) ways. For "noon", that's 2 · 2 · 2 = 8.

### Backtracking, in short

**Backtracking** tries all the possibilities with one single list, `current`. It always has the same three parts:

1. **Choose:** put something into `current`.
2. **Go on:** call the function again, for the next decision.
3. **Undo:** take it out again. Now the next choice can be tried.

The function calls itself, so it's **recursive**: the outer call waits until the inner one is over, and then goes on where it stopped. Every recursion needs a case where it ends.

If this is new to you, read [Subsets](/courses/data-structures-and-algorithms/backtracking/subsets) first. It shows every step slowly.

Here, `current` is the list of pieces so far.

## 1. Brute force: cut everywhere, check at the end

### The idea

Build all the ways to cut, and only at the end check whether all the pieces are palindromes.

### The steps

1. `build(start)` cuts the rest of the text, beginning at the index `start`.
2. Is `start` behind the last letter? Then everything is cut. Check all the pieces. Are they all palindromes? Put a copy of the list into the result.
3. Otherwise, try every possible end for the next piece: choose the piece, call `build(end + 1)`, and undo.

### Why does it work?

Every way to cut has a first piece, a second piece and so on. We try every length for each of them, so every way is built.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

using Lists = vector<vector<string>>;

bool isPalindrome(const string& text) {
    int left = 0, right = (int)text.size() - 1;
    while (left < right) {
        if (text[left] != text[right]) return false;
        left++;
        right--;
    }
    return true;
}

void build(const string& s, int start, vector<string>& current, Lists& result) {
    if (start == (int)s.size()) {                // everything is cut
        for (const string& piece : current) {
            if (!isPalindrome(piece)) return;    // a wrong piece
        }
        result.push_back(current);
        return;
    }
    for (int end = start; end < (int)s.size(); end++) {
        current.push_back(s.substr(start, end - start + 1));    // choose
        build(s, end + 1, current, result);      // cut the rest
        current.pop_back();                      // undo
    }
}

Lists partition(const string& s) {
    vector<string> current;
    Lists result;
    build(s, 0, current, result);
    return result;
}

void show(const Lists& lists) {
    for (const vector<string>& list : lists) {
        cout << "[ ";
        for (const string& piece : list) cout << piece << " ";
        cout << "] ";
    }
    cout << "\n";
}

int main() {
    show(partition("noon"));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static boolean isPalindrome(String text) {
        int left = 0, right = text.length() - 1;
        while (left < right) {
            if (text.charAt(left) != text.charAt(right)) return false;
            left++;
            right--;
        }
        return true;
    }

    static void build(String s, int start, List<String> current,
                      List<List<String>> result) {
        if (start == s.length()) {                   // everything is cut
            for (String piece : current) {
                if (!isPalindrome(piece)) return;    // a wrong piece
            }
            result.add(new ArrayList<>(current));
            return;
        }
        for (int end = start; end < s.length(); end++) {
            current.add(s.substring(start, end + 1));    // choose
            build(s, end + 1, current, result);      // cut the rest
            current.remove(current.size() - 1);      // undo
        }
    }

    static List<List<String>> partition(String s) {
        List<List<String>> result = new ArrayList<>();
        build(s, 0, new ArrayList<>(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(partition("noon"));
    }
}
--- Python
def is_palindrome(text):
    left, right = 0, len(text) - 1
    while left < right:
        if text[left] != text[right]:
            return False
        left += 1
        right -= 1
    return True


def build(s, start, current, result):
    if start == len(s):                          # everything is cut
        if all(is_palindrome(piece) for piece in current):
            result.append(current[:])
        return
    for end in range(start, len(s)):
        current.append(s[start:end + 1])         # choose
        build(s, end + 1, current, result)       # cut the rest
        current.pop()                            # undo


def partition(s):
    result = []
    build(s, 0, [], result)
    return result


print(partition("noon"))
```

It prints `[ n o o n ] [ n oo n ] [ noon ]`. Java and Python put brackets and commas around it. In C++, `show` only prints the lists.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `left < right` | in the middle, the check is over | – |
| `start == s.size()` | no letter is left | we'd never put anything into the result |
| `end = start` in the beginning | the shortest piece has one letter | pieces with one letter would be missing |
| `s.substr(start, end - start + 1)` | the piece; in C++, the second number is the **length** | – |
| `build(s, end + 1, …)` | the next piece begins right after this one | – |

### Dry run

All the 8 ways for "noon":

| Pieces | All palindromes? |
| --- | --- |
| **n, o, o, n** | yes |
| n, o, on | no, "on" |
| **n, oo, n** | yes |
| n, oon | no, "oon" |
| no, o, n | no, "no" |
| no, on | no, "no" |
| noo, n | no, "noo" |
| **noon** | yes |

### Time and space

**Time: O(n · 2^n).** There are 2^(n − 1) ways, and checking one takes up to n steps.

**Space: O(n)** besides the output.

**The limitation:** after the piece "no", it's already clear that this way can't work. But we still cut the rest in every possible way.

## 2. Better: check a piece before cutting it off

### The intuition

Only choose a piece if it's a palindrome. Then a wrong way is never started. And at the end, we don't have to check anything, because all the pieces are right.

```diagram
title: The decision tree for "noon"
tree pieces: start, n, noon, n o, n oo, null, null, n o o, null, n oo n, null, n o o n | hit: 2, 9, 11
text: From the start, only "n" and "noon" are possible first pieces, because "no" and "noo" aren't palindromes. After "n", the next piece can be "o" or "oo". The 3 green leaves are the results.
```

### The steps

They're the same as before, with one change: before choosing a piece, check whether it's a palindrome. If it isn't, try the next end.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

using Lists = vector<vector<string>>;

bool isPalindrome(const string& s, int left, int right) {
    while (left < right) {
        if (s[left] != s[right]) return false;
        left++;
        right--;
    }
    return true;
}

void build(const string& s, int start, vector<string>& current, Lists& result) {
    if (start == (int)s.size()) {                // everything is cut
        result.push_back(current);               // this makes a copy
        return;
    }
    for (int end = start; end < (int)s.size(); end++) {
        if (!isPalindrome(s, start, end)) continue;    // don't cut here
        current.push_back(s.substr(start, end - start + 1));    // choose
        build(s, end + 1, current, result);      // cut the rest
        current.pop_back();                      // undo
    }
}

Lists partition(const string& s) {
    vector<string> current;
    Lists result;
    build(s, 0, current, result);
    return result;
}

void show(const Lists& lists) {
    for (const vector<string>& list : lists) {
        cout << "[ ";
        for (const string& piece : list) cout << piece << " ";
        cout << "] ";
    }
    cout << "\n";
}

int main() {
    show(partition("noon"));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static boolean isPalindrome(String s, int left, int right) {
        while (left < right) {
            if (s.charAt(left) != s.charAt(right)) return false;
            left++;
            right--;
        }
        return true;
    }

    static void build(String s, int start, List<String> current,
                      List<List<String>> result) {
        if (start == s.length()) {                   // everything is cut
            result.add(new ArrayList<>(current));    // a copy
            return;
        }
        for (int end = start; end < s.length(); end++) {
            if (!isPalindrome(s, start, end)) continue;    // don't cut here
            current.add(s.substring(start, end + 1));    // choose
            build(s, end + 1, current, result);      // cut the rest
            current.remove(current.size() - 1);      // undo
        }
    }

    static List<List<String>> partition(String s) {
        List<List<String>> result = new ArrayList<>();
        build(s, 0, new ArrayList<>(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(partition("noon"));
    }
}
--- Python
def is_palindrome(s, left, right):
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True


def build(s, start, current, result):
    if start == len(s):                          # everything is cut
        result.append(current[:])                # a copy
        return
    for end in range(start, len(s)):
        if not is_palindrome(s, start, end):     # don't cut here
            continue
        current.append(s[start:end + 1])         # choose
        build(s, end + 1, current, result)       # cut the rest
        current.pop()                            # undo


def partition(s):
    result = []
    build(s, 0, [], result)
    return result


print(partition("noon"))
```

It prints `[ n o o n ] [ n oo n ] [ noon ]`, the same as before.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `isPalindrome(s, start, end)` | checks the piece inside of `s`, without copying it | – |
| `continue`, and not `break` | a longer piece may be a palindrome again | "noon" would be missing, because "no" isn't one |
| a **copy** of `current` | the result keeps its own list | in Java and Python, there would be only empty lists |
| `current.pop_back()` | the next, longer piece takes its place | letters would be there twice |

### Dry run

All 8 calls for "noon":

| current | start | Pieces that are tried |
| --- | --- | --- |
| [] | 0 | "n" yes. Later: "no" no, "noo" no, "noon" yes |
| [n] | 1 | "o" yes. Later: "oo" yes, "oon" no |
| [n, o] | 2 | "o" yes. Later: "on" no |
| [n, o, o] | 3 | "n" yes |
| **[n, o, o, n]** | 4 | no letter is left: into the result |
| [n, oo] | 3 | "n" yes |
| **[n, oo, n]** | 4 | no letter is left: into the result |
| **[noon]** | 4 | no letter is left: into the result |

And every step for the shorter text "bob". Only `start` is written as a parameter:

```trace
title: Palindrome Partitioning of "bob"
lang: cpp
frame: partition
void build(int start) {
    if (start == 3) { result.push_back(current); return; }
    for (int end = start; end < 3; end++) {
        if (!isPalindrome(start, end)) continue;
        current.push_back(s.substr(start, end - start + 1));
        build(end + 1);
        current.pop_back();
    }
}
===
1 | s="bob" current=[] result=[] | Nothing is cut yet.
1 | call:"build(0)" start=0 | The first piece begins at index 0.
3 | end=0 | Try the piece "b".
5 | ^current=["b"] | It's a palindrome: choose it.
1 | call:"build(1)" start=1 | The next piece begins at index 1.
3 | end=1 | Try the piece "o".
5 | ^current=["b","o"] | Choose it.
1 | call:"build(2)" start=2 | The next piece begins at index 2.
3 | end=2 | Try the piece "b".
5 | ^current=["b","o","b"] | Choose it.
1 | call:"build(3)" start=3 | No letter is left.
2 | ^result=[["b","o","b"]] | Copy the list into the result.
2 | ret | Go back.
7 | ^current=["b","o"] | Undo the last piece.
9 | ret | No longer piece is possible from index 2. Go back.
7 | ^current=["b"] | Undo the "o".
3 | end=2 | Try the longer piece "ob".
4 | | It isn't a palindrome: skip it.
9 | ret | Go back to build(0).
7 | ^current=[] | Undo the "b".
3 | end=1 | Try the piece "bo".
4 | | It isn't a palindrome: skip it.
3 | end=2 | Try the piece "bob".
5 | ^current=["bob"] | It's a palindrome: choose it.
1 | call:"build(3)" start=3 | No letter is left.
2 | ^result=[["b","o","b"],["bob"]] | Copy the list into the result.
2 | ret | Go back.
7 | ^current=[] | Undo the "bob".
9 | ret | Done. There are two ways.
```

### Time and space

**Time: O(n · 2^n)** in the worst case. For "aaaa…", every way is right, so nothing can be skipped. For normal texts, it's far less.

**Space: O(n)** besides the output.

**The limitation:** the same piece is checked again and again. In "noon", the last "n" is reached on two ways, and it's checked both times. In long texts, long pieces are checked thousands of times.

## 3. Optimal: check every piece only once

### The intuition

There are only about n² / 2 different pieces. Let's find out **before** the cutting which of them are palindromes, and write the answers into a table. Then every later question is one look.

How can we fill the table without checking each piece letter by letter? A long piece has a shorter piece inside:

```diagram
title: From a short palindrome to a long one
array piece: n, o, o, n | at: i=0 j=3 | on: 0, 3 | hit: 1, 2
text: If the first and the last letter are equal, **and** the part between them is a palindrome, then the whole piece is one.
```

So `pal[i][j]` is true if both are true:

1. `s[i] == s[j]`
2. The inner part `pal[i + 1][j - 1]` is true. Or the piece has at most 2 letters, so there's nothing between them.

The inner part begins at `i + 1`. So we fill the table **from the bottom to the top**: first the pieces that begin late, then those that begin early. Then the inner part is always known already.

```diagram
title: The table pal for "noon"
array i=3: -, -, -, yes | hit: 3
array i=2: -, -, yes, no | hit: 2
array i=1: -, yes, yes, no | hit: 1, 2
array i=0: yes, no, no, yes | hit: 0, 3
text: The columns are j, and the rows are i. We fill them in this order, beginning with i = 3. In the last row, j = 3: n and n are equal, and the inner piece "oo", pal[1][2], is a yes. So "noon" is a yes, too.
```

Filling a table, where every answer uses smaller answers, is called **dynamic programming**.

### The steps

1. Fill the table: `i` from the last index down to 0, and `j` from `i` to the last index.
2. Do the same backtracking as before. But instead of checking letter by letter, look at `pal[start][end]`.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

using Lists = vector<vector<string>>;
using Table = vector<vector<bool>>;

void build(const string& s, const Table& pal, int start,
           vector<string>& current, Lists& result) {
    if (start == (int)s.size()) {                // everything is cut
        result.push_back(current);               // this makes a copy
        return;
    }
    for (int end = start; end < (int)s.size(); end++) {
        if (!pal[start][end]) continue;          // one look is enough
        current.push_back(s.substr(start, end - start + 1));    // choose
        build(s, pal, end + 1, current, result);    // cut the rest
        current.pop_back();                      // undo
    }
}

Lists partition(const string& s) {
    int n = s.size();
    Table pal(n, vector<bool>(n, false));
    for (int i = n - 1; i >= 0; i--) {           // from the bottom to the top
        for (int j = i; j < n; j++) {
            bool inside = j - i < 2 || pal[i + 1][j - 1];
            pal[i][j] = s[i] == s[j] && inside;
        }
    }
    vector<string> current;
    Lists result;
    build(s, pal, 0, current, result);
    return result;
}

void show(const Lists& lists) {
    for (const vector<string>& list : lists) {
        cout << "[ ";
        for (const string& piece : list) cout << piece << " ";
        cout << "] ";
    }
    cout << "\n";
}

int main() {
    show(partition("noon"));
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static void build(String s, boolean[][] pal, int start, List<String> current,
                      List<List<String>> result) {
        if (start == s.length()) {                   // everything is cut
            result.add(new ArrayList<>(current));    // a copy
            return;
        }
        for (int end = start; end < s.length(); end++) {
            if (!pal[start][end]) continue;          // one look is enough
            current.add(s.substring(start, end + 1));    // choose
            build(s, pal, end + 1, current, result);    // cut the rest
            current.remove(current.size() - 1);      // undo
        }
    }

    static List<List<String>> partition(String s) {
        int n = s.length();
        boolean[][] pal = new boolean[n][n];
        for (int i = n - 1; i >= 0; i--) {           // from the bottom to the top
            for (int j = i; j < n; j++) {
                boolean inside = j - i < 2 || pal[i + 1][j - 1];
                pal[i][j] = s.charAt(i) == s.charAt(j) && inside;
            }
        }
        List<List<String>> result = new ArrayList<>();
        build(s, pal, 0, new ArrayList<>(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(partition("noon"));
    }
}
--- Python
def build(s, pal, start, current, result):
    if start == len(s):                          # everything is cut
        result.append(current[:])                # a copy
        return
    for end in range(start, len(s)):
        if not pal[start][end]:                  # one look is enough
            continue
        current.append(s[start:end + 1])         # choose
        build(s, pal, end + 1, current, result)    # cut the rest
        current.pop()                            # undo


def partition(s):
    n = len(s)
    pal = [[False] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):               # from the bottom to the top
        for j in range(i, n):
            inside = j - i < 2 or pal[i + 1][j - 1]
            pal[i][j] = s[i] == s[j] and inside
    result = []
    build(s, pal, 0, [], result)
    return result


print(partition("noon"))
```

It prints `[ n o o n ] [ n oo n ] [ noon ]`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `i` goes **down** | `pal[i + 1][…]` is already known | the inner answers would still be `false`, and "noon" would be missed |
| `j - i < 2` | pieces with 1 or 2 letters have nothing inside | we'd read below the table, or find wrong answers |
| `s[i] == s[j] && inside` | both conditions together | "noob" or "nxyn" would count as palindromes |
| `pal[start][end]` | the answer for this piece | – |

### Dry run

Filling the table for "noon":

| i | j | Piece | Ends equal? | Inside | pal |
| --- | --- | --- | --- | --- | --- |
| 3 | 3 | n | yes | one letter | **yes** |
| 2 | 2 | o | yes | one letter | **yes** |
| 2 | 3 | on | no | – | no |
| 1 | 1 | o | yes | one letter | **yes** |
| 1 | 2 | oo | yes | two letters | **yes** |
| 1 | 3 | oon | no | – | no |
| 0 | 0 | n | yes | one letter | **yes** |
| 0 | 1 | no | no | – | no |
| 0 | 2 | noo | no | – | no |
| 0 | 3 | noon | yes | pal[1][2] is yes | **yes** |

After that, the backtracking is the same as before, with the same calls. Only the check is now one look into the table.

### Why does it work?

A palindrome without its first and last letter is still a palindrome. And if you put the same letter on both sides of a palindrome, it stays one. So the rule of the table is exactly right. The backtracking tries every first piece that's allowed, and cuts the rest in the same way. So every right way is found once.

### Time and space

**Time: O(n² + n · 2^n)**, which is **O(n · 2^n)**. The table takes n² steps. In the worst case, there are 2^(n − 1) results with n letters each. That's the size of the output, so it can't be faster. But every check now takes one step, and not up to n.

**Space: O(n²)** for the table, besides the output.

## Compare the approaches

| Approach | Wrong ways | Checking one piece | Extra space |
| --- | --- | --- | --- |
| Check at the end | are built completely | O(length) | O(n) |
| Check before cutting | are never started | O(length), again and again | O(n) |
| **With a table** | are never started | **O(1)** | O(n²) |

In the worst case, all three are O(n · 2^n). In an interview, the second one is usually enough. The table is the answer to: "Can you avoid the repeated checks?"

## Edge cases

### One letter

`"x"`: the only piece is "x". The output is `[["x"]]`.

### All the letters are equal

```diagram
title: s = "aaa": all 4 ways are right
array way 1: a, a, a
array way 2: a, aa
array way 3: aa, a
array way 4: aaa
text: There are 2 gaps, so there are 2 · 2 = 4 ways. This is the worst case, because nothing can be skipped.
```

### No palindrome longer than one letter

`"abc"`: after every letter, there's a cut. The output is `[["a", "b", "c"]]`.

## Common mistakes

> [!MISTAKE]
> **Writing `break` instead of `continue`.** If "no" isn't a palindrome, "noon" can still be one.

> [!MISTAKE]
> **Calling `build(start + 1)` instead of `build(end + 1)`.** The next piece begins after the **end** of this one. Otherwise, letters are used twice.

> [!MISTAKE]
> **Mixing up length and end.** In C++, `substr` wants the length. In Java, `substring` wants the first index that's **not** part of the piece any more, so `end + 1`.

> [!MISTAKE]
> **Filling the table from the top to the bottom.** Then the inner part isn't known yet.

> [!MISTAKE]
> **Adding `current` itself, not a copy.** In Java and Python, the results would all be empty in the end.

## In an interview

### How to recognise it

- "**All the ways** to cut a text, so that every piece …": backtracking with a `start`. The loop tries every end of the next piece.
- The text is short, with at most about 16 letters.

### What to say

1. "I choose the first piece, and then cut the rest in the same way."
2. "A piece is only chosen if it's a palindrome, so wrong ways are never started."
3. "When no letter is left, I've found one way."
4. "To avoid checking the same piece several times, I can fill a table first, in O(n²)."

### Questions they may ask next

**"Only the smallest number of cuts?"** That's Palindrome Partitioning II. You don't have to build the ways then. Dynamic programming solves it in O(n²).

**"What if the pieces have to be words from a dictionary?"** The same code, with another check: is this piece in the dictionary? That's Word Break II.

**"Can you store the checks without filling the whole table?"** Yes: remember the answer for a piece when it's checked for the first time. That's called memoization.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Combination Sum | a loop from `start`, and the next call goes on behind it |
| Valid Palindrome | the check with two fingers |
| Longest Palindromic Substring | the same table |
| Word Break | cuts a text into allowed pieces |

## Check yourself

```quiz
How many ways are there for "aaaa"?
- 4
+ 8
- 16
> There are 3 gaps with 2 choices each, and every piece is a palindrome: 2 · 2 · 2 = 8.
```

```quiz
The piece from start to end isn't a palindrome. What do we do?
+ Try the next, longer piece
- Stop the loop
- Cut it anyway, and check at the end
> "no" isn't a palindrome, but "noon" is.
```

```quiz
After the piece from 1 to 2, where does the next piece begin?
- At index 2
+ At index 3
- At index 1
> It's end + 1.
```

```quiz
Why is the table filled from the last i to the first?
- It's faster
- The result needs this order
+ pal[i][j] needs pal[i + 1][j - 1], so larger i have to be done first
> The inner piece begins one index later.
```

```quiz
Which pieces don't need a look at their inner part?
+ Pieces with 1 or 2 letters
- Pieces with equal letters
- Pieces at the beginning of the text
> There's nothing between the first and the last letter.
```
