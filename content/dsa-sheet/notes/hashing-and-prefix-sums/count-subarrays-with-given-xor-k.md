## The problem

Count the subarrays whose elements, XORed together, equal `k`.

> [!EXAMPLE]
> **Input:** arr = [4, 2, 2, 6, 4], k = 6
>
> **Output:** 4: the subarrays [4, 2], [4, 2, 2, 6, 4], [2, 2, 6] and [6]

## 1. Brute force: XOR every subarray

**Idea.** Try every start `i` and end `j`, XOR the elements between them, and count the results equal to `k`.

1. For each start `i` and each end `j ≥ i`:
2. XOR `arr[i..j]` with a third loop.
3. If the result is `k`, `count++`.

```code
--- C++
long subarrayXor(vector<int>& arr, int k) {
    int n = arr.size();
    long count = 0;
    for (int i = 0; i < n; i++)
        for (int j = i; j < n; j++) {
            int xr = 0;
            for (int t = i; t <= j; t++) xr ^= arr[t];
            if (xr == k) count++;
        }
    return count;
}
--- Java
static long subarrayXor(int[] arr, int k) {
    int n = arr.length;
    long count = 0;
    for (int i = 0; i < n; i++)
        for (int j = i; j < n; j++) {
            int xr = 0;
            for (int t = i; t <= j; t++) xr ^= arr[t];
            if (xr == k) count++;
        }
    return count;
}
--- Python
def subarray_xor(arr: list[int], k: int) -> int:
    n, count = len(arr), 0
    for i in range(n):
        for j in range(i, n):
            xr = 0
            for t in range(i, j + 1):
                xr ^= arr[t]
            if xr == k:
                count += 1
    return count
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n³)** | n² subarrays, each XORed in O(n). |
| Space | **O(1)** | One running value. |

**What slows it down:** each subarray is XORed from scratch.

## 2. Better: a running XOR for each start

**Idea.** For a fixed start `i`, the XOR of `arr[i..j]` is the XOR of `arr[i..j − 1]` **XOR `arr[j]`**. Keep it running while `j` moves.

1. For each start `i`, set `xr = 0`.
2. Move `j` from `i` to the end: `xr ^= arr[j]`.
3. Whenever `xr == k`, `count++`.

```code
--- C++
long subarrayXor(vector<int>& arr, int k) {
    int n = arr.size();
    long count = 0;
    for (int i = 0; i < n; i++) {
        int xr = 0;
        for (int j = i; j < n; j++) {
            xr ^= arr[j];
            if (xr == k) count++;
        }
    }
    return count;
}
--- Java
static long subarrayXor(int[] arr, int k) {
    int n = arr.length;
    long count = 0;
    for (int i = 0; i < n; i++) {
        int xr = 0;
        for (int j = i; j < n; j++) {
            xr ^= arr[j];
            if (xr == k) count++;
        }
    }
    return count;
}
--- Python
def subarray_xor(arr: list[int], k: int) -> int:
    n, count = len(arr), 0
    for i in range(n):
        xr = 0
        for j in range(i, n):
            xr ^= arr[j]
            if xr == k:
                count += 1
    return count
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every (start, end) pair, O(1) each. |
| Space | **O(1)** | One running value. |

**What slows it down:** it still lists all n² subarrays one by one.

## 3. Optimal: prefix XOR + a count map

**Idea.** This is Subarray Sum Equals K with XOR instead of +. It works because XOR has the same "undo" property as subtraction:

> [!IMPORTANT]
> `a ^ a = 0` and `a ^ 0 = a`. So XORing the same value twice **cancels** it.

Let `xr` be the XOR of everything up to the current index (a **prefix XOR**). The XOR of a subarray that ends here and starts after some earlier prefix `p` is `xr ^ p`, because the shared part cancels. We want:

```
xr ^ p = k    ⟺    p = xr ^ k
```

So at each index, **the number of good subarrays ending here = how many earlier prefixes equal `xr ^ k`**. Keep a hash map from prefix XOR to how many times it has appeared.

1. Start with `freq = {0: 1}`: the empty prefix, so a subarray starting at index 0 can be counted.
2. For each element: `xr ^= x`.
3. Add `freq[xr ^ k]` to the answer.
4. Record this prefix: `freq[xr]++`.

### Dry run

```trace
title: arr = [4, 2, 2, 6, 4], k = 6
lang: cpp
unordered_map<int, int> freq;
freq[0] = 1;
int xr = 0;
long count = 0;
for (int x : arr) {
    xr ^= x;
    if (freq.count(xr ^ k)) count += freq[xr ^ k];
    freq[xr]++;
}
===
1 | arr=[4,2,2,6,4] k=6 |
2 | freq={0:1} | The empty prefix has XOR 0.
3 | xr=0 |
4 | count=0 |
5 | i=0@arr | x = 4.
6 | xr=4 | 0 ^ 4 = 4.
7 | | Need an earlier prefix equal to 4 ^ 6 = 2. None.
8 | freq={0:1,_4:1} |
5 | i=1@arr | x = 2.
6 | xr=6 | 4 ^ 2 = 6.
7 | count=1 | Need 6 ^ 6 = 0: seen once. The subarray [4, 2].
8 | freq={0:1,_4:1,_6:1} |
5 | i=2@arr | x = 2.
6 | xr=4 | 6 ^ 2 = 4.
7 | | Need 4 ^ 6 = 2: none.
8 | freq={0:1,_4:2,_6:1} | 4 has now been seen twice.
5 | i=3@arr | x = 6.
6 | xr=2 | 4 ^ 6 = 2.
7 | count=3 | Need 2 ^ 6 = 4: seen twice. Two subarrays end here: [2, 2, 6] and [6].
8 | freq={0:1,_4:2,_6:1,_2:1} |
5 | i=4@arr | x = 4.
6 | xr=6 | 2 ^ 4 = 6.
7 | count=4 | Need 6 ^ 6 = 0: seen once. The whole array.
8 | freq={0:1,_4:2,_6:2,_2:1} |
5 | -i | The answer is 4.
```

```code
--- C++
long subarrayXor(vector<int>& arr, int k) {
    unordered_map<int, int> freq;
    freq[0] = 1;
    int xr = 0;
    long count = 0;
    for (int x : arr) {
        xr ^= x;
        if (freq.count(xr ^ k)) count += freq[xr ^ k];
        freq[xr]++;
    }
    return count;
}
--- Java
static long subarrayXor(int[] arr, int k) {
    Map<Integer, Integer> freq = new HashMap<>();
    freq.put(0, 1);
    int xr = 0;
    long count = 0;
    for (int x : arr) {
        xr ^= x;
        count += freq.getOrDefault(xr ^ k, 0);
        freq.merge(xr, 1, Integer::sum);
    }
    return count;
}
--- Python
def subarray_xor(arr: list[int], k: int) -> int:
    freq = {0: 1}
    xr = 0
    count = 0
    for x in arr:
        xr ^= x
        count += freq.get(xr ^ k, 0)
        freq[xr] = freq.get(xr, 0) + 1
    return count
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass with O(1) average map operations. |
| Space | **O(n)** | Up to n + 1 different prefix XORs. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| XOR every subarray | O(n³) | O(1) | To state the idea. |
| Running XOR per start | O(n²) | O(1) | A quick correct answer for small n. |
| **Prefix XOR + count map** | **O(n)** | O(n) | The expected answer. |

## Important points

> [!TIP]
> Compare with Subarray Sum Equals K: there you look for `sum − k`, here for `xr ^ k`. XOR is its own inverse, so "subtracting" k is XORing it again.

> [!INTERVIEW]
> Unlike sums, a sliding window does **not** work here even when all numbers are positive: adding an element can make the XOR smaller or bigger, so there is no rule for when to shrink the window.

## Common mistakes

> [!MISTAKE]
> Forgetting `freq[0] = 1`. Then subarrays that start at index 0 are never counted: in the dry run, [4, 2] and the whole array would be missed.

> [!MISTAKE]
> Recording `freq[xr]++` **before** looking up `xr ^ k`. When k = 0, the current prefix would match itself and count an empty subarray.

## Check yourself

```quiz
The prefix XORs so far are 0, 5, 3 and now xr = 6. With k = 5, how many subarrays end here?
- 0
+ 1
- 2
> Look for 6 ^ 5 = 3. It appeared once, so one subarray ending here has XOR 5.
```
