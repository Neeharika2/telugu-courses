## The problem

What is the difference between `i++` and `++i` when used **inside an expression**? Predict:

```code
--- C++
int i = 5;
int a = i++;
int b = ++i;
cout << a << " " << b << " " << i;
--- Java
int i = 5;
int a = i++;
int b = ++i;
System.out.println(a + " " + b + " " + i);
--- Python
# Python has no ++ operator. You write:
i = 5
a = i; i += 1     # like a = i++
i += 1; b = i     # like b = ++i
print(a, b, i)
```

**Output:** `5 7 7`

## How to think about it

Both add 1 to `i`. The only difference is **which value the expression gives back**:

| Form | Name | Gives back | Then |
| --- | --- | --- | --- |
| `i++` | post-increment | the **old** value | i goes up |
| `++i` | pre-increment | the **new** value | (i went up first) |

```trace
title: a = i++ then b = ++i
lang: cpp
int i = 5;
int a = i++;
int b = ++i;
===
1 | i=5 | Start.
2 | a=5 i=6 | i++ hands over the OLD value 5 to a, then i becomes 6.
3 | i=7 b=7 | ++i first raises i to 7, then hands over the NEW value 7.
```

## When it matters

On its own line, `i++;` and `++i;` do the same thing. That is why `for (int i = 0; i < n; i++)` and `for (int i = 0; i < n; ++i)` behave identically.

It only matters when the **value is used** in the same expression, for example:

```code
--- C++
int arr[5] = {10, 20, 30, 40, 50};
int i = 0;
cout << arr[i++];   // prints 10, then i is 1
cout << arr[++i];   // i becomes 2, then prints 30
--- Java
int[] arr = {10, 20, 30, 40, 50};
int i = 0;
System.out.println(arr[i++]);   // 10, then i is 1
System.out.println(arr[++i]);   // i becomes 2, then 30
--- Python
arr = [10, 20, 30, 40, 50]
i = 0
print(arr[i]); i += 1   # 10
i += 1; print(arr[i])   # 30
```

## Important points

> [!WARNING]
> **Never change the same variable twice in one expression** in C++: `i = i++ + ++i;` is **undefined behaviour**. Different compilers give different answers. Java defines an order (left to right), but such code is still a bad idea.

> [!TIP]
> Readable code uses `++` only as a statement on its own (`i++;`) or in a `for` header. If you need the old value, write two lines.

## Common mistakes

> [!MISTAKE]
> Thinking `a = i++` gives a the increased value. It gives the old one.

## Check yourself

```quiz
`int x = 3; int y = x++ * 2;` What are x and y?
- x = 3, y = 8
+ x = 4, y = 6
- x = 4, y = 8
> x++ gives the old value 3, so y = 3 × 2 = 6. Afterwards x is 4.
```
