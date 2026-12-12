## The problem

A function receives an array and **doubles every element**. After the call, does the caller see the doubled values?

> [!EXAMPLE]
> **Before:** arr = [1, 2, 3]
>
> **After** `doubleAll(arr)`: [2, 4, 6] in C++ (with `&` or a plain array), Java and Python.

## How to think about it

An array can be huge, so most languages **don't copy it** when you pass it. The function gets a way to reach the **same** elements (a pointer or reference), so changing `arr[i]` inside changes the caller's array.

```trace
title: doubleAll(arr)
lang: cpp
void doubleAll(vector<int>& a) {
    for (int i = 0; i < a.size(); i++)
        a[i] = a[i] * 2;
}
int main() {
    vector<int> arr = {1, 2, 3};
    doubleAll(arr);
}
===
6 | arr=[1,2,3] | The array lives in main's frame.
7 | |
1 | call:"doubleAll(arr)" a=&arr | a is another name for arr. Nothing is copied.
2 | i=0 |
3 | arr[0]=2 | Writing a[0] changes main's array.
2 | i=1 |
3 | arr[1]=4 |
2 | i=2 |
3 | arr[2]=6 |
4 | ret | Back in main: arr is now [2, 4, 6].
```

| Language | `f(arr)` and `arr[i] = ...` inside | Caller sees it? |
| --- | --- | --- |
| C++ `int arr[]` (plain array) | the array "decays" to a pointer | **yes** |
| C++ `vector<int>& a` | reference | **yes** |
| C++ `vector<int> a` | **full copy** | **no** |
| Java `int[] a` | copy of the reference, same array | **yes** |
| Python `list` | same list object | **yes** |

## Code

```code
--- C++
#include <iostream>
#include <vector>
using namespace std;

void doubleAll(vector<int>& a) {          // & : no copy, changes are shared
    for (int& x : a) x *= 2;
}

void doubleCopy(vector<int> a) {          // no & : works on a copy
    for (int& x : a) x *= 2;
}

int main() {
    vector<int> arr = {1, 2, 3};
    doubleCopy(arr);   // arr still [1, 2, 3]
    doubleAll(arr);    // arr now  [2, 4, 6]
    for (int x : arr) cout << x << " ";
    return 0;
}
--- Java
import java.util.Arrays;

public class Main {
    static void doubleAll(int[] a) {
        for (int i = 0; i < a.length; i++) a[i] *= 2;
    }

    public static void main(String[] args) {
        int[] arr = {1, 2, 3};
        doubleAll(arr);
        System.out.println(Arrays.toString(arr));   // [2, 4, 6]
    }
}
--- Python
def double_all(a):
    for i in range(len(a)):
        a[i] *= 2

arr = [1, 2, 3]
double_all(arr)
print(arr)          # [2, 4, 6]
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** |
| Space | **O(1)** extra with a reference; **O(n)** if C++ copies the vector |

## Important points

> [!IMPORTANT]
> **In C++, pass vectors and strings by reference** (`vector<int>&`, or `const vector<int>&` for read-only). Forgetting `&` silently copies the whole thing on every call.

> [!WARNING]
> **The other side:** if a function changes your array, the caller's data changes too. When you need the original later, make a copy first (`vector<int> copy = arr;`, `arr.clone()` in Java, `arr[:]` in Python).

> [!NOTE]
> In C++, a plain array parameter `int arr[]` is really a pointer, so the function **can't know the length**: always pass `n` along with it.

## Common mistakes

> [!MISTAKE]
> Python: `a = [x * 2 for x in a]` inside the function builds a **new** list and rebinds the local name. The caller's list is unchanged. Use `a[:] = [...]` to replace the contents in place.

## Check yourself

```quiz
C++: `void f(vector<int> v) { v[0] = 99; }` `vector<int> arr = {1, 2}; f(arr);` What is arr[0]?
+ 1
- 99
> No & means v is a copy. Only the copy's first element becomes 99.
```
