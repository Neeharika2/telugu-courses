## Understand the problem

On old phones, every digit key also has letters. You get a text with digits from 2 to 9. For each digit, choose **one** of its letters. Return all the texts that can come out.

```diagram
title: The letters on the keys
array keys: 2, 3, 4, 5, 6, 7, 8, 9 | under: abc, def, ghi, jkl, mno, pqrs, tuv, wxyz
text: Most keys have 3 letters. The 7 and the 9 have 4. The keys 0 and 1 have no letters, so they don't appear in the input.
```

**Input:** `digits`, a text with digits from 2 to 9.

**Output:** a list of all the possible texts, in any order.

### Example 1

`digits = "23"`:

```diagram
title: One letter from abc, then one from def
array begins with a: ad, ae, af
array begins with b: bd, be, bf
array begins with c: cd, ce, cf
text: The first letter comes from the key 2, and the second one from the key 3. The order of the digits stays. So "da" isn't possible. There are 3 · 3 = **9** results.
```

### Example 2

`digits = "7"`: the output is `["p", "q", "r", "s"]`.

### Special inputs to keep in mind

- **An empty text:** no key was pressed. The output is the empty list `[]`, and not `[""]`.
- **The same digit twice:** `"22"` gives 9 results, from "aa" to "cc". A letter may be there twice.
- **The digits 7 and 9:** they have 4 letters, and not 3.

## What you need to know first

### How many results are there?

For every digit, we choose one of its letters. The choices are independent, so we multiply:

| digits | Choices | Results |
| --- | --- | --- |
| "23" | 3 · 3 | 9 |
| "234" | 3 · 3 · 3 | 27 |
| "79" | 4 · 4 | 16 |
| "7979" | 4 · 4 · 4 · 4 | 256 |

### From a digit to its letters

We store the letters in a list, so that the **index is the digit**:

```diagram
title: The list letters
array letters: , , abc, def, ghi, jkl, mno, pqrs, tuv, wxyz | on: 2
text: letters[2] is "abc". The places 0 and 1 are empty, because these keys have no letters.
```

But a digit in a text is a **character**, like `'2'`, and not the number 2. To get the number, subtract the character `'0'`:

```cpp
int key = digits[i] - '0';    // '2' - '0' = 2
```

This works because the characters '0', '1', '2' and so on have numbers inside of the computer that follow one another. In Python, we use `int(digits[i])`.

### Backtracking, in short

**Backtracking** tries all the possibilities with one single list, `current`. It always has the same three parts:

1. **Choose:** put something into `current`.
2. **Go on:** call the function again, for the next decision.
3. **Undo:** take it out again. Now the next choice can be tried.

The function calls itself, so it's **recursive**: the outer call waits until the inner one is over, and then goes on where it stopped. Every recursion needs a case where it ends.

If this is new to you, read [Subsets](/courses/data-structures-and-algorithms/backtracking/subsets) first. It shows every step slowly.

Here, `current` is a text, and every call adds one letter.

### A first thought: one loop for each digit

For two digits, two loops would be enough:

```cpp
for (char x : letters[2])
    for (char y : letters[3])
        result.push_back(string() + x + y);
```

But for three digits, we'd need three loops, and for four digits four. We don't know the number while we're writing the program. So we need something that works for **any** number of digits.

## 1. Brute force: let a list of beginnings grow

### The idea

Begin with a list that has only the empty text. For each digit, build a new list: take every text so far, and add every letter of this digit.

```diagram
title: digits = "23"
array beginnings: "" 
arrow: the digit 2: add a, b or c
array beginnings: a, b, c
arrow: the digit 3: add d, e or f to each of them
array beginnings: ad, ae, af, bd, be, bf, cd, ce, cf
```

### The steps

1. Is `digits` empty? Return an empty list.
2. Start with the list `[""]`.
3. For each digit: make a new list. For each text in the old list, and for each letter of the digit, add text + letter to it.
4. The new list replaces the old one.

### Why does it work?

After k digits, the list has all the possible texts for the first k digits. The next digit makes every one of them longer by one letter, in every possible way. So after the last digit, the list is the result.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

const vector<string> letters = {"",    "",    "abc",  "def", "ghi",
                                "jkl", "mno", "pqrs", "tuv", "wxyz"};

vector<string> letterCombinations(const string& digits) {
    if (digits.empty()) return {};               // no key was pressed
    vector<string> beginnings = {""};
    for (char digit : digits) {
        vector<string> longer;                   // all with one more letter
        for (const string& text : beginnings) {
            for (char letter : letters[digit - '0']) {
                longer.push_back(text + letter);
            }
        }
        beginnings = longer;                     // replaces the old list
    }
    return beginnings;
}

int main() {
    for (const string& text : letterCombinations("23")) cout << text << " ";
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static final String[] letters = {"",    "",    "abc",  "def", "ghi",
                                     "jkl", "mno", "pqrs", "tuv", "wxyz"};

    static List<String> letterCombinations(String digits) {
        if (digits.isEmpty()) return new ArrayList<>();    // no key was pressed
        List<String> beginnings = new ArrayList<>(List.of(""));
        for (char digit : digits.toCharArray()) {
            List<String> longer = new ArrayList<>();    // all with one more letter
            for (String text : beginnings) {
                for (char letter : letters[digit - '0'].toCharArray()) {
                    longer.add(text + letter);
                }
            }
            beginnings = longer;                     // replaces the old list
        }
        return beginnings;
    }

    public static void main(String[] args) {
        System.out.println(letterCombinations("23"));
    }
}
--- Python
letters = ["", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"]


def letter_combinations(digits):
    if not digits:                               # no key was pressed
        return []
    beginnings = [""]
    for digit in digits:
        longer = []                              # all with one more letter
        for text in beginnings:
            for letter in letters[int(digit)]:
                longer.append(text + letter)
        beginnings = longer                      # replaces the old list
    return beginnings


print(letter_combinations("23"))
```

It prints `ad ae af bd be bf cd ce cf`. Java and Python put brackets and commas around it.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `digits.empty()` | no digits: an empty list | we'd return `[""]`, a list with one empty text |
| `beginnings = {""}` | there's one text that can grow | with a really empty list, nothing would ever be added |
| `digit - '0'` | makes a number out of the character | we'd read far behind the end of the list |
| `longer` inside of the loop | a new list for every digit | old, shorter texts would still be in it |

### Dry run

| Digit | Letters | beginnings afterwards |
| --- | --- | --- |
| – | – | [""] |
| 2 | abc | [a, b, c] |
| 3 | def | [ad, ae, af, bd, be, bf, cd, ce, cf] |

### Time and space

Let n be the number of digits.

**Time: O(n · 4^n).** There are at most 4^n results, and each has n letters.

**Space: O(n · 4^n)** for the list of beginnings. In the last round, the old list and the new one are in the memory.

**The limitation:** we always have to keep all the beginnings. If somebody wants to look at the results one after the other, for example to find the first real word, we'd still need all that memory first.

## 2. Optimal: one letter at a time

### The intuition

Build only **one** text at a time. Every call of the function is responsible for **one digit**: it tries its letters, one after the other, and leaves the rest to the next call.

```text
                        start
                /         |         \
digit 2      a            b            c
           / | \        / | \        / | \
digit 3  ad  ae  af   bd  be  bf   cd  ce  cf
```

On every level of this tree, one digit is decided. The lowest level has the results. The function walks from left to right through the tree: down to "ad", back to "a", down to "ae", and so on.

So the loops from the first thought are there again. But now, every call has one loop, and the recursion puts as many of them into each other as we need.

### The steps

1. Is `digits` empty? Return an empty list.
2. `build(i)` decides about the digit at index `i`.
3. Is `i` equal to the number of digits? Put the text into the result, and go back.
4. For each letter of the digit: add it, call `build(i + 1)`, and remove it.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

const vector<string> letters = {"",    "",    "abc",  "def", "ghi",
                                "jkl", "mno", "pqrs", "tuv", "wxyz"};

void build(const string& digits, int i, string& current, vector<string>& result) {
    if (i == (int)digits.size()) {               // every digit has its letter
        result.push_back(current);               // this makes a copy
        return;
    }
    for (char letter : letters[digits[i] - '0']) {
        current.push_back(letter);               // choose
        build(digits, i + 1, current, result);   // the next digit
        current.pop_back();                      // undo
    }
}

vector<string> letterCombinations(const string& digits) {
    vector<string> result;
    if (digits.empty()) return result;           // no key was pressed
    string current;
    build(digits, 0, current, result);
    return result;
}

int main() {
    for (const string& text : letterCombinations("23")) cout << text << " ";
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static final String[] letters = {"",    "",    "abc",  "def", "ghi",
                                     "jkl", "mno", "pqrs", "tuv", "wxyz"};

    static void build(String digits, int i, StringBuilder current,
                      List<String> result) {
        if (i == digits.length()) {                  // every digit has its letter
            result.add(current.toString());          // this makes a copy
            return;
        }
        for (char letter : letters[digits.charAt(i) - '0'].toCharArray()) {
            current.append(letter);                  // choose
            build(digits, i + 1, current, result);   // the next digit
            current.deleteCharAt(current.length() - 1);    // undo
        }
    }

    static List<String> letterCombinations(String digits) {
        List<String> result = new ArrayList<>();
        if (digits.isEmpty()) return result;         // no key was pressed
        build(digits, 0, new StringBuilder(), result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(letterCombinations("23"));
    }
}
--- Python
letters = ["", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"]


def build(digits, i, current, result):
    if i == len(digits):                         # every digit has its letter
        result.append("".join(current))          # a new text
        return
    for letter in letters[int(digits[i])]:
        current.append(letter)                   # choose
        build(digits, i + 1, current, result)    # the next digit
        current.pop()                            # undo


def letter_combinations(digits):
    result = []
    if digits:                                   # at least one key was pressed
        build(digits, 0, [], result)
    return result


print(letter_combinations("23"))
```

It prints `ad ae af bd be bf cd ce cf`, the same as before.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `i == digits.size()` | no digit is left: the text is complete | we'd read behind the end of `digits` |
| `letters[digits[i] - '0']` | only the letters of **this** digit | – |
| `build(…, i + 1, …)` | the next call cares about the next digit | – |
| `current.pop_back()` | the next letter takes the place of this one | "ad", "ade", "adef" and so on would come out |
| `digits.empty()` | no digits: no results | the empty text would be in the result |

### Dry run

All 13 calls for `digits = "23"`:

| Call | current | What happens |
| --- | --- | --- |
| build(0) | "" | the digit 2: choose a |
| build(1) | a | the digit 3: choose d, then e, then f |
| build(2), 3 times | **ad**, **ae**, **af** | into the result. Then go back, and choose b |
| build(1) | b | the digit 3: choose d, then e, then f |
| build(2), 3 times | **bd**, **be**, **bf** | into the result. Then go back, and choose c |
| build(1) | c | the digit 3: choose d, then e, then f |
| build(2), 3 times | **cd**, **ce**, **cf** | into the result. Done |

The way from one result to the next, as pictures:

```diagram
title: From "af" to "bd"
step: "af" is complete
stack calls: build(0), build(1), build(2) | on: 2
array current: a, f | hit: 0, 1
arrow: go back, remove the f
step: build(1) has tried d, e and f, so it's over
stack calls: build(0), build(1) | on: 1
array current: a
arrow: go back, remove the a
step: build(0) takes its next letter, b
stack calls: build(0) | on: 0
array current: b | on: 0
arrow: call build(1), which is a new call and begins with d again
step: "bd" is complete
stack calls: build(0), build(1), build(2) | on: 2
array current: b, d | hit: 0, 1
```

And every single step until all the results with a are found. Only `i` is written as a parameter:

```trace
title: digits = "23", the first branch
lang: cpp
frame: letterCombinations
void build(int i) {
    if (i == 2) { result.push_back(current); return; }
    for (char letter : letters[digits[i] - '0']) {
        current.push_back(letter);
        build(i + 1);
        current.pop_back();
    }
}
===
1 | digits="23" current="" result=[] | Nothing is chosen yet.
1 | call:"build(0)" i=0 | The digit 2 has the letters a, b and c.
3 | letter=a | Take the a.
4 | ^current="a" | Add it.
1 | call:"build(1)" i=1 | The digit 3 has the letters d, e and f.
3 | letter=d | Take the d.
4 | ^current="ad" | Add it.
1 | call:"build(2)" i=2 | No digit is left.
2 | ^result=["ad"] | Put the text into the result.
2 | ret | Go back.
6 | ^current="a" | Undo the d.
3 | letter=e | Take the e.
4 | ^current="ae" | Add it.
1 | call:"build(2)" i=2 | No digit is left.
2 | ^result=["ad","ae"] | Put the text into the result.
2 | ret | Go back.
6 | ^current="a" | Undo the e.
3 | letter=f | Take the f.
4 | ^current="af" | Add it.
1 | call:"build(2)" i=2 | No digit is left.
2 | ^result=["ad","ae","af"] | Put the text into the result.
2 | ret | Go back.
6 | ^current="a" | Undo the f.
8 | ret | All the letters of the 3 were tried. Go back to build(0).
6 | ^current="" | Undo the a.
3 | letter=b | Take the b. From here on, everything happens again with b, and then with c.
```

### Why does it work?

For every digit, every letter is tried. And for each of them, the next call tries everything for the following digits. So every combination is built, and every one exactly once, because two different ways have a different letter at some position.

### Time and space

**Time: O(n · 4^n)**, as before. The output itself is that big, so it can't be faster.

**Space: O(n)** besides the output. Only one text with at most n letters is being built, and at most n + 1 calls are open.

## Compare the approaches

| Approach | Time | Extra space | What's in the memory? |
| --- | --- | --- | --- |
| Growing list | O(n · 4^n) | O(n · 4^n) | all the beginnings at once |
| **Backtracking** | O(n · 4^n) | **O(n)** | one text at a time |

Both are equally fast, and for short inputs, both are fine. Backtracking needs less memory, and it's the pattern that also works when there are rules to check.

## Edge cases

### No digits

`digits = ""`: the output is `[]`. Without the check at the beginning, `i == digits.size()` would be true at once, and the empty text would be in the result.

### One digit

`digits = "9"`: the output is `["w", "x", "y", "z"]`. The tree has only one level.

### The same digit twice

`digits = "22"`: every call goes through abc on its own. So "aa" is a result, too. Nothing has to be skipped here.

## Common mistakes

> [!MISTAKE]
> **Returning `[""]` for an empty input.** A list with an empty text isn't the same as an empty list.

> [!MISTAKE]
> **Using the character as an index.** `letters['2']` looks at the place 50, because that's the number of the character '2' inside of the computer. Subtract `'0'` first.

> [!MISTAKE]
> **Giving every key 3 letters.** The 7 has pqrs, and the 9 has wxyz.

> [!MISTAKE]
> **Writing a fixed number of loops.** It only works for one length of the input.

> [!MISTAKE]
> **Forgetting to remove the letter.** The next letter has to take its place, and not come after it.

## In an interview

### How to recognise it

- "All the combinations", with **one choice from each group**: one level of the tree for each group.
- You'd like to write nested loops, but you don't know how many: use recursion.

### What to say

1. "Every digit is one level. On each level, I try all the letters of this digit."
2. "I build one text: add a letter, go to the next digit, remove the letter."
3. "When no digit is left, the text is complete."
4. "There are at most 4^n results with n letters, so the time is O(n · 4^n)."

### Questions they may ask next

**"Only real words, please."** Put the dictionary into a trie, and walk down in it at the same time. If no word begins with the letters so far, stop this way.

**"Can you do it without recursion?"** Yes, with the growing list from the first solution. Or count like a clock: the last letter moves on, and when it's at the end, the one before it moves on by one.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Generate Parentheses | builds texts character by character, with rules |
| Subsets | one decision on every level |
| Permutations | a loop in every call, but used numbers are skipped |
| Word Search II | a trie stops the ways that no word begins with |

## Check yourself

```quiz
How many results does "279" have?
- 27
- 36
+ 48
> 3 letters for the 2, and 4 each for the 7 and the 9: 3 · 4 · 4 = 48.
```

```quiz
What does one call of build decide?
+ The letter for one digit
- One complete text
- How many digits there are
> The next call decides about the next digit.
```

```quiz
digits is empty. What's the right output?
- [""]
+ []
- An error
> No key was pressed, so there's no text at all.
```

```quiz
What's '7' - '0'?
+ The number 7
- The character '7'
- 70
> The characters of the digits follow one another, so the difference is the number.
```

```quiz
Why aren't a few nested loops enough?
- Loops are slower than recursion
+ We'd need one loop for each digit, and the number of digits isn't fixed
- Loops can't work with texts
> Each call brings its own loop. So there are always exactly as many as needed.
```
