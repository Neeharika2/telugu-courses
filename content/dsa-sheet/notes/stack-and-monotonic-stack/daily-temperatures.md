## Understand the problem

You get the temperature of every day, in order. For each day, answer this question: **how many days must you wait until it gets warmer?** If it never gets warmer, the answer is 0.

**Input:** an array `temps`. `temps[i]` is the temperature on day `i`. Days are counted from 0.

**Output:** an array `answer` of the same length. `answer[i]` is the number of days from day `i` to the **next warmer** day.

"Warmer" means really warmer. A day with the **same** temperature doesn't count.

### Example 1

```diagram
title: temps = [70, 68, 65, 72, 66, 75]
array temps: 70, 68, 65, 72, 66, 75 | on: 0 | hit: 3
text: Take day 0, with 70 degrees. Day 1 (68) and day 2 (65) are colder. Day 3 (72) is the first warmer one. That's 3 − 0 = **3** days of waiting.
```

Do the same for every day:

| Day `i` | `temps[i]` | Next warmer day | `answer[i]` |
| --- | --- | --- | --- |
| 0 | 70 | day 3 (72) | 3 − 0 = 3 |
| 1 | 68 | day 3 (72) | 3 − 1 = 2 |
| 2 | 65 | day 3 (72) | 3 − 2 = 1 |
| 3 | 72 | day 5 (75) | 5 − 3 = 2 |
| 4 | 66 | day 5 (75) | 5 − 4 = 1 |
| 5 | 75 | none | 0 |

So the output is `[3, 2, 1, 2, 1, 0]`.

Look at the days 0, 1 and 2: all three have the **same** next warmer day. That will be useful.

### Example 2

`temps = [60, 50, 40]` gives `[0, 0, 0]`. It only gets colder, so nobody finds a warmer day.

### Special inputs to keep in mind

- **Only one day:** the answer is `[0]`.
- **It always gets warmer:** every day waits 1 day, and only the last one gets 0.
- **Equal temperatures:** `[50, 50, 60]` gives `[2, 1, 0]`. The second 50 isn't warmer than the first.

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

### Storing indexes instead of values

The **index** is the position in the array. If you know the index, you can look up the value: `temps[i]`. But from the value alone, you don't know the position.

Here we need distances between days, so we'll put **indexes** on the stack. In the pictures, the temperature stands next to it in brackets:

```diagram
title: The stack stores 0, 1 and 2. The temperatures are only there to help you.
array temps: 70, 68, 65, 72, 66, 75 | on: 0, 1, 2
stack st: 0 (70), 1 (68), 2 (65)
```

## 1. Brute force: look ahead from every day

### The idea

For every day `i`, walk to the right, day by day, until you find a warmer one. If that's day `j`, the answer is `j - i`. If you reach the end, the answer stays 0.

### Why does it work?

We check the days in order, so the first warmer day we meet is the **next** one. We don't skip any day.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

vector<int> dailyTemperatures(vector<int> temps) {
    int n = temps.size();
    vector<int> answer(n, 0);                // 0 means: no warmer day
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {    // look at the later days
            if (temps[j] > temps[i]) {
                answer[i] = j - i;           // days of waiting
                break;                       // only the first one counts
            }
        }
    }
    return answer;
}

int main() {
    for (int days : dailyTemperatures({70, 68, 65, 72, 66, 75})) {
        cout << days << " ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.Arrays;

public class Main {
    static int[] dailyTemperatures(int[] temps) {
        int n = temps.length;
        int[] answer = new int[n];               // filled with 0: no warmer day
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {    // look at the later days
                if (temps[j] > temps[i]) {
                    answer[i] = j - i;           // days of waiting
                    break;                       // only the first one counts
                }
            }
        }
        return answer;
    }

    public static void main(String[] args) {
        int[] temps = {70, 68, 65, 72, 66, 75};
        System.out.println(Arrays.toString(dailyTemperatures(temps)));
    }
}
--- Python
def daily_temperatures(temps):
    n = len(temps)
    answer = [0] * n                 # 0 means: no warmer day
    for i in range(n):
        for j in range(i + 1, n):    # look at the later days
            if temps[j] > temps[i]:
                answer[i] = j - i    # days of waiting
                break                # only the first one counts
    return answer


print(daily_temperatures([70, 68, 65, 72, 66, 75]))
```

It prints `3 2 1 2 1 0`. (Java and Python put brackets and commas around it.)

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `answer(n, 0)` | starts with 0 for every day | days without a warmer one keep their 0 |
| loop over `i` | the day that asks | every day needs an answer |
| loop over `j`, from `i + 1` | the later days | the past doesn't count |
| `temps[j] > temps[i]` | is day `j` really warmer? | with `>=`, equal days would count |
| `answer[i] = j - i` | the distance in days | – |
| `break` | stops the inner loop | a later warm day would overwrite the answer |

### Dry run

The first three days in detail:

```diagram
title: Every day searches alone
step: Day 0 (70): look at 68, then 65, then 72. Three steps. answer[0] = 3
array temps: 70, 68, 65, 72, 66, 75 | at: i=0 j=3 | on: 0 | off: 1, 2 | hit: 3
step: Day 1 (68): look at 65, then 72. Two steps. answer[1] = 2
array temps: 70, 68, 65, 72, 66, 75 | at: i=1 j=3 | on: 1 | off: 2 | hit: 3
step: Day 2 (65): look at 72. One step. answer[2] = 1
array temps: 70, 68, 65, 72, 66, 75 | at: i=2 j=3 | on: 2 | hit: 3
text: Day 2 was looked at twice, and day 3 three times.
```

All the days:

| `i` | `temps[i]` | Days checked | `j` found | `answer[i]` |
| --- | --- | --- | --- | --- |
| 0 | 70 | 68, 65, 72 | 3 | 3 |
| 1 | 68 | 65, 72 | 3 | 2 |
| 2 | 65 | 72 | 3 | 1 |
| 3 | 72 | 66, 75 | 5 | 2 |
| 4 | 66 | 75 | 5 | 1 |
| 5 | 75 | none | – | 0 |

### Time and space

Let n be the number of days.

**Time: O(n²).** In the worst case it only gets colder. Then day 0 looks at n − 1 days, day 1 at n − 2 days, and so on. Together that's n × (n − 1) / 2 steps. For 100,000 days, it's about 5 billion: too slow.

**Space: O(1)** extra, besides the answer.

**The limitation:** every day searches alone. Days 0, 1 and 2 all walk to day 3, although one look at day 3 could answer all of them.

## 2. Optimal: a stack of days that wait

### The intuition

Turn the question around. Don't ask "when does it get warmer for this day?" Go through the days once, and ask for each new day: "**for which earlier days am I the answer?**"

Think of people who stand in a line and wait for somebody **taller** than themselves. A very tall person arrives. All the shorter people who were waiting have their answer at the same time, and they leave.

So we keep the days that still **wait** for a warmer day:

```diagram
title: Day 3 arrives with 72 degrees
array temps: 70, 68, 65, 72, 66, 75 | at: i=3 | hit: 3 | on: 0, 1, 2
stack still waiting: 0 (70), 1 (68), 2 (65)
text: 72 is warmer than 65, than 68 and than 70. So day 3 is the answer for all three of them.
```

### Why a stack?

Look at the temperatures that are waiting: 70, 68, 65. From the bottom to the top, they get **colder**. That's always so. If a warmer day had come after a colder one, the colder one would have got its answer, and it would be gone.

So the **coldest** day that waits is always on **top**. A new day compares itself with the top first:

- The new day is warmer than the top: the top has its answer. Pop it, and look at the next one.
- The new day isn't warmer than the top: then it isn't warmer than anybody below either, because they're all at least as warm. **Stop.**

We never have to look deeper than needed.

A stack whose values always go in one direction is called a **monotonic stack**. *Monotonic* means "only going one way".

### The steps

1. Fill `answer` with 0. Start with an empty stack `st`.
2. For every day `i`, from left to right:
   - While the stack isn't empty **and** day `i` is warmer than the day on top: pop that day, and set `answer[day] = i - day`.
   - Push `i`. It has to wait for its own warmer day now.
3. The days that are still on the stack at the end never found a warmer day. Their answer is already 0.

### The code

```code
--- C++
#include <iostream>
#include <stack>
#include <vector>
using namespace std;

vector<int> dailyTemperatures(vector<int> temps) {
    int n = temps.size();
    vector<int> answer(n, 0);            // 0 means: no warmer day
    stack<int> st;                       // days that still wait (indexes)
    for (int i = 0; i < n; i++) {
        while (!st.empty() && temps[i] > temps[st.top()]) {
            int day = st.top();          // day i is its answer
            st.pop();
            answer[day] = i - day;
        }
        st.push(i);                      // now day i has to wait
    }
    return answer;
}

int main() {
    for (int days : dailyTemperatures({70, 68, 65, 72, 66, 75})) {
        cout << days << " ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;

public class Main {
    static int[] dailyTemperatures(int[] temps) {
        int n = temps.length;
        int[] answer = new int[n];                // filled with 0: no warmer day
        Deque<Integer> st = new ArrayDeque<>();   // days that still wait (indexes)
        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && temps[i] > temps[st.peek()]) {
                int day = st.pop();               // day i is its answer
                answer[day] = i - day;
            }
            st.push(i);                           // now day i has to wait
        }
        return answer;
    }

    public static void main(String[] args) {
        int[] temps = {70, 68, 65, 72, 66, 75};
        System.out.println(Arrays.toString(dailyTemperatures(temps)));
    }
}
--- Python
def daily_temperatures(temps):
    n = len(temps)
    answer = [0] * n                 # 0 means: no warmer day
    st = []                          # days that still wait (indexes)
    for i in range(n):
        while st and temps[i] > temps[st[-1]]:
            day = st.pop()           # day i is its answer
            answer[day] = i - day
        st.append(i)                 # now day i has to wait
    return answer


print(daily_temperatures([70, 68, 65, 72, 66, 75]))
```

It prints `3 2 1 2 1 0`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `answer(n, 0)` | 0 for every day | days that never get warmer need it |
| `st` holds **indexes** | we know the day and its temperature | with values only, you can't calculate `i - day` |
| `!st.empty()` **first** | is anybody waiting? | the top of an empty stack would be read |
| `temps[i] > temps[st.top()]` | is today warmer than the day on top? | – |
| `while`, not `if` | answers **all** the colder days | only one waiting day would be answered |
| `answer[day] = i - day` | today's index minus its index | – |
| `st.push(i)` **after** the loop | today waits for its own warmer day | day `i` would never get an answer |

### Dry run

```diagram
title: The waiting days after each step
step: Day 0 (70): nobody waits. Push it.
stack st: 0 (70) | on: 0
step: Day 1 (68): not warmer than 70. Push it.
stack st: 0 (70), 1 (68) | on: 1
step: Day 2 (65): not warmer than 68. Push it.
stack st: 0 (70), 1 (68), 2 (65) | on: 2
step: Day 3 (72): warmer than 65, 68 and 70. Pop all three, then push day 3.
stack before: 0 (70), 1 (68), 2 (65)
stack pop: 0 (70), 1 (68)
stack pop: 0 (70)
stack pop:
stack push: 3 (72) | on: 0
text: answer[2] = 3 − 2 = 1, then answer[1] = 3 − 1 = 2, then answer[0] = 3 − 0 = 3.
step: Day 4 (66): not warmer than 72. Push it.
stack st: 3 (72), 4 (66) | on: 1
step: Day 5 (75): warmer than 66 and 72. Pop both, then push day 5.
stack before: 3 (72), 4 (66)
stack pop: 3 (72)
stack pop:
stack push: 5 (75) | on: 0
text: answer[4] = 5 − 4 = 1, then answer[3] = 5 − 3 = 2.
step: The end. Day 5 is still waiting, so answer[5] stays 0.
array answer: 3, 2, 1, 2, 1, 0 | hit: 0, 1, 2, 3, 4
```

Line by line, with the indexes that are really stored:

```trace
title: temps = [70, 68, 65, 72, 66, 75]
lang: cpp
vector<int> answer(n, 0);
stack<int> st;
for (int i = 0; i < n; i++) {
    while (!st.empty() && temps[i] > temps[st.top()]) {
        int day = st.top();
        st.pop();
        answer[day] = i - day;
    }
    st.push(i);
}
return answer;
===
1 | temps=[70,68,65,72,66,75] answer=[0,0,0,0,0,0] | Every answer starts with 0.
2 | st=[] | No day is waiting yet. The top will be on the right.
3 | i=0@temps | Day 0 has 70 degrees.
4 | | The stack is empty, so the loop doesn't run.
9 | st=[0] | Day 0 waits.
3 | i=1@temps | Day 1 has 68 degrees.
4 | | The top is day 0 with 70. 68 isn't warmer.
9 | st=[0,1] | Day 1 waits too.
3 | i=2@temps | Day 2 has 65 degrees.
4 | | The top is day 1 with 68. 65 isn't warmer.
9 | st=[0,1,2] | Day 2 waits too.
3 | i=3@temps | Day 3 has 72 degrees.
4 | | The top is day 2 with 65. 72 is warmer.
5 | day=2 | Day 2 gets its answer.
6 | st=[0,1] | It doesn't wait any more.
7 | answer[2]=1 | 3 − 2 = 1 day of waiting.
4 | -day | The new top is day 1 with 68. 72 is warmer.
5 | day=1 | Day 1 gets its answer.
6 | st=[0] | It doesn't wait any more.
7 | answer[1]=2 | 3 − 1 = 2 days.
4 | -day | The new top is day 0 with 70. 72 is warmer.
5 | day=0 | Day 0 gets its answer.
6 | st=[] | Nobody waits now.
7 | answer[0]=3 | 3 − 0 = 3 days.
4 | -day | The stack is empty: stop.
9 | st=[3] | Day 3 waits for something warmer than 72.
3 | i=4@temps | Day 4 has 66 degrees.
4 | | The top is day 3 with 72. 66 isn't warmer.
9 | st=[3,4] | Day 4 waits.
3 | i=5@temps | Day 5 has 75 degrees.
4 | | The top is day 4 with 66. 75 is warmer.
5 | day=4 | Day 4 gets its answer.
6 | st=[3] | Take it off.
7 | answer[4]=1 | 5 − 4 = 1 day.
4 | -day | The new top is day 3 with 72. 75 is warmer.
5 | day=3 | Day 3 gets its answer.
6 | st=[] | Take it off.
7 | answer[3]=2 | 5 − 3 = 2 days.
4 | -day | The stack is empty: stop.
9 | st=[5] | Day 5 waits, but no day comes after it.
11 | -i | Return the answers. Day 5 keeps its 0.
```

### Why does it work?

**Why is `i` the NEXT warmer day for a popped day, and not a later one?** The popped day was on the stack the whole time. If a warmer day had come earlier, it would have popped it already. So day `i` is the first.

**Why may we stop at the first day that isn't colder?** From the bottom to the top, the waiting days never get warmer. If today can't beat the top, it can't beat the days below.

### Time and space

**Time: O(n).** There's a loop inside a loop, but count the **pushes and pops**. Every day is pushed exactly once, and popped at most once. So over the whole run, there are at most n pushes and n pops, together 2 × n. One day may pop many others, but those days never come back.

**Space: O(n).** If it only gets colder, all the days wait on the stack.

## The same idea: Next Greater Element

A close relative is LeetCode 496. You get two arrays. Every number of `nums1` is also in `nums2`, and all the numbers are different. For every number of `nums1`, find the **first greater number to its right** in `nums2`. If there's none, the answer is −1.

```diagram
title: nums1 = [4, 1, 2] and nums2 = [1, 3, 4, 2]
array nums2: 1, 3, 4, 2
text: 4 has nothing greater on its right: **−1**. After 1 comes 3: **3**. 2 is the last number: **−1**. The output is [−1, 3, −1].
```

It's the same stack. There are only two differences:

1. We want the greater **value**, not the distance. So the stack can hold the values themselves.
2. First we find the answer for **every** number of `nums2`, and store it in a **hash map**. A hash map stores pairs: you give it a key, and it finds the value that belongs to it, in about one step. Here the key is the number, and the value is its next greater number.

```code
--- C++
#include <iostream>
#include <stack>
#include <unordered_map>
#include <vector>
using namespace std;

vector<int> nextGreaterElement(vector<int> nums1, vector<int> nums2) {
    unordered_map<int, int> nextGreater;     // number -> its next greater number
    stack<int> st;                           // numbers that still wait
    for (int x : nums2) {
        while (!st.empty() && x > st.top()) {
            nextGreater[st.top()] = x;       // x is the answer for the top
            st.pop();
        }
        st.push(x);
    }

    vector<int> answer;
    for (int x : nums1) {
        answer.push_back(nextGreater.count(x) ? nextGreater[x] : -1);
    }
    return answer;
}

int main() {
    for (int x : nextGreaterElement({4, 1, 2}, {1, 3, 4, 2})) {
        cout << x << " ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;
import java.util.HashMap;
import java.util.Map;

public class Main {
    static int[] nextGreaterElement(int[] nums1, int[] nums2) {
        Map<Integer, Integer> nextGreater = new HashMap<>();   // number -> its next greater number
        Deque<Integer> st = new ArrayDeque<>();                // numbers that still wait
        for (int x : nums2) {
            while (!st.isEmpty() && x > st.peek()) {
                nextGreater.put(st.pop(), x);    // x is the answer for the top
            }
            st.push(x);
        }

        int[] answer = new int[nums1.length];
        for (int i = 0; i < nums1.length; i++) {
            answer[i] = nextGreater.getOrDefault(nums1[i], -1);
        }
        return answer;
    }

    public static void main(String[] args) {
        int[] nums1 = {4, 1, 2};
        int[] nums2 = {1, 3, 4, 2};
        System.out.println(Arrays.toString(nextGreaterElement(nums1, nums2)));
    }
}
--- Python
def next_greater_element(nums1, nums2):
    next_greater = {}                # number -> its next greater number
    st = []                          # numbers that still wait
    for x in nums2:
        while st and x > st[-1]:
            next_greater[st.pop()] = x   # x is the answer for the top
        st.append(x)

    return [next_greater.get(x, -1) for x in nums1]


print(next_greater_element([4, 1, 2], [1, 3, 4, 2]))
```

It prints `-1 3 -1`.

```diagram
title: The stack and the map while reading nums2
step: Read 1: nobody waits, so push it
stack st: 1 | on: 0
step: Read 3: it's greater than 1. Pop 1 and store 1 → 3. Push 3.
stack st: 3 | on: 0
map nextGreater: 1 > 3 | on: 0
step: Read 4: it's greater than 3. Pop 3 and store 3 → 4. Push 4.
stack st: 4 | on: 0
map nextGreater: 1 > 3, 3 > 4 | on: 1
step: Read 2: it isn't greater than 4. Push it.
stack st: 4, 2 | on: 1
map nextGreater: 1 > 3, 3 > 4
text: 4 and 2 are still waiting, so they're not in the map. Looking them up gives **−1**.
```

With n numbers in `nums2` and m in `nums1`, it takes **O(n + m)** time and **O(n)** space.

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Look ahead from every day | O(n²) | O(1) | to explain the problem |
| **Stack of waiting days** | **O(n)** | **O(n)** | **the expected answer** |

## Edge cases

### It only gets colder: [60, 50, 40]

```diagram
title: Everybody waits forever
stack day 0: 0 (60) | on: 0
stack day 1: 0 (60), 1 (50) | on: 1
stack day 2: 0 (60), 1 (50), 2 (40) | on: 2
text: Nothing is ever popped. All the answers stay 0: **[0, 0, 0]**.
```

### It always gets warmer: [40, 50, 60]

```diagram
title: Each day answers the one before
stack day 0: 0 (40) | on: 0
stack day 1: 1 (50) | on: 0
stack day 2: 2 (60) | on: 0
text: Every new day pops the one before it, after 1 day: **[1, 1, 0]**.
```

### Equal temperatures: [50, 50, 60]

```diagram
title: 50 isn't warmer than 50
stack day 0: 0 (50) | on: 0
stack day 1: 0 (50), 1 (50) | on: 1
stack day 2: 2 (60) | on: 0
text: The second 50 doesn't pop the first one. Day 2 answers both: **[2, 1, 0]**.
```

## Common mistakes

> [!MISTAKE]
> **Storing temperatures instead of indexes.** Then you can't calculate how many days passed. From an index you always get the temperature with `temps[i]`.

> [!MISTAKE]
> **Writing `if` instead of `while`.** One warm day may be the answer for many waiting days. With `if`, day 3 would only answer day 2.

> [!MISTAKE]
> **Using `>=`.** A day with the same temperature isn't warmer. For `[50, 50, 60]`, you'd get `[1, 1, 0]`, which is wrong.

> [!MISTAKE]
> **Checking the top before `empty()`.** In `!st.empty() && …`, the left side is checked first. If it's false, the right side isn't looked at. The order protects you.

> [!MISTAKE]
> **Pushing only when nothing was popped.** Every day must be pushed, because every day waits for its own answer.

## In an interview

### How to recognise it

- For each element: the **next greater**, next smaller, previous greater or previous smaller one.
- "How long until …", "how far to the next …".
- The simple solution looks to the right from every element.

### What to say

1. "For each day I could look ahead, but that's O(n²), because many days look at the same later days."
2. "Instead I keep the days that still wait on a stack. Their temperatures go down towards the top."
3. "A new day pops every colder day, and it's the answer for all of them."
4. "Every day is pushed once and popped at most once, so it's O(n)."

### Questions they may ask next

**"What if you need the next SMALLER value?"** Turn the comparison around: pop while the new value is smaller than the top. Then the values on the stack go up.

**"What if the array is a circle?"** (Next Greater Element II.) Go through the array twice, with the index `i % n`.

**"Can you do it without the stack?"** Yes. Go from right to left, and use the answers you already have to jump. If day `j` isn't warmer, its next candidate is day `j + answer[j]`. That needs only O(1) extra space.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Next Greater Element II | the same stack on a circular array |
| Online Stock Span | looks to the left, for the previous greater value |
| Largest Rectangle in Histogram | the next and the previous smaller value |
| Trapping Rain Water | can be solved with the same kind of stack |

## Check yourself

```quiz
temps = [30, 40, 35, 50]. What is the answer?
- [1, 1, 1, 0]
+ [1, 2, 1, 0]
- [10, 10, 15, 0]
> 40 waits for 50, which is 2 days later: day 2 (35) is colder. We count days, not degrees.
```

```quiz
Which temperature is on top of the stack?
+ The coldest of the days that wait
- The warmest of the days that wait
- Always the first day
> From the bottom to the top, the waiting days never get warmer. So the coldest one is on top.
```

```quiz
Why do we store indexes?
- They are smaller numbers
+ We need the distance between two days
- A stack can't hold temperatures
> answer[day] = i - day needs both positions. The temperature can be looked up with the index.
```

```quiz
One day can pop many others. Why is the whole thing still O(n)?
- Because the stack is always small
+ Because every day is pushed once and popped at most once
- Because the inner loop runs only once per day
> Count all the pops together: there can't be more pops than pushes, and there are n pushes.
```

```quiz
After the loop, two days are still on the stack. What is their answer?
- The number of days until the end
+ 0
- −1
> They never found a warmer day. The array was filled with 0 at the start, so nothing has to be done.
```
