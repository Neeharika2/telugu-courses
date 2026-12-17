## Understand the problem

A **histogram** is a bar chart. The bars stand next to each other without gaps, and every bar is **1 wide**. You get the heights of the bars.

Find the **biggest rectangle** that fits inside the bars, and return its **area**.

The rectangle stands on the floor and covers some neighbouring bars completely from side to side. It may never stick out above a bar.

**Input:** an array `heights` with at least one number. Every height is 0 or more.

**Output:** one number, the area (width × height) of the biggest rectangle.

### Example 1

```diagram
title: heights = [3, 1, 5, 6, 4, 2]
bars heights: 3, 1, 5, 6, 4, 2 | rect: 2-4x4
text: The best rectangle covers bars 2, 3 and 4. Its height is 4, because bar 4 is only 4 high. The area is 3 × 4 = **12**.
```

Why not higher? A rectangle of height 5 can't cover bar 4. It covers only bars 2 and 3:

```diagram
title: Height 5: only 2 wide
bars heights: 3, 1, 5, 6, 4, 2 | rect: 2-3x5
text: 2 × 5 = 10. That's less than 12.
```

### Example 2

```diagram
title: heights = [2, 2, 2]
bars heights: 2, 2, 2 | rect: 0-2x2
text: All the bars are equally high, so one rectangle covers them all: 3 × 2 = **6**.
```

### Special inputs to keep in mind

- **Only one bar:** the answer is its height.
- **A bar with height 0:** no rectangle can go across it.
- **The bars only rise**, like `[1, 2, 3]`: no bar is ever followed by a lower one.

## What you need to know first

### The lowest bar decides the height

A rectangle over several bars can only be as high as the **lowest** of them.

```diagram
title: A rectangle over bars 2 to 5
bars heights: 3, 1, 5, 6, 4, 2 | rect: 2-5x2 | on: 5
text: Bar 5 is the lowest, with height 2. So the area is 4 × 2 = 8.
```

> [!IMPORTANT]
> The biggest rectangle is always **exactly as high as one of its bars**. If it were lower than all of them, we could make it higher.

So we don't have to try every height. We ask one question for each bar:

> How **wide** can a rectangle get if **this bar** is its height?

Then we take the biggest of these n areas. All three approaches do that. They only differ in how fast they find the width.

### What stops a rectangle?

Start at a bar, and make the rectangle wider to the left and to the right. Higher bars, and bars of the same height, are no problem. The first **lower** bar stops it.

```diagram
title: Bar 4 is the height. How wide can it get?
bars heights: 3, 1, 5, 6, 4, 2 | on: 4 | rect: 2-4x4 | at: left=1 right=5
text: To the left: 6 and 5 are high enough, but bar 1 is lower. To the right: bar 5 is lower at once. So the rectangle fits **between** bars 1 and 5.
```

### The width between two bars

Call the stopping bars `left` and `right`. They don't belong to the rectangle themselves. So:

> width = right − left − 1

Here that's 5 − 1 − 1 = 3: the bars 2, 3 and 4.

If there's **no** lower bar on the left, we set left = **−1**, one place before the first bar. If there's none on the right, we set right = **n**, one place after the last bar. Then the formula still works. For bar 1 (height 1): 6 − (−1) − 1 = 6, so all six bars.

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

## 1. Brute force: walk left and right from every bar

### The idea

Take every bar as the height once. Walk to the left until a lower bar comes, and then to the right. Work out the area, and keep the biggest one.

### Why does it work?

The biggest rectangle is as high as one of its bars. When we start at that bar, we make it as wide as possible, so we find exactly this rectangle.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int largestRectangleArea(vector<int>& heights) {
    int n = heights.size();
    int best = 0;
    for (int i = 0; i < n; i++) {
        int left = i - 1;
        // go to the first lower bar
        while (left >= 0 && heights[left] >= heights[i]) left--;
        int right = i + 1;
        // the same on the right
        while (right < n && heights[right] >= heights[i]) right++;
        int width = right - left - 1;
        best = max(best, width * heights[i]);
    }
    return best;
}

int main() {
    vector<int> heights = {3, 1, 5, 6, 4, 2};
    cout << largestRectangleArea(heights) << "\n";
    return 0;
}
--- Java
public class Main {
    static int largestRectangleArea(int[] heights) {
        int n = heights.length;
        int best = 0;
        for (int i = 0; i < n; i++) {
            int left = i - 1;
            // go to the first lower bar
            while (left >= 0 && heights[left] >= heights[i]) left--;
            int right = i + 1;
            // the same on the right
            while (right < n && heights[right] >= heights[i]) right++;
            int width = right - left - 1;
            best = Math.max(best, width * heights[i]);
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(largestRectangleArea(new int[]{3, 1, 5, 6, 4, 2}));
    }
}
--- Python
def largest_rectangle_area(heights):
    n = len(heights)
    best = 0
    for i in range(n):
        left = i - 1
        # go to the first lower bar
        while left >= 0 and heights[left] >= heights[i]:
            left -= 1
        right = i + 1
        # the same on the right
        while right < n and heights[right] >= heights[i]:
            right += 1
        width = right - left - 1
        best = max(best, width * heights[i])
    return best


print(largest_rectangle_area([3, 1, 5, 6, 4, 2]))
```

It prints `12`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `left = i - 1` | start next to bar `i` | – |
| `left >= 0` | stop at the edge | otherwise we read outside of the array |
| `heights[left] >= heights[i]` | this bar is high enough: go on | an equal bar doesn't stop the rectangle |
| `right - left - 1` | the width between the two stops | the stops don't belong to the rectangle |
| `max(best, …)` | keeps the biggest area | – |

### Dry run: heights = [3, 1, 5, 6, 4, 2]

| `i` | Height | `left` | `right` | Width | Area | `best` |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 3 | −1 | 1 | 1 | 3 | 3 |
| 1 | 1 | −1 | 6 | 6 | 6 | 6 |
| 2 | 5 | 1 | 4 | 2 | 10 | 10 |
| 3 | 6 | 2 | 4 | 1 | 6 | 10 |
| 4 | 4 | 1 | 5 | 3 | **12** | **12** |
| 5 | 2 | 1 | 6 | 4 | 8 | 12 |

Here are all six rectangles:

```diagram
title: The widest rectangle for every bar
step: Bar 0: height 3, bar 1 stops it
bars: 3, 1, 5, 6, 4, 2 | on: 0 | rect: 0-0x3
step: Bar 1: height 1, nothing stops it
bars: 3, 1, 5, 6, 4, 2 | on: 1 | rect: 0-5x1
step: Bar 2: height 5, stopped by bars 1 and 4
bars: 3, 1, 5, 6, 4, 2 | on: 2 | rect: 2-3x5
step: Bar 3: height 6, stopped by bars 2 and 4
bars: 3, 1, 5, 6, 4, 2 | on: 3 | rect: 3-3x6
step: Bar 4: height 4, stopped by bars 1 and 5. This is the biggest one.
bars: 3, 1, 5, 6, 4, 2 | hit: 4 | rect: 2-4x4
step: Bar 5: height 2, stopped by bar 1 and the right edge
bars: 3, 1, 5, 6, 4, 2 | on: 5 | rect: 2-5x2
```

### Time and space

**Time: O(n²).** For every bar, we may walk over all the others. If all the bars are equally high, that's n × n steps. For 100,000 bars, that's 10 billion.

**Space: O(1).** Only a few variables.

**The limitation:** we look for the next lower bar again and again. But "the next lower value" is exactly what a **monotonic stack** finds in one pass.

## 2. Better: find all the stops first

### The intuition

For every bar, we need the nearest lower bar on the left and on the right. In Daily Temperatures, we looked for the next **warmer** day with a stack. Here we look for the nearest **lower** bar. It works the same way.

Go from left to right, and keep the bars that could still stop somebody later. When a new bar comes, all the bars before it that are **as high or higher** become useless. The new bar is lower or equal, and nearer. So pop them.

```diagram
title: Bar 4 arrives (height 4). The stack holds bar numbers.
bars: 3, 1, 5, 6, 4, 2 | on: 4 | off: 0, 5
stack before: 1, 2, 3
stack pop 3: 1, 2
stack pop 2: 1 | hit: 0
text: Bars 3 and 2 (heights 6 and 5) are popped, because a later bar will be stopped by bar 4 first. Then bar 1 is on top. It's lower than 4, so it's the left stop of bar 4.
```

Then do the same from right to left for the right stops.

### The steps

1. Go from left to right. For every bar `i`:
   - Pop while the bar on top is as high as bar `i` or higher.
   - The top is now the left stop. If the stack is empty, it's −1.
   - Push `i`.
2. Empty the stack. Do the same from right to left. With an empty stack, the right stop is `n`.
3. For every bar, work out width × height. Keep the biggest.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <stack>
#include <vector>
using namespace std;

int largestRectangleArea(vector<int>& heights) {
    int n = heights.size();
    vector<int> left(n), right(n);       // the nearest lower bars
    stack<int> st;                       // bar numbers

    for (int i = 0; i < n; i++) {
        while (!st.empty() && heights[st.top()] >= heights[i]) st.pop();
        left[i] = st.empty() ? -1 : st.top();
        st.push(i);
    }

    st = stack<int>();                   // start again with an empty stack
    for (int i = n - 1; i >= 0; i--) {
        while (!st.empty() && heights[st.top()] >= heights[i]) st.pop();
        right[i] = st.empty() ? n : st.top();
        st.push(i);
    }

    int best = 0;
    for (int i = 0; i < n; i++) {
        int width = right[i] - left[i] - 1;
        best = max(best, width * heights[i]);
    }
    return best;
}

int main() {
    vector<int> heights = {3, 1, 5, 6, 4, 2};
    cout << largestRectangleArea(heights) << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Deque;

public class Main {
    static int largestRectangleArea(int[] heights) {
        int n = heights.length;
        int[] left = new int[n];             // the nearest lower bars
        int[] right = new int[n];
        Deque<Integer> st = new ArrayDeque<>();    // bar numbers

        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && heights[st.peek()] >= heights[i]) st.pop();
            left[i] = st.isEmpty() ? -1 : st.peek();
            st.push(i);
        }

        st.clear();                          // start again with an empty stack
        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && heights[st.peek()] >= heights[i]) st.pop();
            right[i] = st.isEmpty() ? n : st.peek();
            st.push(i);
        }

        int best = 0;
        for (int i = 0; i < n; i++) {
            int width = right[i] - left[i] - 1;
            best = Math.max(best, width * heights[i]);
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(largestRectangleArea(new int[]{3, 1, 5, 6, 4, 2}));
    }
}
--- Python
def largest_rectangle_area(heights):
    n = len(heights)
    left = [-1] * n                      # the nearest lower bars
    right = [n] * n
    st = []                              # bar numbers

    for i in range(n):
        while st and heights[st[-1]] >= heights[i]:
            st.pop()
        if st:
            left[i] = st[-1]
        st.append(i)

    st = []                              # start again with an empty stack
    for i in range(n - 1, -1, -1):
        while st and heights[st[-1]] >= heights[i]:
            st.pop()
        if st:
            right[i] = st[-1]
        st.append(i)

    best = 0
    for i in range(n):
        width = right[i] - left[i] - 1
        best = max(best, width * heights[i])
    return best


print(largest_rectangle_area([3, 1, 5, 6, 4, 2]))
```

It prints `12`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `left`, `right` | the two stops of every bar | – |
| `st` holds bar numbers | not heights | we need the places for the width |
| `>=` when popping | removes equal bars as well | an equal bar doesn't stop the rectangle |
| `-1` and `n` | stops outside of the array | then the width formula always works |
| the empty stack in the middle | forgets the first pass | old bars would give wrong right stops |

`a ? b : c` means: if `a` is true, take `b`, otherwise `c`.

### Dry run: heights = [3, 1, 5, 6, 4, 2]

From left to right. The top of the stack is on the right:

| `i` | Height | Popped | `left[i]` | Stack after |
| --- | --- | --- | --- | --- |
| 0 | 3 | – | −1 | 0 |
| 1 | 1 | 0 | −1 | 1 |
| 2 | 5 | – | 1 | 1, 2 |
| 3 | 6 | – | 2 | 1, 2, 3 |
| 4 | 4 | 3, 2 | 1 | 1, 4 |
| 5 | 2 | 4 | 1 | 1, 5 |

From right to left, with a new stack:

| `i` | Height | Popped | `right[i]` | Stack after |
| --- | --- | --- | --- | --- |
| 5 | 2 | – | 6 | 5 |
| 4 | 4 | – | 5 | 5, 4 |
| 3 | 6 | – | 4 | 5, 4, 3 |
| 2 | 5 | 3 | 4 | 5, 4, 2 |
| 1 | 1 | 2, 4, 5 | 6 | 1 |
| 0 | 3 | – | 1 | 1, 0 |

```diagram
title: The results
array heights: 3, 1, 5, 6, 4, 2
array left: -1, -1, 1, 2, 1, 1
array right: 1, 6, 4, 4, 5, 6
array area: 3, 6, 10, 6, 12, 8 | hit: 4
text: These are the same stops as in the brute force. For bar 4: (5 − 1 − 1) × 4 = 12.
```

### Time and space

**Time: O(n).** In each pass, every bar is pushed once and popped at most once. Then there's one loop for the areas.

**Space: O(n)** for the two arrays and the stack.

**The limitation:** it's already fast. But it needs three loops and two extra arrays. One pass is enough, because a bar meets **both** of its stops at the moment when it's popped.

## 3. Optimal: one pass with a stack

### The intuition

Go from left to right with a stack of bars that get higher and higher from the bottom to the top. Each of them is still **open**: its rectangle may still grow to the right.

Now a **lower** bar `i` arrives. Look at the bar on top:

- Its **right stop** is `i`. That's the first lower bar after it.
- Its **left stop** is the bar directly **below it** on the stack.

So we know both stops, and we can work out the area at once.

```diagram
title: Bar 4 (height 4) arrives, and bar 2 (height 5) is popped
bars heights: 3, 1, 5, 6, 4, 2 | on: 2 | rect: 2-3x5 | at: left=1 i=4
stack before: 1, 2
stack after: 1 | hit: 0
vars: height = 5, left = 1, width = 2, area = 10
text: Bar 3 was popped just before. Bar 2's right stop is bar 4, and its left stop is bar 1, the new top. The width is 4 − 1 − 1 = 2.
```

### Why is the left stop directly below?

What about the bars between bar 1 and bar 2, or between bar 2 and bar 4? They aren't on the stack any more. A bar only leaves the stack when a **lower** one comes. So the bars that are missing between two neighbours on the stack were higher than the upper one of the two. They can't stop its rectangle.

### What about the bars that are left at the end?

They never met a lower bar on the right. So we add one more bar in our mind: **a bar with height 0 at position n**. It's lower than every real bar with a height above 0, so it pops all of them. Their right stop is n. Such a helper value is called a **sentinel**.

### The steps

1. Start with an empty stack and `best = 0`.
2. For every `i` from 0 to **n**:
   - `cur` is the height of bar `i`, or 0 if `i` is n.
   - While the bar on top is **higher** than `cur`: pop it. Its left stop is the new top, or −1. Work out the area, and keep the biggest.
   - Push `i`.
3. Return `best`.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <stack>
#include <vector>
using namespace std;

int largestRectangleArea(vector<int>& heights) {
    int n = heights.size();
    int best = 0;
    stack<int> st;                              // open bars, higher and higher
    for (int i = 0; i <= n; i++) {
        int cur = (i == n) ? 0 : heights[i];    // a bar of height 0 at the end
        while (!st.empty() && heights[st.top()] > cur) {
            int height = heights[st.top()];     // this bar is finished now
            st.pop();
            int left = st.empty() ? -1 : st.top();
            int width = i - left - 1;           // i is the right stop
            best = max(best, width * height);
        }
        st.push(i);
    }
    return best;
}

int main() {
    vector<int> heights = {3, 1, 5, 6, 4, 2};
    cout << largestRectangleArea(heights) << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Deque;

public class Main {
    static int largestRectangleArea(int[] heights) {
        int n = heights.length;
        int best = 0;
        Deque<Integer> st = new ArrayDeque<>();     // open bars, higher and higher
        for (int i = 0; i <= n; i++) {
            int cur = (i == n) ? 0 : heights[i];    // a bar of height 0 at the end
            while (!st.isEmpty() && heights[st.peek()] > cur) {
                int height = heights[st.pop()];     // this bar is finished now
                int left = st.isEmpty() ? -1 : st.peek();
                int width = i - left - 1;           // i is the right stop
                best = Math.max(best, width * height);
            }
            st.push(i);
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(largestRectangleArea(new int[]{3, 1, 5, 6, 4, 2}));
    }
}
--- Python
def largest_rectangle_area(heights):
    n = len(heights)
    best = 0
    st = []                                  # open bars, higher and higher
    for i in range(n + 1):
        cur = 0 if i == n else heights[i]    # a bar of height 0 at the end
        while st and heights[st[-1]] > cur:
            height = heights[st.pop()]       # this bar is finished now
            left = st[-1] if st else -1
            width = i - left - 1             # i is the right stop
            best = max(best, width * height)
        st.append(i)
    return best


print(largest_rectangle_area([3, 1, 5, 6, 4, 2]))
```

It prints `12`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `i <= n` | one extra round after the last bar | the bars that are left would never be counted |
| `cur` | the height, or 0 in the extra round | `heights[n]` is outside of the array |
| `heights[st.top()] > cur` | the top bar has met its right stop | – |
| `height`, then `pop` | remember the height, take the bar off | the bar below couldn't be seen |
| `left` | the new top, or −1 | the width would be wrong |
| `i - left - 1` | the width between the stops | – |
| `st.push(i)` | bar `i` is open now | – |

### Dry run: heights = [3, 1, 5, 6, 4, 2]

The stacks hold bar **numbers**, not heights.

```diagram
title: Every round, with the rectangles that are finished in it
step: i = 0, height 3: the stack is empty. Push 0.
bars: 3, 1, 5, 6, 4, 2 | on: 0 | at: i=0
stack st: 0 | on: 0
vars: best = 0
step: i = 1, height 1: bar 0 is higher. Pop it: 1 wide, 3 high.
bars: 3, 1, 5, 6, 4, 2 | at: i=1 | rect: 0-0x3
stack st: 1 | on: 0
vars: area = 3, best = 3
step: i = 2, height 5: bar 1 isn't higher. Push 2.
bars: 3, 1, 5, 6, 4, 2 | on: 2 | at: i=2
stack st: 1, 2 | on: 1
vars: best = 3
step: i = 3, height 6: bar 2 isn't higher. Push 3.
bars: 3, 1, 5, 6, 4, 2 | on: 3 | at: i=3
stack st: 1, 2, 3 | on: 2
vars: best = 3
step: i = 4, height 4: bar 3 is higher. Pop it: 1 wide, 6 high.
bars: 3, 1, 5, 6, 4, 2 | at: left=2 i=4 | rect: 3-3x6
stack st: 1, 2
vars: area = 6, best = 6
step: Still i = 4: bar 2 is higher, too. Pop it: 2 wide, 5 high. Push 4.
bars: 3, 1, 5, 6, 4, 2 | at: left=1 i=4 | rect: 2-3x5
stack st: 1, 4 | on: 1
vars: area = 10, best = 10
step: i = 5, height 2: bar 4 is higher. Pop it: 3 wide, 4 high. Push 5.
bars: 3, 1, 5, 6, 4, 2 | at: left=1 i=5 | rect: 2-4x4
stack st: 1, 5 | on: 1
vars: area = 12, best = 12 | hit: 1
step: i = 6, the extra round with height 0: pop bar 5: 4 wide, 2 high.
bars: 3, 1, 5, 6, 4, 2 | at: left=1 i=6 | rect: 2-5x2
stack st: 1
vars: area = 8, best = 12
step: Still i = 6: pop bar 1. The stack is empty, so left = −1: 6 wide, 1 high.
bars: 3, 1, 5, 6, 4, 2 | at: i=6 | rect: 0-5x1
stack st:
vars: area = 6, best = 12 | hit: 1
text: Every bar was popped once, so all six rectangles from the brute force were checked. Return **12**.
```

Look at bar 4 again. Its rectangle goes **back** over bars 3 and 2, which were popped before. That's why the width comes from the stack, and not from where bar 4 stands.

Line by line:

```trace
title: heights = [3, 1, 5, 6, 4, 2]
lang: cpp
int best = 0;
stack<int> st;
for (int i = 0; i <= n; i++) {
    int cur = (i == n) ? 0 : heights[i];
    while (!st.empty() && heights[st.top()] > cur) {
        int height = heights[st.top()];
        st.pop();
        int left = st.empty() ? -1 : st.top();
        int width = i - left - 1;
        best = max(best, width * height);
    }
    st.push(i);
}
return best;
===
1 | heights=[3,1,5,6,4,2] n=6 best=0 | No rectangle yet.
2 | st=[] | No open bars.
3 | i=0@heights | Bar 0.
4 | cur=3 | Its height is 3.
5 | | The stack is empty.
12 | st=[0] | Bar 0 is open.
3 | i=1@heights | Bar 1.
4 | cur=1 | Its height is 1.
5 | | Bar 0 has height 3. That's more than 1.
6 | height=3 | Bar 0 is finished.
7 | st=[] | Take it off.
8 | left=-1 | Nothing is below it: no lower bar on the left.
9 | width=1 | 1 − (−1) − 1 = 1.
10 | best=3 | 1 × 3 = 3.
5 | -height -left -width | The stack is empty: stop.
12 | st=[1] | Bar 1 is open.
3 | i=2@heights | Bar 2.
4 | cur=5 | Its height is 5.
5 | | Bar 1 has height 1. It isn't higher.
12 | st=[1,2] | Bar 2 is open.
3 | i=3@heights | Bar 3.
4 | cur=6 | Its height is 6.
5 | | Bar 2 has height 5. It isn't higher.
12 | st=[1,2,3] | Three open bars, with heights 1, 5 and 6.
3 | i=4@heights | Bar 4.
4 | cur=4 | Its height is 4.
5 | | Bar 3 has height 6. That's more than 4.
6 | height=6 | Bar 3 is finished.
7 | st=[1,2] | Take it off.
8 | left=2 | Bar 2 is directly below.
9 | width=1 | 4 − 2 − 1 = 1.
10 | best=6 | 1 × 6 = 6.
5 | -height -left -width | Bar 2 has height 5. That's more than 4, too.
6 | height=5 | Bar 2 is finished.
7 | st=[1] | Take it off.
8 | left=1 | Bar 1 is directly below.
9 | width=2 | 4 − 1 − 1 = 2.
10 | best=10 | 2 × 5 = 10.
5 | -height -left -width | Bar 1 has height 1. It isn't higher: stop.
12 | st=[1,4] | Bar 4 is open.
3 | i=5@heights | Bar 5.
4 | cur=2 | Its height is 2.
5 | | Bar 4 has height 4. That's more than 2.
6 | height=4 | Bar 4 is finished.
7 | st=[1] | Take it off.
8 | left=1 | Bar 1 is directly below. Bars 2 and 3 were popped before.
9 | width=3 | 5 − 1 − 1 = 3: the bars 2, 3 and 4.
10 | best=12 | 3 × 4 = 12. A new best.
5 | -height -left -width | Bar 1 isn't higher: stop.
12 | st=[1,5] | Bar 5 is open.
3 | i=6 | The extra round.
4 | cur=0 | After the last bar, we use height 0.
5 | | Bar 5 has height 2. That's more than 0.
6 | height=2 | Bar 5 is finished.
7 | st=[1] | Take it off.
8 | left=1 | Bar 1 is directly below.
9 | width=4 | 6 − 1 − 1 = 4.
10 | | 4 × 2 = 8. That's not more than 12.
5 | -height -left -width | Bar 1 has height 1. That's more than 0.
6 | height=1 | Bar 1 is finished.
7 | st=[] | Take it off.
8 | left=-1 | Nothing is below it.
9 | width=6 | 6 − (−1) − 1 = 6.
10 | | 6 × 1 = 6. That's not more than 12.
5 | -height -left -width | The stack is empty: stop.
12 | st=[6] | It isn't needed any more.
14 | -i -cur | Return 12.
```

### Time and space

**Time: O(n).** It looks like a loop inside a loop. But every bar is pushed once and popped at most once. So the inner loop runs at most n times **in total**.

**Space: O(n).** If the bars only rise, they are all on the stack at the same time.

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Walk left and right from every bar | O(n²) | O(1) | to explain the problem |
| Find all the stops first | O(n) | O(n) | easier to get right |
| **One pass with a stack** | **O(n)** | **O(n)** | **the expected answer** |

## Edge cases

### The bars only rise: [1, 2, 3]

```diagram
title: Everything is popped in the extra round
bars heights: 1, 2, 3 | rect: 1-2x2 | at: i=3
stack st: 0, 1, 2
vars: i = 3, cur = 0
text: No bar is popped before. In the extra round, we get 1 × 3 = 3, then 2 × 2 = 4, and then 3 × 1 = 3. The answer is **4**. Without the extra round, it would be 0.
```

### Two bars of the same height: [2, 2]

Bar 0 isn't **higher** than bar 1, so both stay on the stack. In the extra round:

| Popped | `left` | Width | Area |
| --- | --- | --- | --- |
| bar 1 | 0 | 2 − 0 − 1 = 1 | 2 |
| bar 0 | −1 | 2 − (−1) − 1 = 2 | **4** |

For bar 1, the area is too small, because bar 0 doesn't really stop it. But that does no harm. Bar 0 has the same height, and it finds the full width.

### A bar with height 0: [3, 0, 2]

```diagram
title: Nothing can go across bar 1
bars heights: 3, 0, 2 | rect: 0-0x3
text: The 0 pops bar 0, with area 3. Later, bar 2 gives 1 × 2 = 2. The answer is **3**.
```

## Common mistakes

> [!MISTAKE]
> **Putting heights on the stack.** Then you don't know where the bars are, and can't work out the width. Push the bar **numbers**.

> [!MISTAKE]
> **Taking `i - (number of the popped bar)` as the width.** For bar 4, that's 5 − 4 = 1. But its rectangle also covers bars 2 and 3. Use the new top: `i - left - 1`.

> [!MISTAKE]
> **Forgetting the bars that are left at the end.** For `[1, 2, 3]` you would return 0. Use the extra round with height 0.

> [!MISTAKE]
> **Reading `left` before the pop.** Then the top is still the bar itself, and the width is too small.

## In an interview

### How to recognise it

- For every element, you need the **nearest smaller** (or bigger) one on both sides.
- A value counts for a whole range, as long as nothing lower comes.

### What to say

1. "The best rectangle is as high as one of its bars. So I look for the widest rectangle for every bar."
2. "It's stopped by the nearest lower bar on the left and on the right."
3. "I keep the open bars on a stack, from low to high. When a lower bar comes, it's the right stop of the top bar. The bar below is the left stop."
4. "A bar of height 0 at the end finishes all the bars that are left."

### Questions they may ask next

**"Can you find the biggest rectangle of 1s in a grid of 0s and 1s?"** Yes. Go through the grid row by row. For each column, count how many 1s stand directly above each other up to this row. That's a histogram, so use this function for every row. With r rows and c columns, it takes O(r × c) time.

**"Why is it O(n) with two loops?"** Because every bar is pushed once and popped at most once.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Maximal Rectangle | this problem for every row of a grid |
| Trapping Rain Water | also needs a bar on both sides, but higher ones |
| Sum of Subarray Minimums | the same two stops for every element |
| Daily Temperatures | one stop on the right, with a monotonic stack |

## Check yourself

```quiz
What is the biggest area for [4, 2, 3]?
- 4
+ 6
- 9
> Height 2 fits across all three bars: 3 × 2 = 6. Bar 0 alone gives 4.
```

```quiz
A bar is popped. What is its right stop?
+ The current position i
- The bar below it on the stack
- The last bar
> Bar i is the first lower bar after it. That's why it's popped now.
```

```quiz
A bar is popped at i = 7, and the new top is 3. How wide is the rectangle?
- 2
+ 3
- 4
> 7 − 3 − 1 = 3: the bars 4, 5 and 6.
```

```quiz
Why does the loop go up to n, and not only to n - 1?
- To find the last bar's neighbour
+ To pop the bars that never met a lower bar
- To make room on the stack
> In the extra round, the height is 0. So every bar that's still open is finished, with n as its right stop.
```

```quiz
The stack holds bars with the heights 1, 4, 6. A bar with height 3 arrives. Which heights are popped?
- Only 6
+ 6 and 4
- 6, 4 and 1
> Both are higher than 3. The 1 isn't, so it stays.
```
