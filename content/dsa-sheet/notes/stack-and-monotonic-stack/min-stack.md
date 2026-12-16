## The problem

Build a stack that can also tell you its **smallest** value. The class `MinStack` has:

- `push(val)`: put val on top
- `pop()`: remove the top value
- `top()`: return the top value
- `getMin()`: return the smallest value in the stack

**Every** operation must take O(1) time. `pop`, `top` and `getMin` are never called on an empty stack.

> [!EXAMPLE]
> push 5, push 3, push 7, push 2
>
> getMin → **2**
>
> pop (2 goes), getMin → **3**

## 1. Brute force: search for the minimum

**Idea.** Use a normal stack. When the minimum is asked for, look at every value.

1. `push`, `pop` and `top` work as usual.
2. `getMin` goes through all the values and returns the smallest.

**On the example:** the stack is [5, 3, 7, 2], and looking at all four gives 2. After the pop, looking at [5, 3, 7] gives 3.

```code
--- C++
class MinStack {
    vector<int> st;

public:
    void push(int val) { st.push_back(val); }
    void pop() { st.pop_back(); }
    int top() { return st.back(); }
    int getMin() { return *min_element(st.begin(), st.end()); }
};
--- Java
class MinStack {
    private final Deque<Integer> st = new ArrayDeque<>();

    public void push(int val) { st.push(val); }
    public void pop() { st.pop(); }
    public int top() { return st.peek(); }
    public int getMin() { return Collections.min(st); }
}
--- Python
class MinStack:
    def __init__(self):
        self.st = []

    def push(self, val: int) -> None:
        self.st.append(val)

    def pop(self) -> None:
        self.st.pop()

    def top(self) -> int:
        return self.st[-1]

    def getMin(self) -> int:
        return min(self.st)
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | `getMin`: **O(n)**; the rest O(1) | The minimum is searched for again at every call. |
| Space | **O(n)** | The n values. |

**What slows it down:** `getMin` forgets its answer every time.

Can we keep just **one** variable with the current minimum? That works for `push`, but not for `pop`: when the minimum itself is removed, we no longer know what the minimum was **before** it.

## 2. Better: remember the minimum at every level

**Idea.** In a stack, everything **below** a value stays the same until that value is removed. So when you push a value, also write down the minimum **of the stack up to here**. When the value is popped, the note below it is correct again.

1. **push:** the new minimum is the smaller of `val` and the minimum stored at the current top. Push the pair (val, minimum).
2. **pop:** remove the top pair.
3. **top:** the first number of the top pair.
4. **getMin:** the second number of the top pair.

**On the example**, with each pair written as [value, minimum so far]:

```trace
title: push 5, 3, 7, 2, then getMin, pop, getMin
lang: cpp
st.push(5);
st.push(3);
st.push(7);
st.push(2);
st.getMin();
st.pop();
st.getMin();
===
1 | st=[[5,5]] | 5 is the only value, so the minimum is 5.
2 | st=[[5,5],[3,3]] | 3 is smaller than 5: the minimum is 3 from here on.
3 | st=[[5,5],[3,3],[7,3]] | 7 isn't smaller than 3: the minimum is still 3.
4 | st=[[5,5],[3,3],[7,3],[2,2]] | 2 is smaller than 3: the minimum is 2.
5 | returned=2 | Read the second number of the top pair.
6 | -returned st=[[5,5],[3,3],[7,3]] | Remove the top pair.
7 | returned=3 | The top pair says 3, and that's correct again.
```

```code
--- C++
class MinStack {
    vector<pair<int, int>> st;  // value, minimum so far

public:
    void push(int val) {
        int low = st.empty() ? val : min(val, st.back().second);
        st.push_back({val, low});
    }
    void pop() { st.pop_back(); }
    int top() { return st.back().first; }
    int getMin() { return st.back().second; }
};
--- Java
class MinStack {
    // value, minimum so far
    private final Deque<int[]> st = new ArrayDeque<>();

    public void push(int val) {
        int low = st.isEmpty() ? val : Math.min(val, st.peek()[1]);
        st.push(new int[] {val, low});
    }
    public void pop() { st.pop(); }
    public int top() { return st.peek()[0]; }
    public int getMin() { return st.peek()[1]; }
}
--- Python
class MinStack:
    def __init__(self):
        self.st = []  # (value, minimum so far)

    def push(self, val: int) -> None:
        low = min(val, self.st[-1][1]) if self.st else val
        self.st.append((val, low))

    def pop(self) -> None:
        self.st.pop()

    def top(self) -> int:
        return self.st[-1][0]

    def getMin(self) -> int:
        return self.st[-1][1]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(1)** for every operation | Each one touches only the top pair. |
| Space | **O(n)** | Two numbers for every value. |

This already meets every rule of the question, and it's the answer most people give. **What can still be saved:** the second number is often just a repeat of the one below it.

## 3. Optimal: one number per value

**Idea.** Keep the current minimum in **one** variable, `low`. The only difficult moment is a push that brings a **new** minimum, because the old one must not be lost. So instead of the value, push a special number that hides the **old** minimum:

`code = 2 · val − low`

Why is this recognisable? Here val is smaller than low, so the code is **even smaller than val**, and val is the new minimum. A normal value is never smaller than the minimum. So a number on the stack that's **below `low`** must be a code.

1. **push val:**
   - the stack is empty: push val and set `low = val`
   - `val >= low`: push val
   - `val < low`: push `2 · val − low`, then set `low = val`
2. **pop:** take the top number t. If `t < low`, it's a code: the old minimum was `2 · low − t`, so put that back into `low`.
3. **top:** if the top number is below `low`, the real value is `low` itself. Otherwise it's the top number.
4. **getMin:** return `low`.

> [!NOTE]
> Why does `2 · low − t` give the old minimum? When the code was made, t = 2 · val − old, and low became val. So 2 · low − t = 2 · val − (2 · val − old) = **old**.

### Dry run

```trace
title: push 5, 3, 7, 2, then pop three times
lang: cpp
st.push(5);
st.push(3);
st.push(7);
st.push(2);
st.getMin();
st.pop();
st.pop();
st.pop();
===
1 | st=[5] low=5 | The stack was empty: push 5 as it is. The minimum is 5.
2 | st=[5,1] low=3 | 3 < 5 is a new minimum: push the code 2 · 3 − 5 = 1, then low = 3.
3 | st=[5,1,7] | 7 >= 3: push 7 as it is.
4 | st=[5,1,7,1] low=2 | 2 < 3 is a new minimum: push the code 2 · 2 − 3 = 1, then low = 2.
5 | returned=2 | getMin just reads low.
6 | -returned st=[5,1,7] low=3 | The top is 1, below low = 2: a code. The old minimum is 2 · 2 − 1 = 3.
7 | st=[5,1] | The top is 7, not below low = 3: a normal value. low doesn't change.
8 | st=[5] low=5 | The top is 1, below low = 3: a code. The old minimum is 2 · 3 − 1 = 5.
```

```code
--- C++
class MinStack {
    vector<long long> st;
    long long low = 0;

public:
    void push(int val) {
        if (st.empty()) {
            st.push_back(val);
            low = val;
        } else if (val >= low) {
            st.push_back(val);
        } else {
            st.push_back(2LL * val - low);  // hides the old minimum
            low = val;
        }
    }
    void pop() {
        long long t = st.back();
        st.pop_back();
        if (t < low) low = 2 * low - t;
    }
    int top() { return st.back() < low ? low : st.back(); }
    int getMin() { return low; }
};
--- Java
class MinStack {
    private final Deque<Long> st = new ArrayDeque<>();
    private long low = 0;

    public void push(int val) {
        if (st.isEmpty()) {
            st.push((long) val);
            low = val;
        } else if (val >= low) {
            st.push((long) val);
        } else {
            st.push(2L * val - low);  // hides the old minimum
            low = val;
        }
    }
    public void pop() {
        long t = st.pop();
        if (t < low) low = 2 * low - t;
    }
    public int top() { return (int) Math.max(st.peek(), low); }
    public int getMin() { return (int) low; }
}
--- Python
class MinStack:
    def __init__(self):
        self.st = []
        self.low = 0

    def push(self, val: int) -> None:
        if not self.st:
            self.st.append(val)
            self.low = val
        elif val >= self.low:
            self.st.append(val)
        else:
            self.st.append(2 * val - self.low)  # hides the old minimum
            self.low = val

    def pop(self) -> None:
        t = self.st.pop()
        if t < self.low:
            self.low = 2 * self.low - t

    def top(self) -> int:
        return max(self.st[-1], self.low)

    def getMin(self) -> int:
        return self.low
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(1)** for every operation | One comparison and a little arithmetic. |
| Space | **O(n)** for the values, **O(1)** extra | One number per value, and the variable `low`. |

## Compare the approaches

| Approach | getMin | Extra space | When to use it |
| --- | --- | --- | --- |
| Search for the minimum | O(n) | O(1) | To state the idea. |
| Minimum at every level | O(1) | O(n) | Simple and safe. Write this one first. |
| **One number per value** | **O(1)** | **O(1)** | When the interviewer asks for less space. |

## Important points

> [!IMPORTANT]
> The key idea is in the second approach: in a stack, what lies **below** a value never changes while that value is there. So any fact about "everything up to here" can be saved at push time. It works for the maximum too.

> [!INTERVIEW]
> Give the pairs solution first and explain why one variable isn't enough. Offer the code trick only if you're asked to save space. It's harder to read, and harder to get right.

## Common mistakes

> [!MISTAKE]
> Using only one `min` variable and never restoring it. After the minimum is popped, `getMin` returns a value that's no longer there.

> [!MISTAKE]
> With a separate stack for the minimums, pushing only when `val < min`. If the same minimum is pushed twice, one pop removes it from both stacks, and the answer is wrong. Use `val <= min`.

> [!MISTAKE]
> Storing the codes in an `int`. `2 · val − low` can be too big for 32 bits. Use a 64-bit type.

## Check yourself

```quiz
You push 4, 6, 4 and 1 in the pairs solution. Which pairs are on the stack, from the bottom up?
+ [4, 4], [6, 4], [4, 4], [1, 1]
- [4, 4], [6, 6], [4, 4], [1, 1]
- [4, 1], [6, 1], [4, 1], [1, 1]
> The second number is the smallest value from the bottom up to that level. Above the first 4, the value 6 still has the minimum 4.
```
