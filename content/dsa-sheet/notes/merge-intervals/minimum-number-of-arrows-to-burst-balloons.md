## The problem

Each balloon covers the range `[start, end]` on the x-axis. An arrow shot straight up at position `x` bursts **every** balloon with `start <= x <= end`. Return the **fewest arrows** that burst all the balloons.

> [!EXAMPLE]
> **Input:** points = [[10, 16], [2, 8], [1, 6], [7, 12]]
>
> **Output:** 2 (an arrow at x = 6 bursts [1, 6] and [2, 8]; one at x = 12 bursts [7, 12] and [10, 16])

## The key fact: shoot at the earliest end

Look at the balloon that **ends first**. Some arrow must hit it, so that arrow is at its end or further left. Moving the arrow right, up to that end, **never loses a balloon**: every other balloon ends later, so if it was hit before, it's still hit.

> [!IMPORTANT]
> So the best place for the first arrow is the **earliest end** of all the balloons. Burst everything it hits, then do the same with what's left.

Both approaches below use this fact. They differ in how they **find** the next earliest end.

## 1. Brute force: search for the earliest end each time

**Idea.** Follow the key fact literally.

1. While there are balloons left: look through all of them for the smallest end, `x`.
2. Shoot at `x`: `arrows++`.
3. Keep only the balloons the arrow missed, the ones with `start > x`.

**On the example:**

- smallest end: 6 → shoot at 6. [2, 8] and [1, 6] burst; [10, 16] and [7, 12] are left
- smallest end: 12 → shoot at 12. Both burst
- nothing is left: **2** arrows

```code
--- C++
int findMinArrowShots(vector<vector<int>>& points) {
    vector<vector<int>> left = points;
    int arrows = 0;
    while (!left.empty()) {
        int x = left[0][1];
        for (auto& p : left) x = min(x, p[1]);
        arrows++;
        vector<vector<int>> missed;
        for (auto& p : left)
            if (p[0] > x) missed.push_back(p);
        left = missed;
    }
    return arrows;
}
--- Java
static int findMinArrowShots(int[][] points) {
    List<int[]> left = new ArrayList<>(Arrays.asList(points));
    int arrows = 0;
    while (!left.isEmpty()) {
        int x = left.get(0)[1];
        for (int[] p : left) x = Math.min(x, p[1]);
        arrows++;
        List<int[]> missed = new ArrayList<>();
        for (int[] p : left)
            if (p[0] > x) missed.add(p);
        left = missed;
    }
    return arrows;
}
--- Python
def find_min_arrow_shots(points: list[list[int]]) -> int:
    left = points
    arrows = 0
    while left:
        x = min(end for start, end in left)
        arrows += 1
        left = [p for p in left if p[0] > x]
    return arrows
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Up to n arrows, when no balloons overlap, with a full search for each. |
| Space | **O(n)** | The list of balloons left. |

**What slows it down:** it searches for the smallest end again and again. Sorting by end puts them in order once.

## 2. Optimal: sort by end, one pass

**Idea.** After sorting by end, the first balloon that's still whole is always the one with the earliest end. Shoot there, and skip the balloons that arrow has burst.

1. Sort by **end**.
2. Shoot the first arrow at the first balloon's end: `arrows = 1`, `x = end`.
3. For each next balloon:
   - if `start <= x`, the last arrow already burst it: skip it
   - otherwise it needs a new arrow: `arrows++`, `x = its end`

### Dry run

```trace
title: points = [[10,16],[2,8],[1,6],[7,12]]
lang: cpp
sort(points.begin(), points.end(),
     [](auto& a, auto& b) { return a[1] < b[1]; });
int arrows = 1, x = points[0][1];
for (int i = 1; i < (int)points.size(); i++) {
    if (points[i][0] > x) {
        arrows++;
        x = points[i][1];
    }
}
return arrows;
===
2 | points=[[1,6],[2,8],[7,12],[10,16]] | Sorted by end: 6, 8, 12, 16.
3 | arrows=1 x=6 | The first arrow goes to 6, the earliest end.
5 | i=1@points | [2, 8] starts at 2 <= 6: the arrow at 6 already burst it.
5 | i=2@points | [7, 12] starts at 7 > 6: the arrow missed it.
7 | arrows=2 x=12 | A new arrow, at its end, 12.
5 | i=3@points | [10, 16] starts at 10 <= 12: the arrow at 12 burst it too.
10 | -i | Return 2.
```

```code
--- C++
int findMinArrowShots(vector<vector<int>>& points) {
    sort(points.begin(), points.end(),
         [](auto& a, auto& b) { return a[1] < b[1]; });
    int arrows = 1, x = points[0][1];
    for (int i = 1; i < (int)points.size(); i++) {
        if (points[i][0] > x) {
            arrows++;
            x = points[i][1];
        }
    }
    return arrows;
}
--- Java
static int findMinArrowShots(int[][] points) {
    Arrays.sort(points, (a, b) -> Integer.compare(a[1], b[1]));
    int arrows = 1, x = points[0][1];
    for (int i = 1; i < points.length; i++) {
        if (points[i][0] > x) {
            arrows++;
            x = points[i][1];
        }
    }
    return arrows;
}
--- Python
def find_min_arrow_shots(points: list[list[int]]) -> int:
    points.sort(key=lambda p: p[1])
    arrows, x = 1, points[0][1]
    for start, end in points[1:]:
        if start > x:
            arrows += 1
            x = end
    return arrows
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | The sort; the pass is O(n). |
| Space | **O(1)** extra | Two variables, apart from what the sort uses. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Search for the earliest end | O(n²) | O(n) | To explain the key fact. |
| **Sort by end** | **O(n log n)** | **O(1)** | The expected answer. |

## Important points

> [!TIP]
> This is **Non-overlapping Intervals** again. Each new arrow marks a balloon that doesn't overlap the previous marked one, so the number of arrows is the most balloons that don't overlap. The only difference: here **touching** balloons share an arrow, so the test is `start > x`, not `start >= x`.

## Common mistakes

> [!MISTAKE]
> In Java, sorting with `(a, b) -> a[1] - b[1]`. LeetCode's tests include ends near −2³¹ and 2³¹ − 1, and the subtraction overflows. Use `Integer.compare`.

> [!MISTAKE]
> Shooting at the **start** of a balloon, or in its middle. An arrow further left can miss balloons that begin later; the end is never worse.

## Check yourself

```quiz
points = [[1, 2], [2, 3], [3, 4], [4, 5]]. How many arrows?
- 1
+ 2
- 4
> An arrow at 2 bursts [1, 2] and [2, 3]. An arrow at 4 bursts [3, 4] and [4, 5].
```
