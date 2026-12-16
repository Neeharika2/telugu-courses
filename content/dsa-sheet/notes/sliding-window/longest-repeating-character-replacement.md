## The problem

`s` has only uppercase letters. You may change **at most `k`** characters to any other uppercase letter. Return the length of the **longest substring** that can be made of **one repeated letter**.

> [!EXAMPLE]
> **Input:** s = "AABABBA", k = 1
>
> **Output:** 4
>
> Take "BABB" and change its A to B: "BBBB", length 4.

## The key fact: the cost of one window

Look at any window. To turn it into one repeated letter, the cheapest plan is to **keep its most common letter** and change everything else:

```boxes
title: Cost of a window
changes = window length − top count : formula : top count is how often the most common letter appears in the window
valid = changes ≤ k : rule : then the window can become one letter
```

For example, "BABB" has length 4 and top count 3 (B), so it needs 4 − 3 = **1** change. All three approaches use this fact.

## 1. Brute force: every substring, with running counts

**Idea.** Try every start `i`. Grow the substring to the right one letter at a time, updating the letter counts and `top`. While it's valid, record its length.

1. For every start `i`: reset the 26 counts and `top = 0`.
2. For `j` from `i`: add `s[j]` to the counts; `top = max(top, count[s[j]])`.
3. If `(j − i + 1) − top ≤ k`, record the length. Otherwise **stop** this start.

> [!NOTE]
> Why can we stop? Adding one more letter makes the length 1 bigger, and `top` grows by **at most** 1. So the number of changes never goes down: once a start is too expensive, every longer substring from it is too.

**On the example** (s = "AABABBA", k = 1): start 0 grows "A", "AA", "AAB", "AABA" (changes 1: valid, length **4**), then "AABAB" needs 2: stop. Start 2 reaches "BABB" (length 4) before "BABBA" needs 2. Best **4**.

```code
--- C++
int characterReplacement(string s, int k) {
    int n = s.size(), best = 0;
    for (int i = 0; i < n; i++) {
        int count[26] = {0};
        int top = 0;
        for (int j = i; j < n; j++) {
            top = max(top, ++count[s[j] - 'A']);
            if (j - i + 1 - top > k) break;
            best = max(best, j - i + 1);
        }
    }
    return best;
}
--- Java
static int characterReplacement(String s, int k) {
    int n = s.length(), best = 0;
    for (int i = 0; i < n; i++) {
        int[] count = new int[26];
        int top = 0;
        for (int j = i; j < n; j++) {
            top = Math.max(top, ++count[s.charAt(j) - 'A']);
            if (j - i + 1 - top > k) break;
            best = Math.max(best, j - i + 1);
        }
    }
    return best;
}
--- Python
def character_replacement(s: str, k: int) -> int:
    n, best = len(s), 0
    for i in range(n):
        count = [0] * 26
        top = 0
        for j in range(i, n):
            idx = ord(s[j]) - ord("A")
            count[idx] += 1
            top = max(top, count[idx])
            if j - i + 1 - top > k:
                break
            best = max(best, j - i + 1)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every start grows up to n letters. |
| Space | **O(1)** | 26 counts. |

**What slows it down:** every start rebuilds the counts from nothing, though neighbouring starts share almost all their letters.

## 2. Better: sliding window, recount the top letter each time

**Idea.** Keep one window `[left, right]` and its 26 counts.

1. Move `right`: add `s[right]` to the counts.
2. Find `top` by checking all 26 counts.
3. While `length − top > k`, the window is too expensive: remove `s[left]` from the counts, move `left`, and find `top` again.
4. Record the length.

**On the example:** the window grows to "AABA" (top 3, changes 1). Adding B makes "AABAB": top 3, changes 2 > 1, so A leaves → "ABAB" (changes 2) → A leaves again → "BAB" (changes 1). It keeps going and finds "BABB", length **4**.

```code
--- C++
int characterReplacement(string s, int k) {
    int count[26] = {0};
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        count[s[right] - 'A']++;
        while (right - left + 1 - *max_element(count, count + 26) > k) {
            count[s[left] - 'A']--;
            left++;
        }
        best = max(best, right - left + 1);
    }
    return best;
}
--- Java
static int characterReplacement(String s, int k) {
    int[] count = new int[26];
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        count[s.charAt(right) - 'A']++;
        while (right - left + 1 - maxOf(count) > k) {
            count[s.charAt(left) - 'A']--;
            left++;
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}

static int maxOf(int[] count) {
    int top = 0;
    for (int c : count) top = Math.max(top, c);
    return top;
}
--- Python
def character_replacement(s: str, k: int) -> int:
    count = [0] * 26
    left = best = 0
    for right in range(len(s)):
        count[ord(s[right]) - ord("A")] += 1
        while right - left + 1 - max(count) > k:
            count[ord(s[left]) - ord("A")] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(26 · n)** | Each step checks 26 counts; `left` and `right` each move at most n times. |
| Space | **O(1)** | 26 counts. |

**What slows it down:** finding the top letter costs 26 checks every step. The optimal version keeps `top` in one variable and never recounts.

## 3. Optimal: keep the best top count, never lower it

**Idea.** Track `top` as the **highest count seen so far**, updated only when a letter is added. When `left` moves, **don't lower it**.

1. `right` adds `s[right]`: increase its count, and `top = max(top, that count)`.
2. While `length − top > k`, remove `s[left]` and move `left`.
3. Record the length.

> [!IMPORTANT]
> Why is a too-high `top` safe? It can only make a window look *cheaper* than it is. But the answer only grows when the window gets longer **while** staying within k changes, and that needs a letter whose real count beats the old `top`. So a stale `top` never produces a wrong, longer answer.

### Dry run

```trace
title: s = "AABABBA", k = 1
lang: cpp
int left = 0, top = 0, best = 0;
for (int right = 0; right < n; right++) {
    top = max(top, ++count[s[right] - 'A']);
    while (right - left + 1 - top > k) {
        count[s[left] - 'A']--;
        left++;
    }
    best = max(best, right - left + 1);
}
===
1 | s=["A","A","B","A","B","B","A"] k=1 left=0@s top=0 best=0 |
2 | right=0@s | count A = 1.
3 | top=1 |
8 | best=1 | "A".
2 | right=1@s | count A = 2.
3 | top=2 |
8 | best=2 | "AA".
2 | right=2@s | count B = 1. top stays 2.
8 | best=3 | "AAB": 3 − 2 = 1 change. OK.
2 | right=3@s | count A = 3.
3 | top=3 |
8 | best=4 | "AABA": 4 − 3 = 1 change. OK.
2 | right=4@s | count B = 2. "AABAB": 5 − 3 = 2 changes. Too many.
5 | | Remove s[0] = A: count A = 2.
6 | left=1@s | "ABAB": the real top is 2 now, but top stays 3, so the loop stops. That's safe: see the IMPORTANT note above.
8 | | Length 4: best stays 4.
2 | right=5@s | count B = 3. "ABABB": 5 − 3 = 2. Too many.
5 | | Remove A: count A = 1.
6 | left=2@s | "BABB": 4 − 3 = 1. OK.
8 | | Length 4.
2 | right=6@s | count A = 2. "BABBA": 5 − 3 = 2. Too many.
5 | | Remove s[2] = B: count B = 2.
6 | left=3@s | "ABBA": 4 − 3 = 1 change. OK.
8 | -right | Length 4. The answer is 4.
```

```code
--- C++
int characterReplacement(string s, int k) {
    int count[26] = {0};
    int left = 0, top = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        top = max(top, ++count[s[right] - 'A']);
        while (right - left + 1 - top > k) {
            count[s[left] - 'A']--;
            left++;
        }
        best = max(best, right - left + 1);
    }
    return best;
}
--- Java
static int characterReplacement(String s, int k) {
    int[] count = new int[26];
    int left = 0, top = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        top = Math.max(top, ++count[s.charAt(right) - 'A']);
        while (right - left + 1 - top > k) {
            count[s.charAt(left) - 'A']--;
            left++;
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}
--- Python
def character_replacement(s: str, k: int) -> int:
    count = [0] * 26
    left = top = best = 0
    for right, c in enumerate(s):
        count[ord(c) - 65] += 1
        top = max(top, count[ord(c) - 65])
        while right - left + 1 - top > k:
            count[ord(s[left]) - 65] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Constant work per step. |
| Space | **O(1)** | 26 counts. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every substring | O(n²) | O(1) | To state the idea. |
| Window + recount top | O(26 · n) | O(1) | Easiest to explain; fast enough. |
| **Window + stale top** | **O(n)** | **O(1)** | The usual final answer, if you can explain why it's safe. |

## Important points

> [!INTERVIEW]
> If you're not sure you can defend the stale `top`, present approach 2 (recount the 26 letters). O(26 · n) is still linear, and it's easy to prove correct. Then mention the stale-`top` trick as an optimisation.

## Common mistakes

> [!MISTAKE]
> Trying to decide **which** letter to change to while scanning. You never need to: the cheapest choice for a window is always its most common letter.

## Check yourself

```quiz
A window is "ABBCB" and k = 1. Is it valid?
- yes
+ no
> Length 5, top count 3 (B). It needs 5 − 3 = 2 changes, more than k = 1.
```
