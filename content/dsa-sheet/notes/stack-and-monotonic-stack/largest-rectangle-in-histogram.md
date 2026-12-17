## The problem

You are given `heights`, the heights of bars in a histogram, each bar **one unit wide**. Find the area of the **largest rectangle** that fits inside the histogram.

> [!EXAMPLE]
> **Input:** heights = [2, 1, 5, 6, 2, 3]
>
> **Output:** 10
>
> The bars at indexes 2 and 3 have heights 5 and 6. Taking height 5 across those two bars gives `5 × 2 = 10`.

## 1. Brute force: grow a rectangle from every bar

**Idea.** For each bar i, pretend it is the **limiting height** of the rectangle. The rectangle can extend left and right as long as the bars are at least `heights[i]` tall.

1. Start `left = i`, `right = i`.
2. Move `left` left while `heights[left - 1] >= heights[i]`.
3. Move `right` right while `heights[right + 1] >= heights[i]`.
4. The area is `heights[i] * (right - left + 1)`. Keep the best.

**On the example:** bar 2 (height 5) extends to bar 3 (height 6), stops at bar 1 and bar 4. Width 2, area **10**.

```code
--- C++
int largestRectangleArea(vector<int>& heights) {
    int n = heights.size(), best = 0;
    for (int i = 0; i < n; i++) {
        int left = i, right = i;
        while (left > 0 && heights[left - 1] >= heights[i]) left--;
        while (right + 1 < n && heights[right + 1] >= heights[i]) right++;
        best = max(best, heights[i] * (right - left + 1));
    }
    return best;
}
--- Java
static int largestRectangleArea(int[] heights) {
    int n = heights.length, best = 0;
    for (int i = 0; i < n; i++) {
        int left = i, right = i;
        while (left > 0 && heights[left - 1] >= heights[i]) left--;
        while (right + 1 < n && heights[right + 1] >= heights[i]) right++;
        best = Math.max(best, heights[i] * (right - left + 1));
    }
    return best;
}
--- Python
def largest_rectangle_area(heights: list[int]) -> int:
    n = len(heights)
    best = 0
    for i in range(n):
        left = right = i
        while left > 0 and heights[left - 1] >= heights[i]:
            left -= 1
        while right + 1 < n and heights[right + 1] >= heights[i]:
            right += 1
        best = max(best, heights[i] * (right - left + 1))
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | With equal bars, every bar scans the whole array. |
| Space | **O(1)** | Only a few integers. |

**What slows it down:** the same bars are scanned for many different `i`. Finding the nearest smaller bar on each side can be done once with a stack.

## 2. Better: find both boundaries with two monotonic passes

**Idea.** For each bar i, the rectangle can stretch from **one past the nearest smaller bar on the left** to **one before the nearest smaller bar on the right**. Find both boundaries for every bar in O(n) with two passes of a monotonic stack.

1. Left to right: keep a stack with increasing heights. Pop everything `>= heights[i]`; the top (if any) is the nearest smaller bar. `left[i] = top + 1`.
2. Right to left: the same thing gives `right[i] = top - 1`.
3. For every i, area = `heights[i] * (right[i] - left[i] + 1)`.

```code
--- C++
int largestRectangleArea(vector<int>& heights) {
    int n = heights.size();
    vector<int> left(n), right(n);
    stack<int> st;

    for (int i = 0; i < n; i++) {
        while (!st.empty() && heights[st.top()] >= heights[i]) st.pop();
        left[i] = st.empty() ? 0 : st.top() + 1;
        st.push(i);
    }
    while (!st.empty()) st.pop();
    for (int i = n - 1; i >= 0; i--) {
        while (!st.empty() && heights[st.top()] >= heights[i]) st.pop();
        right[i] = st.empty() ? n - 1 : st.top() - 1;
        st.push(i);
    }

    int best = 0;
    for (int i = 0; i < n; i++)
        best = max(best, heights[i] * (right[i] - left[i] + 1));
    return best;
}
--- Java
static int largestRectangleArea(int[] heights) {
    int n = heights.length;
    int[] left = new int[n], right = new int[n];
    Deque<Integer> st = new ArrayDeque<>();

    for (int i = 0; i < n; i++) {
        while (!st.isEmpty() && heights[st.peek()] >= heights[i]) st.pop();
        left[i] = st.isEmpty() ? 0 : st.peek() + 1;
        st.push(i);
    }
    st.clear();
    for (int i = n - 1; i >= 0; i--) {
        while (!st.isEmpty() && heights[st.peek()] >= heights[i]) st.pop();
        right[i] = st.isEmpty() ? n - 1 : st.peek() - 1;
        st.push(i);
    }

    int best = 0;
    for (int i = 0; i < n; i++)
        best = Math.max(best, heights[i] * (right[i] - left[i] + 1));
    return best;
}
--- Python
def largest_rectangle_area(heights: list[int]) -> int:
    n = len(heights)
    left = [0] * n
    right = [0] * n
    st = []

    for i in range(n):
        while st and heights[st[-1]] >= heights[i]:
            st.pop()
        left[i] = st[-1] + 1 if st else 0
        st.append(i)
    st.clear()
    for i in range(n - 1, -1, -1):
        while st and heights[st[-1]] >= heights[i]:
            st.pop()
        right[i] = st[-1] - 1 if st else n - 1
        st.append(i)

    return max(heights[i] * (right[i] - left[i] + 1) for i in range(n))
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Two passes, each index pushed and popped once. |
| Space | **O(n)** | The two boundary arrays and the stack. |

## 3. Optimal: one pass with a monotonic stack

**Idea.** A bar's rectangle is finished the moment we meet a **shorter** bar. Keep the indexes of bars in increasing height on a stack. When the current bar is shorter than the top, pop the top bar: the new top is the first smaller bar on its left, and the current bar is the first smaller bar on its right.

1. Walk i from 0 to n (include a **sentinel** bar of height 0 at i = n).
2. While the stack top is taller than the current height:
   - pop the top index; its height is the rectangle's height
   - the new stack top (or 0) gives the left edge: `left = st.top() + 1`
   - the right edge is one before i, so width = `i - left`
   - update `best`
3. Push i.

### Dry run

```trace
title: heights = [2, 1, 5, 6, 2, 3]
lang: cpp
int n = heights.size(), best = 0;
stack<int> st;
for (int i = 0; i <= n; i++) {
    int cur = (i == n ? 0 : heights[i]);
    while (!st.empty() && heights[st.top()] > cur) {
        int height = heights[st.top()];
        st.pop();
        int left = st.empty() ? 0 : st.top() + 1;
        best = max(best, height * (i - left));
    }
    st.push(i);
}
return best;
===
1 | heights=[2,1,5,6,2,3] best=0 | No rectangle chosen yet.
2 | st=[] | The stack holds indexes with increasing heights.
3 | i=0@heights | Bar 0 has height 2.
4 | cur=2 |
5 | | Stack is empty.
11 | st=[0] |
3 | i=1@heights | Bar 1 has height 1, shorter than 2.
4 | cur=1 |
5 | | heights[0] = 2 > 1: pop index 0.
6 | height=2 |
7 | st=[] |
8 | left=0 | Nothing on the stack: the rectangle starts at 0.
9 | best=2 | 2 × (1 − 0) = 2.
11 | st=[1] | Push index 1.
3 | i=2@heights | Bar 2 has height 5.
4 | cur=5 |
5 | | Top height 1 > 5? No.
11 | st=[1,2] |
3 | i=3@heights | Bar 3 has height 6.
4 | cur=6 |
5 | | Top height 5 > 6? No.
11 | st=[1,2,3] |
3 | i=4@heights | Bar 4 has height 2.
4 | cur=2 |
5 | | Top height 6 > 2: pop index 3.
6 | height=6 |
7 | st=[1,2] |
8 | left=3 | New top is 2, so this rectangle starts at 3.
9 | best=6 | 6 × (4 − 3) = 6.
5 | | Top height 5 > 2: pop index 2.
6 | height=5 |
7 | st=[1] |
8 | left=2 | New top is 1, so this rectangle starts at 2.
9 | best=10 | 5 × (4 − 2) = 10: the best so far.
5 | | Top height 1 > 2? No.
11 | st=[1,4] |
3 | i=5@heights | Bar 5 has height 3.
4 | cur=3 |
5 | | Top height 2 > 3? No.
11 | st=[1,4,5] |
3 | i=6 | End of the array: the sentinel height is 0.
4 | cur=0 |
5 | | Top height 3 > 0: pop index 5.
6 | height=3 |
7 | st=[1,4] |
8 | left=5 |
9 | best=10 | 3 × (6 − 5) = 3.
5 | | Top height 2 > 0: pop index 4.
6 | height=2 |
7 | st=[1] |
8 | left=2 | The 2-high rectangle starts after index 1.
9 | best=10 | 2 × (6 − 2) = 8.
5 | | Top height 1 > 0: pop index 1.
6 | height=1 |
7 | st=[] |
8 | left=0 |
9 | best=10 | 1 × (6 − 0) = 6.
11 | st=[6] | Push the sentinel index.
3 | | Loop ends.
13 | | Return 10.
```

```code
--- C++
int largestRectangleArea(vector<int>& heights) {
    int n = heights.size(), best = 0;
    stack<int> st;
    for (int i = 0; i <= n; i++) {
        int cur = (i == n ? 0 : heights[i]);
        while (!st.empty() && heights[st.top()] > cur) {
            int height = heights[st.top()];
            st.pop();
            int left = st.empty() ? 0 : st.top() + 1;
            best = max(best, height * (i - left));
        }
        st.push(i);
    }
    return best;
}
--- Java
static int largestRectangleArea(int[] heights) {
    int n = heights.length, best = 0;
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i <= n; i++) {
        int cur = (i == n ? 0 : heights[i]);
        while (!st.isEmpty() && heights[st.peek()] > cur) {
            int height = heights[st.pop()];
            int left = st.isEmpty() ? 0 : st.peek() + 1;
            best = Math.max(best, height * (i - left));
        }
        st.push(i);
    }
    return best;
}
--- Python
def largest_rectangle_area(heights: list[int]) -> int:
    n = len(heights)
    best = 0
    st = []
    for i in range(n + 1):
        cur = 0 if i == n else heights[i]
        while st and heights[st[-1]] > cur:
            height = heights[st.pop()]
            left = st[-1] + 1 if st else 0
            best = max(best, height * (i - left))
        st.append(i)
    return best
```

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Grow from every bar | O(n²) | O(1) | To understand what the rectangle is. |
| Two passes for left/right boundaries | O(n) | O(n) | Clearer if you don't trust a one-pass stack yet. |
| **One pass + sentinel** | **O(n)** | **O(n)** | The expected answer. |

## Important points

> [!IMPORTANT]
> The width formula is `i - left`, not `i - st.top()`. The popped bar sits at height `height`; the first smaller bar on its left is at `st.top()`, so the valid start is `st.top() + 1`. If the stack is empty, the start is 0.

> [!TIP]
> The sentinel height 0 at `i = n` forces every remaining bar out of the stack at the end. Without it, you would have to process the leftovers separately.

> [!INTERVIEW]
> Equal bars work with `>` (the code above) or `>=`; either way, every bar's best area is still found. Pick one and explain that equal bars don't need to be popped immediately because the later equal bar can collect the full width.

## Common mistakes

> [!MISTAKE]
> Storing **heights** on the stack instead of **indexes**. You need the index to compute the width.

> [!MISTAKE]
> Forgetting the end-of-array cleanup. For heights [2, 5, 6], the best rectangle is `5 × 2 = 10`, but the stack still holds bars 1 and 2 when the loop ends; the sentinel forces them out.

> [!MISTAKE]
> Returning the largest height instead of the largest **area**. A tall bar one unit wide is often not the answer: here the tallest bar is 6, but the answer is 10.

## Check yourself

```quiz
What is the largest rectangle area for heights = [2, 2, 2]?
+ 6
- 4
- 2
- 8
> All three bars have height 2 and the rectangle can span width 3, so 2 × 3 = 6.
```

```quiz
When a bar is popped in the one-pass stack solution, what is its right boundary?
- The next bar, `i + 1`
- The last index in the array, `n - 1`
+ One before the current index, `i - 1`
- The top of the stack after popping
> The current bar is the first one shorter than the popped bar, so the rectangle ends just before i. Width uses `i - left`.
```
