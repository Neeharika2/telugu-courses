## The problem

Write `indexOf(arr, target)` that **returns** the index of the first occurrence of `target`, or **-1** if it isn't in the array.

> [!EXAMPLE]
> indexOf([4, 8, 2, 8], 8) → 1
>
> indexOf([4, 8, 2], 5) → -1

## How to think about it

This is linear search as a **function**. The difference from the loop-with-break version: you can `return i` the moment you find it. `return` leaves the loop **and** the function, so you need neither `break` nor a `pos` variable.

If the loop finishes, the target was never found, so the line after the loop is simply `return -1`.

```trace
title: indexOf([4, 8, 2], 5)
lang: cpp
int indexOf(vector<int>& arr, int target) {
    for (int i = 0; i < arr.size(); i++) {
        if (arr[i] == target) return i;
    }
    return -1;
}
===
1 | call:"indexOf(arr, 5)" arr=[4,8,2] target=5 |
2 | i=0@arr | 4 ≠ 5.
2 | i=1@arr | 8 ≠ 5.
2 | i=2@arr | 2 ≠ 5.
2 | i=3 | The loop ends. No return happened inside it.
5 | -i | So the target isn't there: return -1.
5 | ret out:"-1" |
```

**Why -1?** Valid indexes are 0, 1, 2, ..., so a negative number can never be confused with a real answer. The caller checks `if (indexOf(arr, x) == -1)`.

## Code

```code
--- C++
int indexOf(const vector<int>& arr, int target) {
    for (int i = 0; i < (int)arr.size(); i++) {
        if (arr[i] == target) return i;
    }
    return -1;
}

// usage
int pos = indexOf(arr, 8);
if (pos == -1) cout << "Not found";
else           cout << "Found at " << pos;
--- Java
static int indexOf(int[] arr, int target) {
    for (int i = 0; i < arr.length; i++) {
        if (arr[i] == target) return i;
    }
    return -1;
}

// usage
int pos = indexOf(arr, 8);
System.out.println(pos == -1 ? "Not found" : "Found at " + pos);
--- Python
def index_of(arr: list[int], target: int) -> int:
    for i, x in enumerate(arr):
        if x == target:
            return i
    return -1

# usage
pos = index_of(arr, 8)
print("Not found" if pos == -1 else f"Found at {pos}")
```

## Complexity

| Measure | Cost |
| --- | --- |
| Time | **O(n)** worst case, O(1) best case |
| Space | **O(1)** |

## Important points

> [!IMPORTANT]
> A value that means "no answer" (here **-1**) is called a **sentinel return value**. It must be impossible as a real answer. You'll see `-1` all over LeetCode: "return -1 if not possible".

> [!TIP]
> Returning from inside a loop is clean and common. The rule: the line **after** the loop handles "the loop finished without finding anything".

## Common mistakes

> [!MISTAKE]
> `else return -1;` inside the loop: the function gives up after checking only the first element.

> [!MISTAKE]
> Forgetting the final `return -1`: in C++ the function returns garbage when the target is missing.

## Check yourself

```quiz
What does indexOf([7, 7, 7], 7) return?
+ 0
- 2
- 3
> The first match is at index 0, and return stops the search there.
```
