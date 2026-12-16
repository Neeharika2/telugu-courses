## The problem

There are several `piles` of bananas. Koko picks a speed of `k` bananas per hour. Each hour she eats up to k bananas from **one** pile; if the pile has fewer left, she finishes it and waits for the next hour. Return the **smallest k** that lets her finish everything within `h` hours.

> [!EXAMPLE]
> **Input:** piles = [3, 6, 7, 11], h = 8
>
> **Output:** 4

## How many hours does a speed need?

One pile of `p` bananas takes **p / k hours, rounded up**. Add that up for all the piles:

```boxes
title: speed k = 4
pile 3 = 1 hour : 3 / 4, rounded up
pile 6 = 2 hours : 6 / 4, rounded up
pile 7 = 2 hours : 7 / 4, rounded up
pile 11 = 3 hours : 11 / 4, rounded up
total = 8 hours : 8 <= 8 : speed 4 works
```

> [!TIP]
> To round up with whole numbers: `(p + k − 1) / k`. For 7 / 4: (7 + 3) / 4 = 10 / 4 = 2.

## 1. Brute force: try 1, 2, 3, …

**Idea.** Try every speed from 1 upwards. The first one that's fast enough is the smallest.

1. Start with `k = 1`.
2. Work out the total hours for k. If it's at most h, return k. Otherwise try `k + 1`.

**On the example:** k = 1 → 27 hours. k = 2 → 15. k = 3 → 10. k = 4 → **8**, which fits → return 4.

```code
--- C++
long long hoursAt(vector<int>& piles, int k) {
    long long hours = 0;
    for (int p : piles) hours += ((long long)p + k - 1) / k;
    return hours;
}

int minEatingSpeed(vector<int>& piles, int h) {
    int k = 1;
    while (hoursAt(piles, k) > h) k++;
    return k;
}
--- Java
static long hoursAt(int[] piles, int k) {
    long hours = 0;
    for (int p : piles) hours += ((long) p + k - 1) / k;
    return hours;
}

static int minEatingSpeed(int[] piles, int h) {
    int k = 1;
    while (hoursAt(piles, k) > h) k++;
    return k;
}
--- Python
def hours_at(piles: list[int], k: int) -> int:
    return sum((p + k - 1) // k for p in piles)

def min_eating_speed(piles: list[int], h: int) -> int:
    k = 1
    while hours_at(piles, k) > h:
        k += 1
    return k
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n · max)** | Up to `max` speeds, where max is the biggest pile, and n piles for each. With max = 10⁹ that's far too slow. |
| Space | **O(1)** | Two numbers. |

**What slows it down:** each test rules out only **one** speed. But if speed 1 000 is too slow, then every speed below it is too slow as well. One test could rule out many speeds at once.

## 2. Optimal: binary search on the answer

**Idea.** A faster speed never needs **more** hours. So the list of speeds, marked "fast enough?", always looks like this:

```boxes
title: piles = [3, 6, 7, 11], h = 8
speed 1 = no : 27 hours
speed 2 = no : 15 hours
speed 3 = no : 10 hours
speed 4 = yes : 8 hours : the first yes
speed 5 and up = yes : 8 hours or fewer
```

First only "no", then only "yes". That's a sorted order, so binary search can find the **first yes**.

1. The slowest possible speed is `lo = 1`. The fastest one worth trying is `hi = the biggest pile`: at that speed, every pile takes one hour.
2. While `lo < hi`, take `mid` and work out its hours:
   - hours <= h: mid works, but a slower speed might too: `hi = mid`
   - hours > h: mid is too slow, and so is everything below it: `lo = mid + 1`
3. When lo and hi meet, that's the smallest speed that works.

### Dry run

```trace
title: piles = [3, 6, 7, 11], h = 8
lang: cpp
int lo = 1, hi = *max_element(piles.begin(), piles.end());
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (hoursAt(piles, mid) <= h) hi = mid;
    else lo = mid + 1;
}
return lo;
===
1 | piles=[3,6,7,11] h=8 lo=1 hi=11 | The answer is a speed between 1 and 11.
3 | mid=6 | Try speed 6.
4 | hours=6 hi=6 | 1 + 1 + 2 + 2 = 6 hours: fits in 8. Maybe a slower speed works too.
3 | mid=3 | Try speed 3.
5 | hours=10 lo=4 | 1 + 2 + 3 + 4 = 10 hours: too slow. So are speeds 1 and 2.
3 | mid=5 | Try speed 5.
4 | hours=8 hi=5 | 1 + 2 + 2 + 3 = 8 hours: fits.
3 | mid=4 | Try speed 4.
4 | hours=8 hi=4 | 1 + 2 + 2 + 3 = 8 hours: fits. Now lo = hi = 4.
7 | -mid -hours | Return 4.
```

```code
--- C++
long long hoursAt(vector<int>& piles, int k) {
    long long hours = 0;
    for (int p : piles) hours += ((long long)p + k - 1) / k;
    return hours;
}

int minEatingSpeed(vector<int>& piles, int h) {
    int lo = 1, hi = *max_element(piles.begin(), piles.end());
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (hoursAt(piles, mid) <= h) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}
--- Java
static long hoursAt(int[] piles, int k) {
    long hours = 0;
    for (int p : piles) hours += ((long) p + k - 1) / k;
    return hours;
}

static int minEatingSpeed(int[] piles, int h) {
    int lo = 1, hi = 1;
    for (int p : piles) hi = Math.max(hi, p);
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (hoursAt(piles, mid) <= h) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}
--- Python
def hours_at(piles: list[int], k: int) -> int:
    return sum((p + k - 1) // k for p in piles)

def min_eating_speed(piles: list[int], h: int) -> int:
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if hours_at(piles, mid) <= h:
            hi = mid
        else:
            lo = mid + 1
    return lo
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n · log max)** | About 30 speeds are tested, even when the biggest pile is 10⁹. Each test reads all n piles. |
| Space | **O(1)** | A few numbers. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Try every speed | O(n · max) | O(1) | To state the idea. |
| **Binary search on the answer** | **O(n · log max)** | **O(1)** | The expected answer. |

## Important points

> [!IMPORTANT]
> **Binary search on the answer** fits whenever a question asks for the **smallest** (or largest) value that works, and "does this value work?" changes from no to yes only **once**. Write the test first (`hoursAt`); the search around it is always the same.

> [!INTERVIEW]
> The same shape solves **Aggressive Cows** and **Split Array Largest Sum**, later in this pattern. Only the test changes.

## Common mistakes

> [!MISTAKE]
> Using `p / k` without rounding up. A pile of 7 at speed 4 takes 2 hours, not 1: Koko can't start another pile in the rest of the hour.

> [!MISTAKE]
> Storing the hours in an `int`. At speed 1 the total can be up to 10⁴ piles × 10⁹ bananas. Use a 64-bit type.

> [!MISTAKE]
> Starting at `lo = 0`. Speed 0 isn't possible, and it leads to a division by zero.

## Check yourself

```quiz
piles = [30, 11, 23, 4, 20], and h = 5. What's the answer?
- 20
- 23
+ 30
> There are 5 piles and 5 hours, so every pile must be finished in one hour. The speed must be at least the biggest pile.
```
