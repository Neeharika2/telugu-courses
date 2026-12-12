## The problem

Given an array and a value x, count **how many times** x appears.

> [!EXAMPLE]
> **Input:** arr = [2, 7, 2, 5, 2, 7], x = 2
>
> **Output:** 3

## How to think about it

A counter starting at 0, and one pass over the array: every time an element equals x, add 1. Unlike searching for the first position, you **can't stop early**: a later element might match too.

```trace
title: Count 2 in [2, 7, 2, 5, 2, 7]
lang: cpp
int count = 0;
for (int i = 0; i < n; i++) {
    if (arr[i] == x) count++;
}
===
1 | arr=[2,7,2,5,2,7] x=2 count=0 |
2 | i=0@arr |
3 | count=1 | 2 == 2.
2 | i=1@arr | 7: no.
2 | i=2@arr |
3 | count=2 |
2 | i=3@arr | 5: no.
2 | i=4@arr |
3 | count=3 |
2 | i=5@arr | 7: no.
2 | i=6 | End of the array. The answer is 3.
```

## Code

```code
--- C++
int countOf(const vector<int>& arr, int x) {
    int count = 0;
    for (int v : arr) {
        if (v == x) count++;
    }
    return count;
}
// built-in: count(arr.begin(), arr.end(), x)
--- Java
static int countOf(int[] arr, int x) {
    int count = 0;
    for (int v : arr) {
        if (v == x) count++;
    }
    return count;
}
--- Python
def count_of(arr: list[int], x: int) -> int:
    count = 0
    for v in arr:
        if v == x:
            count += 1
    return count

# built-in: arr.count(x)
```

## Count everything at once

To count **every** value (not just one x), use a frequency array or a map. One pass fills it, and then any count is O(1).

```code
--- C++
// values known to be between 0 and 100
int freq[101] = {0};
for (int v : arr) freq[v]++;
cout << freq[2];            // 3

// any values
unordered_map<int, int> cnt;
for (int v : arr) cnt[v]++;
--- Java
int[] freq = new int[101];
for (int v : arr) freq[v]++;

HashMap<Integer, Integer> cnt = new HashMap<>();
for (int v : arr) cnt.put(v, cnt.getOrDefault(v, 0) + 1);
--- Python
from collections import Counter

cnt = Counter(arr)
print(cnt[2])               # 3
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(1)** for one value; **O(k)** for a frequency table of k values |

## Important points

> [!TIP]
> If you'll ask "how many times does **this** value appear?" many times, build the frequency table **once** instead of scanning the array again for each question.

> [!INTERVIEW]
> Frequency counting is the core of many problems: anagrams, first unique character, majority element, top-k frequent. You'll see it again in the Hashing step.

## Common mistakes

> [!MISTAKE]
> `break`ing after the first match: that answers "does it exist", not "how many".

## Check yourself

```quiz
After `for (v : [1, 3, 1, 1]) freq[v]++`, what is freq[1]?
- 1
+ 3
- 4
> The value 1 appears three times.
```
