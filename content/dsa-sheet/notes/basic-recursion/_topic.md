## A function that calls itself

**Recursion** is when a function solves a problem by calling **itself** on a **smaller version** of the same problem.

Think of a queue of people, and you want to know your position. You ask the person in front: "what's your position?" They ask the person in front of them, and so on, until the **first** person says "1" (they don't need to ask anyone). Then each answer travels back: 1, 2, 3, ... and you get yours by adding 1 to the answer you received.

Every recursive function has **two parts**:

| Part | Job | Queue example |
| --- | --- | --- |
| **Base case** | the smallest problem, answered directly; **stops** the recursion | the first person: "I'm 1" |
| **Recursive case** | make the problem smaller, call yourself, use the answer | "my position = (answer from the person in front) + 1" |

```code
--- C++
int sum(int n) {
    if (n == 0) return 0;          // base case
    return n + sum(n - 1);         // recursive case: smaller problem
}
--- Java
static int sum(int n) {
    if (n == 0) return 0;
    return n + sum(n - 1);
}
--- Python
def total(n):
    if n == 0:
        return 0
    return n + total(n - 1)
```

## The call stack, step by step

Each call gets its **own frame** with its own `n`. The calls stack up on the way **down**, then return one by one on the way **back up**.

```trace
title: sum(3)
lang: cpp
int sum(int n) {
    if (n == 0) return 0;
    return n + sum(n - 1);
}
// main: cout << sum(3);
===
1 | call:"sum(3)" n=3 | Is n 0? No.
3 | | 3 + sum(2): we can't add until sum(2) answers. This call waits.
1 | call:"sum(2)" n=2 | A new frame, its own n.
3 | | 2 + sum(1): waits.
1 | call:"sum(1)" n=1 |
3 | | 1 + sum(0): waits.
1 | call:"sum(0)" n=0 | Four frames are now on the stack.
2 | | Base case! Return 0 without calling anything.
3 | ret got=0 | Back in sum(1): 1 + 0 = 1. Return 1.
3 | ret got=1 | Back in sum(2): 2 + 1 = 3. Return 3.
3 | ret got=3 | Back in sum(3): 3 + 3 = 6. Return 6.
5 | ret out:"6" | main prints 6.
```

## The three questions

Before writing any recursive function, answer these:

1. **What is the smallest input**, and what is its answer directly? (base case)
2. **How do I make the input smaller?** (n − 1, the rest of the string, half the array)
3. **If a call on the smaller input gives me the right answer, how do I build my answer from it?**

> [!TIP]
> For step 3, **trust** the recursive call. Don't trace the whole thing in your head: assume `sum(n - 1)` correctly returns 1 + ... + (n−1), and just add n. This "leap of faith" is the key mental skill.

## Work before vs after the call

Where you put the work changes the order:

```code
--- C++
void down(int n) {          // prints 3 2 1
    if (n == 0) return;
    cout << n << " ";       // BEFORE the call: on the way down
    down(n - 1);
}

void up(int n) {            // prints 1 2 3
    if (n == 0) return;
    up(n - 1);
    cout << n << " ";       // AFTER the call: on the way back up
}
--- Java
static void down(int n) {
    if (n == 0) return;
    System.out.print(n + " ");
    down(n - 1);
}

static void up(int n) {
    if (n == 0) return;
    up(n - 1);
    System.out.print(n + " ");
}
--- Python
def down(n):
    if n == 0:
        return
    print(n, end=" ")
    down(n - 1)

def up(n):
    if n == 0:
        return
    up(n - 1)
    print(n, end=" ")
```

## Cost

| Measure | sum(n) |
| --- | --- |
| Time | **O(n)**: n + 1 calls, O(1) work each |
| Space | **O(n)**: up to n + 1 frames on the stack at once |

> [!IMPORTANT]
> Recursion **uses memory**: every waiting call keeps a frame. Too deep (around 10⁴–10⁵ calls, depending on the language) and you get a **stack overflow**. Python's default limit is 1000.

## Why learn it

Recursion is the natural way to handle things defined in terms of themselves: **trees**, **graphs** (DFS), **backtracking** (subsets, permutations), **divide and conquer** (merge sort, quick sort), and **dynamic programming**. These basics are the foundation for all of them.

## Common mistakes

> [!MISTAKE]
> **No base case**, or one that's never reached (`sum(n + 1)` instead of `sum(n - 1)`): infinite recursion, then a stack overflow.

> [!MISTAKE]
> Forgetting `return` before the recursive call in a function that returns a value: `sum(n - 1);` computes the answer and throws it away.

> [!MISTAKE]
> A base case that misses inputs: `if (n == 1)` with a call `sum(0)` recurses into negative numbers forever.

## Quick check

```quiz
`void f(int n) { if (n == 0) return; f(n - 1); cout << n; }` What does f(3) print?
- 321
+ 123
- 3
> The print is after the call, so it happens on the way back up: 1 first, then 2, then 3.
```

```quiz
How many frames are on the stack at the deepest point of sum(4)?
- 4
+ 5
- 1
> sum(4), sum(3), sum(2), sum(1), sum(0): five calls waiting at once.
```
