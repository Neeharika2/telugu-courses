## The problem

Trees stand in a row; `fruits[i]` is the **type** of fruit on tree i. You have **two baskets**, and each basket holds only **one type** (as much of it as you like). Start at any tree and pick one fruit from every tree moving right, stopping when a fruit fits in neither basket. Return the **most fruits** you can pick.

> [!EXAMPLE]
> **Input:** fruits = [1, 2, 3, 2, 2]
>
> **Output:** 4
>
> Start at index 1: pick [2, 3, 2, 2]. Only two types (2 and 3).

## How to think about it

Remove the story: **find the longest subarray with at most 2 distinct values.**

Variable window with a **count map** (type → how many in the window):

1. `right` adds `fruits[right]` to the map.
2. While the map has **more than 2 keys**, remove `fruits[left]`: lower its count, and **delete the key when the count reaches 0**. Then `left++`.
3. Record the length.

> [!IMPORTANT]
> The number of distinct types is the **map's size**, so a type whose count drops to 0 must be erased. Otherwise the map keeps counting it as present.

## Dry run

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

## Code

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

## Complexity

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Each tree enters and leaves the window once. |
| Space | **O(1)** | The map never holds more than 3 keys. |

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
