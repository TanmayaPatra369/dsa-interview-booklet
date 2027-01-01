/* ==========================================================================
   Chapter 5: Binary Search (Questions 121–148)
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[5] = {
  intro: {
    whatItIs: [
      "Binary Search cuts your remaining search space **in half** on every single step, shrinking `O(n)` linear scans down to `O(log n)`. Checking one million items takes at most **20 comparisons** instead of a million.",
      "In interviews, Binary Search shows up in **three main shapes**: (1) **Classic Index Search** — find an exact value inside a sorted array; (2) **Lower / Upper Bound** — find the first or last index where a condition flips from `false` to `true` (great for duplicates, insert positions, rotated arrays, and peaks); and (3) **Binary Search on Answer** — when the array itself isn't even sorted, you binary search the range of possible answers using a **monotonic predicate** `canAchieve(mid)` (if speed `k` works, every speed `> k` also works)."
    ],
    clues: [
      "The input array (or matrix) is **sorted**, **rotated sorted**, or forms a **mountain / bitonic** shape.",
      "The problem explicitly asks for `O(log n)` or `O(log(m * n))` time.",
      "You want the **minimum value that works** or the **maximum value that works** (e.g., minimum eating speed, minimum ship capacity, maximum square root `<= x`).",
      "A yes/no helper function `feasible(x)` produces a monotonic pattern like `false, false, false, true, true, true` (or `true, true, false, false`).",
      "You need the **first occurrence**, **last occurrence**, or **insertion point** of a target in sorted data."
    ],
    templateSummary:
      "Always compute the midpoint as `int mid = left + (right - left) / 2` to prevent integer overflow. Choose **closed interval `[left, right]`** (`while (left <= right)`) for exact match, or **boundary search** (`while (left < right)`) when converging onto the first index where a condition becomes `true`.",
    javaTemplate: `class BinarySearchTemplates {
    // Template A: Classic exact match — closed interval [left, right]
    public int exactSearch(int[] nums, int target) {
        int left = 0;
        int right = nums.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) {
                return mid;
            } else if (nums[mid] < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        return -1;
    }

    // Template B: Lower Bound — first index where nums[i] >= target
    // For Upper Bound (first > target), change >= to >
    public int lowerBound(int[] nums, int target) {
        int left = 0;
        int right = nums.length; // note: exclusive upper bound
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] >= target) {
                right = mid;     // mid might be the first valid index
            } else {
                left = mid + 1;  // mid is definitely too small
            }
        }
        return left;
    }

    // Template C: Binary Search on Answer — minimum feasible value
    public int minFeasibleAnswer(int low, int high) {
        int left = low;
        int right = high;
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (isFeasible(mid)) {
                right = mid;     // mid works; try smaller values
            } else {
                left = mid + 1;  // mid fails; must go larger
            }
        }
        return left;
    }

    private boolean isFeasible(int candidate) {
        // Monotonic predicate: false, false, ..., true, true
        return candidate >= 0;
    }
}`,
    templateNotes: [
      "**Never write `(left + right) / 2`** — when `left` and `right` are large positive `int` values, their sum overflows into a negative number. Always use `left + (right - left) / 2`.",
      "**Match loop condition to boundary updates:** With `while (left <= right)`, always move past `mid` (`left = mid + 1` and `right = mid - 1`). With `while (left < right)`, keep `mid` on the winning side (`right = mid` and `left = mid + 1`) so the window strictly shrinks and never loops forever.",
      "**Watch for upper-mid rounding:** When you need the *last* `true` in `true, true, false, false` using `left = mid` and `right = mid - 1`, compute `int mid = left + (right - left + 1) / 2` so a 2-element window `[left, left + 1]` cannot stall at `mid = left`."
    ]
  },

  questions: [
    /* ========================= QUESTION 121 ========================= */
    {
      number: 121,
      title: "Binary Search",
      difficulty: "Easy",
      statement:
        "Given an array of integers `nums` sorted in ascending order and an integer `target`, write a function to search `target` in `nums`. If `target` exists, return its index. Otherwise, return `-1`. You must write an algorithm with `O(log n)` runtime complexity.",
      example: "Input:  nums = [-1, 0, 3, 5, 9, 12], target = 9\nOutput: 4\n\nExplanation: 9 exists in nums and its index is 4.",
      constraints: [
        "`1 <= nums.length <= 10^4`",
        "`-10^4 < nums[i], target < 10^4`",
        "All integers in `nums` are unique.",
        "`nums` is sorted in ascending order."
      ],
      howToThink: [
        "**Notice the guarantee:** `nums` is sorted in ascending order with unique elements, and the prompt asks for `O(log n)` time.",
        "**Ask yourself what checking the middle tells you:** If `nums[mid] < target`, every element at or left of `mid` is strictly smaller than `target`, so the entire left half can be discarded safely.",
        "**Choose your interval invariant:** Using a closed interval `[left, right]` means every remaining candidate index lies between `left` and `right` inclusive. The loop stops when the interval becomes empty (`left > right`).",
        "**Protect against overflow:** Compute `mid = left + (right - left) / 2` out of habit, even when array lengths are small — interviewers specifically look for this."
      ],
      bruteForce: {
        approach:
          "Scan through `nums` from index `0` to `nums.length - 1`. Return `i` as soon as `nums[i] == target`, or `-1` if the loop ends without finding it.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int search(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] == target) {
                return i;
            }
        }
        return -1;
    }
}`
      },
      optimal: {
        approach:
          "Maintain a closed search range `[left, right]` initialized to `[0, nums.length - 1]`. Repeatedly check the middle element `nums[mid]`: return `mid` on a match, discard the left half (`left = mid + 1`) if `nums[mid] < target`, or discard the right half (`right = mid - 1`) if `nums[mid] > target`.",
        time: "O(log n)",
        space: "O(1)",
        code: `class Solution {
    public int search(int[] nums, int target) {
        int left = 0;
        int right = nums.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) {
                return mid;
            } else if (nums[mid] < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        return -1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Checking the midpoint eliminates **half** of the remaining candidates on every comparison instead of just one element, turning `O(n)` steps into `O(log n)`.",
        alternatives: [
          "**Linear scan (`O(n)`):** Simple, zero bugs, but ignores the sorted property and violates the `O(log n)` requirement.",
          "**HashMap lookup (`O(1)` query):** Requires `O(n)` preprocessing time and `O(n)` extra space, which is slower and heavier for a single lookup.",
          "**Recursive Binary Search:** Same `O(log n)` time, but uses `O(log n)` call-stack space instead of `O(1)` iterative space."
        ],
        honestNote:
          "In real Java code, `Arrays.binarySearch(nums, target)` exists in the standard library (it returns `-(insertionPoint) - 1` when missing). In interviews, always write the loop yourself unless told you may use the library."
      },
      dryRun: {
        setup: "Trace on `nums = [-1, 0, 3, 5, 9, 12]`, `target = 9`.",
        columns: ["Step", "left", "right", "mid", "nums[mid]", "Action"],
        rows: [
          ["1", "0", "5", "2", "3", "`3 < 9` → search right: `left = 3`"],
          ["2", "3", "5", "4", "9", "`9 == 9` → found! Return `4`"]
        ],
        result: "Returns `4` in just 2 comparisons."
      },
      edgeCases: [
        "Single-element array `[5]` with `target = 5` → `left = 0, right = 0, mid = 0` → returns `0` (this is why `left <= right` is essential).",
        "Target smaller than all elements (e.g., `-10`) → `right` drops below `0`, loop exits cleanly, returns `-1`.",
        "Target larger than all elements (e.g., `100`) → `left` moves to `nums.length`, loop exits cleanly, returns `-1`.",
        "Target lies strictly between two elements (e.g., `2`) → returns `-1`."
      ],
      commonMistake:
        "Using `while (left < right)` with `return -1` at the end — when the range narrows to a single element where `left == right`, the loop exits early and misses the target at that index."
    },

    /* ========================= QUESTION 122 ========================= */
    {
      number: 122,
      title: "Search Insert Position",
      difficulty: "Easy",
      statement:
        "Given a sorted array of distinct integers `nums` and a `target` value, return the index if the target is found. If not, return the index where it would be if it were inserted in order. You must write an algorithm with `O(log n)` runtime complexity.",
      example: "Input:  nums = [1, 3, 5, 6], target = 2\nOutput: 1\n\nExplanation: 2 is not in nums; to keep the array sorted, it belongs at index 1.",
      constraints: [
        "`1 <= nums.length <= 10^4`",
        "`-10^4 <= nums[i], target <= 10^4`",
        "`nums` contains distinct values sorted in ascending order."
      ],
      howToThink: [
        "**Reframe the question:** Whether `target` exists or not, you are looking for the **first index `i` where `nums[i] >= target`** (the classic lower bound). If no element is `>= target`, the answer is `nums.length`.",
        "**Notice what `left` represents when classic binary search finishes:** Every index `< left` has value `< target`, and every index `> right` has value `> target`. When the loop ends with `left == right + 1`, `left` sits right at the first element `>= target`.",
        "**Spot the two clean options:** Both the closed-interval `while (left <= right)` returning `left` and the lower-bound template `while (left < right)` with `right = nums.length` solve this identically."
      ],
      bruteForce: {
        approach:
          "Scan `nums` from left to right. The first time you see `nums[i] >= target`, return `i`. If you finish the loop without seeing any value `>= target`, return `nums.length`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int searchInsert(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] >= target) {
                return i;
            }
        }
        return nums.length;
    }
}`
      },
      optimal: {
        approach:
          "Run the lower-bound binary search over `[0, nums.length]` (inclusive of `nums.length` so inserting at the very end is naturally included). If `nums[mid] >= target`, `mid` could be the answer so pull `right = mid`; otherwise discard `mid` with `left = mid + 1`. When `left == right`, return `left`.",
        time: "O(log n)",
        space: "O(1)",
        code: `class Solution {
    public int searchInsert(int[] nums, int target) {
        int left = 0;
        int right = nums.length;
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] >= target) {
                right = mid;
            } else {
                left = mid + 1;
            }
        }
        return left;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Lower-bound binary search removes the linear scan to locate the boundary between elements `< target` and elements `>= target`, dropping time from `O(n)` to `O(log n)`.",
        alternatives: [
          "**Linear scan (`O(n)`):** Fails the required `O(log n)` runtime.",
          "**Closed-interval search returning `left`:** Works equally well in `O(log n)` time and `O(1)` space; the lower-bound version has the bonus of also handling duplicates cleanly (returning the *first* match)."
        ],
        honestNote:
          "If an interviewer follows up with \"what if duplicates exist and we want the first insert position?\", this exact lower-bound code already works with zero edits."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 3, 5, 6]`, `target = 2` (`right` starts at `4`).",
        columns: ["Step", "left", "right", "mid", "nums[mid]", "Action"],
        rows: [
          ["1", "0", "4", "2", "5", "`5 >= 2` → `right = 2`"],
          ["2", "0", "2", "1", "3", "`3 >= 2` → `right = 1`"],
          ["3", "0", "1", "0", "1", "`1 < 2` → `left = 1`"],
          ["Stop", "1", "1", "—", "—", "`left == right` → return `1`"]
        ],
        result: "Returns `1`, the exact insertion index for `2`."
      },
      edgeCases: [
        "Target smaller than `nums[0]` (e.g., `0`) → `left` stays `0`, returns `0`.",
        "Target larger than `nums[n - 1]` (e.g., `7`) → `left` climbs to `nums.length` (`4`), returns `4`.",
        "Target already present (e.g., `5`) → returns index `2`.",
        "Single-element array `[1]` with `target = 2` → returns `1`; with `target = 0` → returns `0`."
      ],
      commonMistake:
        "Initializing `right = nums.length - 1` when using the `while (left < right)` template — that makes it impossible to ever return `nums.length` when `target` is greater than every element in `nums`."
    },

    /* ========================= QUESTION 123 ========================= */
    {
      number: 123,
      title: "Guess Number Higher or Lower",
      difficulty: "Easy",
      statement:
        "A number game picks a secret integer between `1` and `n` inclusive. You call a pre-defined API `int guess(int num)` that returns `-1` if your guess is **higher** than the secret number, `1` if your guess is **lower** than the secret number, and `0` if your guess is **correct**. Return the secret number.",
      example: "Input:  n = 10, pick = 6\nOutput: 6\n\nExplanation: Calling guess(5) returns 1 (too low), guess(8) returns -1 (too high), guess(6) returns 0 (correct).",
      constraints: [
        "`1 <= n <= 2^31 - 1`",
        "`1 <= pick <= n`"
      ],
      howToThink: [
        "**Spot the hidden sorted array:** There is no array in memory, just the sorted range of integers `1, 2, ..., n`. Calling `guess(mid)` gives you the exact three-way comparison result you normally get from comparing `mid` to `target`.",
        "**Watch the constraint `n <= 2^31 - 1`!** This problem is literally famous for breaking `(left + right) / 2` because `left + right` overflows a signed 32-bit `int`.",
        "**Double-check the API return signs carefully:** `guess(mid) == -1` means **`mid` is too HIGH** (not too low!), so move `right = mid - 1`. Getting `-1` and `1` flipped is the #1 interview bug here."
      ],
      bruteForce: {
        approach:
          "Try every integer `i` from `1` to `n`, calling `guess(i)` until it returns `0`.",
        time: "O(n)",
        space: "O(1)",
        code: `public class Solution extends GuessGame {
    public int guessNumber(int n) {
        for (int i = 1; i <= n; i++) {
            if (guess(i) == 0) {
                return i;
            }
        }
        return -1;
    }
}`
      },
      optimal: {
        approach:
          "Apply classic closed-interval binary search over `[1, n]`. Compute `mid = left + (right - left) / 2` to prevent overflow when `n` approaches `Integer.MAX_VALUE`. Call `guess(mid)` once per iteration: if `0`, return `mid`; if `-1` (guess too high), shrink right to `mid - 1`; if `1` (guess too low), advance left to `mid + 1`.",
        time: "O(log n)",
        space: "O(1)",
        code: `public class Solution extends GuessGame {
    public int guessNumber(int n) {
        int left = 1;
        int right = n;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            int res = guess(mid);
            if (res == 0) {
                return mid;
            } else if (res < 0) {
                right = mid - 1;
            } else {
                left = mid + 1;
            }
        }
        return -1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Binary search eliminates half of the `[1, n]` number line on every API call. When `n = 2^31 - 1`, it needs at most **31 API calls** instead of up to 2.1 billion.",
        alternatives: [
          "**Linear guessing (`O(n)`):** Immediately times out when `n` is up to `2^31 - 1`.",
          "**Ternary search (`O(log3 n)`):** Still logarithmic and actually makes *more* `guess()` calls per factor reduction (2 calls per step instead of 1), so binary search is strictly faster here."
        ],
        honestNote:
          "Store `int res = guess(mid);` in a local variable so you do not call the API twice per iteration (which doubles your queries and can be costly if the API has latency or rate limits)."
      },
      dryRun: {
        setup: "Trace on `n = 10`, secret `pick = 6`.",
        columns: ["Step", "left", "right", "mid", "guess(mid)", "Action"],
        rows: [
          ["1", "1", "10", "5", "1", "Too low → `left = 6`"],
          ["2", "6", "10", "8", "-1", "Too high → `right = 7`"],
          ["3", "6", "7", "6", "0", "Exact match → return `6`"]
        ],
        result: "Returns `6` in 3 calls."
      },
      edgeCases: [
        "`n = 1, pick = 1` → `left = 1, right = 1, mid = 1` → returns `1` on the first call.",
        "`n = Integer.MAX_VALUE (2147483647), pick = 2147483647` → `left + (right - left) / 2` never overflows, safely converges to `2147483647`.",
        "`pick = 1` → repeatedly goes left until `mid = 1` returns `0`."
      ],
      commonMistake:
        "Writing `int mid = (left + right) / 2;` — for `n = 2^31 - 1`, this overflows to a negative number on the very second step and causes an infinite loop or wrong guess."
    },

    /* ========================= QUESTION 124 ========================= */
    {
      number: 124,
      title: "First Bad Version",
      difficulty: "Easy",
      statement:
        "You have `n` versions `[1, 2, ..., n]` and want to find the **first** bad version. Once a version is bad, every version after it is also bad. You are given an API `boolean isBadVersion(int version)` that returns whether `version` is bad. Implement a function to find the first bad version while minimizing the number of calls to the API.",
      example: "Input:  n = 5, bad = 4\nOutput: 4\n\nExplanation: isBadVersion(3) -> false, isBadVersion(5) -> true, isBadVersion(4) -> true. So 4 is the first bad version.",
      constraints: [
        "`1 <= bad <= n <= 2^31 - 1`"
      ],
      howToThink: [
        "**Visualize the boolean array:** `isBadVersion(1..n)` produces `[false, false, ..., false, true, true, ..., true]`. You want the **leftmost `true`**.",
        "**Do not stop immediately when `isBadVersion(mid)` is `true`!** That only tells you `mid` is bad — an earlier version might also be bad. So keep `mid` inside your range by setting `right = mid`.",
        "**When `isBadVersion(mid)` is `false`:** Neither `mid` nor anything before it can be the first bad version, so safely discard them with `left = mid + 1`.",
        "**Use overflow-safe midpoint:** Because `n` can be `2^31 - 1`, `left + (right - left) / 2` is mandatory."
      ],
      bruteForce: {
        approach:
          "Check every version `1, 2, ..., n` in order and return the very first version where `isBadVersion(v)` returns `true`.",
        time: "O(n)",
        space: "O(1)",
        code: `public class Solution extends VersionControl {
    public int firstBadVersion(int n) {
        for (int v = 1; v < n; v++) {
            if (isBadVersion(v)) {
                return v;
            }
        }
        return n;
    }
}`
      },
      optimal: {
        approach:
          "Use boundary binary search over `[1, n]` with `while (left < right)`. If `isBadVersion(mid)` is `true`, the first bad version is at `mid` or earlier, so set `right = mid`. Otherwise set `left = mid + 1`. When `left == right`, that single remaining version must be the first bad version.",
        time: "O(log n)",
        space: "O(1)",
        code: `public class Solution extends VersionControl {
    public int firstBadVersion(int n) {
        int left = 1;
        int right = n;
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (isBadVersion(mid)) {
                right = mid;
            } else {
                left = mid + 1;
            }
        }
        return left;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Because the bad-version property is monotonic (`false...false, true...true`), binary search cuts the search range in half on every API call instead of scanning version by version.",
        alternatives: [
          "**Linear scan (`O(n)`):** Hits Time Limit Exceeded when `n` is up to `2^31 - 1`.",
          "**Tracking `ans = mid` with `while (left <= right)` and `right = mid - 1`:** Also `O(log n)` and completely valid, though `while (left < right)` with `right = mid` matches the standard lower-bound template directly."
        ],
        honestNote:
          "Notice the real-world connection: this is literally how `git bisect` locates the commit that introduced a regression in a large repository."
      },
      dryRun: {
        setup: "Trace on `n = 5`, `bad = 4` (`[F, F, F, T, T]`).",
        columns: ["Step", "left", "right", "mid", "isBadVersion(mid)", "Action"],
        rows: [
          ["1", "1", "5", "3", "false", "`left = 4`"],
          ["2", "4", "5", "4", "true", "`right = 4`"],
          ["Stop", "4", "4", "—", "—", "`left == right` → return `4`"]
        ],
        result: "Returns `4` in just 2 API calls."
      },
      edgeCases: [
        "`n = 1, bad = 1` → loop does not run, returns `1` with 0 unnecessary calls.",
        "`bad = 1` (all versions bad) → `right` keeps halving down to `1`, returns `1`.",
        "`bad = n = Integer.MAX_VALUE` → `left + (right - left) / 2` avoids overflow and returns `Integer.MAX_VALUE`."
      ],
      commonMistake:
        "Setting `right = mid - 1` when `isBadVersion(mid)` is `true` without saving `mid` — if `mid` itself was the first bad version, you just discarded the correct answer."
    },

    /* ========================= QUESTION 125 ========================= */
    {
      number: 125,
      title: "Sqrt(x)",
      difficulty: "Easy",
      statement:
        "Given a non-negative integer `x`, return the square root of `x` rounded **down** to the nearest integer. The returned integer should be non-negative as well. You must not use any built-in exponent function or operator such as `Math.sqrt(x)` or `Math.pow(x, 0.5)`.",
      example: "Input:  x = 8\nOutput: 2\n\nExplanation: The square root of 8 is 2.82842..., and rounding down to the nearest integer gives 2.",
      constraints: [
        "`0 <= x <= 2^31 - 1`"
      ],
      howToThink: [
        "**Turn it into a monotonic search:** As integer `k` grows from `0` to `x`, `k * k` strictly increases. We want the **largest integer `k` such that `k * k <= x`**.",
        "**Shrink the upper bound:** For any `x >= 2`, the integer square root is always `<= x / 2` (since `(x / 2)^2 >= x` for `x >= 4`, and for `x = 2, 3`, `x / 2 = 1` which is exact!). Handling `x < 2` directly lets us search `[1, x / 2]`.",
        "**Prevent multiplication overflow!** Even if `mid` fits in an `int`, `mid * mid` overflows `int` whenever `mid > 46340`. Use `mid <= x / mid` (exact integer division comparison, zero overflow!) or cast to `long`."
      ],
      bruteForce: {
        approach:
          "Start at `k = 0` and increment `k` while `(long) (k + 1) * (k + 1) <= x`. Return `k`.",
        time: "O(√x)",
        space: "O(1)",
        code: `class Solution {
    public int mySqrt(int x) {
        if (x < 2) return x;
        long k = 1;
        while ((k + 1) * (k + 1) <= x) {
            k++;
        }
        return (int) k;
    }
}`
      },
      optimal: {
        approach:
          "Handle `x < 2` immediately. Otherwise binary search `[1, x / 2]` for the largest `mid` with `mid <= x / mid` (equivalent to `mid * mid <= x` without overflow). Whenever `mid <= x / mid`, save `ans = mid` and push `left = mid + 1` to see if a larger integer also works; otherwise pull `right = mid - 1`.",
        time: "O(log x)",
        space: "O(1)",
        code: `class Solution {
    public int mySqrt(int x) {
        if (x < 2) return x;
        int left = 1;
        int right = x / 2;
        int ans = 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (mid <= x / mid) {
                ans = mid;
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        return ans;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Binary search on the answer space `[1, x / 2]` replaces `O(√x)` incremental squaring (up to 46,340 iterations for `x = 2^31 - 1`) with at most **30 iterations**.",
        alternatives: [
          "**Linear search (`O(√x)`):** Acceptable for tiny inputs, noticeably slower than `O(log x)` for large `x`.",
          "**Newton's Method (`O(log log x)`):** Faster asymptotically, but requires knowing the update formula `r = (r + x / r) / 2` and avoiding subtle overflow/convergence traps."
        ],
        honestNote:
          "Comparing `mid <= x / mid` is even cleaner than `(long) mid * mid <= x` because it works without needing a wider integer type (and `mid >= 1`, so division by zero can never happen)."
      },
      dryRun: {
        setup: "Trace on `x = 8` → search `[1, 4]`.",
        columns: ["Step", "left", "right", "mid", "x / mid", "mid <= x/mid?", "ans"],
        rows: [
          ["1", "1", "4", "2", "4", "Yes (`2 <= 4`)", "`ans = 2`, `left = 3`"],
          ["2", "3", "4", "3", "2", "No (`3 > 2`)", "`right = 2`"],
          ["Stop", "3", "2", "—", "—", "Exit loop", "Return `2`"]
        ],
        result: "Returns `2` (`2² = 4 <= 8 < 9 = 3²`)."
      },
      edgeCases: [
        "`x = 0` → early return `0` (also guarantees we never divide by `mid = 0`).",
        "`x = 1` → early return `1`.",
        "`x = 2` and `x = 3` → `x / 2 = 1`, loop checks `mid = 1`, returns `1`.",
        "`x = 2147483647 (Integer.MAX_VALUE)` → returns `46340` (`46340² = 2147395600 <= x`, `46341²` overflows `int`)."
      ],
      commonMistake:
        "Writing `if (mid * mid <= x)` using `int` — for `x = 2147395599`, `mid` exceeds `46340` and `mid * mid` overflows into a negative number, which wrongly looks `<= x`."
    },

    /* ========================= QUESTION 126 ========================= */
    {
      number: 126,
      title: "Valid Perfect Square",
      difficulty: "Easy",
      statement:
        "Given a positive integer `num`, return `true` if `num` is a **perfect square**, or `false` otherwise. A perfect square is an integer that is the square of another integer. You must not use any built-in library function such as `Math.sqrt`.",
      example: "Input:  num = 16\nOutput: true\n\nExplanation: 4 * 4 = 16, and 4 is an integer.",
      constraints: [
        "`1 <= num <= 2^31 - 1`"
      ],
      howToThink: [
        "**Notice this is `Sqrt(x)` turned into an exact match:** Instead of rounding down, we only want to know if there exists an integer `mid` with `mid * mid == num`.",
        "**Use `long` for the product (or safe division):** Remember `num <= 2^31 - 1`, so `mid * mid` overflows `int` if `mid > 46340`. Using `long sq = (long) mid * mid;` makes all three comparisons (`==`, `<`, `>`) crystal clear and bug-free.",
        "**Note the small trick with division:** Unlike `mid <= x / mid` for floor check, integer division loses the remainder for equality — if you used division for equality you'd need `num % mid == 0 && mid == num / mid`. Casting to `long` is cleaner and easier to read."
      ],
      bruteForce: {
        approach:
          "Test every integer `k` starting from `1` while `(long) k * k <= num`. If `k * k == num`, return `true`; otherwise return `false`.",
        time: "O(√num)",
        space: "O(1)",
        code: `class Solution {
    public boolean isPerfectSquare(int num) {
        for (long k = 1; k * k <= num; k++) {
            if (k * k == num) {
                return true;
            }
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Handle `num == 1` (or search `[1, num]` directly — `[1, num / 2]` works for all `num >= 2`). Run classic binary search using `long sq = (long) mid * mid;` to safely compare against `num`. Return `true` on an exact match, otherwise narrow left or right.",
        time: "O(log num)",
        space: "O(1)",
        code: `class Solution {
    public boolean isPerfectSquare(int num) {
        if (num == 1) return true;
        int left = 1;
        int right = num / 2;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            long sq = (long) mid * mid;
            if (sq == num) {
                return true;
            } else if (sq < num) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        return false;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Binary search turns checking up to `√num` (~46,340) candidates into at most ~30 checks, because `k²` is strictly increasing for positive `k`.",
        alternatives: [
          "**Sum of odd numbers (`1 + 3 + 5 + ...`):** A neat math trick since the sum of the first `k` odd numbers is `k²`, but it still runs in `O(√num)` time — slower than binary search.",
          "**Newton's Method:** `O(log log num)`, slightly trickier to justify overflow safety in a quick interview."
        ],
        honestNote:
          "If you forget `if (num == 1) return true;` with `right = num / 2`, then `right = 0` and `num = 1` returns `false`! Either keep the guard or simply initialize `right = num`."
      },
      dryRun: {
        setup: "Trace on `num = 14` → search `[1, 7]`.",
        columns: ["Step", "left", "right", "mid", "sq = mid²", "Action"],
        rows: [
          ["1", "1", "7", "4", "16", "`16 > 14` → `right = 3`"],
          ["2", "1", "3", "2", "4", "`4 < 14` → `left = 3`"],
          ["3", "3", "3", "3", "9", "`9 < 14` → `left = 4`"],
          ["Stop", "4", "3", "—", "—", "Exit → return `false`"]
        ],
        result: "Returns `false` because `3² = 9 < 14 < 16 = 4²`."
      },
      edgeCases: [
        "`num = 1` → handled immediately, returns `true` (`1 * 1 = 1`).",
        "`num = 2` or `3` → `right = 1`, `1 * 1 < num`, returns `false`.",
        "`num = 2147395600` (`46340²`) → returns `true` with zero overflow because `sq` is `long`.",
        "`num = 2147483647` → returns `false` cleanly with zero overflow."
      ],
      commonMistake:
        "Using `mid == num / mid` without checking `num % mid == 0` — for example, with `num = 14` and `mid = 3`, `14 / 3 == 4`, and with `num = 10` and `mid = 3`, `10 / 3 == 3` would falsely return `true`!"
    },

    /* ========================= QUESTION 127 ========================= */
    {
      number: 127,
      title: "Arranging Coins",
      difficulty: "Easy",
      statement:
        "You have `n` coins and want to build a staircase with these coins, where the `i`-th row must have **exactly `i` coins**. The last row of the staircase may be incomplete. Given `n`, return the number of **complete** rows of the staircase you will build.",
      example: "Input:  n = 5\nOutput: 2\n\nExplanation: Row 1 uses 1 coin, Row 2 uses 2 coins (total 3). Row 3 needs 3 coins, leaving only 2, so Row 3 is incomplete. Complete rows = 2.",
      constraints: [
        "`1 <= n <= 2^31 - 1`"
      ],
      howToThink: [
        "**Turn rows into a formula:** Building `k` complete rows requires exactly `1 + 2 + ... + k = k * (k + 1) / 2` coins.",
        "**Spot the monotonic condition:** As `k` increases, the coins needed `k * (k + 1) / 2` strictly increases. We want the **largest `k` such that `k * (k + 1) / 2 <= n`**.",
        "**Watch for 64-bit overflow:** With `n <= 2^31 - 1`, computing `mid * (mid + 1)` in 32-bit `int` overflows immediately. Cast `mid` to `long` when computing `coinsNeeded = (long) mid * (mid + 1) / 2`."
      ],
      bruteForce: {
        approach:
          "Simulate building row by row: subtract `row = 1`, then `row = 2`, and so on as long as remaining coins `n >= row`. Count how many complete rows were built.",
        time: "O(√n)",
        space: "O(1)",
        code: `class Solution {
    public int arrangeCoins(int n) {
        int row = 1;
        int remaining = n;
        while (remaining >= row) {
            remaining -= row;
            row++;
        }
        return row - 1;
    }
}`
      },
      optimal: {
        approach:
          "Binary search `k` in `[1, n]` (you can never build more than `n` rows). Compute `long used = (long) mid * (mid + 1) / 2`. If `used == n`, return `mid` immediately; if `used < n`, save `ans = mid` and try more rows (`left = mid + 1`); otherwise try fewer rows (`right = mid - 1`).",
        time: "O(log n)",
        space: "O(1)",
        code: `class Solution {
    public int arrangeCoins(int n) {
        int left = 1;
        int right = n;
        int ans = 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            long used = (long) mid * (mid + 1) / 2;
            if (used == n) {
                return mid;
            } else if (used < n) {
                ans = mid;
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        return ans;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Combining the triangular-number formula with binary search eliminates simulating every single row, dropping runtime from `O(√n)` (up to ~65,535 rows) to `O(log n)` (at most 31 steps).",
        alternatives: [
          "**Row-by-row simulation (`O(√n)`):** Very easy to write, actually decent for moderate `n`, but slower for `n` near `2^31 - 1`.",
          "**Quadratic formula (`O(1)`):** `k = (int) ((Math.sqrt(8L * n + 1) - 1) / 2)` works in constant time, though interviewers often prefer seeing binary search (and floating-point precision must be checked carefully)."
        ],
        honestNote:
          "Binary search is a great, safe interview solution here — if you also mention the `O(1)` quadratic formula as a bonus optimization (making sure to use `8L * n` so it doesn't overflow), you get the best of both worlds."
      },
      dryRun: {
        setup: "Trace on `n = 8` → search `[1, 8]`.",
        columns: ["Step", "left", "right", "mid", "used = mid*(mid+1)/2", "Action"],
        rows: [
          ["1", "1", "8", "4", "10", "`10 > 8` → `right = 3`"],
          ["2", "1", "3", "2", "3", "`3 < 8` → `ans = 2`, `left = 3`"],
          ["3", "3", "3", "3", "6", "`6 < 8` → `ans = 3`, `left = 4`"],
          ["Stop", "4", "3", "—", "—", "Exit → return `3`"]
        ],
        result: "Returns `3` (rows 1 + 2 + 3 = 6 coins; row 4 needs 4 coins, only 2 left)."
      },
      edgeCases: [
        "`n = 1` → `mid = 1`, `used = 1 == 1` → returns `1`.",
        "`n = 3` (exact triangular number) → hits `used == n` at `mid = 2`, returns `2`.",
        "`n = 2147483647 (Integer.MAX_VALUE)` → `(long) mid * (mid + 1)` safely fits in 64-bit `long` (max value ≈ `2.3 × 10^18 < 9.2 × 10^18`), returns `65535`."
      ],
      commonMistake:
        "Writing `long used = mid * (mid + 1) / 2;` without casting `mid` to `(long)` first — Java computes `mid * (mid + 1)` in 32-bit `int` *before* assigning it to `long`, so it still overflows!"
    },

    /* ========================= QUESTION 128 ========================= */
    {
      number: 128,
      title: "Find Smallest Letter Greater Than Target",
      difficulty: "Easy",
      statement:
        "You are given an array of characters `letters` sorted in **non-decreasing** order (it may contain duplicates) and a character `target`. Return the smallest character in `letters` that is **strictly greater** than `target`. If no such character exists, return the **first** character in `letters` (wrap around).",
      example: "Input:  letters = ['c', 'f', 'j'], target = 'c'\nOutput: 'f'\n\nExplanation: The smallest character strictly greater than 'c' is 'f'.",
      constraints: [
        "`2 <= letters.length <= 10^4`",
        "`letters[i]` is a lowercase English letter.",
        "`letters` is sorted in non-decreasing order and contains at least two different characters.",
        "`target` is a lowercase English letter."
      ],
      howToThink: [
        "**Recognize Upper Bound immediately:** We want the **first index `i` where `letters[i] > target`** (strictly greater — equality does NOT count!).",
        "**Handle wrap-around in one line:** If `left` finishes at `letters.length`, no letter was strictly greater than `target`, so return `letters[left % letters.length]` — when `left == letters.length`, `left % letters.length == 0`, returning `letters[0]`!",
        "**Duplicates are already handled:** Because we only accept `letters[mid] > target` and push `left = mid + 1` whenever `letters[mid] <= target`, duplicate copies of `target` are cleanly skipped over."
      ],
      bruteForce: {
        approach:
          "Scan `letters` from left to right and return the first character `ch` with `ch > target`. If the loop finishes without returning, return `letters[0]`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public char nextGreatestLetter(char[] letters, char target) {
        for (char ch : letters) {
            if (ch > target) {
                return ch;
            }
        }
        return letters[0];
    }
}`
      },
      optimal: {
        approach:
          "Run the upper-bound binary search over `[0, letters.length]`. If `letters[mid] > target`, `mid` is a candidate so set `right = mid`; otherwise (`letters[mid] <= target`) move past it with `left = mid + 1`. Return `letters[left % letters.length]` to handle wrap-around automatically.",
        time: "O(log n)",
        space: "O(1)",
        code: `class Solution {
    public char nextGreatestLetter(char[] letters, char target) {
        int left = 0;
        int right = letters.length;
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (letters[mid] > target) {
                right = mid;
            } else {
                left = mid + 1;
            }
        }
        return letters[left % letters.length];
    }
}`
      },
      whyThisPattern: {
        removes:
          "Upper-bound binary search skips halves of the sorted character array instead of scanning through potentially thousands of repeated letters, cutting time from `O(n)` to `O(log n)`.",
        alternatives: [
          "**Linear scan (`O(n)`):** Simple, ignores sorted order.",
          "**Tracking a `boolean[26]` presence array:** Still takes `O(n)` to build, so it's strictly slower than `O(log n)` binary search."
        ],
        honestNote:
          "You can also return `left == letters.length ? letters[0] : letters[left]` if you find that clearer to read than the modulo trick `letters[left % letters.length]` — both are identical and `O(1)`."
      },
      dryRun: {
        setup: "Trace on `letters = ['c', 'f', 'j']`, `target = 'j'` (`right` starts at `3`).",
        columns: ["Step", "left", "right", "mid", "letters[mid]", "Action"],
        rows: [
          ["1", "0", "3", "1", "'f'", "`'f' <= 'j'` → `left = 2`"],
          ["2", "2", "3", "2", "'j'", "`'j' <= 'j'` → `left = 3`"],
          ["Stop", "3", "3", "—", "—", "`letters[3 % 3]` = `letters[0]` = `'c'`"]
        ],
        result: "Returns `'c'` (wrapped around cleanly)."
      },
      edgeCases: [
        "`target` smaller than every letter (e.g., `'a'` with `['c', 'f', 'j']`) → `left = 0`, returns `'c'`.",
        "`target` equal to the last letter (e.g., `'j'`) → wraps around and returns `letters[0]`.",
        "Duplicates of `target` (e.g., `['c', 'c', 'c', 'f']`, `target = 'c'`) → strictly greater check skips all `'c'`s and returns `'f'`."
      ],
      commonMistake:
        "Using `letters[mid] >= target` (lower bound) instead of `letters[mid] > target` (upper bound) — when `target` itself is in `letters`, it wrongly returns `target` instead of the next greater letter."
    },

    /* ========================= QUESTION 129 ========================= */
    {
      number: 129,
      title: "Count Negative Numbers in a Sorted Matrix",
      difficulty: "Easy",
      statement:
        "Given an `m x n` matrix `grid` sorted in **non-increasing** order both row-wise and column-wise, return the number of **negative** numbers in `grid`.",
      example: "Input:  grid = [[4, 3, 2, -1], [3, 2, 1, -1], [1, 1, -1, -2], [-1, -1, -2, -3]]\nOutput: 8\n\nExplanation: There are 8 negative numbers in the matrix.",
      constraints: [
        "`m == grid.length`, `n == grid[i].length`",
        "`1 <= m, n <= 100`",
        "`-100 <= grid[i][j] <= 100`"
      ],
      howToThink: [
        "**Look at each row first (Binary Search approach):** Every row looks like `[non-negative, non-negative, ..., negative, negative]`. Using lower bound to find the **first negative index `firstNeg`** immediately tells you that row has `n - firstNeg` negatives in `O(log n)` time, for `O(m log n)` total.",
        "**Now notice the 2D bonus (Two-Pointer Staircase):** Because columns are *also* sorted non-increasing, as you move down rows, the first negative column can only move **left** (never right!). Starting from the **top-right corner** (or bottom-left corner), every step permanently eliminates an entire row or column, giving `O(m + n)` total time!"
      ],
      bruteForce: {
        approach:
          "Visit every cell in the `m x n` matrix with nested loops and increment `count` whenever `grid[r][c] < 0`.",
        time: "O(m * n)",
        space: "O(1)",
        code: `class Solution {
    public int countNegatives(int[][] grid) {
        int count = 0;
        for (int[] row : grid) {
            for (int val : row) {
                if (val < 0) {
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
          "For a pure **Binary Search** solution (`O(m log n)`), binary search each row for the first index with `row[mid] < 0` and add `n - left` to `count`. Because we can also exploit column sorting, starting at the bottom-left `(m - 1, 0)` (or top-right) counts all negatives in `O(m + n)`! Below is the `O(m log n)` binary search solution — and in the honest note we also walk through the `O(m + n)` staircase.",
        time: "O(m log n)",
        space: "O(1)",
        code: `class Solution {
    public int countNegatives(int[][] grid) {
        int n = grid[0].length;
        int count = 0;
        for (int[] row : grid) {
            int left = 0;
            int right = n;
            while (left < right) {
                int mid = left + (right - left) / 2;
                if (row[mid] < 0) {
                    right = mid;
                } else {
                    left = mid + 1;
                }
            }
            count += (n - left);
        }
        return count;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Binary searching each sorted row removes scanning through every non-negative cell, dropping row lookup from `O(n)` to `O(log n)`.",
        alternatives: [
          "**Full scan (`O(m * n)`):** Ignores both row and column sorting.",
          "**Staircase search from top-right or bottom-left (`O(m + n)`):** Even faster when `m` and `n` are large! Start at `r = m - 1, c = 0`: if `grid[r][c] < 0`, the entire rest of row `r` (`n - c` cells) is negative so add `n - c` and move up (`r--`); otherwise move right (`c++`)."
        ],
        honestNote:
          "**Be upfront in an interview:** Binary search per row is `O(m log n)` (great if only rows were sorted). When *both* rows and columns are sorted, the `O(m + n)` staircase is strictly optimal for square matrices (though for very tall, thin matrices where `m >> n` — wait: if `m = 10` and `n = 1,000,000`, `m log n ≈ 200` actually beats `m + n ≈ 1,000,010`!). Mentioning that trade-off impresses interviewers."
      },
      dryRun: {
        setup: "Trace the binary search per row on `grid = [[4, 3, 2, -1], [3, 2, 1, -1], [1, 1, -1, -2], [-1, -1, -2, -3]]` (`n = 4`).",
        columns: ["Row", "Contents", "First neg index (left)", "Negatives (n - left)", "Running count"],
        rows: [
          ["0", "`[4, 3, 2, -1]`", "3", "1", "1"],
          ["1", "`[3, 2, 1, -1]`", "3", "1", "2"],
          ["2", "`[1, 1, -1, -2]`", "2", "2", "4"],
          ["3", "`[-1, -1, -2, -3]`", "0", "4", "8"]
        ],
        result: "Returns `8` total negative numbers."
      },
      edgeCases: [
        "All non-negative numbers (e.g., `[[1, 0], [0, 0]]`) → `left = n` for every row, adds `0`, returns `0`.",
        "All negative numbers (e.g., `[[-1, -2], [-3, -4]]`) → `left = 0` for every row, returns `m * n`.",
        "Single cell `[[0]]` → `0` is **not** negative, returns `0`."
      ],
      commonMistake:
        "Checking `row[mid] <= 0` instead of `row[mid] < 0` — that mistakenly counts zeros as negative numbers!"
    },

    /* ========================= QUESTION 130 ========================= */
    {
      number: 130,
      title: "Kth Missing Positive Number",
      difficulty: "Easy",
      statement:
        "Given an array `arr` of positive integers sorted in **strictly increasing** order, and an integer `k`, return the `k`-th positive integer that is **missing** from this array.",
      example: "Input:  arr = [2, 3, 4, 7, 11], k = 5\nOutput: 9\n\nExplanation: The missing positive integers are [1, 5, 6, 8, 9, 10, 12, ...]. The 5th missing one is 9.",
      constraints: [
        "`1 <= arr.length <= 1000`",
        "`1 <= arr[i] <= 1000`",
        "`1 <= k <= 1000`",
        "`arr[i] < arr[j]` for `1 <= i < j <= arr.length`"
      ],
      howToThink: [
        "**Discover the magic formula at index `i`:** If *no* numbers were missing before `arr[i]`, then index `i` would hold the value `i + 1`. Because `arr` is strictly increasing with positive integers, the exact count of missing positives **before `arr[i]`** is: `missing(i) = arr[i] - (i + 1)`!",
        "**Verify `missing(i)` is monotonic:** Example `[2, 3, 4, 7, 11]` → `missing` = `[1, 1, 1, 3, 6]`. It is always **non-decreasing** — prime Binary Search territory!",
        "**Find the boundary:** Binary search for the first index `left` where `missing(left) >= k` (meaning at least `k` numbers are missing before `arr[left]`). At the end, `left` elements from `arr` sit *before* our answer, so the `k`-th missing number is simply **`left + k`**!"
      ],
      bruteForce: {
        approach:
          "Start with `k`. Walk through `arr`: whenever `num <= k`, that element steals one slot before our `k`-th missing number, so increment `k++`. When `num > k`, stop and return `k`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int findKthPositive(int[] arr, int k) {
        for (int num : arr) {
            if (num <= k) {
                k++;
            } else {
                break;
            }
        }
        return k;
    }
}`
      },
      optimal: {
        approach:
          "Use lower-bound binary search over `[0, arr.length]`. At `mid`, compute `missing = arr[mid] - (mid + 1)`. If `missing >= k`, the `k`-th missing number comes before `arr[mid]`, so set `right = mid`; otherwise set `left = mid + 1`. Return `left + k`.",
        time: "O(log n)",
        space: "O(1)",
        code: `class Solution {
    public int findKthPositive(int[] arr, int k) {
        int left = 0;
        int right = arr.length;
        while (left < right) {
            int mid = left + (right - left) / 2;
            int missing = arr[mid] - (mid + 1);
            if (missing >= k) {
                right = mid;
            } else {
                left = mid + 1;
            }
        }
        return left + k;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Computing `missing(mid) = arr[mid] - (mid + 1)` lets binary search jump directly to the gap containing the `k`-th missing number in `O(log n)` instead of counting up element by element in `O(n)`.",
        alternatives: [
          "**`num <= k` linear shift (`O(n)`):** Very short and intuitive — actually great to show first as a stepping stone before deriving `left + k`!",
          "**HashSet simulation (`O(n + k)`):** Wastes extra `O(n)` memory and iterates through every number up to the answer."
        ],
        honestNote:
          "**Why does `left + k` always work?** After the loop, exactly `left` elements of `arr` are smaller than the answer. Those `left` present numbers plus the `k` missing numbers mean our answer is the `(left + k)`-th positive integer — which is literally `left + k`!"
      },
      dryRun: {
        setup: "Trace on `arr = [2, 3, 4, 7, 11]`, `k = 5` (`right` starts at `5`).",
        columns: ["Step", "left", "right", "mid", "arr[mid]", "missing = arr[mid]-(mid+1)", "Action"],
        rows: [
          ["1", "0", "5", "2", "4", "`4 - 3 = 1`", "`1 < 5` → `left = 3`"],
          ["2", "3", "5", "4", "11", "`11 - 5 = 6`", "`6 >= 5` → `right = 4`"],
          ["3", "3", "4", "3", "7", "`7 - 4 = 3`", "`3 < 5` → `left = 4`"],
          ["Stop", "4", "4", "—", "—", "—", "Return `left + k = 4 + 5 = 9`"]
        ],
        result: "Returns `9`."
      },
      edgeCases: [
        "`k` missing *before* `arr[0]` (e.g., `arr = [5, 6], k = 2`) → `left = 0`, returns `0 + 2 = 2`.",
        "`k` missing *after* all elements (e.g., `arr = [1, 2, 3, 4], k = 2`) → `left = 4`, returns `4 + 2 = 6`.",
        "Single-element array `arr = [2], k = 1` → `left = 0`, returns `1`; with `k = 2` → `left = 1`, returns `3`."
      ],
      commonMistake:
        "Using `arr[mid] - mid` instead of `arr[mid] - (mid + 1)` — since arrays are 0-indexed while positive integers start at `1`, forgetting the `+ 1` leaves every missing count off by 1."
    },

    /* ========================= QUESTION 131 ========================= */
    {
      number: 131,
      title: "Search a 2D Matrix",
      difficulty: "Medium",
      statement:
        "You are given an `m x n` integer matrix with two properties: (1) each row is sorted in non-decreasing order, and (2) the **first integer of each row is greater than the last integer of the previous row**. Given an integer `target`, return `true` if `target` is in `matrix` or `false` otherwise. You must write a solution in `O(log(m * n))` time complexity.",
      example: "Input:  matrix = [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], target = 3\nOutput: true\n\nExplanation: 3 is located at row 0, column 1.",
      constraints: [
        "`m == matrix.length`, `n == matrix[i].length`",
        "`1 <= m, n <= 100`",
        "`-10^4 <= matrix[i][j], target <= 10^4`"
      ],
      howToThink: [
        "**Notice what the two rules together imply:** If you read the matrix row by row, left to right, it forms **one completely sorted 1D array of length `m * n`**!",
        "**Map a 1D index `mid` back to `(row, col)` without copying anything:** With `cols = matrix[0].length`, `row = mid / cols` and `col = mid % cols`.",
        "**Run standard Binary Search on `[0, m * n - 1]`:** One clean loop, `O(log(m * n))` time, `O(1)` extra space."
      ],
      bruteForce: {
        approach:
          "Scan every cell in `matrix` with two nested loops and return `true` if any cell equals `target`.",
        time: "O(m * n)",
        space: "O(1)",
        code: `class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        for (int[] row : matrix) {
            for (int val : row) {
                if (val == target) {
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
          "Treat the `m x n` matrix as a virtual sorted 1D array spanning indices `[0, m * n - 1]`. Compute `mid`, translate it to `matrix[mid / cols][mid % cols]`, and apply classic closed-interval binary search.",
        time: "O(log(m * n))",
        space: "O(1)",
        code: `class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int rows = matrix.length;
        int cols = matrix[0].length;
        int left = 0;
        int right = rows * cols - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            int val = matrix[mid / cols][mid % cols];
            if (val == target) {
                return true;
            } else if (val < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        return false;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Viewing the matrix as a flattened sorted array removes scanning rows and columns, reducing `O(m * n)` to a single `O(log(m * n))` binary search.",
        alternatives: [
          "**Two binary searches (first pick row, then search inside row):** Same `O(log m + log n) = O(log(m * n))` time! Completely valid and avoids `rows * cols` integer overflow if matrices were gigantic.",
          "**Staircase search from top-right (`O(m + n)`):** Works, but is slower than `O(log(m * n))` because it doesn't leverage the stricter property that each row starts strictly after the previous row ends."
        ],
        honestNote:
          "If an interviewer asks about huge dimensions where `rows * cols` could overflow `int`, you can immediately point out either using `long` for indices or running two separate binary searches (first by row in `O(log m)`, then by column in `O(log n)`)."
      },
      dryRun: {
        setup: "Trace on `matrix = [[1,3,5,7], [10,11,16,20], [23,30,34,60]]` (`rows = 3, cols = 4`), `target = 16`.",
        columns: ["Step", "left", "right", "mid", "(mid/4, mid%4)", "val", "Action"],
        rows: [
          ["1", "0", "11", "5", "(1, 1)", "11", "`11 < 16` → `left = 6`"],
          ["2", "6", "11", "8", "(2, 0)", "23", "`23 > 16` → `right = 7`"],
          ["3", "6", "7", "6", "(1, 2)", "16", "`16 == 16` → return `true`"]
        ],
        result: "Returns `true` in 3 comparisons."
      },
      edgeCases: [
        "1×1 matrix `[[5]]` with `target = 5` → returns `true`; with `target = 2` → returns `false`.",
        "Single row `[[1, 3, 5]]` or single column `[[1], [3], [5]]` → `mid / cols` and `mid % cols` still map accurately.",
        "`target` smaller than `matrix[0][0]` or larger than `matrix[m-1][n-1]` → returns `false`."
      ],
      commonMistake:
        "Dividing/modulo by `rows` instead of `cols` (`mid / rows` and `mid % rows`) — a row has length `cols`, so always divide and modulo by `cols`!"
    },

    /* ========================= QUESTION 132 ========================= */
    {
      number: 132,
      title: "Search a 2D Matrix II",
      difficulty: "Medium",
      statement:
        "Write an efficient algorithm that searches for a value `target` in an `m x n` integer matrix `matrix`. This matrix has the following properties: (1) integers in each row are sorted in ascending order from left to right, and (2) integers in each column are sorted in ascending order from top to bottom. Note that unlike Q131, the first value of a row does **not** have to be greater than the last value of the previous row.",
      example: "Input:  matrix = [[1,4,7,11,15], [2,5,8,12,19], [3,6,9,16,22], [10,13,14,17,24], [18,21,23,26,30]], target = 5\nOutput: true\n\nExplanation: 5 is found at row 1, column 1.",
      constraints: [
        "`m == matrix.length`, `n == matrix[i].length`",
        "`1 <= m, n <= 300`",
        "`-10^9 <= matrix[i][j], target <= 10^9`"
      ],
      howToThink: [
        "**First check why Q131's flattening fails here:** In the example, row 0 ends at `15`, but row 1 starts at `2`! The flattened array is **not** sorted.",
        "**Option 1 — Binary Search per row (`O(m log n)`):** Every individual row *is* sorted, so running binary search on each row (skipping any row where `target < row[0] || target > row[n - 1]`) immediately beats brute force.",
        "**Option 2 — Staircase Search from Top-Right (`O(m + n)`):** Stand at `(0, n - 1)`. From this corner, moving **left** strictly decreases values and moving **down** strictly increases values! (Top-left doesn't work because both directions increase.) Every comparison eliminates an entire row or an entire column."
      ],
      bruteForce: {
        approach:
          "Check every element using nested loops over all rows and columns, returning `true` on a match.",
        time: "O(m * n)",
        space: "O(1)",
        code: `class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        for (int[] row : matrix) {
            for (int val : row) {
                if (val == target) {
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
          "Start at the **top-right corner** `row = 0, col = n - 1`. While inside the matrix: if `matrix[row][col] == target`, return `true`; if it is **greater** than `target`, everything below it in that column is even larger, so discard the column (`col--`); if it is **smaller** than `target`, everything to its left in that row is even smaller, so discard the row (`row++`). This achieves `O(m + n)` optimal time (and we also show the `O(m log n)` binary search per row in the note below).",
        time: "O(m + n)",
        space: "O(1)",
        code: `class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int rows = matrix.length;
        int cols = matrix[0].length;
        int row = 0;
        int col = cols - 1;
        while (row < rows && col >= 0) {
            int val = matrix[row][col];
            if (val == target) {
                return true;
            } else if (val > target) {
                col--; // eliminate entire column
            } else {
                row++; // eliminate entire row
            }
        }
        return false;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Choosing the top-right (or bottom-left) corner gives a clear directional decision on every step, eliminating an entire row or column per comparison so you take at most `m + n` steps instead of `m * n`.",
        alternatives: [
          "**Binary Search per row (`O(m log n)`):** Run `exactSearch(row, target)` on each row (pruning rows where `target < row[0]` or `target > row[cols - 1]`). Actually *beats* `O(m + n)` when the matrix is very wide and short (e.g., `m = 10, n = 10^6`: `10 * 20 = 200` vs `10^6 + 10`)! You can search along the shorter dimension (`O(min(m, n) * log(max(m, n)))`).",
          "**Q131's virtual 1D binary search:** Invalid here because rows overlap in value ranges."
        ],
        honestNote:
          "**Honestly compare both in the interview:** On a square `n × n` matrix, the **staircase search is `O(2n) = O(n)`**, strictly beating binary search per row's `O(n log n)`. Mentioning the `O(m log n)` binary search per row *and* switching to the `O(m + n)` staircase shows real mastery — plus noting when `m << n` makes per-row binary search faster is a standout bonus!"
      },
      dryRun: {
        setup: "Trace staircase search from `(0, 4)` on the example matrix with `target = 5`.",
        columns: ["Step", "(row, col)", "val", "Compare to 5", "Action"],
        rows: [
          ["1", "(0, 4)", "15", "`15 > 5`", "Drop col 4 → `col = 3`"],
          ["2", "(0, 3)", "11", "`11 > 5`", "Drop col 3 → `col = 2`"],
          ["3", "(0, 2)", "7", "`7 > 5`", "Drop col 2 → `col = 1`"],
          ["4", "(0, 1)", "4", "`4 < 5`", "Drop row 0 → `row = 1`"],
          ["5", "(1, 1)", "5", "`5 == 5`", "Found! Return `true`"]
        ],
        result: "Returns `true` in 5 steps (never touched most of the 25 cells)."
      },
      edgeCases: [
        "1×1 matrix `[[10]]` with `target = 10` → returns `true`; with `target = 5` → `col` becomes `-1`, exits, returns `false`.",
        "Target smaller than `matrix[0][0]` → walks straight left until `col < 0`, returns `false`.",
        "Target larger than `matrix[m-1][n-1]` → walks straight down until `row == rows`, returns `false`."
      ],
      commonMistake:
        "Starting at the **top-left corner `(0, 0)`** — if `matrix[0][0] < target`, both moving right and moving down lead to larger values, so you cannot safely eliminate either direction."
    },

    /* ========================= QUESTION 133 ========================= */
    {
      number: 133,
      title: "Find First and Last Position of Element in Sorted Array",
      difficulty: "Medium",
      statement:
        "Given an array of integers `nums` sorted in non-decreasing order, find the starting and ending position of a given `target` value. If `target` is not found in the array, return `[-1, -1]`. You must write an algorithm with `O(log n)` runtime complexity.",
      example: "Input:  nums = [5, 7, 7, 8, 8, 10], target = 8\nOutput: [3, 4]\n\nExplanation: The first occurrence of 8 is at index 3 and the last occurrence is at index 4.",
      constraints: [
        "`0 <= nums.length <= 10^5`",
        "`-10^9 <= nums[i], target <= 10^9`",
        "`nums` is a non-decreasing array."
      ],
      howToThink: [
        "**Decompose into two bounds you already know!** First position of `target` = **lower bound** (first index `>= target`). Last position of `target` = **(upper bound of `target`) - 1** (or lower bound of `target + 1`, minus 1 — be careful of overflow on `target + 1`!).",
        "**Check existence cleanly:** After computing `first = lowerBound(nums, target)`, if `first == nums.length || nums[first] != target`, `target` isn't in `nums` at all — return `[-1, -1]` immediately without even running the second search!",
        "**Reuse a single helper!** Write one clean helper `findBound(nums, target, isFirst)` or two tiny crystal-clear functions `lowerBound` and `upperBound`. Avoid overflowing `target + 1` by writing `nums[mid] > target` directly in `upperBound`."
      ],
      bruteForce: {
        approach:
          "Scan `nums` once from left to right. The first time `nums[i] == target`, record `first = i`. Every time `nums[i] == target`, update `last = i`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int[] searchRange(int[] nums, int target) {
        int first = -1;
        int last = -1;
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] == target) {
                if (first == -1) first = i;
                last = i;
            }
        }
        return new int[] { first, last };
    }
}`
      },
      optimal: {
        approach:
          "Compute `first = lowerBound(nums, target)` (first index with `nums[i] >= target`). If `first == nums.length || nums[first] != target`, return `[-1, -1]`. Otherwise compute `last = upperBound(nums, target) - 1` (where `upperBound` finds the first index with `nums[i] > target`). Return `{ first, last }`.",
        time: "O(log n)",
        space: "O(1)",
        code: `class Solution {
    public int[] searchRange(int[] nums, int target) {
        int first = lowerBound(nums, target);
        if (first == nums.length || nums[first] != target) {
            return new int[] { -1, -1 };
        }
        int last = upperBound(nums, target) - 1;
        return new int[] { first, last };
    }

    private int lowerBound(int[] nums, int target) {
        int left = 0;
        int right = nums.length;
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] >= target) {
                right = mid;
            } else {
                left = mid + 1;
            }
        }
        return left;
    }

    private int upperBound(int[] nums, int target) {
        int left = 0;
        int right = nums.length;
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] > target) {
                right = mid;
            } else {
                left = mid + 1;
            }
        }
        return left;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Running two `O(log n)` bound searches guarantees strict `O(log n)` worst-case runtime — even if every single element in the array equals `target`!",
        alternatives: [
          "**Binary search to find *any* `target`, then expand left/right with `while` loops:** Looks clever, but degrades to **`O(n)`** when the whole array is `[8, 8, 8, ..., 8]`!",
          "**Calling `lowerBound(nums, target + 1) - 1`:** Clean trick, *except* `target + 1` overflows if `target == Integer.MAX_VALUE`. Writing an explicit `upperBound` with `>` avoids that bug completely."
        ],
        honestNote:
          "Notice that `upperBound(nums, target) - lowerBound(nums, target)` also gives you the **exact frequency count** of `target` in a sorted array in `O(log n)` time."
      },
      dryRun: {
        setup: "Trace on `nums = [5, 7, 7, 8, 8, 10]`, `target = 8` (`length = 6`).",
        columns: ["Call", "left", "right", "mid", "nums[mid]", "Update", "Return"],
        rows: [
          ["lowerBound", "0", "6", "3", "8", "`8 >= 8` → `right = 3`", "—"],
          ["lowerBound", "0", "3", "1", "7", "`7 < 8` → `left = 2`", "—"],
          ["lowerBound", "2", "3", "2", "7", "`7 < 8` → `left = 3`", "`3`"],
          ["upperBound", "0", "6", "3", "8", "`8 <= 8` → `left = 4`", "—"],
          ["upperBound", "4", "6", "5", "10", "`10 > 8` → `right = 5`", "—"],
          ["upperBound", "4", "5", "4", "8", "`8 <= 8` → `left = 5`", "`5` → `last = 4`"]
        ],
        result: "Returns `[3, 4]`."
      },
      edgeCases: [
        "Empty array `[]` → `first = 0 == nums.length` → immediately returns `[-1, -1]`.",
        "All elements equal to `target` (e.g., `[8, 8, 8], target = 8`) → `first = 0`, `upperBound = 3`, returns `[0, 2]`.",
        "Single occurrence `[5, 7, 8, 10], target = 8` → returns `[2, 2]`.",
        "`target` missing between elements (e.g., `target = 6`) → `nums[first] = 7 != 6` → returns `[-1, -1]`."
      ],
      commonMistake:
        "Finding one hit with binary search and expanding outward linearly with `while (nums[l] == target) l--` — interviewers reject this because all-equal inputs degrade it to `O(n)`."
    },

    /* ========================= QUESTION 134 ========================= */
    {
      number: 134,
      title: "Find Peak Element",
      difficulty: "Medium",
      statement:
        "A peak element is an element that is **strictly greater** than its neighbors. Given a 0-indexed integer array `nums`, find a peak element and return its index. If the array contains multiple peaks, return the index to **any** of the peaks. You may imagine that `nums[-1] = nums[n] = -∞`. You must write an algorithm that runs in `O(log n)` time.",
      example: "Input:  nums = [1, 2, 1, 3, 5, 6, 4]\nOutput: 5\n\nExplanation: Index 5 has value 6, which is greater than both neighbors (5 and 4). Index 1 (value 2) is also a valid peak.",
      constraints: [
        "`1 <= nums.length <= 1000`",
        "`-2^31 <= nums[i] <= 2^31 - 1`",
        "`nums[i] != nums[i + 1]` for all valid `i`."
      ],
      howToThink: [
        "**Wait — the array isn't sorted! How can Binary Search work?** Look at the slope between `nums[mid]` and `nums[mid + 1]`: you are walking on hills with `-∞` cliffs on both outer edges.",
        "**Climb uphill!** If `nums[mid] < nums[mid + 1]`, the slope is going **up** to the right. Either it keeps climbing all the way to the end (where `nums[n] = -∞`, making index `n - 1` a peak!) or it dips down somewhere along the way (making the turning point a peak!). Either way, a peak is **guaranteed** in `[mid + 1, right]`.",
        "**If `nums[mid] > nums[mid + 1]`:** The slope is going down to the right, so a peak is **guaranteed** in `[left, mid]` — keep `mid` with `right = mid`.",
        "**Safe indexing:** Because `while (left < right)`, `mid` is strictly less than `right <= n - 1`, so `mid + 1` is **always** in bounds!"
      ],
      bruteForce: {
        approach:
          "Scan from index `0` to `n - 1`. Return the first index `i` where `nums[i] > nums[i + 1]`. If the array only increases, return the last index `n - 1`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int findPeakElement(int[] nums) {
        for (int i = 0; i < nums.length - 1; i++) {
            if (nums[i] > nums[i + 1]) {
                return i;
            }
        }
        return nums.length - 1;
    }
}`
      },
      optimal: {
        approach:
          "Run boundary binary search on `[0, nums.length - 1]`. Compare `nums[mid]` with its right neighbor `nums[mid + 1]`. If `nums[mid] < nums[mid + 1]`, discard the left side (`left = mid + 1`) because a peak is guaranteed to the right. Otherwise keep `mid` (`right = mid`). Return `left` when `left == right`.",
        time: "O(log n)",
        space: "O(1)",
        code: `class Solution {
    public int findPeakElement(int[] nums) {
        int left = 0;
        int right = nums.length - 1;
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] < nums[mid + 1]) {
                left = mid + 1;  // ascending slope: peak is on the right
            } else {
                right = mid;     // descending slope: peak is at mid or left
            }
        }
        return left;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Binary search on the *local slope* lets us discard half the array without needing global sorted order — any uphill step guarantees a peak ahead because the outer edges are treated as `-∞`.",
        alternatives: [
          "**Linear scan (`O(n)`):** Simple and actually checks strictly increasing/decreasing arrays too, but violates the `O(log n)` requirement.",
          "**Checking both neighbors (`nums[mid - 1]` and `nums[mid + 1]`):** Works, but forces annoying boundary checks for `mid == 0` and `mid == n - 1`. Comparing only `mid` vs `mid + 1` under `left < right` never goes out of bounds!"
        ],
        honestNote:
          "This problem works **specifically** because adjacent elements are guaranteed unequal (`nums[i] != nums[i + 1]`) and we only need *any* peak, not the global maximum."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 2, 1, 3, 5, 6, 4]`.",
        columns: ["Step", "left", "right", "mid", "nums[mid] vs nums[mid+1]", "Action"],
        rows: [
          ["1", "0", "6", "3", "`3 < 5`", "Uphill → `left = 4`"],
          ["2", "4", "6", "5", "`6 > 4`", "Downhill → `right = 5`"],
          ["3", "4", "5", "4", "`5 < 6`", "Uphill → `left = 5`"],
          ["Stop", "5", "5", "—", "—", "`left == right` → return `5`"]
        ],
        result: "Returns `5` (value `6`), a valid peak."
      },
      edgeCases: [
        "Single element `[1]` → loop doesn't run, returns `0`.",
        "Strictly increasing `[1, 2, 3, 4]` → always moves right, returns `3`.",
        "Strictly decreasing `[4, 3, 2, 1]` → always moves left, returns `0`.",
        "Extreme values like `[Integer.MIN_VALUE, Integer.MAX_VALUE]` → we compare values directly, never subtract them, so zero overflow!"
      ],
      commonMistake:
        "Using `while (left <= right)` while accessing `nums[mid + 1]` — when `left == right == nums.length - 1`, `nums[mid + 1]` throws `ArrayIndexOutOfBoundsException`."
    },

    /* ========================= QUESTION 135 ========================= */
    {
      number: 135,
      title: "Peak Index in a Mountain Array",
      difficulty: "Medium",
      statement:
        "An array `arr` is a **mountain** if `arr.length >= 3` and there exists some index `i` (`0 < i < arr.length - 1`) such that values strictly increase up to `arr[i]` and strictly decrease after `arr[i]`. Return the peak index `i`. You must solve it in `O(log(arr.length))` time complexity.",
      example: "Input:  arr = [0, 10, 5, 2]\nOutput: 1\n\nExplanation: Values rise from 0 to 10, then fall from 10 to 5 to 2. Peak index is 1.",
      constraints: [
        "`3 <= arr.length <= 10^5`",
        "`0 <= arr[i] <= 10^6`",
        "`arr` is guaranteed to be a mountain array."
      ],
      howToThink: [
        "**Notice it's the *cleaner* twin of Q134 (Find Peak Element):** Because there is exactly **one** peak and it can never sit at index `0` or `n - 1`, you can even start with `left = 1, right = arr.length - 2` (or `[0, n - 1]`).",
        "**See the monotonic predicate:** Every index `< peak` satisfies `arr[i] < arr[i + 1]` (`true`), and every index `>= peak` satisfies `arr[i] > arr[i + 1]` (`false`). We want the **first index where `arr[mid] > arr[mid + 1]`**!",
        "**Shrink safely:** If `arr[mid] < arr[mid + 1]`, we are on the rising left slope so move `left = mid + 1`. Otherwise we are at the peak or on the falling right slope so keep `mid` with `right = mid`."
      ],
      bruteForce: {
        approach:
          "Walk through `arr` from index `0` onward. The first time `arr[i] > arr[i + 1]`, return `i`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int peakIndexInMountainArray(int[] arr) {
        int i = 0;
        while (arr[i] < arr[i + 1]) {
            i++;
        }
        return i;
    }
}`
      },
      optimal: {
        approach:
          "Binary search inside `[1, arr.length - 2]` (since a valid mountain peak is strictly inside the ends). While `left < right`, compare `arr[mid]` with `arr[mid + 1]`: move `left = mid + 1` on the rising slope, or `right = mid` on the falling slope / peak. Return `left`.",
        time: "O(log n)",
        space: "O(1)",
        code: `class Solution {
    public int peakIndexInMountainArray(int[] arr) {
        int left = 1;
        int right = arr.length - 2;
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (arr[mid] < arr[mid + 1]) {
                left = mid + 1;
            } else {
                right = mid;
            }
        }
        return left;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Binary searching the slope transition drops finding the mountain peak from walking up `O(n)` steps to `O(log n)` comparisons.",
        alternatives: [
          "**Linear scan (`O(n)`):** Fails the required `O(log n)` time.",
          "**Finding the global max with a loop (`O(n)`):** Also too slow.",
          "**Golden-section / Ternary search (`O(log n)`):** Slightly more comparisons per iteration than simply comparing `arr[mid]` and `arr[mid + 1]`."
        ],
        honestNote:
          "This exact slope-checking loop is identical to Q134 — once you recognize the monotonic slope property (`rising, rising, falling, falling`), both problems collapse into the same 8 lines of code."
      },
      dryRun: {
        setup: "Trace on `arr = [0, 2, 4, 7, 5, 3, 1]` → `left = 1, right = 5`.",
        columns: ["Step", "left", "right", "mid", "arr[mid] vs arr[mid+1]", "Action"],
        rows: [
          ["1", "1", "5", "3", "`7 > 5`", "Falling/peak → `right = 3`"],
          ["2", "1", "3", "2", "`4 < 7`", "Rising → `left = 3`"],
          ["Stop", "3", "3", "—", "—", "`left == right` → return `3`"]
        ],
        result: "Returns `3` (peak value `7`)."
      },
      edgeCases: [
        "Minimum valid length `arr = [0, 5, 1]` → `left = 1, right = 1`, loop skips, returns `1`.",
        "Peak near the left end `[0, 10, 9, 8, 7, 6]` → returns `1`.",
        "Peak near the right end `[0, 1, 2, 3, 10, 4]` → returns `4`."
      ],
      commonMistake:
        "Setting `right = arr.length - 1` AND writing `while (left <= right)` — that allows `mid` to hit `arr.length - 1` and crashes on `arr[mid + 1]`."
    },

    /* ========================= QUESTION 136 ========================= */
    {
      number: 136,
      title: "Single Element in a Sorted Array",
      difficulty: "Medium",
      statement:
        "You are given a sorted array consisting of only integers where every element appears **exactly twice**, except for one element which appears **exactly once**. Return the single element that appears only once. Your solution must run in `O(log n)` time and `O(1)` space.",
      example: "Input:  nums = [1, 1, 2, 3, 3, 4, 4, 8, 8]\nOutput: 2\n\nExplanation: Every element appears twice except 2.",
      constraints: [
        "`1 <= nums.length <= 10^5`",
        "`0 <= nums[i] <= 10^5`",
        "`nums.length` is always odd."
      ],
      howToThink: [
        "**Look at index pairs BEFORE vs AFTER the single element!** In `[1, 1, 2, 3, 3, 4, 4]`: indices `(0, 1)` hold `(1, 1)` — pairs start at **even** indices! After the single `2` at index `2`, pairs shift to `(3, 4)` and `(5, 6)` — pairs start at **odd** indices!",
        "**Make `mid` always even!** If `mid` is odd, do `mid--`. Now checking `nums[mid] == nums[mid + 1]` tells you immediately which side you're on!",
        "**Decide which half to keep:** If `nums[mid] == nums[mid + 1]`, pairing is still intact all the way through `mid + 1`, so the single element **must** be to the right → `left = mid + 2`. Otherwise, pairing has already broken at or before `mid` → `right = mid`."
      ],
      bruteForce: {
        approach:
          "XOR every element together (`ans ^= num`). Since `x ^ x == 0`, all pairs cancel out and leave the single element (or compare pairs `i += 2`).",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int singleNonDuplicate(int[] nums) {
        int ans = 0;
        for (int num : nums) {
            ans ^= num;
        }
        return ans;
    }
}`
      },
      optimal: {
        approach:
          "Binary search on `[0, nums.length - 1]` with `while (left < right)`. Compute `mid`, and if `mid` is odd decrement `mid--` so `mid` is always an even index (and safely `< right` since `nums.length` is odd). If `nums[mid] == nums[mid + 1]`, the single element is after this pair (`left = mid + 2`); otherwise it is at `mid` or earlier (`right = mid`). Return `nums[left]`.",
        time: "O(log n)",
        space: "O(1)",
        code: `class Solution {
    public int singleNonDuplicate(int[] nums) {
        int left = 0;
        int right = nums.length - 1;
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (mid % 2 == 1) {
                mid--; // snap mid to the start of an even-indexed pair
            }
            if (nums[mid] == nums[mid + 1]) {
                left = mid + 2; // pair intact -> single element is right
            } else {
                right = mid;    // pair broken -> single element is at mid or left
            }
        }
        return nums[left];
    }
}`
      },
      whyThisPattern: {
        removes:
          "Exploiting the even/odd pair alignment flips the problem into a monotonic boolean check (`pair intact` then `pair broken`), dropping `O(n)` XOR scan down to `O(log n)`!",
        alternatives: [
          "**XOR scan (`O(n)`, `O(1)` space):** Works even when the array is *unsorted*, so mention it as brute force, but here the sorted guarantee lets us beat `O(n)` with `O(log n)`.",
          "**HashMap frequency count (`O(n)` time, `O(n)` space):** Wastes both time and memory."
        ],
        honestNote:
          "**Is `mid--` always safe?** Yes! Because `left < right`, `mid` is at least `left` (`>= 0`). If `mid` is odd, `mid >= 1`, so `mid-- >= 0`, and `mid` is even while `right` stays even (it starts at `odd_length - 1` and only moves to even `mid`), so `mid + 1 <= right < nums.length` always!"
      },
      dryRun: {
        setup: "Trace on `nums = [1, 1, 2, 3, 3, 4, 4, 8, 8]` (`left = 0, right = 8`).",
        columns: ["Step", "left", "right", "mid (even)", "nums[mid], nums[mid+1]", "Action"],
        rows: [
          ["1", "0", "8", "4", "`3, 4`", "Broken → `right = 4`"],
          ["2", "0", "4", "2", "`2, 3`", "Broken → `right = 2`"],
          ["3", "0", "2", "0 (was 1)", "`1, 1`", "Intact → `left = 2`"],
          ["Stop", "2", "2", "—", "—", "Return `nums[2] = 2`"]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "Single-element array `[7]` → loop skips, returns `nums[0] = 7`.",
        "Single element at index `0` (e.g., `[1, 2, 2, 3, 3]`) → always breaks pairs, returns `1`.",
        "Single element at last index (e.g., `[1, 1, 2, 2, 3]`) → always sees intact pairs, converges to `left = 4`, returns `3`."
      ],
      commonMistake:
        "Setting `left = mid + 1` instead of `left = mid + 2` when `nums[mid] == nums[mid + 1]` — that lands `left` on the *second* copy of the pair (an odd index), breaking the invariant that `left` stays even."
    },

    /* ========================= QUESTION 137 ========================= */
    {
      number: 137,
      title: "Find Minimum in Rotated Sorted Array",
      difficulty: "Medium",
      statement:
        "Suppose an array of length `n` sorted in ascending order is **rotated** between `1` and `n` times (for example, `[0,1,2,4,5,6,7]` rotated 4 times becomes `[4,5,6,7,0,1,2]`). Given a rotated sorted array `nums` of **unique** elements, return the **minimum** element. You must write an algorithm that runs in `O(log n)` time.",
      example: "Input:  nums = [3, 4, 5, 1, 2]\nOutput: 1\n\nExplanation: The original array was [1, 2, 3, 4, 5], rotated 3 times.",
      constraints: [
        "`n == nums.length`",
        "`1 <= n <= 5000`",
        "`-5000 <= nums[i] <= 5000`",
        "All integers of `nums` are **unique**."
      ],
      howToThink: [
        "**Visualize the two sorted halves:** After rotation, there's a higher left slope `[3, 4, 5]` and a lower right slope `[1, 2]`. The minimum is the **very first element of the lower right slope**.",
        "**Compare `nums[mid]` against `nums[right]` (NOT `nums[left]`!):** Comparing to `nums[right]` cleanly handles **unrotated** arrays too!",
        "**Follow the logic:** If `nums[mid] > nums[right]`, then `mid` is strictly on the higher left slope (the drop MUST happen strictly after `mid`), so `left = mid + 1`. Otherwise (`nums[mid] <= nums[right]`), `mid` is already on the lower right slope (so `mid` itself might be the minimum!), so keep it with `right = mid`."
      ],
      bruteForce: {
        approach:
          "Scan the entire array once and track the smallest value seen.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int findMin(int[] nums) {
        int minVal = nums[0];
        for (int i = 1; i < nums.length; i++) {
            if (nums[i] < minVal) {
                minVal = nums[i];
            }
        }
        return minVal;
    }
}`
      },
      optimal: {
        approach:
          "Run boundary binary search on `[0, nums.length - 1]`. Compare `nums[mid]` with `nums[right]`. If `nums[mid] > nums[right]`, the rotation pivot (minimum) is strictly to the right, so set `left = mid + 1`. Otherwise the minimum is at `mid` or to its left, so set `right = mid`. Return `nums[left]`.",
        time: "O(log n)",
        space: "O(1)",
        code: `class Solution {
    public int findMin(int[] nums) {
        int left = 0;
        int right = nums.length - 1;
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] > nums[right]) {
                left = mid + 1; // mid is in left (larger) half
            } else {
                right = mid;    // mid is in right (smaller) half or is the min
            }
        }
        return nums[left];
    }
}`
      },
      whyThisPattern: {
        removes:
          "Comparing against `nums[right]` acts like a monotonic test (`in left high half?` → `T, T, ..., F, F`), discarding half of the rotated array on every step for `O(log n)` time.",
        alternatives: [
          "**Linear scan (`O(n)`):** Fails the required `O(log n)` runtime.",
          "**Comparing `nums[mid]` to `nums[left]`:** Breaks easily on unrotated arrays like `[1, 2, 3, 4, 5]` unless you add extra checks (`if (nums[left] < nums[right]) return nums[left]`). Comparing to `nums[right]` avoids that special case altogether!"
        ],
        honestNote:
          "Remember this rule only holds cleanly when elements are **unique** — when duplicates are allowed (Q146), `nums[mid] == nums[right]` creates ambiguity and forces a `right--` fallback."
      },
      dryRun: {
        setup: "Trace on `nums = [4, 5, 6, 7, 0, 1, 2]`.",
        columns: ["Step", "left", "right", "mid", "nums[mid]", "nums[right]", "Action"],
        rows: [
          ["1", "0", "6", "3", "7", "2", "`7 > 2` → `left = 4`"],
          ["2", "4", "6", "5", "1", "2", "`1 <= 2` → `right = 5`"],
          ["3", "4", "5", "4", "0", "1", "`0 <= 1` → `right = 4`"],
          ["Stop", "4", "4", "—", "—", "—", "Return `nums[4] = 0`"]
        ],
        result: "Returns `0`."
      },
      edgeCases: [
        "Already sorted / rotated `n` times `[1, 2, 3, 4]` → `nums[mid]` is always `<= nums[right]`, converges to `left = 0`, returns `1`.",
        "Single element `[10]` → loop skips, returns `10`.",
        "Two elements rotated `[2, 1]` → `mid = 0`, `nums[0] > nums[1]` → `left = 1`, returns `1`."
      ],
      commonMistake:
        "Setting `right = mid - 1` when `nums[mid] <= nums[right]` — if `mid` is already sitting on the minimum element (like `0` in `[4, 5, 0, 1, 2]`), you discard the answer!"
    },

    /* ========================= QUESTION 138 ========================= */
    {
      number: 138,
      title: "Search in Rotated Sorted Array",
      difficulty: "Medium",
      statement:
        "There is an integer array `nums` sorted in ascending order (with **distinct** values) that is possibly rotated at an unknown pivot index. Given `nums` and an integer `target`, return the index of `target` if it is in `nums`, or `-1` if it is not. You must write an algorithm with `O(log n)` runtime complexity.",
      example: "Input:  nums = [4, 5, 6, 7, 0, 1, 2], target = 0\nOutput: 4\n\nExplanation: 0 is found at index 4.",
      constraints: [
        "`1 <= nums.length <= 5000`",
        "`-10^4 <= nums[i], target <= 10^4`",
        "All values of `nums` are **unique**."
      ],
      howToThink: [
        "**The golden insight of rotated arrays:** Whenever you split `[left, right]` at `mid`, **at least one of the two halves (`[left, mid]` or `[mid, right]`) is guaranteed to be completely sorted!**",
        "**Step 1 — Check which half is sorted:** If `nums[left] <= nums[mid]`, the **left half `[left, mid]`** is sorted. (Use `<=`, NOT `<`! When `left == mid` in a 2-element window, `[left, mid]` is trivially sorted.) Otherwise the **right half `[mid, right]`** is sorted.",
        "**Step 2 — Ask if `target` lies inside the sorted half:** If the left half is sorted and `nums[left] <= target && target < nums[mid]`, go left (`right = mid - 1`); otherwise `target` must be on the right (`left = mid + 1`). Mirror symmetrically when the right half is sorted!"
      ],
      bruteForce: {
        approach:
          "Scan `nums` from index `0` to `nums.length - 1` and return `i` if `nums[i] == target`, else `-1`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int search(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] == target) {
                return i;
            }
        }
        return -1;
    }
}`
      },
      optimal: {
        approach:
          "Use closed-interval binary search `[left, right]`. Return `mid` if `nums[mid] == target`. Otherwise check if the left half is sorted (`nums[left] <= nums[mid]`). If so, check whether `target` sits strictly in `[nums[left], nums[mid])` to discard the right half, else discard the left half. If the right half is sorted, check whether `target` sits in `(nums[mid], nums[right]]` to discard the left half, else discard the right half.",
        time: "O(log n)",
        space: "O(1)",
        code: `class Solution {
    public int search(int[] nums, int target) {
        int left = 0;
        int right = nums.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) {
                return mid;
            }
            if (nums[left] <= nums[mid]) {
                // Left half [left..mid] is sorted
                if (nums[left] <= target && target < nums[mid]) {
                    right = mid - 1;
                } else {
                    left = mid + 1;
                }
            } else {
                // Right half [mid..right] is sorted
                if (nums[mid] < target && target <= nums[right]) {
                    left = mid + 1;
                } else {
                    right = mid - 1;
                }
            }
        }
        return -1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Identifying the guaranteed sorted half lets us reliably test whether `target` falls inside its value range, eliminating half of the array in **one single binary search pass** (`O(log n)`).",
        alternatives: [
          "**Two-pass approach (Q137 to find pivot min, then normal binary search on the right half):** Also `O(log n)` and super easy to explain — great backup if the single-pass conditions ever feel slippery!",
          "**Linear scan (`O(n)`):** Fails the required `O(log n)` time."
        ],
        honestNote:
          "Include `<=` on the outer boundary checks (`nums[left] <= target` and `target <= nums[right]`) — `target` might literally sit right at `nums[left]` or `nums[right]`!"
      },
      dryRun: {
        setup: "Trace on `nums = [4, 5, 6, 7, 0, 1, 2]`, `target = 0`.",
        columns: ["Step", "left", "right", "mid", "nums[mid]", "Sorted half", "Action"],
        rows: [
          ["1", "0", "6", "3", "7", "Left `[4..7]`", "`0` not in `[4, 7)` → `left = 4`"],
          ["2", "4", "6", "5", "1", "Left `[0..1]`", "`0` in `[0, 1)` → `right = 4`"],
          ["3", "4", "4", "4", "0", "—", "`0 == 0` → return `4`"]
        ],
        result: "Returns `4`."
      },
      edgeCases: [
        "Two-element rotated array `[3, 1]`, `target = 1` → `mid = 0`, `nums[left] <= nums[mid]` (`3 <= 3`) is TRUE, `1` not in `[3, 3)` → `left = 1` → finds `1`!",
        "Unrotated array `[1, 2, 3, 4, 5]` → always enters left-sorted branch, works identically to classic binary search.",
        "Single element `[1]` with `target = 0` → returns `-1`."
      ],
      commonMistake:
        "Writing `if (nums[left] < nums[mid])` instead of `<=` — on `[3, 1]` with `target = 1`, `left = 0, mid = 0`, `3 < 3` is false, so it falls into the right-half branch and checks `3 < 1 && 1 <= 1`, wrongly moving `right = -1` and returning `-1`!"
    },

    /* ========================= QUESTION 139 ========================= */
    {
      number: 139,
      title: "Search in Rotated Sorted Array II",
      difficulty: "Medium",
      statement:
        "Same as Q138, **except** `nums` may contain **duplicate** values (not necessarily distinct). Given the possibly rotated array `nums` and an integer `target`, return `true` if `target` is in `nums`, or `false` otherwise. You should decrease the overall operation steps as much as possible.",
      example: "Input:  nums = [2, 5, 6, 0, 0, 1, 2], target = 0\nOutput: true\n\nExplanation: 0 exists in nums.",
      constraints: [
        "`1 <= nums.length <= 5000`",
        "`-10^4 <= nums[i], target <= 10^4`"
      ],
      howToThink: [
        "**Find the exact case that breaks Q138:** Suppose `nums = [1, 0, 1, 1, 1]` and `mid = 2`. Here `nums[left] == nums[mid] == nums[right] == 1`! Both halves *look* identical at their endpoints — we genuinely **cannot tell** whether the `0` is hiding in the left half or the right half!",
        "**Fix that ambiguity in two lines:** When `nums[left] == nums[mid] && nums[mid] == nums[right]`, we already checked `nums[mid] != target`, so neither `nums[left]` nor `nums[right]` can be `target` either! Shrink both ends inward: `left++; right--;`.",
        "**Every other case works just like Q138:** Once the ambiguity is gone, one half is guaranteed sorted and we discard half the search space as usual."
      ],
      bruteForce: {
        approach:
          "Scan through `nums` linearly and return `true` if any element equals `target`, else `false`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public boolean search(int[] nums, int target) {
        for (int num : nums) {
            if (num == target) {
                return true;
            }
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Use Q138's rotated binary search with one extra guard right after checking `nums[mid] == target`: if `nums[left] == nums[mid] && nums[mid] == nums[right]`, safely increment `left++` and decrement `right--` because neither endpoint can equal `target`. Otherwise proceed with Q138's left-sorted / right-sorted checks.",
        time: "O(log n) average, O(n) worst case",
        space: "O(1)",
        code: `class Solution {
    public boolean search(int[] nums, int target) {
        int left = 0;
        int right = nums.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) {
                return true;
            }
            if (nums[left] == nums[mid] && nums[mid] == nums[right]) {
                // Ambiguous endpoints — safely shrink both sides
                left++;
                right--;
            } else if (nums[left] <= nums[mid]) {
                if (nums[left] <= target && target < nums[mid]) {
                    right = mid - 1;
                } else {
                    left = mid + 1;
                }
            } else {
                if (nums[mid] < target && target <= nums[right]) {
                    left = mid + 1;
                } else {
                    right = mid - 1;
                }
            }
        }
        return false;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Handling the ambiguous triple-equal case preserves `O(log n)` halving whenever elements differ, while gracefully falling back to shrinking by 2 when duplicates hide the pivot.",
        alternatives: [
          "**Always linear scan (`O(n)`):** Fails to exploit sorted structure on typical inputs with few duplicates.",
          "**Sorting first (`O(n log n)`):** Strictly slower than both binary search and linear scan."
        ],
        honestNote:
          "**Be honest about worst-case complexity!** When `nums = [1, 1, 1, ..., 1, 0, 1]` and `target = 0`, *no* algorithm can avoid inspecting elements to find the lone `0`, so **every** correct algorithm has an `O(n)` worst case. Mentioning that explicitly shows deep interview maturity."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 0, 1, 1, 1]`, `target = 0`.",
        columns: ["Step", "left", "right", "mid", "nums[l], nums[m], nums[r]", "Action"],
        rows: [
          ["1", "0", "4", "2", "`1, 1, 1`", "Ambiguous → `left = 1, right = 3`"],
          ["2", "1", "3", "2", "`0, 1, 1`", "Right sorted `[1..1]`, `0` not in `(1,1]` → `right = 1`"],
          ["3", "1", "1", "1", "`0, 0, 0`", "`nums[1] == 0` → return `true`"]
        ],
        result: "Returns `true`."
      },
      edgeCases: [
        "All elements identical `[1, 1, 1, 1]` with `target = 2` → shrinks to empty and returns `false`.",
        "`[1, 1, 1, 1, 1, 1, 1, 1, 1, 13, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]`, `target = 13` → shrinks inward safely until `13` is exposed and found.",
        "Single element `[5]` with `target = 5` → returns `true`."
      ],
      commonMistake:
        "Forgetting to check `nums[mid] == target` *before* doing `left++; right--;` — otherwise when `left == mid == right` and it equals `target`, you'd skip past the answer and return `false`!"
    },

    /* ========================= QUESTION 140 ========================= */
    {
      number: 140,
      title: "Koko Eating Bananas",
      difficulty: "Medium",
      statement:
        "Koko loves bananas. There are `n` piles, where `piles[i]` is the number of bananas in the `i`-th pile. Guards return in `h` hours. Each hour Koko chooses **one** pile and eats up to `k` bananas from it (if the pile has fewer than `k`, she eats the whole pile and rests for the rest of that hour). Return the **minimum integer `k`** such that she can eat all bananas within `h` hours.",
      example: "Input:  piles = [3, 6, 7, 11], h = 8\nOutput: 4\n\nExplanation: At speed k = 4: ceil(3/4)+ceil(6/4)+ceil(7/4)+ceil(11/4) = 1+2+2+3 = 8 hours <= 8.",
      constraints: [
        "`1 <= piles.length <= 10^4`",
        "`piles.length <= h <= 10^9`",
        "`1 <= piles[i] <= 10^9`"
      ],
      howToThink: [
        "**This is the #1 classic *Binary Search on Answer* problem!** Notice `piles` is not sorted — instead, we binary search Koko's eating speed `k`!",
        "**Identify the answer range `[left, right]`:** Slowest possible speed is `1` banana/hour. Fastest useful speed is `max(piles)` (since eating faster than the biggest pile still takes 1 full hour per pile!).",
        "**Check monotonicity:** Let `canFinish(k)` return `true` if total hours `sum(ceil(pile / k)) <= h`. If speed `k` finishes on time, every speed `> k` finishes even faster! Pattern: `[F, F, ..., F, T, T, ..., T]` → find the **first `true`**!",
        "**Integer ceiling trick (no floating point!):** For positive integers `pile` and `k`, `ceil(pile / k) = (pile + k - 1) / k` — or even safer against `int` overflow: `((pile - 1) / k) + 1`. Also store total `hours` as a **`long`** because up to `10^4` piles of `10^9` bananas at `k = 1` sum to `10^13` (overflows `int`!)."
      ],
      bruteForce: {
        approach:
          "Try every eating speed `k = 1, 2, 3, ...` up to `max(piles)`. For each `k`, compute total hours needed and return the very first `k` where `hours <= h`.",
        time: "O(n * max(piles))",
        space: "O(1)",
        code: `class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        int maxPile = 0;
        for (int p : piles) maxPile = Math.max(maxPile, p);
        for (int k = 1; k <= maxPile; k++) {
            long hours = 0;
            for (int p : piles) {
                hours += (p - 1) / k + 1;
            }
            if (hours <= h) {
                return k;
            }
        }
        return maxPile;
    }
}`
      },
      optimal: {
        approach:
          "Find `maxPile`. Binary search `k` over `[1, maxPile]`. In `canFinish(piles, h, k)`, sum `hours += (long) (p - 1) / k + 1` (early exit as soon as `hours > h`). If `canFinish` is `true`, try slower speeds (`right = mid`); otherwise speed up (`left = mid + 1`). Return `left`.",
        time: "O(n log(max(piles)))",
        space: "O(1)",
        code: `class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        int left = 1;
        int right = 0;
        for (int p : piles) {
            right = Math.max(right, p);
        }
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (canFinish(piles, h, mid)) {
                right = mid;    // speed works; try smaller
            } else {
                left = mid + 1; // too slow; must eat faster
            }
        }
        return left;
    }

    private boolean canFinish(int[] piles, int h, int speed) {
        long hours = 0;
        for (int p : piles) {
            hours += (p - 1) / speed + 1;
            if (hours > h) return false;
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Binary searching the speed range `[1, 10^9]` tests at most **30 candidate speeds** instead of up to 1 billion, turning an impossible `O(10^13)` loop into `O(n log M)` (~300,000 ops max).",
        alternatives: [
          "**Trying speeds `1..maxPile` linearly (`O(n * M)`):** Instant Time Limit Exceeded when `piles[i]` reaches `10^9`.",
          "**Sorting `piles` first:** Does not help because Koko still eats each pile independently one hour at a time."
        ],
        honestNote:
          "Always verify `hours` is `long`! With `piles = [10^9, 10^9, 10^9]` and `speed = 1`, `hours` hits `3 × 10^9`, which overflows a 32-bit `int` to negative and falsely looks `<= h`!"
      },
      dryRun: {
        setup: "Trace on `piles = [3, 6, 7, 11]`, `h = 8` → search `[1, 11]`.",
        columns: ["Step", "left", "right", "mid (speed)", "Hours per pile", "Total hours", "Action"],
        rows: [
          ["1", "1", "11", "6", "`1+1+2+2`", "6 `<= 8`", "Works → `right = 6`"],
          ["2", "1", "6", "3", "`1+2+3+4`", "10 `> 8`", "Too slow → `left = 4`"],
          ["3", "4", "6", "5", "`1+2+2+3`", "8 `<= 8`", "Works → `right = 5`"],
          ["4", "4", "5", "4", "`1+2+2+3`", "8 `<= 8`", "Works → `right = 4`"],
          ["Stop", "4", "4", "—", "—", "—", "Return `4`"]
        ],
        result: "Returns `4`."
      },
      edgeCases: [
        "`h == piles.length` (e.g., `piles = [30, 11, 23, 4, 20], h = 5`) → must finish every pile in 1 hour → returns `maxPile = 30`.",
        "Huge pile `[1000000000]`, `h = 2` → `left = 1, right = 10^9` → returns `500000000` with zero overflow.",
        "Huge pile `[1000000000, 1000000000, 1000000000]`, `h = 10^9` → `long hours` prevents overflow when testing small speeds."
      ],
      commonMistake:
        "Using `int hours = 0` or writing `(int) Math.ceil(p / speed)` — integer division `p / speed` truncates *before* `Math.ceil` ever sees it, and `int hours` overflows on large inputs!"
    },

    /* ========================= QUESTION 141 ========================= */
    {
      number: 141,
      title: "Capacity To Ship Packages Within D Days",
      difficulty: "Medium",
      statement:
        "A conveyor belt has packages where the `i`-th package has weight `weights[i]`. Packages must be shipped **in the exact order given** (no reordering). Each day you load packages up to the ship's maximum weight capacity. Return the **least weight capacity** of the ship that will ship all packages within `days` days.",
      example: "Input:  weights = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days = 5\nOutput: 15\n\nExplanation: Ship in 5 days: [1,2,3,4,5], [6,7], [8], [9], [10]. Max daily load = 15.",
      constraints: [
        "`1 <= days <= weights.length <= 5 * 10^4`",
        "`1 <= weights[i] <= 500`"
      ],
      howToThink: [
        "**Spot the *Binary Search on Answer* twin of Koko (Q140)!** We want the **minimum ship capacity `cap`** such that greedily packing packages in order takes `<= days` days.",
        "**Nail the exact search bounds `[left, right]`:**\n- `left = max(weights)` — the ship must at least fit the single heaviest package (you cannot split a package!).\n- `right = sum(weights)` — worst case, ship everything in 1 day.",
        "**Write the greedy feasibility check `canShip(weights, days, cap)`:** Start with `daysUsed = 1, currentLoad = 0`. For each package `w`: if `currentLoad + w > cap`, start a new day (`daysUsed++`, `currentLoad = w`); else add `currentLoad += w`. Return `daysUsed <= days`."
      ],
      bruteForce: {
        approach:
          "Test every capacity `cap` from `max(weights)` up to `sum(weights)` one by one, returning the first `cap` that ships all packages in `<= days` days.",
        time: "O(n * sum(weights))",
        space: "O(1)",
        code: `class Solution {
    public int shipWithinDays(int[] weights, int days) {
        int maxW = 0, sumW = 0;
        for (int w : weights) {
            maxW = Math.max(maxW, w);
            sumW += w;
        }
        for (int cap = maxW; cap <= sumW; cap++) {
            int used = 1, load = 0;
            for (int w : weights) {
                if (load + w > cap) {
                    used++;
                    load = w;
                } else {
                    load += w;
                }
            }
            if (used <= days) return cap;
        }
        return sumW;
    }
}`
      },
      optimal: {
        approach:
          "Set `left = max(weights)` and `right = sum(weights)`. Binary search for the smallest capacity `mid` where `canShip(weights, days, mid)` returns `true`. Keep `mid` via `right = mid` when feasible, or push `left = mid + 1` when more than `days` are needed.",
        time: "O(n log(sum(weights)))",
        space: "O(1)",
        code: `class Solution {
    public int shipWithinDays(int[] weights, int days) {
        int left = 0;
        int right = 0;
        for (int w : weights) {
            left = Math.max(left, w);
            right += w;
        }
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (canShip(weights, days, mid)) {
                right = mid;    // capacity works; try smaller
            } else {
                left = mid + 1; // too small; need larger capacity
            }
        }
        return left;
    }

    private boolean canShip(int[] weights, int days, int cap) {
        int daysUsed = 1;
        int load = 0;
        for (int w : weights) {
            if (load + w > cap) {
                daysUsed++;
                load = w;
                if (daysUsed > days) return false;
            } else {
                load += w;
            }
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Even though `sum(weights)` can reach `2.5 × 10^7`, binary search tests at most **25 capacities** instead of millions, running in crisp `O(n log S)` time.",
        alternatives: [
          "**Trying capacities linearly (`O(n * sum)`):** Far too slow when `n = 50,000`.",
          "**Sorting `weights`:** Completely illegal here because packages must remain in conveyor-belt order!"
        ],
        honestNote:
          "Notice that **Q147 (Split Array Largest Sum)** is mathematically the *exact same problem* as this one — just phrased as splitting an array into `k` contiguous subarrays instead of shipping packages in `days` days!"
      },
      dryRun: {
        setup: "Trace on `weights = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]`, `days = 5` → `left = 10, right = 55`.",
        columns: ["Step", "left", "right", "mid (cap)", "Days needed", "Action"],
        rows: [
          ["1", "10", "55", "32", "2 (`<= 5`)", "Works → `right = 32`"],
          ["2", "10", "32", "21", "3 (`<= 5`)", "Works → `right = 21`"],
          ["3", "10", "21", "15", "5 (`<= 5`)", "Works → `right = 15`"],
          ["4", "10", "15", "12", "6 (`> 5`)", "Too small → `left = 13`"],
          ["5", "13", "15", "14", "6 (`> 5`)", "Too small → `left = 15`"],
          ["Stop", "15", "15", "—", "—", "Return `15`"]
        ],
        result: "Returns `15`."
      },
      edgeCases: [
        "`days == 1` → must ship all packages in one go → returns `sum(weights)`.",
        "`days == weights.length` → can ship 1 package per day → returns `max(weights)`.",
        "Single package `[42], days = 1` → `left = 42, right = 42`, returns `42`."
      ],
      commonMistake:
        "Initializing `left = 1` (or `0`) instead of `max(weights)` — if `cap < w`, the `load = w` branch silently puts an overweight package onto the ship and falsely returns `true`!"
    },

    /* ========================= QUESTION 142 ========================= */
    {
      number: 142,
      title: "Minimum Number of Days to Make m Bouquets",
      difficulty: "Medium",
      statement:
        "You are given an integer array `bloomDay`, an integer `m`, and an integer `k`. You want to make `m` bouquets. To make one bouquet, you must use `k` **adjacent** flowers from the garden. The `i`-th flower blooms on day `bloomDay[i]`. Return the **minimum number of days** you need to wait to make `m` bouquets, or `-1` if it is impossible.",
      example: "Input:  bloomDay = [1, 10, 3, 10, 2], m = 3, k = 1\nOutput: 3\n\nExplanation: On day 3, flowers at indices 0, 2, and 4 have bloomed, giving 3 bouquets of 1 flower each.",
      constraints: [
        "`bloomDay.length == n`",
        "`1 <= n <= 10^5`",
        "`1 <= bloomDay[i] <= 10^9`",
        "`1 <= m <= 10^6`",
        "`1 <= k <= n`"
      ],
      howToThink: [
        "**Check impossibility FIRST (and watch overflow!):** You need `m * k` flowers total. Compute `(long) m * k > bloomDay.length` — if true, return `-1` immediately! (`m <= 10^6` and `k <= 10^5`, so `int m * k` can hit `10^11` and overflow!)",
        "**Spot the monotonic predicate:** If you can form `m` bouquets by day `d`, you can definitely still form `m` bouquets by day `d + 1` (bloomed flowers never un-bloom!).",
        "**Bound the search range:** `[min(bloomDay), max(bloomDay)]` — no flower blooms before `min`, and all flowers are bloomed by `max`.",
        "**Count bouquets greedily in `O(n)`:** Track `consecutive = 0` bloomed flowers (`day <= mid`). Each time `consecutive == k`, increment `bouquets++` and reset `consecutive = 0`. If a flower hasn't bloomed yet (`bloomDay[i] > mid`), reset `consecutive = 0`."
      ],
      bruteForce: {
        approach:
          "Return `-1` if `(long) m * k > n`. Otherwise test every day from `min(bloomDay)` to `max(bloomDay)` sequentially, returning the first day where at least `m` bouquets of `k` adjacent bloomed flowers can be formed.",
        time: "O(n * max(bloomDay))",
        space: "O(1)",
        code: `class Solution {
    public int minDays(int[] bloomDay, int m, int k) {
        if ((long) m * k > bloomDay.length) return -1;
        int minDay = Integer.MAX_VALUE, maxDay = Integer.MIN_VALUE;
        for (int d : bloomDay) {
            minDay = Math.min(minDay, d);
            maxDay = Math.max(maxDay, d);
        }
        for (int day = minDay; day <= maxDay; day++) {
            int bouquets = 0, streak = 0;
            for (int d : bloomDay) {
                if (d <= day) {
                    streak++;
                    if (streak == k) {
                        bouquets++;
                        streak = 0;
                    }
                } else {
                    streak = 0;
                }
            }
            if (bouquets >= m) return day;
        }
        return -1;
    }
}`
      },
      optimal: {
        approach:
          "Check `(long) m * k > bloomDay.length` and return `-1` immediately if impossible. Binary search `day` over `[min(bloomDay), max(bloomDay)]`. Use `canMake(bloomDay, m, k, mid)` to greedily count non-overlapping streaks of `k` consecutive bloomed flowers. Shrink `right = mid` when feasible, else advance `left = mid + 1`. Return `left`.",
        time: "O(n log(max - min))",
        space: "O(1)",
        code: `class Solution {
    public int minDays(int[] bloomDay, int m, int k) {
        if ((long) m * k > bloomDay.length) {
            return -1;
        }
        int left = Integer.MAX_VALUE;
        int right = Integer.MIN_VALUE;
        for (int d : bloomDay) {
            left = Math.min(left, d);
            right = Math.max(right, d);
        }
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (canMake(bloomDay, m, k, mid)) {
                right = mid;    // feasible; try an earlier day
            } else {
                left = mid + 1; // not enough bouquets yet; wait longer
            }
        }
        return left;
    }

    private boolean canMake(int[] bloomDay, int m, int k, int day) {
        int bouquets = 0;
        int streak = 0;
        for (int d : bloomDay) {
            if (d <= day) {
                streak++;
                if (streak == k) {
                    bouquets++;
                    streak = 0;
                    if (bouquets == m) return true;
                }
            } else {
                streak = 0;
            }
        }
        return false;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Since `bloomDay[i]` reaches `10^9`, binary searching days cuts up to 1 billion day checks down to at most **30 calls** to the `O(n)` greedy counter.",
        alternatives: [
          "**Trying every day linearly (`O(n * 10^9)`):** Instantly times out.",
          "**Sorting unique bloom days first (`O(n log n)`):** Lets you binary search only distinct days, though binary searching `[min, max]` is simpler and avoids extra `O(n)` memory."
        ],
        honestNote:
          "Because `canMake` resets `streak = 0` immediately upon reaching `k`, every flower is used at most once, and taking bouquets from left to right greedily is provably optimal for maximizing the count of disjoint length-`k` segments."
      },
      dryRun: {
        setup: "Trace on `bloomDay = [7, 7, 7, 7, 12, 7, 7]`, `m = 2, k = 3` → `left = 7, right = 12`.",
        columns: ["Step", "left", "right", "mid (day)", "Bloomed mask", "Bouquets", "Action"],
        rows: [
          ["1", "7", "12", "9", "`T T T T F T T`", "1 (`[0..2]`)", "`1 < 2` → `left = 10`"],
          ["2", "10", "12", "11", "`T T T T F T T`", "1 (`[0..2]`)", "`1 < 2` → `left = 12`"],
          ["Stop", "12", "12", "—", "—", "—", "Return `12`"]
        ],
        result: "Returns `12`."
      },
      edgeCases: [
        "Impossible due to overflow trap: `m = 100000, k = 100000, n = 50000` → `(long) m * k > n` catches it safely and returns `-1`.",
        "Exact fit `m * k == n` → every flower must bloom → returns `max(bloomDay)`.",
        "All flowers bloom on the same day `[5, 5, 5, 5], m = 2, k = 2` → `left = right = 5`, loop skips, returns `5`."
      ],
      commonMistake:
        "Writing `if (m * k > bloomDay.length)` without casting to `(long)` — when `m * k` overflows a 32-bit `int` to a negative number, the guard fails and the binary search returns `max(bloomDay)` instead of `-1`!"
    },

    /* ========================= QUESTION 143 ========================= */
    {
      number: 143,
      title: "Find K Closest Elements",
      difficulty: "Medium",
      statement:
        "Given a **sorted** integer array `arr`, two integers `k` and `x`, return the `k` closest integers to `x` in the array. The result must also be sorted in ascending order. An integer `a` is closer to `x` than `b` if `|a - x| < |b - x|`, or if `|a - x| == |b - x|` and `a < b`.",
      example: "Input:  arr = [1, 2, 3, 4, 5], k = 4, x = 3\nOutput: [1, 2, 3, 4]\n\nExplanation: Distances to 3 are [2, 1, 0, 1, 2]. Tie between 1 and 5 goes to the smaller value 1.",
      constraints: [
        "`1 <= k <= arr.length`",
        "`1 <= arr.length <= 10^4`",
        "`arr` is sorted in ascending order.",
        "`-10^4 <= arr[i], x <= 10^4`"
      ],
      howToThink: [
        "**Notice the answer is always a *contiguous window* of length `k`!** So the entire problem boils down to finding the **best starting index `left` in `[0, n - k]`**.",
        "**Compare two adjacent candidate windows `[mid, mid + k - 1]` vs `[mid + 1, mid + k]`!** They share `k - 1` identical elements — the *only* difference is dropping **`arr[mid]`** and adding **`arr[mid + k]`**!",
        "**Watch the tie-breaker carefully!** DO NOT write `Math.abs(x - arr[mid]) > Math.abs(arr[mid + k] - x)` — that breaks when `arr[mid] == arr[mid + k]` (duplicates!). Instead compare signed differences: **`x - arr[mid] > arr[mid + k] - x`**! If `true`, shifting right strictly improves the window (or beats an outer left element strictly closer to the right side) → `left = mid + 1`. Otherwise keep `mid` → `right = mid`."
      ],
      bruteForce: {
        approach:
          "Use two pointers `left = 0` and `right = arr.length - 1` (Chapter 2!). While window size `right - left + 1 > k`, discard whichever endpoint is farther from `x` (on a tie, discard `right` so the smaller value stays).",
        time: "O(n - k)",
        space: "O(1) extra (excluding output list)",
        code: `import java.util.*;

class Solution {
    public List<Integer> findClosestElements(int[] arr, int k, int x) {
        int left = 0;
        int right = arr.length - 1;
        while (right - left + 1 > k) {
            if (Math.abs(arr[left] - x) > Math.abs(arr[right] - x)) {
                left++;
            } else {
                right--; // tie keeps smaller left element
            }
        }
        List<Integer> res = new ArrayList<>();
        for (int i = left; i <= right; i++) {
            res.add(arr[i]);
        }
        return res;
    }
}`
      },
      optimal: {
        approach:
          "Binary search the **starting index** of the length-`k` window inside `[0, arr.length - k]`. At `mid`, compare `x - arr[mid]` with `arr[mid + k] - x`: if `x - arr[mid] > arr[mid + k] - x`, `arr[mid + k]` is strictly closer than `arr[mid]` (so shift right with `left = mid + 1`); otherwise keep `mid` with `right = mid`. Finally collect `arr[left .. left + k - 1]`.",
        time: "O(log(n - k) + k)",
        space: "O(1) extra (excluding output list)",
        code: `import java.util.*;

class Solution {
    public List<Integer> findClosestElements(int[] arr, int k, int x) {
        int left = 0;
        int right = arr.length - k;
        while (left < right) {
            int mid = left + (right - left) / 2;
            // Compare signed distance (handles duplicates & tie-breaks cleanly)
            if (x - arr[mid] > arr[mid + k] - x) {
                left = mid + 1;
            } else {
                right = mid;
            }
        }
        List<Integer> res = new ArrayList<>(k);
        for (int i = left; i < left + k; i++) {
            res.add(arr[i]);
        }
        return res;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Binary searching the window's left edge eliminates stepping inward one element at a time, cutting search time from `O(n - k)` down to `O(log(n - k))` plus `O(k)` to build the returned list.",
        alternatives: [
          "**Two Pointers from ends (`O(n - k)`):** Very readable and great to mention first, though slower when `n` is huge and `k` is small.",
          "**Sorting by distance (`O(n log n)`):** Ignores that `arr` is already sorted and allocates extra arrays."
        ],
        honestNote:
          "**Why does `x - arr[mid] > arr[mid + k] - x` beat `Math.abs(...)`?** Suppose `arr = [1, 1, 2, 2, 2, 2, 2, 3, 3]`, `k = 3, x = 3`, and `arr[mid] = arr[mid + k] = 2`. With `Math.abs`, `|3 - 2| > |2 - 3|` is `false`, so it gets stuck to the left of `3` and returns `[2, 2, 2]` instead of `[2, 3, 3]`! Actually here `x - arr[mid]` is `1` and `arr[mid + k] - x` is `-1`, so `1 > -1` is **`true`** and it correctly shifts right toward `3`!"
      },
      dryRun: {
        setup: "Trace on `arr = [1, 2, 3, 4, 5]`, `k = 4, x = 3` → `left = 0, right = 1`.",
        columns: ["Step", "left", "right", "mid", "x - arr[mid]", "arr[mid+k] - x", "Action"],
        rows: [
          ["1", "0", "1", "0", "`3 - 1 = 2`", "`5 - 3 = 2`", "`2 > 2` false → `right = 0`"],
          ["Stop", "0", "0", "—", "—", "—", "Return `arr[0..3] = [1, 2, 3, 4]`"]
        ],
        result: "Returns `[1, 2, 3, 4]`."
      },
      edgeCases: [
        "`x` smaller than all elements (e.g., `x = -10`) → `x - arr[mid]` is very negative → shifts left to `0`, returns first `k` elements.",
        "`x` larger than all elements (e.g., `x = 100`) → always shifts right to `n - k`, returns last `k` elements.",
        "`k == arr.length` → `left = 0, right = 0`, returns the entire array.",
        "Heavy duplicates like `[1, 1, 2, 2, 2, 2, 2, 3, 3], k = 3, x = 3` → signed difference handles it correctly and returns `[2, 3, 3]`."
      ],
      commonMistake:
        "Using `Math.abs(x - arr[mid]) > Math.abs(arr[mid + k] - x)` — when duplicates appear on one side of `x` (both `arr[mid]` and `arr[mid + k]` equal on the left of `x`), `Math.abs` breaks the monotonicity and picks the wrong window!"
    },

    /* ========================= QUESTION 144 ========================= */
    {
      number: 144,
      title: "Time Based Key-Value Store",
      difficulty: "Medium",
      statement:
        "Design a time-based key-value data structure that can store multiple values for the same key at different timestamps and retrieve the key's value at a certain timestamp. Implement `TimeMap`: `void set(String key, String value, int timestamp)` stores the key-value pair at the given timestamp, and `String get(String key, int timestamp)` returns the value with the **largest `timestamp_prev <= timestamp`** (or `\"\"` if none exists). All `set` timestamps for calls are **strictly increasing**.",
      example: "Input:  set(\"foo\", \"bar\", 1), get(\"foo\", 1), get(\"foo\", 3), set(\"foo\", \"bar2\", 4), get(\"foo\", 4), get(\"foo\", 5)\nOutput: [null, \"bar\", \"bar\", null, \"bar2\", \"bar2\"]",
      constraints: [
        "`1 <= key.length, value.length <= 100`",
        "`1 <= timestamp <= 10^7`",
        "All timestamps passed to `set` are **strictly increasing**.",
        "At most `2 * 10^5` calls will be made to `set` and `get`."
      ],
      howToThink: [
        "**Combine Chapter 1 (HashMap) + Chapter 5 (Binary Search)!** Each `key` maps to its own list of `(timestamp, value)` entries.",
        "**Exploit the strictly increasing `set` timestamps:** Appending to an `ArrayList` automatically keeps every key's list **sorted by timestamp** in `O(1)` amortized time — no sorting or tree balancing required!",
        "**In `get(key, timestamp)`:** Find the **rightmost entry with `entry.timestamp <= timestamp`** using upper-bound style binary search (find first index `> timestamp`, then step back by 1 — or track `ans = mid` in a closed-interval loop!). If no entry is `<= timestamp`, return `\"\"`."
      ],
      bruteForce: {
        approach:
          "Store a `Map<String, List<Pair>>`. In `set`, append `(timestamp, value)` in `O(1)`. In `get`, walk backward from the end of the list until finding the first entry with `entry.timestamp <= timestamp`.",
        time: "set: O(1), get: O(n)",
        space: "O(total sets)",
        code: `import java.util.*;

class TimeMap {
    private static class Entry {
        int time;
        String value;
        Entry(int time, String value) {
            this.time = time;
            this.value = value;
        }
    }

    private final Map<String, List<Entry>> map = new HashMap<>();

    public void set(String key, String value, int timestamp) {
        map.computeIfAbsent(key, k -> new ArrayList<>())
           .add(new Entry(timestamp, value));
    }

    public String get(String key, int timestamp) {
        List<Entry> list = map.get(key);
        if (list == null) return "";
        for (int i = list.size() - 1; i >= 0; i--) {
            if (list.get(i).time <= timestamp) {
                return list.get(i).value;
            }
        }
        return "";
    }
}`
      },
      optimal: {
        approach:
          "Keep `Map<String, List<Entry>>` using a lightweight `Entry(time, value)` class. `set` simply appends in `O(1)` amortized time (already sorted!). `get` binary searches the key's list for the largest `time <= timestamp`: whenever `list.get(mid).time <= timestamp`, save `ans = list.get(mid).value` and push `left = mid + 1`; otherwise pull `right = mid - 1`.",
        time: "set: O(1) amortized, get: O(log n)",
        space: "O(total sets)",
        code: `import java.util.*;

class TimeMap {
    private static class Entry {
        int time;
        String value;
        Entry(int time, String value) {
            this.time = time;
            this.value = value;
        }
    }

    private final Map<String, List<Entry>> map;

    public TimeMap() {
        map = new HashMap<>();
    }

    public void set(String key, String value, int timestamp) {
        map.computeIfAbsent(key, k -> new ArrayList<>())
           .add(new Entry(timestamp, value));
    }

    public String get(String key, int timestamp) {
        List<Entry> list = map.get(key);
        if (list == null || list.isEmpty()) {
            return "";
        }
        int left = 0;
        int right = list.size() - 1;
        String ans = "";
        while (left <= right) {
            int mid = left + (right - left) / 2;
            Entry e = list.get(mid);
            if (e.time <= timestamp) {
                ans = e.value;   // valid candidate; try a later timestamp
                left = mid + 1;
            } else {
                right = mid - 1; // too late; look earlier
            }
        }
        return ans;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Because timestamps arrive strictly increasing, `ArrayList` + Binary Search gives `O(1)` writes and `O(log n)` reads — faster and simpler than a balanced search tree when inserts are ordered!",
        alternatives: [
          "**Backward linear scan (`O(n)` per `get`):** Times out if someone calls `set` 100,000 times and then repeatedly calls `get(key, 1)`.",
          "**Nested `Map<String, TreeMap<Integer, String>>`:** Also works (even if `set` timestamps were *out of order*!), at the cost of `O(log n)` writes and extra tree node memory."
        ],
        honestNote:
          "**Ask the interviewer:** \"Are `set` timestamps always strictly increasing?\" If **yes**, `HashMap + ArrayList + Binary Search` wins on speed, memory, and simplicity. If **no** (out-of-order writes), note that you'd switch the list to a balanced map/tree (`O(log n)` set and get)."
      },
      dryRun: {
        setup: "Key `\"foo\"` has entries `[(1, \"a\"), (4, \"b\"), (10, \"c\")]`. Trace `get(\"foo\", 6)`.",
        columns: ["Step", "left", "right", "mid", "Entry", "e.time <= 6?", "ans"],
        rows: [
          ["1", "0", "2", "1", "`(4, \"b\")`", "Yes", "`\"b\"`, `left = 2`"],
          ["2", "2", "2", "2", "`(10, \"c\")`", "No", "`\"b\"`, `right = 1`"],
          ["Stop", "2", "1", "—", "—", "Exit loop", "Return `\"b\"`"]
        ],
        result: "Returns `\"b\"`, the value at the largest timestamp `<= 6`."
      },
      edgeCases: [
        "`get` on an unseen key → `list == null` → returns `\"\"`.",
        "`get` with a timestamp smaller than the very first `set` (e.g., `get(\"foo\", 0)`) → `ans` stays `\"\"`, returns `\"\"`.",
        "`get` with a timestamp larger than all stored timestamps → converges to the last entry and returns its value."
      ],
      commonMistake:
        "Stopping early when `e.time == timestamp` works only because timestamps are unique — more importantly, forgetting to return `\"\"` (returning `null` instead) fails when no earlier timestamp exists!"
    },

    /* ========================= QUESTION 145 ========================= */
    {
      number: 145,
      title: "Random Pick with Weight",
      difficulty: "Medium",
      statement:
        "You are given a 0-indexed array of positive integers `w` where `w[i]` describes the **weight** of the `i`-th index. Implement `pickIndex()` which randomly picks an index in `[0, w.length - 1]` and returns it. The probability of picking index `i` must be `w[i] / sum(w)`.",
      example: "Input:  w = [1, 3]\nOutput: index 0 with probability 25% (1/4), index 1 with probability 75% (3/4).",
      constraints: [
        "`1 <= w.length <= 10^4`",
        "`1 <= w[i] <= 10^5`",
        "`pickIndex` will be called at most `10^4` times."
      ],
      howToThink: [
        "**Combine Chapter 4 (Prefix Sum) + Chapter 5 (Binary Search)!** Picture a number line divided into segments whose lengths match `w`.",
        "**Example `w = [2, 5, 3]` (total = 10):** Build prefix sums `[2, 7, 10]`:\n- Numbers `{1, 2}` (2 slots = 20%) map to index `0`.\n- Numbers `{3, 4, 5, 6, 7}` (5 slots = 50%) map to index `1`.\n- Numbers `{8, 9, 10}` (3 slots = 30%) map to index `2`.",
        "**Pick a random target in `[1, total]`:** `int target = rand.nextInt(total) + 1;`. (Using `1..total` inclusive makes the boundary crystal clear!) Then run **lower-bound binary search** to find the **first index `i` where `prefix[i] >= target`**!"
      ],
      bruteForce: {
        approach:
          "Build the prefix sum array in `O(n)`. On each `pickIndex()`, pick `target` randomly in `[1, total]` and scan `prefix` linearly to find the first index where `prefix[i] >= target`.",
        time: "constructor: O(n), pickIndex: O(n)",
        space: "O(n)",
        code: `import java.util.Random;

class Solution {
    private final int[] prefix;
    private final int total;
    private final Random rand = new Random();

    public Solution(int[] w) {
        prefix = new int[w.length];
        int running = 0;
        for (int i = 0; i < w.length; i++) {
            running += w[i];
            prefix[i] = running;
        }
        total = running;
    }

    public int pickIndex() {
        int target = rand.nextInt(total) + 1;
        for (int i = 0; i < prefix.length; i++) {
            if (prefix[i] >= target) {
                return i;
            }
        }
        return prefix.length - 1;
    }
}`
      },
      optimal: {
        approach:
          "In the constructor, build the strictly increasing `prefix` sum array in `O(n)` (`w[i] >= 1` guarantees strictly increasing!). In `pickIndex()`, generate a uniform random integer `target` in `[1, total]` (`rand.nextInt(total) + 1`), then run **lower-bound binary search** on `prefix` to return the first index `i` with `prefix[i] >= target` in `O(log n)` time.",
        time: "constructor: O(n), pickIndex: O(log n)",
        space: "O(n)",
        code: `import java.util.Random;

class Solution {
    private final int[] prefix;
    private final int total;
    private final Random rand = new Random();

    public Solution(int[] w) {
        prefix = new int[w.length];
        int running = 0;
        for (int i = 0; i < w.length; i++) {
            running += w[i];
            prefix[i] = running;
        }
        total = running;
    }

    public int pickIndex() {
        int target = rand.nextInt(total) + 1; // uniform in [1, total]
        int left = 0;
        int right = prefix.length - 1;
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (prefix[mid] >= target) {
                right = mid;    // mid bucket covers target; check earlier
            } else {
                left = mid + 1; // target falls in a later bucket
            }
        }
        return left;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Prefix sums turn weights into non-overlapping sorted ranges, and binary search locates the matching bucket in `O(log n)` per call instead of scanning `prefix` in `O(n)` (or blowing up memory by duplicating index `i` `w[i]` times!).",
        alternatives: [
          "**Expanding an array with index `i` repeated `w[i]` times:** Needs up to `10^4 * 10^5 = 10^9` ints (~4 GB of RAM!) — completely impractical.",
          "**Prefix sum + linear scan (`O(n)` per pick):** Slow when `pickIndex()` is called `10^4`+ times on large weight arrays."
        ],
        honestNote:
          "**Double-check `total` overflow:** With `w.length <= 10^4` and `w[i] <= 10^5`, `total <= 10^9`, which comfortably fits inside a signed 32-bit `int` (`2.14 × 10^9`). If constraints were larger, use `long[] prefix`."
      },
      dryRun: {
        setup: "For `w = [2, 5, 3]`, `prefix = [2, 7, 10]`, `total = 10`. Trace `target = 6`.",
        columns: ["Step", "left", "right", "mid", "prefix[mid]", "prefix[mid] >= 6?", "Action"],
        rows: [
          ["1", "0", "2", "1", "7", "Yes (`7 >= 6`)", "`right = 1`"],
          ["2", "0", "1", "0", "2", "No (`2 < 6`)", "`left = 1`"],
          ["Stop", "1", "1", "—", "—", "—", "Return `1` (bucket `[3..7]`)"]
        ],
        result: "Returns index `1`."
      },
      edgeCases: [
        "Single element `w = [5]` → `prefix = [5]`, loop skips, always returns `0`.",
        "`target = 1` (minimum random draw) → hits bucket `0` because `prefix[0] >= 1`.",
        "`target = total` (maximum random draw) → lands cleanly in the last bucket `n - 1`."
      ],
      commonMistake:
        "Forgetting `+ 1` in `rand.nextInt(total) + 1` — with `0..total-1` and `prefix[mid] >= target`, bucket `0` gets **one extra slot** (`0..w[0]`, size `w[0] + 1`) while the last bucket loses one slot (`w[n-1] - 1`), skewing every probability!"
    },

    /* ========================= QUESTION 146 ========================= */
    {
      number: 146,
      title: "Find Minimum in Rotated Sorted Array II",
      difficulty: "Hard",
      statement:
        "Suppose a sorted ascending array is rotated between `1` and `n` times, and **may contain duplicates**. Return the **minimum element** of this array. You must decrease the overall operation steps as much as possible.",
      example: "Input:  nums = [2, 2, 2, 0, 1]\nOutput: 0\n\nExplanation: Despite repeated 2s, the minimum value is 0.",
      constraints: [
        "`n == nums.length`",
        "`1 <= n <= 5000`",
        "`-5000 <= nums[i] <= 5000`"
      ],
      howToThink: [
        "**Start directly from Q137 (`Find Minimum in Rotated Sorted Array`):** Compare `nums[mid]` with `nums[right]`.\n- If `nums[mid] > nums[right]`: minimum is strictly to the right → `left = mid + 1`.\n- If `nums[mid] < nums[right]`: minimum is at `mid` or to the left → `right = mid`.",
        "**Now isolate the ONE new case: `nums[mid] == nums[right]`!** Look at two examples with identical endpoints:\n- `[1, 0, 1, 1, 1]` (`mid = 2`): minimum `0` is to the **left**.\n- `[1, 1, 1, 0, 1]` (`mid = 2`): minimum `0` is to the **right**.\nWe cannot safely discard either half!",
        "**Make the safe shrinking move: `right--;`** Why can we safely drop `nums[right]` without ever losing the minimum? Because `nums[mid]` has the **exact same value** as `nums[right]`, and `mid < right` (since `while (left < right)`) — so a copy of that value is still preserved inside `[left, right - 1]`!"
      ],
      bruteForce: {
        approach:
          "Scan the entire array and track the smallest element.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int findMin(int[] nums) {
        int minVal = nums[0];
        for (int i = 1; i < nums.length; i++) {
            if (nums[i] < minVal) {
                minVal = nums[i];
            }
        }
        return minVal;
    }
}`
      },
      optimal: {
        approach:
          "Use Q137's boundary binary search over `[0, nums.length - 1]`. Compare `nums[mid]` with `nums[right]`: if greater, `left = mid + 1`; if smaller, `right = mid`; if equal, safely shrink the right boundary by 1 (`right--`) since `nums[mid]` retains an identical copy. Return `nums[left]`.",
        time: "O(log n) average, O(n) worst case",
        space: "O(1)",
        code: `class Solution {
    public int findMin(int[] nums) {
        int left = 0;
        int right = nums.length - 1;
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] > nums[right]) {
                left = mid + 1;
            } else if (nums[mid] < nums[right]) {
                right = mid;
            } else {
                // nums[mid] == nums[right]: cannot discard either half safely,
                // but dropping nums[right] keeps an equal copy at mid.
                right--;
            }
        }
        return nums[left];
    }
}`
      },
      whyThisPattern: {
        removes:
          "Whenever values are distinct around `mid` and `right`, we still discard half the array in `O(log n)`. Only when `nums[mid] == nums[right]` do we step `right` down by 1.",
        alternatives: [
          "**Always linear scan (`O(n)`):** Never takes advantage of the rotated sorted structure when duplicates are sparse.",
          "**Comparing with `nums[left]`:** Much trickier because doing `left++` when `nums[left] == nums[mid]` can behave weirdly on unrotated arrays like `[1, 1, 2, 3]` if you aren't careful (though `[1, 1, 2, 3]` actually keeps `1` at `mid` — `right--` with `nums[right]` is strictly cleaner and handles unrotated arrays effortlessly)."
        ],
        honestNote:
          "**Be honest about the worst case:** On an input like `[1, 1, 1, ..., 1, 0, 1]`, *no* algorithm can locate `0` without examining `O(n)` elements. State `O(log n)` average / `O(n)` worst case clearly!"
      },
      dryRun: {
        setup: "Trace on `nums = [2, 2, 2, 0, 1]` (`left = 0, right = 4`).",
        columns: ["Step", "left", "right", "mid", "nums[mid]", "nums[right]", "Action"],
        rows: [
          ["1", "0", "4", "2", "2", "1", "`2 > 1` → `left = 3`"],
          ["2", "3", "4", "3", "0", "1", "`0 < 1` → `right = 3`"],
          ["Stop", "3", "3", "—", "—", "—", "Return `nums[3] = 0`"]
        ],
        result: "Returns `0`."
      },
      edgeCases: [
        "All duplicates `[3, 3, 3, 3]` → `right--` down to `0`, returns `3`.",
        "Minimum hidden among duplicates on left `[1, 0, 1, 1, 1]` → `right--` peels trailing `1`s until `nums[mid] = 0 < 1` → returns `0`.",
        "Minimum hidden among duplicates on right `[1, 1, 1, 0, 1]` → `right--` peels the last `1`, exposing `nums[right] = 0`, then `nums[mid] = 1 > 0` → `left` jumps right to `0`!"
      ],
      commonMistake:
        "Doing `left++` and `right--` *together* when `nums[mid] == nums[right]` (without also checking `nums[left] == nums[mid]`) — on `[3, 1, 1]` you would drop `1` or on `[1, 3, 3]` you would drop the minimum `1` at `left = 0`!"
    },

    /* ========================= QUESTION 147 ========================= */
    {
      number: 147,
      title: "Split Array Largest Sum",
      difficulty: "Hard",
      statement:
        "Given an integer array `nums` and an integer `k`, split `nums` into **`k` non-empty contiguous subarrays**. Minimize the **largest sum** among those `k` subarrays, and return that minimized largest sum.",
      example: "Input:  nums = [7, 2, 5, 10, 8], k = 2\nOutput: 18\n\nExplanation: Best split is [7, 2, 5] (sum 14) and [10, 8] (sum 18). Largest sum = 18.",
      constraints: [
        "`1 <= nums.length <= 1000`",
        "`0 <= nums[i] <= 10^6`",
        "`1 <= k <= min(50, nums.length)`"
      ],
      howToThink: [
        "**Aha moment — you ALREADY solved this exact problem in Q141!** Think of `nums[i]` as package weights, `k` as `days`, and the largest subarray sum as the **ship capacity**!",
        "**Reframe as a yes/no question:** *\"Can we split `nums` into at most `k` contiguous subarrays so that NO subarray exceeds sum `limit`?\"*",
        "**Check monotonicity (works because `nums[i] >= 0`!):** If `limit` works, every larger limit also works! Notice even if `nums[i] == 0`, non-negative values keep the greedy pack monotonic.",
        "**Bounds:** `left = max(nums)` (every single element must fit into a subarray) and `right = sum(nums)` (one subarray holding everything). Note `sum` can reach `1000 * 10^6 = 10^9`, which fits in `int`, and using `long` for `right` / `mid` makes it overflow-proof even for larger constraints!"
      ],
      bruteForce: {
        approach:
          "Test every candidate maximum sum `limit` from `max(nums)` up to `sum(nums)` one by one, returning the first `limit` where greedily splitting `nums` produces `<= k` subarrays.",
        time: "O(n * sum(nums))",
        space: "O(1)",
        code: `class Solution {
    public int splitArray(int[] nums, int k) {
        long minLim = 0, maxLim = 0;
        for (int num : nums) {
            minLim = Math.max(minLim, num);
            maxLim += num;
        }
        for (long limit = minLim; limit <= maxLim; limit++) {
            if (canSplit(nums, k, limit)) {
                return (int) limit;
            }
        }
        return (int) maxLim;
    }

    private boolean canSplit(int[] nums, int k, long limit) {
        int pieces = 1;
        long sum = 0;
        for (int num : nums) {
            if (sum + num > limit) {
                pieces++;
                sum = num;
                if (pieces > k) return false;
            } else {
                sum += num;
            }
        }
        return true;
    }
}`
      },
      optimal: {
        approach:
          "Set `left = max(nums)` and `right = sum(nums)` (using `long` for overflow safety). Binary search for the smallest `mid` where `canSplit(nums, k, mid)` returns `true` (meaning greedily packing elements into subarrays of sum `<= mid` uses at most `k` pieces). Keep `mid` via `right = mid` when feasible, or raise `left = mid + 1` when more than `k` pieces are needed.",
        time: "O(n log(sum(nums)))",
        space: "O(1)",
        code: `class Solution {
    public int splitArray(int[] nums, int k) {
        long left = 0;
        long right = 0;
        for (int num : nums) {
            left = Math.max(left, num);
            right += num;
        }
        while (left < right) {
            long mid = left + (right - left) / 2;
            if (canSplit(nums, k, mid)) {
                right = mid;    // feasible; try smaller max subarray sum
            } else {
                left = mid + 1; // too tight; need a larger limit
            }
        }
        return (int) left;
    }

    private boolean canSplit(int[] nums, int k, long limit) {
        int pieces = 1;
        long currentSum = 0;
        for (int num : nums) {
            if (currentSum + num > limit) {
                pieces++;
                currentSum = num;
                if (pieces > k) return false;
            } else {
                currentSum += num;
            }
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Binary search on the answer eliminates checking up to `10^9` candidate sums linearly (and also eliminates needing `O(n² * k)` dynamic programming!), solving the problem in ~30 greedy linear passes.",
        alternatives: [
          "**Trying sums `max..sum` linearly (`O(n * sum)`):** Immediately times out when `nums[i]` reaches `10^6`.",
          "**If negative numbers were allowed:** Greedy binary search on answer **would break** because adding a negative number can shrink a subarray sum later. That constraint `nums[i] >= 0` is what unlocks Binary Search!"
        ],
        honestNote:
          "It also surprises interviewers in a good way when you point out that if `canSplit` uses strictly fewer than `k` pieces, we can *always* split any multi-element piece further (since `k <= nums.length`) without increasing the largest sum — so `pieces <= k` guarantees an exact `k`-way split exists too!"
      },
      dryRun: {
        setup: "Trace on `nums = [7, 2, 5, 10, 8]`, `k = 2` → `left = 10, right = 32`.",
        columns: ["Step", "left", "right", "mid", "Greedy split", "Pieces", "Action"],
        rows: [
          ["1", "10", "32", "21", "`[7,2,5] [10,8]`", "2", "`2 <= 2` → `right = 21`"],
          ["2", "10", "21", "15", "`[7,2,5] [10] [8]`", "3", "`3 > 2` → `left = 16`"],
          ["3", "16", "21", "18", "`[7,2,5] [10,8]`", "2", "`2 <= 2` → `right = 18`"],
          ["4", "16", "18", "17", "`[7,2,5] [10] [8]`", "3", "`3 > 2` → `left = 18`"],
          ["Stop", "18", "18", "—", "—", "—", "Return `18`"]
        ],
        result: "Returns `18`."
      },
      edgeCases: [
        "Contains zeros: `nums = [0, 0, 0], k = 2` → `left = 0, right = 0` → returns `0` cleanly.",
        "`k == 1` → must keep whole array together → returns `sum(nums)`.",
        "`k == nums.length` → every element in its own subarray → returns `max(nums)`."
      ],
      commonMistake:
        "Starting `pieces = 0` instead of `pieces = 1` — the very first subarray counts as piece #1, so starting at `0` allows `k + 1` subarrays and returns an answer that is too small!"
    },

    /* ========================= QUESTION 148 ========================= */
    {
      number: 148,
      title: "Median of Two Sorted Arrays",
      difficulty: "Hard",
      statement:
        "Given two sorted arrays `nums1` and `nums2` of sizes `m` and `n` respectively, return the **median** of the two sorted arrays. The overall runtime complexity must be `O(log(m + n))`.",
      example: "Input:  nums1 = [1, 3], nums2 = [2]\nOutput: 2.0\n\nExplanation: Merged array is [1, 2, 3], so the median is 2.0.",
      constraints: [
        "`nums1.length == m`, `nums2.length == n`",
        "`0 <= m, n <= 1000`",
        "`1 <= m + n <= 2000`",
        "`-10^6 <= nums1[i], nums2[i] <= 10^6`"
      ],
      howToThink: [
        "**Stop thinking about merging — think about *partitioning*!** Finding the median means cutting the combined `m + n` elements into a **left half** and a **right half** of equal size (with the left half having 1 extra element when `m + n` is odd): `leftSize = (m + n + 1) / 2`.",
        "**Binary search the cut ONLY on the shorter array!** Make sure `nums1` is the shorter array (`if (nums1.length > nums2.length) swap`). Pick `cut1` elements from `nums1` (`cut1` in `[0, m]`). Then `cut2 = leftSize - cut1` elements *automatically* come from `nums2`!",
        "**Define the four border values around the cut (using `-∞` and `+∞` sentinels for empty sides):**\n- `left1 = (cut1 == 0) ? Integer.MIN_VALUE : nums1[cut1 - 1]`\n- `right1 = (cut1 == m) ? Integer.MAX_VALUE : nums1[cut1]`\n- `left2 = (cut2 == 0) ? Integer.MIN_VALUE : nums2[cut2 - 1]`\n- `right2 = (cut2 == n) ? Integer.MAX_VALUE : nums2[cut2]`",
        "**Check if the cut is valid:** Since both arrays are already sorted, `left1 <= right1` and `left2 <= right2` automatically hold! We only need the **cross-checks**: `left1 <= right2 && left2 <= right1`!\n- If valid: odd total → `Math.max(left1, left2)`; even total → `(Math.max(left1, left2) + Math.min(right1, right2)) / 2.0`.\n- If `left1 > right2`: we took too many elements from `nums1` → move cut left (`right = cut1 - 1`).\n- Otherwise (`left2 > right1`): we took too few from `nums1` → move cut right (`left = cut1 + 1`)."
      ],
      bruteForce: {
        approach:
          "Use the two-pointer merge step (just like merging two sorted arrays) to step through the first `(m + n) / 2 + 1` elements, tracking the last two values seen (`prev` and `curr`). Return `curr` if `m + n` is odd, or `(prev + curr) / 2.0` if even.",
        time: "O(m + n)",
        space: "O(1)",
        code: `class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {
        int m = nums1.length, n = nums2.length;
        int total = m + n;
        int i = 0, j = 0;
        int prev = 0, curr = 0;
        for (int step = 0; step <= total / 2; step++) {
            prev = curr;
            if (i < m && (j >= n || nums1[i] <= nums2[j])) {
                curr = nums1[i++];
            } else {
                curr = nums2[j++];
            }
        }
        return (total % 2 == 1) ? curr : (prev + curr) / 2.0;
    }
}`
      },
      optimal: {
        approach:
          "Always binary search on the **shorter array** (`nums1` with length `m <= n`) so `cut2 = (m + n + 1) / 2 - cut1` is guaranteed to stay inside `[0, n]`. Binary search `cut1` over `[0, m]`, compute the four border values using `Integer.MIN_VALUE` / `Integer.MAX_VALUE` sentinels, and adjust `cut1` until `left1 <= right2 && left2 <= right1`. Return the median directly from `max(left1, left2)` and `min(right1, right2)`.",
        time: "O(log(min(m, n)))",
        space: "O(1)",
        code: `class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {
        if (nums1.length > nums2.length) {
            return findMedianSortedArrays(nums2, nums1);
        }
        int m = nums1.length;
        int n = nums2.length;
        int leftSize = (m + n + 1) / 2;
        int left = 0;
        int right = m;

        while (left <= right) {
            int cut1 = left + (right - left) / 2;
            int cut2 = leftSize - cut1;

            int left1 = (cut1 == 0) ? Integer.MIN_VALUE : nums1[cut1 - 1];
            int right1 = (cut1 == m) ? Integer.MAX_VALUE : nums1[cut1];
            int left2 = (cut2 == 0) ? Integer.MIN_VALUE : nums2[cut2 - 1];
            int right2 = (cut2 == n) ? Integer.MAX_VALUE : nums2[cut2];

            if (left1 <= right2 && left2 <= right1) {
                if ((m + n) % 2 == 1) {
                    return Math.max(left1, left2);
                }
                return ((long) Math.max(left1, left2) + Math.min(right1, right2)) / 2.0;
            } else if (left1 > right2) {
                right = cut1 - 1; // cut1 is too far right
            } else {
                left = cut1 + 1;  // cut1 is too far left
            }
        }
        throw new IllegalArgumentException("Input arrays are not sorted.");
    }
}`
      },
      whyThisPattern: {
        removes:
          "Binary searching the **partition boundary** on the shorter array finds the exact split in `O(log(min(m, n)))` — strictly better than the required `O(log(m + n))` and without merging a single element!",
        alternatives: [
          "**Two-pointer merge (`O(m + n)` time, `O(1)` space):** Great to write first during an interview to prove correctness on edge cases, before optimizing with partition binary search.",
          "**Concatenate and sort (`O((m + n) log(m + n))`):** Ignores that both inputs are already sorted."
        ],
        honestNote:
          "**Always swap so `m <= n`!** If you binary search the longer array, `cut2 = leftSize - cut1` can become negative or exceed `n`, crashing with `ArrayIndexOutOfBoundsException`. Searching the shorter array guarantees `0 <= cut2 <= n` on every single iteration! Also note the `(long)` cast before adding `Math.max(...) + Math.min(...)` so extreme `int` values cannot overflow."
      },
      dryRun: {
        setup: "Trace on `nums1 = [1, 3]` (`m = 2`), `nums2 = [2, 4]` (`n = 2`) → `leftSize = 2`, `left = 0, right = 2`.",
        columns: ["Step", "cut1", "cut2", "left1 | right1", "left2 | right2", "Valid?", "Action"],
        rows: [
          ["1", "1", "1", "`1 | 3`", "`2 | 4`", "`1 <= 4` && `2 <= 3` ✓", "Even: `(max(1,2) + min(3,4)) / 2.0 = 2.5`"]
        ],
        result: "Returns `2.5` in 1 iteration!"
      },
      edgeCases: [
        "One array is empty: `nums1 = [], nums2 = [1, 2, 3]` → `cut1 = 0, cut2 = 2`, `left1 = -∞, right1 = +∞` → returns `2.0` cleanly.",
        "No overlap between arrays: `nums1 = [1, 2], nums2 = [3, 4]` → `cut1 = 2, cut2 = 0` → `left1 = 2, right1 = +∞, left2 = -∞, right2 = 3` → returns `2.5`.",
        "Even total with duplicate median values: `nums1 = [1, 2], nums2 = [2, 3]` → returns `2.0`."
      ],
      commonMistake:
        "Forgetting to ensure `nums1.length <= nums2.length`, or dividing by `2` instead of `2.0` (`(2 + 3) / 2` gives `2` in Java integer division instead of `2.5`!)."
    }
  ]
};
