## Understand the problem

You are given a list of numbers called `nums`. Answer one question: **does any number appear more than once?**

- If at least one number appears two or more times, the answer is **true**.
- If every number is different from all the others, the answer is **false**.

**Input:** an array of whole numbers. They can be negative, zero or positive.

**Output:** only `true` or `false`. You don't need to say which number repeats, where it is, or how many times it appears.

### Example 1: a number repeats

```diagram
title: nums = [1, 2, 3, 1]
array nums: 1, 2, 3, 1 | hit: 0, 3
text: The small number under each box is its position. The value **1** is at position 0 and again at position 3.
```

The value 1 appears twice, so the answer is **true**. The two 1s are far apart, and that doesn't matter. Repeated values don't have to be side by side.

### Example 2: every number is different

```diagram
title: nums = [1, 2, 3, 4]
array nums: 1, 2, 3, 4
text: No value appears a second time.
```

Pick any number in this array and you won't find it again, so the answer is **false**.

Notice the difference between the two answers. To say **true**, you only need to find **one** matching pair, and then you can stop. To say **false**, you must be sure about **all** the numbers.

### Example 3: more than one repeat

```diagram
title: nums = [5, 5, 8, 8, 8]
array nums: 5, 5, 8, 8, 8 | hit: 0, 1
text: The two 5s already settle it. We never need to look at the 8s.
```

The answer is **true**. "At least twice" includes three times, four times and so on.

### Special inputs to keep in mind

- An array with **one** number: there's nothing to repeat, so the answer is false.
- **Negative** numbers: −1 and 1 are different values.
- The repeat may be at the **very end**, so we can't give up early and say false.

We'll test all of these in the **Edge cases** section.

## What you need to know first

If you already know an idea here, skip to the next one.

### What is an array?

An **array** is a row of boxes that sit next to each other in the computer's memory. Each box holds one value.

Every box has a position number, called its **index**. Counting starts at **0**, not 1.

```diagram
title: An array of 4 numbers in memory
step: How you think of it: values and their indexes
array nums: 1, 2, 3, 1
step: Where it sits in memory: each box has an address
array nums: 1, 2, 3, 1 | under: 1000, 1004, 1008, 1012
text: The addresses are made up. They go up by 4 because a whole number (`int`) usually takes 4 bytes in C++ and Java.
```

- `nums[0]` means "the value in the box at index 0". Here it's 1.
- `nums[3]` is also 1. It's a **different box** holding the **same value**.
- `n` is our short name for the number of boxes. Here n = 4.
- The last index is **n − 1**, which is 3. There is no `nums[4]`.

Remember the difference between an **index** (where the box is) and a **value** (what is in the box). In this problem we compare **values**.

### How do we visit every box?

We use a **loop**. A loop repeats the same lines of code. The variable `i` holds the index of the box we're looking at, and it goes up by 1 each time.

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {1, 2, 3, 1};
    int n = nums.size();
    for (int i = 0; i < n; i++) {
        cout << "index " << i << " holds " << nums[i] << "\n";
    }
    return 0;
}
--- Java
public class Main {
    public static void main(String[] args) {
        int[] nums = {1, 2, 3, 1};
        int n = nums.length;
        for (int i = 0; i < n; i++) {
            System.out.println("index " + i + " holds " + nums[i]);
        }
    }
}
--- Python
nums = [1, 2, 3, 1]
n = len(nums)
for i in range(n):
    print("index", i, "holds", nums[i])
```

```diagram
title: The loop moves i one box at a time
step: First round
array nums: 1, 2, 3, 1 | at: i=0 | on: 0
step: Second round
array nums: 1, 2, 3, 1 | at: i=1 | on: 1 | off: 0
step: Third round
array nums: 1, 2, 3, 1 | at: i=2 | on: 2 | off: 0, 1
step: Fourth and last round
array nums: 1, 2, 3, 1 | at: i=3 | on: 3 | off: 0, 1, 2
text: After this `i` becomes 4. 4 is not less than n, so the loop ends.
```

### What does `return` do?

Our code lives in a **function**: a named block of code that takes an input and gives back an answer. `return` gives back the answer **and ends the function at once**. Any loop that was running stops too.

That's exactly what we want. The moment we find a repeat, we write `return true` and no more work is done.

### What is sorting?

**Sorting** means putting the values in order, smallest first. Every language has a ready-made sort, so you don't write it yourself.

```diagram
title: Sorting moves equal values next to each other
step: Before sorting
array nums: 1, 2, 3, 1 | on: 0, 3
arrow: sort
step: After sorting
array nums: 1, 1, 2, 3 | on: 0, 1
text: The values are the same four values. Only their positions changed. Now the two 1s are neighbours.
```

We'll use this fact in the second approach.

### What is a set?

A **set** is a container that remembers values. It's different from an array in two ways:

1. It keeps each value **only once**.
2. Its values have **no index**. You don't ask "what is at position 2?". You ask "**is this value inside?**"

```diagram
title: Using a set called seen
step: An empty set
set seen:
arrow: add 12
set seen: 12 | on: 0
arrow: add 7
set seen: 12, 7 | on: 1
arrow: add 7 again
set seen: 12, 7
text: Nothing changes the last time, because 7 is already inside.
```

We only need three actions:

| Language | Make an empty set | Is x inside? | Put x inside |
| --- | --- | --- | --- |
| C++ | `unordered_set<int> seen;` | `seen.count(x)` | `seen.insert(x)` |
| Java | `Set<Integer> seen = new HashSet<>();` | `seen.contains(x)` | `seen.add(x)` |
| Python | `seen = set()` | `x in seen` | `seen.add(x)` |

In C++, `count` gives 1 if the value is there and 0 if it isn't. Inside an `if`, 1 acts as true and 0 acts as false.

### How can a set answer so quickly?

This kind of set is called a **hash set**. Inside, it has a row of small storage places called **buckets**. A **hash function** is a rule that turns a value into a bucket number.

Let's use a very simple rule with 5 buckets: **bucket = remainder when the value is divided by 5**. Real hash functions are cleverer, but the idea is the same.

```diagram
title: Storing 12, 3 and 7 with the rule "remainder after dividing by 5"
text: 12 divided by 5 leaves **2**. 3 divided by 5 leaves **3**. 7 divided by 5 leaves **2**.
buckets: 0 >, 1 >, 2 > 12 7, 3 > 3, 4 > | on: 2, 3
text: 12 and 7 landed in the same bucket. This is called a **collision**. The bucket simply holds both.
```

Now ask: **is 7 in the set?**

1. Work out the bucket: 7 divided by 5 leaves 2.
2. Open **only bucket 2**. Ignore all the other buckets.
3. Compare 7 with the few values in there: 12 (no), 7 (yes). Found.

And **is 9 in the set?** 9 divided by 5 leaves 4. Bucket 4 is empty, so the answer is no straight away.

A real hash set adds more buckets as it fills up, so each bucket stays nearly empty. That's why one lookup takes about the **same small time** whether the set holds 10 values or 10 lakh values.

### How do we measure speed?

We count how the number of steps grows as the input size `n` grows. This is written with **Big O**:

| Written as | Meaning | If n doubles, the work becomes |
| --- | --- | --- |
| O(1) | the same work for any n | the same |
| O(n) | work grows in step with n | about 2 times |
| O(n log n) | a little more than O(n) | a little over 2 times |
| O(n²) | n times n | about 4 times |

**Time complexity** is about the number of steps. **Space complexity** is about the extra memory we use, not counting the input itself.

## 1. Brute force: compare every pair

"Brute force" means trying every possibility in the simplest way, without any clever idea.

### The idea

A repeat is simply **two different boxes holding the same value**. So check every possible pair of boxes:

1. Choose a first box, `i`.
2. Compare it with every box **after** it, called `j`.
3. If the two values are equal, return true.
4. If all pairs were checked and none matched, return false.

### Why does j start at i + 1?

```diagram
title: When i = 1, which boxes does j visit?
array nums: 1, 2, 3, 1 | at: i=1 j=2 j=3 | on: 1 | off: 0
text: `j` visits index 2 and then index 3. It never visits index 0 or index 1.
```

- **Not index 1:** that's the same box as `i`. A value always equals itself, so we'd get a false alarm.
- **Not index 0:** the pair (0, 1) was already checked when `i` was 0. Comparing box 1 with box 0 is the same check again.

### Why does it work?

Suppose a value repeats, at positions p and q, with p before q. When `i` reaches p, `j` goes through every later position, so it must reach q. The pair can't be missed. And if no value repeats, no check can ever be equal, so we correctly reach `return false`.

### The code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

bool containsDuplicate(vector<int>& nums) {
    int n = nums.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] == nums[j]) {
                return true;   // two boxes, same value
            }
        }
    }
    return false;              // every pair was different
}

int main() {
    vector<int> nums = {1, 2, 3, 1};
    cout << (containsDuplicate(nums) ? "true" : "false") << "\n";
    return 0;
}
--- Java
public class Main {
    static boolean containsDuplicate(int[] nums) {
        int n = nums.length;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (nums[i] == nums[j]) {
                    return true;   // two boxes, same value
                }
            }
        }
        return false;              // every pair was different
    }

    public static void main(String[] args) {
        int[] nums = {1, 2, 3, 1};
        System.out.println(containsDuplicate(nums));
    }
}
--- Python
def contains_duplicate(nums: list[int]) -> bool:
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] == nums[j]:
                return True   # two boxes, same value
    return False              # every pair was different


print(contains_duplicate([1, 2, 3, 1]))
```

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| `n = …` | stores how many boxes there are | both loops need to know where to stop |
| outer loop, `i` from 0 | picks the first box of the pair | every box gets a turn |
| inner loop, `j` from `i + 1` | picks the second box | only later boxes, so no box meets itself |
| `nums[i] == nums[j]` | compares the two **values** | `==` asks "are these equal?" |
| `return true` | ends the function at once | one matching pair is enough |
| `return false` | runs only after both loops finish | by then every pair has been checked |

The rest of the program (`main`, or the last line in Python) only calls the function and prints the answer.

### Dry run: nums = [1, 2, 3, 1]

A **dry run** means acting as the computer and following the code by hand. Press play, or go one step at a time.

```trace
title: Brute force on [1, 2, 3, 1]
lang: cpp
for (int i = 0; i < n; i++) {
    for (int j = i + 1; j < n; j++) {
        if (nums[i] == nums[j]) return true;
    }
}
return false;
===
1 | nums=[1,2,3,1] n=4 i=0@nums | i starts at 0. The first box holds 1.
2 | j=1@nums | j starts just after i.
3 | | Is 1 equal to 2? No.
2 | j=2@nums | j moves one box to the right. i stays where it is.
3 | | Is 1 equal to 3? No.
2 | j=3@nums | j moves to the last box.
3 | | Is 1 equal to 1? Yes. Return true. Both loops stop here.
```

The same run, one picture per check:

```diagram
title: Three checks, and i never moves
step: Check 1: 1 and 2 are different
array nums: 1, 2, 3, 1 | at: i=0 j=1 | on: 0, 1
step: Check 2: 1 and 3 are different
array nums: 1, 2, 3, 1 | at: i=0 j=2 | on: 0, 2 | off: 1
step: Check 3: 1 and 1 are equal, so return true
array nums: 1, 2, 3, 1 | at: i=0 j=3 | hit: 0, 3 | off: 1, 2
```

### Dry run: nums = [1, 2, 3, 4]

Here nothing repeats, so the code must check **every** pair before it can say false.

| Check | i | j | Comparison | Equal? | What happens next |
| --- | --- | --- | --- | --- | --- |
| 1 | 0 | 1 | 1 and 2 | no | j moves to 2 |
| 2 | 0 | 2 | 1 and 3 | no | j moves to 3 |
| 3 | 0 | 3 | 1 and 4 | no | j is finished, i moves to 1, j restarts at 2 |
| 4 | 1 | 2 | 2 and 3 | no | j moves to 3 |
| 5 | 1 | 3 | 2 and 4 | no | j is finished, i moves to 2, j restarts at 3 |
| 6 | 2 | 3 | 3 and 4 | no | j is finished, i moves to 3 |
| none | 3 | 4 | no check | – | j starts at 4, which is already past the end. Both loops end: **return false** |

The array itself never changes. Only `i` and `j` move.

### Time and space

**Time: O(n²).** Count the checks in the table: i = 0 made 3 checks, i = 1 made 2, and i = 2 made 1. That's 3 + 2 + 1 = 6.

For n numbers it's (n − 1) + (n − 2) + … + 1, which adds up to **n × (n − 1) / 2**. For n = 4 that's 4 × 3 / 2 = 6, matching the table. When n is large, this grows like n × n, so we write O(n²).

**Space: O(1).** We only created `n`, `i` and `j`. That's three small variables, no matter how long the array is.

**The limitation:** for n = 100,000 there are about **5 billion** pairs. If a computer does 100 million checks in a second, that's about 50 seconds, which is far too slow.

The wasted work is this: for each box we search the rest of the array **from scratch**, and remember nothing from earlier searches.

## 2. Better: sort, then check neighbours

### The idea

In the brute force, a repeated value could be anywhere, so we had to look everywhere. After sorting, equal values are **side by side**. So we only compare each box with the one **just before it**.

1. Sort the array.
2. Start at index 1 and go to the end.
3. Compare `nums[i]` with `nums[i - 1]`.
4. If they're equal, return true. If the loop ends, return false.

### Why is checking only neighbours enough?

Think about two equal values, say two 5s, in a sorted array. What could be **between** them? It can't be smaller than 5, because it comes after a 5. It can't be bigger than 5, because it comes before a 5. So anything between them is also 5.

```diagram
title: Two 5s in a sorted array
array nums: 2, 5, ?, 5, 9 | on: 1, 3
arrow: the box in the middle can only be 5
array nums: 2, 5, 5, 5, 9 | hit: 1, 2
text: So if a value repeats, some two **neighbours** are equal.
```

### The code

```code
--- C++
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

bool containsDuplicate(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    int n = nums.size();
    for (int i = 1; i < n; i++) {
        if (nums[i] == nums[i - 1]) {
            return true;   // two neighbours are equal
        }
    }
    return false;
}

int main() {
    vector<int> nums = {1, 2, 3, 1};
    cout << (containsDuplicate(nums) ? "true" : "false") << "\n";
    return 0;
}
--- Java
import java.util.Arrays;

public class Main {
    static boolean containsDuplicate(int[] nums) {
        Arrays.sort(nums);
        int n = nums.length;
        for (int i = 1; i < n; i++) {
            if (nums[i] == nums[i - 1]) {
                return true;   // two neighbours are equal
            }
        }
        return false;
    }

    public static void main(String[] args) {
        int[] nums = {1, 2, 3, 1};
        System.out.println(containsDuplicate(nums));
    }
}
--- Python
def contains_duplicate(nums: list[int]) -> bool:
    nums = sorted(nums)   # a new sorted list
    n = len(nums)
    for i in range(1, n):
        if nums[i] == nums[i - 1]:
            return True   # two neighbours are equal
    return False


print(contains_duplicate([1, 2, 3, 1]))
```

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| the sort line | puts the values in order, smallest first | brings equal values together |
| loop, `i` from **1** | visits every box except the first | box 0 has nothing before it |
| `nums[i - 1]` | the box just before `i` | the only box we need to compare with |
| `return true` | ends the function | two neighbours matched |
| `return false` | runs after the loop | no neighbours matched, so no value repeats |

In C++, `nums.begin()` and `nums.end()` mark where the sort should start and stop: here, the whole array.

### Dry run: nums = [1, 2, 3, 1]

```trace
title: Sort, then compare neighbours
lang: cpp
sort(nums.begin(), nums.end());
for (int i = 1; i < n; i++) {
    if (nums[i] == nums[i - 1]) return true;
}
return false;
===
1 | nums=[1,2,3,1] n=4 | The array before sorting. The two 1s are far apart.
1 | nums=[1,1,2,3] | After sorting, the two 1s are side by side.
2 | i=1@nums | Start at index 1, because index 0 has no box before it.
3 | | Compare nums[1] = 1 with nums[0] = 1. Equal! Return true.
```

One check was enough, because sorting had already brought the repeat together.

### Dry run: nums = [4, 1, 3, 2]

```diagram
title: No repeats, so every neighbour pair is checked
step: Before sorting
array nums: 4, 1, 3, 2
arrow: sort
step: i = 1: compare 2 with 1. Different.
array nums: 1, 2, 3, 4 | at: i-1=0 i=1 | on: 0, 1
step: i = 2: compare 3 with 2. Different.
array nums: 1, 2, 3, 4 | at: i-1=1 i=2 | on: 1, 2 | off: 0
step: i = 3: compare 4 with 3. Different.
array nums: 1, 2, 3, 4 | at: i-1=2 i=3 | on: 2, 3 | off: 0, 1
text: `i` becomes 4 and the loop ends. Return **false**.
```

That's 3 checks for 4 numbers. The brute force needed 6.

### Time and space

**Time: O(n log n).** There are two parts:

- **The sort: O(n log n).** `log n` is the number of times you can cut n in half before you reach 1. For n = 8 it's 3: 8 → 4 → 2 → 1. A good sort works in about `log n` rounds, and each round touches all n values.
- **The loop: O(n).** It makes at most n − 1 checks.

The sort is the bigger part, so the total is O(n log n). For n = 100,000, `log n` is about 17. That's around 17 lakh steps instead of 5 billion.

**Space:** our own code adds only `n` and `i`. The built-in sort uses a little memory of its own: about O(log n) in C++. The amount in Java depends on the version. The Python code makes a sorted **copy**, so it uses O(n).

**The limitation:** we put **all** the values in order, but the question never asked for order. Also, in C++ and Java this changes the caller's array.

## 3. Optimal: remember what you have seen

### The intuition

Imagine you stand at a door and people walk in one by one. You must shout if anyone enters a **second time**.

You wouldn't compare every person with every other person. You'd keep a **list of names**. For each person, you ask: "Is this name already on my list?" If yes, shout. If no, write the name down.

Our list of names is a **hash set** called `seen`. It answers "is this value already here?" in about one step.

```diagram
title: Standing at the last box
array nums: 1, 2, 3, 1 | at: x=3 | on: 3 | off: 0, 1, 2
set seen: 1, 2, 3 | hit: 0
text: We don't look back at boxes 0, 1 and 2. The set already remembers them.
```

### The steps

1. Make an empty set called `seen`.
2. Take the values one at a time. Call the current value `x`.
3. **Check:** is `x` already in `seen`? If yes, return true.
4. **Then add:** put `x` into `seen`.
5. If the loop finishes, return false.

> [!IMPORTANT]
> The order is **check first, add second**. If you add `x` first, the check will always find the `x` you just added, and the answer will always be true.

### Why does it work?

One fact stays true the whole time: **just before we check x, `seen` holds exactly the values of all the earlier boxes.** It's true at the start, because there are no earlier boxes and the set is empty. Each round adds the current value, so it's still true for the next box.

So "x is in `seen`" means exactly "x appeared earlier", which is what a repeat is. If that never happens for any box, all the values are different.

### The code

```code
--- C++
#include <iostream>
#include <unordered_set>
#include <vector>
using namespace std;

bool containsDuplicate(vector<int>& nums) {
    unordered_set<int> seen;
    for (int x : nums) {
        if (seen.count(x)) {
            return true;    // x appeared before
        }
        seen.insert(x);     // remember x for later
    }
    return false;           // nothing repeated
}

int main() {
    vector<int> nums = {1, 2, 3, 1};
    cout << (containsDuplicate(nums) ? "true" : "false") << "\n";
    return 0;
}
--- Java
import java.util.HashSet;
import java.util.Set;

public class Main {
    static boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int x : nums) {
            if (seen.contains(x)) {
                return true;    // x appeared before
            }
            seen.add(x);        // remember x for later
        }
        return false;           // nothing repeated
    }

    public static void main(String[] args) {
        int[] nums = {1, 2, 3, 1};
        System.out.println(containsDuplicate(nums));
    }
}
--- Python
def contains_duplicate(nums: list[int]) -> bool:
    seen = set()
    for x in nums:
        if x in seen:
            return True     # x appeared before
        seen.add(x)         # remember x for later
    return False            # nothing repeated


print(contains_duplicate([1, 2, 3, 1]))
```

### The code, line by line

| Part of the code | What it does | Why it's needed |
| --- | --- | --- |
| make `seen` | creates an empty set | at the start we haven't seen anything |
| `for x` in `nums` | copies each value into `x`, one at a time | we need the values, not their indexes |
| is `x` in `seen`? | looks in one bucket of the set | tells us if `x` appeared earlier |
| `return true` | ends the function | one repeat is enough |
| add `x` to `seen` | stores the value | a later box may hold the same value |
| `return false` | runs after the last box | no check ever succeeded |

`for (int x : nums)` in C++ and Java is a shorter loop that means "for each value x in nums". In Java, the set is written with `Integer` because Java's containers hold objects, and `Integer` is the object form of `int`.

### Dry run: nums = [1, 2, 3, 1]

```trace
title: Hash set on [1, 2, 3, 1]
lang: cpp
unordered_set<int> seen;
for (int x : nums) {
    if (seen.count(x)) return true;
    seen.insert(x);
}
return false;
===
1 | nums=[1,2,3,1] seen={} | The set starts empty.
2 | x=1 | Take the value at index 0.
3 | | Is 1 in the set? The set is empty, so no.
4 | seen={1} | Remember 1.
2 | x=2 | Take the value at index 1.
3 | | Is 2 in the set? No.
4 | seen={1,2} | Remember 2.
2 | x=3 | Take the value at index 2.
3 | | Is 3 in the set? No.
4 | seen={1,2,3} | Remember 3.
2 | x=1 | Take the value at index 3.
3 | | Is 1 in the set? Yes! It was stored in the first round. Return true.
```

The same run in pictures. Look at how `seen` grows by one value each round:

```diagram
title: Four rounds
step: Round 1: x = 1. The set is empty, so add 1.
array nums: 1, 2, 3, 1 | at: x=0 | on: 0
set seen: 1 | on: 0
step: Round 2: x = 2. Not in the set, so add 2.
array nums: 1, 2, 3, 1 | at: x=1 | on: 1 | off: 0
set seen: 1, 2 | on: 1
step: Round 3: x = 3. Not in the set, so add 3.
array nums: 1, 2, 3, 1 | at: x=2 | on: 2 | off: 0, 1
set seen: 1, 2, 3 | on: 2
step: Round 4: x = 1. It's already in the set, so return true.
array nums: 1, 2, 3, 1 | at: x=3 | hit: 3 | off: 0, 1, 2
set seen: 1, 2, 3 | hit: 0
```

And every round as a table:

| Round | x | `seen` before | Is x inside? | Action | `seen` after |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | { } | no | add 1 | {1} |
| 2 | 2 | {1} | no | add 2 | {1, 2} |
| 3 | 3 | {1, 2} | no | add 3 | {1, 2, 3} |
| 4 | 1 | {1, 2, 3} | **yes** | **return true** | no change |

### Dry run: nums = [1, 2, 3, 4]

Rounds 1 to 3 are the same as above. Only the last round is different:

| Round | x | `seen` before | Is x inside? | Action | `seen` after |
| --- | --- | --- | --- | --- | --- |
| 4 | 4 | {1, 2, 3} | no | add 4 | {1, 2, 3, 4} |
| end | – | {1, 2, 3, 4} | – | the loop is over: **return false** | – |

### Time and space

**Time: O(n) on average.** Each value goes through the loop once. In each round we do at most two set actions: one check and one add. Each takes about O(1) time. So n values need at most 2 × n actions. Big O ignores the 2, which leaves O(n). For n = 100,000 that's at most 2 lakh actions.

**Why "on average"?** If very many values fell into the same bucket, a lookup would have to go through all of them. In the very worst case that makes the whole solution O(n²). With normal inputs the values spread out well, so we say O(n).

**Space: O(n).** If nothing repeats, every value ends up in the set. So n values in the array means up to n values in the set. We use extra memory to save time.

## Compare the approaches

| Approach | Time | Extra space | Changes the array? | When to use it |
| --- | --- | --- | --- | --- |
| Compare every pair | O(n²) | O(1) | no | very small arrays, or as your first idea |
| Sort, check neighbours | O(n log n) | only what the sort uses | yes, in C++ and Java | when memory is tight |
| **Hash set** | **O(n)** average | O(n) | no | **the expected answer** |

The most work each one can need, at n = 100,000:

| Approach | Roughly how many steps |
| --- | --- |
| Compare every pair | 5,000,000,000 |
| Sort, check neighbours | 1,700,000 |
| Hash set | 200,000 |

## Edge cases

| Input | Answer | What the hash set code does |
| --- | --- | --- |
| `[7]` | false | checks 7, adds it, and the loop ends |
| `[]` (empty) | false | the loop never runs, so we go straight to `return false` |
| `[5, 5]` | true | adds the first 5, then finds it in round 2 |
| `[0, 0, 0, 0]` | true | stops in round 2 and never reads the rest |
| `[-1, 1]` | false | −1 and 1 are different values |
| `[1000000000, -1000000000]` | false | big values need no special care, because the set stores only the values it's given |

**The repeat is at the very end.** This is the longest run that still gives true:

```diagram
title: nums = [8, 3, 6, 9, 3]
array nums: 8, 3, 6, 9, 3 | at: x=4 | hit: 4 | off: 0, 1, 2, 3
set seen: 8, 3, 6, 9 | hit: 1
text: Nothing matched for four rounds. The fifth round finds 3 in the set. Returning false any earlier would have been wrong.
```

## Common mistakes

> [!MISTAKE]
> **Starting j at 0 in the brute force.** When `i` and `j` are both 0, the code compares box 0 with itself. They're always equal, so even [1, 2, 3] gives true. Start `j` at `i + 1`.

> [!MISTAKE]
> **Adding before checking.** If you put `x` in the set first and then ask "is x in the set?", the answer is always yes. Check first, then add.

> [!MISTAKE]
> **Writing `return false` inside the loop.** Some beginners write "if found, return true, **else return false**". Then the function ends after the very first check. On [1, 2, 1] it looks at the first 1, doesn't find it in the empty set, and wrongly returns false. `return false` belongs **after** the loop.

> [!MISTAKE]
> **Starting at i = 0 in the sorting version.** `nums[i - 1]` becomes `nums[-1]`. Java stops with an error. C++ reads memory outside the array. Python quietly reads the **last** element instead. Start at `i = 1`.

> [!MISTAKE]
> **Using a list instead of a set for `seen`.** The answers stay correct, but searching a list means going through it from the start. The total becomes O(n²) again.

## In an interview

### How to recognise it

Look for words like "duplicate", "appears twice", "distinct", "unique" or "already visited". They all ask the same question: **have I seen this before?** That's the sign to use a hash set.

### What to say

1. Start with the brute force in one sentence: "I can compare every pair in O(n²)."
2. Mention the middle option: "Sorting brings equal values together, so it's O(n log n) with little extra memory."
3. Give the best one: "A hash set remembers what I've seen, so one pass is enough: O(n) time and O(n) space."
4. Then write the code, and test it on one true case and one false case.

### Questions they may ask next

**"What if you can't use extra memory?"** Use the sorting version. Ask first if you're allowed to change the array.

**"Can you write it in one line?"** Put everything in a set and compare sizes. A set drops repeats, so a smaller set means something repeated:

```diagram
title: Comparing sizes
array nums: 1, 2, 3, 1
arrow: put every value in a set
set: 1, 2, 3
text: 4 values became 3, so one was a repeat. It's short, but it always reads the whole array. Our loop can stop early.
```

**"Which value repeats?"** Return `x` instead of `true` at the same place.

**"How many times does each value appear?"** A set only knows yes or no. Use a **hash map**, which stores a count for each value.

### Similar problems

| Variation | What changes |
| --- | --- |
| The two equal values must be at most `k` positions apart (Contains Duplicate II) | keep only the last `k` values in the set |
| Find the one number that repeats when all values are between 1 and n | the values can act as positions, so no set is needed |
| Find two numbers that add up to a target (Two Sum) | ask for "target − x" instead of "x" |

## Check yourself

```quiz
How many values are in the set at the moment the code returns true for [5, 6, 5, 7]?
- 1
+ 2
- 3
- 4
> Round 1 adds 5 and round 2 adds 6. Round 3 finds 5 already inside and returns at once. 7 is never read.
```

```quiz
In the brute force, how many checks are made for [1, 2, 3, 4, 5]?
- 5
+ 10
- 20
- 25
> There are no repeats, so every pair is checked: 5 × 4 / 2 = 10.
```

```quiz
What goes wrong if you add x to the set before checking for it?
- Nothing, the order doesn't matter
- The code becomes slower but stays correct
+ It returns true for any array that has at least one number
- It returns false every time
> The check finds the x that was just added, so it succeeds in the very first round.
```

```quiz
Why is it enough to compare only neighbours after sorting?
- Because sorting removes repeated values
+ Because equal values always end up side by side
- Because the repeated value is always at the start
> Anything between two equal values in a sorted array must have that same value, so some two neighbours are equal.
```

```quiz
When does the hash set solution use the most memory?
- When all the values are the same
- When the first two values are equal
+ When all the values are different
> With no repeats, every value is added, so the set grows to n values.
```
