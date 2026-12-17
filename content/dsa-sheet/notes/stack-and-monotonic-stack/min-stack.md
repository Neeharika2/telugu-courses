## Understand the problem

A normal stack can show you its **top** value. But it can't tell you its **smallest** value. Build a stack that can do both.

**Your task:** write a class `MinStack` with these four functions:

| Function | What it must do |
| --- | --- |
| `push(val)` | put `val` on top |
| `pop()` | remove the top value |
| `top()` | return the top value |
| `getMin()` | return the **smallest** value in the stack, without removing it |

**The rule that makes it hard:** every function must take **O(1)** time. That means a fixed number of steps, no matter how many values are in the stack. So `getMin` may not look through all the values.

LeetCode promises that `pop`, `top` and `getMin` are never called on an empty stack.

### Example 1

```diagram
title: The smallest value changes when you push and pop
stack push 5: 5 | hit: 0
stack push 2: 5, 2 | hit: 1
stack push 6: 5, 2, 6 | hit: 1
stack push 1: 5, 2, 6, 1 | hit: 3
stack pop: 5, 2, 6 | hit: 1
text: The green value is the minimum. After the four pushes, `getMin()` returns **1**. Then 1 is popped, and `getMin()` must return **2** again.
```

The last step is the interesting one. The minimum left, and we must know the one **before** it.

### Example 2: the same minimum twice

```diagram
title: Push 4, push 4, pop
stack push 4: 4 | hit: 0
stack push 4: 4, 4 | hit: 0, 1
stack pop: 4 | hit: 0
text: One 4 is gone, but the other one is still there. The minimum is still **4**.
```

### Special inputs to keep in mind

- **The same minimum more than once**, as in example 2.
- **The minimum at the bottom:** 1, 5, 9. Popping never changes the minimum until the end.
- **Values that get smaller and smaller:** 9, 5, 1. Every pop changes the minimum.
- **Very large and very small numbers:** the third approach calculates with the values, so it needs a bigger number type.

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

A **class** is a plan for an object that has its own data and its own functions. After `MinStack s;` (in C++), the object `s` exists. `s.push(5)` changes the data inside `s`, and that data is still there at the next call.

### The important property of a stack

Look at one value in a stack. Everything **below** it can't change while it's there, because you can only work at the top:

```diagram
title: Below the 6, nothing can change
stack with 6 on top: 5, 2, 6 | off: 0, 1 | on: 2
text: To change the 5 or the 2, you would first have to pop the 6.
```

So a fact like "the minimum from the bottom up to here" stays true for as long as the value is in the stack. Remember this. It's the key to the fast solution.

## 1. Brute force: search at every call

### The idea

Use a normal stack. When somebody asks for the minimum, look at every value and remember the smallest one.

### Why does it work?

Every value is looked at, so the smallest can't be missed. C++'s `stack` only shows the top, so we use a `vector` (an array that can grow). Its end is the top.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

class MinStack {
    vector<int> values;                  // the end is the top

public:
    void push(int val) {
        values.push_back(val);
    }
    void pop() {
        values.pop_back();
    }
    int top() {
        return values.back();
    }
    int getMin() {
        int low = values[0];
        for (int v : values) {           // look at every value
            low = min(low, v);
        }
        return low;
    }
};

int main() {
    MinStack s;
    s.push(5);
    s.push(2);
    s.push(6);
    s.push(1);
    cout << s.getMin() << " ";      // 1
    s.pop();
    cout << s.top() << " ";         // 6
    cout << s.getMin() << "\n";     // 2
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

class MinStack {
    private final List<Integer> values = new ArrayList<>();   // the end is the top

    public void push(int val) {
        values.add(val);
    }
    public void pop() {
        values.remove(values.size() - 1);
    }
    public int top() {
        return values.get(values.size() - 1);
    }
    public int getMin() {
        int low = values.get(0);
        for (int v : values) {           // look at every value
            low = Math.min(low, v);
        }
        return low;
    }
}

public class Main {
    public static void main(String[] args) {
        MinStack s = new MinStack();
        s.push(5);
        s.push(2);
        s.push(6);
        s.push(1);
        System.out.print(s.getMin() + " ");      // 1
        s.pop();
        System.out.print(s.top() + " ");         // 6
        System.out.println(s.getMin());          // 2
    }
}
--- Python
class MinStack:
    def __init__(self):
        self.values = []                 # the end is the top

    def push(self, val):
        self.values.append(val)

    def pop(self):
        self.values.pop()

    def top(self):
        return self.values[-1]

    def getMin(self):
        low = self.values[0]
        for v in self.values:            # look at every value
            low = min(low, v)
        return low


s = MinStack()
s.push(5)
s.push(2)
s.push(6)
s.push(1)
print(s.getMin(), end=" ")       # 1
s.pop()
print(s.top(), end=" ")          # 6
print(s.getMin())                # 2
```

It prints `1 6 2`.

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `values` | holds the stack, the top at the end | adding and removing at the end is cheap |
| `push_back`, `pop_back`, `back` | push, pop and top | – |
| `low = values[0]` | starts with the first value | any real value of the stack is a good start |
| `low = min(low, v)` | keeps the smaller one | after the loop, `low` is the smallest of all |

### Dry run: getMin on 5, 2, 6, 1

```diagram
title: Every value is looked at
step: Start: low = 5, the first value
array values: 5, 2, 6, 1 | at: v=0 | on: 0
step: 2 is smaller than 5, so low = 2
array values: 5, 2, 6, 1 | at: v=1 | on: 1 | off: 0
step: 6 isn't smaller than 2, so low stays 2
array values: 5, 2, 6, 1 | at: v=2 | on: 2 | off: 0, 1
step: 1 is smaller than 2, so low = 1
array values: 5, 2, 6, 1 | at: v=3 | on: 3 | off: 0, 1, 2
text: Four values, four steps. Return **1**.
```

### Time and space

Let n be the number of values in the stack.

**Time:** `push`, `pop` and `top` are O(1). But `getMin` is **O(n)**: it looks at every value.

**Space: O(n)** for the values.

**The limitation:** `getMin` breaks the O(1) rule. It also forgets its answer, and searches again at the next call.

### Why isn't one variable enough?

You could keep the minimum in one variable, and update it at every push. That works, until you pop:

```diagram
title: One variable forgets the old minimum
step: After push 5, push 2
stack values: 5, 2 | hit: 1
vars: low = 2
step: After pop
stack values: 5
vars: low = ?
text: The minimum 2 is gone. What was it before? The variable doesn't know: 5 was overwritten by 2.
```

So we have to remember the **older** minimums too.

## 2. Better: a second stack for the minimums

### The intuition

Remember the key property: what's below a value can't change while the value is there. So at every push, write down the minimum **from the bottom up to here**.

We keep these notes in a second stack, `mins`. Both stacks always have the same height:

```diagram
title: Next to every value is the minimum up to that level
stack values: 5, 2, 6, 1
stack mins: 5, 2, 2, 1 | hit: 3
text: Read it level by level. Up to the 5, the minimum is 5. Up to the 2, it's 2. Up to the 6, it's **still 2**. Up to the 1, it's 1.
```

The minimum of the whole stack is always on **top of `mins`**. When a value is popped, its note is popped as well. Then the note below is on top, and it's exactly right for the values that are left.

### The steps

- **push(val):** push `val` on `values`. On `mins`, push the smaller of `val` and the old top of `mins`. If `mins` is empty, push `val`.
- **pop():** pop from **both** stacks.
- **top():** return the top of `values`.
- **getMin():** return the top of `mins`.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <stack>
using namespace std;

class MinStack {
    stack<int> values;
    stack<int> mins;                     // the minimum up to each level

public:
    void push(int val) {
        int low = val;
        if (!mins.empty()) {
            low = min(val, mins.top());  // new value or old minimum?
        }
        values.push(val);
        mins.push(low);
    }
    void pop() {
        values.pop();
        mins.pop();                      // always both
    }
    int top() {
        return values.top();
    }
    int getMin() {
        return mins.top();
    }
};

int main() {
    MinStack s;
    s.push(5);
    s.push(2);
    s.push(6);
    s.push(1);
    cout << s.getMin() << " ";      // 1
    s.pop();
    cout << s.top() << " ";         // 6
    cout << s.getMin() << "\n";     // 2
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Deque;

class MinStack {
    private final Deque<Integer> values = new ArrayDeque<>();
    private final Deque<Integer> mins = new ArrayDeque<>();   // the minimum up to each level

    public void push(int val) {
        int low = val;
        if (!mins.isEmpty()) {
            low = Math.min(val, mins.peek());   // new value or old minimum?
        }
        values.push(val);
        mins.push(low);
    }
    public void pop() {
        values.pop();
        mins.pop();                      // always both
    }
    public int top() {
        return values.peek();
    }
    public int getMin() {
        return mins.peek();
    }
}

public class Main {
    public static void main(String[] args) {
        MinStack s = new MinStack();
        s.push(5);
        s.push(2);
        s.push(6);
        s.push(1);
        System.out.print(s.getMin() + " ");      // 1
        s.pop();
        System.out.print(s.top() + " ");         // 6
        System.out.println(s.getMin());          // 2
    }
}
--- Python
class MinStack:
    def __init__(self):
        self.values = []
        self.mins = []                   # the minimum up to each level

    def push(self, val):
        low = val
        if self.mins:
            low = min(val, self.mins[-1])    # new value or old minimum?
        self.values.append(val)
        self.mins.append(low)

    def pop(self):
        self.values.pop()
        self.mins.pop()                  # always both

    def top(self):
        return self.values[-1]

    def getMin(self):
        return self.mins[-1]


s = MinStack()
s.push(5)
s.push(2)
s.push(6)
s.push(1)
print(s.getMin(), end=" ")       # 1
s.pop()
print(s.top(), end=" ")          # 6
print(s.getMin())                # 2
```

It prints `1 6 2`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `low = val` | for the first value, it's its own minimum | – |
| `if (!mins.empty())` | is there an old minimum? | the first push would read an empty stack |
| `min(val, mins.top())` | the minimum up to the new level | `mins` would only be a copy of `values` |
| `mins.push(low)` at **every** push | keeps both stacks equally high | `pop` would remove a note that belongs to another value |
| `pop` on both | removes the value and its note | `getMin` would return a value that's gone |

### Dry run

```diagram
title: Both stacks after every call
step: push(5): nothing is there yet, so the minimum is 5
stack values: 5 | on: 0
stack mins: 5 | on: 0
step: push(2): the smaller one of 2 and 5 is 2
stack values: 5, 2 | on: 1
stack mins: 5, 2 | on: 1
step: push(6): the smaller one of 6 and 2 is 2, so 2 is written down again
stack values: 5, 2, 6 | on: 2
stack mins: 5, 2, 2 | on: 2
step: push(1): the smaller one of 1 and 2 is 1
stack values: 5, 2, 6, 1 | on: 3
stack mins: 5, 2, 2, 1 | on: 3
step: getMin() returns 1, the top of mins
step: pop(): both tops go
stack values: 5, 2, 6
stack mins: 5, 2, 2 | hit: 2
text: `top()` returns **6** and `getMin()` returns **2**. We didn't have to search: the note was already there.
```

As a table:

| Call | `values` | `mins` | Returns |
| --- | --- | --- | --- |
| `push(5)` | 5 | 5 | – |
| `push(2)` | 5 2 | 5 2 | – |
| `push(6)` | 5 2 6 | 5 2 2 | – |
| `push(1)` | 5 2 6 1 | 5 2 2 1 | – |
| `getMin()` | 5 2 6 1 | 5 2 2 1 | 1 |
| `pop()` | 5 2 6 | 5 2 2 | – |
| `top()` | 5 2 6 | 5 2 2 | 6 |
| `getMin()` | 5 2 6 | 5 2 2 | 2 |

### Why does it work?

Every note says: "this is the minimum from the bottom up to my level." The note is correct when it's written. The values below can't change, so it stays correct until it's popped. The top note covers the whole stack.

### Time and space

**Time: O(1)** for every function. Each one only touches the tops.

**Space: O(n).** There are 2 numbers for every value: the value and its note.

**The limitation:** this already follows every rule, and it's the answer most interviewers expect. Only one thing is left to save: many notes are just repeats of the one below. Some interviewers ask for a solution **without** the second stack.

## 3. Optimal: one number per value

### The intuition

Keep the current minimum in one variable, `low`. We saw the problem: when a **new** minimum arrives, the old one is overwritten and lost.

So at that moment, hide the old minimum **inside the stack**. A new minimum doesn't have to be stored on the stack itself, because `low` already holds it. Its place is free. There we put a special number, a **code**:

`code = 2 × val − low`

Here `low` is still the old minimum, and `val` is the new one.

```diagram
title: push(2) when the stack holds 5 and low = 5
step: Before
stack st: 5
vars: low = 5
arrow: 2 is smaller than 5, a new minimum. The code is 2 × 2 − 5 = −1
step: After
stack st: 5, -1 | on: 1
vars: low = 2
text: The real top value is 2, and it's in `low`. The −1 on the stack hides the old minimum 5.
```

Two questions come up now.

**How do we recognise a code?** Normal values are never smaller than the minimum. But a code **is** always smaller than `low`:

- A code is only made when `val` is smaller than the old minimum. So `val − old` is negative.
- `code = 2 × val − old = val + (val − old)`. That's `val` plus something negative, so it's smaller than `val`.
- And `val` is the new `low`. So `code < low`.

**How do we get the old minimum back?** Turn the formula around. We know `code = 2 × val − old`, so `old = 2 × val − code`. And `val` is in `low`:

`old minimum = 2 × low − code`

For our example: 2 × 2 − (−1) = 4 + 1 = **5**. Correct.

### The steps

- **push(val):**
  - The stack is empty: push `val`, and set `low = val`.
  - `val` is not smaller than `low`: push `val`.
  - `val` is smaller than `low`: push `2 × val − low`, **then** set `low = val`.
- **pop():** take off the top number `t`. If `t < low`, it's a code: set `low = 2 × low − t`.
- **top():** if the top number is smaller than `low`, it's a code, and the real value is `low`. Otherwise return the top number.
- **getMin():** return `low`.

### The code

```code
--- C++
#include <iostream>
#include <stack>
using namespace std;

class MinStack {
    stack<long long> st;                 // values and codes
    long long low = 0;                   // the current minimum

public:
    void push(int val) {
        if (st.empty()) {
            st.push(val);
            low = val;
        } else if (val >= low) {
            st.push(val);                // a normal value
        } else {
            st.push(2LL * val - low);    // a code: it hides the old minimum
            low = val;
        }
    }
    void pop() {
        long long t = st.top();
        st.pop();
        if (t < low) {                   // it was a code
            low = 2 * low - t;           // bring the old minimum back
        }
    }
    int top() {
        if (st.top() < low) return low;  // a code: the real value is low
        return st.top();
    }
    int getMin() {
        return low;
    }
};

int main() {
    MinStack s;
    s.push(5);
    s.push(2);
    s.push(6);
    s.push(1);
    cout << s.getMin() << " ";      // 1
    s.pop();
    cout << s.top() << " ";         // 6
    cout << s.getMin() << "\n";     // 2
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Deque;

class MinStack {
    private final Deque<Long> st = new ArrayDeque<>();   // values and codes
    private long low = 0;                // the current minimum

    public void push(int val) {
        if (st.isEmpty()) {
            st.push((long) val);
            low = val;
        } else if (val >= low) {
            st.push((long) val);         // a normal value
        } else {
            st.push(2L * val - low);     // a code: it hides the old minimum
            low = val;
        }
    }
    public void pop() {
        long t = st.pop();
        if (t < low) {                   // it was a code
            low = 2 * low - t;           // bring the old minimum back
        }
    }
    public int top() {
        long t = st.peek();
        if (t < low) return (int) low;   // a code: the real value is low
        return (int) t;
    }
    public int getMin() {
        return (int) low;
    }
}

public class Main {
    public static void main(String[] args) {
        MinStack s = new MinStack();
        s.push(5);
        s.push(2);
        s.push(6);
        s.push(1);
        System.out.print(s.getMin() + " ");      // 1
        s.pop();
        System.out.print(s.top() + " ");         // 6
        System.out.println(s.getMin());          // 2
    }
}
--- Python
class MinStack:
    def __init__(self):
        self.st = []                     # values and codes
        self.low = 0                     # the current minimum

    def push(self, val):
        if not self.st:
            self.st.append(val)
            self.low = val
        elif val >= self.low:
            self.st.append(val)          # a normal value
        else:
            self.st.append(2 * val - self.low)   # a code: it hides the old minimum
            self.low = val

    def pop(self):
        t = self.st.pop()
        if t < self.low:                 # it was a code
            self.low = 2 * self.low - t  # bring the old minimum back

    def top(self):
        if self.st[-1] < self.low:       # a code: the real value is low
            return self.low
        return self.st[-1]

    def getMin(self):
        return self.low


s = MinStack()
s.push(5)
s.push(2)
s.push(6)
s.push(1)
print(s.getMin(), end=" ")       # 1
s.pop()
print(s.top(), end=" ")          # 6
print(s.getMin())                # 2
```

It prints `1 6 2`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `long long`, `long` | a type for bigger numbers | `2 × val − low` may not fit into an `int` |
| `if (st.empty())` | the first value is the minimum | there's no old minimum to hide |
| `val >= low` | a normal value is stored as it is | an **equal** value isn't a new minimum |
| push the code, then set `low` | in this order | the code would use the new `low`, and the old one would be lost |
| `if (t < low)` in `pop` | recognises a code | the old minimum would never come back |
| `return low` in `top` | gives the real value | you'd return the code, which nobody pushed |

### Dry run: push 5, 2, 6, 1, then pop three times

```diagram
title: The stack and low after every call
step: push(5): the stack is empty
stack st: 5 | on: 0
vars: low = 5
step: push(2): 2 < 5. The code is 2 × 2 − 5 = −1
stack st: 5, -1 | on: 1
vars: low = 2
step: push(6): 6 isn't smaller than 2, so it's stored as it is
stack st: 5, -1, 6 | on: 2
vars: low = 2
step: push(1): 1 < 2. The code is 2 × 1 − 2 = 0
stack st: 5, -1, 6, 0 | on: 3
vars: low = 1
step: pop(): 0 < 1, so it's a code. The old minimum is 2 × 1 − 0 = 2
stack st: 5, -1, 6
vars: low = 2
step: pop(): 6 isn't smaller than 2, so it's a normal value. low stays.
stack st: 5, -1
vars: low = 2
step: pop(): −1 < 2, so it's a code. The old minimum is 2 × 2 − (−1) = 5
stack st: 5
vars: low = 5
text: We're back at the state after the first push. Every old minimum came back at the right moment.
```

Now line by line for one `push` and one `pop`:

```trace
title: push(2), then pop(), on a stack with only 5
lang: cpp
void push(int val) {
    if (st.empty()) { st.push(val); low = val; }
    else if (val >= low) st.push(val);
    else {
        st.push(2LL * val - low);
        low = val;
    }
}
void pop() {
    long long t = st.top();
    st.pop();
    if (t < low) low = 2 * low - t;
}
===
1 | st=[5] low=5 val=2 | push(2) is called. The stack holds 5.
2 | | The stack isn't empty.
3 | | 2 isn't at least 5, so this isn't a normal value.
5 | st=[5,-1] | 2 × 2 − 5 = −1. The code goes on the stack. It hides the old minimum 5.
6 | low=2 | Only now is low changed to the new minimum.
9 | -val | pop() is called.
10 | t=-1 | The top number is −1.
11 | st=[5] | Take it off.
12 | low=5 | −1 is smaller than low = 2, so it was a code. 2 × 2 − (−1) = 5.
```

### Why does it work?

- `low` is always the minimum of the stack. A push can only make it smaller, and then the old one is saved in the code.
- Every code lies at exactly the level where the minimum changed. So it's popped at exactly the moment when the old minimum is needed again.
- A code is always below `low`, and a normal value never is. So we can't mix them up.

### Time and space

**Time: O(1)** for every function: one comparison and a small calculation.

**Space: O(n)** for the values. But the **extra** space is only **O(1)**: the variable `low`. The second stack is gone.

> [!NOTE]
> In C++ and Java, each number here is 64 bits instead of 32. So two stacks of `int` use about the same memory. The trick is good to know, but the two stacks are easier to read. That's why they're the better first answer.

## Compare the approaches

| Approach | `getMin` | Extra space | When to use it |
| --- | --- | --- | --- |
| Search at every call | O(n) | O(1) | to explain the problem |
| **A second stack** | **O(1)** | **O(n)** | **write this one first** |
| One number per value | O(1) | O(1) | if they ask for less extra space |

## Edge cases

### The same minimum twice

```diagram
title: push 4, push 4, pop
step: Two stacks: the 4 is written down twice
stack values: 4, 4
stack mins: 4, 4 | hit: 1
step: After pop, one note is left
stack values: 4
stack mins: 4 | hit: 0
text: In the third approach, the second 4 isn't smaller than `low`. So it's stored as a normal value, and popping it leaves `low` at 4.
```

### The stack becomes empty and is used again

With two stacks, both are empty then. The next push starts again with `low = val`. In the third approach, the check `st.empty()` sets `low` again, so the old `low` does no harm.

### Very large numbers

Say `low` is 2,000,000,000 and you push −2,000,000,000. The code is −6,000,000,000. An `int` only goes down to about −2,147,000,000, so we need `long long` (C++) or `long` (Java). Python's numbers can be as big as you like.

## Common mistakes

> [!MISTAKE]
> **Using only one variable for the minimum.** After the minimum is popped, you don't know the old one any more.

> [!MISTAKE]
> **Popping only from `values`.** Then `mins` is higher than `values`, and `getMin` returns a minimum that's gone.

> [!MISTAKE]
> **Pushing on `mins` only if `val < mins.top()`.** That's a known way to save space, but with equal minimums it fails: 4 is pushed twice, noted once, and the first pop removes the only note. It must be `val <= mins.top()`.

> [!MISTAKE]
> **Setting `low = val` before making the code.** Then `2 × val − low` gives just `val`, and the old minimum is lost.

> [!MISTAKE]
> **Returning the top number directly** in the third approach. It may be a code. If it's smaller than `low`, the real value is `low`.

## In an interview

### How to recognise it

- "Design a stack that **also** knows …" the minimum, the maximum, or something similar.
- A stack operation must be O(1), but the simple way needs a search.

### What to say

1. "One variable isn't enough: after a pop, I need the minimum from before."
2. "In a stack, everything below a value stays the same. So I can store the minimum up to each level."
3. "I keep a second stack of minimums, and push and pop both together. Every function is O(1)."
4. Only if they ask for less space: "I can hide the old minimum in the stack with a code."

### Questions they may ask next

**"How would you build a max stack?"** The same way. Store the **larger** of the new value and the old maximum.

**"Can the second stack be smaller?"** Yes. Push on it only if `val <= mins.top()`, and pop from it only if the popped value equals `mins.top()`. In the worst case it still has n entries.

**"Can you do the same for a queue?"** A queue gives out the **oldest** value first, so the notes don't work directly. One way is to build the queue from two such stacks. Another is a monotonic deque, as in Sliding Window Maximum.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Max Stack | also removes the maximum, which is harder |
| Implement Queue using Stacks | a class built from two stacks |
| Design a Stack With Increment Operation | extra facts stored at each level |
| Sliding Window Maximum | remembers the best value while things leave |

## Check yourself

```quiz
You push 4, 6, 3 and 5. What is in mins, from bottom to top?
- 4, 6, 3, 5
+ 4, 4, 3, 3
- 3, 3, 3, 3
> Each note is the minimum from the bottom up to that level: 4, then still 4, then 3, then still 3.
```

```quiz
Why isn't one variable for the minimum enough?
- A variable is slower than a stack
+ After the minimum is popped, the one before it is unknown
- The variable can't hold negative numbers
> A push overwrites the old minimum. When the new one leaves, we need the old one again.
```

```quiz
Why does a note in mins stay correct?
+ The values below it can't change while it's there
- The notes are calculated again after every pop
- The values are sorted
> You can only change a stack at its top. So everything up to that level stays the same.
```

```quiz
Third approach: low is 10, and you push 7. What is stored on the stack?
- 7
+ 4
- 3
> 7 is a new minimum, so we store the code 2 × 7 − 10 = 4. Then low becomes 7.
```

```quiz
Third approach: low is 7, and the top number is 4. What does top() return?
- 4
+ 7
- 10
> 4 is smaller than low, so it's a code. The real top value is low, which is 7. After a pop, the minimum would be 2 × 7 − 4 = 10.
```
