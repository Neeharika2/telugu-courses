## The problem

Given a string `s`, return the **length of the longest substring** (a contiguous piece) that has **no repeated characters**.

> [!EXAMPLE]
> **Input:** s = "abcabcbb"
>
> **Output:** 3
>
> "abc" is the longest substring without a repeat. "abca" would repeat a.

## 1. Brute force: grow from every start until a repeat

**Idea.** For every starting index, keep adding characters to the right while they're all different. A set remembers what's in the substring. The first repeat ends that start.

1. For every start `i`:
2. Make an empty set. Walk `j` from `i` to the right.
3. If `s[j]` is already in the set, stop: this start can't grow further.
4. Otherwise add it, and record the length `j − i + 1`.

**On the example** (s = "abcab"):

- start 0: a, b, c, then **a** repeats → length **3** ("abc")
- start 1: b, c, a, then **b** repeats → length 3 ("bca")
- start 2: c, a, b, end of string → length 3 ("cab")
- start 3: a, b → 2 · start 4: b → 1
- Answer **3**.

```code
--- C++
int lengthOfLongestSubstring(string s) {
    int n = s.size(), best = 0;
    for (int i = 0; i < n; i++) {
        unordered_set<char> seen;
        for (int j = i; j < n; j++) {
            if (seen.count(s[j])) break;
            seen.insert(s[j]);
            best = max(best, j - i + 1);
        }
    }
    return best;
}
--- Java
static int lengthOfLongestSubstring(String s) {
    int n = s.length(), best = 0;
    for (int i = 0; i < n; i++) {
        Set<Character> seen = new HashSet<>();
        for (int j = i; j < n; j++) {
            if (seen.contains(s.charAt(j))) break;
            seen.add(s.charAt(j));
            best = Math.max(best, j - i + 1);
        }
    }
    return best;
}
--- Python
def length_of_longest_substring(s: str) -> int:
    best = 0
    for i in range(len(s)):
        seen = set()
        for j in range(i, len(s)):
            if s[j] in seen:
                break
            seen.add(s[j])
            best = max(best, j - i + 1)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Up to n starts, each growing up to n characters. |
| Space | **O(min(n, alphabet))** | The set. |

**What slows it down:** after "abc" hits the second a, the next start throws away the set and re-reads "bc", which we already knew were different.

## 2. Better: a sliding window with a set

**Idea.** Keep **one** window `[left, right]` with no repeats, and a set of the characters inside it. Move `right` one step each time:

1. Look at the new character `c = s[right]`.
2. While `c` is already in the set, the window has a repeat: **remove `s[left]`** from the set and move `left` one step right.
3. Now `c` is not in the window. Add it.
4. Record the length `right − left + 1`.

**On the example** (s = "abcab"):

- right = 0, 1, 2: add a, b, c → window "abc", length **3**
- right = 3 (a): a is in the set → remove s[0] = a, left = 1. Add a → "bca", length 3
- right = 4 (b): b is in the set → remove s[1] = b, left = 2. Add b → "cab", length 3
- Answer **3**.

```code
--- C++
int lengthOfLongestSubstring(string s) {
    unordered_set<char> window;
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        while (window.count(s[right])) {
            window.erase(s[left]);
            left++;
        }
        window.insert(s[right]);
        best = max(best, right - left + 1);
    }
    return best;
}
--- Java
static int lengthOfLongestSubstring(String s) {
    Set<Character> window = new HashSet<>();
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        while (window.contains(s.charAt(right))) {
            window.remove(s.charAt(left));
            left++;
        }
        window.add(s.charAt(right));
        best = Math.max(best, right - left + 1);
    }
    return best;
}
--- Python
def length_of_longest_substring(s: str) -> int:
    window = set()
    left = best = 0
    for right, c in enumerate(s):
        while c in window:
            window.remove(s[left])
            left += 1
        window.add(c)
        best = max(best, right - left + 1)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Each character is added once and removed at most once: at most 2n steps. |
| Space | **O(min(n, alphabet))** | The set. |

**What slows it down:** nothing in big-O. But on a repeat, `left` creeps forward **one step at a time** until it passes the old copy. If we remembered **where** the old copy was, `left` could jump there in one step.

## 3. Optimal: remember each character's last index, and jump

**Idea.** Replace the set with a map `last[c]` = the **most recent index** where `c` was seen. When `s[right]` was seen **inside** the window, jump `left` straight to one past that old copy.

1. Move `right` one step; let `c = s[right]`.
2. If `c` was seen before **and** `last[c] ≥ left` (the old copy is inside the window), set `left = last[c] + 1`.
3. Update `last[c] = right`.
4. Record `right − left + 1`.

> [!IMPORTANT]
> The condition is `last[c] >= left`, not just "have I seen `c` before?". A character seen **before** `left` is outside the window and does not break it. Without the `>= left` check, `left` can jump **backwards** and the window becomes wrong.

### Dry run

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

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass; `left` only jumps forward. |
| Space | **O(min(n, alphabet))** | The map holds each character once. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Grow from every start | O(n²) | O(alphabet) | To state the idea. |
| Window + set | O(n), up to 2n steps | O(alphabet) | A great answer; the easiest to get right. |
| **Window + last index** | **O(n), n steps** | **O(alphabet)** | The usual final answer. |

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
