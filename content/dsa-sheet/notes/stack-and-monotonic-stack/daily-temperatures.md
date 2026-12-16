## The problem

`temps[i]` is the temperature on day i. For every day, find **how many days you have to wait** for a warmer one. If no warmer day comes, the answer is 0.

> [!EXAMPLE]
> **Input:** temps = [70, 72, 69, 68, 75, 71]
>
> **Output:** [1, 3, 2, 1, 0, 0]
>
> Day 1 has 72 degrees. The next warmer day is day 4 with 75, which is 4 − 1 = **3** days later.

This is the **Next Greater Element** problem. There you return the greater **value**, and here you return the **distance** to it.

## 1. Brute force: look ahead from every day

**Idea.** For each day, walk to the right until you find a warmer one.

1. For each day i, check the days j = i + 1, i + 2, …
2. At the first j with `temps[j] > temps[i]`, write `ans[i] = j - i` and stop.
3. If there's none, `ans[i]` stays 0.

**On the example:** day 0 (70): day 1 has 72 → 1. Day 1 (72): 69 no, 68 no, 75 yes → 3. Day 2 (69): 68 no, 75 yes → 2. Day 3 (68): 75 yes → 1. Days 4 and 5 find nothing → 0.

```code
--- C++
vector<int> dailyTemperatures(vector<int>& temps) {
    int n = temps.size();
    vector<int> ans(n, 0);
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (temps[j] > temps[i]) {
                ans[i] = j - i;
                break;
            }
        }
    }
    return ans;
}
--- Java
static int[] dailyTemperatures(int[] temps) {
    int n = temps.length;
    int[] ans = new int[n];
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (temps[j] > temps[i]) {
                ans[i] = j - i;
                break;
            }
        }
    }
    return ans;
}
--- Python
def daily_temperatures(temps: list[int]) -> list[int]:
    n = len(temps)
    ans = [0] * n
    for i in range(n):
        for j in range(i + 1, n):
            if temps[j] > temps[i]:
                ans[i] = j - i
                break
    return ans
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | If it gets colder every day, each day looks at all the days after it. |
| Space | **O(1)** | Besides the answer. |

**What slows it down:** the same days are looked at again and again. Days 1, 2 and 3 all walk to day 4 **on their own**. Day 4 could answer all three at once.

## 2. Optimal: a stack of waiting days

**Idea.** Turn it around. Don't ask "which day will be warmer than me?". When a new day arrives, ask "**which earlier days were waiting for me?**"

Keep the days that have no answer yet on a stack. A new day answers all the **colder** days on top.

Why is it enough to look at the top? The waiting temperatures never go **up** from the bottom to the top: a warmer day would have answered the colder ones below it. So the top is always the **coldest** waiting day. If today isn't warmer than the top, it isn't warmer than any of the others.

```boxes
title: just before day 4 (75 degrees)
bottom = day 1 : 72 degrees
middle = day 2 : 69 degrees
top = day 3 : 68 degrees : the coldest one is on top
```

1. Go through the days from left to right. The stack holds **indexes**.
2. While the stack isn't empty and today is warmer than the day at the top:
   - pop that day, j
   - its answer is `i - j`
3. Push today: it waits for a warmer day now.
4. Days that are still on the stack at the end keep the answer 0.

### Dry run

```trace
title: temps = [70, 72, 69, 68, 75, 71]
lang: cpp
vector<int> ans(n, 0);
stack<int> st;
for (int i = 0; i < n; i++) {
    while (!st.empty() && temps[i] > temps[st.top()]) {
        int j = st.top();
        st.pop();
        ans[j] = i - j;
    }
    st.push(i);
}
return ans;
===
1 | temps=[70,72,69,68,75,71] ans=[0,0,0,0,0,0] | Every answer starts at 0.
2 | st=[] | st holds the days that are still waiting.
9 | i=0@temps st=[0] | Nobody is waiting. Day 0 (70) starts to wait.
4 | i=1@temps | 72 is warmer than 70, the day at the top.
6 | j=0 st=[] | Pop day 0.
7 | ans[0]=1 | It waited 1 − 0 = 1 day.
9 | -j st=[1] | Day 1 (72) waits.
4 | i=2@temps | 69 isn't warmer than 72: nobody gets an answer.
9 | st=[1,2] | Day 2 (69) waits.
4 | i=3@temps | 68 isn't warmer than 69.
9 | st=[1,2,3] | Day 3 (68) waits.
4 | i=4@temps | 75 is warmer than 68, the day at the top.
6 | j=3 st=[1,2] | Pop day 3.
7 | ans[3]=1 | It waited 4 − 3 = 1 day.
6 | j=2 st=[1] | 75 is warmer than 69 too: pop day 2.
7 | ans[2]=2 | It waited 4 − 2 = 2 days.
6 | j=1 st=[] | 75 is warmer than 72 too: pop day 1.
7 | ans[1]=3 | It waited 4 − 1 = 3 days.
9 | -j st=[4] | Day 4 (75) waits.
4 | i=5@temps | 71 isn't warmer than 75.
9 | st=[4,5] | Day 5 (71) waits.
11 | -i | No days are left. Days 4 and 5 keep the answer 0. Return ans.
```

```code
--- C++
vector<int> dailyTemperatures(vector<int>& temps) {
    int n = temps.size();
    vector<int> ans(n, 0);
    stack<int> st;  // days that are still waiting
    for (int i = 0; i < n; i++) {
        while (!st.empty() && temps[i] > temps[st.top()]) {
            int j = st.top();
            st.pop();
            ans[j] = i - j;
        }
        st.push(i);
    }
    return ans;
}
--- Java
static int[] dailyTemperatures(int[] temps) {
    int n = temps.length;
    int[] ans = new int[n];
    Deque<Integer> st = new ArrayDeque<>();  // days that are still waiting
    for (int i = 0; i < n; i++) {
        while (!st.isEmpty() && temps[i] > temps[st.peek()]) {
            int j = st.pop();
            ans[j] = i - j;
        }
        st.push(i);
    }
    return ans;
}
--- Python
def daily_temperatures(temps: list[int]) -> list[int]:
    ans = [0] * len(temps)
    st = []  # days that are still waiting
    for i, t in enumerate(temps):
        while st and t > temps[st[-1]]:
            j = st.pop()
            ans[j] = i - j
        st.append(i)
    return ans
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Every day is pushed once and popped at most once. |
| Space | **O(n)** | If it gets colder every day, all the days wait on the stack. |

## From distance to value: Next Greater Element

For the next greater **value**, only two lines change:

- start with **-1** instead of 0: `vector<int> ans(n, -1)`
- write the value instead of the distance: `ans[j] = temps[i]`

On the example this gives [72, 75, 75, 75, -1, -1]. **Next Greater Element I** (LeetCode 496) asks for these values for only some of the numbers, so store them in a hash map.

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Look ahead from every day | O(n²) | O(1) | To state the idea. |
| **Stack of waiting days** | **O(n)** | **O(n)** | The expected answer. |

## Important points

> [!IMPORTANT]
> Why O(n), with a loop inside a loop? Count the pops, not the loops. A day can be popped only once, so the inner loop runs at most n times **in total**, not n times per day.

> [!TIP]
> "The next bigger", "the next smaller", "how long until …": these words point to a monotonic stack.

> [!INTERVIEW]
> Say out loud what the stack holds: "the days that are still waiting for a warmer one, coldest on top". If you can say that, the code follows from it.

## Common mistakes

> [!MISTAKE]
> Pushing temperatures instead of indexes. You then know that a warmer day came, but not how many days it took.

> [!MISTAKE]
> Using `>=` instead of `>`. A day with the **same** temperature isn't warmer, so it must not end the waiting.

> [!MISTAKE]
> Using `if` instead of `while`. One warm day can answer **several** waiting days, like day 4 in the example.

## Check yourself

```quiz
temps = [60, 58, 55, 59]. When day 3 (59 degrees) arrives, which days get their answer?
- Only day 2
+ Days 2 and 1
- Days 2, 1 and 0
> 59 is warmer than 55 and 58, so days 2 and 1 are popped. It isn't warmer than 60, so day 0 keeps waiting.
```
