## Understand the problem

Asteroids fly through space in one long row. Each one is a whole number, and the number tells you two things:

- The **size** is the number without its sign. Both `6` and `-6` have size 6.
- The **sign** is the direction. **Positive** flies to the **right** →, **negative** flies to the **left** ←. The pictures show this arrow next to each number.

All of them fly at the same speed. When two asteroids meet:

- The **smaller** one explodes.
- If they have the **same size**, **both** explode.

Two asteroids that fly in the same direction never meet.

**Input:** an array `asteroids`, from left to right. It has at least 2 numbers, and 0 never appears.

**Output:** an array of the asteroids that are left after all the collisions, in their order.

### Example 1

```diagram
title: asteroids = [5, 10, -5]
array asteroids: 5 →, 10 →, ← -5 | on: 1, 2
arrow: 10 and −5 meet. 10 is bigger, so −5 explodes.
array left: 5 →, 10 →
text: 5 and 10 fly in the same direction, so they never meet. The output is `[5, 10]`.
```

### Example 2

```diagram
title: asteroids = [10, 2, -5]
array asteroids: 10 →, 2 →, ← -5 | on: 1, 2
arrow: 2 and −5 meet. 5 is bigger, so 2 explodes.
array: 10 →, ← -5 | on: 0, 1
arrow: now 10 and −5 meet. 10 is bigger, so −5 explodes.
array left: 10 →
text: One asteroid can have **several** collisions. The output is `[10]`.
```

### Special inputs to keep in mind

- **Nobody meets:** `[-3, -1, 2, 6]`. The left ones fly left, the right ones fly right.
- **Same size:** `[8, -8]` gives an empty array.
- **One big asteroid destroys many:** `[1, 2, 3, -9]` gives `[-9]`.

## What you need to know first

### When do two neighbours meet?

There are only four cases. Look at the two arrows:

| Left one | Right one | Picture | Do they meet? |
| --- | --- | --- | --- |
| 4 | 9 | → → | no, same direction |
| −6 | −12 | ← ← | no, same direction |
| −6 | 4 | ← → | no, they move apart |
| 4 | −6 | → ← | **yes** |

> [!IMPORTANT]
> Two neighbours meet only if the **left** one is **positive** and the **right** one is **negative**.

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

In this problem, the answer is an array. So we'll use a list that can grow as our stack: a `vector` in C++, an `ArrayList` in Java and a list in Python. The **end** of the list is the top.

## 1. Brute force: one collision at a time

### The idea

Play it out, exactly as it happens:

1. Look for two neighbours that meet: positive, then negative.
2. Compare the sizes. Remove the smaller one, or both if they're equal.
3. Start again from the left. When no pair meets any more, stop.

### Why does it work?

Only neighbours can meet, because nobody can fly past another asteroid. The order in which we play the collisions doesn't change the result: a bigger asteroid beats a smaller one, no matter when they meet.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

vector<int> asteroidCollision(vector<int> asteroids) {
    int i = 0;
    while (i + 1 < (int)asteroids.size()) {
        int left = asteroids[i], right = asteroids[i + 1];
        if (left > 0 && right < 0) {                 // these two meet
            auto at = asteroids.begin() + i;         // the place of the left one
            if (left > -right) {
                asteroids.erase(at + 1);             // the right one explodes
            } else if (left < -right) {
                asteroids.erase(at);                 // the left one explodes
            } else {
                asteroids.erase(at, at + 2);         // both explode
            }
            i = 0;                                   // start again
        } else {
            i++;
        }
    }
    return asteroids;
}

int main() {
    for (int a : asteroidCollision({4, 9, -6, 3, -3, -12, 7})) {
        cout << a << " ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Main {
    static int[] asteroidCollision(int[] asteroids) {
        List<Integer> row = new ArrayList<>();
        for (int a : asteroids) row.add(a);

        int i = 0;
        while (i + 1 < row.size()) {
            int left = row.get(i), right = row.get(i + 1);
            if (left > 0 && right < 0) {                 // these two meet
                if (left >= -right) row.remove(i + 1);   // the right one explodes
                if (left <= -right) row.remove(i);       // the left one explodes
                i = 0;                                   // start again
            } else {
                i++;
            }
        }

        int[] answer = new int[row.size()];
        for (int k = 0; k < answer.length; k++) answer[k] = row.get(k);
        return answer;
    }

    public static void main(String[] args) {
        int[] asteroids = {4, 9, -6, 3, -3, -12, 7};
        System.out.println(Arrays.toString(asteroidCollision(asteroids)));
    }
}
--- Python
def asteroid_collision(asteroids):
    row = asteroids[:]               # a copy: don't change the input
    i = 0
    while i + 1 < len(row):
        left, right = row[i], row[i + 1]
        if left > 0 and right < 0:   # these two meet
            if left >= -right:
                del row[i + 1]       # the right one explodes
            if left <= -right:
                del row[i]           # the left one explodes
            i = 0                    # start again
        else:
            i += 1
    return row


print(asteroid_collision([4, 9, -6, 3, -3, -12, 7]))
```

It prints `-12 7`. (Java and Python put brackets and commas around it.)

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `i + 1 < size` | makes sure there's a right neighbour | – |
| `left > 0 && right < 0` | do these two meet? | the only case out of four |
| `-right` | the size of the right one | it's negative, so the minus makes it positive |
| the comparison of the sizes | decides who is removed | with equal sizes, both go |
| `i = 0` | starts again from the left | new neighbours may meet now |

In Java and Python, equal sizes make **both** conditions true. So both asteroids are removed, first the right one and then the left one.

### Dry run

```diagram
title: asteroids = [4, 9, -6, 3, -3, -12, 7]
step: 9 and −6 meet. −6 explodes.
array: 4 →, 9 →, ← -6, 3 →, ← -3, ← -12, 7 → | on: 1, 2
step: 3 and −3 meet. Same size: both explode.
array: 4 →, 9 →, 3 →, ← -3, ← -12, 7 → | on: 2, 3
step: 9 and −12 meet. 9 explodes.
array: 4 →, 9 →, ← -12, 7 → | on: 1, 2
step: 4 and −12 meet. 4 explodes.
array: 4 →, ← -12, 7 → | on: 0, 1
step: Nobody meets any more: ← →
array: ← -12, 7 → | hit: 0, 1
text: After every collision, the search starts again at index 0.
```

### Time and space

Let n be the number of asteroids.

**Time: O(n²).** Every collision removes at least one asteroid, so there are at most n collisions. Before each one, we may walk over the whole row, and removing from the middle moves the rest. That's up to n steps each time.

**Space: O(n)** for the copy of the row.

**The limitation:** after a collision, only the place where it happened has changed. But we start again at the very beginning.

## 2. Optimal: a stack of survivors

### The intuition

Let the asteroids arrive **one by one**, from left to right. Keep a stack of those that are still alive so far.

A new asteroid arrives on the right side:

- It flies to the **right** (→): nobody on its left can catch it. It's safe for now. **Push** it.
- It flies to the **left** (←): it flies towards the ones on the stack. Which one does it meet **first**? The nearest one, and that's the **top**.

```diagram
title: −12 arrives while 4 and 9 fly towards it
stack survivors: 4 →, 9 → | on: 1
text: −12 meets 9 first. 9 is smaller, so it explodes. Then −12 meets 4. If there were a bigger one, like 20, −12 would explode there and never reach the ones below.
```

The newest survivor is met first: last in, first out. That's a stack.

### The three results of a collision

`top` is the asteroid on top of the stack, and `size` is the size of the new one:

| Sizes | Who explodes? | What we do |
| --- | --- | --- |
| `top < size` | the top | pop it, and **go on**: the new one meets the next |
| `top == size` | both | pop it, and the new one is gone too |
| `top > size` | the new one | nothing changes on the stack |

### The steps

1. Start with an empty stack.
2. For every asteroid `a`:
   - Set `alive = true`.
   - While `a` is alive, the stack isn't empty, the top flies right **and** `a` flies left: let them collide, with the table above.
   - If `a` is still alive, push it.
3. The stack, from bottom to top, is the answer.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

vector<int> asteroidCollision(vector<int> asteroids) {
    vector<int> st;                      // survivors so far, the end is the top
    for (int a : asteroids) {
        bool alive = true;
        while (alive && !st.empty() && st.back() > 0 && a < 0) {   // → ←
            int top = st.back();
            int size = -a;
            if (top < size) {
                st.pop_back();           // the top explodes, a flies on
            } else if (top == size) {
                st.pop_back();           // both explode
                alive = false;
            } else {
                alive = false;           // only a explodes
            }
        }
        if (alive) st.push_back(a);
    }
    return st;
}

int main() {
    for (int a : asteroidCollision({4, 9, -6, 3, -3, -12, 7})) {
        cout << a << " ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Main {
    static int[] asteroidCollision(int[] asteroids) {
        List<Integer> st = new ArrayList<>();    // survivors so far, the end is the top
        for (int a : asteroids) {
            boolean alive = true;
            while (alive && !st.isEmpty() && st.get(st.size() - 1) > 0 && a < 0) {   // → ←
                int top = st.get(st.size() - 1);
                int size = -a;
                if (top < size) {
                    st.remove(st.size() - 1);    // the top explodes, a flies on
                } else if (top == size) {
                    st.remove(st.size() - 1);    // both explode
                    alive = false;
                } else {
                    alive = false;               // only a explodes
                }
            }
            if (alive) st.add(a);
        }

        int[] answer = new int[st.size()];       // copy the list into an array
        for (int i = 0; i < answer.length; i++) answer[i] = st.get(i);
        return answer;
    }

    public static void main(String[] args) {
        int[] asteroids = {4, 9, -6, 3, -3, -12, 7};
        System.out.println(Arrays.toString(asteroidCollision(asteroids)));
    }
}
--- Python
def asteroid_collision(asteroids):
    st = []                              # survivors so far, the end is the top
    for a in asteroids:
        alive = True
        while alive and st and st[-1] > 0 and a < 0:    # → ←
            top = st[-1]
            size = -a
            if top < size:
                st.pop()                 # the top explodes, a flies on
            elif top == size:
                st.pop()                 # both explode
                alive = False
            else:
                alive = False            # only a explodes
        if alive:
            st.append(a)
    return st


print(asteroid_collision([4, 9, -6, 3, -3, -12, 7]))
```

It prints `-12 7`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `alive = true` | `a` hasn't exploded yet | we couldn't know if it must be pushed |
| `alive` in the loop | stops when `a` has exploded | a destroyed asteroid would go on fighting |
| `!st.empty()` | is anybody there to meet? | the top of an empty stack would be read |
| `st.back() > 0 && a < 0` | the top flies →, and `a` flies ← | asteroids would collide that never meet |
| `size = -a` | `a` is negative, so this is its size | 9 would be compared with −6 |
| `while`, not `if` | `a` may destroy several | it would stop after the first one |
| `if (alive)` | pushes only a survivor | exploded asteroids would be in the answer |

### Dry run

```diagram
title: The survivors after each asteroid
step: 4 and 9 fly right. Push both.
stack 4: 4 → | on: 0
stack 9: 4 →, 9 → | on: 1
step: −6 meets 9. 9 is bigger, so −6 explodes. The stack doesn't change.
stack st: 4 →, 9 →
step: 3 flies right. Push it.
stack st: 4 →, 9 →, 3 → | on: 2
step: −3 meets 3. Same size: both are gone.
stack st: 4 →, 9 →
step: −12 meets 9 and destroys it. Then it meets 4 and destroys it.
stack before: 4 →, 9 →
stack 9 is gone: 4 →
stack 4 is gone:
step: Nobody is left for −12 to meet. It's alive, so push it.
stack st: ← -12 | on: 0
step: 7 flies right. Push it.
stack st: ← -12, 7 → | on: 1
text: From the bottom to the top: `[-12, 7]`.
```

Each collision in a table:

| `a` | Top | Comparison | Result | Stack after |
| --- | --- | --- | --- | --- |
| 4 | – | flies right | push | 4 |
| 9 | 4 | flies right | push | 4 9 |
| −6 | 9 | 9 > 6 | −6 explodes | 4 9 |
| 3 | 9 | flies right | push | 4 9 3 |
| −3 | 3 | 3 = 3 | both explode | 4 9 |
| −12 | 9 | 9 < 12 | 9 explodes | 4 |
| −12 | 4 | 4 < 12 | 4 explodes | empty |
| −12 | – | nobody to meet | push | −12 |
| 7 | −12 | flies right | push | −12 7 |

Line by line:

```trace
title: asteroids = [4, 9, -6, 3, -3, -12, 7]
lang: cpp
vector<int> st;
for (int a : asteroids) {
    bool alive = true;
    while (alive && !st.empty() && st.back() > 0 && a < 0) {
        int top = st.back();
        int size = -a;
        if (top < size) {
            st.pop_back();
        } else if (top == size) {
            st.pop_back();
            alive = false;
        } else {
            alive = false;
        }
    }
    if (alive) st.push_back(a);
}
return st;
===
1 | asteroids=[4,9,-6,3,-3,-12,7] st=[] | Nobody has arrived yet. The top will be on the right.
2 | i=0@asteroids a=4 | 4 arrives. It flies right.
3 | alive=true | It hasn't exploded.
4 | | The stack is empty, so there's no collision.
16 | st=[4] | Push it.
2 | i=1@asteroids a=9 | 9 arrives. It flies right.
4 | alive=true | a isn't negative, so there's no collision.
16 | st=[4,9] | Push it.
2 | i=2@asteroids a=-6 | −6 arrives. It flies left.
4 | alive=true | The top, 9, flies right and −6 flies left: they meet.
5 | top=9 | The nearest one is 9.
6 | size=6 | The size of −6 is 6.
13 | alive=false | 9 is bigger: −6 explodes.
16 | | It isn't alive, so it isn't pushed.
2 | i=3@asteroids a=3 -top -size | 3 arrives. It flies right.
4 | alive=true | No collision.
16 | st=[4,9,3] | Push it.
2 | i=4@asteroids a=-3 | −3 arrives. It flies left.
4 | alive=true | The top, 3, flies right: they meet.
5 | top=3 | The nearest one is 3.
6 | size=3 | The size of −3 is 3.
10 | st=[4,9] | The sizes are equal. 3 explodes …
11 | alive=false | … and so does −3.
16 | | Nothing is pushed.
2 | i=5@asteroids a=-12 -top -size | −12 arrives. It flies left.
4 | alive=true | The top, 9, flies right: they meet.
5 | top=9 | The nearest one is 9.
6 | size=12 | The size of −12 is 12.
8 | st=[4] | 9 is smaller: it explodes. −12 flies on.
4 | | The top is 4 now. It flies right: they meet too.
5 | top=4 | The nearest one is 4.
6 | size=12 | Still 12. A collision doesn't make an asteroid smaller.
8 | st=[] | 4 is smaller: it explodes.
4 | | The stack is empty: nobody is left to meet.
16 | st=[-12] | −12 is alive: push it.
2 | i=6@asteroids a=7 -top -size | 7 arrives. It flies right.
4 | alive=true | a isn't negative: no collision.
16 | st=[-12,7] | Push it.
18 | -i -a -alive | Return the survivors: −12 and 7.
```

### Why does it work?

After each asteroid, the stack holds exactly the survivors of the part we've seen, and none of them will meet each other any more. The stack always looks like this: first the ones flying left, then the ones flying right:

```diagram
title: What every stack looks like, drawn lying down
array st: ← -8, ← -3, 4 →, 9 → | off: 0, 1
text: The grey ones fly away to the left, and nobody can catch them. Only the ones flying right can still be hit, and always from the right end.
```

So a new asteroid that flies left can only meet the top. If the top flies left too, the loop stops, because everybody below also flies left.

### Time and space

**Time: O(n).** Count the pushes and pops. Every asteroid is pushed at most once and popped at most once. Each round of the `while` loop either pops one or ends the loop. So all the rounds together are at most about 2 × n.

**Space: O(n).** If nobody meets, all the asteroids are on the stack.

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| One collision at a time | O(n²) | O(n) | to explain the rules |
| **Stack of survivors** | **O(n)** | **O(n)** | **the expected answer** |

## Edge cases

### Nobody meets: [-3, -1, 2, 6]

```diagram
title: The left ones fly left, the right ones fly right
array asteroids: ← -3, ← -1, 2 →, 6 →
text: There's no → directly before a ←. All four are pushed, and the output is the same as the input.
```

### Everybody explodes: [8, -8]

8 is pushed. −8 has the same size, so 8 is popped and −8 isn't pushed. The output is an **empty** array.

### One destroys all: [1, 2, 3, -9]

```diagram
title: −9 meets one after the other
stack before: 1 →, 2 →, 3 →
stack 3 is gone: 1 →, 2 →
stack 2 is gone: 1 →
stack 1 is gone:
stack push -9: ← -9 | on: 0
```

### Two that fly left: [-2, -1, -5]

The top is negative, so the loop never runs. −5 is bigger than −1, but it can't catch it: they all have the same speed. The output is `[-2, -1, -5]`.

## Common mistakes

> [!MISTAKE]
> **Letting the wrong ones collide.** The case ← → looks like two different directions, but they move **apart**. Check `top > 0` and `a < 0`.

> [!MISTAKE]
> **Pushing `a` after it has exploded.** You need `alive`, or something similar, to remember how the loop ended.

> [!MISTAKE]
> **Forgetting the equal case.** With `[8, -8]`, both must go. If you only pop the 8, −8 would be pushed.

> [!MISTAKE]
> **Comparing with the sign.** 9 is always greater than −12. Compare the **sizes**: 9 and 12.

> [!MISTAKE]
> **Using `if` instead of `while`.** −12 destroys both 9 and 4. With `if`, the 4 would survive.

## In an interview

### How to recognise it

- Things arrive in order, and a new one can **remove earlier ones**.
- It always affects the **nearest** earlier one first.

### What to say

1. "Two neighbours only meet if the left one flies right and the right one flies left."
2. "I keep the survivors on a stack. A new one flying left meets the top first."
3. "Three cases: the top explodes and the new one goes on, both explode, or only the new one explodes."
4. "Every asteroid is pushed and popped at most once: O(n) time, O(n) space."

### Questions they may ask next

**"What if the winner gets smaller after a collision?"** Then replace the top by the rest, `top - size`, or let `a` go on with `size - top`. The stack works in the same way.

**"Can you do it without an extra stack?"** Yes. Use the front part of the input array as the stack, with a variable for its height. The survivors are never more than the asteroids already read, so nothing is overwritten too early.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Remove All Adjacent Duplicates In String | a new character can remove the top |
| Robot Collisions | the same idea, with positions and health |
| Valid Parentheses | pairs → ← disappear like ( ) |
| Daily Temperatures | one new element can pop many |

## Check yourself

```quiz
asteroids = [3, -7, 5]. What is left?
- [3, 5]
+ [-7, 5]
- [-7]
> −7 destroys 3 and flies left. 5 flies right. They move apart, so both are left.
```

```quiz
Which two neighbours meet?
- −4, 6
- 4, 6
+ 4, −6
- −4, −6
> Only → ← meets: the left one is positive, and the right one is negative.
```

```quiz
The stack is 6, 2 and the new asteroid is −2. What is the stack afterwards?
- 6, 2
+ 6
- 6, −2
> −2 meets 2. They have the same size, so both explode. −2 never reaches the 6.
```

```quiz
Why does the loop stop when the top is negative?
- Negative asteroids are always smaller
+ The top and everybody below it fly left, so the new one can't catch them
- The stack is empty then
> Survivors that fly left are always below the ones that fly right.
```

```quiz
What does alive = false tell us after the loop?
+ The new asteroid has exploded, so it must not be pushed
- The top has exploded
- The stack is empty
> It becomes false in two cases: both exploded, or only the new one did.
```
