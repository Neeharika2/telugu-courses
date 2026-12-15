## Two tools that remove the inner loop

Many "find a pair" or "find a subarray" questions have an obvious O(n²) answer: two nested loops. These two tools turn that into **one pass**.

| Tool | What it remembers | Cost of one lookup |
| --- | --- | --- |
| **Hash map** | values (or sums) seen so far, with extra info: an index, a count | O(1) on average |
| **Prefix sums** | the total of the first i elements, for every i | O(1) for any range sum |

## Hash map: "have I seen what I need?"

Instead of asking "**which earlier element pairs with this one?**" by looping back, you store every element in a map **as you pass it**. Then the question becomes **one lookup**.

| Language | Map | Lookup | Insert |
| --- | --- | --- | --- |
| C++ | `unordered_map<int, int> m;` | `m.count(key)` | `m[key] = value;` |
| Java | `HashMap<Integer, Integer> m = new HashMap<>();` | `m.containsKey(key)` | `m.put(key, value);` |
| Python | `m = {}` | `key in m` | `m[key] = value` |

## Prefix sums, step by step

`prefix[i]` is the sum of the **first i** elements. So `prefix[0] = 0`, and each next one adds one element:

```trace
title: Prefix sums of [3, 1, 4, 2]
lang: cpp
vector<int> prefix(n + 1, 0);
for (int i = 0; i < n; i++) {
    prefix[i + 1] = prefix[i] + nums[i];
}
===
1 | nums=[3,1,4,2] prefix=[0,0,0,0,0] | prefix has one more slot than nums. prefix[0] = 0: the sum of no elements.
2 | i=0@nums |
3 | prefix[1]=3 | 0 + 3
2 | i=1@nums |
3 | prefix[2]=4 | 3 + 1
2 | i=2@nums |
3 | prefix[3]=8 | 4 + 4
2 | i=3@nums |
3 | prefix[4]=10 | 8 + 2. prefix[4] is the sum of the whole array.
```

Now the sum of **any range** `nums[l..r]` is one subtraction:

> [!IMPORTANT]
> **sum(l..r) = prefix[r + 1] − prefix[l]**
>
> prefix[r + 1] is everything up to r; subtracting prefix[l] removes everything before l. For nums[1..2] = 1 + 4: prefix[3] − prefix[1] = 8 − 3 = **5**.

## Putting them together

The subarray-sum questions use **both**: walk the array keeping a running prefix sum, and store the prefix sums you've seen in a hash map. A subarray ending here has sum k exactly when an **earlier** prefix sum equals `current − k`.

## What to store: the whole pattern in one table

Every question in this pattern is "walk once, and keep a map of what you've seen". Only the **key** and the **value** change:

| Question | Key | Value | Ask at each step |
| --- | --- | --- | --- |
| Contains Duplicate | the number | (just a set) | is it already in the set? |
| Two Sum | the number | its index | is `target − x` in the map? |
| Group Anagrams | the sorted word | the words with that key | add the word to its group |
| Longest Consecutive Sequence | the number | (just a set) | is `x − 1` missing? then x starts a run |
| Subarray Sum Equals K | prefix sum | how many times seen | how many earlier prefixes equal `sum − k`? |
| Count Subarrays with XOR K | prefix XOR | how many times seen | how many earlier prefixes equal `xor ^ k`? |
| Contiguous Array | prefix sum of ±1 | **first** index seen | same sum seen before? that stretch is balanced |
| Continuous Subarray Sum | prefix sum mod k | **first** index seen | same remainder at least 2 steps back? |

> [!TIP]
> "**How many** subarrays" → store **counts**. "**Longest** subarray" → store the **first** index where each key appeared, and never overwrite it.

## Common mistakes

> [!MISTAKE]
> Off by one in prefix sums. Keep the convention strict: `prefix` has **n + 1** entries and `prefix[i]` covers the first **i** elements (indexes 0 to i − 1).

> [!MISTAKE]
> In C++, reading `m[key]` to **check** a key adds it to the map with value 0. Use `m.count(key)` or `m.find(key)` to check.

## Quick check

```quiz
prefix = [0, 2, 7, 9, 15]. What is the sum of nums[1..3]?
- 15
+ 13
- 7
> sum(1..3) = prefix[4] − prefix[1] = 15 − 2 = 13.
```
