/* ==========================================================================
   Chapter 1: Arrays and Hashing (Questions 1–40)
   Sample Preview: Chapter Intro + Questions 1–5
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[1] = {
  intro: {
    whatItIs: [
      "Arrays store items side by side in memory so you can jump to any index in `O(1)` time. Hashing (`HashSet` and `HashMap`, or a tiny fixed-size `int[]` array for lowercase letters) lets you ask **\"have I seen this before?\"** or **\"where/how many times did I see it?\"** in `O(1)` average time.",
      "Together, they turn slow nested loops that re-scan the array over and over into a single clean pass where you trade a little extra memory for dramatic speedups."
    ],
    clues: [
      "The question asks about **duplicates**, **frequency counts**, **anagrams**, or **unique elements**.",
      "You need to quickly check whether a **complement** (like `target - num`) already appeared earlier.",
      "The order of elements does not strictly matter, or the problem asks to **group** items by a shared signature.",
      "Values live in a small fixed range (such as `'a'` to `'z'`), hinting that an `int[26]` array can replace a `HashMap`.",
      "The brute force is a simple double loop (`for i ... for j ...`) doing repeated linear lookups."
    ],
    templateSummary:
      "Most Arrays & Hashing problems follow this single-pass memory pattern: check what you need in the map/set first, then record the current element.",
    javaTemplate: `import java.util.*;

class ArraysAndHashingTemplate {
    // Pattern A: Lookup before storing (HashMap)
    public int[] solveWithMap(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>(); // value -> index or count
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) {
                return new int[] { seen.get(need), i };
            }
            seen.put(nums[i], i);
        }
        return new int[] {};
    }

    // Pattern B: Fixed-size frequency array for 'a'..'z'
    public boolean sameFrequency(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] freq = new int[26];
        for (int i = 0; i < s.length(); i++) {
            freq[s.charAt(i) - 'a']++;
            freq[t.charAt(i) - 'a']--;
        }
        for (int count : freq) {
            if (count != 0) return false;
        }
        return true;
    }
}`,
    templateNotes: [
      "Check **before** inserting when you must not pair an element with itself (like in *Two Sum*).",
      "For lowercase English letters only, `int[26]` avoids boxing `Character`/`Integer` and is faster with `O(1)` space.",
      "When you only need yes/no membership, prefer `HashSet` over `HashMap` to keep your intent clear."
    ]
  },

  questions: [
    /* ========================= QUESTION 1 ========================= */
    {
      number: 1,
      title: "Contains Duplicate",
      difficulty: "Easy",
      statement:
        "You are given an integer array `nums`. Return `true` if **any** value appears at least twice in the array, and return `false` if every element is distinct.",
      example: "Input:  nums = [1, 2, 3, 1]\nOutput: true\n\nExplanation: The value 1 appears at index 0 and index 3.",
      constraints: [
        "`1 <= nums.length <= 10^5`",
        "`-10^9 <= nums[i] <= 10^9`"
      ],
      howToThink: [
        "**Notice the question asks only for existence** — you do not need indices, counts, or which number repeated. Just `true` or `false`.",
        "**Ask the interviewer:** Can I mutate the input array (e.g., sort it)? Is extra memory allowed? Are values bounded (usually not, since they go up to `10^9`)?",
        "**Spot the slow part in brute force:** Comparing every pair `(i, j)` re-checks elements we already walked past.",
        "**Reach the idea:** Keep a `HashSet` of numbers seen so far. As soon as you try to add a number that is already inside, stop early and return `true`."
      ],
      bruteForce: {
        approach:
          "Use two nested loops to compare every element `nums[i]` with every later element `nums[j]` (`j > i`). If any pair matches, return `true`. If all pairs finish without a match, return `false`.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public boolean containsDuplicate(int[] nums) {
        for (int i = 0; i < nums.length; i++) {
            for (int j = i + 1; j < nums.length; j++) {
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
          "Walk through `nums` once and store each value in a `HashSet<Integer>`. Java's `seen.add(num)` returns `false` if `num` is already in the set — that gives us an instant duplicate check in one clean line.",
        time: "O(n) average",
        space: "O(n)",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int num : nums) {
            if (!seen.add(num)) {
                return true;
            }
        }
        return false;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The `HashSet` removes the inner linear scan that checked whether the current value appeared earlier, dropping lookups from `O(n)` to `O(1)` average time.",
        alternatives: [
          "**Brute force pairs (`O(n²)`):** Times out easily when `nums.length` reaches `10^5` (roughly 5 billion comparisons).",
          "**Fixed frequency array:** Does not work directly because values span `-10^9` to `10^9`, which would need gigabytes of memory.",
          "**Two Pointers / Sliding Window:** Only helps if the array is sorted or the duplicate must be within a fixed distance `k`. Neither is true here."
        ],
        honestNote:
          "**Sorting + adjacent check** runs in `O(n log n)` time and `O(1)` extra space (ignoring sort stack). If an interviewer forbids extra memory and allows modifying `nums`, sorting is completely valid and worth mentioning."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 2, 3, 1]` with `seen = {}`.",
        columns: ["Step", "num", "seen before", "Action / seen after"],
        rows: [
          ["1", "1", "{}", "`add(1)` → `true`. `seen = {1}`."],
          ["2", "2", "{1}", "`add(2)` → `true`. `seen = {1, 2}`."],
          ["3", "3", "{1, 2}", "`add(3)` → `true`. `seen = {1, 2, 3}`."],
          ["4", "1", "{1, 2, 3}", "`add(1)` → `false`! Duplicate found; return `true`."]
        ],
        result: "Returns `true` immediately on the 4th element."
      },
      edgeCases: [
        "Single-element array `[42]` → loop adds once and returns `false`.",
        "All elements identical `[5, 5, 5]` → returns `true` on index 1.",
        "Negative numbers and extremes like `[-1000000000, 1000000000]` → `HashSet` handles all `int` values safely without overflow."
      ],
      commonMistake:
        "Using `nums.length == new HashSet<>(...).size()` after dumping the entire array into a set — it still works, but it skips the early return when a duplicate appears at index 1."
    },

    /* ========================= QUESTION 2 ========================= */
    {
      number: 2,
      title: "Valid Anagram",
      difficulty: "Easy",
      statement:
        "Given two strings `s` and `t`, return `true` if `t` is an anagram of `s`, and `false` otherwise. Two strings are anagrams if they contain the exact same characters with the exact same frequencies, just possibly in a different order.",
      example: "Input:  s = \"anagram\", t = \"nagaram\"\nOutput: true\n\nExplanation: Both strings contain three 'a', one 'g', one 'm', one 'n', and one 'r'.",
      constraints: [
        "`1 <= s.length, t.length <= 5 * 10^4`",
        "`s` and `t` consist only of lowercase English letters `'a'`–`'z'`."
      ],
      howToThink: [
        "**Quick win first:** If `s.length() != t.length()`, they can never be anagrams — return `false` immediately.",
        "**Ask the interviewer:** Are characters limited to lowercase `'a'`–`'z'`, or can there be uppercase letters, spaces, or Unicode characters? That decides between `int[26]` and `HashMap<Character, Integer>`.",
        "**Notice what makes order disappear:** Sorting both strings puts identical anagrams into the same order, *or* counting each character's frequency ignores order altogether.",
        "**Reach the idea:** Use one `int[26]` balance sheet — add `+1` for each letter in `s` and `-1` for each letter in `t`. At the end, every bucket must be `0`."
      ],
      bruteForce: {
        approach:
          "First check lengths. Convert both strings to `char[]`, sort both arrays, and compare them with `Arrays.equals`. Two strings are anagrams if and only if their sorted character sequences match.",
        time: "O(n log n)",
        space: "O(n) for char arrays",
        code: `import java.util.Arrays;

class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) {
            return false;
        }
        char[] a = s.toCharArray();
        char[] b = t.toCharArray();
        Arrays.sort(a);
        Arrays.sort(b);
        return Arrays.equals(a, b);
    }
}`
      },
      optimal: {
        approach:
          "Use an `int[26]` array to track the net count of each letter. Walk both strings in a single loop: increment `counts[s.charAt(i) - 'a']` and decrement `counts[t.charAt(i) - 'a']`. Finally, verify every entry in `counts` is `0`.",
        time: "O(n)",
        space: "O(1) (fixed 26-int array)",
        code: `class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) {
            return false;
        }
        int[] counts = new int[26];
        for (int i = 0; i < s.length(); i++) {
            counts[s.charAt(i) - 'a']++;
            counts[t.charAt(i) - 'a']--;
        }
        for (int c : counts) {
            if (c != 0) {
                return false;
            }
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Frequency hashing removes the need to sort both strings (`O(n log n)`) just to cancel out character order. Because the alphabet is fixed at 26 letters, we also avoid object overhead.",
        alternatives: [
          "**Sorting (`O(n log n)`):** Simple and fine for short strings, but slower than linear counting when inputs are large.",
          "**Nested search & mark:** Matching each character of `s` against unused characters in `t` takes `O(n²)` time.",
          "**HashSet only:** Fails on repeated letters — `\"aab\"` and `\"abb\"` share the same set `{'a', 'b'}` yet are not anagrams."
        ],
        honestNote:
          "If the interviewer asks the classic follow-up **\"What if the inputs contain Unicode characters?\"**, replace `int[26]` with a `HashMap<Character, Integer>` (or `int` code points). Time stays `O(n)`, space becomes `O(k)` where `k` is distinct characters."
      },
      dryRun: {
        setup: "Trace on `s = \"anagram\"`, `t = \"nagaram\"` (lengths both 7). Only non-zero buckets are shown.",
        columns: ["i", "s[i] (+1)", "t[i] (-1)", "Non-zero counts"],
        rows: [
          ["0", "'a'", "'n'", "`a:1, n:-1`"],
          ["1", "'n'", "'a'", "all zero"],
          ["2", "'a'", "'g'", "`a:1, g:-1`"],
          ["3", "'g'", "'a'", "all zero"],
          ["4", "'r'", "'r'", "all zero"],
          ["5", "'a'", "'a'", "all zero"],
          ["6", "'m'", "'m'", "all zero"]
        ],
        result: "Every bucket in `counts` is `0`, so return `true`."
      },
      edgeCases: [
        "Different lengths (`\"a\"`, `\"ab\"`) → caught immediately by the length check.",
        "Same character set, different counts (`\"aacc\"`, `\"ccac\"`) → `counts['a'] = -1`, `counts['c'] = 1`, returns `false`.",
        "Identical strings (`\"abc\"`, `\"abc\"`) → valid anagram, returns `true`."
      ],
      commonMistake:
        "Forgetting to check `s.length() != t.length()` before looping with `s.charAt(i)` and `t.charAt(i)` — if `t` is shorter, you hit `StringIndexOutOfBoundsException`."
    },

    /* ========================= QUESTION 3 ========================= */
    {
      number: 3,
      title: "Two Sum",
      difficulty: "Easy",
      statement:
        "Given an integer array `nums` and an integer `target`, return the **indices** of the two distinct elements whose values add up to `target`. You may assume every input has **exactly one** valid answer, and you cannot use the same element twice. Order of the two indices does not matter.",
      example: "Input:  nums = [2, 7, 11, 15], target = 9\nOutput: [0, 1]\n\nExplanation: nums[0] + nums[1] = 2 + 7 = 9.",
      constraints: [
        "`2 <= nums.length <= 10^4`",
        "`-10^9 <= nums[i] <= 10^9`",
        "`-10^9 <= target <= 10^9`",
        "Exactly one valid pair exists."
      ],
      howToThink: [
        "**Reframe the equation:** Finding `nums[i] + nums[j] == target` is the same as standing at `nums[j]` and asking: *\"Did I already see `target - nums[j]`?\"*",
        "**Ask the interviewer:** Can the array contain duplicates or negative numbers? (Yes to both!) Are we guaranteed one valid pair? What should we return if none exists?",
        "**Notice what you must store:** Because the answer asks for **indices** (not just `true/false` or values), a `HashSet` is not enough — you need a `HashMap` mapping `value -> index`.",
        "**Order matters:** Check if `need` is already in the map *before* putting `nums[i]` in, so you never accidentally pair an element with itself."
      ],
      bruteForce: {
        approach:
          "Test every distinct pair `(i, j)` with `j > i`. The moment `nums[i] + nums[j] == target`, return `{i, j}`.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++) {
            for (int j = i + 1; j < nums.length; j++) {
                if (nums[i] + nums[j] == target) {
                    return new int[] { i, j };
                }
            }
        }
        return new int[] {};
    }
}`
      },
      optimal: {
        approach:
          "Traverse `nums` once while keeping a `HashMap<Integer, Integer>` of `value -> index` for elements seen so far. For each `nums[i]`, compute `need = target - nums[i]`. If `map.containsKey(need)`, return `{map.get(need), i}`. Otherwise store `map.put(nums[i], i)`.",
        time: "O(n) average",
        space: "O(n)",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) {
                return new int[] { seen.get(need), i };
            }
            seen.put(nums[i], i);
        }
        return new int[] {};
    }
}`
      },
      whyThisPattern: {
        removes:
          "Instead of scanning backwards/forwards for the matching partner `target - nums[i]` on every iteration (`O(n)` per element), the `HashMap` answers that lookup in `O(1)` average time.",
        alternatives: [
          "**Brute force (`O(n²)`):** Too slow for large inputs because it checks every pair redundantly.",
          "**Sorting + Two Pointers:** Works in `O(n log n)` only if you copy `(value, originalIndex)` pairs first, because sorting destroys the original indices. That makes it both slower *and* still `O(n)` extra space.",
          "**HashSet:** Tells you a valid pair exists, but loses the index of the first number."
        ]
      },
      dryRun: {
        setup: "Trace on `nums = [2, 7, 11, 15]`, `target = 9` with `seen = {}`.",
        columns: ["i", "nums[i]", "need", "seen before", "Action"],
        rows: [
          ["0", "2", "7", "{}", "`7` not found. Put `(2 -> 0)`. `seen = {2: 0}`."],
          ["1", "7", "2", "{2: 0}", "`2` found at index `0`! Return `[0, 1]`."]
        ],
        result: "Returns `[0, 1]` in just 2 steps."
      },
      edgeCases: [
        "Duplicate values that form the sum: `nums = [3, 3], target = 6` → at `i = 0`, put `(3 -> 0)`; at `i = 1`, `need = 3` is found at `0`, returning `[0, 1]`.",
        "Negative numbers and zero: `nums = [-3, 4, 3, 90], target = 0` → returns `[0, 2]`.",
        "Same element half of target: `nums = [3, 2, 4], target = 6` → checking *before* inserting prevents falsely returning `[0, 0]`."
      ],
      commonMistake:
        "Populating the `HashMap` first and then forgetting `map.get(need) != i` in the second pass — which mistakenly pairs `nums[0] = 3` with itself when `target = 6`. Doing a single pass and checking before inserting eliminates this bug completely."
    },

    /* ========================= QUESTION 4 ========================= */
    {
      number: 4,
      title: "Concatenation of Array",
      difficulty: "Easy",
      statement:
        "Given an integer array `nums` of length `n`, create and return a new array `ans` of length `2n` where `ans[i] == nums[i]` and `ans[i + n] == nums[i]` for every `0 <= i < n`. In simple words, return two copies of `nums` placed back-to-back.",
      example: "Input:  nums = [1, 2, 1]\nOutput: [1, 2, 1, 1, 2, 1]\n\nExplanation: The first 3 elements are nums, followed by nums again.",
      constraints: [
        "`n == nums.length`",
        "`1 <= n <= 1000`",
        "`1 <= nums[i] <= 1000`"
      ],
      howToThink: [
        "**Notice what the output forces:** You literally must allocate and fill an array of size `2n`. That already sets a hard lower bound of `O(n)` time and `O(n)` space.",
        "**Ask the interviewer:** Just confirm we return a new array of length `2n` (arrays in Java are fixed-size, so we cannot resize `nums` in place).",
        "**Spot the clean index mapping:** Element `nums[i]` belongs in two spots at once: `ans[i]` and `ans[i + n]`.",
        "**Keep it honest:** Don't overcomplicate a straightforward array-copy problem with hash maps or tricks."
      ],
      bruteForce: {
        approach:
          "Allocate `int[] ans = new int[2 * n]`. Loop `i` from `0` to `n - 1` and assign both `ans[i] = nums[i]` and `ans[i + n] = nums[i]` in a single pass. Return `ans`.",
        alreadyOptimal: true,
        alreadyOptimalNote:
          "Every element of the `2n`-length output must be written at least once, so `O(n)` time and `O(n)` output space are mathematically optimal. There is no second faster algorithm to invent.",
        time: "O(n)",
        space: "O(n) for the required output array (`O(1)` extra working space)",
        code: `class Solution {
    public int[] getConcatenation(int[] nums) {
        int n = nums.length;
        int[] ans = new int[2 * n];
        for (int i = 0; i < n; i++) {
            ans[i] = nums[i];
            ans[i + n] = nums[i];
        }
        return ans;
    }
}`
      },
      optimal: {
        sameAsBrute: true,
        note:
          "The single-pass direct copy in the **Brute Force** tab is already optimal: `O(n)` time and `O(n)` space (just the output array itself). In Java, `System.arraycopy` copies both halves natively in C code for slightly faster constant factors, though Big-O is identical: `System.arraycopy(nums, 0, ans, 0, n); System.arraycopy(nums, 0, ans, n, n);`."
      },
      whyThisPattern: {
        removes:
          "Direct index arithmetic (`i` and `i + n`) eliminates any second outer loop or dynamic resizing overhead (like appending to an `ArrayList` and converting back to `int[]`).",
        alternatives: [
          "**Using `ArrayList` then converting:** Adds boxing (`int -> Integer`), dynamic resizing copies, and an extra pass — all for the same `O(n)` Big-O.",
          "**Hashing / Sorting / Two Pointers:** Unnecessary because there is no search, grouping, or condition to check — just deterministic positional copying."
        ],
        honestNote:
          "If an interviewer asks you to concatenate `k` copies instead of `2`, generalize cleanly with a loop or `ans[i] = nums[i % n]` across `0 <= i < k * n`."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 2, 1]`, so `n = 3` and `ans = [0, 0, 0, 0, 0, 0]`.",
        columns: ["i", "nums[i]", "Writes", "ans after step"],
        rows: [
          ["0", "1", "`ans[0]=1, ans[3]=1`", "`[1, 0, 0, 1, 0, 0]`"],
          ["1", "2", "`ans[1]=2, ans[4]=2`", "`[1, 2, 0, 1, 2, 0]`"],
          ["2", "1", "`ans[2]=1, ans[5]=1`", "`[1, 2, 1, 1, 2, 1]`"]
        ],
        result: "Returns `[1, 2, 1, 1, 2, 1]`."
      },
      edgeCases: [
        "Single-element array `[7]` → returns `[7, 7]`.",
        "Empty array `[]` (if interviewer relaxes constraints) → `n = 0`, allocates `new int[0]`, loop doesn't run, returns `[]` cleanly."
      ],
      commonMistake:
        "Using `ans[i + n]` with a loop bound of `ans.length` instead of `nums.length`, causing an `ArrayIndexOutOfBoundsException`."
    },

    /* ========================= QUESTION 5 ========================= */
    {
      number: 5,
      title: "Replace Elements with Greatest Element on Right Side",
      difficulty: "Easy",
      statement:
        "Given an integer array `arr`, replace every element with the **greatest element among the elements to its right**, and replace the last element with `-1`. Modify the array in place and return it.",
      example: "Input:  arr = [17, 18, 5, 4, 6, 1]\nOutput: [18, 6, 6, 6, 1, -1]\n\nExplanation:\n- index 0 -> max(18, 5, 4, 6, 1) = 18\n- index 1 -> max(5, 4, 6, 1) = 6\n- index 2 -> max(4, 6, 1) = 6\n- index 3 -> max(6, 1) = 6\n- index 4 -> max(1) = 1\n- index 5 -> -1 (no elements to the right)",
      constraints: [
        "`1 <= arr.length <= 10^4`",
        "`1 <= arr[i] <= 10^5`"
      ],
      howToThink: [
        "**Look at the repeated work:** Computing `max(arr[i+1..n-1])` from left to right recalculates almost the exact same maximum over and over.",
        "**Flip the direction:** If you walk from **right to left**, you have already visited every element to the right of index `i`! All you need is one integer `maxRight`.",
        "**Ask the interviewer:** Can `arr` contain negative numbers? (Constraints say `>= 1`, but initializing `maxRight = -1` matches the last element's replacement — if negatives were possible, save `arr[n - 1]` carefully before overwriting!)",
        "**Careful with overwrite order:** Save `arr[i]` in a temp variable `current`, overwrite `arr[i] = maxRight`, then update `maxRight = Math.max(maxRight, current)`."
      ],
      bruteForce: {
        approach:
          "For each index `i`, scan every index `j` from `i + 1` to `n - 1` to find the largest value to the right (defaulting to `-1` for the last element). Store that value into a new result array (or directly into `arr[i]`, since future iterations only look strictly to the right).",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int[] replaceElements(int[] arr) {
        int n = arr.length;
        for (int i = 0; i < n; i++) {
            int maxRight = -1;
            for (int j = i + 1; j < n; j++) {
                if (arr[j] > maxRight) {
                    maxRight = arr[j];
                }
            }
            arr[i] = maxRight;
        }
        return arr;
    }
}`
      },
      optimal: {
        approach:
          "Traverse `arr` once from right to left (`n - 1` down to `0`). Maintain `maxRight`, initialized to `-1`. At each index, save the original value in `current`, replace `arr[i]` with `maxRight`, and update `maxRight = Math.max(maxRight, current)`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int[] replaceElements(int[] arr) {
        int maxRight = -1;
        for (int i = arr.length - 1; i >= 0; i--) {
            int current = arr[i];
            arr[i] = maxRight;
            if (current > maxRight) {
                maxRight = current;
            }
        }
        return arr;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Scanning right-to-left carries the running suffix maximum in a single variable (`maxRight`), eliminating the inner loop that re-scanned the entire tail for every index.",
        alternatives: [
          "**Brute force left-to-right (`O(n²)`):** Repeats nearly identical `max()` scans up to `10^4` times (~50 million operations).",
          "**HashMap / Sorting:** Sorting loses element positions, and a HashMap doesn't help because we need a positional *range maximum* to the right, not a value lookup."
        ],
        honestNote:
          "This running-right-max idea is also a baby cousin of **Suffix/Prefix Arrays** (Chapter 4). Here you don't even need a separate suffix array because you overwrite `arr` in place as you go."
      },
      dryRun: {
        setup: "Trace right-to-left on `arr = [17, 18, 5, 4, 6, 1]` with `maxRight = -1`.",
        columns: ["i", "current (old arr[i])", "new arr[i]", "maxRight after"],
        rows: [
          ["5", "1", "-1", "`max(-1, 1) = 1`"],
          ["4", "6", "1", "`max(1, 6) = 6`"],
          ["3", "4", "6", "`max(6, 4) = 6`"],
          ["2", "5", "6", "`max(6, 5) = 6`"],
          ["1", "18", "6", "`max(6, 18) = 18`"],
          ["0", "17", "18", "`max(18, 17) = 18`"]
        ],
        result: "Mutated `arr` is `[18, 6, 6, 6, 1, -1]`."
      },
      edgeCases: [
        "Single-element array `[400]` → loop runs once at `i = 0`, replaces with `-1`, returns `[-1]`.",
        "Strictly decreasing array `[9, 7, 5, 2]` → returns `[7, 5, 2, -1]`.",
        "If negatives were allowed (say `[-5, -2]`): initializing `maxRight = -1` would wrongly output `[-1, -1]` instead of `[-2, -1]`. Fix that by handling `i = n - 1` first (`maxRight = arr[n - 1]; arr[n - 1] = -1;`) and looping from `n - 2` down to `0`."
      ],
      commonMistake:
        "Forgetting to save `int current = arr[i]` before doing `arr[i] = maxRight` — you lose the original value and never update `maxRight` correctly."
    },

    /* ========================= QUESTION 6 ========================= */
    {
      number: 6,
      title: "Majority Element",
      difficulty: "Easy",
      statement:
        "Given an integer array `nums` of size `n`, return the **majority element** — the value that appears **more than** `n / 2` times (strictly greater than floor(`n / 2`)). You may assume a majority element always exists in the array.",
      example: "Input:  nums = [2, 2, 1, 1, 1, 2, 2]\nOutput: 2\n\nExplanation: n = 7, so n / 2 = 3. The number 2 appears 4 times (> 3).",
      constraints: [
        "`n == nums.length`",
        "`1 <= n <= 5 * 10^4`",
        "`-10^9 <= nums[i] <= 10^9`",
        "A majority element is guaranteed to exist."
      ],
      howToThink: [
        "**Notice the guarantee:** One value owns **strictly more than half** of the array — more than all other values combined.",
        "**First natural idea:** Count frequencies with a `HashMap` and return the first number whose count exceeds `n / 2`.",
        "**Ask the interviewer:** Can I get `O(1)` extra space? That nudges you toward the famous cancellation trick: **Boyer-Moore Voting Algorithm**.",
        "**Reach the cancellation intuition:** Imagine every non-majority number pairs up with one copy of the majority number and both walk out of the room. Because the majority has more than half the room, it is mathematically guaranteed to be the last value standing."
      ],
      bruteForce: {
        approach:
          "Use a `HashMap<Integer, Integer>` to count how many times each value appears. As soon as any value's count becomes greater than `nums.length / 2`, return it.",
        time: "O(n) average",
        space: "O(n)",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int majorityElement(int[] nums) {
        Map<Integer, Integer> counts = new HashMap<>();
        int threshold = nums.length / 2;
        for (int num : nums) {
            int freq = counts.getOrDefault(num, 0) + 1;
            if (freq > threshold) {
                return num;
            }
            counts.put(num, freq);
        }
        return -1; // unreachable when a majority element is guaranteed
    }
}`
      },
      optimal: {
        approach:
          "Use **Boyer-Moore Voting** with two integers: `candidate` and `count`. Walk through `nums`: when `count == 0`, pick the current number as the new `candidate`. If the current number equals `candidate`, increment `count`; otherwise decrement `count`. At the end, `candidate` is the majority element.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int majorityElement(int[] nums) {
        int candidate = 0;
        int count = 0;

        for (int num : nums) {
            if (count == 0) {
                candidate = num;
            }
            count += (num == candidate) ? 1 : -1;
        }
        return candidate;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Pairwise cancellation removes the `HashMap` completely — instead of counting every distinct number, we only track one surviving candidate and its net lead, cutting space from `O(n)` to `O(1)`.",
        alternatives: [
          "**Double loop counting (`O(n²)`):** Too slow for `n = 5 * 10^4`.",
          "**Sorting and returning `nums[n / 2]`:** Clean (`O(n log n)` time, `O(1)` extra space), but slower than a single linear pass and mutates the input.",
          "**Fixed frequency array:** Fails because values span `-10^9` to `10^9`."
        ],
        honestNote:
          "The **`HashMap` approach** is already `O(n)` time and much easier to verify if a majority might **not** exist. In fact, if the interviewer removes the guarantee, Boyer-Moore needs a second verification pass to count `candidate` and check `> n / 2`."
      },
      dryRun: {
        setup: "Trace on `nums = [2, 2, 1, 1, 1, 2, 2]` with `candidate = 0`, `count = 0`.",
        columns: ["i", "num", "candidate after", "count after"],
        rows: [
          ["0", "2", "2", "1 (`count` was 0, adopt 2)"],
          ["1", "2", "2", "2 (match)"],
          ["2", "1", "2", "1 (cancel one 2)"],
          ["3", "1", "2", "0 (cancel last 2)"],
          ["4", "1", "1", "1 (`count` was 0, adopt 1)"],
          ["5", "2", "1", "0 (cancel 1)"],
          ["6", "2", "2", "1 (`count` was 0, adopt 2)"]
        ],
        result: "Returns `candidate = 2`."
      },
      edgeCases: [
        "Single element `[9]` → adopts `9`, `count = 1`, returns `9`.",
        "All elements negative `[-1, -1, 2]` → works identically; never assume `candidate` starts valid before `count == 0`.",
        "No majority element (if constraints change) → e.g. `[1, 2, 3]` returns `3` falsely unless you do a second pass to verify `freq > n / 2`."
      ],
      commonMistake:
        "Using `if (count == 0)` followed by `else if (num == candidate)` without setting `count = 1` in the `if` branch — writing `count += (num == candidate) ? 1 : -1;` cleanly handles both adopting and incrementing in one step."
    },

    /* ========================= QUESTION 7 ========================= */
    {
      number: 7,
      title: "Best Time to Buy and Sell Stock",
      difficulty: "Easy",
      statement:
        "You are given an array `prices` where `prices[i]` is the stock price on day `i`. You want to maximize your profit by choosing **one day to buy** and a **later day to sell**. Return the maximum profit you can achieve, or `0` if no profit is possible.",
      example: "Input:  prices = [7, 1, 5, 3, 6, 4]\nOutput: 5\n\nExplanation: Buy on day 1 (price = 1) and sell on day 4 (price = 6). Profit = 6 - 1 = 5.",
      constraints: [
        "`1 <= prices.length <= 10^5`",
        "`0 <= prices[i] <= 10^4`"
      ],
      howToThink: [
        "**Notice the time rule:** You can only sell **after** you buy (`sellDay > buyDay`). You cannot pick the global max minus the global min if the max came first.",
        "**Flip your perspective:** Imagine today is your **sell day**. To make the biggest profit selling today, what is the single best day you could have bought? The **lowest price seen so far**!",
        "**Ask the interviewer:** Can I do at most one transaction? (Yes — multiple transactions is a later Greedy problem.) Should I return `0` if prices only fall? (Yes.)",
        "**Reach the idea:** Track `minPrice` seen so far and `maxProfit` achieved so far in one left-to-right pass."
      ],
      bruteForce: {
        approach:
          "Try every valid pair of days `(buy, sell)` where `sell > buy`. Compute `prices[sell] - prices[buy]` and keep the maximum value (starting from `0` so losing trades are ignored).",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int maxProfit(int[] prices) {
        int maxProfit = 0;
        for (int buy = 0; buy < prices.length; buy++) {
            for (int sell = buy + 1; sell < prices.length; sell++) {
                int profit = prices[sell] - prices[buy];
                if (profit > maxProfit) {
                    maxProfit = profit;
                }
            }
        }
        return maxProfit;
    }
}`
      },
      optimal: {
        approach:
          "Walk through `prices` once while tracking `minPrice` (initialized to `Integer.MAX_VALUE`) and `maxProfit` (initialized to `0`). At each price, either update `minPrice` if today is cheaper, or compute today's selling profit `price - minPrice` and update `maxProfit`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int maxProfit(int[] prices) {
        int minPrice = Integer.MAX_VALUE;
        int maxProfit = 0;

        for (int price : prices) {
            if (price < minPrice) {
                minPrice = price;
            } else {
                int profit = price - minPrice;
                if (profit > maxProfit) {
                    maxProfit = profit;
                }
            }
        }
        return maxProfit;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Carrying the running minimum `minPrice` eliminates the inner loop that searched every earlier day for the cheapest buy price.",
        alternatives: [
          "**Brute force pairs (`O(n²)`):** Times out at `prices.length = 10^5`.",
          "**Sorting:** Destroys the chronological day order, so you might illegally sell before you buy.",
          "**HashMap:** Not useful here because we need the *minimum* value strictly to the left, not an exact value lookup."
        ],
        honestNote:
          "You can also view this as a **Sliding Window** (buy pointer `l`, sell pointer `r`) where `l` jumps to `r` whenever `prices[r] < prices[l]`, or as a simple 1-state **Greedy / DP** problem. The code and `O(n)` / `O(1)` complexity are identical."
      },
      dryRun: {
        setup: "Trace on `prices = [7, 1, 5, 3, 6, 4]` with `minPrice = ∞`, `maxProfit = 0`.",
        columns: ["Day", "price", "minPrice", "maxProfit"],
        rows: [
          ["0", "7", "7", "0 (new minPrice)"],
          ["1", "1", "1", "0 (new minPrice)"],
          ["2", "5", "1", "4 (`5 - 1 = 4`)"],
          ["3", "3", "1", "4 (`3 - 1 = 2`)"],
          ["4", "6", "1", "5 (`6 - 1 = 5`, new best!)"],
          ["5", "4", "1", "5 (`4 - 1 = 3`)"]
        ],
        result: "Returns `5`."
      },
      edgeCases: [
        "Strictly decreasing prices `[7, 6, 4, 3, 1]` → never enters the profit branch, returns `0`.",
        "Single day `[5]` → cannot buy and sell on different days, returns `0`.",
        "Lowest price appears near the very end `[2, 10, 1, 3]` → `minPrice` updates to `1` on day 2, yet `maxProfit` safely retains `8` from buying at `2` and selling at `10`."
      ],
      commonMistake:
        "Finding the global min first and then searching only after it — fails on `[2, 10, 1, 3]` where the best trade (`10 - 2 = 8`) finishes *before* the global minimum (`1`) occurs."
    },

    /* ========================= QUESTION 8 ========================= */
    {
      number: 8,
      title: "Pascal's Triangle",
      difficulty: "Easy",
      statement:
        "Given an integer `numRows`, return the first `numRows` rows of **Pascal's Triangle**. In Pascal's Triangle, every row starts and ends with `1`, and every middle number is the sum of the two numbers directly above it in the previous row.",
      example: "Input:  numRows = 5\nOutput: [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]]",
      constraints: [
        "`1 <= numRows <= 30`"
      ],
      howToThink: [
        "**Notice the output size:** Row `i` (0-indexed) has `i + 1` elements. You must construct and return `1 + 2 + ... + numRows = numRows * (numRows + 1) / 2` numbers in total, which is `O(numRows²)`.",
        "**Look at the formula:** For row `r` (`0 <= r < numRows`) and column `c` (`0 <= c <= r`): if `c == 0` or `c == r`, the value is `1`; otherwise it is `prevRow.get(c - 1) + prevRow.get(c)`.",
        "**Ask the interviewer:** Notice `numRows <= 30`, so values stay well inside a 32-bit `int` (max middle value at row 29 is ~77 million). If `numRows` were larger, we'd need `long` or `BigInteger`."
      ],
      bruteForce: {
        approach:
          "Build the triangle row by row from `r = 0` to `numRows - 1`. Create a new list `row` of length `r + 1`. Put `1` at the first and last indices (`c == 0 || c == r`). For every interior index `c`, add `triangle.get(r - 1).get(c - 1) + triangle.get(r - 1).get(c)`. Append `row` to `triangle`.",
        alreadyOptimal: true,
        alreadyOptimalNote:
          "Because we must generate and return all `O(numRows²)` entries of the triangle, building each entry once in `O(1)` time from the previous row is already mathematically optimal.",
        time: "O(numRows²)",
        space: "O(numRows²) for the required output (`O(1)` extra working space)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<List<Integer>> generate(int numRows) {
        List<List<Integer>> triangle = new ArrayList<>();

        for (int r = 0; r < numRows; r++) {
            List<Integer> row = new ArrayList<>(r + 1);
            for (int c = 0; c <= r; c++) {
                if (c == 0 || c == r) {
                    row.add(1);
                } else {
                    List<Integer> prev = triangle.get(r - 1);
                    row.add(prev.get(c - 1) + prev.get(c));
                }
            }
            triangle.add(row);
        }
        return triangle;
    }
}`
      },
      optimal: {
        sameAsBrute: true,
        note:
          "Row-by-row construction in the **Brute Force** tab is already optimal: `O(numRows²)` time and `O(numRows²)` output space, since each of the `numRows * (numRows + 1) / 2` cells must be computed and returned."
      },
      whyThisPattern: {
        removes:
          "Reusing the already-built previous row avoids computing factorials / binomial coefficients `C(r, c) = r! / (c!(r-c)!)` from scratch, which would overflow `int`/`long` quickly even for modest `numRows`.",
        alternatives: [
          "**Factorial formula `r! / (c!(r-c)!)`:** `13!` already overflows a 32-bit `int` and `21!` overflows a 64-bit `long` — whereas simple addition stays safe well past row 30.",
          "**Hashing / Sorting:** Not applicable since every position is deterministically derived from the row directly above."
        ]
      },
      dryRun: {
        setup: "Trace `generate(5)` row by row.",
        columns: ["r", "prev row", "Construction", "row added"],
        rows: [
          ["0", "—", "`c=0 → 1`", "`[1]`"],
          ["1", "`[1]`", "`c=0 → 1, c=1 → 1`", "`[1, 1]`"],
          ["2", "`[1, 1]`", "`1, (1+1), 1`", "`[1, 2, 1]`"],
          ["3", "`[1, 2, 1]`", "`1, (1+2), (2+1), 1`", "`[1, 3, 3, 1]`"],
          ["4", "`[1, 3, 3, 1]`", "`1, (1+3), (3+3), (3+1), 1`", "`[1, 4, 6, 4, 1]`"]
        ],
        result: "Returns `[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]]`."
      },
      edgeCases: [
        "`numRows = 1` → returns `[[1]]` without ever reading `triangle.get(r - 1)`.",
        "`numRows = 2` → returns `[[1], [1, 1]]` without ever entering the `else` branch.",
        "Large `numRows` (if constraints were relaxed beyond 33) → interior values exceed `Integer.MAX_VALUE`."
      ],
      commonMistake:
        "Looping `c < r` instead of `c <= r`, which leaves every row short by the trailing `1`."
    },

    /* ========================= QUESTION 9 ========================= */
    {
      number: 9,
      title: "Pascal's Triangle II",
      difficulty: "Easy",
      statement:
        "Given an integer `rowIndex` (0-indexed), return **only** the `rowIndex`-th row of Pascal's Triangle. Try to use only `O(rowIndex)` extra space.",
      example: "Input:  rowIndex = 3\nOutput: [1, 3, 3, 1]\n\nExplanation: Row 0 is [1], row 1 is [1, 1], row 2 is [1, 2, 1], row 3 is [1, 3, 3, 1].",
      constraints: [
        "`0 <= rowIndex <= 33`"
      ],
      howToThink: [
        "**Notice what you no longer need:** Unlike Question #8, we do **not** return earlier rows — only the single final row.",
        "**Optimize space first:** You only ever need the previous row to build the next row. Even better: can you update **one** array in place?",
        "**Spot the overwrite trap:** Updating left-to-right overwrites `row[c - 1]` *before* you use its old value to compute `row[c]`. Updating **right-to-left** (`c = r - 1` down to `1`) reads only untouched values from the previous row!",
        "**Bonus math check:** Every entry in row `n` is also a binomial coefficient `C(n, k)` which can be computed in `O(n)` time — let's check both cleanly!"
      ],
      bruteForce: {
        approach:
          "Build the entire triangle up to `rowIndex` (same as Question #8) and return `triangle.get(rowIndex)`. Simple, zero tricks, easy to verify.",
        time: "O(rowIndex²)",
        space: "O(rowIndex²)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> getRow(int rowIndex) {
        List<List<Integer>> triangle = new ArrayList<>();
        for (int r = 0; r <= rowIndex; r++) {
            List<Integer> row = new ArrayList<>(r + 1);
            for (int c = 0; c <= r; c++) {
                if (c == 0 || c == r) {
                    row.add(1);
                } else {
                    List<Integer> prev = triangle.get(r - 1);
                    row.add(prev.get(c - 1) + prev.get(c));
                }
            }
            triangle.add(row);
        }
        return triangle.get(rowIndex);
    }
}`
      },
      optimal: {
        approach:
          "Compute row `n = rowIndex` directly in a single pass using the binomial identity `C(n, k) = C(n, k - 1) * (n - k + 1) / k`. Start with `val = 1` (use `long` so multiplication never overflows before dividing!) and append each term. This achieves both `O(rowIndex)` time and `O(rowIndex)` output space.",
        time: "O(rowIndex)",
        space: "O(rowIndex) for the returned row (`O(1)` extra working space)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> getRow(int rowIndex) {
        List<Integer> row = new ArrayList<>(rowIndex + 1);
        long val = 1;
        row.add(1);

        for (int k = 1; k <= rowIndex; k++) {
            val = val * (rowIndex - k + 1) / k;
            row.add((int) val);
        }
        return row;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The multiplicative recurrence avoids building all `rowIndex` preceding rows, cutting time from `O(rowIndex²)` to `O(rowIndex)` and removing all wasted intermediate rows from memory.",
        alternatives: [
          "**Building the whole triangle (`O(k²)` time and space):** Wastes memory keeping rows we throw away.",
          "**Single-row right-to-left update (`O(k²)` time, `O(k)` space):** Very popular and completely avoids multiplication/overflow worries — great if an interviewer wants pure array manipulation without combinatorics."
        ],
        honestNote:
          "In interviews, the **in-place single-row update** (`for c = r - 1 down to 1: row[c] += row[c - 1]`) is often easier to recall under pressure than the binomial formula. Mention it first, then offer the `O(rowIndex)` math optimization if asked to go faster."
      },
      dryRun: {
        setup: "Trace `getRow(3)` with `rowIndex = 3`, `val = 1`, `row = [1]`.",
        columns: ["k", "Formula", "val", "row after"],
        rows: [
          ["init", "`C(3, 0)`", "1", "`[1]`"],
          ["1", "`1 * (3 - 1 + 1) / 1`", "3", "`[1, 3]`"],
          ["2", "`3 * (3 - 2 + 1) / 2`", "3", "`[1, 3, 3]`"],
          ["3", "`3 * (3 - 3 + 1) / 3`", "1", "`[1, 3, 3, 1]`"]
        ],
        result: "Returns `[1, 3, 3, 1]`."
      },
      edgeCases: [
        "`rowIndex = 0` → loop doesn't run, returns `[1]`.",
        "`rowIndex = 33` → intermediate multiplication `val * (33 - k + 1)` overflows 32-bit `int`! Using `long val` prevents silent overflow.",
        "Integer division order: always multiply first then divide (`val * (rowIndex - k + 1) / k`), because `(rowIndex - k + 1) / k` alone truncates decimals and corrupts the answer."
      ],
      commonMistake:
        "Using `int val` instead of `long val` (fails on `rowIndex = 30–33` due to overflow before division) or writing `val *= (rowIndex - k + 1) / k;` (Java evaluates the right-hand side integer division first!)."
    },

    /* ========================= QUESTION 10 ========================= */
    {
      number: 10,
      title: "Missing Number",
      difficulty: "Easy",
      statement:
        "Given an array `nums` containing `n` **distinct** numbers taken from the range `0, 1, 2, ..., n`, return the single number in that range that is missing from the array.",
      example: "Input:  nums = [3, 0, 1]\nOutput: 2\n\nExplanation: n = 3, so all numbers should be in [0, 3]. 2 is missing.",
      constraints: [
        "`n == nums.length`",
        "`1 <= n <= 10^4`",
        "`0 <= nums[i] <= n`",
        "All numbers in `nums` are unique."
      ],
      howToThink: [
        "**Notice the strict structure:** Every number in `0..n` appears **exactly once**, except one missing number. No duplicates exist!",
        "**First working idea:** Put all elements in a `HashSet` and loop `0..n` to see which one is missing — `O(n)` time, `O(n)` space.",
        "**Can we drop space to `O(1)`?** Two clean tricks cancel out all matching numbers:",
        "1. **Math sum:** Expected sum `n * (n + 1) / 2` minus the actual sum equals the missing number. (Watch out for overflow on very large `n`!)",
        "2. **XOR (`^`):** Since `a ^ a == 0` and `a ^ 0 == a`, XOR every index `0..n` with every value in `nums`. Every present number cancels itself out, leaving only the missing one with zero overflow risk."
      ],
      bruteForce: {
        approach:
          "Insert every number from `nums` into a `HashSet<Integer>`. Then check each integer `i` from `0` to `n`; the first one not in the set is the missing number.",
        time: "O(n) average",
        space: "O(n)",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public int missingNumber(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int num : nums) {
            seen.add(num);
        }
        for (int i = 0; i <= nums.length; i++) {
            if (!seen.contains(i)) {
                return i;
            }
        }
        return -1;
    }
}`
      },
      optimal: {
        approach:
          "Initialize `xor = nums.length` (to include `n` itself). Loop `i` from `0` to `nums.length - 1` and update `xor ^= i ^ nums[i]`. Every number that appears in both `[0..n]` and `nums` cancels to `0`, leaving the single missing number.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int missingNumber(int[] nums) {
        int xor = nums.length;
        for (int i = 0; i < nums.length; i++) {
            xor ^= i ^ nums[i];
        }
        return xor;
    }
}`
      },
      whyThisPattern: {
        removes:
          "XOR cancellation removes the `HashSet` storage (`O(n) -> O(1)`) and avoids sorting (`O(n log n)`) — and unlike the sum formula, it can never suffer integer overflow even if `n` were `10^8`.",
        alternatives: [
          "**Sorting (`O(n log n)`):** Scan for the first `nums[i] != i`. Works, but slower and modifies input.",
          "**Nested loop searching for each `0..n`:** `O(n²)` time, too slow.",
          "**HashSet:** Clean and `O(n)` time, just uses `O(n)` extra memory."
        ],
        honestNote:
          "The **Gauss sum formula** (`int sum = n * (n + 1) / 2; subtract each num`) is equally fast (`O(n)` time, `O(1)` space) and is often even easier to read. Mention overflow protection (subtract inside the loop as `missing += i - nums[i]`) and interviewers will love it."
      },
      dryRun: {
        setup: "Trace on `nums = [3, 0, 1]` (`n = 3`), starting with `xor = 3`.",
        columns: ["i", "nums[i]", "Operation", "xor after"],
        rows: [
          ["init", "—", "include `n = 3`", "`3`"],
          ["0", "3", "`3 ^ 0 ^ 3`", "`0` (3 cancelled with 3)"],
          ["1", "0", "`0 ^ 1 ^ 0`", "`1` (0 cancelled with 0)"],
          ["2", "1", "`1 ^ 2 ^ 1`", "`2` (1 cancelled with 1)"]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "`n = 1, nums = [0]` → `xor = 1 ^ 0 ^ 0 = 1` (missing `n`).",
        "`n = 1, nums = [1]` → `xor = 1 ^ 0 ^ 1 = 0` (missing `0`).",
        "Very large `n` (if relaxed beyond `10^4`) → `n * (n + 1)` overflows `int`, while XOR stays completely safe."
      ],
      commonMistake:
        "Forgetting to include `n` (`nums.length`) in the XOR or expected sum — because indices only run from `0` to `n - 1`."
    },

    /* ========================= QUESTION 11 ========================= */
    {
      number: 11,
      title: "Single Number",
      difficulty: "Easy",
      statement:
        "Given a non-empty integer array `nums`, every element appears **exactly twice** except for **one** element which appears only once. Find and return that single element in linear time and constant extra space.",
      example: "Input:  nums = [4, 1, 2, 1, 2]\nOutput: 4\n\nExplanation: 1 and 2 each appear twice; 4 appears once.",
      constraints: [
        "`1 <= nums.length <= 3 * 10^4`",
        "`-3 * 10^4 <= nums[i] <= 3 * 10^4`",
        "Every element appears twice except one unique element."
      ],
      howToThink: [
        "**First natural idea:** Use a `HashMap` to count frequencies (or a `HashSet` where you add on first sight and remove on second sight). That takes `O(n)` time and `O(n)` space.",
        "**Read the follow-up constraint:** Linear time **and `O(1)` extra space**! A hash map/set cannot do `O(1)` space, and sorting cannot do `O(n)` time.",
        "**Reach the XOR insight:** Remember the two magic properties of bitwise XOR (`^`): `x ^ x == 0` and `x ^ 0 == x`, and order doesn't matter (commutative & associative). Every duplicate pair destroys itself, leaving only the lone number."
      ],
      bruteForce: {
        approach:
          "Use a `HashSet<Integer>`. For each number in `nums`, if it is already in the set, remove it; otherwise add it. After processing the whole array, the single remaining element in the set is the answer.",
        time: "O(n) average",
        space: "O(n)",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public int singleNumber(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int num : nums) {
            if (!seen.add(num)) {
                seen.remove(num);
            }
        }
        return seen.iterator().next();
    }
}`
      },
      optimal: {
        approach:
          "Initialize `result = 0` and XOR it with every element in `nums`. Because XOR is commutative and `a ^ a == 0`, all pairs cancel out regardless of where they sit in the array, leaving `0 ^ unique = unique`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int singleNumber(int[] nums) {
        int result = 0;
        for (int num : nums) {
            result ^= num;
        }
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Bitwise XOR cancels identical pairs on the fly inside a single integer register, completely removing the `HashSet` memory required to remember unpaired elements.",
        alternatives: [
          "**`HashSet` / `HashMap`:** Works great and generalizes easily (e.g. if duplicates appear 3 times instead of 2), but uses `O(n)` extra space.",
          "**Sorting + step-by-2 check:** `O(n log n)` time, slower than the required `O(n)`.",
          "**Double loop counting:** `O(n²)` time, too slow."
        ],
        honestNote:
          "XOR only cancels **even** counts (pairs of 2, 4, 6...). If the interviewer changes the problem to *\"every element appears **three** times except one\"*, plain XOR breaks and you need either a `HashMap` or bit-position counting modulo 3."
      },
      dryRun: {
        setup: "Trace on `nums = [4, 1, 2, 1, 2]` with `result = 0` (binary shown mentally: `4=100, 1=001, 2=010`).",
        columns: ["num", "Expression", "result after"],
        rows: [
          ["4", "`0 ^ 4`", "`4` (`100`)"],
          ["1", "`4 ^ 1`", "`5` (`101`)"],
          ["2", "`5 ^ 2`", "`7` (`111`)"],
          ["1", "`7 ^ 1`", "`6` (`110`, `1` cancelled!)"],
          ["2", "`6 ^ 2`", "`4` (`100`, `2` cancelled!)"]
        ],
        result: "Returns `4`."
      },
      edgeCases: [
        "Single-element array `[99]` → `0 ^ 99 = 99`.",
        "Negative numbers `[-1, -1, -2]` → XOR works bit-for-bit on two's complement integers, returning `-2` accurately.",
        "The single number is `0` (`[0, 5, 5]`) → `result` ends at `0`."
      ],
      commonMistake:
        "Initializing `result = nums[0]` and still looping from `i = 0` instead of `i = 1`, which XORs `nums[0]` with itself and zeroes it out! Initializing `result = 0` and looping over all elements is cleaner and bug-proof."
    },

    /* ========================= QUESTION 12 ========================= */
    {
      number: 12,
      title: "Intersection of Two Arrays",
      difficulty: "Easy",
      statement:
        "Given two integer arrays `nums1` and `nums2`, return an array of their **unique** common elements (their mathematical intersection). Every value in the result must appear **only once**, and you may return the result in any order.",
      example: "Input:  nums1 = [4, 9, 5], nums2 = [9, 4, 9, 8, 4]\nOutput: [9, 4] (or [4, 9])\n\nExplanation: Both arrays contain 4 and 9, and duplicates are removed from the answer.",
      constraints: [
        "`1 <= nums1.length, nums2.length <= 1000`",
        "`0 <= nums1[i], nums2[i] <= 1000`"
      ],
      howToThink: [
        "**Notice the word *unique*:** Even if `9` appears five times in both arrays, it belongs in the output **once**.",
        "**Natural Hashing idea:** Put `nums1` into a `HashSet` for instant membership checks. Walk `nums2`, and whenever a value exists in the first set, add it to a `result` set (or remove it from the first set so it's never added twice!).",
        "**Small optimization:** Always insert the **smaller** array into the `HashSet` to minimize extra memory.",
        "**Bonus follow-up question:** If the arrays were already sorted, Two Pointers (Chapter 2) would solve this with `O(1)` extra space."
      ],
      bruteForce: {
        approach:
          "For every element in `nums1`, scan `nums2` to see if it exists. If found, add it to a `HashSet` so duplicates aren't added more than once. Finally copy the set into an `int[]`.",
        time: "O(n * m)",
        space: "O(min(n, m)) for the result set",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public int[] intersection(int[] nums1, int[] nums2) {
        Set<Integer> result = new HashSet<>();
        for (int a : nums1) {
            for (int b : nums2) {
                if (a == b) {
                    result.add(a);
                    break;
                }
            }
        }
        int[] ans = new int[result.size()];
        int i = 0;
        for (int val : result) {
            ans[i++] = val;
        }
        return ans;
    }
}`
      },
      optimal: {
        approach:
          "Store all elements of the smaller array in a `HashSet<Integer>` called `set`. Walk through the other array; if `set.remove(val)` returns `true`, we know `val` was in both arrays *and* we immediately remove it so it can never be added twice. Collect matches into an `ArrayList` (or array) and return as `int[]`.",
        time: "O(n + m) average",
        space: "O(min(n, m))",
        code: `import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

class Solution {
    public int[] intersection(int[] nums1, int[] nums2) {
        if (nums1.length > nums2.length) {
            return intersection(nums2, nums1);
        }

        Set<Integer> set = new HashSet<>();
        for (int num : nums1) {
            set.add(num);
        }

        List<Integer> matches = new ArrayList<>();
        for (int num : nums2) {
            if (set.remove(num)) {
                matches.add(num);
            }
        }

        int[] ans = new int[matches.size()];
        for (int i = 0; i < matches.size(); i++) {
            ans[i] = matches.get(i);
        }
        return ans;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Putting one array in a `HashSet` turns every `O(n)` membership scan in the inner loop into an `O(1)` lookup, and calling `set.remove(num)` eliminates needing a *second* `HashSet` to deduplicate matches.",
        alternatives: [
          "**Brute force double loop (`O(n * m)`):** Gets slow if arrays grow large.",
          "**Sorting + linear walk:** `O(n log n + m log m)` time — slower than hashing for unsorted input unless extra memory is strictly forbidden."
        ],
        honestNote:
          "Because constraints state `0 <= nums[i] <= 1000`, a `boolean[1001]` array also works in `O(n + m)` time with `O(1)` fixed space and zero boxing overhead. The `HashSet` solution is more general when values aren't bounded."
      },
      dryRun: {
        setup: "Trace on `nums1 = [4, 9, 5]`, `nums2 = [9, 4, 9, 8, 4]` (`nums1` is smaller, so `set = {4, 9, 5}`).",
        columns: ["num in nums2", "set.remove(num)", "matches after"],
        rows: [
          ["9", "`true` (removed 9)", "`[9]`"],
          ["4", "`true` (removed 4)", "`[9, 4]`"],
          ["9", "`false` (already gone)", "`[9, 4]`"],
          ["8", "`false`", "`[9, 4]`"],
          ["4", "`false` (already gone)", "`[9, 4]`"]
        ],
        result: "Returns `[9, 4]`."
      },
      edgeCases: [
        "No common elements (`[1, 2]`, `[3, 4]`) → returns empty `[]`.",
        "Identical arrays with duplicates (`[2, 2]`, `[2, 2]`) → `set.remove(2)` succeeds once, returns `[2]`.",
        "One array much larger than the other → swapping so `nums1` is smaller keeps `set` tiny."
      ],
      commonMistake:
        "Using `if (set.contains(num)) matches.add(num);` without removing `num` from `set` — causing duplicates like `[9, 4, 9, 4]` in the output."
    },

    /* ========================= QUESTION 13 ========================= */
    {
      number: 13,
      title: "Intersection of Two Arrays II",
      difficulty: "Easy",
      statement:
        "Given two integer arrays `nums1` and `nums2`, return an array of their intersection **with duplicates preserved**. Each element in the result must appear as many times as it shows up in **both** arrays (`min(count1, count2)`). Order does not matter.",
      example: "Input:  nums1 = [4, 9, 5], nums2 = [9, 4, 9, 8, 4]\nOutput: [4, 9] (or [9, 4])\n\nInput2: nums1 = [1, 2, 2, 1], nums2 = [2, 2]\nOutput: [2, 2]",
      constraints: [
        "`1 <= nums1.length, nums2.length <= 1000`",
        "`0 <= nums1[i], nums2[i] <= 1000`"
      ],
      howToThink: [
        "**Spot the difference from #12:** Now duplicates **count**! A `HashSet` only knows yes/no, so it throws away how many copies exist.",
        "**Upgrade the data structure:** Replace `HashSet` with `HashMap<Integer, Integer>` storing `value -> remainingCount` from the smaller array.",
        "**Consume copies safely:** When walking the second array, if `counts.getOrDefault(num, 0) > 0`, add `num` to the answer and decrement its count by `1`.",
        "**Be ready for the classic interview follow-ups:** What if both arrays are sorted? (Two Pointers!) What if `nums2` is stored on disk and too big to fit in memory? (Put the smaller `nums1` in a `HashMap` and stream `nums2` in chunks!)"
      ],
      bruteForce: {
        approach:
          "Track a `boolean[] used` array for `nums2`. For each element `a` in `nums1`, scan `nums2` for an **unused** matching element `nums2[j] == a`. If found, mark `used[j] = true`, record `a`, and break so one copy of `a` matches only one copy in `nums2`.",
        time: "O(n * m)",
        space: "O(m) for `used` plus output",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public int[] intersect(int[] nums1, int[] nums2) {
        boolean[] used = new boolean[nums2.length];
        List<Integer> matches = new ArrayList<>();

        for (int a : nums1) {
            for (int j = 0; j < nums2.length; j++) {
                if (!used[j] && nums2[j] == a) {
                    used[j] = true;
                    matches.add(a);
                    break;
                }
            }
        }

        int[] ans = new int[matches.size()];
        for (int i = 0; i < matches.size(); i++) {
            ans[i] = matches.get(i);
        }
        return ans;
    }
}`
      },
      optimal: {
        approach:
          "Ensure `nums1` is the smaller array to save memory. Count frequencies of `nums1` in a `HashMap<Integer, Integer>`. Iterate through `nums2`: whenever `counts.getOrDefault(num, 0) > 0`, append `num` to `matches` and decrement its remaining count by `1`.",
        time: "O(n + m) average",
        space: "O(min(n, m))",
        code: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Solution {
    public int[] intersect(int[] nums1, int[] nums2) {
        if (nums1.length > nums2.length) {
            return intersect(nums2, nums1);
        }

        Map<Integer, Integer> counts = new HashMap<>();
        for (int num : nums1) {
            counts.put(num, counts.getOrDefault(num, 0) + 1);
        }

        List<Integer> matches = new ArrayList<>();
        for (int num : nums2) {
            int rem = counts.getOrDefault(num, 0);
            if (rem > 0) {
                matches.add(num);
                counts.put(num, rem - 1);
            }
        }

        int[] ans = new int[matches.size()];
        for (int i = 0; i < matches.size(); i++) {
            ans[i] = matches.get(i);
        }
        return ans;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The frequency `HashMap` replaces both the inner linear search and the `used[]` bookkeeping array with an `O(1)` counter decrement.",
        alternatives: [
          "**Brute force with `used[]` (`O(n * m)`):** Slow for large arrays.",
          "**`HashSet`:** Fails because it loses multiplicity (would turn `[2, 2]` into `[2]`).",
          "**Two separate HashMaps:** Works, but you only ever need one map — decrementing on the fly while scanning the second array saves memory and works on streaming input."
        ],
        honestNote:
          "When `nums1` and `nums2` are **already sorted**, **Two Pointers** (Chapter 2) solves this in `O(n + m)` time and `O(1)` extra space (excluding output). That's literally the most common follow-up question for this problem!"
      },
      dryRun: {
        setup: "Trace on `nums1 = [2, 2]` (smaller) and `nums2 = [1, 2, 2, 1]`. Map starts as `counts = {2: 2}`.",
        columns: ["num in nums2", "rem before", "Action", "counts after"],
        rows: [
          ["1", "0", "skip", "`{2: 2}`"],
          ["2", "2", "add `2`, decrement", "`{2: 1}`"],
          ["2", "1", "add `2`, decrement", "`{2: 0}`"],
          ["1", "0", "skip", "`{2: 0}`"]
        ],
        result: "Returns `[2, 2]`."
      },
      edgeCases: [
        "Disjoint arrays `[1, 2]` and `[3, 4]` → returns `[]`.",
        "One element appears 3 times in `nums1` and 1 time in `nums2` → counter starts at `3`, matches once, returns `[x]`.",
        "Huge `nums2` on disk → building `counts` from the smaller `nums1` lets you stream `nums2` element by element without loading it all into RAM."
      ],
      commonMistake:
        "Forgetting to check `rem > 0` (just checking `counts.containsKey(num)`), which keeps matching even after the count hits `0` or goes negative."
    },

    /* ========================= QUESTION 14 ========================= */
    {
      number: 14,
      title: "Find All Numbers Disappeared in an Array",
      difficulty: "Easy",
      statement:
        "Given an array `nums` of length `n` where every value is in the range `[1, n]`, some elements appear twice and others appear once. Return a list of all integers in `[1, n]` that **do not appear** in `nums`. Follow-up: do it without extra space (excluding the returned list) in `O(n)` time.",
      example: "Input:  nums = [4, 3, 2, 7, 8, 2, 3, 1]\nOutput: [5, 6]\n\nExplanation: n = 8. Every number from 1 to 8 appears except 5 and 6.",
      constraints: [
        "`n == nums.length`",
        "`1 <= n <= 10^5`",
        "`1 <= nums[i] <= n`"
      ],
      howToThink: [
        "**First natural idea:** Put everything in a `HashSet` (or `boolean[n + 1]`), then loop `1..n` and collect missing numbers. `O(n)` time, `O(n)` space.",
        "**Notice the huge clue in the constraints:** Values are strictly in `[1, n]`, and indices are `[0, n - 1]`! That means **the array itself can act as your hash table**!",
        "**In-place marking trick:** When you see value `v`, jump to index `idx = Math.abs(v) - 1` and negate `nums[idx]` (only if it's currently positive). The sign bit becomes your `boolean seen[]` flag without destroying the magnitude `Math.abs(nums[idx])`!",
        "**Second pass:** Any index `i` whose value `nums[i]` is **still positive** means nobody ever visited index `i`, so `i + 1` is missing."
      ],
      bruteForce: {
        approach:
          "Put all elements of `nums` into a `HashSet<Integer>`. Then iterate `i` from `1` to `n`; whenever `!seen.contains(i)`, add `i` to the answer list.",
        time: "O(n) average",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

class Solution {
    public List<Integer> findDisappearedNumbers(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int num : nums) {
            seen.add(num);
        }
        List<Integer> missing = new ArrayList<>();
        for (int i = 1; i <= nums.length; i++) {
            if (!seen.contains(i)) {
                missing.add(i);
            }
        }
        return missing;
    }
}`
      },
      optimal: {
        approach:
          "Use **in-place negative marking**. First pass: for each element, take `idx = Math.abs(nums[i]) - 1`; if `nums[idx] > 0`, flip it to `-nums[idx]`. Second pass: every index `i` with `nums[i] > 0` means the number `i + 1` never appeared in `nums`.",
        time: "O(n)",
        space: "O(1) extra space (excluding the returned list)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> findDisappearedNumbers(int[] nums) {
        for (int i = 0; i < nums.length; i++) {
            int idx = Math.abs(nums[i]) - 1;
            if (nums[idx] > 0) {
                nums[idx] = -nums[idx];
            }
        }

        List<Integer> missing = new ArrayList<>();
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] > 0) {
                missing.add(i + 1);
            }
        }
        return missing;
    }
}`
      },
      whyThisPattern: {
        removes:
          "In-place sign marking reuses the existing array's sign bits as a `visited` array, keeping `O(n)` time while eliminating the `O(n)` `HashSet`.",
        alternatives: [
          "**`HashSet` (`O(n)` space):** Great first answer if mutating the input array is forbidden!",
          "**XOR / Sum formula:** Fails because **multiple** numbers can be missing (not just one).",
          "**Sorting (`O(n log n)`):** Slower than required `O(n)`."
        ],
        honestNote:
          "Always **ask the interviewer** whether modifying `nums` is allowed. If not, use the `boolean[n + 1]` / `HashSet` version. If yes (and you want to be extra polite), you can even restore `nums[i] = Math.abs(nums[i])` in the second loop."
      },
      dryRun: {
        setup: "Trace on `nums = [4, 3, 2, 7, 8, 2, 3, 1]` (`n = 8`).",
        columns: ["i", "abs(nums[i])", "idx", "Mark at idx"],
        rows: [
          ["0", "4", "3", "`nums[3]: 7 → -7`"],
          ["1", "3", "2", "`nums[2]: 2 → -2`"],
          ["2", "2", "1", "`nums[1]: 3 → -3`"],
          ["3", "7", "6", "`nums[6]: 3 → -3`"],
          ["4", "8", "7", "`nums[7]: 1 → -1`"],
          ["5", "2", "1", "`nums[1]` already `-3` (leave negative)"],
          ["6", "3", "2", "`nums[2]` already `-2` (leave negative)"],
          ["7", "1", "0", "`nums[0]: 4 → -4`"]
        ],
        result: "Final array: `[-4, -3, -2, -7, 8, 2, -3, -1]`. Positive indices are `4` and `5`, so missing numbers are `[5, 6]`."
      },
      edgeCases: [
        "All elements identical `[1, 1]` → marks index `0` negative (`[-1, 1]`), index `1` stays positive, returns `[2]`.",
        "Nothing missing `[1, 2, 3]` → all entries become negative, returns `[]`.",
        "Values already negative from a previous step: always use `Math.abs(nums[i])` when reading the index."
      ],
      commonMistake:
        "Writing `nums[idx] = -nums[idx];` **without** `if (nums[idx] > 0)` — when a duplicate value appears twice, flipping the sign twice turns it back to positive and falsely marks it missing!"
    },

    /* ========================= QUESTION 15 ========================= */
    {
      number: 15,
      title: "Max Consecutive Ones",
      difficulty: "Easy",
      statement:
        "Given a binary array `nums` containing only `0`s and `1`s, return the **maximum number of consecutive `1`s** in the array.",
      example: "Input:  nums = [1, 1, 0, 1, 1, 1]\nOutput: 3\n\nExplanation: The first streak has length 2, and the last streak has length 3. The maximum is 3.",
      constraints: [
        "`1 <= nums.length <= 10^5`",
        "`nums[i]` is either `0` or `1`."
      ],
      howToThink: [
        "**Notice how local the problem is:** To track a streak of consecutive `1`s, you only need to know how long the **current streak** is right now (`current`) and the **best streak** ever seen (`maxStreak`).",
        "**On a `1`:** Extend the streak (`current++`) and update `maxStreak = Math.max(maxStreak, current)`.",
        "**On a `0`:** The streak is broken, so reset `current = 0`.",
        "**Honesty check:** Every element must be read at least once, so `O(n)` time and `O(1)` space is already the absolute theoretical best."
      ],
      bruteForce: {
        approach:
          "Walk through `nums` once with two counters: `current` (length of the active run of `1`s) and `maxStreak` (longest run seen so far). Increment `current` on `1` and update `maxStreak`; reset `current` to `0` on `0`.",
        alreadyOptimal: true,
        alreadyOptimalNote:
          "You must inspect every element of the binary array in the worst case, so a single linear pass with two integer counters (`O(n)` time, `O(1)` space) is already optimal.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int findMaxConsecutiveOnes(int[] nums) {
        int current = 0;
        int maxStreak = 0;

        for (int num : nums) {
            if (num == 1) {
                current++;
                if (current > maxStreak) {
                    maxStreak = current;
                }
            } else {
                current = 0;
            }
        }
        return maxStreak;
    }
}`
      },
      optimal: {
        sameAsBrute: true,
        note:
          "The single-pass counter in the **Brute Force** tab is already optimal: `O(n)` time and `O(1)` space. (Note: if you only update `maxStreak` inside the `else` branch on `0`, you must remember one extra `Math.max(maxStreak, current)` after the loop ends!)"
      },
      whyThisPattern: {
        removes:
          "Maintaining a running streak counter avoids splitting the array into subarrays or running a second loop to measure every run of `1`s starting from each index.",
        alternatives: [
          "**Checking streak length from every index (`O(n²)`):** Redundantly recounts the same runs of `1`s.",
          "**HashMap / Sorting:** Sorting destroys adjacency (all `1`s would merge together!), and a HashMap cannot track contiguous runs efficiently."
        ],
        honestNote:
          "When the interviewer raises the bar to *\"you may flip up to `k` zeroes into `1`s\"*, this problem evolves into **Sliding Window** — see Question #86 (*Max Consecutive Ones III*) in Chapter 3."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 1, 0, 1, 1, 1]` with `current = 0`, `maxStreak = 0`.",
        columns: ["i", "num", "current after", "maxStreak after"],
        rows: [
          ["0", "1", "1", "1"],
          ["1", "1", "2", "2"],
          ["2", "0", "0", "2 (reset)"],
          ["3", "1", "1", "2"],
          ["4", "1", "2", "2"],
          ["5", "1", "3", "3 (new max!)"]
        ],
        result: "Returns `3`."
      },
      edgeCases: [
        "All zeroes `[0, 0, 0]` → returns `0`.",
        "All ones `[1, 1, 1, 1]` → never hits the `else` branch; returns `4`.",
        "Longest streak ends at the very last index (like the example) → caught safely because `maxStreak` updates on every `1`."
      ],
      commonMistake:
        "Updating `maxStreak = Math.max(maxStreak, current)` **only** inside the `else` (on `0`) branch and forgetting to update it once more after the loop ends — which misses the final streak when `nums` ends with `1`."
    },

    /* ========================= QUESTION 16 ========================= */
    {
      number: 16,
      title: "Isomorphic Strings",
      difficulty: "Easy",
      statement:
        "Given two strings `s` and `t`, determine if they are **isomorphic**. Two strings are isomorphic if the characters in `s` can be replaced to get `t`, preserving character order. Every occurrence of a character must map to the same character, and **no two different characters may map to the same character** (though a character may map to itself).",
      example: "Input:  s = \"egg\", t = \"add\"\nOutput: true\n\nExplanation: 'e' -> 'a' and 'g' -> 'd' gives a consistent one-to-one mapping.",
      constraints: [
        "`1 <= s.length <= 5 * 10^4`",
        "`t.length == s.length`",
        "`s` and `t` consist of any valid ASCII character."
      ],
      howToThink: [
        "**One-way mapping is not enough!** Consider `s = \"ab\"`, `t = \"aa\"`: `'a' -> 'a'` and `'b' -> 'a'` looks valid if you only check `s -> t`, yet two different letters collapse onto `'a'`.",
        "**Spot the exact rule:** You need a **bijection** (one-to-one and onto mapping). For every position `i`, `s[i]` must always map to `t[i]`, **and** `t[i]` must always map back to `s[i]`.",
        "**Ask the interviewer:** Are strings strictly ASCII, or can they include full Unicode? ASCII allows fixed `int[256]` arrays; general Unicode uses two `HashMap`s.",
        "**Reach the idea:** Walk both strings together maintaining two maps (`sToT` and `tToS`). At each index, verify any existing mapping matches the current pair before inserting."
      ],
      bruteForce: {
        approach:
          "For every index `i`, scan all earlier indices `j < i` and check that `s[i] == s[j]` matches `t[i] == t[j]`. If two positions match in one string but differ in the other, the mapping cannot be one-to-one.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public boolean isIsomorphic(String s, String t) {
        if (s.length() != t.length()) return false;
        for (int i = 0; i < s.length(); i++) {
            for (int j = 0; j < i; j++) {
                boolean sameInS = (s.charAt(i) == s.charAt(j));
                boolean sameInT = (t.charAt(i) == t.charAt(j));
                if (sameInS != sameInT) {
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
          "Maintain two `HashMap<Character, Character>` tables: `sToT` checks that each character in `s` consistently maps to the same character in `t`, and `tToS` ensures no two characters in `s` share the same target in `t`.",
        time: "O(n)",
        space: "O(k) (where k is distinct characters; O(1) for fixed ASCII)",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public boolean isIsomorphic(String s, String t) {
        if (s.length() != t.length()) return false;

        Map<Character, Character> sToT = new HashMap<>();
        Map<Character, Character> tToS = new HashMap<>();

        for (int i = 0; i < s.length(); i++) {
            char c1 = s.charAt(i);
            char c2 = t.charAt(i);

            if (sToT.containsKey(c1) && sToT.get(c1) != c2) {
                return false;
            }
            if (tToS.containsKey(c2) && tToS.get(c2) != c1) {
                return false;
            }
            sToT.put(c1, c2);
            tToS.put(c2, c1);
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The two `HashMap`s replace the inner `j < i` scan over previous positions with instant `O(1)` average lookup of both directions of the mapping.",
        alternatives: [
          "**Frequency counts alone:** Fails on `\"abab\"` vs `\"aabb\"` because frequencies match (two `'a'`, two `'b'`) even though positions do not.",
          "**Single `HashMap` (`sToT` only):** Fails on `s = \"badc\"`, `t = \"baba\"` where both `'b'` and `'d'` try to map to `'b'`.",
          "**Sorting:** Destroys character positions, which are essential to isomorphism."
        ],
        honestNote:
          "For pure ASCII input, two `int[256]` arrays storing each character's last seen position (`i + 1`) avoid boxing `Character` objects and run even faster in practice."
      },
      dryRun: {
        setup: "Trace on `s = \"paper\"`, `t = \"title\"` with empty `sToT` and `tToS`.",
        columns: ["i", "(c1, c2)", "Conflict?", "sToT / tToS after"],
        rows: [
          ["0", "('p', 't')", "No", "`p->t` / `t->p`"],
          ["1", "('a', 'i')", "No", "`p->t, a->i` / `t->p, i->a`"],
          ["2", "('p', 't')", "No (`p->t`, `t->p` match)", "Unchanged"],
          ["3", "('e', 'l')", "No", "Added `e->l` / `l->e`"],
          ["4", "('r', 'e')", "No", "Added `r->e` / `e->r`"]
        ],
        result: "Loop finishes with no conflicts → returns `true`."
      },
      edgeCases: [
        "Two different characters mapping to the same target (`\"ab\"` and `\"aa\"`) → caught by `tToS` at `i = 1`, returns `false`.",
        "Same character mapping to itself (`\"abc\"` and `\"abc\"`) → allowed, returns `true`.",
        "Strings containing digits, spaces, or punctuation (`\"13\"` and `\"42\"`) → handled safely because `HashMap` works for all characters."
      ],
      commonMistake:
        "Checking only `sToT` (one direction) and forgetting `tToS` — which mistakenly returns `true` for inputs like `s = \"ab\"`, `t = \"cc\"`."
    },

    /* ========================= QUESTION 17 ========================= */
    {
      number: 17,
      title: "Word Pattern",
      difficulty: "Easy",
      statement:
        "Given a `pattern` string and a space-separated string `s`, return `true` if `s` follows the exact same **pattern**. Following means there is a **bijection** (one-to-one mapping) between each letter in `pattern` and each non-empty word in `s`.",
      example: "Input:  pattern = \"abba\", s = \"dog cat cat dog\"\nOutput: true\n\nExplanation: 'a' <-> \"dog\" and 'b' <-> \"cat\" form a consistent one-to-one mapping.",
      constraints: [
        "`1 <= pattern.length <= 300`",
        "`pattern` contains only lowercase English letters.",
        "`1 <= s.length <= 3000`",
        "`s` contains only lowercase English letters and single spaces `' '` (no leading or trailing spaces)."
      ],
      howToThink: [
        "**Recognize the cousin:** This is the exact same bijection problem as *Isomorphic Strings* (#16), except the second sequence is **words** instead of characters.",
        "**Check counts first:** Split `s` on `\" \"`. If `words.length != pattern.length()`, return `false` immediately.",
        "**Use two maps:** `charToWord` prevents one letter mapping to two different words; `wordToChar` prevents two different letters mapping to the same word.",
        "**Java gotcha:** Always compare `String` values with `.equals()`, never `!=` or `==`."
      ],
      bruteForce: {
        approach:
          "Split `s` into `words[]`. For every index `i`, scan all earlier indices `j < i` and confirm that `(pattern.charAt(i) == pattern.charAt(j))` matches `words[i].equals(words[j])`.",
        time: "O(n² * L) (where L is average word length)",
        space: "O(n * L) (to store the split words array)",
        code: `class Solution {
    public boolean wordPattern(String pattern, String s) {
        String[] words = s.split(" ");
        if (words.length != pattern.length()) return false;

        for (int i = 0; i < words.length; i++) {
            for (int j = 0; j < i; j++) {
                boolean sameChar = (pattern.charAt(i) == pattern.charAt(j));
                boolean sameWord = words[i].equals(words[j]);
                if (sameChar != sameWord) {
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
          "Split `s` into `words[]` and verify the lengths match. Then walk once maintaining two `HashMap`s (`charToWord` and `wordToChar`) to enforce a strict one-to-one mapping in both directions.",
        time: "O(m) (where m is the total length of `s`)",
        space: "O(m) (for the split words and maps)",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public boolean wordPattern(String pattern, String s) {
        String[] words = s.split(" ");
        if (words.length != pattern.length()) return false;

        Map<Character, String> charToWord = new HashMap<>();
        Map<String, Character> wordToChar = new HashMap<>();

        for (int i = 0; i < pattern.length(); i++) {
            char ch = pattern.charAt(i);
            String word = words[i];

            if (charToWord.containsKey(ch) && !charToWord.get(ch).equals(word)) {
                return false;
            }
            if (wordToChar.containsKey(word) && wordToChar.get(word) != ch) {
                return false;
            }
            charToWord.put(ch, word);
            wordToChar.put(word, ch);
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Two `HashMap`s replace the repeated backward scan across earlier words with constant-time average checks in both directions.",
        alternatives: [
          "**Single `Map<Character, String>` + `containsValue()`:** Calling `containsValue(word)` silently performs an `O(n)` scan inside the loop, degrading time to `O(n² * L)`.",
          "**Single `Map<Character, String>` alone:** Fails on `pattern = \"abba\"`, `s = \"dog dog dog dog\"` where `'a'` and `'b'` both map to `\"dog\"`."
        ],
        honestNote:
          "You can also check `if (charToWord.containsKey(ch)) ... else if (wordToChar.containsKey(word)) return false;`. Using two explicit maps is slightly more memory-hungry than a map + set, but both are `O(m)` and two maps read effortlessly."
      },
      dryRun: {
        setup: "Trace on `pattern = \"abba\"`, `s = \"dog cat cat fish\"`.",
        columns: ["i", "(ch, word)", "Check", "Action"],
        rows: [
          ["0", "('a', \"dog\")", "Both unseen", "Put `a->dog`, `dog->a`"],
          ["1", "('b', \"cat\")", "Both unseen", "Put `b->cat`, `cat->b`"],
          ["2", "('b', \"cat\")", "`b->cat` & `cat->b` match", "Continue"],
          ["3", "('a', \"fish\")", "`charToWord.get('a')` is `\"dog\" != \"fish\"`", "Return `false`"]
        ],
        result: "Returns `false` at index 3."
      },
      edgeCases: [
        "Length mismatch (`pattern = \"aaa\"`, `s = \"aa aa aa aa\"`) → caught immediately by `words.length != pattern.length()`.",
        "All words identical (`pattern = \"ab\"`, `s = \"dog dog\"`) → caught by `wordToChar`, returns `false`.",
        "Single letter and single word (`pattern = \"a\"`, `s = \"hello\"`) → returns `true`."
      ],
      commonMistake:
        "Comparing strings with `charToWord.get(ch) != word` instead of `!charToWord.get(ch).equals(word)` — in Java, `!=` compares object references, not text content, causing false negatives on equal words."
    },

    /* ========================= QUESTION 18 ========================= */
    {
      number: 18,
      title: "Ransom Note",
      difficulty: "Easy",
      statement:
        "Given two strings `ransomNote` and `magazine`, return `true` if `ransomNote` can be constructed using the letters from `magazine`, and `false` otherwise. Each letter in `magazine` can only be used **once**.",
      example: "Input:  ransomNote = \"aa\", magazine = \"aab\"\nOutput: true\n\nExplanation: magazine has two 'a's and one 'b', which covers the two 'a's needed by ransomNote.",
      constraints: [
        "`1 <= ransomNote.length, magazine.length <= 10^5`",
        "`ransomNote` and `magazine` consist only of lowercase English letters `'a'`–`'z'`."
      ],
      howToThink: [
        "**Quick impossible check:** If `ransomNote.length() > magazine.length()`, there cannot be enough letters — return `false` immediately.",
        "**Order does not matter:** You are only spending characters from a supply pool (`magazine`) to pay for characters in `ransomNote`.",
        "**Fixed alphabet clue:** Only lowercase `'a'`–`'z'` appear, so an `int[26]` array is faster and uses `O(1)` extra space compared to a `HashMap`.",
        "**Early exit:** Count available letters from `magazine`, then subtract each letter of `ransomNote`; the instant any count drops below `0`, return `false`."
      ],
      bruteForce: {
        approach:
          "Copy `magazine` into a `StringBuilder`. For each character in `ransomNote`, search for it in the `StringBuilder` with `indexOf`. If found, delete that character so it cannot be reused; otherwise return `false`.",
        time: "O(n * m) (where n = ransomNote length, m = magazine length)",
        space: "O(m)",
        code: `class Solution {
    public boolean canConstruct(String ransomNote, String magazine) {
        if (ransomNote.length() > magazine.length()) return false;
        StringBuilder pool = new StringBuilder(magazine);

        for (int i = 0; i < ransomNote.length(); i++) {
            String target = String.valueOf(ransomNote.charAt(i));
            int idx = pool.indexOf(target);
            if (idx == -1) {
                return false;
            }
            pool.deleteCharAt(idx);
        }
        return true;
    }
}`
      },
      optimal: {
        approach:
          "Build an `int[26]` inventory of every character in `magazine`. Then loop through `ransomNote`, decrementing the matching bucket; if a bucket becomes negative, `magazine` ran out of that letter so return `false`.",
        time: "O(n + m)",
        space: "O(1) (fixed array of 26 integers)",
        code: `class Solution {
    public boolean canConstruct(String ransomNote, String magazine) {
        if (ransomNote.length() > magazine.length()) return false;

        int[] supply = new int[26];
        for (int i = 0; i < magazine.length(); i++) {
            supply[magazine.charAt(i) - 'a']++;
        }

        for (int i = 0; i < ransomNote.length(); i++) {
            int idx = ransomNote.charAt(i) - 'a';
            supply[idx]--;
            if (supply[idx] < 0) {
                return false;
            }
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The `int[26]` frequency array removes both the linear `indexOf` search and the array-shifting cost of `deleteCharAt` on every character.",
        alternatives: [
          "**Sorting both strings:** Takes `O(n log n + m log m)` time and requires extra scanning, strictly slower than counting.",
          "**HashSet:** Fails because duplicate letters matter (`ransomNote = \"aa\"` needs **two** `'a'`s, not just one present)."
        ],
        honestNote:
          "If the interviewer allows arbitrary Unicode characters instead of `'a'`–`'z'`, swap `int[26]` for `HashMap<Character, Integer>`. Time stays `O(n + m)` and space becomes `O(k)`."
      },
      dryRun: {
        setup: "Trace on `ransomNote = \"aa\"`, `magazine = \"ab\"`. After counting `magazine`: `supply['a'] = 1`, `supply['b'] = 1`.",
        columns: ["i", "char", "supply[char] before", "supply[char] after"],
        rows: [
          ["0", "'a'", "1", "0 (ok)"],
          ["1", "'a'", "0", "-1 (< 0 → return false!)"]
        ],
        result: "Returns `false` on the second `'a'`."
      },
      edgeCases: [
        "`ransomNote` longer than `magazine` → caught up front in `O(1)`.",
        "Exact match with rearranged letters (`\"abc\"` and `\"cba\"`) → all counts reach `0`, returns `true`.",
        "Single repeated character (`\"zzz\"` and `\"zzzz\"`) → count ends at `1`, returns `true`."
      ],
      commonMistake:
        "Using a `HashSet` instead of a frequency count — which forgets that each letter in `magazine` can only be used once, returning `true` for `ransomNote = \"aa\"`, `magazine = \"a\"`."
    },

    /* ========================= QUESTION 19 ========================= */
    {
      number: 19,
      title: "First Unique Character in a String",
      difficulty: "Easy",
      statement:
        "Given a string `s`, find the **first non-repeating character** in it and return its index. If every character repeats, return `-1`.",
      example: "Input:  s = \"loveleetcode\"\nOutput: 2\n\nExplanation: 'l' and 'o' repeat later, while 'v' at index 2 appears only once.",
      constraints: [
        "`1 <= s.length <= 10^5`",
        "`s` consists only of lowercase English letters `'a'`–`'z'`."
      ],
      howToThink: [
        "**Why one pass is tricky:** While standing at index `0`, you cannot know whether `s.charAt(0)` appears again later in the string.",
        "**Two-pass simplicity:** First count how many times every letter appears in `int[26]`. Then walk `s` **in original left-to-right order** and return the first index whose count is `1`.",
        "**Why walk `s` instead of the `freq` array?** Walking `freq` checks alphabetical order (`'a'`, `'b'`, `'c'`), NOT the order characters appear in `s`!",
        "**Complexity check:** Both passes are `O(n)` and `int[26]` is `O(1)` space."
      ],
      bruteForce: {
        approach:
          "For each index `i`, scan the entire string with index `j` to verify whether `s.charAt(i)` appears at any other position (`j != i`). Return the first `i` with no match.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int firstUniqChar(String s) {
        for (int i = 0; i < s.length(); i++) {
            boolean repeated = false;
            for (int j = 0; j < s.length(); j++) {
                if (i != j && s.charAt(i) == s.charAt(j)) {
                    repeated = true;
                    break;
                }
            }
            if (!repeated) {
                return i;
            }
        }
        return -1;
    }
}`
      },
      optimal: {
        approach:
          "Pass 1 counts every letter's total frequency in `int[26]`. Pass 2 scans `s` from index `0` to `n - 1` and returns the very first index where `freq[s.charAt(i) - 'a'] == 1`.",
        time: "O(n)",
        space: "O(1) (fixed array of 26 integers)",
        code: `class Solution {
    public int firstUniqChar(String s) {
        int[] freq = new int[26];
        for (int i = 0; i < s.length(); i++) {
            freq[s.charAt(i) - 'a']++;
        }

        for (int i = 0; i < s.length(); i++) {
            if (freq[s.charAt(i) - 'a'] == 1) {
                return i;
            }
        }
        return -1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Pre-counting frequencies removes the inner loop that re-scans the entire string for every candidate index.",
        alternatives: [
          "**`s.indexOf(ch) == s.lastIndexOf(ch)`:** Looks concise, but each call is `O(n)` internally, making worst-case time `O(n²)`.",
          "**Sorting:** Destroys original indices, so you lose which unique character came first."
        ],
        honestNote:
          "For very long strings with a huge alphabet, a single pass storing `int[26]` of first-seen indices (marking duplicates as `-2` and unseen as `-1`) avoids touching the string a second time."
      },
      dryRun: {
        setup: "Trace on `s = \"leetcode\"`. Pass 1 yields `l:1, e:3, t:1, c:1, o:1, d:1`. Now trace Pass 2:",
        columns: ["i", "s.charAt(i)", "freq[char]", "Decision"],
        rows: [
          ["0", "'l'", "1", "Found! Return `0`"]
        ],
        result: "Returns `0` immediately on the first index of Pass 2. (For `\"aabb\"`, all frequencies are `2`, so the loop finishes and returns `-1`.)"
      },
      edgeCases: [
        "All characters repeat (`\"aabb\"`) → returns `-1`.",
        "Single-character string (`\"z\"`) → returns `0`.",
        "Only the very last character is unique (`\"aabbz\"`) → returns `4`."
      ],
      commonMistake:
        "Starting the inner brute-force loop at `j = i + 1` instead of `j = 0` — that misses earlier duplicates and wrongly returns index `1` for `\"aa\"`."
    },

    /* ========================= QUESTION 20 ========================= */
    {
      number: 20,
      title: "Unique Number of Occurrences",
      difficulty: "Easy",
      statement:
        "Given an array of integers `arr`, return `true` if the **number of occurrences** of each distinct value in the array is **unique**, or `false` otherwise.",
      example: "Input:  arr = [1, 2, 2, 1, 1, 3]\nOutput: true\n\nExplanation: 1 appears 3 times, 2 appears 2 times, and 3 appears 1 time. The counts {3, 2, 1} are all distinct.",
      constraints: [
        "`1 <= arr.length <= 1000`",
        "`-1000 <= arr[i] <= 1000`"
      ],
      howToThink: [
        "**Notice the two-step phrasing:** First find *the number of occurrences* of each value → `HashMap<Integer, Integer>`. Then check if those *counts* contain any duplicates → `HashSet<Integer>`.",
        "**Compose Chapter 1 tools:** This combines *frequency counting* (`HashMap`) directly with *Contains Duplicate* (#1, `HashSet`).",
        "**Early return win:** Iterate through `counts.values()` and return `false` the moment `seenCounts.add(freq)` returns `false`."
      ],
      bruteForce: {
        approach:
          "Build a frequency map `counts` of each number in `arr`, copy all values into a `List<Integer>`, and compare every pair `(i, j)` of counts with nested loops to detect duplicates.",
        time: "O(n²)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Solution {
    public boolean uniqueOccurrences(int[] arr) {
        Map<Integer, Integer> counts = new HashMap<>();
        for (int num : arr) {
            counts.put(num, counts.getOrDefault(num, 0) + 1);
        }

        List<Integer> freqs = new ArrayList<>(counts.values());
        for (int i = 0; i < freqs.size(); i++) {
            for (int j = i + 1; j < freqs.size(); j++) {
                if (freqs.get(i).equals(freqs.get(j))) {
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
          "Count each value's frequency in a `HashMap<Integer, Integer>`. Then insert every frequency into a `HashSet<Integer>`; if `add()` ever returns `false`, two distinct numbers share the same count.",
        time: "O(n) average",
        space: "O(n)",
        code: `import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

class Solution {
    public boolean uniqueOccurrences(int[] arr) {
        Map<Integer, Integer> counts = new HashMap<>();
        for (int num : arr) {
            counts.put(num, counts.getOrDefault(num, 0) + 1);
        }

        Set<Integer> seenCounts = new HashSet<>();
        for (int freq : counts.values()) {
            if (!seenCounts.add(freq)) {
                return false;
            }
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Adding frequencies to a `HashSet` replaces the nested duplicate comparison over frequency values with `O(1)` average membership checks.",
        alternatives: [
          "**Checking uniqueness of values instead of counts:** Wrong question — duplicate values are expected and fine as long as their *frequencies* differ.",
          "**Sorting counts:** Runs in `O(k log k)` (where `k` is unique elements), slightly slower than `O(k)` with a `HashSet`."
        ],
        honestNote:
          "Because constraints bound `arr[i]` to `[-1000, 1000]`, you could also use `int[2001]` for frequencies with an offset of `+1000`, though `HashMap` works cleanly for any integer range."
      },
      dryRun: {
        setup: "Trace on `arr = [1, 2]`. Step 1 builds `counts = {1: 1, 2: 1}`. Step 2 checks `seenCounts = {}`:",
        columns: ["freq", "seenCounts before", "seenCounts.add(freq)", "Action"],
        rows: [
          ["1", "{}", "true", "`seenCounts = {1}`"],
          ["1", "{1}", "false", "Duplicate count! Return `false`"]
        ],
        result: "Returns `false` because both `1` and `2` occur once."
      },
      edgeCases: [
        "Single-element array `[7]` → one count `{1}`, returns `true`.",
        "All elements equal `[4, 4, 4]` → one distinct value with count `3`, returns `true`.",
        "Negative values `[-3, 0, 1, -3, 1, 1, 1, -3, 10, 0]` → `HashMap` handles negatives naturally without index offsets."
      ],
      commonMistake:
        "Using `freqs.get(i) == freqs.get(j)` on `List<Integer>` in Java — for counts `> 127`, `Integer` caching stops and `==` compares references instead of numeric values. Always use `.equals()` or unbox to `int`."
    },

    /* ========================= QUESTION 21 ========================= */
    {
      number: 21,
      title: "Design HashSet",
      difficulty: "Easy",
      statement:
        "Design a **HashSet** without using any built-in hash table libraries. Implement `add(key)`, `remove(key)`, and `contains(key)` for non-negative integer keys.",
      example: "Input:\n  MyHashSet set = new MyHashSet();\n  set.add(1);\n  set.add(2);\n  set.contains(1); // returns true\n  set.contains(3); // returns false\n  set.add(2);\n  set.contains(2); // returns true\n  set.remove(2);\n  set.contains(2); // returns false",
      constraints: [
        "`0 <= key <= 10^6`",
        "At most `10^4` calls will be made to `add`, `remove`, and `contains`."
      ],
      howToThink: [
        "**Understand how hashing actually works:** You cannot allocate a gigantic array for arbitrary keys, so map every key to a smaller bucket index via `hash(key) = key % capacity`.",
        "**Handle collisions cleanly:** Two different keys can land in the same bucket (e.g., `1` and `770` with capacity `769`). Store each bucket as a small linked list — this is called **separate chaining**.",
        "**Pick a prime bucket count:** Choosing a prime like `769` reduces clustering when keys share common factors (like multiples of `2`, `5`, or `10`).",
        "**Watch duplicates on `add`:** Check if `key` is already in its bucket before inserting so each key appears at most once."
      ],
      bruteForce: {
        approach:
          "Store all keys in a single `ArrayList<Integer>`. Every operation (`add`, `remove`, `contains`) linearly scans the list from start to finish.",
        time: "O(n) per operation (where n is stored keys)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.List;

class MyHashSet {
    private final List<Integer> data = new ArrayList<>();

    public void add(int key) {
        if (!data.contains(key)) {
            data.add(key);
        }
    }

    public void remove(int key) {
        data.remove(Integer.valueOf(key));
    }

    public boolean contains(int key) {
        return data.contains(key);
    }
}`
      },
      optimal: {
        approach:
          "Use **separate chaining**: an array of `769` bucket linked-list heads. Compute `idx = key % 769`, then walk only that short bucket chain to add (at head if absent), remove (unlink node), or check containment.",
        time: "O(1) average per operation (O(n) worst case if all keys collide)",
        space: "O(B + n) (B = 769 buckets, n = stored keys)",
        code: `class MyHashSet {
    private static class Node {
        int key;
        Node next;
        Node(int key, Node next) {
            this.key = key;
            this.next = next;
        }
    }

    private static final int SIZE = 769; // Prime reduces collision clustering
    private final Node[] buckets;

    public MyHashSet() {
        buckets = new Node[SIZE];
    }

    private int hash(int key) {
        return key % SIZE;
    }

    public void add(int key) {
        if (contains(key)) return;
        int idx = hash(key);
        buckets[idx] = new Node(key, buckets[idx]);
    }

    public void remove(int key) {
        int idx = hash(key);
        Node curr = buckets[idx];
        Node prev = null;
        while (curr != null) {
            if (curr.key == key) {
                if (prev == null) {
                    buckets[idx] = curr.next;
                } else {
                    prev.next = curr.next;
                }
                return;
            }
            prev = curr;
            curr = curr.next;
        }
    }

    public boolean contains(int key) {
        int idx = hash(key);
        Node curr = buckets[idx];
        while (curr != null) {
            if (curr.key == key) return true;
            curr = curr.next;
        }
        return false;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Hashing into `769` independent buckets shrinks each linear scan from `n` elements down to roughly `n / 769` elements on average.",
        alternatives: [
          "**Direct boolean array `new boolean[1_000_001]`:** Gives strict `O(1)` time here only because `key <= 10^6`, but wastes 1 MB even for 5 keys and interviewers almost always reject it as avoiding hashing.",
          "**Single `ArrayList`:** Degrades to `O(n)` per call, slow when operations reach `10^4`."
        ],
        honestNote:
          "In a production hash set (like Java's `HashSet`), the table **resizes** (doubles capacity and rehashes) once the load factor (`n / capacity`) crosses ~0.75 so operations stay `O(1)` even for millions of keys."
      },
      dryRun: {
        setup: "Trace with `SIZE = 769` starting from empty buckets. Show how colliding keys `1` and `770` behave:",
        columns: ["Operation", "hash(key)", "Bucket 1 list after", "Return"],
        rows: [
          ["add(1)", "1 % 769 = 1", "`[1]`", "void"],
          ["add(770)", "770 % 769 = 1", "`[770 -> 1]`", "void"],
          ["contains(1)", "1", "`[770 -> 1]`", "`true`"],
          ["add(770)", "1", "`[770 -> 1]` (already present)", "void"],
          ["remove(770)", "1", "`[1]` (head moved)", "void"],
          ["contains(770)", "1", "`[1]`", "`false`"]
        ],
        result: "Both colliding keys coexist cleanly, and removing the head preserves `1`."
      },
      edgeCases: [
        "Adding a key that already exists → prevented by `if (contains(key)) return;`, avoiding duplicate nodes.",
        "Removing a key that does not exist or from an empty bucket → loop exits safely with no exception.",
        "Key `0` and maximum key `1000000` → valid non-negative remainders with `key % SIZE`."
      ],
      commonMistake:
        "Forgetting to handle `prev == null` when removing the **first node** in a bucket chain — which either throws a `NullPointerException` or leaves the removed key stuck at `buckets[idx]`."
    },

    /* ========================= QUESTION 22 ========================= */
    {
      number: 22,
      title: "Design HashMap",
      difficulty: "Easy",
      statement:
        "Design a **HashMap** without using any built-in hash table libraries. Implement `put(key, value)` (insert or update), `get(key)` (return value or `-1` if absent), and `remove(key)` for non-negative integer keys and values.",
      example: "Input:\n  MyHashMap map = new MyHashMap();\n  map.put(1, 10);\n  map.put(2, 20);\n  map.get(1);    // returns 10\n  map.get(3);    // returns -1\n  map.put(2, 99);\n  map.get(2);    // returns 99\n  map.remove(2);\n  map.get(2);    // returns -1",
      constraints: [
        "`0 <= key, value <= 10^6`",
        "At most `10^4` calls will be made to `put`, `get`, and `remove`."
      ],
      howToThink: [
        "**Direct upgrade from #21:** This is *Design HashSet* (#21) where each linked-list node carries both a `key` **and** a `value`.",
        "**Update on duplicate key:** In `put(key, value)`, first walk the bucket chain. If `key` already exists, overwrite `curr.value = value` and return; otherwise prepend a new node.",
        "**Sentinel return value:** Return `-1` from `get(key)` when the key is not present in its bucket chain.",
        "**Negative key bonus tip:** Even though constraints guarantee `key >= 0`, mention `(key % SIZE + SIZE) % SIZE` in interviews for general integer keys."
      ],
      bruteForce: {
        approach:
          "Store `[key, value]` pairs in a single `ArrayList<int[]>`. Every `put`, `get`, and `remove` scans the entire list looking for a matching key.",
        time: "O(n) per operation",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.List;

class MyHashMap {
    private final List<int[]> entries = new ArrayList<>();

    public void put(int key, int value) {
        for (int[] pair : entries) {
            if (pair[0] == key) {
                pair[1] = value;
                return;
            }
        }
        entries.add(new int[] { key, value });
    }

    public int get(int key) {
        for (int[] pair : entries) {
            if (pair[0] == key) return pair[1];
        }
        return -1;
    }

    public void remove(int key) {
        for (int i = 0; i < entries.size(); i++) {
            if (entries.get(i)[0] == key) {
                entries.remove(i);
                return;
            }
        }
    }
}`
      },
      optimal: {
        approach:
          "Use **separate chaining** with an array of `769` buckets of `(key, value)` linked-list nodes. Hash each key with `key % 769` so `put`, `get`, and `remove` only traverse one short bucket chain.",
        time: "O(1) average per operation (O(n) worst case if all keys collide)",
        space: "O(B + n) (B = 769 buckets, n = stored key-value pairs)",
        code: `class MyHashMap {
    private static class Node {
        int key;
        int value;
        Node next;
        Node(int key, int value, Node next) {
            this.key = key;
            this.value = value;
            this.next = next;
        }
    }

    private static final int SIZE = 769;
    private final Node[] buckets;

    public MyHashMap() {
        buckets = new Node[SIZE];
    }

    private int hash(int key) {
        return key % SIZE;
    }

    public void put(int key, int value) {
        int idx = hash(key);
        Node curr = buckets[idx];
        while (curr != null) {
            if (curr.key == key) {
                curr.value = value;
                return;
            }
            curr = curr.next;
        }
        buckets[idx] = new Node(key, value, buckets[idx]);
    }

    public int get(int key) {
        int idx = hash(key);
        Node curr = buckets[idx];
        while (curr != null) {
            if (curr.key == key) return curr.value;
            curr = curr.next;
        }
        return -1;
    }

    public void remove(int key) {
        int idx = hash(key);
        Node curr = buckets[idx];
        Node prev = null;
        while (curr != null) {
            if (curr.key == key) {
                if (prev == null) {
                    buckets[idx] = curr.next;
                } else {
                    prev.next = curr.next;
                }
                return;
            }
            prev = curr;
            curr = curr.next;
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Splitting entries across `769` buckets reduces lookup/update/delete work from scanning all `n` entries to scanning only the keys that share the same hash bucket.",
        alternatives: [
          "**Huge direct array `new int[1_000_001]` filled with `-1`:** Only works because keys and values are small and non-negative; wastes megabytes and skips the real hashing design interviewers want to see.",
          "**Open addressing (linear probing):** Stores everything in one flat array with no linked-list pointers, though deletion requires careful tombstone markers."
        ],
        honestNote:
          "Just like `MyHashSet`, mentioning dynamic **rehashing** when load factor exceeds ~0.75 shows strong interview depth even if the prompt does not require resizing."
      },
      dryRun: {
        setup: "Trace with `SIZE = 769` starting empty, including a collision (`1` and `770`) and an update:",
        columns: ["Operation", "Bucket 1 after", "Return"],
        rows: [
          ["put(1, 10)", "`[(1:10)]`", "void"],
          ["put(770, 20)", "`[(770:20) -> (1:10)]`", "void"],
          ["put(1, 99)", "`[(770:20) -> (1:99)]` (updated!)", "void"],
          ["get(1)", "`[(770:20) -> (1:99)]`", "`99`"],
          ["remove(1)", "`[(770:20)]`", "void"],
          ["get(1)", "`[(770:20)]`", "`-1`"]
        ],
        result: "Updates replace the value in place rather than inserting a duplicate node."
      },
      edgeCases: [
        "Storing value `0` → works accurately since `-1` is used as the missing sentinel, not `0`.",
        "Calling `put` repeatedly on the same key → overwrites existing node's `value` in place.",
        "Removing a key absent from a non-empty colliding bucket → leaves all other nodes intact."
      ],
      commonMistake:
        "Prepending a new node in `put(key, value)` without first checking whether `key` already exists in the bucket — which makes `get(key)` return the old or shadowed value after a removal."
    },

    /* ========================= QUESTION 23 ========================= */
    {
      number: 23,
      title: "Group Anagrams",
      difficulty: "Medium",
      statement:
        "Given an array of strings `strs`, group all **anagrams** together. You may return the grouped lists in any order.",
      example: "Input:  strs = [\"eat\", \"tea\", \"tan\", \"ate\", \"nat\", \"bat\"]\nOutput: [[\"eat\", \"tea\", \"ate\"], [\"tan\", \"nat\"], [\"bat\"]]\n\nExplanation: Strings with the exact same letter frequencies end up in the same group.",
      constraints: [
        "`1 <= strs.length <= 10^4`",
        "`0 <= strs[i].length <= 100`",
        "`strs[i]` consists of lowercase English letters `'a'`–`'z'`."
      ],
      howToThink: [
        "**Look for a canonical signature:** Every anagram must produce the **exact same HashMap key**, while non-anagrams must produce **different keys**.",
        "**Two signature options:**\n  1. Sort the string's characters (`\"eat\"` → `\"aet\"`), which costs `O(k log k)` per word.\n  2. Count its 26 letters and serialize the counts (`\"#1#0#0#0#1...\"`), which costs only `O(k)` per word!",
        "**Why include a separator like `'#'`?** Without a delimiter, counts `[1, 11]` and `[11, 1]` would both serialize to `\"111\"` and falsely collide!",
        "**Group using `computeIfAbsent`:** `groups.computeIfAbsent(key, k -> new ArrayList<>()).add(word);` keeps Java code crisp and readable."
      ],
      bruteForce: {
        approach:
          "Track a `used[]` boolean array. For each unused string `strs[i]`, start a new group and scan all later unused strings `strs[j]`, adding `strs[j]` if it is an anagram of `strs[i]` (checked via `int[26]` frequency comparison).",
        time: "O(n² * k) (where n = number of words, k = max word length)",
        space: "O(n * k) (for the output groups)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        boolean[] used = new boolean[strs.length];
        List<List<String>> result = new ArrayList<>();

        for (int i = 0; i < strs.length; i++) {
            if (used[i]) continue;
            List<String> group = new ArrayList<>();
            group.add(strs[i]);
            used[i] = true;

            for (int j = i + 1; j < strs.length; j++) {
                if (!used[j] && isAnagram(strs[i], strs[j])) {
                    group.add(strs[j]);
                    used[j] = true;
                }
            }
            result.add(group);
        }
        return result;
    }

    private boolean isAnagram(String a, String b) {
        if (a.length() != b.length()) return false;
        int[] freq = new int[26];
        for (int i = 0; i < a.length(); i++) {
            freq[a.charAt(i) - 'a']++;
            freq[b.charAt(i) - 'a']--;
        }
        for (int c : freq) {
            if (c != 0) return false;
        }
        return true;
    }
}`
      },
      optimal: {
        approach:
          "Convert each string into a delimiter-separated frequency signature built from `int[26]` (e.g., `'#'` before each count). Use that signature as the key in a `HashMap<String, List<String>>`, grouping all matching words in one pass.",
        time: "O(n * k) (n = number of strings, k = max string length)",
        space: "O(n * k)",
        code: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> groups = new HashMap<>();

        for (String word : strs) {
            int[] freq = new int[26];
            for (int i = 0; i < word.length(); i++) {
                freq[word.charAt(i) - 'a']++;
            }

            StringBuilder keyBuilder = new StringBuilder();
            for (int count : freq) {
                keyBuilder.append('#').append(count);
            }
            String key = keyBuilder.toString();

            groups.computeIfAbsent(key, k -> new ArrayList<>()).add(word);
        }
        return new ArrayList<>(groups.values());
    }
}`
      },
      whyThisPattern: {
        removes:
          "Mapping every word directly to its canonical frequency signature removes all pairwise comparisons between words, dropping `O(n² * k)` down to `O(n * k)`.",
        alternatives: [
          "**Sorted-string key (`Arrays.sort(chars)`):** Very clean and handles Unicode automatically, taking `O(n * k log k)`. Slightly slower asymptotically when `k` is large, though often faster in Java for very short words.",
          "**Multiplying prime numbers per letter:** Risky due to `int`/`long` overflow on words up to length 100."
        ],
        honestNote:
          "In an interview, explicitly mention both the **sorted key (`O(n * k log k)`)** and the **frequency signature (`O(n * k)`)** — and explain that `'#'` delimiters avoid collisions when counts reach two digits."
      },
      dryRun: {
        setup: "Trace on `strs = [\"eat\", \"tea\", \"bat\"]` (showing only non-zero letter counts for readability).",
        columns: ["word", "Signature (non-zero counts)", "groups after"],
        rows: [
          ["\"eat\"", "`a:1, e:1, t:1`", "`{a1e1t1: [\"eat\"]}`"],
          ["\"tea\"", "`a:1, e:1, t:1`", "`{a1e1t1: [\"eat\", \"tea\"]}`"],
          ["\"bat\"", "`a:1, b:1, t:1`", "`{a1e1t1: [\"eat\", \"tea\"], a1b1t1: [\"bat\"]}`"]
        ],
        result: "Returns `[[\"eat\", \"tea\"], [\"bat\"]]`."
      },
      edgeCases: [
        "Empty strings `[\"\", \"\"]` → both produce the all-zero signature and group into `[[\"\", \"\"]]`.",
        "Single string `[\"a\"]` → returns `[[\"a\"]]`.",
        "Long strings with double-digit letter counts (e.g., 10 `'a'`s and 1 `'b'`) → `#10#1` stays distinct from `#1#10` because of delimiters."
      ],
      commonMistake:
        "Concatenating `freq` digits without a separator (`\"110\"` instead of `\"#1#10\"` vs `\"#11#0\"`) — or trying to use `int[]` directly as a `HashMap` key (Java arrays hash by memory reference, not contents!)."
    },

    /* ========================= QUESTION 24 ========================= */
    {
      number: 24,
      title: "Top K Frequent Elements",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums` and an integer `k`, return the `k` **most frequent** elements. You may return the answer in any order, and it is guaranteed that the answer is unique.",
      example: "Input:  nums = [1, 1, 1, 2, 2, 3], k = 2\nOutput: [1, 2]\n\nExplanation: 1 occurs 3 times, 2 occurs 2 times, and 3 occurs 1 time. The top 2 are 1 and 2.",
      constraints: [
        "`1 <= nums.length <= 10^5`",
        "`-10^4 <= nums[i] <= 10^4`",
        "`1 <= k <=` number of unique elements in `nums`."
      ],
      howToThink: [
        "**Step 1 is obvious:** Count how many times each value appears using a `HashMap<Integer, Integer>`.",
        "**Now spot the hidden bound:** No element can ever appear more than `nums.length` times! That means every possible frequency lives inside `1 .. n`.",
        "**Reach Bucket Sort (`O(n)`):** Create an array of buckets `List<Integer>[] buckets = new List[n + 1]`, where `buckets[f]` holds all numbers that appeared **exactly `f` times**.",
        "**Collect from the right:** Walk `f` from `n` down to `1`, copying elements out of each non-null bucket until you have collected `k` elements."
      ],
      bruteForce: {
        approach:
          "Count frequencies in a `HashMap<Integer, Integer>`. Put all unique keys into a `List<Integer>`, sort the list in descending order of frequency, and take the first `k` elements.",
        time: "O(n log n)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> freq = new HashMap<>();
        for (int num : nums) {
            freq.put(num, freq.getOrDefault(num, 0) + 1);
        }

        List<Integer> unique = new ArrayList<>(freq.keySet());
        unique.sort((a, b) -> freq.get(b) - freq.get(a));

        int[] result = new int[k];
        for (int i = 0; i < k; i++) {
            result[i] = unique.get(i);
        }
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Count frequencies with a `HashMap`, then place each unique number into `buckets[count]` (**Bucket Sort**). Scan `buckets` backwards from `nums.length` down to `1` and stop as soon as `k` elements are collected.",
        time: "O(n) average",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Solution {
    @SuppressWarnings("unchecked")
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> freq = new HashMap<>();
        for (int num : nums) {
            freq.put(num, freq.getOrDefault(num, 0) + 1);
        }

        List<Integer>[] buckets = new List[nums.length + 1];
        for (Map.Entry<Integer, Integer> entry : freq.entrySet()) {
            int count = entry.getValue();
            if (buckets[count] == null) {
                buckets[count] = new ArrayList<>();
            }
            buckets[count].add(entry.getKey());
        }

        int[] result = new int[k];
        int idx = 0;
        for (int f = buckets.length - 1; f >= 1 && idx < k; f--) {
            if (buckets[f] != null) {
                for (int num : buckets[f]) {
                    result[idx++] = num;
                    if (idx == k) break;
                }
            }
        }
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Bucket Sort uses the fact that frequencies are strictly bounded by `1..n` to place numbers directly at their frequency index — eliminating the `O(n log n)` comparison sort completely.",
        alternatives: [
          "**Sorting unique keys (`O(n log n)`):** Simple and fine for small inputs, but slower than the linear `O(n)` target.",
          "**Sorting the original `nums` array first:** Still `O(n log n)` and then requires extra work to count and sort runs by length."
        ],
        honestNote:
          "A **Min-Heap** of size `k` (Chapter 14) solves this in `O(n log k)` time and `O(n + k)` space, which is useful when streaming data — but **Bucket Sort** achieves true `O(n)` time with only Chapter 1 tools!"
      },
      dryRun: {
        setup: "Trace on `nums = [1, 1, 1, 2, 2, 3]`, `k = 2`. Frequency map: `{1: 3, 2: 2, 3: 1}`.",
        columns: ["Phase", "Index / f", "Bucket contents", "Action"],
        rows: [
          ["Build", "count = 3", "`buckets[3] = [1]`", "Add `1`"],
          ["Build", "count = 2", "`buckets[2] = [2]`", "Add `2`"],
          ["Build", "count = 1", "`buckets[1] = [3]`", "Add `3`"],
          ["Scan", "f = 6..4", "`null`", "Skip"],
          ["Scan", "f = 3", "`[1]`", "`result[0] = 1` (`idx = 1`)"],
          ["Scan", "f = 2", "`[2]`", "`result[1] = 2` (`idx = 2 == k`, stop!)"]
        ],
        result: "Returns `[1, 2]`."
      },
      edgeCases: [
        "Single-element array `nums = [9]`, `k = 1` → `buckets` has length `2`, `buckets[1] = [9]`, returns `[9]`.",
        "All elements identical `[5, 5, 5, 5]`, `k = 1` → frequency equals `nums.length`, so `new List[nums.length + 1]` is essential to avoid out-of-bounds!",
        "Tied frequencies outside the top `k` → safe because the problem guarantees a unique top-`k` answer."
      ],
      commonMistake:
        "Allocating `new List[nums.length]` instead of `new List[nums.length + 1]` — which throws `ArrayIndexOutOfBoundsException` when every element in `nums` is the same and its frequency equals `nums.length`."
    },

    /* ========================= QUESTION 25 ========================= */
    {
      number: 25,
      title: "Encode and Decode Strings",
      difficulty: "Medium",
      statement:
        "Design an algorithm to **encode** a list of strings into a single string, and **decode** that single string back into the exact original list of strings. Strings may contain **any** character — including spaces, symbols, digits, empty strings, and whatever delimiter you might be tempted to pick.",
      example: "Input:  strs = [\"lint\", \"code\", \"love\", \"you\"]\nEncoded: \"4#lint4#code4#love3#you\"\nDecoded: [\"lint\", \"code\", \"love\", \"you\"]\n\nExplanation: Each string is prefixed with its length and '#'. Even if a string itself contains \"4#\", the decoder jumps strictly by character count.",
      constraints: [
        "`0 <= strs.length <= 200`",
        "`0 <= strs[i].length <= 200`",
        "`strs[i]` may contain any valid UTF-16 / ASCII character (including `'#'`, digits, newlines, or empty strings)."
      ],
      howToThink: [
        "**Why naive delimiters fail:** Joining with `\",\"` or `\"#\"` breaks the instant a string itself contains that character (like `\"a#b\"`).",
        "**Think like a network protocol:** Real binary protocols send **length + payload**. If you write `<length>#<string>`, the decoder never has to guess where a string ends!",
        "**Why can `#` safely appear inside the payload?** Once the decoder reads the integer `len` before the first `#`, it blindly slices the next `len` characters — whatever symbols lie inside those `len` characters are treated purely as data.",
        "**Edge check:** Empty list `[]` encodes to `\"\"` and decodes to `[]`. A list containing one empty string `[\"\"]` encodes to `\"0#\"` and decodes to `[\"\"]` — zero ambiguity!"
      ],
      bruteForce: {
        approach:
          "Use **length-prefix framing**: for every string `s`, append `s.length() + \"#\" + s`. To decode, read digits up to the next `'#'` to get `len`, slice exactly the next `len` characters as one string, and jump the cursor past that slice.",
        alreadyOptimal: true,
        alreadyOptimalNote:
          "Every character of every string must be written during `encode` and read during `decode`, so single-pass length-prefixing (`O(L)` time and `O(L)` space, where `L` is total characters across all strings) is already theoretically optimal.",
        time: "O(L) (where L is total characters across all strings)",
        space: "O(L)",
        code: `import java.util.ArrayList;
import java.util.List;

public class Codec {
    public String encode(List<String> strs) {
        StringBuilder sb = new StringBuilder();
        for (String s : strs) {
            sb.append(s.length()).append('#').append(s);
        }
        return sb.toString();
    }

    public List<String> decode(String s) {
        List<String> result = new ArrayList<>();
        int i = 0;
        while (i < s.length()) {
            int j = i;
            while (s.charAt(j) != '#') {
                j++;
            }
            int len = Integer.parseInt(s.substring(i, j));
            int start = j + 1;
            result.add(s.substring(start, start + len));
            i = start + len;
        }
        return result;
    }
}`
      },
      optimal: {
        sameAsBrute: true,
        note:
          "The length-prefix framing in the **Brute Force** tab is already the gold-standard optimal solution: `O(L)` time, `O(L)` space, stateless, and handles every possible character including `'#'`, digits, and empty strings."
      },
      whyThisPattern: {
        removes:
          "Length-prefixing completely removes the need for escape sequences or scanning for a special closing delimiter inside the string payload.",
        alternatives: [
          "**Plain delimiter (`String.join(\",\", strs)`):** Immediately broken by any input containing the delimiter.",
          "**Escaping special characters (e.g., doubling `\\` and `,`):** Works, but doubles storage for adversarial inputs and is much easier to get wrong on edge cases like trailing backslashes.",
          "**Using a rare Unicode character as separator:** Fragile — the prompt explicitly allows any valid character."
        ],
        honestNote:
          "Some solutions write a fixed 4-byte length header instead of decimal digits + `'#'`. Both are `O(L)` and conceptually identical; `<length>#` is cleaner to trace by hand in an interview."
      },
      dryRun: {
        setup: "Trace `decode` on `s = \"3#a#b0#2#12\"` (originally `[\"a#b\", \"\", \"12\"]`).",
        columns: ["i before", "j (at '#')", "len", "Extracted string", "i after"],
        rows: [
          ["0", "1", "3", "`s.substring(2, 5)` = `\"a#b\"`", "5"],
          ["5", "6", "0", "`s.substring(7, 7)` = `\"\"`", "7"],
          ["7", "8", "2", "`s.substring(9, 11)` = `\"12\"`", "11 (done)"]
        ],
        result: "Returns `[\"a#b\", \"\", \"12\"]` — untouched `'#'`, empty string, and digits!"
      },
      edgeCases: [
        "Empty list `[]` → encodes to `\"\"`, `decode` skips the `while` loop and returns `[]`.",
        "List with empty strings `[\"\", \"\"]` → encodes to `\"0#0#\"`, decodes to `[\"\", \"\"]`.",
        "Multi-digit string lengths (e.g., length `120`) → inner `while` loop scans all digits until `'#'`."
      ],
      commonMistake:
        "Using `s.split(\"#\")` in `decode` — which shatters both payloads that contain `'#'` and length headers that have digits adjacent to content."
    },

    /* ========================= QUESTION 26 ========================= */
    {
      number: 26,
      title: "Valid Sudoku",
      difficulty: "Medium",
      statement:
        "Determine if a `9 × 9` Sudoku board is **valid**. Only the **filled cells** (digits `'1'`–`'9'`, not `'.'`) need to be validated against three rules:\n1. Each row contains no duplicate digits.\n2. Each column contains no duplicate digits.\n3. Each of the nine `3 × 3` sub-boxes contains no duplicate digits.",
      example: "Input:  9x9 board where row 0 is ['5','3','.','.','7','.','.','.','.'] ...\nOutput: true\n\nExplanation: No filled digit repeats in its row, column, or 3x3 sub-box. (You do NOT need to solve the Sudoku!)",
      constraints: [
        "`board.length == 9` and `board[i].length == 9`",
        "`board[i][j]` is a digit `'1'`–`'9'` or `'.'`."
      ],
      howToThink: [
        "**Read carefully:** You are only checking whether the **current** filled cells conflict — you do NOT have to check if the puzzle is solvable.",
        "**Map every cell `(r, c)` to its 3×3 box index:** Integer division groups rows `0–2`, `3–5`, `6–8` into `r / 3` (`0, 1, 2`), and similarly `c / 3`. So `box = (r / 3) * 3 + (c / 3)` uniquely numbers all 9 boxes from `0` to `8`!",
        "**Replace `HashSet`s with tiny boolean grids:** Since digits are strictly `'1'`–`'9'`, three `boolean[9][9]` arrays (`rows`, `cols`, `boxes`) check duplicates in true `O(1)` with zero object allocation.",
        "**Single pass:** Visit every cell once; skip `'.'`; if the digit is already flagged in its row, column, or box, return `false` immediately."
      ],
      bruteForce: {
        approach:
          "Validate all 9 rows separately with a `HashSet`, then all 9 columns with a `HashSet`, then all 9 `3 × 3` sub-boxes using nested offset loops.",
        time: "O(1) (fixed 9x9 board; generalized O(n²) for n×n)",
        space: "O(1) (fixed size 9 set; generalized O(n))",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public boolean isValidSudoku(char[][] board) {
        // Check rows
        for (int r = 0; r < 9; r++) {
            Set<Character> seen = new HashSet<>();
            for (int c = 0; c < 9; c++) {
                char ch = board[r][c];
                if (ch != '.' && !seen.add(ch)) return false;
            }
        }
        // Check columns
        for (int c = 0; c < 9; c++) {
            Set<Character> seen = new HashSet<>();
            for (int r = 0; r < 9; r++) {
                char ch = board[r][c];
                if (ch != '.' && !seen.add(ch)) return false;
            }
        }
        // Check 3x3 boxes
        for (int br = 0; br < 9; br += 3) {
            for (int bc = 0; bc < 9; bc += 3) {
                Set<Character> seen = new HashSet<>();
                for (int r = br; r < br + 3; r++) {
                    for (int c = bc; c < bc + 3; c++) {
                        char ch = board[r][c];
                        if (ch != '.' && !seen.add(ch)) return false;
                    }
                }
            }
        }
        return true;
    }
}`
      },
      optimal: {
        approach:
          "Scan the board **once**, tracking seen digits in three `boolean[9][9]` arrays: `rows[r][d]`, `cols[c][d]`, and `boxes[box][d]` where `box = (r / 3) * 3 + (c / 3)` and `d = ch - '1'`. Return `false` on the very first collision.",
        time: "O(1) (fixed 9×9 = 81 cells; generalized O(n²))",
        space: "O(1) (three 9×9 boolean grids; generalized O(n²))",
        code: `class Solution {
    public boolean isValidSudoku(char[][] board) {
        boolean[][] rows = new boolean[9][9];
        boolean[][] cols = new boolean[9][9];
        boolean[][] boxes = new boolean[9][9];

        for (int r = 0; r < 9; r++) {
            for (int c = 0; c < 9; c++) {
                char ch = board[r][c];
                if (ch == '.') continue;

                int d = ch - '1';
                int box = (r / 3) * 3 + (c / 3);

                if (rows[r][d] || cols[c][d] || boxes[box][d]) {
                    return false;
                }
                rows[r][d] = true;
                cols[c][d] = true;
                boxes[box][d] = true;
            }
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Using `rows`, `cols`, and `boxes` simultaneously collapses three separate board traversals and 27 `HashSet` allocations into one tiny loop with direct array indexing.",
        alternatives: [
          "**String keys in one `HashSet` (e.g., `\"5 in row 0\"`):** Readable, but allocates hundreds of strings and boxes lookups.",
          "**Bitmasks (`int[9]` for rows, cols, boxes):** Even tighter memory than `boolean[9][9]`, using bit `1 << d` per digit — great optional follow-up."
        ],
        honestNote:
          "For fixed `9 × 9`, both brute force and optimal are technically `O(1)` time and space. In interviews, clarify what `O(n²)` means for a generalized `n × n` board, and highlight how `(r / 3) * 3 + (c / 3)` computes box indices cleanly."
      },
      dryRun: {
        setup: "Trace box-index math and conflict detection on sample cells:",
        columns: ["Cell (r, c)", "ch", "d = ch - '1'", "box = (r/3)*3 + (c/3)", "Status"],
        rows: [
          ["(0, 0)", "'5'", "4", "0", "Mark `rows[0][4]`, `cols[0][4]`, `boxes[0][4]`"],
          ["(1, 2)", "'5'", "4", "0", "`boxes[0][4]` already `true` → return `false`!"],
          ["(4, 7)", "'9'", "8", "`1*3 + 2 = 5`", "Example showing middle-right box 5"]
        ],
        result: "Returns `false` immediately when the duplicate `'5'` appears inside box 0."
      },
      edgeCases: [
        "Completely empty board (all `'.'`) → skips every cell and returns `true`.",
        "Valid row & column, duplicate only inside the same `3 × 3` box → caught by `boxes[box][d]`.",
        "Digit `'9'` → maps to `d = '9' - '1' = 8`, safely inside `[0, 8]`."
      ],
      commonMistake:
        "Subtracting `'0'` instead of `'1'` (`int d = ch - '0'`), which gives `d = 9` for `'9'` and triggers `ArrayIndexOutOfBoundsException` on `boolean[9][9]`."
    },

    /* ========================= QUESTION 27 ========================= */
    {
      number: 27,
      title: "Longest Consecutive Sequence",
      difficulty: "Medium",
      statement:
        "Given an unsorted array of integers `nums`, return the length of the **longest consecutive elements sequence** (numbers like `1, 2, 3, 4` regardless of their positions in `nums`). Your algorithm must run in **`O(n)`** time.",
      example: "Input:  nums = [100, 4, 200, 1, 3, 2]\nOutput: 4\n\nExplanation: The longest consecutive sequence is [1, 2, 3, 4], so its length is 4.",
      constraints: [
        "`0 <= nums.length <= 10^5`",
        "`-10^9 <= nums[i] <= 10^9`"
      ],
      howToThink: [
        "**Why sorting is too slow:** Sorting puts consecutive numbers next to each other in `O(n log n)`, but the prompt specifically requires `O(n)`.",
        "**Put everything in a `HashSet`:** That gives `O(1)` average lookup to ask *\"does `x + 1` exist?\"* and automatically removes duplicates.",
        "**The golden trick — only start at true sequence starts!** If you count forward from `2`, `3`, and `4`, you waste time re-tracing `[1, 2, 3, 4]`. Instead, **only start counting from `num` when `num - 1` is NOT in the set**!",
        "**Prove it is `O(n)`:** Every number in the set is walked through by the inner `while` loop **at most once** across the entire algorithm."
      ],
      bruteForce: {
        approach:
          "For every number `num` in `nums`, repeatedly search the entire array linearly for `num + 1`, `num + 2`, ... until a number is missing. Track the longest streak found.",
        time: "O(n³) (worst case with consecutive array)",
        space: "O(1)",
        code: `class Solution {
    public int longestConsecutive(int[] nums) {
        int longest = 0;

        for (int num : nums) {
            int curr = num;
            int streak = 1;
            while (contains(nums, curr + 1)) {
                curr++;
                streak++;
            }
            longest = Math.max(longest, streak);
        }
        return longest;
    }

    private boolean contains(int[] nums, int target) {
        for (int val : nums) {
            if (val == target) return true;
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Insert all values into a `HashSet<Integer>`. Iterate through the **set** (so duplicates are never retried). Whenever `!set.contains(num - 1)`, `num` is the start of a sequence — walk forward with `curr++` while `set.contains(curr + 1)` and update `longest`.",
        time: "O(n) average",
        space: "O(n)",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int num : nums) {
            set.add(num);
        }

        int longest = 0;
        for (int num : set) {
            // Only begin counting at the true start of a sequence
            if (!set.contains(num - 1)) {
                int curr = num;
                int streak = 1;

                while (set.contains(curr + 1)) {
                    curr++;
                    streak++;
                }
                longest = Math.max(longest, streak);
            }
        }
        return longest;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The `HashSet` eliminates linear scanning for `curr + 1`, and the `!set.contains(num - 1)` guard eliminates re-scanning sequences from middle elements.",
        alternatives: [
          "**Sorting + single pass:** `O(n log n)` time, `O(1)` extra space (if mutating input). Good backup if memory is forbidden, and remember to skip duplicates during the scan!",
          "**Without the `!set.contains(num - 1)` guard:** Even with a `HashSet`, starting from every element drops back to `O(n²)` on `[1, 2, 3, ..., n]`."
        ],
        honestNote:
          "Iterating over `for (int num : set)` instead of `for (int num : nums)` is crucial — if `nums` contains `50,000` copies of `1` followed by `2..50,000`, iterating `nums` would re-walk the entire streak `50,000` times (`O(n²)`)!"
      },
      dryRun: {
        setup: "Trace on `nums = [100, 4, 200, 1, 3, 2]`. `set = {1, 2, 3, 4, 100, 200}`.",
        columns: ["num (from set)", "num - 1 in set?", "Action", "longest"],
        rows: [
          ["100", "No (99 absent)", "Count `100` (101 absent) → streak 1", "1"],
          ["4", "Yes (3 present)", "Skip!", "1"],
          ["200", "No (199 absent)", "Count `200` → streak 1", "1"],
          ["1", "No (0 absent)", "Count `1 -> 2 -> 3 -> 4` → streak 4", "4"],
          ["3", "Yes (2 present)", "Skip!", "4"],
          ["2", "Yes (1 present)", "Skip!", "4"]
        ],
        result: "Returns `4`."
      },
      edgeCases: [
        "Empty array `[]` → returns `0`.",
        "Duplicates inside a streak `[1, 2, 0, 1]` → `set = {0, 1, 2}` yields streak length `3` (duplicates do not inflate length).",
        "Negative values `[-3, -2, -1, 0, 1]` → handled cleanly, returns `5`."
      ],
      commonMistake:
        "Looping over `for (int num : nums)` instead of `for (int num : set)` — when the start of a long streak appears many times in `nums`, it causes a Time Limit Exceeded by re-counting that same streak repeatedly."
    },

    /* ========================= QUESTION 28 ========================= */
    {
      number: 28,
      title: "Find All Duplicates in an Array",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums` of length `n` where every integer is in the range **`[1, n]`** and each integer appears **once or twice**, return an array of all integers that appear **twice**. Solve it in **`O(n)`** time and **`O(1)` extra space** (excluding the output list).",
      example: "Input:  nums = [4, 3, 2, 7, 8, 2, 3, 1]\nOutput: [2, 3]\n\nExplanation: Both 2 and 3 appear twice in the array.",
      constraints: [
        "`n == nums.length`",
        "`1 <= n <= 10^5`",
        "`1 <= nums[i] <= n`",
        "Each element in `nums` appears once or twice."
      ],
      howToThink: [
        "**Stare at the constraint `1 <= nums[i] <= n`:** Every value maps cleanly onto a valid array index `idx = value - 1` (`0 .. n - 1`)!",
        "**Use the input array as its own `HashSet`:** Since all input numbers are strictly positive, we can **negate** `nums[idx]` to mark *\"we have already seen `idx + 1`\"* without losing the magnitude stored at `nums[idx]`!",
        "**Preserve the original value:** Always compute `int val = Math.abs(nums[i])` because an earlier element may have already flipped `nums[i]` negative.",
        "**Ask the interviewer:** *\"Am I allowed to mutate the input array?\"* If not, fall back to a `HashSet` (`O(n)` space)."
      ],
      bruteForce: {
        approach:
          "Use a `HashSet<Integer>` to track numbers seen so far. Whenever `seen.add(num)` returns `false`, add `num` to the result list.",
        time: "O(n) average",
        space: "O(n) (violates the O(1) extra space follow-up)",
        code: `import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

class Solution {
    public List<Integer> findDuplicates(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        List<Integer> result = new ArrayList<>();

        for (int num : nums) {
            if (!seen.add(num)) {
                result.add(num);
            }
        }
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Use **in-place sign marking**. For each value `val = Math.abs(nums[i])`, inspect index `idx = val - 1`. If `nums[idx]` is already negative, `val` has appeared before so record it; otherwise negate `nums[idx]` to mark it seen.",
        time: "O(n)",
        space: "O(1) extra space (excluding output list)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> findDuplicates(int[] nums) {
        List<Integer> result = new ArrayList<>();

        for (int i = 0; i < nums.length; i++) {
            int val = Math.abs(nums[i]);
            int idx = val - 1;

            if (nums[idx] < 0) {
                result.add(val);
            } else {
                nums[idx] = -nums[idx];
            }
        }
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Reusing the sign bit of each element inside `nums` itself replaces the external `HashSet`, keeping `O(n)` time while dropping extra space from `O(n)` down to `O(1)`.",
        alternatives: [
          "**Nested pair loops (`O(n²)` time, `O(1)` space):** Meets the space limit, but times out at `n = 10^5`.",
          "**Sorting (`O(n log n)` time):** Slower than `O(n)` and also mutates the array."
        ],
        honestNote:
          "If the array contains values outside `[1, n]`, negatives, or zeroes, sign marking **cannot** be used directly — a `HashSet` becomes the right tool."
      },
      dryRun: {
        setup: "Trace on `nums = [4, 3, 2, 7, 8, 2, 3, 1]`.",
        columns: ["i", "val = |nums[i]|", "idx = val - 1", "nums[idx] before", "Action"],
        rows: [
          ["0", "4", "3", "7 (> 0)", "Flip `nums[3] = -7`"],
          ["1", "3", "2", "2 (> 0)", "Flip `nums[2] = -2`"],
          ["2", "2", "1", "3 (> 0)", "Flip `nums[1] = -3`"],
          ["3", "7", "6", "3 (> 0)", "Flip `nums[6] = -3`"],
          ["4", "8", "7", "1 (> 0)", "Flip `nums[7] = -1`"],
          ["5", "2", "1", "-3 (< 0)", "Duplicate! Add `2`"],
          ["6", "3", "2", "-2 (< 0)", "Duplicate! Add `3`"],
          ["7", "1", "0", "4 (> 0)", "Flip `nums[0] = -4`"]
        ],
        result: "Returns `[2, 3]`."
      },
      edgeCases: [
        "No duplicates `[1]` → returns `[]`.",
        "Every number appears twice `[1, 1, 2, 2]` → returns `[1, 2]`.",
        "Input value equals `n` (like `8` in an 8-element array) → `idx = 8 - 1 = 7`, last valid index."
      ],
      commonMistake:
        "Forgetting `Math.abs(nums[i])` when reading `val` — once an earlier step negates `nums[i]`, using `nums[i] - 1` produces a negative index and throws `ArrayIndexOutOfBoundsException`."
    },

    /* ========================= QUESTION 29 ========================= */
    {
      number: 29,
      title: "Brick Wall",
      difficulty: "Medium",
      statement:
        "You have a rectangular brick wall represented as a list of rows `wall`, where each row is a list of brick widths summing to the same total width. Draw a **vertical line** from top to bottom (not along the far-left or far-right outer edges) that crosses the **fewest bricks**. Passing straight through the seam between two bricks does **not** count as crossing a brick.",
      example: "Input:  wall = [[1,2,2,1], [3,1,2], [1,3,2], [2,4], [3,1,2], [1,3,1,1]]\nOutput: 2\n\nExplanation: A vertical line at x = 4 hits seams in 4 out of 6 rows, so it only crosses 6 - 4 = 2 bricks.",
      constraints: [
        "`1 <= wall.length <= 10^4`",
        "`1 <= wall[i].length <= 10^4`",
        "Total bricks across all rows `<= 2 * 10^4`",
        "Sum of each row is identical and fits in a positive 32-bit `int` (up to `2^31 - 1`)."
      ],
      howToThink: [
        "**Flip the question:** Minimizing *bricks crossed* is identical to maximizing ***brick edges aligned*** at the same x-position: `minCrossed = totalRows - maxEdges`.",
        "**Why NOT loop over every x from `1` to `width - 1`?** Width can be up to `2^31 - 1`, so scanning every pixel coordinate is impossible!",
        "**Count only actual seam positions:** Walk each row keeping a running prefix sum `pos += row.get(i)` for `i = 0` to `row.size() - 2` (STOP before the last brick so we exclude the outer right wall!).",
        "**Store counts in a `HashMap`:** Increment `edgeCount.get(pos)` and track `maxEdges`."
      ],
      bruteForce: {
        approach:
          "Try every possible integer cut position `x` from `1` to `totalWidth - 1`. For each `x`, walk every row computing prefix sums to check whether `x` hits a seam or cuts through a brick, and keep the minimum crossed count.",
        time: "O(W * N) (where W = wall width up to 2^31, N = total bricks)",
        space: "O(1)",
        code: `import java.util.List;

class Solution {
    public int leastBricks(List<List<Integer>> wall) {
        int totalWidth = 0;
        for (int b : wall.get(0)) totalWidth += b;

        int minCrossed = wall.size();
        for (int x = 1; x < totalWidth; x++) {
            int crossed = 0;
            for (List<Integer> row : wall) {
                int pos = 0;
                boolean hitEdge = false;
                for (int i = 0; i < row.size() - 1; i++) {
                    pos += row.get(i);
                    if (pos == x) {
                        hitEdge = true;
                        break;
                    }
                }
                if (!hitEdge) crossed++;
            }
            minCrossed = Math.min(minCrossed, crossed);
        }
        return minCrossed;
    }
}`
      },
      optimal: {
        approach:
          "Use a `HashMap<Integer, Integer>` to count how many rows have an internal seam at each prefix-sum position `pos`. Exclude the last brick in each row so the outer right edge is never counted. Return `wall.size() - maxEdges`.",
        time: "O(N) average (where N is total number of bricks)",
        space: "O(M) (where M is distinct internal edge positions, at most N)",
        code: `import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Solution {
    public int leastBricks(List<List<Integer>> wall) {
        Map<Integer, Integer> edgeCount = new HashMap<>();
        int maxEdges = 0;

        for (List<Integer> row : wall) {
            int pos = 0;
            // Stop at size - 1 to skip the outer right edge of the wall
            for (int i = 0; i < row.size() - 1; i++) {
                pos += row.get(i);
                int count = edgeCount.getOrDefault(pos, 0) + 1;
                edgeCount.put(pos, count);
                maxEdges = Math.max(maxEdges, count);
            }
        }
        return wall.size() - maxEdges;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Hashing seam positions turns a hopeless sweep over widths up to `2^31` into a single linear pass over only the actual bricks present.",
        alternatives: [
          "**Trying every `x` from `1` to `totalWidth - 1`:** Immediately times out whenever a row contains a wide brick like `[1000000000]`.",
          "**Array indexed by `x`:** Fails for the exact same reason — cannot allocate `int[2_000_000_000]`."
        ],
        honestNote:
          "Notice that if every row has only **one** brick (`[[1], [1], [1]]`), there are zero internal edges, `maxEdges` stays `0`, and `wall.size() - 0` cleanly returns `3`."
      },
      dryRun: {
        setup: "Trace on `wall = [[1,2,2,1], [3,1,2], [1,3,2], [2,4], [3,1,2], [1,3,1,1]]` (`6` rows).",
        columns: ["Row", "Internal seam positions", "Notable edgeCount updates"],
        rows: [
          ["[1,2,2,1]", "`1, 3, 5`", "`1:1, 3:1, 5:1`"],
          ["[3,1,2]", "`3, 4`", "`3:2, 4:1`"],
          ["[1,3,2]", "`1, 4`", "`1:2, 4:2`"],
          ["[2,4]", "`2`", "`2:1`"],
          ["[3,1,2]", "`3, 4`", "`3:3, 4:3`"],
          ["[1,3,1,1]", "`1, 4, 5`", "`1:3, 4:4, 5:2` (`maxEdges = 4`)"]
        ],
        result: "Returns `6 - 4 = 2` (cut at `x = 4`)."
      },
      edgeCases: [
        "Every row is a single wide brick `[[5], [5], [5]]` → inner loop never runs, returns `3`.",
        "Single row with multiple bricks `[[1, 2]]` → seam at `1`, returns `1 - 1 = 0`.",
        "Very wide bricks (e.g., `10^9`) → `HashMap` uses only space proportional to brick count, never width."
      ],
      commonMistake:
        "Looping up to `i < row.size()` instead of `i < row.size() - 1` — which counts the outer right edge of the wall (present in every row!) and falsely returns `0` for every input."
    },

    /* ========================= QUESTION 30 ========================= */
    {
      number: 30,
      title: "Majority Element II",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums` of size `n`, return all elements that appear **strictly more than `⌊n / 3⌋`** times. You may return the answer in any order. Aim for **`O(n)`** time and **`O(1)`** extra space.",
      example: "Input:  nums = [3, 2, 3]\nOutput: [3]\n\nExplanation: n / 3 = 1. Only 3 appears more than once (2 times).",
      constraints: [
        "`1 <= nums.length <= 5 * 10^4`",
        "`-10^9 <= nums[i] <= 10^9`"
      ],
      howToThink: [
        "**First ask: how many winners can exist?** At most **2**! Because if 3 distinct elements each appeared more than `n / 3` times, their combined count would exceed `n` — impossible!",
        "**Extend Boyer-Moore Voting:** Keep **two** candidate slots (`cand1`, `cand2`) and **two** counters (`count1`, `count2`). When a new number matches neither slot and both counters are non-zero, **cancel 1 vote from both** (equivalent to throwing away a trio of 3 distinct numbers).",
        "**Order of `if/else if` is critical!** Always check `num == cand1` and `num == cand2` **before** checking `count1 == 0` or `count2 == 0` — otherwise the same number can claim both slots!",
        "**Second pass is mandatory:** Unlike *Majority Element* (`> n/2`), the problem does NOT guarantee any element exceeds `n/3`. Always recount both candidates at the end to verify `> n / 3`."
      ],
      bruteForce: {
        approach:
          "Count every element's frequency in a `HashMap<Integer, Integer>`, then collect all keys whose count is strictly greater than `nums.length / 3`.",
        time: "O(n) average",
        space: "O(n) (exceeds the O(1) space follow-up)",
        code: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Solution {
    public List<Integer> majorityElement(int[] nums) {
        Map<Integer, Integer> freq = new HashMap<>();
        for (int num : nums) {
            freq.put(num, freq.getOrDefault(num, 0) + 1);
        }

        List<Integer> result = new ArrayList<>();
        int threshold = nums.length / 3;
        for (Map.Entry<Integer, Integer> entry : freq.entrySet()) {
            if (entry.getValue() > threshold) {
                result.add(entry.getKey());
            }
        }
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Run **Extended Boyer-Moore Voting** with two candidates and two counters (canceling triples of distinct elements). Then perform a **verification pass** counting actual occurrences of `cand1` and `cand2`, adding each whose real count exceeds `nums.length / 3`.",
        time: "O(n)",
        space: "O(1)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> majorityElement(int[] nums) {
        int cand1 = 0, cand2 = 0;
        int count1 = 0, count2 = 0;

        // Pass 1: Find up to 2 surviving candidates
        for (int num : nums) {
            if (num == cand1) {
                count1++;
            } else if (num == cand2) {
                count2++;
            } else if (count1 == 0) {
                cand1 = num;
                count1 = 1;
            } else if (count2 == 0) {
                cand2 = num;
                count2 = 1;
            } else {
                count1--;
                count2--;
            }
        }

        // Pass 2: Verify exact counts > n / 3
        count1 = 0;
        count2 = 0;
        for (int num : nums) {
            if (num == cand1) count1++;
            else if (num == cand2) count2++;
        }

        List<Integer> result = new ArrayList<>();
        int threshold = nums.length / 3;
        if (count1 > threshold) result.add(cand1);
        if (count2 > threshold) result.add(cand2);
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Tracking only the 2 possible majority slots via vote cancellation removes the entire `HashMap`, keeping `O(n)` time while slashing space to `O(1)`.",
        alternatives: [
          "**HashMap counting (`O(n)` time, `O(n)` space):** Very clean and completely worth mentioning first in an interview before upgrading to Boyer-Moore.",
          "**Sorting (`O(n log n)` time):** Slower than linear and mutates input."
        ],
        honestNote:
          "Using `else if (num == cand2)` in Pass 2 ensures that even if both `cand1` and `cand2` somehow held the same value (for example, `0` initialized before a short array like `[0, 0]`), that value is counted and added **only once**."
      },
      dryRun: {
        setup: "Trace Pass 1 on `nums = [2, 1, 1, 3, 1, 4, 5, 6]` (`n = 8`, threshold `8 / 3 = 2`).",
        columns: ["num", "cand1 (cnt1)", "cand2 (cnt2)", "Reason"],
        rows: [
          ["2", "`2 (1)`", "`0 (0)`", "`count1 == 0` → adopt `2`"],
          ["1", "`2 (1)`", "`1 (1)`", "`count2 == 0` → adopt `1`"],
          ["1", "`2 (1)`", "`1 (2)`", "Matches `cand2`"],
          ["3", "`2 (0)`", "`1 (1)`", "Distinct! Decrement both"],
          ["1", "`2 (0)`", "`1 (2)`", "Matches `cand2`"],
          ["4", "`4 (1)`", "`1 (2)`", "`count1 == 0` → adopt `4`"],
          ["5", "`4 (0)`", "`1 (1)`", "Distinct! Decrement both"],
          ["6", "`6 (1)`", "`1 (1)`", "`count1 == 0` → adopt `6`"]
        ],
        result: "Pass 2 verifies `count(6) = 1` (no) and `count(1) = 3 > 2` (yes) → returns `[1]`."
      },
      edgeCases: [
        "Input contains `0` (matching default `cand1 = 0, cand2 = 0`) → safe because `if (num == cand1)` runs before `cand2` and Pass 2 uses `else if`.",
        "No element exceeds `n / 3` (e.g., `[1, 2, 3]`) → Pass 2 filters both out and returns `[]`.",
        "Two winners (e.g., `[1, 1, 1, 2, 2, 2, 3]`) → returns `[1, 2]`."
      ],
      commonMistake:
        "Checking `if (count1 == 0)` **before** checking `if (num == cand2)` — that lets the same number occupy both `cand1` and `cand2` simultaneously, breaking vote cancellation."
    },

    /* ========================= QUESTION 31 ========================= */
    {
      number: 31,
      title: "Set Matrix Zeroes",
      difficulty: "Medium",
      statement:
        "Given an `m × n` integer matrix, if any element is `0`, set its **entire row and entire column** to `0`. You must modify the matrix **in place**.",
      example: "Input:  matrix = [[1, 1, 1], [1, 0, 1], [1, 1, 1]]\nOutput: [[1, 0, 1], [0, 0, 0], [1, 0, 1]]\n\nExplanation: The zero at (1, 1) zeroes out row 1 and column 1.",
      constraints: [
        "`m == matrix.length`, `n == matrix[0].length`",
        "`1 <= m, n <= 200`",
        "`-2^31 <= matrix[i][j] <= 2^31 - 1`"
      ],
      howToThink: [
        "**Trap of zeroing immediately:** If you overwrite row `r` and column `c` with `0` while still scanning, later iterations will confuse **newly placed zeroes** with **original zeroes** and wipe out the entire matrix!",
        "**Simple fix (`O(m + n)` space):** Record which rows and columns need zeroing in two boolean arrays (`zeroRow[m]`, `zeroCol[n]`), then do a second pass to write the zeroes.",
        "**Upgrade to `O(1)` extra space:** Store those markers right inside **row `0`** and **column `0`** of the matrix itself! Whenever `matrix[r][c] == 0`, mark `matrix[r][0] = 0` and `matrix[0][c] = 0`.",
        "**Handle the overlap at `(0, 0)`:** Save two booleans (`firstRowZero`, `firstColZero`) **before** writing markers so you still know whether row `0` and col `0` originally had a zero."
      ],
      bruteForce: {
        approach:
          "Use two marker arrays `zeroRow[m]` and `zeroCol[n]`. Pass 1 finds every original `0` and flags its row and column. Pass 2 sets `matrix[r][c] = 0` whenever `zeroRow[r] || zeroCol[c]`.",
        time: "O(m * n)",
        space: "O(m + n)",
        code: `class Solution {
    public void setZeroes(int[][] matrix) {
        int m = matrix.length;
        int n = matrix[0].length;
        boolean[] zeroRow = new boolean[m];
        boolean[] zeroCol = new boolean[n];

        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (matrix[r][c] == 0) {
                    zeroRow[r] = true;
                    zeroCol[c] = true;
                }
            }
        }

        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (zeroRow[r] || zeroCol[c]) {
                    matrix[r][c] = 0;
                }
            }
        }
    }
}`
      },
      optimal: {
        approach:
          "Reuse **row 0 and column 0** as the marker arrays for `O(1)` extra space. First record `firstRowZero` and `firstColZero`. Next mark interior zeroes (`r >= 1, c >= 1`) in row 0 and col 0. Then zero interior cells whose row/col header is `0`. Finally zero row 0 and col 0 if their saved flags are `true`.",
        time: "O(m * n)",
        space: "O(1)",
        code: `class Solution {
    public void setZeroes(int[][] matrix) {
        int m = matrix.length;
        int n = matrix[0].length;

        boolean firstRowZero = false;
        boolean firstColZero = false;

        for (int c = 0; c < n; c++) {
            if (matrix[0][c] == 0) firstRowZero = true;
        }
        for (int r = 0; r < m; r++) {
            if (matrix[r][0] == 0) firstColZero = true;
        }

        // Use row 0 and col 0 as markers for interior cells
        for (int r = 1; r < m; r++) {
            for (int c = 1; c < n; c++) {
                if (matrix[r][c] == 0) {
                    matrix[r][0] = 0;
                    matrix[0][c] = 0;
                }
            }
        }

        // Zero out interior cells based on markers
        for (int r = 1; r < m; r++) {
            for (int c = 1; c < n; c++) {
                if (matrix[r][0] == 0 || matrix[0][c] == 0) {
                    matrix[r][c] = 0;
                }
            }
        }

        // Zero out first row and first column if originally needed
        if (firstRowZero) {
            for (int c = 0; c < n; c++) matrix[0][c] = 0;
        }
        if (firstColZero) {
            for (int r = 0; r < m; r++) matrix[r][0] = 0;
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Storing row and column flags inside row 0 and column 0 removes the `O(m + n)` auxiliary arrays while keeping the exact same clean `O(m * n)` runtime.",
        alternatives: [
          "**Dummy sentinel value (e.g., `-1`):** Unsafe! Constraints allow every 32-bit integer including `-1` and `Integer.MIN_VALUE`.",
          "**Full copy of the matrix:** Uses `O(m * n)` extra space, violating the in-place requirement."
        ],
        honestNote:
          "In interviews, presenting the **`O(m + n)` boolean arrays** first and then explaining how row 0 / col 0 replace them for `O(1)` space is the clearest way to nail this problem without index bugs."
      },
      dryRun: {
        setup: "Trace on `matrix = [[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]` (`m = 3, n = 4`).",
        columns: ["Step", "State / Decision", "Effect"],
        rows: [
          ["1. First row/col flags", "`firstRowZero = true`, `firstColZero = true`", "Saved before marking"],
          ["2. Mark interior", "No zeroes in `r >= 1, c >= 1`", "Markers unchanged"],
          ["3. Zero interior", "Row 0 & col 0 headers checked for `1..2, 1..3`", "Interior stays untouched"],
          ["4. Apply saved flags", "Zero entire row 0 and entire col 0", "`[[0,0,0,0], [0,4,5,2], [0,3,1,5]]`"]
        ],
        result: "Final matrix: `[[0, 0, 0, 0], [0, 4, 5, 2], [0, 3, 1, 5]]`."
      },
      edgeCases: [
        "`1 × 1` matrix `[[0]]` or `[[5]]` → interior loops skip safely, flags handle `(0, 0)`.",
        "Single row `[[1, 0, 3]]` → `firstRowZero = true` zeroes the whole row.",
        "Matrix contains `Integer.MIN_VALUE` → safe because we never rely on fake sentinel values."
      ],
      commonMistake:
        "Zeroing row `0` and column `0` **before** updating the interior cells — which overwrites all the row/column markers with `0` and wipes out the entire matrix!"
    },

    /* ========================= QUESTION 32 ========================= */
    {
      number: 32,
      title: "Rotate Image",
      difficulty: "Medium",
      statement:
        "You are given an `n × n` 2D matrix representing an image. Rotate the image by **90 degrees clockwise** **in place** (do not allocate another 2D matrix).",
      example: "Input:  matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]\nOutput: [[7, 4, 1], [8, 5, 2], [9, 6, 3]]",
      constraints: [
        "`n == matrix.length == matrix[i].length`",
        "`1 <= n <= 20`",
        "`-1000 <= matrix[i][j] <= 1000`"
      ],
      howToThink: [
        "**Find the exact coordinate rule first:** On a `3 × 3` grid, row `0` `[1, 2, 3]` becomes **column `2` (last column)** top-to-bottom. In general: `(r, c)` moves to `(c, n - 1 - r)`.",
        "**Break `(r, c) -> (c, n - 1 - r)` into TWO simple in-place steps:**\n  1. **Transpose** (swap across the main diagonal): `(r, c) -> (c, r)`\n  2. **Reverse each row**: `(c, r) -> (c, n - 1 - r)`",
        "**Why start the transpose inner loop at `c = r + 1`?** If you loop `c` from `0` to `n - 1`, every off-diagonal pair gets swapped **twice**, leaving the matrix unchanged!",
        "**Mental shortcut for 90° counter-clockwise:** Reverse each row first, then transpose (or transpose, then reverse each column)."
      ],
      bruteForce: {
        approach:
          "Allocate a fresh `n × n` array `rotated`, place every cell directly at `rotated[c][n - 1 - r] = matrix[r][c]`, and copy `rotated` back into `matrix`.",
        time: "O(n²)",
        space: "O(n²) (violates the in-place requirement)",
        code: `class Solution {
    public void rotate(int[][] matrix) {
        int n = matrix.length;
        int[][] rotated = new int[n][n];

        for (int r = 0; r < n; r++) {
            for (int c = 0; c < n; c++) {
                rotated[c][n - 1 - r] = matrix[r][c];
            }
        }

        for (int r = 0; r < n; r++) {
            System.arraycopy(rotated[r], 0, matrix[r], 0, n);
        }
    }
}`
      },
      optimal: {
        approach:
          "Perform two clean in-place passes: (1) **transpose** the matrix across its main diagonal (`c = r + 1 .. n - 1`), then (2) **reverse every row** horizontally (`left` swapping with `right`).",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public void rotate(int[][] matrix) {
        int n = matrix.length;

        // Step 1: Transpose across the main diagonal
        for (int r = 0; r < n; r++) {
            for (int c = r + 1; c < n; c++) {
                int temp = matrix[r][c];
                matrix[r][c] = matrix[c][r];
                matrix[c][r] = temp;
            }
        }

        // Step 2: Reverse each row
        for (int r = 0; r < n; r++) {
            int left = 0;
            int right = n - 1;
            while (left < right) {
                int temp = matrix[r][left];
                matrix[r][left] = matrix[r][right];
                matrix[r][right] = temp;
                left++;
                right--;
            }
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Decomposing the rotation into transpose + row-reverse removes the entire `O(n²)` copy matrix and avoids tricky 4-way corner index arithmetic.",
        alternatives: [
          "**4-way ring-by-ring cyclic swap:** Also `O(n²)` time and `O(1)` space, visiting each cell only once instead of twice, though far easier to make an off-by-one bug during an interview.",
          "**Extra `n × n` matrix:** Violates the explicit in-place requirement."
        ],
        honestNote:
          "Transpose + reverse writes cleanly in 15 lines and is almost impossible to mess up under interview pressure — mention the 4-way ring swap only as an optional one-pass note."
      },
      dryRun: {
        setup: "Trace on `matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]`.",
        columns: ["Step", "Operation", "Matrix state"],
        rows: [
          ["Start", "Original", "`[[1,2,3], [4,5,6], [7,8,9]]`"],
          ["1. Transpose", "Swap `(0,1)<->(1,0)`, `(0,2)<->(2,0)`, `(1,2)<->(2,1)`", "`[[1,4,7], [2,5,8], [3,6,9]]`"],
          ["2. Reverse rows", "Reverse row 0, row 1, row 2", "`[[7,4,1], [8,5,2], [9,6,3]]`"]
        ],
        result: "Matrix rotated 90° clockwise in place!"
      },
      edgeCases: [
        "`1 × 1` matrix `[[42]]` → both loops do zero swaps, stays `[[42]]`.",
        "`2 × 2` matrix `[[1, 2], [3, 4]]` → transpose `[[1, 3], [2, 4]]` → reverse rows `[[3, 1], [4, 2]]`.",
        "Negative values → unaffected since elements are only swapped, never modified."
      ],
      commonMistake:
        "Starting the transpose inner loop at `c = 0` instead of `c = r + 1` — which swaps every pair twice and silently undoes the transpose."
    },

    /* ========================= QUESTION 33 ========================= */
    {
      number: 33,
      title: "Spiral Matrix",
      difficulty: "Medium",
      statement:
        "Given an `m × n` matrix, return all elements of the matrix in **spiral order** (clockwise starting from top-left, peeling layer by layer inward).",
      example: "Input:  matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]\nOutput: [1, 2, 3, 6, 9, 8, 7, 4, 5]",
      constraints: [
        "`m == matrix.length`, `n == matrix[0].length`",
        "`1 <= m, n <= 10`",
        "`-100 <= matrix[i][j] <= 100`"
      ],
      howToThink: [
        "**Think in shrinking walls, not direction vectors:** Keep 4 borders: `top = 0`, `bottom = m - 1`, `left = 0`, `right = n - 1`.",
        "**Walk one full ring per iteration:**\n  1. Left → right along `top`, then `top++`.\n  2. Top → bottom along `right`, then `right--`.\n  3. Right → left along `bottom`, then `bottom--`.\n  4. Bottom → top along `left`, then `left++`.",
        "**Critical guard for rectangular matrices!** After moving `top++` and `right--`, the inner box may already have collapsed into a **single row** or **single column**. Check `if (top <= bottom)` before walking left, and `if (left <= right)` before walking up — otherwise you read the same cells twice!"
      ],
      bruteForce: {
        approach:
          "Maintain four shrinking boundaries (`top`, `bottom`, `left`, `right`). While `top <= bottom && left <= right`, traverse the top row, right column, bottom row (if `top <= bottom`), and left column (if `left <= right`), shrinking each wall right after reading it.",
        alreadyOptimal: true,
        alreadyOptimalNote:
          "Every cell in the `m × n` matrix must be visited once to build the output list, so boundary shrinking (`O(m * n)` time, `O(1)` extra space excluding the output list) is already optimal.",
        time: "O(m * n)",
        space: "O(1) extra space (excluding output list)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> spiralOrder(int[][] matrix) {
        List<Integer> result = new ArrayList<>();
        int top = 0, bottom = matrix.length - 1;
        int left = 0, right = matrix[0].length - 1;

        while (top <= bottom && left <= right) {
            // 1. Left to right across the top row
            for (int c = left; c <= right; c++) {
                result.add(matrix[top][c]);
            }
            top++;

            // 2. Top to bottom down the right column
            for (int r = top; r <= bottom; r++) {
                result.add(matrix[r][right]);
            }
            right--;

            // 3. Right to left across the bottom row (if still valid)
            if (top <= bottom) {
                for (int c = right; c >= left; c--) {
                    result.add(matrix[bottom][c]);
                }
                bottom--;
            }

            // 4. Bottom to top up the left column (if still valid)
            if (left <= right) {
                for (int r = bottom; r >= top; r--) {
                    result.add(matrix[r][left]);
                }
                left++;
            }
        }
        return result;
    }
}`
      },
      optimal: {
        sameAsBrute: true,
        note:
          "The 4-boundary layer-peeling traversal in the **Brute Force** tab is already optimal: `O(m * n)` time and `O(1)` extra space with no `visited[][]` array needed."
      },
      whyThisPattern: {
        removes:
          "Shrinking four integer borders eliminates both an `O(m * n)` `visited[][]` matrix and awkward turn-around direction logic.",
        alternatives: [
          "**Direction vector + `visited[][]` array:** Works, but spends `O(m * n)` extra memory tracking cells you already know you passed.",
          "**Overwriting visited cells with a sentinel (e.g., `999`):** Mutates the caller's matrix and breaks if values ever overlap the sentinel."
        ],
        honestNote:
          "Practicing the two inner `if` guards (`top <= bottom` and `left <= right`) on a `1 × 4` row matrix and a `4 × 1` column matrix cements this problem permanently."
      },
      dryRun: {
        setup: "Trace on a rectangular `3 × 4` matrix: `[[1,2,3,4], [5,6,7,8], [9,10,11,12]]`.",
        columns: ["Pass", "Edge walked", "Added", "Walls after (T, B, L, R)"],
        rows: [
          ["1", "Top row 0", "`1, 2, 3, 4`", "`(1, 2, 0, 3)`"],
          ["1", "Right col 3", "`8, 12`", "`(1, 2, 0, 2)`"],
          ["1", "Bottom row 2 (`1 <= 2`)", "`11, 10, 9`", "`(1, 1, 0, 2)`"],
          ["1", "Left col 0 (`0 <= 2`)", "`5`", "`(1, 1, 1, 2)`"],
          ["2", "Top row 1", "`6, 7`", "`(2, 1, 1, 2)` (stop! `T > B`)"]
        ],
        result: "Returns `[1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]` — notice guards skip steps 3 & 4 on pass 2!"
      },
      edgeCases: [
        "Single row `[[1, 2, 3, 4]]` → step 1 reads all 4, `top` passes `bottom`, `if (top <= bottom)` prevents re-reading backwards.",
        "Single column `[[1], [2], [3]]` → steps 1 & 2 read all 3, `if (left <= right)` prevents re-reading upwards.",
        "`1 × 1` matrix `[[7]]` → returns `[7]`."
      ],
      commonMistake:
        "Omitting the `if (top <= bottom)` and `if (left <= right)` guards inside the `while` loop — which causes duplicates on single-row, single-column, or non-square inner remnants."
    },

    /* ========================= QUESTION 34 ========================= */
    {
      number: 34,
      title: "Spiral Matrix II",
      difficulty: "Medium",
      statement:
        "Given a positive integer `n`, generate an **`n × n` matrix** filled with elements from **`1` to `n²`** in clockwise **spiral order**.",
      example: "Input:  n = 3\nOutput: [[1, 2, 3], [8, 9, 4], [7, 6, 5]]",
      constraints: [
        "`1 <= n <= 20`"
      ],
      howToThink: [
        "**Exact mirror of #33 (*Spiral Matrix*):** Instead of *reading* `matrix[r][c]` into a list, *write* `num++` (starting at `1`) into `matrix[r][c]` along the exact same 4 shrinking walls!",
        "**Square guarantee:** Because the matrix is `n × n`, `top == bottom` and `left == right` happen together on odd `n` (filling the single center cell during step 1). Even so, keeping the `if` guards is clean defensive style."
      ],
      bruteForce: {
        approach:
          "Allocate `int[n][n]` and maintain four boundaries (`top`, `bottom`, `left`, `right`) plus a counter `num = 1`. Walk each ring clockwise filling top row, right column, bottom row, and left column while incrementing `num`.",
        alreadyOptimal: true,
        alreadyOptimalNote:
          "You must fill all `n²` cells of the output matrix, so writing each cell once via shrinking boundaries (`O(n²)` time, `O(1)` extra space excluding the returned matrix) is already optimal.",
        time: "O(n²)",
        space: "O(1) extra space (excluding output matrix)",
        code: `class Solution {
    public int[][] generateMatrix(int n) {
        int[][] matrix = new int[n][n];
        int top = 0, bottom = n - 1;
        int left = 0, right = n - 1;
        int num = 1;

        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) {
                matrix[top][c] = num++;
            }
            top++;

            for (int r = top; r <= bottom; r++) {
                matrix[r][right] = num++;
            }
            right--;

            if (top <= bottom) {
                for (int c = right; c >= left; c--) {
                    matrix[bottom][c] = num++;
                }
                bottom--;
            }

            if (left <= right) {
                for (int r = bottom; r >= top; r--) {
                    matrix[r][left] = num++;
                }
                left++;
            }
        }
        return matrix;
    }
}`
      },
      optimal: {
        sameAsBrute: true,
        note:
          "The 4-boundary fill loop in the **Brute Force** tab is already optimal: `O(n²)` time and `O(1)` auxiliary space."
      },
      whyThisPattern: {
        removes:
          "Reusing the exact shrinking-boundary template from *Spiral Matrix* (#33) eliminates direction-array bookkeeping and bounds-checking on every single step.",
        alternatives: [
          "**Direction cycling (`dr/dc`) checking `matrix[nr][nc] != 0`:** Also `O(n²)` and works because unfilled entries default to `0`, though slightly less symmetric with #33."
        ]
      },
      dryRun: {
        setup: "Trace on `n = 3` (`num` starts at `1`).",
        columns: ["Edge", "Cells written", "Values", "Walls after (T, B, L, R)"],
        rows: [
          ["Top row 0", "`(0,0), (0,1), (0,2)`", "`1, 2, 3`", "`(1, 2, 0, 2)`"],
          ["Right col 2", "`(1,2), (2,2)`", "`4, 5`", "`(1, 2, 0, 1)`"],
          ["Bottom row 2", "`(2,1), (2,0)`", "`6, 7`", "`(1, 1, 0, 1)`"],
          ["Left col 0", "`(1,0)`", "`8`", "`(1, 1, 1, 1)`"],
          ["Top row 1 (center)", "`(1,1)`", "`9`", "`(2, 1, 1, 1)` (done!)"]
        ],
        result: "Produces `[[1, 2, 3], [8, 9, 4], [7, 6, 5]]`."
      },
      edgeCases: [
        "`n = 1` → step 1 writes `matrix[0][0] = 1`, other steps skipped, returns `[[1]]`.",
        "`n = 2` → returns `[[1, 2], [4, 3]]`.",
        "Odd `n` (like `n = 3` or `5`) → center cell filled during step 1 of the final iteration."
      ],
      commonMistake:
        "Forgetting to increment `top++` before step 2 (or decrement `right--` before step 3) — which overwrites corner cells and shifts all later numbers."
    },

    /* ========================= QUESTION 35 ========================= */
    {
      number: 35,
      title: "Game of Life",
      difficulty: "Medium",
      statement:
        "Given an `m × n` grid `board` of `1`s (**live**) and `0`s (**dead**), compute the **next generation simultaneously** using the 8-neighbor rules:\n- Live cell with `< 2` or `> 3` live neighbors → **dies** (`0`).\n- Live cell with `2` or `3` live neighbors → **lives** (`1`).\n- Dead cell with **exactly `3`** live neighbors → **becomes live** (`1`).\nSolve it **in place** (`O(1)` extra space).",
      example: "Input:  board = [[0,1,0], [0,0,1], [1,1,1], [0,0,0]]\nOutput: [[0,0,0], [1,0,1], [0,1,1], [0,1,0]]",
      constraints: [
        "`m == board.length`, `n == board[0].length`",
        "`1 <= m, n <= 25`",
        "`board[i][j]` is `0` or `1`."
      ],
      howToThink: [
        "**Simultaneous trap:** Updating `board[r][c]` directly to `0` or `1` corrupts the neighbor counts of cells you haven't visited yet!",
        "**Easy `O(m * n)` version:** Copy the grid first, read neighbors from the copy, write updates to `board`.",
        "**In-place state encoding (`O(1)` space):** Use two extra integer codes to remember **both** the old and new states at the same time!\n  - `0`: dead → dead\n  - `1`: live → live\n  - **`2`**: live → dead (was **live**!)\n  - **`3`**: dead → live (was **dead**!)",
        "**Clean rules:** A neighbor was originally live iff its value is `1` or `2`. On pass 2, replace `2 → 0` and `3 → 1`."
      ],
      bruteForce: {
        approach:
          "Clone the entire `m × n` grid into `copy`. For each cell, count live neighbors inside `copy` across all 8 directions, and write the next state directly into `board`.",
        time: "O(m * n)",
        space: "O(m * n)",
        code: `class Solution {
    public void gameOfLife(int[][] board) {
        int m = board.length;
        int n = board[0].length;
        int[][] copy = new int[m][n];

        for (int r = 0; r < m; r++) {
            System.arraycopy(board[r], 0, copy[r], 0, n);
        }

        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                int live = countLive(copy, r, c, m, n);
                if (copy[r][c] == 1 && (live < 2 || live > 3)) {
                    board[r][c] = 0;
                } else if (copy[r][c] == 0 && live == 3) {
                    board[r][c] = 1;
                }
            }
        }
    }

    private int countLive(int[][] grid, int r, int c, int m, int n) {
        int count = 0;
        for (int dr = -1; dr <= 1; dr++) {
            for (int dc = -1; dc <= 1; dc++) {
                if (dr == 0 && dc == 0) continue;
                int nr = r + dr, nc = c + dc;
                if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] == 1) {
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
          "Encode transitions in place with `2` (`live -> dead`) and `3` (`dead -> live`). Pass 1 counts originally-live neighbors (`val == 1 || val == 2`) and applies transitions. Pass 2 finalizes `2 -> 0` and `3 -> 1`.",
        time: "O(m * n)",
        space: "O(1)",
        code: `class Solution {
    public void gameOfLife(int[][] board) {
        int m = board.length;
        int n = board[0].length;

        // Pass 1: Mark transitions (2: live->dead, 3: dead->live)
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                int live = countOriginalLive(board, r, c, m, n);
                if (board[r][c] == 1 && (live < 2 || live > 3)) {
                    board[r][c] = 2;
                } else if (board[r][c] == 0 && live == 3) {
                    board[r][c] = 3;
                }
            }
        }

        // Pass 2: Finalize new states
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (board[r][c] == 2) board[r][c] = 0;
                else if (board[r][c] == 3) board[r][c] = 1;
            }
        }
    }

    private int countOriginalLive(int[][] board, int r, int c, int m, int n) {
        int count = 0;
        for (int dr = -1; dr <= 1; dr++) {
            for (int dc = -1; dc <= 1; dc++) {
                if (dr == 0 && dc == 0) continue;
                int nr = r + dr, nc = c + dc;
                if (nr >= 0 && nr < m && nc >= 0 && nc < n) {
                    if (board[nr][nc] == 1 || board[nr][nc] == 2) {
                        count++;
                    }
                }
            }
        }
        return count;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Encoding `old + new` states into the extra unused bits of each `int` cell completely eliminates the `O(m * n)` board copy while keeping simultaneous updates exact.",
        alternatives: [
          "**Full grid copy (`O(m * n)` space):** Simple and great to mention first, though fails the `O(1)` space follow-up.",
          "**Storing `-1` (live→dead) and `2` (dead→live):** Equivalent style where `Math.abs(cell) == 1` checks originally live cells. Using `2` and `3` reads even more explicitly without signs."
        ],
        honestNote:
          "If the interviewer asks the classic follow-up *\"what if the board is infinite or sparse?\"*, switch from a 2D array to a `HashSet` storing coordinates of only live cells."
      },
      dryRun: {
        setup: "Trace Pass 1 on `board = [[1, 1], [1, 0]]`:",
        columns: ["Cell (r, c)", "Original", "Original live neighbors", "Pass 1 code", "Final (Pass 2)"],
        rows: [
          ["(0, 0)", "1", "2 (`(0,1),(1,0)`)", "1 (stays live)", "1"],
          ["(0, 1)", "1", "2 (`(0,0),(1,0)`)", "1 (stays live)", "1"],
          ["(1, 0)", "1", "2 (`(0,0),(0,1)`)", "1 (stays live)", "1"],
          ["(1, 1)", "0", "3 (`(0,0),(0,1),(1,0)`)", "3 (dead → live)", "1"]
        ],
        result: "Next generation is `[[1, 1], [1, 1]]`."
      },
      edgeCases: [
        "`1 × 1` live cell `[[1]]` → 0 live neighbors, becomes `2` then `0`.",
        "All dead grid → stays all `0`.",
        "Corner/edge cells → bounds check `nr >= 0 && nr < m && nc >= 0 && nc < n` safely ignores out-of-bounds neighbors."
      ],
      commonMistake:
        "Forgetting to count `board[nr][nc] == 2` as originally live — or forgetting to skip `dr == 0 && dc == 0` so a cell mistakenly counts itself as a neighbor!"
    },

    /* ========================= QUESTION 36 ========================= */
    {
      number: 36,
      title: "Diagonal Traverse",
      difficulty: "Medium",
      statement:
        "Given an `m × n` matrix, return an array of all elements in **diagonal zig-zag order** — starting at `(0, 0)`, alternating **up-right** and **down-left** across every diagonal.",
      example: "Input:  mat = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]\nOutput: [1, 2, 4, 7, 5, 3, 6, 8, 9]",
      constraints: [
        "`m == mat.length`, `n == mat[0].length`",
        "`1 <= m, n <= 10^4`",
        "`1 <= m * n <= 10^4`",
        "`-10^5 <= mat[i][j] <= 10^5`"
      ],
      howToThink: [
        "**Key math insight (great for the simple version):** Every cell on the same anti-diagonal shares the **exact same sum `r + c`**! Even diagonals (`(r + c) % 2 == 0`) go **up-right**, and odd diagonals go **down-left**.",
        "**Now upgrade to `O(1)` extra space:** Walk `(r, c)` directly with a boolean `goingUp`. Inside the loop:\n  - Moving **up-right** normally does `r--; c++;`.\n  - Moving **down-left** normally does `r++; c--;`.",
        "**Watch the TWO corners carefully!**\n  - Going up at top-right corner `(0, n - 1)`: check **`c == n - 1` (`r++`) BEFORE `r == 0` (`c++`)**!\n  - Going down at bottom-left corner `(m - 1, 0)`: check **`r == m - 1` (`c++`) BEFORE `c == 0` (`r++`)**!"
      ],
      bruteForce: {
        approach:
          "Group all elements by diagonal key `d = r + c` using an array of lists (`0` to `m + n - 2`). For even `d`, reverse the list before appending to the output array; for odd `d`, append in top-to-bottom order.",
        time: "O(m * n)",
        space: "O(m * n) (to hold the diagonal buckets)",
        code: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

class Solution {
    @SuppressWarnings("unchecked")
    public int[] findDiagonalOrder(int[][] mat) {
        int m = mat.length;
        int n = mat[0].length;
        List<Integer>[] diagonals = new List[m + n - 1];

        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                int d = r + c;
                if (diagonals[d] == null) {
                    diagonals[d] = new ArrayList<>();
                }
                diagonals[d].add(mat[r][c]);
            }
        }

        int[] result = new int[m * n];
        int idx = 0;
        for (int d = 0; d < diagonals.length; d++) {
            if (d % 2 == 0) {
                Collections.reverse(diagonals[d]);
            }
            for (int val : diagonals[d]) {
                result[idx++] = val;
            }
        }
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Simulate the cursor `(r, c)` directly with a `goingUp` flag. Write `mat[r][c]` into `result[i]`, then advance diagonally or bounce cleanly off the border (checking far corner edges **first** to stay in bounds).",
        time: "O(m * n)",
        space: "O(1) extra space (excluding output array)",
        code: `class Solution {
    public int[] findDiagonalOrder(int[][] mat) {
        int m = mat.length;
        int n = mat[0].length;
        int[] result = new int[m * n];

        int r = 0, c = 0;
        boolean goingUp = true;

        for (int i = 0; i < m * n; i++) {
            result[i] = mat[r][c];

            if (goingUp) {
                if (c == n - 1) {       // Hit right edge (or top-right corner)
                    r++;
                    goingUp = false;
                } else if (r == 0) {    // Hit top edge
                    c++;
                    goingUp = false;
                } else {
                    r--;
                    c++;
                }
            } else {
                if (r == m - 1) {       // Hit bottom edge (or bottom-left corner)
                    c++;
                    goingUp = true;
                } else if (c == 0) {    // Hit left edge
                    r++;
                    goingUp = true;
                } else {
                    r++;
                    c--;
                }
            }
        }
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Direct cursor simulation with boundary bounce rules eliminates all `O(m * n)` diagonal bucket lists and reversal passes.",
        alternatives: [
          "**`HashMap<Integer, List<Integer>>` grouped by `r + c`:** Very easy to remember and debug, using `O(m * n)` extra space — ideal fallback if you feel shaky on corner checks under time pressure."
        ],
        honestNote:
          "Remember the corner rule with one sentence: *\"Check the wall that prevents going sideways/out-of-bounds FIRST\"* (`c == n - 1` before `r == 0`; `r == m - 1` before `c == 0`)."
      },
      dryRun: {
        setup: "Trace on `mat = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]` (`m = 3, n = 3`).",
        columns: ["i", "(r, c)", "val", "goingUp", "Rule triggered → next (r, c)"],
        rows: [
          ["0", "(0, 0)", "1", "true", "`r == 0` → `(0, 1)`, down"],
          ["1", "(0, 1)", "2", "false", "interior → `(1, 0)`, down"],
          ["2", "(1, 0)", "4", "false", "`c == 0` → `(2, 0)`, up"],
          ["3", "(2, 0)", "7", "true", "interior → `(1, 1)`, up"],
          ["4", "(1, 1)", "5", "true", "interior → `(0, 2)`, up"],
          ["5", "(0, 2)", "3", "true", "`c == n-1` (corner!) → `(1, 2)`, down"],
          ["6", "(1, 2)", "6", "false", "interior → `(2, 1)`, down"],
          ["7", "(2, 1)", "8", "false", "`r == m-1` → `(2, 2)`, up"],
          ["8", "(2, 2)", "9", "true", "loop ends"]
        ],
        result: "Returns `[1, 2, 4, 7, 5, 3, 6, 8, 9]`."
      },
      edgeCases: [
        "Single row `[[1, 2, 3]]` → safely zig-zags right across all elements.",
        "Single column `[[1], [2], [3]]` → `c == n - 1` always triggers first when going up, safely walks straight down.",
        "`1 × 1` matrix `[[5]]` → returns `[5]` immediately."
      ],
      commonMistake:
        "Checking `if (r == 0)` **before** `if (c == n - 1)` when going up — at the top-right corner `(0, n - 1)`, it executes `c++`, pushing `c` to `n` and throwing `ArrayIndexOutOfBoundsException`."
    },

    /* ========================= QUESTION 37 ========================= */
    {
      number: 37,
      title: "Insert Delete GetRandom O(1)",
      difficulty: "Medium",
      statement:
        "Implement the `RandomizedSet` class supporting three operations, each in **average `O(1)`** time:\n- `insert(val)`: Adds `val` if absent; returns `true` if inserted, `false` otherwise.\n- `remove(val)`: Removes `val` if present; returns `true` if removed, `false` otherwise.\n- `getRandom()`: Returns a uniformly random element currently in the set.",
      example: "Input:\n  rs.insert(1);   // true\n  rs.remove(2);   // false\n  rs.insert(2);   // true\n  rs.getRandom(); // 1 or 2 with equal 50% probability\n  rs.remove(1);   // true\n  rs.insert(2);   // false\n  rs.getRandom(); // always 2",
      constraints: [
        "`-2^31 <= val <= 2^31 - 1`",
        "At most `2 * 10^5` total calls.",
        "At least one element exists whenever `getRandom()` is called."
      ],
      howToThink: [
        "**Notice the conflict between two data structures:**\n  - `HashSet` gives `O(1)` insert & delete, **but no random index access**.\n  - `ArrayList` gives `O(1)` random access (`list.get(randIdx)`), **but `O(n)` delete from the middle** (because shifting elements takes linear time!).",
        "**Combine BOTH to get the best of each:** Store values in an `ArrayList<Integer> list`, and store `val -> index in list` in a `HashMap<Integer, Integer> indexMap`.",
        "**The swap-with-last trick:** To delete `val` at index `idx` in **`O(1)`**, overwrite `list[idx]` with the **last element** `lastVal`, update `indexMap.put(lastVal, idx)`, then pop the last slot of `list` and remove `val` from `indexMap`!"
      ],
      bruteForce: {
        approach:
          "Store elements inside a standard `HashSet<Integer>`. `insert` and `remove` are `O(1)`, while `getRandom` copies/iterates to a random step `r` from `0` to `size - 1`.",
        time: "O(1) insert/remove, O(n) getRandom",
        space: "O(n)",
        code: `import java.util.HashSet;
import java.util.Iterator;
import java.util.Random;
import java.util.Set;

class RandomizedSet {
    private final Set<Integer> set = new HashSet<>();
    private final Random rand = new Random();

    public boolean insert(int val) {
        return set.add(val);
    }

    public boolean remove(int val) {
        return set.remove(val);
    }

    public int getRandom() {
        int target = rand.nextInt(set.size());
        Iterator<Integer> it = set.iterator();
        for (int i = 0; i < target; i++) {
            it.next();
        }
        return it.next();
    }
}`
      },
      optimal: {
        approach:
          "Pair an `ArrayList<Integer>` (for `O(1)` random access) with a `HashMap<Integer, Integer>` mapping each value to its index. On `remove(val)`, overwrite `val`'s slot with the last element in the list, update the moved element's index in the map, pop the last slot, and delete `val` from the map.",
        time: "O(1) average for insert, remove, and getRandom",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

class RandomizedSet {
    private final List<Integer> list = new ArrayList<>();
    private final Map<Integer, Integer> indexMap = new HashMap<>();
    private final Random rand = new Random();

    public boolean insert(int val) {
        if (indexMap.containsKey(val)) return false;
        indexMap.put(val, list.size());
        list.add(val);
        return true;
    }

    public boolean remove(int val) {
        if (!indexMap.containsKey(val)) return false;

        int idx = indexMap.get(val);
        int lastVal = list.get(list.size() - 1);

        // Move last element into the removed slot
        list.set(idx, lastVal);
        indexMap.put(lastVal, idx);

        // Remove the last slot and delete val from the map
        list.remove(list.size() - 1);
        indexMap.remove(val);
        return true;
    }

    public int getRandom() {
        return list.get(rand.nextInt(list.size()));
    }
}`
      },
      whyThisPattern: {
        removes:
          "Swapping the target with the list's last element removes the `O(n)` array shift on deletion while the `HashMap` removes the `O(n)` search for the element's index.",
        alternatives: [
          "**`HashSet` only:** `getRandom()` degrades to `O(n)` — times out on workloads with many random queries.",
          "**`ArrayList` only:** `insert` duplicate check and `remove` both degrade to `O(n)`."
        ],
        honestNote:
          "Notice the order in `remove`: calling `indexMap.put(lastVal, idx)` **before** `indexMap.remove(val)` handles the case where `val` **is** the last element with zero extra `if` branches!"
      },
      dryRun: {
        setup: "Trace `insert(10), insert(20), insert(30), remove(10)`:",
        columns: ["Operation", "list after", "indexMap after", "Return"],
        rows: [
          ["insert(10)", "`[10]`", "`{10: 0}`", "`true`"],
          ["insert(20)", "`[10, 20]`", "`{10: 0, 20: 1}`", "`true`"],
          ["insert(30)", "`[10, 20, 30]`", "`{10: 0, 20: 1, 30: 2}`", "`true`"],
          ["remove(10)", "`[30, 20]` (30 moved to 0!)", "`{30: 0, 20: 1}`", "`true`"],
          ["remove(30)", "`[20]` (30 was at idx 0, 20 moved)", "`{20: 0}`", "`true`"]
        ],
        result: "Every single operation runs in `O(1)` average time with uniformly random `getRandom()`."
      },
      edgeCases: [
        "Removing the only element in the set → `list` becomes `[]`, `indexMap` becomes `{}`.",
        "Removing the **last** element in `list` → `indexMap.put(lastVal, idx)` temporarily updates `val`, then `indexMap.remove(val)` cleanly deletes it.",
        "Duplicate `insert` → immediately returns `false` without appending."
      ],
      commonMistake:
        "Calling `indexMap.remove(val)` **before** `indexMap.put(lastVal, idx)` — when `val` IS the last element (`val == lastVal`), `put` re-inserts the just-deleted key back into `indexMap`!"
    },

    /* ========================= QUESTION 38 ========================= */
    {
      number: 38,
      title: "First Missing Positive",
      difficulty: "Hard",
      statement:
        "Given an unsorted integer array `nums`, return the **smallest positive integer** (`>= 1`) that is **not** present in `nums`. Your algorithm must run in **`O(n)`** time and use **`O(1)`** extra space.",
      example: "Input:  nums = [3, 4, -1, 1]\nOutput: 2\n\nExplanation: 1 is present, 2 is missing, so 2 is the smallest missing positive.",
      constraints: [
        "`1 <= nums.length <= 10^5`",
        "`-2^31 <= nums[i] <= 2^31 - 1`"
      ],
      howToThink: [
        "**Crucial upper bound:** For an array of length `n`, the answer MUST lie in **`[1, n + 1]`**! (Worst case: `nums` holds all of `1, 2, ..., n`, making the answer `n + 1`.)",
        "**Ignore garbage values:** Negatives, `0`, and anything `> n` can never be the missing positive — just skip them.",
        "**Use the array as its own hash table (cyclic placement):** Put every valid value `v` (where `1 <= v <= n`) into its **home index `v - 1`** via swapping! Keep swapping `nums[i]` until either `nums[i]` is out of range OR `nums[nums[i] - 1] == nums[i]` (already in its home, or a duplicate!).",
        "**Scan once more:** The first index `i` where `nums[i] != i + 1` reveals the missing answer `i + 1`. If every index matches, return `n + 1`!"
      ],
      bruteForce: {
        approach:
          "Add all positive numbers into a `HashSet<Integer>`. Then test `candidate = 1, 2, 3, ...` upward and return the first integer missing from the set.",
        time: "O(n) average",
        space: "O(n) (violates the O(1) extra space requirement)",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public int firstMissingPositive(int[] nums) {
        Set<Integer> positives = new HashSet<>();
        for (int num : nums) {
            if (num > 0) {
                positives.add(num);
            }
        }

        int candidate = 1;
        while (positives.contains(candidate)) {
            candidate++;
        }
        return candidate;
    }
}`
      },
      optimal: {
        approach:
          "Perform **in-place cyclic placement**: for each index `i`, while `nums[i]` is in `[1, n]` and not already sitting at its home `nums[nums[i] - 1]`, swap it into place. Then scan `i = 0 .. n - 1` and return the first `i + 1` where `nums[i] != i + 1` (or `n + 1` if all match).",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int firstMissingPositive(int[] nums) {
        int n = nums.length;

        // Pass 1: Place every value v in [1, n] at index v - 1
        for (int i = 0; i < n; i++) {
            while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
                int targetIdx = nums[i] - 1;
                int temp = nums[i];
                nums[i] = nums[targetIdx];
                nums[targetIdx] = temp;
            }
        }

        // Pass 2: First index out of place exposes the answer
        for (int i = 0; i < n; i++) {
            if (nums[i] != i + 1) {
                return i + 1;
            }
        }
        return n + 1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Cyclic placement uses the array's own indices `0 .. n - 1` as slots for `1 .. n`, eliminating the entire `O(n)` `HashSet` while preserving true `O(n)` time.",
        alternatives: [
          "**Sorting (`O(n log n)`):** Violates the `O(n)` time requirement.",
          "**Sign-marking (like #28):** Also works in `O(n)` time and `O(1)` space after first sanitizing non-positives/out-of-range values to `n + 1`, though cyclic placement avoids modifying values outside `[1, n]`."
        ],
        honestNote:
          "**Why is the `while` loop still `O(n)` overall?** Every single swap places at least one number into its **permanent home index** (`nums[targetIdx] == targetIdx + 1`). Once seated, a number is never swapped again — so at most `n` swaps happen across the ENTIRE outer loop!"
      },
      dryRun: {
        setup: "Trace on `nums = [3, 4, -1, 1]` (`n = 4`).",
        columns: ["i", "Swap step(s)", "Array after i"],
        rows: [
          ["0", "`3` → idx `2` (`[-1,4,3,1]`); `-1` out of range, stop", "`[-1, 4, 3, 1]`"],
          ["1", "`4` → idx `3` (`[-1,1,3,4]`); `1` → idx `0` (`[1,-1,3,4]`); `-1` stop", "`[1, -1, 3, 4]`"],
          ["2", "`3` already at idx `2`", "`[1, -1, 3, 4]`"],
          ["3", "`4` already at idx `3`", "`[1, -1, 3, 4]`"],
          ["Scan", "`i=0: 1==1`, `i=1: -1 != 2`!", "Return `2`"]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "All consecutive `1..n` (`[1, 2, 3]`) → every index matches, returns `n + 1 = 4`.",
        "Duplicates like `[1, 1]` → guard `nums[nums[i] - 1] != nums[i]` prevents an **infinite swap loop**!",
        "All negatives or values `> n` (`[-5, -2, 100]`) → Pass 1 does zero swaps, Pass 2 returns `1` at `i = 0`."
      ],
      commonMistake:
        "Writing `nums[i] != i + 1` instead of `nums[nums[i] - 1] != nums[i]` in the `while` condition — on duplicate inputs like `[1, 1]`, index `1` swaps `1` with `1` at index `0` **forever** (infinite loop / Time Limit Exceeded)!"
    },

    /* ========================= QUESTION 39 ========================= */
    {
      number: 39,
      title: "Max Points on a Line",
      difficulty: "Hard",
      statement:
        "Given an array `points` where `points[i] = [xi, yi]` represents distinct points on the 2D plane, return the **maximum number of points** that lie on the **same straight line**.",
      example: "Input:  points = [[1, 1], [3, 2], [5, 3], [4, 1], [2, 3], [1, 4]]\nOutput: 4\n\nExplanation: Points (1,4), (2,3), (3,2), and (4,1) all share slope -1.",
      constraints: [
        "`1 <= points.length <= 300`",
        "`points[i].length == 2`",
        "`-10^4 <= xi, yi <= 10^4`",
        "All points are unique."
      ],
      howToThink: [
        "**Fix one anchor point `i` at a time:** Any line through point `i` is uniquely identified by its **slope** `(dy / dx)`!",
        "**Count slopes in a `HashMap`:** For each anchor `i`, loop over all later points `j > i`, compute the slope from `i` to `j`, and count how many points share that slope. Answer for anchor `i` is `maxSlopeCount + 1` (plus 1 for anchor `i` itself!).",
        "**Never use `double` for slopes!** Floating-point division loses precision (`1.0/3.0`) and suffers from `-0.0` vs `+0.0` and `Infinity` on vertical lines.",
        "**Use exact reduced fractions via `gcd`:** Divide `(dy, dx)` by `gcd(|dx|, |dy|)` and normalize signs so `dx > 0` (vertical lines become `\"1/0\"`, horizontal lines become `\"0/1\"`). Hash the string key `dy + \"/\" + dx`!"
      ],
      bruteForce: {
        approach:
          "Try every pair of points `(i, j)` to define a line, then count how many points `k` are collinear with `(i, j)` using exact integer cross-product: `(y2 - y1) * (x3 - x1) == (y3 - y1) * (x2 - x1)`.",
        time: "O(n³)",
        space: "O(1)",
        code: `class Solution {
    public int maxPoints(int[][] points) {
        int n = points.length;
        if (n <= 2) return n;

        int maxCount = 2;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                long dx1 = points[j][0] - points[i][0];
                long dy1 = points[j][1] - points[i][1];
                int count = 2;

                for (int k = j + 1; k < n; k++) {
                    long dx2 = points[k][0] - points[i][0];
                    long dy2 = points[k][1] - points[i][1];
                    if (dy1 * dx2 == dy2 * dx1) {
                        count++;
                    }
                }
                maxCount = Math.max(maxCount, count);
            }
        }
        return maxCount;
    }
}`
      },
      optimal: {
        approach:
          "For each anchor point `i`, use a fresh `HashMap<String, Integer>` to count exact **reduced slope keys** `dy/dx` (via `gcd` with normalized signs) to every later point `j > i`. Track the largest bucket size `+ 1` (for the anchor itself).",
        time: "O(n²) average",
        space: "O(n)",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int maxPoints(int[][] points) {
        int n = points.length;
        if (n <= 2) return n;

        int best = 1;
        for (int i = 0; i < n; i++) {
            Map<String, Integer> slopeCount = new HashMap<>();
            int localMax = 0;

            for (int j = i + 1; j < n; j++) {
                int dx = points[j][0] - points[i][0];
                int dy = points[j][1] - points[i][1];

                String key;
                if (dx == 0) {
                    key = "1/0"; // Vertical line
                } else if (dy == 0) {
                    key = "0/1"; // Horizontal line
                } else {
                    int g = gcd(Math.abs(dx), Math.abs(dy));
                    dx /= g;
                    dy /= g;
                    if (dx < 0) { // Normalize sign so dx > 0
                        dx = -dx;
                        dy = -dy;
                    }
                    key = dy + "/" + dx;
                }

                int count = slopeCount.getOrDefault(key, 0) + 1;
                slopeCount.put(key, count);
                localMax = Math.max(localMax, count);
            }
            best = Math.max(best, localMax + 1); // +1 includes anchor point i
        }
        return best;
    }

    private int gcd(int a, int b) {
        while (b != 0) {
            int temp = a % b;
            a = b;
            b = temp;
        }
        return a;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Grouping points around each anchor by reduced slope hash removes the third nested loop (`k`), dropping time from `O(n³)` down to `O(n²)` with exact arithmetic.",
        alternatives: [
          "**Using `double` slope (`(double) dy / dx`):** Unsafe due to rounding collisions, `-0.0` vs `+0.0` hashing differently in Java `Double`, and division-by-zero on vertical lines.",
          "**Cross-product triple loop (`O(n³)`):** Completely exact with zero hashing overhead, actually okay for `n = 300`, yet still asymptotically slower than `O(n²)`."
        ],
        honestNote:
          "Why does `j = i + 1` still find the global answer? Any optimal line containing `k >= 2` points has a **first** point `i` in the array; when `i` is the anchor, **all** remaining `k - 1` points on that line appear at indices `j > i`!"
      },
      dryRun: {
        setup: "Trace anchor `i = 0` (`(1, 1)`) on `points = [[1,1], [2,2], [3,3], [1,4]]`.",
        columns: ["j (point)", "(dx, dy)", "Normalized key", "slopeCount after"],
        rows: [
          ["1 `(2,2)`", "`(1, 1)`", "`\"1/1\"`", "`{\"1/1\": 1}`"],
          ["2 `(3,3)`", "`(2, 2)` (`g = 2`)", "`\"1/1\"`", "`{\"1/1\": 2}`"],
          ["3 `(1,4)`", "`(0, 3)` (vertical)", "`\"1/0\"`", "`{\"1/1\": 2, \"1/0\": 1}`"]
        ],
        result: "`localMax = 2` → `localMax + 1 = 3` points on the line `y = x`."
      },
      edgeCases: [
        "1 or 2 points total → handled immediately by `if (n <= 2) return n;`.",
        "Vertical line (`dx == 0`) → mapped to `\"1/0\"` without dividing by zero.",
        "Opposite direction vectors like `(-2, 4)` and `(2, -4)` → sign normalization converts both to `\"-2/1\"`."
      ],
      commonMistake:
        "Forgetting to normalize the sign when dividing by `gcd` (leaving `\"2/-1\"` and `\"-2/1\"` as two separate `HashMap` keys even though they represent the exact same slope!) or forgetting `+ 1` for the anchor point."
    },

    /* ========================= QUESTION 40 ========================= */
    {
      number: 40,
      title: "Insert Delete GetRandom O(1) - Duplicates Allowed",
      difficulty: "Hard",
      statement:
        "Implement `RandomizedCollection`, a multiset supporting **duplicates**, with all three operations running in **average `O(1)`** time:\n- `insert(val)`: Always adds `val`; returns `true` if `val` was **not** previously present, `false` otherwise.\n- `remove(val)`: Removes **one** occurrence of `val` if present; returns `true` if removed, `false` otherwise.\n- `getRandom()`: Returns a random element, where each element's probability is **proportional to its count**.",
      example: "Input:\n  rc.insert(1);   // true  (list: [1])\n  rc.insert(1);   // false (list: [1, 1])\n  rc.insert(2);   // true  (list: [1, 1, 2])\n  rc.getRandom(); // 1 with 2/3 chance, 2 with 1/3 chance\n  rc.remove(1);   // true  (list: [1, 2])\n  rc.getRandom(); // 1 or 2 with 1/2 chance each",
      constraints: [
        "`-2^31 <= val <= 2^31 - 1`",
        "At most `2 * 10^5` total calls.",
        "At least one element exists whenever `getRandom()` is called."
      ],
      howToThink: [
        "**Upgrade directly from #37:** Keep `ArrayList<Integer> list` (storing every copy so duplicates automatically get proportional random probability!), and upgrade the map from `val -> index` to **`val -> Set<Integer>` of ALL indices** where `val` sits!",
        "**Use `LinkedHashSet` for strict `O(1)` arbitrary removal:** Grabbing the first element with `iterator().next()` on a `LinkedHashSet` is guaranteed `O(1)` (even after growth/shrink cycles).",
        "**Careful swap-with-last order when `removeIdx != lastIdx`:**\n  1. Remove `removeIdx` from `val`'s set **first**.\n  2. If `removeIdx != lastIdx`, copy `lastVal` into `list[removeIdx]`, then remove `lastIdx` from `lastVal`'s set and add `removeIdx` to `lastVal`'s set.\n  3. Pop the last slot of `list` and delete `val`'s map key if its set is now empty.",
        "**Trace the subtle self-swap case (`val == lastVal` and `removeIdx != lastIdx`):** Because we removed `removeIdx` in step 1 and both `lastVal`'s set and `val`'s set are the same object, step 2 swaps `lastIdx` out and puts `removeIdx` cleanly back in!"
      ],
      bruteForce: {
        approach:
          "Store all elements (including duplicates) in a plain `ArrayList<Integer>`. `insert` appends in `O(1)` after an `O(n)` `contains` check; `remove` scans and removes in `O(n)`; `getRandom` picks a random index in `O(1)`.",
        time: "O(n) insert/remove, O(1) getRandom",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.List;
import java.util.Random;

class RandomizedCollection {
    private final List<Integer> list = new ArrayList<>();
    private final Random rand = new Random();

    public boolean insert(int val) {
        boolean notPresent = !list.contains(val);
        list.add(val);
        return notPresent;
    }

    public boolean remove(int val) {
        int idx = list.indexOf(val);
        if (idx == -1) return false;
        list.remove(idx);
        return true;
    }

    public int getRandom() {
        return list.get(rand.nextInt(list.size()));
    }
}`
      },
      optimal: {
        approach:
          "Combine an `ArrayList<Integer>` (proportional random sampling in `O(1)`) with a `HashMap<Integer, Set<Integer>>` using `LinkedHashSet` buckets of indices. On `remove(val)`, detach one index from `val`'s set, swap with the last element if needed while updating `lastVal`'s index set, and pop the last slot.",
        time: "O(1) average for insert, remove, and getRandom",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;

class RandomizedCollection {
    private final List<Integer> list = new ArrayList<>();
    private final Map<Integer, Set<Integer>> indexMap = new HashMap<>();
    private final Random rand = new Random();

    public boolean insert(int val) {
        Set<Integer> indices = indexMap.get(val);
        boolean notPresent = (indices == null || indices.isEmpty());

        if (indices == null) {
            indices = new LinkedHashSet<>();
            indexMap.put(val, indices);
        }
        indices.add(list.size());
        list.add(val);
        return notPresent;
    }

    public boolean remove(int val) {
        Set<Integer> valIndices = indexMap.get(val);
        if (valIndices == null || valIndices.isEmpty()) return false;

        int removeIdx = valIndices.iterator().next();
        valIndices.remove(removeIdx);

        int lastIdx = list.size() - 1;
        int lastVal = list.get(lastIdx);

        if (removeIdx != lastIdx) {
            list.set(removeIdx, lastVal);
            Set<Integer> lastIndices = indexMap.get(lastVal);
            lastIndices.remove(lastIdx);
            lastIndices.add(removeIdx);
        }

        list.remove(lastIdx);
        if (valIndices.isEmpty()) {
            indexMap.remove(val);
        }
        return true;
    }

    public int getRandom() {
        return list.get(rand.nextInt(list.size()));
    }
}`
      },
      whyThisPattern: {
        removes:
          "Mapping each value to a `Set` of its indices preserves `O(1)` lookup and swap-with-last deletion even when the same value lives at multiple slots in the `ArrayList`.",
        alternatives: [
          "**`ArrayList` only:** `contains` and `remove` both scan linearly (`O(n)`).",
          "**`HashMap<Integer, Integer>` (single index, like #37):** Cannot track multiple positions of a duplicate value, losing old copies on overwrite."
        ],
        honestNote:
          "Using `LinkedHashSet` instead of `HashSet` guarantees `iterator().next()` is strictly `O(1)` even if a bucket previously held many elements and was emptied. Also, the `if (removeIdx != lastIdx)` check avoids any self-update hazard when popping the tail."
      },
      dryRun: {
        setup: "Trace `insert(1), insert(1), insert(2), remove(1)` where `removeIdx = 0`:",
        columns: ["Operation", "list after", "indexMap after", "Return"],
        rows: [
          ["insert(1)", "`[1]`", "`{1: {0}}`", "`true`"],
          ["insert(1)", "`[1, 1]`", "`{1: {0, 1}}`", "`false`"],
          ["insert(2)", "`[1, 1, 2]`", "`{1: {0, 1}, 2: {2}}`", "`true`"],
          ["remove(1)", "`[2, 1]` (2 moved from 2 → 0)", "`{1: {1}, 2: {0}}`", "`true`"]
        ],
        result: "`getRandom()` now picks `1` or `2` with exact 50/50 probability!"
      },
      edgeCases: [
        "Removing a value when a duplicate of **that exact same value** is at `lastIdx` → `removeIdx != lastIdx` swaps index `lastIdx` out and re-inserts `removeIdx` into the same set cleanly.",
        "Removing the sole copy at `lastIdx` → skips swap block, pops list, deletes empty key from `indexMap`.",
        "Inserting a value again after all its copies were removed → returns `true` properly."
      ],
      commonMistake:
        "Calling `lastIndices.add(removeIdx)` **before** `lastIndices.remove(lastIdx)` without removing `removeIdx` from `valIndices` first — when `val == lastVal`, the set silently corrupts and leaves a stale index pointing past `list.size() - 1`."
    }
  ]
};
