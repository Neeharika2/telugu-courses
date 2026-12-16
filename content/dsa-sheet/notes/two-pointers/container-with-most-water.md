## The problem

You are given `height`, where `height[i]` is the height of a vertical line at index `i`. Pick **two lines**; together with the x-axis they form a container. Return the **maximum area** of water it can hold.

```
area = min(height[left], height[right]) * (right - left)
```

> [!EXAMPLE]
> **Input:** height = [1, 8, 6, 2, 5, 4, 8, 3, 7]
>
> **Output:** 49
>
> The lines at indexes 1 and 8 give `min(8, 7) * (8 − 1) = 7 * 7 = 49`.

## 1. Brute force: try every pair of lines

**Idea.** Every pair of lines `i < j` makes a container. Its height is the **shorter** line and its width is `j − i`. Try them all.

```code
--- C++
int maxArea(vector<int>& height) {
    int n = height.size(), best = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            best = max(best, min(height[i], height[j]) * (j - i));
    return best;
}
--- Java
static int maxArea(int[] height) {
    int n = height.length, best = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            best = Math.max(best, Math.min(height[i], height[j]) * (j - i));
    return best;
}
--- Python
def max_area(height: list[int]) -> int:
    n, best = len(height), 0
    for i in range(n):
        for j in range(i + 1, n):
            best = max(best, min(height[i], height[j]) * (j - i))
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every pair. |
| Space | **O(1)** | A best-so-far. |

**What slows it down:** with n up to 10⁵, that's 5 × 10⁹ pairs. Most pairs can be ruled out without being tried, and there's no useful middle step before the two-pointer answer.

## 2. Optimal: two pointers, always move the shorter line

**Idea.** Start with the **widest** container: `left` at 0 and `right` at the last index. Now the width is as large as it can ever be, and the **shorter** line decides the area. Ask: can moving a line ever help?

- Move the **taller** line: the height is still capped by the shorter line, and the width shrinks. The area cannot grow.
- Move the **shorter** line: the height might grow, and the width shrinks a little. This is the only move with a chance.

So the rule is one line: **compute the area, then move the shorter line inward.** When the pointers meet, the best area seen is the answer.

> [!IMPORTANT]
> This is not "try random pairs". Every time you move the shorter line you **discard it forever**, and that is safe: no future pair can use it as the taller side, because the current partner is already taller and is the widest it will ever be.

### Dry run

```trace
title: height = [1, 8, 6, 2, 5, 4, 8, 3, 7]
lang: cpp
int l = 0, r = n - 1, best = 0;
while (l < r) {
    area = min(h[l], h[r]) * (r - l);
    best = max(best, area);
    if (h[l] < h[r])
        l++;
    else
        r--;
}
return best;
===
1 | h=[1,8,6,2,5,4,8,3,7] l=0@h r=8@h best=0 | Start with the widest possible container.
2 | | `l < r`, so this pair can be checked.
3 | area=8 | min(1, 7) × (8 − 0) = 1 × 8.
4 | best=8 | The first area becomes the best.
5 | | The left line (1) is shorter.
6 | l=1@h | Move the shorter side: the 1 can never be the limiting line again.
3 | area=49 | min(8, 7) × (8 − 1) = 7 × 7.
4 | best=49 | A big jump: 49 is the new best.
5 | | Now the right line (7) is shorter.
8 | r=7@h | Move the right side instead.
3 | area=18 | min(8, 3) × (7 − 1) = 3 × 6.
4 | best=49 | 18 does not beat 49, so best stays.
5 | | 8 > 3: the right line is still the shorter one.
8 | r=6@h |
3 | area=40 | min(8, 8) × (6 − 1) = 8 × 5.
4 | best=49 | 40 is close, but not better.
5 | | Equal heights: the code takes the else branch.
8 | r=5@h |
3 | area=16 | min(8, 4) × (5 − 1) = 4 × 4.
4 | best=49 |
8 | r=4@h | h[4] = 5 is shorter than 8: move right again.
3 | area=15 | min(8, 5) × (4 − 1) = 5 × 3.
4 | best=49 |
8 | r=1@h | The remaining pairs are narrower and the short side keeps falling.
2 | | The pointers meet: `l == r`, so the loop ends.
10 | | Return 49.
```

```code
--- C++
int maxArea(vector<int>& height) {
    int l = 0, r = (int)height.size() - 1, best = 0;
    while (l < r) {
        int area = min(height[l], height[r]) * (r - l);
        best = max(best, area);
        if (height[l] < height[r]) l++;
        else r--;
    }
    return best;
}
--- Java
static int maxArea(int[] height) {
    int l = 0, r = height.length - 1, best = 0;
    while (l < r) {
        int area = Math.min(height[l], height[r]) * (r - l);
        best = Math.max(best, area);
        if (height[l] < height[r]) l++;
        else r--;
    }
    return best;
}
--- Python
def max_area(height: list[int]) -> int:
    l, r = 0, len(height) - 1
    best = 0
    while l < r:
        area = min(height[l], height[r]) * (r - l)
        best = max(best, area)
        if height[l] < height[r]:
            l += 1
        else:
            r -= 1
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Each step moves one pointer inwards. |
| Space | **O(1)** | Two indexes and a best. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every pair | O(n²) | O(1) | To state the idea. |
| **Two pointers** | **O(n)** | **O(1)** | The expected answer. Be ready to explain why moving the shorter line is safe. |

## Important points

> [!TIP]
> Equal heights: either pointer can move, because both lines limit the area the same way. The code moves the right one; the result is the same.

> [!INTERVIEW]
> The follow-up is almost always **"why is it safe to throw a line away?"** Answer: with that line as the shorter side, the current partner is the tallest it will ever have and the width is as wide as it will ever be, so no future pair using it can beat the current area. This is exactly the proof interviewers listen for.

> [!NOTE]
> The next question in this topic, **Trapping Rain Water**, also starts from both ends, but it stores `leftMax` and `rightMax` because it adds water above **every** bar, not just one pair of lines.

## Common mistakes

> [!MISTAKE]
> Moving the **taller** line because it looks more promising. The area is limited by the shorter line, so this can only shrink the width and cannot raise the height.

> [!MISTAKE]
> Forgetting `min(height[l], height[r])`. The water level is set by the lower line, not by either line alone.

> [!MISTAKE]
> Moving a pointer before computing the area. Compute first, compare, and only then decide which side to discard.

## Check yourself

```quiz
For height = [4, 3, 2, 1, 4], what is the maximum area?
+ 16
- 12
- 9
- 20
> The end lines are 4 and 4, width 4: min(4, 4) × 4 = 16.
```

```quiz
Why is it safe to move the shorter line inward?
- It is the line that holds the least water
+ Every later pair with it is narrower, and its current partner is already taller
- Because the array is sorted
- Because the shorter line can never hold water
> With the shorter line fixed, the height is capped by it and the width only shrinks from here, so the current area is its best possible area.
```
