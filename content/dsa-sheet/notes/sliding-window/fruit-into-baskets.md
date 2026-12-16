## The problem

Trees stand in a row; `fruits[i]` is the **type** of fruit on tree i. You have **two baskets**, and each basket holds only **one type** (as much of it as you like). Start at any tree and pick one fruit from every tree moving right, stopping when a fruit fits in neither basket. Return the **most fruits** you can pick.

> [!EXAMPLE]
> **Input:** fruits = [1, 2, 3, 2, 2]
>
> **Output:** 4
>
> Start at index 1: pick [2, 3, 2, 2]. Only two types (2 and 3).

## Remove the story

Two baskets, one type each, and you can't skip a tree. So the fruits you pick are a **contiguous** run of trees with **at most 2 different types**. The question is really:

> [!NOTE]
> **Find the longest subarray with at most 2 distinct values.**

## 1. Brute force: grow from every start

**Idea.** For every starting tree, walk right and keep a set of the types seen. When a **third** type appears, this start is finished.

1. For every start `i`: make an empty set `types`.
2. For `j` from `i`: add `fruits[j]` to `types`.
3. If `types` now has 3 types, stop this start. Otherwise record `j − i + 1`.

**On the example** (fruits = [1, 2, 3, 2, 2]):

- start 0: 1, 2, then **3** is a third type → length 2
- start 1: 2, 3, 2, 2, end of array → length **4**
- start 2: 3, 2, 2 → length 3 · start 3: 2 · start 4: 1
- Answer **4**.

```code
--- C++
int totalFruit(vector<int>& fruits) {
    int n = fruits.size(), best = 0;
    for (int i = 0; i < n; i++) {
        unordered_set<int> types;
        for (int j = i; j < n; j++) {
            types.insert(fruits[j]);
            if (types.size() > 2) break;
            best = max(best, j - i + 1);
        }
    }
    return best;
}
--- Java
static int totalFruit(int[] fruits) {
    int n = fruits.length, best = 0;
    for (int i = 0; i < n; i++) {
        Set<Integer> types = new HashSet<>();
        for (int j = i; j < n; j++) {
            types.add(fruits[j]);
            if (types.size() > 2) break;
            best = Math.max(best, j - i + 1);
        }
    }
    return best;
}
--- Python
def total_fruit(fruits: list[int]) -> int:
    n, best = len(fruits), 0
    for i in range(n):
        types = set()
        for j in range(i, n):
            types.add(fruits[j])
            if len(types) > 2:
                break
            best = max(best, j - i + 1)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every start can walk to the end. |
| Space | **O(1)** | The set never holds more than 3 types. |

**What slows it down:** each new start forgets everything and walks the same trees again. There's no useful middle step: a sliding window fixes it directly.

## 2. Optimal: a sliding window with a count map

**Idea.** Keep one window `[left, right]` and a map `count` (type → how many of it are in the window). The number of types in the window is just the **map's size**.

1. `right` adds `fruits[right]`: `count[fruits[right]]++`.
2. While the map has **more than 2 keys**, remove `fruits[left]`: lower its count, **erase the key when the count reaches 0**, then `left++`.
3. Now the window has at most 2 types. Record `right − left + 1`.

> [!IMPORTANT]
> A type whose count drops to 0 must be **erased** from the map. Otherwise the map still counts it, its size stays 3, and the window shrinks too far.

### Dry run

```trace
title: fruits = [1, 2, 3, 2, 2]
lang: cpp
int left = 0, best = 0;
unordered_map<int, int> count;
for (int right = 0; right < n; right++) {
    count[fruits[right]]++;
    while (count.size() > 2) {
        if (--count[fruits[left]] == 0) count.erase(fruits[left]);
        left++;
    }
    best = max(best, right - left + 1);
}
===
1 | fruits=[1,2,3,2,2] left=0@fruits best=0 |
2 | count={} |
3 | right=0@fruits |
4 | count={1:1} |
9 | best=1 |
3 | right=1@fruits |
4 | count={1:1,_2:1} | Two types: still fine.
9 | best=2 |
3 | right=2@fruits |
4 | count={1:1,_2:1,_3:1} | Three types: one too many.
6 | count={2:1,_3:1} | Type 1's count hits 0: erase it.
7 | left=1@fruits |
9 | | [2, 3]: length 2.
3 | right=3@fruits |
4 | count={2:2,_3:1} |
9 | best=3 | [2, 3, 2].
3 | right=4@fruits |
4 | count={2:3,_3:1} |
9 | best=4 | [2, 3, 2, 2].
```

```code
--- C++
int totalFruit(vector<int>& fruits) {
    unordered_map<int, int> count;
    int left = 0, best = 0;
    for (int right = 0; right < (int)fruits.size(); right++) {
        count[fruits[right]]++;
        while (count.size() > 2) {
            if (--count[fruits[left]] == 0) count.erase(fruits[left]);
            left++;
        }
        best = max(best, right - left + 1);
    }
    return best;
}
--- Java
static int totalFruit(int[] fruits) {
    Map<Integer, Integer> count = new HashMap<>();
    int left = 0, best = 0;
    for (int right = 0; right < fruits.length; right++) {
        count.merge(fruits[right], 1, Integer::sum);
        while (count.size() > 2) {
            int f = fruits[left];
            count.put(f, count.get(f) - 1);
            if (count.get(f) == 0) count.remove(f);
            left++;
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}
--- Python
from collections import defaultdict

def total_fruit(fruits: list[int]) -> int:
    count = defaultdict(int)
    left = best = 0
    for right, f in enumerate(fruits):
        count[f] += 1
        while len(count) > 2:
            count[fruits[left]] -= 1
            if count[fruits[left]] == 0:
                del count[fruits[left]]
            left += 1
        best = max(best, right - left + 1)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | `right` moves n times; `left` only moves forward, at most n times. |
| Space | **O(1)** | The map holds at most 3 keys. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Grow from every start | O(n²) | O(1) | To state the idea. |
| **Window + count map** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!INTERVIEW]
> Change "2" to any `k` and it's **Longest Substring with At Most K Distinct Characters** (LC 340). The code is identical with `2` replaced by `k`.

## Common mistakes

> [!MISTAKE]
> Thinking you must start at the first tree. You choose the start, which is why it's "the longest window", not "a prefix".

## Check yourself

```quiz
fruits = [0, 1, 2, 2]. What is the answer?
- 2
+ 3
- 4
> [1, 2, 2] has two types and length 3. Including the 0 would make three types.
```
