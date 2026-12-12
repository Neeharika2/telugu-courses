## The problem

Why does this line never crash, even when `x` is 0?

```code
--- C++
if (x != 0 && 10 / x > 1) { ... }
--- Java
if (x != 0 && 10 / x > 1) { ... }
--- Python
if x != 0 and 10 / x > 1: ...
```

Dividing by zero normally crashes the program. Here it never happens.

## How to think about it

`&&` (and) evaluates **left to right** and **stops as soon as the answer is known**:

- If the left side is **false**, the whole AND must be false, whatever the right side is. So the right side is **skipped**.
- `||` (or) works the same way: if the left side is **true**, the result is true and the right side is skipped.

This is called **short-circuit evaluation**.

```flow
title: x != 0 && 10 / x > 1
if: x != 0 => go on and check 10 / x > 1
else: stop: false, the division never runs
run: x = 0 => else
run: x = 4 => 1
```

| x | `x != 0` | `10 / x > 1` | result |
| --- | --- | --- | --- |
| 0 | false | **not evaluated** | false |
| 4 | true | 2 > 1 → true | true |
| 20 | true | 0 > 1 → false | false |

## Where you will use it

```code
--- C++
// 1. Check an index is valid before reading the array
if (i < n && arr[i] == target) { ... }

// 2. Check a pointer before using it
if (node != nullptr && node->val > 0) { ... }

// 3. Stop early when the cheap check already decides
if (found || expensiveSearch()) { ... }
--- Java
if (i < n && arr[i] == target) { ... }
if (node != null && node.val > 0) { ... }
if (found || expensiveSearch()) { ... }
--- Python
if i < n and arr[i] == target: ...
if node is not None and node.val > 0: ...
if found or expensive_search(): ...
```

## Important points

> [!IMPORTANT]
> **Order matters.** Put the safety check **first**. `arr[i] == target && i < n` reads `arr[i]` before checking i, and can go out of bounds.

> [!INTERVIEW]
> In linked list and tree problems you will write `while (cur != null && cur.val < x)` all the time. It only works because of short-circuiting.

> [!NOTE]
> The single `&` and `|` operators (bitwise) do **not** short-circuit. Always use `&&` and `||` for conditions.

## Common mistakes

> [!MISTAKE]
> Putting a function with a side effect (like printing or changing a variable) on the right side and expecting it to always run. It may be skipped.

## Check yourself

```quiz
`int i = 5, n = 5;` Which condition is safe for an array of size n?
+ i < n && arr[i] > 0
- arr[i] > 0 && i < n
> In the first, i < n is false, so arr[i] is never read. The second reads arr[5] first: out of bounds.
```
