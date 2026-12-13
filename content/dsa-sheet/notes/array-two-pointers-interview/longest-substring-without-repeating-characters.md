## The problem

Given a string `s`, return the **length of the longest substring** (a contiguous piece) that has **no repeated characters**.

> [!EXAMPLE]
> **Input:** s = "abcabcbb"
>
> **Output:** 3
>
> "abc" is the longest substring without a repeat. "abca" would repeat a.

## How to think about it

**Brute force:** try every starting point and extend until a character repeats. That is **O(n²)** (or worse if you check for repeats with a loop).

**Keep a window that is always valid.** Two indexes describe it:

- `right` adds one character at a time.
- `left` is the start of the current valid window.
- `last[c]` remembers the **most recent index** of each character.

When `s[right]` is already inside the window, the window cannot contain both copies. Jump `left` to **one position after the old copy**. That is the smallest move that removes the duplicate, so it keeps the longest possible window.

> [!IMPORTANT]
> The condition is `last[c] >= left`, not just "have I seen `c` before?". A character seen *before* `left` is outside the window and does not break it. Without the `>= left` check, `left` can jump backwards and the window becomes wrong.

The answer is the largest `right - left + 1` seen.

## Dry run

```trace
title: s = "abcab"
lang: cpp
int left = 0, best = 0, n = s.size();
unordered_map<char, int> last;
for (int right = 0; right < n; right++) {
    char c = s[right];
    if (last.count(c) && last[c] >= left)
        left = last[c] + 1;
    last[c] = right;
    best = max(best, right - left + 1);
}
return best;
===
1 | s=["a","b","c","a","b"] left=0@s best=0 | The window starts empty.
2 | last={} | No characters seen yet.
3 | right=0@s | right adds one character at a time.
4 | c=a |
5 | | a is new, so the window does not break.
7 | last={a:0} | Remember where a was seen.
8 | best=1 | Window [0..0] = "a".
3 | right=1@s |
4 | c=b |
7 | last={a:0,b:1} |
8 | best=2 | Window "ab".
3 | right=2@s |
4 | c=c |
7 | last={a:0,b:1,c:2} |
8 | best=3 | Window "abc".
3 | right=3@s |
4 | c=a |
5 | | a was at 0, and 0 >= left (0): it is inside the window.
6 | left=1@s | Move just past the old a.
7 | last={a:3,b:1,c:2} |
8 | best=3 | Window "bca": still 3.
3 | right=4@s |
4 | c=b |
5 | | b was at 1, and 1 >= left (1): inside the window.
6 | left=2@s | Move past the old b.
7 | last={a:3,b:4,c:2} |
8 | best=3 | Window "cab": length 3.
9 | | End of the string.
10 | | Return 3.
```

## Code

```code
--- C++
int lengthOfLongestSubstring(string s) {
    unordered_map<char, int> last;   // char -> last index
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        char c = s[right];
        if (last.count(c) && last[c] >= left)
            left = last[c] + 1;
        last[c] = right;
        best = max(best, right - left + 1);
    }
    return best;
}
--- Java
static int lengthOfLongestSubstring(String s) {
    Map<Character, Integer> last = new HashMap<>();
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        if (last.containsKey(c) && last.get(c) >= left)
            left = last.get(c) + 1;
        last.put(c, right);
        best = Math.max(best, right - left + 1);
    }
    return best;
}
--- Python
def length_of_longest_substring(s: str) -> int:
    last = {}   # char -> last index
    left = best = 0
    for right, c in enumerate(s):
        if c in last and last[c] >= left:
            left = last[c] + 1
        last[c] = right
        best = max(best, right - left + 1)
    return best
```

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | `right` moves n times; `left` only moves forward, at most n times. |
| Space | **O(min(n, alphabet))** | The map stores each character once. |

## Important points

> [!TIP]
> To return the **substring** instead of its length, remember `bestLeft` whenever `best` improves, then return `s.substr(bestLeft, best)`. Interviewers often ask for that follow-up.

> [!INTERVIEW]
> Common follow-ups:
> - "**At most k distinct characters?**" Keep a count map and shrink while the map has more than k keys (LC 340).
> - "**What if the string has Unicode?**" Index characters, not bytes; the same window works.
> - "**Why is this O(n) if there is a loop inside a loop?**" Both pointers only move forward.

> [!NOTE]
> The window in the dry run is shown as an array of characters so the two pointers are visible. In real code, `left` and `right` are indexes into the string.

## Common mistakes

> [!MISTAKE]
> Writing `if (last.count(c)) left = last[c] + 1;` without `last[c] >= left`. If the old copy is before the window, this moves `left` **backwards** and can count a repeat.

> [!MISTAKE]
> Updating `best` before moving `left`. The window must be made valid first, otherwise the length includes the duplicate.

> [!MISTAKE]
> Storing the **first** index of each character and never updating it. `last[c]` must be the most recent index, or the jump lands in the wrong place.

## Check yourself

```quiz
For s = "abba", what is the length of the longest substring without repeats?
- 1
- 3
+ 2
- 4
> "ab" and "ba" both have length 2. The second b forces left past the first b.
```

```quiz
When does `left` jump in this solution?
+ When the new character's last index is at or after `left`
- Every time a character is seen twice anywhere in the string
- When `right` reaches the end
- On every loop iteration
> Only a repeat *inside the current window* matters, which is exactly `last[c] >= left`.
```
