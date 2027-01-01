/* ==========================================================================
   Chapter 11: Recursion and Backtracking (Questions 247–268)
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[11] = {
  intro: {
    whatItIs: [
      "**Recursion** solves a problem by breaking it into smaller copies of itself until it hits a simple **base case** that returns directly without another call.",
      "**Backtracking** is recursion with an undo step. Imagine walking through a maze: at each fork you **choose** a path, **explore** deeper by calling yourself, and if that path finishes or hits a dead end you **unchoose** (undo) your last move so the next branch starts from a clean state.",
      "Every backtracking solution draws an invisible **recursion tree** — each node is a partial answer, each edge is a choice, and **pruning** cuts off dead branches early instead of wasting time exploring them. When input contains duplicates, sorting first lets you **skip duplicate choices** at the same tree level."
    ],
    clues: [
      "The prompt asks for **all possible** subsets, permutations, combinations, partitions, or valid configurations (not just one count or optimum).",
      "The input size `n` is unusually small (`n <= 10`, `n <= 15`, `n <= 20`, or a `9 × 9` board) because the answer space grows exponentially (`O(2^n)` or `O(n!)`).",
      "You need to build a candidate step by step and **undo** a decision when a constraint fails (like placing queens, filling Sudoku cells, or tracing a grid word).",
      "A mathematical or structural rule shrinks the problem evenly each step (like dividing `n` by `2`, `3`, `4`, or halving an exponent `n / 2`).",
      "Constraints forbid reusing the same cell/element, or ask for **unique** results when the input contains duplicate numbers."
    ],
    templateSummary:
      "Most backtracking problems follow the exact same 4-part loop: check base case → loop over choices (skip invalid or duplicate ones) → choose & recurse → unchoose to restore state.",
    javaTemplate: `import java.util.*;

class BacktrackingTemplate {
    public List<List<Integer>> solve(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        Arrays.sort(nums); // needed only when skipping duplicates or pruning
        backtrack(nums, 0, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int[] nums, int start, List<Integer> path,
                           List<List<Integer>> result) {
        // 1. Base case: record a COPY of path (never path itself!)
        if (isGoal(path)) {
            result.add(new ArrayList<>(path));
            return; // remove return if shorter prefixes are also answers (e.g. Subsets)
        }

        // 2. Try every valid next choice
        for (int i = start; i < nums.length; i++) {
            // Skip duplicate values at the SAME recursion depth
            if (i > start && nums[i] == nums[i - 1]) continue;

            // Prune impossible branches early
            if (shouldPrune(nums[i], path)) break; // use continue if array is unsorted

            // 3. Choose -> Explore -> Unchoose
            path.add(nums[i]);
            backtrack(nums, i + 1, path, result); // pass i to allow reuse; start=0 + used[] for permutations
            path.remove(path.size() - 1);
        }
    }

    private boolean isGoal(List<Integer> path) { return false; }
    private boolean shouldPrune(int val, List<Integer> path) { return false; }
}`,
    templateNotes: [
      "Always add `new ArrayList<>(path)` to `result` — if you add `path` directly, later undo steps wipe every saved answer empty.",
      "Passing `i + 1` prevents reusing the same element (**Subsets / Combinations**); passing `i` allows unlimited reuse (**Combination Sum**); using `for (int i = 0; ...)` plus a `boolean[] used` array handles ordering (**Permutations**).",
      "`if (i > start && nums[i] == nums[i - 1]) continue;` skips duplicate **siblings** at the same level while still allowing identical values from different indices along the same branch (once `nums` is sorted).",
      "Every recursive function needs a **guaranteed base case** and **progress toward it** — otherwise Java throws `StackOverflowError`."
    ]
  },

  questions: [
    /* ========================= QUESTION 247 ========================= */
    {
      number: 247,
      title: "Power of Two",
      difficulty: "Easy",
      statement:
        "Given an integer `n`, return `true` if it is a power of two. Otherwise, return `false`. An integer `n` is a power of two if there exists an integer `x` such that `n == 2^x`.",
      example: "Input:  n = 16\nOutput: true\n\nExplanation: 2^4 = 16, so 16 is a power of two.",
      constraints: [
        "`-2^31 <= n <= 2^31 - 1`"
      ],
      howToThink: [
        "**Check non-positive numbers immediately:** `0` and all negative integers can never equal `2^x` for any integer `x`, so return `false` when `n <= 0`.",
        "**Think recursively first:** If `n` is a power of two and `n > 1`, then `n` must be even and `n / 2` must also be a power of two. Keep dividing until you hit the base case `n == 1`.",
        "**Spot the binary pattern:** In binary, powers of two look like `1`, `10`, `100`, `1000` — they have **exactly one `1` bit**.",
        "**Reach the `O(1)` trick:** Subtracting `1` flips that single `1` bit to `0` and all trailing `0`s to `1`s, so `n & (n - 1)` becomes `0` if and only if `n` had just one `1` bit."
      ],
      bruteForce: {
        approach:
          "Use simple recursion: return `false` if `n <= 0`, return `true` if `n == 1`, return `false` if `n` is odd (`n % 2 != 0`), and otherwise recurse on `n / 2`. Each call shrinks `n` by half until it hits `1` or an odd remainder.",
        time: "O(log n)",
        space: "O(log n) call stack",
        code: `class Solution {
    public boolean isPowerOfTwo(int n) {
        if (n <= 0) return false;
        if (n == 1) return true;
        if (n % 2 != 0) return false;
        return isPowerOfTwo(n / 2);
    }
}`
      },
      optimal: {
        approach:
          "Verify `n > 0` and check `(n & (n - 1)) == 0`. A positive integer with exactly one set bit loses that bit when ANDed with `n - 1`, leaving `0` in a single CPU instruction.",
        time: "O(1)",
        space: "O(1)",
        code: `class Solution {
    public boolean isPowerOfTwo(int n) {
        return n > 0 && (n & (n - 1)) == 0;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The recursive division removes repeated checks by shrinking `n` by half each call, and the bit trick collapses even those `log n` calls down to one constant-time check.",
        alternatives: [
          "**Iterative `while (n % 2 == 0) n /= 2;`:** Runs in `O(log n)` time and `O(1)` space — clean and easy to read if you want zero recursion stack.",
          "**Multiplying up (`1, 2, 4, ...`):** Watch out for `int` overflow when doubling past `2^30`; you must use `long`.",
          "**Floating-point `Math.log(n) / Math.log(2)`:** Avoid! Rounding errors can misclassify large numbers."
        ],
        honestNote:
          "In interviews, **start by mentioning the recursive or iterative divide-by-2 check**, then show `(n & (n - 1)) == 0` as the `O(1)` follow-up. Remember operator precedence in Java: `==` binds tighter than `&`, so parentheses around `(n & (n - 1))` are mandatory."
      },
      dryRun: {
        setup: "Trace both approaches on `n = 16` and `n = 12`.",
        columns: ["Input n", "Recursive calls", "Binary n", "n - 1", "n & (n - 1)", "Result"],
        rows: [
          ["16", "16 → 8 → 4 → 2 → 1 (base)", "`10000`", "`01111`", "`00000` (0)", "`true`"],
          ["12", "12 → 6 → 3 (odd, stop)", "`01100`", "`01011`", "`01000` (8)", "`false`"],
          ["1", "1 (base case immediately)", "`00001`", "`00000`", "`00000` (0)", "`true`"],
          ["0", "`n <= 0` guard", "—", "—", "—", "`false`"]
        ],
        result: "Returns `true` for `16` and `1`, and `false` for `12` and `0`."
      },
      edgeCases: [
        "`n = 1` → `2^0 = 1`, must return `true`.",
        "`n = 0` → `n > 0` stops it immediately and returns `false` (without that guard, `0 & -1 == 0` would wrongly return `true`).",
        "`n = Integer.MIN_VALUE` (`-2147483648`) → negative, so `n > 0` returns `false` without overflowing `n - 1`.",
        "`n = 1073741824` (`2^30`, largest power of two in signed `int`) → returns `true`."
      ],
      commonMistake:
        "Forgetting the `n > 0` check — both `0` and `Integer.MIN_VALUE` pass `(n & (n - 1)) == 0` in 32-bit signed arithmetic (`Integer.MIN_VALUE - 1` wraps around to `Integer.MAX_VALUE`)."
    },

    /* ========================= QUESTION 248 ========================= */
    {
      number: 248,
      title: "Power of Three",
      difficulty: "Easy",
      statement:
        "Given an integer `n`, return `true` if it is a power of three. Otherwise, return `false`. An integer `n` is a power of three if there exists an integer `x` such that `n == 3^x`.",
      example: "Input:  n = 27\nOutput: true\n\nExplanation: 3^3 = 27.",
      constraints: [
        "`-2^31 <= n <= 2^31 - 1`"
      ],
      howToThink: [
        "**Notice the base case:** Just like Power of Two, `n <= 0` is always `false` and `n == 1` (`3^0`) is always `true`.",
        "**Apply recursive reduction:** A number `n > 1` is a power of three if and only if `n % 3 == 0` and `n / 3` is also a power of three.",
        "**Ask if a binary trick exists:** Base 2 gave us `(n & (n - 1)) == 0`, but base 3 does not line up cleanly with binary bits.",
        "**Use prime divisibility for `O(1)`:** Because `3` is **prime**, the only positive divisors of `3^19 = 1162261467` (the largest power of 3 fitting in a 32-bit signed `int`) are `3^0, 3^1, ..., 3^19`."
      ],
      bruteForce: {
        approach:
          "Recursively divide `n` by `3`. Reject non-positive numbers, accept `1`, reject any number not divisible by `3`, and otherwise return `isPowerOfThree(n / 3)`.",
        time: "O(log₃ n)",
        space: "O(log₃ n) call stack",
        code: `class Solution {
    public boolean isPowerOfThree(int n) {
        if (n <= 0) return false;
        if (n == 1) return true;
        if (n % 3 != 0) return false;
        return isPowerOfThree(n / 3);
    }
}`
      },
      optimal: {
        approach:
          "Check `n > 0 && 1162261467 % n == 0`. Since `1162261467 = 3^19` is the largest power of `3` in signed 32-bit `int` and `3` is prime, every positive integer that evenly divides `3^19` must itself be a power of `3`.",
        time: "O(1)",
        space: "O(1)",
        code: `class Solution {
    private static final int MAX_POW_3 = 1162261467; // 3^19

    public boolean isPowerOfThree(int n) {
        return n > 0 && MAX_POW_3 % n == 0;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Recursive division shrinks `n` by a factor of `3` per call, while the `3^19 % n == 0` check eliminates every loop and recursive call entirely using prime factorization.",
        alternatives: [
          "**Iterative loop (`while (n % 3 == 0) n /= 3;`):** `O(log₃ n)` time and `O(1)` space — the most general solution because it still works if the type changes from `int` to `long`.",
          "**`Math.log10(n) / Math.log10(3)`:** Floating-point precision can turn an exact integer like `3.0` into `2.9999999999999996`, causing subtle bugs for `n = 243`.",
          "**Bitwise `(n & (n - 1))`:** Only works for powers of `2`, never powers of `3`."
        ],
        honestNote:
          "The `1162261467 % n == 0` trick **only works because 3 is prime and `n` is a 32-bit `int`**. Do not try the same trick for composite bases like `4` or `6` (for example, `2` divides `4^15` and `2` divides `6^k` even though `2` is not a power of `4` or `6`)."
      },
      dryRun: {
        setup: "Trace recursive division on `n = 27` and `n = 45`.",
        columns: ["Call", "n", "n <= 0?", "n == 1?", "n % 3 == 0?", "Action"],
        rows: [
          ["1", "27", "no", "no", "yes", "Recurse on `27 / 3 = 9`"],
          ["2", "9", "no", "no", "yes", "Recurse on `9 / 3 = 3`"],
          ["3", "3", "no", "no", "yes", "Recurse on `3 / 3 = 1`"],
          ["4", "1", "no", "yes", "—", "Return `true`"],
          ["—", "45", "no", "no", "yes", "`45 → 15 → 5` (`5 % 3 != 0`) → `false`"]
        ],
        result: "Returns `true` for `27` and `false` for `45` (and `1162261467 % 45 != 0` agrees)."
      },
      edgeCases: [
        "`n = 1` → `3^0 = 1` returns `true` (`1162261467 % 1 == 0`).",
        "`n = 0` or negative values like `-27` → returns `false`.",
        "`n = 1162261467` (`3^19`) → returns `true`.",
        "`n = 15` (divisible by `3`, not a power of `3`) → `15 → 5` fails `5 % 3 == 0` and returns `false`."
      ],
      commonMistake:
        "Checking only `n % 3 == 0` (which wrongly accepts `6`, `12`, `15`), or using `Math.log(n) / Math.log(3)` without realizing floating-point rounding breaks on `n = 243`."
    },

    /* ========================= QUESTION 249 ========================= */
    {
      number: 249,
      title: "Power of Four",
      difficulty: "Easy",
      statement:
        "Given an integer `n`, return `true` if it is a power of four. Otherwise, return `false`. An integer `n` is a power of four if there exists an integer `x` such that `n == 4^x`.",
      example: "Input:  n = 16\nOutput: true\n\nExplanation: 4^2 = 16. Note that 8 is a power of 2, NOT a power of 4.",
      constraints: [
        "`-2^31 <= n <= 2^31 - 1`"
      ],
      howToThink: [
        "**Start with the recursive pattern:** Reject `n <= 0`, accept `n == 1`, reject `n % 4 != 0`, and otherwise recurse on `n / 4`.",
        "**Notice the link to Power of Two:** Every power of `4` (`4^x = 2^(2x)`) is automatically a power of `2`, so it has **only one `1` bit**.",
        "**Filter out odd powers of 2:** `2^1 = 2`, `2^3 = 8`, `2^5 = 32` have their single `1` bit at **odd** bit indices (1, 3, 5). Powers of `4` (`1, 4, 16, 64, ...`) always have their single `1` bit at **even** bit indices (0, 2, 4, 6, ...).",
        "**Build the mask:** In hex, `0x55555555` is binary `0101 0101 ... 0101` — it has `1`s at every even bit position and `0`s at every odd position."
      ],
      bruteForce: {
        approach:
          "Recursively divide `n` by `4` until reaching `1` (return `true`) or encountering `n <= 0` or `n % 4 != 0` (return `false`).",
        time: "O(log₄ n)",
        space: "O(log₄ n) call stack",
        code: `class Solution {
    public boolean isPowerOfFour(int n) {
        if (n <= 0) return false;
        if (n == 1) return true;
        if (n % 4 != 0) return false;
        return isPowerOfFour(n / 4);
    }
}`
      },
      optimal: {
        approach:
          "Combine three constant-time checks: `n > 0` (positive), `(n & (n - 1)) == 0` (exactly one set bit, so power of 2), and `(n & 0x55555555) != 0` (that single bit sits at an even index 0, 2, 4, ..., 30).",
        time: "O(1)",
        space: "O(1)",
        code: `class Solution {
    public boolean isPowerOfFour(int n) {
        return n > 0
            && (n & (n - 1)) == 0
            && (n & 0x55555555) != 0;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Recursive division checks factors of `4` in `O(log₄ n)` steps; the power-of-two check plus even-bit mask resolves the exact condition in `O(1)` time and `O(1)` space.",
        alternatives: [
          "**Iterative division by 4:** `O(log₄ n)` time, `O(1)` space — straightforward and readable.",
          "**Math modulo check `(n - 1) % 3 == 0`:** Because `4^x - 1 = (2^x - 1)(2^x + 1)` is always divisible by `3` while `2^(2x+1) - 1` leaves remainder `1` mod `3`, `n > 0 && (n & (n - 1)) == 0 && (n - 1) % 3 == 0` is an equally valid `O(1)` solution.",
          "**`4^15 % n == 0` trick:** Does **NOT** work! `4` is not prime, so `2`, `8`, `32` all divide `4^15` evenly and would give false positives."
        ],
        honestNote:
          "If you forget the hex mask `0x55555555` under interview pressure, `(n - 1) % 3 == 0` is much easier to verify quickly on a whiteboard: check `n = 1` (`0 % 3 == 0`), `n = 2` (`1 % 3 != 0`), `n = 4` (`3 % 3 == 0`), `n = 8` (`7 % 3 != 0`), `n = 16` (`15 % 3 == 0`)."
      },
      dryRun: {
        setup: "Check powers of 2 with the even-bit mask `0x55555555` (`...01010101`).",
        columns: ["n", "Binary (low 8 bits)", "n & (n-1) == 0?", "n & 0x55555555 != 0?", "Result"],
        rows: [
          ["1", "`00000001`", "yes", "yes (bit 0)", "`true`"],
          ["2", "`00000010`", "yes", "no (bit 1)", "`false`"],
          ["4", "`00000100`", "yes", "yes (bit 2)", "`true`"],
          ["8", "`00001000`", "yes", "no (bit 3)", "`false`"],
          ["16", "`00010000`", "yes", "yes (bit 4)", "`true`"],
          ["5", "`00000101`", "no (2 bits)", "—", "`false`"]
        ],
        result: "Accepts `1, 4, 16` and rejects `2, 8, 5`."
      },
      edgeCases: [
        "`n = 1` → `4^0 = 1`, bit 0 is even, returns `true`.",
        "`n = 2` or `n = 8` → passes power-of-two check, fails even-bit check, returns `false`.",
        "`n = 5` → passes even-bit mask (bits 0 and 2 are set!), fails `(n & (n - 1)) == 0`, returns `false`.",
        "`n = 0` or negative values → rejected immediately by `n > 0`."
      ],
      commonMistake:
        "Assuming `MAX_POW_4 % n == 0` works like Power of Three — because `4 = 2^2` is composite, every odd power of `2` divides `4^15` too."
    },

    /* ========================= QUESTION 250 ========================= */
    {
      number: 250,
      title: "Sum of All Subset XOR Totals",
      difficulty: "Easy",
      statement:
        "The **XOR total** of an array is the bitwise XOR of all its elements (or `0` if the array is empty). Given an integer array `nums`, return the **sum of all XOR totals for every subset** of `nums`. Note that subsets with the same elements at different indices should be counted separately.",
      example: "Input:  nums = [1, 3]\nOutput: 6\n\nExplanation: Subsets are [] (XOR 0), [1] (1), [3] (3), and [1, 3] (1 ^ 3 = 2).\nSum = 0 + 1 + 3 + 2 = 6.",
      constraints: [
        "`1 <= nums.length <= 12`",
        "`1 <= nums[i] <= 20`"
      ],
      howToThink: [
        "**Notice the tiny constraint `nums.length <= 12`:** `2^12 = 4096` subsets — a classic clue that exploring every subset with recursion/backtracking easily finishes in milliseconds.",
        "**Frame the binary choice at each index:** For `nums[index]`, you have exactly two choices: **include** it in the current subset or **exclude** it.",
        "**Spot the extra work in brute force:** Storing the full `List<Integer>` for every subset and looping over it at the leaf spends `O(n)` extra work per subset.",
        "**Pass running state instead:** Since XOR is associative and we never need the actual list of elements, carry `currentXor` right in the recursive parameter. Taking `nums[index]` simply passes `currentXor ^ nums[index]`; skipping it passes `currentXor` unchanged."
      ],
      bruteForce: {
        approach:
          "Use backtracking with a mutable `List<Integer> subset` to build all `2^n` subsets explicitly. At the leaf (`index == nums.length`), loop over `subset` to compute its XOR and add it to the total.",
        time: "O(n · 2^n)",
        space: "O(n) for path and recursion stack",
        code: `import java.util.*;

class Solution {
    private int total = 0;

    public int subsetXORSum(int[] nums) {
        total = 0;
        backtrack(nums, 0, new ArrayList<>());
        return total;
    }

    private void backtrack(int[] nums, int index, List<Integer> subset) {
        if (index == nums.length) {
            int xor = 0;
            for (int val : subset) {
                xor ^= val;
            }
            total += xor;
            return;
        }
        // Choice 1: include nums[index]
        subset.add(nums[index]);
        backtrack(nums, index + 1, subset);
        subset.remove(subset.size() - 1);

        // Choice 2: exclude nums[index]
        backtrack(nums, index + 1, subset);
    }
}`
      },
      optimal: {
        approach:
          "Drop the `List<Integer>` and pass the running `currentXor` value directly down the recursion tree. Because primitive `int` is passed by value in Java, each branch gets its own copy automatically — no manual undo step needed!",
        time: "O(2^n)",
        space: "O(n) call stack",
        code: `class Solution {
    public int subsetXORSum(int[] nums) {
        return dfs(nums, 0, 0);
    }

    private int dfs(int[] nums, int index, int currentXor) {
        if (index == nums.length) {
            return currentXor;
        }
        int include = dfs(nums, index + 1, currentXor ^ nums[index]);
        int exclude = dfs(nums, index + 1, currentXor);
        return include + exclude;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Passing `currentXor` by value removes both the explicit `List<Integer>` allocation/undo overhead and the `O(n)` leaf loop that recomputed each subset's XOR from scratch.",
        alternatives: [
          "**Bitwise OR math trick (`O(n)` time, `O(1)` space):** Any bit set in at least one element appears in exactly half (`2^(n-1)`) of all subsets, so `orAll << (nums.length - 1)` computes the exact same answer!",
          "**Iterative subset doubling (`ArrayList` of XORs):** Works in `O(2^n)` time, but uses `O(2^n)` heap memory instead of `O(n)` stack memory."
        ],
        honestNote:
          "The **`O(n)` bitwise OR trick** (`int or = 0; for (int x : nums) or |= x; return or << (nums.length - 1);`) is genuinely faster asymptotically, so mention it as a bonus if you see the symmetry! Still, in a Recursion/Backtracking interview, writing the clean include/exclude `dfs` first proves you can handle subset branching."
      },
      dryRun: {
        setup: "Trace `dfs(nums, index, currentXor)` on `nums = [1, 3]`.",
        columns: ["Call", "Branch", "index", "currentXor", "Return"],
        rows: [
          ["dfs(0, 0)", "start", "0", "0", "include + exclude"],
          ["dfs(1, 1)", "include 1 (`0 ^ 1`)", "1", "1", "dfs(2, 2) + dfs(2, 1)"],
          ["dfs(2, 2)", "include 3 (`1 ^ 3`)", "2 (base)", "2", "`2`"],
          ["dfs(2, 1)", "exclude 3", "2 (base)", "1", "`1`"],
          ["dfs(1, 0)", "exclude 1", "1", "0", "dfs(2, 3) + dfs(2, 0)"],
          ["dfs(2, 3)", "include 3 (`0 ^ 3`)", "2 (base)", "3", "`3`"],
          ["dfs(2, 0)", "exclude 3", "2 (base)", "0", "`0`"]
        ],
        result: "Returns `(2 + 1) + (3 + 0) = 6`."
      },
      edgeCases: [
        "Single element `[5]` → subsets `[]` (0) and `[5]` (5), returns `5`.",
        "Duplicate values `[1, 1]` → treated separately by index: `[]` (0), `[1]` (1), `[1]` (1), `[1, 1]` (0) → total `2`.",
        "All elements equal with large `n = 12` and value `20` → max possible answer fits easily in `int` (`20 * 2^11 = 40960`, or even `31 * 2^11 = 63488`)."
      ],
      commonMistake:
        "Trying to skip duplicates like in *Subsets II* — this problem explicitly says subsets with identical values from different indices are **counted separately**."
    },

    /* ========================= QUESTION 251 ========================= */
    {
      number: 251,
      title: "Fibonacci Number",
      difficulty: "Easy",
      statement:
        "The Fibonacci numbers form a sequence defined by `F(0) = 0`, `F(1) = 1`, and `F(n) = F(n - 1) + F(n - 2)` for `n > 1`. Given `n`, calculate `F(n)`.",
      example: "Input:  n = 4\nOutput: 3\n\nExplanation: F(4) = F(3) + F(2) = (F(2) + F(1)) + (F(1) + F(0)) = 2 + 1 = 3.",
      constraints: [
        "`0 <= n <= 30`"
      ],
      howToThink: [
        "**Translate the math directly into recursion:** The problem literally hands you the base cases (`n <= 1` returns `n`) and the recursive rule (`fib(n - 1) + fib(n - 2)`).",
        "**Draw the recursion tree to see the trap:** For `fib(5)`, you compute `fib(3)` **twice**, `fib(2)` **three times**, and `fib(1)` **five times**. Every extra `+1` on `n` nearly doubles the total calls!",
        "**Notice what you really need to remember:** To compute `F(k)`, you never need the entire history — only the **last two values** `F(k - 2)` and `F(k - 1)`.",
        "**Turn it into a two-variable loop:** Walk forward from `2` to `n`, sliding `prev2` and `prev1` forward one step at a time."
      ],
      bruteForce: {
        approach:
          "Pure recursion directly mirroring the definition: return `n` if `n <= 1`, otherwise return `fib(n - 1) + fib(n - 2)`. This is the classic introductory example of recursion — clean to read, but it recomputes identical subproblems exponentially many times.",
        time: "O(2^n)",
        space: "O(n) call stack",
        code: `class Solution {
    public int fib(int n) {
        if (n <= 1) return n;
        return fib(n - 1) + fib(n - 2);
    }
}`
      },
      optimal: {
        approach:
          "Compute bottom-up using just two rolling variables (`prev2 = 0`, `prev1 = 1`). On each step from `2` to `n`, calculate `curr = prev1 + prev2` and shift the two variables forward. Zero repeated work and zero extra memory.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int fib(int n) {
        if (n <= 1) return n;
        int prev2 = 0; // F(0)
        int prev1 = 1; // F(1)
        for (int i = 2; i <= n; i++) {
            int curr = prev1 + prev2;
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Keeping the last two values eliminates the exponential cascade of overlapping recursive calls — `fib(30)` drops from roughly **2.7 million recursive calls** down to **29 loop iterations**.",
        alternatives: [
          "**Naive recursion (`O(2^n)`):** Great for learning base cases and recursion trees, but unusable once `n` crosses ~40.",
          "**Matrix exponentiation (`O(log n)`):** Possible mathematically, but overkill for interview settings unless explicitly asked for `n` in the billions."
        ],
        honestNote:
          "**Forward preview to Chapter 18 (Dynamic Programming):** Why did pure recursion repeat `fib(3)` and `fib(2)` so many times? Because Fibonacci has **overlapping subproblems**. In Chapter 18 you will learn **memoization** (caching recursive results so each `fib(k)` runs only once) and **tabulation** (building an array bottom-up) — the exact cure whenever naive recursion explodes on repeated states."
      },
      dryRun: {
        setup: "Trace the optimal rolling loop on `n = 5` (after checking `n <= 1`).",
        columns: ["i", "prev2 (F(i-2))", "prev1 (F(i-1))", "curr = prev1 + prev2", "After shift"],
        rows: [
          ["init", "0", "1", "—", "`prev2 = 0, prev1 = 1`"],
          ["2", "0", "1", "1", "`prev2 = 1, prev1 = 1`"],
          ["3", "1", "1", "2", "`prev2 = 1, prev1 = 2`"],
          ["4", "1", "2", "3", "`prev2 = 2, prev1 = 3`"],
          ["5", "2", "3", "5", "`prev2 = 3, prev1 = 5`"]
        ],
        result: "Loop ends and returns `prev1 = 5` (`F(5) = 5`)."
      },
      edgeCases: [
        "`n = 0` → base guard returns `0` immediately.",
        "`n = 1` → base guard returns `1` immediately.",
        "`n = 2` → loop runs once (`i = 2`), returns `1`.",
        "`n = 30` → `F(30) = 832040`, well inside Java `int` range (overflow starts at `F(47)`)."
      ],
      commonMistake:
        "Forgetting `if (n == 0)` and returning `prev1` (`1`) instead of `0`, or updating `prev1` before copying its old value into `prev2` (`prev2 = prev1; prev1 = curr;` order matters)."
    },

    /* ========================= QUESTION 252 ========================= */
    {
      number: 252,
      title: "Binary Watch",
      difficulty: "Easy",
      statement:
        "A binary watch has **4 LEDs** on the top representing hours (`0–11`, values `8, 4, 2, 1`) and **6 LEDs** on the bottom representing minutes (`0–59`, values `32, 16, 8, 4, 2, 1`). Given an integer `turnedOn` representing the number of LEDs currently lit, return all possible valid times in **any order**. Hours must not have a leading zero (`\"1:00\"`), while minutes must always be two digits (`\"10:02\"`).",
      example: "Input:  turnedOn = 1\nOutput: [\"0:01\",\"0:02\",\"0:04\",\"0:08\",\"0:16\",\"0:32\",\"1:00\",\"2:00\",\"4:00\",\"8:00\"]",
      constraints: [
        "`0 <= turnedOn <= 10`"
      ],
      howToThink: [
        "**Look at the tiny search space:** There are only `10` LEDs total (4 for hours, 6 for minutes) and only `12 × 60 = 720` possible valid watch times.",
        "**Model it as combinations (backtracking):** Put all 10 LED values into one list: indices `0–3` add to `hour`, indices `4–9` add to `minute`. Choose exactly `turnedOn` distinct LEDs using a `start` index so you never double-count the same subset in a different order.",
        "**Prune invalid times immediately:** If `hour > 11` or `minute > 59`, stop that branch right away — turning on *more* LEDs can only increase `hour` or `minute`, never fix it!",
        "**Format carefully:** Minutes below `10` need a leading zero (`\"0\" + minute`), while hours never get a leading zero."
      ],
      bruteForce: {
        approach:
          "Enumerate all `12 × 60 = 720` valid `(hour, minute)` clock times directly. For each time, count how many bits are lit using `Integer.bitCount(hour) + Integer.bitCount(minute)` and keep it if the sum equals `turnedOn`.",
        time: "O(1) (always 720 iterations)",
        space: "O(1) excluding output",
        code: `import java.util.*;

class Solution {
    public List<String> readBinaryWatch(int turnedOn) {
        List<String> result = new ArrayList<>();
        for (int h = 0; h < 12; h++) {
            for (int m = 0; m < 60; m++) {
                if (Integer.bitCount(h) + Integer.bitCount(m) == turnedOn) {
                    result.add(h + ":" + (m < 10 ? "0" + m : m));
                }
            }
        }
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Use backtracking to pick exactly `turnedOn` LEDs out of the 10 available LEDs (4 hour LEDs followed by 6 minute LEDs). Pass `start` to avoid duplicate combinations, and prune any branch where `hour >= 12` or `minute >= 60` before recursing deeper.",
        time: "O(C(10, turnedOn)) — at most 252 valid combinations",
        space: "O(turnedOn) call stack (max 10)",
        code: `import java.util.*;

class Solution {
    private static final int[] HOURS = {8, 4, 2, 1};
    private static final int[] MINUTES = {32, 16, 8, 4, 2, 1};

    public List<String> readBinaryWatch(int turnedOn) {
        List<String> result = new ArrayList<>();
        if (turnedOn > 8) return result; // max lit in valid time is 3 (h=11) + 5 (m=59) = 8
        backtrack(turnedOn, 0, 0, 0, result);
        return result;
    }

    private void backtrack(int left, int start, int hour, int minute,
                           List<String> result) {
        if (hour >= 12 || minute >= 60) return; // prune invalid clock values
        if (left == 0) {
            result.add(hour + ":" + (minute < 10 ? "0" + minute : minute));
            return;
        }
        for (int i = start; i < 10; i++) {
            if (i < 4) {
                backtrack(left - 1, i + 1, hour + HOURS[i], minute, result);
            } else {
                backtrack(left - 1, i + 1, hour, minute + MINUTES[i - 4], result);
            }
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Backtracking generates only combinations of exactly `turnedOn` LEDs and prunes impossible `hour >= 12` or `minute >= 60` branches immediately, instead of scanning every possible time on the clock.",
        alternatives: [
          "**720-iteration `bitCount` loop:** Honestly just as fast in practice (`O(1)` fixed work) and only 7 lines long — a completely valid interview answer.",
          "**Permuting LED choices (`start = 0` with `used[]`):** Explores `k!` duplicates of the same LED subset and requires a `HashSet` to deduplicate; always use `start = i + 1` for combinations."
        ],
        honestNote:
          "This is a rare problem where the brute-force `12 × 60` loop is **shorter and arguably clearer** than backtracking because the clock domain is fixed at 720 times. Mentioning both shows great engineering judgment: use backtracking if the number of LEDs could grow dynamically, or the `720` loop when the watch is fixed."
      },
      dryRun: {
        setup: "Trace `backtrack` with `turnedOn = 1` starting at `(left=1, start=0, hour=0, minute=0)`.",
        columns: ["Loop i", "LED chosen", "New (hour, minute)", "Valid?", "Action"],
        rows: [
          ["0", "hour 8", "(8, 0)", "yes", "`left == 0` → add `\"8:00\"`"],
          ["1", "hour 4", "(4, 0)", "yes", "`left == 0` → add `\"4:00\"`"],
          ["2", "hour 2", "(2, 0)", "yes", "`left == 0` → add `\"2:00\"`"],
          ["3", "hour 1", "(1, 0)", "yes", "`left == 0` → add `\"1:00\"`"],
          ["4", "min 32", "(0, 32)", "yes", "`left == 0` → add `\"0:32\"`"],
          ["5–9", "min 16..1", "(0, 16)..(0, 1)", "yes", "Add `\"0:16\"`, `\"0:08\"`, `\"0:04\"`, `\"0:02\"`, `\"0:01\"`"]
        ],
        result: "Collects all 10 valid 1-LED times without duplicates."
      },
      edgeCases: [
        "`turnedOn = 0` → `left == 0` immediately at root, returns `[\"0:00\"]`.",
        "`turnedOn = 9` or `10` → impossible because max hour bits (`11 = 1011`, 3 bits) + max minute bits (`59 = 111011`, 5 bits) = 8; returns `[]`.",
        "Single-digit minutes like `hour = 1, minute = 2` → must format as `\"1:02\"`, never `\"1:2\"`.",
        "`hour = 12` (e.g., `8 + 4`) or `minute = 60` (`32 + 16 + 8 + 4`) → both are **invalid** and pruned by `>=`."
      ],
      commonMistake:
        "Writing `hour > 12 || minute > 60` instead of `>=` (hours run `0–11` and minutes run `0–59`), or forgetting the leading zero on single-digit minutes."
    },

    /* ========================= QUESTION 253 ========================= */
    {
      number: 253,
      title: "Pow(x, n)",
      difficulty: "Medium",
      statement:
        "Implement `myPow(double x, int n)`, which calculates `x` raised to the power `n` (`x^n`).",
      example: "Input:  x = 2.00000, n = 10\nOutput: 1024.00000\n\nInput:  x = 2.00000, n = -2\nOutput: 0.25000\nExplanation: 2^(-2) = 1 / 2^2 = 0.25.",
      constraints: [
        "`-100.0 < x < 100.0`",
        "`-2^31 <= n <= 2^31 - 1`",
        "`n` is an integer.",
        "Either `x` is not zero or `n > 0`.",
        "`-10^4 <= x^n <= 10^4`"
      ],
      howToThink: [
        "**Watch the negative `int` trap right away:** If `n = -2147483648` (`Integer.MIN_VALUE`), doing `-n` inside an `int` **overflows** back to `-2147483648`! Promote `n` to a `long exp = n` before negating.",
        "**Handle negative exponents once up front:** `x^(-exp) == (1.0 / x)^exp`. Convert once so the recursive helper only sees `exp >= 0`.",
        "**Spot why naive multiplication fails:** Multiplying `x` by itself `2^31 - 1` times takes over 2 billion steps and times out.",
        "**Halve the exponent recursively (Binary Exponentiation):** Notice `x^10 = (x^5)^2` and `x^5 = x * (x^2)^2`. Computing `half = fastPow(x, exp / 2)` **once** and squaring it cuts the work in half every single call!"
      ],
      bruteForce: {
        approach:
          "Promote `n` to `long exp`, invert `x = 1.0 / x` and negate `exp` if negative, then multiply `ans` by `x` in a loop `exp` times.",
        time: "O(|n|)",
        space: "O(1)",
        code: `class Solution {
    public double myPow(double x, int n) {
        long exp = n;
        if (exp < 0) {
            x = 1.0 / x;
            exp = -exp;
        }
        double ans = 1.0;
        for (long i = 0; i < exp; i++) {
            ans *= x;
        }
        return ans;
    }
}`
      },
      optimal: {
        approach:
          "Use recursive **binary exponentiation**. Base case: `exp == 0` returns `1.0`. Compute `half = fastPow(x, exp / 2)` once. If `exp` is even return `half * half`; if odd return `half * half * x`.",
        time: "O(log |n|)",
        space: "O(log |n|) call stack",
        code: `class Solution {
    public double myPow(double x, int n) {
        long exp = n;
        if (exp < 0) {
            x = 1.0 / x;
            exp = -exp;
        }
        return fastPow(x, exp);
    }

    private double fastPow(double x, long exp) {
        if (exp == 0) return 1.0;
        double half = fastPow(x, exp / 2);
        if (exp % 2 == 0) {
            return half * half;
        }
        return half * half * x;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Squaring a single recursive `half` call slashes `2,147,483,647` multiplications down to at most `31` steps (`log₂(2^31) = 31`).",
        alternatives: [
          "**Calling `fastPow(x, exp / 2) * fastPow(x, exp / 2)` twice:** Huge trap! Calling it twice rebuilds the entire binary recursion tree and drops speed all the way back to `O(n)`.",
          "**Iterative binary exponentiation:** Square `x` and multiply into `ans` whenever `(exp & 1) == 1`, shifting `exp >>= 1`. Runs in `O(log |n|)` time and `O(1)` space — mention it if the interviewer asks to remove the recursion stack."
        ],
        honestNote:
          "Java's `Math.pow(x, n)` obviously exists, and you should never submit it as your interview solution. Interviewers ask this specifically for **binary exponentiation + `Integer.MIN_VALUE` overflow handling**."
      },
      dryRun: {
        setup: "Trace `fastPow(2.0, 10)` unwinding from the base case.",
        columns: ["Call", "exp", "exp % 2", "half returned", "Return value"],
        rows: [
          ["fastPow(2, 10)", "10", "0 (even)", "32.0", "`32 * 32 = 1024.0`"],
          ["fastPow(2, 5)", "5", "1 (odd)", "4.0", "`4 * 4 * 2 = 32.0`"],
          ["fastPow(2, 2)", "2", "0 (even)", "2.0", "`2 * 2 = 4.0`"],
          ["fastPow(2, 1)", "1", "1 (odd)", "1.0", "`1 * 1 * 2 = 2.0`"],
          ["fastPow(2, 0)", "0", "base", "—", "`1.0`"]
        ],
        result: "Returns `1024.0` in just 5 calls instead of 10 multiplications."
      },
      edgeCases: [
        "`n = 0` (even for any `x`) → returns `1.0` immediately.",
        "`n = Integer.MIN_VALUE` (`-2147483648`) → promoting to `long exp = n` avoids `-n` overflow; `x = 1.0 / x` and `exp = 2147483648L` work cleanly.",
        "`x = 1.0` or `x = -1.0` with `n = Integer.MIN_VALUE` → returns `1.0` in 31 fast steps.",
        "Negative `x` with odd vs even `n`, e.g. `(-2)^3 = -8.0` and `(-2)^2 = 4.0` → handled naturally by the odd multiplication."
      ],
      commonMistake:
        "Negating `n` directly as an `int` (crashes/loops forever on `Integer.MIN_VALUE`), or writing `fastPow(x, exp / 2) * fastPow(x, exp / 2)` instead of storing `half` once."
    },
    /* ========================= QUESTION 254 ========================= */
    {
      number: 254,
      title: "Subsets",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums` of **unique** elements, return all possible subsets (the power set). The solution set must not contain duplicate subsets, and you may return the subsets in **any order**.",
      example: "Input:  nums = [1, 2, 3]\nOutput: [[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]",
      constraints: [
        "`1 <= nums.length <= 10`",
        "`-10 <= nums[i] <= 10`",
        "All numbers in `nums` are **unique**."
      ],
      howToThink: [
        "**Count the output size first:** Each element is either in or out, so there are always exactly `2^n` subsets. When `n = 10`, `2^10 = 1024` — super comfortable for backtracking.",
        "**Notice every node is a valid answer:** Unlike combinations of fixed size `k`, you do **not** wait for a leaf to save `path`. Even the empty list `[]` at the root and every partial prefix along the way is a valid subset!",
        "**Prevent order duplicates using `start`:** `[1, 2]` and `[2, 1]` are the same subset. Only choosing elements at indices `i >= start` guarantees each subset is built in strictly increasing index order.",
        "**Use the exact template:** Save `new ArrayList<>(path)` on entry, loop `i` from `start` to `nums.length - 1`, choose `nums[i]`, recurse with `i + 1`, then undo."
      ],
      bruteForce: {
        approach:
          "Use iterative subset doubling: start with `result = [[]]`. For each number `num` in `nums`, copy every existing subset in `result`, append `num` to the copy, and add all the new lists back into `result`.",
        time: "O(n · 2^n)",
        space: "O(n · 2^n) for storing output subsets",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        result.add(new ArrayList<>());
        for (int num : nums) {
            int size = result.size();
            for (int i = 0; i < size; i++) {
                List<Integer> copy = new ArrayList<>(result.get(i));
                copy.add(num);
                result.add(copy);
            }
        }
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Use standard `start`-index backtracking. Every recursive call immediately records a copy of `path` (since every prefix is a valid subset), then tries extending `path` with each element `nums[i]` for `i >= start`, recursing on `i + 1`, and popping after the call returns.",
        time: "O(n · 2^n) (copying `2^n` subsets of avg length `n / 2`)",
        space: "O(n) auxiliary working space (excluding output)",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        backtrack(nums, 0, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int[] nums, int start, List<Integer> path,
                           List<List<Integer>> result) {
        result.add(new ArrayList<>(path));
        for (int i = start; i < nums.length; i++) {
            path.add(nums[i]);
            backtrack(nums, i + 1, path, result);
            path.remove(path.size() - 1);
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "The `start` index prevents generating duplicate orderings like `[1, 2]` and `[2, 1]` without needing any `HashSet` or sorting, and copying `path` at every recursion node collects all `2^n` subsets in one clean DFS pass.",
        alternatives: [
          "**Include / exclude recursion:** Branch twice per index (`include` then `exclude`) and save only when `index == nums.length`. Same `O(n · 2^n)` complexity, slightly more calls (`2^(n+1) - 1` vs `2^n`).",
          "**Bitmask enumeration (`for mask = 0 .. (1 << n) - 1`):** Great iterative alternative for `n <= 20`, same `O(n · 2^n)` time, zero recursion stack."
        ],
        honestNote:
          "You cannot beat `O(n · 2^n)` time because **just constructing and returning the output** requires writing all `2^n` subsets totaling `n · 2^(n-1)` elements. Master this exact template — Questions 255, 258, 259, 260, and 261 all tweak just 1 or 2 lines of it!"
      },
      dryRun: {
        setup: "Trace `backtrack` on `nums = [1, 2, 3]`.",
        columns: ["Call", "path on entry", "Added to result", "Loop choices (i = start..2)"],
        rows: [
          ["(start=0)", "`[]`", "`[]`", "`i=0 (1)`, `i=1 (2)`, `i=2 (3)`"],
          ["(start=1)", "`[1]`", "`[1]`", "`i=1 (2)`, `i=2 (3)`"],
          ["(start=2)", "`[1, 2]`", "`[1, 2]`", "`i=2 (3)`"],
          ["(start=3)", "`[1, 2, 3]`", "`[1, 2, 3]`", "loop ends; pop `3`, pop `2`"],
          ["(start=3)", "`[1, 3]`", "`[1, 3]`", "loop ends; pop `3`, pop `1`"],
          ["(start=2)", "`[2]`", "`[2]`", "`i=2 (3)` → adds `[2, 3]`"],
          ["(start=3)", "`[3]`", "`[3]`", "loop ends; done"]
        ],
        result: "Produces all 8 subsets: `[], [1], [1,2], [1,2,3], [1,3], [2], [2,3], [3]`."
      },
      edgeCases: [
        "Single element `[0]` → returns `[[], [0]]`.",
        "Negative values `[-1, -2]` → handled identically because we branch by **index**, not value.",
        "Forgetting to copy `path` → `result` ends up containing 8 empty lists `[[], [], ..., []]`."
      ],
      commonMistake:
        "Writing `result.add(path)` instead of `result.add(new ArrayList<>(path))`, or passing `start + 1` instead of `i + 1` into the recursive call (which produces duplicate subsets and repeats elements)."
    },

    /* ========================= QUESTION 255 ========================= */
    {
      number: 255,
      title: "Subsets II",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums` that **may contain duplicates**, return all possible subsets (the power set). The solution set must **not contain duplicate subsets**. Return the solution in **any order**.",
      example: "Input:  nums = [1, 2, 2]\nOutput: [[],[1],[1,2],[1,2,2],[2],[2,2]]",
      constraints: [
        "`1 <= nums.length <= 10`",
        "`-10 <= nums[i] <= 10`"
      ],
      howToThink: [
        "**Pinpoint where duplicates come from:** In `[1, 2, 2]`, picking the *first* `2` at depth 0 and picking the *second* `2` at depth 0 both start the exact same subtree `[2, ...]`!",
        "**Notice what you DO want to keep:** `[2, 2]` **is valid** — that picks the first `2` at depth 0 and the second `2` at depth 1 (a parent-child choice, not siblings).",
        "**Sort first to group identical values:** Once `nums` is sorted, equal numbers sit right next to each other, so a duplicate sibling is simply `nums[i] == nums[i - 1]`.",
        "**Apply the golden skip rule:** `if (i > start && nums[i] == nums[i - 1]) continue;` skips duplicate **siblings** (same `start` loop) while allowing the first `2` (`i == start`) to recurse into the second `2` at the next depth."
      ],
      bruteForce: {
        approach:
          "Sort `nums` (so duplicate subsets produce identical list orderings), run the plain Subsets backtracking, and insert every copied subset into a `HashSet<List<Integer>>` to strip duplicates at the end.",
        time: "O(n · 2^n)",
        space: "O(n · 2^n) extra hashing overhead for the set",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> subsetsWithDup(int[] nums) {
        Arrays.sort(nums);
        Set<List<Integer>> unique = new HashSet<>();
        backtrack(nums, 0, new ArrayList<>(), unique);
        return new ArrayList<>(unique);
    }

    private void backtrack(int[] nums, int start, List<Integer> path,
                           Set<List<Integer>> unique) {
        unique.add(new ArrayList<>(path));
        for (int i = start; i < nums.length; i++) {
            path.add(nums[i]);
            backtrack(nums, i + 1, path, unique);
            path.remove(path.size() - 1);
        }
    }
}`
      },
      optimal: {
        approach:
          "Sort `nums` once up front, then add a single line inside the `for` loop: `if (i > start && nums[i] == nums[i - 1]) continue;`. This prunes duplicate subtrees **before** even entering them — zero `HashSet` and zero list hashing needed.",
        time: "O(n · 2^n) (tighter in practice — skips duplicate branches immediately)",
        space: "O(n) auxiliary working space (excluding output)",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> subsetsWithDup(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> result = new ArrayList<>();
        backtrack(nums, 0, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int[] nums, int start, List<Integer> path,
                           List<List<Integer>> result) {
        result.add(new ArrayList<>(path));
        for (int i = start; i < nums.length; i++) {
            if (i > start && nums[i] == nums[i - 1]) {
                continue; // skip duplicate sibling at the same depth
            }
            path.add(nums[i]);
            backtrack(nums, i + 1, path, result);
            path.remove(path.size() - 1);
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting plus `i > start && nums[i] == nums[i - 1]` cuts duplicate subtrees right at the parent loop, eliminating the `HashSet<List<Integer>>` memory overhead and repeated `List.hashCode()` calls.",
        alternatives: [
          "**`if (i > 0 && nums[i] == nums[i - 1])` (wrong!):** Writing `i > 0` instead of `i > start` blocks `[2, 2]` completely because the second `2` gets skipped even when entering a deeper level.",
          "**Frequency-count backtracking:** Count occurrences of each unique value in a `HashMap` and decide to take `0, 1, ..., count` copies. Also clean and works without sorting, though slightly more code."
        ],
        honestNote:
          "The single condition `i > start && nums[i] == nums[i - 1]` is one of the **top 5 backtracking lines to memorize** — understand *why* `i > start` means \"already tried this value as a sibling in this exact `for` loop\" and it will never trip you up."
      },
      dryRun: {
        setup: "Trace `nums = [1, 2, 2]` (already sorted).",
        columns: ["Depth / start", "path", "i", "nums[i]", "Skip?", "Action"],
        rows: [
          ["0 / start=0", "`[]`", "0", "1", "no (`i == start`)", "Add `1` → recurse(`start=1`)"],
          ["1 / start=1", "`[1]`", "1", "2", "no (`i == start`)", "Add `2` → recurse(`start=2`)"],
          ["2 / start=2", "`[1, 2]`", "2", "2", "no (`i == start`)", "Add `2` → saves `[1, 2, 2]`"],
          ["1 / start=1", "`[1]`", "2", "2", "**YES** (`2>1 && 2==2`)", "Skip duplicate `[1, 2]`!"],
          ["0 / start=0", "`[]`", "1", "2", "no (`2 != 1`)", "Add `2` → saves `[2]` and `[2, 2]`"],
          ["0 / start=0", "`[]`", "2", "2", "**YES** (`2>0 && 2==2`)", "Skip duplicate `[2]`!"]
        ],
        result: "Returns `[[], [1], [1,2], [1,2,2], [2], [2,2]]` with zero duplicates."
      },
      edgeCases: [
        "All elements identical `[4, 4, 4]` → returns `[[], [4], [4, 4], [4, 4, 4]]` (4 subsets, not 8).",
        "Unsorted input with separated duplicates `[2, 1, 2]` → `Arrays.sort(nums)` turns it into `[1, 2, 2]` before backtracking.",
        "Single element `[7]` → returns `[[], [7]]`."
      ],
      commonMistake:
        "Forgetting `Arrays.sort(nums)` before backtracking, or writing `i > 0` instead of `i > start` (which drops legitimate subsets containing repeated elements like `[2, 2]`)."
    },

    /* ========================= QUESTION 256 ========================= */
    {
      number: 256,
      title: "Permutations",
      difficulty: "Medium",
      statement:
        "Given an array `nums` of **distinct** integers, return all possible permutations. You can return the answer in **any order**.",
      example: "Input:  nums = [1, 2, 3]\nOutput: [[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]",
      constraints: [
        "`1 <= nums.length <= 6`",
        "`-10 <= nums[i] <= 10`",
        "All integers of `nums` are **unique**."
      ],
      howToThink: [
        "**Compare with Subsets:** In Subsets, order does NOT matter (`[1, 2] == [2, 1]`), so we used `start` to move forward only. In Permutations, **order DOES matter**, so at every depth we may pick **any unused element from index `0` to `n - 1`**.",
        "**Track what is already inside `path`:** Because we loop from `i = 0` every time, we must skip elements already placed earlier in the current permutation.",
        "**Count the tree:** There are `n` choices for slot 0, `n - 1` for slot 1, ..., `1` for the last slot — exactly `n!` permutations. For `n = 6`, `6! = 720`.",
        "**Replace slow `path.contains()` with `boolean[] used`:** Checking `used[i]` takes `O(1)` time instead of scanning `path` linearly every step."
      ],
      bruteForce: {
        approach:
          "Backtrack with a loop `i = 0 .. nums.length - 1`. Before choosing `nums[i]`, check `if (path.contains(nums[i])) continue;` to avoid reusing an element already inside `path`. Record a copy when `path.size() == nums.length`.",
        time: "O(n² · n!) (`path.contains()` is `O(n)` per branch)",
        space: "O(n) auxiliary space (excluding output)",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        backtrack(nums, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int[] nums, List<Integer> path,
                           List<List<Integer>> result) {
        if (path.size() == nums.length) {
            result.add(new ArrayList<>(path));
            return;
        }
        for (int num : nums) {
            if (path.contains(num)) continue; // O(n) linear scan
            path.add(num);
            backtrack(nums, path, result);
            path.remove(path.size() - 1);
        }
    }
}`
      },
      optimal: {
        approach:
          "Keep a `boolean[] used` array indexed alongside `nums`. When choosing `nums[i]`, mark `used[i] = true` and append to `path`; after recursing, undo both (`path.remove(...)` and `used[i] = false`).",
        time: "O(n · n!) (copying `n!` permutations of length `n`)",
        space: "O(n) auxiliary space (`used[]`, `path`, call stack)",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        boolean[] used = new boolean[nums.length];
        backtrack(nums, used, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int[] nums, boolean[] used, List<Integer> path,
                           List<List<Integer>> result) {
        if (path.size() == nums.length) {
            result.add(new ArrayList<>(path));
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            path.add(nums[i]);
            backtrack(nums, used, path, result);
            path.remove(path.size() - 1);
            used[i] = false;
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "The `boolean[] used` array eliminates the `O(n)` `path.contains()` scan at every step — and it scales seamlessly to *Permutations II* where values repeat (so checking values via `contains()` would completely break).",
        alternatives: [
          "**In-place swap backtracking:** Swap `nums[index]` with `nums[i]` for `i >= index`, recurse on `index + 1`, then swap back. Avoids `used[]` and `path` (still `O(n · n!)` time and `O(n)` stack), though `used[]` keeps the code much easier to adapt to duplicates."
        ],
        honestNote:
          "Because `nums.length <= 6`, `path.contains()` also passes on LeetCode, **but always write `boolean[] used` in interviews** — it is `O(1)` lookup, tracks **indices** rather than values, and immediately sets you up for Question 257 (*Permutations II*)."
      },
      dryRun: {
        setup: "Trace `nums = [1, 2, 3]` down the first two branches.",
        columns: ["Depth", "path", "used [0,1,2]", "Action"],
        rows: [
          ["0", "`[]`", "`[F, F, F]`", "Pick `i=0 (1)` → `used=[T,F,F]`"],
          ["1", "`[1]`", "`[T, F, F]`", "Skip `i=0`; pick `i=1 (2)` → `used=[T,T,F]`"],
          ["2", "`[1, 2]`", "`[T, T, F]`", "Pick `i=2 (3)` → `used=[T,T,T]`"],
          ["3", "`[1, 2, 3]`", "`[T, T, T]`", "Base case! Save `[1, 2, 3]`, undo `3`, undo `2`"],
          ["1", "`[1]`", "`[T, F, F]`", "Next loop `i=2 (3)` → saves `[1, 3, 2]`"]
        ],
        result: "Continues for `i=1 (2)` and `i=2 (3)` at depth 0, yielding all `3! = 6` permutations."
      },
      edgeCases: [
        "Single element `[1]` → returns `[[1]]`.",
        "Two elements `[0, 1]` → returns `[[0, 1], [1, 0]]`.",
        "Negative values `[-1, 0, 1]` → `used[]` tracks indices, never values, so negatives work cleanly."
      ],
      commonMistake:
        "Forgetting to reset `used[i] = false;` right after the recursive call returns, which permanently locks out elements from all remaining branches."
    },

    /* ========================= QUESTION 257 ========================= */
    {
      number: 257,
      title: "Permutations II",
      difficulty: "Medium",
      statement:
        "Given a collection of numbers, `nums`, that **might contain duplicates**, return all possible **unique permutations** in **any order**.",
      example: "Input:  nums = [1, 1, 2]\nOutput: [[1,1,2],[1,2,1],[2,1,1]]",
      constraints: [
        "`1 <= nums.length <= 8`",
        "`-10 <= nums[i] <= 10`"
      ],
      howToThink: [
        "**Notice what fails from Q256:** With `nums = [1a, 1b, 2]`, standard `used[]` generates both `[1a, 1b, 2]` and `[1b, 1a, 2]`, which look identical (`[1, 1, 2]`).",
        "**Sort so duplicates are adjacent:** Now equal numbers sit side by side (`nums[i] == nums[i - 1]`).",
        "**Enforce a strict order between identical values:** Decide that we are only allowed to use `1b` (`i`) **after** `1a` (`i - 1`) has already been placed earlier in the current permutation (`used[i - 1] == true`)!",
        "**Translate that into one `if` statement:** `if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;` — if the previous identical number is **not** currently used, we are trying to start a duplicate sibling branch at the same depth, so skip it."
      ],
      bruteForce: {
        approach:
          "Run standard *Permutations* with `boolean[] used` to generate all `n!` permutations (including duplicates), and store copies inside a `HashSet<List<Integer>>` to deduplicate.",
        time: "O(n · n!)",
        space: "O(n · n!) extra space for duplicate sets/hashing",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> permuteUnique(int[] nums) {
        Set<List<Integer>> unique = new HashSet<>();
        boolean[] used = new boolean[nums.length];
        backtrack(nums, used, new ArrayList<>(), unique);
        return new ArrayList<>(unique);
    }

    private void backtrack(int[] nums, boolean[] used, List<Integer> path,
                           Set<List<Integer>> unique) {
        if (path.size() == nums.length) {
            unique.add(new ArrayList<>(path));
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            path.add(nums[i]);
            backtrack(nums, used, path, unique);
            path.remove(path.size() - 1);
            used[i] = false;
        }
    }
}`
      },
      optimal: {
        approach:
          "Sort `nums` first, keep `boolean[] used`, and add `if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;`. This guarantees duplicate values are always picked left-to-right at each level, pruning every redundant subtree immediately.",
        time: "O(n · n!) worst case (all distinct); drastically fewer branches when duplicates exist",
        space: "O(n) auxiliary working space (excluding output)",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> permuteUnique(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> result = new ArrayList<>();
        boolean[] used = new boolean[nums.length];
        backtrack(nums, used, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int[] nums, boolean[] used, List<Integer> path,
                           List<List<Integer>> result) {
        if (path.size() == nums.length) {
            result.add(new ArrayList<>(path));
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            // Skip duplicate sibling: force identical elements to be chosen in index order
            if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;

            used[i] = true;
            path.add(nums[i]);
            backtrack(nums, used, path, result);
            path.remove(path.size() - 1);
            used[i] = false;
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Checking `!used[i - 1]` cuts duplicate subtrees right where they would start — for `[1, 1, 1, 1, 1, 1, 1, 2]`, it explores just **8 unique permutations** instead of wasting time building all **40,320** (`8!`) and hashing them!",
        alternatives: [
          "**Frequency `HashMap` backtracking:** Build `Map<Integer, Integer> count` and iterate over unique keys (`count > 0`, decrement, recurse, increment). Also completely avoids duplicates without sorting and is very intuitive.",
          "**Using `used[i - 1]` instead of `!used[i - 1]`:** Technically also avoids duplicates (reverse order), *but* `!used[i - 1]` prunes much earlier right at the top of the tree instead of waiting until the bottom leaves!"
        ],
        honestNote:
          "Compare **Subsets II** (`i > start && nums[i] == nums[i - 1]`) with **Permutations II** (`i > 0 && nums[i] == nums[i - 1] && !used[i - 1]`). In Subsets II, `start` already tells you whether `i - 1` was skipped at this level. In Permutations II, `i` resets to `0`, so `!used[i - 1]` plays that exact same role!"
      },
      dryRun: {
        setup: "Trace `nums = [1, 1, 2]` (sorted) at depth 0 (`used = [F, F, F]`).",
        columns: ["Depth", "i", "nums[i]", "used before", "!used[i-1]?", "Decision"],
        rows: [
          ["0", "0", "`1`", "`[F,F,F]`", "n/a (`i == 0`)", "Use `1` at index 0 → branch builds `[1,1,2]`, `[1,2,1]`"],
          ["1 (after idx 0)", "1", "`1`", "`[T,F,F]`", "false (`used[0]` is `T`)", "**Allowed!** Builds `[1, 1, 2]`"],
          ["0 (back)", "1", "`1`", "`[F,F,F]`", "**TRUE** (`used[0]` is `F`)", "**SKIP!** Entire duplicate `[1, ...]` subtree pruned"],
          ["0", "2", "`2`", "`[F,F,F]`", "false (`2 != 1`)", "Use `2` → branch builds `[2, 1, 1]`"]
        ],
        result: "Returns `[[1, 1, 2], [1, 2, 1], [2, 1, 1]]`."
      },
      edgeCases: [
        "All elements equal `[2, 2, 2]` → returns `[[2, 2, 2]]` in a single branch.",
        "Single element `[5]` → returns `[[5]]`.",
        "All elements distinct `[1, 2, 3]` → `!used[i - 1]` never triggers; behaves identically to *Permutations*."
      ],
      commonMistake:
        "Forgetting `Arrays.sort(nums)` or forgetting the `!` in `!used[i - 1]` — without sorting, equal values are not adjacent and duplicates leak straight through."
    },

    /* ========================= QUESTION 258 ========================= */
    {
      number: 258,
      title: "Combinations",
      difficulty: "Medium",
      statement:
        "Given two integers `n` and `k`, return all possible combinations of `k` numbers chosen from the range `[1, n]`. You may return the answer in **any order**.",
      example: "Input:  n = 4, k = 2\nOutput: [[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]",
      constraints: [
        "`1 <= n <= 20`",
        "`1 <= k <= n`"
      ],
      howToThink: [
        "**Notice it is Subsets with a fixed size `k`:** Order does not matter (`[1, 2]` equals `[2, 1]`), and every number `1..n` can be used at most once, so use `start = i + 1`.",
        "**Save only when `path.size() == k`:** Once you reach length `k`, record a copy of `path` and `return` immediately — no point exploring deeper.",
        "**Spot the wasted tail branches:** Suppose `n = 4, k = 3` and `path = []` (`need = 3` more numbers). Should the loop even try `i = 3` or `i = 4`? No! Starting at `3` only leaves `{3, 4}` (2 numbers) — impossible to fill 3 slots.",
        "**Compute the exact pruning limit:** If you still need `need = k - path.size()` numbers, the largest valid starting number `i` is `n - need + 1`."
      ],
      bruteForce: {
        approach:
          "Use standard `start`-index backtracking from `start` all the way to `n`. Save `new ArrayList<>(path)` whenever `path.size() == k` and return.",
        time: "O(k · C(n, k)) plus wasted dead-end calls",
        space: "O(k) auxiliary working space (excluding output)",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> combine(int n, int k) {
        List<List<Integer>> result = new ArrayList<>();
        backtrack(n, k, 1, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int n, int k, int start, List<Integer> path,
                           List<List<Integer>> result) {
        if (path.size() == k) {
            result.add(new ArrayList<>(path));
            return;
        }
        for (int i = start; i <= n; i++) {
            path.add(i);
            backtrack(n, k, i + 1, path, result);
            path.remove(path.size() - 1);
        }
    }
}`
      },
      optimal: {
        approach:
          "Add one sharp loop bound: `int need = k - path.size(); int limit = n - need + 1;`. Looping `for (int i = start; i <= limit; i++)` ensures **every single branch** that enters the loop actually has enough remaining numbers to finish a full combination of size `k`.",
        time: "O(k · C(n, k)) (zero dead-end branches!)",
        space: "O(k) auxiliary working space (excluding output)",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> combine(int n, int k) {
        List<List<Integer>> result = new ArrayList<>();
        backtrack(n, k, 1, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int n, int k, int start, List<Integer> path,
                           List<List<Integer>> result) {
        if (path.size() == k) {
            result.add(new ArrayList<>(path));
            return;
        }
        int need = k - path.size();
        int limit = n - need + 1; // guaranteed enough numbers left from i..n
        for (int i = start; i <= limit; i++) {
            path.add(i);
            backtrack(n, k, i + 1, path, result);
            path.remove(path.size() - 1);
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "The `n - need + 1` pruning bound eliminates every doomed branch where too few numbers remain in `[i, n]` to reach length `k`. For `n = 20, k = 18`, brute force visits thousands of dead ends while the pruned loop visits only `C(20, 18) = 190` paths!",
        alternatives: [
          "**Generate all `2^n` subsets and filter `size == k`:** Way too slow when `n = 20` (`2^20 ≈ 10^6`) and `k = 1` (only 20 answers!).",
          "**Include / exclude recursion:** Works if you also add `if (n - start + 1 < k - path.size()) return;`, though the `for`-loop form is cleaner."
        ],
        honestNote:
          "Double-check the `+ 1` on a tiny example in an interview: if `n = 4`, `k = 2`, `path = []`, then `need = 2`, so `limit = 4 - 2 + 1 = 3` → loop tries `i = 1, 2, 3` (never `4`). Quick sanity check guarantees zero off-by-one bugs."
      },
      dryRun: {
        setup: "Trace `n = 4, k = 2` with pruning (`limit = n - need + 1`).",
        columns: ["Call", "path", "need", "limit", "i values tried", "Saved"],
        rows: [
          ["start=1", "`[]`", "2", "`4-2+1 = 3`", "`1, 2, 3` (`4` pruned!)", "—"],
          ["start=2", "`[1]`", "1", "`4-1+1 = 4`", "`2, 3, 4`", "`[1,2], [1,3], [1,4]`"],
          ["start=3", "`[2]`", "1", "`4-1+1 = 4`", "`3, 4`", "`[2,3], [2,4]`"],
          ["start=4", "`[3]`", "1", "`4-1+1 = 4`", "`4`", "`[3,4]`"]
        ],
        result: "Returns `[[1,2], [1,3], [1,4], [2,3], [2,4], [3,4]]` with zero wasted calls."
      },
      edgeCases: [
        "`n = 1, k = 1` → `need = 1, limit = 1`, returns `[[1]]`.",
        "`k = n` (e.g., `n = 4, k = 4`) → `limit = 1` at every depth, returns `[[1, 2, 3, 4]]` in 4 calls.",
        "`k = 1` → returns `[[1], [2], ..., [n]]`."
      ],
      commonMistake:
        "Off-by-one error writing `i < n - need + 1` or `i <= n - need` instead of `i <= n - need + 1`, which silently drops the last valid combination (like `[3, 4]` when `n = 4, k = 2`)."
    },

    /* ========================= QUESTION 259 ========================= */
    {
      number: 259,
      title: "Combination Sum",
      difficulty: "Medium",
      statement:
        "Given an array of **distinct** integers `candidates` and a target integer `target`, return a list of all **unique combinations** of `candidates` where the chosen numbers sum to `target`. The **same** number may be chosen from `candidates` an **unlimited number of times**. Two combinations are unique if the frequency of at least one chosen number differs.",
      example: "Input:  candidates = [2, 3, 6, 7], target = 7\nOutput: [[2, 2, 3], [7]]\n\nExplanation: 2 + 2 + 3 = 7 and 7 = 7. [2, 3, 2] is the same combination as [2, 2, 3].",
      constraints: [
        "`1 <= candidates.length <= 30`",
        "`2 <= candidates[i] <= 40`",
        "All elements of `candidates` are **distinct**.",
        "`1 <= target <= 40`"
      ],
      howToThink: [
        "**Allow reuse with one tiny tweak:** Unlike Subsets (`i + 1`), passing **`i`** into the recursive call lets you pick `candidates[i]` again while still never stepping backwards to earlier indices (so `[2, 2, 3]` and `[2, 3, 2]` are never both generated).",
        "**Guarantee termination:** Every candidate is positive (`>= 2`), so subtracting `candidates[i]` from `remaining` strictly shrinks `remaining` toward `0`.",
        "**Sort to prune early:** If `candidates` is sorted ascending and `candidates[i] > remaining`, then **every later element** `candidates[i + 1], ...` is also too big — you can `break` straight out of the loop!",
        "**Hit base case cleanly:** When `remaining == 0`, add `new ArrayList<>(path)` and `return`."
      ],
      bruteForce: {
        approach:
          "Backtrack without sorting: pass `i` to allow unlimited reuse, subtract `candidates[i]` from `remaining`, and simply return if `remaining < 0` at the top of the next call.",
        time: "O(N^(T/M)) where `T = target`, `M = min(candidates)`",
        space: "O(T / M) call stack and path",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        List<List<Integer>> result = new ArrayList<>();
        backtrack(candidates, 0, target, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int[] candidates, int start, int remaining,
                           List<Integer> path, List<List<Integer>> result) {
        if (remaining == 0) {
            result.add(new ArrayList<>(path));
            return;
        }
        if (remaining < 0) return;

        for (int i = start; i < candidates.length; i++) {
            path.add(candidates[i]);
            backtrack(candidates, i, remaining - candidates[i], path, result);
            path.remove(path.size() - 1);
        }
    }
}`
      },
      optimal: {
        approach:
          "Sort `candidates` once before backtracking. Inside the loop, check `if (candidates[i] > remaining) break;` — cutting off the current choice and every larger candidate after it before making another recursive call.",
        time: "O(N^(T/M)) worst case (much faster in practice via sorted `break` pruning)",
        space: "O(T / M) call stack and path",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        Arrays.sort(candidates);
        List<List<Integer>> result = new ArrayList<>();
        backtrack(candidates, 0, target, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int[] candidates, int start, int remaining,
                           List<Integer> path, List<List<Integer>> result) {
        if (remaining == 0) {
            result.add(new ArrayList<>(path));
            return;
        }
        for (int i = start; i < candidates.length; i++) {
            if (candidates[i] > remaining) {
                break; // sorted: all following candidates are even larger
            }
            path.add(candidates[i]);
            backtrack(candidates, i, remaining - candidates[i], path, result); // i allows reuse
            path.remove(path.size() - 1);
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Passing `i` (not `0`) prevents permutation duplicates like `[2, 3, 2]` without a `HashSet`, and sorting + `break` stops useless recursive calls as soon as the remaining sum drops below the current candidate.",
        alternatives: [
          "**`start = 0` with `HashSet` deduplication:** Huge blowup because it explores every ordering of every combination.",
          "**Not sorting + `if (candidates[i] > remaining) continue;`:** Works, just still scans the entire tail of `candidates` when `remaining` gets small."
        ],
        honestNote:
          "Sorting `candidates` costs `O(N log N)` for `N <= 30` — essentially free compared to the exponential search — and turns the inner check into a clean `break`. Note: this **only** terminates safely because all candidates are strictly positive (`>= 2`); if `0` or negatives were allowed, subtracting them would cause infinite recursion!"
      },
      dryRun: {
        setup: "Trace `candidates = [2, 3, 6, 7]` (sorted), `target = 7`.",
        columns: ["path", "remaining", "i / val", "Action"],
        rows: [
          ["`[]`", "7", "0 / `2`", "Push `2` → recurse(`start=0, rem=5`)"],
          ["`[2]`", "5", "0 / `2`", "Push `2` → recurse(`start=0, rem=3`)"],
          ["`[2, 2]`", "3", "0 / `2`", "Push `2` → `rem=1` → `candidates[0]=2 > 1`, **break!** Pop `2`"],
          ["`[2, 2]`", "3", "1 / `3`", "Push `3` → `rem=0` → **Save `[2, 2, 3]`!** Pop `3`"],
          ["`[2, 2]`", "3", "2 / `6`", "`6 > 3`, **break!** Pop `2`"],
          ["`[2]`", "5", "1 / `3`", "Push `3` → `rem=2` → `candidates[1]=3 > 2`, **break!** Pop `3`"],
          ["`[]`", "7", "3 / `7`", "Push `7` → `rem=0` → **Save `[7]`!**"]
        ],
        result: "Returns `[[2, 2, 3], [7]]`."
      },
      edgeCases: [
        "No valid combination (e.g. `candidates = [2], target = 3`) → returns `[]`.",
        "`candidates` unsorted like `[7, 3, 2, 6]` → `Arrays.sort` fixes it before `break` pruning runs.",
        "Single candidate dividing `target` evenly (`[2], target = 6`) → returns `[[2, 2, 2]]`."
      ],
      commonMistake:
        "Passing `i + 1` (forgets reuse) or passing `start` instead of `i` (re-picks earlier smaller numbers and generates duplicate permutations like `[3, 2, 2]`). Also never use `break` without sorting first!"
    },
    /* ========================= QUESTION 260 ========================= */
    {
      number: 260,
      title: "Combination Sum II",
      difficulty: "Medium",
      statement:
        "Given a collection of candidate numbers `candidates` (which **may contain duplicates**) and a target number `target`, find all **unique combinations** in `candidates` where the candidate numbers sum to `target`. Each number in `candidates` may be used **at most once** in each combination. The solution set must not contain duplicate combinations.",
      example: "Input:  candidates = [10, 1, 2, 7, 6, 1, 5], target = 8\nOutput: [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]",
      constraints: [
        "`1 <= candidates.length <= 100`",
        "`1 <= candidates[i] <= 50`",
        "`1 <= target <= 30`"
      ],
      howToThink: [
        "**Combine two rules you already know:** Like *Combination Sum* (Q259), we stop when `remaining == 0` and `break` when `candidates[i] > remaining` after sorting. Like *Subsets II* (Q255), we can use each **index** once (`i + 1`) and must skip duplicate **siblings**.",
        "**Watch out for `[1, 1, 6]` vs duplicate `[1, 7]`:** In sorted `[1, 1, 2, 5, 6, 7, 10]`, we **must** allow picking the first `1` at depth 0 and the second `1` at depth 1 (giving `[1, 1, 6]`), while skipping the second `1` as a fresh start at depth 0 (which would duplicate `[1, 7]`, `[1, 2, 5]`, etc.).",
        "**Notice why `candidates.length <= 100` would crush brute force:** Without pruning duplicates early, an input like `[1, 1, 1, ..., 1]` (100 ones, `target = 30`) explodes into astronomical duplicate branches and **Times Out**!"
      ],
      bruteForce: {
        approach:
          "Sort `candidates`, recurse with `i + 1` (each index used at most once), prune only when `candidates[i] > remaining`, and deduplicate finished combinations inside a `HashSet<List<Integer>>`.",
        time: "O(2^n · n) — times out on inputs full of duplicate values",
        space: "O(2^n · n) extra hashing memory",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> combinationSum2(int[] candidates, int target) {
        Arrays.sort(candidates);
        Set<List<Integer>> unique = new HashSet<>();
        backtrack(candidates, 0, target, new ArrayList<>(), unique);
        return new ArrayList<>(unique);
    }

    private void backtrack(int[] candidates, int start, int remaining,
                           List<Integer> path, Set<List<Integer>> unique) {
        if (remaining == 0) {
            unique.add(new ArrayList<>(path));
            return;
        }
        for (int i = start; i < candidates.length; i++) {
            if (candidates[i] > remaining) break;
            path.add(candidates[i]);
            backtrack(candidates, i + 1, remaining - candidates[i], path, unique);
            path.remove(path.size() - 1);
        }
    }
}`
      },
      optimal: {
        approach:
          "Sort `candidates` once, pass `i + 1` so each index is used at most once, `continue` on duplicate siblings (`i > start && candidates[i] == candidates[i - 1]`), and `break` as soon as `candidates[i] > remaining`.",
        time: "O(2^n) worst case (drastically pruned on duplicates & large tails)",
        space: "O(n) auxiliary working space (excluding output)",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> combinationSum2(int[] candidates, int target) {
        Arrays.sort(candidates);
        List<List<Integer>> result = new ArrayList<>();
        backtrack(candidates, 0, target, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int[] candidates, int start, int remaining,
                           List<Integer> path, List<List<Integer>> result) {
        if (remaining == 0) {
            result.add(new ArrayList<>(path));
            return;
        }
        for (int i = start; i < candidates.length; i++) {
            if (i > start && candidates[i] == candidates[i - 1]) {
                continue; // skip duplicate sibling at the same depth
            }
            if (candidates[i] > remaining) {
                break; // sorted: no later number can fit
            }
            path.add(candidates[i]);
            backtrack(candidates, i + 1, remaining - candidates[i], path, result);
            path.remove(path.size() - 1);
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Adding `i > start && candidates[i] == candidates[i - 1]` skips entire duplicate subtrees **before** exploring them — turning inputs like one hundred `1`s with `target = 30` from a guaranteed timeout into a single instant answer `[[1, 1, ..., 1]]`.",
        alternatives: [
          "**`HashSet` deduplication:** Too slow when many identical values exist, because duplicate branches are still fully explored.",
          "**Frequency-count backtracking:** Group values into `(val, count)` pairs and try taking `0..count` copies. Also fast and avoids duplicate siblings completely."
        ],
        honestNote:
          "Put the **duplicate check and `remaining` check** in either order inside the loop — checking `candidates[i] > remaining` with `break` works even faster if placed first because you stop immediately without doing any more iterations."
      },
      dryRun: {
        setup: "Trace sorted `candidates = [1, 1, 2, 5, 6, 7, 10]`, `target = 8` (showing key steps at depth 0 & 1).",
        columns: ["Depth / start", "path", "rem", "i / val", "Decision"],
        rows: [
          ["0 / 0", "`[]`", "8", "0 / `1`", "Pick `1` → recurse(`start=1, rem=7`)"],
          ["1 / 1", "`[1]`", "7", "1 / `1`", "`i == start` → **allowed!** Builds `[1, 1, 6]`"],
          ["1 / 1", "`[1]`", "7", "2 / `2`", "Builds `[1, 2, 5]`"],
          ["1 / 1", "`[1]`", "7", "5 / `7`", "`rem=0` → **saves `[1, 7]`**"],
          ["1 / 1", "`[1]`", "7", "6 / `10`", "`10 > 7` → **break!**"],
          ["0 / 0", "`[]`", "8", "1 / `1`", "`1>0 && 1==1` → **SKIP** duplicate `1` subtree!"],
          ["0 / 0", "`[]`", "8", "2 / `2`", "Builds `[2, 6]`"],
          ["0 / 0", "`[]`", "8", "6 / `10`", "`10 > 8` → **break!**"]
        ],
        result: "Returns `[[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]`."
      },
      edgeCases: [
        "100 copies of `1` with `target = 30` → duplicate sibling skip keeps runtime instant.",
        "No combination sums to `target` (e.g., `[2, 5, 2], target = 3`) → returns `[]`.",
        "Exact match with all elements (`[1, 2, 3], target = 6`) → returns `[[1, 2, 3]]`."
      ],
      commonMistake:
        "Passing `i` instead of `i + 1` (reuses the same element infinitely like Q259), or writing `i > 0` instead of `i > start` (which wrongly blocks `[1, 1, 6]`)."
    },

    /* ========================= QUESTION 261 ========================= */
    {
      number: 261,
      title: "Combination Sum III",
      difficulty: "Medium",
      statement:
        "Find all valid combinations of **`k` numbers** that sum up to **`n`** such that only numbers **`1` through `9`** are used and each number is used **at most once**. Return a list of all possible valid combinations in any order (no duplicate combinations).",
      example: "Input:  k = 3, n = 9\nOutput: [[1, 2, 6], [1, 3, 5], [2, 3, 4]]",
      constraints: [
        "`2 <= k <= 9`",
        "`1 <= n <= 60`"
      ],
      howToThink: [
        "**Combine Q258 and Q259:** You pick exactly `k` numbers (like *Combinations*) from `1..9`, each at most once (`i + 1`), summing to `n` (like *Combination Sum*).",
        "**Spot the super-small domain:** There are only `9` digits (`1..9`), so the entire search space is at most `C(9, k)` (never more than `126` combinations!).",
        "**Apply two instant pruning checks:**",
        "1. If `path.size() == k`: save **only** if `remaining == 0`, then `return` regardless.  2. Inside the loop, calculate `need = k - path.size()`, stop at `i <= 9 - need + 1`, and `break` early whenever `i > remaining`."
      ],
      bruteForce: {
        approach:
          "Generate all `C(9, k)` combinations of size `k` from `1..9`, and compute the sum of `path` only when `path.size() == k`.",
        time: "O(k · C(9, k)) (tiny constant, at most 126 leaves)",
        space: "O(k) call stack and path",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> combinationSum3(int k, int n) {
        List<List<Integer>> result = new ArrayList<>();
        backtrack(k, n, 1, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int k, int target, int start,
                           List<Integer> path, List<List<Integer>> result) {
        if (path.size() == k) {
            int sum = 0;
            for (int num : path) sum += num;
            if (sum == target) {
                result.add(new ArrayList<>(path));
            }
            return;
        }
        for (int i = start; i <= 9; i++) {
            path.add(i);
            backtrack(k, target, i + 1, path, result);
            path.remove(path.size() - 1);
        }
    }
}`
      },
      optimal: {
        approach:
          "Track `remaining` on the fly, return immediately if `path.size() == k` (saving if `remaining == 0`), bound the loop with `9 - need + 1` so enough digits remain, and `break` whenever `i > remaining` (since digits `1..9` are already sorted!).",
        time: "O(k · C(9, k)) (heavily pruned constant work)",
        space: "O(k) call stack and path",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> combinationSum3(int k, int n) {
        List<List<Integer>> result = new ArrayList<>();
        if (n < k * (k + 1) / 2 || n > 45) {
            return result; // impossible: smaller than min k digits or larger than sum(1..9)
        }
        backtrack(k, 1, n, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int k, int start, int remaining,
                           List<Integer> path, List<List<Integer>> result) {
        if (path.size() == k) {
            if (remaining == 0) {
                result.add(new ArrayList<>(path));
            }
            return;
        }
        int need = k - path.size();
        int limit = 9 - need + 1;
        for (int i = start; i <= limit; i++) {
            if (i > remaining) {
                break; // digits increase monotonically
            }
            path.add(i);
            backtrack(k, i + 1, remaining - i, path, result);
            path.remove(path.size() - 1);
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Tracking `remaining` removes the leaf summation loop, while the quick min/max guard (`k*(k+1)/2` and `45`), `9 - need + 1` limit, and `i > remaining` break prune every impossible branch immediately.",
        alternatives: [
          "**Checking all `2^9 = 512` subsets via bitmask:** Also runs in microseconds for fixed digits `1..9`, though less readable and harder to extend to larger ranges like `1..n`."
        ],
        honestNote:
          "Even without the `n > 45` pre-check, backtracking works cleanly — adding `n < k * (k + 1) / 2` and `n > 45` (or even the tighter upper bound `n > k * (19 - k) / 2`, the sum of the largest `k` digits) immediately returns `[]` for impossible targets like `k = 4, n = 1`."
      },
      dryRun: {
        setup: "Trace `k = 3, n = 9` from `(start=1, remaining=9, path=[])`.",
        columns: ["path", "rem", "need", "limit", "i tried", "Outcome"],
        rows: [
          ["`[]`", "9", "3", "7", "`1..7`", "Branches on `1, 2, ...` (`i=3`: min remaining `3+4+5 > 9` breaks deeper)"],
          ["`[1]`", "8", "2", "8", "`2..8`", "Tries `2, 3, ...`"],
          ["`[1, 2]`", "6", "1", "9", "`3..6`", "`i=6` hits `rem=0` → **saves `[1, 2, 6]`**; `i=7` breaks"],
          ["`[1, 3]`", "5", "1", "9", "`4..5`", "`i=5` hits `rem=0` → **saves `[1, 3, 5]`**; `i=6` breaks"],
          ["`[2, 3]`", "4", "1", "9", "`4`", "`i=4` hits `rem=0` → **saves `[2, 3, 4]`**; `i=5` breaks"]
        ],
        result: "Returns `[[1, 2, 6], [1, 3, 5], [2, 3, 4]]`."
      },
      edgeCases: [
        "`k = 4, n = 1` → minimum sum of 4 distinct positive digits is `1+2+3+4 = 10 > 1`; returns `[]` immediately.",
        "`k = 9, n = 45` → returns `[[1, 2, 3, 4, 5, 6, 7, 8, 9]]`.",
        "`k = 9, n = 46` → `n > 45` returns `[]` immediately."
      ],
      commonMistake:
        "Allowing `0` in the choices (only `1..9` are valid) or allowing digits `> 9` (like `[1, 10]` for `k = 2, n = 11`)."
    },

    /* ========================= QUESTION 262 ========================= */
    {
      number: 262,
      title: "Letter Combinations of a Phone Number",
      difficulty: "Medium",
      statement:
        "Given a string containing digits from `'2'` to `'9'` inclusive, return all possible letter combinations that the number could represent using a classic telephone keypad (`2→abc`, `3→def`, `4→ghi`, `5→jkl`, `6→mno`, `7→pqrs`, `8→tuv`, `9→wxyz`). Return the answer in **any order**. If `digits` is empty, return an empty list `[]`.",
      example: "Input:  digits = \"23\"\nOutput: [\"ad\",\"ae\",\"af\",\"bd\",\"be\",\"bf\",\"cd\",\"ce\",\"cf\"]",
      constraints: [
        "`0 <= digits.length <= 4`",
        "`digits[i]` is a digit in the range `['2', '9']`."
      ],
      howToThink: [
        "**Check the empty string edge case first:** When `digits = \"\"`, the problem expects `[]` — **not** `[\"\"]`! Guard it on line 1.",
        "**Map each digit cleanly:** Store a small constant lookup array `KEYS` where index `2` maps to `\"abc\"`, ..., index `9` maps to `\"wxyz\"` (no `HashMap` boxing needed).",
        "**Notice each digit controls one tree level:** Depth `0` picks one letter from `digits[0]`, depth `1` picks one letter from `digits[1]`, and so on. There is **no** `start` loop skipping earlier choices because every slot gets a letter from a **different** digit.",
        "**Use `StringBuilder` to avoid string churn:** Append a letter, recurse to `index + 1`, then delete the last character (`sb.deleteCharAt(sb.length() - 1)`) instead of creating brand-new immutable `String` copies at every internal node."
      ],
      bruteForce: {
        approach:
          "Build combinations iteratively level by level (BFS-style): start with `[\"\" ]`, and for each digit create a brand-new `ArrayList<String>` by concatenating every existing string with every letter mapped to that digit.",
        time: "O(n · 4^n) (creates extra intermediate strings at every depth)",
        space: "O(n · 4^n) for intermediate and output lists",
        code: `import java.util.*;

class Solution {
    private static final String[] KEYS = {
        "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"
    };

    public List<String> letterCombinations(String digits) {
        List<String> result = new ArrayList<>();
        if (digits.isEmpty()) return result;

        result.add("");
        for (char d : digits.toCharArray()) {
            String letters = KEYS[d - '0'];
            List<String> next = new ArrayList<>();
            for (String prefix : result) {
                for (char ch : letters.toCharArray()) {
                    next.add(prefix + ch);
                }
            }
            result = next;
        }
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Use backtracking with a single reusable `StringBuilder`. At each depth `index`, loop through the 3 or 4 letters for `digits.charAt(index)`, append, recurse on `index + 1`, and delete the last character on unwind. Convert to `String` only at the leaf.",
        time: "O(n · 4^n) (`7` and `9` map to 4 letters; copying each leaf string takes `O(n)`)",
        space: "O(n) auxiliary space (`StringBuilder` + call stack, excluding output)",
        code: `import java.util.*;

class Solution {
    private static final String[] KEYS = {
        "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"
    };

    public List<String> letterCombinations(String digits) {
        List<String> result = new ArrayList<>();
        if (digits == null || digits.isEmpty()) return result;

        backtrack(digits, 0, new StringBuilder(), result);
        return result;
    }

    private void backtrack(String digits, int index, StringBuilder path,
                           List<String> result) {
        if (index == digits.length()) {
            result.add(path.toString());
            return;
        }
        String letters = KEYS[digits.charAt(index) - '0'];
        for (int i = 0; i < letters.length(); i++) {
            path.append(letters.charAt(i));
            backtrack(digits, index + 1, path, result);
            path.deleteCharAt(path.length() - 1);
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "The reusable `StringBuilder` eliminates allocating intermediate `ArrayList` layers and temporary concatenated `String` objects at every internal depth, keeping extra working memory strictly `O(n)`.",
        alternatives: [
          "**Queue / iterative BFS expansion:** Also works cleanly and avoids recursion stack, great if an interviewer specifically asks for an iterative version.",
          "**Passing `path + ch` (immutable `String`):** Shorter by 1 line (no undo step needed), but allocates a new `char[]`/`String` copy on every recursive call."
        ],
        honestNote:
          "Time complexity is **still `O(n · 4^n)`** in the worst case (e.g., `\"9999\"` produces `4^4 = 256` strings of length 4) because you must build every output string. Also watch out: if you say `O(3^n)` in an interview, mention digits `7` and `9` have **4** letters, so the tight upper bound is `O(n · 4^n)`!"
      },
      dryRun: {
        setup: "Trace `digits = \"23\"` (`KEYS[2] = \"abc\"`, `KEYS[3] = \"def\"`).",
        columns: ["index", "path before", "letters", "Choice", "Action"],
        rows: [
          ["0", "`\"\"`", "`\"abc\"`", "`'a'`", "Append `'a'` → recurse(`index=1`)"],
          ["1", "`\"a\"`", "`\"def\"`", "`'d'`", "Append `'d'` → `index==2` → add `\"ad\"`, delete `'d'`"],
          ["1", "`\"a\"`", "`\"def\"`", "`'e'`", "Append `'e'` → add `\"ae\"`, delete `'e'`"],
          ["1", "`\"a\"`", "`\"def\"`", "`'f'`", "Append `'f'` → add `\"af\"`, delete `'f'`, return & delete `'a'`"],
          ["0", "`\"\"`", "`\"abc\"`", "`'b'`", "Similarly adds `\"bd\", \"be\", \"bf\"`"],
          ["0", "`\"\"`", "`\"abc\"`", "`'c'`", "Similarly adds `\"cd\", \"ce\", \"cf\"`"]
        ],
        result: "Returns all `3 × 3 = 9` combinations."
      },
      edgeCases: [
        "`digits = \"\"` → early return gives `[]`, NOT `[\"\"]`.",
        "Single digit `\"7\"` → returns `[\"p\", \"q\", \"r\", \"s\"]` (4 letters, not 3!).",
        "Repeated digits `\"22\"` → returns 9 strings including `\"aa\"`, `\"bb\"`, `\"cc\"` (duplicates across different digits are valid)."
      ],
      commonMistake:
        "Forgetting to guard `digits.isEmpty()` (so your base case `index == 0 == digits.length()` mistakenly adds `\"\"`), or mis-typing `\"pqrs\"` / `\"wxyz\"` in the keypad array."
    },

    /* ========================= QUESTION 263 ========================= */
    {
      number: 263,
      title: "Generate Parentheses",
      difficulty: "Medium",
      statement:
        "Given `n` pairs of parentheses, write a function to generate all combinations of **well-formed** (validly balanced) parentheses.",
      example: "Input:  n = 3\nOutput: [\"((()))\",\"(()())\",\"(())()\",\"()(())\",\"()()()\"]",
      constraints: [
        "`1 <= n <= 8`"
      ],
      howToThink: [
        "**State the two rules of valid parentheses:** At every prefix as you build left-to-right: (1) you may add `'('` **only** if you have placed fewer than `n` opening brackets (`open < n`); (2) you may add `')'` **only** if there is an unmatched `'('` waiting (`close < open`).",
        "**See how simple that makes the base case:** Because we **never** break either rule, any string that reaches length `2 * n` is **guaranteed valid** — no extra validator needed!",
        "**Spot the waste in brute force:** Trying all `2^(2n)` combinations of `'('` and `')'` generates `65,536` strings for `n = 8`, even though only `1,430` of them are valid!",
        "**Use `StringBuilder` + undo:** Append `'('`, recurse with `open + 1`, delete last char; then append `')'`, recurse with `close + 1`, delete last char."
      ],
      bruteForce: {
        approach:
          "Generate every possible string of length `2 * n` made of `'('` and `')'`. At each leaf, run a balance check (`balance` increments for `'('`, decrements for `')'`, never drops below `0`, and ends at `0`).",
        time: "O(n · 2^(2n))",
        space: "O(n) auxiliary space (excluding output)",
        code: `import java.util.*;

class Solution {
    public List<String> generateParenthesis(int n) {
        List<String> result = new ArrayList<>();
        generateAll(2 * n, new StringBuilder(), result);
        return result;
    }

    private void generateAll(int len, StringBuilder path, List<String> result) {
        if (path.length() == len) {
            if (isValid(path)) {
                result.add(path.toString());
            }
            return;
        }
        path.append('(');
        generateAll(len, path, result);
        path.deleteCharAt(path.length() - 1);

        path.append(')');
        generateAll(len, path, result);
        path.deleteCharAt(path.length() - 1);
    }

    private boolean isValid(StringBuilder sb) {
        int balance = 0;
        for (int i = 0; i < sb.length(); i++) {
            balance += (sb.charAt(i) == '(') ? 1 : -1;
            if (balance < 0) return false;
        }
        return balance == 0;
    }
}`
      },
      optimal: {
        approach:
          "Prune invalid prefixes *during* generation by tracking `open` and `close` counts: add `'('` only when `open < n`, and add `')'` only when `close < open`. Every string reaching length `2 * n` is automatically well-formed.",
        time: "O(4^n / √n) (strictly proportional to the `n`-th Catalan number × length `n`)",
        space: "O(n) auxiliary working space (`StringBuilder` + call stack)",
        code: `import java.util.*;

class Solution {
    public List<String> generateParenthesis(int n) {
        List<String> result = new ArrayList<>();
        backtrack(n, 0, 0, new StringBuilder(), result);
        return result;
    }

    private void backtrack(int n, int open, int close,
                           StringBuilder path, List<String> result) {
        if (path.length() == 2 * n) {
            result.add(path.toString());
            return;
        }
        if (open < n) {
            path.append('(');
            backtrack(n, open + 1, close, path, result);
            path.deleteCharAt(path.length() - 1);
        }
        if (close < open) {
            path.append(')');
            backtrack(n, open, close + 1, path, result);
            path.deleteCharAt(path.length() - 1);
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Enforcing `open < n` and `close < open` before recursing guarantees zero invalid prefixes are ever explored — shrinking `65,536` brute-force candidates at `n = 8` down to just `1,430` valid outputs (with no leaf validator needed).",
        alternatives: [
          "**Building with immutable `String` (`path + \"(\"`):** Simpler by two `deleteCharAt` lines, slightly more object allocations.",
          "**Using a `Stack<Character>` to validate:** Unnecessary here because `open` and `close` counters track exact balance in `O(1)` time (only one bracket type exists)."
        ],
        honestNote:
          "Notice the two `if` statements are **independent** (`if`, NOT `else if`)! Both choices can be valid at the same state — for instance, at `\"(\"` with `n = 2`, you can branch into **both** `\"((\"` AND `\"()\"`."
      },
      dryRun: {
        setup: "Trace `backtrack(n=2, open=0, close=0)`.",
        columns: ["path", "(open, close)", "open < 2?", "close < open?", "Action"],
        rows: [
          ["`\"\"`", "(0, 0)", "yes", "no", "Add `'('` → `\"(\"`"],
          ["`\"(\"`", "(1, 0)", "yes", "yes", "First branch `'('` → `\"((\"`"],
          ["`\"((\"`", "(2, 0)", "no", "yes", "Add `')'` → `\"(()\"` → `\"(())\"` (**save!**)"],
          ["`\"(\"`", "(1, 0)", "—", "yes", "Second branch `')'` → `\"()\"`"],
          ["`\"()\"`", "(1, 1)", "yes", "no", "Add `'('` → `\"()(\"` → `\"()()\"` (**save!**)"]
        ],
        result: "Returns `[\"(())\", \"()()\"]` (the 2nd Catalan number = 2)."
      },
      edgeCases: [
        "`n = 1` → returns `[\"()\"]`.",
        "`n = 2` → returns `[\"(())\", \"()()\"]`.",
        "`n = 8` → returns `1,430` strings (all valid, zero duplicates)."
      ],
      commonMistake:
        "Writing `else if (close < open)` instead of a separate `if (close < open)` (which misses half the valid combinations!), or checking `close < n` instead of `close < open` (which generates invalid strings like `\")(\"`)."
    },

    /* ========================= QUESTION 264 ========================= */
    {
      number: 264,
      title: "Palindrome Partitioning",
      difficulty: "Medium",
      statement:
        "Given a string `s`, partition `s` such that every substring of the partition is a **palindrome**. Return all possible palindrome partitionings of `s`.",
      example: "Input:  s = \"aab\"\nOutput: [[\"a\",\"a\",\"b\"], [\"aa\",\"b\"]]",
      constraints: [
        "`1 <= s.length <= 16`",
        "`s` consists only of lowercase English letters."
      ],
      howToThink: [
        "**Model partitions as choosing cut points:** Starting at index `start`, try every possible first piece `s[start .. end]` where `end` runs from `start` to `s.length() - 1`.",
        "**Prune non-palindromes IMMEDIATELY:** If `s[start .. end]` is NOT a palindrome, skip it right away — no matter how you slice the rest of the string, this partition is already broken!",
        "**Recurse on the remaining suffix:** When `s[start .. end]` *is* a palindrome, add `s.substring(start, end + 1)` to `path`, recurse from `end + 1`, then pop.",
        "**Hit base case at the end of `s`:** When `start == s.length()`, every piece in `path` has already been verified as a palindrome, so save a copy of `path`!"
      ],
      bruteForce: {
        approach:
          "At every gap between characters, decide either to cut or not cut (all `2^(n-1)` possible partitions). Only when reaching the end of `s`, loop over every piece in `path` and verify all of them are palindromes.",
        time: "O(n · 2^n) — never prunes bad prefixes early",
        space: "O(n) auxiliary working space",
        code: `import java.util.*;

class Solution {
    public List<List<String>> partition(String s) {
        List<List<String>> result = new ArrayList<>();
        exploreCuts(s, 0, 0, new ArrayList<>(), result);
        return result;
    }

    private void exploreCuts(String s, int start, int end,
                             List<String> path, List<List<String>> result) {
        if (end == s.length() - 1) {
            path.add(s.substring(start, end + 1));
            boolean allPal = true;
            for (String part : path) {
                if (!isPalindrome(part, 0, part.length() - 1)) {
                    allPal = false;
                    break;
                }
            }
            if (allPal) result.add(new ArrayList<>(path));
            path.remove(path.size() - 1);
            return;
        }
        // Option 1: do not cut after end
        exploreCuts(s, start, end + 1, path, result);

        // Option 2: cut after end
        path.add(s.substring(start, end + 1));
        exploreCuts(s, end + 1, end + 1, path, result);
        path.remove(path.size() - 1);
    }

    private boolean isPalindrome(String s, int l, int r) {
        while (l < r) {
            if (s.charAt(l++) != s.charAt(r--)) return false;
        }
        return true;
    }
}`
      },
      optimal: {
        approach:
          "Backtrack with a `start` index. Loop `end` from `start` to `s.length() - 1`, check `isPalindrome(s, start, end)` using two pointers **before** slicing or recursing. Only create `s.substring(start, end + 1)` and recurse on `end + 1` when the prefix is a palindrome.",
        time: "O(n · 2^n) worst case (e.g. `\"aaaa...a\"`, where all `2^(n-1)` cuts are valid); massively faster on typical strings via pruning",
        space: "O(n) auxiliary working space (excluding output)",
        code: `import java.util.*;

class Solution {
    public List<List<String>> partition(String s) {
        List<List<String>> result = new ArrayList<>();
        backtrack(s, 0, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(String s, int start, List<String> path,
                           List<List<String>> result) {
        if (start == s.length()) {
            result.add(new ArrayList<>(path));
            return;
        }
        for (int end = start; end < s.length(); end++) {
            if (!isPalindrome(s, start, end)) {
                continue; // prune non-palindrome piece immediately
            }
            path.add(s.substring(start, end + 1));
            backtrack(s, end + 1, path, result);
            path.remove(path.size() - 1);
        }
    }

    private boolean isPalindrome(String s, int left, int right) {
        while (left < right) {
            if (s.charAt(left++) != s.charAt(right--)) {
                return false;
            }
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Checking `isPalindrome(s, start, end)` with two pointers **before** recursing prunes invalid prefixes immediately and avoids allocating `substring` objects for pieces that fail.",
        alternatives: [
          "**Checking `isPalindrome` with `new StringBuilder(sub).reverse()`:** Allocates extra strings and objects every iteration — two pointers `(left, right)` uses zero extra memory and returns early on the first mismatch."
        ],
        honestNote:
          "For `n <= 16`, two-pointer palindrome checks inside backtracking are already super fast and keep auxiliary space at `O(n)`. If the same `s[start..end]` gets checked many times on long strings, you can later optimize the palindrome lookup using a precomputed table (covered in **Chapter 18**)."
      },
      dryRun: {
        setup: "Trace `s = \"aab\"` from `start = 0`.",
        columns: ["start", "end", "s[start..end]", "Palindrome?", "Action"],
        rows: [
          ["0", "0", "`\"a\"`", "yes", "Add `\"a\"` → recurse(`start=1`)"],
          ["1", "1", "`\"a\"`", "yes", "Add `\"a\"` → recurse(`start=2`)"],
          ["2", "2", "`\"b\"`", "yes", "Add `\"b\"` → `start==3` → **save `[\"a\",\"a\",\"b\"]`**"],
          ["1", "2", "`\"ab\"`", "no", "Pruned! Pop `\"a\"`"],
          ["0", "1", "`\"aa\"`", "yes", "Add `\"aa\"` → recurse(`start=2`)"],
          ["2", "2", "`\"b\"`", "yes", "Add `\"b\"` → `start==3` → **save `[\"aa\",\"b\"]`**"],
          ["0", "2", "`\"aab\"`", "no", "Pruned! Done"]
        ],
        result: "Returns `[[\"a\", \"a\", \"b\"], [\"aa\", \"b\"]]`."
      },
      edgeCases: [
        "Single character `\"a\"` → returns `[[\"a\"]]`.",
        "All identical `\"aaa\"` → returns all `2^(3-1) = 4` partitions: `[\"a\",\"a\",\"a\"]`, `[\"a\",\"aa\"]`, `[\"aa\",\"a\"]`, `[\"aaa\"]`.",
        "No multi-character palindromes `\"abc\"` → returns `[[\"a\", \"b\", \"c\"]]`."
      ],
      commonMistake:
        "Calling `s.substring(start, end)` instead of `s.substring(start, end + 1)` — Java's `substring` end index is **exclusive**, so omitting `+ 1` drops the last character and causes infinite recursion on `end == start`."
    },
    /* ========================= QUESTION 265 ========================= */
    {
      number: 265,
      title: "Word Search",
      difficulty: "Medium",
      statement:
        "Given an `m × n` grid of characters `board` and a string `word`, return `true` if `word` exists in the grid. The word can be constructed from letters of sequentially adjacent cells (horizontally or vertically neighboring). The **same letter cell may not be used more than once**.",
      example: "Input:  board = [[\"A\",\"B\",\"C\",\"E\"],[\"S\",\"F\",\"C\",\"S\"],[\"A\",\"D\",\"E\",\"E\"]], word = \"ABCCED\"\nOutput: true",
      constraints: [
        "`1 <= m, n <= 6`",
        "`1 <= word.length <= 15`",
        "`board` and `word` consist only of uppercase and lowercase English letters."
      ],
      howToThink: [
        "**Scan every starting cell:** Try launching a DFS from each `(r, c)` where `board[r][c] == word.charAt(0)`.",
        "**Choose → Explore → Unchoose on the grid:** Mark the current cell as visited **before** recursing into its 4 neighbors (up, down, left, right), and **restore** it when backtracking so other paths can still use that cell.",
        "**Watch the branching factor:** After the first step you can never walk straight back into the cell you just came from, so each remaining character has at most `3` choices — `O(m · n · 3^L)` total.",
        "**Add two tiny, huge-impact optimizations:** (1) Check character frequencies first — if `word` needs more of some letter than `board` contains, return `false` instantly. (2) If `word`'s **last** letter is rarer on the board than its **first** letter, reverse `word` so fewer starting cells launch DFS!"
      ],
      bruteForce: {
        approach:
          "Try starting DFS from every cell `(r, c)` using a separate `boolean[][] visited` matrix to prevent reusing cells. Check bounds, visited flag, and character match on every call; restore `visited[r][c] = false` when returning.",
        time: "O(m · n · 3^L) where `L = word.length()`",
        space: "O(m · n + L) (`visited` matrix + recursion stack)",
        code: `class Solution {
    public boolean exist(char[][] board, String word) {
        int m = board.length, n = board[0].length;
        boolean[][] visited = new boolean[m][n];
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (dfs(board, word, r, c, 0, visited)) {
                    return true;
                }
            }
        }
        return false;
    }

    private boolean dfs(char[][] board, String word, int r, int c,
                        int idx, boolean[][] visited) {
        if (idx == word.length()) return true;
        if (r < 0 || c < 0 || r >= board.length || c >= board[0].length) return false;
        if (visited[r][c] || board[r][c] != word.charAt(idx)) return false;

        visited[r][c] = true;
        boolean found = dfs(board, word, r + 1, c, idx + 1, visited)
                     || dfs(board, word, r - 1, c, idx + 1, visited)
                     || dfs(board, word, r, c + 1, idx + 1, visited)
                     || dfs(board, word, r, c - 1, idx + 1, visited);
        visited[r][c] = false; // unchoose
        return found;
    }
}`
      },
      optimal: {
        approach:
          "Count letter frequencies (`int[128]` covers both uppercase and lowercase ASCII) to reject impossible words in `O(m · n + L)`, optionally reverse `word` so we start from the rarer endpoint, and mark visited cells **in place** using `'#'` (restoring the original character on backtrack) so no `visited` matrix is allocated.",
        time: "O(m · n · 3^L) worst case (dramatically faster on adversarial inputs)",
        space: "O(L) auxiliary space (call stack only)",
        code: `class Solution {
    public boolean exist(char[][] board, String word) {
        int m = board.length, n = board[0].length;
        if (word.length() > m * n) return false;

        // 1. Frequency pruning (ASCII 'A'-'z' fits in 128)
        int[] freq = new int[128];
        for (char[] row : board) {
            for (char ch : row) freq[ch]++;
        }
        for (int i = 0; i < word.length(); i++) {
            if (--freq[word.charAt(i)] < 0) {
                return false; // board doesn't have enough of this letter
            }
        }

        // 2. Start from the rarer end of word to minimize DFS launches
        int[] boardCount = new int[128];
        for (char[] row : board) {
            for (char ch : row) boardCount[ch]++;
        }
        char first = word.charAt(0), last = word.charAt(word.length() - 1);
        if (boardCount[last] < boardCount[first]) {
            word = new StringBuilder(word).reverse().toString();
        }

        // 3. In-place backtracking DFS
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (board[r][c] == word.charAt(0) && dfs(board, word, r, c, 0)) {
                    return true;
                }
            }
        }
        return false;
    }

    private boolean dfs(char[][] board, String word, int r, int c, int idx) {
        if (idx == word.length()) return true;
        if (r < 0 || c < 0 || r >= board.length || c >= board[0].length) return false;
        if (board[r][c] != word.charAt(idx)) return false;

        char saved = board[r][c];
        board[r][c] = '#'; // mark visited in place
        boolean found = dfs(board, word, r + 1, c, idx + 1)
                     || dfs(board, word, r - 1, c, idx + 1)
                     || dfs(board, word, r, c + 1, idx + 1)
                     || dfs(board, word, r, c - 1, idx + 1);
        board[r][c] = saved; // restore cell
        return found;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Frequency pruning catches impossible boards before a single DFS call runs, reversing `word` dodges huge dead-end prefixes like `\"AAAAAAAAB\"` on a board full of `'A'`s, and in-place `'#'` marking removes the `boolean[][] visited` matrix completely.",
        alternatives: [
          "**Using `boolean[][] visited` (without mutating `board`):** Preferred whenever the interviewer specifies the input grid must stay read-only or thread-safe.",
          "**Single `freq` pass:** Notice `boardCount` is just the original `freq` before decrementing — you can clone `freq` or count `first`/`last` in one pass to keep it even leaner."
        ],
        honestNote:
          "Classic interview trap: writing `if (board[r][c] == '#')` works because `'#'` is not an English letter, **and** our `board[r][c] != word.charAt(idx)` check already rejects `'#'` automatically! Still, always mention that you restore the board before returning (even when `found == true`!)."
      },
      dryRun: {
        setup: "Trace `word = \"SEE\"` on a `3 × 4` board starting at `(1, 3) = 'S'`.",
        columns: ["Call", "Cell (r,c)", "idx / need", "Board char", "Action"],
        rows: [
          ["1", "(1, 3)", "0 / `'S'`", "`'S'`", "Save `'S'`, mark `'#'`, try neighbors"],
          ["2", "(2, 3)", "1 / `'E'`", "`'E'`", "Save `'E'`, mark `'#'`, try neighbors"],
          ["3", "(2, 2)", "2 / `'E'`", "`'E'`", "Save `'E'`, mark `'#'`, recurse `idx=3`"],
          ["4", "—", "3 == len", "—", "Return `true`! Unwind restoring `'E'`, `'E'`, `'S'`"]
        ],
        result: "Returns `true` with `board` restored identically to its original state."
      },
      edgeCases: [
        "`1 × 1` grid `[[\"a\"]]`, `word = \"a\"` → matches at `(0,0)`, recurses to `idx=1` (`1 == length`), returns `true`.",
        "Reusing same cell `[[\"a\"]]`, `word = \"aa\"` → caught by `word.length() > m * n` (and also blocked by `'#'`).",
        "Case sensitivity (`\"a\"` vs `\"A\"`) → `int[128]` handles both `'A'..'Z'` and `'a'..'z'` cleanly without crashing (unlike `int[26]`)."
      ],
      commonMistake:
        "Using `int[26]` with `ch - 'a'` when the board contains uppercase letters (throws `ArrayIndexOutOfBoundsException`), or forgetting to restore `board[r][c] = saved` after a failed branch."
    },

    /* ========================= QUESTION 266 ========================= */
    {
      number: 266,
      title: "N-Queens",
      difficulty: "Hard",
      statement:
        "Place **`n` queens** on an `n × n` chessboard such that **no two queens attack each other** (no two share the same row, column, or diagonal). Return **all distinct solutions**. Each solution is a list of `n` strings using `'Q'` for a queen and `'.'` for an empty square.",
      example: "Input:  n = 4\nOutput: [[\".Q..\",\"...Q\",\"Q...\",\"..Q.\"], [\"..Q.\",\"Q...\",\"...Q\",\".Q..\"]]",
      constraints: [
        "`1 <= n <= 9`"
      ],
      howToThink: [
        "**Place exactly ONE queen per row:** Since `n` queens must fit on `n` rows without sharing a row, every row `0 .. n - 1` gets **exactly one** queen. That immediately eliminates row conflicts and makes `row` your recursion depth!",
        "**Only check upward attacks:** Because rows are filled top-to-bottom (`0, 1, ..., row - 1`), nothing exists below `row` yet.",
        "**Turn conflict checking into `O(1)` math:** Every square `(row, col)` belongs to: (1) column `col`, (2) main diagonal `row - col` (shifted by `+(n - 1)` so index is `0 .. 2n - 2`), and (3) anti-diagonal `row + col` (`0 .. 2n - 2`).",
        "**Store just `int[] queenCol`:** Record which column holds the queen in each row (`queenCol[row] = col`), and build the `List<String>` board snapshot only when `row == n`."
      ],
      bruteForce: {
        approach:
          "Backtrack row by row on a `char[n][n]` board. For every column `col`, scan straight up the column (`O(n)`), up-left diagonal (`O(n)`), and up-right diagonal (`O(n)`) to verify safety before placing `'Q'`.",
        time: "O(n · n!)",
        space: "O(n²) for the board (excluding output)",
        code: `import java.util.*;

class Solution {
    public List<List<String>> solveNQueens(int n) {
        List<List<String>> result = new ArrayList<>();
        char[][] board = new char[n][n];
        for (char[] row : board) Arrays.fill(row, '.');
        backtrack(board, 0, result);
        return result;
    }

    private void backtrack(char[][] board, int row, List<List<String>> result) {
        int n = board.length;
        if (row == n) {
            List<String> snapshot = new ArrayList<>();
            for (char[] r : board) snapshot.add(new String(r));
            result.add(snapshot);
            return;
        }
        for (int col = 0; col < n; col++) {
            if (!isSafe(board, row, col)) continue;
            board[row][col] = 'Q';
            backtrack(board, row + 1, result);
            board[row][col] = '.';
        }
    }

    private boolean isSafe(char[][] board, int row, int col) {
        int n = board.length;
        for (int r = 0; r < row; r++) {
            if (board[r][col] == 'Q') return false;
        }
        for (int r = row - 1, c = col - 1; r >= 0 && c >= 0; r--, c--) {
            if (board[r][c] == 'Q') return false;
        }
        for (int r = row - 1, c = col + 1; r >= 0 && c < n; r--, c++) {
            if (board[r][c] == 'Q') return false;
        }
        return true;
    }
}`
      },
      optimal: {
        approach:
          "Track occupied columns and both diagonal families with three `boolean[]` arrays (`cols`, `diag1`, `diag2`) for **`O(1)` safety checks**. Choose `(row, col)`, flip all three flags to `true`, recurse on `row + 1`, then flip them back to `false`. Build the string board only at valid leaves (`row == n`).",
        time: "O(n!) to explore valid placements (plus `O(n²)` per valid solution copied)",
        space: "O(n) auxiliary space (`cols`, `diag1`, `diag2`, `queenCol`, call stack)",
        code: `import java.util.*;

class Solution {
    public List<List<String>> solveNQueens(int n) {
        List<List<String>> result = new ArrayList<>();
        boolean[] cols = new boolean[n];
        boolean[] diag1 = new boolean[2 * n - 1]; // row - col + (n - 1)
        boolean[] diag2 = new boolean[2 * n - 1]; // row + col
        int[] queenCol = new int[n];
        backtrack(0, n, cols, diag1, diag2, queenCol, result);
        return result;
    }

    private void backtrack(int row, int n, boolean[] cols, boolean[] diag1,
                           boolean[] diag2, int[] queenCol,
                           List<List<String>> result) {
        if (row == n) {
            result.add(buildBoard(queenCol, n));
            return;
        }
        for (int col = 0; col < n; col++) {
            int d1 = row - col + n - 1;
            int d2 = row + col;
            if (cols[col] || diag1[d1] || diag2[d2]) continue;

            // Choose
            queenCol[row] = col;
            cols[col] = diag1[d1] = diag2[d2] = true;

            // Explore
            backtrack(row + 1, n, cols, diag1, diag2, queenCol, result);

            // Unchoose
            cols[col] = diag1[d1] = diag2[d2] = false;
        }
    }

    private List<String> buildBoard(int[] queenCol, int n) {
        List<String> board = new ArrayList<>(n);
        for (int r = 0; r < n; r++) {
            char[] line = new char[n];
            Arrays.fill(line, '.');
            line[queenCol[r]] = 'Q';
            board.add(new String(line));
        }
        return board;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The three boolean arrays replace three `O(n)` board-scanning loops with a single `O(1)` lookup, and `queenCol[]` drops auxiliary board memory from `O(n²)` to `O(n)`.",
        alternatives: [
          "**Using `HashSet<Integer>` for diagonals:** Works cleanly and avoids computing `+ (n - 1)`, though `boolean[]` is much faster with zero `Integer` boxing.",
          "**Bitmask `int cols, d1, d2`:** Fastest possible (`O(1)` bitwise shifts) for `n <= 32`, great bonus follow-up after writing the clear `boolean[]` solution."
        ],
        honestNote:
          "Remember the two diagonal formulas by testing `(0, 0) → (1, 1)` (same **main** diagonal: `row - col` stays `0`) and `(0, 2) → (1, 1) → (2, 0)` (same **anti**-diagonal: `row + col` stays `2`). Shift `row - col` by `+(n - 1)` so negative values never cause an array index crash!"
      },
      dryRun: {
        setup: "Trace the first valid solution for `n = 4` (`offset = n - 1 = 3`).",
        columns: ["row", "col tried", "d1 = r-c+3", "d2 = r+c", "Conflict?", "Action"],
        rows: [
          ["0", "1", "2", "1", "no", "Place Q at (0, 1); lock `c1, d1=2, d2=1`"],
          ["1", "0, 1, 2", "—", "—", "yes", "`c0/d2=1`, `c1`, `d1=2` all blocked"],
          ["1", "3", "1", "4", "no", "Place Q at (1, 3); lock `c3, d1=1, d2=4`"],
          ["2", "0", "5", "2", "no", "Place Q at (2, 0); lock `c0, d1=5, d2=2`"],
          ["3", "2", "4", "5", "no", "Place Q at (3, 2) → `row == 4` → **save solution!**"]
        ],
        result: "Saves `[\".Q..\", \"...Q\", \"Q...\", \"..Q.\"]`, then backtracks to find the mirror solution `[\"..Q.\", \"Q...\", \"...Q\", \".Q..\"]`."
      },
      edgeCases: [
        "`n = 1` → returns `[[\"Q\"]]`.",
        "`n = 2` or `n = 3` → mathematically impossible; returns `[]`.",
        "`n = 9` → `352` valid solutions, runs in a few milliseconds with `boolean[]` tracking."
      ],
      commonMistake:
        "Forgetting `+ (n - 1)` when indexing `diag1[row - col + n - 1]` (throws `ArrayIndexOutOfBoundsException` as soon as `col > row`), or forgetting to reset one of the three boolean arrays on backtrack."
    },

    /* ========================= QUESTION 267 ========================= */
    {
      number: 267,
      title: "Sudoku Solver",
      difficulty: "Hard",
      statement:
        "Write a program to solve a **`9 × 9` Sudoku puzzle** in-place by filling empty cells (`'.'`). Digits `1–9` must appear exactly once in each **row**, each **column**, and each of the nine **`3 × 3` sub-boxes**. It is guaranteed that the input board has a **unique solution**.",
      example: "Input:  9×9 char[][] board with digits '1'–'9' and '.' for empty cells\nOutput: Same board modified in-place with all '.' filled validly.",
      constraints: [
        "`board.length == 9` and `board[i].length == 9`",
        "`board[i][j]` is a digit `'1'–'9'` or `'.'`.",
        "Guaranteed to have **exactly one** valid solution."
      ],
      howToThink: [
        "**Notice we want only ONE solution:** Unlike *N-Queens* (which collects all solutions), our recursive helper returns **`boolean`** — the instant a call returns `true`, stop and propagate `true` straight back up **without undoing** the winning placement!",
        "**Map each `(r, c)` to its `3 × 3` box index:** Integer division groups coordinates into thirds: `box = (r / 3) * 3 + (c / 3)` cleanly numbers the 9 boxes `0` through `8`.",
        "**Pre-collect empty cells & use `O(1)` constraint tables:** Instead of re-scanning the entire `9 × 9` grid to find the next `'.'` and scanning 27 cells to check validity, store the empty `(r, c)` positions in a list and track used digits with `boolean[9][9] rows`, `cols`, and `boxes`.",
        "**Choose → Explore → Unchoose:** Try digits `d = 0..8` (`'1'..'9'`). If `d` is unused in `row`, `col`, and `box`, place it, flip all 3 flags to `true`, recurse on `idx + 1`; if that returns `false`, undo the cell back to `'.'` and reset all 3 flags."
      ],
      bruteForce: {
        approach:
          "On each recursive call, scan the board from `(0, 0)` to locate the first `'.'`. Try digits `'1'..'9'`, checking safety by scanning all 9 cells in its row, column, and `3 × 3` sub-box. Return `false` if no digit fits, triggering backtrack.",
        time: "O(9^E) where `E` is the number of empty cells (plus `27` checks + rescan per cell)",
        space: "O(E) call stack (max 81)",
        code: `class Solution {
    public void solveSudoku(char[][] board) {
        solve(board);
    }

    private boolean solve(char[][] board) {
        for (int r = 0; r < 9; r++) {
            for (int c = 0; c < 9; c++) {
                if (board[r][c] != '.') continue;

                for (char ch = '1'; ch <= '9'; ch++) {
                    if (!isValid(board, r, c, ch)) continue;
                    board[r][c] = ch;
                    if (solve(board)) return true; // keep solution!
                    board[r][c] = '.'; // undo
                }
                return false; // dead end: backtrack
            }
        }
        return true; // no '.' left: solved!
    }

    private boolean isValid(char[][] board, int row, int col, char ch) {
        int boxRow = (row / 3) * 3;
        int boxCol = (col / 3) * 3;
        for (int i = 0; i < 9; i++) {
            if (board[row][i] == ch) return false;
            if (board[i][col] == ch) return false;
            if (board[boxRow + i / 3][boxCol + i % 3] == ch) return false;
        }
        return true;
    }
}`
      },
      optimal: {
        approach:
          "Do one initial pass over the `9 × 9` board to record all empty coordinates in `empties` and populate three `boolean[9][9]` constraint tables (`rows`, `cols`, `boxes`). Then backtrack strictly over `empties` with **`O(1)`** conflict checks and immediate `true` propagation when solved.",
        time: "O(9^E) worst case (massively faster constant factor — zero board rescans & `O(1)` checks)",
        space: "O(1) fixed-size tables (`9 × 9` board never grows beyond 81 cells)",
        code: `import java.util.*;

class Solution {
    public void solveSudoku(char[][] board) {
        boolean[][] rows = new boolean[9][9];
        boolean[][] cols = new boolean[9][9];
        boolean[][] boxes = new boolean[9][9];
        List<int[]> empties = new ArrayList<>();

        // 1. Pre-fill constraints and collect empty cells
        for (int r = 0; r < 9; r++) {
            for (int c = 0; c < 9; c++) {
                if (board[r][c] == '.') {
                    empties.add(new int[] { r, c });
                } else {
                    int d = board[r][c] - '1';
                    int b = (r / 3) * 3 + (c / 3);
                    rows[r][d] = cols[c][d] = boxes[b][d] = true;
                }
            }
        }
        backtrack(board, empties, 0, rows, cols, boxes);
    }

    private boolean backtrack(char[][] board, List<int[]> empties, int idx,
                              boolean[][] rows, boolean[][] cols,
                              boolean[][] boxes) {
        if (idx == empties.size()) {
            return true; // every empty cell filled validly!
        }
        int r = empties.get(idx)[0];
        int c = empties.get(idx)[1];
        int b = (r / 3) * 3 + (c / 3);

        for (int d = 0; d < 9; d++) {
            if (rows[r][d] || cols[c][d] || boxes[b][d]) continue;

            // Choose
            board[r][c] = (char) ('1' + d);
            rows[r][d] = cols[c][d] = boxes[b][d] = true;

            // Explore (stop immediately if solved!)
            if (backtrack(board, empties, idx + 1, rows, cols, boxes)) {
                return true;
            }

            // Unchoose
            board[r][c] = '.';
            rows[r][d] = cols[c][d] = boxes[b][d] = false;
        }
        return false; // no digit worked here; trigger backtrack
    }
}`
      },
      whyThisPattern: {
        removes:
          "Pre-collecting `empties` removes up to 81 wasted cell checks per recursive call, and `rows / cols / boxes` drop each validity check from 27 array reads down to 3 `O(1)` boolean lookups.",
        alternatives: [
          "**MRV (Minimum Remaining Values) heuristic:** Picking the empty cell with the fewest legal digits next drastically prunes the hardest Sudoku puzzles — great senior-level follow-up to mention verbally.",
          "**Bitmask `int[9]` for rows/cols/boxes:** Replaces `boolean[9][9]` with 9-bit integers; same `O(1)` speed with compact bit operations."
        ],
        honestNote:
          "Always double-check the `return false;` **after** the `for (int d = 0; d < 9; d++)` loop. It signals to the previous cell: \"nothing works here — undo your digit and try the next one!\" Missing that return or returning `true` instead breaks backtracking completely."
      },
      dryRun: {
        setup: "Trace placing one cell `(r=0, c=2)` (`box = (0/3)*3 + (2/3) = 0`) where row 0 has `{5,3,7}`, col 2 has `{8}`, box 0 has `{5,3,6,9,8}`.",
        columns: ["Digit tried", "d = ch-'1'", "rows[0][d]?", "cols[2][d]?", "boxes[0][d]?", "Action"],
        rows: [
          ["`'1'`", "0", "false", "false", "false", "Valid! Place `'1'`, lock flags, recurse `idx+1`"],
          ["(later fail)", "0", "—", "—", "—", "Returns `false` → restore `'.'`, unlock flags"],
          ["`'2'`", "1", "false", "false", "false", "Try `'2'` next..."],
          ["`'4'`", "3", "false", "false", "false", "Eventually propagates `true` — board kept!"]
        ],
        result: "Propagates `true` cleanly straight back to `solveSudoku` leaving the solved board intact."
      },
      edgeCases: [
        "Already complete board (`empties` is empty) → `idx == 0 == empties.size()` returns `true` immediately.",
        "Empty cell at bottom-right `(8, 8)` → box index is `(8 / 3) * 3 + (8 / 3) = 2 * 3 + 2 = 8` (in bounds `0..8`).",
        "Backtracking deep dead end → **must** restore `board[r][c] = '.'` AND all three boolean flags, never just the board cell."
      ],
      commonMistake:
        "Forgetting to stop and propagate `if (backtrack(...)) return true;` — if you ignore the return value and always execute the undo block afterward, you erase the valid solution and finish with an unsolved board!"
    },

    /* ========================= QUESTION 268 ========================= */
    {
      number: 268,
      title: "Expression Add Operators",
      difficulty: "Hard",
      statement:
        "Given a string `num` that contains **only digits** and an integer `target`, return **all possibilities** to insert the binary operators `'+'`, `'-'`, and/or `'*'` between the digits of `num` so that the resultant expression evaluates to `target`. Operands must **not** contain leading zeros (e.g., `\"05\"` is invalid, though standalone `\"0\"` is valid).",
      example: "Input:  num = \"232\", target = 8\nOutput: [\"2*3+2\", \"2+3*2\"]\n\nExplanation: Both expressions evaluate to 8 (remember '*' has higher precedence than '+').",
      constraints: [
        "`1 <= num.length <= 10`",
        "`num` consists only of digits `'0'–'9'`.",
        "`-2^31 <= target <= 2^31 - 1`"
      ],
      howToThink: [
        "**Think in operands, not single digits:** At position `index`, you can slice a multi-digit operand `num[index .. end]` (`end` from `index` to `n - 1`).",
        "**Block leading zeros cleanly:** If `num.charAt(index) == '0'` and `end > index`, **break** immediately! Standalone `\"0\"` (`end == index`) is valid, while `\"01\"`, `\"05\"`, `\"00\"` are all forbidden.",
        "**Use `long` everywhere:** A 10-digit operand like `\"2147483648\"` or a product like `99999 * 99999` overflows Java `int` instantly — keep `curr`, `eval`, and `prev` as `long`!",
        "**Handle `*` precedence in `O(1)` without re-parsing:** Carry both `eval` (total value so far) and `prev` (the signed value of the **last term** added to `eval`). On `'+'`: `eval + curr`, `prev = curr`. On `'-'`: `eval - curr`, `prev = -curr`. On `'*'`: undo the last term and multiply it! **`eval - prev + prev * curr`**, `prev = prev * curr`."
      ],
      bruteForce: {
        approach:
          "Between every pair of adjacent digits, branch 4 ways (join digits, `'+'`, `'-'`, `'*'`) to build the full expression string. At the end, reject operands with leading zeros and run a full expression evaluator (like a stack) to check if it equals `target`.",
        time: "O(n · 4^n)",
        space: "O(n) auxiliary space (excluding output)",
        code: `import java.util.*;

class Solution {
    public List<String> addOperators(String num, int target) {
        List<String> result = new ArrayList<>();
        if (num == null || num.isEmpty()) return result;
        explore(num, target, 0, new StringBuilder(), result);
        return result;
    }

    private void explore(String num, int target, int idx,
                         StringBuilder expr, List<String> result) {
        expr.append(num.charAt(idx));
        if (idx == num.length() - 1) {
            String s = expr.toString();
            if (isValidAndEquals(s, target)) {
                result.add(s);
            }
            expr.deleteCharAt(expr.length() - 1);
            return;
        }
        int len = expr.length();
        // Join directly (no operator)
        explore(num, target, idx + 1, expr, result);

        // Insert '+', '-', or '*'
        for (char op : new char[] { '+', '-', '*' }) {
            expr.append(op);
            explore(num, target, idx + 1, expr, result);
            expr.setLength(len);
        }
        expr.deleteCharAt(expr.length() - 1);
    }

    private boolean isValidAndEquals(String expr, int target) {
        long eval = 0, prev = 0;
        char op = '+';
        int i = 0, n = expr.length();
        while (i < n) {
            int start = i;
            if (expr.charAt(start) == '0' && start + 1 < n
                    && Character.isDigit(expr.charAt(start + 1))) {
                return false; // leading zero!
            }
            long val = 0;
            while (i < n && Character.isDigit(expr.charAt(i))) {
                val = val * 10 + (expr.charAt(i++) - '0');
            }
            if (op == '+') { eval += val; prev = val; }
            else if (op == '-') { eval -= val; prev = -val; }
            else { eval = eval - prev + prev * val; prev = prev * val; }
            if (i < n) op = expr.charAt(i++);
        }
        return eval == target;
    }
}`
      },
      optimal: {
        approach:
          "Backtrack operand by operand using `long eval` and `long prev` to evaluate **`*` precedence live in `O(1)`**. Parse `curr` incrementally digit-by-digit (`curr = curr * 10 + digit`), `break` immediately on leading zeros (`end > index && num.charAt(index) == '0'`), and undo `StringBuilder` edits cleanly in `O(1)` via `path.setLength(len)`.",
        time: "O(n · 4^n) worst case (optimal — output itself can be exponential; zero re-parsing & prunes leading zeros early)",
        space: "O(n) auxiliary space (`StringBuilder` + call stack)",
        code: `import java.util.*;

class Solution {
    public List<String> addOperators(String num, int target) {
        List<String> result = new ArrayList<>();
        if (num == null || num.isEmpty()) return result;
        backtrack(num, target, 0, 0L, 0L, new StringBuilder(), result);
        return result;
    }

    private void backtrack(String num, int target, int index, long eval,
                           long prev, StringBuilder path, List<String> result) {
        if (index == num.length()) {
            if (eval == target) {
                result.add(path.toString());
            }
            return;
        }
        int len = path.length();
        long curr = 0;
        for (int end = index; end < num.length(); end++) {
            // Disallow multi-digit numbers starting with '0' (standalone "0" is OK)
            if (end > index && num.charAt(index) == '0') {
                break;
            }
            curr = curr * 10 + (num.charAt(end) - '0');

            if (index == 0) {
                // First operand: no operator before it
                path.append(curr);
                backtrack(num, target, end + 1, curr, curr, path, result);
                path.setLength(len);
            } else {
                // '+'
                path.append('+').append(curr);
                backtrack(num, target, end + 1, eval + curr, curr, path, result);
                path.setLength(len);

                // '-'
                path.append('-').append(curr);
                backtrack(num, target, end + 1, eval - curr, -curr, path, result);
                path.setLength(len);

                // '*': undo prev, then add (prev * curr) to respect precedence
                path.append('*').append(curr);
                backtrack(num, target, end + 1,
                          eval - prev + prev * curr, prev * curr, path, result);
                path.setLength(len);
            }
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Tracking `(eval, prev)` removes the separate leaf parser/stack completely, pruning `end > index && num.charAt(index) == '0'` cuts invalid leading-zero subtrees immediately, and `path.setLength(len)` avoids allocating intermediate expression `String`s.",
        alternatives: [
          "**Using `String expr` concatenation (`expr + \"+\" + currStr`):** Slightly shorter, but allocates new strings at every node of the `4^n` tree.",
          "**Converting with `Long.parseLong(num.substring(index, end + 1))`:** Works, though computing `curr = curr * 10 + digit` incrementally avoids allocating a `substring` every loop step."
        ],
        honestNote:
          "Even chained multiplications like `2 - 3 * 4 * 5` work with `prev`! Check it: after `2 - 3`, `eval = -1, prev = -3`. On `* 4`, `eval = -1 - (-3) + (-12) = -10, prev = -12`. On `* 5`, `eval = -10 - (-12) + (-60) = -58, prev = -60` — which equals `2 - 60 = -58`!"
      },
      dryRun: {
        setup: "Trace how `\"2+3*2\"` reaches `eval = 8` on `num = \"232\", target = 8`.",
        columns: ["Step", "Operand", "Operator", "eval before / prev", "New eval", "New prev"],
        rows: [
          ["index=0", "`2`", "(none)", "0 / 0", "`2`", "`2`"],
          ["index=1", "`3`", "`'+'`", "2 / 2", "`2 + 3 = 5`", "`3`"],
          ["index=2", "`2`", "`'*'`", "5 / 3", "`5 - 3 + (3 * 2) = 8`", "`6`"],
          ["index=3", "—", "leaf", "8 == target", "**Save `\"2+3*2\"`!**", "—"]
        ],
        result: "Also finds `\"2*3+2\"`: `(2) → (* 3: eval=6, prev=6) → (+ 2: eval=8, prev=2)`."
      },
      edgeCases: [
        "`num = \"105\", target = 5` → returns `[\"1*0+5\", \"10-5\"]` (blocks `\"1*05\"`!).",
        "`num = \"00\", target = 0` → returns `[\"0+0\", \"0-0\", \"0*0\"]` (blocks `\"00\"`).",
        "`num = \"2147483648\", target = -2147483648` → returns `[]` cleanly without `NumberFormatException` or `int` overflow because `curr` and `eval` are `long`.",
        "Single digit `num = \"5\", target = 5` → returns `[\"5\"]`."
      ],
      commonMistake:
        "Forgetting to negate `prev` on subtraction (`prev = -curr`, NOT `curr`), using `int` instead of `long` (overflows on 10-digit strings), or putting `continue` instead of `break` on leading zeros (unnecessary extra loop iterations)."
    }
  ]
};
