/* ==========================================================================
   Chapter 4: Prefix Sum (Questions 99–120)
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[4] = {
  intro: {
    whatItIs: [
      "A **prefix sum** is a running total you build once from left to right so you can answer any contiguous range sum query in `O(1)` time. Instead of adding `nums[l] + nums[l+1] + ... + nums[r]` over and over, you simply subtract two precomputed totals: `prefix[r + 1] - prefix[l]`.",
      "The same core idea scales to four powerhouse interview patterns: **1D prefix/suffix totals** (balance points, products without division), **2D prefix sums** (instant rectangle sums), **Prefix Sum + HashMap** (counting or finding subarrays that hit a target sum or divisibility rule — even with negative numbers where Sliding Window breaks), and the **Difference Array** (the reverse of prefix sum: apply many range updates in `O(1)` each, then take one prefix sum at the end)."
    ],
    clues: [
      "The problem asks for many **range sums** on an array or **submatrix sums** on a static grid.",
      "You need to **count** subarrays or find the **longest** subarray with sum equal to `k`, sum divisible by `k`, or equal counts of `0`s and `1`s — especially when elements can be **negative** or **zero**.",
      "You need to compare the **left side vs. right side** of an index (pivot, balance, split, product except self).",
      "Multiple **range updates** (add `val` to `[l, r]`) are applied first, and you only need the final array or peak overlap afterward — that screams **Difference Array**.",
      "The brute force repeats the exact same sum inside nested loops (`O(n²)` or `O(n³)`), turning a single subtraction into a full scan."
    ],
    templateSummary:
      "Use `prefix[0] = 0` (length `n + 1`) so every range `[l, r]` uses one clean subtraction without special-casing `l == 0`. For subarray target sums, store prefix sum counts (or earliest index) in a `HashMap` seeded with `(0, 1)` or `(0, -1)`. For batch range updates, stamp `diff[l] += val` and `diff[r + 1] -= val`, then take a running sum.",
    javaTemplate: `import java.util.*;

class PrefixSumTemplates {
    // Pattern A: 1D Prefix Sum (range sum [l, r] in O(1))
    public int[] buildPrefix(int[] nums) {
        int[] prefix = new int[nums.length + 1];
        for (int i = 0; i < nums.length; i++) {
            prefix[i + 1] = prefix[i] + nums[i];
        }
        return prefix;
    }

    public int rangeSum(int[] prefix, int l, int r) {
        return prefix[r + 1] - prefix[l];
    }

    // Pattern B: Prefix Sum + HashMap (count subarrays summing to k)
    public int countSubarraysWithSumK(int[] nums, int k) {
        Map<Integer, Integer> freq = new HashMap<>();
        freq.put(0, 1); // empty prefix before index 0
        int running = 0, count = 0;
        for (int num : nums) {
            running += num;
            count += freq.getOrDefault(running - k, 0);
            freq.put(running, freq.getOrDefault(running, 0) + 1);
        }
        return count;
    }

    // Pattern C: 2D Prefix Sum (rectangle (r1,c1) to (r2,c2) in O(1))
    public int[][] build2DPrefix(int[][] mat) {
        int m = mat.length, n = mat[0].length;
        int[][] pref = new int[m + 1][n + 1];
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                pref[r + 1][c + 1] = mat[r][c]
                        + pref[r][c + 1]
                        + pref[r + 1][c]
                        - pref[r][c];
            }
        }
        return pref;
    }

    public int rectSum(int[][] pref, int r1, int c1, int r2, int c2) {
        return pref[r2 + 1][c2 + 1]
                - pref[r1][c2 + 1]
                - pref[r2 + 1][c1]
                + pref[r1][c1];
    }

    // Pattern D: Difference Array (many [l, r] += val updates, then sweep)
    public int[] applyRangeUpdates(int n, int[][] updates) {
        int[] diff = new int[n + 1];
        for (int[] u : updates) {
            int l = u[0], r = u[1], val = u[2];
            diff[l] += val;
            diff[r + 1] -= val;
        }
        int[] ans = new int[n];
        int running = 0;
        for (int i = 0; i < n; i++) {
            running += diff[i];
            ans[i] = running;
        }
        return ans;
    }
}`,
    templateNotes: [
      "**Why `n + 1` length?** Putting a leading `0` at `prefix[0]` means `prefix[r + 1] - prefix[l]` works identically whether `l == 0` or `l > 0` — no messy `if (l == 0)` branch.",
      "**Seed the HashMap carefully:** For *counting* subarrays, seed `freq.put(0, 1)`. For *longest* subarray, seed `firstIndex.put(0, -1)` and only insert a prefix sum if it is **not already present**.",
      "**Negative modulo in Java:** `-1 % 5` evaluates to `-1`, not `4`. Normalize remainders with `((sum % k) + k) % k` whenever negative sums are possible.",
      "**Inclusive vs. exclusive Difference Array bounds:** If an update covers `[l, r]` *inclusive*, subtract at `r + 1`. If an interval ends at `r` *exclusive* (like a passenger exiting at stop `to` in *Car Pooling*), subtract directly at `r`.",
      "**Watch integer overflow:** When values can hit `10^9` or arrays are long, switch running totals from `int` to `long`."
    ]
  },

  questions: [
    /* ========================= QUESTION 99 ========================= */
    {
      number: 99,
      title: "Running Sum of 1d Array",
      difficulty: "Easy",
      statement:
        "Given an integer array `nums`, return the **running sum** of `nums`, defined as `runningSum[i] = nums[0] + nums[1] + ... + nums[i]`.",
      example:
        "Input:  nums = [1, 2, 3, 4]\nOutput: [1, 3, 6, 10]\n\nExplanation: Running sums are [1, 1+2, 1+2+3, 1+2+3+4].",
      constraints: [
        "`1 <= nums.length <= 1000`",
        "`-10^6 <= nums[i] <= 10^6`"
      ],
      howToThink: [
        "**Read the definition closely:** `runningSum[i]` is simply `runningSum[i - 1] + nums[i]` — everything before index `i` was already summed on the previous step.",
        "**Spot the wasted work in brute force:** Re-adding `nums[0..i]` from scratch at every index repeats almost all of the additions from `i - 1`.",
        "**Ask the interviewer:** Should I return a new array to avoid mutating the input, or is modifying `nums` in place preferred for `O(1)` extra space?",
        "**Reach the idea:** Keep a single loop starting at index `1` (or maintain a `total` variable into a fresh `ans` array) and carry the previous sum forward."
      ],
      bruteForce: {
        approach:
          "Allocate an output array `ans`. For each index `i`, run an inner loop from `0` to `i` summing all elements from the start of the array and store the result in `ans[i]`.",
        time: "O(n²)",
        space: "O(n) for the output array (O(1) auxiliary)",
        code: `class Solution {
    public int[] runningSum(int[] nums) {
        int[] ans = new int[nums.length];
        for (int i = 0; i < nums.length; i++) {
            int sum = 0;
            for (int j = 0; j <= i; j++) {
                sum += nums[j];
            }
            ans[i] = sum;
        }
        return ans;
    }
}`
      },
      optimal: {
        approach:
          "Build a fresh result array `ans` in one pass. Keep a running accumulator `sum` (or set `ans[0] = nums[0]` and compute `ans[i] = ans[i - 1] + nums[i]`). Keeping `nums` unmodified is safer in production code while still achieving `O(n)` time and `O(1)` extra space beyond the required output.",
        time: "O(n)",
        space: "O(n) for output (O(1) extra)",
        code: `class Solution {
    public int[] runningSum(int[] nums) {
        int[] ans = new int[nums.length];
        ans[0] = nums[0];
        for (int i = 1; i < nums.length; i++) {
            ans[i] = ans[i - 1] + nums[i];
        }
        return ans;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Carrying the previous total forward removes the inner `0..i` loop completely, turning `O(n²)` repeated additions into one addition per element.",
        alternatives: [
          "**Brute force nested loops (`O(n²)`):** Unnecessarily recomputes the prefix sum at every step.",
          "**HashMap / Sliding Window:** Not needed because there are no lookups or shrinking windows — every element simply accumulates once."
        ],
        honestNote:
          "If the interviewer explicitly allows mutating `nums`, you can update `nums[i] += nums[i - 1]` in place and avoid allocating `ans` altogether. Either way, check overflow if constraints ever exceed `int`."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 2, 3, 4]`. Initialize `ans[0] = 1`.",
        columns: ["i", "nums[i]", "ans[i - 1]", "ans[i] = ans[i-1] + nums[i]"],
        rows: [
          ["0", "1", "—", "`1` (initialized)"],
          ["1", "2", "1", "`1 + 2 = 3`"],
          ["2", "3", "3", "`3 + 3 = 6`"],
          ["3", "4", "6", "`6 + 4 = 10`"]
        ],
        result: "Returns `[1, 3, 6, 10]`."
      },
      edgeCases: [
        "Single element `[7]` → loop does not run; returns `[7]`.",
        "Negative numbers `[-3, 1, -2]` → returns `[-3, -2, -4]` (running sum can decrease).",
        "Max magnitude `1000` elements of `10^6` → max sum is `10^9`, which fits safely inside a 32-bit signed `int` (`~2.14 * 10^9`)."
      ],
      commonMistake:
        "Starting the loop at `i = 0` and accessing `ans[i - 1]`, which immediately throws an `ArrayIndexOutOfBoundsException`."
    },

    /* ========================= QUESTION 100 ========================= */
    {
      number: 100,
      title: "Range Sum Query - Immutable",
      difficulty: "Easy",
      statement:
        "Implement the `NumArray` class that takes an integer array `nums` in its constructor and answers up to `10^4` calls to `sumRange(left, right)`, returning the sum of elements between indices `left` and `right` **inclusive**.",
      example:
        "Input:\n  NumArray([ -2, 0, 3, -5, 2, -1 ])\n  sumRange(0, 2) -> 1   (-2 + 0 + 3)\n  sumRange(2, 5) -> -1  (3 + -5 + 2 + -1)\n  sumRange(0, 5) -> -3  (-2 + 0 + 3 - 5 + 2 - 1)",
      constraints: [
        "`1 <= nums.length <= 10^4`",
        "`-10^5 <= nums[i] <= 10^5`",
        "`0 <= left <= right < nums.length`",
        "At most `10^4` calls to `sumRange`."
      ],
      howToThink: [
        "**Notice the word *Immutable*:** `nums` never changes after construction. That is a giant hint to precompute once in the constructor.",
        "**Do the math on queries:** Up to `10^4` queries on length `10^4` means summing `[left, right]` per query takes `10^8` operations.",
        "**Ask the interviewer:** Will the array ever receive point updates? (If yes, prefix sum becomes slow to update; if no, prefix sum is unbeatable.)",
        "**Reach the idea:** Store `prefix` of length `n + 1` where `prefix[i]` is the sum of the first `i` elements (`nums[0..i-1]`). Then `sumRange(left, right) = prefix[right + 1] - prefix[left]`."
      ],
      bruteForce: {
        approach:
          "Store a reference to `nums` in the constructor. On every `sumRange(left, right)` call, loop from `left` to `right` and add up the elements.",
        time: "O(1) build, O(n) per query (O(q * n) total)",
        space: "O(1) extra space",
        code: `class NumArray {
    private final int[] nums;

    public NumArray(int[] nums) {
        this.nums = nums;
    }

    public int sumRange(int left, int right) {
        int sum = 0;
        for (int i = left; i <= right; i++) {
            sum += nums[i];
        }
        return sum;
    }
}`
      },
      optimal: {
        approach:
          "Precompute a 1-shifted prefix sum array `prefix` of size `nums.length + 1` in the constructor (`prefix[0] = 0`). Each query then performs a single subtraction `prefix[right + 1] - prefix[left]` in `O(1)` time.",
        time: "O(n) build, O(1) per query (O(n + q) total)",
        space: "O(n)",
        code: `class NumArray {
    private final int[] prefix;

    public NumArray(int[] nums) {
        prefix = new int[nums.length + 1];
        for (int i = 0; i < nums.length; i++) {
            prefix[i + 1] = prefix[i] + nums[i];
        }
    }

    public int sumRange(int left, int right) {
        return prefix[right + 1] - prefix[left];
    }
}`
      },
      whyThisPattern: {
        removes:
          "Spending `O(n)` once in the constructor eliminates the `O(n)` loop inside every single `sumRange` call, dropping total runtime from `O(q * n)` to `O(n + q)`.",
        alternatives: [
          "**Looping per query (`O(q * n)`):** Fine for 1 or 2 queries, slow when `q` and `n` are both `10^4`.",
          "**HashMap of all `(left, right)` pairs:** Wastes `O(n²)` time and memory when a `O(n)` array already answers every pair in `O(1)`."
        ],
        honestNote:
          "If there were only **one** query, brute force would actually beat prefix sum in space (`O(1)` vs `O(n)`) with the same `O(n)` time. Precomputation pays off specifically because queries repeat on immutable data."
      },
      dryRun: {
        setup: "Build on `nums = [-2, 0, 3, -5, 2, -1]` → `prefix = [0, -2, -2, 1, -4, -2, -3]`.",
        columns: ["Query", "prefix[right + 1]", "prefix[left]", "Result"],
        rows: [
          ["`sumRange(0, 2)`", "`prefix[3] = 1`", "`prefix[0] = 0`", "`1 - 0 = 1`"],
          ["`sumRange(2, 5)`", "`prefix[6] = -3`", "`prefix[2] = -2`", "`-3 - (-2) = -1`"],
          ["`sumRange(0, 5)`", "`prefix[6] = -3`", "`prefix[0] = 0`", "`-3 - 0 = -3`"],
          ["`sumRange(3, 3)`", "`prefix[4] = -4`", "`prefix[3] = 1`", "`-4 - 1 = -5`"]
        ],
        result: "Every range query finishes in a single subtraction."
      },
      edgeCases: [
        "`left == 0` → `prefix[0]` is `0`, so the formula returns `prefix[right + 1]` cleanly without an `if` check.",
        "`left == right` (single element) → `prefix[i + 1] - prefix[i]` equals `nums[i]`.",
        "Large bounds: max sum is `10^4 * 10^5 = 10^9`, which fits in `int`. Note `nums` mutation after construction does not corrupt `prefix` because we copied sums."
      ],
      commonMistake:
        "Using `prefix` of length `n` and writing `prefix[right] - prefix[left - 1]`, forgetting to handle `left == 0` or writing `prefix[right] - prefix[left]` (which accidentally excludes `nums[left]`)."
    },

    /* ========================= QUESTION 101 ========================= */
    {
      number: 101,
      title: "Find Pivot Index",
      difficulty: "Easy",
      statement:
        "Given an integer array `nums`, return the **leftmost pivot index** — an index `i` where the sum of all elements strictly to the **left** of `i` equals the sum of all elements strictly to the **right** of `i`. If `i == 0`, the left sum is `0`; if `i == n - 1`, the right sum is `0`. Return `-1` if no pivot index exists.",
      example:
        "Input:  nums = [1, 7, 3, 6, 5, 6]\nOutput: 3\n\nExplanation: Left of index 3 is 1 + 7 + 3 = 11. Right of index 3 is 5 + 6 = 11.",
      constraints: [
        "`1 <= nums.length <= 10^4`",
        "`-1000 <= nums[i] <= 1000`"
      ],
      howToThink: [
        "**Watch out for negatives:** Elements can be negative, so you **cannot** use Two Pointers from both ends and move the smaller sum side — adding a negative number shrinks the sum!",
        "**Use the total sum identity:** For any index `i`, `leftSum + nums[i] + rightSum == totalSum`.",
        "**Isolate `rightSum`:** That immediately gives `rightSum = totalSum - leftSum - nums[i]` — no extra array needed!",
        "**Reach the idea:** First compute `totalSum` in one pass. Then scan left to right tracking `leftSum`; the first index where `leftSum == totalSum - leftSum - nums[i]` is the leftmost pivot."
      ],
      bruteForce: {
        approach:
          "For each index `i`, run one loop from `0` to `i - 1` to compute `leftSum` and another loop from `i + 1` to `n - 1` to compute `rightSum`. Return the first `i` where both sums are equal.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int pivotIndex(int[] nums) {
        for (int i = 0; i < nums.length; i++) {
            int leftSum = 0, rightSum = 0;
            for (int l = 0; l < i; l++) leftSum += nums[l];
            for (int r = i + 1; r < nums.length; r++) rightSum += nums[r];
            if (leftSum == rightSum) {
                return i;
            }
        }
        return -1;
    }
}`
      },
      optimal: {
        approach:
          "Compute `totalSum` first. Then walk from left to right keeping `leftSum` (sum strictly before `i`). At index `i`, compute `rightSum = totalSum - leftSum - nums[i]`. Check equality *before* adding `nums[i]` to `leftSum`, because the pivot element itself belongs to neither side.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int pivotIndex(int[] nums) {
        int totalSum = 0;
        for (int num : nums) {
            totalSum += num;
        }

        int leftSum = 0;
        for (int i = 0; i < nums.length; i++) {
            int rightSum = totalSum - leftSum - nums[i];
            if (leftSum == rightSum) {
                return i;
            }
            leftSum += nums[i];
        }
        return -1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Knowing `totalSum` up front removes both inner loops: `leftSum` grows in `O(1)` per step and `rightSum` is derived by one subtraction.",
        alternatives: [
          "**Two Pointers converging from both ends:** Fails completely when `nums` contains negative numbers (e.g., `[-1, -1, -1, 0, 1, 1]`).",
          "**Full `prefix[]` and `suffix[]` arrays (`O(n)` space):** Works cleanly too, and is good intuition, though a scalar `totalSum` and `leftSum` give the exact same answer in `O(1)` space."
        ],
        honestNote:
          "This same equation can be written as `2 * leftSum + nums[i] == totalSum`, avoiding even creating `rightSum` — and note that scanning left to right guarantees we return the **leftmost** valid pivot."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 7, 3, 6, 5, 6]`. First pass gives `totalSum = 28`.",
        columns: ["i", "nums[i]", "leftSum (before)", "rightSum = 28 - left - nums[i]", "Match?"],
        rows: [
          ["0", "1", "0", "`28 - 0 - 1 = 27`", "No → `leftSum = 1`"],
          ["1", "7", "1", "`28 - 1 - 7 = 20`", "No → `leftSum = 8`"],
          ["2", "3", "8", "`28 - 8 - 3 = 17`", "No → `leftSum = 11`"],
          ["3", "6", "11", "`28 - 11 - 6 = 11`", "**Yes!** Return `3`"]
        ],
        result: "Returns `3`."
      },
      edgeCases: [
        "Pivot at index `0`: e.g., `[2, 1, -1]` → `totalSum = 2`, at `i = 0`, `leftSum = 0`, `rightSum = 2 - 0 - 2 = 0` → returns `0`.",
        "Pivot at last index `n - 1`: e.g., `[1, -1, 5]` → returns `2`.",
        "All zeros `[0, 0, 0]` → returns `0` (leftmost).",
        "No pivot exists `[1, 2, 3]` → returns `-1`."
      ],
      commonMistake:
        "Updating `leftSum += nums[i]` *before* comparing with `rightSum`, or forgetting to subtract `nums[i]` when computing `rightSum`. Both accidentally include the pivot element on one side."
    },

    /* ========================= QUESTION 102 ========================= */
    {
      number: 102,
      title: "Find the Highest Altitude",
      difficulty: "Easy",
      statement:
        "A biker starts a trip at point `0` with altitude `0`. You are given an integer array `gain` of length `n` where `gain[i]` is the net change in altitude between point `i` and point `i + 1`. Return the **highest altitude** reached during the entire trip (including the starting point `0`).",
      example:
        "Input:  gain = [-5, 1, 5, 0, -7]\nOutput: 1\n\nExplanation: Altitudes are [0, -5, -4, 1, 1, -6]. The maximum is 1.",
      constraints: [
        "`1 <= gain.length <= 100`",
        "`-100 <= gain[i] <= 100`"
      ],
      howToThink: [
        "**Translate the story into array math:** You have the differences between consecutive points, so the altitude at each point is simply the **prefix sum** of `gain` starting from `0`.",
        "**Don't forget point 0:** The trip starts at altitude `0`. Even if every step goes downhill, the highest altitude is `0`, not a negative number!",
        "**Do we need to store the whole altitude array?** No — we only need the maximum value seen so far, so two scalar variables (`altitude` and `maxAltitude`) are enough."
      ],
      bruteForce: {
        approach:
          "Build an explicit `altitudes` array of length `n + 1` where `altitudes[0] = 0` and each entry is computed by summing `gain[0..i-1]`, then scan `altitudes` for the maximum.",
        time: "O(n²)",
        space: "O(n)",
        code: `class Solution {
    public int largestAltitude(int[] gain) {
        int[] alt = new int[gain.length + 1];
        alt[0] = 0;
        for (int i = 1; i <= gain.length; i++) {
            int sum = 0;
            for (int j = 0; j < i; j++) {
                sum += gain[j];
            }
            alt[i] = sum;
        }
        int best = alt[0];
        for (int a : alt) {
            best = Math.max(best, a);
        }
        return best;
    }
}`
      },
      optimal: {
        approach:
          "Track the running prefix sum in `altitude` (starting at `0`) and track `maxAltitude` (also starting at `0`). On each `g` in `gain`, add `g` to `altitude` and update `maxAltitude = Math.max(maxAltitude, altitude)`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int largestAltitude(int[] gain) {
        int altitude = 0;
        int maxAltitude = 0;
        for (int g : gain) {
            altitude += g;
            if (altitude > maxAltitude) {
                maxAltitude = altitude;
            }
        }
        return maxAltitude;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Maintaining a running prefix sum removes both the repeated inner sum and the extra `alt[]` array, solving the problem in a single pass with `O(1)` memory.",
        alternatives: [
          "**Storing the prefix array (`O(n)` time, `O(n)` space):** Totally valid, just uses unnecessary memory since we only want the maximum.",
          "**Sorting `gain`:** Wrong! Reordering elevation changes alters the intermediate running sums."
        ],
        honestNote:
          "This is the simplest example of a **streaming prefix sum** — whenever you only need an aggregate (max, min, count) over prefix sums, you never need to allocate the array."
      },
      dryRun: {
        setup: "Trace on `gain = [-5, 1, 5, 0, -7]` with `altitude = 0`, `maxAltitude = 0`.",
        columns: ["Step", "g", "altitude (after)", "maxAltitude"],
        rows: [
          ["Start", "—", "0", "0"],
          ["1", "-5", "-5", "0"],
          ["2", "1", "-4", "0"],
          ["3", "5", "1", "1"],
          ["4", "0", "1", "1"],
          ["5", "-7", "-6", "1"]
        ],
        result: "Returns `1`."
      },
      edgeCases: [
        "All negative gains `[-4, -3, -2]` → altitudes are `[0, -4, -7, -9]`; returns `0` (not `-4`).",
        "Single positive gain `[10]` → returns `10`.",
        "All zeros `[0, 0, 0]` → returns `0`."
      ],
      commonMistake:
        "Initializing `maxAltitude = Integer.MIN_VALUE` instead of `0`. If all gains are negative, you forget that the biker *started* at altitude `0` and wrongly return a negative value."
    },

    /* ========================= QUESTION 103 ========================= */
    {
      number: 103,
      title: "Left and Right Sum Differences",
      difficulty: "Easy",
      statement:
        "Given a 0-indexed integer array `nums` of length `n`, return an array `answer` of length `n` where `answer[i] = |leftSum[i] - rightSum[i]|`. Here `leftSum[i]` is the sum of elements strictly to the left of `i` (`0` if none), and `rightSum[i]` is the sum of elements strictly to the right of `i` (`0` if none).",
      example:
        "Input:  nums = [10, 4, 8, 3]\nOutput: [15, 1, 11, 22]\n\nExplanation:\nleftSum  = [0, 10, 14, 22]\nrightSum = [15, 11, 3, 0]\n|diff|   = [15, 1, 11, 22]",
      constraints: [
        "`1 <= nums.length <= 1000`",
        "`1 <= nums[i] <= 10^5`"
      ],
      howToThink: [
        "**Recognize the twin of *Find Pivot Index*:** Instead of checking where `leftSum == rightSum`, we record `Math.abs(leftSum - rightSum)` at every index.",
        "**Reuse total sum:** Compute `totalSum` once. While walking left to right, `rightSum = totalSum - leftSum - nums[i]` — no need to allocate separate `left[]` and `right[]` arrays!",
        "**Order of updates matters:** At index `i`, compute `rightSum` and `answer[i]` *before* adding `nums[i]` to `leftSum`."
      ],
      bruteForce: {
        approach:
          "For each index `i`, compute `leftSum` with a loop over `0..i-1` and `rightSum` with a loop over `i+1..n-1`, then store `Math.abs(leftSum - rightSum)` in `answer[i]`.",
        time: "O(n²)",
        space: "O(n) for output (O(1) extra)",
        code: `class Solution {
    public int[] leftRightDifference(int[] nums) {
        int n = nums.length;
        int[] answer = new int[n];
        for (int i = 0; i < n; i++) {
            int left = 0, right = 0;
            for (int l = 0; l < i; l++) left += nums[l];
            for (int r = i + 1; r < n; r++) right += nums[r];
            answer[i] = Math.abs(left - right);
        }
        return answer;
    }
}`
      },
      optimal: {
        approach:
          "First sum all elements into `totalSum`. Then iterate from `i = 0` to `n - 1` keeping `leftSum`. At each index, `rightSum = totalSum - leftSum - nums[i]`, fill `answer[i] = Math.abs(leftSum - rightSum)`, and then add `nums[i]` to `leftSum`.",
        time: "O(n)",
        space: "O(n) for output (O(1) extra)",
        code: `class Solution {
    public int[] leftRightDifference(int[] nums) {
        int n = nums.length;
        int[] answer = new int[n];
        int totalSum = 0;
        for (int num : nums) {
            totalSum += num;
        }

        int leftSum = 0;
        for (int i = 0; i < n; i++) {
            int rightSum = totalSum - leftSum - nums[i];
            answer[i] = Math.abs(leftSum - rightSum);
            leftSum += nums[i];
        }
        return answer;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Combining `totalSum` with a running `leftSum` replaces two inner summation loops with `O(1)` arithmetic and avoids allocating two helper arrays.",
        alternatives: [
          "**Explicit `left[]` and `right[]` arrays (`O(n)` time, `O(n)` extra space):** Very readable and great to sketch first on a whiteboard, then optimize to scalars.",
          "**Brute force nested loops (`O(n²)`):** Re-adds the exact same prefixes and suffixes repeatedly."
        ],
        honestNote:
          "Instead of `totalSum`, you could also initialize `rightSum = totalSum` and do `rightSum -= nums[i]` at the start of each iteration — same math, slightly less to type."
      },
      dryRun: {
        setup: "Trace on `nums = [10, 4, 8, 3]`. First pass gives `totalSum = 25`.",
        columns: ["i", "nums[i]", "leftSum", "rightSum", "answer[i] = |L - R|"],
        rows: [
          ["0", "10", "0", "`25 - 0 - 10 = 15`", "`|0 - 15| = 15`"],
          ["1", "4", "10", "`25 - 10 - 4 = 11`", "`|10 - 11| = 1`"],
          ["2", "8", "14", "`25 - 14 - 8 = 3`", "`|14 - 3| = 11`"],
          ["3", "3", "22", "`25 - 22 - 3 = 0`", "`|22 - 0| = 22`"]
        ],
        result: "Returns `[15, 1, 11, 22]`."
      },
      edgeCases: [
        "Single element `[1]` → `leftSum = 0`, `rightSum = 0` → returns `[0]`.",
        "All identical elements `[5, 5, 5]` → returns `[10, 0, 10]`.",
        "Max sum is `1000 * 10^5 = 10^8`, which fits safely inside `int`."
      ],
      commonMistake:
        "Including `nums[i]` inside `leftSum` or `rightSum`, or forgetting `Math.abs(...)` when `rightSum > leftSum`."
    },

    /* ========================= QUESTION 104 ========================= */
    {
      number: 104,
      title: "Minimum Value to Get Positive Step by Step Sum",
      difficulty: "Easy",
      statement:
        "Given an array of integers `nums`, choose the **minimum positive** integer `startValue` (`startValue >= 1`) such that as you add each element of `nums` from left to right, the step-by-step running sum is **always at least `1`**.",
      example:
        "Input:  nums = [-3, 2, -3, 4, 2]\nOutput: 5\n\nExplanation: Prefix sums of nums are [-3, -1, -4, 0, 2]. The lowest dip is -4. Starting at 1 - (-4) = 5 keeps the lowest point at 1.",
      constraints: [
        "`1 <= nums.length <= 100`",
        "`-100 <= nums[i] <= 100`"
      ],
      howToThink: [
        "**Shift the entire curve up:** Starting with `startValue` simply adds `startValue` to **every** prefix sum of `nums`: `startValue + prefix[i] >= 1` for all `i`.",
        "**Focus only on the worst dip:** If the **smallest** prefix sum satisfies `startValue + minPrefix >= 1`, every other step is automatically `>= 1` too.",
        "**Solve the inequality:** `startValue >= 1 - minPrefix`. Also remember `startValue` must be at least `1` (positive).",
        "**Reach the trick:** Initialize `minPrefix = 0`! Then if all prefix sums are positive, `1 - 0 = 1` automatically handles the positive requirement with no extra `if` statement."
      ],
      bruteForce: {
        approach:
          "Try `startValue = 1, 2, 3, ...` one by one. For each candidate, simulate adding `nums[0..n-1]`; the first `startValue` whose running sum never drops below `1` is the answer.",
        time: "O(n * M) where M is the answer (worst case ~100 * n)",
        space: "O(1)",
        code: `class Solution {
    public int minStartValue(int[] nums) {
        int startValue = 1;
        while (true) {
            int sum = startValue;
            boolean valid = true;
            for (int num : nums) {
                sum += num;
                if (sum < 1) {
                    valid = false;
                    break;
                }
            }
            if (valid) return startValue;
            startValue++;
        }
    }
}`
      },
      optimal: {
        approach:
          "Walk through `nums` once computing the running sum `prefixSum` and tracking `minPrefix = Math.min(minPrefix, prefixSum)` starting from `minPrefix = 0`. Return `1 - minPrefix` so that even at the deepest dip, the shifted total equals `1`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int minStartValue(int[] nums) {
        int prefixSum = 0;
        int minPrefix = 0;
        for (int num : nums) {
            prefixSum += num;
            if (prefixSum < minPrefix) {
                minPrefix = prefixSum;
            }
        }
        return 1 - minPrefix;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Recognizing that `startValue` shifts every prefix sum equally removes the outer trial-and-error loop completely, jumping straight to the exact minimum value in one pass.",
        alternatives: [
          "**Trying `startValue = 1, 2, ...`:** Slow if `nums` had huge negative numbers like `-10^9` (though small constraints here let it pass).",
          "**Binary Search on the answer:** Works in `O(n log M)` time, completely overkill when direct algebra gives `O(n)`."
        ],
        honestNote:
          "Initializing `minPrefix = 0` is a classic clean trick — it guarantees `minPrefix <= 0`, so `1 - minPrefix >= 1` holds even when every number in `nums` is positive."
      },
      dryRun: {
        setup: "Trace on `nums = [-3, 2, -3, 4, 2]` with `prefixSum = 0`, `minPrefix = 0`.",
        columns: ["i", "nums[i]", "prefixSum", "minPrefix"],
        rows: [
          ["0", "-3", "-3", "-3"],
          ["1", "2", "-1", "-3"],
          ["2", "-3", "-4", "-4"],
          ["3", "4", "0", "-4"],
          ["4", "2", "2", "-4"]
        ],
        result: "Returns `1 - (-4) = 5`."
      },
      edgeCases: [
        "All positive `[1, 2, 3]` → `minPrefix` stays `0`, returns `1 - 0 = 1` (minimum positive integer).",
        "Starts with `0` or dips to `0` `[0, -1, 1]` → `minPrefix = -1`, returns `2`.",
        "Single negative `[-5]` → `minPrefix = -5`, returns `6` (`6 + (-5) = 1`)."
      ],
      commonMistake:
        "Initializing `minPrefix = Integer.MAX_VALUE` and returning `1 - minPrefix`, which returns a negative number when all prefix sums are positive (or returning `-minPrefix` instead of `1 - minPrefix`, letting the sum hit `0` instead of `1`)."
    },

    /* ========================= QUESTION 105 ========================= */
    {
      number: 105,
      title: "Sum of All Odd Length Subarrays",
      difficulty: "Easy",
      statement:
        "Given an array of positive integers `arr`, return the **sum of all possible odd-length subarrays** of `arr`. A subarray is a contiguous subsequence of the array.",
      example:
        "Input:  arr = [1, 4, 2, 5, 3]\nOutput: 58\n\nExplanation:\nLength 1: [1]=1, [4]=4, [2]=2, [5]=5, [3]=3 (sum 15)\nLength 3: [1,4,2]=7, [4,2,5]=11, [2,5,3]=10 (sum 28)\nLength 5: [1,4,2,5,3]=15 (sum 15)\nTotal = 15 + 28 + 15 = 58.",
      constraints: [
        "`1 <= arr.length <= 100`",
        "`1 <= arr[i] <= 1000`"
      ],
      howToThink: [
        "**Start with what is slow in brute force:** Looping over every start `l`, every odd end `r`, and then looping `k` from `l` to `r` to sum that subarray takes `O(n³)` time.",
        "**Kill the innermost loop with Prefix Sum:** Build `prefix` of size `n + 1`. Now any odd-length subarray `[l, r]` sums in `O(1)` via `prefix[r + 1] - prefix[l]`, dropping time immediately to `O(n²)`.",
        "**Push further (interview bonus):** How many odd-length subarrays include element `arr[i]`? Total subarrays containing `i` is `(i + 1) * (n - i)`. Roughly half of them have odd length: `((i + 1) * (n - i) + 1) / 2`! That gives an `O(n)` time, `O(1)` space solution."
      ],
      bruteForce: {
        approach:
          "Enumerate every start index `l`, every end index `r` such that `r - l + 1` is odd (`r = l, l + 2, l + 4, ...`), and run a third loop from `l` to `r` to add up the elements.",
        time: "O(n³)",
        space: "O(1)",
        code: `class Solution {
    public int sumOddLengthSubarrays(int[] arr) {
        int n = arr.length;
        int total = 0;
        for (int l = 0; l < n; l++) {
            for (int r = l; r < n; r += 2) {
                for (int k = l; k <= r; k++) {
                    total += arr[k];
                }
            }
        }
        return total;
    }
}`
      },
      optimal: {
        approach:
          "Use a prefix sum array `prefix` of length `n + 1` so every odd-length subarray `[l, r]` (stepping `r` by `2` starting from `l`) is added in `O(1)` using `prefix[r + 1] - prefix[l]`. This directly uses the Chapter 4 template and runs in `O(n²)`; see the note below for the `O(n)` counting bonus.",
        time: "O(n²)",
        space: "O(n)",
        code: `class Solution {
    public int sumOddLengthSubarrays(int[] arr) {
        int n = arr.length;
        int[] prefix = new int[n + 1];
        for (int i = 0; i < n; i++) {
            prefix[i + 1] = prefix[i] + arr[i];
        }

        int total = 0;
        for (int l = 0; l < n; l++) {
            for (int r = l; r < n; r += 2) {
                total += prefix[r + 1] - prefix[l];
            }
        }
        return total;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The prefix sum array removes the innermost `k = l..r` summation loop, reducing `O(n³)` work to `O(n²)` with 4 lines of setup.",
        alternatives: [
          "**Brute force triple loop (`O(n³)`):** Re-adds overlapping subarrays from scratch.",
          "**Math contribution formula (`O(n)` time, `O(1)` space):** Each index `i` sits in `total = (i + 1) * (n - i)` subarrays, and `(total + 1) / 2` of them have odd length — so `sum += arr[i] * ((total + 1) / 2)`."
        ],
        honestNote:
          "In an interview, start with the clean `O(n²)` prefix sum solution (easy to prove bug-free on the spot), and then mention the `O(n)` contribution formula: `oddCount = ((i + 1) * (n - i) + 1) / 2`. Note that odd-length counts round **up** when `total` is odd (for example, `n = 1` has `1` total subarray, and `(1 + 1) / 2 = 1` odd)."
      },
      dryRun: {
        setup: "Trace prefix sum on `arr = [1, 4, 2, 5, 3]` → `prefix = [0, 1, 5, 7, 12, 15]`.",
        columns: ["l", "Odd ends r", "Subarray sums (prefix[r+1] - prefix[l])", "Running total"],
        rows: [
          ["0", "0, 2, 4", "`1`, `7`, `15` (sum 23)", "23"],
          ["1", "1, 3", "`4`, `11` (sum 15)", "38"],
          ["2", "2, 4", "`2`, `10` (sum 12)", "50"],
          ["3", "3", "`5`", "55"],
          ["4", "4", "`3`", "58"]
        ],
        result: "Returns `58`."
      },
      edgeCases: [
        "Single element `[10]` → only `l = 0, r = 0`; returns `10`.",
        "Two elements `[1, 2]` → no length-2 subarray counted; returns `1 + 2 = 3`.",
        "Check contribution formula on `[1, 4, 2, 5, 3]`: odd counts are `[3, 4, 5, 4, 3]`, dot product = `3 + 16 + 10 + 20 + 9 = 58`!"
      ],
      commonMistake:
        "Looping `r` by `1` instead of `2` (accidentally including even-length subarrays) or forgetting `+ 1` inside `((i + 1) * (n - i) + 1) / 2` when using the math trick."
    },

    /* ========================= QUESTION 106 ========================= */
    {
      number: 106,
      title: "Points That Intersect With Cars",
      difficulty: "Easy",
      statement:
        "You are given a 0-indexed 2D integer array `nums` representing the coordinates of parked cars on a number line. Each car `nums[i] = [start_i, end_i]` covers every integer point from `start_i` to `end_i` **inclusive**. Return the total number of distinct integer points covered by **at least one** car.",
      example:
        "Input:  nums = [[3, 6], [1, 5], [4, 7]]\nOutput: 7\n\nExplanation: The cars cover points {1, 2, 3, 4, 5, 6, 7}, which is 7 integer points.",
      constraints: [
        "`1 <= nums.length <= 100`",
        "`nums[i].length == 2`",
        "`1 <= start_i <= end_i <= 100`"
      ],
      howToThink: [
        "**Look at the coordinate bounds:** `1 <= start_i <= end_i <= 100`. That tiny range screams for a fixed-size **Difference Array**!",
        "**Think about range updates:** Each car `[start, end]` adds `+1` to every integer point in `[start, end]`. Instead of looping through every point inside `[start, end]`, mark only the endpoints: `diff[start]++` and `diff[end + 1]--`.",
        "**Sweep once:** Take the running prefix sum `active` from point `1` to `100`. Whenever `active > 0`, at least one car covers that integer point."
      ],
      bruteForce: {
        approach:
          "Use a `HashSet<Integer>` (or `boolean[101]`). For every car `[start, end]`, loop through every integer `p` from `start` to `end` and mark `p` as covered. Return the number of distinct covered points.",
        time: "O(n * R) where R is max coordinate (100)",
        space: "O(R)",
        code: `import java.util.HashSet;
import java.util.List;
import java.util.Set;

class Solution {
    public int numberOfPoints(List<List<Integer>> nums) {
        Set<Integer> covered = new HashSet<>();
        for (List<Integer> car : nums) {
            for (int p = car.get(0); p <= car.get(1); p++) {
                covered.add(p);
            }
        }
        return covered.size();
    }
}`
      },
      optimal: {
        approach:
          "Allocate a difference array `diff` of size `102` (indices `0..101`, since `end + 1` can be `101`). For each car `[start, end]`, do `diff[start]++` and `diff[end + 1]--`. Sweep from `1` to `100` maintaining running count `active += diff[i]`; count every `i` where `active > 0`.",
        time: "O(n + R) where R = 100",
        space: "O(R)",
        code: `import java.util.List;

class Solution {
    public int numberOfPoints(List<List<Integer>> nums) {
        int[] diff = new int[102];
        for (List<Integer> car : nums) {
            int start = car.get(0);
            int end = car.get(1);
            diff[start]++;
            diff[end + 1]--;
        }

        int active = 0;
        int covered = 0;
        for (int p = 1; p <= 100; p++) {
            active += diff[p];
            if (active > 0) {
                covered++;
            }
        }
        return covered;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The difference array replaces the inner `start..end` fill loop with two `O(1)` endpoint marks, scaling cleanly even if there were `10^5` wide intervals across a bounded coordinate line.",
        alternatives: [
          "**HashSet of every point (`O(n * R)`):** Fine when `R = 100`, slow if `n = 10^5` and `R = 10^5`.",
          "**Sorting + merging intervals (`O(n log n)` time, `O(1)` extra space):** Much better if coordinates jumped up to `10^9` where an array cannot fit in memory."
        ],
        honestNote:
          "Always tell the interviewer the trade-off: **Difference Array** wins when coordinates are small and bounded (`1..100`), while **Sort & Merge Intervals** wins when coordinates can be huge (`10^9`)."
      },
      dryRun: {
        setup: "Trace on `nums = [[3, 6], [1, 5], [4, 7]]`. Marks: `diff[1]=+1, diff[3]=+1, diff[4]=+1, diff[6]=-1, diff[7]=-1, diff[8]=-1`.",
        columns: ["Point p", "diff[p]", "active (prefix sum)", "covered count"],
        rows: [
          ["1", "+1", "1", "1"],
          ["2", "0", "1", "2"],
          ["3", "+1", "2", "3"],
          ["4", "+1", "3", "4"],
          ["5", "0", "3", "5"],
          ["6", "-1", "2", "6"],
          ["7", "-1", "1", "7"],
          ["8", "-1", "0", "7"]
        ],
        result: "Returns `7`."
      },
      edgeCases: [
        "Car ending at `100` (`[98, 100]`) → writes `diff[101]--`, which is why the array size MUST be `102` (not `101`).",
        "Single-point car `[5, 5]` → `diff[5]++`, `diff[6]--`, so only point `5` has `active == 1`.",
        "Touching cars `[1, 3]` and `[3, 5]` → at point `3`, `diff[3]` gets `+1` (new car) and `diff[4]` gets `-1` (first car ends); `active` counts point `3` once, returning `5`."
      ],
      commonMistake:
        "Writing `diff[end]--` instead of `diff[end + 1]--` (drops the last covered point of every car!) or allocating `new int[101]` and crashing when `end == 100`."
    },

    /* ========================= QUESTION 107 ========================= */
    {
      number: 107,
      title: "Check if All the Integers in a Range Are Covered",
      difficulty: "Easy",
      statement:
        "You are given a 2D integer array `ranges` where `ranges[i] = [start_i, end_i]` represents an **inclusive** interval, along with two integers `left` and `right`. Return `true` if **every** integer `x` with `left <= x <= right` is covered by at least one interval in `ranges`; otherwise return `false`.",
      example:
        "Input:  ranges = [[1, 2], [3, 4], [5, 6]], left = 2, right = 5\nOutput: true\n\nExplanation: 2 is covered by [1,2], 3 and 4 by [3,4], and 5 by [5,6].",
      constraints: [
        "`1 <= ranges.length <= 50`",
        "`1 <= start_i <= end_i <= 50`",
        "`1 <= left <= right <= 50`"
      ],
      howToThink: [
        "**Notice the identical pattern to Q106:** Every value is bounded between `1` and `50`, and we have multiple inclusive intervals `[start, end]` covering integer points.",
        "**Mark only interval boundaries:** Build `diff = new int[52]`. For each range, `diff[start]++` and `diff[end + 1]--`.",
        "**Sweep from `1` (not `left`!):** You must start accumulating `active += diff[p]` at `p = 1` so intervals that started *before* `left` are counted when you reach `[left, right]`. Once `p >= left`, if `active == 0` return `false` immediately."
      ],
      bruteForce: {
        approach:
          "For every integer `x` from `left` to `right`, scan all intervals in `ranges` to check whether at least one satisfies `start <= x && x <= end`. Return `false` as soon as any `x` is uncovered.",
        time: "O((right - left + 1) * n)",
        space: "O(1)",
        code: `class Solution {
    public boolean isCovered(int[][] ranges, int left, int right) {
        for (int x = left; x <= right; x++) {
            boolean covered = false;
            for (int[] range : ranges) {
                if (x >= range[0] && x <= range[1]) {
                    covered = true;
                    break;
                }
            }
            if (!covered) {
                return false;
            }
        }
        return true;
    }
}`
      },
      optimal: {
        approach:
          "Use a difference array `diff` of length `52` to record all interval starts and ends (`+1` at `start`, `-1` at `end + 1`). Sweep `p` from `1` up to `right`, accumulating `active += diff[p]`. Whenever `p >= left` and `active == 0`, return `false`. If the loop completes, return `true`.",
        time: "O(n + right)",
        space: "O(R) where R = 52",
        code: `class Solution {
    public boolean isCovered(int[][] ranges, int left, int right) {
        int[] diff = new int[52];
        for (int[] range : ranges) {
            diff[range[0]]++;
            diff[range[1] + 1]--;
        }

        int active = 0;
        for (int p = 1; p <= right; p++) {
            active += diff[p];
            if (p >= left && active == 0) {
                return false;
            }
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The difference array avoids re-scanning every interval for every integer inside `[left, right]`, turning repeated membership checks into one linear sweep.",
        alternatives: [
          "**Brute force nested loops (`O(R * n)`):** Very simple and fast enough for `n <= 50, R <= 50`, good to mention as a quick baseline.",
          "**Sort and advance `left` (`O(n log n)` time, `O(1)` extra space):** Works even when coordinates reach `10^9` — whenever an interval satisfies `start <= left && left <= end`, jump `left = end + 1`."
        ],
        honestNote:
          "For tiny fixed bounds (`<= 50`), difference array is clean, linear, and branch-light. If an interviewer asks 'what if `left, right` go up to `10^9`?', pivot immediately to sorting the intervals and advancing `left`."
      },
      dryRun: {
        setup: "Trace on `ranges = [[1, 2], [3, 4], [5, 6]], left = 2, right = 5`. Marks: `diff[1]=+1, diff[3]=0 (-1+1), diff[5]=0 (-1+1), diff[7]=-1`.",
        columns: ["Point p", "diff[p]", "active", "Check (if p >= 2)"],
        rows: [
          ["1", "+1", "1", "Skip (`p < left`)"],
          ["2", "0", "1", "`active > 0` ✓"],
          ["3", "0", "1", "`active > 0` ✓"],
          ["4", "0", "1", "`active > 0` ✓"],
          ["5", "0", "1", "`active > 0` ✓"]
        ],
        result: "Loop finishes with no gap; returns `true`."
      },
      edgeCases: [
        "Interval ends right at `50` (`[40, 50]`) → `diff[51]--` requires array size `52`.",
        "Single point query `left == right == 5` covered by `[1, 10]` → sweep builds `active = 1` at `p = 1`, stays `1` at `p = 5`, returns `true`.",
        "Gap between touching-looking ranges `[1, 2]` and `[4, 5]` with `[left, right] = [2, 4]` → at `p = 3`, `active = 0`, returns `false`."
      ],
      commonMistake:
        "Starting the sweep loop at `p = left` instead of `p = 1` — that completely misses intervals that started before `left` and extend through `left` (like `[1, 10]` when `left = 5`)."
    },

    /* ========================= QUESTION 108 ========================= */
    {
      number: 108,
      title: "Subarray Sum Equals K",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums` and an integer `k`, return the **total number of contiguous subarrays** whose sum equals `k`.",
      example:
        "Input:  nums = [1, 1, 1], k = 2\nOutput: 2\n\nExplanation: Subarrays [1, 1] at indices (0..1) and (1..2) both sum to 2.",
      constraints: [
        "`1 <= nums.length <= 2 * 10^4`",
        "`-1000 <= nums[i] <= 1000`",
        "`-10^7 <= k <= 10^7`"
      ],
      howToThink: [
        "**First, rule out Sliding Window:** Elements can be **negative** and **zero**! Expanding a window does not guarantee the sum increases, and shrinking does not guarantee it decreases.",
        "**Rewrite the subarray sum with prefix sums:** A subarray `(i..j]` sums to `k` if and only if `prefix[j] - prefix[i] == k`, which rearranges to **`prefix[i] == prefix[j] - k`**.",
        "**Think like *Two Sum*:** As we walk forward with running total `sum`, ask: *how many earlier prefix sums equal `sum - k`?* Every such earlier prefix creates one valid subarray ending right here!",
        "**Don't forget the empty prefix:** Seed the `HashMap` with `freq.put(0, 1)` so subarrays starting at index `0` (where `sum == k`, so `sum - k == 0`) are counted automatically."
      ],
      bruteForce: {
        approach:
          "Fix each starting index `i`, then extend `j` from `i` to `n - 1` updating a running `sum`. Whenever `sum == k`, increment `count`.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int subarraySum(int[] nums, int k) {
        int count = 0;
        for (int i = 0; i < nums.length; i++) {
            int sum = 0;
            for (int j = i; j < nums.length; j++) {
                sum += nums[j];
                if (sum == k) {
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
          "Maintain a running prefix sum `sum` and a `HashMap<Integer, Integer> freq` mapping each prefix sum seen so far to how many times it has appeared. Seed `freq.put(0, 1)`. At each element, update `sum += num`, add `freq.getOrDefault(sum - k, 0)` to `count` **before** storing `sum`, then increment `freq[sum]`.",
        time: "O(n) average",
        space: "O(n)",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int subarraySum(int[] nums, int k) {
        Map<Integer, Integer> freq = new HashMap<>();
        freq.put(0, 1);

        int sum = 0;
        int count = 0;
        for (int num : nums) {
            sum += num;
            count += freq.getOrDefault(sum - k, 0);
            freq.put(sum, freq.getOrDefault(sum, 0) + 1);
        }
        return count;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The `HashMap` removes the backward scan over all earlier starting indices, answering *'how many earlier prefixes equal `sum - k`?'* in `O(1)` average time instead of `O(n)`.",
        alternatives: [
          "**Sliding Window:** **Wrong** here because negative numbers break the monotonic sum invariant (e.g., `[1, -1, 0], k = 0` or `[3, 4, 7, -2, 2, 1, 4, 2], k = 7`).",
          "**Brute force nested loops (`O(n²)`):** Performs up to `~2 * 10^8` iterations at `n = 2 * 10^4`, risking TLE.",
          "**Sorting:** Destroys subarray contiguity completely."
        ],
        honestNote:
          "This is arguably the **single most important** pattern in Chapter 4. Once you master `prefix + HashMap`, Q112 (*Contiguous Array*), Q113 (*Continuous Subarray Sum*), Q114 (*Subarray Sums Divisible by K*), and even Hard Q119 (*Number of Submatrices That Sum to Target*) all click into place."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 2, 3, -3, 3], k = 3`. Start: `freq = {0: 1}`, `sum = 0`, `count = 0`.",
        columns: ["num", "sum", "need = sum - 3", "freq.get(need)", "count", "freq after"],
        rows: [
          ["1", "1", "-2", "0", "0", "`{0:1, 1:1}`"],
          ["2", "3", "0", "1", "1", "`{0:1, 1:1, 3:1}`"],
          ["3", "6", "3", "1", "2", "`{0:1, 1:1, 3:1, 6:1}`"],
          ["-3", "3", "0", "1", "3", "`{0:1, 1:1, 3:2, 6:1}`"],
          ["3", "6", "3", "2", "5", "`{0:1, 1:1, 3:2, 6:2}`"]
        ],
        result: "Returns `5` (`[1,2]`, `[3]`, `[1,2,3,-3]`, `[3,-3,3]`, `[3]`)."
      },
      edgeCases: [
        "`k = 0` with `[0, 0]` → checking `freq.getOrDefault(sum - k, 0)` **before** inserting `sum` prevents counting the empty subarray ending at each index; returns `3` (`[0]`, `[0]`, `[0,0]`).",
        "All negative numbers `[-1, -1, 1], k = 0` → returns `1` (`[-1, 1]`).",
        "Multiple identical prefix sums (caused by canceling negatives or zeros) → storing **frequencies** instead of a `HashSet` counts every valid starting index."
      ],
      commonMistake:
        "Two classic bugs: (1) forgetting `freq.put(0, 1)`, which misses every subarray starting at index `0`; (2) updating `freq` *before* checking `sum - k`, which breaks `k == 0` by matching a prefix with itself."
    },

    /* ========================= QUESTION 109 ========================= */
    {
      number: 109,
      title: "Product of Array Except Self",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums`, return an array `answer` such that `answer[i]` equals the product of all elements of `nums` except `nums[i]`. You must solve it in **`O(n)` time** and **without using the division operation**.",
      example:
        "Input:  nums = [1, 2, 3, 4]\nOutput: [24, 12, 8, 6]\n\nExplanation: Prefix products = [1, 1, 2, 6], Suffix products = [24, 12, 4, 1]. Multiplying element-wise gives [24, 12, 8, 6].",
      constraints: [
        "`2 <= nums.length <= 10^5`",
        "`-30 <= nums[i] <= 30`",
        "The product of any prefix or suffix of `nums` is guaranteed to fit in a 32-bit `int`."
      ],
      howToThink: [
        "**Replace sum with product:** Just like *Left and Right Sum Differences* split each index into left and right halves, here `answer[i] = (product strictly left of i) * (product strictly right of i)`.",
        "**No division needed:** Because we multiply the prefix and suffix directly, zeros never cause `ArithmeticException: / by zero` or special cases!",
        "**Save space by reusing `answer[]`:** First pass writes the strict prefix product directly into `answer[i]`. Second pass walks backwards with a single variable `suffix`, multiplying `answer[i] *= suffix` and then `suffix *= nums[i]`."
      ],
      bruteForce: {
        approach:
          "For each index `i`, loop over every index `j` (`j != i`) multiplying all other elements together into `answer[i]`.",
        time: "O(n²)",
        space: "O(n) for output (O(1) extra)",
        code: `class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] answer = new int[n];
        for (int i = 0; i < n; i++) {
            int prod = 1;
            for (int j = 0; j < n; j++) {
                if (j != i) {
                    prod *= nums[j];
                }
            }
            answer[i] = prod;
        }
        return answer;
    }
}`
      },
      optimal: {
        approach:
          "Two clean linear passes using the output array itself as the prefix storage. Pass 1 (left → right) sets `answer[i]` to the product of `nums[0..i-1]`. Pass 2 (right → left) keeps a scalar `suffix` product of `nums[i+1..n-1]`, multiplies `answer[i] *= suffix`, and updates `suffix *= nums[i]`.",
        time: "O(n)",
        space: "O(1) extra space (excluding required output array)",
        code: `class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] answer = new int[n];

        // Pass 1: store strict prefix products
        answer[0] = 1;
        for (int i = 1; i < n; i++) {
            answer[i] = answer[i - 1] * nums[i - 1];
        }

        // Pass 2: multiply by strict suffix products
        int suffix = 1;
        for (int i = n - 1; i >= 0; i--) {
            answer[i] *= suffix;
            suffix *= nums[i];
        }
        return answer;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Reusing prefix products left-to-right and a running suffix product right-to-left removes the inner `j != i` scan completely while obeying the no-division rule and using zero extra arrays.",
        alternatives: [
          "**Total product divided by `nums[i]`:** Forbidden by the problem statement and fragile with zeros (1 zero vs. 2+ zeros require branching).",
          "**Separate `prefix[]` and `suffix[]` arrays (`O(n)` extra space):** Easier to visualize initially; interviewers almost always ask the follow-up *'can you do it in `O(1)` extra space?'* which leads straight to our optimal solution."
        ],
        honestNote:
          "Prefix/suffix decomposition works for any **associative** operation — sums, products, min/max, or bitwise AND/OR — and unlike subtraction, it works even when the operation has no inverse (like `0` in multiplication)."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 2, 3, 4]`. After Pass 1: `answer = [1, 1, 2, 6]`.",
        columns: ["i (Pass 2)", "suffix (before)", "answer[i] *= suffix", "suffix (after)"],
        rows: [
          ["3", "1", "`6 * 1 = 6`", "`1 * 4 = 4`"],
          ["2", "4", "`2 * 4 = 8`", "`4 * 3 = 12`"],
          ["1", "12", "`1 * 12 = 12`", "`12 * 2 = 24`"],
          ["0", "24", "`1 * 24 = 24`", "`24 * 1 = 24`"]
        ],
        result: "Returns `[24, 12, 8, 6]`."
      },
      edgeCases: [
        "One zero `[-1, 1, 0, -3, 3]` → only the zero's position gets non-zero product `9`; returns `[0, 0, 9, 0, 0]`.",
        "Two or more zeros `[0, 2, 0, 4]` → every index excludes at most one zero, so all products are `[0, 0, 0, 0]`.",
        "Minimum length `[5, 7]` → returns `[7, 5]`."
      ],
      commonMistake:
        "Starting Pass 1 with `answer[0] = nums[0]` (including self!) or updating `suffix *= nums[i]` *before* `answer[i] *= suffix`."
    },

    /* ========================= QUESTION 110 ========================= */
    {
      number: 110,
      title: "Range Sum Query 2D - Immutable",
      difficulty: "Medium",
      statement:
        "Implement the `NumMatrix` class initialized with an `m × n` integer matrix `matrix`. Support up to `10^4` calls to `sumRegion(row1, col1, row2, col2)`, returning the sum of all elements inside the rectangle with top-left corner `(row1, col1)` and bottom-right corner `(row2, col2)` **inclusive**.",
      example:
        "Input:\n  matrix = [[3, 0, 1, 4, 2],\n            [5, 6, 3, 2, 1],\n            [1, 2, 0, 1, 5]]\n  sumRegion(1, 1, 2, 2) -> 11  (6 + 3 + 2 + 0)",
      constraints: [
        "`1 <= m, n <= 200`",
        "`-10^4 <= matrix[i][j] <= 10^4`",
        "`0 <= row1 <= row2 < m`, `0 <= col1 <= col2 < n`",
        "At most `10^4` calls to `sumRegion`."
      ],
      howToThink: [
        "**Scale 1D prefix sum to 2D:** Define `pref[r + 1][c + 1]` as the sum of the entire rectangle from `(0, 0)` down to `(r, c)`. Adding a padding row `0` and column `0` of zeros removes all boundary `if` checks!",
        "**Build with inclusion-exclusion:** When combining the rectangle above (`pref[r][c+1]`) and the rectangle to the left (`pref[r+1][c]`), the top-left corner (`pref[r][c]`) gets added **twice** — so subtract it once!",
        "**Query with inclusion-exclusion:** Start from the big corner `pref[r2+1][c2+1]`, chop off the top strip (`pref[r1][c2+1]`), chop off the left strip (`pref[r2+1][c1]`), and **add back** the top-left corner (`pref[r1][c1]`) that got subtracted twice."
      ],
      bruteForce: {
        approach:
          "Store `matrix` in the constructor. On every `sumRegion` call, use two nested loops from `row1..row2` and `col1..col2` to sum the rectangle from scratch.",
        time: "O(1) build, O(m * n) per query",
        space: "O(1) extra space",
        code: `class NumMatrix {
    private final int[][] matrix;

    public NumMatrix(int[][] matrix) {
        this.matrix = matrix;
    }

    public int sumRegion(int row1, int col1, int row2, int col2) {
        int sum = 0;
        for (int r = row1; r <= row2; r++) {
            for (int c = col1; c <= col2; c++) {
                sum += matrix[r][c];
            }
        }
        return sum;
    }
}`
      },
      optimal: {
        approach:
          "Precompute a `(m + 1) × (n + 1)` 2D prefix sum table `pref` in the constructor using inclusion-exclusion. Each `sumRegion` query then returns the exact rectangle sum in four array lookups and three additions/subtractions.",
        time: "O(m * n) build, O(1) per query",
        space: "O(m * n)",
        code: `class NumMatrix {
    private final int[][] pref;

    public NumMatrix(int[][] matrix) {
        int m = matrix.length;
        int n = matrix[0].length;
        pref = new int[m + 1][n + 1];

        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                pref[r + 1][c + 1] = matrix[r][c]
                        + pref[r][c + 1]
                        + pref[r + 1][c]
                        - pref[r][c];
            }
        }
    }

    public int sumRegion(int row1, int col1, int row2, int col2) {
        return pref[row2 + 1][col2 + 1]
                - pref[row1][col2 + 1]
                - pref[row2 + 1][col1]
                + pref[row1][col1];
    }
}`
      },
      whyThisPattern: {
        removes:
          "Precomputing 2D prefix sums turns every `O(m * n)` rectangle scan into an `O(1)` formula, dropping `10^4` worst-case queries from `4 * 10^8` operations to `4 * 10^4`.",
        alternatives: [
          "**1D prefix sum per row:** Cuts each query to `O(m)` (`~200` ops) — workable, but strictly slower than true 2D prefix sum's `O(1)` with the same `O(m * n)` space.",
          "**Brute force loops per query:** Too slow when matrices and queries both hit maximum constraints."
        ],
        honestNote:
          "Draw the 4 overlapping boxes once on paper when explaining inclusion-exclusion — interviewers love seeing *why* the top-left term is `+ pref[r1][c1]` instead of just memorizing indices."
      },
      dryRun: {
        setup: "Use the example `3 × 5` matrix. `pref` is `4 × 6` with top row & left col = `0`. Query `sumRegion(1, 1, 2, 2)`.",
        columns: ["Term", "Coordinates", "Value", "Role"],
        rows: [
          ["`+ pref[3][3]`", "rows 0..2, cols 0..2", "`3+0+1+5+6+3+1+2+0 = 21`", "Whole box from origin"],
          ["`- pref[1][3]`", "row 0, cols 0..2", "`3+0+1 = 4`", "Remove strip above"],
          ["`- pref[3][1]`", "rows 0..2, col 0", "`3+5+1 = 9`", "Remove strip left"],
          ["`+ pref[1][1]`", "row 0, col 0", "`3`", "Add back overlap"]
        ],
        result: "`21 - 4 - 9 + 3 = 11` (matches `6 + 3 + 2 + 0`)."
      },
      edgeCases: [
        "Single-cell query `sumRegion(r, c, r, c)` → returns `matrix[r][c]`.",
        "Query touching top edge (`row1 == 0`) or left edge (`col1 == 0`) → padded zero border keeps indices valid without `if` guards.",
        "Max total sum is `200 * 200 * 10^4 = 4 * 10^8`, which fits comfortably inside `int`."
      ],
      commonMistake:
        "Subtracting `pref[row1][col1]` at the end instead of **adding** it back (double-subtracting the top-left corner), or forgetting the `+ 1` shift on `row2` and `col2`."
    },

    /* ========================= QUESTION 111 ========================= */
    {
      number: 111,
      title: "Matrix Block Sum",
      difficulty: "Medium",
      statement:
        "Given an `m × n` matrix `mat` and an integer `k`, return an `m × n` matrix `answer` where `answer[i][j]` is the sum of all elements `mat[r][c]` such that `i - k <= r <= i + k`, `j - k <= c <= j + k`, and `(r, c)` is a valid coordinate inside `mat`.",
      example:
        "Input:  mat = [[1, 2, 3], [4, 5, 6], [7, 8, 9]], k = 1\nOutput: [[12, 21, 16], [27, 45, 33], [24, 39, 28]]\n\nExplanation: For (0,0), valid block is (0..1, 0..1) -> 1+2+4+5 = 12. For (1,1), entire 3x3 grid -> 45.",
      constraints: [
        "`1 <= m, n, k <= 100`",
        "`1 <= mat[i][j] <= 100`"
      ],
      howToThink: [
        "**Look through the phrasing:** Every cell `(i, j)` is just asking for one **rectangle sum** on a static matrix — identical to Q110 (*Range Sum Query 2D - Immutable*)!",
        "**Clamp the box to grid bounds:** Instead of checking bounds inside nested loops, compute the exact rectangle corners once: `r1 = Math.max(0, i - k)`, `c1 = Math.max(0, j - k)`, `r2 = Math.min(m - 1, i + k)`, `c2 = Math.min(n - 1, j + k)`.",
        "**Query in `O(1)`:** Plug `(r1, c1, r2, c2)` directly into the exact same 2D prefix sum inclusion-exclusion formula."
      ],
      bruteForce: {
        approach:
          "For every cell `(i, j)`, loop `r` from `Math.max(0, i - k)` to `Math.min(m - 1, i + k)` and `c` from `Math.max(0, j - k)` to `Math.min(n - 1, j + k)`, summing all values inside the block.",
        time: "O(m * n * k²)",
        space: "O(m * n) for output (O(1) extra)",
        code: `class Solution {
    public int[][] matrixBlockSum(int[][] mat, int k) {
        int m = mat.length, n = mat[0].length;
        int[][] ans = new int[m][n];
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                int r1 = Math.max(0, i - k), r2 = Math.min(m - 1, i + k);
                int c1 = Math.max(0, j - k), c2 = Math.min(n - 1, j + k);
                int sum = 0;
                for (int r = r1; r <= r2; r++) {
                    for (int c = c1; c <= c2; c++) {
                        sum += mat[r][c];
                    }
                }
                ans[i][j] = sum;
            }
        }
        return ans;
    }
}`
      },
      optimal: {
        approach:
          "Build the `(m + 1) × (n + 1)` 2D prefix sum matrix `pref`. Then for each cell `(i, j)`, clamp its `k`-radius window to `[0..m-1] × [0..n-1]` and compute `ans[i][j]` in `O(1)` using inclusion-exclusion.",
        time: "O(m * n)",
        space: "O(m * n)",
        code: `class Solution {
    public int[][] matrixBlockSum(int[][] mat, int k) {
        int m = mat.length, n = mat[0].length;
        int[][] pref = new int[m + 1][n + 1];

        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                pref[r + 1][c + 1] = mat[r][c]
                        + pref[r][c + 1]
                        + pref[r + 1][c]
                        - pref[r][c];
            }
        }

        int[][] ans = new int[m][n];
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                int r1 = Math.max(0, i - k);
                int c1 = Math.max(0, j - k);
                int r2 = Math.min(m - 1, i + k);
                int c2 = Math.min(n - 1, j + k);
                ans[i][j] = pref[r2 + 1][c2 + 1]
                        - pref[r1][c2 + 1]
                        - pref[r2 + 1][c1]
                        + pref[r1][c1];
            }
        }
        return ans;
    }
}`
      },
      whyThisPattern: {
        removes:
          "2D prefix sums completely remove the `k` factor from the runtime — whether `k = 1` or `k = 100`, every cell computes its block sum in constant `O(1)` time.",
        alternatives: [
          "**Brute force 4 nested loops (`O(m * n * k²)`):** Re-adds heavily overlapping blocks; when `m = n = k = 100`, that is `10^8` inner additions vs. `10^4` with prefix sum."
        ],
        honestNote:
          "This problem is a great sanity check that you truly understand Q110 — notice the only new code is the 4 `Math.max`/`Math.min` clamping lines."
      },
      dryRun: {
        setup: "Trace on `mat = [[1,2,3],[4,5,6],[7,8,9]], k = 1`. `pref` row sums end with `pref[3][3] = 45`, `pref[2][2] = 12`, `pref[2][3] = 21`.",
        columns: ["Cell (i, j)", "Clamped (r1,c1)..(r2,c2)", "Inclusion-Exclusion", "ans[i][j]"],
        rows: [
          ["`(0, 0)`", "`(0,0)..(1,1)`", "`pref[2][2] - 0 - 0 + 0`", "`12`"],
          ["`(0, 1)`", "`(0,0)..(1,2)`", "`pref[2][3] - 0 - 0 + 0`", "`21`"],
          ["`(1, 1)`", "`(0,0)..(2,2)`", "`pref[3][3] - 0 - 0 + 0`", "`45`"],
          ["`(2, 2)`", "`(1,1)..(2,2)`", "`pref[3][3] - pref[1][3] - pref[3][1] + pref[1][1] = 45-6-12+1`", "`28`"]
        ],
        result: "Top-left is `12`, center is `45`, bottom-right is `28`."
      },
      edgeCases: [
        "`k` larger than matrix dimensions (e.g., `m = n = 3, k = 100`) → every cell clamps to `(0, 0)..(m-1, n-1)` and equals the total matrix sum.",
        "`1 × 1` matrix `[[7]]` → returns `[[7]]` regardless of `k`.",
        "Non-square matrices (`m != n`) → clamp `r2` with `m - 1` and `c2` with `n - 1` (never swap them!)."
      ],
      commonMistake:
        "Clamping `r2` to `n - 1` instead of `m - 1` (passes square test cases, crashes on rectangular grids), or using `pref[r2][c2]` without the `+ 1` offset."
    },

    /* ========================= QUESTION 112 ========================= */
    {
      number: 112,
      title: "Contiguous Array",
      difficulty: "Medium",
      statement:
        "Given a binary array `nums` containing only `0`s and `1`s, return the **maximum length** of a contiguous subarray with an **equal number of `0`s and `1`s**.",
      example:
        "Input:  nums = [0, 1, 0]\nOutput: 2\n\nExplanation: [0, 1] and [1, 0] are the longest contiguous subarrays with equal numbers of 0 and 1.",
      constraints: [
        "`1 <= nums.length <= 10^5`",
        "`nums[i]` is either `0` or `1`."
      ],
      howToThink: [
        "**Convert the problem into a sum target:** Treat every `0` as **`-1`** and every `1` as **`+1`**. Now an equal count of `0`s and `1`s means the subarray sum is exactly **`0`**!",
        "**Apply Prefix Sum + HashMap:** If the running balance `sum` at index `i` equals a balance we already saw at index `j`, then the subarray `(j..i]` has sum `0` and length `i - j`.",
        "**Maximize length → keep the *earliest* index!** Unlike Q108 (where we counted frequencies), here we want the **longest** span, so store `sum -> i` **only the first time** `sum` appears.",
        "**Seed `(0, -1)`:** A balance of `0` exists *before* index `0` (at virtual index `-1`). So if balance returns to `0` at index `3`, the length is `3 - (-1) = 4`."
      ],
      bruteForce: {
        approach:
          "For every start index `i`, scan `j` from `i` to `n - 1` counting `zeros` and `ones`. Whenever `zeros == ones`, update `maxLen = Math.max(maxLen, j - i + 1)`.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int findMaxLength(int[] nums) {
        int maxLen = 0;
        for (int i = 0; i < nums.length; i++) {
            int zeros = 0, ones = 0;
            for (int j = i; j < nums.length; j++) {
                if (nums[j] == 0) zeros++;
                else ones++;
                if (zeros == ones) {
                    maxLen = Math.max(maxLen, j - i + 1);
                }
            }
        }
        return maxLen;
    }
}`
      },
      optimal: {
        approach:
          "Maintain a running `balance` (`+1` for `1`, `-1` for `0`) and a `HashMap<Integer, Integer> firstSeen` seeded with `(0, -1)`. Whenever `balance` is already in the map, candidate length is `i - firstSeen.get(balance)`. Otherwise record `firstSeen.put(balance, i)` — never overwrite an earlier index!",
        time: "O(n) average",
        space: "O(n)",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int findMaxLength(int[] nums) {
        Map<Integer, Integer> firstSeen = new HashMap<>();
        firstSeen.put(0, -1);

        int balance = 0;
        int maxLen = 0;
        for (int i = 0; i < nums.length; i++) {
            balance += (nums[i] == 1) ? 1 : -1;
            if (firstSeen.containsKey(balance)) {
                maxLen = Math.max(maxLen, i - firstSeen.get(balance));
            } else {
                firstSeen.put(balance, i);
            }
        }
        return maxLen;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Mapping `0 → -1` turns a two-variable balance check into a single running sum, and the `HashMap` jumps straight to the earliest matching balance in `O(1)` average time instead of scanning backwards.",
        alternatives: [
          "**Sliding Window:** Does not work because adding `0`s decreases balance while adding `1`s increases it — you cannot tell whether shrinking from the left helps or hurts.",
          "**Brute force pairs (`O(n²)`):** Times out at `n = 10^5` (`~5 * 10^9` pairs)."
        ],
        honestNote:
          "Because `balance` only lives in `[-n, n]`, an `int[2 * n + 1]` array filled with sentinel values can replace the `HashMap` for even faster runtime — mention that optimization after writing the clean `HashMap` solution."
      },
      dryRun: {
        setup: "Trace on `nums = [0, 1, 0, 0, 1, 1]`. Seed `firstSeen = {0: -1}`, `balance = 0`, `maxLen = 0`.",
        columns: ["i", "nums[i]", "delta", "balance", "Seen before?", "maxLen"],
        rows: [
          ["0", "0", "-1", "-1", "No → put `(-1, 0)`", "0"],
          ["1", "1", "+1", "0", "Yes at `-1` → len `1 - (-1) = 2`", "2"],
          ["2", "0", "-1", "-1", "Yes at `0` → len `2 - 0 = 2`", "2"],
          ["3", "0", "-1", "-2", "No → put `(-2, 3)`", "2"],
          ["4", "1", "+1", "-1", "Yes at `0` → len `4 - 0 = 4`", "4"],
          ["5", "1", "+1", "0", "Yes at `-1` → len `5 - (-1) = 6`", "6"]
        ],
        result: "Returns `6` (the entire array has three `0`s and three `1`s)."
      },
      edgeCases: [
        "All `0`s `[0, 0, 0]` or all `1`s `[1, 1, 1]` → balance never repeats; returns `0`.",
        "Single element `[0]` → returns `0`.",
        "Whole array balanced `[1, 0, 1, 0]` → `firstSeen.get(0) = -1` produces length `3 - (-1) = 4`."
      ],
      commonMistake:
        "Overwriting `firstSeen.put(balance, i)` unconditionally on every step — that replaces the earliest index with a later one and shortens the longest subarray."
    },

    /* ========================= QUESTION 113 ========================= */
    {
      number: 113,
      title: "Continuous Subarray Sum",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums` and an integer `k`, return `true` if `nums` has a **good subarray**: a contiguous subarray of length **at least `2`** whose sum is a multiple of `k` (note that `0` is always a multiple of `k`).",
      example:
        "Input:  nums = [23, 2, 4, 6, 7], k = 6\nOutput: true\n\nExplanation: [2, 4] has length 2 and sum 6, which is a multiple of 6.",
      constraints: [
        "`1 <= nums.length <= 10^5`",
        "`0 <= nums[i] <= 10^9`",
        "`1 <= k <= 2^31 - 1`"
      ],
      howToThink: [
        "**Translate 'multiple of `k`' into remainders:** Two prefix sums `prefix[i]` and `prefix[j]` have a difference divisible by `k` if and only if they have the **exact same remainder** modulo `k`: `prefix[j] % k == prefix[i] % k`.",
        "**Handle length >= 2 carefully:** Store the **earliest** index for each remainder in a `HashMap` seeded with `(0, -1)`. When remainder `rem` appears again at `i`, check **`i - firstSeen.get(rem) >= 2`**. Only insert `rem` if it is **not** already in the map — never overwrite it, even if the distance was only `1`!",
        "**Watch integer overflow:** `nums[i]` can reach `10^9` across `10^5` items, so accumulate `sum` as a **`long`** (or take `% k` after adding in `long`)."
      ],
      bruteForce: {
        approach:
          "Fix every start index `i` and extend `j` from `i + 1` (enforcing length `>= 2`) to `n - 1`, tracking a `long` running sum. Return `true` as soon as `sum % k == 0`.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public boolean checkSubarraySum(int[] nums, int k) {
        for (int i = 0; i < nums.length; i++) {
            long sum = nums[i];
            for (int j = i + 1; j < nums.length; j++) {
                sum += nums[j];
                if (sum % k == 0) {
                    return true;
                }
            }
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Maintain a `long` running prefix sum (taking modulo `k` at each step) and a `HashMap<Integer, Integer> firstSeen` seeded with `(0, -1)`. For each index `i`, compute `rem`. If `rem` was already seen, return `true` when `i - firstSeen.get(rem) >= 2`; otherwise keep the earlier index untouched. If `rem` is new, store `(rem, i)`.",
        time: "O(n) average",
        space: "O(min(n, k))",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public boolean checkSubarraySum(int[] nums, int k) {
        Map<Integer, Integer> firstSeen = new HashMap<>();
        firstSeen.put(0, -1);

        long sum = 0;
        for (int i = 0; i < nums.length; i++) {
            sum += nums[i];
            int rem = (int) (sum % k);
            if (firstSeen.containsKey(rem)) {
                if (i - firstSeen.get(rem) >= 2) {
                    return true;
                }
            } else {
                firstSeen.put(rem, i);
            }
        }
        return false;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The remainder invariant + `HashMap` removes the need to test every earlier starting index, checking whether *any* earlier prefix leaves the same remainder in `O(1)` average time.",
        alternatives: [
          "**Brute force pairs (`O(n²)`):** Times out when `nums.length` hits `10^5`.",
          "**Sliding Window:** Does not work because divisibility by `k` is not monotonic — adding a positive number can jump past a multiple or land on one."
        ],
        honestNote:
          "All inputs here are non-negative and `k >= 1`, so `sum % k` is already in `[0, k - 1]`. In interviews where negatives might appear, always normalize with `((sum % k) + k) % k` — just like Q114."
      },
      dryRun: {
        setup: "Trace on `nums = [23, 2, 4, 6, 7], k = 6`. Seed `firstSeen = {0: -1}`.",
        columns: ["i", "nums[i]", "sum", "rem = sum % 6", "Action"],
        rows: [
          ["0", "23", "23", "5", "New → put `(5, 0)`"],
          ["1", "2", "25", "1", "New → put `(1, 1)`"],
          ["2", "4", "29", "5", "Seen at `0`! `2 - 0 = 2 >= 2` → **return `true`**"]
        ],
        result: "Returns `true` (`nums[1..2] = [2, 4]`, sum `6`)."
      },
      edgeCases: [
        "Consecutive zeros `[5, 0, 0], k = 7` → `i = 0`: `rem = 5` at `0`; `i = 1`: `rem = 5` (gap 1, don't overwrite!); `i = 2`: `rem = 5` (gap `2 - 0 = 2 >= 2`) → returns `true` (`[0, 0]` sums to `0`).",
        "Single element that is a multiple of `k` (`[6], k = 6`) → `0 - (-1) = 1 < 2`, returns `false`.",
        "Large values (`[1000000000, 1000000000, 1000000000], k = 3`) → `long sum` prevents `int` overflow!"
      ],
      commonMistake:
        "Returning `true` on `[6], k = 6` because of forgetting the `i - firstSeen.get(rem) >= 2` check, OR updating `firstSeen.put(rem, i)` in the `else` of the distance check (breaking `[5, 0, 0]`)."
    },

    /* ========================= QUESTION 114 ========================= */
    {
      number: 114,
      title: "Subarray Sums Divisible by K",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums` and an integer `k`, return the **total number of non-empty contiguous subarrays** whose sum is divisible by `k`.",
      example:
        "Input:  nums = [4, 5, 0, -2, -3, 1], k = 5\nOutput: 7\n\nExplanation: The 7 subarrays divisible by 5 are: [4,5,0,-2,-3,1], [5], [5,0], [5,0,-2,-3], [0], [0,-2,-3], [-2,-3].",
      constraints: [
        "`1 <= nums.length <= 3 * 10^4`",
        "`-10^4 <= nums[i] <= 10^4`",
        "`2 <= k <= 10^4`"
      ],
      howToThink: [
        "**Combine Q108 + Q113:** Just like Q113, `(prefix[j] - prefix[i]) % k == 0` means **`prefix[j]` and `prefix[i]` share the same remainder mod `k`**. Just like Q108, we want to **count** all valid subarrays, so we store **frequencies** of each remainder!",
        "**Watch Java's negative `%` trap!** In Java, `-2 % 5 == -2`, NOT `3` — yet `-2` and `3` are equivalent modulo `5` (their difference is `5`)! Normalize every remainder with **`((sum % k) + k) % k`** so it always lands in `[0, k - 1]`.",
        "**Replace `HashMap` with `int[k]`:** Since `k <= 10^4` and every normalized remainder is in `0..k-1`, a plain `int[] count = new int[k]` seeded with `count[0] = 1` is faster and cleaner than a `HashMap`."
      ],
      bruteForce: {
        approach:
          "Loop over every start index `i` and end index `j >= i`, accumulating the subarray sum and incrementing `ans` whenever `sum % k == 0`.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int subarraysDivByK(int[] nums, int k) {
        int ans = 0;
        for (int i = 0; i < nums.length; i++) {
            int sum = 0;
            for (int j = i; j < nums.length; j++) {
                sum += nums[j];
                if (sum % k == 0) {
                    ans++;
                }
            }
        }
        return ans;
    }
}`
      },
      optimal: {
        approach:
          "Keep a running prefix sum `sum` and a frequency array `int[] count = new int[k]` with `count[0] = 1` (the empty prefix). At each element, compute the normalized remainder `rem = ((sum % k) + k) % k`. Add `count[rem]` to `ans`, then increment `count[rem]++`.",
        time: "O(n + k)",
        space: "O(k)",
        code: `class Solution {
    public int subarraysDivByK(int[] nums, int k) {
        int[] count = new int[k];
        count[0] = 1; // empty prefix has remainder 0

        int sum = 0;
        int ans = 0;
        for (int num : nums) {
            sum += num;
            int rem = ((sum % k) + k) % k;
            ans += count[rem];
            count[rem]++;
        }
        return ans;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Counting prefix remainders in an `int[k]` table eliminates the inner loop over all earlier starts and avoids hash-table boxing overhead completely.",
        alternatives: [
          "**`HashMap<Integer, Integer>`:** Equally valid (`O(n)` time, `O(min(n, k))` space) — actually slightly more memory-efficient if `k` were `10^9` while `n` is small.",
          "**Brute force pairs (`O(n²)`):** Up to `4.5 * 10^8` operations at `n = 3 * 10^4`, which times out."
        ],
        honestNote:
          "When asked about constraints in an interview, mention the choice: **`int[k]`** when `k` is bounded (`<= 10^5`), **`HashMap`** when `k` could be huge (e.g., `10^9`)."
      },
      dryRun: {
        setup: "Trace on `nums = [4, 5, 0, -2, -3, 1], k = 5`. Start: `count[0] = 1`, `sum = 0`, `ans = 0`.",
        columns: ["num", "sum", "rem = ((sum%5)+5)%5", "count[rem] before", "ans"],
        rows: [
          ["4", "4", "4", "0", "0 → `count[4]=1`"],
          ["5", "9", "4", "1", "1 → `count[4]=2`"],
          ["0", "9", "4", "2", "3 → `count[4]=3`"],
          ["-2", "7", "2", "0", "3 → `count[2]=1`"],
          ["-3", "4", "4", "3", "6 → `count[4]=4`"],
          ["1", "5", "0", "1", "7 → `count[0]=2`"]
        ],
        result: "Returns `7`."
      },
      edgeCases: [
        "Negative array `[-1, 2, 9], k = 2` → normalized remainders turn `-1` into `1`, matching correctly; returns `2` (`[2]`, `[-1, 2, 9]`).",
        "Single element `[0], k = 5` → `rem = 0`, `count[0] = 1`, returns `1`.",
        "Max possible `sum` is `3 * 10^4 * 10^4 = 3 * 10^8`, which fits safely inside `int`."
      ],
      commonMistake:
        "Writing `int rem = sum % k;` without normalizing negatives! On negative prefix sums, `count[rem]` throws `ArrayIndexOutOfBoundsException` (or splits `-2` and `3` into separate buckets in a `HashMap`)."
    },

    /* ========================= QUESTION 115 ========================= */
    {
      number: 115,
      title: "Range Addition",
      difficulty: "Medium",
      statement:
        "You are given an integer `length` representing an array initialized to all `0`s, and an array `updates` where each `updates[i] = [startIdx, endIdx, inc]` means: add `inc` to every element in the **inclusive** subarray `[startIdx, endIdx]`. Return the final array after applying **all** updates.",
      example:
        "Input:  length = 5, updates = [[1, 3, 2], [2, 4, 3], [0, 2, -2]]\nOutput: [-2, 0, 3, 5, 3]\n\nExplanation:\nStart:           [ 0,  0,  0,  0,  0]\nAfter [1,3,+2]:  [ 0,  2,  2,  2,  0]\nAfter [2,4,+3]:  [ 0,  2,  5,  5,  3]\nAfter [0,2,-2]:  [-2,  0,  3,  5,  3]",
      constraints: [
        "`1 <= length <= 10^5`",
        "`0 <= updates.length <= 10^4`",
        "`0 <= startIdx <= endIdx < length`",
        "`-1000 <= inc <= 1000`"
      ],
      howToThink: [
        "**This is the textbook Difference Array problem:** All updates happen up front, and we only read the final array once at the very end — zero interleaved queries!",
        "**Think 'deltas' instead of values:** Adding `inc` across `[start, end]` only changes two transitions: it jumps **up** by `+inc` entering `start`, and drops **down** by `-inc` leaving `end` (at index `end + 1`).",
        "**Take one prefix sum at the end:** Reconstruct the final values in place by running `ans[i] += ans[i - 1]` from `1` to `length - 1`."
      ],
      bruteForce: {
        approach:
          "Allocate `ans = new int[length]`. For each update `[start, end, inc]`, loop `i` from `start` to `end` and execute `ans[i] += inc`.",
        time: "O(u * n) where u = updates.length, n = length",
        space: "O(n) for output (O(1) extra)",
        code: `class Solution {
    public int[] getModifiedArray(int length, int[][] updates) {
        int[] ans = new int[length];
        for (int[] u : updates) {
            for (int i = u[0]; i <= u[1]; i++) {
                ans[i] += u[2];
            }
        }
        return ans;
    }
}`
      },
      optimal: {
        approach:
          "Treat the output array `ans` itself as the difference array. For each update `[start, end, inc]`, add `inc` at `ans[start]`, and if `end + 1 < length`, subtract `inc` at `ans[end + 1]`. Finally run a single prefix sum pass in place.",
        time: "O(n + u)",
        space: "O(n) for output (O(1) extra)",
        code: `class Solution {
    public int[] getModifiedArray(int length, int[][] updates) {
        int[] ans = new int[length];

        // Stamp only the start and end+1 boundaries
        for (int[] u : updates) {
            int start = u[0];
            int end = u[1];
            int inc = u[2];
            ans[start] += inc;
            if (end + 1 < length) {
                ans[end + 1] -= inc;
            }
        }

        // Convert differences back to actual values via prefix sum
        for (int i = 1; i < length; i++) {
            ans[i] += ans[i - 1];
        }
        return ans;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Stamping two boundaries per update turns `O(n)` work per update into `O(1)`, cutting worst-case `10^4 * 10^5 = 10^9` operations down to `~1.1 * 10^5`.",
        alternatives: [
          "**Brute force loop per update (`O(u * n)`):** Hits `10^9` operations and times out when updates span wide ranges.",
          "**Sorting start/end events:** Adds unnecessary `O(u log u)` overhead since indices already lie directly in `0..length-1`."
        ],
        honestNote:
          "Memorize this exact relationship: **Prefix Sum** makes *queries* `O(1)` (updates expensive); **Difference Array** makes *range updates* `O(1)` (queries only after one final sweep)."
      },
      dryRun: {
        setup: "Trace on `length = 5, updates = [[1,3,2],[2,4,3],[0,2,-2]]`.",
        columns: ["Step", "Operation", "ans (diff → final)"],
        rows: [
          ["Update 1", "`[1, 3, +2]`", "`[0, +2, 0, 0, -2]`"],
          ["Update 2", "`[2, 4, +3]` (`end+1=5`, skip)", "`[0, +2, +3, 0, -2]`"],
          ["Update 3", "`[0, 2, -2]`", "`[-2, +2, +3, +2, -2]`"],
          ["Prefix sum", "`i = 1`: `-2 + 2 = 0`, `i = 2`: `0 + 3 = 3`", "`[-2, 0, 3, ?, ?]`"],
          ["Prefix sum", "`i = 3`: `3 + 2 = 5`, `i = 4`: `5 + (-2) = 3`", "`[-2, 0, 3, 5, 3]`"]
        ],
        result: "Returns `[-2, 0, 3, 5, 3]`."
      },
      edgeCases: [
        "Empty `updates` array (`updates.length == 0`) → returns an array of all `0`s.",
        "Update ends at `length - 1` → guarded by `if (end + 1 < length)` so no out-of-bounds crash happens.",
        "Single-element array `length = 1` with `[0, 0, 5]` → prefix loop does not execute; returns `[5]`."
      ],
      commonMistake:
        "Writing `ans[end] -= inc` (forgetting the `+ 1`, which cancels the update *one index too early*) or forgetting the `end + 1 < length` guard when allocating size `length` instead of `length + 1`."
    },

    /* ========================= QUESTION 116 ========================= */
    {
      number: 116,
      title: "Car Pooling",
      difficulty: "Medium",
      statement:
        "A car has `capacity` empty seats and drives strictly east along a one-way road. You are given `trips`, where `trips[i] = [numPassengers, from, to]` says `numPassengers` board at kilometer `from` and exit at kilometer `to`. Return `true` if the car can pick up and drop off everyone without ever exceeding `capacity`, and `false` otherwise.",
      example:
        "Input:  trips = [[2, 1, 5], [3, 3, 7]], capacity = 4\nOutput: false\n\nExplanation: At kilometer 3, 2 passengers from trip 1 and 3 from trip 2 are both inside (5 > 4).",
      constraints: [
        "`1 <= trips.length <= 1000`",
        "`1 <= numPassengers <= 100`",
        "`0 <= from < to <= 1000`",
        "`1 <= capacity <= 10^5`"
      ],
      howToThink: [
        "**Recognize Range Addition with a Twist:** Each trip adds `+numPassengers` while the car is on the road between `from` and `to`. We just need to check whether the peak value ever exceeds `capacity`.",
        "**CRITICAL — inclusive start, *exclusive* end!** At kilometer `to`, passengers step **off** before new passengers at `to` step **on**. So a trip occupies `[from, to - 1]` — that means subtract at **`diff[to]`**, NOT `diff[to + 1]`!",
        "**Sweep `0..1000`:** Because `0 <= from < to <= 1000`, `diff = new int[1001]` covers every stop cleanly with no heap or sorting needed."
      ],
      bruteForce: {
        approach:
          "Maintain an array `load = new int[1001]`. For each trip `[num, from, to]`, loop `km` from `from` to `to - 1` and add `num` to `load[km]`. After all trips, check if any `load[km] > capacity`.",
        time: "O(t * R) where t = trips.length, R = 1000",
        space: "O(R)",
        code: `class Solution {
    public boolean carPooling(int[][] trips, int capacity) {
        int[] load = new int[1001];
        for (int[] trip : trips) {
            int passengers = trip[0], from = trip[1], to = trip[2];
            for (int km = from; km < to; km++) {
                load[km] += passengers;
                if (load[km] > capacity) {
                    return false;
                }
            }
        }
        return true;
    }
}`
      },
      optimal: {
        approach:
          "Use a difference array `diff = new int[1001]`. For each trip `[num, from, to]`, add `num` at `diff[from]` and subtract `num` at `diff[to]` (exclusive end!). Sweep from `0` to `1000` accumulating `currentLoad += diff[km]`; return `false` immediately if `currentLoad > capacity`.",
        time: "O(t + R) where R = 1001",
        space: "O(R)",
        code: `class Solution {
    public boolean carPooling(int[][] trips, int capacity) {
        int[] diff = new int[1001];
        for (int[] trip : trips) {
            int passengers = trip[0];
            int from = trip[1];
            int to = trip[2];
            diff[from] += passengers;
            diff[to] -= passengers; // dropped off at 'to' before new boardings
        }

        int currentLoad = 0;
        for (int km = 0; km <= 1000; km++) {
            currentLoad += diff[km];
            if (currentLoad > capacity) {
                return false;
            }
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The difference array avoids touching every kilometer between `from` and `to`, shrinking each trip update to `O(1)` regardless of trip distance.",
        alternatives: [
          "**Brute force fill (`O(t * R)`):** Runs up to `10^6` steps when `R = 1000`, still slow if distances grew to `10^6`.",
          "**Sorting start/end events (`O(t log t)` time, `O(t)` space):** The right alternative to mention if locations could reach `10^9` (be sure to process drop-offs before pick-ups at the same coordinate!)."
        ],
        honestNote:
          "Comparing Q115 vs. Q116 side by side is a huge interview win: Q115 is **inclusive** `[start, end]` → subtract at `end + 1`; Q116 is **half-open** `[from, to)` → subtract at `to`."
      },
      dryRun: {
        setup: "Trace on `trips = [[2, 1, 5], [3, 3, 7]], capacity = 4`. Marks: `diff[1]=+2, diff[5]=-2, diff[3]=+3, diff[7]=-3`.",
        columns: ["km", "diff[km]", "currentLoad", "> capacity (4)?"],
        rows: [
          ["0", "0", "0", "No"],
          ["1", "+2", "2", "No"],
          ["2", "0", "2", "No"],
          ["3", "+3", "5", "**Yes!** Return `false`"]
        ],
        result: "Returns `false` immediately at kilometer `3`."
      },
      edgeCases: [
        "Back-to-back handoff `trips = [[3, 1, 5], [3, 5, 8]], capacity = 3` → at `km = 5`, `diff[5] = -3 + 3 = 0`, so `currentLoad` stays `3` (`<= 3`); returns `true`!",
        "Single trip exceeding capacity `[[5, 0, 2]], capacity = 4` → returns `false` at `km = 0`.",
        "Trip starting at `from = 0` or ending at `to = 1000` → array size `1001` covers indices `0..1000` cleanly."
      ],
      commonMistake:
        "Using `diff[to + 1] -= passengers` out of habit from Q115. That wrongly keeps exiting passengers seated at `to` and fails back-to-back handoffs like `[[3,1,5],[3,5,8]], capacity = 3`."
    },

    /* ========================= QUESTION 117 ========================= */
    {
      number: 117,
      title: "Corporate Flight Bookings",
      difficulty: "Medium",
      statement:
        "There are `n` flights labeled **`1` to `n`**. You are given an array `bookings`, where `bookings[i] = [first, last, seats]` means `seats` seats were reserved on **every** flight from `first` through `last` **inclusive**. Return an array `answer` of length `n` containing the total number of reserved seats for each flight `1..n`.",
      example:
        "Input:  bookings = [[1, 2, 10], [2, 3, 20], [2, 5, 25]], n = 5\nOutput: [10, 55, 45, 25, 25]\n\nExplanation:\nFlight 1: 10\nFlight 2: 10 + 20 + 25 = 55\nFlight 3: 20 + 25 = 45\nFlight 4: 25\nFlight 5: 25",
      constraints: [
        "`1 <= n <= 2 * 10^4`",
        "`1 <= bookings.length <= 2 * 10^4`",
        "`1 <= first <= last <= n`",
        "`1 <= seats <= 10^4`"
      ],
      howToThink: [
        "**Notice it is literally Q115 with 1-based indexing:** Multiple inclusive range additions up front, and we only output the final totals per flight at the end.",
        "**Convert 1-indexed `[first, last]` to 0-indexed carefully:** Flight `first` lives at index **`first - 1`**. Flight `last` lives at index `last - 1`, so the index *right after* it is `(last - 1) + 1 =` **`last`**!",
        "**One prefix sum finishes everything:** Add `seats` at `ans[first - 1]`, subtract `seats` at `ans[last]` (when `last < n`), then sweep `ans[i] += ans[i - 1]`."
      ],
      bruteForce: {
        approach:
          "Allocate `ans = new int[n]`. For each booking `[first, last, seats]`, loop `f` from `first - 1` to `last - 1` and add `seats` to `ans[f]`.",
        time: "O(b * n) where b = bookings.length",
        space: "O(n) for output (O(1) extra)",
        code: `class Solution {
    public int[] corpFlightBookings(int[][] bookings, int n) {
        int[] ans = new int[n];
        for (int[] b : bookings) {
            for (int f = b[0] - 1; f < b[1]; f++) {
                ans[f] += b[2];
            }
        }
        return ans;
    }
}`
      },
      optimal: {
        approach:
          "Use the required output array `ans` of length `n` as a 0-indexed difference array. For each 1-indexed booking `[first, last, seats]`, do `ans[first - 1] += seats` and `if (last < n) ans[last] -= seats`. Then compute the running prefix sum in place.",
        time: "O(n + b)",
        space: "O(n) for output (O(1) extra)",
        code: `class Solution {
    public int[] corpFlightBookings(int[][] bookings, int n) {
        int[] ans = new int[n];

        for (int[] b : bookings) {
            int first = b[0];
            int last = b[1];
            int seats = b[2];
            ans[first - 1] += seats;
            if (last < n) {
                ans[last] -= seats; // (last - 1) + 1 == last
            }
        }

        for (int i = 1; i < n; i++) {
            ans[i] += ans[i - 1];
        }
        return ans;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The difference array eliminates the loop over every flight in a booking, cutting worst-case `4 * 10^8` operations (`2 * 10^4` bookings × `2 * 10^4` flights) down to `4 * 10^4`.",
        alternatives: [
          "**Brute force loop (`O(b * n)`):** Times out at max constraints.",
          "**Separate `diff[n + 1]` array:** Equally fast (`O(n + b)`), just wastes one extra array allocation — though it eliminates the `if (last < n)` check."
        ],
        honestNote:
          "Check overflow quickly: max total seats per flight is `2 * 10^4 * 10^4 = 2 * 10^8`, which fits safely inside a 32-bit `int`."
      },
      dryRun: {
        setup: "Trace on `bookings = [[1, 2, 10], [2, 3, 20], [2, 5, 25]], n = 5`.",
        columns: ["Step", "Operation (0-indexed)", "ans"],
        rows: [
          ["Booking 1", "`[1,2,10]` → `ans[0]+=10, ans[2]-=10`", "`[10, 0, -10, 0, 0]`"],
          ["Booking 2", "`[2,3,20]` → `ans[1]+=20, ans[3]-=20`", "`[10, 20, -10, -20, 0]`"],
          ["Booking 3", "`[2,5,25]` → `ans[1]+=25` (`last==n`, skip)", "`[10, 45, -10, -20, 0]`"],
          ["Prefix sum", "Accumulate left → right", "`[10, 55, 45, 25, 25]`"]
        ],
        result: "Returns `[10, 55, 45, 25, 25]`."
      },
      edgeCases: [
        "Booking covers a single flight `[3, 3, 15]` (`n = 5`) → `ans[2] += 15`, `ans[3] -= 15`; only flight 3 gets `15`.",
        "Booking covers all flights `[1, n, 10]` → `ans[0] += 10`, `last == n` skipped; every flight gets `10`.",
        "`n = 1` with multiple bookings → prefix loop skipped; `ans[0]` holds the exact sum."
      ],
      commonMistake:
        "Forgetting to convert `first` from 1-indexed to 0-indexed, or subtracting at `last - 1` instead of `last` (accidentally dropping the last flight in every booking)."
    },

    /* ========================= QUESTION 118 ========================= */
    {
      number: 118,
      title: "Minimum Penalty for a Shop",
      difficulty: "Medium",
      statement:
        "You are given a string `customers` of `'Y'` (customer arrives) and `'N'` (no customer) representing hours `0..n-1`. If the shop closes at hour `j` (`0 <= j <= n`), it incurs a penalty of `+1` for every **open** hour (`0 <= i < j`) with `'N'`, and `+1` for every **closed** hour (`j <= i < n`) with `'Y'`. Return the **earliest** closing hour `j` that achieves the minimum penalty.",
      example:
        "Input:  customers = \"YYNY\"\nOutput: 2\n\nExplanation:\nClose at 0: 3 ('Y','Y','Y')\nClose at 1: 2 ('Y','Y')\nClose at 2: 1 ('Y')\nClose at 3: 2 ('N','Y')\nClose at 4: 1 ('N')\nMinimum penalty is 1; earliest hour is 2.",
      constraints: [
        "`1 <= customers.length <= 10^5`",
        "`customers[i]` is either `'Y'` or `'N'`."
      ],
      howToThink: [
        "**Split each closing hour `j` into prefix + suffix:** `penalty(j) = (count of 'N' strictly before j) + (count of 'Y' at or after j)`. Just like *Find Pivot Index*, you can evaluate every split cleanly in `O(n)`!",
        "**Even cleaner — track the *change* in penalty:** Start with `j = 0`. Suppose we push closing time one hour later (from `i` to `i + 1`), so hour `i` becomes **open** instead of closed:\n- If `customers[i] == 'Y'`, we *saved* a missed customer → penalty changes by **`-1`**.\n- If `customers[i] == 'N'`, we *wasted* an open hour → penalty changes by **`+1`**.",
        "**We don't even need `totalY`!** Because adding the same constant `totalY` to every closing hour doesn't change *which* hour is minimum, track `delta` starting at `0`, update `minDelta` only on **strict `<`**, and record `bestHour = i + 1`."
      ],
      bruteForce: {
        approach:
          "Try every closing hour `j` from `0` to `n`. For each `j`, count `'N'` in `[0..j-1]` and `'Y'` in `[j..n-1]`. Track the minimum penalty and update `bestHour` only when a strictly smaller penalty is found.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int bestClosingTime(String customers) {
        int n = customers.length();
        int bestPenalty = Integer.MAX_VALUE;
        int bestHour = 0;

        for (int j = 0; j <= n; j++) {
            int penalty = 0;
            for (int i = 0; i < j; i++) {
                if (customers.charAt(i) == 'N') penalty++;
            }
            for (int i = j; i < n; i++) {
                if (customers.charAt(i) == 'Y') penalty++;
            }
            if (penalty < bestPenalty) {
                bestPenalty = penalty;
                bestHour = j;
            }
        }
        return bestHour;
    }
}`
      },
      optimal: {
        approach:
          "Walk through `customers` once tracking `delta` — the penalty change relative to closing at hour `0`. Each `'Y'` decreases `delta` by `1` and each `'N'` increases `delta` by `1`. Whenever `delta < minDelta` (strict `<` to keep the earliest hour on ties), update `minDelta = delta` and `bestHour = i + 1`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int bestClosingTime(String customers) {
        int delta = 0;     // penalty(i + 1) - penalty(0)
        int minDelta = 0;  // closing at hour 0 starts with delta = 0
        int bestHour = 0;

        for (int i = 0; i < customers.length(); i++) {
            delta += (customers.charAt(i) == 'Y') ? -1 : 1;
            if (delta < minDelta) {
                minDelta = delta;
                bestHour = i + 1;
            }
        }
        return bestHour;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Observing how the prefix/suffix penalty shifts from `j` to `j + 1` eliminates both inner loops and even avoids a separate first pass to count total `'Y'`s.",
        alternatives: [
          "**Explicit `prefixN[]` + `suffixY[]` arrays (`O(n)` time, `O(n)` space):** Very intuitive way to derive the solution on a whiteboard before compressing it to `O(1)` space.",
          "**Two-pass `totalY` + running penalty (`O(n)` time, `O(1)` space):** Exactly equivalent to our one-pass `delta` solution, just computes the constant offset `totalY` first."
        ],
        honestNote:
          "This is the same **'relative prefix balance'** trick as *Find the Highest Altitude*: notice that maximizing `(Y - N)` in the prefix is mathematically identical to minimizing `delta = (N - Y)`!"
      },
      dryRun: {
        setup: "Trace on `customers = \"YYNY\"`. Start: `delta = 0`, `minDelta = 0`, `bestHour = 0`.",
        columns: ["i", "char", "Shift hour", "delta", "delta < minDelta?", "bestHour"],
        rows: [
          ["0", "'Y'", "→ 1", "`-1`", "Yes (`-1 < 0`) → `minDelta = -1`", "1"],
          ["1", "'Y'", "→ 2", "`-2`", "Yes (`-2 < -1`) → `minDelta = -2`", "2"],
          ["2", "'N'", "→ 3", "`-1`", "No (`-1 < -2` false)", "2"],
          ["3", "'Y'", "→ 4", "`-2`", "No (`-2 < -2` false — keep earliest!)", "2"]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "All `'N'` (e.g., `\"NNNN\"`) → `delta` only goes up (`1, 2, 3, 4`); `bestHour` stays `0`.",
        "All `'Y'` (e.g., `\"YYYY\"`) → `delta` keeps dropping (`-1, -2, -3, -4`); `bestHour` becomes `n = 4`.",
        "Tie between multiple hours → strict `<` guarantees we return the **earliest** closing hour."
      ],
      commonMistake:
        "Setting `bestHour = i` instead of `i + 1` (off by one — after examining hour `i`, the new closing time is right *after* hour `i`), or using `<=` instead of `<` and returning a later tied hour."
    },

    /* ========================= QUESTION 119 ========================= */
    {
      number: 119,
      title: "Number of Submatrices That Sum to Target",
      difficulty: "Hard",
      statement:
        "Given an `m × n` integer matrix `matrix` and an integer `target`, return the **number of non-empty submatrices** whose elements sum to `target`. A submatrix `(x1, y1, x2, y2)` includes every cell `(x, y)` with `x1 <= x <= x2` and `y1 <= y <= y2`.",
      example:
        "Input:  matrix = [[0, 1, 0], [1, 1, 1], [0, 1, 0]], target = 0\nOutput: 4\n\nExplanation: The four 1x1 zero cells at (0,0), (0,2), (2,0), and (2,2) each sum to 0.",
      constraints: [
        "`1 <= matrix.length <= 100`",
        "`1 <= matrix[0].length <= 100`",
        "`-1000 <= matrix[i][j] <= 1000`",
        "`-10^8 <= target <= 10^8`"
      ],
      howToThink: [
        "**Squash 2D down to 1D!** We already know how to count 1D subarrays summing to `target` in `O(n)` using **Prefix Sum + HashMap** (Q108).",
        "**Fix the top and bottom rows `(r1, r2)`:** Between rows `r1` and `r2`, squash each column into one number: `colSum[c] = sum of matrix[r1..r2][c]`. As `r2` moves down one row at a time, simply add `colSum[c] += matrix[r2][c]` in `O(n)`.",
        "**Now run Q108 on `colSum`!** Every 1D subarray `colSum[c1..c2]` corresponds to **exactly one** submatrix `(r1, c1, r2, c2)`! Count how many sum to `target` using `freq.put(0, 1)`."
      ],
      bruteForce: {
        approach:
          "Enumerate all pairs of rows `(r1, r2)` and pairs of columns `(c1, c2)`, and compute the sum of each submatrix using a 2D prefix sum array in `O(1)`.",
        time: "O(m² * n²)",
        space: "O(m * n)",
        code: `class Solution {
    public int numSubmatrixSumTarget(int[][] matrix, int target) {
        int m = matrix.length, n = matrix[0].length;
        int[][] pref = new int[m + 1][n + 1];
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                pref[r + 1][c + 1] = matrix[r][c] + pref[r][c + 1] + pref[r + 1][c] - pref[r][c];
            }
        }

        int count = 0;
        for (int r1 = 0; r1 < m; r1++) {
            for (int r2 = r1; r2 < m; r2++) {
                for (int c1 = 0; c1 < n; c1++) {
                    for (int c2 = c1; c2 < n; c2++) {
                        int sum = pref[r2 + 1][c2 + 1] - pref[r1][c2 + 1]
                                - pref[r2 + 1][c1] + pref[r1][c1];
                        if (sum == target) count++;
                    }
                }
            }
        }
        return count;
    }
}`
      },
      optimal: {
        approach:
          "For every top row `r1`, initialize `colSum = new int[n]`. Expand bottom row `r2` from `r1` to `m - 1`, adding `matrix[r2][c]` into `colSum[c]`. On each expanded row band, run the exact 1D **Prefix Sum + HashMap** count from Q108 (`freq.put(0, 1)`) to count all column ranges summing to `target`.",
        time: "O(m² * n)",
        space: "O(n)",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int numSubmatrixSumTarget(int[][] matrix, int target) {
        int m = matrix.length;
        int n = matrix[0].length;
        int total = 0;

        Map<Integer, Integer> freq = new HashMap<>();

        for (int r1 = 0; r1 < m; r1++) {
            int[] colSum = new int[n];
            for (int r2 = r1; r2 < m; r2++) {
                for (int c = 0; c < n; c++) {
                    colSum[c] += matrix[r2][c];
                }

                // Exact Q108: count 1D subarrays of colSum summing to target
                freq.clear();
                freq.put(0, 1);
                int running = 0;
                for (int val : colSum) {
                    running += val;
                    total += freq.getOrDefault(running - target, 0);
                    freq.put(running, freq.getOrDefault(running, 0) + 1);
                }
            }
        }
        return total;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Replacing the `(c1, c2)` double loop with 1D Prefix Sum + HashMap cuts a full factor of `n`, dropping runtime from `O(m² * n²)` (`~10^8` checks) to `O(m² * n)` (`~10^6` operations).",
        alternatives: [
          "**4 nested loops + 2D prefix sum (`O(m² * n²)`):** Easy to code, but wastes a factor of `n` and approaches time limits on `100 × 100` grids.",
          "**Fixing `(c1, c2)` instead of `(r1, r2)`:** Runs in `O(n² * m)` — mention in an interview that if `m > n`, fixing the *smaller* dimension gives `O(min(m, n)² * max(m, n))`!"
        ],
        honestNote:
          "Notice how reusing a single `HashMap` via `freq.clear()` keeps allocation pressure low inside the double loop — a small detail interviewers love seeing on Hard problems."
      },
      dryRun: {
        setup: "Trace on `matrix = [[0, 1, 0], [1, 1, 1], [0, 1, 0]], target = 0`.",
        columns: ["Row band (r1..r2)", "colSum", "Subarrays summing to 0", "Matches"],
        rows: [
          ["`0..0`", "`[0, 1, 0]`", "`col 0..0`, `col 2..2`", "`2`"],
          ["`0..1`", "`[1, 2, 1]`", "none", "`0`"],
          ["`0..2`", "`[1, 3, 1]`", "none", "`0`"],
          ["`1..1`", "`[1, 1, 1]`", "none", "`0`"],
          ["`1..2`", "`[1, 2, 1]`", "none", "`0`"],
          ["`2..2`", "`[0, 1, 0]`", "`col 0..0`, `col 2..2`", "`2`"]
        ],
        result: "Total matches = `2 + 0 + 0 + 0 + 0 + 2 = 4`."
      },
      edgeCases: [
        "`1 × 1` matrix `[[5]], target = 5` → returns `1`; `target = 0` → returns `0`.",
        "Negative values canceling out (e.g., `[[1, -1], [-1, 1]], target = 0`) → `HashMap` handles negatives naturally (returns `5`: four 1×2/2×1 submatrices plus the full 2×2).",
        "Max submatrix sum magnitude is `100 * 100 * 1000 = 10^7`, which fits safely inside `int`."
      ],
      commonMistake:
        "Forgetting to reset `freq.clear(); freq.put(0, 1);` for each new `(r1, r2)` band (leaks prefix sums from the previous band!), OR resetting `colSum` inside the `r2` loop instead of the `r1` loop."
    },

    /* ========================= QUESTION 120 ========================= */
    {
      number: 120,
      title: "Maximum Sum of 3 Non-Overlapping Subarrays",
      difficulty: "Hard",
      statement:
        "Given an integer array `nums` and an integer `k`, find **three non-overlapping** contiguous subarrays of length `k` with the **maximum total sum**. Return their starting indices `[i, j, l]` (`i + k <= j` and `j + k <= l`). If multiple answers tie for the maximum sum, return the **lexicographically smallest** one.",
      example:
        "Input:  nums = [1, 2, 1, 2, 6, 7, 5, 1], k = 2\nOutput: [0, 3, 5]\n\nExplanation: Subarrays [1,2] (at 0, sum 3), [2,6] (at 3, sum 8), and [7,5] (at 5, sum 12) give the maximum sum 23. Note [1,2] at index 2 also sums to 3, but index 0 is lexicographically smaller.",
      constraints: [
        "`1 <= nums.length <= 2 * 10^4`",
        "`1 <= nums[i] <= 65535`",
        "`1 <= k <= floor(nums.length / 3)`"
      ],
      howToThink: [
        "**Fix the middle subarray!** If you try to pick all three at once, you have `O(n³)` triples. Instead, fix the **middle** window start `mid` — now the left window and right window become completely **independent**!",
        "**Step 1 — Precompute every window sum using Prefix Sum:** Build `prefix` of length `n + 1`, then compute `winSum[i] = prefix[i + k] - prefix[i]` for every valid window start `0 <= i <= n - k`.",
        "**Step 2 — Precompute `left[]` and `right[]` best-window arrays:**\n- `left[i]` = index of the highest-sum window starting in `[0..i]` (scan left→right; use strict **`>`** so ties keep the **earlier** index).\n- `right[i]` = index of the highest-sum window starting in `[i..wCount-1]` (scan right→left; use **`>=`** so ties prefer the **earlier** index on the left!).",
        "**Step 3 — Sweep `mid` in one pass:** For each `mid` from `k` to `wCount - 1 - k`, the best non-overlapping left window is `left[mid - k]` and the best right window is `right[mid + k]`. Pick the triple with the strictly greatest sum!"
      ],
      bruteForce: {
        approach:
          "Precompute window sums `winSum[i]` of length `k`, then test every valid non-overlapping triple `(i, j, l)` with `j >= i + k` and `l >= j + k` in three nested loops, updating only when the total sum strictly improves.",
        time: "O(n³)",
        space: "O(n)",
        code: `class Solution {
    public int[] maxSumOfThreeSubarrays(int[] nums, int k) {
        int n = nums.length;
        int wCount = n - k + 1;
        int[] prefix = new int[n + 1];
        for (int i = 0; i < n; i++) {
            prefix[i + 1] = prefix[i] + nums[i];
        }
        int[] winSum = new int[wCount];
        for (int i = 0; i < wCount; i++) {
            winSum[i] = prefix[i + k] - prefix[i];
        }

        int bestSum = -1;
        int[] ans = new int[3];
        for (int i = 0; i < wCount; i++) {
            for (int j = i + k; j < wCount; j++) {
                for (int l = j + k; l < wCount; l++) {
                    int total = winSum[i] + winSum[j] + winSum[l];
                    if (total > bestSum) {
                        bestSum = total;
                        ans[0] = i;
                        ans[1] = j;
                        ans[2] = l;
                    }
                }
            }
        }
        return ans;
    }
}`
      },
      optimal: {
        approach:
          "Pure prefix/suffix arrays — zero complex data structures needed! First build `prefix` and `winSum` (all length-`k` window sums). Next build two helper arrays: `left[i]` stores the best window index in `[0..i]`, and `right[i]` stores the best window index in `[i..wCount-1]`. Finally loop over every valid middle start `mid` from `k` to `wCount - 1 - k` and test `winSum[left[mid - k]] + winSum[mid] + winSum[right[mid + k]]`.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public int[] maxSumOfThreeSubarrays(int[] nums, int k) {
        int n = nums.length;
        int wCount = n - k + 1;

        // 1. Prefix sum -> every length-k window sum in O(1)
        int[] prefix = new int[n + 1];
        for (int i = 0; i < n; i++) {
            prefix[i + 1] = prefix[i] + nums[i];
        }
        int[] winSum = new int[wCount];
        for (int i = 0; i < wCount; i++) {
            winSum[i] = prefix[i + k] - prefix[i];
        }

        // 2. Prefix best: left[i] = best window start in [0..i] (earliest on tie)
        int[] left = new int[wCount];
        left[0] = 0;
        for (int i = 1; i < wCount; i++) {
            if (winSum[i] > winSum[left[i - 1]]) {
                left[i] = i;
            } else {
                left[i] = left[i - 1];
            }
        }

        // 3. Suffix best: right[i] = best window start in [i..wCount-1] (earliest on tie)
        int[] right = new int[wCount];
        right[wCount - 1] = wCount - 1;
        for (int i = wCount - 2; i >= 0; i--) {
            if (winSum[i] >= winSum[right[i + 1]]) {
                right[i] = i;
            } else {
                right[i] = right[i + 1];
            }
        }

        // 4. Fix the middle window and query best left & right in O(1)
        int bestSum = -1;
        int[] ans = new int[3];
        for (int mid = k; mid <= wCount - 1 - k; mid++) {
            int l = left[mid - k];
            int r = right[mid + k];
            int total = winSum[l] + winSum[mid] + winSum[r];
            if (total > bestSum) {
                bestSum = total;
                ans[0] = l;
                ans[1] = mid;
                ans[2] = r;
            }
        }
        return ans;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Fixing the middle window decouples the left and right choices, and the `left[]`/`right[]` prefix/suffix arrays answer both best-window queries in `O(1)` — turning `O(n³)` into pure `O(n)`.",
        alternatives: [
          "**Brute force triple loop (`O(n³)`):** Completely infeasible at `n = 2 * 10^4`.",
          "**Three synchronized sliding windows (`O(n)` time, `O(1)` extra space):** Exists as a clever space optimization, though much harder to keep bug-free under interview pressure."
        ],
        honestNote:
          "This is the ultimate proof of how far **prefix + suffix arrays** go: even a classic LeetCode Hard becomes four short, crystal-clear loops. Check overflow too — `2 * 10^4 * 65535 ≈ 1.31 * 10^9`, which fits inside `int` (switch to `long` if values could ever exceed that)."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 2, 1, 2, 6, 7, 5, 1], k = 2` (`wCount = 7`).\n`winSum = [3, 3, 3, 8, 13, 12, 6]`\n`left   = [0, 0, 0, 3,  4,  4, 4]`\n`right  = [4, 4, 4, 4,  4,  5, 6]`",
        columns: ["mid", "l = left[mid-2]", "r = right[mid+2]", "Sums (L + M + R)", "best"],
        rows: [
          ["2", "`left[0] = 0` (sum 3)", "`right[4] = 4` (sum 13)", "`3 + 3 + 13 = 19`", "`[0, 2, 4]` (19)"],
          ["3", "`left[1] = 0` (sum 3)", "`right[5] = 5` (sum 12)", "`3 + 8 + 12 = 23`", "`[0, 3, 5]` (23)"],
          ["4", "`left[2] = 0` (sum 3)", "`right[6] = 6` (sum 6)", "`3 + 13 + 6 = 22`", "`[0, 3, 5]` (23)"]
        ],
        result: "Returns `[0, 3, 5]` (sum `23`)."
      },
      edgeCases: [
        "Exact fit `n = 3 * k` (e.g., `nums = [1, 2, 3], k = 1`) → only `mid = 1` runs, returns `[0, 1, 2]`.",
        "All elements equal `[5, 5, 5, 5, 5, 5], k = 2` → strict `>` in `left` and `final`, and `>=` in `right`, guarantee `[0, 2, 4]` (lexicographically smallest!).",
        "Tie on the right side (e.g., `nums = [1, 2, 1, 2, 1, 2, 1, 2, 1], k = 2`) → `right` uses `>=` so it picks the smaller index on every tie."
      ],
      commonMistake:
        "Using strict `>` instead of `>=` when building `right[]`! Scanning right-to-left with `>` keeps the *larger* tied index instead of the lexicographically smaller one."
    }
  ]
};
