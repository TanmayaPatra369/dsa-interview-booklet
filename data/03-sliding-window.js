/* ==========================================================================
   Chapter 3: Sliding Window (Questions 71–98)
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[3] = {
  intro: {
    whatItIs: [
      "Sliding Window keeps track of a **contiguous range** (`subarray` or `substring`) between two pointers `left` and `right`. Instead of restarting from scratch and re-summing or re-counting everything for every possible start index, you **slide** the boundaries forward and only update the elements entering and leaving the window.",
      "There are two main flavors: **Fixed-size windows** always have length `k` (you add `right` and drop `left = right - k` on every step). **Variable-size windows** expand `right` to include new elements and shrink `left` in a `while` loop whenever the window breaks a rule (for *longest* problems) or already satisfies the goal (for *shortest* problems)."
    ],
    clues: [
      "The problem asks about a **contiguous subarray** or **substring** (never a subsequence where elements can be skipped).",
      "You see phrases like **\"of size k\"**, **\"consecutive elements\"**, **\"longest substring with at most...\"**, or **\"smallest subarray with sum >= target\"**.",
      "A brute-force solution checks every `(start, end)` pair in `O(n²)` or `O(n * k)` time, doing repeated work on overlapping ranges.",
      "Adding an element to the window pushes a condition monotonically in one direction (for example, all numbers are **non-negative**, so expanding only increases the sum and shrinking only decreases it).",
      "You need to count subarrays with **exactly `k`** of something — a huge hint for `atMost(k) - atMost(k - 1)` when elements are non-negative."
    ],
    templateSummary:
      "Most Sliding Window problems reduce to one of two clean Java templates: slide a fixed width `k`, or expand `right` and shrink `left` while an invariant is violated (or satisfied).",
    javaTemplate: `class SlidingWindowTemplates {
    // Pattern A: Fixed-size window of length k
    public int maxFixedWindowSum(int[] nums, int k) {
        int windowSum = 0;
        for (int i = 0; i < k; i++) {
            windowSum += nums[i];
        }
        int best = windowSum;
        for (int right = k; right < nums.length; right++) {
            windowSum += nums[right];          // element entering
            windowSum -= nums[right - k];      // element leaving
            best = Math.max(best, windowSum);
        }
        return best;
    }

    // Pattern B: Variable-size window (longest valid subarray)
    public int longestAtMostK(int[] nums, int k) {
        int left = 0;
        int state = 0;   // sum, zero count, distinct count, etc.
        int best = 0;
        for (int right = 0; right < nums.length; right++) {
            // 1. Expand: include nums[right] in state
            state += nums[right];

            // 2. Shrink: restore validity while window is invalid
            while (state > k) {
                state -= nums[left];
                left++;
            }

            // 3. Record answer while window [left..right] is valid
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
    templateNotes: [
      "Window length of an inclusive range `[left..right]` is always `right - left + 1` — double-check off-by-one errors here.",
      "Even though Pattern B has a `while` loop inside a `for` loop, its time complexity is still **`O(n)`** because `left` and `right` each move forward at most `n` times.",
      "Watch out for **negative numbers**: a standard variable-size sum window breaks when adding an element can *decrease* the sum. In that case, mention Prefix Sum + HashMap instead.",
      "For **shortest valid** window problems, update `best = Math.min(best, right - left + 1)` **inside** the `while (valid)` loop right before shrinking `left`."
    ]
  },

  questions: [
    /* ========================= QUESTION 71 ========================= */
    {
      number: 71,
      title: "Maximum Average Subarray I",
      difficulty: "Easy",
      statement:
        "You are given an integer array `nums` consisting of `n` elements, and an integer `k`. Find a **contiguous subarray** whose length is equal to `k` that has the **maximum average value**, and return this value as a `double`.",
      example:
        "Input:  nums = [1, 12, -5, -6, 50, 3], k = 4\nOutput: 12.75\n\nExplanation: The subarray [12, -5, -6, 50] has sum 51, so average = 51 / 4 = 12.75.",
      constraints: [
        "`n == nums.length`",
        "`1 <= k <= n <= 10^5`",
        "`-10^4 <= nums[i] <= 10^4`"
      ],
      howToThink: [
        "**Notice `k` is fixed:** Every candidate subarray divides by the exact same number `k`. So maximizing the average is identical to maximizing the **sum** — do the division only once at the very end.",
        "**Spot the repeated work:** Adjacent windows of size `k` share `k - 1` elements. Re-summing all `k` elements every time wastes work.",
        "**Slide the window:** Compute the first window sum `nums[0..k-1]`. Then for each new index `right` from `k` to `n - 1`, add `nums[right]` and subtract `nums[right - k]`.",
        "**Check integer bounds:** With `n <= 10^5` and `|nums[i]| <= 10^4`, the maximum sum magnitude is `10^9`, which fits inside a Java `int` (`long` is also fine for extra safety)."
      ],
      bruteForce: {
        approach:
          "Try every starting index `i` from `0` to `n - k`. Run an inner loop over the `k` elements `nums[i..i+k-1]` to compute their sum, track the largest sum, and return `(double) maxSum / k`.",
        time: "O(n * k)",
        space: "O(1)",
        code: `class Solution {
    public double findMaxAverage(int[] nums, int k) {
        int maxSum = Integer.MIN_VALUE;
        for (int i = 0; i <= nums.length - k; i++) {
            int sum = 0;
            for (int j = i; j < i + k; j++) {
                sum += nums[j];
            }
            maxSum = Math.max(maxSum, sum);
        }
        return (double) maxSum / k;
    }
}`
      },
      optimal: {
        approach:
          "Build the sum of the first `k` elements. Initialize `maxSum = windowSum`. Then slide the window one step at a time from `right = k` to `nums.length - 1`: add the incoming element `nums[right]` and subtract the outgoing element `nums[right - k]`. Update `maxSum` at each step, and divide by `k` once at the end.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public double findMaxAverage(int[] nums, int k) {
        int windowSum = 0;
        for (int i = 0; i < k; i++) {
            windowSum += nums[i];
        }

        int maxSum = windowSum;
        for (int right = k; right < nums.length; right++) {
            windowSum += nums[right] - nums[right - k];
            maxSum = Math.max(maxSum, windowSum);
        }

        return (double) maxSum / k;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Fixed-size Sliding Window eliminates the inner loop of length `k`, reusing the overlapping `k - 1` elements in `O(1)` time per shift.",
        alternatives: [
          "**Brute force nested loops (`O(n * k)`):** When `n = 10^5` and `k = 5 * 10^4`, it performs `~2.5 * 10^9` additions and times out.",
          "**Sorting:** Destroys element order — invalid because the subarray must be **contiguous**."
        ],
        honestNote:
          "Because `k` is constant across all windows, deferring the division until the return statement avoids both floating-point rounding drift and repeated division overhead."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 12, -5, -6, 50, 3]`, `k = 4`.",
        columns: ["Step", "Window", "Outgoing / Incoming", "windowSum", "maxSum"],
        rows: [
          ["init", "[1, 12, -5, -6]", "first 4 elements", "2", "2"],
          ["right = 4", "[12, -5, -6, 50]", "-1, +50", "51", "51"],
          ["right = 5", "[-5, -6, 50, 3]", "-12, +3", "42", "51"]
        ],
        result: "Returns `(double) 51 / 4 = 12.75`."
      },
      edgeCases: [
        "All negative numbers like `[-5, -2, -9]`, `k = 2` → initializing `maxSum = windowSum` (not `0`!) correctly gives `-3.5`.",
        "`k == nums.length` → the second loop does not run; returns the average of the whole array.",
        "`k == 1` → simply returns the maximum single element as a `double`."
      ],
      commonMistake:
        "Initializing `maxSum = 0` instead of `windowSum` — if all numbers are negative, the code wrongly returns `0.0`. Also watch out for integer division `maxSum / k` without casting to `(double)`."
    },

    /* ========================= QUESTION 72 ========================= */
    {
      number: 72,
      title: "Contains Duplicate II",
      difficulty: "Easy",
      statement:
        "Given an integer array `nums` and an integer `k`, return `true` if there are two **distinct indices** `i` and `j` such that `nums[i] == nums[j]` and `|i - j| <= k`. Otherwise, return `false`.",
      example:
        "Input:  nums = [1, 2, 3, 1], k = 3\nOutput: true\n\nExplanation: nums[0] == nums[3] == 1, and |0 - 3| = 3 <= 3.",
      constraints: [
        "`1 <= nums.length <= 10^5`",
        "`-10^9 <= nums[i] <= 10^9`",
        "`0 <= k <= 10^5`"
      ],
      howToThink: [
        "**Translate the distance condition into a window:** Saying `|i - j| <= k` means the two matching elements must sit inside a sliding window containing at most `k + 1` elements (the current element plus the previous `k` elements).",
        "**Maintain the active neighborhood:** Keep a `HashSet` holding only the last `k` values we walked past.",
        "**Evict stale elements:** Whenever our window size exceeds `k` (i.e., `i > k`), remove `nums[i - k - 1]` from the set before checking — or remove it as soon as `window.size() > k` after adding.",
        "**Check `k = 0`:** Two *distinct* indices can never have distance `<= 0`, so `k == 0` is immediately `false` (and our sliding window handles it naturally if we evict when `i > k`)."
      ],
      bruteForce: {
        approach:
          "For every index `i`, check up to the next `k` indices `j` from `i + 1` to `Math.min(n - 1, i + k)`. If `nums[i] == nums[j]`, return `true`.",
        time: "O(n * min(n, k))",
        space: "O(1)",
        code: `class Solution {
    public boolean containsNearbyDuplicate(int[] nums, int k) {
        for (int i = 0; i < nums.length; i++) {
            int limit = Math.min(nums.length - 1, i + k);
            for (int j = i + 1; j <= limit; j++) {
                if (nums[i] == nums[j]) {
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
          "Maintain a `HashSet<Integer>` representing the previous at-most-`k` elements. At each index `i`, first remove `nums[i - k - 1]` if `i > k` so every remaining element is within distance `k`. Then try `window.add(nums[i])` — if it returns `false`, a duplicate exists within distance `k`.",
        time: "O(n) average",
        space: "O(min(n, k))",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public boolean containsNearbyDuplicate(int[] nums, int k) {
        Set<Integer> window = new HashSet<>();
        for (int i = 0; i < nums.length; i++) {
            if (i > k) {
                window.remove(nums[i - k - 1]);
            }
            if (!window.add(nums[i])) {
                return true;
            }
        }
        return false;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The sliding `HashSet` replaces the inner scan of up to `k` neighbors with an `O(1)` average lookup and also caps memory at `O(min(n, k))` instead of storing the whole array.",
        alternatives: [
          "**Brute force neighbor scan (`O(n * k)`):** Degrades to `O(n²)` when `k` is close to `n`.",
          "**HashMap of `value -> lastIndex`:** Equally valid in `O(n)` time, though it uses `O(n)` space instead of `O(min(n, k))`."
        ],
        honestNote:
          "Both Sliding Window + `HashSet` (`O(n)` time, `O(min(n, k))` space) and `HashMap` storing each value's latest index (`O(n)` time, `O(n)` space) are great interview solutions. The `HashSet` version wins on memory when `k` is much smaller than `n`."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 2, 3, 1, 2, 3]`, `k = 2`.",
        columns: ["i", "nums[i]", "Removed", "window before add", "Action / window after"],
        rows: [
          ["0", "1", "—", "{}", "add 1 → `{1}`"],
          ["1", "2", "—", "{1}", "add 2 → `{1, 2}`"],
          ["2", "3", "—", "{1, 2}", "add 3 → `{1, 2, 3}`"],
          ["3", "1", "nums[0] = 1", "{2, 3}", "add 1 → `{1, 2, 3}` (distance was 3 > 2)"],
          ["4", "2", "nums[1] = 2", "{1, 3}", "add 2 → `{1, 2, 3}`"],
          ["5", "3", "nums[2] = 3", "{1, 2}", "add 3 → `{1, 2, 3}`"]
        ],
        result: "Returns `false` because every duplicate is at distance 3, which exceeds `k = 2`."
      },
      edgeCases: [
        "`k == 0` → at `i = 1`, `nums[0]` is removed before adding `nums[1]`, so `window` is always empty when checking; returns `false`.",
        "`k >= nums.length` → nothing is ever removed; behaves identically to *Contains Duplicate I*.",
        "Duplicate at exact boundary `j - i == k` (like `[1, 2, 1]`, `k = 2`) → at `i = 2`, `i > k` is false so `nums[0]` is still present; returns `true`."
      ],
      commonMistake:
        "Removing `nums[i - k]` **before** checking `nums[i]` — that drops an element that is at exact valid distance `k`! Remove `nums[i - k - 1]` when `i > k` (or check first and remove `nums[i - k]` after)."
    },

    /* ========================= QUESTION 73 ========================= */
    {
      number: 73,
      title: "Minimum Difference Between Highest and Lowest of K Scores",
      difficulty: "Easy",
      statement:
        "You are given a 0-indexed integer array `nums`, where `nums[i]` represents the score of the `i`-th student, and an integer `k`. Pick the scores of any `k` students from the array so that the **difference between the highest and the lowest** of the `k` scores is **minimized**. Return this minimum possible difference.",
      example:
        "Input:  nums = [9, 4, 1, 7], k = 2\nOutput: 2\n\nExplanation: Choosing [9, 7] gives 9 - 7 = 2, which is the smallest difference among all pairs.",
      constraints: [
        "`1 <= k <= nums.length <= 1000`",
        "`0 <= nums[i] <= 10^5`"
      ],
      howToThink: [
        "**Notice order does NOT matter:** You can pick *any* `k` students — they do not need to be adjacent in the original array.",
        "**Think about what minimizes spread:** Once you pick the lowest score `x` and highest score `y`, picking any `k - 2` scores strictly between `x` and `y` keeps the difference equal to `y - x`. If you skipped an in-between value to grab a farther one, the gap could only grow.",
        "**Sort first!** In the sorted array, the best group of `k` scores is guaranteed to be **contiguous** — a window of size `k`!",
        "**Slide a fixed window of size `k`:** For every window `[i .. i + k - 1]`, the lowest is `nums[i]` and the highest is `nums[i + k - 1]`. Track the minimum `nums[i + k - 1] - nums[i]`."
      ],
      bruteForce: {
        approach:
          "Sort the array and try every subset? Without sorting, generating all `C(n, k)` combinations takes exponential time — completely impractical even for `n = 100`. A simpler `O(n²)` attempt fixes every minimum `nums[i]` and counts how many elements `>= nums[i]` exist to find the `k`-th smallest.",
        time: "O(n²) for fixed-min scan (or exponential for all subsets)",
        space: "O(n) for counting/temp storage",
        code: `import java.util.Arrays;

class Solution {
    public int minimumDifference(int[] nums, int k) {
        if (k == 1) return 0;
        int minDiff = Integer.MAX_VALUE;
        for (int i = 0; i < nums.length; i++) {
            int low = nums[i];
            int count = 0;
            int[] candidates = new int[nums.length];
            for (int num : nums) {
                if (num >= low) {
                    candidates[count++] = num;
                }
            }
            if (count >= k) {
                Arrays.sort(candidates, 0, count);
                minDiff = Math.min(minDiff, candidates[k - 1] - low);
            }
        }
        return minDiff;
    }
}`
      },
      optimal: {
        approach:
          "Handle `k == 1` quickly by returning `0`. Sort `nums` ascending with `Arrays.sort(nums)`. Now slide a fixed window of length `k` across the sorted array and take the minimum of `nums[i + k - 1] - nums[i]`.",
        time: "O(n log n)",
        space: "O(log n) to O(n) depending on Java sort internals",
        code: `import java.util.Arrays;

class Solution {
    public int minimumDifference(int[] nums, int k) {
        if (k == 1) return 0;
        Arrays.sort(nums);

        int minDiff = Integer.MAX_VALUE;
        for (int i = 0; i <= nums.length - k; i++) {
            minDiff = Math.min(minDiff, nums[i + k - 1] - nums[i]);
        }
        return minDiff;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting brings close values together, turning a subset-selection problem into a simple fixed-size Sliding Window where min and max sit right at the window endpoints in `O(1)`.",
        alternatives: [
          "**Trying all subsets of size `k`:** Exponential `O(C(n, k))` — completely unusable.",
          "**Sorting once + checking `k` windows (`O(n log n)`):** Clean, optimal for general integer ranges."
        ],
        honestNote:
          "Because `0 <= nums[i] <= 10^5`, you could technically replace `Arrays.sort` with counting sort, though `Arrays.sort` is far simpler, faster in practice for `n <= 1000`, and preferred in interviews."
      },
      dryRun: {
        setup: "Trace on `nums = [9, 4, 1, 7]`, `k = 2`. After sorting: `[1, 4, 7, 9]`.",
        columns: ["i", "Window [i..i+k-1]", "Difference", "minDiff"],
        rows: [
          ["0", "[1, 4]", "4 - 1 = 3", "3"],
          ["1", "[4, 7]", "7 - 4 = 3", "3"],
          ["2", "[7, 9]", "9 - 7 = 2", "2"]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "`k == 1` → choosing one student always gives `max - min = 0`.",
        "`k == nums.length` → single window `[0..n-1]`, returns `nums[n - 1] - nums[0]`.",
        "Duplicate scores like `[5, 5, 5, 10]`, `k = 3` → window `[5, 5, 5]` yields `0`."
      ],
      commonMistake:
        "Using `nums[i + k] - nums[i]` instead of `nums[i + k - 1] - nums[i]` — that measures a window of `k + 1` elements and throws `ArrayIndexOutOfBoundsException`."
    },

    /* ========================= QUESTION 74 ========================= */
    {
      number: 74,
      title: "Substrings of Size Three with Distinct Characters",
      difficulty: "Easy",
      statement:
        "A string is **good** if there are no repeated characters. Given a string `s`, return the number of **good substrings of length 3** in `s`. Note that if there are multiple occurrences of the same substring, every occurrence should be counted.",
      example:
        "Input:  s = \"aababcabc\"\nOutput: 4\n\nExplanation: The length-3 substrings are \"aab\", \"aba\", \"bab\", \"abc\", \"bca\", \"cab\", \"abc\". The good ones are \"abc\", \"bca\", \"cab\", and \"abc\" (4 total).",
      constraints: [
        "`1 <= s.length <= 100`",
        "`s` consists only of lowercase English letters."
      ],
      howToThink: [
        "**Notice the tiny fixed window size `k = 3`:** Every candidate substring starts at `i` and covers indices `i`, `i + 1`, and `i + 2`.",
        "**Direct comparison beats fancy containers:** With only 3 characters `a`, `b`, `c`, they are all distinct if and only if `a != b && b != c && a != c`. Zero extra memory!",
        "**Count occurrences, not unique strings:** Since the problem counts every position, don't put substrings into a `HashSet`.",
        "**Watch the short-string case:** If `s.length() < 3`, the loop `i <= s.length() - 3` naturally runs 0 times and returns `0`."
      ],
      bruteForce: {
        approach:
          "Extract every substring of length 3 using `s.substring(i, i + 3)`, insert its characters into a `HashSet<Character>`, and increment the answer if the set size is 3.",
        time: "O(n)",
        space: "O(1) (at most 3 chars in set, though allocates objects each step)",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public int countGoodSubstrings(String s) {
        int count = 0;
        for (int i = 0; i <= s.length() - 3; i++) {
            Set<Character> set = new HashSet<>();
            for (int j = i; j < i + 3; j++) {
                set.add(s.charAt(j));
            }
            if (set.size() == 3) {
                count++;
            }
        }
        return count;
    }
}`
      },
      optimal: {
        approach:
          "Slide a length-3 window across `s` from `i = 0` to `s.length() - 3`. Read the three characters `a`, `b`, `c` directly with `charAt` and increment `count` when all three pairs differ (`a != b && b != c && a != c`).",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int countGoodSubstrings(String s) {
        int count = 0;
        for (int i = 0; i <= s.length() - 3; i++) {
            char a = s.charAt(i);
            char b = s.charAt(i + 1);
            char c = s.charAt(i + 2);
            if (a != b && b != c && a != c) {
                count++;
            }
        }
        return count;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Checking the 3 pairs directly inside the fixed window removes `HashSet` allocations and boxing overhead while keeping the logic crystal clear.",
        alternatives: [
          "**Generalized frequency array (`int[26]`) + `distinct` counter:** Great if the interviewer asks *\"What if the window size is a variable `k` instead of 3?\"* — it scales cleanly to any `k` in `O(n)` time."
        ],
        honestNote:
          "For literally `k = 3`, direct pair comparison is the cleanest and fastest answer. Always mention the `int[26]` sliding-window generalization if asked how to handle arbitrary `k`."
      },
      dryRun: {
        setup: "Trace on `s = \"aababcabc\"` (`length = 9`, so `i` goes `0..6`).",
        columns: ["i", "Window", "All distinct?", "count"],
        rows: [
          ["0", "\"aab\"", "No (`a == a`)", "0"],
          ["1", "\"aba\"", "No (`a == a`)", "0"],
          ["2", "\"bab\"", "No (`b == b`)", "0"],
          ["3", "\"abc\"", "Yes", "1"],
          ["4", "\"bca\"", "Yes", "2"],
          ["5", "\"cab\"", "Yes", "3"],
          ["6", "\"abc\"", "Yes", "4"]
        ],
        result: "Returns `4`."
      },
      edgeCases: [
        "String shorter than 3 characters (e.g., `\"a\"`, `\"ab\"`) → loop never executes, returns `0`.",
        "All identical characters `\"aaaa\"` → every check fails, returns `0`.",
        "Repeated good substrings like `\"abcabc\"` → counts both occurrences of `\"abc\"`, returns `4` (`abc`, `bca`, `cab`, `abc`)."
      ],
      commonMistake:
        "Forgetting the third comparison `a != c`! Checking only `a != b && b != c` wrongly accepts substrings like `\"aba\"` where the first and third characters match."
    },

    /* ========================= QUESTION 75 ========================= */
    {
      number: 75,
      title: "Minimum Recolors to Get K Consecutive Black Blocks",
      difficulty: "Easy",
      statement:
        "You are given a 0-indexed string `blocks` of length `n`, where each character is either `'W'` (white) or `'B'` (black). You are also given an integer `k`, the desired number of **consecutive black blocks**. In one operation, you can recolor one `'W'` to `'B'`. Return the **minimum number of operations** needed so there is at least one occurrence of `k` consecutive `'B'` blocks.",
      example:
        "Input:  blocks = \"WBBWWBBWBW\", k = 7\nOutput: 3\n\nExplanation: In the window \"WBBWWBB\" (indices 0..6), there are 3 white blocks. Recoloring those 3 gives 7 consecutive black blocks.",
      constraints: [
        "`n == blocks.length`",
        "`1 <= n <= 100`",
        "`blocks[i]` is either `'W'` or `'B'`.",
        "`1 <= k <= n`"
      ],
      howToThink: [
        "**Reframe the goal:** Turning some length-`k` window into all `'B'`s costs exactly the number of `'W'` characters currently inside that window.",
        "**Find the minimum `'W'` count over all windows of size `k`:** This is a textbook fixed-size Sliding Window.",
        "**Track only one counter `whites`:** Add `1` when `'W'` enters at `right`, and subtract `1` when `'W'` leaves at `right - k`.",
        "**Notice zero cost:** If a window already has `0` whites, the answer is `0`."
      ],
      bruteForce: {
        approach:
          "For every starting index `i` from `0` to `n - k`, scan all `k` characters `blocks[i..i+k-1]`, count how many are `'W'`, and take the minimum count.",
        time: "O(n * k)",
        space: "O(1)",
        code: `class Solution {
    public int minimumRecolors(String blocks, int k) {
        int minOps = k;
        for (int i = 0; i <= blocks.length() - k; i++) {
            int whites = 0;
            for (int j = i; j < i + k; j++) {
                if (blocks.charAt(j) == 'W') {
                    whites++;
                }
            }
            minOps = Math.min(minOps, whites);
        }
        return minOps;
    }
}`
      },
      optimal: {
        approach:
          "Count `'W'` characters in the initial window `[0..k-1]`. Initialize `minOps = whites`. Slide `right` from `k` to `blocks.length() - 1`: increment `whites` if `blocks.charAt(right) == 'W'`, decrement `whites` if `blocks.charAt(right - k) == 'W'`, and update `minOps = Math.min(minOps, whites)`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int minimumRecolors(String blocks, int k) {
        int whites = 0;
        for (int i = 0; i < k; i++) {
            if (blocks.charAt(i) == 'W') {
                whites++;
            }
        }

        int minOps = whites;
        for (int right = k; right < blocks.length(); right++) {
            if (blocks.charAt(right) == 'W') whites++;
            if (blocks.charAt(right - k) == 'W') whites--;
            minOps = Math.min(minOps, whites);
        }
        return minOps;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sliding Window avoids recounting the `k - 1` overlapping blocks on every shift, reducing time from `O(n * k)` to `O(n)` even if `n` were `10^5`.",
        alternatives: [
          "**Brute force nested loop (`O(n * k)`):** Passes here only because `n <= 100`, but fails on larger constraints.",
          "**Tracking `'B'` count instead:** Equivalent (`k - maxBlacks`), same `O(n)` time and `O(1)` space."
        ],
        honestNote:
          "Counting `'W'` directly feels slightly more readable because it equals the answer directly without subtracting from `k`."
      },
      dryRun: {
        setup: "Trace on `blocks = \"WBBWWBBWBW\"`, `k = 7`.",
        columns: ["Step", "Window", "Out / In", "whites", "minOps"],
        rows: [
          ["init", "\"WBBWWBB\"", "indices 0..6", "3", "3"],
          ["right = 7", "\"BBWWBBW\"", "out 'W', in 'W'", "3", "3"],
          ["right = 8", "\"BWWBBWB\"", "out 'B', in 'B'", "3", "3"],
          ["right = 9", "\"WWBBWBW\"", "out 'B', in 'W'", "4", "3"]
        ],
        result: "Returns `3`."
      },
      edgeCases: [
        "Already contains `k` consecutive `'B'`s (e.g., `\"WBWWBB\"`, `k = 2`) → returns `0`.",
        "All `'W'` characters (e.g., `\"WWWW\"`, `k = 3`) → returns `3`.",
        "`k == blocks.length()` → single window, returns total `'W'` count in the whole string."
      ],
      commonMistake:
        "Stopping the second loop at `< blocks.length() - 1` instead of `< blocks.length()`, which misses the very last window ending at index `n - 1`."
    },

    /* ========================= QUESTION 76 ========================= */
    {
      number: 76,
      title: "Defuse the Bomb",
      difficulty: "Easy",
      statement:
        "You have a **circular** array `code` of length `n` and an integer key `k`. Replace every `code[i]` simultaneously:\n- If `k > 0`, replace `code[i]` with the sum of the **next** `k` numbers.\n- If `k < 0`, replace `code[i]` with the sum of the **previous** `k` numbers.\n- If `k == 0`, replace `code[i]` with `0`.\nReturn the decrypted array.",
      example:
        "Input:  code = [5, 7, 1, 4], k = 3\nOutput: [12, 10, 16, 13]\n\nExplanation: Because the array is circular:\nres[0] = 7 + 1 + 4 = 12\nres[1] = 1 + 4 + 5 = 10\nres[2] = 4 + 5 + 7 = 16\nres[3] = 5 + 7 + 1 = 13",
      constraints: [
        "`n == code.length`",
        "`1 <= n <= 100`",
        "`1 <= code[i] <= 100`",
        "`-(n - 1) <= k <= n - 1`"
      ],
      howToThink: [
        "**Every index sums a fixed-size circular window of length `|k|`!** Whether `k` is positive or negative, the difference is only *where the first window starts* for `i = 0`.",
        "**Compute `[start, end]` cleanly for `i = 0`:**\n  - If `k > 0`: `start = 1`, `end = k` (next `k` elements).\n  - If `k < 0`: `start = n + k`, `end = n - 1` (previous `|k|` elements).\n  - If `k == 0`: return an array of all zeros immediately.",
        "**Use modulo `% n` to wrap around:** For each `i = 0..n-1`, set `res[i] = windowSum`, then slide the window right by subtracting `code[start % n]` and adding `code[(end + 1) % n]`, incrementing both `start` and `end`."
      ],
      bruteForce: {
        approach:
          "For each index `i`, use an inner loop of length `|k|` with circular indexing `% n` to sum the next `k` (or previous `|k|`) elements and store the sum in a fresh result array.",
        time: "O(n * |k|)",
        space: "O(n) for the result array",
        code: `class Solution {
    public int[] decrypt(int[] code, int k) {
        int n = code.length;
        int[] res = new int[n];
        if (k == 0) return res;

        for (int i = 0; i < n; i++) {
            int sum = 0;
            if (k > 0) {
                for (int step = 1; step <= k; step++) {
                    sum += code[(i + step) % n];
                }
            } else {
                for (int step = 1; step <= -k; step++) {
                    sum += code[(i - step + n) % n];
                }
            }
            res[i] = sum;
        }
        return res;
    }
}`
      },
      optimal: {
        approach:
          "Return `new int[n]` immediately if `k == 0`. Pick the initial inclusive window `[start, end]` for index `0` (`[1, k]` when `k > 0`, `[n + k, n - 1]` when `k < 0`). Sum it once. Then for each `i = 0..n-1`, record `res[i] = windowSum`, subtract `code[start % n]`, advance `start` and `end`, and add `code[end % n]`.",
        time: "O(n)",
        space: "O(n) for the required output array",
        code: `class Solution {
    public int[] decrypt(int[] code, int k) {
        int n = code.length;
        int[] res = new int[n];
        if (k == 0) return res;

        int start = (k > 0) ? 1 : n + k;
        int end = (k > 0) ? k : n - 1;

        int windowSum = 0;
        for (int i = start; i <= end; i++) {
            windowSum += code[i % n];
        }

        for (int i = 0; i < n; i++) {
            res[i] = windowSum;
            windowSum -= code[start % n];
            start++;
            end++;
            windowSum += code[end % n];
        }
        return res;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sliding the circular window removes the inner loop over `|k|` elements, unifying both `k > 0` and `k < 0` into one `O(n)` pass.",
        alternatives: [
          "**Brute force circular loop (`O(n * |k|)`):** Passes for `n <= 100`, slower for large arrays."
        ],
        honestNote:
          "Computing `start` and `end` once at the top avoids duplicating the sliding logic into separate `k > 0` and `k < 0` branches — and Java's `start % n` stays non-negative because `start >= 1` (since `k >= -(n - 1)`)."
      },
      dryRun: {
        setup: "Trace on `code = [2, 4, 9, 3]`, `k = -2`. `n = 4`, so `start = 4 + (-2) = 2`, `end = 3`. Initial window = `code[2] + code[3] = 12`.",
        columns: ["i", "res[i]", "Removed", "Added", "Next windowSum"],
        rows: [
          ["0", "12", "code[2] = 9", "code[0] = 2", "5"],
          ["1", "5", "code[3] = 3", "code[1] = 4", "6"],
          ["2", "6", "code[0] = 2", "code[2] = 9", "13"],
          ["3", "13", "code[1] = 4", "code[3] = 3", "12"]
        ],
        result: "Returns `[12, 5, 6, 13]`."
      },
      edgeCases: [
        "`k == 0` → returns all zeros `[0, 0, ..., 0]`.",
        "`n == 1` → constraint forces `k == 0`, returns `[0]`.",
        "Modifying `code` in-place → would corrupt values needed by later windows; always write to a separate `res` array."
      ],
      commonMistake:
        "Forgetting to update `res[i]` into a **new array** and overwriting `code[i]` directly, which corrupts the sums calculated for subsequent indices."
    },

    /* ========================= QUESTION 77 ========================= */
    {
      number: 77,
      title: "Find the K-Beauty of a Number",
      difficulty: "Easy",
      statement:
        "The **k-beauty** of an integer `num` is defined as the number of **substrings** of `num` (when read as a string) that meet both conditions:\n1. It has length `k`.\n2. It is a **divisor** of `num`.\nLeading zeros are allowed in the substring, and `0` is **never** a divisor of any number. Return the k-beauty of `num`.",
      example:
        "Input:  num = 430043, k = 2\nOutput: 2\n\nExplanation: Length-2 substrings are \"43\" (43 divides 430043), \"30\" (no), \"00\" (0 skipped), \"04\" (4 does not divide 430043), and \"43\" (divides 430043) — 2 total.",
      constraints: [
        "`1 <= num <= 10^9`",
        "`1 <= k <= num.length`"
      ],
      howToThink: [
        "**Convert `num` to a string (or slide digits mathematically):** Converting with `String.valueOf(num)` makes every length-`k` window trivial and bug-free — and since `num <= 10^9`, the string has at most **10 digits**!",
        "**Slide a fixed window of size `k`:** Extract each window `s.substring(i, i + k)`, parse it with `Integer.parseInt`, and check `val != 0 && num % val == 0`.",
        "**Watch out for division by zero:** Substrings like `\"0\"` or `\"00\"` parse to `0`. Always guard with `val != 0` *before* evaluating `num % val`."
      ],
      bruteForce: {
        approach:
          "Convert `num` to a `String` `s`. Slide a window `[i .. i + k)` across `s`, parse each substring to an `int`, skip `0`, and count how many evenly divide `num`.",
        time: "O(d * k) where `d` is the number of digits (`d <= 10`)",
        space: "O(d)",
        code: `class Solution {
    public int divisorSubstrings(int num, int k) {
        String s = String.valueOf(num);
        int count = 0;
        for (int i = 0; i <= s.length() - k; i++) {
            int val = Integer.parseInt(s.substring(i, i + k));
            if (val != 0 && num % val == 0) {
                count++;
            }
        }
        return count;
    }
}`
      },
      optimal: {
        approach:
          "Avoid creating intermediate substrings altogether using a **math-based fixed sliding window** over base-10 digits. Compute `pow = 10^k`. Repeatedly peel off the last `k` digits with `long val = cur % pow` while `cur >= pow / 10` (Wait: to keep leading zeros accurately, loop exactly `d - k + 1` times using digit length `d`!). Check `val != 0 && num % val == 0`, then slide one digit left via `cur /= 10`.",
        time: "O(d) where `d = floor(log10(num)) + 1 <= 10`",
        space: "O(1)",
        code: `class Solution {
    public int divisorSubstrings(int num, int k) {
        long pow = 1;
        for (int i = 0; i < k; i++) {
            pow *= 10;
        }

        int digits = 0;
        for (int temp = num; temp > 0; temp /= 10) {
            digits++;
        }

        int count = 0;
        int cur = num;
        for (int i = 0; i <= digits - k; i++) {
            long val = cur % pow;
            if (val != 0 && num % val == 0) {
                count++;
            }
            cur /= 10;
        }
        return count;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The numeric sliding window drops string conversion and `k`-character parsing per step, giving pure `O(1)` space and `O(d)` time.",
        alternatives: [
          "**String window (`O(d * k)`):** Since `d <= 10`, string slicing is virtually instantaneous and much easier to read under interview pressure."
        ],
        honestNote:
          "Use `long` for `pow` because when `num = 10^9` and `k = 10`, `10^10` overflows a 32-bit `int`! In an interview, the string approach is completely accepted — mention the base-10 window as a neat `O(1)` space follow-up."
      },
      dryRun: {
        setup: "Trace on `num = 430043`, `k = 2` (`pow = 100`, `digits = 6`, so 5 windows from right to left).",
        columns: ["i", "cur", "val = cur % 100", "val != 0 && 430043 % val == 0?", "count"],
        rows: [
          ["0", "430043", "43", "Yes (`430043 = 43 * 10001`)", "1"],
          ["1", "43004", "4", "No (`430043 % 4 == 3`)", "1"],
          ["2", "4300", "0", "Skipped (`val == 0`)", "1"],
          ["3", "430", "30", "No (`430043 % 30 == 23`)", "1"],
          ["4", "43", "43", "Yes", "2"]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "`num = 10^9`, `k = 10` → `pow = 10^10` requires `long`; returns `1`.",
        "Repeated substrings like `num = 240, k = 2` → `\"40\"` (no) and `\"24\"` (yes) → `1`; if the same divisor appears twice (like `\"43\"`), count **both** occurrences.",
        "Leading zero substring like `\"04\"` → parses to `4` and is allowed."
      ],
      commonMistake:
        "Writing `int pow = (int) Math.pow(10, k)` — when `k = 10`, `Math.pow(10, 10)` overflows `int` and clamps to `Integer.MAX_VALUE`! Also forgetting `val != 0` triggers `ArithmeticException: / by zero`."
    },

    /* ========================= QUESTION 78 ========================= */
    {
      number: 78,
      title: "Maximum Length Substring With Two Occurrences",
      difficulty: "Easy",
      statement:
        "Given a string `s`, return the **maximum length** of a **substring** such that it contains **at most two occurrences** of each character.",
      example:
        "Input:  s = \"bcbbbcba\"\nOutput: 4\n\nExplanation: The substring \"bcba\" has length 4 and contains 'b' twice, 'c' once, 'a' once — no character appears more than twice.",
      constraints: [
        "`2 <= s.length <= 100`",
        "`s` consists only of lowercase English letters."
      ],
      howToThink: [
        "**Notice it's a variable-size \"longest valid substring\" problem:** There is no fixed `k`; we want the widest window where every character's frequency is `<= 2`.",
        "**Maintain an `int[26]` frequency table:** Since characters are only `'a'`–`'z'`, a tiny array tracks counts in `O(1)` time and `O(1)` space.",
        "**Expand `right`, shrink `left`:** Add `s.charAt(right)`. The **only** character that could possibly exceed `2` right now is the one we just added! So shrink `left` in a `while (freq[idx] > 2)` loop until its count drops back to `2`.",
        "**Update the answer after shrinking:** At that moment `[left..right]` is guaranteed valid, so do `maxLen = Math.max(maxLen, right - left + 1)`."
      ],
      bruteForce: {
        approach:
          "Try every substring `[i..j]`. Keep a frequency array `int[26]` for the current start `i`; stop expanding `j` as soon as any character's count reaches `3`. Track the longest valid length.",
        time: "O(n²)",
        space: "O(1) (`int[26]`)",
        code: `class Solution {
    public int maximumLengthSubstring(String s) {
        int maxLen = 0;
        for (int i = 0; i < s.length(); i++) {
            int[] freq = new int[26];
            for (int j = i; j < s.length(); j++) {
                int idx = s.charAt(j) - 'a';
                freq[idx]++;
                if (freq[idx] > 2) break;
                maxLen = Math.max(maxLen, j - i + 1);
            }
        }
        return maxLen;
    }
}`
      },
      optimal: {
        approach:
          "Use a variable-size sliding window `[left..right]` with `int[] freq = new int[26]`. Expand `right`, increment `freq[c]`, and while `freq[c] > 2`, decrement `freq[s.charAt(left) - 'a']` and increment `left`. Update `maxLen = Math.max(maxLen, right - left + 1)`.",
        time: "O(n)",
        space: "O(1) (`int[26]`)",
        code: `class Solution {
    public int maximumLengthSubstring(String s) {
        int[] freq = new int[26];
        int left = 0;
        int maxLen = 0;

        for (int right = 0; right < s.length(); right++) {
            int idx = s.charAt(right) - 'a';
            freq[idx]++;

            while (freq[idx] > 2) {
                freq[s.charAt(left) - 'a']--;
                left++;
            }

            maxLen = Math.max(maxLen, right - left + 1);
        }
        return maxLen;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Variable-size Sliding Window keeps the valid prefix state instead of restarting `freq` from zero for every start index `i`, dropping time from `O(n²)` to `O(n)`.",
        alternatives: [
          "**Nested loops (`O(n²)`):** Passes here because `n <= 100`, but fails on `n = 10^5`.",
          "**`HashMap<Character, Integer>`:** Necessary only if the alphabet can contain arbitrary Unicode characters."
        ],
        honestNote:
          "This is the exact warm-up template for **Longest Substring Without Repeating Characters** (Question 80) — the only difference is changing `> 2` to `> 1`!"
      },
      dryRun: {
        setup: "Trace on `s = \"bcbbbcba\"`.",
        columns: ["right", "char", "Action / Shrink", "Window", "maxLen"],
        rows: [
          ["0", "b", "freq[b]=1", "\"b\"", "1"],
          ["1", "c", "freq[c]=1", "\"bc\"", "2"],
          ["2", "b", "freq[b]=2", "\"bcb\"", "3"],
          ["3", "b", "freq[b]=3 → pop 'b' (l=1), freq[b]=2", "\"cbb\"", "3"],
          ["4", "b", "freq[b]=3 → pop 'c','b' (l=3), freq[b]=2", "\"bb\"", "3"],
          ["5", "c", "freq[c]=1", "\"bbc\"", "3"],
          ["6", "b", "freq[b]=3 → pop 'b' (l=4), freq[b]=2", "\"bcb\"", "3"],
          ["7", "a", "freq[a]=1", "\"bcba\"", "4"]
        ],
        result: "Returns `4`."
      },
      edgeCases: [
        "All distinct characters like `\"abcdef\"` → `while` loop never runs; returns `s.length()`.",
        "All identical characters like `\"aaaa\"` → window never exceeds length `2`; returns `2`.",
        "Minimum length `\"aa\"` → returns `2`."
      ],
      commonMistake:
        "Writing `if (freq[idx] > 2)` instead of `while (freq[idx] > 2)` — popping just one character from the left might remove a *different* letter, leaving `freq[idx]` still at `3`."
    },

    /* ========================= QUESTION 79 ========================= */
    {
      number: 79,
      title: "Longest Even Odd Subarray With Threshold",
      difficulty: "Easy",
      statement:
        "You are given a 0-indexed integer array `nums` and an integer `threshold`. Find the length of the **longest contiguous subarray** `[l..r]` that satisfies all three rules:\n1. `nums[l] % 2 == 0` (must start with an **even** number).\n2. For every `i` in `[l..r-1]`, `nums[i] % 2 != nums[i + 1] % 2` (parities strictly alternate).\n3. For every `i` in `[l..r]`, `nums[i] <= threshold`.\nReturn the maximum length, or `0` if no such subarray exists.",
      example:
        "Input:  nums = [3, 2, 5, 4], threshold = 5\nOutput: 3\n\nExplanation: Subarray [2, 5, 4] starts with even 2, alternates even-odd-even, and all values are <= 5. Length is 3.",
      constraints: [
        "`1 <= nums.length <= 100`",
        "`1 <= nums[i] <= 100`",
        "`1 <= threshold <= 100`"
      ],
      howToThink: [
        "**Think like a growing window:** A valid subarray can only start at an even number `<= threshold`.",
        "**Extend while both rules hold:** While the next element is `<= threshold` AND has the opposite parity from the previous element (`nums[right] % 2 != nums[right - 1] % 2`), keep extending `right`.",
        "**Jump straight past the break:** When the streak breaks at `right`, could a *better* valid subarray start somewhere inside `[left + 1 .. right - 1]`? No! Because any subarray starting inside it is strictly shorter and hits the exact same break at `right`. So jump `i` directly to `right`!"
      ],
      bruteForce: {
        approach:
          "Try every index `l` where `nums[l]` is even and `<= threshold`. Extend `r` forward as long as each element stays `<= threshold` and alternates parity with `nums[r - 1]`. Track the maximum length.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int longestAlternatingSubarray(int[] nums, int threshold) {
        int maxLen = 0;
        for (int l = 0; l < nums.length; l++) {
            if (nums[l] % 2 != 0 || nums[l] > threshold) {
                continue;
            }
            int r = l + 1;
            while (r < nums.length
                    && nums[r] <= threshold
                    && nums[r] % 2 != nums[r - 1] % 2) {
                r++;
            }
            maxLen = Math.max(maxLen, r - l);
        }
        return maxLen;
    }
}`
      },
      optimal: {
        approach:
          "Walk through `nums` once with pointer `i`. If `nums[i]` cannot start a valid window (odd or `> threshold`), increment `i`. Otherwise start a window at `left = i`, advance `right = i + 1` while `right < n`, `nums[right] <= threshold`, and parities alternate. Record `right - left`, then set `i = right` so every index is visited at most once.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int longestAlternatingSubarray(int[] nums, int threshold) {
        int maxLen = 0;
        int n = nums.length;
        int i = 0;

        while (i < n) {
            if (nums[i] % 2 != 0 || nums[i] > threshold) {
                i++;
                continue;
            }

            int left = i;
            int right = i + 1;
            while (right < n
                    && nums[right] <= threshold
                    && nums[right] % 2 != nums[right - 1] % 2) {
                right++;
            }

            maxLen = Math.max(maxLen, right - left);
            i = right;
        }
        return maxLen;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Jumping `i = right` avoids re-scanning elements inside an already-maximal valid window, reducing time from `O(n²)` to strictly single-pass `O(n)`.",
        alternatives: [
          "**Brute force from every even start (`O(n²)`):** Passes for `n <= 100`, but wastes work on long alternating stretches.",
          "**Track `curLen` counter in a `for` loop:** Also `O(n)` and `O(1)` space — just reset `curLen` to `0` or `1` depending on whether the breaking element itself is even and `<= threshold`."
        ],
        honestNote:
          "Notice that when the break happens because `nums[right]` is even (matching `nums[right - 1]`) and `<= threshold`, setting `i = right` immediately lets `nums[right]` start the very next window without skipping it!"
      },
      dryRun: {
        setup: "Trace on `nums = [2, 3, 4, 5]`, `threshold = 4`.",
        columns: ["i", "nums[i]", "Window found", "Length", "Next i", "maxLen"],
        rows: [
          ["0", "2 (even, <= 4)", "[2, 3, 4] (stops at 5 > 4)", "3", "3", "3"],
          ["3", "5 (odd, > 4)", "skipped", "—", "4", "3"]
        ],
        result: "Returns `3`."
      },
      edgeCases: [
        "No even numbers `<= threshold` (e.g., `[1, 3, 5]`, `threshold = 5`) → returns `0`.",
        "Consecutive even numbers `[2, 2, 3]` with `threshold = 5` → first window is `[2]` (length 1), then `i = 1` starts `[2, 3]` (length 2).",
        "Single valid even element `[4]`, `threshold = 4` → returns `1`."
      ],
      commonMistake:
        "Advancing `i = right + 1` instead of `i = right` after a streak breaks! If `nums[right]` broke the streak because two *evens* appeared back to back (like `[2, 4, 5]`), `nums[right] = 4` must be allowed to start a new window."
    },

    /* ========================= QUESTION 80 ========================= */
    {
      number: 80,
      title: "Longest Substring Without Repeating Characters",
      difficulty: "Medium",
      statement:
        "Given a string `s`, find the length of the **longest substring** without repeating characters.",
      example:
        "Input:  s = \"abcabcbb\"\nOutput: 3\n\nExplanation: The longest substring with all unique characters is \"abc\", which has length 3.",
      constraints: [
        "`0 <= s.length <= 5 * 10^4`",
        "`s` consists of English letters, digits, symbols, and spaces."
      ],
      howToThink: [
        "**Classic variable-size Sliding Window:** Maintain a window `[left..right]` that never contains duplicate characters.",
        "**Ask what breaks uniqueness:** When adding `c = s.charAt(right)`, the only character that can cause a duplicate is `c` itself.",
        "**Two clean ways to shrink:**\n  1. With a `HashSet` (or `boolean[128]`): pop `s.charAt(left)` while `c` is already inside.\n  2. With a `HashMap<Character, Integer>` (or `int[128]` storing `lastIndex`): jump `left` directly to `Math.max(left, lastSeen + 1)` — **never** let `left` move backward!",
        "**Watch character set:** Spaces, digits, and punctuation are allowed, so don't use `int[26]` — use `HashMap<Character, Integer>` (safe for full Unicode) or `int[128]` (ASCII)."
      ],
      bruteForce: {
        approach:
          "For every starting index `i`, expand `j` rightward while adding characters to a `HashSet<Character>`. Break the moment a character repeats, and update `maxLen`.",
        time: "O(n²)",
        space: "O(min(n, alphabet))",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public int lengthOfLongestSubstring(String s) {
        int maxLen = 0;
        for (int i = 0; i < s.length(); i++) {
            Set<Character> seen = new HashSet<>();
            for (int j = i; j < s.length(); j++) {
                if (!seen.add(s.charAt(j))) break;
                maxLen = Math.max(maxLen, j - i + 1);
            }
        }
        return maxLen;
    }
}`
      },
      optimal: {
        approach:
          "Keep a `HashMap<Character, Integer>` mapping each character to its **most recent index**. As `right` scans through `s`, if `c` was seen before, advance `left = Math.max(left, lastSeen.get(c) + 1)` so `left` jumps past the duplicate without ever moving backward. Update `lastSeen.put(c, right)` and `maxLen = Math.max(maxLen, right - left + 1)`.",
        time: "O(n)",
        space: "O(min(n, alphabet))",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> lastSeen = new HashMap<>();
        int left = 0;
        int maxLen = 0;

        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (lastSeen.containsKey(c)) {
                left = Math.max(left, lastSeen.get(c) + 1);
            }
            lastSeen.put(c, right);
            maxLen = Math.max(maxLen, right - left + 1);
        }
        return maxLen;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Storing each character's last seen index lets `left` jump directly past duplicates in `O(1)`, avoiding both the `O(n²)` restart loop and even the inner `while` shrinking steps.",
        alternatives: [
          "**`HashSet` + `while` shrink loop:** Also `O(n)` time (each char added and removed at most once). Slightly easier to reason about if you forget `Math.max(left, ...)`.",
          "**`int[128]` array initialized to `-1`:** Faster than `HashMap` with zero boxing when input is guaranteed ASCII."
        ],
        honestNote:
          "`HashMap` is the safest default in interviews because it handles Unicode without changing a single line. Mention `int[128]` if the interviewer specifies pure ASCII."
      },
      dryRun: {
        setup: "Trace on `s = \"abba\"` (famous test case for catching backward `left` bugs!).",
        columns: ["right", "c", "lastSeen before", "left", "Window", "maxLen"],
        rows: [
          ["0", "a", "{}", "0", "\"a\"", "1"],
          ["1", "b", "{a:0}", "0", "\"ab\"", "2"],
          ["2", "b", "{a:0, b:1}", "max(0, 2) = 2", "\"b\"", "2"],
          ["3", "a", "{a:0, b:2}", "max(2, 1) = 2", "\"ba\"", "2"]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "Empty string `\"\"` → loop doesn't run; returns `0`.",
        "All same characters `\"bbbbb\"` → `left` jumps every step; returns `1`.",
        "Classic trap `\"abba\"` → without `Math.max`, `left` jumps backward from `2` to `1` on the second `'a'`, wrongly giving `3`!"
      ],
      commonMistake:
        "Writing `left = lastSeen.get(c) + 1` instead of `left = Math.max(left, lastSeen.get(c) + 1)`. A stale index from *before* the current window will pull `left` backward and include old duplicates."
    },

    /* ========================= QUESTION 81 ========================= */
    {
      number: 81,
      title: "Longest Repeating Character Replacement",
      difficulty: "Medium",
      statement:
        "You are given a string `s` consisting only of uppercase English letters `'A'`–`'Z'`, and an integer `k`. You can choose any character of `s` and change it to any other uppercase English letter, at most `k` times. Return the length of the **longest substring** containing the **same letter** you can get after performing at most `k` replacements.",
      example:
        "Input:  s = \"AABABBA\", k = 1\nOutput: 4\n\nExplanation: Replace the single 'A' in \"ABBA\" (or the 'B' in \"AABA\") to get 4 identical letters in a row.",
      constraints: [
        "`1 <= s.length <= 10^5`",
        "`s` consists only of uppercase English letters.",
        "`0 <= k <= s.length`"
      ],
      howToThink: [
        "**Ask: how many replacements does a window need?** To make every letter in `[left..right]` equal, keep the **most frequent** letter and replace everyone else. Cost = `windowLength - maxFreq`.",
        "**Validity rule:** A window is valid if and only if `(right - left + 1) - maxFreq <= k`.",
        "**Subtle genius optimization:** Do we need to recompute `maxFreq` from scratch when shrinking `left`? **No!** Even if `maxFreq` stays slightly stale (higher than the current window's true max), it only means we don't shrink below our best valid size yet. A *new* maximum length can only happen when a truly larger `maxFreq` appears later!",
        "**Shrink with `if` (or `while`):** When `(right - left + 1) - maxFreq > k`, decrement `freq[s.charAt(left) - 'A']` and increment `left`."
      ],
      bruteForce: {
        approach:
          "Try every substring `[i..j]`, tracking an `int[26]` frequency array and `maxFreq` as `j` moves right. Stop extending `j` as soon as `(j - i + 1) - maxFreq > k`.",
        time: "O(n²)",
        space: "O(1) (`int[26]`)",
        code: `class Solution {
    public int characterReplacement(String s, int k) {
        int maxLen = 0;
        for (int i = 0; i < s.length(); i++) {
            int[] freq = new int[26];
            int maxFreq = 0;
            for (int j = i; j < s.length(); j++) {
                int idx = s.charAt(j) - 'A';
                freq[idx]++;
                maxFreq = Math.max(maxFreq, freq[idx]);
                if ((j - i + 1) - maxFreq > k) break;
                maxLen = Math.max(maxLen, j - i + 1);
            }
        }
        return maxLen;
    }
}`
      },
      optimal: {
        approach:
          "Maintain a variable-size window `[left..right]`, an `int[26]` count array, and `maxFreq` (the highest single-letter count seen in any window so far). Expand `right`, update `freq` and `maxFreq`. While `(right - left + 1) - maxFreq > k`, decrement the left character's count and advance `left`. Record `maxLen = Math.max(maxLen, right - left + 1)`.",
        time: "O(n)",
        space: "O(1) (`int[26]`)",
        code: `class Solution {
    public int characterReplacement(String s, int k) {
        int[] freq = new int[26];
        int left = 0;
        int maxFreq = 0;
        int maxLen = 0;

        for (int right = 0; right < s.length(); right++) {
            int idx = s.charAt(right) - 'A';
            freq[idx]++;
            maxFreq = Math.max(maxFreq, freq[idx]);

            while ((right - left + 1) - maxFreq > k) {
                freq[s.charAt(left) - 'A']--;
                left++;
            }

            maxLen = Math.max(maxLen, right - left + 1);
        }
        return maxLen;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sliding Window avoids restarting from each index, and keeping `maxFreq` non-decreasing removes the need to scan all 26 buckets every time we shrink.",
        alternatives: [
          "**Scanning 26 buckets per shrink:** Still `O(26 * n) = O(n)`, completely valid and sometimes easier to prove to an interviewer if you're unsure about explaining stale `maxFreq`.",
          "**Running a separate window for each letter `'A'`..`'Z'`:** Also `O(26 * n) = O(n)` and very intuitive."
        ],
        honestNote:
          "Be ready to explain *why* not decrementing `maxFreq` is safe: we only care about finding a window **strictly longer** than `maxLen`, and for `len > maxLen` to satisfy `len - maxFreq <= k`, we genuinely need a higher `maxFreq`."
      },
      dryRun: {
        setup: "Trace on `s = \"AABABBA\"`, `k = 1`.",
        columns: ["right", "char", "maxFreq", "Window len - maxFreq", "Action / Window", "maxLen"],
        rows: [
          ["0", "A", "1", "1 - 1 = 0 <= 1", "\"A\"", "1"],
          ["1", "A", "2", "2 - 2 = 0 <= 1", "\"AA\"", "2"],
          ["2", "B", "2", "3 - 2 = 1 <= 1", "\"AAB\"", "3"],
          ["3", "A", "3", "4 - 3 = 1 <= 1", "\"AABA\"", "4"],
          ["4", "B", "3", "5 - 3 = 2 > 1", "shrink l=1 → \"ABAB\"", "4"],
          ["5", "B", "3", "5 - 3 = 2 > 1", "shrink l=2 → \"BABB\"", "4"],
          ["6", "A", "3", "5 - 3 = 2 > 1", "shrink l=3 → \"ABBA\"", "4"]
        ],
        result: "Returns `4`."
      },
      edgeCases: [
        "`k == 0` → returns the longest run of already identical characters.",
        "`k >= s.length()` → returns `s.length()`.",
        "All distinct characters like `\"ABCD\"`, `k = 2` → returns `3` (`k + 1`)."
      ],
      commonMistake:
        "Using `s.charAt(right) - 'a'` instead of `'A'`! This problem uses **uppercase** letters `'A'`–`'Z'`, so subtracting `'a'` gives negative indices and crashes with `ArrayIndexOutOfBoundsException`."
    },

    /* ========================= QUESTION 82 ========================= */
    {
      number: 82,
      title: "Permutation in String",
      difficulty: "Medium",
      statement:
        "Given two strings `s1` and `s2`, return `true` if `s2` contains a **permutation** of `s1` as a contiguous **substring**, or `false` otherwise.",
      example:
        "Input:  s1 = \"ab\", s2 = \"eidbaooo\"\nOutput: true\n\nExplanation: s2 contains \"ba\" (indices 3..4), which is a permutation of \"ab\".",
      constraints: [
        "`1 <= s1.length, s2.length <= 10^4`",
        "`s1` and `s2` consist only of lowercase English letters."
      ],
      howToThink: [
        "**Reframe \"permutation\":** A substring of `s2` is a permutation of `s1` if and only if it has length `s1.length()` AND the **exact same character frequencies** as `s1`.",
        "**Fixed-size window of length `k = s1.length()`:** Quick check first — if `s1.length() > s2.length()`, return `false` immediately.",
        "**Compare frequency arrays in `O(1)`:** Either compare `Arrays.equals(need, window)` (`26` ints = `O(1)` constant work), or maintain a `matches` counter tracking how many of the 26 letters currently have `need[i] == window[i]`."
      ],
      bruteForce: {
        approach:
          "Sort `s1` once. For every length-`k` substring of `s2`, sort its `char[]` and compare it with sorted `s1`.",
        time: "O((n - m) * m log m) where `m = s1.length()`, `n = s2.length()`",
        space: "O(m)",
        code: `import java.util.Arrays;

class Solution {
    public boolean checkInclusion(String s1, String s2) {
        int m = s1.length(), n = s2.length();
        if (m > n) return false;

        char[] target = s1.toCharArray();
        Arrays.sort(target);

        for (int i = 0; i <= n - m; i++) {
            char[] sub = s2.substring(i, i + m).toCharArray();
            Arrays.sort(sub);
            if (Arrays.equals(target, sub)) {
                return true;
            }
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Count letter frequencies of `s1` in `need[26]` and the first `m` letters of `s2` in `window[26]`. Count how many of the 26 slots currently match (`matches`). Slide the window one step at a time across `s2`: update `matches` only for the incoming letter and the outgoing letter, and return `true` as soon as `matches == 26`.",
        time: "O(n) (strictly 1 pass after initialization — no 26-element comparison inside the loop)",
        space: "O(1) (`int[26]` × 2)",
        code: `class Solution {
    public boolean checkInclusion(String s1, String s2) {
        int m = s1.length(), n = s2.length();
        if (m > n) return false;

        int[] need = new int[26];
        int[] window = new int[26];
        for (int i = 0; i < m; i++) {
            need[s1.charAt(i) - 'a']++;
            window[s2.charAt(i) - 'a']++;
        }

        int matches = 0;
        for (int i = 0; i < 26; i++) {
            if (need[i] == window[i]) matches++;
        }
        if (matches == 26) return true;

        for (int right = m; right < n; right++) {
            int in = s2.charAt(right) - 'a';
            int out = s2.charAt(right - m) - 'a';

            // Update incoming char
            window[in]++;
            if (window[in] == need[in]) matches++;
            else if (window[in] == need[in] + 1) matches--;

            // Update outgoing char
            window[out]--;
            if (window[out] == need[out]) matches++;
            else if (window[out] == need[out] - 1) matches--;

            if (matches == 26) return true;
        }
        return false;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Fixed-size Sliding Window avoids re-sorting or recounting substrings, and the `matches` counter drops even the 26-slot comparison per step down to true `O(1)` work per character.",
        alternatives: [
          "**Calling `Arrays.equals(need, window)` each step:** `O(26 * n) = O(n)` and much shorter to write with almost zero risk of subtle bugs."
        ],
        honestNote:
          "In a live interview, writing `Arrays.equals(need, window)` first is smart — it's clean and bug-free in 10 lines. Offer the `matches` counter optimization if the interviewer asks how to handle a huge alphabet."
      },
      dryRun: {
        setup: "Trace on `s1 = \"ab\"`, `s2 = \"eidbaooo\"` (`m = 2`). Initially `need = {a:1, b:1}`, `window = {e:1, i:1}`, `matches = 22`.",
        columns: ["right", "Window", "in / out", "matches", "Result"],
        rows: [
          ["init", "\"ei\"", "—", "22", "continue"],
          ["2", "\"id\"", "+d, -e", "22", "continue"],
          ["3", "\"db\"", "+b, -i", "24", "continue"],
          ["4", "\"ba\"", "+a, -d", "26", "return true!"]
        ],
        result: "Returns `true`."
      },
      edgeCases: [
        "`s1.length() > s2.length()` → immediately returns `false`.",
        "First window matches (`s1 = \"ab\"`, `s2 = \"ba\"`) → caught by `if (matches == 26) return true;` before the loop.",
        "`in == out` (same character enters and leaves, e.g., `\"aa\"` sliding over `'a'`) → updating `in` and `out` sequentially keeps `matches` completely accurate!"
      ],
      commonMistake:
        "Using `else matches--;` instead of `else if (window[in] == need[in] + 1) matches--;` — if a letter was *already* mismatched before incrementing, you would decrement `matches` a second time and break the count!"
    },

    /* ========================= QUESTION 83 ========================= */
    {
      number: 83,
      title: "Find All Anagrams in a String",
      difficulty: "Medium",
      statement:
        "Given two strings `s` and `p`, return a list of all the **start indices** of `p`'s **anagrams** in `s`. You may return the answer in any order.",
      example:
        "Input:  s = \"cbaebabacd\", p = \"abc\"\nOutput: [0, 6]\n\nExplanation: Substring at index 0 is \"cba\" (anagram of \"abc\"). Substring at index 6 is \"bac\" (anagram of \"abc\").",
      constraints: [
        "`1 <= s.length, p.length <= 3 * 10^4`",
        "`s` and `p` consist only of lowercase English letters."
      ],
      howToThink: [
        "**Direct twin of Question 82 (*Permutation in String*):** Instead of returning `true` on the first match, record every matching start index `left = right - m + 1` and keep sliding to the end.",
        "**Fixed window of length `m = p.length()`:** Quick guard — if `m > s.length()`, return an empty list.",
        "**Keep counts in `int[26]`:** Comparing `Arrays.equals(need, window)` on each step costs at most 26 integer comparisons — crystal clear and `O(n)` overall."
      ],
      bruteForce: {
        approach:
          "Sort `p` once. For every index `i` from `0` to `s.length() - p.length()`, extract `s.substring(i, i + m)`, sort its chars, and add `i` to the answer if it matches sorted `p`.",
        time: "O((n - m) * m log m)",
        space: "O(m) (excluding output)",
        code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    public List<Integer> findAnagrams(String s, String p) {
        List<Integer> res = new ArrayList<>();
        int n = s.length(), m = p.length();
        if (m > n) return res;

        char[] target = p.toCharArray();
        Arrays.sort(target);

        for (int i = 0; i <= n - m; i++) {
            char[] sub = s.substring(i, i + m).toCharArray();
            Arrays.sort(sub);
            if (Arrays.equals(target, sub)) {
                res.add(i);
            }
        }
        return res;
    }
}`
      },
      optimal: {
        approach:
          "Build frequency arrays `need[26]` for `p` and `window[26]` for the first `m` characters of `s`. If they match, add index `0`. Then slide `right` from `m` to `n - 1`: add `s.charAt(right)`, remove `s.charAt(right - m)`, and whenever `Arrays.equals(need, window)` is true, add start index `right - m + 1`.",
        time: "O(n) (`26 * n` constant factor)",
        space: "O(1) auxiliary (`int[26]` × 2, excluding output list)",
        code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    public List<Integer> findAnagrams(String s, String p) {
        List<Integer> res = new ArrayList<>();
        int n = s.length(), m = p.length();
        if (m > n) return res;

        int[] need = new int[26];
        int[] window = new int[26];
        for (int i = 0; i < m; i++) {
            need[p.charAt(i) - 'a']++;
            window[s.charAt(i) - 'a']++;
        }

        if (Arrays.equals(need, window)) {
            res.add(0);
        }

        for (int right = m; right < n; right++) {
            window[s.charAt(right) - 'a']++;
            window[s.charAt(right - m) - 'a']--;

            if (Arrays.equals(need, window)) {
                res.add(right - m + 1);
            }
        }
        return res;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Fixed-size Sliding Window replaces sorting each substring with two `O(1)` array updates (`++` incoming, `--` outgoing) and a fixed 26-int equality check.",
        alternatives: [
          "**`matches` counter (like Q82):** Removes the 26-int loop inside `Arrays.equals`, useful if the alphabet is large or Unicode (`HashMap`)."
        ],
        honestNote:
          "Compare this side-by-side with Question 82: showing both styles (`matches` in Q82, `Arrays.equals` here) gives you both tools for interviews."
      },
      dryRun: {
        setup: "Trace on `s = \"abab\"`, `p = \"ab\"` (`m = 2`, `need = {a:1, b:1}`).",
        columns: ["right", "Window", "Start index", "Matches need?", "res"],
        rows: [
          ["init", "\"ab\"", "0", "Yes", "[0]"],
          ["2", "\"ba\"", "2 - 2 + 1 = 1", "Yes", "[0, 1]"],
          ["3", "\"ab\"", "3 - 2 + 1 = 2", "Yes", "[0, 1, 2]"]
        ],
        result: "Returns `[0, 1, 2]`."
      },
      edgeCases: [
        "`p.length() > s.length()` → returns empty list `[]`.",
        "Overlapping anagrams like `s = \"abab\"`, `p = \"ab\"` → must return all `[0, 1, 2]`, not skip ahead by `m`.",
        "No anagrams exist → returns `[]`."
      ],
      commonMistake:
        "Adding `right - m` instead of `right - m + 1`! The element at `right - m` was just **removed**, so the active window starts at `right - m + 1`."
    },

    /* ========================= QUESTION 84 ========================= */
    {
      number: 84,
      title: "Minimum Size Subarray Sum",
      difficulty: "Medium",
      statement:
        "Given an array of **positive integers** `nums` and a positive integer `target`, return the **minimal length** of a contiguous **subarray** whose sum is greater than or equal to `target`. If there is no such subarray, return `0`.",
      example:
        "Input:  target = 7, nums = [2, 3, 1, 2, 4, 3]\nOutput: 2\n\nExplanation: The subarray [4, 3] has sum 7 >= 7 and length 2, which is the shortest possible.",
      constraints: [
        "`1 <= target <= 10^9`",
        "`1 <= nums.length <= 10^5`",
        "`1 <= nums[i] <= 10^4`"
      ],
      howToThink: [
        "**Crucial keyword: ALL POSITIVE numbers!** That guarantees expanding `right` *strictly increases* the window sum and shrinking `left` *strictly decreases* it.",
        "**This is the \"shortest valid\" window template:** Unlike *longest* problems (where you update `maxLen` *after* the `while` loop), here you update `minLen` **inside** the `while (sum >= target)` loop!",
        "**Why shrinking never misses the answer:** Once `[left..right]` already has `sum >= target`, any longer window starting at `left` (`[left..right+1]`, etc.) is strictly worse. So record its length, drop `nums[left]`, and try to make it even shorter."
      ],
      bruteForce: {
        approach:
          "For every starting index `i`, accumulate `sum` forward with `j`. As soon as `sum >= target`, update `minLen` and break (adding more positive numbers only increases length).",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int minSubArrayLen(int target, int[] nums) {
        int minLen = Integer.MAX_VALUE;
        for (int i = 0; i < nums.length; i++) {
            int sum = 0;
            for (int j = i; j < nums.length; j++) {
                sum += nums[j];
                if (sum >= target) {
                    minLen = Math.min(minLen, j - i + 1);
                    break;
                }
            }
        }
        return minLen == Integer.MAX_VALUE ? 0 : minLen;
    }
}`
      },
      optimal: {
        approach:
          "Keep pointers `left = 0` and running `sum = 0`. Expand `right` across `nums`, adding `nums[right]` to `sum`. While `sum >= target`, update `minLen = Math.min(minLen, right - left + 1)`, subtract `nums[left]`, and increment `left`. Return `0` if `minLen` was never updated.",
        time: "O(n) (each element added once and subtracted at most once)",
        space: "O(1)",
        code: `class Solution {
    public int minSubArrayLen(int target, int[] nums) {
        int left = 0;
        long sum = 0;
        int minLen = Integer.MAX_VALUE;

        for (int right = 0; right < nums.length; right++) {
            sum += nums[right];

            while (sum >= target) {
                minLen = Math.min(minLen, right - left + 1);
                sum -= nums[left];
                left++;
            }
        }

        return minLen == Integer.MAX_VALUE ? 0 : minLen;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Variable-size Sliding Window keeps the running sum between `left` and `right` instead of restarting from `0` at every index `i`, dropping `O(n²)` to `O(n)`.",
        alternatives: [
          "**Brute force (`O(n²)`):** Times out on `n = 10^5`.",
          "**Sorting:** Invalid — subarray must be contiguous."
        ],
        honestNote:
          "**Crucial follow-up interviewers love to ask:** *\"What if `nums` can contain negative numbers?\"* Answer honestly: **Sliding Window breaks!** Because removing a negative number from the left *increases* the sum, and adding a negative on the right *decreases* it. For negative numbers, you would switch to a different pattern (Prefix Sum + Monotonic Deque, covered later)."
      },
      dryRun: {
        setup: "Trace on `target = 7`, `nums = [2, 3, 1, 2, 4, 3]`.",
        columns: ["right", "nums[right]", "sum after add", "while (sum >= 7) steps", "minLen"],
        rows: [
          ["0", "2", "2", "—", "∞"],
          ["1", "3", "5", "—", "∞"],
          ["2", "1", "6", "—", "∞"],
          ["3", "2", "8", "len=4 (sum→6, l=1)", "4"],
          ["4", "4", "10", "len=4 (sum→7, l=2); len=3 (sum→6, l=3)", "3"],
          ["5", "3", "9", "len=3 (sum→7, l=4); len=2 (sum→3, l=5)", "2"]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "No subarray reaches `target` (e.g., `target = 11`, `[1, 1, 1, 1]`) → returns `0` instead of `Integer.MAX_VALUE`.",
        "Single element `>= target` (e.g., `target = 4`, `[1, 4, 4]`) → returns `1`.",
        "Large total sum (`10^5 * 10^4 = 10^9`) → using `long sum` guarantees zero overflow even with bigger constraints."
      ],
      commonMistake:
        "Updating `minLen` *outside* the `while` loop — outside the loop `sum` is already `< target`, so the window is no longer valid! Always update `minLen` **inside** `while (sum >= target)`."
    },

    /* ========================= QUESTION 85 ========================= */
    {
      number: 85,
      title: "Fruit Into Baskets",
      difficulty: "Medium",
      statement:
        "You are visiting a farm with a row of fruit trees represented by an integer array `fruits`, where `fruits[i]` is the **type** of fruit the `i`-th tree produces. You have **two baskets**, and each basket can hold only a **single type** of fruit (with unlimited quantity). Starting at any tree, you must pick **one fruit from every consecutive tree** moving right until you encounter a third type. Return the **maximum number of fruits** you can pick.",
      example:
        "Input:  fruits = [1, 2, 3, 2, 2]\nOutput: 4\n\nExplanation: Start at index 1 and pick [2, 3, 2, 2] — only types 2 and 3, length 4.",
      constraints: [
        "`1 <= fruits.length <= 10^5`",
        "`0 <= fruits[i] < fruits.length`"
      ],
      howToThink: [
        "**Strip away the farm story!** The problem is literally asking: **\"Longest contiguous subarray with at most 2 distinct integers.\"**",
        "**Use a `HashMap<Integer, Integer>` for fruit counts in the window:** `basket.size()` instantly tells you how many distinct fruit types are currently inside `[left..right]`.",
        "**Expand `right`, shrink `left` while `basket.size() > 2`:** When decrementing `fruits[left]`, if its count hits `0`, **remove the key from the map** so `basket.size()` drops accurately!",
        "**Record the answer after shrinking:** `maxLen = Math.max(maxLen, right - left + 1)`."
      ],
      bruteForce: {
        approach:
          "For every start index `i`, expand `j` forward while adding `fruits[j]` to a `HashSet<Integer>`. Stop when `set.size() > 2` and track the maximum `j - i + 1`.",
        time: "O(n²)",
        space: "O(1) (set holds at most 3 elements)",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public int totalFruit(int[] fruits) {
        int maxLen = 0;
        for (int i = 0; i < fruits.length; i++) {
            Set<Integer> types = new HashSet<>();
            for (int j = i; j < fruits.length; j++) {
                types.add(fruits[j]);
                if (types.size() > 2) break;
                maxLen = Math.max(maxLen, j - i + 1);
            }
        }
        return maxLen;
    }
}`
      },
      optimal: {
        approach:
          "Slide a variable-size window `[left..right]` maintaining a `HashMap<Integer, Integer>` `basket` of fruit counts inside the window. Add `fruits[right]`. While `basket.size() > 2`, decrement the count of `fruits[left]` and remove it when the count reaches `0`, then increment `left`. Update `maxLen = Math.max(maxLen, right - left + 1)`.",
        time: "O(n) average",
        space: "O(1) (map holds at most 3 keys at any moment)",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int totalFruit(int[] fruits) {
        Map<Integer, Integer> basket = new HashMap<>();
        int left = 0;
        int maxLen = 0;

        for (int right = 0; right < fruits.length; right++) {
            int f = fruits[right];
            basket.put(f, basket.getOrDefault(f, 0) + 1);

            while (basket.size() > 2) {
                int out = fruits[left];
                int count = basket.get(out) - 1;
                if (count == 0) {
                    basket.remove(out);
                } else {
                    basket.put(out, count);
                }
                left++;
            }

            maxLen = Math.max(maxLen, right - left + 1);
        }
        return maxLen;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Variable-size Sliding Window keeps the active counts of the current 2 fruit types instead of re-scanning from every start tree, dropping `O(n²)` to `O(n)`.",
        alternatives: [
          "**Tracking `lastFruit`, `secondLastFruit`, `lastFruitStreak` variables:** Achieves `O(n)` time with zero hashing overhead, though slightly trickier to write and harder to generalize if asked for `k` baskets instead of `2`.",
          "**`int[n]` frequency array + `distinct` counter:** Avoids `HashMap` boxing because `0 <= fruits[i] < n`, but uses `O(n)` space instead of `O(1)`."
        ],
        honestNote:
          "If the interviewer asks *\"What if you have `k` baskets?\"*, the `HashMap` solution only changes one character: `basket.size() > k`!"
      },
      dryRun: {
        setup: "Trace on `fruits = [1, 2, 3, 2, 2]`.",
        columns: ["right", "fruit", "basket before shrink", "Shrink action", "left", "maxLen"],
        rows: [
          ["0", "1", "{1:1}", "—", "0", "1"],
          ["1", "2", "{1:1, 2:1}", "—", "0", "2"],
          ["2", "3", "{1:1, 2:1, 3:1}", "remove 1 → {2:1, 3:1}", "1", "2"],
          ["3", "2", "{2:2, 3:1}", "—", "1", "3"],
          ["4", "2", "{2:3, 3:1}", "—", "1", "4"]
        ],
        result: "Returns `4`."
      },
      edgeCases: [
        "Only 1 fruit type `[5, 5, 5]` → returns `3` (you don't *have* to fill both baskets).",
        "Only 2 fruit types alternating `[0, 1, 0, 1]` → returns `fruits.length`.",
        "Single tree `[7]` → returns `1`."
      ],
      commonMistake:
        "Decrementing a fruit's count to `0` and forgetting to call `basket.remove(out)`. Leaving a zero-count key in the map keeps `basket.size()` stuck at `3`!"
    },

    /* ========================= QUESTION 86 ========================= */
    {
      number: 86,
      title: "Max Consecutive Ones III",
      difficulty: "Medium",
      statement:
        "Given a binary array `nums` (`0`s and `1`s) and an integer `k`, return the **maximum number of consecutive `1`s** in the array if you can **flip at most `k` `0`s** to `1`s.",
      example:
        "Input:  nums = [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], k = 2\nOutput: 6\n\nExplanation: Flipping the two zeros around indices 4 and 5 (or 5 and 10) gives 6 consecutive 1s.",
      constraints: [
        "`1 <= nums.length <= 10^5`",
        "`nums[i]` is either `0` or `1`.",
        "`0 <= k <= nums.length`"
      ],
      howToThink: [
        "**Reframe flipping into counting:** Asking for the longest run of `1`s after flipping at most `k` zeros is 100% identical to asking: **\"Longest contiguous subarray containing at most `k` zeros.\"**",
        "**Track a single integer `zeros`:** No `HashMap` or array needed! Just count how many `0`s sit inside `[left..right]`.",
        "**Shrink whenever `zeros > k`:** Move `left` forward, decrementing `zeros` whenever `nums[left] == 0`, until `zeros <= k` again.",
        "**Update `maxLen = Math.max(maxLen, right - left + 1)`** after the window is valid."
      ],
      bruteForce: {
        approach:
          "For every start index `i`, scan forward with `j`, counting `zeros`. Stop as soon as `zeros > k` and track the maximum valid subarray length.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int longestOnes(int[] nums, int k) {
        int maxLen = 0;
        for (int i = 0; i < nums.length; i++) {
            int zeros = 0;
            for (int j = i; j < nums.length; j++) {
                if (nums[j] == 0) zeros++;
                if (zeros > k) break;
                maxLen = Math.max(maxLen, j - i + 1);
            }
        }
        return maxLen;
    }
}`
      },
      optimal: {
        approach:
          "Maintain a variable-size window `[left..right]` and a `zeros` counter. Expand `right`; if `nums[right] == 0`, increment `zeros`. While `zeros > k`, decrement `zeros` if `nums[left] == 0` and increment `left`. Update `maxLen = Math.max(maxLen, right - left + 1)`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int longestOnes(int[] nums, int k) {
        int left = 0;
        int zeros = 0;
        int maxLen = 0;

        for (int right = 0; right < nums.length; right++) {
            if (nums[right] == 0) {
                zeros++;
            }

            while (zeros > k) {
                if (nums[left] == 0) {
                    zeros--;
                }
                left++;
            }

            maxLen = Math.max(maxLen, right - left + 1);
        }
        return maxLen;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Variable-size Sliding Window keeps the valid zero budget across overlapping subarrays, turning `O(n²)` into a single `O(n)` pass with just three integers.",
        alternatives: [
          "**Non-shrinking window (`if (zeros > k)` instead of `while`):** Also `O(n)` and returns `nums.length - left` at the end. Neat trick, though `while` is clearer and matches the standard template."
        ],
        honestNote:
          "Once you master this problem, **Question 87 (*Longest Subarray of 1's After Deleting One Element*)** is practically free — it's literally `k = 1` minus `1`!"
      },
      dryRun: {
        setup: "Trace on `nums = [0, 0, 1, 1, 0, 1]`, `k = 1`.",
        columns: ["right", "nums[right]", "zeros", "Shrink?", "Window", "maxLen"],
        rows: [
          ["0", "0", "1", "—", "[0]", "1"],
          ["1", "0", "2 > 1", "drop l=0 (zeros=1)", "[0]", "1"],
          ["2", "1", "1", "—", "[0, 1]", "2"],
          ["3", "1", "1", "—", "[0, 1, 1]", "3"],
          ["4", "0", "2 > 1", "drop l=1 (zeros=1)", "[1, 1, 0]", "3"],
          ["5", "1", "1", "—", "[1, 1, 0, 1]", "4"]
        ],
        result: "Returns `4`."
      },
      edgeCases: [
        "`k == 0` → returns the longest contiguous streak of original `1`s.",
        "All zeros with `k = 0` → returns `0`.",
        "`k >=` total zeros in `nums` → returns `nums.length`."
      ],
      commonMistake:
        "Forgetting to check `if (nums[left] == 0)` before decrementing `zeros` — shrinking past a `1` does **not** free up a flip!"
    },

    /* ========================= QUESTION 87 ========================= */
    {
      number: 87,
      title: "Longest Subarray of 1's After Deleting One Element",
      difficulty: "Medium",
      statement:
        "Given a binary array `nums`, you **must delete exactly one element** from it. Return the size of the **longest non-empty subarray** containing only `1`s in the resulting array. Return `0` if there is no such subarray.",
      example:
        "Input:  nums = [0, 1, 1, 1, 0, 1, 1, 0, 1]\nOutput: 5\n\nExplanation: Delete the zero at index 4 to merge [1, 1, 1] and [1, 1] into 5 consecutive 1s.",
      constraints: [
        "`1 <= nums.length <= 10^5`",
        "`nums[i]` is either `0` or `1`."
      ],
      howToThink: [
        "**Connect it directly to Question 86 (*Max Consecutive Ones III*)!** You want the longest window containing **at most 1 zero** — because deleting that one zero merges the `1`s on both sides.",
        "**Watch the mandatory deletion:** Since you *must* delete one element even if the array has zero `0`s (like `[1, 1, 1]`), the number of remaining `1`s inside `[left..right]` is always **`right - left`** (which is window length minus 1)!",
        "**Verify both cases:**\n  - If the window contains one `0`, deleting that `0` leaves `right - left` ones.\n  - If the window contains zero `0`s (all `1`s), deleting any element still leaves `right - left` ones!"
      ],
      bruteForce: {
        approach:
          "Try deleting every index `skip` one by one. For each deleted index, scan the remaining array keeping the current streak of `1`s and track the global maximum streak.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int longestSubarray(int[] nums) {
        int maxLen = 0;
        for (int skip = 0; skip < nums.length; skip++) {
            int cur = 0;
            for (int i = 0; i < nums.length; i++) {
                if (i == skip) continue;
                if (nums[i] == 1) {
                    cur++;
                    maxLen = Math.max(maxLen, cur);
                } else {
                    cur = 0;
                }
            }
        }
        return maxLen;
    }
}`
      },
      optimal: {
        approach:
          "Slide a variable-size window `[left..right]` allowing **at most 1 zero** (`zeros <= 1`). Increment `zeros` when `nums[right] == 0`. While `zeros > 1`, shrink `left` (decrementing `zeros` when `nums[left] == 0`). Update `maxLen = Math.max(maxLen, right - left)` — subtracting 1 for the mandatory deletion.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int longestSubarray(int[] nums) {
        int left = 0;
        int zeros = 0;
        int maxLen = 0;

        for (int right = 0; right < nums.length; right++) {
            if (nums[right] == 0) {
                zeros++;
            }

            while (zeros > 1) {
                if (nums[left] == 0) {
                    zeros--;
                }
                left++;
            }

            // right - left == (right - left + 1) - 1 (one deleted element)
            maxLen = Math.max(maxLen, right - left);
        }
        return maxLen;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sliding Window replaces simulating every deletion index from scratch with a single pass tracking the at-most-1-zero window, turning `O(n²)` into `O(n)`.",
        alternatives: [
          "**Tracking `prevOnes` and `curOnes` streaks:** Also `O(n)` time and `O(1)` space — merge consecutive runs separated by a single zero, and subtract 1 if the whole array was all `1`s."
        ],
        honestNote:
          "Using `right - left` instead of `right - left + 1` is super clean because it handles the all-`1`s edge case automatically with zero extra `if` statements!"
      },
      dryRun: {
        setup: "Trace on `nums = [1, 1, 0, 1]`.",
        columns: ["right", "nums[right]", "zeros", "left", "Window", "right - left", "maxLen"],
        rows: [
          ["0", "1", "0", "0", "[1]", "0", "0"],
          ["1", "1", "0", "0", "[1, 1]", "1", "1"],
          ["2", "0", "1", "0", "[1, 1, 0]", "2", "2"],
          ["3", "1", "1", "0", "[1, 1, 0, 1]", "3", "3"]
        ],
        result: "Returns `3`."
      },
      edgeCases: [
        "All `1`s like `[1, 1, 1]` → must still delete one element! `right - left` gives `2 - 0 = 2`.",
        "All `0`s like `[0, 0, 0]` → window shrinks to length 1 (`left == right`), so `right - left = 0`.",
        "Single element `[1]` → deleting it leaves empty array, returns `0`."
      ],
      commonMistake:
        "Returning `right - left + 1` instead of `right - left`! That forgets that you must **delete** (not flip) one element, returning `3` instead of `2` for `[1, 1, 1]`."
    },

    /* ========================= QUESTION 88 ========================= */
    {
      number: 88,
      title: "Maximum Number of Vowels in a Substring of Given Length",
      difficulty: "Medium",
      statement:
        "Given a string `s` and an integer `k`, return the **maximum number of vowel letters** (`'a'`, `'e'`, `'i'`, `'o'`, `'u'`) in any **substring** of `s` with length `k`.",
      example:
        "Input:  s = \"abciiidef\", k = 3\nOutput: 3\n\nExplanation: The substring \"iii\" has 3 vowels, the maximum possible in length 3.",
      constraints: [
        "`1 <= s.length <= 10^5`",
        "`s` consists only of lowercase English letters.",
        "`1 <= k <= s.length`"
      ],
      howToThink: [
        "**Textbook fixed-size Sliding Window:** The substring length `k` never changes.",
        "**Turn each character into `0` or `1`:** Write a tiny helper `isVowel(char c)` returning `true` for `'a'`, `'e'`, `'i'`, `'o'`, `'u'`.",
        "**Early exit bonus:** Since no length-`k` window can ever have more than `k` vowels, if `maxVowels == k`, stop immediately and return `k`!"
      ],
      bruteForce: {
        approach:
          "For every starting index `i` from `0` to `s.length() - k`, count the vowels inside `s[i..i+k-1]` with an inner loop and keep the maximum count.",
        time: "O(n * k)",
        space: "O(1)",
        code: `class Solution {
    public int maxVowels(String s, int k) {
        int maxCount = 0;
        for (int i = 0; i <= s.length() - k; i++) {
            int count = 0;
            for (int j = i; j < i + k; j++) {
                if (isVowel(s.charAt(j))) count++;
            }
            maxCount = Math.max(maxCount, count);
        }
        return maxCount;
    }

    private boolean isVowel(char c) {
        return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u';
    }
}`
      },
      optimal: {
        approach:
          "Count vowels in the first `k` characters. Initialize `maxCount = count`. Slide `right` from `k` to `s.length() - 1`: add `1` if `s.charAt(right)` is a vowel, subtract `1` if `s.charAt(right - k)` is a vowel, update `maxCount`, and return early if `maxCount == k`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int maxVowels(String s, int k) {
        int count = 0;
        for (int i = 0; i < k; i++) {
            if (isVowel(s.charAt(i))) {
                count++;
            }
        }

        int maxCount = count;
        if (maxCount == k) return k;

        for (int right = k; right < s.length(); right++) {
            if (isVowel(s.charAt(right))) count++;
            if (isVowel(s.charAt(right - k))) count--;

            if (count > maxCount) {
                maxCount = count;
                if (maxCount == k) return k;
            }
        }
        return maxCount;
    }

    private boolean isVowel(char c) {
        return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u';
    }
}`
      },
      whyThisPattern: {
        removes:
          "Fixed-size Sliding Window eliminates the inner `k`-step recount, dropping `O(n * k)` to `O(n)` with zero extra allocations.",
        alternatives: [
          "**Using a `Set<Character>` for vowels:** Works, though a 5-comparison `isVowel` helper avoids boxing `char` to `Character` and hashing overhead."
        ],
        honestNote:
          "Adding the `if (maxCount == k) return k;` early exit is a small detail interviewers appreciate — it shows you think about tight upper bounds."
      },
      dryRun: {
        setup: "Trace on `s = \"abciiidef\"`, `k = 3`.",
        columns: ["Step", "Window", "Out / In", "count", "maxCount"],
        rows: [
          ["init", "\"abc\"", "indices 0..2", "1", "1"],
          ["right = 3", "\"bci\"", "out 'a'(-1), in 'i'(+1)", "1", "1"],
          ["right = 4", "\"cii\"", "out 'b'(0), in 'i'(+1)", "2", "2"],
          ["right = 5", "\"iii\"", "out 'c'(0), in 'i'(+1)", "3", "3 (early return!)"]
        ],
        result: "Returns `3`."
      },
      edgeCases: [
        "No vowels at all (e.g., `\"rhythms\"`, `k = 4`) → returns `0`.",
        "All vowels (e.g., `\"aeiou\"`, `k = 2`) → returns `2` immediately after initialization.",
        "`k == s.length()` → loop doesn't run; returns total vowel count."
      ],
      commonMistake:
        "Forgetting `'u'` or mistyping a character in `isVowel` — always double-check all five vowels (`a, e, i, o, u`). Also watch `\"aeiou\".indexOf(c)` vs direct comparisons (both work cleanly)."
    },

    /* ========================= QUESTION 89 ========================= */
    {
      number: 89,
      title: "Number of Sub-arrays of Size K and Average Greater than or Equal to Threshold",
      difficulty: "Medium",
      statement:
        "Given an array of integers `arr` and two integers `k` and `threshold`, return the number of **sub-arrays of size `k`** whose **average is greater than or equal to `threshold`**.",
      example:
        "Input:  arr = [2, 2, 2, 2, 5, 5, 5, 8], k = 3, threshold = 4\nOutput: 3\n\nExplanation: Only [2, 5, 5] (avg 4), [5, 5, 5] (avg 5), and [5, 5, 8] (avg 6) have average >= 4.",
      constraints: [
        "`1 <= arr.length <= 10^5`",
        "`1 <= arr[i] <= 10^4`",
        "`1 <= k <= arr.length`",
        "`0 <= threshold <= 10^4`"
      ],
      howToThink: [
        "**Avoid floating-point division completely!** `windowSum / k >= threshold` is mathematically identical to `windowSum >= (long) k * threshold`.",
        "**Pure fixed-size Sliding Window:** Sum the first `k` elements, check against `targetSum = (long) k * threshold`, then slide one element at a time across the array."
      ],
      bruteForce: {
        approach:
          "For every starting index `i` from `0` to `arr.length - k`, sum `arr[i..i+k-1]` in an inner loop and increment `count` when `sum >= (long) k * threshold`.",
        time: "O(n * k)",
        space: "O(1)",
        code: `class Solution {
    public int numOfSubarrays(int[] arr, int k, int threshold) {
        long targetSum = (long) k * threshold;
        int count = 0;
        for (int i = 0; i <= arr.length - k; i++) {
            long sum = 0;
            for (int j = i; j < i + k; j++) {
                sum += arr[j];
            }
            if (sum >= targetSum) {
                count++;
            }
        }
        return count;
    }
}`
      },
      optimal: {
        approach:
          "Compute `targetSum = (long) k * threshold`. Sum the first `k` elements into `long windowSum`; if `windowSum >= targetSum`, increment `count`. Slide `right` from `k` to `arr.length - 1`, updating `windowSum += arr[right] - arr[right - k]`, and increment `count` whenever `windowSum >= targetSum`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int numOfSubarrays(int[] arr, int k, int threshold) {
        long targetSum = (long) k * threshold;
        long windowSum = 0;
        for (int i = 0; i < k; i++) {
            windowSum += arr[i];
        }

        int count = (windowSum >= targetSum) ? 1 : 0;
        for (int right = k; right < arr.length; right++) {
            windowSum += arr[right] - arr[right - k];
            if (windowSum >= targetSum) {
                count++;
            }
        }
        return count;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Fixed-size Sliding Window drops time from `O(n * k)` to `O(n)`, and multiplying `k * threshold` removes all division and floating-point precision concerns.",
        alternatives: [
          "**Integer division `windowSum / k >= threshold`:** Actually works for **non-negative** sums since floor division preserves `>=` for integer `threshold`, *but* multiplying `targetSum = (long) k * threshold` is safer for negative numbers too."
        ],
        honestNote:
          "Notice that `k <= 10^5` and `threshold <= 10^4` gives max `targetSum = 10^9`, which fits in `int`, yet casting to `long` is a great habit so larger constraints can never silently overflow."
      },
      dryRun: {
        setup: "Trace on `arr = [2, 2, 2, 2, 5, 5, 5, 8]`, `k = 3`, `threshold = 4` (`targetSum = 12`).",
        columns: ["Step", "Window", "windowSum", ">= 12?", "count"],
        rows: [
          ["init", "[2, 2, 2]", "6", "No", "0"],
          ["right = 3", "[2, 2, 2]", "6", "No", "0"],
          ["right = 4", "[2, 2, 5]", "9", "No", "0"],
          ["right = 5", "[2, 5, 5]", "12", "Yes", "1"],
          ["right = 6", "[5, 5, 5]", "15", "Yes", "2"],
          ["right = 7", "[5, 5, 8]", "18", "Yes", "3"]
        ],
        result: "Returns `3`."
      },
      edgeCases: [
        "`threshold == 0` with positive elements → every length-`k` window qualifies; returns `arr.length - k + 1`.",
        "Exact equality `windowSum == targetSum` → must use `>=`, not `>`.",
        "`k == arr.length` → returns `1` or `0`."
      ],
      commonMistake:
        "Forgetting to check the **very first window** `[0..k-1]` before entering the `right = k` sliding loop."
    },

    /* ========================= QUESTION 90 ========================= */
    {
      number: 90,
      title: "Grumpy Bookstore Owner",
      difficulty: "Medium",
      statement:
        "There is a bookstore owner whose store is open for `n` minutes. Every minute `i`, `customers[i]` customers enter and leave at the end of that minute. When `grumpy[i] == 1`, the owner is grumpy and those customers are **unsatisfied**; when `grumpy[i] == 0`, they are **satisfied**. The owner has a secret technique to stay **not grumpy for `minutes` consecutive minutes**, used **once**. Return the **maximum number of satisfied customers** across the whole day.",
      example:
        "Input:  customers = [1, 0, 1, 2, 1, 1, 7, 5], grumpy = [0, 1, 0, 1, 0, 1, 0, 1], minutes = 3\nOutput: 16\n\nExplanation: Baseline satisfied (where grumpy[i] == 0) = 1 + 1 + 1 + 7 = 10. Using the technique on the last 3 minutes [5, 6, 7] rescues grumpy customers 1 + 5 = 6. Total = 10 + 6 = 16.",
      constraints: [
        "`n == customers.length == grumpy.length`",
        "`1 <= minutes <= n <= 2 * 10^4`",
        "`0 <= customers[i] <= 1000`",
        "`grumpy[i]` is either `0` or `1`."
      ],
      howToThink: [
        "**Split total satisfaction into two independent parts:**\n  1. **Base satisfied:** customers arriving when `grumpy[i] == 0` are *always* satisfied no matter where you use the technique.\n  2. **Extra rescued:** using the technique on a fixed window of length `minutes` rescues only the customers where `grumpy[i] == 1` inside that window!",
        "**Slide a fixed window of size `minutes` to maximize `extra`:** Add `customers[right]` only if `grumpy[right] == 1`, and subtract `customers[right - minutes]` only if `grumpy[right - minutes] == 1`.",
        "**Final answer = `baseSatisfied + maxExtra`.**"
      ],
      bruteForce: {
        approach:
          "Compute `baseSatisfied` where `grumpy[i] == 0`. Then try every starting minute `i` from `0` to `n - minutes`, summing `customers[j]` for all `j` in `[i..i+minutes-1]` where `grumpy[j] == 1`. Return `baseSatisfied + maxExtra`.",
        time: "O(n * minutes)",
        space: "O(1)",
        code: `class Solution {
    public int maxSatisfied(int[] customers, int[] grumpy, int minutes) {
        int n = customers.length;
        int base = 0;
        for (int i = 0; i < n; i++) {
            if (grumpy[i] == 0) base += customers[i];
        }

        int maxExtra = 0;
        for (int i = 0; i <= n - minutes; i++) {
            int extra = 0;
            for (int j = i; j < i + minutes; j++) {
                if (grumpy[j] == 1) extra += customers[j];
            }
            maxExtra = Math.max(maxExtra, extra);
        }
        return base + maxExtra;
    }
}`
      },
      optimal: {
        approach:
          "In a single pass, accumulate `base` (whenever `grumpy[i] == 0`) AND maintain a fixed-size sliding window `windowExtra` of length `minutes` summing `customers[i]` **only when `grumpy[i] == 1`**. When `i >= minutes`, subtract `customers[i - minutes]` if `grumpy[i - minutes] == 1`. Track `maxExtra` and return `base + maxExtra`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int maxSatisfied(int[] customers, int[] grumpy, int minutes) {
        int base = 0;
        int windowExtra = 0;
        int maxExtra = 0;

        for (int right = 0; right < customers.length; right++) {
            if (grumpy[right] == 0) {
                base += customers[right];
            } else {
                windowExtra += customers[right];
            }

            if (right >= minutes && grumpy[right - minutes] == 1) {
                windowExtra -= customers[right - minutes];
            }

            maxExtra = Math.max(maxExtra, windowExtra);
        }

        return base + maxExtra;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Separating `base` from `windowExtra` turns the problem into a single fixed-size Sliding Window pass, eliminating the `O(n * minutes)` rescan.",
        alternatives: [
          "**Two passes (base pass + window pass):** Identical `O(n)` time and `O(1)` space — slightly easier to read if you prefer keeping concerns separate."
        ],
        honestNote:
          "Notice that `customers[i] * grumpy[i]` is simply the \"extra rescued\" array! Writing that trick explicitly makes the sliding window reduction instantly obvious in an interview."
      },
      dryRun: {
        setup: "Trace on `customers = [1, 0, 1, 2, 1, 1, 7, 5]`, `grumpy = [0, 1, 0, 1, 0, 1, 0, 1]`, `minutes = 3`.",
        columns: ["right", "cust/grumpy", "base", "windowExtra", "maxExtra"],
        rows: [
          ["0", "1 / 0", "1", "0", "0"],
          ["1", "0 / 1", "1", "0", "0"],
          ["2", "1 / 0", "2", "0", "0"],
          ["3", "2 / 1", "2", "2 (out idx 0, g=0)", "2"],
          ["4", "1 / 0", "3", "2 (out idx 1, 0)", "2"],
          ["5", "1 / 1", "3", "3 (out idx 2, g=0)", "3"],
          ["6", "7 / 0", "10", "1 (out idx 3, -2)", "3"],
          ["7", "5 / 1", "10", "6 (out idx 4, g=0)", "6"]
        ],
        result: "Returns `base + maxExtra = 10 + 6 = 16`."
      },
      edgeCases: [
        "Owner is never grumpy (`grumpy` all `0`s) → `windowExtra` stays `0`, returns total sum of `customers`.",
        "`minutes == n` → rescues every grumpy minute; returns total sum of `customers`.",
        "`n == 1`, `grumpy = [1]` → returns `customers[0]`."
      ],
      commonMistake:
        "Double-counting non-grumpy customers inside the technique window (`windowExtra += customers[right]` without checking `grumpy[right] == 1`). Those customers are already counted in `base`!"
    },

    /* ========================= QUESTION 91 ========================= */
    {
      number: 91,
      title: "Maximum Points You Can Obtain from Cards",
      difficulty: "Medium",
      statement:
        "There are several cards arranged in a row, and each card has an associated number of points given in `cardPoints`. In one step, you can take **one card from the beginning or from the end** of the row. You must take **exactly `k` cards**. Return the **maximum score** you can obtain.",
      example:
        "Input:  cardPoints = [1, 2, 3, 4, 5, 6, 1], k = 3\nOutput: 12\n\nExplanation: Take the three cards from the right: 1 + 6 + 5 = 12.",
      constraints: [
        "`1 <= cardPoints.length <= 10^5`",
        "`1 <= cardPoints[i] <= 10^4`",
        "`1 <= k <= cardPoints.length`"
      ],
      howToThink: [
        "**Flip the problem inside out!** Taking `k` cards total from the left and right ends is 100% equivalent to **leaving behind a contiguous middle subarray of length `windowSize = n - k`**.",
        "**Total points are fixed:** `takenPoints = totalSum - leftBehindSum`.",
        "**So maximizing `takenPoints` is identical to minimizing the sum of a fixed-size sliding window of length `n - k`!**",
        "**Handle `k == n` cleanly:** If `n - k == 0`, you take every card, so return `totalSum` immediately."
      ],
      bruteForce: {
        approach:
          "Try every split taking `leftCount` cards from the front (`0..k`) and `k - leftCount` cards from the back. Sum both ends with inner loops and track the maximum score.",
        time: "O(k²)",
        space: "O(1)",
        code: `class Solution {
    public int maxScore(int[] cardPoints, int k) {
        int n = cardPoints.length;
        int maxScore = 0;
        for (int leftCount = 0; leftCount <= k; leftCount++) {
            int sum = 0;
            for (int i = 0; i < leftCount; i++) {
                sum += cardPoints[i];
            }
            for (int i = 0; i < k - leftCount; i++) {
                sum += cardPoints[n - 1 - i];
            }
            maxScore = Math.max(maxScore, sum);
        }
        return maxScore;
    }
}`
      },
      optimal: {
        approach:
          "Compute `totalSum` of all cards. Let `windowSize = n - k`. If `windowSize == 0`, return `totalSum`. Otherwise find the **minimum sum** of any contiguous subarray of length `windowSize` using a fixed-size sliding window. Return `totalSum - minWindowSum`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int maxScore(int[] cardPoints, int k) {
        int n = cardPoints.length;
        int totalSum = 0;
        for (int points : cardPoints) {
            totalSum += points;
        }

        int windowSize = n - k;
        if (windowSize == 0) {
            return totalSum;
        }

        int windowSum = 0;
        for (int i = 0; i < windowSize; i++) {
            windowSum += cardPoints[i];
        }

        int minWindowSum = windowSum;
        for (int right = windowSize; right < n; right++) {
            windowSum += cardPoints[right] - cardPoints[right - windowSize];
            minWindowSum = Math.min(minWindowSum, windowSum);
        }

        return totalSum - minWindowSum;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Reframing the ends as `totalSum - middleWindow` converts a two-ended pick problem into a standard fixed-size Sliding Window in `O(n)` time and `O(1)` space.",
        alternatives: [
          "**Direct left+right sliding window (`O(k)` time):** Start with the first `k` cards from the left, then trade `cardPoints[k - 1 - i]` for `cardPoints[n - 1 - i]` step by step. Actually faster (`O(k)` instead of `O(n)`) when `k << n`!"
        ],
        honestNote:
          "Mentioning the `O(k)` left+right trade approach as an optimization when `k` is much smaller than `n` is a killer interview bonus! Both take `O(1)` extra space."
      },
      dryRun: {
        setup: "Trace on `cardPoints = [1, 2, 3, 4, 5, 6, 1]`, `k = 3`. `n = 7`, `totalSum = 22`, `windowSize = 4`.",
        columns: ["Step", "Left-behind window", "windowSum", "minWindowSum"],
        rows: [
          ["init", "[1, 2, 3, 4]", "10", "10"],
          ["right = 4", "[2, 3, 4, 5]", "14", "10"],
          ["right = 5", "[3, 4, 5, 6]", "18", "10"],
          ["right = 6", "[4, 5, 6, 1]", "16", "10"]
        ],
        result: "Returns `totalSum - minWindowSum = 22 - 10 = 12`."
      },
      edgeCases: [
        "`k == cardPoints.length` → `windowSize == 0`; guarded to return `totalSum`.",
        "`k == 1` → returns `Math.max(cardPoints[0], cardPoints[n - 1])`.",
        "Large values (`10^5 * 10^4 = 10^9`) → fits in `int`, `long` is also safe if constraints increase."
      ],
      commonMistake:
        "Trying to greedily pick `Math.max(cardPoints[left], cardPoints[right])` at each step! Counterexample: `[1, 100, 1, 1, 1, 2]`, `k = 2` — greedy picks `2` then `1`, missing the `100` hiding behind `1` on the left."
    },

    /* ========================= QUESTION 92 ========================= */
    {
      number: 92,
      title: "Frequency of the Most Frequent Element",
      difficulty: "Medium",
      statement:
        "You are given an integer array `nums` and an integer `k`. In one operation, you can choose an index and **increment `nums[i]` by 1**. Return the **maximum possible frequency** of an element after performing **at most `k` operations**.",
      example:
        "Input:  nums = [1, 4, 8, 13], k = 5\nOutput: 2\n\nExplanation: Increment 1 three times to 4 (cost 3 <= 5) so 4 appears twice. Or increment 4 to 8 (cost 4 <= 5) so 8 appears twice.",
      constraints: [
        "`1 <= nums.length <= 10^5`",
        "`1 <= nums[i] <= 10^5`",
        "`1 <= k <= 10^5`"
      ],
      howToThink: [
        "**Notice you can only increment, never decrement!** So to make a group of numbers all equal to some target value `T`, the cheapest numbers to raise to `T` are the ones **closest to (and `<=`) `T`**.",
        "**Sort `nums` ascending!** Now every optimal group of elements to raise to `nums[right]` is a **contiguous window `[left..right]`** ending at `nums[right]`.",
        "**Calculate window cost in `O(1)`:**\n  If all elements in `[left..right]` are raised to `nums[right]`, their new sum is `(long) nums[right] * (right - left + 1)`.\n  So `operationsNeeded = (long) nums[right] * (right - left + 1) - windowSum`.",
        "**Shrink whenever `operationsNeeded > k`!** Because `right` increases monotonically, `left` only ever moves forward — pure `O(n)` sliding window after sorting!"
      ],
      bruteForce: {
        approach:
          "Sort `nums`. For every target index `r`, walk backward from `l = r - 1` toward `0`, adding `nums[r] - nums[l]` to `cost` until `cost > k`. Track the maximum count of elements that fit within `k`.",
        time: "O(n²)",
        space: "O(log n) for sort",
        code: `import java.util.Arrays;

class Solution {
    public int maxFrequency(int[] nums, int k) {
        Arrays.sort(nums);
        int maxFreq = 1;
        for (int r = 0; r < nums.length; r++) {
            long cost = 0;
            int count = 1;
            for (int l = r - 1; l >= 0; l--) {
                cost += nums[r] - nums[l];
                if (cost > k) break;
                count++;
            }
            maxFreq = Math.max(maxFreq, count);
        }
        return maxFreq;
    }
}`
      },
      optimal: {
        approach:
          "Sort `nums` ascending. Maintain a variable-size sliding window `[left..right]` with `long windowSum`. Expand `right`, adding `nums[right]` to `windowSum`. While `(long) nums[right] * (right - left + 1) - windowSum > k`, subtract `nums[left]` and increment `left`. Update `maxFreq = Math.max(maxFreq, right - left + 1)`.",
        time: "O(n log n) (dominated by `Arrays.sort`; the sliding window itself is `O(n)`)",
        space: "O(log n) to O(n) depending on Java sort internals",
        code: `import java.util.Arrays;

class Solution {
    public int maxFrequency(int[] nums, int k) {
        Arrays.sort(nums);
        int left = 0;
        long windowSum = 0;
        int maxFreq = 0;

        for (int right = 0; right < nums.length; right++) {
            windowSum += nums[right];

            while ((long) nums[right] * (right - left + 1) - windowSum > k) {
                windowSum -= nums[left];
                left++;
            }

            maxFreq = Math.max(maxFreq, right - left + 1);
        }
        return maxFreq;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting groups candidate values close together, and Sliding Window replaces the inner backward scan with an `O(1)` cost formula using `windowSum`.",
        alternatives: [
          "**Brute force after sorting (`O(n²)`):** Times out when `n = 10^5` and `k` is large (e.g., all elements similar)."
        ],
        honestNote:
          "The **`long` cast** in `(long) nums[right] * (right - left + 1)` is mandatory! With `nums[right] = 10^5` and length `10^5`, the product reaches `10^10`, which silently overflows a 32-bit `int`."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 2, 4]`, `k = 5` (already sorted).",
        columns: ["right", "nums[right]", "windowSum", "cost = target*len - sum", "left", "maxFreq"],
        rows: [
          ["0", "1", "1", "1*1 - 1 = 0 <= 5", "0", "1"],
          ["1", "2", "3", "2*2 - 3 = 1 <= 5", "0", "2"],
          ["2", "4", "7", "4*3 - 7 = 5 <= 5", "0", "3"]
        ],
        result: "Returns `3` (raise 1→4 cost 3, 2→4 cost 2; total cost 5)."
      },
      edgeCases: [
        "All elements equal `[5, 5, 5]`, `k = 1` → cost is `0` for entire array; returns `3`.",
        "Huge gaps `[1, 100000]`, `k = 5` → cost `99999 > 5`, shrinks to `[100000]`; returns `1`.",
        "Overflow test: `nums` has `10^5` elements around `10^5` → `long` handles `10^10` cleanly."
      ],
      commonMistake:
        "Writing `nums[right] * (right - left + 1)` without casting to `(long)` first! Java multiplies the two `int`s in 32-bit arithmetic *before* subtracting `long windowSum`, causing silent overflow."
    },

    /* ========================= QUESTION 93 ========================= */
    {
      number: 93,
      title: "Repeated DNA Sequences",
      difficulty: "Medium",
      statement:
        "A DNA sequence consists of characters `'A'`, `'C'`, `'G'`, and `'T'`. Given a string `s` representing a DNA sequence, return **all the 10-letter-long substrings** that occur **more than once** in `s`. You may return the answer in any order (with no duplicates in the output list).",
      example:
        "Input:  s = \"AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT\"\nOutput: [\"AAAAACCCCC\", \"CCCCCAAAAA\"]",
      constraints: [
        "`1 <= s.length <= 10^5`",
        "`s[i]` is either `'A'`, `'C'`, `'G'`, or `'T'`."
      ],
      howToThink: [
        "**Fixed-size window of length `k = 10`!** Every candidate is simply `s.substring(i, i + 10)`.",
        "**Two `HashSet<String>`s handle duplicates effortlessly:** `seen` records every 10-letter window we've encountered; if `!seen.add(sub)`, we've seen it at least twice, so add it to `repeated` (a `HashSet` so even 3+ occurrences appear only once in the output!).",
        "**Check the short-string bound:** If `s.length() <= 10`, there cannot be two distinct length-10 substrings — return an empty list immediately.",
        "**Bonus optimization insight:** Since there are only 4 letters (`A, C, G, T`), each letter fits in **2 bits**, so a 10-letter window fits inside a single **20-bit `int`** (`0..1048575`)! That avoids allocating `n` substring objects if an interviewer asks how to optimize memory."
      ],
      bruteForce: {
        approach:
          "Compare every length-10 substring starting at `i` with every later length-10 substring starting at `j > i`. If they match, add to a `HashSet<String>` to deduplicate the answer.",
        time: "O(n² * 10) = O(n²)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

class Solution {
    public List<String> findRepeatedDnaSequences(String s) {
        Set<String> repeated = new HashSet<>();
        for (int i = 0; i <= s.length() - 10; i++) {
            String sub = s.substring(i, i + 10);
            for (int j = i + 1; j <= s.length() - 10; j++) {
                if (s.substring(j, j + 10).equals(sub)) {
                    repeated.add(sub);
                    break;
                }
            }
        }
        return new ArrayList<>(repeated);
    }
}`
      },
      optimal: {
        approach:
          "Slide a fixed-size window of length `10` across `s`. Track seen substrings in `HashSet<String> seen`, and any substring that fails `seen.add(sub)` goes into `HashSet<String> repeated` to deduplicate results even when a sequence appears 3 or more times. Return `new ArrayList<>(repeated)`.",
        time: "O(n) (`10` is a constant factor per substring)",
        space: "O(n) (stores up to `n - 9` length-10 strings)",
        code: `import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

class Solution {
    public List<String> findRepeatedDnaSequences(String s) {
        Set<String> seen = new HashSet<>();
        Set<String> repeated = new HashSet<>();

        for (int i = 0; i <= s.length() - 10; i++) {
            String sub = s.substring(i, i + 10);
            if (!seen.add(sub)) {
                repeated.add(sub);
            }
        }
        return new ArrayList<>(repeated);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Combining a fixed length-10 Sliding Window with two `HashSet`s eliminates the inner comparison loop over all future start positions, dropping `O(n²)` to `O(n)`.",
        alternatives: [
          "**2-bit Rolling Hash (`int` window):** Encode `A=0, C=1, G=2, T=3`. Slide by `hash = ((hash << 2) | code) & ((1 << 20) - 1)`. Avoids storing `String` keys in `seen`, saving substantial memory on huge genomes — still `O(n)` time."
        ],
        honestNote:
          "In a 45-minute interview, write the crystal-clear 2-`HashSet` solution first (10 lines, zero bit-mask bugs), then proactively mention the 2-bit rolling hash when asked *\"How would you reduce memory for a 10 GB DNA file?\"*"
      },
      dryRun: {
        setup: "Trace on overlapping sequence `s = \"AAAAAAAAAAAAA\"` (13 `'A'`s, so `i` goes `0..3`).",
        columns: ["i", "sub (length 10)", "seen.add(sub)", "repeated"],
        rows: [
          ["0", "\"AAAAAAAAAA\"", "true (added)", "{}"],
          ["1", "\"AAAAAAAAAA\"", "false (already seen!)", "{\"AAAAAAAAAA\"}"],
          ["2", "\"AAAAAAAAAA\"", "false", "{\"AAAAAAAAAA\"}"],
          ["3", "\"AAAAAAAAAA\"", "false", "{\"AAAAAAAAAA\"}"]
        ],
        result: "Returns `[\"AAAAAAAAAA\"]` (deduplicated cleanly)."
      },
      edgeCases: [
        "`s.length() <= 10` → loop executes 0 or 1 time; returns `[]`.",
        "Overlapping repeats like `\"AAAAAAAAAAA\"` (11 `'A'`s) → window 0 and window 1 are both `\"AAAAAAAAAA\"`, so it **does** count as repeated.",
        "Sequence appearing 3+ times → using a `Set` for `repeated` ensures it appears only once in the output."
      ],
      commonMistake:
        "Using a `List<String>` instead of a `Set<String>` for `repeated` — if a 10-letter DNA sequence occurs 3 times, a `List` adds it twice to the final answer."
    },

    /* ========================= QUESTION 94 ========================= */
    {
      number: 94,
      title: "Binary Subarrays With Sum",
      difficulty: "Medium",
      statement:
        "Given a binary array `nums` (`0`s and `1`s) and an integer `goal`, return the number of **non-empty contiguous subarrays** with a **sum equal to `goal`**.",
      example:
        "Input:  nums = [1, 0, 1, 0, 1], goal = 2\nOutput: 4\n\nExplanation: The 4 subarrays with sum 2 are [1,0,1] (0..2), [1,0,1,0] (0..3), [0,1,0,1] (1..4), and [1,0,1] (2..4).",
      constraints: [
        "`1 <= nums.length <= 3 * 10^4`",
        "`nums[i]` is either `0` or `1`.",
        "`0 <= goal <= nums.length`"
      ],
      howToThink: [
        "**Why a single direct sliding window gets stuck:** Because `nums` contains `0`s! When `sum == goal`, moving `left` forward might pass a `0` and *keep* `sum == goal` — so you can't easily tell when to stop shrinking.",
        "**Use the golden \"atMost\" subtraction trick!**\n  `count(sum == goal) = count(sum <= goal) - count(sum <= goal - 1)`.",
        "**Why `atMost(target)` IS easy with Sliding Window:** Because all elements are non-negative (`0` or `1`), expanding `right` never decreases `sum` and shrinking `left` never increases `sum`. Once `[left..right]` satisfies `sum <= target`, **every** subarray ending at `right` starting at `left, left+1, ..., right` is also valid — that adds exactly **`right - left + 1`** subarrays!",
        "**Guard `goal == 0`:** When `goal == 0`, calling `atMost(goal - 1)` passes `-1`. Always start `atMost` with `if (target < 0) return 0;`!"
      ],
      bruteForce: {
        approach:
          "For every start index `i`, accumulate `sum` forward with `j`. Increment `count` whenever `sum == goal`, and break early once `sum > goal` (since elements are non-negative).",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int numSubarraysWithSum(int[] nums, int goal) {
        int count = 0;
        for (int i = 0; i < nums.length; i++) {
            int sum = 0;
            for (int j = i; j < nums.length; j++) {
                sum += nums[j];
                if (sum == goal) count++;
                else if (sum > goal) break;
            }
        }
        return count;
    }
}`
      },
      optimal: {
        approach:
          "Write a helper `atMost(nums, target)` that counts all non-empty subarrays with sum `<= target` using a standard variable-size sliding window. Return `0` immediately if `target < 0`. For each `right`, add `nums[right]` to `sum`, shrink `left` while `sum > target`, and add `right - left + 1` to `count`. Final answer is `atMost(nums, goal) - atMost(nums, goal - 1)`.",
        time: "O(n) (two linear passes)",
        space: "O(1)",
        code: `class Solution {
    public int numSubarraysWithSum(int[] nums, int goal) {
        return atMost(nums, goal) - atMost(nums, goal - 1);
    }

    private int atMost(int[] nums, int target) {
        if (target < 0) return 0;

        int left = 0;
        int sum = 0;
        int count = 0;

        for (int right = 0; right < nums.length; right++) {
            sum += nums[right];
            while (sum > target) {
                sum -= nums[left];
                left++;
            }
            count += right - left + 1;
        }
        return count;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The `atMost(goal) - atMost(goal - 1)` identity turns an awkward \"exact sum with zeros\" problem into two rock-solid `O(n)` sliding windows using **zero extra memory**.",
        alternatives: [
          "**Prefix Sum + HashMap (`O(n)` time, `O(n)` space):** Keep running `sum` and count how many earlier prefixes had sum `sum - goal`. Equally valid, handles **negative numbers** too, and only needs one pass — just costs `O(n)` space instead of `O(1)`."
        ],
        honestNote:
          "In an interview, Prefix Sum + HashMap is an **equally strong alternative** here! Sliding Window wins on space (`O(1)` vs `O(n)`) because `nums` only has `0`s and `1`s. If the interviewer changes `nums` to allow negative integers, immediately pivot to Prefix Sum + HashMap."
      },
      dryRun: {
        setup: "Trace `atMost(nums, 2)` and `atMost(nums, 1)` on `nums = [1, 0, 1, 0, 1]`, `goal = 2`.",
        columns: ["Pass", "Per-step (right-left+1) values", "Total"],
        rows: [
          ["atMost(2)", "r=0→1, r=1→2, r=2→3, r=3→4, r=4→4 (l moves to 1)", "14"],
          ["atMost(1)", "r=0→1, r=1→2, r=2→2 (l=1), r=3→3, r=4→2 (l=3)", "10"],
          ["Difference", "14 - 10", "4"]
        ],
        result: "Returns `4`."
      },
      edgeCases: [
        "`goal == 0` with `[0, 0, 0]` → `atMost(0) = 6`, `atMost(-1) = 0`, returns `6`.",
        "`goal == 0` with `[1, 1, 1]` → `atMost(0) = 0`, `atMost(-1) = 0`, returns `0`.",
        "Entire array sums to less than `goal` → `atMost(goal) == atMost(goal - 1)`, returns `0`."
      ],
      commonMistake:
        "Forgetting `if (target < 0) return 0;` inside `atMost`! When `goal == 0`, `atMost(-1)` enters `while (sum > -1)` and drives `left` past `nums.length`, throwing `ArrayIndexOutOfBoundsException`."
    },

    /* ========================= QUESTION 95 ========================= */
    {
      number: 95,
      title: "Count Number of Nice Subarrays",
      difficulty: "Medium",
      statement:
        "Given an array of integers `nums` and an integer `k`, a contiguous subarray is called **nice** if there are **exactly `k` odd numbers** in it. Return the number of **nice subarrays**.",
      example:
        "Input:  nums = [1, 1, 2, 1, 1], k = 3\nOutput: 2\n\nExplanation: The only two subarrays with exactly 3 odd numbers are [1, 1, 2, 1] and [1, 2, 1, 1].",
      constraints: [
        "`1 <= nums.length <= 50000`",
        "`1 <= nums[i] <= 10^5`",
        "`1 <= k <= nums.length`"
      ],
      howToThink: [
        "**Disguised twin of Question 94 (*Binary Subarrays With Sum*)!** You don't care about the actual values — only whether each number is **odd (`1`)** or **even (`0`)**.",
        "**Replace each `nums[i]` mentally with `nums[i] % 2`:** Now \"exactly `k` odd numbers\" is literally \"subarray sum equals `k`\" in a binary array!",
        "**Apply `atMost(k) - atMost(k - 1)`:** Inside `atMost(limit)`, add `nums[right] & 1` (or `nums[right] % 2`) to `oddCount`, shrink `left` while `oddCount > limit`, and add `right - left + 1`."
      ],
      bruteForce: {
        approach:
          "For every start index `i`, scan forward with `j`, counting odd numbers. Increment `res` whenever `odds == k`, and break early once `odds > k`.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int numberOfSubarrays(int[] nums, int k) {
        int res = 0;
        for (int i = 0; i < nums.length; i++) {
            int odds = 0;
            for (int j = i; j < nums.length; j++) {
                if (nums[j] % 2 != 0) odds++;
                if (odds == k) res++;
                else if (odds > k) break;
            }
        }
        return res;
    }
}`
      },
      optimal: {
        approach:
          "Compute `atMost(nums, k) - atMost(nums, k - 1)`, where `atMost(nums, limit)` counts all subarrays containing **at most `limit` odd numbers** via a variable-size sliding window that adds `right - left + 1` valid subarrays at every step.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int numberOfSubarrays(int[] nums, int k) {
        return atMost(nums, k) - atMost(nums, k - 1);
    }

    private int atMost(int[] nums, int limit) {
        if (limit < 0) return 0;

        int left = 0;
        int odds = 0;
        int count = 0;

        for (int right = 0; right < nums.length; right++) {
            odds += nums[right] & 1;

            while (odds > limit) {
                odds -= nums[left] & 1;
                left++;
            }

            count += right - left + 1;
        }
        return count;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Converting parity to `0`/`1` and using `atMost(k) - atMost(k - 1)` eliminates the `O(n²)` double loop and solves the problem in `O(n)` time and `O(1)` extra space.",
        alternatives: [
          "**Prefix Sum + HashMap (counting odd prefixes):** Equally valid in `O(n)` time, uses `O(n)` space.",
          "**Single-pass Sliding Window tracking leading evens:** Also `O(n)` time and `O(1)` space — once `odds == k`, count how many consecutive evens sit at `left` (`prefixEvens`), and add `prefixEvens` for every subsequent even at `right`."
        ],
        honestNote:
          "Once you learn `atMost(k) - atMost(k - 1)`, you get Q94, Q95, and **Q97 (*Subarrays with K Different Integers*, Hard!)** almost for free with the exact same mental model."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 1, 2, 1, 1]`, `k = 3` (parity array `[1, 1, 0, 1, 1]`).",
        columns: ["Pass", "Window lengths added (right - left + 1)", "Total"],
        rows: [
          ["atMost(3)", "r=0→1, r=1→2, r=2→3, r=3→4, r=4→4 (l=1)", "14"],
          ["atMost(2)", "r=0→1, r=1→2, r=2→3, r=3→3 (l=1), r=4→3 (l=2)", "12"],
          ["Difference", "14 - 12", "2"]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "All even numbers `[2, 4, 6]`, `k = 1` → both `atMost(1)` and `atMost(0)` equal `6`; returns `0`.",
        "Fewer than `k` odd numbers in the whole array → `atMost(k) == atMost(k - 1)`; returns `0`.",
        "Watch negative values in Java if constraints ever allow them: `nums[i] & 1` handles negatives cleanly whereas `nums[i] % 2` returns `-1` for negative odd numbers!"
      ],
      commonMistake:
        "Using `nums[right] % 2 == 1` if an interviewer asks about negative numbers (in Java, `-3 % 2 == -1`). Prefer `nums[right] & 1` or `nums[right] % 2 != 0`."
    },

    /* ========================= QUESTION 96 ========================= */
    {
      number: 96,
      title: "Minimum Window Substring",
      difficulty: "Hard",
      statement:
        "Given two strings `s` and `t` of lengths `m` and `n` respectively, return the **minimum window substring** of `s` such that **every character in `t` (including duplicates)** is included in the window. If there is no such substring, return the empty string `\"\"`.",
      example:
        "Input:  s = \"ADOBECODEBANC\", t = \"ABC\"\nOutput: \"BANC\"\n\nExplanation: \"BANC\" has length 4 and contains 'A', 'B', and 'C'. No shorter substring contains all three.",
      constraints: [
        "`m == s.length`, `n == t.length`",
        "`1 <= m, n <= 10^5`",
        "`s` and `t` consist of uppercase and lowercase English letters."
      ],
      howToThink: [
        "**Classic \"shortest valid\" Sliding Window — the boss battle of Chapter 3!**",
        "**Track exactly two numbers to test validity in `O(1)`:**\n  - `required`: how many **distinct** characters `t` needs (i.e., slots where `need[c] > 0`).\n  - `formed`: how many of those distinct characters currently satisfy `window[c] >= need[c]` inside `[left..right]`.",
        "**Expand `right` until `formed == required`:** When incrementing `window[c]`, only increment `formed` when `window[c] == need[c]` (exact crossing — not `>=`, otherwise duplicates double-count!).",
        "**Shrink `left` WHILE `formed == required`:** Record the best window `(bestLen, bestStart)` **inside** the `while` loop, then decrement `window[out]`. Only decrement `formed` when `window[out] < need[out]` (dropping strictly below required)."
      ],
      bruteForce: {
        approach:
          "Try every substring `s[i..j]` with `j - i + 1 >= t.length()`. Count its characters and verify every character count meets or exceeds `t`'s frequency array. Track the shortest match.",
        time: "O(m² * 128) = O(m²)",
        space: "O(1) (`int[128]`)",
        code: `class Solution {
    public String minWindow(String s, String t) {
        if (t.length() > s.length()) return "";
        int[] need = new int[128];
        for (int i = 0; i < t.length(); i++) need[t.charAt(i)]++;

        int bestLen = Integer.MAX_VALUE;
        int bestStart = 0;

        for (int i = 0; i < s.length(); i++) {
            int[] have = new int[128];
            for (int j = i; j < s.length(); j++) {
                have[s.charAt(j)]++;
                if (j - i + 1 >= bestLen) break;
                if (covers(have, need)) {
                    bestLen = j - i + 1;
                    bestStart = i;
                    break;
                }
            }
        }
        return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestStart, bestStart + bestLen);
    }

    private boolean covers(int[] have, int[] need) {
        for (int c = 0; c < 128; c++) {
            if (have[c] < need[c]) return false;
        }
        return true;
    }
}`
      },
      optimal: {
        approach:
          "Build `int[] need = new int[128]` from `t` and count `required` distinct characters needed. Slide `[left..right]` across `s` with `int[] window = new int[128]`. Increment `formed` when a needed character's window count hits `need[c]` exactly. While `formed == required`, update `(bestLen, bestStart)`, drop `s.charAt(left)` from `window`, decrement `formed` if its count falls strictly below `need[out]`, and increment `left`.",
        time: "O(m + n)",
        space: "O(1) (`int[128]` × 2)",
        code: `class Solution {
    public String minWindow(String s, String t) {
        if (t.length() > s.length()) return "";

        int[] need = new int[128];
        int required = 0;
        for (int i = 0; i < t.length(); i++) {
            char c = t.charAt(i);
            if (need[c] == 0) required++;
            need[c]++;
        }

        int[] window = new int[128];
        int formed = 0;
        int left = 0;
        int bestLen = Integer.MAX_VALUE;
        int bestStart = 0;

        for (int right = 0; right < s.length(); right++) {
            char in = s.charAt(right);
            window[in]++;
            if (need[in] > 0 && window[in] == need[in]) {
                formed++;
            }

            while (formed == required) {
                int len = right - left + 1;
                if (len < bestLen) {
                    bestLen = len;
                    bestStart = left;
                }

                char out = s.charAt(left);
                window[out]--;
                if (need[out] > 0 && window[out] < need[out]) {
                    formed--;
                }
                left++;
            }
        }

        return bestLen == Integer.MAX_VALUE
                ? ""
                : s.substring(bestStart, bestStart + bestLen);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Variable-size Sliding Window drops `O(m²)` substring checks to `O(m + n)`, and the `formed == required` counter checks full coverage in `O(1)` time without scanning 128 buckets.",
        alternatives: [
          "**`HashMap<Character, Integer>` instead of `int[128]`:** Required if inputs can contain Unicode characters outside ASCII. Remember to compare counts with `.intValue()` or `.equals()` — NEVER `==` on boxed `Integer` objects (breaks above 127!)."
        ],
        honestNote:
          "Using `int[128]` avoids Java's notorious `Integer` caching trap (`Integer(128) == Integer(128)` is `false`!). If you use `HashMap`, always write `window.get(in).intValue() == need.get(in).intValue()`."
      },
      dryRun: {
        setup: "Trace on `s = \"ADOBECODEBANC\"`, `t = \"ABC\"` (`required = 3`).",
        columns: ["right", "in", "formed", "Shrink action", "best window"],
        rows: [
          ["0..4", "A..E", "2", "—", "none"],
          ["5", "C", "3", "len=6 \"ADOBEC\"; pop 'A' → formed=2, l=1", "\"ADOBEC\" (6)"],
          ["6..9", "O..B", "2", "—", "\"ADOBEC\" (6)"],
          ["10", "A", "3", "pop O,D,E,B → \"CODEBA\" (6), then pop 'C' → formed=2, l=6", "\"ADOBEC\" (6)"],
          ["11", "N", "2", "—", "\"ADOBEC\" (6)"],
          ["12", "C", "3", "pop O,D,E → \"BANC\" (4), then pop 'B' → formed=2, l=10", "\"BANC\" (4)"]
        ],
        result: "Returns `\"BANC\"`."
      },
      edgeCases: [
        "`t.length() > s.length()` → returns `\"\"` immediately.",
        "Duplicates in `t` (e.g., `s = \"a\"`, `t = \"aa\"`) → `need['a'] = 2`, `formed` stays `0`; returns `\"\"`.",
        "Exact match `s = \"a\"`, `t = \"a\"` → returns `\"a\"`."
      ],
      commonMistake:
        "If using `HashMap<Character, Integer>`, comparing `window.get(c) == need.get(c)` with `==` instead of `.equals()` or `.intValue()` — works on small tests and **fails** on long strings where a letter appears 128+ times! Also never use `>=` when incrementing `formed`."
    },

    /* ========================= QUESTION 97 ========================= */
    {
      number: 97,
      title: "Subarrays with K Different Integers",
      difficulty: "Hard",
      statement:
        "Given an integer array `nums` and an integer `k`, return the number of **good subarrays** of `nums`. A **good subarray** is a contiguous subarray where the number of **distinct integers** is **exactly `k`**.",
      example:
        "Input:  nums = [1, 2, 1, 2, 3], k = 2\nOutput: 7\n\nExplanation: Subarrays with exactly 2 distinct integers: [1,2], [2,1], [1,2], [2,3], [1,2,1], [2,1,2], and [1,2,1,2] (7 total).",
      constraints: [
        "`1 <= nums.length <= 2 * 10^4`",
        "`1 <= nums[i], k <= nums.length`"
      ],
      howToThink: [
        "**Same brick wall as Q94 and Q95!** A direct single window asking for *exactly `k` distinct* gets stuck because shrinking past a duplicate keeps `distinct == k` — so you don't know where to stop.",
        "**Break it into two monotonic windows:**\n  `exactly(k) = atMost(k) - atMost(k - 1)`.",
        "**How `atMost(limit)` works:** Keep a `HashMap<Integer, Integer>` `freq` (or `int[n + 1]`). Expand `right`; while `freq.size() > limit`, decrement `nums[left]` and remove it when its count hits `0`, advancing `left`. Add `right - left + 1` subarrays ending at `right`!"
      ],
      bruteForce: {
        approach:
          "For every start index `i`, expand `j` forward while inserting `nums[j]` into a `HashSet<Integer>`. Increment `res` whenever `set.size() == k`, and break as soon as `set.size() > k`.",
        time: "O(n²)",
        space: "O(k)",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public int subarraysWithKDistinct(int[] nums, int k) {
        int res = 0;
        for (int i = 0; i < nums.length; i++) {
            Set<Integer> seen = new HashSet<>();
            for (int j = i; j < nums.length; j++) {
                seen.add(nums[j]);
                if (seen.size() == k) res++;
                else if (seen.size() > k) break;
            }
        }
        return res;
    }
}`
      },
      optimal: {
        approach:
          "Return `atMost(nums, k) - atMost(nums, k - 1)`. Inside `atMost(nums, limit)`, return `0` if `limit <= 0`. Maintain `Map<Integer, Integer> freq` for the active window `[left..right]`. Expand `right`, shrink `left` while `freq.size() > limit` (removing keys whose count hits `0`), and add `right - left + 1` to `count`.",
        time: "O(n) average",
        space: "O(k)",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int subarraysWithKDistinct(int[] nums, int k) {
        return atMost(nums, k) - atMost(nums, k - 1);
    }

    private int atMost(int[] nums, int limit) {
        if (limit <= 0) return 0;

        Map<Integer, Integer> freq = new HashMap<>();
        int left = 0;
        int count = 0;

        for (int right = 0; right < nums.length; right++) {
            int in = nums[right];
            freq.put(in, freq.getOrDefault(in, 0) + 1);

            while (freq.size() > limit) {
                int out = nums[left];
                int c = freq.get(out) - 1;
                if (c == 0) {
                    freq.remove(out);
                } else {
                    freq.put(out, c);
                }
                left++;
            }

            count += right - left + 1;
        }
        return count;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The `atMost(k) - atMost(k - 1)` decomposition turns a Hard \"exact distinct\" counting problem into two straightforward `O(n)` variable-size sliding windows.",
        alternatives: [
          "**`int[nums.length + 1]` frequency array + `distinct` counter:** Because `1 <= nums[i] <= nums.length`, replacing `HashMap` with a primitive array removes all boxing overhead and makes it noticeably faster in Java.",
          "**Single-pass 3-pointer sliding window (`leftFar`, `leftNear`, `right`):** Tracks the smallest and largest valid window starts simultaneously in one pass — harder to write cleanly under pressure, same `O(n)` time."
        ],
        honestNote:
          "Notice how knowing **Q94 → Q95 → Q97** makes a classic LeetCode Hard feel surprisingly effortless! Always mention the `int[n + 1]` array speedup if the interviewer asks about constant factors."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 2, 1, 2, 3]`, `k = 2`.",
        columns: ["Pass", "Per-step (right - left + 1) values", "Total"],
        rows: [
          ["atMost(2)", "r=0→1, r=1→2, r=2→3, r=3→4, r=4→2 (l=3, window [2,3])", "12"],
          ["atMost(1)", "r=0→1, r=1→1, r=2→1, r=3→1, r=4→1", "5"],
          ["Difference", "12 - 5", "7"]
        ],
        result: "Returns `7`."
      },
      edgeCases: [
        "`k == 1` → `atMost(1) - atMost(0)`; guard `if (limit <= 0) return 0;` handles `atMost(0)` cleanly.",
        "All elements equal `[1, 1, 1]`, `k = 2` → `atMost(2) = 6`, `atMost(1) = 6`, returns `0`.",
        "`k >` total distinct elements in `nums` → `atMost(k) == atMost(k - 1)`, returns `0`."
      ],
      commonMistake:
        "Forgetting to call `freq.remove(out)` when a number's count drops to `0` — `freq.size()` counts keys with value `0`, causing `left` to run off the end of the array!"
    },

    /* ========================= QUESTION 98 ========================= */
    {
      number: 98,
      title: "Substring with Concatenation of All Words",
      difficulty: "Hard",
      statement:
        "You are given a string `s` and an array of strings `words`. All the strings in `words` are of the **same length**. A **concatenated string** is a string that contains **every string in `words` exactly once**, concatenated in any order. Return a list of all the **starting indices** of concatenated substrings in `s`.",
      example:
        "Input:  s = \"barfoothefoobarman\", words = [\"foo\", \"bar\"]\nOutput: [0, 9]\n\nExplanation: Substring at index 0 is \"barfoo\" and at index 9 is \"foobar\" — both concatenate all words in words.",
      constraints: [
        "`1 <= s.length <= 10^4`",
        "`1 <= words.length <= 5000`",
        "`1 <= words[i].length <= 30`",
        "`s` and `words[i]` consist only of lowercase English letters."
      ],
      howToThink: [
        "**It's just *Find All Anagrams* (Q83) — except each \"character\" is a chunk of length `wordLen`!**",
        "**Why we run the sliding window `wordLen` times:** A valid substring could start at any index modulo `wordLen`: `0`, `1`, ..., `wordLen - 1`.",
        "**For each starting offset `offset` in `0..wordLen-1`:** Slide `[left..right]` in **jumps of `wordLen`**! Read `word = s.substring(right, right + wordLen)`:\n  - If `word` is **not** in `need`: this chunk ruins every window touching it — reset `window.clear()`, `count = 0`, and jump `left = right + wordLen`!\n  - If `word` **is** in `need`: add it to `window` and increment `count`. While `window.get(word) > need.get(word)`, pop the leftmost chunk `leftWord` from `window`, decrement `count`, and advance `left += wordLen`.\n  - Whenever `count == wordCount`, record `left` as an answer, then pop `leftWord` (`left += wordLen`, `count--`) so the window is ready for the next chunk!"
      ],
      bruteForce: {
        approach:
          "Build the target frequency map `need` of `words`. For every starting index `i` from `0` to `s.length() - totalLen`, slice the next `wordCount` chunks of length `wordLen` into a fresh `seen` map and break early if any word is missing or exceeds its needed count.",
        time: "O(n * wordCount * wordLen)",
        space: "O(wordCount * wordLen)",
        code: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Solution {
    public List<Integer> findSubstring(String s, String[] words) {
        List<Integer> res = new ArrayList<>();
        int wordLen = words[0].length();
        int wordCount = words.length;
        int totalLen = wordLen * wordCount;
        if (s.length() < totalLen) return res;

        Map<String, Integer> need = new HashMap<>();
        for (String w : words) {
            need.put(w, need.getOrDefault(w, 0) + 1);
        }

        for (int i = 0; i <= s.length() - totalLen; i++) {
            Map<String, Integer> seen = new HashMap<>();
            int matched = 0;
            while (matched < wordCount) {
                int start = i + matched * wordLen;
                String chunk = s.substring(start, start + wordLen);
                if (!need.containsKey(chunk)) break;

                int c = seen.getOrDefault(chunk, 0) + 1;
                if (c > need.get(chunk)) break;
                seen.put(chunk, c);
                matched++;
            }
            if (matched == wordCount) {
                res.add(i);
            }
        }
        return res;
    }
}`
      },
      optimal: {
        approach:
          "Precompute `need` (`Map<String, Integer>`) for `words`. Run a word-aligned variable-size sliding window for each alignment `offset = 0 .. wordLen - 1`, stepping `right` by `wordLen`. Reset the window on any unknown word; shrink from `left` by `wordLen` whenever a word exceeds `need.get(word)`. Whenever `count == wordCount`, record `left` and pop the leftmost word to continue sliding.",
        time: "O(n * wordLen) (each offset covers `n / wordLen` chunks, and each chunk is sliced into `substring` of length `wordLen` at most twice)",
        space: "O(wordCount * wordLen)",
        code: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Solution {
    public List<Integer> findSubstring(String s, String[] words) {
        List<Integer> res = new ArrayList<>();
        int wordLen = words[0].length();
        int wordCount = words.length;
        int totalLen = wordLen * wordCount;
        if (s.length() < totalLen) return res;

        Map<String, Integer> need = new HashMap<>();
        for (String w : words) {
            need.put(w, need.getOrDefault(w, 0) + 1);
        }

        for (int offset = 0; offset < wordLen; offset++) {
            Map<String, Integer> window = new HashMap<>();
            int left = offset;
            int count = 0;

            for (int right = offset; right + wordLen <= s.length(); right += wordLen) {
                String word = s.substring(right, right + wordLen);

                if (!need.containsKey(word)) {
                    window.clear();
                    count = 0;
                    left = right + wordLen;
                    continue;
                }

                window.put(word, window.getOrDefault(word, 0) + 1);
                count++;

                while (window.get(word) > need.get(word)) {
                    String leftWord = s.substring(left, left + wordLen);
                    window.put(leftWord, window.get(leftWord) - 1);
                    count--;
                    left += wordLen;
                }

                if (count == wordCount) {
                    res.add(left);
                    String leftWord = s.substring(left, left + wordLen);
                    window.put(leftWord, window.get(leftWord) - 1);
                    count--;
                    left += wordLen;
                }
            }
        }
        return res;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Running `wordLen` word-aligned sliding windows eliminates re-checking overlapping word chunks across adjacent start indices, dropping time from `O(n * wordCount * wordLen)` to `O(n * wordLen)` — critical when `words.length` is 5000!",
        alternatives: [
          "**Brute force checking every index `i` (`O(n * wordCount * wordLen)`):** Simple to write first, but risks timing out when `words` contains thousands of short repeated words (e.g., `\"a\"`, `\"a\"`, ...)."
        ],
        honestNote:
          "Notice that `window.get(word) > need.get(word)` auto-unboxes both `Integer`s to `int` primitives before comparing — so unlike `==` on boxed `Integer`s, `>` is always safe for any count!"
      },
      dryRun: {
        setup: "Trace `offset = 0` on `s = \"barfoothefoobarman\"`, `words = [\"foo\", \"bar\"]` (`wordLen = 3`, `wordCount = 2`).",
        columns: ["right", "word", "window", "count", "Action"],
        rows: [
          ["0", "\"bar\"", "{bar:1}", "1", "expand"],
          ["3", "\"foo\"", "{bar:1, foo:1}", "2", "match at left=0! add 0, pop \"bar\" (l=3, count=1)"],
          ["6", "\"the\"", "{}", "0", "unknown word → clear, l=9"],
          ["9", "\"foo\"", "{foo:1}", "1", "expand"],
          ["12", "\"bar\"", "{foo:1, bar:1}", "2", "match at left=9! add 9, pop \"foo\" (l=12, count=1)"],
          ["15", "\"man\"", "{}", "0", "unknown word → clear, l=18"]
        ],
        result: "Offsets 1 and 2 find no matches. Returns `[0, 9]`."
      },
      edgeCases: [
        "`s.length() < words.length * wordLen` → immediately returns `[]`.",
        "Duplicate words in `words` (e.g., `[\"foo\", \"foo\"]`) → handled accurately by `need` counts and `while (window.get(word) > need.get(word))`.",
        "Overlapping matches (e.g., `s = \"ababab\"`, `words = [\"ab\", \"ba\"]`) → `offset = 0` finds index `0` and `2`, while `offset = 1` finds index `1`! Returns `[0, 1, 2]`."
      ],
      commonMistake:
        "Forgetting to run the loop across **all `wordLen` offsets** (`0..wordLen-1`) and only starting from `0` — that misses every valid concatenation whose start index is not a multiple of `wordLen`!"
    }
  ]
};
