## The problem

You get two **sorted** arrays, `a` and `b`. Return the **median** of all their numbers together. The median is the middle number in sorted order. If the count is even, it's the average of the two middle numbers.

> [!EXAMPLE]
> **Input:** a = [2, 5, 9, 14, 20], b = [3, 4, 8, 11, 16, 18]
>
> **Output:** 9
>
> Together in order: 2, 3, 4, 5, 8, **9**, 11, 14, 16, 18, 20. There are 11 numbers, so the 6th is the median.

For an even count, such as a = [1, 3] and b = [2, 4], the order is 1, 2, 3, 4 and the median is (2 + 3) / 2 = **2.5**.

LeetCode asks for O(log(m + n)) time, where m and n are the two lengths.

## 1. Brute force: merge, then take the middle

**Idea.** Both arrays are sorted, so merge them into one sorted array and read the middle.

1. Point at the start of each array. Keep copying the smaller of the two numbers into `all`.
2. When one array runs out, copy the rest of the other.
3. Odd count: return the middle number. Even count: return the average of the two middle numbers.

**On the example:** all = [2, 3, 4, 5, 8, 9, 11, 14, 16, 18, 20]. It has 11 numbers, so the middle index is 11 / 2 = 5, and all[5] = **9**.

```code
--- C++
double findMedianSortedArrays(vector<int>& a, vector<int>& b) {
    vector<int> all;
    size_t i = 0, j = 0;
    while (i < a.size() || j < b.size()) {
        if (j == b.size() || (i < a.size() && a[i] <= b[j])) {
            all.push_back(a[i++]);
        } else {
            all.push_back(b[j++]);
        }
    }
    int total = all.size();
    if (total % 2 == 1) return all[total / 2];
    return (all[total / 2 - 1] + all[total / 2]) / 2.0;
}
--- Java
static double findMedianSortedArrays(int[] a, int[] b) {
    int total = a.length + b.length, i = 0, j = 0;
    int[] all = new int[total];
    for (int pos = 0; pos < total; pos++) {
        if (j == b.length || (i < a.length && a[i] <= b[j])) {
            all[pos] = a[i++];
        } else {
            all[pos] = b[j++];
        }
    }
    if (total % 2 == 1) return all[total / 2];
    return (all[total / 2 - 1] + all[total / 2]) / 2.0;
}
--- Python
def find_median_sorted_arrays(a: list[int], b: list[int]) -> float:
    merged = []
    i = j = 0
    while i < len(a) or j < len(b):
        if j == len(b) or (i < len(a) and a[i] <= b[j]):
            merged.append(a[i])
            i += 1
        else:
            merged.append(b[j])
            j += 1
    total = len(merged)
    if total % 2 == 1:
        return merged[total // 2]
    return (merged[total // 2 - 1] + merged[total // 2]) / 2
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m + n)** | Every number is copied once. |
| Space | **O(m + n)** | The merged array holds all the numbers. |

**What slows it down:** we store the whole merged array, but use only one or two numbers from its middle.

## 2. Better: walk to the middle, store nothing

**Idea.** Merge in the same way, but don't save the numbers. Remember only the **last two** you passed, and stop at the middle.

1. Take `total / 2 + 1` numbers in sorted order.
2. Before each one, move `cur` into `prev`. Then put the new number in `cur`.
3. Odd count: the answer is `cur`. Even count: it's the average of `prev` and `cur`.

**On the example:** total = 11, so take 11 / 2 + 1 = 6 numbers: 2, 3, 4, 5, 8, 9. Now cur = 9. The count is odd → return **9**.

```code
--- C++
double findMedianSortedArrays(vector<int>& a, vector<int>& b) {
    int m = a.size(), n = b.size(), total = m + n;
    int i = 0, j = 0, prev = 0, cur = 0;
    for (int step = 0; step <= total / 2; step++) {
        prev = cur;
        if (j == n || (i < m && a[i] <= b[j])) cur = a[i++];
        else cur = b[j++];
    }
    if (total % 2 == 1) return cur;
    return (prev + cur) / 2.0;
}
--- Java
static double findMedianSortedArrays(int[] a, int[] b) {
    int m = a.length, n = b.length, total = m + n;
    int i = 0, j = 0, prev = 0, cur = 0;
    for (int step = 0; step <= total / 2; step++) {
        prev = cur;
        if (j == n || (i < m && a[i] <= b[j])) cur = a[i++];
        else cur = b[j++];
    }
    if (total % 2 == 1) return cur;
    return (prev + cur) / 2.0;
}
--- Python
def find_median_sorted_arrays(a: list[int], b: list[int]) -> float:
    total = len(a) + len(b)
    i = j = prev = cur = 0
    for _ in range(total // 2 + 1):
        prev = cur
        if j == len(b) or (i < len(a) and a[i] <= b[j]):
            cur = a[i]
            i += 1
        else:
            cur = b[j]
            j += 1
    if total % 2 == 1:
        return cur
    return (prev + cur) / 2
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(m + n)** | Half of the numbers are still visited one by one. |
| Space | **O(1)** | Two positions and two numbers. |

**What slows it down:** it walks past the small numbers **one at a time**. The arrays are sorted, so we should be able to jump.

## 3. Optimal: binary search on the cut

**Idea.** The median splits all the numbers into a **left half** and a **right half**, where nothing on the left is bigger than anything on the right. So don't merge: find where that split **cuts** each array.

The left half takes the first `i` numbers of a and the first `j` numbers of b. For the example, the correct cut is i = 3, j = 3:

```boxes
title: the correct cut: i = 3, j = 3
a, left = [2, 5, 9] : aL = 9 : the last one on the left
a, right = [14, 20] : aR = 14 : the first one on the right
b, left = [3, 4, 8] : bL = 8 : the last one on the left
b, right = [11, 16, 18] : bR = 11 : the first one on the right
```

**Only i has to be searched.** The left half must hold `half = (m + n + 1) / 2` numbers, so `j = half − i`. For 11 numbers, half = 6. With an odd count, the extra number goes to the left.

**How to tell if a cut is correct.** Inside each array the order is already right. Only the two **cross** checks remain: `aL <= bR` and `bL <= aR`.

1. Let `a` be the **shorter** array. Swap the two if needed.
2. Binary search i from `lo = 0` to `hi = m`. For each i, set `j = half − i` and read the four numbers next to the cut.
3. Compare across:
   - `aL > bR`: a gave too many numbers to the left. Take fewer: `hi = i - 1`
   - `bL > aR`: a gave too few. Take more: `lo = i + 1`
   - neither: the cut is correct.
4. Read the median from the cut:
   - odd count: the biggest number on the left, `max(aL, bL)`
   - even count: the average of `max(aL, bL)` and `min(aR, bR)`

> [!TIP]
> If the cut is at the very edge of an array, one side of it is empty. Use −∞ for an empty left side and +∞ for an empty right side. Then the checks on that side always pass.

### Dry run

```trace
title: a = [2, 5, 9, 14, 20], b = [3, 4, 8, 11, 16, 18]
lang: cpp
int lo = 0, hi = m, half = (m + n + 1) / 2;
while (lo <= hi) {
    int i = lo + (hi - lo) / 2, j = half - i;
    int aL = i > 0 ? a[i - 1] : INT_MIN;
    int aR = i < m ? a[i] : INT_MAX;
    int bL = j > 0 ? b[j - 1] : INT_MIN;
    int bR = j < n ? b[j] : INT_MAX;
    if (aL > bR) hi = i - 1;
    else if (bL > aR) lo = i + 1;
    else if ((m + n) % 2 == 1) return max(aL, bL);
    else return (max(aL, bL) + min(aR, bR)) / 2.0;
}
===
1 | a=[2,5,9,14,20] b=[3,4,8,11,16,18] lo=0 hi=5 half=6 | The left half needs (5 + 6 + 1) / 2 = 6 numbers.
3 | i=2@a j=4@b | Take 2 from a, so 6 − 2 = 4 from b. Each pointer marks the first number on the right side.
5 | aL=5 aR=9 | a is cut between 5 and 9.
7 | bL=11 bR=16 | b is cut between 11 and 16.
8 | | 5 > 16? No.
9 | lo=3 | 11 > 9: the left half needs more numbers from a.
3 | -aL -aR -bL -bR i=4@a j=2@b | Take 4 from a and 2 from b.
5 | aL=14 aR=20 | a is cut between 14 and 20.
7 | bL=4 bR=8 | b is cut between 4 and 8.
8 | hi=3 | 14 > 8: that's too many from a.
3 | -aL -aR -bL -bR i=3@a j=3@b | Take 3 from each.
5 | aL=9 aR=14 | a is cut between 9 and 14.
7 | bL=8 bR=11 | b is cut between 8 and 11.
8 | | 9 > 11? No.
9 | | 8 > 14? No. The cut is correct.
10 | | 11 numbers is an odd count: return max(9, 8) = 9.
```

```code
--- C++
double findMedianSortedArrays(vector<int>& a, vector<int>& b) {
    if (a.size() > b.size()) return findMedianSortedArrays(b, a);
    int m = a.size(), n = b.size();
    int lo = 0, hi = m, half = (m + n + 1) / 2;
    while (lo <= hi) {
        int i = lo + (hi - lo) / 2, j = half - i;
        int aL = i > 0 ? a[i - 1] : INT_MIN;
        int aR = i < m ? a[i] : INT_MAX;
        int bL = j > 0 ? b[j - 1] : INT_MIN;
        int bR = j < n ? b[j] : INT_MAX;
        if (aL > bR) hi = i - 1;
        else if (bL > aR) lo = i + 1;
        else if ((m + n) % 2 == 1) return max(aL, bL);
        else return (max(aL, bL) + min(aR, bR)) / 2.0;
    }
    return 0;  // never reached when both arrays are sorted
}
--- Java
static double findMedianSortedArrays(int[] a, int[] b) {
    if (a.length > b.length) return findMedianSortedArrays(b, a);
    int m = a.length, n = b.length;
    int lo = 0, hi = m, half = (m + n + 1) / 2;
    while (lo <= hi) {
        int i = lo + (hi - lo) / 2, j = half - i;
        int aL = i > 0 ? a[i - 1] : Integer.MIN_VALUE;
        int aR = i < m ? a[i] : Integer.MAX_VALUE;
        int bL = j > 0 ? b[j - 1] : Integer.MIN_VALUE;
        int bR = j < n ? b[j] : Integer.MAX_VALUE;
        if (aL > bR) hi = i - 1;
        else if (bL > aR) lo = i + 1;
        else if ((m + n) % 2 == 1) return Math.max(aL, bL);
        else return (Math.max(aL, bL) + Math.min(aR, bR)) / 2.0;
    }
    return 0;  // never reached when both arrays are sorted
}
--- Python
def find_median_sorted_arrays(a: list[int], b: list[int]) -> float:
    if len(a) > len(b):
        a, b = b, a
    m, n = len(a), len(b)
    lo, hi, half = 0, m, (m + n + 1) // 2
    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i
        a_left = a[i - 1] if i > 0 else float("-inf")
        a_right = a[i] if i < m else float("inf")
        b_left = b[j - 1] if j > 0 else float("-inf")
        b_right = b[j] if j < n else float("inf")
        if a_left > b_right:
            hi = i - 1
        elif b_left > a_right:
            lo = i + 1
        elif (m + n) % 2 == 1:
            return max(a_left, b_left)
        else:
            return (max(a_left, b_left) + min(a_right, b_right)) / 2
    return 0  # never reached when both arrays are sorted
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(log(min(m, n)))** | The search halves the range of cuts in the shorter array. Each step reads four numbers. |
| Space | **O(1)** | A few numbers. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Merge, take the middle | O(m + n) | O(m + n) | The simplest to write. |
| Walk to the middle | O(m + n) | O(1) | When linear time is allowed. |
| **Binary search on the cut** | **O(log(min(m, n)))** | **O(1)** | The expected answer. |

## Important points

> [!IMPORTANT]
> We don't search for the median's **value**. We search for **how many** numbers the shorter array gives to the left half. The other array has to supply the rest.

> [!NOTE]
> Why search the **shorter** array? Then `j = half − i` always stays between 0 and n. With the longer one, j could become negative.

> [!INTERVIEW]
> Draw the two arrays with a line through each, and name the four numbers next to the lines: aL, aR, bL, bR. Once the two cross checks are clear, the code follows from the picture.

## Common mistakes

> [!MISTAKE]
> Forgetting the edges. When i = 0, `a[i - 1]` doesn't exist; when i = m, `a[i]` doesn't. That's what −∞ and +∞ are for.

> [!MISTAKE]
> Setting `hi = m - 1`. The shorter array may give **all** its m numbers to the left half, so i = m must be allowed.

> [!MISTAKE]
> Dividing by `2` instead of `2.0` in C++ or Java. (2 + 3) / 2 gives 2, not 2.5.

## Check yourself

```quiz
a = [1, 2], b = [3, 4, 5, 6]. How many numbers does a give to the left half?
- 0
- 1
+ 2
> half = (2 + 4 + 1) / 2 = 3. The three smallest numbers are 1, 2 and 3, so a gives both of its numbers (i = 2) and b gives one. The median is (3 + 4) / 2 = 3.5.
```
