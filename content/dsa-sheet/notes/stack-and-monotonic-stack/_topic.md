## What is a stack?

Think of a pile of plates. You put a new plate on **top**, and you take the **top** plate off first. The last one in is the first one out: **LIFO**.

| Operation | What it does | Cost |
| --- | --- | --- |
| push | put a value on top | O(1) |
| pop | take the top value off | O(1) |
| top (or peek) | look at the top value | O(1) |
| empty | is anything in there? | O(1) |

```code
--- C++
stack<int> st;
st.push(5);
st.push(8);
int x = st.top();       // 8: look at the top
st.pop();               // removes 8, returns nothing
bool e = st.empty();    // false: 5 is still there
--- Java
Deque<Integer> st = new ArrayDeque<>();
st.push(5);
st.push(8);
int x = st.peek();          // 8: look at the top
st.pop();                   // removes 8 (and returns it)
boolean e = st.isEmpty();   // false: 5 is still there
--- Python
st = []
st.append(5)
st.append(8)
x = st[-1]       # 8: look at the top
st.pop()         # removes 8 (and returns it)
e = not st       # False: 5 is still there
```

> [!TIP]
> In Java, use `ArrayDeque` instead of the old `Stack` class. It's faster, and it's what the Java documentation recommends.

## Tool 1: the last thing I opened

Use a stack when the **most recent** unfinished thing must be finished **first**. Brackets work like this: in `{[`, the `[` must be closed before the `{`.

1. Something is started: push it.
2. Something is finished: it belongs to the **top**. Pop it.

Used in **Valid Parentheses**, **Evaluate Reverse Polish Notation** and **Decode String**.

## Tool 2: the monotonic stack

A common question: for each number, where is the **next greater** one to its right? Checking every pair takes O(n²).

Keep a stack of numbers that are **still waiting** for their answer. When a new number arrives, it's the answer for every smaller number on top of the stack.

```trace
title: next greater element in [4, 2, 6, 3]
lang: cpp
vector<int> ans(n, -1);
stack<int> st;
for (int i = 0; i < n; i++) {
    while (!st.empty() && nums[i] > nums[st.top()]) {
        ans[st.top()] = nums[i];
        st.pop();
    }
    st.push(i);
}
===
1 | nums=[4,2,6,3] ans=[-1,-1,-1,-1] | -1 means: nothing greater found.
2 | st=[] | The stack holds the indexes of the numbers that are still waiting.
8 | i=0@nums st=[0] | 4 has to wait.
4 | i=1@nums | 2 isn't greater than 4, so it doesn't help anyone.
8 | st=[0,1] | 2 has to wait too.
4 | i=2@nums | 6 is greater than 2, the number at the top.
5 | ans[1]=6 | The next greater number after 2 is 6.
6 | st=[0] | 2 has its answer: pop it.
4 | | 6 is also greater than 4.
5 | ans[0]=6 | The next greater number after 4 is 6.
6 | st=[] | 4 has its answer: pop it.
8 | st=[2] | 6 has to wait.
4 | i=3@nums | 3 isn't greater than 6.
8 | st=[2,3] | 3 has to wait.
3 | -i | The array ends. 6 and 3 are still waiting, so their answer stays -1.
```

The waiting numbers always go **down** from the bottom to the top of the stack: 6, then 3. That's why it's called **monotonic**, which means "always in one direction".

> [!NOTE]
> There's a loop inside a loop, but the time is **O(n)**. Every index is pushed once and popped at most once, so there are at most 2n stack operations in total.

## Tool 3: the deque

A **deque** lets you add and remove at **both** ends. With it, the waiting numbers can also leave from the front, when they become too old. That gives the biggest number of every window, as in **Sliding Window Maximum**.

## Which tool for which question?

| The question asks for | Use |
| --- | --- |
| matching pairs, nested things, undoing the last step | a plain stack |
| the next or previous **greater** element | a stack whose values go down |
| the next or previous **smaller** element | a stack whose values go up |
| the maximum of every window | a deque |

## Common mistakes

> [!MISTAKE]
> Reading the top of an empty stack. Always check `empty()` first, and check it on the **left** side of the `&&`.

> [!MISTAKE]
> Storing values when you need distances. With **indexes** on the stack you can get both: the position, and the value with `nums[index]`.

> [!MISTAKE]
> In C++, expecting `pop()` to return the value. It returns nothing: read `top()` first, then pop.

## Quick check

```quiz
You push 1, 2 and 3, pop once, then push 4. What do you get if you now pop everything, one by one?
- 1, 2, 4
+ 4, 2, 1
- 4, 3, 2, 1
> The first pop removes 3. The stack is then 1, 2, and 4 goes on top. The last one in comes out first.
```
