## The problem

You are given a number as a string `num` and an integer `k`. Remove **exactly `k` digits** so that the remaining number is as **small** as possible. Return it as a string, with no leading zeros (return `"0"` if nothing is left).

> [!EXAMPLE]
> **Input:** num = `"1432219"`, k = 3
>
> **Output:** `"1219"`
>
> Removing 4, 3 and 2 leaves 1219. Removing 4, 3 and 2 is the best: every earlier big digit is dropped for a smaller one behind it.

## 1. Brute force: try removing every digit, k times

**Idea.** We know how to pick the best result after **one** removal: try deleting every position and keep the smallest string. Repeat that k times.

1. Repeat k times.
2. For each position i, build the string without position i.
3. Keep the smallest candidate.
4. After k removals, strip leading zeros (keeping at least one digit).

**On the example:** Removing 4 from `1432219` leaves `132219`, removing 3 leaves `12219`, removing 2 leaves `1219`.

```code
--- C++
string removeKdigits(string num, int k) {
    while (k-- > 0 && !num.empty()) {
        string best;
        for (int i = 0; i < (int)num.size(); i++) {
            string candidate = num.substr(0, i) + num.substr(i + 1);
            if (best.empty() || candidate < best) best = candidate;
        }
        num = best;
    }
    int i = 0;
    while (i + 1 < (int)num.size() && num[i] == '0') i++;
    num = num.substr(i);
    return num.empty() ? "0" : num;
}
--- Java
static String removeKdigits(String num, int k) {
    while (k-- > 0 && !num.isEmpty()) {
        String best = "";
        for (int i = 0; i < num.length(); i++) {
            String candidate = num.substring(0, i) + num.substring(i + 1);
            if (best.isEmpty() || candidate.compareTo(best) < 0) best = candidate;
        }
        num = best;
    }
    int i = 0;
    while (i + 1 < num.length() && num.charAt(i) == '0') i++;
    num = num.substring(i);
    return num.isEmpty() ? "0" : num;
}
--- Python
def remove_k_digits(num: str, k: int) -> str:
    while k > 0 and num:
        best = ""
        for i in range(len(num)):
            candidate = num[:i] + num[i + 1:]
            if not best or candidate < best:
                best = candidate
        num = best
        k -= 1
    num = num.lstrip("0")
    return num or "0"
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(k · n²)** | k rounds, n candidates, and each string copy/compare costs O(n). |
| Space | **O(n)** | The candidate strings. |

**What slows it down:** we rebuild a whole string for every possible removal. Looking at one pair of neighbouring digits already tells us which digit is bad.

## 2. Better: remove the first descent, k times

**Idea.** If a digit is **bigger than the digit after it**, then removing it always makes the number smaller than removing a later digit. So each round, find the first `num[i] > num[i+1]` and erase `num[i]`. If the digits never go down (like `12345`), erase the **last** digit.

1. Find the first index i with `num[i] > num[i+1]`.
2. If one exists, erase i. Otherwise erase the last digit.
3. Repeat k times, then strip leading zeros.

**On the example:** `1432219` → first descent 4>3: erase 4 → `132219` → 3>2: erase 3 → `12219` → 2>2? no, 2>1: erase 2 → `1219`.

```code
--- C++
string removeKdigits(string num, int k) {
    while (k > 0 && !num.empty()) {
        int i = 0;
        while (i + 1 < (int)num.size() && num[i] <= num[i + 1]) i++;
        num.erase(num.begin() + i);
        k--;
    }
    int i = 0;
    while (i + 1 < (int)num.size() && num[i] == '0') i++;
    num = num.substr(i);
    return num.empty() ? "0" : num;
}
--- Java
static String removeKdigits(String num, int k) {
    StringBuilder sb = new StringBuilder(num);
    while (k > 0 && sb.length() > 0) {
        int i = 0;
        while (i + 1 < sb.length() && sb.charAt(i) <= sb.charAt(i + 1)) i++;
        sb.deleteCharAt(i);
        k--;
    }
    int i = 0;
    while (i + 1 < sb.length() && sb.charAt(i) == '0') i++;
    String res = sb.substring(i);
    return res.isEmpty() ? "0" : res;
}
--- Python
def remove_k_digits(num: str, k: int) -> str:
    digits = list(num)
    while k > 0 and digits:
        i = 0
        while i + 1 < len(digits) and digits[i] <= digits[i + 1]:
            i += 1
        digits.pop(i)
        k -= 1
    res = "".join(digits).lstrip("0")
    return res or "0"
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(k · n)** | k rounds, each scanning and erasing O(n) characters. |
| Space | **O(n)** | The mutable digit buffer. |

## 3. Optimal: one pass with a monotonic stack

**Idea.** The "first descent" search starts from the beginning after every removal, but the left side of the number is already in order. Keep the kept digits on a **stack** that stays non-decreasing. When a new digit is smaller than the top, pop the top and spend one removal. If removals are left at the end, the number must be non-decreasing, so the extra removals come off the **right end**.

1. For each digit `c`: while `k > 0` and the stack top is **greater** than `c`, pop it and decrement `k`.
2. Push `c`.
3. After the loop, if `k > 0`, pop the last `k` digits.
4. Strip leading zeros; return `"0"` if nothing remains.

### Dry run

```trace
title: num = "1432219", k = 3
lang: cpp
string st;
int rem = k;
for (char c : num) {
    while (rem > 0 && !st.empty() && st.back() > c) {
        st.pop_back();
        rem--;
    }
    st.push_back(c);
}
while (rem > 0 && !st.empty()) {
    st.pop_back();
    rem--;
}
===
1 | num=[1,4,3,2,2,1,9] st=[] | The number as digits; the stack starts empty.
2 | rem=3 | Three digits must be removed.
3 | i=0@num c=1 | First digit: 1.
4 | | Stack is empty: nothing to pop.
8 | st=[1] |
3 | i=1@num c=4 | Next digit: 4.
4 | | Top is 1, and 1 > 4 is false.
8 | st=[1,4] |
3 | i=2@num c=3 | Next digit: 3.
4 | | Top 4 > 3 and rem > 0: pop the 4.
5 | st=[1] |
6 | rem=2 |
4 | | Top 1 > 3 is false.
8 | st=[1,3] |
3 | i=3@num c=2 | Next digit: 2.
4 | | Top 3 > 2: pop the 3.
5 | st=[1] |
6 | rem=1 |
4 | | Top 1 > 2 is false.
8 | st=[1,2] |
3 | i=4@num c=2 | Next digit: 2.
4 | | Top 2 > 2 is false: equal digits stay.
8 | st=[1,2,2] |
3 | i=5@num c=1 | Next digit: 1.
4 | | Top 2 > 1: pop one 2.
5 | st=[1,2] |
6 | rem=0 | That was the last removal.
4 | | rem is 0, so stop popping.
8 | st=[1,2,1] |
3 | i=6@num c=9 | Last digit: 9.
4 | | rem is 0: no popping.
8 | st=[1,2,1,9] |
3 | | End of the number.
10 | | rem is 0, so no trailing digits are dropped. The answer is "1219".
```

```code
--- C++
string removeKdigits(string num, int k) {
    string st;
    for (char c : num) {
        while (k > 0 && !st.empty() && st.back() > c) {
            st.pop_back();
            k--;
        }
        st.push_back(c);
    }
    while (k > 0 && !st.empty()) {
        st.pop_back();
        k--;
    }
    int i = 0;
    while (i + 1 < (int)st.size() && st[i] == '0') i++;
    st = st.substr(i);
    return st.empty() ? "0" : st;
}
--- Java
static String removeKdigits(String num, int k) {
    StringBuilder st = new StringBuilder();
    for (char c : num.toCharArray()) {
        while (k > 0 && st.length() > 0 && st.charAt(st.length() - 1) > c) {
            st.deleteCharAt(st.length() - 1);
            k--;
        }
        st.append(c);
    }
    st.setLength(Math.max(0, st.length() - k));
    int i = 0;
    while (i + 1 < st.length() && st.charAt(i) == '0') i++;
    String res = st.substring(i);
    return res.isEmpty() ? "0" : res;
}
--- Python
def remove_k_digits(num: str, k: int) -> str:
    st = []
    for c in num:
        while k > 0 and st and st[-1] > c:
            st.pop()
            k -= 1
        st.append(c)
    if k > 0:
        st = st[:-k]
    res = "".join(st).lstrip("0")
    return res or "0"
```

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Try every removal, k times | O(k · n²) | O(n) | To see the greedy choice clearly. |
| First descent, k scans | O(k · n) | O(n) | A good first greedy implementation. |
| **Monotonic stack** | **O(n)** | O(n) | The expected answer. |

## Important points

> [!TIP]
> If removals are still left after the loop, the remaining digits are non-decreasing (like `12345`). The smallest result comes from deleting from the **end**.

> [!INTERVIEW]
> The proof of the greedy move: if `a > b` are neighbours, then keeping `a` and every later digit gives a number that starts with `a`; deleting `a` gives one that starts with `b`. Since `b < a`, deleting `a` is always at least as good. Repeat the argument.

> [!NOTE]
> Leading zeros are stripped **after** the removals, keeping one digit if the result is all zeros. `"10200"` with k = 1 becomes `"0200"` → `"200"`.

## Common mistakes

> [!MISTAKE]
> Forgetting the leftover removals. For `"12345"` and k = 2, the loop pops nothing; the answer is `"123"`, not `"12345"`.

> [!MISTAKE]
> Returning `"0200"` instead of `"200"`. Strip leading zeros at the end, but return `"0"` when nothing is left.

> [!MISTAKE]
> Removing digits from the left even when they are already in increasing order. Only a **descent** (`top > current`) makes a digit worth removing.

## Check yourself

```quiz
What is the result for num = "10200" and k = 1?
- "0200"
+ "200"
- "1000"
- "1020"
> The first descent is 1 > 0, so remove the 1. The result before stripping zeros is "0200"; strip the leading zero to get "200".
```

```quiz
For num = "12345" and k = 2, which digits are removed?
+ The last two digits, leaving "123"
- The first two digits, leaving "345"
- The digits 2 and 3, leaving "145"
- Nothing; the string is already increasing
> No digit is greater than the one after it, so the stack never pops. The two leftover removals come off the end.
```
