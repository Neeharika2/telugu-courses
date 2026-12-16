## The problem

`asteroids` is a row of asteroids in space, from left to right. The **size** is the number without its sign. The **sign** is the direction: positive moves **right**, negative moves **left**. All of them move at the same speed.

When two meet, the **smaller** one explodes. If they have the same size, **both** explode. Two that move in the same direction never meet. Return what's left after all the collisions.

> [!EXAMPLE]
> **Input:** asteroids = [4, 9, -6, 3, -3, -12, 7]
>
> **Output:** [-12, 7]
>
> -6 explodes against 9. Then 3 and -3 destroy each other. -12 destroys 9 and 4, and flies on to the left. 7 moves right and meets nobody.

## When do two asteroids meet?

Only when the **left** one moves right and the **right** one moves left:

```boxes
title: two neighbours
right, left = they meet : 4, -6
right, right = never : 4, 9 : the same direction and speed
left, left = never : -6, -12 : the same direction and speed
left, right = never : -12, 7 : they move apart
```

So look for a **positive** number with a **negative** one right after it.

## 1. Brute force: one collision at a time

**Idea.** Play it out. Find two neighbours that meet, remove the one that explodes, and start again.

1. Look for an index i where `a[i] > 0` and `a[i + 1] < 0`.
2. Compare the sizes. Remove the smaller one, or both if they're equal.
3. Go back to step 1. When no such pair is left, return the row.

**On the example:** 9 and -6 meet: [4, 9, 3, -3, -12, 7]. Then 3 and -3: [4, 9, -12, 7]. Then 9 and -12: [4, -12, 7]. Then 4 and -12: **[-12, 7]**. No pair is left.

```code
--- C++
vector<int> asteroidCollision(vector<int>& asteroids) {
    vector<int> a = asteroids;
    int i = 0;
    while (i + 1 < (int)a.size()) {
        if (a[i] > 0 && a[i + 1] < 0) {
            int left = a[i], right = -a[i + 1];
            if (left <= right) a.erase(a.begin() + i);
            if (left == right) a.erase(a.begin() + i);
            if (left > right) a.erase(a.begin() + i + 1);
            i = 0;  // start again
        } else {
            i++;
        }
    }
    return a;
}
--- Java
static int[] asteroidCollision(int[] asteroids) {
    List<Integer> a = new ArrayList<>();
    for (int x : asteroids) a.add(x);
    int i = 0;
    while (i + 1 < a.size()) {
        if (a.get(i) > 0 && a.get(i + 1) < 0) {
            int left = a.get(i), right = -a.get(i + 1);
            if (left <= right) a.remove(i);
            if (left == right) a.remove(i);
            if (left > right) a.remove(i + 1);
            i = 0;  // start again
        } else {
            i++;
        }
    }
    return a.stream().mapToInt(x -> x).toArray();
}
--- Python
def asteroid_collision(asteroids: list[int]) -> list[int]:
    a = asteroids[:]
    i = 0
    while i + 1 < len(a):
        if a[i] > 0 and a[i + 1] < 0:
            left, right = a[i], -a[i + 1]
            if left < right:
                a.pop(i)
            elif left == right:
                del a[i:i + 2]
            else:
                a.pop(i + 1)
            i = 0  # start again
        else:
            i += 1
    return a
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n²)** | Up to n collisions, and after each one the search starts from the beginning. |
| Space | **O(n)** | A copy of the row. |

**What slows it down:** after a collision, everything further to the left is still in order. Only the place of the collision can have a new meeting, so there's no need to go back to the start.

## 2. Optimal: a stack of survivors

**Idea.** Go from left to right and keep the asteroids that have **survived so far** on a stack. A new one that moves left meets the **most recent** survivor first, and that's the top.

For each new asteroid `a`:

1. It can only collide if it moves **left** and the top moves **right**. As long as that's true, compare the sizes:
   - the top is **smaller**: the top explodes (pop it), and `a` flies on to the next one
   - **equal**: both explode
   - the top is **bigger**: `a` explodes
2. If `a` is still alive, push it.

### Dry run

```trace
title: asteroids = [4, 9, -6, 3, -3, -12, 7]
lang: cpp
vector<int> st;
for (int a : asteroids) {
    bool alive = true;
    while (alive && a < 0 && !st.empty() && st.back() > 0) {
        if (st.back() < -a) {
            st.pop_back();
        } else {
            if (st.back() == -a) st.pop_back();
            alive = false;
        }
    }
    if (alive) st.push_back(a);
}
return st;
===
1 | row=[4,9,-6,3,-3,-12,7] st=[] | st holds the survivors so far.
3 | i=0@row a=4 alive=true | 4 moves right: it can't hit anything on its left.
12 | st=[4] | It survives for now.
3 | i=1@row a=9 | 9 moves right too.
12 | st=[4,9] | It survives for now.
3 | i=2@row a=-6 | -6 moves left, towards the 9.
9 | alive=false | 9 is bigger than 6: -6 explodes. The stack doesn't change.
3 | i=3@row a=3 alive=true | 3 moves right.
12 | st=[4,9,3] | It survives for now.
3 | i=4@row a=-3 | -3 moves left, towards the 3.
8 | st=[4,9] | The sizes are equal: the 3 explodes…
9 | alive=false | …and so does -3.
3 | i=5@row a=-12 alive=true | -12 moves left, towards the 9.
6 | st=[4] | 9 is smaller than 12: the 9 explodes. -12 flies on.
6 | st=[] | 4 is smaller than 12: the 4 explodes too.
4 | | The stack is empty: nothing is left to hit.
12 | st=[-12] | -12 survives.
3 | i=6@row a=7 | 7 moves right. -12 moves left, away from it.
12 | st=[-12,7] | It survives.
14 | -i -a -alive | Return the survivors: [-12, 7].
```

```code
--- C++
vector<int> asteroidCollision(vector<int>& asteroids) {
    vector<int> st;  // the survivors so far
    for (int a : asteroids) {
        bool alive = true;
        while (alive && a < 0 && !st.empty() && st.back() > 0) {
            if (st.back() < -a) {
                st.pop_back();                       // the top explodes
            } else {
                if (st.back() == -a) st.pop_back();  // both explode
                alive = false;
            }
        }
        if (alive) st.push_back(a);
    }
    return st;
}
--- Java
static int[] asteroidCollision(int[] asteroids) {
    List<Integer> st = new ArrayList<>();  // the survivors so far
    for (int a : asteroids) {
        boolean alive = true;
        while (alive && a < 0 && !st.isEmpty()) {
            int top = st.get(st.size() - 1);
            if (top < 0) break;                          // the same direction
            if (top <= -a) st.remove(st.size() - 1);     // the top explodes
            if (top >= -a) alive = false;                // a explodes
        }
        if (alive) st.add(a);
    }
    return st.stream().mapToInt(x -> x).toArray();
}
--- Python
def asteroid_collision(asteroids: list[int]) -> list[int]:
    st = []  # the survivors so far
    for a in asteroids:
        alive = True
        while alive and a < 0 and st and st[-1] > 0:
            if st[-1] < -a:
                st.pop()         # the top explodes
            else:
                if st[-1] == -a:
                    st.pop()     # both explode
                alive = False
        if alive:
            st.append(a)
    return st
```

| Measure | Cost | Why |
| --- | --- | --- |
| Time | **O(n)** | Each asteroid is pushed at most once and popped at most once. |
| Space | **O(n)** | If nothing collides, all of them are on the stack. |

## Compare the approaches

| Approach | Time | Extra space | When to use it |
| --- | --- | --- | --- |
| One collision at a time | O(n²) | O(n) | To state the idea. |
| **Stack of survivors** | **O(n)** | **O(n)** | The expected answer. |

## Important points

> [!IMPORTANT]
> Why a stack? A new asteroid meets the **closest** survivor first, which is the last one pushed. Last in, first out.

> [!NOTE]
> The result always has the same form: first the ones that move left, then the ones that move right. If a right-moving one came before a left-moving one, they would still collide.

> [!INTERVIEW]
> Before you write code, list the four direction pairs, as in the picture at the top. Only one of them matters, and that keeps the loop condition short.

## Common mistakes

> [!MISTAKE]
> Using `if` instead of `while`. One big asteroid can destroy **several** others, like -12 in the example.

> [!MISTAKE]
> Forgetting the equal case. Then one of the two survives, although both should explode.

> [!MISTAKE]
> Letting two asteroids collide when the top moves **left**. They fly in the same direction, so the top must be positive.

## Check yourself

```quiz
asteroids = [8, 5, -5, -8, 2]. What's left?
+ [2]
- [8, 2]
- [-8, 2]
> 5 and -5 destroy each other. Then -8 meets 8: the same size, so both explode. Only 2 is left.
```
