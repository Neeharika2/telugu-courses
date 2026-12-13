## The problem

An element is a **leader** if it is **greater than or equal to every element to its right**. The last element is always a leader. Return all leaders **in the order they appear** in the array.

> [!EXAMPLE]
> **Input:** arr = [16, 17, 4, 3, 5, 2]
>
> **Output:** [17, 5, 2]
>
> 17 is bigger than everything after it, 5 is bigger than 2, and 2 is last.

## How to think about it

**Brute force:** for every element, scan everything to its right and check. That's **O(n²)**.

**Better: walk from the right.** "Bigger than everything to my right" only needs **one number**: the **largest value to the right**. If you walk from the right end, you can keep that number up to date as you go:

1. Start with `maxRight` = −∞ (nothing is to the right of the last element).
2. Move left one element at a time.
3. If `arr[i] >= maxRight`, then `arr[i]` is a leader. Save it, and it becomes the new `maxRight`.
4. Otherwise it's not a leader, and `maxRight` stays the same.
5. You found the leaders from right to left, so **reverse** them at the end.

## Dry run

```trace
title: arr = [16, 17, 4, 3, 5, 2]
lang: cpp
vector<int> result;
int maxRight = INT_MIN;
for (int i = n - 1; i >= 0; i--) {
    if (arr[i] >= maxRight) {
        result.push_back(arr[i]);
        maxRight = arr[i];
    }
}
reverse(result.begin(), result.end());
===
1 | arr=[16,17,4,3,5,2] result=[] |
2 | maxRight=-∞ | Nothing is to the right of the last element yet.
3 | i=5@arr | Start at the right end: 2.
4 | | 2 >= -∞: a leader.
5 | result=[2] |
6 | maxRight=2 |
3 | i=4@arr | 5.
4 | | 5 >= 2: a leader.
5 | result=[2,5] |
6 | maxRight=5 |
3 | i=3@arr | 3.
4 | | 3 < 5: 5 is to its right, so 3 is not a leader.
3 | i=2@arr | 4.
4 | | 4 < 5: not a leader.
3 | i=1@arr | 17.
4 | | 17 >= 5: a leader.
5 | result=[2,5,17] |
6 | maxRight=17 |
3 | i=0@arr | 16.
4 | | 16 < 17: not a leader.
9 | result=[17,5,2] -i | Reverse to get the original order: [17, 5, 2].
```

## Code

```code
--- C++
vector<int> leaders(vector<int>& arr) {
    vector<int> result;
    int maxRight = INT_MIN;
    for (int i = (int)arr.size() - 1; i >= 0; i--) {
        if (arr[i] >= maxRight) {
            result.push_back(arr[i]);
            maxRight = arr[i];
        }
    }
    reverse(result.begin(), result.end());
    return result;
}
--- Java
static ArrayList<Integer> leaders(int[] arr) {
    ArrayList<Integer> result = new ArrayList<>();
    int maxRight = Integer.MIN_VALUE;
    for (int i = arr.length - 1; i >= 0; i--) {
        if (arr[i] >= maxRight) {
            result.add(arr[i]);
            maxRight = arr[i];
        }
    }
    Collections.reverse(result);
    return result;
}
--- Python
def leaders(arr: list[int]) -> list[int]:
    result = []
    max_right = float("-inf")
    for i in range(len(arr) - 1, -1, -1):
        if arr[i] >= max_right:
            result.append(arr[i])
            max_right = arr[i]
    result.reverse()
    return result
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)**: one pass, plus a reverse |
| Space | **O(1)** extra, apart from the answer |

## Important points

> [!TIP]
> When a question is about "**everything to the right**" (or "everything after"), walking **from the right** usually turns it into a one-pass problem. You'll use this again in Product of Array Except Self and in stack problems like "next greater element".

> [!NOTE]
> Some versions say "**strictly** greater than everything to the right". Then use `>` instead of `>=`. Read the question for this detail.

## Common mistakes

> [!MISTAKE]
> Forgetting to reverse. Walking from the right finds the leaders in **reverse** order.

## Check yourself

```quiz
Using "greater than or equal", what are the leaders of [5, 5, 3]?
- [5, 3]
+ [5, 5, 3]
- [3]
> 3 is last. The second 5 is ≥ 3. The first 5 is ≥ max(5, 3) = 5, so it is a leader too.
```
