/* ==========================================================================
   Chapter 16: Tries (Questions 347–354)
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[16] = {
  intro: {
    whatItIs: [
      "A **Trie** (pronounced *try*, also called a **Prefix Tree**) is a tree built specifically for storing and searching strings character by character. Instead of storing full words inside nodes, each edge (or child slot) represents a single character, and every word is simply a path from the `root` down to a node marked `isEndOfWord = true`.",
      "Each standard lowercase-letter node holds just two things: `TrieNode[] children = new TrieNode[26]` (one slot per letter `'a'`–`'z'`, where index `c - 'a'` points to the next node or `null`) and a `boolean isEndOfWord` flag that tells you whether a complete word ends right at that node (not just a prefix of a longer word). Words that share a prefix like `\"cat\"`, `\"car\"`, and `\"cart\"` literally share the same `c → a` nodes in memory.",
      "Because each step consumes one character and jumps directly into `children[c - 'a']` in `O(1)` time, checking whether a word or prefix of length `L` exists takes **`O(L)` time — completely independent of how many thousands or millions of words are stored in the dictionary**. A `HashSet` can check exact words in `O(L)` average time, but it cannot check prefixes without scanning every stored word or hashing every prefix slice.",
      "The exact same idea works on bits instead of letters! A **Bitwise Trie** gives each node just `TrieNode[] children = new TrieNode[2]` (slots for `0` and `1`) and inserts numbers from the **most significant bit (MSB)** down to the least significant bit (LSB). That turns pairwise XOR optimization into a greedy `O(31)`-step walk per number."
    ],
    clues: [
      "The problem asks for **prefix matching**, **autocomplete**, **dictionary lookup**, or **\"starts with\"** queries across many words.",
      "You need to match a word against **many** dictionary words at once (e.g., replacing words with shortest roots, or searching a board for thousands of words simultaneously).",
      "Queries include **wildcards** like `'.'` that force branching over possible next characters while sharing common prefixes.",
      "Multiple words share heavy prefixes, so brute force keeps re-checking the exact same starting characters over and over.",
      "The problem asks to **maximize or minimize XOR** over pairs of integers — a strong clue for a 2-branch **Bitwise Trie** walking bits from MSB to LSB."
    ],
    templateSummary:
      "A reusable Java Trie uses a tiny inner `TrieNode` with `children[26]` and `isEndOfWord`, plus a shared `findNode` helper so exact search and prefix search never duplicate traversal logic.",
    javaTemplate: `class Trie {
    private static class TrieNode {
        TrieNode[] children = new TrieNode[26];
        boolean isEndOfWord = false;
    }

    private final TrieNode root = new TrieNode();

    // Insert a lowercase word in O(L)
    public void insert(String word) {
        TrieNode curr = root;
        for (int i = 0; i < word.length(); i++) {
            int idx = word.charAt(i) - 'a';
            if (curr.children[idx] == null) {
                curr.children[idx] = new TrieNode();
            }
            curr = curr.children[idx];
        }
        curr.isEndOfWord = true;
    }

    // Exact match: path must exist AND end at a complete word
    public boolean search(String word) {
        TrieNode node = findNode(word);
        return node != null && node.isEndOfWord;
    }

    // Prefix match: path only needs to exist
    public boolean startsWith(String prefix) {
        return findNode(prefix) != null;
    }

    // Shared walk helper in O(L)
    private TrieNode findNode(String str) {
        TrieNode curr = root;
        for (int i = 0; i < str.length(); i++) {
            int idx = str.charAt(i) - 'a';
            if (curr.children[idx] == null) {
                return null;
            }
            curr = curr.children[idx];
        }
        return curr;
    }
}`,
    templateNotes: [
      "Keep `TrieNode` fields flexible for the problem at hand: add `prefixCount` for counting words with a prefix, `endCount` for duplicate words, `String word` for word-search problems, or `List<String> suggestions` for autocomplete.",
      "For non-lowercase alphabets or sparse keys (like character pairs), swap `TrieNode[26]` for `Map<Character, TrieNode>` (or `Map<Integer, TrieNode>`) to save memory.",
      "For a **Bitwise Trie**, shrink `children` to `new TrieNode[2]` and loop `for (int b = 30; b >= 0; b--)` using `int bit = (num >> b) & 1;` — always starting from the MSB so greedily picking `1 - bit` maximizes the resulting XOR.",
      "Remember the empty-string edge case: `root` represents the empty prefix `\"\"`, so `isEndOfWord` on `root` stays `false` unless `\"\"` is explicitly inserted."
    ]
  },

  questions: [
    /* ========================= QUESTION 347 ========================= */
    {
      number: 347,
      title: "Counting Words With a Given Prefix",
      difficulty: "Easy",
      statement:
        "You are given an array of strings `words` and a string `pref`. Return the number of strings in `words` that contain `pref` as a **prefix** (meaning the string starts with `pref` as a leading contiguous substring).",
      example:
        "Input:  words = [\"pay\", \"attention\", \"practice\", \"attend\"], pref = \"at\"\nOutput: 2\n\nExplanation: The 2 strings that contain \"at\" as a prefix are \"attention\" and \"attend\".",
      constraints: [
        "`1 <= words.length <= 100`",
        "`1 <= words[i].length, pref.length <= 100`",
        "`words[i]` and `pref` consist of lowercase English letters `'a'`–`'z'`."
      ],
      howToThink: [
        "**Notice what the problem asks for:** Count how many dictionary words begin with the exact string `pref`. You do not need to return the words themselves, only the count.",
        "**Spot the single-query vs. multi-query reality:** If you only receive one `pref` query, a simple loop checking `word.startsWith(pref)` is hard to beat in practice. But imagine the interviewer follows up: *\"Now I will give you 100,000 different `pref` queries against the same `words` array!\"*",
        "**Augment the Trie node:** Instead of walking the entire subtree under `pref` to count words, store an integer `prefixCount` on every `TrieNode`. Every time a word passes through a node during `insert`, increment `node.prefixCount++`.",
        "**Query in `O(P)` time:** To answer any prefix-count query `pref` of length `P`, walk down `pref` character by character. If any edge is `null`, return `0`; otherwise return `curr.prefixCount` directly."
      ],
      bruteForce: {
        approach:
          "Loop through every string `word` in `words`. If `word.length() >= pref.length()` and every character `0..pref.length()-1` matches (which Java's `word.startsWith(pref)` checks directly), increment `count`.",
        time: "O(N · P)",
        space: "O(1)",
        code: `class Solution {
    public int prefixCount(String[] words, String pref) {
        int count = 0;
        for (String word : words) {
            if (word.startsWith(pref)) {
                count++;
            }
        }
        return count;
    }
}`
      },
      optimal: {
        approach:
          "Build a Trie from `words` where each `TrieNode` maintains a `prefixCount` counter representing how many inserted words pass through that node. During `insert(word)`, create missing child nodes and increment `curr.prefixCount` at every character step. Then walk `pref` once and return the final node's `prefixCount` (or `0` if the path breaks early). Preprocessing takes `O(S)` where `S` is the total characters in `words`, and **each prefix query takes `O(P)`** regardless of `N`.",
        time: "O(S + P) — O(P) per query after preprocessing",
        space: "O(S)",
        code: `class Solution {
    private static class TrieNode {
        TrieNode[] children = new TrieNode[26];
        int prefixCount = 0;
    }

    public int prefixCount(String[] words, String pref) {
        TrieNode root = new TrieNode();

        for (String word : words) {
            insert(root, word);
        }

        return countWithPrefix(root, pref);
    }

    private void insert(TrieNode root, String word) {
        TrieNode curr = root;
        for (int i = 0; i < word.length(); i++) {
            int idx = word.charAt(i) - 'a';
            if (curr.children[idx] == null) {
                curr.children[idx] = new TrieNode();
            }
            curr = curr.children[idx];
            curr.prefixCount++;
        }
    }

    private int countWithPrefix(TrieNode root, String pref) {
        TrieNode curr = root;
        for (int i = 0; i < pref.length(); i++) {
            int idx = pref.charAt(i) - 'a';
            if (curr.children[idx] == null) {
                return 0;
            }
            curr = curr.children[idx];
        }
        return curr.prefixCount;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Storing `prefixCount` inside each Trie node removes the need to scan all `N` words (or traverse an entire Trie subtree) for every prefix query, dropping query time from `O(N · P)` down to `O(P)`.",
        alternatives: [
          "**Direct `startsWith` scan (`O(N · P)` per query):** Zero extra memory and super fast for a single query, but degrades badly when thousands of prefix queries arrive.",
          "**HashMap of all prefixes:** Precomputing `word.substring(0, k)` for every word and prefix works in `O(P)` per query too, but allocates and hashes many temporary substring objects instead of sharing character nodes.",
          "**Sorting + Binary Search:** Sorting `words` takes `O(N log N · L)`, then finding the lower and upper bounds for `pref` takes `O(P log N)` per query — good for static arrays, slower per query than a Trie."
        ],
        honestNote:
          "In a real interview for **this exact single-query signature**, always write or mention the `O(1)`-space `startsWith` scan first! Only build the `Trie` when you expect **repeated queries** against the same dictionary (or when practicing how `prefixCount` augments a Trie)."
      },
      dryRun: {
        setup: "Trace inserting `words = [\"pay\", \"attention\", \"practice\", \"attend\"]` and querying `pref = \"at\"`.",
        columns: ["Phase / Step", "Input", "Path updated / visited", "prefixCount values along path"],
        rows: [
          ["Insert 1", "\"pay\"", "p → a → y", "p:1, a:1, y:1"],
          ["Insert 2", "\"attention\"", "a → t → t → ... → n", "a:1, t:1, t:1, ..., n:1"],
          ["Insert 3", "\"practice\"", "p → r → a → ... → e", "p:2, r:1, a:1, ..., e:1"],
          ["Insert 4", "\"attend\"", "a → t → t → e → n → d", "a:2, t:2, t:2, e:2, n:2, d:1"],
          ["Query", "\"at\"", "root → a → t", "Stops at node `t` with `prefixCount = 2`"]
        ],
        result: "Returns `2` (for `\"attention\"` and `\"attend\"`)."
      },
      edgeCases: [
        "No word starts with `pref` (e.g., `pref = \"zz\"`) → walk hits `null` on the first character and returns `0`.",
        "Duplicate words in `words` (e.g., `[\"at\", \"at\"]`, `pref = \"at\"`) → `prefixCount` is incremented once per insertion, so it properly returns `2`.",
        "`pref` is longer than every word in `words` → walk falls off the bottom (`null`) and returns `0`.",
        "A word equals `pref` exactly (`word = \"at\"`, `pref = \"at\"`) → a string is a prefix of itself, so `prefixCount` counts it."
      ],
      commonMistake:
        "Incrementing `prefixCount` only at the **end** of each word instead of at **every node** along the insertion path — if you only increment at the end, `countWithPrefix(\"at\")` misses longer words like `\"attention\"` and `\"attend\"`."
    },

    /* ========================= QUESTION 348 ========================= */
    {
      number: 348,
      title: "Count Prefix and Suffix Pairs I",
      difficulty: "Easy",
      statement:
        "You are given a 0-indexed string array `words`. Define a helper check `isPrefixAndSuffix(str1, str2)` that returns `true` if `str1` is **both** a prefix and a suffix of `str2`, and `false` otherwise. Return the number of index pairs `(i, j)` such that `i < j` and `isPrefixAndSuffix(words[i], words[j])` is `true`.",
      example:
        "Input:  words = [\"a\", \"aba\", \"ababa\", \"a\"]\nOutput: 4\n\nExplanation: The valid pairs (i, j) are:\n- (0, 1): \"a\" and \"aba\"\n- (0, 2): \"a\" and \"ababa\"\n- (1, 2): \"aba\" and \"ababa\"\n- (0, 3): \"a\" and \"a\"",
      constraints: [
        "`1 <= words.length <= 50`",
        "`1 <= words[i].length <= 10`",
        "`words[i]` consists only of lowercase English letters `'a'`–`'z'`."
      ],
      howToThink: [
        "**Match front and back at the same time:** For a string `p` of length `L` to be both a prefix and a suffix of `s` of length `M` (`M >= L`), two conditions must hold simultaneously for every `k` from `0` to `L - 1`: `p[k] == s[k]` (prefix) AND `p[L - 1 - k] == s[M - 1 - k]` (suffix).",
        "**Turn each string into a sequence of character pairs:** Pair up the `k`-th character from the front with the `k`-th character from the back: `(s[0], s[M-1]), (s[1], s[M-2]), ..., (s[M-1], s[0])`.",
        "**Spot the Trie magic:** `p` is both a prefix and suffix of `s` **if and only if** `p`'s pair sequence is a **prefix** of `s`'s pair sequence!",
        "**Respect `i < j` while scanning left to right:** When processing `words[j]`, walk its pair sequence through the Trie of earlier words (`i < j`). At **every** node visited along the path, add `curr.endCount` to our answer (those are shorter/equal earlier words whose entire pair sequence ended there). Only *after* the loop finishes do we increment `curr.endCount++` for `words[j]` itself."
      ],
      bruteForce: {
        approach:
          "Check every pair `(i, j)` with `0 <= i < j < words.length` using `words[j].startsWith(words[i]) && words[j].endsWith(words[i])`. Increment `count` whenever both return `true`.",
        time: "O(N² · L)",
        space: "O(1)",
        code: `class Solution {
    public int countPrefixSuffixPairs(String[] words) {
        int count = 0;
        for (int i = 0; i < words.length; i++) {
            for (int j = i + 1; j < words.length; j++) {
                String p = words[i];
                String s = words[j];
                if (s.startsWith(p) && s.endsWith(p)) {
                    count++;
                }
            }
        }
        return count;
    }
}`
      },
      optimal: {
        approach:
          "Use a **Pair Trie** where each edge represents a pair `(frontChar, backChar)` encoded cleanly as a single integer key `(front - 'a') * 26 + (back - 'a')` inside a `HashMap<Integer, TrieNode>`. Process `words` from left to right. For each word `w` of length `len`, walk `k = 0 .. len - 1`, compute `key` from `w.charAt(k)` and `w.charAt(len - 1 - k)`, step into (or create) `curr.children.get(key)`, and add `curr.endCount` to `totalPairs`. After the loop, increment `curr.endCount++` so later words can match `w`.",
        time: "O(S) where S is total characters in words",
        space: "O(S)",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    private static class TrieNode {
        Map<Integer, TrieNode> children = new HashMap<>();
        int endCount = 0;
    }

    public int countPrefixSuffixPairs(String[] words) {
        TrieNode root = new TrieNode();
        int totalPairs = 0;

        for (String w : words) {
            TrieNode curr = root;
            int len = w.length();

            for (int k = 0; k < len; k++) {
                int front = w.charAt(k) - 'a';
                int back = w.charAt(len - 1 - k) - 'a';
                int pairKey = front * 26 + back;

                curr = curr.children.computeIfAbsent(pairKey, x -> new TrieNode());
                // Every earlier word ending at this exact pair-prefix matches w
                totalPairs += curr.endCount;
            }
            // Mark w after walking so it only pairs with future words (j > i)
            curr.endCount++;
        }

        return totalPairs;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Encoding `(prefixChar, suffixChar)` pairs into one Trie eliminates the `O(N²)` pairwise loop — each character of each word is visited exactly once.",
        alternatives: [
          "**Brute force double loop (`O(N² · L)`):** Completely passes Part I (`N <= 50`), but immediately times out on the scaled-up follow-up (`N <= 10^5`).",
          "**Two separate Tries (prefix Trie + suffix Trie):** Harder to intersect efficiently — finding words that appear in *both* matched sets can still degrade to `O(N²)`.",
          "**HashMap of all valid prefix-suffix substrings of `w`:** Works in `O(S · L)` time (comparing slices with `substring`), whereas the Pair Trie achieves linear `O(S)` without creating substring objects."
        ],
        honestNote:
          "For Part I (`words.length <= 50`), the brute force double loop is short, readable, and totally fine. Mentioning the **Pair Trie** shows senior-level pattern flexibility because the exact same code passes the much stricter Part II constraints without changing a single line!"
      },
      dryRun: {
        setup: "Trace `words = [\"a\", \"aba\", \"ababa\", \"a\"]` with `totalPairs = 0`.",
        columns: ["j", "w", "Pair sequence `(front, back)`", "Matched `endCount` along walk", "totalPairs", "Updated `endCount` at end"],
        rows: [
          ["0", "\"a\"", "`(a,a)`", "0", "0", "`(a,a)` → 1"],
          ["1", "\"aba\"", "`(a,a), (b,b), (a,a)`", "1 + 0 + 0 = 1", "1", "`(a,a)-(b,b)-(a,a)` → 1"],
          ["2", "\"ababa\"", "`(a,a), (b,b), (a,a), (b,b), (a,a)`", "1 + 0 + 1 + 0 + 0 = 2", "3", "depth-5 node → 1"],
          ["3", "\"a\"", "`(a,a)`", "1", "4", "`(a,a)` → 2"]
        ],
        result: "Returns `4`."
      },
      edgeCases: [
        "All identical words `[\"a\", \"a\", \"a\"]` → counts `0 + 1 + 2 = 3` pairs (never pairs a word with itself).",
        "Prefix matches but suffix does not (`[\"ab\", \"abc\"]`) → pair `(a,b)` differs from `(a,c)`, so `0` pairs.",
        "Order matters (`[\"aba\", \"a\"]`) → `\"aba\"` is inserted first; when `\"a\"` arrives, `\"aba\"`'s `endCount` is at depth 3 (never reached), so returns `0`.",
        "Overlapping prefix and suffix (`[\"pa\", \"papa\"]`) → pairs `(p,a), (a,p)` match the first 2 pairs of `\"papa\"`, counting `1`."
      ],
      commonMistake:
        "Allocating `new TrieNode[26 * 26]` (`676` pointers!) in every single node instead of using a `HashMap<Integer, TrieNode>` — with `676` slots per node, memory explodes quickly on long inputs even when most nodes have only 1 or 2 children."
    },

    /* ========================= QUESTION 349 ========================= */
    {
      number: 349,
      title: "Implement Trie (Prefix Tree)",
      difficulty: "Medium",
      statement:
        "Implement the `Trie` class with three operations:\n- `Trie()` initializes the empty Trie object.\n- `void insert(String word)` inserts the string `word` into the Trie.\n- `boolean search(String word)` returns `true` if `word` is in the Trie (i.e., was previously inserted), and `false` otherwise.\n- `boolean startsWith(String prefix)` returns `true` if there is any previously inserted string that has `prefix` as a prefix, and `false` otherwise.",
      example:
        "Input:\n[\"Trie\", \"insert\", \"search\", \"search\", \"startsWith\", \"insert\", \"search\"]\n[[], [\"apple\"], [\"apple\"], [\"app\"], [\"app\"], [\"app\"], [\"app\"]]\n\nOutput:\n[null, null, true, false, true, null, true]\n\nExplanation:\n- After inserting \"apple\", search(\"apple\") is true, search(\"app\") is false, startsWith(\"app\") is true.\n- After inserting \"app\", search(\"app\") becomes true.",
      constraints: [
        "`1 <= word.length, prefix.length <= 2000`",
        "`word` and `prefix` consist only of lowercase English letters `'a'`–`'z'`.",
        "At most `3 * 10^4` calls **in total** will be made to `insert`, `search`, and `startsWith`."
      ],
      howToThink: [
        "**Clarify the difference between `search` and `startsWith`:** After inserting `\"apple\"`, the path `a → p → p` exists in the tree. `startsWith(\"app\")` must return `true` because the path exists, while `search(\"app\")` must return `false` until `\"app\"` is explicitly inserted.",
        "**Model one node cleanly:** Each `TrieNode` only needs `TrieNode[] children = new TrieNode[26]` (indexed by `ch - 'a'`) and `boolean isEndOfWord`. Note that the node itself does not even store its character — its position in its parent's `children` array *is* the character.",
        "**Share the traversal helper:** Both `search` and `startsWith` walk characters down from `root`. Extract `findNode(String s)` so you write the walk once and keep the public methods crystal clear.",
        "**Check edge behavior:** `insert` must never reset an existing `isEndOfWord = true` back to `false` when a longer word passes through an earlier shorter word (e.g., inserting `\"app\"` then `\"apple\"`)."
      ],
      bruteForce: {
        approach:
          "Store inserted strings in an `ArrayList<String>` (or `HashSet<String>` for faster exact search). `search` checks exact membership, and `startsWith` loops through every stored word calling `word.startsWith(prefix)`.",
        time: "insert O(1), search O(N · L) or O(L) with HashSet, startsWith O(N · L)",
        space: "O(S) where S is total characters inserted",
        code: `import java.util.HashSet;
import java.util.Set;

class Trie {
    private final Set<String> words = new HashSet<>();

    public Trie() {}

    public void insert(String word) {
        words.add(word);
    }

    public boolean search(String word) {
        return words.contains(word);
    }

    public boolean startsWith(String prefix) {
        for (String word : words) {
            if (word.startsWith(prefix)) {
                return true;
            }
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Maintain a fixed `root = new TrieNode()`. For `insert`, walk each character `c`, creating `curr.children[c - 'a']` if it is `null`, advance `curr`, and mark `curr.isEndOfWord = true` at the end. For `startsWith`, call `findNode(prefix) != null`. For `search`, call `findNode(word)` and check both `node != null && node.isEndOfWord`.",
        time: "O(L) for insert, search, and startsWith",
        space: "O(T · 26) worst case, where T is the number of Trie nodes created (≤ total characters inserted)",
        code: `class Trie {
    private static class TrieNode {
        TrieNode[] children = new TrieNode[26];
        boolean isEndOfWord = false;
    }

    private final TrieNode root;

    public Trie() {
        root = new TrieNode();
    }

    public void insert(String word) {
        TrieNode curr = root;
        for (int i = 0; i < word.length(); i++) {
            int idx = word.charAt(i) - 'a';
            if (curr.children[idx] == null) {
                curr.children[idx] = new TrieNode();
            }
            curr = curr.children[idx];
        }
        curr.isEndOfWord = true;
    }

    public boolean search(String word) {
        TrieNode node = findNode(word);
        return node != null && node.isEndOfWord;
    }

    public boolean startsWith(String prefix) {
        return findNode(prefix) != null;
    }

    private TrieNode findNode(String str) {
        TrieNode curr = root;
        for (int i = 0; i < str.length(); i++) {
            int idx = str.charAt(i) - 'a';
            if (curr.children[idx] == null) {
                return null;
            }
            curr = curr.children[idx];
        }
        return curr;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The Trie eliminates the `O(N · L)` full-dictionary scan required by `startsWith`, giving deterministic `O(L)` time for all three operations with zero hash collisions.",
        alternatives: [
          "**`HashSet` of words:** Great for `search`, terrible for `startsWith` because hash sets scramble prefix ordering and must scan every word.",
          "**Two `HashSet`s (words + all prefixes):** Achieves `O(L)` average for both `search` and `startsWith`, but wastes time slicing/hashing `word.substring(0, k)` for every length `k` and still cannot easily support wildcards or sorted autocomplete.",
          "**Sorted array / binary search:** Expensive to maintain dynamically when `insert` and `startsWith` calls are interleaved."
        ],
        honestNote:
          "If the alphabet were full Unicode instead of `'a'`–`'z'`, you should tell the interviewer you would replace `TrieNode[26]` with `Map<Character, TrieNode>` to avoid allocating giant sparse arrays at every node."
      },
      dryRun: {
        setup: "Trace the example sequence starting with an empty `root`.",
        columns: ["Op", "Arg", "Nodes visited / created", "`isEndOfWord` at stop", "Return"],
        rows: [
          ["insert", "\"apple\"", "Create a → p → p → l → e", "Set `e.isEndOfWord = true`", "—"],
          ["search", "\"apple\"", "Walk a → p → p → l → e", "`true`", "`true`"],
          ["search", "\"app\"", "Walk a → p → p", "`false` (second `p`)", "`false`"],
          ["startsWith", "\"app\"", "Walk a → p → p (node != null)", "not checked", "`true`"],
          ["insert", "\"app\"", "Walk existing a → p → p", "Set second `p.isEndOfWord = true`", "—"],
          ["search", "\"app\"", "Walk a → p → p", "`true`", "`true`"]
        ],
        result: "Output matches `[null, null, true, false, true, null, true]`."
      },
      edgeCases: [
        "Inserting a shorter word **after** a longer word (`\"apple\"`, then `\"app\"`) → must NOT overwrite `p.children['l' - 'a']`, only flip `isEndOfWord = true`.",
        "Inserting the same word twice → idempotent; no duplicate nodes created and `isEndOfWord` stays `true`.",
        "Searching for a longer string sharing a prefix (`insert(\"app\")`, `search(\"apple\")`) → `findNode` returns `null` at `'l'`, returning `false`.",
        "Single-character words (`\"a\"`) → `root.children[0]` has `isEndOfWord = true`."
      ],
      commonMistake:
        "Forgetting to check `node != null` before reading `node.isEndOfWord` in `search`, causing a `NullPointerException` whenever a queried word diverges from the Trie."
    },

    /* ========================= QUESTION 350 ========================= */
    {
      number: 350,
      title: "Design Add and Search Words Data Structure",
      difficulty: "Medium",
      statement:
        "Design a data structure that supports adding new lowercase words and checking if a string matches any previously added word:\n- `WordDictionary()` initializes the object.\n- `void addWord(String word)` adds `word` to the data structure.\n- `boolean search(String word)` returns `true` if there is any stored string that matches `word`, where `'.'` can match **any single lowercase letter**.",
      example:
        "Input:\n[\"WordDictionary\", \"addWord\", \"addWord\", \"addWord\", \"search\", \"search\", \"search\", \"search\"]\n[[], [\"bad\"], [\"dad\"], [\"mad\"], [\"pad\"], [\"bad\"], [\".ad\"], [\"b..\"]]\n\nOutput:\n[null, null, null, null, false, true, true, true]",
      constraints: [
        "`1 <= word.length <= 25`",
        "`word` in `addWord` consists of lowercase English letters `'a'`–`'z'`.",
        "`word` in `search` consists of `'.'` or lowercase English letters `'a'`–`'z'`.",
        "There will be at most `2` dots in `word` for `search` queries.",
        "At most `10^4` calls will be made to `addWord` and `search`."
      ],
      howToThink: [
        "**Start with the standard Trie:** `addWord` is identical to `Trie.insert`. For a query with zero dots, `search` is identical to `Trie.search`.",
        "**Handle the wildcard `'.'`:** When you are at index `i` and `word.charAt(i) == '.'`, you do not know which child letter to follow — so you **try every non-null child** out of the 26 slots and recurse on `i + 1`!",
        "**Return early on the first match:** As soon as *any* child branch returns `true`, immediately stop checking the remaining letters and return `true`.",
        "**Check the base case carefully:** When `i == word.length()`, you reached the end of the pattern. Return `node.isEndOfWord` (not blindly `true`), otherwise `search(\"ba.\")` would wrongly match `\"badd\"`."
      ],
      bruteForce: {
        approach:
          "Store words in a `List<String>` (optionally bucketed by word length in a `Map<Integer, List<String>>`). On `search(pattern)`, loop through every stored word of the same length and compare character by character, skipping positions where `pattern.charAt(i) == '.'`.",
        time: "addWord O(1), search O(N · L)",
        space: "O(S)",
        code: `import java.util.ArrayList;
import java.util.List;

class WordDictionary {
    private final List<String> words = new ArrayList<>();

    public WordDictionary() {}

    public void addWord(String word) {
        words.add(word);
    }

    public boolean search(String word) {
        for (String candidate : words) {
            if (matches(candidate, word)) {
                return true;
            }
        }
        return false;
    }

    private boolean matches(String candidate, String pattern) {
        if (candidate.length() != pattern.length()) return false;
        for (int i = 0; i < pattern.length(); i++) {
            char p = pattern.charAt(i);
            if (p != '.' && p != candidate.charAt(i)) {
                return false;
            }
        }
        return true;
    }
}`
      },
      optimal: {
        approach:
          "Store all added words in a standard `Trie`. Implement `search(word)` with a recursive helper `dfs(word, index, node)`: if `index == word.length()`, return `node.isEndOfWord`. If the current character is a normal letter, follow that single child (returning `false` if `null`). If it is `'.'`, loop through all 26 children of `node` and return `true` if any non-null child leads to a match for `index + 1`.",
        time: "addWord O(L), search O(L) without dots / O(26^D · L) worst case with D dots (bounded by total Trie nodes)",
        space: "O(T · 26) for the Trie + O(L) recursion stack",
        code: `class WordDictionary {
    private static class TrieNode {
        TrieNode[] children = new TrieNode[26];
        boolean isEndOfWord = false;
    }

    private final TrieNode root;

    public WordDictionary() {
        root = new TrieNode();
    }

    public void addWord(String word) {
        TrieNode curr = root;
        for (int i = 0; i < word.length(); i++) {
            int idx = word.charAt(i) - 'a';
            if (curr.children[idx] == null) {
                curr.children[idx] = new TrieNode();
            }
            curr = curr.children[idx];
        }
        curr.isEndOfWord = true;
    }

    public boolean search(String word) {
        return dfs(word, 0, root);
    }

    private boolean dfs(String word, int index, TrieNode node) {
        if (index == word.length()) {
            return node.isEndOfWord;
        }

        char ch = word.charAt(index);
        if (ch == '.') {
            for (TrieNode child : node.children) {
                if (child != null && dfs(word, index + 1, child)) {
                    return true;
                }
            }
            return false;
        }

        TrieNode next = node.children[ch - 'a'];
        if (next == null) {
            return false;
        }
        return dfs(word, index + 1, next);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sharing prefixes in a Trie removes redundant character checks across thousands of words and lets fixed letters narrow the search space in `O(1)` while dots only branch across children that actually exist.",
        alternatives: [
          "**List of words (`O(N · L)` search):** Slow when thousands of words exist and patterns fail late in the string.",
          "**HashSet of pre-expanded wildcard patterns:** With up to 2 dots per word of length 25, inserting one word would have to generate `1 + 25 + 300 = 326` wildcard keys — huge memory waste.",
          "**`Map<Integer, List<String>>` bucketed by length:** Better than a single list, and genuinely competitive when queries are mostly `\"...\"` all-dots, but still degrades linearly with the number of words of that length."
        ],
        honestNote:
          "Notice the constraint: at most `2` dots per `search`. That bounds the branching factor to at most `26² = 676` paths even in the absolute worst case — and in real dictionaries most child slots are `null` so pruning is massive."
      },
      dryRun: {
        setup: "Trie already contains `\"bad\"`, `\"dad\"`, `\"mad\"`. Trace `search(\".ad\")`.",
        columns: ["Step", "Call", "Character", "Action", "Result"],
        rows: [
          ["1", "`dfs(\".ad\", 0, root)`", "`'.'`", "Check `children[0..25]`; first non-null is `'b'`", "Branch to `'b'`"],
          ["2", "`dfs(\".ad\", 1, node 'b')`", "`'a'`", "Follow `children['a' - 'a']` (exists)", "Recurse to `'a'`"],
          ["3", "`dfs(\".ad\", 2, node 'a')`", "`'d'`", "Follow `children['d' - 'a']` (exists)", "Recurse to `'d'`"],
          ["4", "`dfs(\".ad\", 3, node 'd')`", "end", "Return `node.isEndOfWord`", "`true`! Propagates up immediately"]
        ],
        result: "Returns `true` on the very first matching child `'b'` without even exploring `'d'` or `'m'`."
      },
      edgeCases: [
        "Pattern is all dots `\"...\"` with only `\"a\"` and `\"ab\"` inserted → depth 3 reaches `null` on all branches and returns `false`.",
        "Shorter wildcard match (`addWord(\"bad\")`, `search(\"..\")`) → stops at index 2 where `isEndOfWord` is `false`, returns `false`.",
        "Dot at the very last character (`addWord(\"bad\")`, `search(\"ba.\")`) → checks all children of `'a'`, finds `'d'` with `isEndOfWord == true`, returns `true`.",
        "Searching on an empty `WordDictionary` with `search(\".\")` → all 26 children of `root` are `null`, returns `false`."
      ],
      commonMistake:
        "Returning `dfs(word, index + 1, child)` directly inside the `for (TrieNode child : node.children)` loop instead of `if (dfs(...)) return true;` — that exits on the *first* non-null child even if it returned `false`, missing valid matches like `\"dad\"` or `\"mad\"`!"
    },

    /* ========================= QUESTION 351 ========================= */
    {
      number: 351,
      title: "Replace Words",
      difficulty: "Medium",
      statement:
        "You are given a `dictionary` consisting of many root strings and a `sentence` consisting of words separated by single spaces. Replace all **derivatives** in `sentence` with the root that forms them (meaning the root is a prefix of the derivative). If a word can be replaced by **more than one** root, replace it with the root that has the **shortest** length. Return the updated sentence.",
      example:
        "Input:  dictionary = [\"cat\", \"bat\", \"rat\"], sentence = \"the cattle was rattled by the battery\"\nOutput: \"the cat was rat by the bat\"\n\nExplanation:\n- \"cattle\" → \"cat\"\n- \"rattled\" → \"rat\"\n- \"battery\" → \"bat\"\nAll other words have no matching root and stay unchanged.",
      constraints: [
        "`1 <= dictionary.length <= 1000`",
        "`1 <= dictionary[i].length <= 100`",
        "`dictionary[i]` consists only of lowercase English letters `'a'`–`'z'`.",
        "`1 <= sentence.length <= 10^6`",
        "`sentence` contains lowercase letters and single spaces (no leading/trailing spaces)."
      ],
      howToThink: [
        "**Read the tie-breaker carefully:** If `dictionary` has both `\"cat\"` and `\"catt\"`, the word `\"cattle\"` MUST become `\"cat\"` — the **shortest** matching prefix.",
        "**See why a Trie gives the shortest root automatically:** When you walk a word down a Trie character by character from left to right, the **very first** node where `curr.isEndOfWord == true` is guaranteed to be the shortest matching root! You stop right there and return `word.substring(0, i + 1)`.",
        "**Handle misses cleanly:** If at any character `curr.children[idx] == null`, no dictionary root is a prefix of `word`, so just keep `word` as-is.",
        "**Keep memory/string work minimal:** Use a single `StringBuilder` to stitch the replaced words back together with spaces, instead of concatenating strings with `+` inside a loop."
      ],
      bruteForce: {
        approach:
          "Put all dictionary roots in a `HashSet<String>`. Split `sentence` by spaces. For each word, try prefixes of length `1, 2, ..., word.length()` using `word.substring(0, len)` and return the first prefix present in the set; if none match, keep the original word.",
        time: "O(R + S · W) where R = total root chars, S = sentence length, W = average word length (creating & hashing every prefix slice costs O(W²) per word)",
        space: "O(R + S)",
        code: `import java.util.HashSet;
import java.util.List;
import java.util.Set;

class Solution {
    public String replaceWords(List<String> dictionary, String sentence) {
        Set<String> roots = new HashSet<>(dictionary);
        String[] words = sentence.split(" ");
        StringBuilder result = new StringBuilder();

        for (int i = 0; i < words.length; i++) {
            if (i > 0) result.append(' ');
            String word = words[i];
            String replacement = word;
            for (int len = 1; len <= word.length(); len++) {
                String prefix = word.substring(0, len);
                if (roots.contains(prefix)) {
                    replacement = prefix;
                    break;
                }
            }
            result.append(replacement);
        }

        return result.toString();
    }
}`
      },
      optimal: {
        approach:
          "Insert every root from `dictionary` into a `Trie`. Then split `sentence` into words and pass each word to `findShortestRoot(root, word)`. Walk down the Trie one character at a time: if the edge is `null`, return the full `word`; if `curr.isEndOfWord` is `true`, return `word.substring(0, i + 1)` immediately. Join the results with a `StringBuilder`.",
        time: "O(R + S) where R is total characters in dictionary and S is length of sentence",
        space: "O(R + S)",
        code: `import java.util.List;

class Solution {
    private static class TrieNode {
        TrieNode[] children = new TrieNode[26];
        boolean isEndOfWord = false;
    }

    public String replaceWords(List<String> dictionary, String sentence) {
        TrieNode root = new TrieNode();
        for (String dictRoot : dictionary) {
            insert(root, dictRoot);
        }

        String[] words = sentence.split(" ");
        StringBuilder result = new StringBuilder();

        for (int i = 0; i < words.length; i++) {
            if (i > 0) {
                result.append(' ');
            }
            result.append(findShortestRoot(root, words[i]));
        }

        return result.toString();
    }

    private void insert(TrieNode root, String word) {
        TrieNode curr = root;
        for (int i = 0; i < word.length(); i++) {
            int idx = word.charAt(i) - 'a';
            if (curr.children[idx] == null) {
                curr.children[idx] = new TrieNode();
            }
            curr = curr.children[idx];
        }
        curr.isEndOfWord = true;
    }

    private String findShortestRoot(TrieNode root, String word) {
        TrieNode curr = root;
        for (int i = 0; i < word.length(); i++) {
            int idx = word.charAt(i) - 'a';
            if (curr.children[idx] == null) {
                return word; // No root is a prefix
            }
            curr = curr.children[idx];
            if (curr.isEndOfWord) {
                return word.substring(0, i + 1); // Shortest root found first!
            }
        }
        return word;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The Trie inspects each character of `sentence` at most once and stops immediately at the first `isEndOfWord` node, removing repeated `substring` allocations and repeated hashing of every prefix.",
        alternatives: [
          "**`HashSet` prefix-slicing loop:** Simple to write, but allocates and hashes `O(W²)` characters per word — noticeably slower on very long words (`sentence.length <= 10^6`).",
          "**Looping through every root with `word.startsWith(root)`:** Takes `O(D · S)` time (`1000 * 10^6` in the worst case), which easily times out.",
          "**Sorting dictionary roots by length first:** Still requires scanning roots per word unless combined with a Trie."
        ],
        honestNote:
          "When inserting into the Trie, you can even stop early if you encounter an existing node with `isEndOfWord == true` (since a shorter root already covers anything longer below it), saving a few extra Trie nodes."
      },
      dryRun: {
        setup: "Trie contains `\"a\"`, `\"aa\"`, `\"aaa\"`, `\"b\"`. Trace `sentence = \"aadsfasf absbs bbab cadsfafs\"`.",
        columns: ["Word", "Walk in Trie", "First stop condition", "Replaced with"],
        rows: [
          ["\"aadsfasf\"", "root → `'a'`", "`isEndOfWord == true` at index 0", "\"a\""],
          ["\"absbs\"", "root → `'a'`", "`isEndOfWord == true` at index 0", "\"a\""],
          ["\"bbab\"", "root → `'b'`", "`isEndOfWord == true` at index 0", "\"b\""],
          ["\"cadsfafs\"", "root → `'c'` (`null`)", "Missing child edge", "\"cadsfafs\""]
        ],
        result: "Output: `\"a a b cadsfafs\"`."
      },
      edgeCases: [
        "Nested roots in `dictionary` (`[\"cat\", \"cattle\"]`, word `\"cattles\"`) → stops at `'t'` (index 2) and returns `\"cat\"`.",
        "Word is strictly shorter than a dictionary root (`[\"cattle\"]`, word `\"cat\"`) → loop finishes without hitting `isEndOfWord`, returns `\"cat\"`.",
        "Word matches a dictionary root exactly (`[\"bat\"]`, word `\"bat\"`) → hits `isEndOfWord` at last char and returns `\"bat\"`.",
        "Single-word sentence with no spaces → `i > 0` prevents any leading space."
      ],
      commonMistake:
        "Checking `if (curr.isEndOfWord)` at the **end** of the loop (or keeping track of the *last* match instead of returning on the *first* match) — that replaces `\"aadsfasf\"` with `\"aa\"` instead of the shortest root `\"a\"`."
    },

    /* ========================= QUESTION 352 ========================= */
    {
      number: 352,
      title: "Search Suggestions System",
      difficulty: "Medium",
      statement:
        "You are given an array of **unique** strings `products` and a string `searchWord`. Design a system that suggests **at most three** product names from `products` after each character of `searchWord` is typed. Suggested products must have a common prefix with `searchWord`. If more than three products match a prefix, return the **three lexicographically smallest** products. Return a list of lists of suggested products after each character is typed.",
      example:
        "Input:  products = [\"mobile\", \"mouse\", \"moneypot\", \"monitor\", \"mousepad\"], searchWord = \"mouse\"\nOutput:\n[\n  [\"mobile\", \"moneypot\", \"monitor\"],\n  [\"mobile\", \"moneypot\", \"monitor\"],\n  [\"mouse\", \"mousepad\"],\n  [\"mouse\", \"mousepad\"],\n  [\"mouse\", \"mousepad\"]\n]",
      constraints: [
        "`1 <= products.length <= 1000`",
        "`1 <= products[i].length <= 3000`",
        "`1 <= sum(products[i].length) <= 2 * 10^4`",
        "All strings in `products` are unique and consist of lowercase English letters `'a'`–`'z'`.",
        "`1 <= searchWord.length <= 1000`, consisting of lowercase English letters `'a'`–`'z'`."
      ],
      howToThink: [
        "**Sort once up front:** If you sort `products` lexicographically before inserting them into the Trie, you will visit matching products in strict alphabetical order automatically!",
        "**Cache up to 3 suggestions inside each Trie node:** Give every `TrieNode` a `List<String> suggestions`. While inserting a sorted product, visit each node along its path — if `curr.suggestions.size() < 3`, add `product` to it. Once a node has 3 suggestions, no later product can beat them lexicographically!",
        "**Query becomes a single linear walk:** Walk `searchWord` from index `0` to `searchWord.length() - 1`. At each step, move `curr = curr.children[idx]` and append `curr.suggestions`.",
        "**Don't forget unmatched trailing prefixes:** Once `curr` becomes `null` (no product matches the current prefix), *every* longer prefix also has zero matches — so keep appending an empty `new ArrayList<>()` for every remaining character of `searchWord`."
      ],
      bruteForce: {
        approach:
          "Sort `products` lexicographically. Then for each prefix length `len = 1 .. searchWord.length()`, build `prefix = searchWord.substring(0, len)`, scan all `products` in sorted order, and collect up to the first 3 that satisfy `product.startsWith(prefix)`.",
        time: "O(N log N · L + M · N · L) where M = searchWord.length()",
        space: "O(M)",
        code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    public List<List<String>> suggestedProducts(String[] products, String searchWord) {
        Arrays.sort(products);
        List<List<String>> result = new ArrayList<>();

        for (int len = 1; len <= searchWord.length(); len++) {
            String prefix = searchWord.substring(0, len);
            List<String> matches = new ArrayList<>();
            for (String product : products) {
                if (product.startsWith(prefix)) {
                    matches.add(product);
                    if (matches.size() == 3) {
                        break;
                    }
                }
            }
            result.add(matches);
        }

        return result;
    }
}`
      },
      optimal: {
        approach:
          "Sort `products` once so strings enter the Trie in lexicographical order. Each `TrieNode` holds `children[26]` and `List<String> suggestions` capped at size 3. During insertion of each `product`, append `product` to `curr.suggestions` whenever `curr.suggestions.size() < 3`. Finally, walk `searchWord` once: while `curr != null`, advance to the child for the current character; if `curr == null`, append an empty list, otherwise append `curr.suggestions`.",
        time: "O(S log N + M) where S is total characters in products, M is searchWord.length() (note: storing up to 3 string references per node is O(1) per character step)",
        space: "O(S) for the Trie (storing references to strings, not copies) + O(M) output list",
        code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    private static class TrieNode {
        TrieNode[] children = new TrieNode[26];
        List<String> suggestions = new ArrayList<>();
    }

    public List<List<String>> suggestedProducts(String[] products, String searchWord) {
        Arrays.sort(products);
        TrieNode root = new TrieNode();

        for (String product : products) {
            TrieNode curr = root;
            for (int i = 0; i < product.length(); i++) {
                int idx = product.charAt(i) - 'a';
                if (curr.children[idx] == null) {
                    curr.children[idx] = new TrieNode();
                }
                curr = curr.children[idx];
                if (curr.suggestions.size() < 3) {
                    curr.suggestions.add(product);
                }
            }
        }

        List<List<String>> result = new ArrayList<>();
        TrieNode curr = root;
        for (int i = 0; i < searchWord.length(); i++) {
            if (curr != null) {
                curr = curr.children[searchWord.charAt(i) - 'a'];
            }
            if (curr == null) {
                result.add(new ArrayList<>());
            } else {
                result.add(curr.suggestions);
            }
        }

        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Pre-storing the top 3 sorted product references at each Trie node eliminates both re-scanning the entire product list on every keystroke and doing a DFS subtree walk at query time — answering all `M` prefixes in a single `O(M)` pass.",
        alternatives: [
          "**Brute force scan per prefix (`O(M · N · L)`):** Re-scans sorted `products` on every keystroke; wastes work when `searchWord` is long.",
          "**Trie + DFS at query time:** Avoids caching lists in nodes, but walks every child subtree repeatedly on early prefixes like `\"m\"` or `\"a\"`.",
          "**Sort + Two Pointers / Binary Search:** Maintain a shrinking window `[left, right]` or lower-bound search on sorted `products`."
        ],
        honestNote:
          "**Sort + Binary Search (or Two Pointers)** is an awesome interview alternative here: after sorting `products`, narrowing `[left, right]` as each character of `searchWord` arrives runs in `O(N log N · L + M)` time and uses `O(1)` extra index space (no Trie needed at all!). The Trie version shines when products are queried by *many* different users typing different `searchWord`s."
      },
      dryRun: {
        setup: "After sorting: `[\"mobile\", \"moneypot\", \"monitor\", \"mouse\", \"mousepad\"]`. Trace typing `searchWord = \"mouse\"`.",
        columns: ["Char", "Prefix", "Node path", "Stored `suggestions` (max 3)"],
        rows: [
          ["`'m'`", "\"m\"", "m", "[\"mobile\", \"moneypot\", \"monitor\"]"],
          ["`'o'`", "\"mo\"", "m → o", "[\"mobile\", \"moneypot\", \"monitor\"]"],
          ["`'u'`", "\"mou\"", "m → o → u", "[\"mouse\", \"mousepad\"]"],
          ["`'s'`", "\"mous\"", "m → o → u → s", "[\"mouse\", \"mousepad\"]"],
          ["`'e'`", "\"mouse\"", "m → o → u → s → e", "[\"mouse\", \"mousepad\"]"]
        ],
        result: "Returns the 5 lists shown above in exact `O(searchWord.length())` query time."
      },
      edgeCases: [
        "Prefix diverges early (`searchWord = \"moxz\"`) → once `'x'` sets `curr = null`, BOTH `'x'` and `'z'` must still append `[]` so the result length equals `searchWord.length()`.",
        "Fewer than 3 products match (`[\"bags\", \"baggage\"]`, `\"bag\"`) → returns `[\"baggage\", \"bags\"]` (only 2 items, not padded).",
        "No product shares the first character (`\"zzz\"`) → returns `[[], [], []]`.",
        "Very long `products` strings with shared prefixes → storing `String` references in `suggestions` avoids copying the string characters repeatedly."
      ],
      commonMistake:
        "Breaking out of the `searchWord` loop as soon as `curr == null` instead of continuing to push empty lists `new ArrayList<>()` for the remaining characters — the returned list ends up too short and fails!"
    },

    /* ========================= QUESTION 353 ========================= */
    {
      number: 353,
      title: "Maximum XOR of Two Numbers in an Array",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums`, return the **maximum result** of `nums[i] XOR nums[j]`, where `0 <= i <= j < nums.length`.",
      example:
        "Input:  nums = [3, 10, 5, 25, 2, 8]\nOutput: 28\n\nExplanation: The maximum result is 5 XOR 25 = 28 (binary 00101 ^ 11001 = 11100).",
      constraints: [
        "`1 <= nums.length <= 2 * 10^5`",
        "`0 <= nums[i] <= 2^31 - 1`"
      ],
      howToThink: [
        "**Think in binary from left to right (MSB → LSB):** XOR gives a `1` at bit position `b` when two numbers **disagree** at bit `b`. And because `2^b > 2^(b-1) + ... + 2^1 + 2^0`, getting a `1` at a higher bit beats getting `1`s at ALL lower bits combined!",
        "**Apply the Trie idea to bits:** A **Bitwise Trie** has only **2 children** per node (`children[0]` and `children[1]`). Every non-negative 32-bit `int` fits in 31 bits: bit `30` (MSB) down to bit `0` (LSB).",
        "**Greedily take the opposite branch:** When querying a number `num`, walk from bit `30` down to `0`. Let `bit = (num >> b) & 1` and `want = 1 - bit`. If `curr.children[want] != null`, follow `want` and turn on bit `b` in `currXor` (`currXor |= (1 << b)`). Otherwise you are forced to follow `curr.children[bit]`.",
        "**Handle `i == j` cleanly in one pass:** If you insert `num` into the Bitwise Trie *right before* querying `num`, the Trie is guaranteed to contain at least `num` itself — so `curr.children[want]` and `curr.children[bit]` can never *both* be `null`, and a single-element array cleanly yields `0`!"
      ],
      bruteForce: {
        approach:
          "Compare every pair `(i, j)` with `0 <= i <= j < nums.length`, compute `nums[i] ^ nums[j]`, and keep the maximum value seen.",
        time: "O(N²)",
        space: "O(1)",
        code: `class Solution {
    public int findMaximumXOR(int[] nums) {
        int maxXor = 0;
        for (int i = 0; i < nums.length; i++) {
            for (int j = i; j < nums.length; j++) {
                maxXor = Math.max(maxXor, nums[i] ^ nums[j]);
            }
        }
        return maxXor;
    }
}`
      },
      optimal: {
        approach:
          "Build a **Bitwise Trie** where each `TrieNode` has `TrieNode[] children = new TrieNode[2]`. For each `num` in `nums`: (1) insert its 31 bits from bit `30` down to bit `0`, and (2) query `num` from bit `30` down to bit `0`, greedily stepping toward `want = 1 - bit` whenever that child exists and setting `currXor |= (1 << b)`. Track `maxXor = Math.max(maxXor, currXor)` across all numbers.",
        time: "O(31 · N) = O(N)",
        space: "O(31 · N) = O(N)",
        code: `class Solution {
    private static class TrieNode {
        TrieNode[] children = new TrieNode[2];
    }

    public int findMaximumXOR(int[] nums) {
        TrieNode root = new TrieNode();
        int maxXor = 0;

        for (int num : nums) {
            insert(root, num);
            maxXor = Math.max(maxXor, getMaxXor(root, num));
        }

        return maxXor;
    }

    private void insert(TrieNode root, int num) {
        TrieNode curr = root;
        for (int b = 30; b >= 0; b--) {
            int bit = (num >> b) & 1;
            if (curr.children[bit] == null) {
                curr.children[bit] = new TrieNode();
            }
            curr = curr.children[bit];
        }
    }

    private int getMaxXor(TrieNode root, int num) {
        TrieNode curr = root;
        int xor = 0;
        for (int b = 30; b >= 0; b--) {
            int bit = (num >> b) & 1;
            int want = 1 - bit;
            if (curr.children[want] != null) {
                xor |= (1 << b);
                curr = curr.children[want];
            } else {
                curr = curr.children[bit];
            }
        }
        return xor;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Instead of comparing `num` against all `O(N)` other numbers, the Bitwise Trie eliminates half the remaining candidates at every bit decision, finding the single best XOR partner in a fixed 31 steps.",
        alternatives: [
          "**Brute force pairs (`O(N²)`):** With `N = 2 * 10^5`, roughly `2 * 10^10` pairs — guaranteed Time Limit Exceeded.",
          "**Sorting + two pointers:** Fails because XOR is not monotonic with sorted numerical order (a small number can pair better with a big number than with the largest number).",
          "**HashSet bit-prefix greedy (`O(31 · N)`):** Builds the answer bit by bit from bit 30 down to 0, testing with `prefixSet` whether `candidate ^ p` exists — clever and slightly lower memory in Java."
        ],
        honestNote:
          "The **Bitwise Trie** is the gold standard for XOR maximization problems because it generalizes directly to online queries, subarrays (with prefix XORs), and upper-bound constraints like *Maximum XOR With an Element From Array*."
      },
      dryRun: {
        setup: "Trace `nums = [3, 10, 5, 25, 2, 8]` showing the last 5 bits (bits `30..5` are all `0`).",
        columns: ["num", "5-bit binary", "Best partner chosen (MSB → LSB)", "currXor", "maxXor"],
        rows: [
          ["3", "`00011`", "`00011` (3, only option)", "0", "0"],
          ["10", "`01010`", "`00011` (3) — differs at bit 3 & 0", "`01001` (9)", "9"],
          ["5", "`00101`", "`01010` (10) — differs at bits 3,2,1,0", "`01111` (15)", "15"],
          ["25", "`11001`", "`00101` (5) — differs at bits 4,3,2", "`11100` (28)", "28"],
          ["2", "`00010`", "`11001` (25) — differs at bits 4,3,1,0", "`11011` (27)", "28"],
          ["8", "`01000`", "`11001` (25) — differs at bits 4,0", "`10001` (17)", "28"]
        ],
        result: "Returns `28` (achieved by `5 ^ 25`)."
      },
      edgeCases: [
        "Single-element array `[42]` → `42 ^ 42 = 0`; inserting before querying handles `i == j` naturally.",
        "All elements equal `[7, 7, 7]` → returns `0`.",
        "Array contains `0` and `Integer.MAX_VALUE` (`2^31 - 1`) → bit `30` is `1` for `MAX_VALUE`, so `0 ^ (2^31 - 1) = 2147483647` without overflow.",
        "Using `b = 30` down to `0` (NOT `31`) → avoids the negative sign bit since all values are non-negative (`>= 0`)."
      ],
      commonMistake:
        "Inserting bits from **LSB (`0`) to MSB (`30`)** instead of MSB to LSB — flipping bit `0` first gives no greedy guarantee at higher bits and produces completely wrong maximum XORs."
    },

    /* ========================= QUESTION 354 ========================= */
    {
      number: 354,
      title: "Word Search II",
      difficulty: "Hard",
      statement:
        "Given an `m x n` grid `board` of lowercase English letters and an array of unique strings `words`, return **all words** on the board that can be formed by sequentially adjacent cells (horizontally or vertically neighboring). The same cell may **not** be used more than once in a single word.",
      example:
        "Input:\nboard = [\n  [\"o\", \"a\", \"a\", \"n\"],\n  [\"e\", \"t\", \"a\", \"e\"],\n  [\"i\", \"h\", \"k\", \"r\"],\n  [\"i\", \"f\", \"l\", \"v\"]\n]\nwords = [\"oath\", \"pea\", \"eat\", \"rain\"]\n\nOutput: [\"oath\", \"eat\"]",
      constraints: [
        "`m == board.length`, `n == board[i].length`, `1 <= m, n <= 12`",
        "`1 <= words.length <= 3 * 10^4`",
        "`1 <= words[i].length <= 10`",
        "`board[i][j]` and `words[i]` consist of lowercase English letters `'a'`–`'z'`.",
        "All strings in `words` are unique."
      ],
      howToThink: [
        "**Combine Backtracking (Ch 11) + Trie (Ch 16):** Running Word Search I separately for `30,000` words repeats the exact same board paths thousands of times. Putting **all** `words` into a single Trie lets you search for every word in the dictionary during **one** backtracking pass per cell!",
        "**Store the finished `String word` at terminal nodes:** Instead of `boolean isEndOfWord` plus a `StringBuilder`, put `String word` directly on the terminal `TrieNode`. When you land on `next.word != null`, you instantly have the answer string.",
        "**Deduplicate in-place:** A word like `\"oath\"` might be spelled along two different paths on the board. Immediately set `next.word = null` after adding it to `result` so it can never be added twice (no `HashSet` needed).",
        "**Prune dead Trie branches:** Track `int childCount` on every `TrieNode`. Once a branch returns from DFS and `next.word == null && next.childCount == 0`, unlink it (`node.children[idx] = null; node.childCount--;`). Once all words are found (`root.childCount == 0`), stop searching the board entirely!"
      ],
      bruteForce: {
        approach:
          "For every word in `words`, run standard grid backtracking (Word Search I) starting from every cell in `board`. Mark visited cells temporarily with `'#'`, explore all 4 directions, and restore the cell on backtrack. Add the word to `result` once found.",
        time: "O(W · m · n · 4 · 3^(L - 1)) where W = words.length and L = max word length",
        space: "O(L) recursion stack",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<String> findWords(char[][] board, String[] words) {
        List<String> result = new ArrayList<>();
        for (String word : words) {
            if (exists(board, word)) {
                result.add(word);
            }
        }
        return result;
    }

    private boolean exists(char[][] board, String word) {
        for (int r = 0; r < board.length; r++) {
            for (int c = 0; c < board[0].length; c++) {
                if (dfs(board, r, c, word, 0)) {
                    return true;
                }
            }
        }
        return false;
    }

    private boolean dfs(char[][] board, int r, int c, String word, int idx) {
        if (idx == word.length()) return true;
        if (r < 0 || r >= board.length || c < 0 || c >= board[0].length) return false;
        if (board[r][c] != word.charAt(idx)) return false;

        char saved = board[r][c];
        board[r][c] = '#';
        boolean found = dfs(board, r - 1, c, word, idx + 1)
                || dfs(board, r + 1, c, word, idx + 1)
                || dfs(board, r, c - 1, word, idx + 1)
                || dfs(board, r, c + 1, word, idx + 1);
        board[r][c] = saved;
        return found;
    }
}`
      },
      optimal: {
        approach:
          "Build a `Trie` of all `words`, storing `String word` at each word's end node and maintaining `childCount` on every node. Start backtracking DFS from every cell `(r, c)`. At each cell, if `ch == '#'` or `node.children[ch - 'a'] == null`, prune immediately. If `next.word != null`, append it to `result` and set `next.word = null` to prevent duplicates. If `next.childCount > 0`, mark `board[r][c] = '#'`, recurse in all 4 directions, and restore `board[r][c] = ch`. Finally, if `next.word == null && next.childCount == 0`, unlink `next` from `node` and decrement `node.childCount`.",
        time: "O(S + m · n · 4 · 3^(L - 1)) worst case (much faster in practice due to shared prefixes & leaf pruning)",
        space: "O(S + L) for the Trie and recursion stack",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    private static class TrieNode {
        TrieNode[] children = new TrieNode[26];
        String word = null;
        int childCount = 0;
    }

    public List<String> findWords(char[][] board, String[] words) {
        TrieNode root = new TrieNode();
        for (String w : words) {
            insert(root, w);
        }

        List<String> result = new ArrayList<>();
        int rows = board.length;
        int cols = board[0].length;

        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (root.childCount == 0) {
                    return result; // All words already found
                }
                dfs(board, r, c, root, result);
            }
        }

        return result;
    }

    private void insert(TrieNode root, String w) {
        TrieNode curr = root;
        for (int i = 0; i < w.length(); i++) {
            int idx = w.charAt(i) - 'a';
            if (curr.children[idx] == null) {
                curr.children[idx] = new TrieNode();
                curr.childCount++;
            }
            curr = curr.children[idx];
        }
        curr.word = w;
    }

    private void dfs(char[][] board, int r, int c, TrieNode node, List<String> result) {
        if (r < 0 || r >= board.length || c < 0 || c >= board[0].length) return;
        char ch = board[r][c];
        if (ch == '#') return;

        int idx = ch - 'a';
        TrieNode next = node.children[idx];
        if (next == null) return;

        if (next.word != null) {
            result.add(next.word);
            next.word = null; // Deduplicate without a HashSet
        }

        if (next.childCount > 0) {
            board[r][c] = '#'; // Choose (mark visited)
            dfs(board, r - 1, c, next, result);
            dfs(board, r + 1, c, next, result);
            dfs(board, r, c - 1, next, result);
            dfs(board, r, c + 1, next, result);
            board[r][c] = ch; // Unchoose (restore)
        }

        // Prune dead leaf node so we never revisit this exhausted branch
        if (next.word == null && next.childCount == 0) {
            node.children[idx] = null;
            node.childCount--;
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Putting all words into a single pruned Trie turns `30,000` independent grid searches into **one** guided backtracking walk per cell, immediately cutting off dead prefixes and deleting finished leaf branches so they are never walked again.",
        alternatives: [
          "**Word Search I per word (`O(W · m · n · 4 · 3^(L-1))`):** Repeats identical walks for words like `\"aaa\"`, `\"aab\"`, `\"aac\"`, and times out badly on large dictionaries.",
          "**Trie without dead-node pruning:** Correct, but still wastes huge time re-entering Trie branches for long repeated prefixes like `\"aaaaaaaaa\"` even after every word in that branch has already been found.",
          "**Hashing all board paths up to length 10:** `12 * 12 * 4 * 3^9` generates way too many strings to store in memory."
        ],
        honestNote:
          "Mentioning the **two small cleanups** — setting `next.word = null` and pruning empty leaves (`childCount == 0`) — is often the exact difference between Time Limit Exceeded and a top-percentile Hard interview solution."
      },
      dryRun: {
        setup: "Trie holds `\"oath\"`, `\"pea\"`, `\"eat\"`, `\"rain\"`. Trace starting from `(0, 0) = 'o'` and `(1, 3) = 'e'` on the example board.",
        columns: ["Start / Path", "Cells visited", "Trie check", "Action / Pruning"],
        rows: [
          ["`(0,0)`", "'o' → 'a' → 't' → 'h'", "Matches `o-a-t-h` (`word=\"oath\"`)", "Add `\"oath\"`, set `word=null`, prune `'h','t','a','o'` back up"],
          ["`(0,1)`", "'a'", "`root.children['a'] == null`", "Instant `return` in `O(1)`"],
          ["`(1,3)`", "'e' → 'a' → 't'", "Matches `e-a-t` (`word=\"eat\"`)", "Add `\"eat\"`, set `word=null`, prune `'t','a','e'` back up"],
          ["`(2,3)`", "'r'", "Neighbors `'e','k','v'` not `'a'`", "Prunes immediately; `\"rain\"` never matched"]
        ],
        result: "Returns `[\"oath\", \"eat\"]`."
      },
      edgeCases: [
        "One word is a prefix of another (`[\"oa\", \"oath\"]`) → after recording `\"oa\"` and setting `next.word = null`, `next.childCount` is still `1`, so DFS continues on to find `\"oath\"` before pruning!",
        "Same word drawable along two different paths → setting `next.word = null` guarantees it is added only once.",
        "1x1 board `[['a']]` with `words = [\"a\"]` → finds `\"a\"`, skips neighbor recursion since `childCount == 0`, prunes `'a'` from `root`, returns `[\"a\"]`.",
        "No valid words exist on the board → every cell exits cleanly and returns `[]`."
      ],
      commonMistake:
        "Returning right after finding a word (`if (next.word != null) { result.add(...); return; }`) — if you return early, you miss longer words that share that exact prefix (like finding `\"oa\"` and never discovering `\"oath\"`)."
    }
  ]
};
