## The problem

`prices[i]` is a stock's price on day i. Choose **one day to buy** and a **later day to sell** to get the biggest profit. Return that profit, or 0 if no profit is possible.

> [!EXAMPLE]
> **Input:** prices = [7, 1, 5, 3, 6, 4]
>
> **Output:** 5 (buy at 1 on day 1, sell at 6 on day 4)

## 1. Brute force: try every buy day and every later sell day

**Idea.** A trade is a pair of days `i < j`: buy on day i, sell on day j. Try them all and keep the biggest profit (or 0).

1. `best = 0` (not trading is always allowed).
2. For every buy day `i`, for every later sell day `j`: `best = max(best, prices[j] − prices[i])`.

**On the example** (prices = [7, 1, 5, 3, 6, 4]):

- buy at 7 (day 0): every later price is lower, no profit
- buy at 1 (day 1): sell at 5 → 4, at 3 → 2, at **6 → 5**, at 4 → 3
- buy at 5, 3 or 6: at most 6 − 3 = 3
- Answer **5**.

```code
--- C++
int maxProfit(vector<int>& prices) {
    int n = prices.size(), best = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            best = max(best, prices[j] - prices[i]);
    return best;
}
--- Java
static int maxProfit(int[] prices) {
    int n = prices.length, best = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            best = Math.max(best, prices[j] - prices[i]);
    return best;
}
--- Python
def max_profit(prices: list[int]) -> int:
    n, best = len(prices), 0
    for i in range(n):
        for j in range(i + 1, n):
            best = max(best, prices[j] - prices[i])
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Every pair of days. |
| Space | **O(1)** | A best. |

**What slows it down:** for a buy day, only the **highest later price** matters, but we scan all later days to find it, again and again.

## 2. Better: precompute the best selling price after each day

**Idea.** Build `maxFrom[i]` = the highest price on day i **or later**, from right to left. Then buying on day i earns at most `maxFrom[i] − prices[i]`.

1. `maxFrom[n − 1] = prices[n − 1]`.
2. Right to left: `maxFrom[i] = max(maxFrom[i + 1], prices[i])`.
3. Answer = the largest `maxFrom[i] − prices[i]` (it's never below 0, since `maxFrom[i] ≥ prices[i]`).

**On the example:**

| Day | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| price | 7 | 1 | 5 | 3 | 6 | 4 |
| maxFrom | 7 | 6 | 6 | 6 | 6 | 4 |
| profit | 0 | **5** | 1 | 3 | 0 | 0 |

```code
--- C++
int maxProfit(vector<int>& prices) {
    int n = prices.size();
    vector<int> maxFrom(n);
    maxFrom[n - 1] = prices[n - 1];
    for (int i = n - 2; i >= 0; i--)
        maxFrom[i] = max(maxFrom[i + 1], prices[i]);
    int best = 0;
    for (int i = 0; i < n; i++) best = max(best, maxFrom[i] - prices[i]);
    return best;
}
--- Java
static int maxProfit(int[] prices) {
    int n = prices.length;
    int[] maxFrom = new int[n];
    maxFrom[n - 1] = prices[n - 1];
    for (int i = n - 2; i >= 0; i--)
        maxFrom[i] = Math.max(maxFrom[i + 1], prices[i]);
    int best = 0;
    for (int i = 0; i < n; i++) best = Math.max(best, maxFrom[i] - prices[i]);
    return best;
}
--- Python
def max_profit(prices: list[int]) -> int:
    n = len(prices)
    max_from = [0] * n
    max_from[n - 1] = prices[n - 1]
    for i in range(n - 2, -1, -1):
        max_from[i] = max(max_from[i + 1], prices[i])
    return max(max_from[i] - prices[i] for i in range(n))
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Two passes. |
| Space | **O(n)** | The `maxFrom` array. |

**What slows it down:** nothing in time, but it keeps a whole array. Looking at it from the **selling** day instead needs just one number.

## 3. Optimal: one pass, remember the cheapest price so far

**Idea.** If you sell on day `i`, the best you could have done is to buy at the **cheapest price before day i**. So walk through the days keeping just two numbers:

1. `minPrice`: the cheapest price seen so far (the best day to have bought).
2. `best`: the biggest profit so far.
3. On each day: update `minPrice`, then work out today's profit, `price − minPrice`, and keep the larger of that and `best`.

> [!NOTE]
> Updating `minPrice` first is safe: if today is the new cheapest, today's profit is 0 (buy and sell the same day), which never beats a real profit.

### Dry run

```trace
title: prices = [7, 1, 5, 3, 6, 4]
lang: cpp
int minPrice = prices[0], best = 0;
for (int i = 0; i < n; i++) {
    minPrice = min(minPrice, prices[i]);
    best = max(best, prices[i] - minPrice);
}
return best;
===
1 | prices=[7,1,5,3,6,4] minPrice=7 best=0 |
2 | i=0@prices | Day 0, price 7.
3 | | 7 is not cheaper than 7.
4 | | Selling today: 7 − 7 = 0. best stays 0.
2 | i=1@prices | Day 1, price 1.
3 | minPrice=1 | 1 is the cheapest so far: the best day to have bought.
4 | | Selling today: 1 − 1 = 0.
2 | i=2@prices | Day 2, price 5.
3 | | 5 is not cheaper than 1.
4 | best=4 | Selling today: 5 − 1 = 4.
2 | i=3@prices | Day 3, price 3.
3 | | 3 is not cheaper than 1.
4 | | Selling today: 3 − 1 = 2. best stays 4.
2 | i=4@prices | Day 4, price 6.
3 | | 6 is not cheaper than 1.
4 | best=5 | Selling today: 6 − 1 = 5. The best so far.
2 | i=5@prices | Day 5, price 4.
3 | | 4 is not cheaper than 1.
4 | | Selling today: 4 − 1 = 3. best stays 5.
6 | -i | The answer is 5.
```

```code
--- C++
int maxProfit(vector<int>& prices) {
    int minPrice = prices[0], best = 0;
    for (int p : prices) {
        minPrice = min(minPrice, p);
        best = max(best, p - minPrice);
    }
    return best;
}
--- Java
static int maxProfit(int[] prices) {
    int minPrice = prices[0], best = 0;
    for (int p : prices) {
        minPrice = Math.min(minPrice, p);
        best = Math.max(best, p - minPrice);
    }
    return best;
}
--- Python
def max_profit(prices: list[int]) -> int:
    min_price, best = prices[0], 0
    for p in prices:
        min_price = min(min_price, p)
        best = max(best, p - min_price)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | One pass. |
| Space | **O(1)** | Two numbers. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Every pair of days | O(n²) | O(1) | To state the idea. |
| Best price after each day | O(n) | O(n) | Shows the "best partner" thinking. |
| **Cheapest price so far** | **O(n)** | **O(1)** | The expected answer. |

## Important points

> [!INTERVIEW]
> This problem has a well-known series of follow-ups:
> - **Stock II** (LC 122): buy and sell as many times as you like. Add up every price rise: `profit += max(0, prices[i] − prices[i − 1])`.
> - **Stock III / IV** (LC 123, 188): at most 2 or k transactions. Those need dynamic programming.
> - **With a cooldown or a fee** (LC 309, 714): dynamic programming with states.

> [!TIP]
> It's Kadane's algorithm in disguise: the daily **price changes** form an array, and the best profit is the maximum subarray sum of those changes (or 0).

## Common mistakes

> [!MISTAKE]
> Returning `max(prices) − min(prices)`. The cheapest day might come **after** the most expensive one: for [5, 9, 1] that gives 8, but you can't sell at 9 after buying at 1. The right answer is 4.

## Check yourself

```quiz
What is the answer for [7, 6, 4, 3, 1]?
+ 0
- −1
- 6
> The price only falls, so every possible trade loses money. Not trading gives 0.
```
