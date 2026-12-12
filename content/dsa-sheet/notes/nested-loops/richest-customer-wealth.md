## The problem

*LeetCode 1672.* `accounts[i][j]` is how much money customer `i` has in bank `j`. A customer's **wealth** is the sum of all their accounts. Return the **largest** wealth.

> [!EXAMPLE]
> **Input:** accounts = [[1, 2, 3], [3, 2, 1]]
>
> **Output:** 6
>
> Customer 0: 1 + 2 + 3 = 6. Customer 1: 3 + 2 + 1 = 6.

## How to think about it

A 2D array is a **table**: each **row** is one customer, each **column** is one bank.

```text
            bank 0  bank 1  bank 2   wealth
customer 0     1       5       2   →   8
customer 1     7       3       0   →  10   ← richest
customer 2     4       4       1   →   9
```

So:

- The **outer** loop goes over customers (rows).
- The **inner** loop adds up that customer's accounts (columns) into `wealth`.
- After each row, compare `wealth` with the best so far.

```trace
title: accounts = [[1,5,2], [7,3,0], [4,4,1]]
lang: cpp
int best = 0;
for (auto& row : accounts) {
    int wealth = 0;
    for (int money : row) wealth += money;
    best = max(best, wealth);
}
return best;
===
1 | best=0 | Nobody seen yet.
2 | row=[1,5,2] | Customer 0.
3 | wealth=0 | Reset the sum for each customer.
4 | wealth=8 | 1 + 5 + 2.
5 | best=8 | 8 beats 0.
2 | row=[7,3,0] | Customer 1.
3 | wealth=0 |
4 | wealth=10 | 7 + 3 + 0.
5 | best=10 | 10 beats 8.
2 | row=[4,4,1] | Customer 2.
3 | wealth=0 |
4 | wealth=9 |
5 | | 9 does not beat 10. best stays 10.
7 | -row -wealth out:"10" |
```

## Code

```code
--- C++
class Solution {
public:
    int maximumWealth(vector<vector<int>>& accounts) {
        int best = 0;
        for (auto& row : accounts) {
            int wealth = 0;
            for (int money : row) wealth += money;
            best = max(best, wealth);
        }
        return best;
    }
};
--- Java
class Solution {
    public int maximumWealth(int[][] accounts) {
        int best = 0;
        for (int[] row : accounts) {
            int wealth = 0;
            for (int money : row) wealth += money;
            best = Math.max(best, wealth);
        }
        return best;
    }
}
--- Python
class Solution:
    def maximumWealth(self, accounts: list[list[int]]) -> int:
        best = 0
        for row in accounts:
            best = max(best, sum(row))
        return best
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(m × n)**: every cell is visited once |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> **Reset the inner accumulator** (`wealth = 0`) at the start of every outer round. Declaring it inside the outer loop does this for you.

> [!TIP]
> For grids, `m × n` is the size of the input, so O(m × n) is the best possible: you have to look at every cell at least once.

## Common mistakes

> [!MISTAKE]
> Declaring `wealth` **outside** both loops: customer 1's wealth then includes customer 0's money.

## Check yourself

```quiz
accounts = [[2, 8], [5, 4], [1, 1]]. What is returned?
+ 10
- 9
- 21
> Row sums are 10, 9 and 2. The largest is 10.
```
