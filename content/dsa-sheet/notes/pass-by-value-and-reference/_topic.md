## Two ways to hand over a variable

When you call `f(x)`, does the function get **its own copy** of x, or **x itself**?

| | Pass by **value** | Pass by **reference** |
| --- | --- | --- |
| The function gets | a **copy** | another **name for the same box** |
| Changes inside the function | stay inside | are **seen by the caller** |
| Everyday version | a photocopy of your notes: scribble on it freely | your actual notebook |
| C++ syntax | `void f(int x)` | `void f(int& x)` |

## Pass by value: a copy

```trace
title: By value
lang: cpp
void addTen(int n) {
    n = n + 10;
}
int main() {
    int x = 5;
    addTen(x);
    cout << x;
}
===
5 | x=5 |
6 | |
1 | call:"addTen(x)" n=5 | n is a new box holding a copy of 5.
2 | n=15 | Only the copy changes.
3 | ret | The copy is thrown away.
7 | out:"5" | x is still 5.
```

## Pass by reference: the same box

In C++, add `&` after the type. Now `n` is not a new box; it is **another name for x**.

```trace
title: By reference
lang: cpp
void addTen(int& n) {
    n = n + 10;
}
int main() {
    int x = 5;
    addTen(x);
    cout << x;
}
===
5 | x=5 |
6 | |
1 | call:"addTen(x)" n=&x | n refers to main's x. No copy is made.
2 | ^x=15 | Writing to n writes straight into x.
3 | ret |
7 | out:"15" | The caller sees the change.
```

## What each language does

| Language | Numbers, chars, bools | Arrays / objects |
| --- | --- | --- |
| **C++** | by value, unless you write `&` | `vector` by value (a full copy!) unless `&`; plain arrays act like pointers |
| **Java** | by value, always | the **reference** is copied, so the function can change the array's contents |
| **Python** | the name is bound to the same object; ints can't be changed in place, so it feels like by value | lists can be changed in place, so the caller sees it |

> [!IMPORTANT]
> **Java is always pass by value.** For an array or object, the value being copied is the **reference** (the address). So `arr[0] = 9` inside the function changes the caller's array, but `arr = new int[5]` doesn't affect the caller at all. See "Is Java pass by value or by reference?".

## Why it matters in DSA

- **Speed:** passing a `vector<int>` of 1,000,000 numbers by value copies all of them **on every call**. In recursion that can be the difference between Accepted and Time Limit Exceeded. Pass by reference: `vector<int>& arr`.
- **Safety:** if the function must not change it, write `const vector<int>& arr`: no copy, and no accidental changes.
- **Output parameters:** a function can "return" several results by writing into reference parameters.

## Pointers (C++)

A **pointer** stores an **address**. `&x` gives the address of x, and `*p` means "the box p points at". References are a simpler, safer version of the same idea.

```code
--- C++
int x = 5;
int* p = &x;     // p holds x's address
*p = 20;         // write into the box p points at
cout << x;       // 20

void addTen(int* n) { *n += 10; }
addTen(&x);      // pass the address
--- Java
// Java has no pointers you can work with directly.
// Object and array variables already hold references.
int[] a = {5};
int[] b = a;     // b refers to the same array
b[0] = 20;
System.out.println(a[0]);   // 20
--- Python
# Python has no pointers either. Names refer to objects.
a = [5]
b = a            # same list
b[0] = 20
print(a[0])      # 20
```

## Common mistakes

> [!MISTAKE]
> Writing a swap or "change this variable" function by value and wondering why nothing happened.

> [!MISTAKE]
> Passing big vectors/strings by value in C++ recursive functions: silent copies make the code very slow.

> [!MISTAKE]
> Python: `def reset(lst): lst = []` doesn't empty the caller's list (it just points the local name at a new list). `lst.clear()` does.

## Quick check

```quiz
`void f(int& a) { a *= 2; }` `int x = 3; f(x); f(x);` What is x?
- 3
- 6
+ 12
> a refers to x, so each call doubles x: 3 → 6 → 12.
```
