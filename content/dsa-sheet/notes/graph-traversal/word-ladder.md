## Understand the problem

You get two words, for example `cat` and `dog`, and a list of allowed words. You want to turn the first word into the second one:

- In each step, you change **exactly one letter**.
- Every word that you get has to be in the list.

How many words does the shortest such chain have? The first and the last word are counted, too.

**Input:** `beginWord`, `endWord` and `wordList`. All the words have the same length, and only small letters. The two words are different. `beginWord` doesn't have to be in the list.

**Output:** the number of words in the shortest chain. If there's no chain, the output is 0.

### Example 1

`beginWord = "cat"`, `endWord = "dog"`, `wordList = ["cot", "cut", "cog", "dot", "dog"]`

```diagram
title: A shortest chain
graph chain: cat 0 0, cot 1.6 0, dot 3.2 0, dog 4.8 0 | edges: 0>1, 1>2, 2>3 | on: 0 | hit: 3 | note: 0=1st word, 1=a to o, 2=c to d, 3=t to g
text: Under each word, you can see which letter was changed. The chain has 4 words, so the output is **4**. Another chain is cat, cot, cog, dog. It's also 4 words long. The word cut isn't needed.
```

### Example 2

The same words, but `wordList = ["cot", "cut", "cog", "dot"]`:

```diagram
title: The goal isn't in the list
set wordList: cot, cut, cog, dot
text: Every word of the chain has to be in the list, and that includes the last one. "dog" is missing, so the output is **0**.
```

### Special inputs to keep in mind

- **`endWord` isn't in the list:** 0, without any search.
- **No chain exists:** 0, although `endWord` is in the list.
- **The words differ in one letter only:** 2, if `endWord` is in the list.

## What you need to know first

### The words are a graph

Nobody mentions a graph in this question. But there is one: each word is a **node**. Two words have an **edge** if they differ in exactly one letter.

```diagram
title: The hidden graph of Example 1
graph words: cat 0 0.6, cut 1.6 0, cot 1.6 1.2, dot 3.2 0.6, cog 3.2 1.8, dog 4.8 1.2 | edges: 0-1, 0-2, 1-2, 2-3, 2-4, 3-5, 4-5 | on: 0 | hit: 5 | path: 0-2, 2-3, 3-5
text: A chain of words is a way in this graph. So we're looking for the **shortest way** from cat to dog.
```

### Breadth-first search (BFS) finds shortest ways

**BFS** spreads like a wave: first all the words that are 1 step away, then the ones that are 2 steps away, and so on. When it gets to the goal for the first time, it's on a shortest way.

It uses a **queue**: new words join at the back, and the next one leaves at the front. To count the steps, we work in **rounds**: look how many words are waiting, and take out exactly that many. The ones that join meanwhile belong to the next round. [Rotting Oranges](/courses/data-structures-and-algorithms/graph-traversal/rotting-oranges) shows this slowly.

### A hash set

A **hash set** stores values, and answers "is this in there?" quickly, however many words it has. We put the list into a set.

| Operation | C++ | Java | Python |
| --- | --- | --- | --- |
| is it in there? | `s.count(x)` | `s.contains(x)` | `x in s` |
| remove it | `s.erase(x)` | `s.remove(x)` | `s.remove(x)` |

## The solution: BFS over changed letters

### A first idea, and why it's slow

With backtracking, we could try every chain, and keep the shortest one. But the number of chains grows extremely fast, and most of them are detours.

With BFS, each word is visited only once. But how do we find the neighbours of a word? We could compare it with **every** word in the list. With 5000 words, these are 5000 comparisons for each word, so 25 million in total. And each comparison looks at several letters.

### The intuition

We turn it around. A word with 3 letters has only a few **possible** neighbours: change one of the 3 letters into one of the 26 letters. These are 3 · 26 = 78 attempts, no matter how long the list is. For each one, we ask the set: "does this word exist?"

```diagram
title: The neighbours of cat
step: change the first letter
array tries: aat, bat, cat, dat, … , zat
text: None of them is in the set. cat itself isn't in there either, so we don't go back to it.
arrow: the second letter
step: change the second letter
array tries: cat, cbt, … , cot, … , cut, … , czt | on: 3, 5
text: **cot** and **cut** are in the set. These are two neighbours.
arrow: the third letter
step: change the third letter
array tries: caa, cab, cac, … , caz
text: None of them is in the set.
```

And the mark for visited words? As soon as we've found a word, we **remove it from the set**. Then it can't be found again.

### The steps

1. Put all the words of the list into the set `unused`. If `endWord` isn't in there, return 0.
2. Put `beginWord` into the queue, and set `length` to 1.
3. One round: take out all the words that are waiting now.
4. Is the word the `endWord`? Return `length`.
5. Otherwise, try every letter at every place. If the new word is in `unused`, remove it from there, and put it into the queue.
6. After the round, add 1 to `length`.
7. If the queue gets empty, return 0.

### The code

```code
--- C++
#include <iostream>
#include <queue>
#include <string>
#include <unordered_set>
#include <vector>
using namespace std;

int ladderLength(const string& beginWord, const string& endWord,
                 const vector<string>& wordList) {
    unordered_set<string> unused(wordList.begin(), wordList.end());
    if (!unused.count(endWord)) return 0;        // the goal isn't allowed
    queue<string> q;
    q.push(beginWord);
    unused.erase(beginWord);
    int length = 1;                              // the chain: only beginWord
    while (!q.empty()) {
        int waiting = q.size();                  // the words of this round
        for (int k = 0; k < waiting; k++) {
            string word = q.front();
            q.pop();
            if (word == endWord) return length;
            for (int i = 0; i < (int)word.size(); i++) {
                string next = word;              // a fresh copy for place i
                for (char letter = 'a'; letter <= 'z'; letter++) {
                    next[i] = letter;
                    if (!unused.count(next)) continue;
                    unused.erase(next);          // that's the mark
                    q.push(next);
                }
            }
        }
        length++;                                // the next words: one more
    }
    return 0;                                    // no chain
}

int main() {
    vector<string> words = {"cot", "cut", "cog", "dot", "dog"};
    cout << ladderLength("cat", "dog", words) << " ";
    words.pop_back();                            // without "dog"
    cout << ladderLength("cat", "dog", words) << "\n";
    return 0;
}
--- Java
import java.util.ArrayDeque;
import java.util.HashSet;
import java.util.List;
import java.util.Queue;
import java.util.Set;

public class Main {
    static int ladderLength(String beginWord, String endWord,
                            List<String> wordList) {
        Set<String> unused = new HashSet<>(wordList);
        if (!unused.contains(endWord)) return 0;     // the goal isn't allowed
        Queue<String> q = new ArrayDeque<>();
        q.add(beginWord);
        unused.remove(beginWord);
        int length = 1;                              // the chain: only beginWord
        while (!q.isEmpty()) {
            int waiting = q.size();                  // the words of this round
            for (int k = 0; k < waiting; k++) {
                String word = q.poll();
                if (word.equals(endWord)) return length;
                for (int i = 0; i < word.length(); i++) {
                    char[] letters = word.toCharArray();   // a fresh copy
                    for (char letter = 'a'; letter <= 'z'; letter++) {
                        letters[i] = letter;
                        String next = new String(letters);
                        if (!unused.contains(next)) continue;
                        unused.remove(next);         // that's the mark
                        q.add(next);
                    }
                }
            }
            length++;                                // the next words: one more
        }
        return 0;                                    // no chain
    }

    public static void main(String[] args) {
        List<String> words = List.of("cot", "cut", "cog", "dot", "dog");
        System.out.print(ladderLength("cat", "dog", words) + " ");
        words = List.of("cot", "cut", "cog", "dot");     // without "dog"
        System.out.println(ladderLength("cat", "dog", words));
    }
}
--- Python
from collections import deque


def ladder_length(begin_word, end_word, word_list):
    unused = set(word_list)
    if end_word not in unused:                   # the goal isn't allowed
        return 0
    q = deque([begin_word])
    unused.discard(begin_word)                   # remove it, if it's there
    length = 1                                   # the chain: only begin_word
    while q:
        for _ in range(len(q)):                  # the words of this round
            word = q.popleft()
            if word == end_word:
                return length
            for i in range(len(word)):
                for letter in "abcdefghijklmnopqrstuvwxyz":
                    next_word = word[:i] + letter + word[i + 1:]
                    if next_word not in unused:
                        continue
                    unused.remove(next_word)     # that's the mark
                    q.append(next_word)
        length += 1                              # the next words: one more
    return 0                                     # no chain


words = ["cot", "cut", "cog", "dot", "dog"]
print(ladder_length("cat", "dog", words), end=" ")
words.pop()                                  # without "dog"
print(ladder_length("cat", "dog", words))
```

It prints `4 0`. In Python, `word[:i] + letter + word[i + 1:]` puts the new word together: everything before place i, the new letter, and everything after it.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `unused.count(endWord)` | stops early if the goal is missing | the result is the same, but we'd search for nothing |
| `length = 1` | `beginWord` is the first word of the chain | the output would be 1 too small |
| `waiting = q.size()` | separates the rounds | `length` wouldn't fit to the words |
| `next = word` for **each** place i | only one letter is different | the letter of the last place would stay changed |
| `unused.erase(next)` | each word joins only once | cat, cot, cat, cot … without an end |
| `return 0` at the end | every reachable word was visited | – |

### Dry run

```diagram
title: One round after the other
step: Round 1, length = 1: cat leaves, and finds cot and cut
graph words: cat 0 0.6, cut 1.6 0, cot 1.6 1.2, dot 3.2 0.6, cog 3.2 1.8, dog 4.8 1.2 | edges: 0-1, 0-2, 1-2, 2-3, 2-4, 3-5, 4-5 | on: 0 | hit: 1, 2 | path: 0-1, 0-2
queue q: cot, cut
set unused: cog, dot, dog
arrow: cot and cut belong to round 2
step: Round 2, length = 2: cot finds dot and cog. cut finds nobody new
graph words: cat 0 0.6, cut 1.6 0, cot 1.6 1.2, dot 3.2 0.6, cog 3.2 1.8, dog 4.8 1.2 | edges: 0-1, 0-2, 1-2, 2-3, 2-4, 3-5, 4-5 | on: 1, 2 | hit: 3, 4 | off: 0 | path: 2-3, 2-4
queue q: dot, cog
set unused: dog
arrow: dot and cog belong to round 3
step: Round 3, length = 3: dot finds dog. For cog, nothing is left
graph words: cat 0 0.6, cut 1.6 0, cot 1.6 1.2, dot 3.2 0.6, cog 3.2 1.8, dog 4.8 1.2 | edges: 0-1, 0-2, 1-2, 2-3, 2-4, 3-5, 4-5 | on: 3, 4 | hit: 5 | off: 0, 1, 2 | path: 3-5
queue q: dog
arrow: dog belongs to round 4
step: Round 4, length = 4: dog leaves the queue. It's the goal: return 4
graph words: cat 0 0.6, cut 1.6 0, cot 1.6 1.2, dot 3.2 0.6, cog 3.2 1.8, dog 4.8 1.2 | edges: 0-1, 0-2, 1-2, 2-3, 2-4, 3-5, 4-5 | on: 5 | off: 0, 1, 2, 3, 4
```

Blue are the words of the current round, and green are the new ones. The same in a table:

| length | word | New words | unused afterwards |
| --- | --- | --- | --- |
| 1 | cat | cot, cut | cog, dot, dog |
| 2 | cot | dot, cog | dog |
| 2 | cut | – | dog |
| 3 | dot | dog | – |
| 3 | cog | – | – |
| 4 | dog | | it's the goal: **return 4** |

And every step. Attempts that aren't in the set are left out:

```trace
title: From cat to dog
lang: cpp
while (!q.empty()) {
    int waiting = q.size();
    for (int k = 0; k < waiting; k++) {
        string word = q.front(); q.pop();
        if (word == endWord) return length;
        for (each place i, each letter) {
            next[i] = letter;
            if (!unused.count(next)) continue;
            unused.erase(next);
            q.push(next);
        }
    }
    length++;
}
return 0;
===
1 | unused=["cot","cut","cog","dot","dog"] q=["cat"] length=1 | Only the first word is waiting.
2 | waiting=1 | Round 1 has one word.
4 | k=0 word="cat" q=[] | Take out cat. It isn't the goal.
10 | next="cot" unused=["cut","cog","dot","dog"] q=["cot"] | Place 1 with an o: cot is in the set. Remove it, and it joins the queue.
10 | next="cut" unused=["cog","dot","dog"] q=["cot","cut"] | Place 1 with a u: cut is in the set, too.
13 | length=2 | Round 1 is over.
2 | waiting=2 | Round 2 has two words.
4 | k=0 word="cot" q=["cut"] | Take out cot.
10 | next="dot" unused=["cog","dog"] q=["cut","dot"] | Place 0 with a d: dot.
8 | next="cut" | Place 1 with a u: cut was removed already. Skip it.
10 | next="cog" unused=["dog"] q=["cut","dot","cog"] | Place 2 with a g: cog.
4 | k=1 word="cut" q=["dot","cog"] | Take out cut. Its neighbour cot was removed already, so nothing is new.
13 | length=3 | Round 2 is over.
2 | waiting=2 | Round 3 has two words.
4 | k=0 word="dot" q=["cog"] | Take out dot.
10 | next="dog" unused=[] q=["cog","dog"] | Place 2 with a g: dog. It joins the queue.
4 | k=1 word="cog" q=["dog"] | Take out cog. The set is empty, so it finds nothing.
13 | length=4 | Round 3 is over.
2 | waiting=1 | Round 4 has one word.
4 | k=0 word="dog" q=[] | Take out dog.
5 | | It's the goal: return 4.
```

### Why does it work?

- **Every chain is a way in the graph, and every way is a chain.** We only go from a word to another one with one changed letter, and only to words from the list.
- **The first time is the shortest.** BFS visits the words in the order of their distance. In round r are exactly the words whose shortest chain has r words.
- **Removing a word is safe.** Once it's found, a later way to it can't be shorter.

### Time and space

Let N be the number of words in the list, and L the length of a word.

**Time: O(N · 26 · L²).** At most N + 1 words leave the queue. Each one makes 26 · L attempts. And each attempt costs L steps, because the set has to read the whole word. The 26 is a constant, so you can also write O(N · L²).

With 5000 words of 10 letters, there are 260 attempts per word instead of 5000 comparisons.

**Space: O(N · L)** for the set and the queue.

## Edge cases

### The goal isn't in the list

Example 2. We return 0 before the search starts.

### No chain

```diagram
title: From cat to dog, with ["cot", "dog"]
graph words: cat 0 0, cot 1.6 0, dog 3.6 0 | edges: 0-1 | on: 0 | off: 2
text: From cot to dog, two letters would have to change at once. The queue gets empty, and the output is 0.
```

### Only one step

`"cat"` to `"cot"`, with `["cot"]`: the chain has two words, so the output is 2, and not 1.

## Common mistakes

> [!MISTAKE]
> **Counting steps instead of words.** From cat to dog, there are 3 changes, but 4 words. The question asks for the words.

> [!MISTAKE]
> **Using DFS.** It finds **some** chain first, but not the shortest one.

> [!MISTAKE]
> **Not removing words.** Then cat finds cot, cot finds other words again and again, and without a chain, the search never ends.

> [!MISTAKE]
> **Changing `next` for all the places without a fresh copy.** After place 0, its letter is a z. If it stays, then two letters are different at place 1.

> [!MISTAKE]
> **Keeping the words in a list, and searching there.** Then each of the 26 · L attempts goes through the whole list. Use a hash set.

## In an interview

### How to recognise it

- "The **smallest number** of changes from A to B", and each change has the same cost: BFS.
- The nodes are states, like words, numbers or boards. An edge is one allowed change. Such a graph is often not mentioned in the question.

### What to say

1. "I see the words as a graph. Two words are connected if they differ in one letter."
2. "The shortest chain is a shortest path without weights, so I use BFS."
3. "To find the neighbours, I change each letter to a–z, and check a hash set. That's faster than comparing with all the words."
4. "Found words are removed from the set, so each word is visited once."

### Questions they may ask next

**"Can you make it faster?"** Yes, with BFS from **both** ends. One wave starts at `beginWord`, and one at `endWord`. In each round, the smaller one takes a step, until they meet. Two small waves usually visit far fewer words than one large one.

**"Is there another way to find the neighbours?"** Use patterns with a gap. The word cat belongs to `*at`, `c*t` and `ca*`. Put all the words into a map from pattern to words. Words with the same pattern are neighbours.

**"Return all the shortest chains."** That's Word Ladder II. For each word, store all the words of the round before that lead to it. At the end, build the chains backwards from `endWord` with backtracking.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Minimum Genetic Mutation | nearly the same, with only 4 letters |
| Open the Lock | BFS over the positions of a lock |
| Word Ladder II | asks for all the shortest chains |
| Rotting Oranges | BFS in rounds |

## Check yourself

```quiz
What's the output for "cat" to "cut" with the list ["cut"]?
- 1
+ 2
- 0
> Both words of the chain are counted.
```

```quiz
How many attempts does a word with 4 letters make?
- 26
+ 104
- 456976
> 4 places with 26 letters each: 4 · 26.
```

```quiz
Why BFS, and not DFS?
+ BFS gets to the goal on a shortest way first
- DFS can't handle words
- BFS needs no memory
> BFS visits the words in the order of their distance.
```

```quiz
What's our mark for visited words?
- A second set
- A letter in the word
+ They're removed from the set
> Then no other word can find them.
```

```quiz
endWord isn't in the list. What do we return?
+ 0
- 1
- The length of the list
> Every word after the first one has to be in the list, also the last one.
```
