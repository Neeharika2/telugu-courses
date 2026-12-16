## The problem

`height[i]` is the height of a bar at index `i`, all bars are one unit wide, and it rains. Water collects in the dips. Return the **total units of water** trapped.

> [!EXAMPLE]
> **Input:** height = [2, 0, 3, 0, 2]
>
> **Output:** 4
>
> Two units sit above each of the two zero-height bars, one on each side of the tall middle bar.

## 1. Brute force: find both walls for every bar

**Idea.** Water above bar `i` is decided by the **tallest wall on its left** and the **tallest wall on its right**:

```
water[i] = min(leftMax, rightMax) − height[i]
```

(`leftMax` and `rightMax` include bar i itself, so this is never negative.) For each bar, scan left and right to find them.

1. For each `i`, scan `height[0..i]` for `leftMax`, and `height[i..n − 1]` for `rightMax`.
2. Add `min(leftMax, rightMax) − height[i]` to the total.

```code
--- C++
int trap(vector<int>& height) {
    int n = height.size(), total = 0;
    for (int i = 0; i < n; i++) {
        int leftMax = 0, rightMax = 0;
        for (int j = 0; j <= i; j++) leftMax = max(leftMax, height[j]);
        for (int j = i; j < n; j++) rightMax = max(rightMax, height[j]);
        total += min(leftMax, rightMax) - height[i];
    }
    return total;
}
--- Java
static int trap(int[] height) {
    int n = height.length, total = 0;
    for (int i = 0; i < n; i++) {
        int leftMax = 0, rightMax = 0;
        for (int j = 0; j <= i; j++) leftMax = Math.max(leftMax, height[j]);
        for (int j = i; j < n; j++)
            rightMax = Math.max(rightMax, height[j]);
        total += Math.min(leftMax, rightMax) - height[i];
    }
    return total;
}
--- Python
def trap(height: list[int]) -> int:
    n, total = len(height), 0
    for i in range(n):
        left_max = max(height[:i + 1])
        right_max = max(height[i:])
        total += min(left_max, right_max) - height[i]
    return total
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Two scans for each bar. |
| Space | **O(1)** | A few variables. |

**What slows it down:** `leftMax` for bar i + 1 is just `leftMax` for bar i, maxed with one more bar, yet it's recomputed from scratch.

## 2. Better: precompute leftMax and rightMax arrays

**Idea.** Build both maximums once:

1. `leftMax[i]` = tallest of `height[0..i]`. Left to right: `leftMax[i] = max(leftMax[i − 1], height[i])`.
2. `rightMax[i]` = tallest of `height[i..n − 1]`. Right to left: `rightMax[i] = max(rightMax[i + 1], height[i])`.
3. Add `min(leftMax[i], rightMax[i]) − height[i]` for every i.

```code
--- C++
int trap(vector<int>& height) {
    int n = height.size();
    if (n == 0) return 0;
    vector<int> leftMax(n), rightMax(n);
    leftMax[0] = height[0];
    for (int i = 1; i < n; i++) leftMax[i] = max(leftMax[i - 1], height[i]);
    rightMax[n - 1] = height[n - 1];
    for (int i = n - 2; i >= 0; i--)
        rightMax[i] = max(rightMax[i + 1], height[i]);
    int total = 0;
    for (int i = 0; i < n; i++)
        total += min(leftMax[i], rightMax[i]) - height[i];
    return total;
}
--- Java
static int trap(int[] height) {
    int n = height.length;
    if (n == 0) return 0;
    int[] leftMax = new int[n], rightMax = new int[n];
    leftMax[0] = height[0];
    for (int i = 1; i < n; i++)
        leftMax[i] = Math.max(leftMax[i - 1], height[i]);
    rightMax[n - 1] = height[n - 1];
    for (int i = n - 2; i >= 0; i--)
        rightMax[i] = Math.max(rightMax[i + 1], height[i]);
    int total = 0;
    for (int i = 0; i < n; i++)
        total += Math.min(leftMax[i], rightMax[i]) - height[i];
    return total;
}
--- Python
def trap(height: list[int]) -> int:
    n = len(height)
    if n == 0:
        return 0
    left_max, right_max = [0] * n, [0] * n
    left_max[0] = height[0]
    for i in range(1, n):
        left_max[i] = max(left_max[i - 1], height[i])
    right_max[n - 1] = height[n - 1]
    for i in range(n - 2, -1, -1):
        right_max[i] = max(right_max[i + 1], height[i])
    return sum(min(left_max[i], right_max[i]) - height[i] for i in range(n))
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Three passes. |
| Space | **O(n)** | Two arrays. |

**What slows it down:** nothing in time, but the follow-up asks for **O(1) space**.

## 3. Optimal: two pointers

**Idea.** You don't need both maximums for every bar, only the **smaller** one. Notice which side's maximum is already final:

- If `height[left] < height[right]`, then the right side has a wall at least as tall as `height[left]`. So the water above `left` is decided by **`leftMax` alone**.
- Process that bar (update `leftMax`, add the water, move `left`), then repeat.
- Otherwise do the mirror image on the right.

> [!IMPORTANT]
> The pointer moves on the side with the **smaller bar**, and that is exactly the side whose maximum is known to be final. You never need the other side's maximum to compute its water.

### Dry run

```trace
title: height = [2, 0, 3, 0, 2]
lang: cpp
int l = 0, r = h.size() - 1;
int leftMax = 0, rightMax = 0, water = 0;
while (l < r) {
    if (h[l] < h[r]) {
        leftMax = max(leftMax, h[l]);
        water += leftMax - h[l];
        l++;
    } else {
        rightMax = max(rightMax, h[r]);
        water += rightMax - h[r];
        r--;
    }
}
return water;
===
1 | h=[2,0,3,0,2] l=0@h r=4@h | Start at both ends.
2 | leftMax=0 rightMax=0 water=0 | No walls seen yet.
3 | | `l < r`, so process one side.
4 | | h[0] = 2, h[4] = 2: not smaller, so use the right branch.
9 | rightMax=2 | The tallest wall from the right is 2.
10 | water=0 | 2 − 2 = 0: this bar fills its own space.
11 | r=3@h | Move the right pointer inward.
4 | | h[0] = 2 is not smaller than h[3] = 0.
9 | rightMax=2 | Still 2.
10 | water=2 | 2 − 0 = 2 units sit above this zero-height bar.
11 | r=2@h |
4 | | h[0] = 2 < h[2] = 3: now the left side is lower.
5 | leftMax=2 | The tallest wall from the left is 2.
6 | water=2 | 2 − 2 = 0 above this bar.
7 | l=1@h |
4 | | h[1] = 0 < h[2] = 3: left side again.
5 | leftMax=2 |
6 | water=4 | 2 − 0 = 2 more units.
7 | l=2@h |
3 | | `l == r`: the pointers meet, every bar was processed.
14 | | Return 4.
```

```code
--- C++
int trap(vector<int>& height) {
    int l = 0, r = (int)height.size() - 1;
    int leftMax = 0, rightMax = 0, water = 0;
    while (l < r) {
        if (height[l] < height[r]) {
            leftMax = max(leftMax, height[l]);
            water += leftMax - height[l];
            l++;
        } else {
            rightMax = max(rightMax, height[r]);
            water += rightMax - height[r];
            r--;
        }
    }
    return water;
}
--- Java
static int trap(int[] height) {
    int l = 0, r = height.length - 1;
    int leftMax = 0, rightMax = 0, water = 0;
    while (l < r) {
        if (height[l] < height[r]) {
            leftMax = Math.max(leftMax, height[l]);
            water += leftMax - height[l];
            l++;
        } else {
            rightMax = Math.max(rightMax, height[r]);
            water += rightMax - height[r];
            r--;
        }
    }
    return water;
}
--- Python
def trap(height: list[int]) -> int:
    l, r = 0, len(height) - 1
    left_max = right_max = water = 0
    while l < r:
        if height[l] < height[r]:
            left_max = max(left_max, height[l])
            water += left_max - height[l]
            l += 1
        else:
            right_max = max(right_max, height[r])
            water += right_max - height[r]
            r -= 1
    return water
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass with two pointers. |
| Space | **O(1)** | Two pointers and two maximums. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Scan both sides per bar | O(n²) | O(1) | To state the formula. |
| leftMax / rightMax arrays | O(n) | O(n) | The clearest way to explain it. |
| **Two pointers** | **O(n)** | **O(1)** | The expected final answer. |

## Important points

> [!TIP]
> If the O(1)-space version feels risky, write the two-array version first and say the complexity. It is a correct answer, just uses more memory. Then offer the pointer version as the optimisation.

> [!INTERVIEW]
> The sentence that earns the point: *"When `height[left] < height[right]`, the right side has a wall at least as tall as the left bar, so `leftMax` is enough to compute the water above `left`."* The rest is bookkeeping.

> [!NOTE]
> Do not confuse this with **Container With Most Water**. That problem picks **two** lines and asks for one rectangle. This one adds water above **every** bar.

## Common mistakes

> [!MISTAKE]
> Adding `min(leftMax, rightMax) - height[i]` in the pointer version without knowing the other side. Here you deliberately use the **current side's** max, because the shorter side's maximum is the final one.

> [!MISTAKE]
> Adding water before updating the maximum. The wall has to include the current bar first: update `leftMax`, then add `leftMax - height[left]`.

> [!MISTAKE]
> Treating the bars as points. Each bar is one unit wide, so the water above bar `i` is counted once, not once per gap.

## Check yourself

```quiz
For height = [3, 0, 0, 2], how much water is trapped?
+ 4
- 2
- 3
- 5
> min(left wall, right wall) = min(3, 2) = 2 above each of the two empty bars, so 2 + 2 = 4.
```

```quiz
When height[left] < height[right], which side does the two-pointer version process?
+ left
- right
- both
- it depends on the previous move
> The left bar is shorter, so the right wall is at least as tall as it and leftMax alone decides the water above the left bar.
```
