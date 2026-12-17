## Understand the problem

You get a **board**: rows and columns, with one letter in every cell. And you get a list of words.

A word is **on the board** if you can spell it like this:

- Start at any cell.
- From letter to letter, go to a neighbour: **up, down, left or right**. Not diagonally.
- In one word, **no cell may be used twice**.

Return all the words from the list that are on the board.

**Input:** `board`, with small letters, and `words`, a list of different words.

**Output:** the words that were found, in any order. Every word only once.

### Example 1

`words = ["car", "care", "cat", "tee"]`:

```diagram
title: The board with 2 rows and 3 columns
array row 0: c, a, r | hit: 0, 1, 2
array row 1: s, t, e | hit: 2
text: "care" starts at the c, goes right to the a and to the r, and then down to the e. On the same way, we also find "car".
```

```diagram
title: Where is "cat"?
array row 0: c, a, r | hit: 0, 1
array row 1: s, t, e | hit: 1
text: From the c to the right, and then down. "tee" isn't there: after t and e, we'd need a second e, and the same cell mustn't be used twice. The output is **["cat", "car", "care"]**.
```

### Example 2

`board = [["a", "b"]]`, `words = ["ab", "ba", "aba"]`: "ab" goes to the right, and "ba" goes to the left. "aba" would need the a twice. The output is `["ab", "ba"]`.

### Special inputs to keep in mind

- **A word is the beginning of another one:** "car" and "care". Both have to be found.
- **A word is on the board in several places:** it's only counted once.
- **The board has only one cell:** then only words with one letter can be found.

## What you need to know first

### A cell has two numbers

`board[r][c]` is the cell in row `r` and column `c`. Both start with 0. The neighbours are:

| Direction | Row | Column |
| --- | --- | --- |
| up | r − 1 | c |
| down | r + 1 | c |
| left | r | c − 1 |
| right | r | c + 1 |

At the edge, some of them are outside of the board. We have to check that.

### Trying a way, and going back

Imagine that you walk through a maze. At every crossing, you try one way. If it leads nowhere, you go **back** to the crossing, and try the next one. This method is called **backtracking**.

To avoid using a cell twice, we mark it when we step on it. And when we go back, we **remove the mark**, because another way may need this cell.

```diagram
title: Marking a cell
array row 0: c, a, r | on: 0, 1
arrow: we're using the c and the a right now, so replace them by a #
array row 0: #, #, r | off: 0, 1
arrow: on the way back, write the letters in again
array row 0: c, a, r
```

A recursive function does the going back by itself: when a call is over, we're back in the one before it.

### A trie, in short

A **trie** (say "try") is a tree that stores words, letter by letter. Words with the same beginning share the same path:

```diagram
title: A trie with the words tea, ten and to
tree trie: ·, t, null, e, o, a, n | hit: 4, 5, 6
text: The dot at the top is the **root**. It has no letter. Every way from the root down spells the beginning of a word. A green node is the **end of a word**: t-e-a, t-e-n and t-o.
```

Every node has two things:

- **children**: a hash map from a letter to the next node
- **isEnd**: does a word end here?

To **insert** a word, start at the root and go down letter by letter. If a child is missing, create it. At the last letter, set `isEnd` to true.

If tries are new to you, read [Implement Trie](/courses/data-structures-and-algorithms/tries/implement-trie-prefix-tree) first. It builds one step by step.

## 1. Brute force: search for every word separately

### The idea

Take one word after the other. Start at every cell, and try to spell the word from there.

### The steps

1. For every word, and for every cell of the board: call `spell(r, c, word, i = 0)`.
2. `spell` answers: "Can I spell the rest of the word, from the index `i` on, if I start at this cell?"
   - Is `i` behind the last letter? Then everything is spelled: `true`.
   - Is the cell outside, or does it have another letter? Then `false`.
   - Mark the cell. Try all four neighbours with `i + 1`. Remove the mark.
3. If one start works, the word is on the board.

### Why does it work?

We try every start, and from every cell every direction. So if there's a way, we find it.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <vector>
using namespace std;

using Board = vector<vector<char>>;

bool spell(Board& board, int r, int c, const string& word, int i) {
    if (i == (int)word.size()) return true;      // all the letters are spelled
    if (r < 0 || r == (int)board.size()) return false;
    if (c < 0 || c == (int)board[0].size()) return false;
    if (board[r][c] != word[i]) return false;
    board[r][c] = '#';                           // mark: in use
    bool ok = spell(board, r - 1, c, word, i + 1) ||    // up
              spell(board, r + 1, c, word, i + 1) ||    // down
              spell(board, r, c - 1, word, i + 1) ||    // left
              spell(board, r, c + 1, word, i + 1);      // right
    board[r][c] = word[i];                       // remove the mark
    return ok;
}

bool onBoard(Board& board, const string& word) {
    for (int r = 0; r < (int)board.size(); r++) {
        for (int c = 0; c < (int)board[0].size(); c++) {
            if (spell(board, r, c, word, 0)) return true;
        }
    }
    return false;
}

vector<string> findWords(Board board, const vector<string>& words) {
    vector<string> found;
    for (const string& word : words) {
        if (onBoard(board, word)) found.push_back(word);
    }
    return found;
}

int main() {
    Board board = {{'c', 'a', 'r'}, {'s', 't', 'e'}};
    for (const string& word : findWords(board, {"car", "care", "cat", "tee"})) {
        cout << word << " ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static boolean spell(char[][] board, int r, int c, String word, int i) {
        if (i == word.length()) return true;         // all the letters are spelled
        if (r < 0 || r == board.length) return false;
        if (c < 0 || c == board[0].length) return false;
        if (board[r][c] != word.charAt(i)) return false;
        board[r][c] = '#';                           // mark: in use
        boolean ok = spell(board, r - 1, c, word, i + 1)     // up
                  || spell(board, r + 1, c, word, i + 1)     // down
                  || spell(board, r, c - 1, word, i + 1)     // left
                  || spell(board, r, c + 1, word, i + 1);    // right
        board[r][c] = word.charAt(i);                // remove the mark
        return ok;
    }

    static boolean onBoard(char[][] board, String word) {
        for (int r = 0; r < board.length; r++) {
            for (int c = 0; c < board[0].length; c++) {
                if (spell(board, r, c, word, 0)) return true;
            }
        }
        return false;
    }

    static List<String> findWords(char[][] board, String[] words) {
        List<String> found = new ArrayList<>();
        for (String word : words) {
            if (onBoard(board, word)) found.add(word);
        }
        return found;
    }

    public static void main(String[] args) {
        char[][] board = {{'c', 'a', 'r'}, {'s', 't', 'e'}};
        String[] words = {"car", "care", "cat", "tee"};
        System.out.println(findWords(board, words));
    }
}
--- Python
def spell(board, r, c, word, i):
    if i == len(word):                           # all the letters are spelled
        return True
    if r < 0 or r == len(board) or c < 0 or c == len(board[0]):
        return False
    if board[r][c] != word[i]:
        return False
    board[r][c] = "#"                            # mark: in use
    ok = (spell(board, r - 1, c, word, i + 1) or     # up
          spell(board, r + 1, c, word, i + 1) or     # down
          spell(board, r, c - 1, word, i + 1) or     # left
          spell(board, r, c + 1, word, i + 1))       # right
    board[r][c] = word[i]                        # remove the mark
    return ok


def on_board(board, word):
    for r in range(len(board)):
        for c in range(len(board[0])):
            if spell(board, r, c, word, 0):
                return True
    return False


def find_words(board, words):
    return [word for word in words if on_board(board, word)]


board = [["c", "a", "r"], ["s", "t", "e"]]
print(find_words(board, ["car", "care", "cat", "tee"]))
```

It prints `car care cat`. Java and Python put brackets and commas around it.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `i == word.size()` **first** | the word is complete, no more cell is needed | a word that ends at the edge would be missed |
| `r < 0`, `r == board.size()` … | is the cell outside? | we'd read outside of the board |
| `board[r][c] = '#'` | no letter is equal to `#`, so the cell can't be used again | "tee" would be found |
| the four calls with `\|\|` | one good direction is enough | – |
| `board[r][c] = word[i]` | gives the letter back | later searches would miss it |

### Dry run

| Word | What happens | Found? |
| --- | --- | --- |
| car | (0, 0) c → right a → right r | yes |
| care | again c → a → r, then down to e | yes |
| cat | again c → a, then down to t | yes |
| tee | (1, 1) t → right e → no second e around it | no |

### Time and space

Let W be the number of words, L the length of the longest one, and m · n the number of cells.

**Time: O(W · m · n · 4 · 3^(L − 1)).** From the first cell, there are up to 4 directions. After that, at most 3, because we can't go back to the cell we come from. This is the worst case. Usually, most of the ways end after a letter or two.

**Space: O(L)** for the calls that are open at the same time.

**The limitation:** look at the table. We walked from c to a **three times**, for car, care and cat. With 30,000 words, the same beginnings are searched thousands of times.

## 2. Optimal: search for all the words at the same time

### The intuition

Turn it around: don't take a word, and look for it on the board. Walk over the **board**, and check at every step: "Does any word begin with the letters so far?"

That's exactly what a **trie** can answer. So we put all the words into a trie, and walk over the board and down the trie **at the same time**:

```diagram
title: All the words in a trie
tree trie: ·, c, t, a, null, e, null, r, t, e, null, e | hit: 7, 8, 9, 11
text: The green nodes are the ends of words: car, cat, tee and care. The letters c and a are there only once. So the way from c to a on the board is also walked only once, for three words.
```

- Is there a child with the letter of this cell? Then go on from there, in all directions.
- Is there none? Then no word goes on like this. **Stop right away**, and go back.

> [!IMPORTANT]
> One step on the board is one step down in the trie. If the trie has no such child, the whole direction is cut off.

### Two small tricks

**The word itself in the last node.** When we reach the end of a word, we want to know which word it was. So instead of a simple mark, we store the whole word in the last node. And after finding it, we **delete** it there. So it can't be found a second time.

**Cutting off empty branches.** If a node has no children any more after the search, all its words are found. Then we remove this node from the trie. So the trie gets smaller and smaller, and later searches stop earlier.

### The steps

1. Insert all the words into a trie. The last node of each word gets the whole word.
2. For every cell, call `dfs(r, c, root)`.
3. `dfs(r, c, node)`:
   - Is the cell outside? Stop.
   - Does `node` have no child with the letter of the cell? Stop.
   - `next` = this child. Does it have a word? Then add it to the result, and delete it from the node.
   - Mark the cell with `#`. Call `dfs` for the four neighbours, with `next`. Write the letter in again.
   - Does `next` have no children any more? Remove it from `node`.

**DFS** means "depth first search": always go further as long as it's possible, and only then go back.

### The code

```code
--- C++
#include <iostream>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

using Board = vector<vector<char>>;

struct Node {
    unordered_map<char, Node*> children;         // letter -> next node
    string word;                                 // the word that ends here
};

void insert(Node* root, const string& word) {
    Node* cur = root;
    for (char letter : word) {
        if (cur->children.count(letter) == 0) {
            cur->children[letter] = new Node();
        }
        cur = cur->children[letter];
    }
    cur->word = word;                            // the whole word
}

void dfs(Board& board, int r, int c, Node* node, vector<string>& found) {
    if (r < 0 || r == (int)board.size()) return;
    if (c < 0 || c == (int)board[0].size()) return;
    char letter = board[r][c];
    if (node->children.count(letter) == 0) return;    // no word goes on
    Node* next = node->children[letter];
    if (!next->word.empty()) {
        found.push_back(next->word);
        next->word = "";                         // not a second time
    }
    board[r][c] = '#';                           // mark: in use
    dfs(board, r - 1, c, next, found);           // up
    dfs(board, r + 1, c, next, found);           // down
    dfs(board, r, c - 1, next, found);           // left
    dfs(board, r, c + 1, next, found);           // right
    board[r][c] = letter;                        // remove the mark
    if (next->children.empty()) node->children.erase(letter);    // all found
}

vector<string> findWords(Board board, const vector<string>& words) {
    Node* root = new Node();
    for (const string& word : words) insert(root, word);
    vector<string> found;
    for (int r = 0; r < (int)board.size(); r++) {
        for (int c = 0; c < (int)board[0].size(); c++) {
            dfs(board, r, c, root, found);
        }
    }
    return found;
}

int main() {
    Board board = {{'c', 'a', 'r'}, {'s', 't', 'e'}};
    for (const string& word : findWords(board, {"car", "care", "cat", "tee"})) {
        cout << word << " ";
    }
    cout << "\n";
    return 0;
}
--- Java
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Node {
    Map<Character, Node> children = new HashMap<>();    // letter -> next node
    String word = null;                          // the word that ends here
}

public class Main {
    static void insert(Node root, String word) {
        Node cur = root;
        for (char letter : word.toCharArray()) {
            if (!cur.children.containsKey(letter)) {
                cur.children.put(letter, new Node());
            }
            cur = cur.children.get(letter);
        }
        cur.word = word;                             // the whole word
    }

    static void dfs(char[][] board, int r, int c, Node node, List<String> found) {
        if (r < 0 || r == board.length) return;
        if (c < 0 || c == board[0].length) return;
        char letter = board[r][c];
        if (!node.children.containsKey(letter)) return;    // no word goes on
        Node next = node.children.get(letter);
        if (next.word != null) {
            found.add(next.word);
            next.word = null;                        // not a second time
        }
        board[r][c] = '#';                           // mark: in use
        dfs(board, r - 1, c, next, found);           // up
        dfs(board, r + 1, c, next, found);           // down
        dfs(board, r, c - 1, next, found);           // left
        dfs(board, r, c + 1, next, found);           // right
        board[r][c] = letter;                        // remove the mark
        if (next.children.isEmpty()) node.children.remove(letter);    // all found
    }

    static List<String> findWords(char[][] board, String[] words) {
        Node root = new Node();
        for (String word : words) insert(root, word);
        List<String> found = new ArrayList<>();
        for (int r = 0; r < board.length; r++) {
            for (int c = 0; c < board[0].length; c++) {
                dfs(board, r, c, root, found);
            }
        }
        return found;
    }

    public static void main(String[] args) {
        char[][] board = {{'c', 'a', 'r'}, {'s', 't', 'e'}};
        String[] words = {"car", "care", "cat", "tee"};
        System.out.println(findWords(board, words));
    }
}
--- Python
class Node:
    def __init__(self):
        self.children = {}                       # letter -> next node
        self.word = None                         # the word that ends here


def insert(root, word):
    cur = root
    for letter in word:
        if letter not in cur.children:
            cur.children[letter] = Node()
        cur = cur.children[letter]
    cur.word = word                              # the whole word


def dfs(board, r, c, node, found):
    if r < 0 or r == len(board) or c < 0 or c == len(board[0]):
        return
    letter = board[r][c]
    if letter not in node.children:              # no word goes on
        return
    following = node.children[letter]
    if following.word is not None:
        found.append(following.word)
        following.word = None                    # not a second time
    board[r][c] = "#"                            # mark: in use
    dfs(board, r - 1, c, following, found)       # up
    dfs(board, r + 1, c, following, found)       # down
    dfs(board, r, c - 1, following, found)       # left
    dfs(board, r, c + 1, following, found)       # right
    board[r][c] = letter                         # remove the mark
    if not following.children:                   # all found
        del node.children[letter]


def find_words(board, words):
    root = Node()
    for word in words:
        insert(root, word)
    found = []
    for r in range(len(board)):
        for c in range(len(board[0])):
            dfs(board, r, c, root, found)
    return found


board = [["c", "a", "r"], ["s", "t", "e"]]
print(find_words(board, ["car", "care", "cat", "tee"]))
```

It prints `cat car care`. The order is different from before, because we find the words in the order of our walk. Any order is allowed. In Python, the variable is called `following`, because `next` is already the name of a function there.

### The code, line by line

| Part of the code | What it does | What breaks without it |
| --- | --- | --- |
| `cur->word = word` | the last node knows the whole word | we'd have to put the letters together ourselves |
| `count(letter) == 0` | no word goes on like this: stop. A `#` is never a child, so cells in use are covered, too | we'd walk on without any hope |
| `next->word = ""` | deletes the found word | the same word could be in the result twice |
| no `return` after finding a word | longer words may go on from here | "care" would be missed after "car" |
| `board[r][c] = '#'` | the cell is in use | "tee" would be found |
| `board[r][c] = letter` | gives the letter back | the next ways would miss it |
| `erase(letter)` | removes a branch without any words | still right, but slower |

### Dry run

The search starts at the cell (0, 0). Every step shows the board first, and the trie below it:

```diagram
title: From the cell (0, 0) with the c
step: The c is a child of the root. Mark the cell.
array row 0: #, a, r | on: 0
array row 1: s, t, e
tree trie: ·, c, t, a, null, e, null, r, t, e, null, e | on: 1 | path: 0-1
text: Up and left are outside. Down is an s: no child. Right is an a: go there.
step: The a is a child of c. Mark the cell.
array row 0: #, #, r | on: 0, 1
array row 1: s, t, e
tree trie: ·, c, t, a, null, e, null, r, t, e, null, e | on: 1, 3 | path: 0-1, 1-3
text: Up is outside. Down is a t: that's a child of a.
step: The t has a word: "cat" is found!
array row 0: #, #, r | on: 0, 1
array row 1: s, #, e | hit: 1
tree trie: ·, c, t, a, null, e, null, r, t, e, null, e | on: 1, 3 | hit: 8 | path: 0-1, 1-3, 3-8
text: This t has no children. So all the neighbours fail at once. Go back, and cut off this t.
step: Back at the a. Left is a #. Right is an r, and it has a word: "car" is found!
array row 0: #, #, # | on: 0, 1 | hit: 2
array row 1: s, t, e
tree trie: ·, c, t, a, null, e, null, r, null, e, null, e | on: 1, 3 | hit: 7 | path: 0-1, 1-3, 3-7
text: We don't stop here. The r has a child e.
step: Down from the r is an e, and it has a word: "care" is found!
array row 0: #, #, # | on: 0, 1, 2
array row 1: s, t, # | hit: 2
tree trie: ·, c, t, a, null, e, null, r, null, e, null, e | on: 1, 3, 7 | hit: 11 | path: 0-1, 1-3, 3-7, 7-11
text: Now we go back all the way. The e has no children: cut it off. Then the r, the a and the c have none, either. They're all cut off.
```

Only one branch is left, the one of "tee":

```diagram
title: The other cells
step: (0, 1) a, (0, 2) r and (1, 0) s: the root has no such child. Stop at once.
tree trie: ·, t, null, e, null, e | at: node=0
step: (1, 1) t: that's a child. Right of it is an e: also a child.
array row 0: c, a, r
array row 1: s, #, # | on: 1, 2
tree trie: ·, t, null, e, null, e | on: 1, 3 | path: 0-1, 1-3
text: Now we need another e. Around this cell are an r and a #. No child fits: go back.
step: (1, 2) e: the root has no child e. Stop.
tree trie: ·, t, null, e, null, e | at: node=0
text: All the cells are done. The result is **[cat, car, care]**.
```

The first part again, with the open calls. Directions that stop at once are only mentioned in the text:

```trace
title: dfs(0, 0, root)
lang: cpp
void dfs(Board& board, int r, int c, Node* node, vector<string>& found) {
    if (outside(board, r, c)) return;
    char letter = board[r][c];
    if (node->children.count(letter) == 0) return;
    Node* next = node->children[letter];
    if (!next->word.empty()) { found.push_back(next->word); next->word = ""; }
    board[r][c] = '#';
    dfs(board, r - 1, c, next, found); dfs(board, r + 1, c, next, found);
    dfs(board, r, c - 1, next, found); dfs(board, r, c + 1, next, found);
    board[r][c] = letter;
    if (next->children.empty()) node->children.erase(letter);
}
===
1 | call:"dfs(0,0)" r=0 c=0 node=root | Start at the first cell.
3 | letter=c | The cell has a c.
5 | next=c | The root has a child c.
7 | | Mark the cell with a #.
9 | | Up, down and left stop at once. Now go right.
1 | call:"dfs(0,1)" r=0 c=1 node=c | The cell with the a.
3 | letter=a | The cell has an a.
5 | next=ca | c has a child a.
7 | | Mark the cell.
8 | | Up is outside. Now go down.
1 | call:"dfs(1,1)" r=1 c=1 node=ca | The cell with the t.
3 | letter=t | The cell has a t.
5 | next=cat | There's a child t.
6 | | It has a word: "cat" is found.
9 | | This node has no children, so all four directions stop at once.
10 | | Write the t in again.
11 | ret | No children: cut off the t. Go back.
9 | | Back at the a. Left is a #. Now go right.
1 | call:"dfs(0,2)" r=0 c=2 node=ca | The cell with the r.
3 | letter=r | The cell has an r.
5 | next=car | There's a child r.
6 | | It has a word: "car" is found.
8 | | Up is outside. Now go down.
1 | call:"dfs(1,2)" r=1 c=2 node=car | The cell with the e.
3 | letter=e | The cell has an e.
5 | next=care | There's a child e.
6 | | It has a word: "care" is found.
11 | ret | No children: cut off the e. Go back.
11 | ret | The r has no children any more: cut it off.
11 | ret | The same for the a.
11 | ret | And for the c. The cell (0, 0) is done, with three words.
```

### Why does it work?

- **We don't miss anything.** From every cell, we try every way. We only stop if no word goes on like this. And a branch is only cut off when all its words are found.
- **We don't find anything wrong.** Every step fits one letter in the trie. The marks make sure that no cell is used twice. At a node with a word, we've spelled exactly this word.
- **Every word appears only once,** because it's deleted from the trie when we find it.

### Time and space

m · n is the number of cells, L the length of the longest word, and S the number of letters in all the words.

**Time: O(S + m · n · 4 · 3^(L − 1))** in the worst case. The S is for building the trie. The number of words W isn't a factor any more: all the words are searched together.

In practice, it's much faster, because most of the ways stop after a few letters.

**Space: O(S)** for the trie, and O(L) for the open calls.

## Compare the approaches

| Approach | Time in the worst case | Space | When is it good? |
| --- | --- | --- | --- |
| Word by word | O(W · m · n · 4 · 3^(L − 1)) | O(L) | one word, or very few |
| **Trie and DFS** | **O(S + m · n · 4 · 3^(L − 1))** | O(S) | many words |

## Edge cases

### A word inside another word

"car" and "care": at the r, we add "car", and go on. If we returned there, "care" would be lost.

### The same word in several places

```diagram
title: "to" is here twice
array row 0: t, o, t | hit: 0, 1
text: Once from the left t, and once from the right t. After the first time, the word is deleted from the trie. So the output is **["to"]**, and not twice.
```

### One cell

`board = [["a"]]`, `words = ["a", "aa"]`: "a" is found. For "aa", there's no second cell. The output is `["a"]`.

### A word is longer than the board has cells

A board with 4 cells can't have a word with 5 letters, because no cell may be used twice. The search stops by itself when all the cells are marked.

## Common mistakes

> [!MISTAKE]
> **Forgetting to write the letter in again.** The `#` would stay, and later ways couldn't use this cell any more.

> [!MISTAKE]
> **Returning when a word is found.** Then longer words with the same beginning are missed. Also, the cell would never get its letter back.

> [!MISTAKE]
> **Not deleting found words.** If a word is on the board twice, it would be in the result twice.

> [!MISTAKE]
> **Reading the cell before checking the edge.** First check `r` and `c`, then read `board[r][c]`.

> [!MISTAKE]
> **Going diagonally.** Only up, down, left and right are neighbours in this problem.

## In an interview

### How to recognise it

- **Many words** have to be found on **one** board: search for all of them at the same time, with a trie.
- "No cell twice": mark the cell, go on, and remove the mark on the way back.

### What to say

1. "For one word, I'd use a DFS from every cell. For many words, that repeats the same beginnings."
2. "So I put all the words into a trie, and walk over the board and down the trie together."
3. "If the trie has no child for the next letter, I stop this direction."
4. "The last node stores the whole word. I delete it when it's found, and cut off empty branches."

### Questions they may ask next

**"Why a trie, and not a hash set of all the prefixes?"** A set works, too. But for every step, you'd have to build the text and look it up, which takes up to L steps. In the trie, it's one step.

**"What can you check before the search?"** Count the letters of the board. If a word needs more e's than the board has, it can't be there. Then don't insert it at all.

**"What if the words come one after the other, and you don't know them before?"** Then you can't build one trie for all of them. You have to search for each one separately.

### Similar problems

| Problem | What it shares |
| --- | --- |
| Word Search | the same walk, for only one word |
| Implement Trie | the trie with `insert` |
| Design Add and Search Words | walks down a trie and tries several ways |
| Number of Islands | a DFS over the cells of a board |

## Check yourself

```quiz
The board is [["n", "o"]]. Which words are on it?
- no, on and noon
+ no and on
- only no
> "noon" needs 4 cells. Going to the left is allowed, so "on" is there.
```

```quiz
When do we stop a direction in the solution with the trie?
+ When the node has no child with the letter of the cell
- When a word is found
- After 4 steps
> Then no word goes on with these letters.
```

```quiz
Why do we write the letter in again at the end of dfs?
- So the output shows the right board
+ Another way may need this cell
- The trie needs it
> The mark is only for the way that we're on right now.
```

```quiz
"sun" was found. Why do we delete it from its node?
+ So that it isn't added a second time
- Because "sunny" isn't allowed any more
- To save the board
> The node itself stays if it has children. So "sunny" can still be found.
```

```quiz
10,000 words begin with "ab". How often do we walk from one a to its neighbour b, for one start cell?
+ Once for this way, for all the words together
- 10,000 times
- 26 times
> They share the nodes a and b in the trie.
```
