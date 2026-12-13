## The idea: move a pointer only when you can prove it is safe

Some of the most-asked array and string questions do not need a second array or a hash map. Two index variables walk through the data once, and the whole solution is the **rule for moving them**. If you can say *why* a pointer moves, you can explain the solution in an interview.

| Pattern | How the pointers move | Questions |
| --- | --- | --- |
| From both ends | Compare the two ends, then move the **weaker** one inward | Container With Most Water, Trapping Rain Water |
| Sliding window | `right` adds a new element; `left` moves in only when the window breaks the rule | Longest Substring Without Repeating Characters |

> [!IMPORTANT]
> A pointer move is a **proof**, not a guess. "The shorter line can never be the limiting side again, so I discard it" is a reason. "Try everything" is not.

## From both ends: discard the side that cannot win

For Container With Most Water, look at the two end lines:

```
area = min(height[left], height[right]) * (right - left)
```

The shorter line sets the height. Move it inward and the width shrinks; if the new line is also short, the area is smaller. The taller line could still pair with a taller line later, so it stays. **Move the shorter line.**

```boxes
title: A move you can defend
useful height = min(left line, right line) : fact : one side always limits the area
next move = the shorter side : rule : the tall side may still find a better partner
move both = never : rule : you would skip pairs you have not checked
```

## A window: keep it valid, then grow it

For Longest Substring Without Repeating Characters, `right` adds one character at a time. If that character is already inside the window, `left` jumps **past its old position**. The window is always a valid substring, so its length is a candidate answer.

| Step | `left` | `right` | Window | Best |
| --- | --- | --- | --- | --- |
| add a | 0 | 0 | a | 1 |
| add b | 0 | 1 | ab | 2 |
| add c | 0 | 2 | abc | 3 |
| add a (repeat) | 1 | 3 | bca | 3 |
| add b (repeat) | 2 | 4 | cab | 3 |

> [!NOTE]
> Both patterns are **O(n)**: each pointer only moves forward, so the array is scanned once even though there is a loop inside a loop.

> [!MISTAKE]
> Mixing up the two patterns. From-both-ends starts with the widest window and shrinks it; a sliding window starts small and grows. Ask "am I discarding a side, or adding to a window?"

## Quick check

```quiz
In Container With Most Water, `height[left] = 3` and `height[right] = 9`. Which pointer moves?
+ left
- right
- both
> The shorter line (3) limits the area. Moving it is the only move that can find a taller limiting line; the 9 may still pair with something tall.
```

```quiz
A sliding window contains "abc" and the next character is "a". What should `left` do?
- stay, and count "abca"
- move to the end of the string
+ jump just past the old "a"
> The window must stay duplicate-free. Moving `left` to one position after the previous "a" gives the longest valid window ending at the new character.
```
