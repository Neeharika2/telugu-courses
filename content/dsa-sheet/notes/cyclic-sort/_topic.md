## When to use this pattern

Look for this sentence in the question: "the array has **n** numbers, each between **1 and n**" (or 0 and n). Then ask for what's **missing** or **repeated**, usually with **O(1) extra space**.

The trick is always the same: **the value itself tells you an index**. So the array can do the job of a hash set.

> [!IMPORTANT]
> With values 1 to n, the value `v` belongs at index **v − 1**. That index is called its **home**.

```boxes
title: where each value lives, for n = 5
value 1 = index 0
value 2 = index 1
value 3 = index 2
value 4 = index 3
value 5 = index 4
```

There are two ways to use this.

## Tool 1: cyclic sort (put every value at home)

Swap each value to its home index. Afterwards, an index that holds the **wrong** value tells you what's missing, and the wrong value is a repeat.

1. Look at `nums[i]`. Its home is `nums[i] − 1`.
2. If the home already holds the same value, this one is settled: `i++`.
3. Otherwise swap it into its home, and look at index i **again**, because a new value has just arrived there.

```trace
title: nums = [3, 1, 5, 4, 2]
lang: cpp
int i = 0;
while (i < n) {
    int home = nums[i] - 1;
    if (nums[i] != nums[home]) swap(nums[i], nums[home]);
    else i++;
}
===
1 | nums=[3,1,5,4,2] i=0@nums | Start at index 0.
3 | home=2@nums | 3 belongs at index 2.
4 | nums[0]=5 nums[2]=3 | Swap: 3 is home. Now 5 is at index 0, so look again.
3 | home=4@nums | 5 belongs at index 4.
4 | nums[0]=2 nums[4]=5 | Swap: 5 is home. Now 2 is at index 0.
3 | home=1@nums | 2 belongs at index 1.
4 | nums[0]=1 nums[1]=2 | Swap: 2 is home. Now 1 is at index 0.
3 | home=0@nums | 1 belongs at index 0: it's already home.
5 | i=1@nums -home | Move on. Every other value is home too.
2 | -i | Sorted: [1, 2, 3, 4, 5], with only 3 swaps.
```

> [!NOTE]
> It looks like O(n²), but it's **O(n)**. Every swap puts at least one value in its home, and a value that's home never moves again. So there are at most n swaps, plus n steps of `i`.

## Tool 2: marking (make the home negative)

Leave the values where they are. To record "I have seen v", make the number at v's home index **negative**.

1. For each number, take `v = |nums[i]|`. The absolute value is needed because it may have been marked already.
2. If `nums[v − 1]` is positive, v is **new**: make it negative.
3. If it's already negative, v was seen before: a **repeat**.
4. At the end, an index that's still **positive** means its value never appeared: it's **missing**.

## Which tool for which question?

| The question asks for | Use |
| --- | --- |
| one missing number | sum or XOR |
| all missing, or all repeated numbers | marking |
| one repeated **and** one missing | cyclic sort, or sum equations |
| the first missing **positive**, with any values in the array | cyclic sort, ignoring values outside 1..n |
| a repeat, but you may **not change the array** | Floyd's cycle (Find the Duplicate Number) |

## Common mistakes

> [!MISTAKE]
> Using `if (nums[i] != i + 1) swap(…)` as the test. If the home already holds an equal value, the swap changes nothing and the loop never ends. Compare with the value **at the home**: `nums[i] != nums[home]`.

> [!MISTAKE]
> Moving `i` forward after a swap. The value that has just arrived at index i hasn't been checked yet.

## Quick check

```quiz
The values are 1 to n. What's the home index of the value 7?
- 7
+ 6
- 8
> Indexes start at 0, so the value v lives at index v − 1.
```
