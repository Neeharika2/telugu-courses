## The problem

Each uppercase letter represents a task taking one interval. You may reorder tasks. Between two copies of the same letter, leave at least `n` other intervals, including idle time. Return the **minimum total intervals**.

> [!EXAMPLE]
> **Input:** tasks = [A, A, A, B, B, B], n = 2
>
> **Output:** 8
>
> A B idle A B idle A B. Each A and each B has two intervals before its next copy.

## 1. Brute force — simulate each interval

**Idea.** Track how many copies remain and the earliest time each letter can run. At each tick, choose the available letter with the most copies left. Giving a frequent letter an early turn starts its cooldown as soon as possible. Break ties alphabetically.

If no task is ready, spend one idle interval. A task run at time 0 with n = 2 can run again at time 3.

```code
--- C++
int leastInterval(vector<char>& tasks, int n) {
    int left[26] = {}, ready[26] = {};
    for (char c : tasks) left[c-'A']++;
    int t = 0, remaining = tasks.size();
    while (remaining) {
        int pick = -1;
        for (int i = 0; i < 26; i++)
            if (left[i] && ready[i] <= t && (pick < 0 || left[i] > left[pick]))
                pick = i;
        if (pick >= 0) {
            left[pick]--;
            remaining--;
            ready[pick] = t+n+1;
        }
        t++;
    }
    return t;
}
--- Java
static int leastInterval(char[] tasks, int n) {
    int[] left = new int[26], ready = new int[26];
    for (char c : tasks) left[c-'A']++;
    int t = 0, remaining = tasks.length;
    while (remaining > 0) {
        int pick = -1;
        for (int i = 0; i < 26; i++)
            if (left[i] > 0 && ready[i] <= t && (pick < 0 || left[i] > left[pick]))
                pick = i;
        if (pick >= 0) {
            left[pick]--;
            remaining--;
            ready[pick] = t+n+1;
        }
        t++;
    }
    return t;
}
--- Python
from collections import Counter

def least_interval(tasks, n):
    left = Counter(tasks)
    ready = dict.fromkeys(left, 0)
    t = 0
    remaining = len(tasks)
    while remaining:
        options = [c for c in left if left[c] and ready[c] <= t]
        if options:
            pick = min(options, key=lambda c: (-left[c], c))
            left[pick] -= 1
            remaining -= 1
            ready[pick] = t+n+1
        t += 1
    return t
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(T + 26L)** | Count T tasks and check up to 26 letters during each of L intervals, including idles. |
| Space | **O(26)** | Two fixed-size tables. |

## 2. Better — max-heap in rounds

**Idea.** Group time into rounds of `n+1` slots. Pick the most frequent remaining types, at most once each per round. Temporarily hold their reduced counts outside the heap.

If work remains, pay for the full round including unused slots. For the last round pay only for tasks executed. In the example the three rounds cost 3 + 3 + 2.

> [!TIP]
> A consistent tie order lets a repeated task keep its position or move later in the next round. Tasks ahead of it have at least as many copies and also lose one. The code only needs counts because it returns the length.

```code
--- C++
int leastInterval(vector<char>& tasks, int n) {
    int freq[26] = {};
    for (char c : tasks) freq[c-'A']++;
    priority_queue<int> h;
    for (int f : freq) if (f) h.push(f);
    int time = 0;
    while (!h.empty()) {
        vector<int> wait;
        int used = 0;
        while (used < n+1 && !h.empty()) {
            int f = h.top(); h.pop();
            if (f > 1) wait.push_back(f-1);
            used++;
        }
        for (int f : wait) h.push(f);
        time += h.empty() ? used : n+1;
    }
    return time;
}
--- Java
static int leastInterval(char[] tasks, int n) {
    int[] freq = new int[26];
    for (char c : tasks) freq[c-'A']++;
    PriorityQueue<Integer> h = new PriorityQueue<>(Comparator.reverseOrder());
    for (int f : freq) if (f > 0) h.offer(f);
    int time = 0;
    while (!h.isEmpty()) {
        List<Integer> wait = new ArrayList<>();
        int used = 0;
        while (used < n+1 && !h.isEmpty()) {
            int f = h.poll();
            if (f > 1) wait.add(f-1);
            used++;
        }
        h.addAll(wait);
        time += h.isEmpty() ? used : n+1;
    }
    return time;
}
--- Python
from collections import Counter
import heapq

def least_interval(tasks, n):
    h = [-f for f in Counter(tasks).values()]
    heapq.heapify(h)
    time = 0
    while h:
        wait = []
        used = 0
        while used < n+1 and h:
            f = -heapq.heappop(h)
            if f > 1:
                wait.append(1-f)
            used += 1
        for item in wait:
            heapq.heappush(h, item)
        time += n+1 if h else used
    return time
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(T log 26)** | Each task costs one pop and at most one push. Idle stretches are counted together. |
| Space | **O(26)** | At most one count per type. |

## 3. Optimal — count the forced gaps

**Idea.** Let `f` be the largest frequency and `ties` the number of letters with that frequency. Lay out the most frequent letters first.

```
A B _    A B _    A B
|---|    |---|    | |
 n+1      n+1     ties
```

1. The first and last copies of A must be at least `(f-1)*(n+1)` slots apart.
2. Every tied letter needs the same spacing. Their last copies occupy distinct slots, so the earliest possible finish is `(f-1)*(n+1) + ties`.
3. Each less frequent letter appears at most `f-1` times. Spread its copies across different gaps, filling the least occupied gaps first. Extra tasks can widen the gaps. Once all gaps are full there is no idle time left.

The answer is **max(total tasks, forced length)**. Adding C and D to the example fills both blanks. Adding E then raises the answer to 9.

### Dry run

```trace
title: Two letters tied at frequency 3
lang: cpp
int freq[26] = {};
for (char c : tasks) freq[c-'A']++;
int f = *max_element(freq, freq+26);
int ties = count(freq, freq+26, f);
int forced = (f-1)*(n+1) + ties;
return max((int)tasks.size(), forced);
===
1 | n=2 A=0 B=0 | Start with zero counts.
2 | A=1 | First A.
2 | A=2 | Second A.
2 | A=3 | Third A.
2 | B=1 | First B.
2 | B=2 | Second B.
2 | B=3 | Third B.
3 | f=3 | Two gaps between three copies.
4 | ties=2 | A and B both reach three.
5 | forced=8 | Two rounds of three plus two final tasks.
6 | result=8 | Six tasks require two idle slots.
```

```code
--- C++
int leastInterval(vector<char>& tasks, int n) {
    if (tasks.empty()) return 0;
    int freq[26] = {};
    for (char c : tasks) freq[c-'A']++;
    int f = *max_element(freq, freq+26);
    int ties = count(freq, freq+26, f);
    int forced = (f-1)*(n+1) + ties;
    return max((int)tasks.size(), forced);
}
--- Java
static int leastInterval(char[] tasks, int n) {
    if (tasks.length == 0) return 0;
    int[] freq = new int[26];
    for (char c : tasks) freq[c-'A']++;
    int f = 0, ties = 0;
    for (int x : freq) f = Math.max(f, x);
    for (int x : freq) if (x == f) ties++;
    int forced = (f-1)*(n+1) + ties;
    return Math.max(tasks.length, forced);
}
--- Python
from collections import Counter

def least_interval(tasks, n):
    if not tasks:
        return 0
    freq = Counter(tasks)
    f = max(freq.values())
    ties = sum(x == f for x in freq.values())
    return max(len(tasks), (f-1)*(n+1) + ties)
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(T + 26)** | Count once and scan the alphabet twice. |
| Space | **O(26) = O(1)** | The alphabet is fixed. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Brute force — simulate each interval | O(T + 26L) | O(26) | See which letter runs at each tick. |
| Better — max-heap in rounds | O(T log 26) | O(26) | Skip long idle stretches. |
| Optimal — count the forced gaps | O(T + 26) | O(26) = O(1) | Only the minimum length is needed. |

## Important points

> [!IMPORTANT]
> The distance between equal task start times is at least n + 1.

> [!TIP]
> With zero cooldown every task can run immediately after the previous one.

> [!NOTE]
> The formula relies on unit durations, free reordering and a common cooldown.

## Common mistakes

> [!MISTAKE]
> Adding only one final slot undercounts tied maxima.

> [!MISTAKE]
> Charging a full last round adds unnecessary idle time.

> [!MISTAKE]
> Forgetting the maximum with the task count can produce fewer intervals than tasks.

## Check yourself

```quiz
How long for [A, A, A] with n = 2?
+ 7
- 6
- 9
- 3
> A _ _ A _ _ A uses seven slots.
```

```quiz
What is the answer for [A, A, B, C, D] with n = 1?
+ 5
- 3
- 4
- 6
> A B A C D fills all five slots without idle time.
```
