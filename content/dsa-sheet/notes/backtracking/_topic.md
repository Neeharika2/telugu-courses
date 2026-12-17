## What is backtracking?

**Backtracking** is a method to try **all the possibilities**, step by step. If a way leads nowhere, or if it's finished, you go one step back and try the next one.

It's like a maze: at every crossing, you choose a way. At a dead end, you go back to the last crossing, and take another way. So you see the whole maze, and you never get lost.

## The three parts

Every solution in this topic has the same three parts:

```diagram
title: Choose, go on, undo
step: 1. Choose
array current: 1
arrow: put the 2 into the list
array current: 1, 2 | hit: 1
step: 2. Go on
text: The function calls itself for the next decision. It finds everything that begins with 1, 2.
step: 3. Undo
array current: 1, 2 | on: 1
arrow: take the 2 out again
array current: 1
text: The list looks exactly as before. So the next choice starts with the right list.
```

In code, it nearly always looks like this:

```text
build(current):
    if current is complete:
        put a copy of current into the result
        return
    for every possible choice:
        if the choice breaks a rule: skip it
        choose it
        build(current)
        undo it
```

## The decision tree

All the choices together form a tree. This one belongs to the question "Which subsets does [1, 2] have?":

```diagram
title: Take the number, or leave it
tree current: [ ], 1, [ ], 1 2, 1, 2, [ ] | hit: 3, 4, 5, 6
text: To the left means "take it", to the right means "leave it". First, we decide about the 1, and then about the 2. The green leaves are the 4 results.
```

The tree is never stored. The function only walks through it, with a single list.

## Three questions for every problem

1. **What do I decide at each step?** A number to take or leave, a digit, a cell, a column?
2. **When is a list complete?** When all the positions are filled, or when a sum is reached?
3. **Which choices can I skip?** The earlier you notice that a way can't work, the faster the program is. This is called **pruning**.

## What changes from problem to problem?

| Problem | The decision at each step | What is skipped? |
| --- | --- | --- |
| Subsets | take the number, or leave it | equal numbers, in Subsets II |
| Permutations | which number comes next? | numbers that are used already |
| Combination Sum | which number is added? | sums that get too big |
| Generate Parentheses | open or close? | a closing one without an open one |
| Palindrome Partitioning | where is the next cut? | pieces that aren't palindromes |
| Word Search | in which direction? | wrong letters and used cells |
| N-Queens | which column in this row? | columns and diagonals under attack |
| Sudoku Solver | which digit in this cell? | digits that are there already |

## How long does it take?

That depends on the size of the tree. It grows very fast:

| Problem | Number of results | For n = 10 |
| --- | --- | --- |
| Subsets | 2^n | 1,024 |
| Permutations | n! | 3,628,800 |

That's why the inputs in these problems are so small. And it's also a hint: if a problem allows at most 10 to 20 elements, think of backtracking.

## Common mistakes

> [!MISTAKE]
> **Forgetting to undo.** Then something from the last way is still in the list when the next one starts.

> [!MISTAKE]
> **Putting the list itself into the result, and not a copy.** In Java and Python, all the results would be the same list, and empty in the end.

> [!MISTAKE]
> **Ignoring equal numbers.** Then the same result appears several times. Sort first, and skip equal choices.

## Check yourself

```quiz
Why do we undo a choice after the recursive call?
- To save memory
+ The next choice has to start with the same list as this one
- Otherwise the function can't return
> All the calls share one list.
```

```quiz
What does pruning mean?
- Removing duplicates from the result at the end
+ Not even starting a way that can't work
- Making the list shorter
> Every branch that isn't started saves all the steps below it.
```
