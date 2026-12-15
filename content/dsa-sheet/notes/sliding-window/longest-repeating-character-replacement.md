## The problem

`s` has only uppercase letters. You may change **at most `k`** characters to any other uppercase letter. Return the length of the **longest substring** that can be made of **one repeated letter**.

> [!EXAMPLE]
> **Input:** s = "AABABBA", k = 1
>
> **Output:** 4
>
> Take "BABB" and change its A to B: "BBBB", length 4.

## How to think about it

Look at any window. To make it one letter, keep the **most common letter** in it and change everything else. The number of changes needed is:

```boxes
title: Cost of a window
changes = window length − top count : formula : top count is how often the most common letter appears in the window
valid = changes ≤ k : rule : then the window can become one letter
```

So it's a variable window:

1. `right` adds `s[right]`: increase its count, and update `top` (the highest count seen).
2. While `length − top > k`, the window needs too many changes: remove `s[left]` and move `left`.
3. Record the length.

> [!IMPORTANT]
> A surprising detail: when `left` moves, we **don't lower `top`**, even if the most common letter just lost one. A stale `top` can only make the window look *cheaper*, and it never grows the answer wrongly: the answer only grows when a letter's count really beats the old `top`. Many solutions write `if` instead of `while` here; because of the stale `top`, the two give the same answer.

## Dry run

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
6 | left=1@s | "ABAB": the real top is 2 now, but top stays 3. The loop stops; that's safe, see the note above.
8 | | Length 4: best stays 4.
2 | right=5@s | count B = 3. "ABABB": 5 − 3 = 2. Too many.
5 | | Remove A: count A = 1.
6 | left=2@s | "BABB": 4 − 3 = 1. OK.
8 | | Length 4.
2 | right=6@s | count A = 2. "BABBA": 5 − 3 = 2. Too many.
6 | left=3@s | Remove B. "ABBA".
8 | -right | Length 4. The answer is 4.
```

## Code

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

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | `left` and `right` each move at most n times. |
| Space | **O(1)** | 26 counts. |

## Important points

> [!NOTE]
> If you'd rather not rely on the stale `top`, recompute it as the max of the 26 counts each time. That's O(26·n), still fast, and easier to defend in an interview if you're unsure.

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
