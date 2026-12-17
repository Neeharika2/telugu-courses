## Understand the problem

Every day you get the price of a stock. For each new price, you must answer at once: **what is its span?**

The **span** is a number of days in a row. Start with today and go backwards, for as long as the price was **less than or equal to** today's price. Count these days. Today counts too, so the span is at least 1.

**Your task:** write a class `StockSpanner` with one function:

| Function | What it must do |
| --- | --- |
| `next(price)` | take the price of a new day, and return its span |

**Online** means that the prices come one by one. You don't know the future prices, but you may remember the old ones.

### Example

The prices come in this order: 100, 80, 60, 70, 60, 75, 85.

```diagram
title: The span of 75, on day 5
array prices: 100, 80, 60, 70, 60, 75 | at: today=5 | on: 2, 3, 4 | hit: 5 | under: day 0, day 1, day 2, day 3, day 4, day 5
text: Go back from 75. 60 is smaller, 70 is smaller, 60 is smaller. But 80 is **greater**: stop. The span covers the days 2, 3, 4 and 5, so it's **4**.
```

And all the calls:

| Day | `price` | Days in the span | Returns |
| --- | --- | --- | --- |
| 0 | 100 | 100 | 1 |
| 1 | 80 | 80 | 1 |
| 2 | 60 | 60 | 1 |
| 3 | 70 | 60, 70 | 2 |
| 4 | 60 | 60 | 1 |
| 5 | 75 | 60, 70, 60, 75 | 4 |
| 6 | 85 | 80, 60, 70, 60, 75, 85 | 6 |

### A second, short example

Prices 30, 30, 30 give 1, 2, 3. An **equal** price belongs to the span.

### Special inputs to keep in mind

- **The first day:** there's nothing before it, so the span is 1.
- **Prices that only fall:** every span is 1.
- **Prices that only rise:** the spans are 1, 2, 3, … Every span goes back to the first day.
- **Equal prices** count.

## What you need to know first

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

### A class keeps data between calls

A **class** is a plan for an object that has its own data and its own functions. `next` is called many times. What it stores inside the object on one day is still there on the next day.

### Another way to see the span

The span ends at the first day, going back, with a **greater** price. This day is called the **previous greater** one. So this problem is Daily Temperatures turned around: there we looked for the next greater value on the right, and here we look for the previous greater value on the left.

## 1. Brute force: walk back every time

### The idea

Store all the prices. For a new price, walk back day by day and count, until you meet a greater price or the beginning.

### Why does it work?

It follows the definition of the span word by word.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

class StockSpanner {
    vector<int> prices;                  // all the prices so far

public:
    int next(int price) {
        prices.push_back(price);
        int span = 0;
        int i = prices.size() - 1;       // start with today
        while (i >= 0 && prices[i] <= price) {
            span++;
            i--;                         // one day back
        }
        return span;
    }
};

int main() {
    StockSpanner spanner;
    for (int price : {100, 80, 60, 70, 60, 75, 85}) {
        cout << spanner.next(price) << " ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

class StockSpanner {
    private final List<Integer> prices = new ArrayList<>();   // all the prices so far

    public int next(int price) {
        prices.add(price);
        int span = 0;
        int i = prices.size() - 1;       // start with today
        while (i >= 0 && prices.get(i) <= price) {
            span++;
            i--;                         // one day back
        }
        return span;
    }
}

public class Main {
    public static void main(String[] args) {
        StockSpanner spanner = new StockSpanner();
        int[] prices = {100, 80, 60, 70, 60, 75, 85};
        for (int price : prices) {
            System.out.print(spanner.next(price) + " ");
        }
        System.out.println();
    }
}
--- Python
class StockSpanner:
    def __init__(self):
        self.prices = []                 # all the prices so far

    def next(self, price):
        self.prices.append(price)
        span = 0
        i = len(self.prices) - 1         # start with today
        while i >= 0 and self.prices[i] <= price:
            span += 1
            i -= 1                       # one day back
        return span


spanner = StockSpanner()
for price in [100, 80, 60, 70, 60, 75, 85]:
    print(spanner.next(price), end=" ")
print()
```

It prints `1 1 1 2 1 4 6`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `prices` | remembers every price | the next calls need them |
| `i = size - 1` | starts with today | today always counts, so the span is at least 1 |
| `i >= 0` | stops before the first day | there's no day −1 |
| `prices[i] <= price` | is this day part of the span? | `<` would leave out equal prices |
| `span++`, `i--` | counts the day and goes one back | – |

### Dry run: the call next(75)

```diagram
title: Walking back from day 5
step: i = 5: 75 ≤ 75. span = 1
array prices: 100, 80, 60, 70, 60, 75 | at: i=5 | on: 5
step: i = 4: 60 ≤ 75. span = 2
array prices: 100, 80, 60, 70, 60, 75 | at: i=4 | on: 4, 5
step: i = 3: 70 ≤ 75. span = 3
array prices: 100, 80, 60, 70, 60, 75 | at: i=3 | on: 3, 4, 5
step: i = 2: 60 ≤ 75. span = 4
array prices: 100, 80, 60, 70, 60, 75 | at: i=2 | on: 2, 3, 4, 5
step: i = 1: 80 is greater than 75. Stop.
array prices: 100, 80, 60, 70, 60, 75 | at: i=1 | on: 2, 3, 4, 5 | off: 0, 1
text: Return **4**.
```

### Time and space

Let n be the number of calls.

**Time: O(n) for one call, O(n²) for all.** If the prices only rise, every call walks back to the first day: 1 + 2 + 3 + … + n steps. That's about n² / 2.

**Space: O(n).** All the prices are stored.

**The limitation:** we count the same days again and again. For 75, we count the 70 and the 60 before it. But for 70 we had already found out that its span is 2!

## 2. Optimal: a stack of prices with their spans

### The intuition

Look at the call `next(75)` again. Going back, we meet 60 and then 70. We already know that the span of 70 is 2: day 3 and day 2 are both ≤ 70. And 70 ≤ 75. So both days are ≤ 75 as well. We can **jump over both at once**.

```diagram
title: Jumping over whole groups instead of single days
array prices: 100, 80, 60, 70, 60, 75 | on: 2, 3 | hit: 4 | under: span 1, span 1, span 1, span 2, span 1, ?
text: The green 60 is a group of 1 day. The blue group belongs to 70, and it has 2 days. With today, that's 1 + 1 + 2 = **4**.
```

And there's more. Once 75 has arrived, will anybody ever need the 60 and the 70 again?

- A later price that's **at least 75** also swallows them. It can jump over the whole group of 75.
- A later price **below 75** stops at 75 and never reaches them.

So nobody needs them. **75 replaces them**, and takes over their days. We remove the newest entries first: that's a stack.

### What's on the stack?

Each entry is a pair: a **price** and its **span**. In the pictures, we write `70 ×2`: price 70, with a group of 2 days.

```diagram
title: The stack before and after next(75)
stack before: 100 ×1, 80 ×1, 70 ×2, 60 ×1 | on: 2, 3
stack after: 100 ×1, 80 ×1, 75 ×4 | hit: 2
text: From the bottom to the top, the prices always go **down**. It's a monotonic stack, as in Daily Temperatures.
```

The entry under the group of today is always the **previous greater** price. Here it's 80.

### The steps for next(price)

1. Set `span = 1`, for today.
2. While the stack isn't empty **and** the price on top is less than or equal to `price`: add its span to `span`, and pop it.
3. Push the pair (`price`, `span`).
4. Return `span`.

### The code

```code
--- C++
#include <iostream>
#include <stack>
#include <utility>
using namespace std;

class StockSpanner {
    stack<pair<int, int>> st;            // pairs: price, span

public:
    int next(int price) {
        int span = 1;                    // today
        while (!st.empty() && st.top().first <= price) {
            span += st.top().second;     // take over its days
            st.pop();
        }
        st.push({price, span});
        return span;
    }
};

int main() {
    StockSpanner spanner;
    for (int price : {100, 80, 60, 70, 60, 75, 85}) {
        cout << spanner.next(price) << " ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Deque;

class StockSpanner {
    private final Deque<int[]> st = new ArrayDeque<>();   // pairs: price, span

    public int next(int price) {
        int span = 1;                    // today
        while (!st.isEmpty() && st.peek()[0] <= price) {
            span += st.peek()[1];        // take over its days
            st.pop();
        }
        st.push(new int[] {price, span});
        return span;
    }
}

public class Main {
    public static void main(String[] args) {
        StockSpanner spanner = new StockSpanner();
        int[] prices = {100, 80, 60, 70, 60, 75, 85};
        for (int price : prices) {
            System.out.print(spanner.next(price) + " ");
        }
        System.out.println();
    }
}
--- Python
class StockSpanner:
    def __init__(self):
        self.st = []                     # pairs: price, span

    def next(self, price):
        span = 1                         # today
        while self.st and self.st[-1][0] <= price:
            span += self.st[-1][1]       # take over its days
            self.st.pop()
        self.st.append((price, span))
        return span


spanner = StockSpanner()
for price in [100, 80, 60, 70, 60, 75, 85]:
    print(spanner.next(price), end=" ")
print()
```

It prints `1 1 1 2 1 4 6`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `pair`, `int[]`, tuple | keeps a price and its span together | after a pop, we wouldn't know how many days it stood for |
| `span = 1` | today counts | every span would be too small by 1 |
| `!st.empty()` first | is there an earlier entry? | the first day would read an empty stack |
| `<= price` | an equal price belongs to the span | 30, 30, 30 would give 1, 1, 1 |
| `span += …` | takes over all the days of that entry | only one day per entry would be counted |
| `st.pop()` | nobody needs this entry any more | the loop would never end |
| push the pair | later prices can jump over this group | – |

In C++, `.first` is the first part of a pair, and `.second` is the second part. In Java and Python these are `[0]` and `[1]`.

### Dry run: 100, 80, 60, 70, 60, 75, 85

```diagram
title: The stack after every call
step: next(100), next(80), next(60): each price is smaller than the top, so it's only pushed
stack 100: 100 ×1 | on: 0
stack 80: 100 ×1, 80 ×1 | on: 1
stack 60: 100 ×1, 80 ×1, 60 ×1 | on: 2
text: All three return 1.
step: next(70): 60 ≤ 70, so pop it and take over its day: 1 + 1 = 2
stack before: 100 ×1, 80 ×1, 60 ×1
stack pop 60: 100 ×1, 80 ×1
stack push 70: 100 ×1, 80 ×1, 70 ×2 | on: 2
text: 80 is greater than 70, so the loop stops there. Return **2**.
step: next(60): 70 is greater. Just push it.
stack st: 100 ×1, 80 ×1, 70 ×2, 60 ×1 | on: 3
text: Return **1**.
step: next(75): pop 60 (1 day) and 70 (2 days): 1 + 1 + 2 = 4
stack before: 100 ×1, 80 ×1, 70 ×2, 60 ×1
stack pop 60: 100 ×1, 80 ×1, 70 ×2
stack pop 70: 100 ×1, 80 ×1
stack push 75: 100 ×1, 80 ×1, 75 ×4 | on: 2
text: Two pops, but three earlier days were counted. Return **4**.
step: next(85): pop 75 (4 days) and 80 (1 day): 1 + 4 + 1 = 6
stack before: 100 ×1, 80 ×1, 75 ×4
stack pop 75: 100 ×1, 80 ×1
stack pop 80: 100 ×1
stack push 85: 100 ×1, 85 ×6 | on: 1
text: Return **6**.
```

Now the call `next(75)` line by line. Each entry is written as [price, span], and the top is on the right:

```trace
title: next(75)
lang: cpp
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
1 | st=[[100,1],[80,1],[70,2],[60,1]] price=75 | The stack from the five days before.
2 | span=1 | Today counts as one day.
3 | | The top price is 60, and 60 ≤ 75.
4 | span=2 | Its span is 1: 1 + 1 = 2.
5 | st=[[100,1],[80,1],[70,2]] | Nobody needs the 60 any more.
3 | | The top price is 70, and 70 ≤ 75.
4 | span=4 | Its span is 2: 2 + 2 = 4. Two days in one step.
5 | st=[[100,1],[80,1]] | Nobody needs the 70 any more.
3 | | The top price is 80. That's greater than 75: stop.
7 | st=[[100,1],[80,1],[75,4]] | Push today's price with its span.
8 | returned=4 | The span is 4.
```

### Why does it work?

**Every day belongs to exactly one entry.** Add up all the spans on the stack: 1 + 1 + 4 = 6 after six days. The groups lie next to each other, without gaps. So adding the span of the top gives exactly the days before our own group.

**A popped entry is never missed.** Its days are now part of a group with a price that's at least as high. A later price either swallows the whole group or stops at it.

### Time and space

**Time: O(1) per call on average, O(n) for all n calls.** Every price is pushed once, and popped at most once. So there are at most 2 × n stack operations in total. A single call can be slow, like one that pops 1,000 entries. But those entries must have been pushed by 1,000 earlier calls, and they can't be popped a second time.

An average like this, over all the calls, is called **amortized** time.

**Space: O(n).** If the prices only fall, nothing is ever popped.

## Compare the approaches

| Approach | One call | All n calls | Extra space |
| --- | --- | --- | --- |
| Walk back every time | O(n) | O(n²) | O(n) |
| **Stack of prices and spans** | **O(1) on average** | **O(n)** | **O(n)** |

## Edge cases

### Prices only fall: 50, 40, 30

```diagram
title: Nothing is ever popped
stack next(50): 50 ×1 | on: 0
stack next(40): 50 ×1, 40 ×1 | on: 1
stack next(30): 50 ×1, 40 ×1, 30 ×1 | on: 2
text: The top is always greater. It returns 1, 1, 1.
```

### Prices only rise: 30, 40, 50

```diagram
title: There's always only one entry
stack next(30): 30 ×1 | on: 0
stack next(40): 40 ×2 | on: 0
stack next(50): 50 ×3 | on: 0
text: Every new price swallows the one entry before it, with all its days. It returns 1, 2, 3.
```

### Equal prices: 30, 30

The second 30 pops the first one, because 30 ≤ 30. It returns 1, 2, and the stack holds `30 ×2`.

## Common mistakes

> [!MISTAKE]
> **Writing `<` instead of `<=`.** The span includes days with the **same** price.

> [!MISTAKE]
> **Adding 1 per pop.** An entry can stand for many days. Add its **span**, not 1.

> [!MISTAKE]
> **Starting with `span = 0`.** Today always belongs to its own span.

> [!MISTAKE]
> **Pushing only the price.** When it's popped later, you don't know how many days it had swallowed.

> [!MISTAKE]
> **Creating the stack inside `next`.** Then it's empty at every call, and the answer is always 1. It must belong to the object.

## In an interview

### How to recognise it

- "How many days **in a row**, going back …"
- For each element, you need the **previous greater** one.
- The values come one by one, and an answer is needed at once.

### What to say

1. "The span ends at the previous greater price, so this is a monotonic stack problem."
2. "When a higher price arrives, the smaller ones before it are never needed again. So I pop them."
3. "I store the span with each price. Then I can add a whole group in one step."
4. "Every price is pushed once and popped at most once, so a call is O(1) on average."

### Questions they may ask next

**"Can you store indexes instead of spans?"** Yes. Push the day number with the price. After the loop, the top is the previous greater day, and the span is `today - that day`. If the stack is empty, it's `today + 1`, counting days from 0.

**"What's the worst time for a single call?"** O(n): a very high price may pop everything. But this can't happen often, because every pop needs its own push.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Daily Temperatures | the same stack, looking to the right |
| Next Greater Element I and II | the next greater value for each element |
| Largest Rectangle in Histogram | the previous and the next smaller value |
| Sum of Subarray Minimums | groups with a count, as in our pairs |

## Check yourself

```quiz
The prices are 10, 20, 15, 25. What are the spans?
- 1, 1, 1, 1
+ 1, 2, 1, 4
- 1, 2, 1, 3
> 25 is at least as high as everything before it: 15, 20 and 10. With today, that's 4 days.
```

```quiz
The stack is 90 ×1, 50 ×3 and the new price is 60. What does next return?
- 2
- 3
+ 4
> 50 is popped and gives its 3 days. With today, that's 1 + 3 = 4. 90 is greater, so we stop.
```

```quiz
Why may we throw away the smaller prices?
- They were wrong
+ A later price either swallows today's group as a whole, or stops at today's price
- The stack would get too high
> In both cases, nobody looks at the single days inside the group any more.
```

```quiz
In which order do the prices lie on the stack, from bottom to top?
+ Falling
- Rising
- In any order
> A new price pops everything that's less than or equal to it. So below it, there's only something greater.
```

```quiz
One call pops 500 entries. Is the average per call still O(1)?
- No, this call takes 500 steps
+ Yes, because those 500 entries were pushed by 500 other calls
- Only if the prices fall
> There can't be more pops than pushes. n calls have n pushes, so all the calls together take O(n).
```
