## The problem

Each turn, smash the **two heaviest** stones. Equal weights both disappear. Otherwise return their difference to the pile. Return the last weight, or 0 if the pile becomes empty.

> [!EXAMPLE]
> **Input:** stones = [2, 7, 4, 1, 8, 1]
>
> **Output:** 1
>
> 8 and 7 leave 1. Then 4 and 2 leave 2. Smashing 2 and 1 leaves three ones. Two cancel.

## 1. Brute force — sort each round

**Idea.** Sort in ascending order so the last two entries are the heaviest. Remove both and append a positive difference. The new weight might belong anywhere, so sort again before the next smash.

```code
--- C++
int lastStoneWeight(vector<int> a) {
    while (a.size() > 1) {
        sort(a.begin(), a.end());
        int y = a.back(); a.pop_back();
        int x = a.back(); a.pop_back();
        if (y > x) a.push_back(y-x);
    }
    return a.empty() ? 0 : a[0];
}
--- Java
static int lastStoneWeight(int[] stones) {
    List<Integer> a = new ArrayList<>();
    for (int w : stones) a.add(w);
    while (a.size() > 1) {
        Collections.sort(a);
        int y = a.remove(a.size()-1);
        int x = a.remove(a.size()-1);
        if (y > x) a.add(y-x);
    }
    return a.isEmpty() ? 0 : a.get(0);
}
--- Python
def last_stone_weight(stones):
    a = stones.copy()
    while len(a) > 1:
        a.sort()
        diff = a.pop() - a.pop()
        if diff:
            a.append(diff)
    return a[0] if a else 0
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n² log n) upper bound** | Up to n − 1 sorts of at most n items. |
| Space | **O(n)** | Work on a copy. |

## 2. Optimal heap approach — pop the two largest

**Idea.** We only use the two largest weights each turn. A max-heap exposes the next largest immediately after a pop.

1. Insert all weights.
2. Pop `y` and then `x`. The heap guarantees `y >= x`.
3. Push `y - x` only if positive. Stop when fewer than two stones remain.

**On the example**, the first difference is 1. It waits behind 4 and 2 for the next turn.

### Dry run

```trace
title: Smash stones in descending priority
lang: cpp
while (h.size() > 1) {
    int y = h.top(); h.pop();
    int x = h.top(); h.pop();
    if (y > x) h.push(y-x);
}
return h.empty() ? 0 : h.top();
===
1 | h=[8,7,4,2,1,1] | Show the heaviest first.
2 | y=8 h=[7,4,2,1,1] | Take 8.
3 | x=7 h=[4,2,1,1] | Take 7.
4 | h=[4,2,1,1,1] | Return 1.
2 | y=4 h=[2,1,1,1] | Next maximum.
3 | x=2 h=[1,1,1] | Take 2.
4 | h=[2,1,1,1] | Return 2.
2 | y=2 h=[1,1,1] | The remainder is now largest.
3 | x=1 h=[1,1] | Take 1.
4 | h=[1,1,1] | Return 1.
2 | y=1 h=[1,1] | Take one.
3 | x=1 h=[1] | Equal weights.
4 | | Both disappear.
6 | result=1 | One remains.
```

```code
--- C++
int lastStoneWeight(vector<int> stones) {
    priority_queue<int> h(stones.begin(), stones.end());
    while (h.size() > 1) {
        int y = h.top(); h.pop();
        int x = h.top(); h.pop();
        if (y > x) h.push(y-x);
    }
    return h.empty() ? 0 : h.top();
}
--- Java
static int lastStoneWeight(int[] stones) {
    PriorityQueue<Integer> h = new PriorityQueue<>(Comparator.reverseOrder());
    for (int w : stones) h.offer(w);
    while (h.size() > 1) {
        int y = h.poll(), x = h.poll();
        if (y > x) h.offer(y-x);
    }
    return h.isEmpty() ? 0 : h.peek();
}
--- Python
import heapq

def last_stone_weight(stones):
    h = [-w for w in stones]
    heapq.heapify(h)
    while len(h) > 1:
        y = -heapq.heappop(h)
        x = -heapq.heappop(h)
        if y > x:
            heapq.heappush(h, -(y-x))
    return -h[0] if h else 0
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | Each round removes at least one stone and does at most three heap operations. |
| Space | **O(n)** | The heap starts with n stones. |

## Compare the approaches

| Approach | Time | Space | When to use it |
| --- | --- | --- | --- |
| Brute force — sort each round | O(n² log n) upper bound | O(n) | Small piles or a first simulation. |
| Optimal heap approach — pop the two largest | O(n log n) | O(n) | Repeated removal of the maximum. |

## Important points

> [!IMPORTANT]
> Every round reduces the pile size, so the loop terminates.

> [!TIP]
> Python stores −8 ahead of −7 because −8 is smaller.

> [!NOTE]
> With one stone, the loop runs zero times.

## Common mistakes

> [!MISTAKE]
> Using a default Java min-heap smashes the lightest pair.

> [!MISTAKE]
> Returning the difference without reinserting it skips later collisions.

> [!MISTAKE]
> Peeking after two equal stones cancel can access an empty heap.

## Check yourself

```quiz
What remains from [9, 3, 6]?
+ 0
- 3
- 6
- 9
> 9 and 6 leave 3. Both threes cancel.
```

```quiz
What does Python push after smashing 10 and 4?
+ -6
- 6
- -14
- 4
> The remaining weight is 6, stored with a negative sign.
```
