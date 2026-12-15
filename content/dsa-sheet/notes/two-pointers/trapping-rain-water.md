## The problem

`height[i]` is the height of a bar at index `i`, all bars are one unit wide, and it rains. Water collects in the dips. Return the **total units of water** trapped.

> [!EXAMPLE]
> **Input:** height = [2, 0, 3, 0, 2]
>
> **Output:** 4
>
> Two units sit above each of the two zero-height bars, one on each side of the tall middle bar.

## How to think about it

Water above bar `i` is decided by the **tallest wall on its left** and the **tallest wall on its right**:

```
water[i] = max(0, min(leftMax, rightMax) - height[i])
```

The straightforward version builds a `leftMax` array and a `rightMax` array, then adds the water in one pass: **O(n) time, O(n) space**. The two-pointer version gets the same answer with **O(1) space**.

The trick is to notice which side's maximum is already final:

- If `height[left] < height[right]`, then the right side has a wall at least as tall as `height[left]`. So the water above `left` is decided by **`leftMax` alone**.
- Process that bar (update `leftMax`, add the water, move `left`), then repeat.
- Otherwise do the mirror image on the right.

> [!IMPORTANT]
> The pointer moves on the side with the **smaller bar**, and that is exactly the side whose maximum is known to be final. You never need the other side's maximum to compute its water.

## Dry run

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

## Code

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

## Complexity

| Approach | Time | Space |
| --- | --- | --- |
| prefix max + suffix max arrays | O(n) | O(n) |
| **two pointers** | **O(n)** | **O(1)** |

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
