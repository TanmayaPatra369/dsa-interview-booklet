/* ==========================================================================
   Chapter 18: Dynamic Programming (Questions 379–400)
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[18] = {
  intro: {
    whatItIs: [
      "Dynamic Programming (DP) is simply **smart recursion**: solve a big problem by breaking it into smaller subproblems, and **save each subproblem's answer** so you never compute the same thing twice.",
      "Two signals guarantee DP applies: **overlapping subproblems** (the recursion tree visits the exact same state repeatedly) and **optimal substructure** (the best answer for a big problem is built directly from the best answers to its smaller parts).",
      "In interviews, follow this **4-step DP recipe** every time: **(1) State** — define in one plain sentence what `dp[i]` or `dp[i][j]` means; **(2) Transition** — write the formula connecting smaller states to the current state; **(3) Base case** — seed the smallest trivial answers; **(4) Order** — loop so every dependency is already computed before you read it.",
      "There are three ways to write the same DP: **top-down memoization** (recursion + cache — easiest to derive when transitions feel tricky), **bottom-up tabulation** (iterative array — no recursion stack overhead), and **space optimization** (notice when row `i` only needs row `i - 1` or the last two variables, cutting memory from `O(n)` to `O(1)` or from `O(m·n)` to `O(n)`)."
    ],
    clues: [
      "The prompt asks for the **number of ways** to reach a goal, **minimum/maximum cost**, **longest/shortest** valid subsequence, or **whether it is possible** (`true`/`false`).",
      "At each step you face a small set of **choices** (take or skip, step 1 or 2, match or delete) and want the best overall outcome.",
      "A greedy rule (always pick the biggest/smallest option right now) fails on a quick counterexample because an early choice affects later choices.",
      "You are comparing or transforming **two strings or two sequences** (classic 2D `dp[i][j]` table over prefixes `s[0..i-1]` and `t[0..j-1]`).",
      "The problem involves a **target sum / capacity** with choices to include or exclude elements (0/1 or unbounded knapsack pattern).",
      "Brute-force recursion runs in `O(2^n)` or `O(3^n)` and repeatedly calls the helper with identical arguments."
    ],
    templateSummary:
      "Always write out the meaning of `dp[...]` in a comment first. Once the state definition is crystal clear, the transition and base cases almost write themselves.",
    javaTemplate: `import java.util.*;

class DynamicProgrammingTemplates {
    // Pattern A: 1D DP (bottom-up + space-optimized idea)
    public int solve1D(int n) {
        if (n <= 1) return n;
        int[] dp = new int[n + 1];
        dp[0] = 0; // base case
        dp[1] = 1; // base case

        for (int i = 2; i <= n; i++) {
            dp[i] = dp[i - 1] + dp[i - 2]; // transition from smaller states
        }
        return dp[n];
    }

    // Pattern B: 2D DP over two prefixes (strings s and t)
    // dp[i][j] = answer for first i chars of s and first j chars of t
    public int solve2D(String s, String t) {
        int m = s.length(), n = t.length();
        int[][] dp = new int[m + 1][n + 1];

        // Row 0 and Col 0 represent empty prefixes (base cases)
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (s.charAt(i - 1) == t.charAt(j - 1)) {
                    dp[i][j] = dp[i - 1][j - 1] + 1;
                } else {
                    dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
                }
            }
        }
        return dp[m][n];
    }

    // Pattern C: Top-down memoization when state order is non-obvious
    public int solveMemo(int i, int[] memo, int[] input) {
        if (i < 0) return 0; // base case
        if (memo[i] != -1) return memo[i]; // reuse cached answer
        int take = input[i] + solveMemo(i - 2, memo, input);
        int skip = solveMemo(i - 1, memo, input);
        memo[i] = Math.max(take, skip);
        return memo[i];
    }
}`,
    templateNotes: [
      "Size 2D string DP tables to `[m + 1][n + 1]` so index `0` cleanly represents the empty prefix — this eliminates messy out-of-bounds checks.",
      "Always check **integer overflow** in DP: counting ways or adding costs might need `long[]` or a sentinel like `amount + 1` instead of `Integer.MAX_VALUE` (so `val + 1` never wraps negative).",
      "For **0/1 knapsack** compressed to 1D, iterate the capacity loop **backwards** so each item is used at most once. For **unbounded knapsack**, iterate **forwards** so items can be reused.",
      "In interviews, start by explaining the recursive/brute-force choice, point out repeated states, derive the `dp` table, and mention space optimization at the end."
    ]
  },

  questions: [
    /* ========================= QUESTION 379 ========================= */
    {
      number: 379,
      title: "Climbing Stairs",
      difficulty: "Easy",
      statement:
        "You are climbing a staircase with `n` steps to reach the top. Each time you can climb either **1 step** or **2 steps**. Return the total number of distinct ways to reach the top.",
      example: "Input:  n = 3\nOutput: 3\n\nExplanation: There are three ways to reach step 3: (1+1+1), (1+2), and (2+1).",
      constraints: [
        "`1 <= n <= 45`"
      ],
      howToThink: [
        "**Work backwards from step `n`:** To land on step `n`, your very last move had to be either a 1-step jump from step `n - 1` or a 2-step jump from step `n - 2`.",
        "**Define the state:** `dp[i]` = number of distinct ways to reach step `i`.",
        "**Write the transition:** Since those last moves are mutually exclusive, `dp[i] = dp[i - 1] + dp[i - 2]`.",
        "**Seed base cases:** `dp[1] = 1` (just a 1-step move) and `dp[2] = 2` (`1+1` or `2`). Notice that only the last two values are ever needed, so two variables give `O(1)` space."
      ],
      bruteForce: {
        approach:
          "Use plain recursion trying both jumps from step `i`: `ways(i) = ways(i - 1) + ways(i - 2)`. Without caching, the same step is recomputed exponentially many times.",
        time: "O(2^n)",
        space: "O(n) recursion stack",
        code: `class Solution {
    public int climbStairs(int n) {
        if (n <= 2) return n;
        return climbStairs(n - 1) + climbStairs(n - 2);
    }
}`
      },
      optimal: {
        approach:
          "Compute bottom-up using just two rolling variables: `prev2` (`dp[i - 2]`) and `prev1` (`dp[i - 1]`). Each iteration calculates `curr = prev1 + prev2` and shifts the window forward.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int climbStairs(int n) {
        if (n <= 2) return n;
        int prev2 = 1; // ways to reach step 1
        int prev1 = 2; // ways to reach step 2

        for (int i = 3; i <= n; i++) {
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
          "Storing (and rolling) the answers to steps `i - 1` and `i - 2` removes the massive duplicate subtrees in the Fibonacci-like recursion tree, collapsing `O(2^n)` down to `O(n)`.",
        alternatives: [
          "**Plain DP array (`dp[n + 1]`):** Equally fast (`O(n)` time) and very readable, using `O(n)` space.",
          "**Top-down memoization:** `O(n)` time and `O(n)` space, great for deriving the recurrence first.",
          "**Backtracking all paths:** Way too slow since `n = 45` has `1,836,311,903` valid paths."
        ],
        honestNote:
          "Technically, Fibonacci numbers can be computed in `O(log n)` via **matrix exponentiation** or `O(1)` via Binet's formula (with floating-point rounding risk). Mentioning matrix exponentiation as a bonus is fine, though `O(n)` iterative DP is the expected interview solution."
      },
      dryRun: {
        setup: "Trace on `n = 5`. Base values: `prev2 = 1` (step 1), `prev1 = 2` (step 2).",
        columns: ["Step i", "prev2 (i-2)", "prev1 (i-1)", "curr = prev1 + prev2", "After shift (prev2, prev1)"],
        rows: [
          ["3", "1", "2", "3", "(2, 3)"],
          ["4", "2", "3", "5", "(3, 5)"],
          ["5", "3", "5", "8", "(5, 8)"]
        ],
        result: "Returns `prev1 = 8` distinct ways to climb 5 stairs."
      },
      edgeCases: [
        "`n = 1` → hits base check and returns `1`.",
        "`n = 2` → hits base check and returns `2`.",
        "`n = 45` → result is `1,836,311,903`, which fits inside signed 32-bit `int` (max `2,147,483,647`)."
      ],
      commonMistake:
        "Setting `dp[0] = 0` instead of `dp[0] = 1` when starting the loop at `i = 2` — there is **1** way to stay at ground level (take zero steps), so `dp[2] = dp[1] + dp[0] = 1 + 1 = 2`."
    },

    /* ========================= QUESTION 380 ========================= */
    {
      number: 380,
      title: "Min Cost Climbing Stairs",
      difficulty: "Easy",
      statement:
        "You are given an integer array `cost` where `cost[i]` is the cost of stepping on the `i`-th stair. Once you pay `cost[i]`, you can climb **1** or **2** steps. You may start at **index 0** or **index 1**. Return the minimum total cost to reach the top of the floor (index `cost.length`).",
      example: "Input:  cost = [10, 15, 20]\nOutput: 15\n\nExplanation: Start at index 1, pay 15, and jump 2 steps straight to the top (index 3).",
      constraints: [
        "`2 <= cost.length <= 1000`",
        "`0 <= cost[i] <= 999`"
      ],
      howToThink: [
        "**Clarify what the 'top' is:** The top is **one position past the last element** (`n = cost.length`), and stepping onto the top itself costs `0`.",
        "**Define the state:** `dp[i]` = minimum cost to **arrive at** step `i` (before paying `cost[i]`).",
        "**Write the transition:** To arrive at step `i`, you either came from `i - 1` (having paid `dp[i - 1] + cost[i - 1]`) or from `i - 2` (having paid `dp[i - 2] + cost[i - 2]`). Take the minimum of both.",
        "**Seed base cases:** Since you can start at index 0 or 1 for free, `dp[0] = 0` and `dp[1] = 0`. Roll two variables to achieve `O(1)` space."
      ],
      bruteForce: {
        approach:
          "Recursively try reaching the top from index `i` via `cost[i] + Math.min(minFrom(i + 1), minFrom(i + 2))`, starting from both index `0` and index `1`.",
        time: "O(2^n)",
        space: "O(n) recursion stack",
        code: `class Solution {
    public int minCostClimbingStairs(int[] cost) {
        return Math.min(helper(cost, 0), helper(cost, 1));
    }

    private int helper(int[] cost, int i) {
        if (i >= cost.length) return 0;
        return cost[i] + Math.min(helper(cost, i + 1), helper(cost, i + 2));
    }
}`
      },
      optimal: {
        approach:
          "Track the minimum cost to stand on the previous two steps (`prev2 = dp[i - 2]` and `prev1 = dp[i - 1]`). Iterate from `i = 2` up to `cost.length` inclusive so `prev1` ends up holding the cost to reach the top.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int minCostClimbingStairs(int[] cost) {
        int prev2 = 0; // min cost to reach index 0
        int prev1 = 0; // min cost to reach index 1

        for (int i = 2; i <= cost.length; i++) {
            int curr = Math.min(prev1 + cost[i - 1], prev2 + cost[i - 2]);
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "DP caches the cheapest way to reach each step once, eliminating the repeated recursive paths that enter step `i` from different earlier choices.",
        alternatives: [
          "**Greedy (always pick the cheaper of the next 2 steps):** Fails on `[10, 15, 20]` or `[1, 100, 1, 1, 1, 100]` because a cheaper immediate step can force you onto a huge cost later.",
          "**In-place DP mutating `cost`:** Works in `O(1)` extra space, but interviewers generally prefer not mutating input arrays unless asked."
        ],
        honestNote:
          "Both definitions — '`dp[i]` = cost to arrive at `i`' and '`dp[i]` = cost to step on and leave `i`' — are valid and run in `O(n)` / `O(1)`. Pick one, state it clearly, and stick to it consistently."
      },
      dryRun: {
        setup: "Trace on `cost = [1, 100, 1, 1, 1, 100, 1, 1, 100, 1]` (length 10). Start: `prev2 = 0`, `prev1 = 0`.",
        columns: ["i", "prev1 + cost[i-1]", "prev2 + cost[i-2]", "curr (min)", "(prev2, prev1)"],
        rows: [
          ["2", "0 + 100 = 100", "0 + 1 = 1", "1", "(0, 1)"],
          ["3", "1 + 1 = 2", "0 + 100 = 100", "2", "(1, 2)"],
          ["4", "2 + 1 = 3", "1 + 1 = 2", "2", "(2, 2)"],
          ["5", "2 + 1 = 3", "2 + 1 = 3", "3", "(2, 3)"],
          ["6", "3 + 100 = 103", "2 + 1 = 3", "3", "(3, 3)"],
          ["7", "3 + 1 = 4", "3 + 100 = 103", "4", "(3, 4)"],
          ["8", "4 + 1 = 5", "3 + 1 = 4", "4", "(4, 4)"],
          ["9", "4 + 100 = 104", "4 + 1 = 5", "5", "(4, 5)"],
          ["10", "5 + 1 = 6", "4 + 100 = 104", "6", "(5, 6)"]
        ],
        result: "Returns `prev1 = 6`."
      },
      edgeCases: [
        "Length 2: `cost = [10, 15]` → loop runs once (`i = 2`), returns `Math.min(15, 10) = 10`.",
        "All zeros: `cost = [0, 0, 0, 0]` → returns `0`.",
        "Strictly huge middle step: `cost = [5, 999, 5]` → jumps `0 -> 2 -> top` paying `10`."
      ],
      commonMistake:
        "Stopping the loop at `i < cost.length` instead of `i <= cost.length`, which returns the cost to land on the last stair instead of stepping past it onto the top floor."
    },

    /* ========================= QUESTION 381 ========================= */
    {
      number: 381,
      title: "Frog Jump (1 or 2 Steps)",
      difficulty: "Easy",
      statement:
        "A frog is standing on stair `0` and wants to reach stair `n - 1`. Each stair `i` has a height `heights[i]`. From stair `i`, the frog can jump to stair `i + 1` or stair `i + 2`. The energy cost of a jump from `i` to `j` is `|heights[i] - heights[j]|`. Return the minimum total energy required to reach stair `n - 1`.",
      example: "Input:  heights = [10, 20, 30, 10]\nOutput: 20\n\nExplanation: Jump 0 -> 1 (|10-20|=10), then 1 -> 3 (|20-10|=10). Total energy = 20.",
      constraints: [
        "`1 <= heights.length <= 10^5`",
        "`0 <= heights[i] <= 10^4`"
      ],
      howToThink: [
        "**Notice the exact difference from *Min Cost Climbing Stairs*:** Here the cost lives on the **jump (edge)** between two stairs, not on a single stair itself.",
        "**Define the state:** `dp[i]` = minimum energy to reach stair `i` starting from stair `0`.",
        "**Write the transition:** For `i >= 2`, either jump from `i - 1` (`dp[i - 1] + |h[i] - h[i - 1]|`) or from `i - 2` (`dp[i - 2] + |h[i] - h[i - 2]|`).",
        "**Handle base cases:** `dp[0] = 0` (already there) and `dp[1] = |h[1] - h[0]|` (only one way to reach stair 1). Compress to two variables."
      ],
      bruteForce: {
        approach:
          "Recursively compute `minEnergy(i)` as the minimum energy to reach `i` from `0` by trying jumps from `i - 1` and `i - 2`. Without memoization, subproblems repeat exponentially.",
        time: "O(2^n)",
        space: "O(n) recursion stack",
        code: `class Solution {
    public int frogJump(int[] heights) {
        return solve(heights, heights.length - 1);
    }

    private int solve(int[] h, int i) {
        if (i == 0) return 0;
        int oneStep = solve(h, i - 1) + Math.abs(h[i] - h[i - 1]);
        int twoSteps = Integer.MAX_VALUE;
        if (i > 1) {
            twoSteps = solve(h, i - 2) + Math.abs(h[i] - h[i - 2]);
        }
        return Math.min(oneStep, twoSteps);
    }
}`
      },
      optimal: {
        approach:
          "Iterate from stair `1` to `n - 1`, maintaining `prev1` (`dp[i - 1]`) and `prev2` (`dp[i - 2]`). Guard the 2-step jump with `if (i > 1)` so stair 1 only considers jumping from stair 0.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int frogJump(int[] heights) {
        int n = heights.length;
        if (n <= 1) return 0;

        int prev2 = 0; // dp[i - 2]
        int prev1 = 0; // dp[i - 1]

        for (int i = 1; i < n; i++) {
            int oneStep = prev1 + Math.abs(heights[i] - heights[i - 1]);
            int twoSteps = Integer.MAX_VALUE;
            if (i > 1) {
                twoSteps = prev2 + Math.abs(heights[i] - heights[i - 2]);
            }
            int curr = Math.min(oneStep, twoSteps);
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Caching the best energy to reach each stair avoids re-evaluating the overlapping 1-step and 2-step jump trees across up to `10^5` stairs.",
        alternatives: [
          "**Greedy (pick the neighbor closer in height):** Fails on `[10, 20, 30, 10]` — greedy goes `0 -> 1 (10) -> 2 (10) -> 3 (20) = 40`, missing `0 -> 1 -> 3 = 20`.",
          "**General `k`-step follow-up:** If the frog could jump `1..k` steps, simply replace the two lines with an inner loop over `j = 1..k` (`O(n·k)` time, `O(n)` or `O(k)` space)."
        ],
        honestNote:
          "This classic problem is identical in DP structure to *Climbing Stairs* and *Min Cost Climbing Stairs* — mastering the 'state → transition → roll variables' pattern lets you solve all three almost automatically."
      },
      dryRun: {
        setup: "Trace on `heights = [10, 20, 30, 10]`. Start: `prev2 = 0`, `prev1 = 0`.",
        columns: ["i", "heights[i]", "oneStep", "twoSteps", "curr", "(prev2, prev1)"],
        rows: [
          ["1", "20", "0 + |20-10| = 10", "N/A (MAX)", "10", "(0, 10)"],
          ["2", "30", "10 + |30-20| = 20", "0 + |30-10| = 20", "20", "(10, 20)"],
          ["3", "10", "20 + |10-30| = 40", "10 + |10-20| = 20", "20", "(20, 20)"]
        ],
        result: "Returns `prev1 = 20`."
      },
      edgeCases: [
        "Single stair `[50]` → already at destination, returns `0`.",
        "Two stairs `[10, 40]` → only one jump possible, returns `30`.",
        "All equal heights `[7, 7, 7, 7]` → returns `0`.",
        "Large `n = 10^5` → top-down recursion risks `StackOverflowError` in Java; bottom-up iteration runs safely with `O(1)` space."
      ],
      commonMistake:
        "Forgetting `Math.abs(...)` when subtracting heights — jumping down from height `30` to `10` costs `20`, not `-20`."
    },

    /* ========================= QUESTION 382 ========================= */
    {
      number: 382,
      title: "N-th Tribonacci Number",
      difficulty: "Easy",
      statement:
        "The Tribonacci sequence `T` is defined as: `T(0) = 0`, `T(1) = 1`, `T(2) = 1`, and for `n >= 0`: `T(n + 3) = T(n) + T(n + 1) + T(n + 2)`. Given `n`, return the value of `T(n)`.",
      example: "Input:  n = 4\nOutput: 4\n\nExplanation: T(3) = 0 + 1 + 1 = 2, and T(4) = 1 + 1 + 2 = 4.",
      constraints: [
        "`0 <= n <= 37`",
        "The answer is guaranteed to fit within a 32-bit signed integer."
      ],
      howToThink: [
        "**Identify the recurrence:** Every term depends strictly on the **previous 3 terms**.",
        "**Base cases:** Return `0` for `n == 0`, and `1` for `n == 1` or `n == 2`.",
        "**Optimize space immediately:** Just like Fibonacci only needs 2 rolling variables, Tribonacci only needs 3: `a = T(i - 3)`, `b = T(i - 2)`, `c = T(i - 1)`.",
        "**Shift in exact order:** Compute `next = a + b + c`, then shift `a = b; b = c; c = next;`."
      ],
      bruteForce: {
        approach:
          "Translate the mathematical recurrence straight into recursion with three recursive calls per step.",
        time: "O(3^n)",
        space: "O(n) recursion stack",
        code: `class Solution {
    public int tribonacci(int n) {
        if (n == 0) return 0;
        if (n <= 2) return 1;
        return tribonacci(n - 1) + tribonacci(n - 2) + tribonacci(n - 3);
    }
}`
      },
      optimal: {
        approach:
          "Keep three rolling integers `a`, `b`, `c` initialized to `T(0) = 0`, `T(1) = 1`, `T(2) = 1`. Loop from `3` to `n`, updating the sliding window of the last 3 values.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int tribonacci(int n) {
        if (n == 0) return 0;
        if (n <= 2) return 1;

        int a = 0, b = 1, c = 1; // T(0), T(1), T(2)
        for (int i = 3; i <= n; i++) {
            int next = a + b + c;
            a = b;
            b = c;
            c = next;
        }
        return c;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Rolling bottom-up DP removes the catastrophic `O(3^n)` recomputation — for `n = 37`, plain recursion makes billions of redundant calls while the loop does only 35 additions.",
        alternatives: [
          "**Array `dp[n + 1]`:** Simple and clear, `O(n)` space.",
          "**Precomputed constant array:** Since `0 <= n <= 37`, you could hardcode all 38 values, though interviewers want to see you write the DP loop."
        ],
        honestNote:
          "As with Fibonacci, a 3×3 matrix exponentiation computes `T(n)` in `O(log n)`, which is unnecessary for `n <= 37`."
      },
      dryRun: {
        setup: "Trace on `n = 6`. Initial window: `a = 0`, `b = 1`, `c = 1`.",
        columns: ["i", "a", "b", "c", "next = a+b+c", "After shift (a, b, c)"],
        rows: [
          ["3", "0", "1", "1", "2", "(1, 1, 2)"],
          ["4", "1", "1", "2", "4", "(1, 2, 4)"],
          ["5", "1", "2", "4", "7", "(2, 4, 7)"],
          ["6", "2", "4", "7", "13", "(4, 7, 13)"]
        ],
        result: "Returns `c = 13`."
      },
      edgeCases: [
        "`n = 0` → returns `0`.",
        "`n = 1` or `n = 2` → returns `1`.",
        "`n = 37` → returns `2,082,876,103`, safely inside signed 32-bit `int`."
      ],
      commonMistake:
        "Shifting variables in the wrong order (e.g. `c = next; b = c; a = b;`), which overwrites all three variables with `next`."
    },

    /* ========================= QUESTION 383 ========================= */
    {
      number: 383,
      title: "Counting Bits",
      difficulty: "Easy",
      statement:
        "Given an integer `n`, return an array `ans` of length `n + 1` such that for every `i` (`0 <= i <= n`), `ans[i]` is the number of `1` bits in the binary representation of `i`.",
      example: "Input:  n = 5\nOutput: [0, 1, 1, 2, 1, 2]\n\nExplanation:\n0 -> 0 (0 ones)\n1 -> 1 (1 one)\n2 -> 10 (1 one)\n3 -> 11 (2 ones)\n4 -> 100 (1 one)\n5 -> 101 (2 ones)",
      constraints: [
        "`0 <= n <= 10^5`"
      ],
      howToThink: [
        "**Look for a smaller number inside `i`:** When you right-shift `i` by 1 (`i >> 1`), you drop its last bit and get a strictly smaller number whose bit count you already computed!",
        "**State:** `dp[i]` = number of set bits in `i`.",
        "**Transition:** `dp[i] = dp[i >> 1] + (i & 1)` — the count of `1`s in all earlier bits, plus `1` if the last bit is `1` (odd) or `0` if it is `0` (even).",
        "**Base case:** `dp[0] = 0` (already initialized by Java's `new int[n + 1]`)."
      ],
      bruteForce: {
        approach:
          "For every integer `i` from `0` to `n`, repeatedly inspect and clear bits (`x &= x - 1` or `x & 1; x >>= 1`) to count its `1`s from scratch.",
        time: "O(n log n)",
        space: "O(1) extra (O(n) for output)",
        code: `class Solution {
    public int[] countBits(int n) {
        int[] ans = new int[n + 1];
        for (int i = 0; i <= n; i++) {
            int x = i, count = 0;
            while (x != 0) {
                x &= (x - 1); // drops lowest set bit
                count++;
            }
            ans[i] = count;
        }
        return ans;
    }
}`
      },
      optimal: {
        approach:
          "Build `dp` from `1` to `n`. Reuse `dp[i >> 1]` (already computed since `i >> 1 < i`) and add the least significant bit `i & 1`.",
        time: "O(n)",
        space: "O(1) extra (O(n) for output)",
        code: `class Solution {
    public int[] countBits(int n) {
        int[] dp = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            dp[i] = dp[i >> 1] + (i & 1);
        }
        return dp;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Instead of looping over all `log i` bits of each number individually, DP reuses the prefix bit-count already stored at `dp[i >> 1]`, doing just `O(1)` work per number.",
        alternatives: [
          "**Brian Kernighan DP transition:** `dp[i] = dp[i & (i - 1)] + 1` also runs in `O(n)` because `i & (i - 1)` strips the lowest set bit.",
          "**Highest power-of-2 offset:** `dp[i] = 1 + dp[i - offset]` where `offset` doubles whenever `offset * 2 == i` — also `O(n)`."
        ],
        honestNote:
          "The prompt expects you to avoid simply calling `Integer.bitCount(i)` in a loop, though knowing `Integer.bitCount` uses clever parallel bit-counting is a neat fact."
      },
      dryRun: {
        setup: "Trace on `n = 6`. Initial: `dp[0] = 0`.",
        columns: ["i", "Binary", "i >> 1", "i & 1", "dp[i] = dp[i>>1] + (i&1)"],
        rows: [
          ["1", "1", "0", "1", "0 + 1 = 1"],
          ["2", "10", "1", "0", "1 + 0 = 1"],
          ["3", "11", "1", "1", "1 + 1 = 2"],
          ["4", "100", "2", "0", "1 + 0 = 1"],
          ["5", "101", "2", "1", "1 + 1 = 2"],
          ["6", "110", "3", "0", "2 + 0 = 2"]
        ],
        result: "Returns `[0, 1, 1, 2, 1, 2, 2]`."
      },
      edgeCases: [
        "`n = 0` → returns `[0]` (loop doesn't run).",
        "`n = 1` → returns `[0, 1]`.",
        "Powers of 2 (`1, 2, 4, 8, ...`) → always yield `dp[i] = 1`."
      ],
      commonMistake:
        "Writing `dp[i >> 1] + i & 1` without parentheses around `(i & 1)`. In Java, `+` has higher precedence than `&`, so it parses as `(dp[i >> 1] + i) & 1` and gives completely wrong results!"
    },

    /* ========================= QUESTION 384 ========================= */
    {
      number: 384,
      title: "Get Maximum in Generated Array",
      difficulty: "Easy",
      statement:
        "You are given an integer `n`. Generate an array `nums` of length `n + 1` using these rules:\n- `nums[0] = 0`\n- `nums[1] = 1`\n- `nums[2 * i] = nums[i]` whenever `2 <= 2 * i <= n`\n- `nums[2 * i + 1] = nums[i] + nums[i + 1]` whenever `2 <= 2 * i + 1 <= n`\nReturn the **maximum** integer in `nums`.",
      example: "Input:  n = 7\nOutput: 3\n\nExplanation: nums = [0, 1, 1, 2, 1, 3, 2, 3]. The maximum value is 3.",
      constraints: [
        "`0 <= n <= 100`"
      ],
      howToThink: [
        "**Notice this is pure bottom-up tabulation:** Every index `k >= 2` is built directly from strictly smaller indices (`k / 2`, and `k / 2 + 1` when `k` is odd).",
        "**Rewrite the rules in terms of `k`:** If `k` is even, `nums[k] = nums[k / 2]`. If `k` is odd, `nums[k] = nums[k / 2] + nums[k / 2 + 1]`.",
        "**Track `max` on the fly:** Since `nums[1] = 1` for all `n >= 1`, initialize `max = 1` and update it as each element `k = 2..n` is filled.",
        "**Check small `n` first:** If `n == 0`, return `0`; if `n == 1`, return `1`."
      ],
      bruteForce: {
        approach:
          "Evaluate each index `k` from `0` to `n` using a recursive function with no memoization, recomputing `val(k / 2)` and `val(k / 2 + 1)` over and over.",
        time: "O(n^2) worst case (exponential along odd chains)",
        space: "O(log n) recursion stack",
        code: `class Solution {
    public int getMaximumGenerated(int n) {
        int max = 0;
        for (int k = 0; k <= n; k++) {
            max = Math.max(max, val(k));
        }
        return max;
    }

    private int val(int k) {
        if (k == 0) return 0;
        if (k == 1) return 1;
        if (k % 2 == 0) return val(k / 2);
        return val(k / 2) + val(k / 2 + 1);
    }
}`
      },
      optimal: {
        approach:
          "Build `dp[0..n]` iteratively in one single pass from `k = 2` to `n`. Even indices copy `dp[k / 2]`; odd indices sum `dp[k / 2] + dp[k / 2 + 1]`. Track the running maximum.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public int getMaximumGenerated(int n) {
        if (n <= 1) return n;

        int[] dp = new int[n + 1];
        dp[0] = 0;
        dp[1] = 1;
        int max = 1;

        for (int k = 2; k <= n; k++) {
            if (k % 2 == 0) {
                dp[k] = dp[k / 2];
            } else {
                dp[k] = dp[k / 2] + dp[k / 2 + 1];
            }
            max = Math.max(max, dp[k]);
        }
        return max;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Bottom-up tabulation guarantees every earlier index `k / 2` and `k / 2 + 1` is computed once and read in `O(1)`, avoiding repeated recursive evaluations.",
        alternatives: [
          "**Looping over `i` instead of `k`:** You can loop `for (int i = 1; 2 * i <= n; i++)` and set `dp[2 * i]` and conditionally `dp[2 * i + 1]`. Equally fast (`O(n)`), just requires careful bounds checks for `2 * i + 1 <= n`."
        ],
        honestNote:
          "Notice that `k / 2 + 1` is always strictly less than `k` for `k >= 3` (since we only enter the odd branch at `k = 3`, where `3 / 2 + 1 = 2 < 3`). That proves the dependency order is safe."
      },
      dryRun: {
        setup: "Trace on `n = 7`. Base: `dp[0] = 0, dp[1] = 1, max = 1`.",
        columns: ["k", "Parity", "Formula", "dp[k]", "max"],
        rows: [
          ["2", "even", "dp[1]", "1", "1"],
          ["3", "odd", "dp[1] + dp[2] = 1 + 1", "2", "2"],
          ["4", "even", "dp[2]", "1", "2"],
          ["5", "odd", "dp[2] + dp[3] = 1 + 2", "3", "3"],
          ["6", "even", "dp[3]", "2", "3"],
          ["7", "odd", "dp[3] + dp[4] = 2 + 1", "3", "3"]
        ],
        result: "Returns `max = 3`."
      },
      edgeCases: [
        "`n = 0` → returns `0` without accessing `dp[1]`.",
        "`n = 1` → returns `1`.",
        "`n = 2` → `nums = [0, 1, 1]`, returns `1`."
      ],
      commonMistake:
        "Allocating `new int[n + 1]` and immediately setting `dp[1] = 1` without checking `if (n == 0) return 0;` — throws `ArrayIndexOutOfBoundsException` when `n == 0`."
    },

    /* ========================= QUESTION 385 ========================= */
    {
      number: 385,
      title: "Maximum Subarray",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums`, find the **contiguous** subarray (containing at least one element) which has the largest sum, and return its sum.",
      example: "Input:  nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]\nOutput: 6\n\nExplanation: The contiguous subarray [4, -1, 2, 1] has the largest sum 6.",
      constraints: [
        "`1 <= nums.length <= 10^5`",
        "`-10^4 <= nums[i] <= 10^4`"
      ],
      howToThink: [
        "**Think 'ending at index `i`':** Subarray DP almost always becomes easy when you define `dp[i]` = maximum sum of a subarray that **must end at index `i`**.",
        "**Spot the binary choice at `i`:** To end at `i`, you either **extend** the best subarray ending at `i - 1` (`currSum + nums[i]`), or **start fresh** at `nums[i]` (because the previous running sum is dragging you down!).",
        "**Write Kadane's recurrence:** `currSum = Math.max(nums[i], currSum + nums[i])`.",
        "**Track the global best:** The overall winning subarray could end at *any* index, so maintain `best = Math.max(best, currSum)`."
      ],
      bruteForce: {
        approach:
          "Enumerate every starting index `i` and ending index `j >= i`, accumulating the subarray sum as `j` moves right, and track the global maximum.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int maxSubArray(int[] nums) {
        int best = Integer.MIN_VALUE;
        for (int i = 0; i < nums.length; i++) {
            int sum = 0;
            for (int j = i; j < nums.length; j++) {
                sum += nums[j];
                best = Math.max(best, sum);
            }
        }
        return best;
    }
}`
      },
      optimal: {
        approach:
          "Use **Kadane's Algorithm** (space-optimized 1D DP). Seed both `currSum` and `best` with `nums[0]`. For each subsequent element, choose whether starting fresh at `nums[i]` beats extending `currSum`, and update `best`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int maxSubArray(int[] nums) {
        int currSum = nums[0]; // best subarray ending at current index
        int best = nums[0];    // best subarray seen anywhere so far

        for (int i = 1; i < nums.length; i++) {
            currSum = Math.max(nums[i], currSum + nums[i]);
            best = Math.max(best, currSum);
        }
        return best;
    }
}`
      },
      whyThisPattern: {
        removes:
          "By remembering only the single best subarray sum ending at `i - 1`, Kadane's drops the entire inner loop over starting positions — collapsing `O(n²)` to `O(n)`.",
        alternatives: [
          "**Prefix sums + track minimum prefix seen:** Also `O(n)` time and `O(1)` space (`max(prefix[j] - minPrefixBefore)`). Very neat connection to Chapter 1!",
          "**Divide and Conquer:** Splits the array in half, taking `O(n log n)` time and `O(log n)` stack space — worth mentioning only if the interviewer asks for it as a follow-up."
        ],
        honestNote:
          "Kadane's Algorithm really *is* 1D DP compressed to two integers. Saying `dp[i] = max(nums[i], dp[i - 1] + nums[i])` makes it obvious why it works even when all numbers are negative."
      },
      dryRun: {
        setup: "Trace on `nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]`. Start: `currSum = -2, best = -2`.",
        columns: ["i", "nums[i]", "currSum = max(x, curr+x)", "best"],
        rows: [
          ["1", "1", "max(1, -2+1) = 1", "1"],
          ["2", "-3", "max(-3, 1-3) = -2", "1"],
          ["3", "4", "max(4, -2+4) = 4", "4"],
          ["4", "-1", "max(-1, 4-1) = 3", "4"],
          ["5", "2", "max(2, 3+2) = 5", "5"],
          ["6", "1", "max(1, 5+1) = 6", "6"],
          ["7", "-5", "max(-5, 6-5) = 1", "6"],
          ["8", "4", "max(4, 1+4) = 5", "6"]
        ],
        result: "Returns `best = 6` (from `[4, -1, 2, 1]`)."
      },
      edgeCases: [
        "All negative numbers `[-5, -2, -8]` → initializing to `nums[0]` returns `-2` (not `0`!).",
        "Single element `[-7]` → returns `-7`.",
        "All positive numbers `[1, 2, 3]` → returns full array sum `6`."
      ],
      commonMistake:
        "Initializing `best = 0` or resetting `currSum = 0` before checking `best`. On an all-negative array like `[-3, -1]`, returning `0` violates the requirement that the subarray contain at least one element."
    },

    /* ========================= QUESTION 386 ========================= */
    {
      number: 386,
      title: "Maximum Product Subarray",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums`, find the **contiguous** subarray (containing at least one element) that has the **largest product**, and return that product.",
      example: "Input:  nums = [2, 3, -2, 4]\nOutput: 6\n\nExplanation: The subarray [2, 3] has the largest product 6.",
      constraints: [
        "`1 <= nums.length <= 2 * 10^4`",
        "`-10 <= nums[i] <= 10`",
        "The product of any prefix or suffix of `nums` fits in a 32-bit signed integer."
      ],
      howToThink: [
        "**Why doesn't plain Kadane's work?** With addition, a negative prefix is always bad. With multiplication, a **huge negative product** can flip into a **huge positive product** the instant you hit another negative number!",
        "**Upgrade the DP state:** Track **both** `currMax` (largest product ending at `i`) AND `currMin` (smallest / most negative product ending at `i`).",
        "**Handle multiplying by a negative:** Save `currMax` in a temp variable (or swap `currMax` and `currMin` when `x < 0`) before updating so you don't overwrite the value needed for `currMin`.",
        "**Watch zeros:** When `x == 0`, taking `Math.max(x, ...)` and `Math.min(x, ...)` cleanly resets both to `0`, and on the next element starting fresh at `nums[i]` recovers automatically."
      ],
      bruteForce: {
        approach:
          "Check every contiguous subarray `(i..j)`, maintaining a running product as `j` increments, and keep the maximum product seen.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int maxProduct(int[] nums) {
        int best = Integer.MIN_VALUE;
        for (int i = 0; i < nums.length; i++) {
            int prod = 1;
            for (int j = i; j < nums.length; j++) {
                prod *= nums[j];
                best = Math.max(best, prod);
            }
        }
        return best;
    }
}`
      },
      optimal: {
        approach:
          "Maintain `currMax` and `currMin` products ending at the current index, both seeded with `nums[0]`. For each `x = nums[i]`, if `x < 0`, swap `currMax` and `currMin` so the multiplication stays clean and bug-free. Then update both and record `best`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int maxProduct(int[] nums) {
        int currMax = nums[0];
        int currMin = nums[0];
        int best = nums[0];

        for (int i = 1; i < nums.length; i++) {
            int x = nums[i];
            if (x < 0) {
                int temp = currMax;
                currMax = currMin;
                currMin = temp;
            }
            currMax = Math.max(x, currMax * x);
            currMin = Math.min(x, currMin * x);
            best = Math.max(best, currMax);
        }
        return best;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Tracking the pair `(currMax, currMin)` captures the sign-flip property of multiplication in `O(1)` state, eliminating the need to revisit every subarray start index.",
        alternatives: [
          "**Prefix + suffix scan:** Scan left-to-right and right-to-left resetting the running product to `1` after any `0`. Also `O(n)` / `O(1)` — works because without zeros, the max product must either include the leftmost element or the rightmost element (to drop one extra negative).",
          "**Kadane with only `currMax`:** Fails on `[-2, 3, -4]`, returning `3` instead of `24`."
        ],
        honestNote:
          "Both the `(currMax, currMin)` DP and the prefix/suffix scan are clean `O(n)` / `O(1)` solutions. The DP version is easier to justify from first principles because it extends Kadane's directly."
      },
      dryRun: {
        setup: "Trace on `nums = [-2, 3, -4]`. Start: `currMax = -2, currMin = -2, best = -2`.",
        columns: ["i", "x", "Swap?", "currMax", "currMin", "best"],
        rows: [
          ["1", "3", "No", "max(3, -2*3) = 3", "min(3, -2*3) = -6", "3"],
          ["2", "-4", "Yes (-6, 3)", "max(-4, -6*-4) = 24", "min(-4, 3*-4) = -12", "24"]
        ],
        result: "Returns `best = 24` (from the entire array `[-2, 3, -4]`)."
      },
      edgeCases: [
        "Single negative `[-5]` → returns `-5`.",
        "Zeros splitting negatives `[-2, 0, -1]` → returns `0` (not `-1`).",
        "Even number of negatives `[-1, -2, -3, -4]` → returns positive `24`.",
        "Odd number of negatives `[2, -5, -2, -4, 3]` → returns `24` (from `[-2, -4, 3]`)."
      ],
      commonMistake:
        "Updating `currMax` first and then using the *new* `currMax` to compute `currMin` without saving the old value (or swapping when `x < 0`)."
    },

    /* ========================= QUESTION 387 ========================= */
    {
      number: 387,
      title: "House Robber",
      difficulty: "Medium",
      statement:
        "You are planning to rob houses along a street. Each house has a certain amount of cash given by `nums[i]`. Adjacent houses share a security alarm, so you **cannot rob two adjacent houses** on the same night. Return the **maximum** total money you can rob.",
      example: "Input:  nums = [2, 7, 9, 3, 1]\nOutput: 12\n\nExplanation: Rob house 0 (2), house 2 (9), and house 4 (1) for a total of 2 + 9 + 1 = 12.",
      constraints: [
        "`1 <= nums.length <= 100`",
        "`0 <= nums[i] <= 400`"
      ],
      howToThink: [
        "**Identify the classic take-or-skip choice:** Standing at house `i`, you have exactly two options:\n  - **Rob house `i`:** take `nums[i]` + best loot from houses `0..i-2`.\n  - **Skip house `i`:** keep the best loot from houses `0..i-1`.",
        "**State:** `dp[i]` = maximum money we can rob from the prefix `nums[0..i]`.",
        "**Transition:** `dp[i] = Math.max(dp[i - 1], dp[i - 2] + nums[i])`.",
        "**Roll two variables:** `prev2` (`dp[i - 2]`) and `prev1` (`dp[i - 1]`) give `O(1)` extra space."
      ],
      bruteForce: {
        approach:
          "Recursively decide whether to rob house `i` (jump to `i - 2`) or skip house `i` (move to `i - 1`). Without memoization, subproblems repeat exponentially.",
        time: "O(2^n)",
        space: "O(n) recursion stack",
        code: `class Solution {
    public int rob(int[] nums) {
        return helper(nums, nums.length - 1);
    }

    private int helper(int[] nums, int i) {
        if (i < 0) return 0;
        int robCurr = nums[i] + helper(nums, i - 2);
        int skipCurr = helper(nums, i - 1);
        return Math.max(robCurr, skipCurr);
    }
}`
      },
      optimal: {
        approach:
          "Scan once left-to-right maintaining `prev2` (best up to two houses ago) and `prev1` (best up to the previous house). At each house `money`, compute `curr = Math.max(prev1, prev2 + money)` and shift.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int rob(int[] nums) {
        int prev2 = 0; // dp[i - 2]
        int prev1 = 0; // dp[i - 1]

        for (int money : nums) {
            int curr = Math.max(prev1, prev2 + money);
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Saving the best loot up to `i - 1` and `i - 2` avoids re-exploring exponential take/skip branches for every house.",
        alternatives: [
          "**Sum even indices vs. odd indices:** Fails on `[2, 1, 1, 2]` — even gives `3`, odd gives `3`, while robbing index 0 and index 3 gives `4`!",
          "**Greedy (always rob the richest remaining house and block neighbors):** Fails on `[3, 4, 3]` — greedy picks `4`, while DP picks `3 + 3 = 6`."
        ],
        honestNote:
          "Starting `prev2 = 0, prev1 = 0` handles empty, 1-element, and 2-element arrays cleanly without any special-case `if` branches."
      },
      dryRun: {
        setup: "Trace on `nums = [2, 7, 9, 3, 1]`. Start: `prev2 = 0, prev1 = 0`.",
        columns: ["money", "prev2", "prev1", "curr = max(prev1, prev2+money)", "After shift (prev2, prev1)"],
        rows: [
          ["2", "0", "0", "max(0, 0+2) = 2", "(0, 2)"],
          ["7", "0", "2", "max(2, 0+7) = 7", "(2, 7)"],
          ["9", "2", "7", "max(7, 2+9) = 11", "(7, 11)"],
          ["3", "7", "11", "max(11, 7+3) = 11", "(11, 11)"],
          ["1", "11", "11", "max(11, 11+1) = 12", "(11, 12)"]
        ],
        result: "Returns `prev1 = 12`."
      },
      edgeCases: [
        "Single house `[5]` → returns `5`.",
        "Two houses `[2, 7]` → returns `7`.",
        "All zeros `[0, 0, 0]` → returns `0`.",
        "Two non-adjacent peaks `[2, 1, 1, 2]` → skips both middle `1`s and returns `4`."
      ],
      commonMistake:
        "Assuming the optimal answer strictly alternates between every other house (even indices or odd indices only) — skipping **two** houses in a row is sometimes optimal, as in `[2, 1, 1, 2]`."
    },

    /* ========================= QUESTION 388 ========================= */
    {
      number: 388,
      title: "House Robber II",
      difficulty: "Medium",
      statement:
        "Same rules as *House Robber*, except all houses are arranged in a **circle**. That means the **first house** and the **last house** are now adjacent and cannot both be robbed. Given `nums`, return the maximum money you can rob.",
      example: "Input:  nums = [2, 3, 2]\nOutput: 3\n\nExplanation: You cannot rob house 0 and house 2 together because they touch in the circle. Best is robbing house 1 alone (3).",
      constraints: [
        "`1 <= nums.length <= 100`",
        "`0 <= nums[i] <= 1000`"
      ],
      howToThink: [
        "**Break the circle into two lines:** Because house `0` and house `n - 1` cannot both be robbed, every valid plan belongs to at least one of two linear cases:\n  - Case 1: **Exclude the last house** → solve linear *House Robber* on `nums[0 .. n - 2]`.\n  - Case 2: **Exclude the first house** → solve linear *House Robber* on `nums[1 .. n - 1]`.",
        "**Take the maximum** of Case 1 and Case 2.",
        "**Handle `n == 1` carefully:** When there is only 1 house, excluding either the first or last leaves an empty range, so return `nums[0]` immediately before calling the helper."
      ],
      bruteForce: {
        approach:
          "Recursively explore robbing/skipping houses while passing a boolean flag `robbedFirst` so when reaching the last house `n - 1` you forbid robbing it if `robbedFirst` is `true`.",
        time: "O(2^n)",
        space: "O(n) recursion stack",
        code: `class Solution {
    public int rob(int[] nums) {
        if (nums.length == 1) return nums[0];
        return Math.max(
            solve(nums, 0, nums.length - 2),
            solve(nums, 1, nums.length - 1)
        );
    }

    private int solve(int[] nums, int start, int end) {
        if (end < start) return 0;
        return Math.max(
            solve(nums, start, end - 1),
            nums[end] + solve(nums, start, end - 2)
        );
    }
}`
      },
      optimal: {
        approach:
          "Reuse the `O(n)` / `O(1)` linear *House Robber* helper on two index ranges `[0, n - 2]` and `[1, n - 1]`, and return the larger result.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int rob(int[] nums) {
        int n = nums.length;
        if (n == 1) return nums[0];
        return Math.max(
            robRange(nums, 0, n - 2),
            robRange(nums, 1, n - 1)
        );
    }

    private int robRange(int[] nums, int start, int end) {
        int prev2 = 0, prev1 = 0;
        for (int i = start; i <= end; i++) {
            int curr = Math.max(prev1, prev2 + nums[i]);
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Splitting into two linear subproblems removes the circular constraint cleanly — you reuse the exact same `O(n)` / `O(1)` DP without adding extra dimensions or flags.",
        alternatives: [
          "**3-case thinking (rob 0, rob n-1, rob neither):** Notice 'rob neither' is already covered inside both `[0..n-2]` and `[1..n-1]`, so two ranges are completely sufficient and tighter."
        ],
        honestNote:
          "In interviews, explicitly state *why* taking `max(rob[0..n-2], rob[1..n-1])` is exact: no valid solution can include both endpoints, so any valid subset is a subset of `[0..n-2]`, of `[1..n-1]`, or of both."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 2, 3, 1]` (`n = 4`). Compare `robRange(0, 2)` vs `robRange(1, 3)`.",
        columns: ["Case", "Subarray", "prev1 trace", "Result"],
        rows: [
          ["Exclude last", "[1, 2, 3]", "1 -> 2 -> max(2, 1+3)=4", "4"],
          ["Exclude first", "[2, 3, 1]", "2 -> 3 -> max(3, 2+1)=3", "3"]
        ],
        result: "Returns `Math.max(4, 3) = 4` (robbing index 0 and index 2)."
      },
      edgeCases: [
        "Single house `[9]` → early return gives `9` (not `0`!).",
        "Two houses `[4, 7]` → Case 1 checks `[4]` (`4`), Case 2 checks `[7]` (`7`), returns `7`.",
        "Three houses `[2, 3, 2]` → Case 1 gives `3`, Case 2 gives `3`, returns `3`."
      ],
      commonMistake:
        "Forgetting the `if (n == 1) return nums[0];` check. Without it, `robRange(nums, 0, -1)` and `robRange(nums, 1, 0)` both return `0`!"
    },

    /* ========================= QUESTION 389 ========================= */
    {
      number: 389,
      title: "Decode Ways",
      difficulty: "Medium",
      statement:
        "A message of uppercase letters `'A'`–`'Z'` is encoded using `'A' -> \"1\"`, `'B' -> \"2\"`, ..., `'Z' -> \"26\"`. Given a string `s` containing only digits, return the total **number of ways** to decode it. If there is no valid decoding, return `0`.",
      example: "Input:  s = \"226\"\nOutput: 3\n\nExplanation: \"226\" can be decoded as \"BZ\" (2 26), \"VF\" (22 6), or \"BBF\" (2 2 6).",
      constraints: [
        "`1 <= s.length <= 100`",
        "`s` contains only digits `'0'`–`'9'` and may contain leading zeros."
      ],
      howToThink: [
        "**Think like *Climbing Stairs* with rules:** At position `i`, you can take a **1-digit step** (valid if the digit is `'1'`–`'9'`) or a **2-digit step** (valid if the two-digit number is `10`–`26`).",
        "**State:** `dp[i]` = number of ways to decode the prefix `s[0 .. i - 1]`.",
        "**Base cases:** `dp[0] = 1` (one way to decode the empty prefix), and `dp[1] = (s.charAt(0) == '0') ? 0 : 1`.",
        "**Transition for `i = 2..n`:**\n  - If single digit `s[i - 1]` is `'1'..'9'`, add `dp[i - 1]`.\n  - If two-digit value `s[i - 2..i - 1]` is between `10` and `26`, add `dp[i - 2]`.",
        "**Roll two variables:** `prev2` and `prev1` reduce space to `O(1)`."
      ],
      bruteForce: {
        approach:
          "Recursively decode starting from index `i`: try consuming 1 digit if not `'0'`, and try consuming 2 digits if in `[10, 26]`. Without caching, strings like `\"11111...\"` explode exponentially.",
        time: "O(2^n)",
        space: "O(n) recursion stack",
        code: `class Solution {
    public int numDecodings(String s) {
        return dfs(s, 0);
    }

    private int dfs(String s, int i) {
        if (i == s.length()) return 1;
        if (s.charAt(i) == '0') return 0;
        int ways = dfs(s, i + 1);
        if (i + 1 < s.length()) {
            int two = (s.charAt(i) - '0') * 10 + (s.charAt(i + 1) - '0');
            if (two >= 10 && two <= 26) {
                ways += dfs(s, i + 2);
            }
        }
        return ways;
    }
}`
      },
      optimal: {
        approach:
          "Use bottom-up DP compressed to `prev2` (`dp[i - 2]`) and `prev1` (`dp[i - 1]`). If `s.charAt(0) == '0'`, return `0` immediately. For each subsequent character, accumulate `curr` from valid 1-digit and 2-digit decodings.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int numDecodings(String s) {
        if (s.length() == 0 || s.charAt(0) == '0') return 0;

        int prev2 = 1; // dp[0]: empty prefix
        int prev1 = 1; // dp[1]: first non-zero digit

        for (int i = 1; i < s.length(); i++) {
            int curr = 0;
            int oneDigit = s.charAt(i) - '0';
            int twoDigits = (s.charAt(i - 1) - '0') * 10 + oneDigit;

            if (oneDigit >= 1 && oneDigit <= 9) {
                curr += prev1;
            }
            if (twoDigits >= 10 && twoDigits <= 26) {
                curr += prev2;
            }
            if (curr == 0) return 0; // impossible encoding early exit
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Caching prefix counts eliminates redundant branches when strings contain overlapping valid pairs like `\"121212\"`, turning `O(2^n)` into `O(n)`.",
        alternatives: [
          "**`dp[n + 1]` array:** Slightly easier to inspect while debugging, with `O(n)` space.",
          "**Top-down memoization:** Works cleanly in `O(n)` time / `O(n)` space."
        ],
        honestNote:
          "Notice the two-digit check `twoDigits >= 10 && twoDigits <= 26` strictly forbids `\"06\"` (which evaluates to `6 < 10`) — that single guard prevents the #1 bug in this problem."
      },
      dryRun: {
        setup: "Trace on `s = \"226\"`. Start: `prev2 = 1, prev1 = 1` (after `'2'`).",
        columns: ["i", "char", "oneDigit", "twoDigits", "curr", "(prev2, prev1)"],
        rows: [
          ["1", "'2'", "2 (valid +1)", "22 (valid +1)", "1 + 1 = 2", "(1, 2)"],
          ["2", "'6'", "6 (valid +2)", "26 (valid +1)", "2 + 1 = 3", "(2, 3)"]
        ],
        result: "Returns `prev1 = 3`."
      },
      edgeCases: [
        "Leading zero `\"06\"` → immediately returns `0`.",
        "Standalone invalid zero `\"30\"` or `\"100\"` → at `'0'`, neither `oneDigit` nor `twoDigits` is valid, `curr = 0`, returns `0`.",
        "Valid zeros `\"10\"` or `\"20\"` → `oneDigit = 0` skips 1-digit, `twoDigits = 10/20` adds `prev2 = 1`, returns `1`.",
        "Double zero `\"1001\"` → hits `curr == 0` early and returns `0`."
      ],
      commonMistake:
        "Checking only `twoDigits <= 26` and forgetting `twoDigits >= 10` — that mistakenly accepts `\"01\"`..`\"09\"` as valid two-digit letters!"
    },

    /* ========================= QUESTION 390 ========================= */
    {
      number: 390,
      title: "Coin Change",
      difficulty: "Medium",
      statement:
        "You are given an integer array `coins` representing different coin denominations and an integer `amount`. Return the **fewest number of coins** needed to make up `amount` (you have an infinite supply of each coin). If `amount` cannot be formed, return `-1`.",
      example: "Input:  coins = [1, 2, 5], amount = 11\nOutput: 3\n\nExplanation: 11 = 5 + 5 + 1 uses 3 coins.",
      constraints: [
        "`1 <= coins.length <= 12`",
        "`1 <= coins[i] <= 2^31 - 1`",
        "`0 <= amount <= 10^4`"
      ],
      howToThink: [
        "**Why greedy fails:** On `coins = [1, 3, 4], amount = 6`, greedy picks `4 + 1 + 1` (3 coins), while the true optimum is `3 + 3` (2 coins).",
        "**Define the state:** `dp[a]` = minimum number of coins required to make exact amount `a`.",
        "**Base case:** `dp[0] = 0` (0 coins needed for amount 0). Initialize all other entries to `amount + 1` (an 'infinity' sentinel that cannot overflow when we add `1`).",
        "**Transition (unbounded knapsack):** For each amount `a = 1..amount` and each coin `c <= a`, try using one `c`: `dp[a] = Math.min(dp[a], dp[a - c] + 1)`.",
        "**Final check:** If `dp[amount] > amount`, no combination worked → return `-1`."
      ],
      bruteForce: {
        approach:
          "Recursively try subtracting every coin from the remaining amount and take `1 + min` over all valid branches.",
        time: "O(k^amount) where k = coins.length",
        space: "O(amount) recursion stack",
        code: `class Solution {
    public int coinChange(int[] coins, int amount) {
        int res = dfs(coins, amount);
        return res == Integer.MAX_VALUE ? -1 : res;
    }

    private int dfs(int[] coins, int rem) {
        if (rem == 0) return 0;
        if (rem < 0) return Integer.MAX_VALUE;
        int best = Integer.MAX_VALUE;
        for (int coin : coins) {
            int sub = dfs(coins, rem - coin);
            if (sub != Integer.MAX_VALUE) {
                best = Math.min(best, sub + 1);
            }
        }
        return best;
    }
}`
      },
      optimal: {
        approach:
          "Fill a bottom-up 1D table `dp[0..amount]` initialized to `amount + 1` with `dp[0] = 0`. For every target `a` from `1` to `amount`, relax `dp[a]` using every coin `c <= a`.",
        time: "O(amount · coins.length)",
        space: "O(amount)",
        code: `import java.util.Arrays;

class Solution {
    public int coinChange(int[] coins, int amount) {
        int sentinel = amount + 1;
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, sentinel);
        dp[0] = 0;

        for (int a = 1; a <= amount; a++) {
            for (int coin : coins) {
                if (coin <= a) {
                    dp[a] = Math.min(dp[a], dp[a - coin] + 1);
                }
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }
}`
      },
      whyThisPattern: {
        removes:
          "Tabulating `dp[0..amount]` solves each sub-amount once, eliminating the massive duplicate trees where different coin orders land on the exact same remaining amount.",
        alternatives: [
          "**BFS shortest path:** Treat each amount `0..amount` as a graph node with edges `+coin`. The first time BFS reaches `amount` gives the minimum coin count — also `O(amount · coins.length)`, often fast in practice due to early exit.",
          "**Greedy largest coin first:** WRONG for arbitrary coin systems like `[1, 3, 4], amount = 6`."
        ],
        honestNote:
          "Notice the coin constraint `coins[i] <= 2^31 - 1` — checking `if (coin <= a)` before indexing `dp[a - coin]` avoids both negative indices and any subtraction overflow!"
      },
      dryRun: {
        setup: "Trace on `coins = [1, 3, 4], amount = 6`. Sentinel = `7`. Base: `dp[0] = 0`.",
        columns: ["a", "Try c=1", "Try c=3", "Try c=4", "Final dp[a]"],
        rows: [
          ["1", "dp[0]+1 = 1", "skip", "skip", "1"],
          ["2", "dp[1]+1 = 2", "skip", "skip", "2"],
          ["3", "dp[2]+1 = 3", "dp[0]+1 = 1", "skip", "1"],
          ["4", "dp[3]+1 = 2", "dp[1]+1 = 2", "dp[0]+1 = 1", "1"],
          ["5", "dp[4]+1 = 2", "dp[2]+1 = 3", "dp[1]+1 = 2", "2"],
          ["6", "dp[5]+1 = 3", "dp[3]+1 = 2", "dp[2]+1 = 3", "2"]
        ],
        result: "Returns `dp[6] = 2` (two coins of value `3`)."
      },
      edgeCases: [
        "`amount = 0` → returns `0` immediately.",
        "Impossible amount `coins = [2], amount = 3` → `dp[3]` stays `4 > 3`, returns `-1`.",
        "Huge coin value larger than `amount`, e.g. `coins = [2000000000], amount = 5` → `coin <= a` safely skips it, returns `-1`."
      ],
      commonMistake:
        "Initializing `dp` to `Integer.MAX_VALUE` and then blindly computing `dp[a - coin] + 1`, which overflows to `-2147483648` and immediately wins every `Math.min` call! Always use `amount + 1` as the sentinel."
    },

    /* ========================= QUESTION 391 ========================= */
    {
      number: 391,
      title: "Coin Change II",
      difficulty: "Medium",
      statement:
        "You are given an integer array `coins` of distinct denominations and an integer `amount`. Return the **number of combinations** that make up `amount` (infinite supply of each coin). Order does **not** matter (`1+2` and `2+1` count as **one** combination).",
      example: "Input:  amount = 5, coins = [1, 2, 5]\nOutput: 4\n\nExplanation: The 4 combinations are: (5), (2+2+1), (2+1+1+1), and (1+1+1+1+1).",
      constraints: [
        "`1 <= coins.length <= 300`",
        "`1 <= coins[i] <= 5000` (all distinct)",
        "`0 <= amount <= 5000`",
        "The answer fits in a signed 32-bit integer."
      ],
      howToThink: [
        "**Crucial distinction from *Coin Change* (min coins):** Now we are counting **combinations** (order does NOT matter), NOT permutations!",
        "**How do we prevent counting `1+2` and `2+1` twice?** Put the **`coins` loop on the outside** and the **`amount` loop on the inside**! That forces coins to be considered in a fixed order — all `1`s first, then all `2`s, then all `5`s.",
        "**State:** `dp[a]` = number of combinations using the coins processed so far that sum to `a`.",
        "**Base case:** `dp[0] = 1` (one way to make amount 0: pick no coins).",
        "**Transition:** Iterate `a` **forward** from `coin` to `amount` (because each coin can be reused infinitely): `dp[a] += dp[a - coin]`."
      ],
      bruteForce: {
        approach:
          "Recursively decide at coin index `idx` whether to take `coins[idx]` (staying at `idx` for reuse) or move permanently to `idx + 1` (preventing permutations).",
        time: "O(2^(amount + k)) worst case",
        space: "O(amount + k) recursion stack",
        code: `class Solution {
    public int change(int amount, int[] coins) {
        return dfs(coins, 0, amount);
    }

    private int dfs(int[] coins, int idx, int rem) {
        if (rem == 0) return 1;
        if (rem < 0 || idx == coins.length) return 0;
        int take = dfs(coins, idx, rem - coins[idx]);
        int skip = dfs(coins, idx + 1, rem);
        return take + skip;
    }
}`
      },
      optimal: {
        approach:
          "Unbounded knapsack 1D DP: seed `dp[0] = 1`. Loop **coins outer**, **amount inner forward** from `coin` to `amount`, adding `dp[a - coin]` to `dp[a]`.",
        time: "O(amount · coins.length)",
        space: "O(amount)",
        code: `class Solution {
    public int change(int amount, int[] coins) {
        int[] dp = new int[amount + 1];
        dp[0] = 1; // 1 way to make sum 0 (use no coins)

        for (int coin : coins) {
            for (int a = coin; a <= amount; a++) {
                dp[a] += dp[a - coin];
            }
        }
        return dp[amount];
    }
}`
      },
      whyThisPattern: {
        removes:
          "Processing one coin type at a time in the outer loop eliminates duplicate permutations automatically while reusing the same `O(amount)` array.",
        alternatives: [
          "**Swapping loops (`amount` outer, `coins` inner):** Counts **permutations** instead (e.g., `1+2` AND `2+1` for `amount = 3`) — that solves *Combination Sum IV*, NOT *Coin Change II*!",
          "**Full 2D table `dp[k + 1][amount + 1]`:** Clearer conceptually and uses `O(k · amount)` space, which compresses directly to the 1D array above."
        ],
        honestNote:
          "Memorize this rule of thumb — interviewers love testing it: **Coins outer = Combinations** (order ignored); **Amount outer = Permutations** (order matters)."
      },
      dryRun: {
        setup: "Trace on `amount = 5, coins = [1, 2, 5]`. Initial `dp = [1, 0, 0, 0, 0, 0]`.",
        columns: ["After coin", "dp[0]", "dp[1]", "dp[2]", "dp[3]", "dp[4]", "dp[5]"],
        rows: [
          ["init", "1", "0", "0", "0", "0", "0"],
          ["coin = 1", "1", "1", "1", "1", "1", "1"],
          ["coin = 2", "1", "1", "2", "2", "3", "3"],
          ["coin = 5", "1", "1", "2", "2", "3", "4"]
        ],
        result: "Returns `dp[5] = 4`."
      },
      edgeCases: [
        "`amount = 0` → `dp[0] = 1` returns `1` (the empty combination).",
        "No valid combination `amount = 3, coins = [2]` → returns `0`.",
        "Single coin dividing amount `amount = 10, coins = [5]` → returns `1`."
      ],
      commonMistake:
        "Putting the `amount` loop on the outside and `coins` on the inside — this counts `1+2` and `2+1` separately and overcounts the answer!"
    },

    /* ========================= QUESTION 392 ========================= */
    {
      number: 392,
      title: "Word Break",
      difficulty: "Medium",
      statement:
        "Given a string `s` and a dictionary of strings `wordDict`, return `true` if `s` can be segmented into a space-separated sequence of one or more dictionary words. Words in `wordDict` may be **reused** any number of times.",
      example: "Input:  s = \"leetcode\", wordDict = [\"leet\", \"code\"]\nOutput: true\n\nExplanation: \"leetcode\" can be segmented as \"leet code\".",
      constraints: [
        "`1 <= s.length <= 300`",
        "`1 <= wordDict.length <= 1000`",
        "`1 <= wordDict[i].length <= 20`",
        "All strings consist of lowercase English letters."
      ],
      howToThink: [
        "**Define the boolean DP state:** `dp[i]` = `true` if the prefix `s[0 .. i - 1]` can be broken into valid dictionary words.",
        "**Base case:** `dp[0] = true` (empty prefix is trivially valid).",
        "**Transition:** To make `dp[i]` true, there must exist a split point `j < i` such that `dp[j]` is `true` AND the substring `s[j .. i - 1]` is in `wordDict` (converted to a `HashSet` for `O(1)` average lookup).",
        "**Nice optimization:** Notice dictionary words have a maximum length `maxLen`. Only check split points `j` going back at most `maxLen` characters from `i` — and `break` as soon as `dp[i]` becomes `true`!"
      ],
      bruteForce: {
        approach:
          "Recursively try every prefix `s[start..end)` that exists in the dictionary and recurse on `end`. Without memoization, inputs like `s = \"aaaaaaaa...b\"` with `[\"a\", \"aa\", \"aaa\"]` cause exponential backtracking.",
        time: "O(2^n)",
        space: "O(n) recursion stack",
        code: `import java.util.*;

class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        Set<String> dict = new HashSet<>(wordDict);
        return canBreak(s, 0, dict);
    }

    private boolean canBreak(String s, int start, Set<String> dict) {
        if (start == s.length()) return true;
        for (int end = start + 1; end <= s.length(); end++) {
            if (dict.contains(s.substring(start, end)) && canBreak(s, end, dict)) {
                return true;
            }
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Store dictionary words in a `HashSet` and track `maxLen`. Fill boolean array `dp[0..n]` with `dp[0] = true`. For each `i = 1..n`, check only `j` from `Math.max(0, i - maxLen)` to `i - 1`; if `dp[j]` is `true` and `s.substring(j, i)` is in the set, mark `dp[i] = true` and break.",
        time: "O(n · L²) where L = maxLen (or O(n³) without maxLen bound)",
        space: "O(n + total dictionary size)",
        code: `import java.util.*;

class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        Set<String> dict = new HashSet<>();
        int maxLen = 0;
        for (String w : wordDict) {
            dict.add(w);
            maxLen = Math.max(maxLen, w.length());
        }

        int n = s.length();
        boolean[] dp = new boolean[n + 1];
        dp[0] = true; // empty prefix

        for (int i = 1; i <= n; i++) {
            for (int j = Math.max(0, i - maxLen); j < i; j++) {
                if (dp[j] && dict.contains(s.substring(j, i))) {
                    dp[i] = true;
                    break;
                }
            }
        }
        return dp[n];
    }
}`
      },
      whyThisPattern: {
        removes:
          "DP remembers which prefix indices are reachable so the algorithm never re-explores a dead suffix starting at `j` from multiple different earlier splits.",
        alternatives: [
          "**Greedy longest/shortest match:** Fails on `s = \"cars\", wordDict = [\"car\", \"ca\", \"rs\"]` — greedy picks `\"car\"` and gets stuck on `\"s\"`, missing `\"ca\" + \"rs\"`!",
          "**DP checking `wordDict` directly:** Loop `for (String w : wordDict)` and check `s.startsWith(w, i - w.length())`. Great when `wordDict.size()` is tiny compared to `n²`."
        ],
        honestNote:
          "Note that in Java, `s.substring(j, i)` allocates a string of length up to `L = maxLen`, taking `O(L)` time. With a **Trie** (Chapter 10), you can drop the extra factor of `L` to achieve `O(n · L)`."
      },
      dryRun: {
        setup: "Trace on `s = \"catsandog\"` (len 9), `wordDict = [\"cats\", \"dog\", \"sand\", \"and\", \"cat\"]`. `maxLen = 4`. Base: `dp[0] = true`.",
        columns: ["i", "Prefix s[0..i-1]", "Matching split (j, word)", "dp[i]"],
        rows: [
          ["1..2", "c / ca", "none", "false"],
          ["3", "cat", "j=0, \"cat\" (dp[0]=true)", "true"],
          ["4", "cats", "j=0, \"cats\" (dp[0]=true)", "true"],
          ["5..6", "catsa / catsan", "none", "false"],
          ["7", "catsand", "j=3, \"sand\" & j=4, \"and\"", "true"],
          ["8", "catsando", "none", "false"],
          ["9", "catsandog", "none (\"dog\" needs j=6, dp[6]=false)", "false"]
        ],
        result: "Returns `dp[9] = false`."
      },
      edgeCases: [
        "Reusing the same word multiple times: `s = \"applepenapple\", dict = [\"apple\", \"pen\"]` → returns `true`.",
        "Overlapping valid prefixes: `s = \"aaaaaaa\", dict = [\"aaaa\", \"aaa\"]` → returns `true` (`4 + 3`).",
        "Prefix exists but suffix fails: `s = \"catsandog\"` → returns `false`."
      ],
      commonMistake:
        "Forgetting to put `wordDict` into a `HashSet` (calling `List.contains` makes every check `O(wordDict.length)`), or forgetting `break` once `dp[i]` becomes `true`."
    },

    /* ========================= QUESTION 393 ========================= */
    {
      number: 393,
      title: "Longest Increasing Subsequence",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums`, return the length of the longest **strictly increasing** subsequence. (A subsequence keeps elements in their original relative order, but does **not** need to be contiguous.)",
      example: "Input:  nums = [10, 9, 2, 5, 3, 7, 101, 18]\nOutput: 4\n\nExplanation: One longest strictly increasing subsequence is [2, 3, 7, 101], which has length 4.",
      constraints: [
        "`1 <= nums.length <= 2500`",
        "`-10^4 <= nums[i] <= 10^4`"
      ],
      howToThink: [
        "**Start with classic `O(n²)` DP:** Define `dp[i]` = length of the longest strictly increasing subsequence **ending at index `i`**.",
        "**Base value:** Every single element is an increasing subsequence of length `1`, so fill `dp` with `1`.",
        "**Transition:** For every earlier index `j < i`, if `nums[j] < nums[i]`, we can extend it: `dp[i] = Math.max(dp[i], dp[j] + 1)`.",
        "**Now push for the `O(n log n)` optimal (Patience Sorting + Binary Search):** Maintain a sorted list `tails` where `tails[k]` is the **smallest possible tail value** of any increasing subsequence of length `k + 1`. For each `num`, binary-search the first element `>= num` and replace it (or append if `num` is larger than all tails). The final size of `tails` is the exact LIS length!"
      ],
      bruteForce: {
        approach:
          "Classic `O(n²)` DP — compute `dp[i]` by checking every previous index `j < i` with `nums[j] < nums[i]`. (Pure recursion without DP takes `O(2^n)`.)",
        time: "O(n²)",
        space: "O(n)",
        code: `import java.util.Arrays;

class Solution {
    public int lengthOfLIS(int[] nums) {
        int n = nums.length;
        int[] dp = new int[n];
        Arrays.fill(dp, 1);
        int best = 1;

        for (int i = 1; i < n; i++) {
            for (int j = 0; j < i; j++) {
                if (nums[j] < nums[i]) {
                    dp[i] = Math.max(dp[i], dp[j] + 1);
                }
            }
            best = Math.max(best, dp[i]);
        }
        return best;
    }
}`
      },
      optimal: {
        approach:
          "**Patience Sorting + Binary Search (`O(n log n)`):** Maintain an array `tails` of length `size` (kept strictly sorted). For each `num`, binary search for the leftmost index `left` where `tails[left] >= num`. Place `num` at `tails[left]`, and increment `size` if `left == size`. Note: `tails` itself is **not** always the actual subsequence, only its length `size` is guaranteed exact!",
        time: "O(n log n)",
        space: "O(n)",
        code: `class Solution {
    public int lengthOfLIS(int[] nums) {
        int[] tails = new int[nums.length];
        int size = 0;

        for (int num : nums) {
            int left = 0, right = size; // search [0, size)
            while (left < right) {
                int mid = left + (right - left) / 2;
                if (tails[mid] < num) {
                    left = mid + 1;
                } else {
                    right = mid;
                }
            }
            tails[left] = num;
            if (left == size) {
                size++;
            }
        }
        return size;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The `O(n²)` DP eliminates the exponential `O(2^n)` subsequence search. Then replacing the linear scan over previous lengths with binary search on `tails` drops the inner loop from `O(n)` to `O(log n)`.",
        alternatives: [
          "**`O(n²)` DP (`dp[i]`):** Easier to reconstruct the **actual** subsequence (using a `parent[]` array) and easier to generalize to variations like *Number of LIS* or *Longest String Chain*.",
          "**Sorting + LCS:** Sort unique values and compute LCS with `nums` — takes `O(n²)` time and `O(n²)` space, strictly worse than direct DP."
        ],
        honestNote:
          "Always present **both** in an interview if you can: write the crystal-clear `O(n²)` DP first (or explain it), then explain how patience sorting + binary search optimizes it to `O(n log n)` — and explicitly warn that the `tails` array gives the **correct length**, NOT necessarily the actual LIS elements!"
      },
      dryRun: {
        setup: "Trace `O(n log n)` on `nums = [10, 9, 2, 5, 3, 7, 101, 18]`.",
        columns: ["num", "Insertion index (left)", "tails[0..size-1]", "size"],
        rows: [
          ["10", "0 (append)", "[10]", "1"],
          ["9", "0 (replace 10)", "[9]", "1"],
          ["2", "0 (replace 9)", "[2]", "1"],
          ["5", "1 (append)", "[2, 5]", "2"],
          ["3", "1 (replace 5)", "[2, 3]", "2"],
          ["7", "2 (append)", "[2, 3, 7]", "3"],
          ["101", "3 (append)", "[2, 3, 7, 101]", "4"],
          ["18", "3 (replace 101)", "[2, 3, 7, 18]", "4"]
        ],
        result: "Returns `size = 4`."
      },
      edgeCases: [
        "All identical `[7, 7, 7, 7]` → strictly increasing means binary search replaces index `0` every time, returning `1`.",
        "Strictly decreasing `[5, 4, 3, 2, 1]` → returns `1`.",
        "Single element `[42]` → returns `1`."
      ],
      commonMistake:
        "Using `<=` instead of `<` when comparing `tails[mid] < num` (or `nums[j] < nums[i]` in the `O(n²)` DP). That allows **duplicates** and returns the longest *non-decreasing* subsequence instead of *strictly increasing*."
    },

    /* ========================= QUESTION 394 ========================= */
    {
      number: 394,
      title: "Partition Equal Subset Sum",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums` containing only **positive** integers, return `true` if you can partition the array into two subsets such that the sum of elements in both subsets is **equal**, and `false` otherwise.",
      example: "Input:  nums = [1, 5, 11, 5]\nOutput: true\n\nExplanation: The array can be partitioned as [1, 5, 5] and [11], both summing to 11.",
      constraints: [
        "`1 <= nums.length <= 200`",
        "`1 <= nums[i] <= 100`"
      ],
      howToThink: [
        "**Reduce to a Subset Sum problem:** If the total sum is **odd**, it is impossible to split into two equal halves → return `false` immediately! Otherwise, let `target = totalSum / 2`. We simply need to ask: *can some subset sum to exactly `target`?*",
        "**Spot the 0/1 knapsack pattern:** Each number can be used **at most once** (either put in the subset or left out).",
        "**State:** `dp[s]` = `true` if a subset of the numbers processed so far can sum to `s`.",
        "**Base case:** `dp[0] = true` (empty subset sums to `0`).",
        "**CRITICAL loop direction:** When compressing 0/1 knapsack to 1D, iterate `s` **BACKWARDS** from `target` down to `num`! That guarantees `dp[s - num]` still holds the result from *before* considering the current `num`, so each element is used at most once."
      ],
      bruteForce: {
        approach:
          "At each index, recursively try adding `nums[i]` to the subset or skipping it, checking whether the remaining target hits `0`.",
        time: "O(2^n)",
        space: "O(n) recursion stack",
        code: `class Solution {
    public boolean canPartition(int[] nums) {
        int total = 0;
        for (int num : nums) total += num;
        if (total % 2 != 0) return false;
        return dfs(nums, 0, total / 2);
    }

    private boolean dfs(int[] nums, int i, int rem) {
        if (rem == 0) return true;
        if (rem < 0 || i == nums.length) return false;
        return dfs(nums, i + 1, rem - nums[i]) || dfs(nums, i + 1, rem);
    }
}`
      },
      optimal: {
        approach:
          "Compute `total`. Return `false` if odd. Set `target = total / 2`. Maintain `boolean[] dp = new boolean[target + 1]` with `dp[0] = true`. For each `num`, loop `s` backwards from `target` down to `num` updating `dp[s] = dp[s] || dp[s - num]`. Early-return `true` as soon as `dp[target]` becomes `true`.",
        time: "O(n · target)",
        space: "O(target)",
        code: `class Solution {
    public boolean canPartition(int[] nums) {
        int total = 0;
        for (int num : nums) total += num;
        if (total % 2 != 0) return false;

        int target = total / 2;
        boolean[] dp = new boolean[target + 1];
        dp[0] = true;

        for (int num : nums) {
            if (num > target) return false; // impossible since all nums > 0
            for (int s = target; s >= num; s--) {
                if (dp[s - num]) {
                    dp[s] = true;
                }
            }
            if (dp[target]) return true;
        }
        return dp[target];
    }
}`
      },
      whyThisPattern: {
        removes:
          "Tabulating reachable sums up to `target` collapses the `O(2^n)` subset tree (where many different subsets produce the exact same sum) into `O(n · target)` work.",
        alternatives: [
          "**`HashSet<Integer>` of reachable sums:** Clean alternative that skips unreachable indices and even works if numbers are sparse or slightly negative.",
          "**2D boolean table `dp[n + 1][target + 1]`:** Clearer when first learning 0/1 knapsack, using `O(n · target)` space."
        ],
        honestNote:
          "If `target` is small (here max `200 * 100 / 2 = 10,000`), `boolean[] dp` is super fast. In theory, subset sum is **NP-complete** (pseudo-polynomial in `target`), so if values were up to `10^9`, DP by sum would blow up in memory and time."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 5, 11, 5]`. `total = 22`, `target = 11`. Initially reachable sums: `{0}`.",
        columns: ["num", "New sums formed (s >= num, backwards)", "Reachable sums after num"],
        rows: [
          ["1", "0+1 = 1", "{0, 1}"],
          ["5", "1+5 = 6, 0+5 = 5", "{0, 1, 5, 6}"],
          ["11", "0+11 = 11 (early exit!)", "{0, 1, 5, 6, 11}"]
        ],
        result: "`dp[11]` is `true` → returns `true` immediately!"
      },
      edgeCases: [
        "Single element `[1]` → `total = 1` (odd) → returns `false`.",
        "Single huge element `[1, 2, 5]` → `total = 8, target = 4`, `5 > target` → immediately returns `false`.",
        "Even total but impossible split `[2, 2, 3, 5]` → `total = 12, target = 6` → `{0, 2, 4, 5, 7...}`, returns `false`."
      ],
      commonMistake:
        "Looping `s` **forwards** (`for (int s = num; s <= target; s++)`) in the 1D 0/1 knapsack! Forward iteration lets a single element be reused multiple times (e.g. turning `[2, 4]` into `[2, 2, 2]` to fake sum `6`). Always loop **backwards** for 0/1 knapsack!"
    },

    /* ========================= QUESTION 395 ========================= */
    {
      number: 395,
      title: "Unique Paths",
      difficulty: "Medium",
      statement:
        "A robot is located at the top-left corner `(0, 0)` of an `m x n` grid. At each step, the robot can only move either **down** or **right**. Return the number of possible unique paths to reach the bottom-right corner `(m - 1, n - 1)`.",
      example: "Input:  m = 3, n = 7\nOutput: 28\n\nExplanation: There are 28 unique paths from (0, 0) to (2, 6) moving only right or down.",
      constraints: [
        "`1 <= m, n <= 100`",
        "The answer is guaranteed to be less than or equal to `2 * 10^9`."
      ],
      howToThink: [
        "**Think backwards from cell `(r, c)`:** Because the robot only moves right or down, you can only enter `(r, c)` from **above** `(r - 1, c)` or from the **left** `(r, c - 1)`.",
        "**State:** `dp[r][c]` = number of unique paths from `(0, 0)` to `(r, c)`.",
        "**Base cases:** Every cell in the **first row** and **first column** has exactly `1` path (keep going right, or keep going down).",
        "**Transition:** `dp[r][c] = dp[r - 1][c] + dp[r][c - 1]`.",
        "**Space optimization:** While computing row `r` left-to-right, `dp[c]` *still* holds the value from the cell above (`dp[r - 1][c]`), and `dp[c - 1]` already holds the cell to the left (`dp[r][c - 1]`)! So one single 1D row of length `n` suffices: `dp[c] += dp[c - 1]`."
      ],
      bruteForce: {
        approach:
          "Recursively count paths from `(r, c)` by summing `paths(r + 1, c) + paths(r, c + 1)` until hitting the destination.",
        time: "O(2^(m + n))",
        space: "O(m + n) recursion stack",
        code: `class Solution {
    public int uniquePaths(int m, int n) {
        return dfs(0, 0, m, n);
    }

    private int dfs(int r, int c, int m, int n) {
        if (r == m - 1 && c == n - 1) return 1;
        if (r >= m || c >= n) return 0;
        return dfs(r + 1, c, m, n) + dfs(r, c + 1, m, n);
    }
}`
      },
      optimal: {
        approach:
          "Use space-optimized 2D DP with a single array `dp` of size `n` (initialized to all `1`s for row 0). For each remaining row `r = 1..m-1`, update `dp[c] += dp[c - 1]` from `c = 1` to `n - 1`.",
        time: "O(m · n)",
        space: "O(n)",
        code: `import java.util.Arrays;

class Solution {
    public int uniquePaths(int m, int n) {
        int[] dp = new int[n];
        Arrays.fill(dp, 1); // row 0: only 1 way to go right

        for (int r = 1; r < m; r++) {
            for (int c = 1; c < n; c++) {
                dp[c] += dp[c - 1]; // above + left
            }
        }
        return dp[n - 1];
    }
}`
      },
      whyThisPattern: {
        removes:
          "Storing the counts for each row removes exponential path recomputation whenever right-then-down and down-then-right routes merge at the same cell.",
        alternatives: [
          "**Full 2D grid `dp[m][n]`:** Same `O(m · n)` time, `O(m · n)` space — very easy to adapt if obstacles (*Unique Paths II*) or cell costs (*Minimum Path Sum*) are added.",
          "**Combinatorics `C(m + n - 2, min(m, n) - 1)`:** Runs in `O(min(m, n))` time and `O(1)` space! Use `long` during multiplication/division to prevent overflow."
        ],
        honestNote:
          "Mentioning the **combinatorics formula** (`(m + n - 2)` total steps, choose `m - 1` downs) is a great bonus insight, though DP is easier to extend when an interviewer immediately adds obstacles as a follow-up."
      },
      dryRun: {
        setup: "Trace on `m = 3, n = 4`. Initial `dp` (row 0) = `[1, 1, 1, 1]`.",
        columns: ["Row r", "dp[0]", "dp[1]", "dp[2]", "dp[3]"],
        rows: [
          ["r = 0 (init)", "1", "1", "1", "1"],
          ["r = 1", "1", "1+1 = 2", "1+2 = 3", "1+3 = 4"],
          ["r = 2", "1", "2+1 = 3", "3+3 = 6", "4+6 = 10"]
        ],
        result: "Returns `dp[3] = 10`."
      },
      edgeCases: [
        "`1 x 1` grid → loop doesn't run, returns `1`.",
        "Single row `1 x 7` or single column `7 x 1` → only one straight path, returns `1`.",
        "Swap optimization: if `m < n`, you could make the 1D array length `Math.min(m, n)` for `O(min(m, n))` space."
      ],
      commonMistake:
        "Starting the inner column loop at `c = 0` and accessing `dp[c - 1]` (index `-1`), or accidentally setting `dp[0] = 0` instead of `1`."
    },

    /* ========================= QUESTION 396 ========================= */
    {
      number: 396,
      title: "Longest Common Subsequence",
      difficulty: "Medium",
      statement:
        "Given two strings `text1` and `text2`, return the length of their **longest common subsequence**. A subsequence deletes zero or more characters without changing the relative order of the remaining characters. If there is no common subsequence, return `0`.",
      example: "Input:  text1 = \"abcde\", text2 = \"ace\"\nOutput: 3\n\nExplanation: The longest common subsequence is \"ace\", which has length 3.",
      constraints: [
        "`1 <= text1.length, text2.length <= 1000`",
        "`text1` and `text2` consist of lowercase English letters."
      ],
      howToThink: [
        "**Classic 2-string prefix DP:** Define `dp[i][j]` = LCS length between the first `i` chars of `text1` and the first `j` chars of `text2`.",
        "**Base case:** If either prefix is empty (`i == 0` or `j == 0`), `dp[i][j] = 0` (Java initializes `new int[m + 1][n + 1]` to all `0`s automatically!).",
        "**Compare the last characters `c1 = text1[i - 1]` and `c2 = text2[j - 1]`:**\n  - If **`c1 == c2`**: both match! Extend the diagonal: `dp[i][j] = dp[i - 1][j - 1] + 1`.\n  - If **`c1 != c2`**: they can't both end the LCS, so skip one character from either string and take the max: `dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1])`.",
        "**Notice space optimization:** Row `i` only depends on row `i - 1` (and `dp[i][j - 1]` in the current row), so you can shrink space from `O(m · n)` to `O(min(m, n))`."
      ],
      bruteForce: {
        approach:
          "Recursively compare `text1[i]` and `text2[j]`: if equal, return `1 + lcs(i + 1, j + 1)`; otherwise return `Math.max(lcs(i + 1, j), lcs(i, j + 1))`.",
        time: "O(2^(m + n))",
        space: "O(m + n) recursion stack",
        code: `class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        return dfs(text1, text2, 0, 0);
    }

    private int dfs(String a, String b, int i, int j) {
        if (i == a.length() || j == b.length()) return 0;
        if (a.charAt(i) == b.charAt(j)) {
            return 1 + dfs(a, b, i + 1, j + 1);
        }
        return Math.max(dfs(a, b, i + 1, j), dfs(a, b, i, j + 1));
    }
}`
      },
      optimal: {
        approach:
          "Space-optimized 2D DP: swap so `text2` is the shorter string, allocate a 1D array `dp[n + 1]`, and save the diagonal value (`prevDiag = dp[i - 1][j - 1]`) in a temporary variable before overwriting `dp[j]`.",
        time: "O(m · n)",
        space: "O(min(m, n))",
        code: `class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        if (text1.length() < text2.length()) {
            String temp = text1;
            text1 = text2;
            text2 = temp;
        }
        int m = text1.length(), n = text2.length();
        int[] dp = new int[n + 1];

        for (int i = 1; i <= m; i++) {
            int prevDiag = 0; // dp[i - 1][j - 1]
            char c1 = text1.charAt(i - 1);
            for (int j = 1; j <= n; j++) {
                int temp = dp[j]; // save dp[i - 1][j] for next column's diagonal
                if (c1 == text2.charAt(j - 1)) {
                    dp[j] = prevDiag + 1;
                } else {
                    dp[j] = Math.max(dp[j], dp[j - 1]);
                }
                prevDiag = temp;
            }
        }
        return dp[n];
    }
}`
      },
      whyThisPattern: {
        removes:
          "Tabulating prefix pairs `(i, j)` guarantees each pair of suffixes/prefixes is evaluated only once, eliminating exponential branching on mismatched characters.",
        alternatives: [
          "**Full 2D array `int[m + 1][n + 1]`:** Often preferred in interviews first because it is super easy to read, debug, and trace backwards to reconstruct the actual LCS string!",
          "**Top-down memoization:** Also `O(m · n)` time and space."
        ],
        honestNote:
          "In a live interview, write the **full 2D table** first so your code is unmistakable and bug-free, then verbally note (or refactor) the 1D `prevDiag` space optimization."
      },
      dryRun: {
        setup: "Trace 2D table on `text1 = \"abcde\"`, `text2 = \"ace\"`.",
        columns: ["i (char)", "j=0 (\"\")", "j=1 (a)", "j=2 (ac)", "j=3 (ace)"],
        rows: [
          ["0 (\"\")", "0", "0", "0", "0"],
          ["1 ('a')", "0", "1*", "1", "1"],
          ["2 ('b')", "0", "1", "1", "1"],
          ["3 ('c')", "0", "1", "2*", "2"],
          ["4 ('d')", "0", "1", "2", "2"],
          ["5 ('e')", "0", "1", "2", "3*"]
        ],
        result: "Asterisks (`*`) mark character matches (`diag + 1`). Returns `dp[5][3] = 3`."
      },
      edgeCases: [
        "Identical strings `\"abc\"` and `\"abc\"` → returns `3`.",
        "No shared characters `\"abc\"` and `\"def\"` → returns `0`.",
        "Repeated characters `\"aaa\"` and `\"aa\"` → diagonal shift ensures each character is matched only once, returns `2`."
      ],
      commonMistake:
        "In the 1D optimized version, updating `dp[j]` on a match using `dp[j - 1] + 1` instead of `prevDiag + 1` — that lets the same character in `text1` match multiple copies in `text2`!"
    },

    /* ========================= QUESTION 397 ========================= */
    {
      number: 397,
      title: "Edit Distance",
      difficulty: "Medium",
      statement:
        "Given two strings `word1` and `word2`, return the **minimum number of operations** required to convert `word1` to `word2`. Allowed operations on a character: **insert**, **delete**, or **replace**.",
      example: "Input:  word1 = \"horse\", word2 = \"ros\"\nOutput: 3\n\nExplanation:\nhorse -> rorse (replace 'h' with 'r')\nrorse -> rose  (delete 'r')\nrose  -> ros   (delete 'e')",
      constraints: [
        "`0 <= word1.length, word2.length <= 500`",
        "`word1` and `word2` consist of lowercase English letters."
      ],
      howToThink: [
        "**Classic 2-string DP:** Define `dp[i][j]` = minimum edits to convert prefix `word1[0..i-1]` into prefix `word2[0..j-1]`.",
        "**Base cases:**\n  - `dp[i][0] = i` (delete all `i` characters from `word1`).\n  - `dp[0][j] = j` (insert all `j` characters into `word1`).",
        "**Transition comparing `c1 = word1[i - 1]` and `c2 = word2[j - 1]`:**\n  - If **`c1 == c2`**: zero cost! Copy diagonal: `dp[i][j] = dp[i - 1][j - 1]`.\n  - If **`c1 != c2`**: pay `1` edit + minimum of the 3 choices:\n    - **Insert** `c2`: `dp[i][j - 1]`\n    - **Delete** `c1`: `dp[i - 1][j]`\n    - **Replace** `c1` with `c2`: `dp[i - 1][j - 1]`"
      ],
      bruteForce: {
        approach:
          "Recursively compare `word1[i]` and `word2[j]`; on mismatch, try all 3 operations (insert, delete, replace) and take `1 + min`.",
        time: "O(3^(m + n))",
        space: "O(m + n) recursion stack",
        code: `class Solution {
    public int minDistance(String word1, String word2) {
        return dfs(word1, word2, word1.length(), word2.length());
    }

    private int dfs(String a, String b, int i, int j) {
        if (i == 0) return j;
        if (j == 0) return i;
        if (a.charAt(i - 1) == b.charAt(j - 1)) {
            return dfs(a, b, i - 1, j - 1);
        }
        int insert = dfs(a, b, i, j - 1);
        int delete = dfs(a, b, i - 1, j);
        int replace = dfs(a, b, i - 1, j - 1);
        return 1 + Math.min(insert, Math.min(delete, replace));
    }
}`
      },
      optimal: {
        approach:
          "Fill the bottom-up 2D table `dp[m + 1][n + 1]` (or compress to 1D row `dp[n + 1]` with `prevDiag`). Seed row 0 (`0..n`) and col 0 (`0..m`). On matching chars copy diagonal; on mismatch take `1 + min(insert, delete, replace)`.",
        time: "O(m · n)",
        space: "O(m · n) (can be compressed to O(min(m, n)))",
        code: `class Solution {
    public int minDistance(String word1, String word2) {
        int m = word1.length(), n = word2.length();
        int[][] dp = new int[m + 1][n + 1];

        for (int i = 0; i <= m; i++) dp[i][0] = i; // delete all
        for (int j = 0; j <= n; j++) dp[0][j] = j; // insert all

        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (word1.charAt(i - 1) == word2.charAt(j - 1)) {
                    dp[i][j] = dp[i - 1][j - 1];
                } else {
                    int insert = dp[i][j - 1];
                    int delete = dp[i - 1][j];
                    int replace = dp[i - 1][j - 1];
                    dp[i][j] = 1 + Math.min(insert, Math.min(delete, replace));
                }
            }
        }
        return dp[m][n];
    }
}`
      },
      whyThisPattern: {
        removes:
          "Levenshtein DP collapses the `O(3^(m + n))` decision tree into a clean `(m + 1) × (n + 1)` grid where every edit sequence reaching prefix pair `(i, j)` reuses the single best cost stored there.",
        alternatives: [
          "**1D space-optimized DP (`O(min(m, n))` space):** Same idea as LCS using `prevDiag` and initializing `dp[j] = j` initially and `dp[0] = i` at the start of each row."
        ],
        honestNote:
          "Edit distance is one of the most famous DP problems in computer science (Levenshtein distance). Writing the clean 2D table with explicit variable names (`insert`, `delete`, `replace`) makes it effortless to verify on the spot."
      },
      dryRun: {
        setup: "Trace on `word1 = \"horse\"`, `word2 = \"ros\"`.",
        columns: ["i (char)", "j=0 (\"\")", "j=1 (r)", "j=2 (ro)", "j=3 (ros)"],
        rows: [
          ["0 (\"\")", "0", "1", "2", "3"],
          ["1 ('h')", "1", "1", "2", "3"],
          ["2 ('o')", "2", "2", "1*", "2"],
          ["3 ('r')", "3", "2*", "2", "2"],
          ["4 ('s')", "4", "3", "3", "2*"],
          ["5 ('e')", "5", "4", "4", "3"]
        ],
        result: "Returns `dp[5][3] = 3` (`*` indicates zero-cost character match)."
      },
      edgeCases: [
        "One empty string `\"\"` and `\"abc\"` → returns `3` (insert all 3).",
        "Both empty strings `\"\"` and `\"\"` → returns `0`.",
        "Identical strings `\"java\"` and `\"java\"` → diagonal stays `0`, returns `0`."
      ],
      commonMistake:
        "Forgetting to initialize `dp[i][0] = i` and `dp[0][j] = j` (leaving row 0 and col 0 as `0`s like in LCS). Leaving them `0` makes insertions/deletions at the start appear free!"
    },

    /* ========================= QUESTION 398 ========================= */
    {
      number: 398,
      title: "Target Sum",
      difficulty: "Medium",
      statement:
        "You are given an integer array `nums` and an integer `target`. You must place either `'+'` or `'-'` in front of **every** integer in `nums` and concatenate them into an expression. Return the number of different expressions that evaluate to `target`.",
      example: "Input:  nums = [1, 1, 1, 1, 1], target = 3\nOutput: 5\n\nExplanation: There are 5 ways to assign + and - to reach 3 (choose any one of the five 1s to be negative).",
      constraints: [
        "`1 <= nums.length <= 20`",
        "`0 <= nums[i] <= 1000`",
        "`0 <= sum(nums[i]) <= 1000`",
        "`-1000 <= target <= 1000`"
      ],
      howToThink: [
        "**Convert signs into a 0/1 Subset Sum!** Partition `nums` into two subsets: `P` (elements with `'+'`) and `N` (elements with `'-'`).\n  - `sum(P) + sum(N) = totalSum`\n  - `sum(P) - sum(N) = target`\n  - Add both equations: `2 * sum(P) = totalSum + target` → **`subsetTarget = (totalSum + target) / 2`**.",
        "**Early impossibility checks:**\n  - If `Math.abs(target) > totalSum`, impossible → return `0`.\n  - If `(totalSum + target)` is **odd**, `subsetTarget` isn't an integer → return `0`.",
        "**Now it's pure 0/1 Knapsack counting!** `dp[s]` = number of subsets summing to `s`. Base case `dp[0] = 1`.",
        "**Iterate `s` BACKWARDS** from `subsetTarget` down to `num`: `dp[s] += dp[s - num]`."
      ],
      bruteForce: {
        approach:
          "Recursively try assigning `+nums[i]` and `-nums[i]` at every index `i` and count how many paths end with `currSum == target`.",
        time: "O(2^n)",
        space: "O(n) recursion stack",
        code: `class Solution {
    public int findTargetSumWays(int[] nums, int target) {
        return dfs(nums, 0, 0, target);
    }

    private int dfs(int[] nums, int i, int sum, int target) {
        if (i == nums.length) {
            return sum == target ? 1 : 0;
        }
        return dfs(nums, i + 1, sum + nums[i], target)
             + dfs(nums, i + 1, sum - nums[i], target);
    }
}`
      },
      optimal: {
        approach:
          "Reduce to counting subsets that sum to `subsetTarget = (total + target) / 2` using 1D 0/1 knapsack DP iterating backwards.",
        time: "O(n · subsetTarget)",
        space: "O(subsetTarget)",
        code: `class Solution {
    public int findTargetSumWays(int[] nums, int target) {
        int total = 0;
        for (int num : nums) total += num;

        if (Math.abs(target) > total || (total + target) % 2 != 0) {
            return 0;
        }

        int subsetTarget = (total + target) / 2;
        int[] dp = new int[subsetTarget + 1];
        dp[0] = 1;

        for (int num : nums) {
            for (int s = subsetTarget; s >= num; s--) {
                dp[s] += dp[s - num];
            }
        }
        return dp[subsetTarget];
    }
}`
      },
      whyThisPattern: {
        removes:
          "The algebra trick eliminates negative sums completely and transforms a `O(2^n)` sign-assignment search into the exact 1D 0/1 knapsack template you already know from *Partition Equal Subset Sum*.",
        alternatives: [
          "**`HashMap<Integer, Integer>` DP (`sum -> ways`):** Update the map layer by layer for each `num` (`+num` and `-num`). Slightly slower due to hashing, but intuitive without the algebra derivation.",
          "**Top-down memoization with offset (`sum + total`):** Uses `memo[i][sum + total]` — `O(n · total)` time and space."
        ],
        honestNote:
          "Watch how cleanly the backward loop handles **zeros** (`nums[i] == 0`): when `num == 0`, `dp[s] += dp[s - 0]` **doubles** `dp[s]`, which is 100% right because `+0` and `-0` are two distinct sign assignments!"
      },
      dryRun: {
        setup: "Trace on `nums = [1, 1, 1, 1, 1], target = 3`. `total = 5`, `subsetTarget = (5 + 3) / 2 = 4`. Init `dp = [1, 0, 0, 0, 0]`.",
        columns: ["After num", "dp[0]", "dp[1]", "dp[2]", "dp[3]", "dp[4]"],
        rows: [
          ["init", "1", "0", "0", "0", "0"],
          ["1st 1", "1", "1", "0", "0", "0"],
          ["2nd 1", "1", "2", "1", "0", "0"],
          ["3rd 1", "1", "3", "3", "1", "0"],
          ["4th 1", "1", "4", "6", "4", "1"],
          ["5th 1", "1", "5", "10", "10", "5"]
        ],
        result: "Returns `dp[4] = 5`."
      },
      edgeCases: [
        "Zeros in input: `nums = [0, 0, 0], target = 0` → `subsetTarget = 0`, `dp[0]` doubles 3 times: `1 -> 2 -> 4 -> 8` (returns `8`).",
        "Negative target: `nums = [1], target = -1` → `subsetTarget = 0`, `dp = [1]` → returns `1`.",
        "Target out of bounds: `nums = [1, 2], target = 10` → `Math.abs(10) > 3` returns `0`."
      ],
      commonMistake:
        "Skipping the `Math.abs(target) > total` check when `target` is negative (e.g. `total = 3, target = -5`), which produces a **negative** `subsetTarget = -1` and throws `NegativeArraySizeException`!"
    },

    /* ========================= QUESTION 399 ========================= */
    {
      number: 399,
      title: "Distinct Subsequences",
      difficulty: "Hard",
      statement:
        "Given two strings `s` and `t`, return the **number of distinct subsequences** of `s` that equal `t`. (Subsequences are chosen by deleting zero or more characters from `s` without reordering.)",
      example: "Input:  s = \"rabbbit\", t = \"rabbit\"\nOutput: 3\n\nExplanation: You can delete any 1 of the 3 'b's in \"rabbbit\" to form \"rabbit\".",
      constraints: [
        "`1 <= s.length, t.length <= 1000`",
        "`s` and `t` consist of English letters.",
        "The test cases are generated so that the final answer fits in a 32-bit signed integer."
      ],
      howToThink: [
        "**Define the 2D counting state:** `dp[i][j]` = number of ways the first `i` chars of `s` contain the first `j` chars of `t` as a subsequence.",
        "**Base cases:**\n  - `dp[i][0] = 1` for all `i >= 0` (the empty string `t` appears once in every prefix of `s`: delete everything).\n  - `dp[0][j] = 0` for all `j >= 1` (non-empty `t` cannot appear in empty `s`).",
        "**Transition comparing `s[i - 1]` and `t[j - 1]`:**\n  - You can **always skip** `s[i - 1]`: that contributes `dp[i - 1][j]` ways.\n  - If **`s[i - 1] == t[j - 1]`**, you can **also match** them: add `dp[i - 1][j - 1]` ways!\n  - Formula:\n    - If match: `dp[i][j] = dp[i - 1][j - 1] + dp[i - 1][j]`\n    - If mismatch: `dp[i][j] = dp[i - 1][j]`",
        "**Space optimization:** Compress to a 1D array `dp[n + 1]` with `dp[0] = 1` and iterate `j` **BACKWARDS** from `n` down to `1` so `dp[j - 1]` still holds row `i - 1`'s value!"
      ],
      bruteForce: {
        approach:
          "Recursively match `s[i]` with `t[j]`: always try skipping `s[i]`, and if equal also try advancing both indices.",
        time: "O(2^m)",
        space: "O(m) recursion stack",
        code: `class Solution {
    public int numDistinct(String s, String t) {
        return dfs(s, t, 0, 0);
    }

    private int dfs(String s, String t, int i, int j) {
        if (j == t.length()) return 1;
        if (i == s.length()) return 0;
        int ways = dfs(s, t, i + 1, j); // skip s[i]
        if (s.charAt(i) == t.charAt(j)) {
            ways += dfs(s, t, i + 1, j + 1); // use s[i] to match t[j]
        }
        return ways;
    }
}`
      },
      optimal: {
        approach:
          "1D space-optimized DP: early-return `0` if `s.length() < t.length()`. Use `long[] dp` (to prevent intermediate overflow on unreachable states!) of size `t.length() + 1`, initialized with `dp[0] = 1`. For each char `c` in `s`, iterate `j` **backwards** from `t.length()` down to `1`; if `c == t.charAt(j - 1)`, add `dp[j - 1]` to `dp[j]`.",
        time: "O(m · n)",
        space: "O(n)",
        code: `class Solution {
    public int numDistinct(String s, String t) {
        int m = s.length(), n = t.length();
        if (m < n) return 0;

        long[] dp = new long[n + 1];
        dp[0] = 1; // empty t matches any prefix of s in 1 way

        for (int i = 0; i < m; i++) {
            char c = s.charAt(i);
            // Iterate backwards so dp[j - 1] is still from previous row
            for (int j = Math.min(n, i + 1); j >= 1; j--) {
                if (c == t.charAt(j - 1)) {
                    dp[j] += dp[j - 1];
                }
            }
        }
        return (int) dp[n];
    }
}`
      },
      whyThisPattern: {
        removes:
          "Memoizing `(i, j)` counts turns an exponential `O(2^m)` subsequence search into a tight `O(m · n)` pass with only `O(n)` memory.",
        alternatives: [
          "**Full 2D array `long[m + 1][n + 1]`:** Great for explaining the transition cleanly first; note you must set `dp[i][0] = 1` for every `i`."
        ],
        honestNote:
          "Notice the subtle use of `long[] dp`! Even when the final answer `dp[n]` fits in a 32-bit `int`, intermediate prefix cells `dp[j]` can exceed `2^31 - 1` on inputs with many repeated characters (actually wrapping safely in modular arithmetic when unused, or cleanly never overflowing with `long`). Using `long` is safer and cleaner."
      },
      dryRun: {
        setup: "Trace 1D backwards loop on `s = \"rabbbit\"`, `t = \"rabbit\"` (len 6). Init: `dp = [1, 0, 0, 0, 0, 0, 0]`.",
        columns: ["s[i]", "dp[0](\"\")", "dp[1](r)", "dp[2](ra)", "dp[3](rab)", "dp[4](rabb)", "dp[5](rabbi)", "dp[6](rabbit)"],
        rows: [
          ["init", "1", "0", "0", "0", "0", "0", "0"],
          ["'r'", "1", "1", "0", "0", "0", "0", "0"],
          ["'a'", "1", "1", "1", "0", "0", "0", "0"],
          ["'b'", "1", "1", "1", "1", "0", "0", "0"],
          ["'b'", "1", "1", "1", "2", "1", "0", "0"],
          ["'b'", "1", "1", "1", "3", "3", "0", "0"],
          ["'i'", "1", "1", "1", "3", "3", "3", "0"],
          ["'t'", "1", "1", "1", "3", "3", "3", "3"]
        ],
        result: "Returns `(int) dp[6] = 3`."
      },
      edgeCases: [
        "`s` shorter than `t` → early return `0`.",
        "Exact match `s = \"abc\", t = \"abc\"` → returns `1`.",
        "All repeated `s = \"aaaa\", t = \"aa\"` → `C(4, 2) = 6`."
      ],
      commonMistake:
        "Looping `j` **forwards** in the 1D optimized version — on a character like `'b'` in `t = \"rabb...\"`, `dp[3]` would update first and immediately feed into `dp[4]` in the **same** row, letting one `'b'` from `s` match two `'b'`s in `t`!"
    },

    /* ========================= QUESTION 400 ========================= */
    {
      number: 400,
      title: "Regular Expression Matching",
      difficulty: "Hard",
      statement:
        "Implement regular expression matching supporting **`.`** and **`*`** across the **entire** input string `s`:\n- **`.`** matches any single character.\n- **`*`** matches **zero or more** of the **preceding** element.",
      example: "Input:  s = \"aab\", p = \"c*a*b\"\nOutput: true\n\nExplanation: 'c*' matches 0 'c's, 'a*' matches 2 'a's, and 'b' matches 'b'.",
      constraints: [
        "`1 <= s.length <= 20`",
        "`1 <= p.length <= 20`",
        "`s` contains only lowercase English letters.",
        "`p` contains lowercase English letters, `'.'`, and `'*'`. Every `'*'` is guaranteed to have a valid preceding character."
      ],
      howToThink: [
        "**Understand `x*` as a single unit:** Whenever `p[j - 1] == '*'`, it modifies the character right before it (`prev = p[j - 2]`). You have exactly two choices:\n  - **Use `x*` zero times (skip both chars):** look left 2 columns → `dp[i][j - 2]`.\n  - **Use `x*` one or more times (only if `s[i - 1]` matches `prev`):** consume one char from `s` and stay on `x*` → `dp[i - 1][j]`.",
        "**State:** `dp[i][j]` = `true` if prefix `s[0..i-1]` matches prefix `p[0..j-1]`.",
        "**Base cases:**\n  - `dp[0][0] = true` (empty string matches empty pattern).\n  - First row `dp[0][j]`: empty string can still match patterns like `\"a*\"`, `\"a*b*\"`! So whenever `p[j - 1] == '*'`, `dp[0][j] = dp[0][j - 2]`.",
        "**Normal character or `'.'`:** Matches if `s[i - 1]` matches `p[j - 1]` AND the remaining prefixes match: `dp[i][j] = dp[i - 1][j - 1]`."
      ],
      bruteForce: {
        approach:
          "Recursively match `s[i..]` against `p[j..]`. Check if `p[j + 1] == '*'`: branch on skipping the pair (`j + 2`) or consuming one matching character (`i + 1, j`). Without caching, patterns like `\"a*a*a*a*b\"` explode exponentially.",
        time: "O(2^(m + n))",
        space: "O(m + n) recursion stack",
        code: `class Solution {
    public boolean isMatch(String s, String p) {
        return dfs(s, p, 0, 0);
    }

    private boolean dfs(String s, String p, int i, int j) {
        if (j == p.length()) return i == s.length();

        boolean firstMatch = i < s.length()
            && (s.charAt(i) == p.charAt(j) || p.charAt(j) == '.');

        if (j + 1 < p.length() && p.charAt(j + 1) == '*') {
            return dfs(s, p, i, j + 2)
                || (firstMatch && dfs(s, p, i + 1, j));
        }
        return firstMatch && dfs(s, p, i + 1, j + 1);
    }
}`
      },
      optimal: {
        approach:
          "Bottom-up 2D boolean DP table `dp[m + 1][n + 1]`. Seed `dp[0][0] = true` and handle empty-string `x*` patterns in row 0. Fill each cell by checking whether `p[j - 1]` is `'*'` (zero occurrences OR one-plus occurrences) or a normal/dot character.",
        time: "O(m · n)",
        space: "O(m · n)",
        code: `class Solution {
    public boolean isMatch(String s, String p) {
        int m = s.length(), n = p.length();
        boolean[][] dp = new boolean[m + 1][n + 1];
        dp[0][0] = true;

        // Patterns like a*, a*b*, .* can match an empty string
        for (int j = 2; j <= n; j++) {
            if (p.charAt(j - 1) == '*') {
                dp[0][j] = dp[0][j - 2];
            }
        }

        for (int i = 1; i <= m; i++) {
            char sc = s.charAt(i - 1);
            for (int j = 1; j <= n; j++) {
                char pc = p.charAt(j - 1);

                if (pc == '*') {
                    char prev = p.charAt(j - 2);
                    // Option 1: use prev* zero times
                    dp[i][j] = dp[i][j - 2];
                    // Option 2: if sc matches prev, consume sc and stay at j
                    if (prev == '.' || prev == sc) {
                        dp[i][j] = dp[i][j] || dp[i - 1][j];
                    }
                } else if (pc == '.' || pc == sc) {
                    dp[i][j] = dp[i - 1][j - 1];
                }
            }
        }
        return dp[m][n];
    }
}`
      },
      whyThisPattern: {
        removes:
          "DP caches every `(i, j)` prefix match result once, preventing catastrophic backtracking on adversarial regexes with stacked `*` quantifiers like `\"a*a*a*a*a*c\"`.",
        alternatives: [
          "**Top-down memoization (`Boolean[m + 1][n + 1]`):** Equally `O(m · n)` and skips unreachable `(i, j)` states — very clean to write under interview time pressure.",
          "**Note on *Wildcard Matching* (`?` and `*`):** In wildcard matching, `*` stands alone and matches any sequence. Here in regex matching, `*` ONLY repeats the **preceding** character!"
        ],
        honestNote:
          "Keep row 0 (`dp[0][j] = dp[0][j - 2]` when `p[j - 1] == '*'`) crystal clear in your mind — interviewers specifically test whether you remember that an empty string can still match `\"c*a*\"`."
      },
      dryRun: {
        setup: "Trace on `s = \"aab\"`, `p = \"c*a*b\"`. `T` = true, `F` = false.",
        columns: ["i \\ j", "0 \"\"", "1 c", "2 c*", "3 a", "4 a*", "5 b"],
        rows: [
          ["0 \"\"", "T", "F", "T", "F", "T", "F"],
          ["1 'a'", "F", "F", "F", "T", "T", "F"],
          ["2 'a'", "F", "F", "F", "F", "T", "F"],
          ["3 'b'", "F", "F", "F", "F", "F", "T"]
        ],
        result: "Returns `dp[3][5] = true`."
      },
      edgeCases: [
        "Dot-star `s = \"anything\", p = \".*\"` → `prev == '.'` matches every character, returns `true`.",
        "Pattern matching empty string `s = \"\", p = \"a*b*c*\"` → row 0 handles it and returns `true`.",
        "Partial match is NOT enough: `s = \"aa\", p = \"a\"` → returns `false`.",
        "Zero occurrences used: `s = \"ab\", p = \"c*a*b\"` → returns `true`."
      ],
      commonMistake:
        "Confusing regex `*` with wildcard `*` (treating `*` as matching any character sequence independently instead of repeating `p[j - 2]`), or forgetting to populate row 0 so patterns starting with `\"c*\"` fail on `s = \"ab\"`."
    }
  ]
};

