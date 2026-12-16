## The problem

`stalls` holds the positions of some stalls on a straight line, in any order. Put `k` cows in `k` different stalls so that the **two closest cows** are as far apart as possible. Return that distance.

> [!EXAMPLE]
> **Input:** stalls = [9, 1, 8, 2, 4], k = 3
>
> **Output:** 3
>
> Put the cows at 1, 4 and 8. The gaps are 3 and 4, so the two closest cows are 3 apart. No placement does better.

LeetCode 1552 (Magnetic Force) is the same problem, with balls and baskets.

## Can the cows keep a chosen gap?

Finding the best gap directly is hard. An easier question: **can we place k cows with at least `gap` between neighbours?** Sort the stalls, then walk from left to right:

1. Put the first cow in the **leftmost** stall.
2. Put the next cow in the **first** stall that is at least `gap` away from the last cow.
3. If k cows find a place, the gap works.

Here is the test for gap = 3:

```trace
title: sorted stalls = [1, 2, 4, 8, 9], gap = 3, k = 3
lang: cpp
int cows = 1, last = stalls[0];
for (int i = 1; i < (int)stalls.size(); i++) {
    if (stalls[i] - last >= gap) {
        cows++;
        last = stalls[i];
    }
}
return cows >= k;
===
1 | stalls=[1,2,4,8,9] gap=3 k=3 cows=1 last=1 | The first cow goes to position 1.
3 | i=1@stalls | 2 − 1 = 1: too close. Skip this stall.
3 | i=2@stalls | 4 − 1 = 3: far enough.
4 | cows=2 | The second cow goes here.
5 | last=4 | Measure from position 4 now.
3 | i=3@stalls | 8 − 4 = 4: far enough.
4 | cows=3 | The third cow goes here.
5 | last=8 | Measure from position 8 now.
3 | i=4@stalls | 9 − 8 = 1: too close.
8 | -i | 3 cows are placed and k = 3: gap 3 works.
```

> [!TIP]
> Why take the first stall that fits? Placing a cow further left never hurts: it leaves **more room** for the cows after it.

## 1. Brute force: try gap 1, 2, 3, …

**Idea.** Test every gap from 1 upwards. The last one that works is the answer.

1. Sort the stalls.
2. Start with `gap = 1`. While the cows fit, try `gap + 1`.
3. The first gap that fails is one too big, so return `gap - 1`.

**On the example:** gap 1 → cows at 1, 2, 4, it works. Gap 2 → 1, 4, 8, it works. Gap 3 → 1, 4, 8, it works. Gap 4 → only 1 and 8, so it fails → return **3**.

```code
--- C++
bool canPlace(vector<int>& stalls, int k, int gap) {
    int cows = 1, last = stalls[0];
    for (int i = 1; i < (int)stalls.size(); i++) {
        if (stalls[i] - last >= gap) {
            cows++;
            last = stalls[i];
        }
    }
    return cows >= k;
}

int aggressiveCows(vector<int>& stalls, int k) {
    sort(stalls.begin(), stalls.end());
    int gap = 1;
    while (canPlace(stalls, k, gap)) gap++;
    return gap - 1;
}
--- Java
static boolean canPlace(int[] stalls, int k, int gap) {
    int cows = 1, last = stalls[0];
    for (int i = 1; i < stalls.length; i++) {
        if (stalls[i] - last >= gap) {
            cows++;
            last = stalls[i];
        }
    }
    return cows >= k;
}

static int aggressiveCows(int[] stalls, int k) {
    Arrays.sort(stalls);
    int gap = 1;
    while (canPlace(stalls, k, gap)) gap++;
    return gap - 1;
}
--- Python
def can_place(stalls: list[int], k: int, gap: int) -> bool:
    cows, last = 1, stalls[0]
    for s in stalls[1:]:
        if s - last >= gap:
            cows += 1
            last = s
    return cows >= k

def aggressive_cows(stalls: list[int], k: int) -> int:
    stalls.sort()
    gap = 1
    while can_place(stalls, k, gap):
        gap += 1
    return gap - 1
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n + n · D)** | Sorting, then up to D gaps with n stalls checked for each. D is the distance from the first stall to the last, which can be huge. |
| Space | **O(1)** | A few numbers, besides what the sort uses. |

**What slows it down:** each test moves the gap by only **1**. But if gap 100 works, every smaller gap works too, so testing them is wasted time.

## 2. Optimal: binary search on the gap

**Idea.** A bigger gap is always **harder** to keep. So the answers to "does this gap work?" look like this:

```boxes
title: sorted stalls = [1, 2, 4, 8, 9], k = 3
gap 1 = yes : 1, 2, 4
gap 2 = yes : 1, 4, 8
gap 3 = yes : 1, 4, 8 : the last yes
gap 4 = no : only 1 and 8
gap 5 and up = no : 2 cows or fewer
```

First only "yes", then only "no". Binary search can find the **last yes**.

1. Sort the stalls.
2. The gap is between `lo = 1` and `hi = last stall − first stall`.
3. While `lo <= hi`, take `mid` and test it:
   - mid works: save it in `best`, then look for a bigger gap: `lo = mid + 1`
   - mid fails: every bigger gap fails too, so look lower: `hi = mid - 1`
4. Return `best`, the biggest gap that worked.

### Dry run

```trace
title: sorted stalls = [1, 2, 4, 8, 9], k = 3
lang: cpp
sort(stalls.begin(), stalls.end());
int lo = 1, hi = stalls.back() - stalls[0], best = 0;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (canPlace(stalls, k, mid)) {
        best = mid;
        lo = mid + 1;
    } else {
        hi = mid - 1;
    }
}
return best;
===
1 | stalls=[1,2,4,8,9] k=3 | Sort the stalls first.
2 | lo=1 hi=8 best=0 | The gap is between 1 and 9 − 1 = 8.
4 | mid=4 | Try gap 4.
5 | | Cows go to 1 and 8. Only 2 cows fit: gap 4 fails.
9 | hi=3 | Gaps 4 to 8 are all too big.
4 | mid=2 | Try gap 2.
5 | | Cows go to 1, 4 and 8. All 3 fit: gap 2 works.
6 | best=2 | The best gap so far is 2.
7 | lo=3 | Look for a bigger one.
4 | mid=3 | Try gap 3.
5 | | Cows go to 1, 4 and 8. All 3 fit: gap 3 works.
6 | best=3 | The best gap so far is 3.
7 | lo=4 | Look for a bigger one.
3 | -mid | lo = 4 is past hi = 3: nothing is left to try.
12 | | Return 3.
```

```code
--- C++
bool canPlace(vector<int>& stalls, int k, int gap) {
    int cows = 1, last = stalls[0];
    for (int i = 1; i < (int)stalls.size(); i++) {
        if (stalls[i] - last >= gap) {
            cows++;
            last = stalls[i];
        }
    }
    return cows >= k;
}

int aggressiveCows(vector<int>& stalls, int k) {
    sort(stalls.begin(), stalls.end());
    int lo = 1, hi = stalls.back() - stalls[0], best = 0;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (canPlace(stalls, k, mid)) {
            best = mid;
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    return best;
}
--- Java
static boolean canPlace(int[] stalls, int k, int gap) {
    int cows = 1, last = stalls[0];
    for (int i = 1; i < stalls.length; i++) {
        if (stalls[i] - last >= gap) {
            cows++;
            last = stalls[i];
        }
    }
    return cows >= k;
}

static int aggressiveCows(int[] stalls, int k) {
    Arrays.sort(stalls);
    int lo = 1, hi = stalls[stalls.length - 1] - stalls[0], best = 0;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (canPlace(stalls, k, mid)) {
            best = mid;
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    return best;
}
--- Python
def can_place(stalls: list[int], k: int, gap: int) -> bool:
    cows, last = 1, stalls[0]
    for s in stalls[1:]:
        if s - last >= gap:
            cows += 1
            last = s
    return cows >= k

def aggressive_cows(stalls: list[int], k: int) -> int:
    stalls.sort()
    lo, hi, best = 1, stalls[-1] - stalls[0], 0
    while lo <= hi:
        mid = (lo + hi) // 2
        if can_place(stalls, k, mid):
            best = mid
            lo = mid + 1
        else:
            hi = mid - 1
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n + n · log D)** | Sorting, then about 30 tests even when D is 10⁹. Each test reads the n stalls once. |
| Space | **O(1)** | A few numbers, besides what the sort uses. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Try every gap | O(n log n + n · D) | O(1) | To state the idea. |
| **Binary search on the gap** | **O(n log n + n · log D)** | **O(1)** | The expected answer. |

## Important points

> [!IMPORTANT]
> **Koko** wants the **smallest** speed that works, so a "yes" moves the search **left**. Here we want the **biggest** gap that works, so a "yes" moves it **right**. Decide this before writing the loop.

> [!INTERVIEW]
> "Make the **smallest** distance as **big** as possible" is a strong hint for binary search on the answer. So is "make the biggest load as small as possible", which is the next problem.

## Common mistakes

> [!MISTAKE]
> Forgetting to sort. The test walks from left to right, so the positions must be in order.

> [!MISTAKE]
> Measuring from the previous **stall** instead of the last **cow**. `last` changes only when a cow is placed.

> [!MISTAKE]
> Stopping at the first gap that works. A "yes" only means this gap is possible; a bigger one may work too.

## Check yourself

```quiz
stalls = [1, 5, 6, 12], k = 2. What's the answer?
- 6
- 7
+ 11
> With only two cows, put them in the first and the last stall: 12 − 1 = 11.
```
