## The problem

Return the largest sum of a **non-empty** subarray of `arr`, where you may **delete at most one element** from the subarray. After the deletion the subarray must still have at least one element.

> [!EXAMPLE]
> **Input:** arr = [1, −2, 0, 3]
>
> **Output:** 4
>
> Take [1, −2, 0, 3] and delete −2: [1, 0, 3] = 4.

## The key fact

If you delete one element from a subarray, the best one to delete is its **smallest** element (deleting it adds the most). And you only delete when that helps, which means it's negative. Every approach below is a smarter way to try "subarray, minus its worst element".

## 1. Brute force: every subarray, minus its smallest element

**Idea.** For every subarray, the best result is either its sum (no deletion) or its sum minus its smallest element (one deletion, only if the subarray has 2 or more elements). Keep a running sum and running minimum while extending.

1. For every start `i`: `sum = 0`, `smallest = +∞`.
2. For `j` from `i`: add `arr[j]` to `sum`, update `smallest`.
3. Candidates: `sum`; and, if `j > i`, `sum − smallest`. Keep the largest.

**On the example:** the whole array [1, −2, 0, 3] has sum 2 and smallest −2, so deleting gives 2 − (−2) = **4**. No subarray does better.

```code
--- C++
int maximumSum(vector<int>& arr) {
    int n = arr.size(), best = arr[0];
    for (int i = 0; i < n; i++) {
        int sum = 0, smallest = INT_MAX;
        for (int j = i; j < n; j++) {
            sum += arr[j];
            smallest = min(smallest, arr[j]);
            best = max(best, sum);
            if (j > i) best = max(best, sum - smallest);
        }
    }
    return best;
}
--- Java
static int maximumSum(int[] arr) {
    int n = arr.length, best = arr[0];
    for (int i = 0; i < n; i++) {
        int sum = 0, smallest = Integer.MAX_VALUE;
        for (int j = i; j < n; j++) {
            sum += arr[j];
            smallest = Math.min(smallest, arr[j]);
            best = Math.max(best, sum);
            if (j > i) best = Math.max(best, sum - smallest);
        }
    }
    return best;
}
--- Python
def maximum_sum(arr: list[int]) -> int:
    n, best = len(arr), arr[0]
    for i in range(n):
        total, smallest = 0, float("inf")
        for j in range(i, n):
            total += arr[j]
            smallest = min(smallest, arr[j])
            best = max(best, total)
            if j > i:
                best = max(best, total - smallest)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every start, every end. |
| Space | **O(1)** | A sum and a minimum. |

**What slows it down:** n can be 10⁵. We need to stop trying every start.

## 2. Better: best run ending before, best run starting after

**Idea.** If you delete index `i`, the best subarray is "the best run **ending at i − 1**" joined to "the best run **starting at i + 1**". Both can be computed for every index with Kadane, once from the left and once from the right.

1. `endHere[i]` = best sum of a subarray ending at i (Kadane, left to right).
2. `startHere[i]` = best sum of a subarray starting at i (Kadane, right to left).
3. No deletion: the largest `endHere[i]`.
4. Delete index `i` (for 0 < i < n − 1): `endHere[i − 1] + startHere[i + 1]`.
5. Return the largest of all of these.

**On the example** (arr = [1, −2, 0, 3]):

| i | 0 | 1 | 2 | 3 |
| --- | --- | --- | --- | --- |
| arr | 1 | −2 | 0 | 3 |
| endHere | 1 | −1 | 0 | 3 |
| startHere | 2 | 1 | 3 | 3 |

- No deletion: the best `endHere` is 3.
- Delete i = 1: endHere[0] + startHere[2] = 1 + 3 = **4**.
- Delete i = 2: endHere[1] + startHere[3] = −1 + 3 = 2.
- Answer **4**.

```code
--- C++
int maximumSum(vector<int>& arr) {
    int n = arr.size();
    vector<int> endHere(n), startHere(n);
    endHere[0] = arr[0];
    for (int i = 1; i < n; i++)
        endHere[i] = max(arr[i], endHere[i - 1] + arr[i]);
    startHere[n - 1] = arr[n - 1];
    for (int i = n - 2; i >= 0; i--)
        startHere[i] = max(arr[i], startHere[i + 1] + arr[i]);
    int best = *max_element(endHere.begin(), endHere.end());
    for (int i = 1; i + 1 < n; i++)
        best = max(best, endHere[i - 1] + startHere[i + 1]);
    return best;
}
--- Java
static int maximumSum(int[] arr) {
    int n = arr.length;
    int[] endHere = new int[n], startHere = new int[n];
    endHere[0] = arr[0];
    for (int i = 1; i < n; i++)
        endHere[i] = Math.max(arr[i], endHere[i - 1] + arr[i]);
    startHere[n - 1] = arr[n - 1];
    for (int i = n - 2; i >= 0; i--)
        startHere[i] = Math.max(arr[i], startHere[i + 1] + arr[i]);
    int best = endHere[0];
    for (int x : endHere) best = Math.max(best, x);
    for (int i = 1; i + 1 < n; i++)
        best = Math.max(best, endHere[i - 1] + startHere[i + 1]);
    return best;
}
--- Python
def maximum_sum(arr: list[int]) -> int:
    n = len(arr)
    end_here, start_here = arr[:], arr[:]
    for i in range(1, n):
        end_here[i] = max(arr[i], end_here[i - 1] + arr[i])
    for i in range(n - 2, -1, -1):
        start_here[i] = max(arr[i], start_here[i + 1] + arr[i])
    best = max(end_here)
    for i in range(1, n - 1):
        best = max(best, end_here[i - 1] + start_here[i + 1])
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Three passes. |
| Space | **O(n)** | Two arrays. |

**What slows it down:** nothing in time, but two arrays are kept. One pass with two running numbers is enough.

## 3. Optimal: two running values (Kadane with a deletion)

**Idea.** At each index keep two "ending here" values:

```boxes
title: Two states at every index
noDel = best sum ending here, nothing deleted : plain Kadane : max(noDel + x, x)
oneDel = best sum ending here, one element deleted : with deletion : max(oneDel + x, previous noDel)
```

Why `oneDel = max(oneDel + x, previous noDel)`? A run ending here with one deletion either:

- already used its deletion earlier, and now **keeps x**: `oneDel + x`; or
- **deletes x itself**: then what's left is the best run ending at the previous index with no deletion: `previous noDel`.

1. Start: `noDel = arr[0]`, `oneDel = −∞` (one deletion from a single element would leave nothing), `best = arr[0]`.
2. For each next `x`: compute the new `oneDel` **first** (it needs the old `noDel`), then the new `noDel`.
3. `best = max(best, noDel, oneDel)`.

### Dry run

```trace
title: arr = [1, -2, 0, 3]
lang: cpp
int noDel = arr[0], oneDel = INT_MIN / 2, best = arr[0];
for (int i = 1; i < (int)arr.size(); i++) {
    int x = arr[i];
    oneDel = max(oneDel + x, noDel);
    noDel = max(noDel + x, x);
    best = max(best, max(noDel, oneDel));
}
return best;
===
1 | arr=[1,-2,0,3] noDel=1 oneDel=-∞ best=1 | Index 0: just [1]. No deletion is possible yet.
2 | i=1@arr |
3 | x=-2 |
4 | oneDel=1 | Delete −2 itself: what's left is the old noDel, [1] = 1.
5 | noDel=-1 | Extend: 1 − 2 = −1 beats starting again at −2.
6 | best=1 |
2 | i=2@arr |
3 | x=0 |
4 | oneDel=1 | Keep 0 after the deletion: 1 + 0 = 1 ([1, 0] with −2 deleted). Deleting 0 instead gives the old noDel −1.
5 | noDel=0 | Start again at 0: better than −1 + 0.
6 | best=1 |
2 | i=3@arr |
3 | x=3 |
4 | oneDel=4 | Keep 3: 1 + 3 = 4, the run [1, 0, 3] with −2 deleted.
5 | noDel=3 | 0 + 3 = 3.
6 | best=4 |
8 | -i | Return 4.
```

```code
--- C++
int maximumSum(vector<int>& arr) {
    int noDel = arr[0], oneDel = INT_MIN / 2, best = arr[0];
    for (int i = 1; i < (int)arr.size(); i++) {
        int x = arr[i];
        oneDel = max(oneDel + x, noDel);
        noDel = max(noDel + x, x);
        best = max(best, max(noDel, oneDel));
    }
    return best;
}
--- Java
static int maximumSum(int[] arr) {
    int noDel = arr[0], oneDel = Integer.MIN_VALUE / 2, best = arr[0];
    for (int i = 1; i < arr.length; i++) {
        int x = arr[i];
        oneDel = Math.max(oneDel + x, noDel);
        noDel = Math.max(noDel + x, x);
        best = Math.max(best, Math.max(noDel, oneDel));
    }
    return best;
}
--- Python
def maximum_sum(arr: list[int]) -> int:
    no_del, one_del, best = arr[0], float("-inf"), arr[0]
    for x in arr[1:]:
        one_del = max(one_del + x, no_del)
        no_del = max(no_del + x, x)
        best = max(best, no_del, one_del)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass. |
| Space | **O(1)** | Three numbers. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every subarray minus its smallest | O(n²) | O(1) | To state the idea. |
| Best ending before + best starting after | O(n) | O(n) | Very clear to explain. |
| **Two running states** | **O(n)** | **O(1)** | The expected answer; a first taste of DP with states. |

## Important points

> [!TIP]
> `INT_MIN / 2` (instead of `INT_MIN`) stands for "impossible" without overflowing: adding a number down to −10⁴ to `INT_MIN` would wrap around to a huge positive value.

> [!INTERVIEW]
> This is **dynamic programming with two states** dressed as Kadane. The same "with / without the special move" idea appears in many problems, like stock trading with a cooldown.

## Common mistakes

> [!MISTAKE]
> Updating `noDel` first and then using it for `oneDel`. `oneDel` needs the **previous** index's `noDel` ("delete x, keep what ended just before").

> [!MISTAKE]
> Allowing the deletion to empty the subarray. For [−1, −1], deleting one −1 from [−1] would give 0, but the subarray must keep at least one element. The answer is −1.

## Check yourself

```quiz
arr = [1, −2, −2, 3]. What is the answer?
- 2
+ 3
- 4
> One deletion can't remove both −2s. Deleting one leaves [1, −2, 3] = 2 or [−2, 3] = 1; [3] alone = 3 is best.
```

```quiz
In the optimal version, what does `oneDel = previous noDel` mean?
+ Delete the current element and keep the best run that ended just before it
- Delete the previous element
- Start a new run at the current element
> "previous noDel" is the best run ending one step back, with nothing deleted. Skipping x attaches nothing new to it.
```
