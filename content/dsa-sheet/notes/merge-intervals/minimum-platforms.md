## The problem

Train `i` arrives at `arr[i]` and leaves at `dep[i]`. Return the **smallest number of platforms** so that no train has to wait.

> [!EXAMPLE]
> **Input:** arr = [900, 940, 950, 1100, 1500, 1800], dep = [910, 1200, 1120, 1130, 1900, 2000]
>
> **Output:** 3 (at 11:00, the trains that arrived at 9:40, 9:50 and 11:00 are all in the station)

**What it really asks:** what's the **largest number of trains in the station at the same moment**? That many platforms are needed, and that many are enough.

> [!NOTE]
> On GFG, a train that arrives at **exactly** the minute another one leaves needs a **different** platform. In **Meeting Rooms II** (LC 253) it's the other way round: a room that becomes free at 10 can be used at 10. Only one comparison changes; see Important points.

## 1. Brute force: count at each arrival

**Idea.** The number of trains in the station only goes **up** when a train arrives. So the largest count happens at some arrival time. Check each one.

1. For each train i, look at the moment `arr[i]`.
2. Count the trains j that are in the station then: `arr[j] <= arr[i]` and `dep[j] >= arr[i]`.
3. The answer is the largest count.

**On the example:**

- at 9:00: 1 train
- at 9:40: 1 (the first one left at 9:10)
- at 9:50: 2
- at 11:00: **3** (the trains leaving at 12:00, 11:20 and 11:30)
- at 15:00: 1
- at 18:00: 2

```code
--- C++
int minPlatform(vector<int>& arr, vector<int>& dep) {
    int n = arr.size(), best = 0;
    for (int i = 0; i < n; i++) {
        int here = 0;
        for (int j = 0; j < n; j++)
            if (arr[j] <= arr[i] && dep[j] >= arr[i]) here++;
        best = max(best, here);
    }
    return best;
}
--- Java
static int minPlatform(int[] arr, int[] dep) {
    int n = arr.length, best = 0;
    for (int i = 0; i < n; i++) {
        int here = 0;
        for (int j = 0; j < n; j++)
            if (arr[j] <= arr[i] && dep[j] >= arr[i]) here++;
        best = Math.max(best, here);
    }
    return best;
}
--- Python
def min_platform(arr: list[int], dep: list[int]) -> int:
    n, best = len(arr), 0
    for i in range(n):
        here = 0
        for j in range(n):
            if arr[j] <= arr[i] and dep[j] >= arr[i]:
                here += 1
        best = max(best, here)
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | All trains are checked for every arrival. |
| Space | **O(1)** | Two counters. |

**What slows it down:** each count starts from zero, although between two arrivals only a few trains have left.

## 2. Better: a min-heap of departure times

**Idea.** Let the trains arrive in order, and keep the departure times of the trains **in the station** in a min-heap. The top is the train that leaves first.

1. Sort the trains by arrival.
2. For each train: while the top of the heap is **before** this arrival, that train has left, so pop it.
3. Push this train's departure. The heap's size is the number of trains here now.
4. The answer is the largest size.

**On the example** (the heap after each arrival):

- 9:00 → {910}, size 1
- 9:40 → 910 has left → {1200}, size 1
- 9:50 → {1120, 1200}, size 2
- 11:00 → {1120, 1130, 1200}, size **3**
- 15:00 → all three have left → {1900}, size 1
- 18:00 → {1900, 2000}, size 2

```code
--- C++
int minPlatform(vector<int>& arr, vector<int>& dep) {
    int n = arr.size(), best = 0;
    vector<pair<int, int>> trains;
    for (int i = 0; i < n; i++) trains.push_back({arr[i], dep[i]});
    sort(trains.begin(), trains.end());
    priority_queue<int, vector<int>, greater<int>> inStation;
    for (auto& [a, d] : trains) {
        while (!inStation.empty() && inStation.top() < a) inStation.pop();
        inStation.push(d);
        best = max(best, (int)inStation.size());
    }
    return best;
}
--- Java
static int minPlatform(int[] arr, int[] dep) {
    int n = arr.length, best = 0;
    int[][] trains = new int[n][];
    for (int i = 0; i < n; i++) trains[i] = new int[]{arr[i], dep[i]};
    Arrays.sort(trains, (x, y) -> Integer.compare(x[0], y[0]));
    PriorityQueue<Integer> inStation = new PriorityQueue<>();
    for (int[] t : trains) {
        while (!inStation.isEmpty() && inStation.peek() < t[0])
            inStation.poll();
        inStation.add(t[1]);
        best = Math.max(best, inStation.size());
    }
    return best;
}
--- Python
import heapq

def min_platform(arr: list[int], dep: list[int]) -> int:
    in_station, best = [], 0
    for a, d in sorted(zip(arr, dep)):
        while in_station and in_station[0] < a:
            heapq.heappop(in_station)
        heapq.heappush(in_station, d)
        best = max(best, len(in_station))
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | The sort, and one push and at most one pop per train. |
| Space | **O(n)** | The sorted pairs and the heap. |

**What slows it down:** nothing in big-O time. But the heap tracks **which** train leaves next, and we only need **how many** are here.

## 3. Optimal: sort arrivals and departures separately

**Idea.** For counting, it doesn't matter which train an event belongs to. An arrival means **+1**, a departure means **−1**. So sort the two arrays separately and walk through the events in time order.

> [!IMPORTANT]
> Sorting them separately breaks the pairs apart, and that's fine: "someone left at 11:20" lowers the count by 1, whoever it was.

1. Sort `arr` and sort `dep`. Set `i = 0` (next arrival) and `j = 0` (next departure).
2. While there are arrivals left:
   - if `arr[i] <= dep[j]`, the next event is an arrival: `here++`, update the best, `i++`
   - otherwise a train leaves first: `here--`, `j++`
3. Stop when all trains have arrived: after that the count can only go down.

### Dry run

```trace
title: arr = [900,940,950,1100,1500,1800], dep sorted = [910,1120,1130,1200,1900,2000]
lang: cpp
sort(arr.begin(), arr.end());
sort(dep.begin(), dep.end());
int n = arr.size(), i = 0, j = 0, here = 0, best = 0;
while (i < n) {
    if (arr[i] <= dep[j]) {
        here++;
        best = max(best, here);
        i++;
    } else {
        here--;
        j++;
    }
}
return best;
===
1 | arr=[900,940,950,1100,1500,1800] | Arrivals in order.
2 | dep=[910,1120,1130,1200,1900,2000] | Departures in order, no longer matched with the arrivals.
3 | i=0@arr j=0@dep here=0 best=0 | No train is in the station.
6 | here=1 best=1 | 900 <= 910: a train arrives.
10 | i=1@arr here=0 | 940 > 910: a train leaves first.
6 | j=1@dep here=1 | 940 <= 1120: a train arrives.
7 | i=2@arr here=2 best=2 | 950 <= 1120: another one arrives. Two at once.
7 | i=3@arr here=3 best=3 | 1100 <= 1120: a third one. Three at once.
10 | i=4@arr here=2 | 1500 > 1120: one leaves.
10 | j=2@dep here=1 | 1500 > 1130: one leaves.
10 | j=3@dep here=0 | 1500 > 1200: the last one leaves.
6 | j=4@dep here=1 | 1500 <= 1900: a train arrives. The best stays 3.
6 | i=5@arr here=2 | 1800 <= 1900: another one arrives.
14 | -i -j | All trains have arrived. Return 3.
```

```code
--- C++
int minPlatform(vector<int>& arr, vector<int>& dep) {
    sort(arr.begin(), arr.end());
    sort(dep.begin(), dep.end());
    int n = arr.size(), i = 0, j = 0, here = 0, best = 0;
    while (i < n) {
        if (arr[i] <= dep[j]) {
            here++;
            best = max(best, here);
            i++;
        } else {
            here--;
            j++;
        }
    }
    return best;
}
--- Java
static int minPlatform(int[] arr, int[] dep) {
    Arrays.sort(arr);
    Arrays.sort(dep);
    int n = arr.length, i = 0, j = 0, here = 0, best = 0;
    while (i < n) {
        if (arr[i] <= dep[j]) {
            here++;
            best = Math.max(best, here);
            i++;
        } else {
            here--;
            j++;
        }
    }
    return best;
}
--- Python
def min_platform(arr: list[int], dep: list[int]) -> int:
    arr.sort()
    dep.sort()
    i = j = here = best = 0
    while i < len(arr):
        if arr[i] <= dep[j]:
            here += 1
            best = max(best, here)
            i += 1
        else:
            here -= 1
            j += 1
    return best
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n log n)** | Two sorts; the walk is O(n). |
| Space | **O(1)** extra | Four variables, apart from what the sorts use. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| Count at each arrival | O(n²) | O(1) | To state the idea. |
| Min-heap of departures | O(n log n) | O(n) | When you must also say **which** platform each train gets. |
| **Two sorted arrays** | **O(n log n)** | **O(1)** | The expected answer. |

## Important points

> [!IMPORTANT]
> **Meeting Rooms II** is the same code with `<` instead of `<=`: `if (start[i] < end[j])`. When a start equals an end, the meeting that ends is handled first, so its room is free again.

> [!TIP]
> "+1 when something starts, −1 when it ends, in time order" is called a **sweep line**. It answers any question of the form "how many at the same time?"

## Common mistakes

> [!MISTAKE]
> Sorting the trains by arrival and comparing only **neighbours**, as in Meeting Rooms. That finds out whether two trains overlap, not how many overlap at once.

> [!MISTAKE]
> Using the wrong comparison for equal times. Read the statement: does someone leaving at 10 make room for someone arriving at 10?

## Check yourself

```quiz
arr = [100, 200], dep = [200, 300], with GFG's rule. How many platforms?
- 1
+ 2
> The second train arrives at 200, exactly when the first one leaves. On GFG they need different platforms. With the Meeting Rooms II rule, the answer would be 1.
```
