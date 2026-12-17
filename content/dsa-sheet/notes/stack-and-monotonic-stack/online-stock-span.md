## The problem

Design a class `StockSpanner` with one method, `next(price)`. For each day's price, return its **span**: how many consecutive days ending today (including today) have a price **less than or equal to** today's price.

> [!EXAMPLE]
> **Calls:** `next(100), next(80), next(60), next(70), next(60), next(75), next(85)`
>
> **Returns:** `[1, 1, 1, 2, 1, 4, 6]`
>
> On the day with price 75, the last four prices are 60, 70, 60, 75 — all ≤ 75 — so the span is 4.

This is **Daily Temperatures** turned around: instead of looking forward for a warmer day, look backward for a day that was more expensive.

## 1. Brute force: walk back over yesterday's prices

**Idea.** Store every price you have seen. For each `next(price)`, walk backwards from today while the price is `<=` today's price, counting days.

1. Append `price` to a list `prices`.
2. Set `span = 0` and walk `i` from the last index down to 0.
3. While `prices[i] <= price`, add 1 to `span`. Stop at the first bigger price.
4. Return `span`.

**On the example:** At 70, prices are [100, 80, 60, 70]. 70 ≤ 70 (1), then 60 ≤ 70 (2), then 80 > 70 → stop. Span 2.

```code
--- C++
class StockSpanner {
    vector<int> prices;
public:
    int next(int price) {
        prices.push_back(price);
        int span = 0;
        for (int i = (int)prices.size() - 1; i >= 0 && prices[i] <= price; i--)
            span++;
        return span;
    }
};
--- Java
class StockSpanner {
    private List<Integer> prices = new ArrayList<>();

    public int next(int price) {
        prices.add(price);
        int span = 0;
        for (int i = prices.size() - 1; i >= 0 && prices.get(i) <= price; i--)
            span++;
        return span;
    }
}
--- Python
class StockSpanner:
    def __init__(self):
        self.prices = []

    def next(self, price: int) -> int:
        self.prices.append(price)
        span = 0
        i = len(self.prices) - 1
        while i >= 0 and self.prices[i] <= price:
            span += 1
            i -= 1
        return span
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n) per call, O(n²) total** | When prices keep rising, every call walks through all earlier days. |
| Space | **O(n)** | Every price is stored. |

**What slows it down:** the same older days are re-checked on every call. The days that a price "absorbs" will never need to be checked again by a future, higher price.

## 2. Optimal: a stack of (price, span) pairs

**Idea.** Keep a stack that is **decreasing** from bottom to top. Each entry remembers its own span, so a new price can swallow whole groups at once.

1. Start with `span = 1` (today itself).
2. While the stack is not empty and its top price is `<=` today's price:
   - pop that entry
   - add its span to today's `span`
3. Push `(price, span)` and return `span`.

Why add the popped span? That entry's days are all `<=` its price, which is `<=` today's price, so they are all part of today's span too. And because the popped entry already summed them up, we do not touch those days one by one.

### Dry run

```trace
title: next() called with 100, 80, 60, 70, 75
lang: cpp
stack<pair<int, int>> st;        // (price, span)
int next(int price) {
    int span = 1;
    while (!st.empty() && st.top().first <= price) {
        span += st.top().second;
        st.pop();
    }
    st.push({price, span});
    return span;
}
===
1 | st={} | The stack starts empty.
2 | price=100 | First call: next(100).
3 | span=1 | A day always counts itself.
4 | | The stack is empty, so nothing is popped.
8 | st={(100,1)} | Remember 100 with its span.
9 | | Return 1.
2 | price=80 | next(80).
3 | span=1 |
4 | | Top price is 100 > 80: stop.
8 | st={(100,1),(80,1)} | 80 waits under 100.
9 | | Return 1.
2 | price=60 | next(60).
3 | span=1 |
4 | | Top 80 > 60: stop.
8 | st={(100,1),(80,1),(60,1)} |
9 | | Return 1.
2 | price=70 | next(70).
3 | span=1 |
4 | | Top 60 <= 70: the day with 60 is part of today's span.
5 | span=2 | Take its span too.
6 | st={(100,1),(80,1)} | Pop (60,1).
4 | | Top 80 > 70: stop.
8 | st={(100,1),(80,1),(70,2)} |
9 | | Return 2.
2 | price=75 | next(75).
3 | span=1 |
4 | | Top 70 <= 75: pop it.
5 | span=3 | 1 + the span of 70 (which was 2) = 3.
6 | st={(100,1),(80,1)} |
4 | | Top 80 > 75: stop.
8 | st={(100,1),(80,1),(75,3)} |
9 | | Return 3.
```

Every entry is pushed once and popped at most once, so the total work over **all** calls is **O(n)**, not O(n²).

```code
--- C++
class StockSpanner {
    stack<pair<int, int>> st;  // (price, span)
public:
    int next(int price) {
        int span = 1;
        while (!st.empty() && st.top().first <= price) {
            span += st.top().second;
            st.pop();
        }
        st.push({price, span});
        return span;
    }
};
--- Java
class StockSpanner {
    private Deque<int[]> st = new ArrayDeque<>();  // {price, span}

    public int next(int price) {
        int span = 1;
        while (!st.isEmpty() && st.peek()[0] <= price) {
            span += st.pop()[1];
        }
        st.push(new int[] {price, span});
        return span;
    }
}
--- Python
class StockSpanner:
    def __init__(self):
        self.st = []  # (price, span)

    def next(self, price: int) -> int:
        span = 1
        while self.st and self.st[-1][0] <= price:
            span += self.st.pop()[1]
        self.st.append((price, span))
        return span
```

## Compare the approaches

| Approach | Time (total) | Space | When to use it |
| --- | --- | --- | --- |
| Walk backwards each call | O(n²) | O(n) | Explain what a span is. |
| **Monotonic stack of (price, span)** | **O(n)** amortized | O(n) | The expected answer. |

## Important points

> [!TIP]
> `<=` is not `<`. Equal prices **do** count towards the span, so pop when `top <= price`.

> [!INTERVIEW]
> The follow-up "why is the total O(n)?" is the real test. Each day is pushed once and popped at most once, even though there is a `while` inside `next`.

> [!NOTE]
> You can also solve it with a stack of indexes over a stored price array, just like Daily Temperatures. Storing spans is a little cleaner for a class because it carries the answer directly.

## Common mistakes

> [!MISTAKE]
> Popping only one element instead of looping. A very high price can absorb several decreasing groups; all of them belong in its span.

> [!MISTAKE]
> Pushing only `price` and not its `span`. Then you would have to scan the older days again, and the solution becomes O(n²).

> [!MISTAKE]
> Using `<` instead of `<=`. For prices [5, 5], the second day's span is 2, not 1.

## Check yourself

```quiz
For prices [10, 5, 10], what does the stack hold after the last call, and what is the last span?
- The stack holds (10,1),(10,1); span 1
+ The stack holds (10,3); span 3
- The stack holds (10,1),(5,1),(10,1); span 1
- The stack is empty; span 0
> The last 10 pops (5,1), then pops (10,1) because equal prices count too. Its span is 1 + 1 + 1 = 3, and it is pushed as (10,3).
```

```quiz
What is the total time over n calls, and why?
+ O(n), because each entry is pushed once and popped at most once
- O(n²), because each call has a while loop
- O(n log n), because the stack is sorted
- O(1) per call, so O(n) only if prices decrease
> Every (price, span) pair enters the stack once and leaves at most once, so the total work of all pop loops is O(n).
```
