/* ==========================================================================
   Chapter 15: Greedy (Questions 331–346)
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[15] = {
  intro: {
    whatItIs: [
      "A **Greedy** algorithm builds an answer one step at a time by always picking the option that looks **best right now** (the **locally optimal** choice) — and **never backtracking** or undoing a decision.",
      "The catch is that looking good locally is only safe when it cannot trap you later. To trust a greedy rule, you mentally test an **exchange argument**: **\"Suppose an optimal solution made a different choice here. Could I swap its choice for my greedy choice without making the answer worse?\"** If the answer is yes, the greedy move is globally safe.",
      "**When Greedy FAILS (so you know to reach for Dynamic Programming instead):** Classic **Coin Change** with coins `[1, 3, 4]` and target `6`. Greedy grabs the biggest coin (`4`), leaving `2` → `4 + 1 + 1` (3 coins). The true best is `3 + 3` (2 coins)! Whenever a locally bigger/cheaper choice can leave an awkward remainder or break future compatibility (like 0/1 Knapsack, non-canonical coins, or House Robber), Greedy is wrong and you need DP."
    ],
    clues: [
      "The problem asks to **maximize count**, **minimize cost**, **find if reachable**, or **partition** into valid pieces using a single clear priority rule.",
      "**Sorting** the input by one number (size, units, end time, cost difference) immediately reveals an obvious \"take the best available first\" order.",
      "You only need a **few running variables** (like `farthest`, `currTank`, `balance`, or `minOpen`/`maxOpen`) instead of a 2D table of subproblems.",
      "There is a **monotone or one-way trade-off**: bigger cookies are strictly more flexible, higher-unit boxes strictly beat lower-unit boxes, or earlier resets strictly fail if a later start exists.",
      "A **small counterexample test** (try 3–4 tricky values by hand!) fails to break your local rule — if you **can** break it with a tiny counterexample, switch to DP or backtracking immediately."
    ],
    templateSummary:
      "Greedy problems usually fall into three reusable shapes: (1) **Sort + Scan/Two Pointers** to match or pack the best items first, (2) **Single-Pass Invariant** tracking a running reach/balance and resetting when it breaks, or (3) **Greedy + Heap** (`PriorityQueue`) when new options unlock dynamically as you go.",
    javaTemplate: `import java.util.*;

class GreedyTemplates {
    // Pattern A: Sort + greedy match/pack
    public int sortAndMatch(int[] needs, int[] supply) {
        Arrays.sort(needs);
        Arrays.sort(supply);
        int i = 0; // pointer in needs
        for (int j = 0; j < supply.length && i < needs.length; j++) {
            if (supply[j] >= needs[i]) {
                i++; // satisfy smallest unmet need with smallest usable item
            }
        }
        return i;
    }

    // Pattern B: Single-pass running reach / horizon
    public boolean canReachEnd(int[] nums) {
        int farthest = 0;
        for (int i = 0; i < nums.length; i++) {
            if (i > farthest) return false; // stranded before reaching i
            farthest = Math.max(farthest, i + nums[i]);
        }
        return true;
    }

    // Pattern C: Greedy + dynamic unlock with PriorityQueue (Ch 14)
    public int pickBestUnlocked(int[][] items, int k, int budget) {
        Arrays.sort(items, (a, b) -> Integer.compare(a[0], b[0])); // by unlock cost
        PriorityQueue<Integer> bestValue = new PriorityQueue<>(Collections.reverseOrder());
        int idx = 0;
        for (int step = 0; step < k; step++) {
            while (idx < items.length && items[idx][0] <= budget) {
                bestValue.offer(items[idx][1]);
                idx++;
            }
            if (bestValue.isEmpty()) break;
            budget += bestValue.poll();
        }
        return budget;
    }
}`,
    templateNotes: [
      "Always spend 60 seconds trying to **break** your greedy rule on a sneaky small input before coding — one counterexample saves an entire interview.",
      "Always compare with `Integer.compare(a, b)` inside sort/heap lambdas instead of `a - b` to prevent silent integer overflow on extreme values.",
      "If you catch yourself thinking **\"maybe skipping this good choice unlocks something better later,\"** test whether an exchange argument still holds; if not, it is probably DP."
    ]
  },

  questions: [
    /* ========================= QUESTION 331 ========================= */
    {
      number: 331,
      title: "Assign Cookies",
      difficulty: "Easy",
      statement:
        "You are giving cookies to children. Each child `i` has a greed factor `g[i]` (the **minimum** cookie size that makes them content), and each cookie `j` has a size `s[j]`. You can give **at most one** cookie to each child, and child `i` is content if `s[j] >= g[i]`. Return the **maximum number of content children**.",
      example:
        "Input:  g = [1, 2, 3], s = [1, 1]\nOutput: 1\n\nExplanation: Three children need sizes 1, 2, and 3, but you only have two cookies of size 1. At most 1 child can be satisfied.",
      constraints: [
        "`1 <= g.length <= 3 * 10^4`",
        "`0 <= s.length <= 3 * 10^4`",
        "`1 <= g[i], s[j] <= 2^31 - 1`"
      ],
      howToThink: [
        "**Spot the waste risk:** Giving a huge cookie to an easy-to-please child wastes extra size that only a greedier child could use.",
        "**Flip the perspective to the easiest child:** Focus on the least greedy child first. They only need the **smallest cookie that fits them** (`s[j] >= g[i]`).",
        "**Check the exchange argument:** If an optimal assignment gave a bigger cookie to the easiest child and a smaller (still valid) cookie to someone else, swapping them keeps both happy. If no cookie is big enough for the easiest child, no cookie can satisfy **any** remaining child either.",
        "**Reach the idea:** Sort both `g` and `s` ascending, then walk with two pointers: skip cookies that are too small, and whenever `s[cookie] >= g[child]`, assign it and advance both."
      ],
      bruteForce: {
        approach:
          "Use recursion/backtracking to try assigning each unused cookie to each unsatisfied child (or skipping that child) and keep track of the maximum number of satisfied children. This explores exponentially many pairings.",
        time: "O(m! / (m - n)!) worst case (exponential)",
        space: "O(n + m) for used flags and call stack",
        code: `class Solution {
    public int findContentChildren(int[] g, int[] s) {
        boolean[] used = new boolean[s.length];
        return dfs(0, g, s, used);
    }

    private int dfs(int child, int[] g, int[] s, boolean[] used) {
        if (child == g.length) return 0;

        // Option 1: leave this child unsatisfied
        int best = dfs(child + 1, g, s, used);

        // Option 2: try giving any unused cookie that fits
        for (int j = 0; j < s.length; j++) {
            if (!used[j] && s[j] >= g[child]) {
                used[j] = true;
                best = Math.max(best, 1 + dfs(child + 1, g, s, used));
                used[j] = false;
            }
        }
        return best;
    }
}`
      },
      optimal: {
        approach:
          "Sort both arrays in ascending order. Keep `child` at the least greedy unsatisfied child and sweep `cookie` forward through the cookies. If the current cookie satisfies `child`, pair them and advance `child`. Either way, advance `cookie` (a cookie too small for the easiest child is useless for everyone else).",
        time: "O(n log n + m log m)",
        space: "O(log n + log m) for sort stack",
        code: `import java.util.Arrays;

class Solution {
    public int findContentChildren(int[] g, int[] s) {
        Arrays.sort(g);
        Arrays.sort(s);

        int child = 0;
        int cookie = 0;

        while (child < g.length && cookie < s.length) {
            if (s[cookie] >= g[child]) {
                child++; // satisfied! move to next least-greedy child
            }
            cookie++; // either used, or too small for every remaining child
        }

        return child;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting + two pointers eliminates the combinatorial search over who gets which cookie: once sorted, the single best pairing decision at every step is forced in `O(1)`.",
        alternatives: [
          "**Brute force matching:** Exponential time; completely unusable for arrays of length `3 * 10^4`.",
          "**Two `PriorityQueue`s (Ch 14):** Also works in `O((n + m) log(n + m))`, but uses `O(n + m)` extra heap memory when simple sorting + two pointers is already cleaner and faster.",
          "**Matching biggest cookie to biggest child first:** Also valid! Just walk both sorted arrays backward from the end and skip a child whenever the biggest remaining cookie is too small for them."
        ],
        honestNote:
          "If the interviewer asks not to mutate `g` and `s`, copy them before sorting (adds `O(n + m)` space) — mention that trade-off upfront."
      },
      dryRun: {
        setup: "Trace on `g = [1, 2]`, `s = [1, 2, 3]` (already sorted).",
        columns: ["Step", "child (g[child])", "cookie (s[cookie])", "Fits?", "Action"],
        rows: [
          ["1", "0 (g=1)", "0 (s=1)", "Yes (1 >= 1)", "Pair them → `child = 1`, `cookie = 1`."],
          ["2", "1 (g=2)", "1 (s=2)", "Yes (2 >= 2)", "Pair them → `child = 2`, `cookie = 2`."],
          ["3", "2 (done)", "2", "—", "`child == g.length`, loop ends."]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "No cookies at all (`s = []`) → while loop never runs, returns `0`.",
        "Every cookie is smaller than every child's greed (`g = [5, 6]`, `s = [1, 2, 3]`) → `cookie` runs out with `child = 0`.",
        "More cookies than children → loop stops early once `child == g.length`.",
        "Values up to `2^31 - 1` → direct `>=` comparison avoids any subtraction overflow."
      ],
      commonMistake:
        "Forgetting to increment `cookie` inside the **\"doesn't fit\"** case, or only incrementing `cookie` when assigning — that causes an infinite loop when a cookie is too small for `g[child]`."
    },

    /* ========================= QUESTION 332 ========================= */
    {
      number: 332,
      title: "Lemonade Change",
      difficulty: "Easy",
      statement:
        "At a lemonade stand, each lemonade costs `$5`. Customers stand in a queue and pay one at a time using bills from `{5, 10, 20}` (given in `bills`). You start with **no change**. Return `true` if you can give every customer the exact change they need, otherwise return `false`.",
      example:
        "Input:  bills = [5, 5, 5, 10, 20]\nOutput: true\n\nExplanation: Collect three $5s. For $10, give one $5 (left: two $5s, one $10). For $20, give one $10 + one $5 (left: one $5).",
      constraints: [
        "`1 <= bills.length <= 10^5`",
        "`bills[i]` is always `5`, `10`, or `20`."
      ],
      howToThink: [
        "**Notice which bills matter:** You **never** give back a `$20` bill as change, because the largest possible bill is `$20` and change is at most `$15`. So you only need to count `fives` and `tens`.",
        "**Find the only real decision:** For a `$5` bill, give nothing. For a `$10` bill, you must give one `$5`. Only for a `$20` bill do you have two ways to pay `$15` change: **one `$10` + one `$5`**, or **three `$5`s**.",
        "**Apply the exchange argument:** A `$5` bill is strictly more flexible than a `$10` bill (a `$5` can make change for **both** `$10` and `$20`, while a `$10` can **only** help with `$20`). So whenever you can spend `10 + 5`, always keep your extra `$5`s!",
        "**Walk once and bail early:** Update counts in order and return `false` the instant you cannot make exact change."
      ],
      bruteForce: {
        approach:
          "Whenever a customer pays `$20` and both options (`10 + 5` and `5 + 5 + 5`) are available, recursively branch on both choices to see if **either** path succeeds for the rest of the queue.",
        time: "O(2^n) worst case",
        space: "O(n) recursion stack",
        code: `class Solution {
    public boolean lemonadeChange(int[] bills) {
        return dfs(0, bills, 0, 0);
    }

    private boolean dfs(int i, int[] bills, int fives, int tens) {
        if (i == bills.length) return true;

        int bill = bills[i];
        if (bill == 5) {
            return dfs(i + 1, bills, fives + 1, tens);
        } else if (bill == 10) {
            if (fives == 0) return false;
            return dfs(i + 1, bills, fives - 1, tens + 1);
        } else {
            // Try both ways to return 15
            if (tens > 0 && fives > 0 && dfs(i + 1, bills, fives - 1, tens - 1)) {
                return true;
            }
            if (fives >= 3 && dfs(i + 1, bills, fives - 3, tens)) {
                return true;
            }
            return false;
        }
    }
}`
      },
      optimal: {
        approach:
          "Maintain two counters: `fives` and `tens`. Simulate each customer in order. When `bill == 20`, greedily prefer giving `10 + 5` over `5 + 5 + 5` because saving `$5` bills dominates every future state.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public boolean lemonadeChange(int[] bills) {
        int fives = 0;
        int tens = 0;

        for (int bill : bills) {
            if (bill == 5) {
                fives++;
            } else if (bill == 10) {
                if (fives == 0) return false;
                fives--;
                tens++;
            } else { // bill == 20, need 15 change
                if (tens > 0 && fives > 0) {
                    tens--;
                    fives--;
                } else if (fives >= 3) {
                    fives -= 3;
                } else {
                    return false;
                }
            }
        }

        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Because `$5` bills strictly dominate `$10` bills in usefulness, we eliminate all branching on `$20` payments — one counter update replaces exponential DFS.",
        alternatives: [
          "**Brute force branching:** Times out quickly when many `$20` bills arrive.",
          "**`HashMap<Integer, Integer>` for register counts:** Overkill here because only two denominations (`5` and `10`) are ever handed back as change."
        ],
        honestNote:
          "Notice that if denominations were arbitrary (say `{1, 3, 4}`), spending the biggest bill first could **fail**! This greedy rule works specifically because `10` is a clean multiple of `5` and can only serve `20`s."
      },
      dryRun: {
        setup: "Trace on `bills = [5, 5, 10, 10, 20]`.",
        columns: ["Step", "bill", "fives before", "tens before", "Action", "After (5s, 10s)"],
        rows: [
          ["1", "5", "0", "0", "Keep 5", "(1, 0)"],
          ["2", "5", "1", "0", "Keep 5", "(2, 0)"],
          ["3", "10", "2", "0", "Give 5, keep 10", "(1, 1)"],
          ["4", "10", "1", "1", "Give 5, keep 10", "(0, 2)"],
          ["5", "20", "0", "2", "Need 15, have 0 fives!", "Return `false`"]
        ],
        result: "Returns `false` on the last customer."
      },
      edgeCases: [
        "First customer pays `10` or `20` → `fives == 0`, immediately returns `false`.",
        "Customer pays `20` when you have `tens = 2, fives = 0` → cannot make `15` change, returns `false`.",
        "All customers pay `5` → always returns `true`."
      ],
      commonMistake:
        "Preferring `three $5s` over `one $10 + one $5` when giving change for `$20`, which fails on `[5, 5, 5, 20, 10]` (you run out of `$5`s while stuck holding an unusable `$10`)."
    },

    /* ========================= QUESTION 333 ========================= */
    {
      number: 333,
      title: "Can Place Flowers",
      difficulty: "Easy",
      statement:
        "You have a long flowerbed represented as an integer array `flowerbed` where `0` means empty and `1` means planted. Flowers **cannot** be planted in adjacent plots. Given an integer `n`, return `true` if `n` new flowers can be planted without violating the no-adjacent rule, and `false` otherwise.",
      example:
        "Input:  flowerbed = [1, 0, 0, 0, 1], n = 1\nOutput: true\n\nExplanation: You can plant a flower at index 2 to get [1, 0, 1, 0, 1].",
      constraints: [
        "`1 <= flowerbed.length <= 2 * 10^4`",
        "`flowerbed[i]` is `0` or `1`.",
        "The initial `flowerbed` has no two adjacent `1`s.",
        "`0 <= n <= flowerbed.length`"
      ],
      howToThink: [
        "**Quick early win:** If `n == 0`, you already have enough room — return `true` immediately.",
        "**Look at the earliest legal spot:** Suppose index `i` is empty and both neighbors (if they exist) are empty. Should you plant at `i`, or wait and plant at `i + 1` instead?",
        "**Check the exchange argument:** Planting at `i` only blocks `i + 1`. Skipping `i` and planting at `i + 1` blocks `i + 2` as well — so planting at `i` leaves **at least as much** usable room to the right, never less!",
        "**Handle array edges cleanly:** Index `0` has no left neighbor (treat left as empty), and index `len - 1` has no right neighbor (treat right as empty)."
      ],
      bruteForce: {
        approach:
          "Recursively try planting or skipping at every valid empty index, tracking how many flowers have been placed. Return `true` if any valid sequence places `n` flowers.",
        time: "O(2^L) worst case, where `L = flowerbed.length`",
        space: "O(L) recursion stack",
        code: `class Solution {
    public boolean canPlaceFlowers(int[] flowerbed, int n) {
        return dfs(0, flowerbed, n);
    }

    private boolean dfs(int i, int[] bed, int remaining) {
        if (remaining == 0) return true;
        if (i >= bed.length) return false;

        // Option 1: skip plot i
        if (dfs(i + 1, bed, remaining)) return true;

        // Option 2: plant at i if legal
        boolean emptyLeft = (i == 0) || (bed[i - 1] == 0);
        boolean emptyRight = (i == bed.length - 1) || (bed[i + 1] == 0);
        if (bed[i] == 0 && emptyLeft && emptyRight) {
            bed[i] = 1;
            boolean ok = dfs(i + 2, bed, remaining - 1);
            bed[i] = 0; // backtrack
            return ok;
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Scan left to right. Whenever `flowerbed[i]` is `0` and both neighbors are empty (or out of bounds), greedily plant there (`flowerbed[i] = 1`), decrement `n`, and stop early as soon as `n == 0`. To avoid mutating the input array, you can instead track `prev` or jump `i += 2` after planting.",
        time: "O(L)",
        space: "O(1)",
        code: `class Solution {
    public boolean canPlaceFlowers(int[] flowerbed, int n) {
        if (n == 0) return true;

        int len = flowerbed.length;
        for (int i = 0; i < len; i++) {
            if (flowerbed[i] == 0) {
                boolean emptyLeft = (i == 0) || (flowerbed[i - 1] == 0);
                boolean emptyRight = (i == len - 1) || (flowerbed[i + 1] == 0);

                if (emptyLeft && emptyRight) {
                    flowerbed[i] = 1; // plant right away
                    n--;
                    if (n == 0) return true;
                }
            }
        }

        return false;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Planting at the leftmost legal plot never hurts the remaining suffix, so one linear pass replaces branching over every possible planting subset.",
        alternatives: [
          "**Brute force backtracking:** Exponential on long runs of zeros; times out for `L = 20,000`.",
          "**Gap-counting formula:** Count consecutive zeros `z` between `1`s (treating edges as having one extra virtual `0`) and add `(z - 1) / 2`. Same `O(L)` time and doesn't mutate the input, just a bit easier to get off-by-one errors on edges."
        ],
        honestNote:
          "Always ask the interviewer: *\"Is it okay to mark `flowerbed[i] = 1` in place?\"* If not, simply add `i++` inside the `if (emptyLeft && emptyRight)` block (so the loop skips `i + 1`!) and never write to `flowerbed` at all."
      },
      dryRun: {
        setup: "Trace on `flowerbed = [1, 0, 0, 0, 0, 1]`, `n = 2`.",
        columns: ["i", "bed[i]", "emptyLeft", "emptyRight", "Action", "n left"],
        rows: [
          ["0", "1", "—", "—", "Already planted; skip", "2"],
          ["1", "0", "false", "true", "Left neighbor is 1; skip", "2"],
          ["2", "0", "true", "true", "Plant at index 2! (`bed[2] = 1`)", "1"],
          ["3", "0", "false", "true", "Left neighbor (index 2) is now 1; skip", "1"],
          ["4", "0", "true", "false", "Right neighbor is 1; skip", "1"],
          ["5", "1", "—", "—", "Already planted; skip", "1"]
        ],
        result: "Loop finishes with `n = 1` remaining → returns `false`."
      },
      edgeCases: [
        "`n == 0` on a completely full bed `[1, 0, 1]` → returns `true` immediately.",
        "Single empty plot `[0]`, `n = 1` → both `emptyLeft` and `emptyRight` are `true`, plants and returns `true`.",
        "All zeros `[0, 0, 0, 0, 0]`, `n = 3` → plants at indices `0, 2, 4` and returns `true`."
      ],
      commonMistake:
        "Checking `flowerbed[i - 1]` or `flowerbed[i + 1]` without boundary guards (`i == 0` / `i == len - 1`), causing an `ArrayIndexOutOfBoundsException` — or forgetting to update `flowerbed[i] = 1`, which double-plants adjacent zeros."
    },

    /* ========================= QUESTION 334 ========================= */
    {
      number: 334,
      title: "Maximum Units on a Truck",
      difficulty: "Easy",
      statement:
        "You are given a 2D array `boxTypes` where `boxTypes[i] = [numberOfBoxes, unitsPerBox]`, and an integer `truckSize` giving the maximum total number of **boxes** the truck can carry. Each box takes 1 slot regardless of how many units it holds. Return the **maximum total units** you can load.",
      example:
        "Input:  boxTypes = [[1, 3], [2, 2], [3, 1]], truckSize = 4\nOutput: 8\n\nExplanation: Take 1 box of 3 units, 2 boxes of 2 units, and 1 box of 1 unit → 1**3 + 2**2 + 1*1 = 8.",
      constraints: [
        "`1 <= boxTypes.length <= 1000`",
        "`1 <= numberOfBoxes, unitsPerBox <= 1000`",
        "`1 <= truckSize <= 10^6`"
      ],
      howToThink: [
        "**Notice why this is NOT 0/1 Knapsack:** Every single box has the **exact same size (1 slot)**, and you are allowed to take **part** of a box type (e.g., 1 out of 3 boxes). That makes it a simple fractional-style greedy problem!",
        "**Ask what each truck slot is worth:** You have `truckSize` identical slots. To maximize total units, every slot should hold a box with the **highest `unitsPerBox`** still available.",
        "**Check the exchange argument:** If you left a 5-unit box behind and loaded a 3-unit box instead, swapping them strictly adds `+2` units for the same 1 slot.",
        "**Reach the idea:** Sort `boxTypes` descending by `unitsPerBox`, then load `Math.min(truckSize, boxes)` from each type until the truck is full."
      ],
      bruteForce: {
        approach:
          "Without sorting, run `truckSize` rounds: in each round, scan all box types to find the one with the highest `unitsPerBox` that still has boxes left, load 1 box, and decrement its count.",
        time: "O(truckSize * n)",
        space: "O(1)",
        code: `class Solution {
    public int maximumUnits(int[][] boxTypes, int truckSize) {
        int totalUnits = 0;

        while (truckSize > 0) {
            int bestIdx = -1;
            for (int i = 0; i < boxTypes.length; i++) {
                if (boxTypes[i][0] > 0) {
                    if (bestIdx == -1 || boxTypes[i][1] > boxTypes[bestIdx][1]) {
                        bestIdx = i;
                    }
                }
            }
            if (bestIdx == -1) break; // no boxes left anywhere
            boxTypes[bestIdx][0]--;
            totalUnits += boxTypes[bestIdx][1];
            truckSize--;
        }

        return totalUnits;
    }
}`
      },
      optimal: {
        approach:
          "Sort `boxTypes` by `unitsPerBox` descending using `Integer.compare(b[1], a[1])`. Walk through the sorted types, taking as many boxes of the current type as fit in the remaining `truckSize`. Stop as soon as `truckSize == 0`.",
        time: "O(n log n)",
        space: "O(log n) for sort stack",
        code: `import java.util.Arrays;

class Solution {
    public int maximumUnits(int[][] boxTypes, int truckSize) {
        Arrays.sort(boxTypes, (a, b) -> Integer.compare(b[1], a[1]));

        int totalUnits = 0;
        for (int[] box : boxTypes) {
            if (truckSize == 0) break;
            int take = Math.min(truckSize, box[0]);
            totalUnits += take * box[1];
            truckSize -= take;
        }

        return totalUnits;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting once by `unitsPerBox` removes both the repeated linear scan for the best remaining type and loading one box at a time.",
        alternatives: [
          "**Repeated scan (`O(truckSize * n)`):** When `truckSize = 10^6` and `n = 1000`, that is up to `10^9` iterations — way too slow.",
          "**Counting/Bucket sort (`O(n + U)`):** Since `1 <= unitsPerBox <= 1000`, you can put counts into `int[1001]` indexed by `unitsPerBox` and iterate from `1000` down to `1` for linear time. Great follow-up to mention!",
          "**DP / Knapsack:** Completely unnecessary because every box takes 1 uniform slot."
        ],
        honestNote:
          "Sorting `O(n log n)` is easiest to read and bug-free for `n <= 1000`. If an interviewer pushes you for `O(n)` because `unitsPerBox <= 1000`, immediately pivot to the `int[1001]` bucket array."
      },
      dryRun: {
        setup: "Trace on `boxTypes = [[5, 10], [2, 5], [4, 7], [3, 9]]`, `truckSize = 10`.\nAfter sorting desc by units: `[[5, 10], [3, 9], [4, 7], [2, 5]]`.",
        columns: ["box [count, units]", "truckSize before", "take", "units added", "totalUnits", "truckSize after"],
        rows: [
          ["[5, 10]", "10", "min(10, 5) = 5", "50", "50", "5"],
          ["[3, 9]", "5", "min(5, 3) = 3", "27", "77", "2"],
          ["[4, 7]", "2", "min(2, 4) = 2", "14", "91", "0"],
          ["[2, 5]", "0", "—", "—", "91", "break"]
        ],
        result: "Returns `91`."
      },
      edgeCases: [
        "`truckSize` exceeds total boxes available → loop takes every box and ends naturally without error.",
        "Multiple box types share the same `unitsPerBox` → tie order does not change the total units.",
        "Single box type with more boxes than `truckSize` → `Math.min` loads exactly `truckSize` boxes."
      ],
      commonMistake:
        "Sorting by `numberOfBoxes` (`box[0]`) instead of `unitsPerBox` (`box[1]`), or forgetting to take a **partial** batch with `Math.min(truckSize, box[0])` and either skipping the type or overflowing `truckSize`."
    },

    /* ========================= QUESTION 335 ========================= */
    {
      number: 335,
      title: "Buy Two Chocolates",
      difficulty: "Easy",
      statement:
        "You are given an integer array `prices` representing the prices of chocolates in a store, and an integer `money`. You must buy **exactly two** chocolates such that you do not end up in debt (total cost `<= money`), and you want to **maximize leftover money** (equivalently, **minimize the total cost**). Return the leftover money if possible, otherwise return `money` unchanged.",
      example:
        "Input:  prices = [1, 2, 2], money = 3\nOutput: 0\n\nExplanation: Buy the two cheapest chocolates (1 and 2) for total cost 3. Leftover money = 3 - 3 = 0.",
      constraints: [
        "`2 <= prices.length <= 50`",
        "`1 <= prices[i] <= 100`",
        "`1 <= money <= 100`"
      ],
      howToThink: [
        "**Notice the simple goal:** Maximizing leftover money (`money - (a + b)`) is identical to **minimizing `a + b`**.",
        "**Find the greedy choice:** The smallest possible sum of two distinct elements in any array is always the **smallest element + the second smallest element** (duplicates are allowed as long as they are at different indices).",
        "**Spot the speedup:** You don't even need to sort the whole array — just track `min1` and `min2` in a single pass!",
        "**Watch the exact condition:** If `min1 + min2 <= money` (equal is allowed! leftover can be `0`), return `money - (min1 + min2)`. Otherwise return `money`."
      ],
      bruteForce: {
        approach:
          "Check every pair `(i, j)` with `i < j`, track the smallest pair sum found, and return `money - minCost` if it is affordable.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int buyChoco(int[] prices, int money) {
        int minCost = Integer.MAX_VALUE;
        for (int i = 0; i < prices.length; i++) {
            for (int j = i + 1; j < prices.length; j++) {
                minCost = Math.min(minCost, prices[i] + prices[j]);
            }
        }
        return minCost <= money ? money - minCost : money;
    }
}`
      },
      optimal: {
        approach:
          "Maintain the two smallest values `min1` (smallest) and `min2` (second smallest) in one linear pass. When a new price is strictly smaller than `min1`, demote the old `min1` into `min2` first. Otherwise, check if it beats `min2`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int buyChoco(int[] prices, int money) {
        int min1 = Integer.MAX_VALUE;
        int min2 = Integer.MAX_VALUE;

        for (int price : prices) {
            if (price < min1) {
                min2 = min1;
                min1 = price;
            } else if (price < min2) {
                min2 = price;
            }
        }

        int cost = min1 + min2;
        return cost <= money ? money - cost : money;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Tracking the two smallest values directly removes the nested loop (and even avoids an `O(n log n)` sort), giving a clean `O(n)` time, `O(1)` space scan.",
        alternatives: [
          "**Brute force pairs (`O(n²)`):** Passes easily for `n <= 50`, but doesn't scale if `n` grows to `10^5`.",
          "**Sort and sum `prices[0] + prices[1]` (`O(n log n)`):** Very concise, mutates the array, and does unnecessary work sorting elements beyond the top 2."
        ],
        honestNote:
          "Notice that if two chocolates share the minimum price (like `[1, 1, 5]`), the `else if (price < min2)` branch catches the second `1` cleanly because `1 < Integer.MAX_VALUE`. Never use `else if (price > min1 && price < min2)` — that would skip duplicate minimums!"
      },
      dryRun: {
        setup: "Trace on `prices = [3, 2, 3]`, `money = 3`.",
        columns: ["price", "min1 before", "min2 before", "Branch taken", "After (min1, min2)"],
        rows: [
          ["3", "INF", "INF", "`price < min1`", "(3, INF)"],
          ["2", "3", "INF", "`price < min1` (demote 3)", "(2, 3)"],
          ["3", "2", "3", "neither (`3 < 3` is false)", "(2, 3)"]
        ],
        result: "`cost = 2 + 3 = 5 > 3` (cannot afford) → returns `3` (`money`)."
      },
      edgeCases: [
        "Exact match `prices = [1, 2]`, `money = 3` → leftover is `0`, NOT `money` (use `<=`, not `<`).",
        "Duplicate minimums `prices = [2, 2, 5]`, `money = 5` → `min1 = 2, min2 = 2`, returns `1`.",
        "Only 2 elements in `prices` → both branches populate `min1` and `min2` accurately."
      ],
      commonMistake:
        "Using `else if (price > min1 && price < min2)` to find the second smallest element, which ignores duplicate minimum prices (like `[2, 2, 10]`) and picks `10` instead of `2`."
    },

    /* ========================= QUESTION 336 ========================= */
    {
      number: 336,
      title: "Split a String in Balanced Strings",
      difficulty: "Easy",
      statement:
        "A **balanced** string has an equal number of `'L'` and `'R'` characters. Given a balanced string `s`, split it into the **maximum number** of non-empty balanced contiguous substrings, and return that maximum count.",
      example:
        "Input:  s = \"RLRRLLRLRL\"\nOutput: 4\n\nExplanation: Split into \"RL\", \"RRLL\", \"RL\", \"RL\" — each has equal 'L' and 'R'.",
      constraints: [
        "`2 <= s.length <= 1000`",
        "`s[i]` is either `'L'` or `'R'`.",
        "`s` is guaranteed to be balanced."
      ],
      howToThink: [
        "**Turn letters into a running balance:** Add `+1` for `'R'` and `-1` for `'L'`. A prefix is balanced exactly when `balance == 0`.",
        "**Ask when to cut:** The moment `balance` hits `0` for the first time, you have found the shortest balanced prefix. Should you cut right there, or keep going and merge it with the next balanced chunk?",
        "**Check the exchange argument:** Cutting **now** gives `+1` piece, and since the prefix had net balance `0`, the remaining suffix is **still** guaranteed to be balanced! Merging two balanced chunks only turns `2` pieces into `1` — strictly worse.",
        "**Reach the idea:** Keep a single running `balance` and increment `splits` every single time `balance == 0`."
      ],
      bruteForce: {
        approach:
          "Use recursion to try cutting after **every** balanced prefix starting at `idx` and take the maximum number of pieces achievable over all valid splits.",
        time: "O(2^n) worst case",
        space: "O(n) recursion stack",
        code: `class Solution {
    public int balancedStringSplit(String s) {
        return dfs(0, s);
    }

    private int dfs(int start, String s) {
        if (start == s.length()) return 0;

        int balance = 0;
        int best = 0;
        for (int i = start; i < s.length(); i++) {
            balance += (s.charAt(i) == 'R') ? 1 : -1;
            if (balance == 0) {
                best = Math.max(best, 1 + dfs(i + 1, s));
            }
        }
        return best;
    }
}`
      },
      optimal: {
        approach:
          "Scan `s` once keeping a running `balance` (`+1` for `'R'`, `-1` for `'L'`). Every time `balance` returns to `0`, greedily cut right there and increment `splits`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int balancedStringSplit(String s) {
        int balance = 0;
        int splits = 0;

        for (int i = 0; i < s.length(); i++) {
            balance += (s.charAt(i) == 'R') ? 1 : -1;
            if (balance == 0) {
                splits++;
            }
        }

        return splits;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Cutting at every zero-crossing is always optimal (merging can only reduce the count), eliminating both the inner loop and the recursive search over split points.",
        alternatives: [
          "**Brute force recursive cuts:** Tries exponentially many ways to group already-balanced pieces together for no gain.",
          "**Tracking separate `leftCount` and `rightCount`:** Also `O(n)` time and `O(1)` space; a single signed `balance` just makes the zero-crossing invariant even clearer."
        ],
        honestNote:
          "No sorting, no `HashMap`, no stack — this is the purest form of a greedy running-invariant problem. You don't even have to store the substrings, just count how many times the running balance returns to `0`."
      },
      dryRun: {
        setup: "Trace on `s = \"RLRRRLLRLL\"`.",
        columns: ["i", "char", "delta", "balance after", "splits"],
        rows: [
          ["0", "R", "+1", "1", "0"],
          ["1", "L", "-1", "0", "1 (cut \"RL\")"],
          ["2", "R", "+1", "1", "1"],
          ["3", "R", "+1", "2", "1"],
          ["4", "R", "+1", "3", "1"],
          ["5", "L", "-1", "2", "1"],
          ["6", "L", "-1", "1", "1"],
          ["7", "R", "+1", "2", "1"],
          ["8", "L", "-1", "1", "1"],
          ["9", "L", "-1", "0", "2 (cut \"RRRLLRLL\")"]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "Minimum length `\"LR\"` or `\"RL\"` → returns `1`.",
        "Deeply nested `\"LLLLRRRR\"` → balance hits `0` only at the final character, returns `1`.",
        "All alternating `\"LRLRLR\"` → cuts after every pair, returns `n / 2 = 3`."
      ],
      commonMistake:
        "Thinking you only split when the prefix starts with `'L'` (or `'R'`), or using a stack to match characters like parentheses — here `\"RL\"` and `\"LR\"` are **both** valid balanced strings, so a signed counter handles both identically."
    },

    /* ========================= QUESTION 337 ========================= */
    {
      number: 337,
      title: "Jump Game",
      difficulty: "Medium",
      statement:
        "You are given an integer array `nums`. You start at index `0`, and each element `nums[i]` tells you the **maximum** jump length from index `i` (you may jump anywhere from `i + 1` to `i + nums[i]`). Return `true` if you can reach the **last index** (`nums.length - 1`), and `false` otherwise.",
      example:
        "Input:  nums = [2, 3, 1, 1, 4]\nOutput: true\n\nExplanation: Jump 1 step from index 0 to index 1, then 3 steps to the last index 4.",
      constraints: [
        "`1 <= nums.length <= 10^4`",
        "`0 <= nums[i] <= 10^5`"
      ],
      howToThink: [
        "**Notice what you actually need:** You do **not** need the exact jump sequence or the shortest path — only whether **at least one** path hits `n - 1`.",
        "**Track the reachable horizon instead of paths:** If you can reach index `i`, you can also jump to every index up to `i + nums[i]`. So the set of reachable indices is always a **solid prefix** `[0 .. farthest]` with no holes!",
        "**Spot the failure trigger:** Walk `i` from left to right. If you ever step onto an index `i > farthest`, there is an uncrossable gap of zeros — you are permanently stranded, so return `false`.",
        "**Spot the early win:** The moment `farthest >= nums.length - 1`, return `true` immediately."
      ],
      bruteForce: {
        approach:
          "From index `i`, recursively try every jump length from `1` up to `nums[i]`. Return `true` if any branch lands on `nums.length - 1`.",
        time: "O(2^n) worst case",
        space: "O(n) recursion stack",
        code: `class Solution {
    public boolean canJump(int[] nums) {
        return dfs(0, nums);
    }

    private boolean dfs(int pos, int[] nums) {
        if (pos >= nums.length - 1) return true;

        int maxJump = nums[pos];
        for (int step = 1; step <= maxJump; step++) {
            if (dfs(pos + step, nums)) {
                return true;
            }
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Keep a single integer `farthest` — the maximum index reachable from any index visited so far. Loop `i` forward: if `i > farthest`, we cannot reach `i` so return `false`. Otherwise expand `farthest = Math.max(farthest, i + nums[i])` and return `true` early if it reaches or passes the last index.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public boolean canJump(int[] nums) {
        int farthest = 0;
        int last = nums.length - 1;

        for (int i = 0; i < nums.length; i++) {
            if (i > farthest) {
                return false; // cannot even reach index i
            }
            farthest = Math.max(farthest, i + nums[i]);
            if (farthest >= last) {
                return true;
            }
        }

        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Tracking the single reachable frontier `farthest` removes all backtracking and even eliminates the `O(n)` memo/DP array because reachability is a contiguous prefix `[0 .. farthest]`.",
        alternatives: [
          "**Brute force recursion:** Re-explores the same indices exponentially many times.",
          "**Backward greedy (moving the goal left):** Start `goal = n - 1`; walk `i` backward from `n - 2` to `0`, and whenever `i + nums[i] >= goal`, set `goal = i`. Return `goal == 0`. Equally clean `O(n)` / `O(1)`!",
          "**DP (`boolean[] canReach`):** Works in `O(n²)` time and `O(n)` space — slower than greedy and unnecessary here."
        ],
        honestNote:
          "You cannot jump **only** by exact distance `nums[i]` — you can jump **up to** `nums[i]`. That \"up to\" is what guarantees the reachable set has no gaps, making the `farthest` invariant airtight."
      },
      dryRun: {
        setup: "Trace on `nums = [3, 2, 1, 0, 4]` (`last = 4`).",
        columns: ["i", "nums[i]", "i > farthest?", "i + nums[i]", "farthest after"],
        rows: [
          ["0", "3", "No (0 <= 0)", "3", "3"],
          ["1", "2", "No (1 <= 3)", "3", "3"],
          ["2", "1", "No (2 <= 3)", "3", "3"],
          ["3", "0", "No (3 <= 3)", "3", "3"],
          ["4", "4", "Yes (4 > 3)!", "—", "Return `false`"]
        ],
        result: "Returns `false` because index `4` lies beyond the `farthest` horizon `3`."
      },
      edgeCases: [
        "Single element `[0]` → `i = 0`, `farthest = 0 >= 0` → returns `true` (already at the end!).",
        "Starts with zero `[0, 2, 3]` → `i = 0` leaves `farthest = 0`, `i = 1 > 0` → returns `false`.",
        "Huge jump at index 0 like `[100000, 0, 0]` → `farthest >= last` returns `true` on the very first step."
      ],
      commonMistake:
        "Checking `if (nums[i] == 0) return false;` — a `0` is completely fine if an earlier index can jump **over** it (like `[2, 0, 0]`, which returns `true`), or if the `0` is at the very last index."
    },

    /* ========================= QUESTION 338 ========================= */
    {
      number: 338,
      title: "Jump Game II",
      difficulty: "Medium",
      statement:
        "You are given a 0-indexed integer array `nums` starting at index `0`. Each `nums[i]` is your maximum jump length from `i`. You are **guaranteed** that you can reach the last index (`nums.length - 1`). Return the **minimum number of jumps** needed to reach it.",
      example:
        "Input:  nums = [2, 3, 1, 1, 4]\nOutput: 2\n\nExplanation: Jump from index 0 → index 1 (step 1), then index 1 → index 4 (step 2).",
      constraints: [
        "`1 <= nums.length <= 10^4`",
        "`0 <= nums[i] <= 1000`",
        "It is guaranteed that you can reach `nums.length - 1`."
      ],
      howToThink: [
        "**Think in BFS levels without a queue:** Every jump defines a **layer** of indices reachable with that exact jump count. Jump 0 reaches `[0..0]`. Jump 1 reaches `[1 .. farthest_from_layer_0]`, and so on.",
        "**Track two boundaries:**\n  - `currentEnd`: the rightmost index you can reach using your **current** number of `jumps`.\n  - `farthest`: the rightmost index you can reach with **one more** jump from anywhere in the current layer.",
        "**When do you increment `jumps`?** Only when `i` reaches `currentEnd` — that means you finished scanning the entire current layer, so you must commit to 1 more jump whose new boundary is `farthest`.",
        "**Crucial loop bound:** Stop at `i < nums.length - 1`! You do **not** need to jump **from** the last index."
      ],
      bruteForce: {
        approach:
          "Explore every reachable jump recursively from `pos` and return the minimum jump count that reaches `nums.length - 1`.",
        time: "O(n^n) worst case (exponential)",
        space: "O(n) recursion stack",
        code: `class Solution {
    public int jump(int[] nums) {
        return dfs(0, nums);
    }

    private int dfs(int pos, int[] nums) {
        if (pos >= nums.length - 1) return 0;

        int minJumps = Integer.MAX_VALUE / 2; // avoid overflow on +1
        for (int step = 1; step <= nums[pos]; step++) {
            minJumps = Math.min(minJumps, 1 + dfs(pos + step, nums));
        }
        return minJumps;
    }
}`
      },
      optimal: {
        approach:
          "Run a single-pass implicit BFS using `jumps`, `currentEnd`, and `farthest`. As `i` walks through `0 .. nums.length - 2`, continuously stretch `farthest = Math.max(farthest, i + nums[i])`. Whenever `i == currentEnd`, commit one jump (`jumps++`) and advance `currentEnd = farthest`. Break early if `currentEnd` reaches the last index.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int jump(int[] nums) {
        int jumps = 0;
        int currentEnd = 0;
        int farthest = 0;
        int last = nums.length - 1;

        for (int i = 0; i < last; i++) {
            farthest = Math.max(farthest, i + nums[i]);

            if (i == currentEnd) {
                jumps++;
                currentEnd = farthest;
                if (currentEnd >= last) {
                    break;
                }
            }
        }

        return jumps;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Collapsing each BFS level into `[prevEnd + 1 .. currentEnd]` removes both the queue and the `O(n²)` DP table, finding the exact shortest path in one `O(n)` pass and `O(1)` space.",
        alternatives: [
          "**Brute force recursion:** Exponential; times out immediately on modest inputs.",
          "**DP (`dp[i]` = min jumps to reach `i`):** Works in `O(n²)` time and `O(n)` space — a valid backup if you blank on the boundary trick, though slower.",
          "**Always jumping to `i + nums[i]` directly (wrong greedy!):** Fails on `[2, 3, 1, 1, 4]` where jumping max from index `0` lands on index `2` (reach `3`) instead of index `1` (reach `4`)."
        ],
        honestNote:
          "What makes this tricky is realizing you do **not** pick the jump target immediately at `i = 0`. You **wait** until you scan all options inside the current range `[.. currentEnd]` and **then** lock in the best reach for the next jump."
      },
      dryRun: {
        setup: "Trace on `nums = [2, 3, 1, 1, 4]` (`last = 4`).",
        columns: ["i", "nums[i]", "farthest", "i == currentEnd?", "jumps", "currentEnd after"],
        rows: [
          ["0", "2", "max(0, 2) = 2", "Yes (0 == 0)", "1", "2"],
          ["1", "3", "max(2, 4) = 4", "No (1 != 2)", "1", "2"],
          ["2", "1", "max(4, 3) = 4", "Yes (2 == 2)", "2", "4 (>= 4, break!)"]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "Single element `[0]` → `last = 0`, loop doesn't run, returns `0` jumps.",
        "One big jump `[5, 1, 1, 1]` → at `i = 0`, `farthest = 5`, `jumps = 1`, `currentEnd = 5 >= 3` → breaks and returns `1`.",
        "All ones `[1, 1, 1, 1]` → `currentEnd` advances by `1` each time, returns `3`."
      ],
      commonMistake:
        "Looping up to `i < nums.length` instead of `i < nums.length - 1` — if `currentEnd` lands exactly on the last index `n - 1`, hitting `i == currentEnd` on the final index adds a phantom extra jump!"
    },

    /* ========================= QUESTION 339 ========================= */
    {
      number: 339,
      title: "Gas Station",
      difficulty: "Medium",
      statement:
        "There are `n` gas stations along a circular route. At station `i`, you gain `gas[i]` fuel, and driving from station `i` to station `(i + 1) % n` costs `cost[i]` fuel. You start with an empty tank at one station of your choice. Return the **starting station's index** if you can complete the full circuit clockwise once, otherwise return `-1`. If a solution exists, it is guaranteed to be unique.",
      example:
        "Input:  gas = [1, 2, 3, 4, 5], cost = [3, 4, 5, 1, 2]\nOutput: 3\n\nExplanation: Starting at index 3: tank = 0+4-1=3 → 3+5-2=6 → 6+1-3=4 → 4+2-4=2 → 2+3-5=0. Full loop completed!",
      constraints: [
        "`1 <= n <= 10^5`",
        "`gas.length == cost.length == n`",
        "`0 <= gas[i], cost[i] <= 10^4`"
      ],
      howToThink: [
        "**Check global feasibility first:** Let `gain[i] = gas[i] - cost[i]`. If the sum of all `gain[i]` is negative (`totalTank < 0`), no starting station in the universe can complete the circle — return `-1`.",
        "**Now spot the key greedy leap:** Suppose you start at `start` and run out of gas (`currTank < 0`) when trying to leave station `i`. Can **any** station `k` strictly between `start` and `i` work as a new start?",
        "**No — prove it in one line:** When you arrived at `k` from `start`, your tank was `>= 0` (you hadn't failed yet!). Starting fresh at `k` with tank `0` gives you **less or equal** fuel than you had before, so you would still fail at or before `i`. That lets you jump `start` straight to `i + 1`!",
        "**One pass handles the wrap-around automatically:** Because `totalTank >= 0` guarantees a valid answer exists and every station before `start` was eliminated, the surviving `start` MUST complete the wrap-around without a second simulation."
      ],
      bruteForce: {
        approach:
          "Try every station `start` from `0` to `n - 1`. Simulate driving all `n` steps around the circle using modulo indexing; the first `start` whose tank never drops below `0` is the answer.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int canCompleteCircuit(int[] gas, int[] cost) {
        int n = gas.length;

        for (int start = 0; start < n; start++) {
            int tank = 0;
            boolean ok = true;

            for (int step = 0; step < n; step++) {
                int i = (start + step) % n;
                tank += gas[i] - cost[i];
                if (tank < 0) {
                    ok = false;
                    break;
                }
            }

            if (ok) return start;
        }

        return -1;
    }
}`
      },
      optimal: {
        approach:
          "Track `totalTank` (net gas over the whole circle), `currTank` (net gas since current candidate `start`), and `start`. Whenever `currTank` drops below `0` at index `i`, no index in `[start .. i]` can succeed, so reset `start = i + 1` and `currTank = 0`. After one pass, return `totalTank >= 0 ? start : -1`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int canCompleteCircuit(int[] gas, int[] cost) {
        int totalTank = 0;
        int currTank = 0;
        int start = 0;

        for (int i = 0; i < gas.length; i++) {
            int gain = gas[i] - cost[i];
            totalTank += gain;
            currTank += gain;

            if (currTank < 0) {
                start = i + 1;
                currTank = 0;
            }
        }

        return totalTank >= 0 ? start : -1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Skipping the entire failed segment `[start .. i]` removes the inner circular simulation loop, collapsing `O(n²)` to a single `O(n)` pass.",
        alternatives: [
          "**Brute force simulation (`O(n²)`):** Times out when `n = 10^5` (e.g., all gains `+1` until a single huge deficit at the end).",
          "**Sliding window over doubled array:** Works in `O(n)` too, but uses extra mental overhead compared to the 10-line reset invariant."
        ],
        honestNote:
          "Why don't we need to double-check `start` by wrapping around? Because the final segment `[start .. n - 1]` ends with surplus `S >= 0`, and since `totalTank = deficit_before_start + S >= 0`, that surplus `S` is mathematically large enough to cover the entire earlier deficit!"
      },
      dryRun: {
        setup: "Trace on `gas = [1, 2, 3, 4, 5]`, `cost = [3, 4, 5, 1, 2]`.",
        columns: ["i", "gain (gas - cost)", "totalTank", "currTank", "Action / start"],
        rows: [
          ["0", "-2", "-2", "-2 < 0", "Reset: `start = 1`, `currTank = 0`"],
          ["1", "-2", "-4", "-2 < 0", "Reset: `start = 2`, `currTank = 0`"],
          ["2", "-2", "-6", "-2 < 0", "Reset: `start = 3`, `currTank = 0`"],
          ["3", "+3", "-3", "3", "Keep `start = 3`"],
          ["4", "+3", "0", "6", "Keep `start = 3`"]
        ],
        result: "`totalTank = 0 >= 0` → returns `start = 3`."
      },
      edgeCases: [
        "Single station `gas = [5], cost = [4]` → `gain = 1`, returns `0`. If `gas = [2], cost = [3]`, returns `-1`.",
        "Exact break-even circuit (`totalTank == 0`) → still valid! Be sure to use `>= 0`, not `> 0`.",
        "Starting station is the last index `n - 1` → works because `i = n - 2` triggers reset to `start = n - 1`, and `i = n - 1` stays non-negative."
      ],
      commonMistake:
        "Resetting `start = start + 1` instead of `start = i + 1` (fails to skip the dead middle stations), or forgetting to check `totalTank >= 0` at the end and returning an invalid `start` when the whole trip is impossible."
    },

    /* ========================= QUESTION 340 ========================= */
    {
      number: 340,
      title: "Hand of Straights",
      difficulty: "Medium",
      statement:
        "Alice has some number of cards where `hand[i]` is the value on the `i`-th card. She wants to rearrange the cards into groups so that **each group has size `groupSize`** and consists of **`groupSize` consecutive cards** (for example, `[3, 4, 5]`). Return `true` if she can group all cards this way, and `false` otherwise.",
      example:
        "Input:  hand = [1, 2, 3, 6, 2, 3, 4, 7, 8], groupSize = 3\nOutput: true\n\nExplanation: Rearrange into [1, 2, 3], [2, 3, 4], and [6, 7, 8].",
      constraints: [
        "`1 <= hand.length <= 10^4`",
        "`0 <= hand[i] <= 10^9`",
        "`1 <= groupSize <= hand.length`"
      ],
      howToThink: [
        "**Quick divisibility check:** If `hand.length % groupSize != 0`, exact grouping is impossible — return `false` immediately.",
        "**Find the card with ZERO choices:** Look at the **smallest** remaining card `first`. It cannot be the middle or end of any consecutive straight because no smaller card exists! Therefore, **every single copy** of `first` MUST start a straight `[first, first + 1, ..., first + groupSize - 1]`.",
        "**Batch subtract for speed:** If `first` appears `count` times, you don't have to form those `count` identical groups one by one — every card from `first` to `first + groupSize - 1` must have at least `count` copies available; subtract `count` from each!",
        "**Pick the right data structure:** Because card values can reach `10^9`, use a `TreeMap<Integer, Integer>` (keeps distinct card values sorted with fast `firstKey()` lookup)."
      ],
      bruteForce: {
        approach:
          "Sort `hand`, then repeatedly scan for the smallest unused card, linearly search forward for `groupSize - 1` consecutive unused cards, and mark them used. Return `false` if any consecutive value is missing.",
        time: "O(n²)",
        space: "O(n) for used array",
        code: `import java.util.Arrays;

class Solution {
    public boolean isNStraightHand(int[] hand, int groupSize) {
        int n = hand.length;
        if (n % groupSize != 0) return false;

        Arrays.sort(hand);
        boolean[] used = new boolean[n];

        for (int i = 0; i < n; i++) {
            if (used[i]) continue;
            used[i] = true;
            int prev = hand[i];
            int formed = 1;

            for (int j = i + 1; j < n && formed < groupSize; j++) {
                if (!used[j] && hand[j] == prev + 1) {
                    used[j] = true;
                    prev = hand[j];
                    formed++;
                }
            }
            if (formed < groupSize) return false;
        }

        return true;
    }
}`
      },
      optimal: {
        approach:
          "Count all card frequencies in a `TreeMap<Integer, Integer>`. While the map is non-empty, grab `first = counts.firstKey()` and its frequency `need = counts.get(first)`. For every `card` in `[first .. first + groupSize - 1]`, verify it has at least `need` copies; subtract `need` and remove the key if its count hits `0`.",
        time: "O(n log n)",
        space: "O(n)",
        code: `import java.util.TreeMap;

class Solution {
    public boolean isNStraightHand(int[] hand, int groupSize) {
        if (hand.length % groupSize != 0) return false;

        TreeMap<Integer, Integer> counts = new TreeMap<>();
        for (int card : hand) {
            counts.put(card, counts.getOrDefault(card, 0) + 1);
        }

        while (!counts.isEmpty()) {
            int first = counts.firstKey();
            int need = counts.get(first);

            for (int card = first; card < first + groupSize; card++) {
                int avail = counts.getOrDefault(card, 0);
                if (avail < need) {
                    return false;
                }
                if (avail == need) {
                    counts.remove(card);
                } else {
                    counts.put(card, avail - need);
                }
            }
        }

        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Using `TreeMap` + batch subtraction eliminates both the repeated linear search for consecutive cards and peeling off duplicate identical groups one at a time.",
        alternatives: [
          "**Brute force scan after sorting (`O(n²)`):** Slow when all cards form long chains or when there are many duplicates.",
          "**Sorting + `HashMap`:** Also `O(n log n)` — sort the array, then loop left to right skipping cards whose count is already `0`, and subtract `need` from `[card .. card + groupSize - 1]`. Slightly lower constant factor than `TreeMap`.",
          "**Min-heap (`PriorityQueue`) + `HashMap`:** Same `O(n log n)` complexity, good alternative if you prefer heap primitives from Ch 14."
        ],
        honestNote:
          "Because every iteration of the `while` loop removes at least `groupSize` cards total (`need * groupSize`), the inner loop executes at most `n` times overall — keeping total runtime strictly `O(n log n)` even when there are tons of duplicate cards."
      },
      dryRun: {
        setup: "Trace on `hand = [1, 2, 3, 2, 3, 4]`, `groupSize = 3`.\nInitial `counts = {1:1, 2:2, 3:2, 4:1}`.",
        columns: ["Iteration", "first", "need", "Check & subtract [first..first+2]", "counts after"],
        rows: [
          ["1", "1", "1", "1:1→0 (rm), 2:2→1, 3:2→1", "{2:1, 3:1, 4:1}"],
          ["2", "2", "1", "2:1→0 (rm), 3:1→0 (rm), 4:1→0 (rm)", "{} (empty)"]
        ],
        result: "Map emptied cleanly → returns `true`."
      },
      edgeCases: [
        "`hand.length` not divisible by `groupSize` → instant `false` before allocating any map.",
        "`groupSize == 1` → every single card is its own valid group; always returns `true`.",
        "Duplicate gap like `[1, 1, 2, 3, 4, 5], groupSize = 3` → `first = 1, need = 2`, checks card `2` which only has `1 < 2` → returns `false`."
      ],
      commonMistake:
        "Forgetting to remove keys whose count hits `0` from the `TreeMap`, causing `firstKey()` to keep returning an exhausted card forever."
    },

    /* ========================= QUESTION 341 ========================= */
    {
      number: 341,
      title: "Best Time to Buy and Sell Stock II",
      difficulty: "Medium",
      statement:
        "You are given an integer array `prices` where `prices[i]` is the stock price on day `i`. On each day, you may buy and/or sell the stock, **holding at most one share at a time** (you may even sell and re-buy on the same day). Return the **maximum total profit** you can achieve.",
      example:
        "Input:  prices = [7, 1, 5, 3, 6, 4]\nOutput: 7\n\nExplanation: Buy on day 1 (price 1), sell on day 2 (price 5) → profit 4. Buy on day 3 (price 3), sell on day 4 (price 6) → profit 3. Total = 4 + 3 = 7.",
      constraints: [
        "`1 <= prices.length <= 3 * 10^4`",
        "`0 <= prices[i] <= 10^4`"
      ],
      howToThink: [
        "**Zoom in on a single rising stretch:** Suppose prices go `1 → 3 → 7`. Buying at `1` and selling at `7` earns `6`. Buying at `1` → selling at `3` (`+2`), then immediately re-buying at `3` → selling at `7` (`+4`) earns `2 + 4 = 6` — the **exact same profit**!",
        "**That breaks every climb into tiny 1-day steps:** Because you can make unlimited trades and sell/buy on the same day with zero fees, you never need to hunt for exact valleys and peaks!",
        "**Collect every upward slope, skip every downward slope:** Whenever `prices[i] > prices[i - 1]`, simply add `prices[i] - prices[i - 1]` to `profit`. If the price drops or stays flat, do nothing (stay out of the market).",
        "**Sanity-check why it can't be beaten:** Any valid buy-sell trade from `a` to `b` telescopes into the sum of consecutive day-over-day differences between `a` and `b`. Taking all positive differences strictly maximizes that sum."
      ],
      bruteForce: {
        approach:
          "Use recursion to try every possible decision on each day (holding a share vs. not holding: buy, sell, or skip) and return the maximum total profit across all sequences.",
        time: "O(2^n)",
        space: "O(n) recursion stack",
        code: `class Solution {
    public int maxProfit(int[] prices) {
        return dfs(0, false, prices);
    }

    private int dfs(int day, boolean holding, int[] prices) {
        if (day == prices.length) return 0;

        // Option 1: skip today
        int best = dfs(day + 1, holding, prices);

        // Option 2: buy or sell today
        if (holding) {
            best = Math.max(best, prices[day] + dfs(day + 1, false, prices));
        } else {
            best = Math.max(best, -prices[day] + dfs(day + 1, true, prices));
        }
        return best;
    }
}`
      },
      optimal: {
        approach:
          "Walk through `prices` starting at index `1`. Every time today's price is strictly higher than yesterday's (`prices[i] > prices[i - 1]`), add the difference `prices[i] - prices[i - 1]` to `profit`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int maxProfit(int[] prices) {
        int profit = 0;

        for (int i = 1; i < prices.length; i++) {
            if (prices[i] > prices[i - 1]) {
                profit += prices[i] - prices[i - 1];
            }
        }

        return profit;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Telescoping every multi-day climb into adjacent positive steps eliminates both the exponential trade tree and the peak/valley state machine.",
        alternatives: [
          "**Brute force recursion (`O(2^n)`):** Explores every buy/sell/skip combination; times out immediately for `n > 30`.",
          "**Valley-Peak loop:** Explicitly finds each local minimum, then the next local maximum, and adds `peak - valley`. Same `O(n)` time and `O(1)` space, just more code and edge cases.",
          "**DP (`hold` / `cash` states):** Also `O(n)` time and `O(1)` space — and importantly, DP becomes **required** as soon as the interviewer adds a transaction fee or a cooldown day!"
        ],
        honestNote:
          "Interview follow-up alert! If the interviewer adds a **transaction fee** per trade, a **cooldown** day, or a limit of **`k` transactions**, this simple greedy sum **breaks immediately** because splitting `1 → 3 → 7` would pay extra fees or waste a transaction. That is your cue to switch to state-machine DP."
      },
      dryRun: {
        setup: "Trace on `prices = [7, 1, 5, 3, 6, 4]`.",
        columns: ["i", "prices[i-1] → prices[i]", "Gain?", "Added", "profit total"],
        rows: [
          ["1", "7 → 1", "No (drop)", "0", "0"],
          ["2", "1 → 5", "Yes", "+4", "4"],
          ["3", "5 → 3", "No (drop)", "0", "4"],
          ["4", "3 → 6", "Yes", "+3", "7"],
          ["5", "6 → 4", "No (drop)", "0", "7"]
        ],
        result: "Returns `7`."
      },
      edgeCases: [
        "Strictly decreasing prices `[7, 6, 4, 3, 1]` → never enters the `if`, returns `0`.",
        "Strictly increasing prices `[1, 2, 3, 4, 5]` → sums `1 + 1 + 1 + 1 = 4` (same as `5 - 1`).",
        "Single-day array `[5]` → loop doesn't execute, returns `0`."
      ],
      commonMistake:
        "Assuming this greedy trick also works when there is a **transaction fee** or a **maximum of `k` trades** — it only holds when unlimited zero-cost trades are allowed."
    },

    /* ========================= QUESTION 342 ========================= */
    {
      number: 342,
      title: "Partition Labels",
      difficulty: "Medium",
      statement:
        "You are given a string `s` of lowercase English letters. Partition `s` into as many **contiguous** parts as possible so that **each letter appears in at most one part**. Return a list of integers representing the **size** of each part.",
      example:
        "Input:  s = \"ababcbacadefegdehijhklij\"\nOutput: [9, 7, 8]\n\nExplanation: The parts are \"ababcbaca\" (9), \"defegde\" (7), and \"hijhklij\" (8). No letter appears in more than one part.",
      constraints: [
        "`1 <= s.length <= 500`",
        "`s` consists only of lowercase English letters `'a'`–`'z'`."
      ],
      howToThink: [
        "**Ask what forces a part to stretch:** If a character `'a'` appears at index `0` and its **last occurrence** in the whole string is index `8`, then the first partition **cannot** end before index `8` — otherwise `'a'` would be split across two parts!",
        "**Precompute every letter's last index:** One fast pass fills `int[] last = new int[26]` with `last[c - 'a'] = i`.",
        "**Now run the greedy horizon trick (just like Jump Game!):** Track `start` (beginning of the current part) and `end` (the furthest `last[c]` required by any character seen in the current part). Expand `end = Math.max(end, last[s.charAt(i) - 'a'])`.",
        "**Cut the instant you catch up:** The moment `i == end`, every letter inside `[start .. end]` has finished appearing anywhere later in `s`! Cutting right now maximizes the number of parts — record `end - start + 1` and move `start = i + 1`."
      ],
      bruteForce: {
        approach:
          "At the start of each part, repeatedly scan ahead to check whether any character inside the current candidate part `[start .. end]` appears again after `end`. Keep pushing `end` rightward until no character inside appears outside.",
        time: "O(n²)",
        space: "O(1) extra",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> partitionLabels(String s) {
        List<Integer> parts = new ArrayList<>();
        int n = s.length();
        int start = 0;

        while (start < n) {
            int end = start;
            for (int i = start; i <= end; i++) {
                char ch = s.charAt(i);
                for (int j = n - 1; j > end; j--) {
                    if (s.charAt(j) == ch) {
                        end = j;
                        break;
                    }
                }
            }
            parts.add(end - start + 1);
            start = end + 1;
        }

        return parts;
    }
}`
      },
      optimal: {
        approach:
          "Precompute the last index of each lowercase letter in `int[26] last`. Then walk through `s` maintaining `start` and `end`. At each index `i`, stretch `end = Math.max(end, last[s.charAt(i) - 'a'])`. Whenever `i == end`, close the partition, add `end - start + 1`, and reset `start = i + 1`.",
        time: "O(n)",
        space: "O(1) (fixed `int[26]`, excluding output list)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> partitionLabels(String s) {
        int[] last = new int[26];
        int n = s.length();
        for (int i = 0; i < n; i++) {
            last[s.charAt(i) - 'a'] = i;
        }

        List<Integer> result = new ArrayList<>();
        int start = 0;
        int end = 0;

        for (int i = 0; i < n; i++) {
            end = Math.max(end, last[s.charAt(i) - 'a']);
            if (i == end) {
                result.add(end - start + 1);
                start = i + 1;
            }
        }

        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Precomputing `last[26]` removes the inner backward scan for every character, turning interval expansion into a crisp single-pass `O(n)` boundary sweep.",
        alternatives: [
          "**Brute force right-scan (`O(n²)`):** Repeatedly re-scans the tail of `s` to find last occurrences.",
          "**Build `[first, last]` intervals and merge them:** Very intuitive alternative! Gives the exact same partitions, just needs extra sorting/list code when a single `last[26]` scan avoids creating interval objects altogether."
        ],
        honestNote:
          "This problem is secretly **Merge Intervals** in disguise — where each letter `'a'..'z'` defines an interval `[firstIndex, lastIndex]`. Because we scan `s` left to right, the intervals are **already sorted** by start index!"
      },
      dryRun: {
        setup: "Trace on `s = \"eccbbbbdec\"`.\n`last`: `'e'→8, 'c'→9, 'b'→6, 'd'→7`.",
        columns: ["i", "char", "last[char]", "end after", "i == end?"],
        rows: [
          ["0", "e", "8", "8", "No"],
          ["1", "c", "9", "9", "No"],
          ["2..6", "b", "6", "9", "No"],
          ["7", "d", "7", "9", "No"],
          ["8", "e", "8", "9", "No"],
          ["9", "c", "9", "9", "Yes! Add `9 - 0 + 1 = 10`"]
        ],
        result: "Returns `[10]` (the whole string must stay one part because `'c'` spans index 1 to 9 and `'e'` spans 0 to 8)."
      },
      edgeCases: [
        "All distinct characters `\"abcd\"` → cuts at every index, returns `[1, 1, 1, 1]`.",
        "Single character `\"z\"` → returns `[1]`.",
        "Same first and last character `\"abca\"` → forced into one single part `[4]`."
      ],
      commonMistake:
        "Recording `end - start` instead of `end - start + 1` (off-by-one length error), or updating `start = i` instead of `start = i + 1` when starting the next partition."
    },

    /* ========================= QUESTION 343 ========================= */
    {
      number: 343,
      title: "Valid Parenthesis String",
      difficulty: "Medium",
      statement:
        "Given a string `s` containing only `'('`, `')'`, and `'*'`, return `true` if `s` is valid. A `'*'` may be treated as a single `'('`, a single `')'`, or an **empty string** `\"\"`. Standard rules apply: every `'('` must match a later `')'`, and you can never have more `')'` than `'('` in any prefix.",
      example:
        "Input:  s = \"(**))\"\nOutput: true\n\nExplanation: Treat the '**' as '(' to get \"(())\", which is valid.",
      constraints: [
        "`1 <= s.length <= 100`",
        "`s[i]` is `'('`, `')'`, or `'*'`."
      ],
      howToThink: [
        "**Why a single counter isn't enough:** Every `'*'` creates 3 choices (`+1`, `-1`, `0`), so instead of one exact count of open `'('` characters, there is a **contiguous range** of possible open counts: `[minOpen, maxOpen]`!",
        "**Update both ends of the range for each character:**\n  - `'('` → both `minOpen` and `maxOpen` go `+1`.\n  - `')'` → both `minOpen` and `maxOpen` go `-1`.\n  - `'*'` → best case turns into `'('` (`maxOpen++`), worst/smallest case turns into `')'` (`minOpen--`), and `\"\"` stays in between automatically!",
        "**Two golden invariants:**\n  1. If `maxOpen < 0` at any point, even turning every `'*'` into `'('` gives too many `')'` → return `false` immediately.\n  2. If `minOpen < 0`, clamp `minOpen = 0`! We can never carry a negative open count forward — any choice branch that dropped below `0` is simply discarded (just pick `\"\"` instead of `')'` for an earlier `'*'`).",
        "**Check the end:** After scanning the whole string, `s` is valid if and only if `0` is inside `[minOpen, maxOpen]`, which simplifies to `minOpen == 0` (since we already guaranteed `maxOpen >= 0`)."
      ],
      bruteForce: {
        approach:
          "Recursively replace each `'*'` with `'('`, `')'`, and `\"\"`, tracking the running `open` balance. Immediately prune any branch where `open < 0`. Return `true` if any branch ends with `open == 0`.",
        time: "O(3^n) worst case",
        space: "O(n) recursion stack",
        code: `class Solution {
    public boolean checkValidString(String s) {
        return dfs(0, 0, s);
    }

    private boolean dfs(int i, int open, String s) {
        if (open < 0) return false;
        if (i == s.length()) return open == 0;

        char ch = s.charAt(i);
        if (ch == '(') {
            return dfs(i + 1, open + 1, s);
        } else if (ch == ')') {
            return dfs(i + 1, open - 1, s);
        } else {
            // Try '*', as '(', as ')', or as empty
            return dfs(i + 1, open + 1, s)
                || dfs(i + 1, open - 1, s)
                || dfs(i + 1, open, s);
        }
    }
}`
      },
      optimal: {
        approach:
          "Maintain the feasible interval `[minOpen, maxOpen]` of unmatched `'('` counts in one pass. Return `false` immediately if `maxOpen < 0`, clamp `minOpen` to `0` if it dips negative, and check `minOpen == 0` at the end.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public boolean checkValidString(String s) {
        int minOpen = 0; // smallest possible unmatched '(' count
        int maxOpen = 0; // largest possible unmatched '(' count

        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch == '(') {
                minOpen++;
                maxOpen++;
            } else if (ch == ')') {
                minOpen--;
                maxOpen--;
            } else { // ch == '*'
                minOpen--; // treat '*' as ')'
                maxOpen++; // treat '*' as '('
            }

            if (maxOpen < 0) {
                return false; // too many ')' even in the most optimistic case
            }
            if (minOpen < 0) {
                minOpen = 0; // discard invalid negative prefixes (treat '*' as "")
            }
        }

        return minOpen == 0;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Tracking the interval endpoints `[minOpen, maxOpen]` collapses `3^n` branching states into just two integers updated in `O(1)` per character.",
        alternatives: [
          "**Brute force branching (`O(3^n)`):** Times out on strings of all `'*'` (even at `n = 25`!).",
          "**Two stacks (indices of `'('` and `'*'`):** Match `')'` with `'('` first (saving flexible `'*'`), then match leftover `'('` only with later `'*'` (`starIdx > openIdx`). `O(n)` time, `O(n)` space — also very popular and intuitive!"
        ],
        honestNote:
          "Notice the parity subtlety: you might wonder whether `minOpen = 0` is guaranteed reachable even though `'*'` changes open count by `-1`, `0`, or `+1`. Because `0` is also allowed (empty string `\"\"`), the valid open counts have **no parity gaps** — it truly is every integer in `[minOpen, maxOpen]`!"
      },
      dryRun: {
        setup: "Trace on `s = \"(*))\"`.",
        columns: ["i", "char", "raw [min, max]", "Check / clamp", "Final [min, max]"],
        rows: [
          ["0", "(", "[1, 1]", "ok", "[1, 1]"],
          ["1", "*", "[0, 2]", "ok", "[0, 2]"],
          ["2", ")", "[-1, 1]", "clamp min → 0", "[0, 1]"],
          ["3", ")", "[-1, 0]", "clamp min → 0", "[0, 0]"]
        ],
        result: "`minOpen == 0` → returns `true`."
      },
      edgeCases: [
        "`\")(\"` → at `i = 0`, `maxOpen = -1 < 0` → immediately returns `false`.",
        "`\"(((*\"` → ends with `[2, 4]`, `minOpen = 2 != 0` → returns `false`.",
        "`\"***\"` → stays `[0, 3]`, ends with `minOpen == 0` → returns `true`.",
        "`\"*(\"` → at `i = 0`: `[0, 1]`; at `i = 1`: `[1, 2]` → `minOpen = 1 != 0`, returns `false` (a `'*'` before `'('` cannot close it!)."
      ],
      commonMistake:
        "Clamping `minOpen` to `0` is right, **but** returning `false` when `minOpen < 0` is wrong! On `\"(*)\"`, `minOpen` legitimately dips to `-1` if you tried turning `'*'` into `')'` — you simply shouldn't make that choice. Only `maxOpen < 0` means failure."
    },

    /* ========================= QUESTION 344 ========================= */
    {
      number: 344,
      title: "Two City Scheduling",
      difficulty: "Medium",
      statement:
        "A company is interviewing `2n` people. You are given an array `costs` of length `2n`, where `costs[i] = [aCost, bCost]` is the cost to fly person `i` to City A or City B. Return the **minimum total cost** to fly **exactly `n` people to City A** and **exactly `n` people to City B**.",
      example:
        "Input:  costs = [[10, 20], [30, 200], [400, 50], [30, 20]]\nOutput: 110\n\nExplanation: Person 0 → A (10), Person 1 → A (30), Person 2 → B (50), Person 3 → B (20). Total = 10 + 30 + 50 + 20 = 110.",
      constraints: [
        "`2 <= costs.length <= 100` (always even, equal to `2n`)",
        "`1 <= aCost, bCost <= 1000`"
      ],
      howToThink: [
        "**Avoid the classic trap:** Do NOT pick the cheaper city for each person independently — that might send 3 people to City A and 1 to City B! And do NOT just sort by `aCost` alone (`[30, 200]` looks the same as `[30, 20]`, even though sending `[30, 200]` to B costs 170 **more**!).",
        "**Reframe as sending everyone to City B first:** Pay `sum(bCost)` for all `2n` people. Now you MUST switch **exactly `n` people** from City B to City A.",
        "**Compute the exact price change of switching person `i`:** Switching person `i` from B to A changes the total cost by `aCost - bCost` (negative = huge savings! positive = extra penalty).",
        "**The greedy move becomes blindingly obvious:** Sort everyone ascending by `aCost - bCost`! Give the **first `n` people** (smallest/most negative `aCost - bCost`) to City A, and the **last `n` people** to City B."
      ],
      bruteForce: {
        approach:
          "Recursively assign each person to City A (if `countA < n`) or City B (if `countB < n`) and keep the minimum total cost across all valid balanced splits.",
        time: "O(2^(2n)) (specifically C(2n, n) subsets)",
        space: "O(n) recursion stack",
        code: `class Solution {
    public int twoCitySchedCost(int[][] costs) {
        int n = costs.length / 2;
        return dfs(0, 0, 0, n, costs);
    }

    private int dfs(int i, int countA, int countB, int n, int[][] costs) {
        if (i == costs.length) return 0;

        int best = Integer.MAX_VALUE / 2;
        if (countA < n) {
            best = Math.min(best, costs[i][0] + dfs(i + 1, countA + 1, countB, n, costs));
        }
        if (countB < n) {
            best = Math.min(best, costs[i][1] + dfs(i + 1, countA, countB + 1, n, costs));
        }
        return best;
    }
}`
      },
      optimal: {
        approach:
          "Sort `costs` ascending by opportunity cost `a[0] - a[1]` (how much cheaper City A is relative to City B). Send the first `n` people to City A and the remaining `n` people to City B.",
        time: "O(n log n)",
        space: "O(log n) for sort stack",
        code: `import java.util.Arrays;

class Solution {
    public int twoCitySchedCost(int[][] costs) {
        Arrays.sort(costs, (p1, p2) ->
            Integer.compare(p1[0] - p1[1], p2[0] - p2[1])
        );

        int n = costs.length / 2;
        int total = 0;

        for (int i = 0; i < n; i++) {
            total += costs[i][0];     // first n go to City A
            total += costs[i + n][1]; // last n go to City B
        }

        return total;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting by the relative difference `aCost - bCost` removes all subset branching (and avoids an `O(n²)` DP table), locking in the exact optimal exchange in one sort.",
        alternatives: [
          "**Brute force recursion:** Exponential `C(2n, n)` — already over `10^28` subsets when `2n = 100`!",
          "**Greedy by smallest `Math.min(a, b)` first:** Works if you sort by `|a - b|` descending (biggest penalty for choosing the worse city first), assigning each person to their cheaper city until one city hits `n`. Sorting by `a - b` is shorter and cleaner.",
          "**DP (`dp[i][countA]`):** `O(n²)` time and space; unnecessary once you spot the refund/difference trick."
        ],
        honestNote:
          "This **\"pick a baseline, then sort by swap delta\"** trick is a staple interview superpower. Any time you have two balanced buckets and per-item costs `[costA, costB]`, compute `costA - costB` first!"
      },
      dryRun: {
        setup: "Trace on `costs = [[10, 20], [30, 200], [400, 50], [30, 20]]` (`n = 2`).",
        columns: ["Person [A, B]", "diff (A - B)", "Sorted position", "Assigned City", "Cost added"],
        rows: [
          ["[30, 200]", "-170", "0 (< 2)", "City A", "30"],
          ["[10, 20]", "-10", "1 (< 2)", "City A", "10"],
          ["[30, 20]", "+10", "2 (>= 2)", "City B", "20"],
          ["[400, 50]", "+350", "3 (>= 2)", "City B", "50"]
        ],
        result: "Total = `30 + 10 + 20 + 50 = 110`."
      },
      edgeCases: [
        "Every person is strictly cheaper in City A (e.g., `[[10, 100], [20, 50]]`) → both diffs are negative, yet the most negative diff (`-90`) goes to A and `-30` goes to B for optimal cost `10 + 50 = 60`.",
        "Identical diffs (ties) → any tie order yields the exact same total cost.",
        "Minimum size `2n = 2` → sends index `0` to A and index `1` to B after sorting."
      ],
      commonMistake:
        "Sorting by raw `aCost` (`p[0]`) instead of the **difference** `aCost - bCost` (`p[0] - p[1]`), or sorting by `bCost - aCost` descending without flipping which half goes to City A vs. City B."
    },

    /* ========================= QUESTION 345 ========================= */
    {
      number: 345,
      title: "Candy",
      difficulty: "Hard",
      statement:
        "There are `n` children standing in a line, each with a rating in `ratings`. Give candies to the children following two rules: (1) every child must have **at least 1 candy**, and (2) children with a **strictly higher rating** than an immediate neighbor must get **more candies** than that neighbor. Return the **minimum total candies** needed.",
      example:
        "Input:  ratings = [1, 0, 2]\nOutput: 5\n\nExplanation: Give [2, 1, 2] candies. Child 0 > Child 1 (2 > 1), Child 2 > Child 1 (2 > 1). Total = 5.",
      constraints: [
        "`1 <= ratings.length <= 2 * 10^4`",
        "`0 <= ratings[i] <= 2 * 10^4`"
      ],
      howToThink: [
        "**Split the two-sided rule into two one-sided rules:** Trying to satisfy both left and right neighbors simultaneously in one pass gets messy when slopes reverse at peaks and valleys. Instead, satisfy them **one direction at a time**!",
        "**Pass 1 (Left → Right):** Ignore right neighbors! Start everyone with `1` candy. If `ratings[i] > ratings[i - 1]`, set `candies[i] = candies[i - 1] + 1`. Now **every left-neighbor rule** is satisfied with the minimum possible values.",
        "**Pass 2 (Right → Left):** Walk backward from `n - 2` down to `0`. If `ratings[i] > ratings[i + 1]`, child `i` must have **at least** `candies[i + 1] + 1`. Use **`Math.max(candies[i], candies[i + 1] + 1)`** so you NEVER shrink a value that Pass 1 needed!",
        "**Check equal ratings:** The rule says **strictly higher** rating! So equal adjacent ratings (`ratings = [1, 2, 2]`) do NOT need more candies than each other — `[1, 2, 1]` is completely valid!"
      ],
      bruteForce: {
        approach:
          "Start everyone with `1` candy. Repeatedly sweep the whole array fixing any neighbor violation (`candies[i] = candies[i - 1] + 1` or `candies[i] = candies[i + 1] + 1`) until a full pass makes zero changes.",
        time: "O(n²) worst case (e.g., strictly decreasing array)",
        space: "O(n)",
        code: `import java.util.Arrays;

class Solution {
    public int candy(int[] ratings) {
        int n = ratings.length;
        int[] candies = new int[n];
        Arrays.fill(candies, 1);

        boolean changed = true;
        while (changed) {
            changed = false;
            for (int i = 0; i < n; i++) {
                if (i > 0 && ratings[i] > ratings[i - 1] && candies[i] <= candies[i - 1]) {
                    candies[i] = candies[i - 1] + 1;
                    changed = true;
                }
                if (i < n - 1 && ratings[i] > ratings[i + 1] && candies[i] <= candies[i + 1]) {
                    candies[i] = candies[i + 1] + 1;
                    changed = true;
                }
            }
        }

        int total = 0;
        for (int c : candies) total += c;
        return total;
    }
}`
      },
      optimal: {
        approach:
          "Allocate `int[] candies = new int[n]` filled with `1`. Run a left-to-right pass setting `candies[i] = candies[i - 1] + 1` whenever `ratings[i] > ratings[i - 1]`. Then run a right-to-left pass updating `candies[i] = Math.max(candies[i], candies[i + 1] + 1)` whenever `ratings[i] > ratings[i + 1]`. Sum `candies`.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.Arrays;

class Solution {
    public int candy(int[] ratings) {
        int n = ratings.length;
        int[] candies = new int[n];
        Arrays.fill(candies, 1);

        // Pass 1: satisfy left-neighbor rule
        for (int i = 1; i < n; i++) {
            if (ratings[i] > ratings[i - 1]) {
                candies[i] = candies[i - 1] + 1;
            }
        }

        // Pass 2: satisfy right-neighbor rule without breaking Pass 1
        for (int i = n - 2; i >= 0; i--) {
            if (ratings[i] > ratings[i + 1]) {
                candies[i] = Math.max(candies[i], candies[i + 1] + 1);
            }
        }

        int total = 0;
        for (int c : candies) {
            total += c;
        }
        return total;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Decoupling the constraint into one left-to-right pass and one right-to-left pass eliminates the `O(n)` repeated relaxation rounds, guaranteeing exact optimality in two clean linear sweeps.",
        alternatives: [
          "**Iterative relaxation (`O(n²)`):** On a strictly decreasing array `[10000, 9999, ..., 1]`, each sweep only propagates increases slowly — times out for `n = 2 * 10^4`.",
          "**Single-pass slope counting (`O(n)` time, `O(1)` space):** Tracks lengths of rising (`up`) and falling (`down`) runs and adjusts peaks. Mention it as a follow-up bonus, though the two-pass array is far less error-prone under interview pressure.",
          "**Min-heap by rating (`O(n log n)`):** Assign each child in increasing rating order (`1 + max of smaller neighbors`). Valid, just slower than two linear passes."
        ],
        honestNote:
          "Remember why `Math.max` is mandatory in Pass 2: a peak child sitting between a long rising slope on the left (`candies[i] = 5`) and a short drop on the right (`candies[i + 1] = 1`) must keep `5`, NOT get overwritten down to `2`!"
      },
      dryRun: {
        setup: "Trace on `ratings = [1, 3, 4, 5, 2]`.",
        columns: ["Stage", "i=0 (1)", "i=1 (3)", "i=2 (4)", "i=3 (5)", "i=4 (2)"],
        rows: [
          ["Init", "1", "1", "1", "1", "1"],
          ["After L→R pass", "1", "2", "3", "4", "1"],
          ["After R→L pass", "1", "2", "3", "max(4, 2) = 4", "1"]
        ],
        result: "Sum = `1 + 2 + 3 + 4 + 1 = 11`."
      },
      edgeCases: [
        "All equal ratings `[5, 5, 5, 5]` → neither `>` condition triggers, returns `4`.",
        "Strictly decreasing `[5, 4, 3, 2, 1]` → L→R leaves `[1, 1, 1, 1, 1]`, R→L builds `[5, 4, 3, 2, 1]`, returns `15`.",
        "Plateau in the middle `[1, 2, 2, 1]` → gives `[1, 2, 2, 1]` (sum `6`); equal neighbors don't force bumps!",
        "Single child `[7]` → returns `1`."
      ],
      commonMistake:
        "Overwriting `candies[i] = candies[i + 1] + 1` in the right-to-left pass instead of using `Math.max(candies[i], candies[i + 1] + 1)`, which breaks the left-neighbor guarantee at mountain peaks."
    },

    /* ========================= QUESTION 346 ========================= */
    {
      number: 346,
      title: "IPO",
      difficulty: "Hard",
      statement:
        "You can finish **at most `k` distinct projects** to maximize your final capital. You start with initial capital `w`. Project `i` requires at least `capital[i]` capital to start (the capital is **not spent**, just required!) and adds `profits[i]` pure profit to `w` when finished. Return your **maximum possible final capital** after completing at most `k` projects.",
      example:
        "Input:  k = 2, w = 0, profits = [1, 2, 3], capital = [0, 1, 1]\nOutput: 4\n\nExplanation: Start with w = 0; only project 0 (cap 0) is unlocked → pick it, w becomes 1. Now projects 1 and 2 (cap 1) are unlocked → pick project 2 (profit 3), w becomes 4.",
      constraints: [
        "`1 <= k <= 10^5`",
        "`0 <= w <= 10^9`",
        "`n == profits.length == capital.length`, `1 <= n <= 10^5`",
        "`0 <= profits[i] <= 10^4`",
        "`0 <= capital[i] <= 10^9`"
      ],
      howToThink: [
        "**Notice the one-way growth:** `profits[i] >= 0`, so your capital `w` **only ever increases**! Once a project becomes affordable (`capital[i] <= w`), it stays unlocked forever.",
        "**Find the greedy rule:** Among all **currently unlocked** projects you haven't done yet, which one should you pick? Always pick the one with the **highest `profits[i]`**! Because capital is never consumed, grabbing the biggest profit strictly maximizes your `w` — which both boosts your final total AND unlocks the widest set of future projects.",
        "**Why two heaps (`PriorityQueue`, Ch 14) fit like a glove:**\n  1. **Min-Heap `minCapital`:** Holds all locked projects ordered by `capital` ascending so we can pop every newly affordable project as `w` rises.\n  2. **Max-Heap `maxProfit`:** Holds the `profit` of every unlocked project so we can grab the single best one in `O(log n)` time!",
        "**Repeat up to `k` rounds:** Move every project with `capital <= w` from `minCapital` into `maxProfit`. If `maxProfit` is empty, nothing else can ever be unlocked — `break` early! Otherwise pop the max profit and add it to `w`."
      ],
      bruteForce: {
        approach:
          "Repeat `k` times: scan all `n` projects that aren't used yet and have `capital[i] <= w`, pick the one with the largest `profits[i]`, mark it used, and add its profit to `w`.",
        time: "O(k * n)",
        space: "O(n) for used array",
        code: `class Solution {
    public int findMaximizedCapital(int k, int w, int[] profits, int[] capital) {
        int n = profits.length;
        boolean[] used = new boolean[n];

        for (int round = 0; round < k; round++) {
            int bestIdx = -1;
            for (int i = 0; i < n; i++) {
                if (!used[i] && capital[i] <= w) {
                    if (bestIdx == -1 || profits[i] > profits[bestIdx]) {
                        bestIdx = i;
                    }
                }
            }
            if (bestIdx == -1) break; // no affordable project left
            used[bestIdx] = true;
            w += profits[bestIdx];
        }

        return w;
    }
}`
      },
      optimal: {
        approach:
          "Combine **Greedy** with **Two Heaps** (`PriorityQueue` from Chapter 14). Put every project `{capital[i], profits[i]}` into a min-heap ordered by `capital`. Keep a max-heap of unlocked profits. For up to `k` rounds, transfer all projects with `capital <= w` from `minCapital` to `maxProfit`; if `maxProfit` is empty, break early; otherwise add `maxProfit.poll()` to `w`.",
        time: "O(n log n) (each project enters and leaves each heap at most once)",
        space: "O(n)",
        code: `import java.util.Collections;
import java.util.PriorityQueue;

class Solution {
    public int findMaximizedCapital(int k, int w, int[] profits, int[] capital) {
        int n = profits.length;

        // Min-heap of locked projects ordered by required capital ascending
        PriorityQueue<int[]> minCapital = new PriorityQueue<>(
            (a, b) -> Integer.compare(a[0], b[0])
        );
        for (int i = 0; i < n; i++) {
            minCapital.offer(new int[] { capital[i], profits[i] });
        }

        // Max-heap of profits for all currently affordable projects
        PriorityQueue<Integer> maxProfit = new PriorityQueue<>(
            Collections.reverseOrder()
        );

        for (int round = 0; round < k; round++) {
            // Unlock every project we can now afford
            while (!minCapital.isEmpty() && minCapital.peek()[0] <= w) {
                maxProfit.offer(minCapital.poll()[1]);
            }

            // Stuck: no affordable projects remain
            if (maxProfit.isEmpty()) {
                break;
            }

            // Greedily pick the highest-profit unlocked project
            w += maxProfit.poll();
        }

        return w;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The two-heap pipeline eliminates the `O(n)` rescan on every single round: `minCapital` feeds newly affordable items monotonically into `maxProfit`, so every project is processed at most once in `O(log n)`.",
        alternatives: [
          "**Brute force scan (`O(k * n)`):** Up to `10^10` iterations when `k = n = 10^5` — guaranteed TLE.",
          "**Sort `int[][] projects` by capital + one max-heap:** Same `O(n log n)` asymptotic time and slightly lower memory/constant factor than `minCapital` (one pointer `idx++` replaces the first heap). Both are top-tier interview solutions; two heaps showcases Ch 14 cleanly."
        ],
        honestNote:
          "Watch out for the phrasing trap: **you do NOT subtract `capital[i]` from `w`!** Think of `capital[i]` as a minimum balance requirement (like a bank tier), not a ticket price. Also note that `k` can be larger than `n` — the `if (maxProfit.isEmpty()) break;` guard handles it safely."
      },
      dryRun: {
        setup: "Trace on `k = 3, w = 0, profits = [1, 2, 3], capital = [0, 1, 2]`.\n`minCapital`: `[(0, 1), (1, 2), (2, 3)]`, `maxProfit`: `[]`.",
        columns: ["round", "w before", "Unlocked → maxProfit", "Picked profit", "w after"],
        rows: [
          ["0", "0", "pop (0, 1) → maxProfit = [1]", "1", "1"],
          ["1", "1", "pop (1, 2) → maxProfit = [2]", "2", "3"],
          ["2", "3", "pop (2, 3) → maxProfit = [3]", "3", "6"]
        ],
        result: "Completed `k = 3` rounds → returns `6`."
      },
      edgeCases: [
        "Initial `w` cannot afford ANY project (e.g., `w = 0, capital = [1, 2]`) → `maxProfit` stays empty on round 0, breaks and returns `w` (`0`).",
        "`k > n` (e.g., `k = 10, n = 2`) → after completing both projects, `maxProfit` is empty and loop breaks cleanly.",
        "Huge `w` (`10^9`) plus `10^5` projects of profit `10^4` → max sum is `2 * 10^9`, fits in signed 32-bit `int` (max `2,147,483,647`), though mention `long` if constraints ever grow.",
        "Zero-profit projects (`profits[i] == 0`) → still valid; picking them leaves `w` unchanged."
      ],
      commonMistake:
        "Subtracting `capital[i]` from `w` when picking a project, forgetting to check `if (maxProfit.isEmpty()) break;` (causing `NullPointerException` when unboxing `null` from `poll()`), or resetting/re-filling `maxProfit` every round instead of keeping previously unlocked projects inside it."
    }
  ]
};
