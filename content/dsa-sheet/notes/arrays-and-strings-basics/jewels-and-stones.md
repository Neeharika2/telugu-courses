## The problem

*LeetCode 771.* `jewels` lists the stone types that are jewels (each letter once). `stones` lists the stones you have. Count how many of your stones are jewels. Case matters: `'a'` and `'A'` are different.

> [!EXAMPLE]
> **Input:** jewels = "aA", stones = "aAAbbbb"
>
> **Output:** 3

## How to think about it

**Simple way:** for each stone, check if it's in `jewels`. That's a nested loop: O(stones × jewels).

**Better way:** first put the jewels in a **lookup table** that answers "is this a jewel?" in O(1). Then one pass over the stones.

Letters have ASCII codes below 128, so a `bool isJewel[128]` array works as the table (or a set).

```trace
title: jewels = "aA", stones = "aAAbb"
lang: cpp
bool isJewel[128] = {false};
for (char c : jewels) isJewel[c] = true;
int count = 0;
for (char c : stones)
    if (isJewel[c]) count++;
===
2 | | Mark 'a' (97) and 'A' (65) as jewels.
3 | count=0 |
4 | c='a' |
5 | count=1 | isJewel['a'] is true.
4 | c='A' |
5 | count=2 |
4 | c='A' |
5 | count=3 |
4 | c='b' | isJewel['b'] is false.
4 | c='b' |
6 | -c out:"3" |
```

## Code

```code
--- C++
class Solution {
public:
    int numJewelsInStones(string jewels, string stones) {
        bool isJewel[128] = {false};
        for (char c : jewels) isJewel[c] = true;
        int count = 0;
        for (char c : stones) {
            if (isJewel[c]) count++;
        }
        return count;
    }
};
--- Java
class Solution {
    public int numJewelsInStones(String jewels, String stones) {
        boolean[] isJewel = new boolean[128];
        for (char c : jewels.toCharArray()) isJewel[c] = true;
        int count = 0;
        for (char c : stones.toCharArray()) {
            if (isJewel[c]) count++;
        }
        return count;
    }
}
--- Python
class Solution:
    def numJewelsInStones(self, jewels: str, stones: str) -> int:
        jewel_set = set(jewels)
        return sum(1 for c in stones if c in jewel_set)
```

## Complexity

| Approach | Time | Space |
| --- | --- | --- |
| nested loop | O(J × S) | O(1) |
| lookup table / set | **O(J + S)** | O(1) (128 slots) |

## Important points

> [!IMPORTANT]
> **"Is x one of these?" asked many times → build a set (or a boolean array) first.** This turns an inner loop into an O(1) lookup. It's the single most common speed-up in DSA.

> [!TIP]
> A `char` can be used directly as an array index, because it is a small number. `isJewel['a']` is `isJewel[97]`.

## Common mistakes

> [!MISTAKE]
> Using a 26-slot array with `c - 'a'`: capital letters give negative indexes. Use 128 slots, or handle upper and lower case separately.

## Check yourself

```quiz
jewels = "z", stones = "ZZz". What is returned?
+ 1
- 3
- 0
> Case matters: only the lowercase 'z' counts.
```
