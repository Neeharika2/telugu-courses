## The problem

`arr` has `n` numbers from **1 to n**. One number appears **twice**, and one is **missing**. Return `[repeating, missing]`.

> [!EXAMPLE]
> **Input:** arr = [4, 3, 6, 2, 1, 1]
>
> **Output:** [1, 5] (1 appears twice, 5 is missing)

> [!NOTE]
> This is the same question as **Set Mismatch**, which solves it with a cyclic sort. Here the optimal answer uses a second idea, **two equations**, which doesn't change the array.

## 1. Brute force: count each number

**Idea.** For each number from 1 to n, scan the array and count it.

1. For each `v` from 1 to n, count how often it appears.
2. Count 2 → it's the repeating one. Count 0 → it's the missing one.

**On the example:** 1 appears twice → repeating. 2, 3 and 4 appear once. 5 never → missing. 6 once. → [1, 5].

```code
--- C++
vector<int> findTwoElement(vector<int>& arr) {
    int n = arr.size(), repeating = 0, missing = 0;
    for (int v = 1; v <= n; v++) {
        int count = 0;
        for (int x : arr)
            if (x == v) count++;
        if (count == 2) repeating = v;
        if (count == 0) missing = v;
    }
    return {repeating, missing};
}
--- Java
static ArrayList<Integer> findTwoElement(int[] arr) {
    int n = arr.length, repeating = 0, missing = 0;
    for (int v = 1; v <= n; v++) {
        int count = 0;
        for (int x : arr)
            if (x == v) count++;
        if (count == 2) repeating = v;
        if (count == 0) missing = v;
    }
    return new ArrayList<>(Arrays.asList(repeating, missing));
}
--- Python
def find_two_element(arr: list[int]) -> list[int]:
    repeating = missing = 0
    for v in range(1, len(arr) + 1):
        count = arr.count(v)
        if count == 2:
            repeating = v
        if count == 0:
            missing = v
    return [repeating, missing]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | A full scan for each number. |
| Space | **O(1)** | Three numbers. |

**What slows it down:** it scans the array again for every number.

## 2. Better: one array of counts

**Idea.** Count all the numbers in one pass.

1. `count[x]++` for each `x`.
2. Find the number with count 2 and the number with count 0.

**On the example:** the counts for 1 to 6 are [**2**, 1, 1, 1, **0**, 1] → [1, 5].

```code
--- C++
vector<int> findTwoElement(vector<int>& arr) {
    int n = arr.size(), repeating = 0, missing = 0;
    vector<int> count(n + 1, 0);
    for (int x : arr) count[x]++;
    for (int v = 1; v <= n; v++) {
        if (count[v] == 2) repeating = v;
        if (count[v] == 0) missing = v;
    }
    return {repeating, missing};
}
--- Java
static ArrayList<Integer> findTwoElement(int[] arr) {
    int n = arr.length, repeating = 0, missing = 0;
    int[] count = new int[n + 1];
    for (int x : arr) count[x]++;
    for (int v = 1; v <= n; v++) {
        if (count[v] == 2) repeating = v;
        if (count[v] == 0) missing = v;
    }
    return new ArrayList<>(Arrays.asList(repeating, missing));
}
--- Python
def find_two_element(arr: list[int]) -> list[int]:
    n = len(arr)
    count = [0] * (n + 1)
    for x in arr:
        count[x] += 1
    repeating = missing = 0
    for v in range(1, n + 1):
        if count[v] == 2:
            repeating = v
        if count[v] == 0:
            missing = v
    return [repeating, missing]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Two passes. |
| Space | **O(n)** | The counts. |

**What slows it down:** nothing in time. But it stores n counts to find two numbers.

## 3. Optimal: two equations for two unknowns

**Idea.** Call the repeating number **R** and the missing one **M**. Compared with the perfect list 1 to n, the array has one extra R and lacks M. Two sums give two equations.

**Equation 1, from the sum.** The sum is too big by R and too small by M:

> actual sum − expected sum = **R − M** (call it `diff`)

**Equation 2, from the sum of squares.** In the same way:

> actual squares − expected squares = **R² − M²** = (R − M) × (R + M)

Divide the second by the first, and you get **R + M** (call it `add`). Dividing is safe, because R and M are different, so `diff` isn't 0.

**Solve:** `R = (diff + add) / 2`, and `M = add − R`.

**Steps:**

1. Expected sum: `n(n + 1) / 2`. Expected squares: `n(n + 1)(2n + 1) / 6`.
2. Add up the actual values and their squares in one pass.
3. `diff = sum − expected sum`. `add = (squares − expected squares) / diff`.
4. Return `R = (diff + add) / 2` and `M = add − R`.

### Dry run

```trace
title: arr = [4, 3, 6, 2, 1, 1]
lang: cpp
long long n = arr.size(), sum = 0, squares = 0;
for (long long x : arr) {
    sum += x;
    squares += x * x;
}
long long diff = sum - n * (n + 1) / 2;
long long squareDiff = squares - n * (n + 1) * (2 * n + 1) / 6;
long long add = squareDiff / diff;
long long R = (diff + add) / 2;
long long M = add - R;
return {(int)R, (int)M};
===
1 | arr=[4,3,6,2,1,1] n=6 sum=0 squares=0 | Six numbers, so the range is 1 to 6.
3 | x=0@arr sum=4 squares=16 | 4, and 4 × 4 = 16.
3 | x=1@arr sum=7 squares=25 | 3, and 9.
3 | x=2@arr sum=13 squares=61 | 6, and 36.
3 | x=3@arr sum=15 squares=65 | 2, and 4.
3 | x=4@arr sum=16 squares=66 | 1, and 1.
3 | x=5@arr sum=17 squares=67 | 1 again, and 1.
6 | -x diff=-4 | The expected sum is 6 × 7 / 2 = 21. 17 − 21 = −4, so R − M = −4.
7 | squareDiff=-24 | The expected squares are 6 × 7 × 13 / 6 = 91. 67 − 91 = −24.
8 | add=6 | −24 / −4 = 6, so R + M = 6.
9 | R=1 | (−4 + 6) / 2 = 1: the repeating number.
10 | M=5 | 6 − 1 = 5: the missing number.
11 | | Return [1, 5].
```

```code
--- C++
vector<int> findTwoElement(vector<int>& arr) {
    long long n = arr.size(), sum = 0, squares = 0;
    for (long long x : arr) {
        sum += x;
        squares += x * x;
    }
    long long diff = sum - n * (n + 1) / 2;
    long long squareDiff = squares - n * (n + 1) * (2 * n + 1) / 6;
    long long add = squareDiff / diff;
    long long R = (diff + add) / 2;
    long long M = add - R;
    return {(int)R, (int)M};
}
--- Java
static ArrayList<Integer> findTwoElement(int[] arr) {
    long n = arr.length, sum = 0, squares = 0;
    for (long x : arr) {
        sum += x;
        squares += x * x;
    }
    long diff = sum - n * (n + 1) / 2;
    long squareDiff = squares - n * (n + 1) * (2 * n + 1) / 6;
    long add = squareDiff / diff;
    long R = (diff + add) / 2;
    long M = add - R;
    return new ArrayList<>(Arrays.asList((int) R, (int) M));
}
--- Python
def find_two_element(arr: list[int]) -> list[int]:
    n = len(arr)
    total = sum(arr)
    squares = sum(x * x for x in arr)
    diff = total - n * (n + 1) // 2
    square_diff = squares - n * (n + 1) * (2 * n + 1) // 6
    add = square_diff // diff
    r = (diff + add) // 2
    m = add - r
    return [r, m]
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass, then a few calculations. |
| Space | **O(1)** | Two sums. The array isn't changed. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Count each number | O(n²) | O(1) | To state the idea. |
| Array of counts | O(n) | O(n) | The simplest fast answer. |
| **Two equations** | **O(n)** | **O(1)** | When you may not change the array. |

If changing the array is allowed, the **cyclic sort** from Set Mismatch is also O(n) time and O(1) space, and it can't overflow.

## Important points

> [!IMPORTANT]
> Use **64-bit** numbers. For n = 1 000 000, the sum of squares is about 3.3 × 10¹⁷: far too big for an `int`, but fine for a `long long`.

> [!INTERVIEW]
> Expect the follow-up "what if n is so big that even the squares overflow?" Good answers: the cyclic sort if the array may change, or an XOR-based version.

## Common mistakes

> [!MISTAKE]
> Mixing up the direction of the subtraction. Keep **actual − expected** in both equations; then `diff` is R − M both times.

> [!MISTAKE]
> In C++ or Java, multiplying `int`s and storing the result in a `long`. The overflow happens **before** it's stored. Make `n` and `x` 64-bit, as above.

## Check yourself

```quiz
The sum is 2 more than expected, and R + M = 8. What are R and M?
+ R = 5, M = 3
- R = 3, M = 5
- R = 6, M = 2
> R − M = 2 and R + M = 8, so R = (2 + 8) / 2 = 5 and M = 8 − 5 = 3.
```
