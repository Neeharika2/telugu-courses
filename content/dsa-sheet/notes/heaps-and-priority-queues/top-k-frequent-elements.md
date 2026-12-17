## Understand the problem

You get an array of numbers and a number `k`. Find the `k` values that appear **most often**.

**Input:** `nums`, an array with n numbers, and `k`, between 1 and the number of different values.

**Output:** a list with k different values, in any order. The problem promises that the answer is clear: there's no tie for the last place.

How often a value appears is called its **frequency** or **count**.

### Example 1

```diagram
title: nums = [5, 2, 7, 7, 9, 2, 7], k = 2
array nums: 5, 2, 7, 7, 9, 2, 7 | hit: 2, 3, 6 | on: 1, 5
map count: 7 > 3 times, 2 > 2 times, 5 > 1 time, 9 > 1 time
text: 7 appears most often, and then 2. The output is **[7, 2]**. [2, 7] is also correct.
```

Look at the 9: it's the **biggest** number, but it appears only once. The size of a number doesn't matter here. Only its count matters.

### Example 2

```diagram
title: nums = [4, 4, 1], k = 2
map count: 4 > 2 times, 1 > 1 time
text: There are only two different values, and we want two. The output is **[4, 1]**.
```

### Special inputs to keep in mind

- **Only one value:** [4] with k = 1 gives [4].
- **k = the number of different values:** then all of them are in the answer.
- **Negative numbers** are allowed.

## What you need to know first

### Counting with a hash map

A **hash map** stores pairs: a **key** and its **value**. Here, the key is a number from the array, and the value is its count.

```diagram
title: Counting [5, 2, 7, 7, …]
step: Read 5: it's new, so its count is 1
map count: 5 > 1 | on: 0
step: Read 2: new
map count: 5 > 1, 2 > 1 | on: 1
step: Read 7: new
map count: 5 > 1, 2 > 1, 7 > 1 | on: 2
step: Read 7 again: add 1
map count: 5 > 1, 2 > 1, 7 > 2 | on: 2
```

Looking up a key and changing its value takes O(1) time on average. So counting n numbers takes O(n).

All three solutions start with this step. They only differ in how they find the k biggest counts.

### A heap, in short

A **heap** keeps its most important value at the top, even while values come and go. There are two kinds:

```diagram
title: The same values in a min-heap and in a max-heap
tree min-heap: 2, 3, 8, 10, 5 | hit: 0
tree max-heap: 10, 8, 5, 2, 3 | hit: 0
text: In a **min-heap**, the smallest value is at the top, and every parent is at most as big as its children. In a **max-heap**, it's the other way round. The rest isn't sorted: only the top is certain.
```

| Operation | C++ | Java | Python | Time |
| --- | --- | --- | --- | --- |
| add | `push(x)` | `add(x)` | `heappush(h, x)` | O(log n) |
| look at the top | `top()` | `peek()` | `h[0]` | O(1) |
| take out the top | `pop()` | `poll()` | `heappop(h)` | O(log n) |

- **C++** has a max-heap: `priority_queue<int>`. For a min-heap, you write `priority_queue<int, vector<int>, greater<int>>`.
- **Java and Python** have a min-heap. For a max-heap, the order is turned around: `Collections.reverseOrder()` in Java, and a minus sign in front of every value in Python.

If heaps are new to you, read [Last Stone Weight](/courses/data-structures-and-algorithms/heaps-and-priority-queues/last-stone-weight) first. It shows step by step how values climb and sink.

## 1. Brute force: sort by count

### The idea

Count all the values. Then sort the different values by their count, from often to rare. The first k are the answer.

### The steps

1. Count every value with a hash map.
2. Sort the different values by their counts, the biggest count first.
3. Take the first k.

### Why does it work?

After sorting, no value further back has a bigger count. So the first k are the most frequent ones.

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

vector<int> topKFrequent(const vector<int>& nums, int k) {
    unordered_map<int, int> count;                // value -> how often
    for (int num : nums) count[num]++;
    vector<pair<int, int>> pairs;                 // {count, value}
    for (auto [value, times] : count) pairs.push_back({times, value});
    sort(pairs.rbegin(), pairs.rend());           // the biggest count first
    vector<int> result;
    for (int i = 0; i < k; i++) result.push_back(pairs[i].second);
    return result;
}

int main() {
    for (int value : topKFrequent({5, 2, 7, 7, 9, 2, 7}, 2)) cout << value << " ";
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Main {
    static List<Integer> topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();    // value -> how often
        for (int num : nums) count.merge(num, 1, Integer::sum);
        List<Integer> values = new ArrayList<>(count.keySet());
        values.sort((a, b) -> count.get(b) - count.get(a));    // the biggest count first
        return new ArrayList<>(values.subList(0, k));
    }

    public static void main(String[] args) {
        System.out.println(topKFrequent(new int[]{5, 2, 7, 7, 9, 2, 7}, 2));
    }
}
--- Python
def top_k_frequent(nums, k):
    count = {}                                    # value -> how often
    for num in nums:
        count[num] = count.get(num, 0) + 1
    values = sorted(count, key=count.get, reverse=True)    # the biggest count first
    return values[:k]


print(top_k_frequent([5, 2, 7, 7, 9, 2, 7], 2))
```

It prints `7 2`. Java and Python put brackets and commas around it.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `count[num]++` | a new key starts at 0, then we add 1 | – |
| `{times, value}` | the count stands first, because we sort by it | we'd sort by the value |
| `rbegin()`, `rend()` | C++: sorts backwards, from big to small | we'd get the rarest values |
| `count.merge(num, 1, Integer::sum)` | Java: puts 1, or adds 1 | – |
| `count.get(num, 0)` | Python: the count so far, or 0 | a new key would be an error |

### Dry run

| Step | Result |
| --- | --- |
| count | 5 → 1, 2 → 2, 7 → 3, 9 → 1 |
| sort by count | 7 (3), 2 (2), 9 (1), 5 (1) |
| the first 2 | **7, 2** |

### Time and space

Let n be the number of numbers, and m the number of **different** values. m is at most n.

**Time: O(n + m log m).** Counting takes O(n), and sorting m values takes O(m log m). If all the numbers are different, that's O(n log n).

**Space: O(m)** for the map and the list.

**The limitation:** we put all the values in order, even the rare ones. But we only want the first k.

## 2. Better: a min-heap with k values

### The idea

Keep only the k most frequent values so far, in a min-heap that's ordered by the **count**. The rarest of them is at the top. If there are more than k, it leaves.

```diagram
title: The heap for k = 2. The count is written below every value.
tree heap: 2, 7 | hit: 0 | note: 0=2 times, 1=3 times
text: The order depends on the count, and not on the value. 2 is at the top because it appears less often than 7.
```

### The steps

1. Count every value with a hash map.
2. For every different value: push `(count, value)` into the min-heap. If there are more than k pairs, pop the top.
3. The values that are left in the heap are the answer.

### Why does it work?

If a value leaves the heap, k other values have at least the same count. The counts are already final, so the value can never get back into the first k.

### The code

```code
--- C++
#include <functional>
#include <iostream>
#include <queue>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

vector<int> topKFrequent(const vector<int>& nums, int k) {
    unordered_map<int, int> count;                // value -> how often
    for (int num : nums) count[num]++;
    using Item = pair<int, int>;                  // {count, value}
    priority_queue<Item, vector<Item>, greater<Item>> heap;
    for (auto [value, times] : count) {
        heap.push({times, value});
        if ((int)heap.size() > k) heap.pop();     // the rarest one leaves
    }
    vector<int> result;
    while (!heap.empty()) {
        result.push_back(heap.top().second);
        heap.pop();
    }
    return result;
}

int main() {
    for (int value : topKFrequent({5, 2, 7, 7, 9, 2, 7}, 2)) cout << value << " ";
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.PriorityQueue;

public class Main {
    static List<Integer> topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();    // value -> how often
        for (int num : nums) count.merge(num, 1, Integer::sum);
        PriorityQueue<Integer> heap =
            new PriorityQueue<>((a, b) -> count.get(a) - count.get(b));
        for (int value : count.keySet()) {
            heap.add(value);
            if (heap.size() > k) heap.poll();         // the rarest one leaves
        }
        List<Integer> result = new ArrayList<>();
        while (!heap.isEmpty()) result.add(heap.poll());
        return result;
    }

    public static void main(String[] args) {
        System.out.println(topKFrequent(new int[]{5, 2, 7, 7, 9, 2, 7}, 2));
    }
}
--- Python
import heapq


def top_k_frequent(nums, k):
    count = {}                                    # value -> how often
    for num in nums:
        count[num] = count.get(num, 0) + 1
    heap = []                                     # (count, value)
    for value, times in count.items():
        heapq.heappush(heap, (times, value))
        if len(heap) > k:
            heapq.heappop(heap)                   # the rarest one leaves
    result = []
    while heap:
        result.append(heapq.heappop(heap)[1])
    return result


print(top_k_frequent([5, 2, 7, 7, 9, 2, 7], 2))
```

It prints `2 7`. Java and Python put brackets and commas around it. The rarer one comes first, because it's at the top of the heap. That's fine: any order is allowed.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `{times, value}` | pairs are compared by the first part: the count | the heap would keep the biggest numbers |
| `greater<Item>` | makes it a min-heap in C++ | the most frequent value would leave first |
| `count.get(a) - count.get(b)` | Java: compares two values by their counts | – |
| `heap.size() > k` | one value too many? | – |
| `heap.top().second` | the value of the pair, without the count | we'd return the counts |

### Dry run: k = 2

The counts are 5 → 1, 2 → 2, 7 → 3, 9 → 1. (A hash map may give them in another order. The answer is the same.)

```diagram
title: The heap after every value
step: 5 (1 time) and 2 (2 times) join
tree heap: 5, 2 | hit: 0 | note: 0=1 time, 1=2 times
step: 7 (3 times) joins. That's one too many: the rarest one, 5, leaves.
tree heap: 2, 7 | hit: 0 | note: 0=2 times, 1=3 times
step: 9 (1 time) joins. Now it's the rarest one, and leaves again.
tree heap: 2, 7 | hit: 0 | note: 0=2 times, 1=3 times
text: The answer is **2 and 7**.
```

### Time and space

**Time: O(n + m log k).** Counting takes O(n). Then every different value joins the heap once, and the heap has at most k + 1 values.

**Space: O(m + k)** for the map and the heap.

**The limitation:** the heap has to compare counts again and again. But counts are special numbers: we know that they're between 1 and n. We can use that.

## 3. Optimal: one bucket for every count

### The intuition

How often can a value appear in an array with n numbers? At least once, and at most n times. So there are only n possible counts.

Set up a row of buckets with the numbers 0 to n. Put every value into the bucket with **its count**:

```diagram
title: The buckets for [5, 2, 7, 7, 9, 2, 7]
buckets: 0 >, 1 > 5 9, 2 > 2, 3 > 7, 4 >, 5 >, 6 >, 7 > | on: 1, 2, 3
text: Bucket 1 holds the values that appear once. Bucket 2 holds those that appear two times. Bucket 3 holds the 7.
```

Now the values are sorted by their count, and we haven't compared anything! The number of the bucket **is** the count.

Then we walk through the buckets from the **back**, and collect values until we have k of them.

### The steps

1. Count every value with a hash map.
2. Create n + 1 empty buckets, with the numbers 0 to n.
3. Put every value into the bucket with its count.
4. Go through the buckets from n down to 1. Add every value in them to the result. Stop as soon as there are k.

### The code

```code
--- C++
#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

vector<int> topKFrequent(const vector<int>& nums, int k) {
    unordered_map<int, int> count;                // value -> how often
    for (int num : nums) count[num]++;
    int n = nums.size();
    vector<vector<int>> bucket(n + 1);            // one list for every count
    for (auto [value, times] : count) bucket[times].push_back(value);
    vector<int> result;
    for (int c = n; c >= 1; c--) {                // from often to rare
        for (int value : bucket[c]) {
            result.push_back(value);
            if ((int)result.size() == k) return result;
        }
    }
    return result;
}

int main() {
    for (int value : topKFrequent({5, 2, 7, 7, 9, 2, 7}, 2)) cout << value << " ";
    cout << "\n";
    for (int value : topKFrequent({4, 4, 1}, 2)) cout << value << " ";
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Main {
    static List<Integer> topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();    // value -> how often
        for (int num : nums) count.merge(num, 1, Integer::sum);
        int n = nums.length;
        List<List<Integer>> bucket = new ArrayList<>();   // one list for every count
        for (int c = 0; c <= n; c++) bucket.add(new ArrayList<>());
        for (int value : count.keySet()) bucket.get(count.get(value)).add(value);
        List<Integer> result = new ArrayList<>();
        for (int c = n; c >= 1; c--) {                // from often to rare
            for (int value : bucket.get(c)) {
                result.add(value);
                if (result.size() == k) return result;
            }
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.println(topKFrequent(new int[]{5, 2, 7, 7, 9, 2, 7}, 2));
        System.out.println(topKFrequent(new int[]{4, 4, 1}, 2));
    }
}
--- Python
def top_k_frequent(nums, k):
    count = {}                                    # value -> how often
    for num in nums:
        count[num] = count.get(num, 0) + 1
    n = len(nums)
    bucket = [[] for _ in range(n + 1)]           # one list for every count
    for value, times in count.items():
        bucket[times].append(value)
    result = []
    for c in range(n, 0, -1):                     # from often to rare
        for value in bucket[c]:
            result.append(value)
            if len(result) == k:
                return result
    return result


print(top_k_frequent([5, 2, 7, 7, 9, 2, 7], 2))
print(top_k_frequent([4, 4, 1], 2))
```

It prints `7 2` and `4 1`. Java and Python put brackets and commas around them.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `bucket(n + 1)` | buckets from 0 to n | a value that appears n times would have no bucket |
| a **list** in every bucket | several values can have the same count | 9 would overwrite 5 |
| `bucket[times]` | the count is the index | – |
| `c = n` down to `1` | the most frequent ones first | we'd collect the rarest ones |
| `size() == k` | enough values: stop | we'd return too many |

Bucket 0 always stays empty, because every value in the map appears at least once. It's only there so that the index and the count are the same.

### Dry run: nums = [5, 2, 7, 7, 9, 2, 7], k = 2

```diagram
title: Filling the buckets, then collecting from the back
step: The counts are 5 → 1, 2 → 2, 7 → 3, 9 → 1. All the buckets are empty.
buckets: 0 >, 1 >, 2 >, 3 >, 4 >, 5 >, 6 >, 7 >
step: 5 goes into bucket 1, and 2 into bucket 2
buckets: 0 >, 1 > 5, 2 > 2, 3 >, 4 >, 5 >, 6 >, 7 > | on: 1, 2
step: 7 goes into bucket 3, and 9 into bucket 1
buckets: 0 >, 1 > 5 9, 2 > 2, 3 > 7, 4 >, 5 >, 6 >, 7 > | on: 1, 3
step: Walk from the back: 7, 6, 5 and 4 are empty. Bucket 3 has the 7.
buckets: 0 >, 1 > 5 9, 2 > 2, 3 > 7, 4 >, 5 >, 6 >, 7 > | on: 3
array result: 7 | hit: 0
step: Bucket 2 has the 2. Now there are k = 2 values.
buckets: 0 >, 1 > 5 9, 2 > 2, 3 > 7, 4 >, 5 >, 6 >, 7 > | on: 2
array result: 7, 2 | hit: 0, 1
text: Stop. Bucket 1 isn't even opened. The result is **[7, 2]**.
```

Line by line:

```trace
title: nums = [5, 2, 7, 7, 9, 2, 7], k = 2
lang: cpp
for (int num : nums) count[num]++;
int n = nums.size();
vector<vector<int>> bucket(n + 1);
for (auto [value, times] : count)
    bucket[times].push_back(value);
for (int c = n; c >= 1; c--) {
    for (int value : bucket[c]) {
        result.push_back(value);
        if ((int)result.size() == k) return result;
    }
}
===
1 | k=2 num=5 count={5:1} | 5 is new.
1 | num=2 count={5:1,2:1} | 2 is new.
1 | num=7 count={5:1,2:1,7:1} | 7 is new.
1 | num=7 count={5:1,2:1,7:2} | 7 for the second time.
1 | num=9 count={5:1,2:1,7:2,9:1} | 9 is new.
1 | num=2 count={5:1,2:2,7:2,9:1} | 2 for the second time.
1 | num=7 count={5:1,2:2,7:3,9:1} | 7 for the third time.
2 | -num n=7 | Seven numbers.
3 | bucket=[[],[],[],[],[],[],[],[]] | Eight empty buckets, from 0 to 7.
5 | value=5 times=1 bucket=[[],[5],[],[],[],[],[],[]] | 5 appears once: bucket 1.
5 | value=2 times=2 bucket=[[],[5],[2],[],[],[],[],[]] | 2 appears two times: bucket 2.
5 | value=7 times=3 bucket=[[],[5],[2],[7],[],[],[],[]] | 7 appears three times: bucket 3.
5 | value=9 times=1 bucket=[[],[5,9],[2],[7],[],[],[],[]] | 9 appears once: bucket 1.
6 | -value -times c=7 result=[] | Start at the back. Bucket 7 is empty.
6 | c=6 | Empty.
6 | c=5 | Empty.
6 | c=4 | Empty.
6 | c=3 | Bucket 3 isn't empty.
8 | value=7 result=[7] | Add the 7.
9 | | One value isn't enough yet.
6 | -value c=2 | Next: bucket 2.
8 | value=2 result=[7,2] | Add the 2.
9 | | Two values: return [7, 2].
```

### Why does it work?

Every value is in exactly one bucket, the one with its count. We open the buckets from the biggest count to the smallest. So every value that we collect appears at least as often as all the values that are still waiting. After k values, we have the k most frequent ones.

Are there always enough values? Yes, because k is at most the number of different values, and all of them are in some bucket.

### Time and space

**Time: O(n).** Counting takes n steps. Filling the buckets takes at most n steps. Walking back opens at most n buckets, and collects at most k values. We have two loops inside each other there, but together they touch every bucket and every value at most once.

**Space: O(n)** for the map and the n + 1 buckets.

## Compare the approaches

| Approach | Time | Space | When is it good? |
| --- | --- | --- | --- |
| Sort by count | O(n + m log m) | O(m) | you want all the values in order |
| Min-heap of k | O(n + m log k) | O(m + k) | k is small, and memory matters |
| **Buckets** | **O(n)** | O(n) | the fastest one |

n is the number of numbers, and m is the number of different values. "O(n)" holds on average, because we use a hash map.

## Edge cases

### Only one number

`nums = [4], k = 1`: bucket 1 holds the 4. The result is **[4]**.

### All the numbers are equal

```diagram
title: nums = [8, 8, 8], k = 1
buckets: 0 >, 1 >, 2 >, 3 > 8 | on: 3
text: 8 appears n = 3 times. So we need the bucket with the number n: that's why there are n + 1 of them.
```

### All the values are wanted

`nums = [1, 2, 3], k = 3`: all of them are in bucket 1. The result has all three values.

### Negative numbers

`nums = [-1, -1, 4], k = 1`: the result is **[-1]**. A negative number can be a key in a hash map. The index of a bucket is the **count**, and that's never negative.

## Common mistakes

> [!MISTAKE]
> **Ordering by the value instead of the count.** Then 9 would win in Example 1, although it appears only once.

> [!MISTAKE]
> **Using the value as the index of the bucket.** Values can be negative or huge. The count is the index.

> [!MISTAKE]
> **Creating only n buckets.** They'd have the numbers 0 to n − 1. If all the numbers are equal, their count n needs a bucket, too.

> [!MISTAKE]
> **Storing only one value per bucket.** Several values can have the same count.

> [!MISTAKE]
> **Returning the counts.** The answer is the values.

## In an interview

### How to recognise it

- "most frequent", "top k", "appears most often": count with a hash map first.
- Then it's the question "the k largest", but for the counts.
- If the numbers that you sort by are in a small range (here 1 to n), think of **buckets**.

### What to say

1. "I count every value with a hash map. That's O(n)."
2. "Sorting the counts would be O(m log m). A min-heap of size k makes it O(m log k)."
3. "But a count is never bigger than n. So I can use it as an index: bucket c holds the values that appear c times."
4. "I collect from the back until I have k values. That's O(n) in total."

### Questions they may ask next

**"What if the numbers come in as a stream?"** Then the counts change all the time. The heap with the final counts doesn't work directly any more. You keep the map, and compute the answer when somebody asks.

**"What if ties must be sorted, for example alphabetically?"** That's the problem Top K Frequent Words. You compare by the count first, and by the word if the counts are equal.

**"Can quickselect help?"** Yes. Use it on the list of different values, ordered by the count. That's also O(n) on average.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Top K Frequent Words | the same, with a rule for ties |
| Sort Characters By Frequency | counting and buckets, for a text |
| Kth Largest Element in an Array | the k largest with a heap or quickselect |
| Task Scheduler | also starts with counting |

## Check yourself

```quiz
What's the result for [6, 6, 1, 1, 1, 8] with k = 2?
+ 1 and 6
- 6 and 8
- 1 and 8
> 1 appears 3 times, 6 appears 2 times, and 8 only once.
```

```quiz
In which bucket is the value 6 in this example?
- 6
+ 2
- 0
> The bucket is the count, and 6 appears 2 times.
```

```quiz
An array has 10 numbers. How many buckets do we create?
- 9
- 10
+ 11
> From 0 to 10. A value can appear 10 times.
```

```quiz
Why do we walk through the buckets from the back?
+ The biggest counts are there
- The front ones are always empty
- Because it's faster in memory
> Bucket n would hold a value that appears n times.
```

```quiz
By what is the min-heap in the second solution ordered?
- By the value
+ By the count
- By the order in the array
> The rarest value has to be at the top, so that it can leave.
```
