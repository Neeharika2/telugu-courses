## Understand the problem

A computer has a list of tasks. Every task is a letter from A to Z, and takes exactly **one interval** of time. You may do the tasks in any order.

There's one rule: after a task, the computer needs a break of `n` intervals before it can do **the same letter** again. This break is called the **cooldown**. During the cooldown, it can do other letters. If there's nothing that it may do, it waits. A waiting interval is called **idle**.

How many intervals does it need at least, until all the tasks are done?

**Input:** `tasks`, a list of letters, and `n`, the cooldown (0 or more).

**Output:** one number, the smallest number of intervals. Idle intervals count, too.

### Example 1

```diagram
title: tasks = A, A, A, B, B, C and n = 2
array plan: A, B, C, A, B, idle, A | on: 0, 3, 6 | off: 5
text: The numbers below are the intervals. Between two A's there are always 2 other intervals. In interval 5, only an A is left, but it isn't allowed yet. So the computer waits. The output is **7**.
```

### Example 2

```diagram
title: tasks = A, A, B, B, C, C, D, D and n = 1
array plan: A, B, C, D, A, B, C, D
text: There are enough different letters, so nobody has to wait. 8 tasks need 8 intervals. The output is **8**.
```

### What does the cooldown mean exactly?

```diagram
title: n = 2: when may the next A come?
array plan: A, x, x, A | on: 0 | hit: 3 | off: 1, 2
text: The A in interval 0 needs 2 intervals of break: 1 and 2. The next A can come in interval 3. That's **n + 1** later, and not n.
```

### Special inputs to keep in mind

- **n = 0:** no break is needed. The answer is the number of tasks.
- **Only one kind of letter:** A, A, A with n = 2 needs a lot of waiting: A, idle, idle, A, idle, idle, A.
- **All the letters are different:** nobody ever waits.

## What you need to know first

### Only the counts matter

We only return a number, and not the plan. So the order in the input doesn't matter. All we need is how often every letter appears:

```diagram
title: Counting the letters of A, A, A, B, B, C
map count: A > 3, B > 2, C > 1
```

There are only 26 letters, so an array with 26 places is enough. `letter - 'A'` gives the index: A is 0, B is 1, C is 2, and so on.

### The most frequent letter is the problem

Which letter should come first? The one with the **most copies left**, because it needs the most breaks. If we leave it for later, its copies are alone at the end, and there's nothing to fill their breaks with:

```diagram
title: A, A, A, B, B, C with n = 2
step: Bad: start with the rare letters
array plan: C, B, A, idle, B, A, idle, idle, A | off: 3, 6, 7
text: 9 intervals. In the end, only A's are left.
step: Good: always take the letter with the most copies left
array plan: A, B, C, A, B, idle, A | off: 5
text: 7 intervals.
```

A method that always takes what looks best right now is called **greedy**.

### A heap, in short

A **heap** keeps its most important value at the top, even while values come and go. There are two kinds:

```diagram
title: The same values in a min-heap and in a max-heap
tree min-heap: 2, 3, 8, 10, 5 | hit: 0
tree max-heap: 10, 8, 5, 2, 3 | hit: 0
text: In a **min-heap**, the smallest value is at the top, and every parent is at most as big as its children. In a **max-heap**, it's the other way round. The rest isn't sorted: only the top is certain.
```

| Operation | C++ | Java | Python | Time |
| --- | --- | --- | --- | --- |
| add | `push(x)` | `add(x)` | `heappush(h, x)` | O(log n) |
| look at the top | `top()` | `peek()` | `h[0]` | O(1) |
| take out the top | `pop()` | `poll()` | `heappop(h)` | O(log n) |

- **C++** has a max-heap: `priority_queue<int>`. For a min-heap, you write `priority_queue<int, vector<int>, greater<int>>`.
- **Java and Python** have a min-heap. For a max-heap, the order is turned around: `Collections.reverseOrder()` in Java, and a minus sign in front of every value in Python.

If heaps are new to you, read [Last Stone Weight](/courses/data-structures-and-algorithms/heaps-and-priority-queues/last-stone-weight) first. It shows step by step how values climb and sink.

## 1. Brute force: play every interval

### The idea

Do what the computer does. Go through the time, interval by interval. Every time, look at all 26 letters: which of them are allowed now? Take the one with the most copies left. If none is allowed, wait.

### The steps

1. Count every letter.
2. For every letter, remember `ready`: the first interval in which it's allowed again. At the start, that's 0.
3. Repeat, until all the tasks are done:
   - Among the letters with copies left and `ready <= time`, find the one with the most copies.
   - If there's one: do it. One copy less, and `ready = time + n + 1`.
   - The time moves on by 1, also if we had to wait.

### Why does it work?

We never break the rule, because we only take letters that are ready. And we never wait if something is allowed. By taking the letter with the most copies, we keep the counts as equal as possible. That leaves the most different letters for the breaks later.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

int leastInterval(const vector<char>& tasks, int n) {
    vector<int> count(26), ready(26);            // 26 zeros each
    for (char task : tasks) count[task - 'A']++;
    int left = tasks.size();                     // tasks still to do
    int time = 0;
    while (left > 0) {
        int best = -1;                           // -1: nothing is allowed
        for (int c = 0; c < 26; c++) {
            if (count[c] == 0 || ready[c] > time) continue;
            if (best == -1 || count[c] > count[best]) best = c;
        }
        if (best != -1) {
            count[best]--;
            left--;
            ready[best] = time + n + 1;          // allowed again from here
        }
        time++;                                  // also when we wait
    }
    return time;
}

int main() {
    cout << leastInterval({'A', 'A', 'A', 'B', 'B', 'C'}, 2) << "\n";
    return 0;
}
--- Java
public class Main {
    static int leastInterval(char[] tasks, int n) {
        int[] count = new int[26], ready = new int[26];
        for (char task : tasks) count[task - 'A']++;
        int left = tasks.length;                     // tasks still to do
        int time = 0;
        while (left > 0) {
            int best = -1;                           // -1: nothing is allowed
            for (int c = 0; c < 26; c++) {
                if (count[c] == 0 || ready[c] > time) continue;
                if (best == -1 || count[c] > count[best]) best = c;
            }
            if (best != -1) {
                count[best]--;
                left--;
                ready[best] = time + n + 1;          // allowed again from here
            }
            time++;                                  // also when we wait
        }
        return time;
    }

    public static void main(String[] args) {
        System.out.println(leastInterval("AAABBC".toCharArray(), 2));
    }
}
--- Python
def least_interval(tasks, n):
    count = [0] * 26
    ready = [0] * 26
    for task in tasks:
        count[ord(task) - ord("A")] += 1
    left = len(tasks)                            # tasks still to do
    time = 0
    while left > 0:
        best = -1                                # -1: nothing is allowed
        for c in range(26):
            if count[c] == 0 or ready[c] > time:
                continue
            if best == -1 or count[c] > count[best]:
                best = c
        if best != -1:
            count[best] -= 1
            left -= 1
            ready[best] = time + n + 1           # allowed again from here
        time += 1                                # also when we wait
    return time


print(least_interval(list("AAABBC"), 2))
```

It prints `7`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `count[c] == 0` | no copies left: skip the letter | we'd do tasks that don't exist |
| `ready[c] > time` | still in its cooldown: skip | we'd break the rule |
| `count[c] > count[best]` | the most copies left wins | we'd get plans with more waiting |
| `time + n + 1` | n intervals of break, then it's allowed | with `+ n`, the break is one too short |
| `time++` for every round | idle intervals count, too | the loop would never end |

### Dry run: A, A, A, B, B, C with n = 2

| time | Copies left before | Allowed now | We do | Next allowed |
| --- | --- | --- | --- | --- |
| 0 | A 3, B 2, C 1 | A, B, C | **A** | A from 3 |
| 1 | A 2, B 2, C 1 | B, C | **B** | B from 4 |
| 2 | A 2, B 1, C 1 | C | **C** | – |
| 3 | A 2, B 1 | A | **A** | A from 6 |
| 4 | A 1, B 1 | B | **B** | – |
| 5 | A 1 | nothing | **idle** | – |
| 6 | A 1 | A | **A** | – |

After interval 6, no task is left. The time is **7**.

### Time and space

Let N be the number of tasks, and T the answer.

**Time: O(26 · T).** In every interval, we look at 26 letters. T can be much bigger than N: with 1,000 A's and n = 100, we'd wait almost 100,000 times.

**Space: O(1).** Two arrays with 26 places, no matter how many tasks there are.

**The limitation:** we look at every interval one by one, even when we only wait.

## 2. Better: whole rounds with a max-heap

### The idea

Cut the time into **rounds** of n + 1 intervals. Inside one round, every letter appears at most once. If a letter is at the same place or later in the next round, its break is long enough.

```diagram
title: Rounds of n + 1 = 3 intervals
array round 1: A, B, C
array round 2: A, B, idle | off: 2
array round 3: A
text: From an A to the next A, it's exactly one round: 3 intervals. The last round doesn't have to be filled. It ends with the last task.
```

For every round, we take the n + 1 letters with the **most copies left**. A max-heap with the counts gives us those.

We don't even need the letters in the heap. The counts are enough.

### The steps

1. Count the letters, and push all the counts into a max-heap.
2. While the heap isn't empty, play one round:
   - Pop up to n + 1 counts. For each one, one copy is done. If some are left, put the rest on a waiting list.
   - After the round, push the waiting list back into the heap.
   - Is the heap empty now? Then this was the last round, and only the used intervals count. Otherwise, the whole round counts: n + 1.

### Why does it work?

**Why a waiting list?** If we pushed the rest back immediately, the same letter could be popped twice in one round. That would break the rule.

**Is the break always long enough?** In every round, the letters come in the order of their copies. If A is before B in one round, A had at least as many copies. Both lose one, so A can stay before B in the next round as well. A letter moves forward only if one in front of it is finished, and with ties we can choose the same order again. A letter in front is finished only if it had 1 copy left. But then all the letters behind it had 1 copy, too, and they're finished as well. So nobody moves to an earlier place, and the break is always at least n.

### The code

```code
--- C++
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int leastInterval(const vector<char>& tasks, int n) {
    vector<int> count(26);
    for (char task : tasks) count[task - 'A']++;
    priority_queue<int> heap;                    // copies left, the most on top
    for (int c : count) {
        if (c > 0) heap.push(c);
    }
    int time = 0;
    while (!heap.empty()) {                      // one round
        vector<int> waiting;
        int used = 0;
        while (used <= n && !heap.empty()) {
            int left = heap.top() - 1;           // one copy is done
            heap.pop();
            used++;
            if (left > 0) waiting.push_back(left);
        }
        for (int left : waiting) heap.push(left);
        time += heap.empty() ? used : n + 1;     // the last round can be short
    }
    return time;
}

int main() {
    cout << leastInterval({'A', 'A', 'A', 'B', 'B', 'C'}, 2) << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.PriorityQueue;

public class Main {
    static int leastInterval(char[] tasks, int n) {
        int[] count = new int[26];
        for (char task : tasks) count[task - 'A']++;
        PriorityQueue<Integer> heap =                // copies left, the most on top
            new PriorityQueue<>(Collections.reverseOrder());
        for (int c : count) {
            if (c > 0) heap.add(c);
        }
        int time = 0;
        while (!heap.isEmpty()) {                    // one round
            List<Integer> waiting = new ArrayList<>();
            int used = 0;
            while (used <= n && !heap.isEmpty()) {
                int left = heap.poll() - 1;          // one copy is done
                used++;
                if (left > 0) waiting.add(left);
            }
            heap.addAll(waiting);
            time += heap.isEmpty() ? used : n + 1;   // the last round can be short
        }
        return time;
    }

    public static void main(String[] args) {
        System.out.println(leastInterval("AAABBC".toCharArray(), 2));
    }
}
--- Python
import heapq


def least_interval(tasks, n):
    count = {}
    for task in tasks:
        count[task] = count.get(task, 0) + 1
    heap = [-c for c in count.values()]          # minus: the most on top
    heapq.heapify(heap)
    time = 0
    while heap:                                  # one round
        waiting = []
        used = 0
        while used <= n and heap:
            left = -heapq.heappop(heap) - 1      # one copy is done
            used += 1
            if left > 0:
                waiting.append(left)
        for left in waiting:
            heapq.heappush(heap, -left)
        time += n + 1 if heap else used          # the last round can be short
    return time


print(least_interval(list("AAABBC"), 2))
```

It prints `7`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `if (c > 0)` | only letters that exist | zeros would count as tasks |
| `used <= n` | at most n + 1 letters per round | with `< n`, the break is one too short |
| `heap.top() - 1` | one copy of this letter is done | we'd never finish |
| `waiting` | keeps the rest until the round is over | the same letter could come twice |
| `heap.empty() ? used : n + 1` | a full round, or only the used part at the end | we'd count idle intervals after the last task |

### Dry run: A, A, A, B, B, C with n = 2

```diagram
title: One round needs 3 intervals
step: Start: the counts are 3 (A), 2 (B) and 1 (C)
vars: time = 0
tree heap: 3, 2, 1 | hit: 0
step: Round 1: pop 3, 2 and 1. One copy each is done. 2 and 1 are left, so the whole round counts.
vars: time = 3
tree heap: 2, 1 | hit: 0
step: Round 2: pop 2 and 1. Only a 1 is left. Two letters were used, but a third interval was idle. The whole round counts.
vars: time = 6
tree heap: 1 | hit: 0
step: Round 3: pop 1. Nothing is left, so only the one used interval counts.
vars: time = 7
text: The heap is empty. The answer is **7**.
```

Line by line:

```trace
title: counts 3, 2, 1 and n = 2
lang: cpp
while (!heap.empty()) {
    vector<int> waiting;
    int used = 0;
    while (used <= n && !heap.empty()) {
        int left = heap.top() - 1;
        heap.pop();
        used++;
        if (left > 0) waiting.push_back(left);
    }
    for (int left : waiting) heap.push(left);
    time += heap.empty() ? used : n + 1;
}
===
1 | n=2 heap=[3,2,1] time=0 | Round 1 starts.
3 | waiting=[] used=0 | Nothing is used yet.
5 | left=2 | Do an A. Two A's are left.
7 | heap=[2,1] used=1 | The count leaves the heap.
8 | waiting=[2] | The A's have to wait for the next round.
5 | left=1 | Do a B. One B is left.
7 | heap=[1] used=2 | The count leaves the heap.
8 | waiting=[2,1] | The B waits, too.
5 | left=0 | Do the C. No C is left.
7 | heap=[] used=3 | The round is full.
8 | | Nothing to put on the waiting list.
10 | -left heap=[2,1] waiting=[2,1] | Everything that waited goes back.
11 | time=3 | There's more to do: the whole round counts.
1 | -waiting -used | Round 2 starts.
3 | waiting=[] used=0 | A new round, a new waiting list.
5 | left=1 | Do an A. One A is left.
7 | heap=[1] used=1 | The count leaves the heap.
8 | waiting=[1] | The A waits.
5 | left=0 | Do the last B.
7 | heap=[] used=2 | The heap is empty, so this round ends early.
8 | | No B is left.
10 | -left heap=[1] | The A goes back.
11 | time=6 | There's more to do: 3 intervals, one of them idle.
1 | -waiting -used | Round 3 starts.
3 | waiting=[] used=0 | Nothing is used yet.
5 | left=0 | Do the last A.
7 | heap=[] used=1 | The count leaves the heap.
8 | | No A is left.
10 | -left | Nothing goes back.
11 | time=7 | The heap is empty: only the 1 used interval counts.
1 | -waiting -used | The heap is empty. Return 7.
```

### Time and space

**Time: O(N log 26) = O(N).** Every task is popped once. The heap never has more than 26 counts, so one pop or push takes at most about 5 steps.

**Space: O(1)**, because the heap and the waiting list never have more than 26 numbers.

**The limitation:** it's already fast. But we still play all the rounds, although we only need to know how many intervals there are. The rounds have a clear shape, and that lets us compute the answer directly.

## 3. Optimal: count the places

### The intuition

Look only at the most frequent letter. In our example, that's A, with 3 copies. Write every copy into its own row. A row has n + 1 = 3 places, so the break is right on its own:

```diagram
title: The frame that the A's force
array row 1: A, ?, ? | on: 0
array row 2: A, ?, ? | on: 0
array row 3: A | on: 0
text: After every A, except the last one, there have to be 2 more places. After the last A, nothing is needed.
```

So there are **2 full rows** with 3 places each, and then 1 more place:

`2 · 3 + 1 = 7`

Shorter isn't possible, no matter what the other letters are. B and C just go into the free places:

```diagram
title: B and C fill the free places
array row 1: A, B, C | on: 0
array row 2: A, B, idle | on: 0 | off: 2
array row 3: A | on: 0
text: One place stays free: that's the idle interval. The answer is 7.
```

**What if several letters are the most frequent ones?** Then all of them have a copy in the last row:

```diagram
title: A, A, A, B, B, B with n = 2
array row 1: A, B, idle | on: 0, 1 | off: 2
array row 2: A, B, idle | on: 0, 1 | off: 2
array row 3: A, B | on: 0, 1
text: A and B both appear 3 times. So the last row has 2 places: 2 · 3 + 2 = 8.
```

This gives the formula. `most` is the biggest count, and `ties` says how many letters have that count:

> [!IMPORTANT]
> `frame = (most - 1) * (n + 1) + ties`

**What if there are more letters than free places?** Then the rows simply get longer. Longer rows make the breaks longer, and that's always allowed. No place is idle any more, so the answer is the number of tasks:

```diagram
title: A, A, B, B, C, C, D, D with n = 1
step: The frame: 1 full row with 2 places, and a last row with 4 (A, B, C and D are all the most frequent)
array row 1: A, B | on: 0, 1
array row 2: A, B, C, D | on: 0, 1, 2, 3
text: The frame has 1 · 2 + 4 = 6 places. But there are 8 tasks!
step: Row 1 gets longer, for the C and the D that are missing
array row 1: A, B, C, D | on: 2, 3
array row 2: A, B, C, D
text: 8 tasks, 8 intervals, and nobody waits.
```

So the answer is the bigger one of the two numbers: **`max(number of tasks, frame)`**.

### The steps

1. Count every letter.
2. Find `most`, the biggest count, and `ties`, the number of letters that have it.
3. Compute `frame = (most - 1) * (n + 1) + ties`.
4. Return the bigger one of `frame` and the number of tasks.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int leastInterval(const vector<char>& tasks, int n) {
    vector<int> count(26);
    for (char task : tasks) count[task - 'A']++;
    int most = 0, ties = 0;
    for (int c : count) {
        if (c > most) {                          // a new biggest count
            most = c;
            ties = 1;
        } else if (c == most) {                  // one more letter with it
            ties++;
        }
    }
    int frame = (most - 1) * (n + 1) + ties;     // full rows + the last row
    int total = tasks.size();
    return max(total, frame);
}

int main() {
    cout << leastInterval({'A', 'A', 'A', 'B', 'B', 'C'}, 2) << "\n";
    cout << leastInterval({'A', 'A', 'B', 'B', 'C', 'C', 'D', 'D'}, 1) << "\n";
    return 0;
}
--- Java
public class Main {
    static int leastInterval(char[] tasks, int n) {
        int[] count = new int[26];
        for (char task : tasks) count[task - 'A']++;
        int most = 0, ties = 0;
        for (int c : count) {
            if (c > most) {                          // a new biggest count
                most = c;
                ties = 1;
            } else if (c == most) {                  // one more letter with it
                ties++;
            }
        }
        int frame = (most - 1) * (n + 1) + ties;     // full rows + the last row
        return Math.max(tasks.length, frame);
    }

    public static void main(String[] args) {
        System.out.println(leastInterval("AAABBC".toCharArray(), 2));
        System.out.println(leastInterval("AABBCCDD".toCharArray(), 1));
    }
}
--- Python
def least_interval(tasks, n):
    count = {}
    for task in tasks:
        count[task] = count.get(task, 0) + 1
    most = max(count.values())                   # the biggest count
    ties = sum(1 for c in count.values() if c == most)
    frame = (most - 1) * (n + 1) + ties          # full rows + the last row
    return max(len(tasks), frame)


print(least_interval(list("AAABBC"), 2))
print(least_interval(list("AABBCCDD"), 1))
```

It prints `7` and `8`.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `c > most` | a letter with more copies: start again with 1 | – |
| `ties = 1` | forgets the letters with the old, smaller count | `ties` would be too big |
| `c == most` | one more letter with the same count | the last row would be too short |
| `most - 1` | the number of full rows: the last one isn't full | we'd count idle places after the end |
| `n + 1` | a letter and its break | with `n`, the break is one too short |
| `max(total, frame)` | all the tasks need a place | for Example 2, we'd return 6 |

Some of the 26 counts are 0. They can only be equal to `most` as long as `most` is still 0, and then the first real letter sets `ties` to 1.

### Dry run: A, A, A, B, B, C with n = 2

```trace
title: A, A, A, B, B, C and n = 2
lang: cpp
for (int c : count) {
    if (c > most) {
        most = c;
        ties = 1;
    } else if (c == most) {
        ties++;
    }
}
int frame = (most - 1) * (n + 1) + ties;
int total = tasks.size();
return max(total, frame);
===
1 | n=2 count=[3,2,1] most=0 ties=0 c=3 | The count of A. We leave out the 23 letters that don't appear.
2 | | 3 is more than 0.
4 | most=3 ties=1 | The biggest count so far is 3, and one letter has it.
1 | c=2 | The count of B.
5 | | 2 is neither more than 3 nor equal to it. Nothing happens.
1 | c=1 | The count of C.
5 | | Nothing happens here either.
9 | -c frame=7 | 2 full rows with 3 places, plus 1: 2 · 3 + 1 = 7.
10 | total=6 | There are 6 tasks.
11 | ret | max(6, 7) = 7. One interval is idle.
```

### Dry run: A, A, B, B, C, C, D, D with n = 1

| Step | Result |
| --- | --- |
| count | A 2, B 2, C 2, D 2 |
| most, ties | 2, 4 |
| frame | (2 − 1) · (1 + 1) + 4 = 6 |
| total | 8 |
| max(8, 6) | **8** |

### Why does it work?

**It can't be shorter.** The most frequent letter needs `most - 1` breaks. From one copy to the next, at least n + 1 intervals pass. That makes `(most - 1) * (n + 1)` intervals until the last copy can start. If several letters have the same biggest count, their last copies all need their own place at the end: `ties` places. And of course, every task needs an interval, so it's also at least `total`.

**And this length is always possible.** Put the most frequent letters at the front of every row. Then fill the free places with the other letters, **column by column** from top to bottom, and the ones with more copies first. Leave out the last row.

- A letter with `most - 1` copies fills exactly one column. Its copies are one row apart.
- A letter with fewer copies can start at the bottom of one column, and continue at the top of the next one. But then there's at least one whole row between these two parts.

So all the breaks are long enough. If there are still letters left when all the places are full, add more columns in the same way.

### Time and space

**Time: O(N).** We go through the tasks once to count them. After that, we look at only 26 numbers.

**Space: O(1)**: 26 counts.

## Compare the approaches

T is the answer, and N is the number of tasks.

| Approach | Time | Space | When is it good? |
| --- | --- | --- | --- |
| Every interval | O(26 · T) | O(1) | easy to understand, and gives the plan |
| Rounds with a heap | O(N) | O(1) | when you want to show the heap |
| **Formula** | **O(N)** | O(1) | the shortest and fastest |

## Edge cases

### No cooldown

`AAAB, n = 0`: the frame is 2 · 1 + 1 = 3, but there are 4 tasks. The result is **4**.

### Only one kind of letter

```diagram
title: A, A, A with n = 2
array plan: A, idle, idle, A, idle, idle, A | on: 0, 3, 6 | off: 1, 2, 4, 5
text: Nothing can fill the breaks. The frame is 2 · 3 + 1 = **7**.
```

### All the letters are different

`ABCD, n = 5`: most = 1 and ties = 4. The frame is 0 · 6 + 4 = 4. The result is **4**. Nobody has to wait, even with a long cooldown.

### Only one task

`A, n = 10`: the frame is 0 · 11 + 1 = **1**. After the last task, no break is needed.

## Common mistakes

> [!MISTAKE]
> **Forgetting the `max` with the number of tasks.** For Example 2, the frame is only 6, but 8 tasks can't be done in 6 intervals.

> [!MISTAKE]
> **Using `n` instead of `n + 1`.** The letter itself needs a place, and then the n intervals of its break.

> [!MISTAKE]
> **Always adding 1 instead of `ties`.** For A, A, A, B, B, B with n = 2, we'd get 7. But the last row needs both A and B, so it's 8.

> [!MISTAKE]
> **Pushing a letter back into the heap in the same round.** Then it could be popped again before its break is over.

> [!MISTAKE]
> **Counting the last round as a full one.** After the last task, the computer is finished. There's no waiting after that.

## In an interview

### How to recognise it

- Equal things have to be at least a certain distance apart.
- Only the **length** of the plan is asked, not the plan itself. Then look for a formula with counts.
- The thing that appears most often decides.

### What to say

1. "Only the counts matter. The most frequent letter needs the most breaks."
2. "I could play it with a max-heap, in rounds of n + 1 intervals."
3. "The most frequent letter forces most − 1 full rows of n + 1 places. The last row has one place for every letter with that count."
4. "If there are more tasks than places, the rows get longer and nothing is idle. So it's the maximum of both."

### Questions they may ask next

**"Can you return the plan, too?"** Yes. Use the first or the second solution, and store the letter together with its count. If there's nothing to do, write "idle".

**"What if the tasks must be done in the given order?"** Then there's nothing to choose. Remember for every letter when it's allowed again, and jump to that time if it's later. That's the problem Task Scheduler II.

**"How many idle intervals are there?"** The answer minus the number of tasks.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Reorganize String | equal letters can't be neighbours (n = 1, no idle) |
| Rearrange String k Distance Apart | the same with a distance k |
| Task Scheduler II | the cooldown, but with a fixed order |
| Top K Frequent Elements | also starts with counting |

## Check yourself

```quiz
tasks = A, A, B and n = 1. How many intervals are needed?
- 2
+ 3
- 4
> A, B, A. The B fills the break.
```

```quiz
tasks = A, A, A, A and n = 1. What's the answer?
- 4
+ 7
- 8
> 3 full rows with 2 places, plus 1: 3 · 2 + 1 = 7.
```

```quiz
An A is done in interval 4, and n = 3. When is the next A allowed?
- In interval 7
+ In interval 8
- In interval 9
> The break is 5, 6 and 7. So it's 4 + 3 + 1 = 8.
```

```quiz
What does ties count?
+ The letters that have the biggest count
- The idle intervals
- The letters that appear once
> Every one of them needs a place in the last row.
```

```quiz
When is the answer simply the number of tasks?
- Only if n = 0
+ When there are enough other letters to fill all the breaks
- Always
> Then nothing is idle. With n = 0, that's always true, but it also happens for bigger n.
```
