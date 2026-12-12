## What an array is

An **array** stores many values of the same type **side by side** in memory, under one name. Each slot has an **index**, starting at **0**.

```trace
title: int marks[5] = {72, 85, 60, 91, 78};
lang: cpp
int marks[5] = {72, 85, 60, 91, 78};
cout << marks[0] << " ";
cout << marks[3] << " ";
marks[2] = 65;
===
1 | marks=[72,85,60,91,78] | Five ints, one after another. Indexes 0 to 4.
2 | i=0@marks out:"72 " | The first element is at index 0.
3 | i=3@marks out:"91 " | marks[3] is the fourth element.
4 | i=2@marks marks[2]=65 | Change one slot directly by its index.
```

| Fact | Why it matters |
| --- | --- |
| Index starts at **0**, last is **n − 1** | `arr[n]` is **out of bounds** |
| Reading or writing `arr[i]` is **O(1)** | the computer jumps straight to the slot |
| Fixed size (plain arrays) | use `vector` (C++), `ArrayList` (Java), `list` (Python) to grow |

## Making and walking arrays

```code
--- C++
int arr[5] = {3, 1, 4, 1, 5};       // fixed size
vector<int> v = {3, 1, 4, 1, 5};    // can grow: v.push_back(9);
int n = v.size();

for (int i = 0; i < n; i++) cout << v[i] << " ";   // by index
for (int x : v) cout << x << " ";                  // each element
--- Java
int[] arr = {3, 1, 4, 1, 5};               // fixed size
int[] zeros = new int[5];                  // five 0s
ArrayList<Integer> list = new ArrayList<>();  // can grow: list.add(9);
int n = arr.length;

for (int i = 0; i < n; i++) System.out.print(arr[i] + " ");
for (int x : arr) System.out.print(x + " ");
--- Python
arr = [3, 1, 4, 1, 5]      # a list: can grow with arr.append(9)
zeros = [0] * 5
n = len(arr)

for i in range(n):
    print(arr[i], end=" ")
for x in arr:
    print(x, end=" ")
```

> [!TIP]
> Loop **by index** when you need the position (comparing neighbours, writing back, two pointers). Loop **by element** when you only need the values. It's shorter and can't go out of bounds.

## Strings are arrays of characters

A string is a sequence of characters, and you index it the same way: `s[0]` is the first character, `s.length() - 1` (or `len(s) - 1`) the last.

```boxes
title: string s = "code";
s[0] = 'c' : char
s[1] = 'o' : char
s[2] = 'd' : char
s[3] = 'e' : char : last index = length − 1
```

| Task | C++ | Java | Python |
| --- | --- | --- | --- |
| length | `s.size()` | `s.length()` | `len(s)` |
| character i | `s[i]` | `s.charAt(i)` | `s[i]` |
| change character i | `s[i] = 'x'` | not allowed (immutable): use `StringBuilder` | not allowed (immutable): build a new string |
| add to the end | `s += "x"` | `sb.append("x")` | `s += "x"` (makes a new string) |

> [!IMPORTANT]
> **Java and Python strings are immutable.** `s += "x"` in a loop creates a new string every time, which makes building a long string O(n²). Use `StringBuilder` (Java) or collect pieces in a list and `"".join(parts)` (Python).

## The basic patterns

Almost every beginner array problem is one of these, or a mix:

| Pattern | Shape | Example |
| --- | --- | --- |
| **Accumulate** | `total += arr[i]` | sum, average, count |
| **Track the best** | `best = max(best, arr[i])` | max, min, richest customer |
| **Search** | `if (arr[i] == target) return i;` | first position |
| **Build a new array** | `result[...] = ...` | concatenate, shuffle |
| **Two ends** | `i` from the left, `j` from the right | reverse, palindrome |

## Common mistakes

> [!MISTAKE]
> **Off by one:** `for (i = 0; i <= n; i++)` reads `arr[n]`, which doesn't exist. C++ won't stop you (it reads garbage); Java and Python throw an exception.

> [!MISTAKE]
> Comparing Java strings with `==` instead of `.equals()`.

> [!MISTAKE]
> Forgetting that `char` arithmetic works on codes: `'a' + 1` is 98 in Java unless you cast back to `char`.

## Quick check

```quiz
An array has 8 elements. What is the index of the last one?
- 8
+ 7
- 9
> Indexes go from 0 to n − 1.
```
