## The problem

`prices[i]` is a stock's price on day i. Choose **one day to buy** and a **later day to sell** to get the biggest profit. Return that profit, or 0 if no profit is possible.

> [!EXAMPLE]
> **Input:** prices = [7, 1, 5, 3, 6, 4]
>
> **Output:** 5 (buy at 1 on day 1, sell at 6 on day 4)

## How to think about it

**Brute force:** try every buy day and every later sell day. **O(n²)**.

**Look at it from the selling day.** If you sell on day `i`, the best you can do is to have bought at the **cheapest price before day i**. So walk through the days keeping just two numbers:

1. `minPrice`: the cheapest price seen so far (the best day to have bought).
2. `best`: the biggest profit so far.
3. On each day: update `minPrice`, then work out today's profit, `price − minPrice`, and keep the larger of that and `best`.

> [!NOTE]
> Updating `minPrice` first is safe: if today is the new cheapest, today's profit is 0 (buy and sell the same day), which never beats a real profit.

## Dry run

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

## Code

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

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(1)** |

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
