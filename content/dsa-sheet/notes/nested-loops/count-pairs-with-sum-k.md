## The problem

Given an array and a number K, count the pairs `(i, j)` with `i < j` and `arr[i] + arr[j] == K`. Use the brute-force method.

> [!EXAMPLE]
> **Input:** arr = [1, 5, 7, -1, 5], K = 6
>
> **Output:** 3
>
> (1, 5), (1, 5) with the second 5, and (7, -1)

## How to think about it

"Every pair once" is the `j = i + 1` nested loop. For each pair, check the sum and count it if it matches.

```trace
title: arr = [1, 5, 7, -1, 5], K = 6
lang: cpp
int count = 0;
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++)
        if (arr[i] + arr[j] == k)
            count++;
===
1 | arr=[1,5,7,-1,5] k=6 count=0 |
2 | i=0@arr | Pairs starting with 1.
3 | j=1@arr |
5 | count=1 | 1 + 5 = 6. Match!
3 | j=2@arr | 1 + 7 = 8.
3 | j=3@arr | 1 + (−1) = 0.
3 | j=4@arr |
5 | count=2 | 1 + 5 = 6 again, with the other 5.
2 | -j i=1@arr | Pairs starting with 5.
3 | j=2@arr | 5 + 7 = 12.
3 | j=3@arr | 5 + (−1) = 4.
3 | j=4@arr | 5 + 5 = 10.
2 | -j i=2@arr | Pairs starting with 7.
3 | j=3@arr |
5 | count=3 | 7 + (−1) = 6. Match!
3 | j=4@arr | 7 + 5 = 12.
2 | -j i=3@arr | Pairs starting with −1.
3 | j=4@arr | −1 + 5 = 4. No.
2 | -j i=4@arr | The last 5 has nothing after it.
2 | i=5 | 10 pairs checked, 3 matched.
```

## Code

```code
--- C++
int countPairs(vector<int>& arr, int k) {
    int n = arr.size(), count = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (arr[i] + arr[j] == k) count++;
    return count;
}
--- Java
static int countPairs(int[] arr, int k) {
    int n = arr.length, count = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (arr[i] + arr[j] == k) count++;
    return count;
}
--- Python
def count_pairs(arr: list[int], k: int) -> int:
    n = len(arr)
    count = 0
    for i in range(n):
        for j in range(i + 1, n):
            if arr[i] + arr[j] == k:
                count += 1
    return count
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n²)** |
| Space | **O(1)** |

## Important points

> [!INTERVIEW]
> This is the brute force of **Two Sum** (LeetCode 1). The follow-up is always: "can you do better?" Yes: walk once with a **hash map** of numbers seen so far; for each `x`, add `seen[K - x]` to the count. That is O(n). You'll learn it in the Hashing step, but say the idea out loud in an interview.

> [!TIP]
> Always start with the brute force when you're stuck. It proves you understand the problem, and it is a correct answer to compare a faster one against.

## Common mistakes

> [!MISTAKE]
> Starting `j` at 0: each pair is counted twice, and an element can pair with itself (3 + 3 = 6 from one 3).

## Check yourself

```quiz
arr = [2, 2, 2], K = 4. How many pairs?
- 1
+ 3
- 9
> The pairs (0,1), (0,2) and (1,2) all sum to 4.
```
