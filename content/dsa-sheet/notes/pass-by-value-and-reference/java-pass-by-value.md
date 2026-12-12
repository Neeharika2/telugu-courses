## The question

"**Is Java pass by value or pass by reference?**" A classic interview question, and a common source of confusion.

> [!IMPORTANT]
> **Java is always pass by value.** For objects and arrays, the value that gets copied is the **reference** (think: the address of the object).

## The two experiments that settle it

```code
--- Java
static void change(int[] a) {
    a[0] = 99;          // (1) change the array through the copied reference
}

static void replace(int[] a) {
    a = new int[]{7, 7}; // (2) point the local copy at a new array
    a[0] = 55;
}

public static void main(String[] args) {
    int[] arr = {1, 2};
    change(arr);
    System.out.println(arr[0]);   // 99: the shared array was changed
    replace(arr);
    System.out.println(arr[0]);   // still 99: the caller's arr never moved
}
```

- **Experiment 1:** the function and the caller hold **two copies of the same address**, so both reach the **same array**. Changing `a[0]` is visible to the caller.
- **Experiment 2:** reassigning `a` only changes the function's **copy of the address**. The caller's `arr` still points at the original array. If Java were pass by reference, the caller would now see `[55, 7]`.

```trace
title: replace(arr)
lang: java
static void replace(int[] a) {
    a = new int[]{7, 7};
    a[0] = 55;
}
public static void main(String[] args) {
    int[] arr = {99, 2};   // as left by change(arr)
    replace(arr);
    System.out.println(arr[0]);
}
===
6 | arr=[99,2] | The array after experiment 1.
7 | |
1 | call:"replace(arr)" a=&arr | a holds a copy of the same address as arr.
2 | a=[7,7] | a now points at a brand-new array. arr is untouched.
3 | a[0]=55 | Changes the new array only.
4 | ret | The new array is lost when replace returns.
8 | out:"99" | arr still points at the original [99, 2].
```

## Side by side

| | Java | C++ by value | C++ by reference |
| --- | --- | --- | --- |
| `int` parameter changed | caller unaffected | caller unaffected | **caller changes** |
| array/object **contents** changed | **caller sees it** | (vector: copy, unaffected) | **caller sees it** |
| parameter **reassigned** to a new object | caller unaffected | caller unaffected | **caller changes** |

The last row is the test: only true pass by reference lets a function make the caller's variable point somewhere else.

## A good interview answer

> [!INTERVIEW]
> "Java is strictly pass by value. Primitives are copied. For objects, the reference is copied, so the method can **mutate** the object the caller sees, but it can't make the caller's variable refer to a **different** object. That's why you can't write a working `swap(Integer a, Integer b)` in Java."

## Common mistakes

> [!MISTAKE]
> Saying "objects are passed by reference". The behaviour of experiment 2 shows they are not.

> [!MISTAKE]
> Strings: `void f(String s) { s = s + "!"; }` doesn't change the caller's string. Strings are immutable, and `s = ...` only reassigns the local copy.

## Check yourself

```quiz
`static void f(StringBuilder sb) { sb.append("!"); sb = new StringBuilder("new"); }` Caller: `sb = "hi"`, then f(sb). What is sb afterwards?
- hi
+ hi!
- new
> append mutates the shared object, so the caller sees "hi!". The reassignment only affects the local copy.
```
