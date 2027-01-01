/* ==========================================================================
   Chapter 9: Stack and Monotonic Stack (Questions 213–236)
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[9] = {
  intro: {
    whatItIs: [
      "A **Stack** follows **LIFO** (**Last In, First Out**): imagine a stack of plates where you can only add a plate on top (`push`), inspect the top plate (`peek`), or remove the top plate (`pop`) — all in `O(1)` time. Whenever the **most recent unfinished item** must be handled first (matching brackets, undo operations, nested expressions, or colliding neighbors), a stack is the natural fit.",
      "In Java, prefer `Deque<T> stack = new ArrayDeque<>()` (used strictly with `push`/`pop`/`peek`) over the legacy `java.util.Stack` class. `Stack` extends `Vector`, which adds unnecessary synchronization overhead on every operation; `ArrayDeque` is faster, cleaner, and is the recommended LIFO stack in modern Java.",
      "A **Monotonic Stack** is simply a regular stack whose elements stay **sorted** (either strictly/weakly increasing or decreasing from bottom to top). Before pushing a new element, you pop every top element that violates the order. Because each element is pushed once and popped **at most once**, the inner `while` loop takes `O(n)` total across the entire array — turning `O(n²)` \"find the next greater or smaller element\" scans into `O(n)`."
    ],
    clues: [
      "The problem asks to **match or validate pairs** such as `()`, `{}`, `[]`, or nested tags.",
      "You need to **cancel adjacent elements**, simulate **undo / backspace**, or resolve **collisions** between neighboring items.",
      "The input has **nested structure** like encoded strings (`3[a2[c]]`), file paths (`/a/../b`), or parenthesized math expressions.",
      "The question asks for the **next greater**, **next smaller**, **previous greater**, or **previous smaller** element (or the distance/span to it).",
      "The brute force repeats a loop scanning left or right from each index to find the first taller, warmer, or cheaper bar."
    ],
    templateSummary:
      "Use Pattern A for matching/undo/nesting problems, and Pattern B (storing indices) for monotonic stack problems where you need either values or distances.",
    javaTemplate: `import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;

class StackTemplates {
    // Pattern A: Standard LIFO stack for matching / cancelling
    public boolean isBalanced(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(') {
                stack.push(c);
            } else if (c == ')') {
                if (stack.isEmpty()) return false;
                stack.pop();
            }
        }
        return stack.isEmpty();
    }

    // Pattern B: Monotonic decreasing stack storing INDICES (next greater element)
    public int[] nextGreaterElement(int[] nums) {
        int n = nums.length;
        int[] ans = new int[n];
        Arrays.fill(ans, -1);
        Deque<Integer> stack = new ArrayDeque<>(); // indices whose values are decreasing

        for (int i = 0; i < n; i++) {
            // Current value resolves all smaller waiting elements on top
            while (!stack.isEmpty() && nums[i] > nums[stack.peek()]) {
                int idx = stack.pop();
                ans[idx] = nums[i]; // or (i - idx) if the problem asks for distance
            }
            stack.push(i);
        }
        return ans;
    }
}`,
    templateNotes: [
      "Always check `!stack.isEmpty()` before calling `peek()` or `pop()` to avoid `NoSuchElementException`.",
      "In monotonic stack problems, **store indices instead of values** whenever you need distances, widths, or to write answers back to an output array.",
      "Every item is pushed once and popped at most once, so nested `for` + `while` loops still run in **`O(n)` total time** (amortized `O(1)` per element).",
      "For simple character stacks returning a string, a `StringBuilder` (`append` + `deleteCharAt(sb.length() - 1)`) avoids boxing `Character` objects and builds the final string cleanly."
    ]
  },

  questions: [
    /* ========================= QUESTION 213 ========================= */
    {
      number: 213,
      title: "Valid Parentheses",
      difficulty: "Easy",
      statement:
        "Given a string `s` containing only the characters `'('`, `')'`, `'{'`, `'}'`, `'['`, and `']'`, determine if the input string is valid. A string is valid if every opening bracket is closed by the **same type** of bracket, brackets are closed in the **correct order**, and every closing bracket has a matching opening bracket.",
      example: "Input:  s = \"()[]{}\"\nOutput: true\n\nInput:  s = \"(]\"\nOutput: false\n\nInput:  s = \"([{}])\"\nOutput: true",
      constraints: [
        "`1 <= s.length <= 10^4`",
        "`s` consists only of parentheses characters `'()[]{}'`."
      ],
      howToThink: [
        "**Notice what fails with simple counters:** Counting opens and closes works for a single bracket type, but fails on `\"([)]\"` because the **most recently opened** bracket must close first.",
        "**Ask the interviewer:** Can the string be empty? Are there any non-bracket characters to ignore?",
        "**Spot the LIFO rule:** Every time you see a closing bracket, it must match the **last unmatched opening bracket** you saw — classic stack behavior.",
        "**Clean shortcut:** Push the **expected closing bracket** (or match pairs when popping) so the closing check is one simple comparison."
      ],
      bruteForce: {
        approach:
          "Repeatedly search the string for any adjacent valid pair `\"()\"`, `\"[]\"`, or `\"{}\"`, and remove it. If the string becomes empty, it was valid. If a full pass removes nothing while characters remain, return `false`.",
        time: "O(n²)",
        space: "O(n)",
        code: `class Solution {
    public boolean isValid(String s) {
        String curr = s;
        while (true) {
            int before = curr.length();
            curr = curr.replace("()", "")
                       .replace("[]", "")
                       .replace("{}", "");
            if (curr.length() == before) {
                break;
            }
        }
        return curr.isEmpty();
    }
}`
      },
      optimal: {
        approach:
          "Quickly reject odd-length strings since pairs always come in twos. Walk through `s` with an `ArrayDeque<Character>` stack: when you see an opening bracket, push the closing bracket you expect to match it later. When you see a closing bracket, if the stack is empty or `stack.pop() != c`, return `false`. At the end, the string is valid only if the stack is empty.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public boolean isValid(String s) {
        if (s.length() % 2 != 0) {
            return false;
        }
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(') {
                stack.push(')');
            } else if (c == '{') {
                stack.push('}');
            } else if (c == '[') {
                stack.push(']');
            } else if (stack.isEmpty() || stack.pop() != c) {
                return false;
            }
        }
        return stack.isEmpty();
    }
}`
      },
      whyThisPattern: {
        removes:
          "The stack tracks nested open brackets in exact LIFO order, eliminating repeated string scans and replacements (`O(n²)` down to `O(n)`).",
        alternatives: [
          "**Separate counters (`round`, `curly`, `square`):** Fails on interleaved strings like `\"([)]\"` because counters lose nesting order.",
          "**Repeated `replace()`:** Easy to think of, but creating new strings over and over wastes both time and memory."
        ],
        honestNote:
          "Pushing the **expected closing bracket** removes a bulky pair-matching helper or `HashMap`, keeping the code fast and easy to read under interview pressure."
      },
      dryRun: {
        setup: "Trace on `s = \"({[]})\"` with empty `stack` (top shown on the right).",
        columns: ["i", "char", "Action", "stack (bottom → top)"],
        rows: [
          ["0", "`(`", "Push expected `)`", "[`)`]"],
          ["1", "`{`", "Push expected `}`", "[`)`, `}`]"],
          ["2", "`[`", "Push expected `]`", "[`)`, `}`, `]`]"],
          ["3", "`]`", "Pop `]` == `]` (match)", "[`)`, `}`]"],
          ["4", "`}`", "Pop `}` == `}` (match)", "[`)`]"],
          ["5", "`)`", "Pop `)` == `)` (match)", "[]"]
        ],
        result: "Stack is empty at the end → returns `true`."
      },
      edgeCases: [
        "Odd-length string like `\"(\"` or `\"(){\"` → caught immediately by `s.length() % 2 != 0`.",
        "Starts with a closing bracket like `\")(\"` → `stack.isEmpty()` catches it before `pop()`.",
        "All opening brackets like `\"(((\"` → loop finishes with a non-empty stack, so `stack.isEmpty()` returns `false`."
      ],
      commonMistake:
        "Returning `true` unconditionally after the loop instead of `return stack.isEmpty()`, which wrongly accepts leftover unclosed brackets like `\"(()\"`."
    },

    /* ========================= QUESTION 214 ========================= */
    {
      number: 214,
      title: "Baseball Game",
      difficulty: "Easy",
      statement:
        "You keep score for a baseball game with strange rules. Given an array of string operations `operations`, apply each in order starting from an empty record: an integer `x` records a new score `x`; `'+'` records the sum of the **previous two** scores; `'D'` records **double** the previous score; `'C'` **invalidates and removes** the previous score. Return the sum of all remaining scores.",
      example: "Input:  operations = [\"5\",\"2\",\"C\",\"D\",\"+\"]\nOutput: 30\n\nExplanation:\n\"5\" → [5]\n\"2\" → [5, 2]\n\"C\" → [5]\n\"D\" → [5, 10]\n\"+\" → [5, 10, 15]\nTotal sum = 5 + 10 + 15 = 30.",
      constraints: [
        "`1 <= operations.length <= 1000`",
        "`operations[i]` is `\"C\"`, `\"D\"`, `\"+\"`, or a string integer in `[-3 * 10^4, 3 * 10^4]`.",
        "For `\"+\"`, there will always be at least two previous scores. For `\"C\"` and `\"D\"`, there will always be at least one."
      ],
      howToThink: [
        "**Read each operation as a top-of-history action:** Every rule only touches the **most recent** one or two valid scores.",
        "**Spot the undo rule:** `\"C\"` literally removes the last recorded score, which is `stack.pop()`.",
        "**Handle `\"+\"` safely with a stack:** Since a strict stack only lets you see the top element, pop the top score, peek the second score, then push the top back followed by their sum.",
        "**Track running sum or sum at the end:** Maintaining a `total` variable avoids a second loop over the stack."
      ],
      bruteForce: {
        approach:
          "Track every score in a parallel `scores[]` array with a `removed[]` boolean array. For each `'C'`, `'D'`, or `'+'`, scan backwards skipping removed entries to find the previous one or two valid scores, then sum the surviving scores at the end.",
        time: "O(n²)",
        space: "O(n)",
        code: `class Solution {
    public int calPoints(String[] operations) {
        int n = operations.length;
        int[] scores = new int[n];
        boolean[] removed = new boolean[n];

        for (int i = 0; i < n; i++) {
            String op = operations[i];
            if (op.equals("C")) {
                removed[i] = true;
                for (int j = i - 1; j >= 0; j--) {
                    if (!removed[j]) {
                        removed[j] = true;
                        break;
                    }
                }
            } else if (op.equals("D")) {
                for (int j = i - 1; j >= 0; j--) {
                    if (!removed[j]) {
                        scores[i] = scores[j] * 2;
                        break;
                    }
                }
            } else if (op.equals("+")) {
                int sum = 0, found = 0;
                for (int j = i - 1; j >= 0 && found < 2; j--) {
                    if (!removed[j]) {
                        sum += scores[j];
                        found++;
                    }
                }
                scores[i] = sum;
            } else {
                scores[i] = Integer.parseInt(op);
            }
        }

        int total = 0;
        for (int i = 0; i < n; i++) {
            if (!removed[i]) total += scores[i];
        }
        return total;
    }
}`
      },
      optimal: {
        approach:
          "Use an `ArrayDeque<Integer>` stack to hold only currently valid scores, plus a running `total`. For `'C'`, pop and subtract from `total`. For `'D'`, double `stack.peek()`, push it, and add to `total`. For `'+'`, pop the top score, add it to the new top (`stack.peek()`), push the popped score back, push the new sum, and add the new sum to `total`. For integers, parse, push, and add to `total`.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int calPoints(String[] operations) {
        Deque<Integer> stack = new ArrayDeque<>();
        int total = 0;

        for (String op : operations) {
            if (op.equals("C")) {
                total -= stack.pop();
            } else if (op.equals("D")) {
                int doubled = stack.peek() * 2;
                stack.push(doubled);
                total += doubled;
            } else if (op.equals("+")) {
                int top = stack.pop();
                int nextScore = top + stack.peek();
                stack.push(top);
                stack.push(nextScore);
                total += nextScore;
            } else {
                int val = Integer.parseInt(op);
                stack.push(val);
                total += val;
            }
        }
        return total;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Keeping only valid scores on a stack removes the need to mark deleted entries and scan backwards past them on every `'C'`, `'D'`, or `'+'` operation.",
        alternatives: [
          "**Boolean tombstone array:** Works, but degrades to `O(n²)` when many `'C'` operations cancel long runs of past scores.",
          "**Primitive `int[]` with `size` pointer:** Even faster in Java (no Integer boxing) and lets you read `arr[size - 1] + arr[size - 2]` directly without popping."
        ],
        honestNote:
          "In Java, an `ArrayDeque<Integer>` makes the LIFO intent crystal clear, while a primitive `int[operations.length]` array with a `top` index is the exact same algorithm with zero boxing overhead — mention that bonus if asked to optimize further."
      },
      dryRun: {
        setup: "Trace on `[\"5\", \"2\", \"C\", \"D\", \"+\"]` with `stack = []`, `total = 0`.",
        columns: ["op", "Action", "stack (bottom → top)", "total"],
        rows: [
          ["`\"5\"`", "Push 5, add 5", "[5]", "5"],
          ["`\"2\"`", "Push 2, add 2", "[5, 2]", "7"],
          ["`\"C\"`", "Pop 2, subtract 2", "[5]", "5"],
          ["`\"D\"`", "Peek 5 → push 10, add 10", "[5, 10]", "15"],
          ["`\"+\"`", "Pop 10, peek 5 → push 10, push 15, add 15", "[5, 10, 15]", "30"]
        ],
        result: "Returns `30`."
      },
      edgeCases: [
        "Negative scores like `[\"-5\", \"D\", \"+\"]` → doubling `-5` gives `-10`, sum is `-15`, total is `-30`.",
        "Multiple `'C'` in a row → each pops the previous surviving score cleanly.",
        "Forgetting to push `top` back during `'+'` → loses a valid score and corrupts future operations and `total`."
      ],
      commonMistake:
        "For `'+'`, popping `top` and computing `top + stack.peek()` without pushing `top` back before pushing `nextScore` — that deletes a score that was supposed to stay in the record."
    },

    /* ========================= QUESTION 215 ========================= */
    {
      number: 215,
      title: "Remove All Adjacent Duplicates In String",
      difficulty: "Easy",
      statement:
        "Given a string `s` of lowercase English letters, repeatedly remove any pair of **adjacent and equal** letters until no more such pairs exist. Return the final string after all duplicate removals are finished. The answer is guaranteed to be unique.",
      example: "Input:  s = \"abbaca\"\nOutput: \"ca\"\n\nExplanation: Remove \"bb\" → \"aaca\". Then remove \"aa\" → \"ca\". No adjacent duplicates remain.",
      constraints: [
        "`1 <= s.length <= 10^5`",
        "`s` consists of lowercase English letters `'a'`–`'z'`."
      ],
      howToThink: [
        "**Watch the chain reaction:** Removing `\"bb\"` in `\"abbaca\"` brings the two `'a'`s together so they immediately cancel too.",
        "**Notice what you compare against:** As you scan left to right, the current character can only cancel with the **last surviving character** before it.",
        "**Reach the stack insight:** A stack holds surviving characters in order. If `stack.peek() == c`, pop it (cancel both); otherwise push `c`.",
        "**Avoid reversing at the end:** Use a `StringBuilder` as a character stack so you can return `sb.toString()` directly in `O(n)` with zero boxing."
      ],
      bruteForce: {
        approach:
          "Scan the string inside a `while` loop; whenever two adjacent characters match, delete them and restart the scan from index 0. Stop when a full pass finds no matching neighbors.",
        time: "O(n²)",
        space: "O(n)",
        code: `class Solution {
    public String removeDuplicates(String s) {
        StringBuilder sb = new StringBuilder(s);
        boolean changed = true;
        while (changed) {
            changed = false;
            for (int i = 0; i + 1 < sb.length(); i++) {
                if (sb.charAt(i) == sb.charAt(i + 1)) {
                    sb.delete(i, i + 2);
                    changed = true;
                    break;
                }
            }
        }
        return sb.toString();
    }
}`
      },
      optimal: {
        approach:
          "Treat a `StringBuilder` as a stack of surviving characters. For each character `c` in `s`, if `sb` is non-empty and its last character equals `c`, delete the last character (pop). Otherwise, append `c` (push). At the end, `sb` already contains the answer in forward order.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public String removeDuplicates(String s) {
        StringBuilder sb = new StringBuilder();
        for (char c : s.toCharArray()) {
            int len = sb.length();
            if (len > 0 && sb.charAt(len - 1) == c) {
                sb.deleteCharAt(len - 1);
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }
}`
      },
      whyThisPattern: {
        removes:
          "Instead of restarting from index 0 after every deletion, the stack automatically exposes the previous surviving character right after a pop, handling chain reactions in a single pass.",
        alternatives: [
          "**Restart-on-delete loop (`O(n²)`):** Times out on nested strings like `\"abcd...dcba\"` of length `10^5`.",
          "**`ArrayDeque<Character>`:** Equally `O(n)` and valid, though you have to pop into a `StringBuilder` and reverse it (or iterate backwards) at the end, plus it boxes every `char`."
        ],
        honestNote:
          "Using `StringBuilder` as a stack is a great Java idiom for string-building stack problems — interviewers love that you recognize the output doesn't even need reversing."
      },
      dryRun: {
        setup: "Trace on `s = \"abbaca\"` with empty `sb`.",
        columns: ["c", "Top of sb", "Action", "sb after"],
        rows: [
          ["`a`", "none", "Append `a`", "`\"a\"`"],
          ["`b`", "`a`", "`a != b`, append `b`", "`\"ab\"`"],
          ["`b`", "`b`", "`b == b`, delete last", "`\"a\"`"],
          ["`a`", "`a`", "`a == a`, delete last", "`\"\"`"],
          ["`c`", "none", "Append `c`", "`\"c\"`"],
          ["`a`", "`c`", "`c != a`, append `a`", "`\"ca\"`"]
        ],
        result: "Returns `\"ca\"`."
      },
      edgeCases: [
        "Entire string cancels out, e.g., `\"abba\"` → returns empty string `\"\"`.",
        "Three identical letters `\"aaa\"` → first two cancel, third survives → returns `\"a\"` (only pairs are removed).",
        "Single character `\"z\"` → returns `\"z\"`."
      ],
      commonMistake:
        "Using `ArrayDeque` and popping characters straight into a `StringBuilder` without reversing the order, which returns the answer backwards (`\"ac\"` instead of `\"ca\"`)."
    },

    /* ========================= QUESTION 216 ========================= */
    {
      number: 216,
      title: "Make The String Great",
      difficulty: "Easy",
      statement:
        "Given a string `s` of lowercase and uppercase English letters, repeatedly remove any pair of **adjacent** characters where one is the lowercase version and the other is the **uppercase version of the same letter** (for example `'a'` and `'A'`, or `'B'` and `'b'`). Return the resulting good string.",
      example: "Input:  s = \"leEeetcode\"\nOutput: \"leetcode\"\n\nInput:  s = \"abBAcC\"\nOutput: \"\"\n\nExplanation: In \"abBAcC\", \"bB\" cancels → \"aAcC\", \"aA\" cancels → \"cC\", \"cC\" cancels → \"\".",
      constraints: [
        "`1 <= s.length <= 100`",
        "`s` contains only lowercase and uppercase English letters."
      ],
      howToThink: [
        "**Notice the similarity to Q215:** This is the exact same adjacent-cancellation stack problem — only the matching rule changes.",
        "**Spot the ASCII trick:** For every English letter, `'a' - 'A' == 32` (and `'A' - 'a' == -32`). So two characters are opposite cases of the same letter if and only if `Math.abs(a - b) == 32`.",
        "**Double-check false positives:** Could two different letters differ by 32? No — `'A'..'Z'` is 65..90 and `'a'..'z'` is 97..122, so `|a - b| == 32` matches only identical letters of opposite case.",
        "**Use `StringBuilder` as a stack:** Compare the top character with the incoming character; cancel if they differ by 32, otherwise push."
      ],
      bruteForce: {
        approach:
          "Repeatedly scan `s` from the start looking for two adjacent characters with `Math.abs(a - b) == 32`. When found, delete both and restart the loop until no bad pair remains.",
        time: "O(n²)",
        space: "O(n)",
        code: `class Solution {
    public String makeGood(String s) {
        StringBuilder sb = new StringBuilder(s);
        boolean changed = true;
        while (changed) {
            changed = false;
            for (int i = 0; i + 1 < sb.length(); i++) {
                if (Math.abs(sb.charAt(i) - sb.charAt(i + 1)) == 32) {
                    sb.delete(i, i + 2);
                    changed = true;
                    break;
                }
            }
        }
        return sb.toString();
    }
}`
      },
      optimal: {
        approach:
          "Walk through `s` once using a `StringBuilder` as a stack. If `sb` is non-empty and `Math.abs(sb.charAt(len - 1) - c) == 32`, delete the top character to cancel the bad pair. Otherwise append `c`. Return `sb.toString()`.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public String makeGood(String s) {
        StringBuilder sb = new StringBuilder();
        for (char c : s.toCharArray()) {
            int len = sb.length();
            if (len > 0 && Math.abs(sb.charAt(len - 1) - c) == 32) {
                sb.deleteCharAt(len - 1);
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }
}`
      },
      whyThisPattern: {
        removes:
          "The stack handles cascading cancellations (like `\"abBA\"` collapsing completely) in one left-to-right pass instead of rescanning after every deletion.",
        alternatives: [
          "**Checking `Character.toLowerCase(a) == Character.toLowerCase(b) && a != b`:** Also totally clear and avoids memorizing ASCII 32! Use whichever you find easiest to read and explain.",
          "**Repeated string scanning (`O(n²)`):** Passes given `n <= 100`, but an interviewer will always push you to reach the clean `O(n)` stack pass."
        ],
        honestNote:
          "If you forget the number `32` in an interview, just write `Math.abs(a - b) == Math.abs('a' - 'A')` — self-documenting and impossible to get wrong."
      },
      dryRun: {
        setup: "Trace on `s = \"abBAcC\"` with empty `sb`.",
        columns: ["c", "Top of sb", "`|top - c|`", "Action", "sb after"],
        rows: [
          ["`a`", "none", "-", "Append `a`", "`\"a\"`"],
          ["`b`", "`a`", "1", "Append `b`", "`\"ab\"`"],
          ["`B`", "`b`", "32", "Cancel `bB` (pop)", "`\"a\"`"],
          ["`A`", "`a`", "32", "Cancel `aA` (pop)", "`\"\"`"],
          ["`c`", "none", "-", "Append `c`", "`\"c\"`"],
          ["`C`", "`c`", "32", "Cancel `cC` (pop)", "`\"\"`"]
        ],
        result: "Returns `\"\"`."
      },
      edgeCases: [
        "Same letter, same case like `\"aa\"` or `\"AA\"` → `|a - b| == 0`, so they do **not** cancel.",
        "Reverse order `\"Aa\"` vs `\"aA\"` → `Math.abs` handles both equally.",
        "Already good string like `\"s\"` or `\"abc\"` → returned unchanged."
      ],
      commonMistake:
        "Forgetting `Math.abs` and writing `sb.charAt(len - 1) - c == 32`, which catches `\"aA\"` (`97 - 65 = 32`) but misses `\"Aa\"` (`65 - 97 = -32`)."
    },

    /* ========================= QUESTION 217 ========================= */
    {
      number: 217,
      title: "Crawler Log Folder",
      difficulty: "Easy",
      statement:
        "A file system starts at the main (root) folder. You are given a list of folder-change operations `logs`: `\"../\"` moves to the parent folder (or stays at main if already there), `\"./\"` stays in the same folder, and `\"x/\"` moves into child folder `x`. Return the **minimum number of operations** needed to go back to the main folder after executing all logs.",
      example: "Input:  logs = [\"d1/\",\"d2/\",\"../\",\"d21/\",\"./\"]\nOutput: 2\n\nExplanation: Path goes main → d1 → d2 → d1 → d21 → d21. Going back takes 2 \"../\" operations.",
      constraints: [
        "`1 <= logs.length <= 10^3`",
        "`2 <= logs[i].length <= 10`",
        "Each log is `\"../\"`, `\"./\"`, or a folder name of lowercase letters/digits followed by `'/'`."
      ],
      howToThink: [
        "**Think about what a folder path really is:** Going into `\"d1/\"` pushes a folder onto the path; `\"../\"` pops the last folder (if not at root); `\"./\"` does nothing.",
        "**Ask the crucial question:** Do we ever need the **actual folder names** to answer how many `\"../\"` steps return to root?",
        "**Simplify from stack to depth counter:** Because we only need `stack.size()` at the end, we can track just an `int depth` — keeping `O(1)` space!",
        "**Note the interview connection:** This is the simplified cousin of *Simplify Path* (Q227), where you *do* need the folder names and therefore must use a real stack."
      ],
      bruteForce: {
        approach:
          "Explicitly maintain the current path as a stack of folder names (`ArrayDeque<String>`). Push on `\"x/\"`, pop on `\"../\"` (if non-empty), ignore `\"./\"`, and return `stack.size()` at the end. (Technically already `O(n)` time, just `O(n)` extra space.)",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int minOperations(String[] logs) {
        Deque<String> stack = new ArrayDeque<>();
        for (String log : logs) {
            if (log.equals("../")) {
                if (!stack.isEmpty()) {
                    stack.pop();
                }
            } else if (!log.equals("./")) {
                stack.push(log);
            }
        }
        return stack.size();
    }
}`
      },
      optimal: {
        approach:
          "Recognize that every operation only changes the height of the implicit folder stack by `+1`, `-1` (clamped at 0), or `0`. Maintain an integer `depth = 0`: decrement on `\"../\"` when `depth > 0`, ignore `\"./\"`, and increment otherwise. Return `depth`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int minOperations(String[] logs) {
        int depth = 0;
        for (String log : logs) {
            if (log.equals("../")) {
                if (depth > 0) {
                    depth--;
                }
            } else if (!log.equals("./")) {
                depth++;
            }
        }
        return depth;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Replacing the explicit stack with a `depth` counter removes all stack allocations and drops space from `O(n)` to `O(1)` while keeping the exact same LIFO semantics.",
        alternatives: [
          "**Explicit `ArrayDeque<String>`:** Great first intuition and directly prepares you for *Simplify Path* (Q227), where names actually matter."
        ],
        honestNote:
          "Both solutions are `O(n)` time and completely acceptable. Starting with the stack model and saying \"since we only return `stack.size()`, I can compress this to a single `depth` integer\" shows strong engineering judgment."
      },
      dryRun: {
        setup: "Trace on `logs = [\"d1/\", \"../\", \"../\", \"d2/\", \"./\"]` with `depth = 0`.",
        columns: ["log", "Action", "depth after"],
        rows: [
          ["`\"d1/\"`", "Enter child folder (`depth++`)", "1"],
          ["`\"../\"`", "`depth > 0`, move up (`depth--`)", "0"],
          ["`\"../\"`", "`depth == 0`, stay at main", "0"],
          ["`\"d2/\"`", "Enter child folder (`depth++`)", "1"],
          ["`\"./\"`", "Stay in same folder", "1"]
        ],
        result: "Returns `1`."
      },
      edgeCases: [
        "Many `\"../\"` at the main folder → `depth` must clamp at `0`, never go negative.",
        "Folder named `\"d1/\"` followed by `\"../\"` repeated → returns `0`.",
        "Only `\"./\"` operations → returns `0`."
      ],
      commonMistake:
        "Writing `depth--` on `\"../\"` without checking `depth > 0`, letting `depth` go negative so a later `\"d1/\"` cancels out a nonexistent parent move."
    },

    /* ========================= QUESTION 218 ========================= */
    {
      number: 218,
      title: "Clear Digits",
      difficulty: "Easy",
      statement:
        "You are given a string `s`. Repeatedly perform this operation while any digit remains: delete the **first digit** and the **closest non-digit character to its left**. Return the resulting string after all digits are removed. It is guaranteed that it is always possible to delete every digit.",
      example: "Input:  s = \"cb34\"\nOutput: \"\"\n\nExplanation:\nFirst digit '3' deletes 'b' and '3' → \"c4\".\nNext digit '4' deletes 'c' and '4' → \"\".",
      constraints: [
        "`1 <= s.length <= 100`",
        "`s` consists only of lowercase English letters and digits `'0'`–`'9'`.",
        "The input is generated so that all digits can be deleted."
      ],
      howToThink: [
        "**Notice what \"closest non-digit to the left\" means:** If you scan left to right and keep surviving non-digits in a stack, the closest non-digit to the left of any digit is simply the **top of the stack**!",
        "**Think backspace key:** Every digit acts just like pressing Backspace on the surviving text so far.",
        "**Single pass with `StringBuilder`:** Append letters to `sb`; whenever you see a digit, delete the last character of `sb`.",
        "**Bonus check:** Guard `sb.length() > 0` before deleting, even though the problem guarantees a valid input."
      ],
      bruteForce: {
        approach:
          "While the string contains a digit, find the first digit index `i`, delete index `i` and index `i - 1`, and restart scanning from the beginning.",
        time: "O(n²)",
        space: "O(n)",
        code: `class Solution {
    public String clearDigits(String s) {
        StringBuilder sb = new StringBuilder(s);
        while (true) {
            int digitIdx = -1;
            for (int i = 0; i < sb.length(); i++) {
                if (Character.isDigit(sb.charAt(i))) {
                    digitIdx = i;
                    break;
                }
            }
            if (digitIdx == -1) {
                break;
            }
            sb.deleteCharAt(digitIdx);
            if (digitIdx > 0) {
                sb.deleteCharAt(digitIdx - 1);
            }
        }
        return sb.toString();
    }
}`
      },
      optimal: {
        approach:
          "Scan `s` once from left to right using a `StringBuilder` as a stack. If the current character is a digit, remove the last character from `sb` (if non-empty). Otherwise, append the letter to `sb`. Return `sb.toString()`.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public String clearDigits(String s) {
        StringBuilder sb = new StringBuilder();
        for (char c : s.toCharArray()) {
            if (Character.isDigit(c)) {
                if (sb.length() > 0) {
                    sb.deleteCharAt(sb.length() - 1);
                }
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }
}`
      },
      whyThisPattern: {
        removes:
          "The stack always stores only the surviving letters to the left, so each digit pops its closest non-digit in `O(1)` instead of repeatedly searching and shifting the string.",
        alternatives: [
          "**Restart-on-digit loop (`O(n²)`):** Works for tiny `n <= 100`, but wastes work shifting characters after every deletion.",
          "**Scanning right-to-left with a skip counter:** Also `O(n)` time, since each digit adds 1 skip debt that cancels the next letter going left — clever, though you have to reverse the built string at the end."
        ],
        honestNote:
          "Left-to-right `StringBuilder` stack is the clearest, least error-prone solution because it matches the problem's exact mental model (typing letters and hitting Backspace on digits)."
      },
      dryRun: {
        setup: "Trace on `s = \"ab2c3\"` with empty `sb`.",
        columns: ["c", "Is digit?", "Action", "sb after"],
        rows: [
          ["`a`", "No", "Append `a`", "`\"a\"`"],
          ["`b`", "No", "Append `b`", "`\"ab\"`"],
          ["`2`", "Yes", "Pop last (`b`)", "`\"a\"`"],
          ["`c`", "No", "Append `c`", "`\"ac\"`"],
          ["`3`", "Yes", "Pop last (`c`)", "`\"a\"`"]
        ],
        result: "Returns `\"a\"`."
      },
      edgeCases: [
        "No digits at all, e.g., `\"abc\"` → returns `\"abc\"`.",
        "Equal letters and digits, e.g., `\"cb34\"` → returns `\"\"`.",
        "In brute force, deleting `i - 1` before `i` shifts the digit index — deleting the larger index `digitIdx` first avoids an off-by-one bug."
      ],
      commonMistake:
        "In the optimal loop, accidentally appending the digit too or deleting `sb.charAt(0)` (the oldest letter) instead of `sb.length() - 1` (the closest letter to the left)."
    },

    /* ========================= QUESTION 219 ========================= */
    {
      number: 219,
      title: "Maximum Nesting Depth of the Parentheses",
      difficulty: "Easy",
      statement:
        "Given a **valid parentheses string** `s` (which may also contain digits and math operators like `+`, `-`, `*`, `/`), return its **maximum nesting depth** — the maximum number of open `'('` parentheses active at the same time.",
      example: "Input:  s = \"(1+(2*3)+((8)/4))+1\"\nOutput: 3\n\nExplanation: Digit 8 is inside 3 pairs of nested parentheses.",
      constraints: [
        "`1 <= s.length <= 100`",
        "`s` consists of digits `0`–`9`, characters `+`, `-`, `*`, `/`, `(`, `)`.",
        "It is guaranteed that `s` is a valid parentheses string."
      ],
      howToThink: [
        "**Visualize the stack height:** Every `'('` would push onto a stack, every `')'` would pop, and every other character is ignored.",
        "**Notice what you actually need:** You don't need to validate matching types (only `()` exist and `s` is guaranteed valid). You only need the **maximum height** the stack ever reaches!",
        "**Compress stack to counter:** Track `currentDepth` and `maxDepth`. Increment `currentDepth` on `'('` (updating `maxDepth`), decrement on `')'`.",
        "**Check the other characters:** Digits and operators sit *inside* the current pair of parentheses, so they do not change depth."
      ],
      bruteForce: {
        approach:
          "Simulate an explicit `ArrayDeque<Character>` stack: push on `'('`, pop on `')'`, and update `maxDepth = Math.max(maxDepth, stack.size())` after each push.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int maxDepth(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        int maxDepth = 0;
        for (char c : s.toCharArray()) {
            if (c == '(') {
                stack.push(c);
                maxDepth = Math.max(maxDepth, stack.size());
            } else if (c == ')') {
                stack.pop();
            }
        }
        return maxDepth;
    }
}`
      },
      optimal: {
        approach:
          "Because only one bracket type exists and the string is valid, replace the stack with an integer `currentDepth`. On `'('`, increment `currentDepth` and update `maxDepth`. On `')'`, decrement `currentDepth`. Ignore all other characters.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int maxDepth(String s) {
        int currentDepth = 0;
        int maxDepth = 0;
        for (char c : s.toCharArray()) {
            if (c == '(') {
                currentDepth++;
                if (currentDepth > maxDepth) {
                    maxDepth = currentDepth;
                }
            } else if (c == ')') {
                currentDepth--;
            }
        }
        return maxDepth;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Compressing the stack into a single integer eliminates `O(n)` memory overhead while measuring the exact same peak stack size.",
        alternatives: [
          "**Explicit `ArrayDeque<Character>`:** Works in `O(n)` time, and you *would* need it if the interviewer changed the constraint to \"return `-1` if `s` is invalid with mixed `()[]{}` brackets.\""
        ],
        honestNote:
          "Always confirm with your interviewer that `s` is guaranteed valid and only contains `'('` and `')'`. That single assumption is what unlocks the `O(1)` space shortcut."
      },
      dryRun: {
        setup: "Trace on `s = \"(1+((2)))\"` with `currentDepth = 0`, `maxDepth = 0`.",
        columns: ["char", "Action", "currentDepth", "maxDepth"],
        rows: [
          ["`(`", "Open bracket → ++", "1", "1"],
          ["`1`, `+`", "Ignored", "1", "1"],
          ["`(`", "Open bracket → ++", "2", "2"],
          ["`(`", "Open bracket → ++", "3", "3"],
          ["`2`", "Ignored", "3", "3"],
          ["`)`, `)`, `)`", "Three closes → --, --, --", "0", "3"]
        ],
        result: "Returns `3`."
      },
      edgeCases: [
        "No parentheses at all, e.g., `\"1+2*3\"` → returns `0`.",
        "Flat non-nested parentheses, e.g., `\"()()()\"` → `currentDepth` rises to 1, drops to 0 repeatedly → returns `1`.",
        "Empty pair `\"()\"` → depth is still `1` even with no digits inside."
      ],
      commonMistake:
        "Assuming depth only counts when digits appear inside parentheses (wrong — `\"(())\"` has depth `2` even with no numbers)."
    },

    /* ========================= QUESTION 220 ========================= */
    {
      number: 220,
      title: "Next Greater Element I",
      difficulty: "Easy",
      statement:
        "You are given two **distinct** integer arrays `nums1` and `nums2`, where `nums1` is a subset of `nums2`. For each element `x` in `nums1`, find `x` in `nums2` and return the **first greater element to the right** of `x` in `nums2`. If no greater element exists to its right, put `-1` for that position.",
      example: "Input:  nums1 = [4, 1, 2], nums2 = [1, 3, 4, 2]\nOutput: [-1, 3, -1]\n\nExplanation:\n4 has no greater element to its right in [1,3,4,2] → -1.\n1 has next greater element 3 → 3.\n2 has nothing to its right → -1.",
      constraints: [
        "`1 <= nums1.length <= nums2.length <= 1000`",
        "`0 <= nums1[i], nums2[i] <= 10^4`",
        "All integers in `nums1` and `nums2` are **unique**, and every element of `nums1` appears in `nums2`."
      ],
      howToThink: [
        "**Recognize the signature phrase:** \"first greater element to the right\" is the textbook trigger for a **monotonic decreasing stack**.",
        "**Decouple `nums2` from `nums1`:** First compute the next greater element for *every* number in `nums2` and store `value → nextGreater` in a `HashMap` (safe because values are unique!).",
        "**See why the stack stays decreasing:** Elements sitting in the stack are still *waiting* for a bigger number to arrive. As soon as a new number `x` is larger than `stack.peek()`, `x` is the **first** greater element for that popped item.",
        "**Answer `nums1` in one loop:** Look up `nextGreaterMap.getOrDefault(num, -1)` for each value in `nums1`."
      ],
      bruteForce: {
        approach:
          "For each element `x` in `nums1`, linearly scan `nums2` to find where `x` sits, then continue scanning right until you hit a number strictly greater than `x` (or reach the end for `-1`).",
        time: "O(n * m)",
        space: "O(1)",
        code: `class Solution {
    public int[] nextGreaterElement(int[] nums1, int[] nums2) {
        int[] ans = new int[nums1.length];
        for (int i = 0; i < nums1.length; i++) {
            int target = nums1[i];
            int foundIdx = -1;
            for (int j = 0; j < nums2.length; j++) {
                if (nums2[j] == target) {
                    foundIdx = j;
                    break;
                }
            }
            int nextGreater = -1;
            for (int j = foundIdx + 1; j < nums2.length; j++) {
                if (nums2[j] > target) {
                    nextGreater = nums2[j];
                    break;
                }
            }
            ans[i] = nextGreater;
        }
        return ans;
    }
}`
      },
      optimal: {
        approach:
          "Walk through `nums2` once with a monotonic decreasing `ArrayDeque<Integer>` stack (storing waiting values, since all values are distinct). Whenever `num > stack.peek()`, pop `smaller` and record `map.put(smaller, num)`. Push `num`. Afterward, fill `ans[i] = map.getOrDefault(nums1[i], -1)`.",
        time: "O(n + m)",
        space: "O(m)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.Map;

class Solution {
    public int[] nextGreaterElement(int[] nums1, int[] nums2) {
        Map<Integer, Integer> nextGreater = new HashMap<>();
        Deque<Integer> stack = new ArrayDeque<>(); // decreasing waiting values

        for (int num : nums2) {
            while (!stack.isEmpty() && num > stack.peek()) {
                nextGreater.put(stack.pop(), num);
            }
            stack.push(num);
        }

        int[] ans = new int[nums1.length];
        for (int i = 0; i < nums1.length; i++) {
            ans[i] = nextGreater.getOrDefault(nums1[i], -1);
        }
        return ans;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The monotonic stack resolves each waiting element the instant its first greater value appears, while the `HashMap` removes the inner search for each element of `nums1` — dropping `O(n * m)` to `O(n + m)`.",
        alternatives: [
          "**Brute force right scan (`O(n * m)`):** Actually fast enough for `1000`, but fails follow-ups where lengths hit `10^5`.",
          "**Sorting:** Destroys left-to-right positional order, so it cannot tell which greater element appears to the *right*."
        ],
        honestNote:
          "Because values in `nums2` are **guaranteed unique**, storing raw values in the stack and keying the `HashMap` by value is completely safe here. Once duplicates are allowed (like *Daily Temperatures*, Q228), always switch to storing **indices**."
      },
      dryRun: {
        setup: "Trace `nums2 = [4, 1, 3, 2, 5]` with `stack = []`, `map = {}`.",
        columns: ["num", "While loop pops & maps", "stack (bottom → top)", "map"],
        rows: [
          ["4", "none", "[4]", "{}"],
          ["1", "1 <= 4, no pop", "[4, 1]", "{}"],
          ["3", "3 > 1 → pop 1, map 1→3", "[4, 3]", "{1:3}"],
          ["2", "2 <= 3, no pop", "[4, 3, 2]", "{1:3}"],
          ["5", "5 > 2, 3, 4 → pop all, map to 5", "[5]", "{1:3, 2:5, 3:5, 4:5}"]
        ],
        result: "Look up each item of `nums1` in `map`; missing keys (like `5`) default to `-1`."
      },
      edgeCases: [
        "Strictly decreasing `nums2 = [5, 4, 3, 2]` → nothing is ever popped, `map` stays empty, every answer is `-1`.",
        "Single element `nums1 = [1], nums2 = [1]` → returns `[-1]`.",
        "Using `if` instead of `while` → misses popping multiple waiting smaller elements when a huge number like `5` arrives."
      ],
      commonMistake:
        "Using `if (!stack.isEmpty() && num > stack.peek())` instead of `while`, which leaves smaller waiting elements stuck in the stack when one large value resolves several of them at once."
    },
    /* ========================= QUESTION 221 ========================= */
    {
      number: 221,
      title: "Final Prices With a Special Discount in a Shop",
      difficulty: "Easy",
      statement:
        "You are given an integer array `prices` where `prices[i]` is the price of the `i`-th item. For item `i`, you receive a discount equal to `prices[j]`, where `j > i` is the **first index** to the right with `prices[j] <= prices[i]`. If no such `j` exists, you get no discount. Return an array of the final prices after discounts.",
      example: "Input:  prices = [8, 4, 6, 2, 3]\nOutput: [4, 2, 4, 2, 3]\n\nExplanation:\nItem 0 (8): first <= 8 is 4 → 8-4 = 4.\nItem 1 (4): first <= 4 is 2 → 4-2 = 2.\nItem 2 (6): first <= 6 is 2 → 6-2 = 4.\nItem 3 (2): none → 2.\nItem 4 (3): none → 3.",
      constraints: [
        "`1 <= prices.length <= 500`",
        "`1 <= prices[i] <= 1000`"
      ],
      howToThink: [
        "**Spot the flipped monotonic pattern:** This asks for the **next smaller or equal element to the right** — the mirror image of Next Greater Element!",
        "**Pay close attention to `<=` vs `<`:** Equal prices *do* count as a discount, so `[5, 5]` gives `[0, 5]`.",
        "**Store indices, not values:** Duplicate prices can exist, and we need to subtract `prices[i]` directly into `ans[idx]`.",
        "**Start `ans` as a copy of `prices`:** Any index still sitting in the stack at the end gets no discount, so its answer is already correct."
      ],
      bruteForce: {
        approach:
          "For each item `i`, scan right starting at `j = i + 1` until you find the first `prices[j] <= prices[i]`. Subtract `prices[j]` from `prices[i]` and break.",
        time: "O(n²)",
        space: "O(1) extra",
        code: `class Solution {
    public int[] finalPrices(int[] prices) {
        int n = prices.length;
        int[] ans = prices.clone();
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (prices[j] <= prices[i]) {
                    ans[i] = prices[i] - prices[j];
                    break;
                }
            }
        }
        return ans;
    }
}`
      },
      optimal: {
        approach:
          "Clone `prices` into `ans` and maintain a monotonic **increasing** stack of waiting indices (`ArrayDeque<Integer>`). For each index `i`, while the stack is non-empty and `prices[i] <= prices[stack.peek()]`, pop `idx` and set `ans[idx] = prices[idx] - prices[i]`. Push `i`. Leftover indices keep their original prices.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int[] finalPrices(int[] prices) {
        int n = prices.length;
        int[] ans = prices.clone();
        Deque<Integer> stack = new ArrayDeque<>(); // indices with increasing prices

        for (int i = 0; i < n; i++) {
            while (!stack.isEmpty() && prices[i] <= prices[stack.peek()]) {
                int idx = stack.pop();
                ans[idx] = prices[idx] - prices[i];
            }
            stack.push(i);
        }
        return ans;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The monotonic increasing stack resolves every earlier pricier (or equal) item in one pass, avoiding repeated rightward scans (`O(n²)` → `O(n)`).",
        alternatives: [
          "**Brute force (`O(n²)`):** Passes given `n <= 500`, but fails follow-ups with `n = 10^5`.",
          "**Sorting:** Loses index order, so you cannot tell whether a cheaper item appears to the right."
        ],
        honestNote:
          "Notice the exact symmetry with Q220: `next greater` uses a **decreasing** stack with `>`, while `next smaller or equal` uses an **increasing** stack with `<=`."
      },
      dryRun: {
        setup: "Trace on `prices = [8, 4, 6, 2, 3]`, starting `ans = [8, 4, 6, 2, 3]`, `stack = []`.",
        columns: ["i", "prices[i]", "Pops & updates", "stack (indices)", "ans"],
        rows: [
          ["0", "8", "none", "[0]", "[8, 4, 6, 2, 3]"],
          ["1", "4", "pop 0 (`4 <= 8`): `ans[0]=4`", "[1]", "[4, 4, 6, 2, 3]"],
          ["2", "6", "`6 > 4`, no pop", "[1, 2]", "[4, 4, 6, 2, 3]"],
          ["3", "2", "pop 2 (`ans[2]=4`), pop 1 (`ans[1]=2`)", "[3]", "[4, 2, 4, 2, 3]"],
          ["4", "3", "`3 > 2`, no pop", "[3, 4]", "[4, 2, 4, 2, 3]"]
        ],
        result: "Returns `[4, 2, 4, 2, 3]`."
      },
      edgeCases: [
        "Equal prices `[10, 1, 1, 6]` → the first `1` gets discounted by the second `1` to `0` → `[9, 0, 1, 6]`.",
        "Strictly increasing prices `[1, 2, 3, 4]` → no pops happen; returns original array.",
        "Single item `[5]` → returns `[5]`."
      ],
      commonMistake:
        "Writing strict `<` instead of `<=` in the `while` condition, which misses equal-price discounts like `[5, 5]` → `[0, 5]`."
    },

    /* ========================= QUESTION 222 ========================= */
    {
      number: 222,
      title: "Implement Queue using Stacks",
      difficulty: "Easy",
      statement:
        "Implement a **FIFO** (First In, First Out) queue using only **two LIFO stacks** (`push`, `pop`, `peek`, `isEmpty`). Support `push(x)` (add to back), `pop()` (remove and return from front), `peek()` (return front without removing), and `empty()` (return whether the queue is empty).",
      example: "Input:\nMyQueue q = new MyQueue();\nq.push(1); q.push(2);\nq.peek();  // returns 1\nq.pop();   // returns 1\nq.empty(); // returns false",
      constraints: [
        "`1 <= x <= 9`",
        "At most `100` calls will be made to `push`, `pop`, `peek`, and `empty`.",
        "All calls to `pop` and `peek` are valid (queue is non-empty)."
      ],
      howToThink: [
        "**Notice what reversing twice does:** Popping everything from stack `in` and pushing into stack `out` **flips LIFO into FIFO** — the oldest element ends up right on top of `out`!",
        "**Think lazily:** Don't pour `in` into `out` on *every* operation. Only transfer when `out` is **empty** and someone asks for the front (`peek` or `pop`).",
        "**Why lazy transfer is fast:** Each element moves from `in` → `out` **at most once** in its entire lifetime! So even though one single `pop()` may take `O(n)`, a sequence of `n` operations takes `O(n)` total (**amortized `O(1)`**).",
        "**Clean reuse:** Have `pop()` simply call `peek()` (to ensure `out` is loaded) and then `out.pop()`."
      ],
      bruteForce: {
        approach:
          "Make every `push(x)` take `O(n)` time: pour all elements from `s1` into `s2`, push `x` onto `s1`, then pour everything back into `s1` so the oldest item is always on top.",
        time: "O(n) push, O(1) pop/peek",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class MyQueueBrute {
    private final Deque<Integer> s1 = new ArrayDeque<>();
    private final Deque<Integer> s2 = new ArrayDeque<>();

    public void push(int x) {
        while (!s1.isEmpty()) s2.push(s1.pop());
        s1.push(x);
        while (!s2.isEmpty()) s1.push(s2.pop());
    }

    public int pop() { return s1.pop(); }
    public int peek() { return s1.peek(); }
    public boolean empty() { return s1.isEmpty(); }
}`
      },
      optimal: {
        approach:
          "Use two stacks: `in` receives all pushes in `O(1)`, and `out` serves all pops and peeks. Whenever `out` is empty during `peek()` (or `pop()`), pour every element from `in` into `out` once. `empty()` returns `true` only when **both** stacks are empty.",
        time: "O(1) amortized (O(n) worst-case single pop/peek)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class MyQueue {
    private final Deque<Integer> in = new ArrayDeque<>();
    private final Deque<Integer> out = new ArrayDeque<>();

    public void push(int x) {
        in.push(x);
    }

    public int pop() {
        moveIfNeeded();
        return out.pop();
    }

    public int peek() {
        moveIfNeeded();
        return out.peek();
    }

    public boolean empty() {
        return in.isEmpty() && out.isEmpty();
    }

    private void moveIfNeeded() {
        if (out.isEmpty()) {
            while (!in.isEmpty()) {
                out.push(in.pop());
            }
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Lazy pouring avoids shuffling all elements back and forth on every `push(x)`. Each item is pushed to `in`, moved once to `out`, and popped once — exactly 3 stack ops total per element.",
        alternatives: [
          "**Eager `push` (`O(n)` per push):** Simple, and good if reads vastly outnumber writes, but `n` consecutive pushes cost `O(n²)` instead of `O(n)`."
        ],
        honestNote:
          "Interviewers love asking the follow-up: *\"Wait, isn't `pop()` still `O(n)`?\"* Answer confidently: **worst-case** `O(n)` for one call, **amortized `O(1)`** over any sequence because each element is transferred from `in` to `out` at most once."
      },
      dryRun: {
        setup: "Trace `push(1), push(2), peek(), push(3), pop(), pop()` (stack tops on right).",
        columns: ["Call", "in", "out", "Return"],
        rows: [
          ["`push(1)`", "[1]", "[]", "-"],
          ["`push(2)`", "[1, 2]", "[]", "-"],
          ["`peek()`", "[] (poured)", "[2, 1]", "`1`"],
          ["`push(3)`", "[3]", "[2, 1]", "-"],
          ["`pop()`", "[3]", "[2]", "`1`"],
          ["`pop()`", "[3]", "[]", "`2`"]
        ],
        result: "Outputs `1, 1, 2` in exact FIFO order (`3` waits safely in `in` until `out` empties)."
      },
      edgeCases: [
        "Calling `push(3)` while `out` is still non-empty → `moveIfNeeded()` must NOT pour `3` on top of `out`, or FIFO order breaks!",
        "Calling `empty()` when `in` is empty but `out` still has elements → must check **both** stacks.",
        "Alternating `push` and `pop` → still works cleanly in `O(1)` each."
      ],
      commonMistake:
        "Pouring `in` into `out` when `out` is **not** empty, which puts newer items on top of older items and breaks FIFO order."
    },

    /* ========================= QUESTION 223 ========================= */
    {
      number: 223,
      title: "Min Stack",
      difficulty: "Medium",
      statement:
        "Design a stack that supports `push(val)`, `pop()`, `top()`, and `getMin()` (retrieving the **minimum element** currently in the stack) — all in **`O(1)` time**.",
      example: "Input:\nMinStack ms = new MinStack();\nms.push(-2); ms.push(0); ms.push(-3);\nms.getMin(); // returns -3\nms.pop();\nms.top();    // returns 0\nms.getMin(); // returns -2",
      constraints: [
        "`-2^31 <= val <= 2^31 - 1`",
        "`pop`, `top`, and `getMin` will always be called on non-empty stacks.",
        "At most `3 * 10^4` calls total."
      ],
      howToThink: [
        "**Spot the trap:** Keeping a single `int min` variable works for `push`, but breaks as soon as you `pop()` the minimum — how do you know the *previous* minimum in `O(1)`?",
        "**Think snapshot per height:** Every stack height `h` has one fixed set of elements below it, so the minimum at height `h` **never changes** while items above it come and go!",
        "**Two easy implementations:** Store `(val, minSoFar)` pairs in one stack, OR maintain a second `minStack` that pushes `val` whenever `val <= minStack.peek()` (note `<=` for duplicates!).",
        "**Careful with `Integer` equality in Java:** Never compare boxed `Integer` objects with `==` — use `popped == minStack.peek()` only after unboxing to `int`, or use `.equals()`!"
      ],
      bruteForce: {
        approach:
          "Use a normal stack and compute `getMin()` by iterating through every element in the stack whenever called.",
        time: "O(1) push/pop/top, O(n) getMin",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class MinStackBrute {
    private final Deque<Integer> stack = new ArrayDeque<>();

    public void push(int val) { stack.push(val); }
    public void pop() { stack.pop(); }
    public int top() { return stack.peek(); }

    public int getMin() {
        int min = Integer.MAX_VALUE;
        for (int v : stack) {
            if (v < min) min = v;
        }
        return min;
    }
}`
      },
      optimal: {
        approach:
          "Keep two `ArrayDeque<Integer>` stacks: `values` holds all pushed elements, and `mins` tracks the running minimum. On `push(val)`, always push to `values`, and push to `mins` if `mins` is empty or `val <= mins.peek()`. On `pop()`, pop `removed` from `values`; if `removed == mins.peek()`, pop `mins` too. `getMin()` simply returns `mins.peek()`.",
        time: "O(1) for all operations",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class MinStack {
    private final Deque<Integer> values = new ArrayDeque<>();
    private final Deque<Integer> mins = new ArrayDeque<>();

    public void push(int val) {
        values.push(val);
        if (mins.isEmpty() || val <= mins.peek()) {
            mins.push(val);
        }
    }

    public void pop() {
        int removed = values.pop();
        if (removed == mins.peek()) {
            mins.pop();
        }
    }

    public int top() {
        return values.peek();
    }

    public int getMin() {
        return mins.peek();
    }
}`
      },
      whyThisPattern: {
        removes:
          "Recording historical minimums in a parallel stack removes the `O(n)` scan on `getMin()` while handling pops and duplicates cleanly in `O(1)`.",
        alternatives: [
          "**Scanning on `getMin()` (`O(n)`):** Directly violates the `O(1)` requirement.",
          "**Single stack storing `int[]{val, minSoFar}`:** Also `O(1)` time and avoids the duplicate `<=` edge case entirely, at the cost of a small 2-element array per push.",
          "**Encoded delta trick (`2 * val - min`):** Clever `O(1)` extra-space hack, but overflows `int` easily (requires `long`) and is harder to debug in interviews."
        ],
        honestNote:
          "The two-stack approach is slightly leaner in memory when inputs aren't strictly decreasing, while the `int[]{val, minSoFar}` pair stack eliminates any risk of `mins` getting out of sync."
      },
      dryRun: {
        setup: "Trace `push(2), push(0), push(0), getMin(), pop(), getMin(), pop(), getMin()`.",
        columns: ["Call", "values", "mins", "Output"],
        rows: [
          ["`push(2)`", "[2]", "[2]", "-"],
          ["`push(0)`", "[2, 0]", "[2, 0]", "-"],
          ["`push(0)`", "[2, 0, 0]", "[2, 0, 0] (`<=` pushed!)", "-"],
          ["`getMin()`", "[2, 0, 0]", "[2, 0, 0]", "`0`"],
          ["`pop()`", "[2, 0]", "[2, 0] (one `0` popped)", "-"],
          ["`getMin()`", "[2, 0]", "[2, 0]", "`0`"],
          ["`pop()`", "[2]", "[2]", "-"],
          ["`getMin()`", "[2]", "[2]", "`2`"]
        ],
        result: "Every `getMin()` is exact and `O(1)`."
      },
      edgeCases: [
        "Duplicate minimums like `[0, 0]` → `val <= mins.peek()` must use `<=`, not `<`, otherwise popping the first `0` wipes out the second `0`'s minimum!",
        "Extreme values `Integer.MIN_VALUE` and `Integer.MAX_VALUE` → handled safely with no subtraction/overflow.",
        "In Java, comparing `values.pop() == mins.peek()` compares two `Integer` references if you don't unbox at least one side to `int` — outside `-128..127`, `==` returns `false`! Using `int removed = values.pop()` forces safe numeric unboxing."
      ],
      commonMistake:
        "Two classic Java bugs: using `<` instead of `<=` when pushing to `mins` (breaks duplicate minimums), or comparing `values.pop() == mins.peek()` as boxed `Integer` objects (fails for numbers outside `-128..127`)."
    },

    /* ========================= QUESTION 224 ========================= */
    {
      number: 224,
      title: "Evaluate Reverse Polish Notation",
      difficulty: "Medium",
      statement:
        "Evaluate an arithmetic expression given as an array of strings `tokens` in **Reverse Polish Notation** (postfix notation), where each operator (`+`, `-`, `*`, `/`) applies to the two numbers **immediately before it**. Division truncates toward zero. Return the resulting integer.",
      example: "Input:  tokens = [\"2\", \"1\", \"+\", \"3\", \"*\"]\nOutput: 9\n\nExplanation: ((2 + 1) * 3) = 9.\n\nInput:  tokens = [\"4\", \"13\", \"5\", \"/\", \"+\"]\nOutput: 6\n\nExplanation: (4 + (13 / 5)) = 4 + 2 = 6.",
      constraints: [
        "`1 <= tokens.length <= 10^4`",
        "`tokens[i]` is either `+`, `-`, `*`, `/`, or an integer in `[-200, 200]`.",
        "The expression is always valid, no division by zero occurs, and all intermediate results fit in a 32-bit signed `int`."
      ],
      howToThink: [
        "**Notice why postfix needs no parentheses:** Every time an operator appears, its two operands are **guaranteed to be the two most recent numbers** (or sub-expression results).",
        "**Exact LIFO match:** Push numbers onto a stack; on an operator, pop the top two, compute, and push the result back.",
        "**Watch operand order for `-` and `/`:** The **first** value you pop is the **right** operand (`b`), and the **second** value you pop is the **left** operand (`a`). Compute `a - b` and `a / b`!",
        "**Java division note:** Java's `/` already truncates toward zero (e.g., `-3 / 2 == -1`), matching the requirement directly."
      ],
      bruteForce: {
        approach:
          "Repeatedly scan the token list to find the first operator at index `i`, compute `tokens[i-2] op tokens[i-1]`, replace the three tokens with the result string, and restart the scan until one token remains.",
        time: "O(n²)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    public int evalRPN(String[] tokens) {
        List<String> list = new ArrayList<>(Arrays.asList(tokens));
        while (list.size() > 1) {
            for (int i = 0; i < list.size(); i++) {
                String t = list.get(i);
                if (t.equals("+") || t.equals("-") || t.equals("*") || t.equals("/")) {
                    int a = Integer.parseInt(list.get(i - 2));
                    int b = Integer.parseInt(list.get(i - 1));
                    int res = t.equals("+") ? a + b : t.equals("-") ? a - b : t.equals("*") ? a * b : a / b;
                    list.set(i - 2, String.valueOf(res));
                    list.remove(i);
                    list.remove(i - 1);
                    break;
                }
            }
        }
        return Integer.parseInt(list.get(0));
    }
}`
      },
      optimal: {
        approach:
          "Use an `ArrayDeque<Integer>` stack. Loop over `tokens`: if the token is an operator, pop `b` first and `a` second, apply `a op b`, and push the result. Otherwise, parse the integer and push it. At the end, the single remaining element on the stack is the answer.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int evalRPN(String[] tokens) {
        Deque<Integer> stack = new ArrayDeque<>();
        for (String token : tokens) {
            switch (token) {
                case "+":
                    stack.push(stack.pop() + stack.pop());
                    break;
                case "*":
                    stack.push(stack.pop() * stack.pop());
                    break;
                case "-": {
                    int b = stack.pop();
                    int a = stack.pop();
                    stack.push(a - b);
                    break;
                }
                case "/": {
                    int b = stack.pop();
                    int a = stack.pop();
                    stack.push(a / b);
                    break;
                }
                default:
                    stack.push(Integer.parseInt(token));
            }
        }
        return stack.pop();
    }
}`
      },
      whyThisPattern: {
        removes:
          "The stack holds pending operands so every operator evaluates in `O(1)` without scanning or shifting a list (`O(n²)` → `O(n)`).",
        alternatives: [
          "**In-place list reduction (`O(n²)`):** Shifts elements on every removal and parses/stringifies intermediate results repeatedly.",
          "**Recursive parsing from the back:** Possible, though iterative stack evaluation is cleaner, uses no call stack overflow risk, and matches RPN's left-to-right definition."
        ],
        honestNote:
          "Notice that `switch` handles negative numbers like `\"-11\"` cleanly because `\"-11\"` does not equal `\"-\"`, so it falls into `default` and parses as `-11`."
      },
      dryRun: {
        setup: "Trace on `[\"4\", \"13\", \"5\", \"/\", \"+\"]`.",
        columns: ["token", "Action", "stack (bottom → top)"],
        rows: [
          ["`\"4\"`", "Push 4", "[4]"],
          ["`\"13\"`", "Push 13", "[4, 13]"],
          ["`\"5\"`", "Push 5", "[4, 13, 5]"],
          ["`\"/\"`", "Pop `b=5`, `a=13` → push `13 / 5 = 2`", "[4, 2]"],
          ["`\"+\"`", "Pop `2`, `4` → push `4 + 2 = 6`", "[6]"]
        ],
        result: "Returns `6`."
      },
      edgeCases: [
        "Single number `[\"42\"]` → pushed and immediately popped → returns `42`.",
        "Negative operand like `\"-3\"` → must not be misidentified as the minus operator `\"-\"`.",
        "Negative division like `[\"13\", \"-5\", \"/\"]` → Java integer division gives `-2` (truncated toward zero)."
      ],
      commonMistake:
        "Writing `stack.push(stack.pop() - stack.pop())` or `stack.pop() / stack.pop()`, which reverses the operands (`b - a` and `b / a` instead of `a - b` and `a / b`)."
    },

    /* ========================= QUESTION 225 ========================= */
    {
      number: 225,
      title: "Decode String",
      difficulty: "Medium",
      statement:
        "Given an encoded string `s`, return its decoded string. The encoding rule is `k[encoded_string]`, where the `encoded_string` inside the square brackets is repeated **exactly `k` times**. Brackets can be **nested** arbitrarily deep, and `k` is a positive integer (possibly multiple digits, like `12[a]`).",
      example: "Input:  s = \"3[a2[c]]\"\nOutput: \"accaccacc\"\n\nInput:  s = \"2[abc]3[cd]ef\"\nOutput: \"abcabccdcdcdef\"",
      constraints: [
        "`1 <= s.length <= 30`",
        "`1 <= k <= 300`",
        "`s` is always valid, contains lowercase English letters, digits, and square brackets, and output length <= `10^5`."
      ],
      howToThink: [
        "**Watch what happens at `[`:** When you see `3[a2[c]]`, you have to **pause** building the outer string (`\"a\"`) and remember its repeat count (`2`) while you decode the inner string (`\"c\"`).",
        "**LIFO pausing = two stacks:** Keep `countStack` for repeat numbers and `stringStack` for the paused `StringBuilder` prefix built right before `[`.",
        "**Handle multi-digit `k`:** Build `k = k * 10 + (c - '0')` as long as you see digits, and reset `k = 0` after pushing on `[`.",
        "**Watch what happens at `]`:** Pop `repeat = countStack.pop()` and `prev = stringStack.pop()`. Append `curr` (the inner decoded string) `repeat` times to `prev`, then set `curr = prev`!"
      ],
      bruteForce: {
        approach:
          "Repeatedly find the **innermost** `[` (or the first `]` and scan left to its matching `[`), parse the number before it, expand that chunk, and splice it back into the string until no brackets remain.",
        time: "O(maxOutput * depth)",
        space: "O(maxOutput)",
        code: `class Solution {
    public String decodeString(String s) {
        StringBuilder sb = new StringBuilder(s);
        while (true) {
            int close = sb.indexOf("]");
            if (close == -1) break;
            int open = close - 1;
            while (sb.charAt(open) != '[') open--;

            int kStart = open - 1;
            while (kStart >= 0 && Character.isDigit(sb.charAt(kStart))) kStart--;
            int k = Integer.parseInt(sb.substring(kStart + 1, open));
            String chunk = sb.substring(open + 1, close);

            StringBuilder expanded = new StringBuilder();
            for (int i = 0; i < k; i++) expanded.append(chunk);
            sb.replace(kStart + 1, close + 1, expanded.toString());
        }
        return sb.toString();
    }
}`
      },
      optimal: {
        approach:
          "Maintain `countStack`, `stringStack`, `curr = new StringBuilder()`, and `num = 0`. On a digit, accumulate `num = num * 10 + (c - '0')`. On `'['`, push `num` and `curr` onto their stacks and reset `num = 0` and `curr = new StringBuilder()`. On `']'`, pop `repeat` and `prev`, append `curr` to `prev` `repeat` times, and set `curr = prev`. On a letter, append `c` to `curr`.",
        time: "O(outputLength)",
        space: "O(outputLength)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public String decodeString(String s) {
        Deque<Integer> countStack = new ArrayDeque<>();
        Deque<StringBuilder> stringStack = new ArrayDeque<>();
        StringBuilder curr = new StringBuilder();
        int num = 0;

        for (char c : s.toCharArray()) {
            if (Character.isDigit(c)) {
                num = num * 10 + (c - '0');
            } else if (c == '[') {
                countStack.push(num);
                stringStack.push(curr);
                num = 0;
                curr = new StringBuilder();
            } else if (c == ']') {
                int repeat = countStack.pop();
                StringBuilder prev = stringStack.pop();
                for (int i = 0; i < repeat; i++) {
                    prev.append(curr);
                }
                curr = prev;
            } else {
                curr.append(c);
            }
        }
        return curr.toString();
    }
}`
      },
      whyThisPattern: {
        removes:
          "Two stacks pause and resume arbitrarily nested brackets in a single pass, avoiding repeated string scanning and shifting after every bracket expansion.",
        alternatives: [
          "**Innermost-bracket `replace()`:** Easy to visualize, but repeatedly shifts huge expanded strings in memory when deeply nested.",
          "**Recursion with a shared index pointer:** Equally clean in `O(outputLength)` time; iterative stacks simply avoid recursion depth limits."
        ],
        honestNote:
          "Note that `O(outputLength)` is the theoretical lower bound for *any* solution, because you literally have to write every character of the decoded output."
      },
      dryRun: {
        setup: "Trace on `s = \"3[a2[c]]\"`.",
        columns: ["c", "num", "curr", "countStack", "stringStack"],
        rows: [
          ["`3`", "3", "`\"\"`", "[]", "[]"],
          ["`[`", "0", "`\"\"`", "[3]", "[`\"\"`]"],
          ["`a`", "0", "`\"a\"`", "[3]", "[`\"\"`]"],
          ["`2`", "2", "`\"a\"`", "[3]", "[`\"\"`]"],
          ["`[`", "0", "`\"\"`", "[3, 2]", "[`\"\"`, `\"a\"`]"],
          ["`c`", "0", "`\"c\"`", "[3, 2]", "[`\"\"`, `\"a\"`]"],
          ["`]`", "0", "`\"acc\"`", "[3]", "[`\"\"`]"],
          ["`]`", "0", "`\"accaccacc\"`", "[]", "[]"]
        ],
        result: "Returns `\"accaccacc\"`."
      },
      edgeCases: [
        "Multi-digit repeat count like `\"12[a]\"` → `num = num * 10 + (c - '0')` builds `12` properly.",
        "Plain letters with no brackets like `\"abc\"` or trailing `\"2[a]bc\"` → appended straight into `curr`.",
        "Mutating `curr` instead of allocating a `new StringBuilder()` on `'['` → corrupts the saved prefix still sitting on `stringStack`!"
      ],
      commonMistake:
        "Calling `curr.setLength(0)` on `'['` instead of `curr = new StringBuilder()` — because `stringStack` holds a *reference* to `curr`, clearing it erases the saved outer string!"
    },

    /* ========================= QUESTION 226 ========================= */
    {
      number: 226,
      title: "Asteroid Collision",
      difficulty: "Medium",
      statement:
        "You are given an integer array `asteroids` representing asteroids in a row. The absolute value is the asteroid's **size**, and the sign is its **direction** (`+` moves right, `-` moves left). All move at the same speed. When two meet, the smaller explodes; if they are equal, **both** explode. Asteroids moving in the same direction (or away from each other) never collide. Return the surviving asteroids.",
      example: "Input:  asteroids = [5, 10, -5]\nOutput: [5, 10]\n\nInput:  asteroids = [8, -8]\nOutput: []\n\nInput:  asteroids = [10, 2, -5]\nOutput: [10]",
      constraints: [
        "`2 <= asteroids.length <= 10^4`",
        "`-1000 <= asteroids[i] <= 1000`",
        "`asteroids[i] != 0`"
      ],
      howToThink: [
        "**Check the ONLY way two asteroids collide:** The left asteroid must move **right (`> 0`)** AND the right asteroid must move **left (`< 0`)**. Every other combo (`+,+`, `-,-`, `-,+`) never collides!",
        "**Watch chain collisions:** A huge left-moving asteroid like `-10` can smash through several smaller right-moving asteroids (`[2, 5, 8, -10]` → `[-10]`).",
        "**Use a stack of surviving asteroids:** While `!stack.isEmpty() && stack.peek() > 0 && a < 0`, simulate the clash using a `boolean alive = true` flag.",
        "**Handle all 3 clash outcomes cleanly:** If `stack.peek() < -a`, top explodes (`pop`) and keep checking; if `stack.peek() == -a`, both explode (`pop`, `alive = false`, `break`); if `stack.peek() > -a`, incoming explodes (`alive = false`, `break`)."
      ],
      bruteForce: {
        approach:
          "Put asteroids in a list and repeatedly scan for any adjacent colliding pair (`left > 0 && right < 0`), resolve that collision, remove the destroyed asteroid(s), and restart until no colliding pair remains.",
        time: "O(n²)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public int[] asteroidCollision(int[] asteroids) {
        List<Integer> list = new ArrayList<>();
        for (int a : asteroids) list.add(a);

        boolean collided = true;
        while (collided) {
            collided = false;
            for (int i = 0; i + 1 < list.size(); i++) {
                int left = list.get(i), right = list.get(i + 1);
                if (left > 0 && right < 0) {
                    if (left < -right) {
                        list.remove(i);
                    } else if (left == -right) {
                        list.remove(i + 1);
                        list.remove(i);
                    } else {
                        list.remove(i + 1);
                    }
                    collided = true;
                    break;
                }
            }
        }
        return list.stream().mapToInt(Integer::intValue).toArray();
    }
}`
      },
      optimal: {
        approach:
          "Process asteroids left to right using an `ArrayDeque<Integer>` stack (or a primitive `int[]` array with a `top` pointer to avoid reversing!). Only collide while `!stack.isEmpty() && stack.peek() > 0 && a < 0`. Use an `alive` boolean so the incoming asteroid is pushed only if it survives all collisions. Finally copy the stack into an `int[]` from back to front.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int[] asteroidCollision(int[] asteroids) {
        Deque<Integer> stack = new ArrayDeque<>();
        for (int a : asteroids) {
            boolean alive = true;
            while (alive && a < 0 && !stack.isEmpty() && stack.peek() > 0) {
                int top = stack.peek();
                if (top < -a) {
                    stack.pop(); // top explodes; incoming keeps going
                } else if (top == -a) {
                    stack.pop(); // both explode
                    alive = false;
                } else {
                    alive = false; // incoming explodes
                }
            }
            if (alive) {
                stack.push(a);
            }
        }

        int[] result = new int[stack.size()];
        for (int i = result.length - 1; i >= 0; i--) {
            result[i] = stack.pop();
        }
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Each asteroid is pushed once and popped at most once, handling chain-reaction crashes in `O(n)` instead of repeatedly rescanning and shifting a list (`O(n²)`).",
        alternatives: [
          "**Primitive `int[] stack` with `int size = 0`:** Same `O(n)` algorithm and lets you return `Arrays.copyOf(stack, size)` directly with zero boxing or reverse-fill loop."
        ],
        honestNote:
          "The `boolean alive` flag makes the three collision cases impossible to tangle up — write it out cleanly like this in interviews instead of stuffing nested `if/else` flags."
      },
      dryRun: {
        setup: "Trace on `asteroids = [10, 2, -5, -10]`.",
        columns: ["a", "While loop collisions", "alive?", "stack (bottom → top)"],
        rows: [
          ["10", "empty stack", "true", "[10]"],
          ["2", "`a > 0`, no collision", "true", "[10, 2]"],
          ["-5", "`2 < 5` → pop `2`; `10 > 5` → `-5` explodes", "false", "[10]"],
          ["-10", "`10 == 10` → pop `10`, both explode", "false", "[]"]
        ],
        result: "Returns `[]`."
      },
      edgeCases: [
        "Negative followed by positive `[-2, -1, 1, 2]` → moving **away** from each other, zero collisions! Returns `[-2, -1, 1, 2]`.",
        "Large left-mover wipes out everything `[1, 2, 3, -10]` → returns `[-10]`.",
        "Popping `stack` directly forward (`i = 0..n-1`) → reverses the final answer! Always fill `result` from `length - 1` down to `0`."
      ],
      commonMistake:
        "Checking `stack.peek() * a < 0` for collision — that wrongly collides `[-5, 10]` even though `-5` is flying left and `10` is flying right, away from each other!"
    },

    /* ========================= QUESTION 227 ========================= */
    {
      number: 227,
      title: "Simplify Path",
      difficulty: "Medium",
      statement:
        "Given an absolute Unix-style file path `path` (starting with `'/'`), convert it to its **canonical simplified path**: single `'/'` separators, no trailing `'/'` (unless root `\"/\"`), resolve `'.'` (current folder, skip) and `'..'` (parent folder, pop if possible), and treat any other sequence (including `'...'` or `'a..b'`) as a **valid folder name**.",
      example: "Input:  path = \"/home/user/Documents/../Pictures\"\nOutput: \"/home/user/Pictures\"\n\nInput:  path = \"/../\"\nOutput: \"/\"",
      constraints: [
        "`1 <= path.length <= 3000`",
        "`path` consists of English letters, digits, `'.'`, `'/'`, or `'_'`.",
        "`path` starts with `'/'`."
      ],
      howToThink: [
        "**Split by `'/'`:** Splitting collapses consecutive slashes into empty strings `\"\"` which you simply skip.",
        "**Classify every token into 3 buckets:** `\"\"` or `\".\"` → ignore; `\"..\"` → pop last folder if stack is non-empty; anything else → push folder name!",
        "**Watch valid weird names:** `\"...\"` and `\".hidden\"` are real folder names, NOT parent/current markers — only exact `\".\"` and `\"..\"` are special.",
        "**Build the output in forward order:** Remember `ArrayDeque.pop()` gives LIFO order, so iterate bottom-to-top using `descendingIterator()` or build with `String.join` / prepend!"
      ],
      bruteForce: {
        approach:
          "Build a dynamic list of directory names after splitting by `'/'`, and whenever you encounter `\"..\"`, delete the previous non-special entry by scanning backwards.",
        time: "O(n²)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public String simplifyPath(String path) {
        String[] parts = path.split("/");
        List<String> dirs = new ArrayList<>();
        for (String part : parts) {
            if (part.isEmpty() || part.equals(".")) continue;
            if (part.equals("..")) {
                if (!dirs.isEmpty()) dirs.remove(dirs.size() - 1);
            } else {
                dirs.add(part);
            }
        }
        return "/" + String.join("/", dirs);
    }
}`
      },
      optimal: {
        approach:
          "Split `path` on `'/'` and process tokens with an `ArrayDeque<String>` stack. Skip empty strings and `\".\"`; on `\"..\"`, pop if non-empty; otherwise push the folder name. After the loop, if the stack is empty return `\"/\"`. Otherwise iterate from bottom to top using `stack.descendingIterator()` (or pop into a list and reverse) and prefix each folder with `'/'`.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Iterator;

class Solution {
    public String simplifyPath(String path) {
        Deque<String> stack = new ArrayDeque<>();
        for (String part : path.split("/")) {
            if (part.isEmpty() || part.equals(".")) {
                continue;
            } else if (part.equals("..")) {
                if (!stack.isEmpty()) {
                    stack.pop();
                }
            } else {
                stack.push(part);
            }
        }

        if (stack.isEmpty()) {
            return "/";
        }
        StringBuilder sb = new StringBuilder();
        Iterator<String> it = stack.descendingIterator();
        while (it.hasNext()) {
            sb.append('/').append(it.next());
        }
        return sb.toString();
    }
}`
      },
      whyThisPattern: {
        removes:
          "A stack naturally represents active parent folders from root down to the current folder, so every `\"..\"` simply pops the most recent directory in `O(1)`.",
        alternatives: [
          "**`ArrayList` used as a stack:** Equally `O(n)` time and lets you return `\"/\" + String.join(\"/\", list)` in one clean line (very popular Java interview choice!).",
          "**Depth counter (like Q217):** Fails here because we must reconstruct the exact remaining folder names, not just count them."
        ],
        honestNote:
          "Whether you use `ArrayDeque` + `descendingIterator()` or `ArrayList` + `remove(size - 1)` + `String.join`, both run in clean `O(n)` time and space. Pick the one you won't reverse accidentally!"
      },
      dryRun: {
        setup: "Trace on `path = \"/a/./b/../../c/\"` (`split(\"/\")` → `[\"\", \"a\", \".\", \"b\", \"..\", \"..\", \"c\"]`).",
        columns: ["part", "Action", "stack (bottom → top)"],
        rows: [
          ["`\"\"`", "Skip", "[]"],
          ["`\"a\"`", "Push `\"a\"`", "[`a`]"],
          ["`\".\"`", "Skip", "[`a`]"],
          ["`\"b\"`", "Push `\"b\"`", "[`a`, `b`]"],
          ["`\"..\"`", "Pop `\"b\"`", "[`a`]"],
          ["`\"..\"`", "Pop `\"a\"`", "[]"],
          ["`\"c\"`", "Push `\"c\"`", "[`c`]"]
        ],
        result: "Iterating bottom → top gives `\"/c\"`."
      },
      edgeCases: [
        "Root with extra `\"..\"` like `\"/../../\"` → stack stays empty, returns `\"/\"`.",
        "Three dots `\"/.../\"` → valid folder name, returns `\"/...\"`.",
        "Multiple slashes `\"/home//foo/\"` → empty tokens skipped, returns `\"/home/foo\"`."
      ],
      commonMistake:
        "Using `String.join(\"/\", stack)` directly on an `ArrayDeque` after calling `push()` — `ArrayDeque`'s normal iterator goes **top-to-bottom**, producing `\"/c/b/a\"` instead of `\"/a/b/c\"`!"
    },

    /* ========================= QUESTION 228 ========================= */
    {
      number: 228,
      title: "Daily Temperatures",
      difficulty: "Medium",
      statement:
        "Given an array of daily temperatures `temperatures`, return an array `answer` where `answer[i]` is the number of days you have to wait after day `i` to get a **strictly warmer** temperature. If no future warmer day exists, set `answer[i] = 0`.",
      example: "Input:  temperatures = [73, 74, 75, 71, 69, 72, 76, 73]\nOutput: [1, 1, 4, 2, 1, 1, 0, 0]\n\nExplanation: From day 2 (75°), the next warmer day is day 6 (76°), so 6 - 2 = 4 days later.",
      constraints: [
        "`1 <= temperatures.length <= 10^5`",
        "`30 <= temperatures[i] <= 100`"
      ],
      howToThink: [
        "**Spot the exact trigger:** \"How many days until a **strictly warmer** temperature\" = **distance to the next greater element**!",
        "**Why you MUST store indices:** Both temperatures can repeat AND we need the distance `i - prevIdx`, not the warmer temperature itself.",
        "**Trace the monotonic invariant:** Keep a stack of day indices whose temperatures are **decreasing** (weakly decreasing, since equal temperatures don't trigger a pop).",
        "**Default value is already 0:** Java initializes `new int[n]` to all zeros, so any day still waiting on the stack when the loop ends automatically stays `0`."
      ],
      bruteForce: {
        approach:
          "For each day `i`, scan forward through future days `j = i + 1 .. n - 1` until `temperatures[j] > temperatures[i]`, and store `j - i`.",
        time: "O(n²)",
        space: "O(1) extra",
        code: `class Solution {
    public int[] dailyTemperatures(int[] temperatures) {
        int n = temperatures.length;
        int[] ans = new int[n];
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (temperatures[j] > temperatures[i]) {
                    ans[i] = j - i;
                    break;
                }
            }
        }
        return ans;
    }
}`
      },
      optimal: {
        approach:
          "Maintain a monotonic decreasing `ArrayDeque<Integer>` stack of day indices waiting for a warmer day. For each day `i`, while `!stack.isEmpty() && temperatures[i] > temperatures[stack.peek()]`, pop `prev` and record `ans[prev] = i - prev`. Then push `i`.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int[] dailyTemperatures(int[] temperatures) {
        int n = temperatures.length;
        int[] ans = new int[n];
        Deque<Integer> stack = new ArrayDeque<>(); // indices with decreasing temps

        for (int i = 0; i < n; i++) {
            while (!stack.isEmpty() && temperatures[i] > temperatures[stack.peek()]) {
                int prev = stack.pop();
                ans[prev] = i - prev;
            }
            stack.push(i);
        }
        return ans;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Every day waits in the stack until the *first* warmer day pops it in `O(1)`. Since each index enters and leaves the stack at most once, the brute-force `O(n²)` forward scan drops to `O(n)`.",
        alternatives: [
          "**Brute force (`O(n²)`):** Times out at `n = 10^5` on decreasing inputs like `[100, 99, 98, ...]`, which trigger ~5 billion comparisons.",
          "**Right-to-left jump table (`O(n)` time, `O(1)` extra space):** Uses already-computed `ans[j]` values to leap past cooler days — awesome optimization follow-up once you've nailed the stack version!"
        ],
        honestNote:
          "If an interviewer asks you *one* monotonic stack problem to prove you truly get the pattern, **Daily Temperatures** is the classic choice. Write it cleanly with indices and explain amortized `O(n)` clearly."
      },
      dryRun: {
        setup: "Trace on `[73, 74, 75, 71, 69, 72, 76, 73]`, `ans = [0,0,0,0,0,0,0,0]`.",
        columns: ["i (temp)", "Pops & updates", "stack (indices)", "ans"],
        rows: [
          ["0 (73)", "none", "[0]", "[0,0,0,0,0,0,0,0]"],
          ["1 (74)", "pop 0 → `ans[0]=1`", "[1]", "[1,0,0,0,0,0,0,0]"],
          ["2 (75)", "pop 1 → `ans[1]=1`", "[2]", "[1,1,0,0,0,0,0,0]"],
          ["3 (71)", "none", "[2, 3]", "[1,1,0,0,0,0,0,0]"],
          ["4 (69)", "none", "[2, 3, 4]", "[1,1,0,0,0,0,0,0]"],
          ["5 (72)", "pop 4 (`1`), pop 3 (`2`)", "[2, 5]", "[1,1,0,2,1,0,0,0]"],
          ["6 (76)", "pop 5 (`1`), pop 2 (`4`)", "[6]", "[1,1,4,2,1,1,0,0]"],
          ["7 (73)", "none", "[6, 7]", "[1,1,4,2,1,1,0,0]"]
        ],
        result: "Returns `[1, 1, 4, 2, 1, 1, 0, 0]`."
      },
      edgeCases: [
        "Equal consecutive temperatures `[70, 70, 71]` → must use strict `>`, so both `70`s wait until `71` → `[2, 1, 0]`.",
        "Strictly decreasing `[80, 70, 60]` → returns `[0, 0, 0]`.",
        "Single day `[75]` → returns `[0]`."
      ],
      commonMistake:
        "Using `>=` instead of `>` (treating an equal temperature as warmer) or pushing `temperatures[i]` onto the stack instead of index `i` (making `i - prev` impossible)."
    },
    /* ========================= QUESTION 229 ========================= */
    {
      number: 229,
      title: "Next Greater Element II",
      difficulty: "Medium",
      statement:
        "Given a **circular** integer array `nums` (the next element after `nums[n - 1]` wraps around to `nums[0]`), return the **next greater number** for every element in `nums`. If no greater number exists anywhere in the array, put `-1`.",
      example: "Input:  nums = [1, 2, 1]\nOutput: [2, -1, 2]\n\nExplanation:\nIndex 0 (1) → next greater is 2.\nIndex 1 (2) → no greater element exists → -1.\nIndex 2 (1) → wraps around to index 0 (1), then index 1 (2) → 2.",
      constraints: [
        "`1 <= nums.length <= 10^4`",
        "`-10^9 <= nums[i] <= 10^9`"
      ],
      howToThink: [
        "**Notice what makes this different from Q220:** Duplicates are allowed AND the array wraps around once.",
        "**Handle circularity cleanly:** Loop `i` from `0` to `2 * n - 1` and access `nums[i % n]` — that simulates concatenating `nums` with itself **without copying the array**!",
        "**Push indices only during the first pass (`i < n`):** In the second pass (`i >= n`), we are only trying to *resolve* elements that are still waiting from the first pass — we don't need to re-push them.",
        "**Store indices & prefill `-1`:** Initialize `ans` with `Arrays.fill(ans, -1)` so the maximum element(s) remain `-1` automatically."
      ],
      bruteForce: {
        approach:
          "For each index `i`, walk up to `n - 1` steps forward using `(i + step) % n` and stop at the first element strictly greater than `nums[i]`.",
        time: "O(n²)",
        space: "O(1) extra",
        code: `import java.util.Arrays;

class Solution {
    public int[] nextGreaterElements(int[] nums) {
        int n = nums.length;
        int[] ans = new int[n];
        Arrays.fill(ans, -1);

        for (int i = 0; i < n; i++) {
            for (int step = 1; step < n; step++) {
                int j = (i + step) % n;
                if (nums[j] > nums[i]) {
                    ans[i] = nums[j];
                    break;
                }
            }
        }
        return ans;
    }
}`
      },
      optimal: {
        approach:
          "Initialize `ans` to `-1` and keep a monotonic decreasing stack of waiting indices (`ArrayDeque<Integer>`). Loop `i` from `0` to `2 * n - 1`: let `num = nums[i % n]`; while the stack is non-empty and `num > nums[stack.peek()]`, pop `idx` and set `ans[idx] = num`. Only push `i` when `i < n`.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;

class Solution {
    public int[] nextGreaterElements(int[] nums) {
        int n = nums.length;
        int[] ans = new int[n];
        Arrays.fill(ans, -1);
        Deque<Integer> stack = new ArrayDeque<>(); // indices from 0..n-1

        for (int i = 0; i < 2 * n; i++) {
            int num = nums[i % n];
            while (!stack.isEmpty() && num > nums[stack.peek()]) {
                ans[stack.pop()] = num;
            }
            if (i < n) {
                stack.push(i);
            }
        }
        return ans;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The monotonic decreasing stack removes repeated wrap-around scans (`O(n²)` → `O(n)`), while the `2 * n` index loop with `% n` avoids duplicating the array in memory.",
        alternatives: [
          "**Physically duplicating `nums` into a `2n` array:** Same `O(n)` time, just wastes extra array allocation.",
          "**Brute force (`O(n²)`):** Times out on decreasing arrays of length `10^4`."
        ],
        honestNote:
          "This `for (i = 0; i < 2 * n; i++)` + `if (i < n) stack.push(i)` template is a must-know pattern for any circular \"next greater/smaller\" problem."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 2, 1]` (`n = 3`, `i = 0..5`), `ans = [-1, -1, -1]`.",
        columns: ["i", "i % n", "num", "Pops & updates", "stack (indices)", "ans"],
        rows: [
          ["0", "0", "1", "none; push 0", "[0]", "[-1, -1, -1]"],
          ["1", "1", "2", "pop 0 → `ans[0]=2`; push 1", "[1]", "[2, -1, -1]"],
          ["2", "2", "1", "none; push 2", "[1, 2]", "[2, -1, -1]"],
          ["3", "0", "1", "`1 > 1` false; no push", "[1, 2]", "[2, -1, -1]"],
          ["4", "1", "2", "pop 2 → `ans[2]=2`; no push", "[1]", "[2, -1, 2]"],
          ["5", "2", "1", "none; no push", "[1]", "[2, -1, 2]"]
        ],
        result: "Returns `[2, -1, 2]`."
      },
      edgeCases: [
        "All elements equal `[5, 5, 5]` → strict `>` never pops anything → returns `[-1, -1, -1]`.",
        "Single element `[7]` → returns `[-1]`.",
        "Strictly decreasing `[5, 4, 3, 2, 1]` → wraps around so `4, 3, 2, 1` all resolve to `5` → `[-1, 5, 5, 5, 5]`."
      ],
      commonMistake:
        "Pushing `i` unconditionally even when `i >= n`, which causes `nums[stack.peek()]` to throw `ArrayIndexOutOfBoundsException`!"
    },

    /* ========================= QUESTION 230 ========================= */
    {
      number: 230,
      title: "Online Stock Span",
      difficulty: "Medium",
      statement:
        "Design a `StockSpanner` class that receives daily stock prices one at a time via `next(int price)`. Return the **span** of today's price: the maximum number of **consecutive days** (ending today and going backwards) where the stock price was **less than or equal to** today's price.",
      example: "Input:\nStockSpanner sp = new StockSpanner();\nsp.next(100); // 1\nsp.next(80);  // 1\nsp.next(60);  // 1\nsp.next(70);  // 2  (60, 70)\nsp.next(60);  // 1\nsp.next(75);  // 4  (60, 70, 60, 75)\nsp.next(85);  // 6  (80, 60, 70, 60, 75, 85)",
      constraints: [
        "`1 <= price <= 10^5`",
        "At most `10^4` calls will be made to `next`."
      ],
      howToThink: [
        "**Notice this is online (streaming):** You don't have the whole array upfront — prices arrive one by one.",
        "**Find the span by collapsing dominated history:** If yesterday was `60` (span 1) and today is `70`, any future day `>= 70` is *automatically* `>= 60` too! You can **absorb** `60`'s span into `70`'s span (`span = 1 + 1 = 2`) and forget `60` forever.",
        "**Store `(price, span)` pairs in a monotonic decreasing stack:** While `!stack.isEmpty() && stack.peek()[0] <= price`, pop and add `stack.pop()[1]` to today's `span`.",
        "**Confirm amortized `O(1)`:** Each day is pushed once and popped at most once across the entire lifetime of the object!"
      ],
      bruteForce: {
        approach:
          "Store every historical price in an `ArrayList<Integer>`. On each `next(price)`, walk backwards counting consecutive days with `prices.get(i) <= price`.",
        time: "O(n) per next() call (O(n²) total)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.List;

class StockSpannerBrute {
    private final List<Integer> prices = new ArrayList<>();

    public int next(int price) {
        prices.add(price);
        int span = 0;
        for (int i = prices.size() - 1; i >= 0 && prices.get(i) <= price; i--) {
            span++;
        }
        return span;
    }
}`
      },
      optimal: {
        approach:
          "Keep a monotonic strictly decreasing stack of `int[]{price, span}` pairs. On `next(price)`, start `span = 1`. While `!stack.isEmpty() && stack.peek()[0] <= price`, pop and add its span to `span`. Push `new int[]{price, span}` and return `span`.",
        time: "O(1) amortized per call (O(n) total)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class StockSpanner {
    private final Deque<int[]> stack = new ArrayDeque<>(); // {price, span}

    public int next(int price) {
        int span = 1;
        while (!stack.isEmpty() && stack.peek()[0] <= price) {
            span += stack.pop()[1];
        }
        stack.push(new int[]{price, span});
        return span;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Compressing absorbed days into a single `{price, span}` pair removes the repeated backward scan over long non-decreasing stretches, cutting total time across `n` calls from `O(n²)` to `O(n)`.",
        alternatives: [
          "**Scanning `ArrayList` backwards:** Hits `O(n²)` on strictly increasing prices like `[1, 2, 3, ..., 10000]`.",
          "**Storing `(price, dayIndex)` instead of `(price, span)`:** Also `O(1)` amortized! You compute `day - stack.peek()[1]` (or `day + 1` if empty), which saves adding spans manually."
        ],
        honestNote:
          "Storing `{price, span}` is wonderfully self-contained — no `day` counter needed, and super easy to explain in an interview."
      },
      dryRun: {
        setup: "Trace `next` calls: `100, 80, 60, 70, 60, 75, 85`.",
        columns: ["price", "Popped pairs", "Computed span", "stack (bottom → top)"],
        rows: [
          ["100", "none", "1", "[(100,1)]"],
          ["80", "none", "1", "[(100,1), (80,1)]"],
          ["60", "none", "1", "[(100,1), (80,1), (60,1)]"],
          ["70", "(60,1)", "1+1 = 2", "[(100,1), (80,1), (70,2)]"],
          ["60", "none", "1", "[(100,1), (80,1), (70,2), (60,1)]"],
          ["75", "(60,1), (70,2)", "1+1+2 = 4", "[(100,1), (80,1), (75,4)]"],
          ["85", "(75,4), (80,1)", "1+4+1 = 6", "[(100,1), (85,6)]"]
        ],
        result: "Returns `1, 1, 1, 2, 1, 4, 6`."
      },
      edgeCases: [
        "All equal prices `[50, 50, 50]` → `<=` absorbs previous equal days → spans are `1, 2, 3`.",
        "Strictly increasing `[10, 20, 30]` → stack always holds 1 element; spans are `1, 2, 3`.",
        "Strictly decreasing `[30, 20, 10]` → nothing pops; spans are `1, 1, 1`."
      ],
      commonMistake:
        "Using strict `<` instead of `<=` in `stack.peek()[0] <= price`, which forgets that consecutive days with the **same** price count toward the span."
    },

    /* ========================= QUESTION 231 ========================= */
    {
      number: 231,
      title: "Car Fleet",
      difficulty: "Medium",
      statement:
        "There are `n` cars heading toward a single destination at mile `target` on a **one-lane road** (no passing). Car `i` starts at `position[i]` with speed `speed[i]`. When a faster car catches up to a slower car ahead, it slows down to match its speed and forms a **car fleet** (a car arriving at the exact same moment counts as joining that fleet). Return the total number of car fleets that arrive at `target`.",
      example: "Input:  target = 12, position = [10, 8, 0, 5, 3], speed = [2, 4, 1, 1, 3]\nOutput: 3\n\nExplanation:\nCar at 10 (spd 2) arrives in 1s.\nCar at 8 (spd 4) would arrive in 1s → meets car at 10 at mile 12 (fleet 1).\nCar at 5 (spd 1) arrives in 7s.\nCar at 3 (spd 3) would arrive in 3s → catches car at 5 (fleet 2).\nCar at 0 (spd 1) arrives in 12s (fleet 3).",
      constraints: [
        "`n == position.length == speed.length`",
        "`1 <= n <= 10^5`",
        "`0 < target <= 10^6`",
        "All `position[i]` are unique and strictly less than `target`; `1 <= speed[i] <= 10^6`."
      ],
      howToThink: [
        "**Order matters — sort from closest to `target` backwards!** A car behind can only ever be blocked by cars **ahead** of it.",
        "**Compute each car's solo arrival time:** `time = (double) (target - pos) / speed`. (Use `double`! Integer division truncates and causes wrong merges.)",
        "**Decide when a fleet merges:** Walk from front-most car to back-most car. If the trailing car's `time <= fleetAheadTime`, it catches up before (or at) `target` and **merges** — do NOT push a new fleet! If `time > fleetAheadTime`, it never catches up and forms a **new** fleet.",
        "**Spot the monotonic stack:** Push each car's arrival time; if `stack.size() >= 2` and the trailing time `<=` the car ahead's time, pop the trailing car (it merged!). At the end, `stack.size()` is the fleet count (or compress to one `double maxTime` variable for `O(1)` extra stack space!)."
      ],
      bruteForce: {
        approach:
          "Sort cars by position descending. Repeatedly find the earliest collision pair between adjacent fleets, merge them at the slower car's arrival time, and restart until no trailing car is faster than the fleet ahead.",
        time: "O(n²)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    public int carFleet(int target, int[] position, int[] speed) {
        int n = position.length;
        double[][] cars = new double[n][2];
        for (int i = 0; i < n; i++) {
            cars[i][0] = position[i];
            cars[i][1] = (double) (target - position[i]) / speed[i];
        }
        Arrays.sort(cars, (a, b) -> Double.compare(b[0], a[0]));

        List<Double> fleets = new ArrayList<>();
        for (double[] car : cars) fleets.add(car[1]);

        boolean merged = true;
        while (merged) {
            merged = false;
            for (int i = 1; i < fleets.size(); i++) {
                if (fleets.get(i) <= fleets.get(i - 1)) {
                    fleets.remove(i);
                    merged = true;
                    break;
                }
            }
        }
        return fleets.size();
    }
}`
      },
      optimal: {
        approach:
          "Pair each car's `(position, arrivalTime)` and sort by `position` **descending** (closest to `target` first). Walk through sorted cars with a stack of fleet arrival times (or a single `slowestAhead` double): if the current car's `time > stack.peek()` (or stack is empty), push `time` as a new fleet. Otherwise it catches the fleet ahead and merges. Return `stack.size()`.",
        time: "O(n log n)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;

class Solution {
    public int carFleet(int target, int[] position, int[] speed) {
        int n = position.length;
        int[][] cars = new int[n][2];
        for (int i = 0; i < n; i++) {
            cars[i][0] = position[i];
            cars[i][1] = speed[i];
        }
        // Sort from closest to target -> farthest
        Arrays.sort(cars, (a, b) -> Integer.compare(b[0], a[0]));

        Deque<Double> fleetTimes = new ArrayDeque<>();
        for (int[] car : cars) {
            double time = (double) (target - car[0]) / car[1];
            if (fleetTimes.isEmpty() || time > fleetTimes.peek()) {
                fleetTimes.push(time); // cannot catch the fleet ahead -> new fleet
            }
            // else: catches up at or before target -> merges into fleetTimes.peek()
        }
        return fleetTimes.size();
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting from `target` backwards guarantees every car only needs to compare its arrival time against the **immediately preceding surviving fleet**, removing any need to re-simulate collisions.",
        alternatives: [
          "**Single `double slowest = 0` + `int fleets = 0`:** Exact same logic as the stack, just without allocating `ArrayDeque<Double>`! Great simplification to mention after presenting the stack.",
          "**Sorting by arrival time directly:** Fails because a fast car behind a slow car cannot pass it."
        ],
        honestNote:
          "Watch out for integer division! Always cast to `(double)` before dividing `(target - pos) / speed` — even better, interviewers occasionally ask about avoiding floating-point precision by cross-multiplying `long` fractions `(target - p1) * s2 > (target - p2) * s1`."
      },
      dryRun: {
        setup: "Trace `target = 12`, sorted cars `(pos, spd)`: `(10,2), (8,4), (5,1), (3,3), (0,1)`.",
        columns: ["(pos, spd)", "time to target", "Compare with top", "fleetTimes"],
        rows: [
          ["(10, 2)", "`1.0`", "empty → push", "[1.0]"],
          ["(8, 4)", "`1.0`", "`1.0 <= 1.0` → merges", "[1.0]"],
          ["(5, 1)", "`7.0`", "`7.0 > 1.0` → push", "[1.0, 7.0]"],
          ["(3, 3)", "`3.0`", "`3.0 <= 7.0` → merges", "[1.0, 7.0]"],
          ["(0, 1)", "`12.0`", "`12.0 > 7.0` → push", "[1.0, 7.0, 12.0]"]
        ],
        result: "`fleetTimes.size()` = `3`."
      },
      edgeCases: [
        "Single car → returns `1`.",
        "Trailing car reaches `target` at the **exact same second** as the lead car → `time <= fleetTimes.peek()` merges them into 1 fleet.",
        "Cars where `(target - p) / s` is non-integer (like `5/2 = 2.5` vs `4/2 = 2.0`) → integer division would turn both into `2` and wrongly merge them!"
      ],
      commonMistake:
        "Sorting cars in **ascending** position order (from 0 to target) or forgetting the `(double)` cast in `(double) (target - pos) / speed`."
    },

    /* ========================= QUESTION 232 ========================= */
    {
      number: 232,
      title: "Remove K Digits",
      difficulty: "Medium",
      statement:
        "Given a string `num` representing a non-negative integer and an integer `k`, remove **exactly `k` digits** from `num` so that the remaining number is the **smallest possible**. Return the result as a string without leading zeros (return `\"0\"` if nothing remains).",
      example: "Input:  num = \"1432219\", k = 3\nOutput: \"1219\"\n\nExplanation: Remove 4, 3, and 2 to leave \"1219\".\n\nInput:  num = \"10200\", k = 1\nOutput: \"200\"",
      constraints: [
        "`1 <= k <= num.length <= 10^5`",
        "`num` consists only of digits and has no leading zeros (except `\"0\"` itself)."
      ],
      howToThink: [
        "**Where does a digit hurt the most?** Leftmost digits have the biggest place value! Whenever a digit is **bigger than the digit right after it** (like `4` before `3` in `1432`), removing the bigger digit on the left makes the whole number strictly smaller.",
        "**Spot the monotonic increasing stack:** Keep surviving digits in non-decreasing order. For each new digit `d`, while `k > 0` and the top of the stack is `> d`, pop the top and decrement `k`!",
        "**What if `k > 0` after the loop?** That means the remaining digits are already in ascending order (like `\"12345\"`). Remove the **largest** digits — which sit right at the **end** (top of the stack)!",
        "**Clean up leading zeros:** Skip any leading `'0'`s. If everything was zero or removed, return `\"0\"`."
      ],
      bruteForce: {
        approach:
          "Repeat `k` times: scan from left to right to find the first peak where `sb.charAt(i) > sb.charAt(i + 1)` and delete index `i` (or delete the last character if the string is already non-decreasing). Then strip leading zeros.",
        time: "O(k * n)",
        space: "O(n)",
        code: `class Solution {
    public String removeKdigits(String num, int k) {
        StringBuilder sb = new StringBuilder(num);
        while (k > 0 && sb.length() > 0) {
            int idx = 0;
            while (idx + 1 < sb.length() && sb.charAt(idx) <= sb.charAt(idx + 1)) {
                idx++;
            }
            sb.deleteCharAt(idx);
            k--;
        }
        int start = 0;
        while (start < sb.length() && sb.charAt(start) == '0') start++;
        return start == sb.length() ? "0" : sb.substring(start);
    }
}`
      },
      optimal: {
        approach:
          "Use a `StringBuilder` as a monotonic **increasing** stack of digits. For each digit `d` in `num`, while `k > 0 && sb.length() > 0 && sb.charAt(sb.length() - 1) > d`, pop the last digit and decrement `k`. Append `d`. After the loop, if `k > 0`, delete `k` characters from the end of `sb`. Finally strip leading `'0'`s and return `\"0\"` if empty.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public String removeKdigits(String num, int k) {
        if (k >= num.length()) {
            return "0";
        }
        StringBuilder stack = new StringBuilder();
        for (char d : num.toCharArray()) {
            while (k > 0 && stack.length() > 0 && stack.charAt(stack.length() - 1) > d) {
                stack.deleteCharAt(stack.length() - 1);
                k--;
            }
            stack.append(d);
        }

        // If digits were already increasing, remove remaining k from the end
        if (k > 0) {
            stack.setLength(stack.length() - k);
        }

        // Strip leading zeros
        int start = 0;
        while (start < stack.length() && stack.charAt(start) == '0') {
            start++;
        }
        return start == stack.length() ? "0" : stack.substring(start);
    }
}`
      },
      whyThisPattern: {
        removes:
          "The monotonic increasing stack finds and removes every left-hand peak in a single `O(n)` pass instead of restarting from index 0 `k` separate times (`O(k * n)`).",
        alternatives: [
          "**Trying to parse into `int` / `long`:** Impossible because `num.length` can be `10^5` digits.",
          "**Deleting the largest digit anywhere in `num`:** Wrong! On `\"1432\"` with `k = 1` it works, but on `\"219\"` with `k = 1`, removing `9` gives `\"21\"` while removing `2` gives `\"19\"` (smaller!)."
        ],
        honestNote:
          "Using `StringBuilder` as a stack here is SO clean: it avoids `Character` boxing, avoids reversing at the end, and `setLength(len - k)` trims leftover digits in `O(1)`!"
      },
      dryRun: {
        setup: "Trace on `num = \"1432219\"`, `k = 3`.",
        columns: ["d", "Popped (while top > d && k > 0)", "k left", "stack"],
        rows: [
          ["`1`", "none", "3", "`\"1\"`"],
          ["`4`", "none", "3", "`\"14\"`"],
          ["`3`", "pop `4`", "2", "`\"13\"`"],
          ["`2`", "pop `3`", "1", "`\"12\"`"],
          ["`2`", "`2 > 2` false", "1", "`\"122\"`"],
          ["`1`", "pop `2` (`k` hits 0!)", "0", "`\"121\"`"],
          ["`9`", "`k == 0`, no pop", "0", "`\"1219\"`"]
        ],
        result: "No leading zeros, `k == 0` → returns `\"1219\"`."
      },
      edgeCases: [
        "`num = \"10200\", k = 1` → stack becomes `\"0200\"`, stripping leading zero gives `\"200\"`.",
        "`num = \"10\", k = 2` or `num = \"10\", k = 1` → returns `\"0\"`, never `\"\"`.",
        "Already sorted `num = \"12345\", k = 2` → inner `while` never pops; `setLength(len - k)` trims `45` → returns `\"123\"`."
      ],
      commonMistake:
        "Forgetting to remove remaining `k` digits from the end after the loop (breaks on `\"12345\", k = 2`), or returning `\"\"` instead of `\"0\"` when all surviving digits are zeros."
    },

    /* ========================= QUESTION 233 ========================= */
    {
      number: 233,
      title: "132 Pattern",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums`, return `true` if there exists a **132 pattern** — three indices `i < j < k` such that `nums[i] < nums[k] < nums[j]`. Otherwise return `false`.",
      example: "Input:  nums = [3, 1, 4, 2]\nOutput: true\n\nExplanation: Indices (1, 2, 3) give values [1, 4, 2], where 1 < 2 < 4.",
      constraints: [
        "`1 <= nums.length <= 2 * 10^5`",
        "`-10^9 <= nums[i] <= 10^9`"
      ],
      howToThink: [
        "**Notice the value ranking:** We want `(small, BIG, medium)` appearing left-to-right as `(nums[i], nums[j], nums[k])`.",
        "**Flip the scan direction — walk right to left!** When scanning from right to left, we look for `(3, 2)` pairs first, and we want the **`2` (`third`) to be as LARGE as possible** so that finding a `1` (`nums[i] < third`) to the left is as easy as possible!",
        "**Watch what a monotonic decreasing stack gives us:** As we scan right to left, whenever `nums[i] > stack.peek()`, `nums[i]` plays the role of **`3`** and every smaller value popped off the stack is a valid **`2`** (strictly to the right of `3` and strictly smaller than `3`).",
        "**Track the biggest popped `2` in `third`:** Because the stack is decreasing, the last popped element is the largest valid `2` we just uncovered! If at any earlier index `i` we see `nums[i] < third`, we instantly have `nums[i] < third < (some 3 already seen)` → return `true`!"
      ],
      bruteForce: {
        approach:
          "Fix the middle peak `j`, track the smallest `minLeft` seen to its left (the best candidate for `1`), and scan right (`k > j`) checking if any `nums[k]` lies strictly between `minLeft` and `nums[j]`.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public boolean find132pattern(int[] nums) {
        int n = nums.length;
        int minLeft = nums[0];
        for (int j = 1; j < n - 1; j++) {
            for (int k = j + 1; k < n; k++) {
                if (minLeft < nums[k] && nums[k] < nums[j]) {
                    return true;
                }
            }
            minLeft = Math.min(minLeft, nums[j]);
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Scan `nums` from **right to left** (`i = n - 1` down to `0`). Keep a monotonic decreasing `ArrayDeque<Integer>` stack (candidates for `'3'`) and `int third = Integer.MIN_VALUE` (best confirmed `'2'` so far). At each `i`: if `nums[i] < third`, return `true`. Otherwise, while `!stack.isEmpty() && nums[i] > stack.peek()`, pop into `third = stack.pop()`. Push `nums[i]`.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public boolean find132pattern(int[] nums) {
        int n = nums.length;
        if (n < 3) {
            return false;
        }
        Deque<Integer> stack = new ArrayDeque<>(); // decreasing candidates for '3'
        int third = Integer.MIN_VALUE;             // largest valid '2' seen so far

        for (int i = n - 1; i >= 0; i--) {
            if (nums[i] < third) {
                return true;
            }
            while (!stack.isEmpty() && nums[i] > stack.peek()) {
                third = stack.pop();
            }
            stack.push(nums[i]);
        }
        return false;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Scanning right-to-left with a monotonic decreasing stack guarantees `third` is always paired with a larger `'3'` strictly to its left, removing the `O(n²)` inner scan for `k`.",
        alternatives: [
          "**Triple nested loops (`O(n³)`):** Immediately times out.",
          "**Tracking `minLeft` + scanning right (`O(n²)`):** Great stepping-stone in interviews, but still times out at `n = 2 * 10^5`.",
          "**Scanning left-to-right storing `(num, minLeft)` pairs:** Possible, though trickier to maintain cleanly than right-to-left with `third`."
        ],
        honestNote:
          "Why does `third` never accidentally get overwritten with a smaller value? Because any element strictly smaller than `third` already triggers `return true` at `if (nums[i] < third)` before entering the `while` loop — so every value left on the stack is guaranteed to be `>= third`."
      },
      dryRun: {
        setup: "Trace right-to-left on `nums = [3, 1, 4, 2]`, `third = -∞`, `stack = []`.",
        columns: ["i", "nums[i]", "`< third`?", "While pops (`nums[i] > top`)", "third", "stack"],
        rows: [
          ["3", "2", "no", "none", "-∞", "[2]"],
          ["2", "4", "no", "pop `2` (`4 > 2`)", "`2`", "[4]"],
          ["1", "1", "**YES (`1 < 2`)!**", "return `true`", "`2`", "[4]"]
        ],
        result: "Returns `true` (pattern is `1, 4, 2`)."
      },
      edgeCases: [
        "Array length `< 3` → immediately returns `false`.",
        "Duplicates like `[1, 0, 1, -4, -3]` → must use strict `<` and `>`, not `<=` or `>=`.",
        "Minimum possible value `Integer.MIN_VALUE` → `nums[i] < third` is `false` when `third` is still `Integer.MIN_VALUE`, so it never falsely triggers!"
      ],
      commonMistake:
        "Using `nums[i] >= stack.peek()` instead of strict `>` — that allows equal values to act as `'3'` and `'2'`, wrongly returning `true` on `[1, 2, 2]`."
    },

    /* ========================= QUESTION 234 ========================= */
    {
      number: 234,
      title: "Largest Rectangle in Histogram",
      difficulty: "Hard",
      statement:
        "Given an array `heights` where each element is the height of a histogram bar of width `1`, return the area of the **largest rectangle** that can be formed inside the histogram.",
      example: "Input:  heights = [2, 1, 5, 6, 2, 3]\nOutput: 10\n\nExplanation: Bars at index 2 (height 5) and index 3 (height 6) form a rectangle of height 5 and width 2 → area 10.",
      constraints: [
        "`1 <= heights.length <= 10^5`",
        "`0 <= heights[i] <= 10^4`"
      ],
      howToThink: [
        "**Reframe the question per bar:** Any maximal rectangle is limited by its **shortest bar**. So for each bar `h = heights[idx]`, how far left and right can it expand before hitting a **strictly shorter** bar?",
        "**Translate into monotonic stack:** We need the **previous smaller index** (left boundary) and **next smaller index** (right boundary) for every bar!",
        "**One single pass with an increasing stack:** Keep indices of bars with **increasing heights**. When a shorter bar arrives at index `i`, it becomes the **right boundary** of the popped bar `idx`! And the new `stack.peek()` right underneath `idx` is its **left boundary**!",
        "**Exact width formula:** If the stack is empty after popping `idx`, bar `idx` extended all the way to index `0`, so `width = i`. Otherwise, the rectangle sits strictly between `stack.peek()` and `i`, so `width = i - stack.peek() - 1`!",
        "**Clean sentinel trick:** Loop `i` from `0` to `n` inclusive, treating `heights[n]` as `0` — that flushes every remaining bar out of the stack automatically with zero duplicated post-loop code!"
      ],
      bruteForce: {
        approach:
          "For every bar `i`, expand a left pointer and a right pointer outward as long as neighboring bars are at least `heights[i]` tall. Compute `heights[i] * (right - left + 1)` and track the maximum.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int largestRectangleArea(int[] heights) {
        int n = heights.length;
        int maxArea = 0;
        for (int i = 0; i < n; i++) {
            int left = i;
            while (left > 0 && heights[left - 1] >= heights[i]) left--;
            int right = i;
            while (right + 1 < n && heights[right + 1] >= heights[i]) right++;
            maxArea = Math.max(maxArea, heights[i] * (right - left + 1));
        }
        return maxArea;
    }
}`
      },
      optimal: {
        approach:
          "Maintain a monotonic increasing stack of bar indices (`ArrayDeque<Integer>`). Loop `i` from `0` to `n`, setting `currHeight = (i == n) ? 0 : heights[i]`. While the stack is non-empty and `currHeight < heights[stack.peek()]`, pop `idx`, take `height = heights[idx]`, compute `width = stack.isEmpty() ? i : i - stack.peek() - 1`, and update `maxArea`. Push `i`.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int largestRectangleArea(int[] heights) {
        int n = heights.length;
        Deque<Integer> stack = new ArrayDeque<>(); // indices with increasing heights
        int maxArea = 0;

        for (int i = 0; i <= n; i++) {
            int currHeight = (i == n) ? 0 : heights[i];
            while (!stack.isEmpty() && currHeight < heights[stack.peek()]) {
                int height = heights[stack.pop()];
                int width = stack.isEmpty() ? i : i - stack.peek() - 1;
                maxArea = Math.max(maxArea, height * width);
            }
            stack.push(i);
        }
        return maxArea;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The monotonic increasing stack discovers **both** the left and right smaller boundaries of each bar at the exact moment it is popped, collapsing `O(n²)` outward expansions into one `O(n)` pass.",
        alternatives: [
          "**Expand-around-every-bar (`O(n²)`):** Times out on flat or sorted histograms of length `10^5`.",
          "**Three passes (build `leftSmaller[]`, build `rightSmaller[]`, compute areas):** Equally `O(n)` and super clear to explain if the one-pass width formula feels tricky at first!"
        ],
        honestNote:
          "This is the **boss fight** of monotonic stacks. Memorize one sentence and you will never forget the formula: *\"When popping `idx` at `i`, `i` is the first shorter bar on the right, and `stack.peek()` is the first shorter bar on the left, so `width = i - stack.peek() - 1`.\"*"
      },
      dryRun: {
        setup: "Trace on `heights = [2, 1, 5, 6, 2, 3]` (sentinel `0` at `i = 6`).",
        columns: ["i (currH)", "Popped (h, width, area)", "stack (indices)", "maxArea"],
        rows: [
          ["0 (2)", "none", "[0]", "0"],
          ["1 (1)", "pop 0: `h=2, w=1 → 2`", "[1]", "2"],
          ["2 (5)", "none", "[1, 2]", "2"],
          ["3 (6)", "none", "[1, 2, 3]", "2"],
          ["4 (2)", "pop 3: `h=6, w=4-2-1=1 → 6`; pop 2: `h=5, w=4-1-1=2 → 10`", "[1, 4]", "10"],
          ["5 (3)", "none", "[1, 4, 5]", "10"],
          ["6 (0)", "pop 5: `3×1=3`; pop 4: `2×(6-1-1)=8`; pop 1: `1×6=6`", "[6]", "10"]
        ],
        result: "Returns `10`."
      },
      edgeCases: [
        "All bars equal `[4, 4, 4]` → sentinel flushes at `i = 3`, giving area `4 * 3 = 12`.",
        "Single bar `[7]` → flushed at `i = 1`, `width = 1`, area `7`.",
        "Zero-height bars `[2, 0, 2]` → `0` resets neighboring spans correctly; max area is `2`."
      ],
      commonMistake:
        "Using `i - idx` for the width instead of `i - stack.peek() - 1` — that forgets bars to the **left** of `idx` that were taller than `heights[idx]` and already popped!"
    },

    /* ========================= QUESTION 235 ========================= */
    {
      number: 235,
      title: "Maximal Rectangle",
      difficulty: "Hard",
      statement:
        "Given a `rows × cols` binary matrix filled with `'0'`s and `'1'`s, find the **largest rectangle** containing only `'1'`s and return its area.",
      example: "Input:\n[[\"1\",\"0\",\"1\",\"0\",\"0\"],\n [\"1\",\"0\",\"1\",\"1\",\"1\"],\n [\"1\",\"1\",\"1\",\"1\",\"1\"],\n [\"1\",\"0\",\"0\",\"1\",\"0\"]]\nOutput: 6\n\nExplanation: Rows 1–2 and columns 2–4 form a 2×3 rectangle of 1s (area 6).",
      constraints: [
        "`1 <= rows, cols <= 200`",
        "`matrix[i][j]` is either `'0'` or `'1'`."
      ],
      howToThink: [
        "**Reduce 2D to 1D:** Imagine fixing the **bottom edge** of the rectangle at row `r`. For each column `c`, count how many consecutive `'1'`s stand straight up from `(r, c)`. That array `heights[0..cols-1]` is literally a **histogram**!",
        "**Reuse Q234 directly:** Call `largestRectangleArea(heights)` on every row and track the overall maximum!",
        "**Update `heights` incrementally:** When scanning row `r`, if `matrix[r][c] == '1'`, do `heights[c]++`. If `matrix[r][c] == '0'`, reset `heights[c] = 0` (the column of 1s is broken!).",
        "**Check the time complexity:** `rows` histograms × `O(cols)` monotonic stack each = **`O(rows * cols)`**, which is optimal because you have to inspect every cell!"
      ],
      bruteForce: {
        approach:
          "Build the running `heights[]` array for each row, then for every column pair `(left, right)`, compute the minimum height in that range and update `maxArea = max(maxArea, minH * (right - left + 1))`.",
        time: "O(rows * cols²)",
        space: "O(cols)",
        code: `class Solution {
    public int maximalRectangle(char[][] matrix) {
        int rows = matrix.length, cols = matrix[0].length;
        int[] heights = new int[cols];
        int maxArea = 0;

        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                heights[c] = (matrix[r][c] == '1') ? heights[c] + 1 : 0;
            }
            for (int left = 0; left < cols; left++) {
                int minH = Integer.MAX_VALUE;
                for (int right = left; right < cols; right++) {
                    minH = Math.min(minH, heights[right]);
                    if (minH == 0) break;
                    maxArea = Math.max(maxArea, minH * (right - left + 1));
                }
            }
        }
        return maxArea;
    }
}`
      },
      optimal: {
        approach:
          "Maintain a 1D `int[] heights = new int[cols]` representing the consecutive `'1'`s ending at the current row in each column. For each row, increment `heights[c]` on `'1'` and reset to `0` on `'0'`. Pass `heights` to the exact monotonic increasing stack helper from **Largest Rectangle in Histogram** (Q234) and update `maxArea`.",
        time: "O(rows * cols)",
        space: "O(cols)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int maximalRectangle(char[][] matrix) {
        int rows = matrix.length;
        int cols = matrix[0].length;
        int[] heights = new int[cols];
        int maxArea = 0;

        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                heights[c] = (matrix[r][c] == '1') ? heights[c] + 1 : 0;
            }
            maxArea = Math.max(maxArea, largestRectangleArea(heights));
        }
        return maxArea;
    }

    private int largestRectangleArea(int[] heights) {
        int n = heights.length;
        Deque<Integer> stack = new ArrayDeque<>();
        int maxArea = 0;

        for (int i = 0; i <= n; i++) {
            int currHeight = (i == n) ? 0 : heights[i];
            while (!stack.isEmpty() && currHeight < heights[stack.peek()]) {
                int height = heights[stack.pop()];
                int width = stack.isEmpty() ? i : i - stack.peek() - 1;
                maxArea = Math.max(maxArea, height * width);
            }
            stack.push(i);
        }
        return maxArea;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Treating every row as a histogram base lets the monotonic stack solve each row in `O(cols)` instead of checking all `(left, right)` column pairs (`O(cols²)`) or all 4-corner rectangles (`O(rows² * cols²)`).",
        alternatives: [
          "**Checking every top-left and bottom-right corner:** `O(rows² * cols²)` or worse — way too slow and messy.",
          "**Row-by-row column-pair scan (`O(rows * cols²)`):** Good intermediate step, and passes small grids, but monotonic stack brings it cleanly to `O(rows * cols)`."
        ],
        honestNote:
          "In interviews, saying *\"If I collapse each row into a bar histogram of consecutive `'1'`s above it, this becomes **Largest Rectangle in Histogram** repeated `rows` times\"* immediately shows senior-level problem reduction."
      },
      dryRun: {
        setup: "Trace row-by-row `heights` on the example 4×5 matrix.",
        columns: ["Row", "Matrix row", "heights[]", "Histogram maxArea", "Global max"],
        rows: [
          ["0", "`1 0 1 0 0`", "`[1, 0, 1, 0, 0]`", "1", "1"],
          ["1", "`1 0 1 1 1`", "`[2, 0, 2, 1, 1]`", "3 (`1×3`)", "3"],
          ["2", "`1 1 1 1 1`", "`[3, 1, 3, 2, 2]`", "6 (`2×3` at cols 2–4)", "6"],
          ["3", "`1 0 0 1 0`", "`[4, 0, 0, 3, 0]`", "4 (`4×1` at col 0)", "6"]
        ],
        result: "Returns `6`."
      },
      edgeCases: [
        "All `'0'`s matrix → every row has `heights` of all zeros → returns `0`.",
        "Single cell `[['1']]` → returns `1`; `[['0']]` → returns `0`.",
        "Input is `char[][]` (characters `'0'` and `'1'`), NOT `int[][]` — comparing `== 1` instead of `== '1'` silently gives `0`!"
      ],
      commonMistake:
        "Forgetting to reset `heights[c] = 0` when `matrix[r][c] == '0'`, which falsely keeps old `'1'` counts hanging above a gap."
    },

    /* ========================= QUESTION 236 ========================= */
    {
      number: 236,
      title: "Basic Calculator",
      difficulty: "Hard",
      statement:
        "Implement a basic calculator to evaluate a valid math expression string `s`. The string may contain non-negative integers, `'+'`, `'-'`, `'('`, `')'`, and spaces `' '`. Unary minus (like `\"-2\"` or `\"-(2+3)\"`) is allowed. Note: there is no `'*'` or `'/'`. Return the evaluated integer.",
      example: "Input:  s = \"(1+(4+5+2)-3)+(6+8)\"\nOutput: 23\n\nInput:  s = \"1 - (2 - 3)\"\nOutput: 2",
      constraints: [
        "`1 <= s.length <= 3 * 10^5`",
        "`s` consists of digits, `'+'`, `'-'`, `'('`, `')'`, and `' '`.",
        "`s` represents a valid expression; result fits in a 32-bit signed `int`."
      ],
      howToThink: [
        "**Notice only `+`, `-`, and `()` exist:** There is no operator precedence between `*` and `+` — everything evaluates left-to-right using just a running `result`, a pending `sign` (`+1` or `-1`), and the current parsed `num`!",
        "**Watch what happens at `(`:** You need to **pause** the outer expression! Push `result` and then `sign` onto the stack, and reset `result = 0`, `sign = 1` for the fresh sub-expression inside `()`.",
        "**Watch what happens at `)`:** First finish adding the last `num` inside the parentheses (`result += sign * num; num = 0`). Then pop `outerSign` and multiply (`result *= outerSign`), then pop `outerResult` and add (`result += outerResult`)!",
        "**Handle unary minus for free:** Because `num` starts at `0`, seeing `\"-2\"` simply adds `0`, sets `sign = -1`, reads `2`, and adds `-1 * 2 = -2`! Same for `\"-(2+3)\"`!"
      ],
      bruteForce: {
        approach:
          "Repeatedly locate the innermost matching pair `(...)`, evaluate the flat `+`/`-` expression inside it, and replace `(expr)` with its numeric value until no parentheses remain.",
        time: "O(n²)",
        space: "O(n)",
        code: `class Solution {
    public int calculate(String s) {
        StringBuilder sb = new StringBuilder(s.replace(" ", ""));
        while (true) {
            int close = sb.indexOf(")");
            if (close == -1) break;
            int open = close - 1;
            while (sb.charAt(open) != '(') open--;
            int innerVal = evalFlat(sb.substring(open + 1, close));
            // Handle "--" if outer sign collided with negative inner result
            if (open > 0 && innerVal < 0 && sb.charAt(open - 1) == '-') {
                sb.replace(open - 1, close + 1, "+" + (-innerVal));
            } else if (open > 0 && innerVal < 0 && sb.charAt(open - 1) == '+') {
                sb.replace(open - 1, close + 1, String.valueOf(innerVal));
            } else {
                sb.replace(open, close + 1, String.valueOf(innerVal));
            }
        }
        return evalFlat(sb.toString());
    }

    private int evalFlat(String expr) {
        int result = 0, num = 0, sign = 1;
        for (int i = 0; i < expr.length(); i++) {
            char c = expr.charAt(i);
            if (Character.isDigit(c)) {
                num = num * 10 + (c - '0');
            } else if (c == '+') {
                result += sign * num;
                num = 0;
                sign = 1;
            } else if (c == '-') {
                result += sign * num;
                num = 0;
                sign = -1;
            }
        }
        return result + sign * num;
    }
}`
      },
      optimal: {
        approach:
          "Scan `s` once with `result = 0`, `num = 0`, `sign = 1`, and an `ArrayDeque<Integer>` stack. On a digit, accumulate `num = num * 10 + (c - '0')`. On `'+'` or `'-'`, add `sign * num` to `result`, reset `num = 0`, and set `sign` to `+1` or `-1`. On `'('`, push `result`, push `sign`, and reset `result = 0`, `sign = 1`. On `')'`, flush `result += sign * num; num = 0`, multiply `result` by popped `outerSign`, and add popped `outerResult`. Return `result + sign * num`.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int calculate(String s) {
        Deque<Integer> stack = new ArrayDeque<>();
        int result = 0;
        int num = 0;
        int sign = 1; // +1 or -1

        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (Character.isDigit(c)) {
                num = num * 10 + (c - '0');
            } else if (c == '+') {
                result += sign * num;
                num = 0;
                sign = 1;
            } else if (c == '-') {
                result += sign * num;
                num = 0;
                sign = -1;
            } else if (c == '(') {
                stack.push(result);
                stack.push(sign);
                result = 0;
                sign = 1;
            } else if (c == ')') {
                result += sign * num;
                num = 0;
                result *= stack.pop(); // outer sign before '('
                result += stack.pop(); // outer result before '('
            }
            // spaces are simply ignored
        }
        return result + sign * num;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Saving `(outerResult, outerSign)` on the stack pauses and resumes nested parentheses in one linear pass — eliminating repeated innermost-bracket scans and messy string replacements like `\"--\"`.",
        alternatives: [
          "**Evaluating innermost `(...)` repeatedly (`O(n²)`):** Fails at `n = 3 * 10^5` and is error-prone around double signs like `1 - (-2)`.",
          "**Keeping a stack of *cumulative* signs instead of `(result, sign)`:** Also `O(n)` and equally cool — distributes outer signs inward as you go."
        ],
        honestNote:
          "The order of `push` and `pop` is critical: push `result` FIRST, `sign` SECOND; then on `')'`, pop `sign` FIRST (multiply), `result` SECOND (add)."
      },
      dryRun: {
        setup: "Trace on `s = \"1-(2-3)\"` (`result=0, num=0, sign=1, stack=[]`).",
        columns: ["c", "Action", "result", "num", "sign", "stack"],
        rows: [
          ["`1`", "Build num", "0", "1", "1", "[]"],
          ["`-`", "`result += 1*1`, reset", "1", "0", "-1", "[]"],
          ["`(`", "Push `1`, push `-1`, reset", "0", "0", "1", "[1, -1]"],
          ["`2`", "Build num", "0", "2", "1", "[1, -1]"],
          ["`-`", "`result += 1*2`, reset", "2", "0", "-1", "[1, -1]"],
          ["`3`", "Build num", "2", "3", "-1", "[1, -1]"],
          ["`)`", "`result += -3 → -1`; `*-1 → 1`; `+1 → 2`", "2", "0", "-1", "[]"]
        ],
        result: "Final `result + sign * num` = `2 + 0` = `2`."
      },
      edgeCases: [
        "Leading unary minus `\"- (3 + 4)\"` → pushes `(0, -1)` on `'('`, returns `-7` cleanly.",
        "Multi-digit numbers with spaces like `\" 21 + 4 \"` → `num` accumulates `21`, spaces ignored, returns `25`.",
        "Expression ending in a number (no trailing `')'`) → returning `result + sign * num` flushes the final number!"
      ],
      commonMistake:
        "Returning just `result` instead of `result + sign * num` after the loop (drops the very last number when `s` doesn't end with `')'`), or forgetting to reset `num = 0` when hitting `')'`."
    }
  ]
};
