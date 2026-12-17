## Understand the problem

You get a number, written as a string `num`, and a number `k`. **Remove exactly `k` digits**, so that the number that's left is as **small** as possible.

The digits that stay keep their order. You may only leave digits out. You can't move them.

**Input:** a string `num` with only digits, and a whole number `k`. `k` is at least 1 and at most the number of digits. `num` has no zeros at the front, unless it's just `"0"`.

**Output:** the smallest possible number, as a string, without zeros at the front. If nothing is left, return `"0"`.

Why a string? `num` can have up to 100,000 digits. No normal number type can hold that.

### Example 1

```diagram
title: num = "5726913", k = 3
array num: 5, 7, 2, 6, 9, 1, 3 | on: 0, 1, 4
arrow: leave out 5, 7 and 9
array left: 2, 6, 1, 3 | hit: 0, 1, 2, 3
text: 7 − 3 = 4 digits are left. No other choice of 4 digits, in this order, gives less than **2613**.
```

### Example 2: zeros at the front

```diagram
title: num = "10200", k = 1
array num: 1, 0, 2, 0, 0 | on: 0
arrow: leave out the 1
array left: 0, 2, 0, 0 | off: 0
text: "0200" is the number 200. The zero at the front is cut off: the output is `"200"`.
```

### Special inputs to keep in mind

- **The digits only rise**, like `"12345"`: the last digits are the ones to remove.
- **All the digits are removed**, like `"10"` with k = 2: return `"0"`.
- **Only zeros are left**, like `"100"` with k = 1: return `"0"`, not `"00"`.

## What you need to know first

### Digits at the front count more

Compare 2913 and 3111. Which one is smaller? 2913, because it starts with 2. Nothing after the first digit can change that.

> [!IMPORTANT]
> If two numbers have the **same length**, look for the first place where they differ. The one with the smaller digit there is the smaller number.

Here, every possible answer has the same length: n − k digits. So our plan is: make the digits **at the front** as small as possible.

It also means that we can compare the strings directly. For strings of the same length, alphabetical order and number order are the same.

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

In this problem, the stack itself becomes the answer. So we use something we can read from the bottom: a string in C++, a `StringBuilder` in Java and a list in Python. The **end** is the top.

## 1. Brute force: try every digit, k times

### The idea

Removing **one** digit is easy: try every position, and keep the smallest result. Do that k times.

### Why does it work?

After one round, we have the smallest number that's one digit shorter. The best result with two digits removed can always be reached from there, so being greedy costs us nothing. (*Greedy* means: take the best step now, without thinking ahead.) We'll see the reason for that in the next approach.

### The code

```code
--- C++
#include <iostream>
#include <string>
using namespace std;

string removeZeros(string s) {
    int start = 0;
    while (start < (int)s.size() && s[start] == '0') start++;
    s = s.substr(start);                     // cut off the zeros at the front
    return s.empty() ? "0" : s;              // nothing left means 0
}

string removeKdigits(string num, int k) {
    while (k > 0) {
        string best = num.substr(1);         // without the first digit
        for (int i = 1; i < (int)num.size(); i++) {
            // the number without digit i
            string candidate = num.substr(0, i) + num.substr(i + 1);
            if (candidate < best) best = candidate;
        }
        num = best;                          // one digit shorter
        k--;
    }
    return removeZeros(num);
}

int main() {
    cout << removeKdigits("5726913", 3) << "\n";
    return 0;
}
--- Java
public class Main {
    static String removeZeros(String s) {
        int start = 0;
        while (start < s.length() && s.charAt(start) == '0') start++;
        s = s.substring(start);                  // cut off the zeros at the front
        return s.isEmpty() ? "0" : s;            // nothing left means 0
    }

    static String removeKdigits(String num, int k) {
        while (k > 0) {
            String best = num.substring(1);      // without the first digit
            for (int i = 1; i < num.length(); i++) {
                // the number without digit i
                String candidate = num.substring(0, i) + num.substring(i + 1);
                if (candidate.compareTo(best) < 0) best = candidate;
            }
            num = best;                          // one digit shorter
            k--;
        }
        return removeZeros(num);
    }

    public static void main(String[] args) {
        System.out.println(removeKdigits("5726913", 3));
    }
}
--- Python
def remove_zeros(s):
    s = s.lstrip("0")                # cut off the zeros at the front
    return s if s else "0"           # nothing left means 0


def remove_k_digits(num, k):
    while k > 0:
        best = num[1:]               # without the first digit
        for i in range(1, len(num)):
            # the number without digit i
            candidate = num[:i] + num[i + 1:]
            if candidate < best:
                best = candidate
        num = best                   # one digit shorter
        k -= 1
    return remove_zeros(num)


print(remove_k_digits("5726913", 3))
```

It prints `2613`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `removeZeros` | cuts off zeros at the front | "0200" must become "200" |
| `"0"` for an empty string | – | the answer must be a number |
| `while (k > 0)` | one round per removed digit | – |
| `best` without digit 0 | the first candidate | something to compare with |
| `candidate` | the number without digit `i` | – |
| `candidate < best` | compares two strings of the same length | this is the same as comparing the numbers |

### Dry run: the first round of "5726913"

| Removed digit | Candidate | Smallest so far |
| --- | --- | --- |
| 5 | 726913 | 726913 |
| 7 | 526913 | **526913** |
| 2 | 576913 | 526913 |
| 6 | 572913 | 526913 |
| 9 | 572613 | 526913 |
| 1 | 572693 | 526913 |
| 3 | 572691 | 526913 |

All three rounds:

```diagram
title: One digit leaves in every round
step: Round 1: without the 7, we get the smallest number
array num: 5, 7, 2, 6, 9, 1, 3 | on: 1
step: Round 2: without the 5
array num: 5, 2, 6, 9, 1, 3 | on: 0
step: Round 3: without the 9
array num: 2, 6, 9, 1, 3 | on: 2
step: The result
array num: 2, 6, 1, 3 | hit: 0, 1, 2, 3
```

### Time and space

Let n be the number of digits.

**Time: O(k × n²).** There are k rounds. In each round we build up to n candidates, and each one has up to n digits. For n = 1,000 and k = 500, that's 500 million steps.

**Space: O(n)** for the candidates.

**The limitation:** we build every candidate, although we could see directly which digit must go.

## 2. Better: remove the first digit that's too big

### The intuition

Look at the rounds above. Which digit was removed? First the 7 before the 2. Then the 5 before the 2. Then the 9 before the 1. It was always a digit with a **smaller one right after it**.

Here's why. If we remove a digit, the next one moves into its place:

- The next digit is **smaller**: the number gets smaller at this place. Good.
- The next digit is **bigger**: the number gets bigger at this place. Bad.

And digits at the front count more. So we want the **first** place where this is good:

```diagram
title: Go from left to right, and compare each digit with the next
step: 5 and 7: the next one is bigger. Keep the 5 for now.
array num: 5, 7, 2, 6, 9, 1, 3 | on: 0, 1
step: 7 and 2: the next one is smaller. Remove the 7!
array num: 5, 7, 2, 6, 9, 1, 3 | hit: 1 | on: 2
text: Now a 2 stands in second place, and not a 7. No other removal can make the front of the number smaller.
```

If no digit has a smaller one after it, the digits only rise. Then the **last** digit is the biggest one. Remove that.

### The steps

1. Repeat k times:
   - Start at `i = 0`. Go right while the next digit isn't smaller than digit `i`.
   - Remove digit `i`.
2. Cut off the zeros at the front.

### The code

```code
--- C++
#include <iostream>
#include <string>
using namespace std;

string removeZeros(string s) {
    int start = 0;
    while (start < (int)s.size() && s[start] == '0') start++;
    s = s.substr(start);                     // cut off the zeros at the front
    return s.empty() ? "0" : s;              // nothing left means 0
}

string removeKdigits(string num, int k) {
    while (k > 0) {
        int i = 0;
        // go on while the next digit isn't smaller
        while (i + 1 < (int)num.size() && num[i] <= num[i + 1]) {
            i++;
        }
        num.erase(i, 1);                     // remove digit i
        k--;
    }
    return removeZeros(num);
}

int main() {
    cout << removeKdigits("5726913", 3) << "\n";
    return 0;
}
--- Java
public class Main {
    static String removeZeros(String s) {
        int start = 0;
        while (start < s.length() && s.charAt(start) == '0') start++;
        s = s.substring(start);                  // cut off the zeros at the front
        return s.isEmpty() ? "0" : s;            // nothing left means 0
    }

    static String removeKdigits(String num, int k) {
        StringBuilder digits = new StringBuilder(num);
        while (k > 0) {
            int i = 0;
            while (i + 1 < digits.length() && digits.charAt(i) <= digits.charAt(i + 1)) {
                i++;                             // the next digit isn't smaller
            }
            digits.deleteCharAt(i);              // remove digit i
            k--;
        }
        return removeZeros(digits.toString());
    }

    public static void main(String[] args) {
        System.out.println(removeKdigits("5726913", 3));
    }
}
--- Python
def remove_zeros(s):
    s = s.lstrip("0")                # cut off the zeros at the front
    return s if s else "0"           # nothing left means 0


def remove_k_digits(num, k):
    while k > 0:
        i = 0
        while i + 1 < len(num) and num[i] <= num[i + 1]:
            i += 1                   # the next digit isn't smaller
        num = num[:i] + num[i + 1:]  # remove digit i
        k -= 1
    return remove_zeros(num)


print(remove_k_digits("5726913", 3))
```

It prints `2613`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `i + 1 < size` | is there a next digit? | if not, `i` is the last digit, and we remove it |
| `num[i] <= num[i + 1]` | the next digit isn't smaller: go on | – |
| `erase(i, 1)` | removes one digit at position `i` | – |

### Dry run: "5726913", k = 3

```diagram
title: The first digit that's bigger than the next one
step: Round 1: 5 ≤ 7, go on. 7 > 2, so remove the 7.
array num: 5, 7, 2, 6, 9, 1, 3 | at: i=1 | on: 1
step: Round 2: 5 > 2, so remove the 5.
array num: 5, 2, 6, 9, 1, 3 | at: i=0 | on: 0
step: Round 3: 2 ≤ 6, 6 ≤ 9, go on. 9 > 1, so remove the 9.
array num: 2, 6, 9, 1, 3 | at: i=2 | on: 2
step: k is 0: done
array num: 2, 6, 1, 3 | hit: 0, 1, 2, 3
```

### Time and space

**Time: O(k × n).** There are k rounds, and each one walks over at most n digits. For n = 100,000 and k = 50,000, that can be 5 billion steps.

**Space: O(n)** for the changed number.

**The limitation:** every round starts again at the beginning. But after removing a digit, everything before it is still in rising order. Only the digit **directly before** the hole can be too big now.

## 3. Optimal: one pass with a stack

### The intuition

Read the digits once and build the answer on a stack. Before a new digit `d` goes on the stack, look at the top:

- The top is **bigger** than `d`, and we may still remove something: the top has a smaller digit right after it. So it must go. Pop it, and look at the next one.
- Otherwise: push `d`.

```diagram
title: 2 arrives, and k = 3
stack before: 5, 7 | on: 0, 1
stack 7 > 2: 5
stack 5 > 2:
stack push 2: 2 | hit: 0
vars: k = 1
text: The 2 removes both bigger digits before it. Two removals are used, so one is left.
```

When a digit is popped, the one before it is directly on top. That's the "digit before the hole" we have to check next. So we never go back to the beginning.

As long as k isn't used up, the digits on the stack never go down from the bottom to the top. It's a **monotonic stack**, as in Daily Temperatures. There, a warmer day popped the colder ones. Here, a smaller digit pops the bigger ones.

### The steps

1. Start with an empty stack `st`.
2. For every digit `d` of `num`:
   - While `k > 0`, the stack isn't empty, **and** the top is bigger than `d`: pop, and subtract 1 from `k`.
   - Push `d`.
3. If `k` is still more than 0, pop that many digits from the **end**.
4. Cut off the zeros at the front. If nothing is left, return `"0"`.

### The code

```code
--- C++
#include <iostream>
#include <string>
using namespace std;

string removeZeros(string s) {
    int start = 0;
    while (start < (int)s.size() && s[start] == '0') start++;
    s = s.substr(start);                     // cut off the zeros at the front
    return s.empty() ? "0" : s;              // nothing left means 0
}

string removeKdigits(string num, int k) {
    string st;                               // the digits we keep, the end is the top
    for (char d : num) {
        while (k > 0 && !st.empty() && st.back() > d) {
            st.pop_back();                   // a smaller digit comes after it
            k--;
        }
        st.push_back(d);
    }
    while (k > 0) {                          // the rest only rises
        st.pop_back();
        k--;
    }
    return removeZeros(st);
}

int main() {
    cout << removeKdigits("5726913", 3) << "\n";
    return 0;
}
--- Java
public class Main {
    static String removeZeros(String s) {
        int start = 0;
        while (start < s.length() && s.charAt(start) == '0') start++;
        s = s.substring(start);                  // cut off the zeros at the front
        return s.isEmpty() ? "0" : s;            // nothing left means 0
    }

    static String removeKdigits(String num, int k) {
        StringBuilder st = new StringBuilder();  // the digits we keep, the end is the top
        for (char d : num.toCharArray()) {
            while (k > 0 && st.length() > 0 && st.charAt(st.length() - 1) > d) {
                st.deleteCharAt(st.length() - 1);    // a smaller digit comes after it
                k--;
            }
            st.append(d);
        }
        while (k > 0) {                          // the rest only rises
            st.deleteCharAt(st.length() - 1);
            k--;
        }
        return removeZeros(st.toString());
    }

    public static void main(String[] args) {
        System.out.println(removeKdigits("5726913", 3));
    }
}
--- Python
def remove_zeros(s):
    s = s.lstrip("0")                # cut off the zeros at the front
    return s if s else "0"           # nothing left means 0


def remove_k_digits(num, k):
    st = []                          # the digits we keep, the end is the top
    for d in num:
        while k > 0 and st and st[-1] > d:
            st.pop()                 # a smaller digit comes after it
            k -= 1
        st.append(d)
    while k > 0:                     # the rest only rises
        st.pop()
        k -= 1
    return remove_zeros("".join(st))


print(remove_k_digits("5726913", 3))
```

It prints `2613`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `st` | the digits we keep so far | – |
| `k > 0` | may we still remove something? | too many digits would be removed |
| `!st.empty()` | is there a digit before? | the top of an empty stack would be read |
| `st.back() > d` | the top has a smaller digit after it | with `>=`, equal digits would waste removals |
| `while`, not `if` | one digit can remove several | after the 7, the 5 would stay in front of the 2 |
| `st.push_back(d)` | `d` is kept for now | – |
| the second `while` | removes the rest at the end | for `"12345"`, nothing would be removed at all |
| `removeZeros` | cuts off the zeros at the front | "0200" isn't a correct answer |

The digits are compared as characters. That works, because `'0'` to `'9'` are stored in rising order.

### Dry run: "5726913", k = 3

```diagram
title: The stack and k after every digit
step: 5: the stack is empty. Push it.
stack st: 5 | on: 0
vars: k = 3
step: 7: 5 isn't bigger than 7. Push it.
stack st: 5, 7 | on: 1
vars: k = 3
step: 2: 7 > 2, pop. 5 > 2, pop. The stack is empty. Push 2.
stack st: 2 | on: 0
vars: k = 1
step: 6: 2 isn't bigger. Push it.
stack st: 2, 6 | on: 1
vars: k = 1
step: 9: 6 isn't bigger. Push it.
stack st: 2, 6, 9 | on: 2
vars: k = 1
step: 1: 9 > 1, pop. Now k = 0, so the 6 must stay. Push 1.
stack st: 2, 6, 1 | on: 2
vars: k = 0
step: 3: k is 0. Push it.
stack st: 2, 6, 1, 3 | hit: 0, 1, 2, 3
vars: k = 0
text: From the bottom to the top: **2613**. There's no zero at the front.
```

Line by line. The top is on the right:

```trace
title: num = "5726913", k = 3
lang: cpp
string st;
for (char d : num) {
    while (k > 0 && !st.empty() && st.back() > d) {
        st.pop_back();
        k--;
    }
    st.push_back(d);
}
while (k > 0) { st.pop_back(); k--; }
return removeZeros(st);
===
1 | num=[5,7,2,6,9,1,3] k=3 st=[] | We may remove 3 digits.
2 | i=0@num d=5 | Read 5.
3 | | The stack is empty.
7 | st=[5] | Push it.
2 | i=1@num d=7 | Read 7.
3 | | The top is 5. It isn't bigger than 7.
7 | st=[5,7] | Push it.
2 | i=2@num d=2 | Read 2.
3 | | k is 3, and the top 7 is bigger than 2.
4 | st=[5] | Remove the 7.
5 | k=2 | 2 removals are left.
3 | | The new top 5 is bigger than 2, too.
4 | st=[] | Remove the 5.
5 | k=1 | 1 removal is left.
3 | | The stack is empty: stop.
7 | st=[2] | Push 2. The smallest digit is at the front now.
2 | i=3@num d=6 | Read 6.
3 | | The top 2 isn't bigger.
7 | st=[2,6] | Push it.
2 | i=4@num d=9 | Read 9.
3 | | The top 6 isn't bigger.
7 | st=[2,6,9] | Push it.
2 | i=5@num d=1 | Read 1.
3 | | k is 1, and the top 9 is bigger than 1.
4 | st=[2,6] | Remove the 9.
5 | k=0 | No removals are left.
3 | | 6 is bigger than 1 as well, but k is 0: stop.
7 | st=[2,6,1] | Push it.
2 | i=6@num d=3 | Read 3.
3 | | k is 0: nothing may be removed.
7 | st=[2,6,1,3] | Push it.
9 | -i -d | k is 0, so nothing has to be removed at the end.
10 | | No zero at the front: return "2613".
```

### Why does it work?

It removes the same digits as the second approach, in the same order. The difference is only that we don't start again at the beginning.

Popping a bigger digit early is always right. It puts a smaller digit in a place nearer to the front. And the front decides: whatever happens behind it can't make up for a bigger digit there.

### Time and space

**Time: O(n).** Every digit is pushed once and popped at most once. So there are at most 2 × n stack operations, and then one walk for the zeros. It doesn't matter how big k is.

**Space: O(n)** for the stack.

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Try every digit, k times | O(k × n²) | O(n) | to check your answers |
| Remove the first digit that's too big | O(k × n) | O(n) | to explain the greedy idea |
| **One pass with a stack** | **O(n)** | **O(n)** | **the expected answer** |

## Edge cases

### The digits only rise: "12345", k = 2

```diagram
title: Nothing is popped in the first loop
stack after the loop: 1, 2, 3, 4, 5 | on: 3, 4
vars: k = 2
text: Every digit is bigger than the one before. So k is still 2, and the second loop removes the last two: **123**.
```

### A zero gets to the front: "10200", k = 1

```diagram
title: The 0 removes the 1
stack read 1: 1 | on: 0
stack read 0: 0 | on: 0
stack the rest: 0, 2, 0, 0 | off: 0
text: k is 0 after the first pop. The zero at the front is cut off: **200**.
```

### Everything is removed: "10", k = 2

`0` removes the `1`, and then k = 1. The second loop removes the `0` as well. The string is empty, so `removeZeros` returns **"0"**.

### Equal digits: "1111", k = 2

1 isn't **bigger** than 1, so nothing is popped in the first loop. The second loop removes the last two: **11**.

## Common mistakes

> [!MISTAKE]
> **Removing the k biggest digits.** For `"5726913"` those are 9, 7 and 6. That leaves 5213, but 2613 is smaller. The **place** of a digit matters more than its size.

> [!MISTAKE]
> **Forgetting the removals that are left.** For `"12345"`, the first loop removes nothing. You must still remove k digits from the end.

> [!MISTAKE]
> **Forgetting the zeros at the front,** or returning an empty string instead of `"0"`.

> [!MISTAKE]
> **Not checking `k > 0` inside the loop.** Then more than k digits are removed.

> [!MISTAKE]
> **Turning the string into a number.** With 100,000 digits, it doesn't fit into any normal number type. Work with the characters.

## In an interview

### How to recognise it

- Remove some elements, keep the order, and make the rest **as small or as big as possible**.
- A new element can make **earlier** choices look bad. You want to take them back, the newest first.

### What to say

1. "All the answers have the same length, so the digits at the front decide."
2. "A digit should go if a smaller one comes right after it. I want the first such place."
3. "With a stack I can do it in one pass: pop while the top is bigger than the new digit and k is left."
4. "Then I remove what's left of k from the end, and cut off the zeros at the front."

### Questions they may ask next

**"What if you want the biggest number?"** Turn the comparison around: pop while the top is **smaller** than the new digit.

**"What if it says how many digits to keep?"** If you must keep `m` digits, then `k = n - m`. It's the same problem.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Create Maximum Number | the biggest number with a fixed count of digits, from two arrays |
| Remove Duplicate Letters | the same stack, but every letter must stay once |
| Find the Most Competitive Subsequence | the same problem with an array |
| Daily Temperatures | a monotonic stack that goes the other way |

## Check yourself

```quiz
num = "4321", k = 2. What is the answer?
- 43
- 32
+ 21
> 3 removes 4, then 2 removes 3. Now k is 0, and 2 and 1 are left.
```

```quiz
num = "1359", k = 1. Which digit goes?
- 1
- 5
+ 9
> The digits only rise, so nothing is popped in the loop. The last digit is the biggest one, and it's removed at the end.
```

```quiz
Why do we look for the FIRST digit that's bigger than the next one?
+ Places at the front decide which number is smaller
- It's always the biggest digit
- It makes the code shorter
> All the answers have the same length. So the first place where they differ decides.
```

```quiz
The stack is 1, 4, 6, the next digit is 3, and k = 1. What is the stack afterwards?
- 1, 3
+ 1, 4, 3
- 1, 4, 6, 3
> 6 is popped, and k becomes 0. The 4 is also bigger than 3, but we may not remove any more.
```

```quiz
num = "100", k = 1. What is the answer?
- "00"
- ""
+ "0"
> The 1 is removed, and "00" is left. Without the zeros at the front, nothing remains, so the answer is "0".
```
