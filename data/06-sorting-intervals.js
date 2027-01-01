/* ==========================================================================
   Chapter 6: Sorting and Intervals (Questions 149–168)
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[6] = {
  intro: {
    whatItIs: [
      "Sorting puts messy, out-of-order data into a predictable order in `O(n log n)` time so relationships that used to hide across the whole array suddenly sit right next to each other. As a preprocessing step, sorting turns tricky global comparisons into simple **adjacent checks**, **greedy picks**, or **two-pointer sweeps**.",
      "Under the hood, interview sorting boils down to two core divide-and-conquer ideas — **Merge Sort** (always `O(n log n)`, stable, `O(n)` extra space, great for counting pairs) and **Quick Sort** (average `O(n log n)`, in-place, `O(n²)` worst case without good pivots) — plus **Counting/Bucket Sort** when values live in a small range or you can group values into smart mathematical buckets for `O(n)` time.",
      "**Intervals** are simply pairs `[start, end]` on a number line. Almost every interval problem becomes straightforward the moment you sort the intervals by **start time** (for merging, covering, and missing gaps) or by **end time** (for greedy scheduling and minimum removals)."
    ],
    clues: [
      "The question mentions **intervals**, **ranges**, **meetings**, **schedules**, **overlapping**, **merging**, or **arrows hitting balloons**.",
      "You need the **closest pair**, **missing gaps**, **consecutive values**, or **largest/smallest combination** where relative order is not fixed.",
      "Ordering items by a **custom rule** (bit count, custom alphabet, string concatenation) defines the answer.",
      "Values are restricted to a **small integer range** (like `0..100` or `'a'..'z'`), hinting at Counting Sort in `O(n + k)` time instead of `O(n log n)`.",
      "A brute-force solution checks every pair `(i, j)` in `O(n²)`, and sorting lets you compare only neighbors or sweep left-to-right once."
    ],
    templateSummary:
      "Most Sorting & Intervals solutions follow two workhorse blueprints: sort with an overflow-safe custom comparator, then sweep once merging or greedily choosing intervals.",
    javaTemplate: `import java.util.*;

class SortingAndIntervalsTemplate {
    // Pattern A: Custom comparator sort (always use Integer.compare to avoid overflow)
    public void sortByStartThenEnd(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> {
            if (a[0] != b[0]) return Integer.compare(a[0], b[0]);
            return Integer.compare(a[1], b[1]);
        });
    }

    // Pattern B: Merge overlapping intervals (sort by start time first)
    public int[][] mergeIntervals(int[][] intervals) {
        if (intervals.length <= 1) return intervals;
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));

        List<int[]> merged = new ArrayList<>();
        int[] current = intervals[0];
        merged.add(current);

        for (int i = 1; i < intervals.length; i++) {
            int[] next = intervals[i];
            if (next[0] <= current[1]) {
                // Overlap: extend the end of the active interval
                current[1] = Math.max(current[1], next[1]);
            } else {
                // Disjoint: start a new active interval
                current = next;
                merged.add(current);
            }
        }
        return merged.toArray(new int[merged.size()][]);
    }
}`,
    templateNotes: [
      "Never write `(a, b) -> a[0] - b[0]` in Java comparators — subtracting extreme negative and positive `int` values overflows. Always use `Integer.compare(a[0], b[0])`.",
      "**Sort by start** when merging, inserting, or finding gaps. **Sort by end** when greedily keeping the most non-overlapping intervals (or firing the fewest arrows).",
      "Always clarify whether **touching endpoints** like `[1, 3]` and `[3, 5]` count as overlapping (`<=` vs `<`). That single character changes the answer on half of all interval problems."
    ]
  },

  questions: [
    /* ========================= QUESTION 149 ========================= */
    {
      number: 149,
      title: "Meeting Rooms",
      difficulty: "Easy",
      statement:
        "Given an array of meeting time intervals `intervals` where `intervals[i] = [start, end]`, determine if a person could attend **all** meetings (i.e., no two meetings overlap).",
      example:
        "Input:  intervals = [[0, 30], [5, 10], [15, 20]]\nOutput: false\n\nExplanation: The meeting [0, 30] overlaps with [5, 10] and [15, 20].",
      constraints: [
        "`0 <= intervals.length <= 10^4`",
        "`intervals[i].length == 2`",
        "`0 <= start < end <= 10^6`"
      ],
      howToThink: [
        "**Clarify touching endpoints right away:** If one meeting ends at `10` and the next starts at `10` (`[0, 10]` and `[10, 20]`), can you attend both? Usually **yes** — back-to-back meetings do not overlap.",
        "**Spot the wasted work in brute force:** Checking every pair of meetings asks whether any two overlap, which takes `O(n²)` time.",
        "**Notice what sorting unlocks:** If meetings are ordered chronologically by `start`, any overlap *must* happen between two adjacent meetings — the next meeting starts before the current one ends.",
        "**Reach the idea:** Sort by `start` ascending, then loop `i` from `1` to `n - 1`. If `intervals[i][0] < intervals[i - 1][1]`, return `false`."
      ],
      bruteForce: {
        approach:
          "Compare every pair of meetings `(i, j)` with `i < j`. Two meetings overlap if each one starts strictly before the other ends: `start1 < end2 && start2 < end1`.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public boolean canAttendMeetings(int[][] intervals) {
        for (int i = 0; i < intervals.length; i++) {
            for (int j = i + 1; j < intervals.length; j++) {
                boolean overlap = intervals[i][0] < intervals[j][1]
                               && intervals[j][0] < intervals[i][1];
                if (overlap) {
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
          "Sort `intervals` by start time. Once sorted, walk through adjacent pairs once: if any meeting starts strictly before the previous meeting ends (`intervals[i][0] < intervals[i - 1][1]`), return `false`. Otherwise return `true`.",
        time: "O(n log n)",
        space: "O(log n) to O(n) for sort stack/buffer",
        code: `import java.util.Arrays;

class Solution {
    public boolean canAttendMeetings(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));

        for (int i = 1; i < intervals.length; i++) {
            if (intervals[i][0] < intervals[i - 1][1]) {
                return false;
            }
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting eliminates the need to compare distant pairs: if meeting `k` overlaps meeting `i` (`i < k`), then either meeting `i` already ends after meeting `i + 1` starts (conflict caught earlier), or meeting `k` starts even before meeting `i + 1` starts (impossible in sorted order).",
        alternatives: [
          "**Brute force pairs (`O(n²)`):** Up to 50 million comparisons when `n = 10^4`, which is far too slow.",
          "**Boolean timeline array (`new boolean[10^6]`):** Technically `O(total duration)`, which fails if timestamps are huge (like `10^9`) or real numbers."
        ],
        honestNote:
          "If the interviewer asks you **not** to mutate the input array, copy `intervals` into a new array before sorting (still `O(n log n)` time, `O(n)` space)."
      },
      dryRun: {
        setup: "Trace on `[[15, 20], [0, 30], [5, 10]]`.",
        columns: ["Step", "Sorted / Pair", "Check `curr.start < prev.end`", "Result"],
        rows: [
          ["Sort", "`[[0, 30], [5, 10], [15, 20]]`", "Sorted by start time", "Ready"],
          ["1", "`prev=[0, 30]`, `curr=[5, 10]`", "`5 < 30` → `true`", "Conflict! Return `false`."]
        ],
        result: "Returns `false` on the very first adjacent comparison."
      },
      edgeCases: [
        "Empty array `[]` or single meeting `[[5, 10]]` → loop does not run; returns `true`.",
        "Back-to-back meetings `[[0, 10], [10, 20]]` → `10 < 10` is `false`; returns `true`.",
        "Identical meetings `[[5, 10], [5, 10]]` → `5 < 10` is `true`; returns `false`."
      ],
      commonMistake:
        "Using `<=` instead of `<` in `intervals[i][0] < intervals[i - 1][1]`, which wrongly rejects back-to-back meetings like `[0, 10]` and `[10, 20]`."
    },

    /* ========================= QUESTION 150 ========================= */
    {
      number: 150,
      title: "Summary Ranges",
      difficulty: "Easy",
      statement:
        "You are given a **sorted unique** integer array `nums`. Return the **smallest sorted** list of ranges that cover all the numbers in the array exactly. Each range `[a, b]` should be formatted as `\"a->b\"` if `a != b`, or `\"a\"` if `a == b`.",
      example:
        "Input:  nums = [0, 1, 2, 4, 5, 7]\nOutput: [\"0->2\", \"4->5\", \"7\"]\n\nExplanation: 0,1,2 form \"0->2\", 4,5 form \"4->5\", and 7 stands alone as \"7\".",
      constraints: [
        "`0 <= nums.length <= 20`",
        "`-2^31 <= nums[i] <= 2^31 - 1`",
        "All values of `nums` are **unique** and sorted in ascending order."
      ],
      howToThink: [
        "**Take advantage of the input guarantee:** `nums` is already sorted and strictly increasing — you do *not* need to sort it.",
        "**Think in terms of streaks:** Start a range at `start = nums[i]`. Keep advancing `i` as long as the next number is *exactly* `nums[i] + 1`.",
        "**Watch for integer overflow:** When `nums[i]` is `Integer.MAX_VALUE`, writing `nums[i + 1] - nums[i] == 1` can overflow signed 32-bit `int`! Writing `nums[i] + 1 == nums[i + 1]` is actually fine here only because if `nums[i] == Integer.MAX_VALUE`, there can be no larger `nums[i + 1]` in the sorted unique array — still, using `long` or checking `nums[i] + 1 == nums[i + 1]` (or `(long) nums[i + 1] - nums[i] == 1`) avoids any surprise.",
        "**Format cleanly when the streak ends:** If `start == nums[i]`, add `\"start\"`; otherwise add `\"start->end\"`."
      ],
      bruteForce: {
        approach:
          "Build a `List<List<Integer>>` of groups by checking each number against the previous group's last element, then do a second pass to format each group into a string range.",
        time: "O(n)",
        space: "O(n) extra for intermediate groups",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<String> summaryRanges(int[] nums) {
        List<List<Integer>> groups = new ArrayList<>();
        for (int num : nums) {
            if (groups.isEmpty()) {
                List<Integer> g = new ArrayList<>();
                g.add(num);
                groups.add(g);
            } else {
                List<Integer> last = groups.get(groups.size() - 1);
                if ((long) num - last.get(last.size() - 1) == 1) {
                    last.add(num);
                } else {
                    List<Integer> g = new ArrayList<>();
                    g.add(num);
                    groups.add(g);
                }
            }
        }

        List<String> result = new ArrayList<>();
        for (List<Integer> g : groups) {
            int first = g.get(0);
            int last = g.get(g.size() - 1);
            if (first == last) {
                result.add(String.valueOf(first));
            } else {
                result.add(first + "->" + last);
            }
        }
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Use a single pass with two pointers conceptually (`start` holds the beginning of the current range, `i` walks to its end). Advance `i` while the next element continues the consecutive run, then emit the formatted string directly into the output list.",
        time: "O(n)",
        space: "O(1) extra (excluding output list)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<String> summaryRanges(int[] nums) {
        List<String> result = new ArrayList<>();
        int n = nums.length;
        int i = 0;

        while (i < n) {
            int start = nums[i];
            while (i + 1 < n && (long) nums[i + 1] - nums[i] == 1) {
                i++;
            }
            int end = nums[i];
            if (start == end) {
                result.add(String.valueOf(start));
            } else {
                result.add(start + "->" + end);
            }
            i++;
        }
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Tracking only `start` and `end` skips storing every intermediate number of each run, shrinking auxiliary space from `O(n)` to `O(1)` and doing everything in one clean sweep.",
        alternatives: [
          "**Checking every number in `[min..max]`:** Completely breaks down because values range from `-2^31` to `2^31 - 1`.",
          "**Sorting first:** Unnecessary because the problem guarantees `nums` is already sorted and unique."
        ],
        honestNote:
          "If you ever use a `for` loop (`for (int i = 0; i < n; i++)`) with an inner `while` that increments `i`, be careful: the `for` header increments `i` one extra time after the `while` ends, which works cleanly here because `i` stops at `end`, so `i++` moves to the start of the next range."
      },
      dryRun: {
        setup: "Trace on `nums = [0, 1, 2, 4, 5, 7]`.",
        columns: ["Outer iter", "start", "Inner while stops at `i`", "end", "Added"],
        rows: [
          ["1", "0", "`i = 2` (since `4 - 2 != 1`)", "2", "`\"0->2\"`"],
          ["2", "4", "`i = 4` (since `7 - 5 != 1`)", "5", "`\"4->5\"`"],
          ["3", "7", "`i = 5` (end of array)", "7", "`\"7\"`"]
        ],
        result: "Returns `[\"0->2\", \"4->5\", \"7\"]`."
      },
      edgeCases: [
        "Empty array `[]` → returns `[]`.",
        "Single element `[-5]` → returns `[\"-5\"]`.",
        "Extreme 32-bit values `[-2147483648, -2147483647, 2147483647]` → casting to `long` before subtracting prevents overflow and returns `[\"-2147483648->-2147483647\", \"2147483647\"]`."
      ],
      commonMistake:
        "Forgetting to flush the last range when using a `prev`-comparison loop, or triggering signed 32-bit overflow with `nums[i + 1] - nums[i] == 1` on `[-2^31, 2^31 - 1]`."
    },

    /* ========================= QUESTION 151 ========================= */
    {
      number: 151,
      title: "Missing Ranges",
      difficulty: "Easy",
      statement:
        "You are given an inclusive range `[lower, upper]` and a sorted unique integer array `nums`, where all elements lie inside `[lower, upper]`. A number `x` is considered **missing** if `x` is in `[lower, upper]` and not in `nums`. Return the **shortest sorted list of ranges** that exactly covers all missing numbers.",
      example:
        "Input:  nums = [0, 1, 3, 50, 75], lower = 0, upper = 99\nOutput: [[2, 2], [4, 49], [51, 74], [76, 99]]\n\nExplanation: Notice the missing gap after the last element 75 up to upper 99.",
      constraints: [
        "`-10^9 <= lower <= upper <= 10^9`",
        "`0 <= nums.length <= 100`",
        "`lower <= nums[i] <= upper`",
        "All values of `nums` are **unique** and sorted in ascending order."
      ],
      howToThink: [
        "**Think about the three places gaps can hide:** (1) before `nums[0]` (between `lower` and `nums[0] - 1`), (2) between adjacent elements `nums[i]` and `nums[i + 1]`, and (3) after `nums[n - 1]` (between `nums[n - 1] + 1` and `upper`).",
        "**Handle the empty array cleanly:** If `nums.length == 0`, the entire `[lower, upper]` is missing!",
        "**Notice a unifying trick:** Keep a pointer `next = lower` representing the *next expected number*. For each `num` in `nums`, if `num > next`, then `[next, num - 1]` is missing. Then advance `next = num + 1`. After the loop, if `next <= upper`, `[next, upper]` is missing.",
        "**Double-check overflow:** Since values go up to `10^9` here, `int` is safe — and in older versions of the problem where values reached `2^31 - 1`, using `long` for `next` guarantees safety."
      ],
      bruteForce: {
        approach:
          "Put all elements of `nums` in a `HashSet`, walk every integer `x` from `lower` to `upper`, and group consecutive integers not in the set into ranges.",
        time: "O(upper - lower + n)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

class Solution {
    public List<List<Integer>> findMissingRanges(int[] nums, int lower, int upper) {
        Set<Integer> present = new HashSet<>();
        for (int num : nums) present.add(num);

        List<List<Integer>> result = new ArrayList<>();
        int start = -1;
        boolean inGap = false;

        for (int x = lower; x <= upper; x++) {
            if (!present.contains(x)) {
                if (!inGap) {
                    start = x;
                    inGap = true;
                }
            } else if (inGap) {
                result.add(Arrays.asList(start, x - 1));
                inGap = false;
            }
        }
        if (inGap) {
            result.add(Arrays.asList(start, upper));
        }
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Track `long next = lower` (the smallest number we still haven't accounted for). For each `num` in `nums`: if `num > next`, record `[next, num - 1]`; then set `next = (long) num + 1`. After the loop finishes, if `next <= upper`, record `[next, upper]`.",
        time: "O(n)",
        space: "O(1) extra (excluding output list)",
        code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    public List<List<Integer>> findMissingRanges(int[] nums, int lower, int upper) {
        List<List<Integer>> result = new ArrayList<>();
        long next = lower;

        for (int num : nums) {
            if (num > next) {
                result.add(Arrays.asList((int) next, num - 1));
            }
            next = (long) num + 1;
        }

        if (next <= upper) {
            result.add(Arrays.asList((int) next, upper));
        }
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Jumping directly between consecutive values of `nums` avoids iterating across up to `2 * 10^9` integers in `[lower, upper]`, dropping runtime from `O(range)` to `O(n)`.",
        alternatives: [
          "**Scanning `lower..upper`:** Immediately times out whenever the range is wide (like `-10^9` to `10^9`).",
          "**Three separate `if` blocks (before, middle, after):** Also `O(n)` and completely valid, though the `next` variable handles all three cases uniformly without duplicating empty-array logic."
        ],
        honestNote:
          "Older interview sheets expect `List<String>` formatted like `\"2\"` and `\"4->49\"` instead of `List<List<Integer>>`. Just swap `Arrays.asList(a, b)` for a tiny helper `a == b ? a + \"\" : a + \"->\" + b` if asked."
      },
      dryRun: {
        setup: "Trace on `nums = [0, 1, 3, 50, 75]`, `lower = 0`, `upper = 99`.",
        columns: ["Step", "num", "next (before)", "`num > next`?", "Range added", "next (after)"],
        rows: [
          ["1", "0", "0", "No", "—", "1"],
          ["2", "1", "1", "No", "—", "2"],
          ["3", "3", "2", "Yes", "`[2, 2]`", "4"],
          ["4", "50", "4", "Yes", "`[4, 49]`", "51"],
          ["5", "75", "51", "Yes", "`[51, 74]`", "76"],
          ["End", "—", "76", "`76 <= 99` → Yes", "`[76, 99]`", "—"]
        ],
        result: "Returns `[[2, 2], [4, 49], [51, 74], [76, 99]]`."
      },
      edgeCases: [
        "Empty `nums = []`, `lower = 1, upper = 1` → loop skips, `1 <= 1` adds `[[1, 1]]`.",
        "No missing numbers: `nums = [1, 2, 3]`, `lower = 1, upper = 3` → `next` ends at `4 > 3`, returns `[]`.",
        "Boundary at `Integer.MAX_VALUE`: using `long next` prevents `num + 1` from wrapping around to `Integer.MIN_VALUE` and falsely passing `next <= upper`."
      ],
      commonMistake:
        "Forgetting to check the trailing gap after the last element (between `nums[n - 1] + 1` and `upper`), or forgetting the empty-array case when coding separate before/middle/after branches."
    },

    /* ========================= QUESTION 152 ========================= */
    {
      number: 152,
      title: "Can Make Arithmetic Progression From Sequence",
      difficulty: "Easy",
      statement:
        "A sequence of numbers is called an **arithmetic progression** if the difference between any two consecutive elements is the same. Given an array of numbers `arr`, return `true` if the array can be **rearranged** to form an arithmetic progression; otherwise return `false`.",
      example:
        "Input:  arr = [3, 5, 1]\nOutput: true\n\nExplanation: Reordering to [1, 3, 5] gives a constant difference of 2.",
      constraints: [
        "`2 <= arr.length <= 1000`",
        "`-10^6 <= arr[i] <= 10^6`"
      ],
      howToThink: [
        "**Think about what order works:** If numbers can form an arithmetic progression, their *sorted* order (ascending or descending) must be that exact progression — there is no other way to keep step size constant.",
        "**Quick win via sorting:** Sort `arr`, compute `diff = arr[1] - arr[0]`, and verify every later adjacent pair has the exact same difference `arr[i] - arr[i - 1] == diff`.",
        "**Bonus `O(n)` insight (great to share after the clean sort):** We know the exact `min`, `max`, and count `n`. If `(max - min) % (n - 1) != 0`, impossible! Otherwise `step = (max - min) / (n - 1)`. If `step == 0`, every number must equal `min`. Otherwise, every element must satisfy `(x - min) % step == 0` with no duplicate values (checked via a `HashSet`)."
      ],
      bruteForce: {
        approach:
          "Sort `arr` and compare every consecutive difference `arr[i] - arr[i - 1]` against `arr[1] - arr[0]`. This is already super clean and the standard accepted interview solution.",
        time: "O(n log n)",
        space: "O(log n) to O(n) for sort",
        code: `import java.util.Arrays;

class Solution {
    public boolean canMakeArithmeticProgression(int[] arr) {
        Arrays.sort(arr);
        int diff = arr[1] - arr[0];

        for (int i = 2; i < arr.length; i++) {
            if (arr[i] - arr[i - 1] != diff) {
                return false;
            }
        }
        return true;
    }
}`
      },
      optimal: {
        approach:
          "Find `min` and `max` in one pass. Compute `step = (max - min) / (n - 1)`. If `(max - min)` is not divisible by `n - 1`, return `false`. If `step == 0`, return `true` (all elements are equal). Otherwise, use a `HashSet` to confirm every element fits cleanly on the grid `min + k * step` with no duplicates.",
        time: "O(n) average",
        space: "O(n)",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public boolean canMakeArithmeticProgression(int[] arr) {
        int n = arr.length;
        int min = arr[0];
        int max = arr[0];
        for (int num : arr) {
            min = Math.min(min, num);
            max = Math.max(max, num);
        }

        if ((max - min) % (n - 1) != 0) {
            return false;
        }
        int step = (max - min) / (n - 1);
        if (step == 0) {
            return true;
        }

        Set<Integer> seen = new HashSet<>();
        for (int num : arr) {
            if ((num - min) % step != 0 || !seen.add(num)) {
                return false;
            }
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The sorting approach replaces trying permutations (`O(n!)`) with a single canonical order. The math + `HashSet` approach goes one step further and removes the `O(n log n)` sort entirely because `min`, `max`, and `n` uniquely determine the exact required values.",
        alternatives: [
          "**Trying all rearrangements:** `O(n!)`, completely unusable beyond `n = 10`.",
          "**Sorting (`O(n log n)`):** Simpler, zero extra memory for a `HashSet`, and fast enough even if `n` were `10^5`. Mention both in an interview!"
        ],
        honestNote:
          "If an array contains duplicate values *and* `step != 0` (like `[1, 2, 2, 4]`), checking `(num - min) % step == 0` alone is a trap because `2 - 1` is divisible by `1`! That is why `!seen.add(num)` is essential."
      },
      dryRun: {
        setup: "Trace sorting approach on `arr = [3, 5, 1]`, and `O(n)` check on `[1, 2, 4]`.",
        columns: ["Case", "Key values", "Check", "Result"],
        rows: [
          ["`[3, 5, 1]` (Sort)", "Sorted `[1, 3, 5]`, `diff = 2`", "`5 - 3 == 2` → ok", "`true`"],
          ["`[1, 2, 4]` (O(n))", "`min=1, max=4, n=3`", "`(4 - 1) % 2 = 1 != 0`", "`false`"]
        ],
        result: "Returns `true` for `[3, 5, 1]` and `false` for `[1, 2, 4]`."
      },
      edgeCases: [
        "All elements equal `[5, 5, 5]` → `step = 0` → returns `true` (avoid dividing by zero in `% step`!).",
        "Two elements `[100, -50]` → always forms an arithmetic progression → returns `true`.",
        "Duplicates with matching range `[1, 2, 2, 4]` → `(4 - 1) % 3 == 0`, `step = 1`, caught by `!seen.add(2)` → returns `false`."
      ],
      commonMistake:
        "Dividing by `step` (`% step`) when all elements are equal (`step == 0`), causing an `ArithmeticException: / by zero`."
    },

    /* ========================= QUESTION 153 ========================= */
    {
      number: 153,
      title: "Height Checker",
      difficulty: "Easy",
      statement:
        "A school wants students to stand in a single file line in **non-decreasing** order of height. You are given an integer array `heights` representing the current order. Return the number of indices where `heights[i]` does **not** match the expected sorted order.",
      example:
        "Input:  heights = [1, 1, 4, 2, 1, 3]\nOutput: 3\n\nExplanation:\nCurrent:  [1, 1, 4, 2, 1, 3]\nExpected: [1, 1, 1, 2, 3, 4]\nIndices 2, 4, and 5 do not match.",
      constraints: [
        "`1 <= heights.length <= 100`",
        "`1 <= heights[i] <= 100`"
      ],
      howToThink: [
        "**Notice what you must preserve:** You need to compare the *original* array against the *sorted* array, so do **not** overwrite `heights` before comparing.",
        "**Look closely at the constraint:** `1 <= heights[i] <= 100`! That tiny fixed range is a textbook neon sign for **Counting Sort**.",
        "**Two-level answer:** First show the crystal-clear clone + `Arrays.sort` solution (`O(n log n)`). Then upgrade to Counting Sort with `int[101]` (`O(n + K)` time, `O(K)` space where `K = 100`)."
      ],
      bruteForce: {
        approach:
          "Copy `heights` into `expected`, sort `expected` with `Arrays.sort`, and count how many indices `i` have `heights[i] != expected[i]`.",
        time: "O(n log n)",
        space: "O(n)",
        code: `import java.util.Arrays;

class Solution {
    public int heightChecker(int[] heights) {
        int[] expected = heights.clone();
        Arrays.sort(expected);

        int mismatches = 0;
        for (int i = 0; i < heights.length; i++) {
            if (heights[i] != expected[i]) {
                mismatches++;
            }
        }
        return mismatches;
    }
}`
      },
      optimal: {
        approach:
          "Count how often each height `1..100` appears in `int[101] count`. Then walk through `heights` from left to right while a cursor `currHeight` points to the smallest remaining height with `count[currHeight] > 0`. Whenever `heights[i] != currHeight`, increment `mismatches`, and decrement `count[currHeight]`.",
        time: "O(n + K) where K = 100",
        space: "O(K)",
        code: `class Solution {
    public int heightChecker(int[] heights) {
        int[] count = new int[101];
        for (int h : heights) {
            count[h]++;
        }

        int mismatches = 0;
        int currHeight = 1;

        for (int h : heights) {
            while (count[currHeight] == 0) {
                currHeight++;
            }
            if (h != currHeight) {
                mismatches++;
            }
            count[currHeight]--;
        }
        return mismatches;
      }
}`
      },
      whyThisPattern: {
        removes:
          "Counting Sort skips comparison-based sorting completely by exploiting the tiny value bound `1..100`, turning `O(n log n)` into linear `O(n + K)` without even building a second copy of `heights`.",
        alternatives: [
          "**Clone + `Arrays.sort`:** Perfectly readable and actually just as fast when `n <= 100`, so always mention it first — Counting Sort shines when `n` grows to millions while heights stay `1..100`.",
          "**Sorting `heights` in place:** Loses the original positions you are supposed to compare against."
        ],
        honestNote:
          "Notice the inner `while (count[currHeight] == 0) currHeight++;` looks nested, but `currHeight` only moves forward from `1` to `100` across the *entire* algorithm — so the total work of that `while` loop is at most `100` steps."
      },
      dryRun: {
        setup: "Trace Counting Sort on `heights = [1, 1, 4, 2, 1, 3]` (`count`: `1→3, 2→1, 3→1, 4→1`).",
        columns: ["Index", "Actual `h`", "Expected `currHeight`", "Mismatch?", "count after"],
        rows: [
          ["0", "1", "1", "No", "`count[1]=2`"],
          ["1", "1", "1", "No", "`count[1]=1`"],
          ["2", "4", "1", "Yes (1)", "`count[1]=0`"],
          ["3", "2", "2", "No", "`count[2]=0`"],
          ["4", "1", "3", "Yes (2)", "`count[3]=0`"],
          ["5", "3", "4", "Yes (3)", "`count[4]=0`"]
        ],
        result: "Returns `3`."
      },
      edgeCases: [
        "Already sorted `[1, 2, 3, 4]` → returns `0`.",
        "Reverse sorted `[5, 4, 3, 2, 1]` → returns `4` (middle element `3` stays in place!).",
        "All same height `[2, 2, 2]` → returns `0`."
      ],
      commonMistake:
        "Sorting `heights` directly without cloning it first, or forgetting to decrement `count[currHeight]` after each comparison."
    },

    /* ========================= QUESTION 154 ========================= */
    {
      number: 154,
      title: "Sort Integers by The Number of 1 Bits",
      difficulty: "Easy",
      statement:
        "You are given an integer array `arr`. Sort the integers in ascending order by the number of `1`s in their **binary representation**. If two or more integers have the same number of `1` bits, sort them in ascending order by their numeric value.",
      example:
        "Input:  arr = [0, 1, 2, 3, 4, 5, 6, 7, 8]\nOutput: [0, 1, 2, 4, 8, 3, 5, 6, 7]\n\nExplanation:\n0 has 0 bits; 1,2,4,8 have 1 bit; 3,5,6 have 2 bits; 7 has 3 bits.",
      constraints: [
        "`1 <= arr.length <= 500`",
        "`0 <= arr[i] <= 10^4`"
      ],
      howToThink: [
        "**Recognize this as a pure custom-comparator sort:** Every element gets a primary sort key (`bitCount(x)`) and a secondary tie-breaker (`x`).",
        "**Know how to count `1` bits fast:** In Java, `Integer.bitCount(x)` is built in — and if an interviewer asks you not to use it, write Brian Kernighan's trick: `while (n != 0) { n &= (n - 1); count++; }`, which loops only once per `1` bit!",
        "**Watch Java's primitive trap:** `Arrays.sort(int[], Comparator)` does **not** compile in Java! Either box into `Integer[]`, or use the neat encoding trick `arr[i] += Integer.bitCount(arr[i]) * 10001;` (since `arr[i] <= 10^4`), sort primitives, and recover `arr[i] %= 10001`."
      ],
      bruteForce: {
        approach:
          "Copy `arr` into a boxed `Integer[]` array, sort it with a custom comparator that counts `1` bits using a manual bit-shifting loop on every comparison, then copy back to `int[]`.",
        time: "O(n log n * log M) (recomputes bits on every comparison)",
        space: "O(n)",
        code: `import java.util.Arrays;

class Solution {
    private int countBits(int x) {
        int count = 0;
        while (x != 0) {
            x &= (x - 1);
            count++;
        }
        return count;
    }

    public int[] sortByBits(int[] arr) {
        Integer[] boxed = new Integer[arr.length];
        for (int i = 0; i < arr.length; i++) {
            boxed[i] = arr[i];
        }

        Arrays.sort(boxed, (a, b) -> {
            int bitsA = countBits(a);
            int bitsB = countBits(b);
            if (bitsA != bitsB) return Integer.compare(bitsA, bitsB);
            return Integer.compare(a, b);
        });

        for (int i = 0; i < arr.length; i++) {
            arr[i] = boxed[i];
        }
        return arr;
    }
}`
      },
      optimal: {
        approach:
          "Precompute the sort key once per element by encoding `(bitCount, value)` into a single `int`: `arr[i] += Integer.bitCount(arr[i]) * 10001`. Since `0 <= arr[i] <= 10000`, multiplying the bit count by `10001` keeps the bit count strictly in the high digits and the original value in the low digits. Sort the primitive `int[]` directly (no boxing overhead!), then take `% 10001` to restore each value.",
        time: "O(n log n)",
        space: "O(log n) to O(n) for primitive sort (no boxed objects)",
        code: `import java.util.Arrays;

class Solution {
    public int[] sortByBits(int[] arr) {
        final int BASE = 10001; // strictly larger than max value 10^4
        for (int i = 0; i < arr.length; i++) {
            arr[i] += Integer.bitCount(arr[i]) * BASE;
        }

        Arrays.sort(arr);

        for (int i = 0; i < arr.length; i++) {
            arr[i] %= BASE;
        }
        return arr;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Packing `(bitCount, value)` into one integer removes both `Integer` boxing overhead and repeated bit-count computation inside the comparator.",
        alternatives: [
          "**`Integer[]` with custom comparator:** Honestly the most readable and works for *any* `int` range (including negatives and values up to `10^9`). Prefer it whenever values are unbounded!",
          "**Buckets `List<Integer>[32]`:** Group numbers by bit count (0..31), sort each bucket, and concatenate. Also `O(n log n)` worst case."
        ],
        honestNote:
          "The `* 10001` encoding trick only works because the constraint guarantees `0 <= arr[i] <= 10^4` (so `maxBitCount = 14`, and `14 * 10001 + 10000` easily fits in an `int`). Always state the constraint assumption before using key-packing tricks in an interview!"
      },
      dryRun: {
        setup: "Trace key packing on `arr = [3, 4, 5, 1]` with `BASE = 10001`.",
        columns: ["Original", "bitCount", "Encoded (`bits*10001 + val`)", "After sort", "After `% 10001`"],
        rows: [
          ["3 (`11₂`)", "2", "20005", "10002", "1"],
          ["4 (`100₂`)", "1", "10005", "10005", "4"],
          ["5 (`101₂`)", "2", "20007", "20005", "3"],
          ["1 (`1₂`)", "1", "10002", "20007", "5"]
        ],
        result: "Returns `[1, 4, 3, 5]`."
      },
      edgeCases: [
        "Input containing `0` → `0` has `0` set bits, so it always comes first.",
        "Powers of two `[1024, 512, 256]` → all have `1` bit, sorted numerically as `[256, 512, 1024]`.",
        "Max value `10000` → using `BASE = 10000` would wrap `10000 % 10000 = 0` (bug!). Must use `BASE = 10001`."
      ],
      commonMistake:
        "Using `BASE = 10000` instead of `10001` so `10000` gets corrupted to `0`, or forgetting the tie-breaker `Integer.compare(a, b)` when two numbers share the same bit count."
    },

    /* ========================= QUESTION 155 ========================= */
    {
      number: 155,
      title: "Relative Sort Array",
      difficulty: "Easy",
      statement:
        "Given two arrays `arr1` and `arr2`, the elements of `arr2` are distinct, and all elements in `arr2` are also in `arr1`. Sort `arr1` so that the relative ordering of items in `arr1` matches `arr2`. Elements that do **not** appear in `arr2` should be placed at the end of `arr1` in **ascending** order.",
      example:
        "Input:  arr1 = [2, 3, 1, 3, 2, 4, 6, 7, 9, 2, 19], arr2 = [2, 1, 4, 3, 9, 6]\nOutput: [2, 2, 2, 1, 4, 3, 3, 9, 6, 7, 19]",
      constraints: [
        "`1 <= arr1.length, arr2.length <= 1000`",
        "`0 <= arr1[i], arr2[i] <= 1000`",
        "All elements of `arr2` are distinct and exist in `arr1`."
      ],
      howToThink: [
        "**Look at the value range first:** `0 <= arr1[i] <= 1000`! Counting Sort is practically begging to be used here.",
        "**Trace the output in two exact phases:**\n1. Emit every number `x` from `arr2` as many times as it appears in `arr1` (then zero out its count).\n2. Sweep `x` from `0` to `1000` in ascending order and emit any remaining numbers with `count[x] > 0`.",
        "**Also think about unbounded values:** What if values went up to `10^9`? You would store `arr2`'s index in a `HashMap<Integer, Integer>` and use a custom comparator (or a `HashMap` of counts + sorting just the leftover items)."
      ],
      bruteForce: {
        approach:
          "Store each element's position in `arr2` inside a `HashMap<Integer, Integer>`. Box `arr1` to `Integer[]` and sort with a comparator: if both elements are in the map, compare their ranks; if only one is in the map, it comes first; if neither is in the map, compare their numeric values.",
        time: "O(n log n + m)",
        space: "O(n + m)",
        code: `import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;

class Solution {
    public int[] relativeSortArray(int[] arr1, int[] arr2) {
        Map<Integer, Integer> rank = new HashMap<>();
        for (int i = 0; i < arr2.length; i++) {
            rank.put(arr2[i], i);
        }

        Integer[] boxed = new Integer[arr1.length];
        for (int i = 0; i < arr1.length; i++) boxed[i] = arr1[i];

        Arrays.sort(boxed, (a, b) -> {
            boolean hasA = rank.containsKey(a);
            boolean hasB = rank.containsKey(b);
            if (hasA && hasB) return Integer.compare(rank.get(a), rank.get(b));
            if (hasA) return -1;
            if (hasB) return 1;
            return Integer.compare(a, b);
        });

        for (int i = 0; i < arr1.length; i++) arr1[i] = boxed[i];
        return arr1;
    }
}`
      },
      optimal: {
        approach:
          "Use a fixed-size frequency array `int[1001] count` for `arr1`. First iterate through `arr2` and write each value `count[val]` times into `arr1` (resetting `count[val] = 0`). Then iterate `val` from `0` to `1000` and write any remaining counts into `arr1` — automatically in ascending order!",
        time: "O(n + m + K) where K = 1001",
        space: "O(K)",
        code: `class Solution {
    public int[] relativeSortArray(int[] arr1, int[] arr2) {
        int[] count = new int[1001];
        for (int num : arr1) {
            count[num]++;
        }

        int idx = 0;
        // Phase 1: elements that appear in arr2, in arr2's exact order
        for (int num : arr2) {
            while (count[num] > 0) {
                arr1[idx++] = num;
                count[num]--;
            }
        }

        // Phase 2: leftover elements in ascending numeric order
        for (int num = 0; num < count.length; num++) {
            while (count[num] > 0) {
                arr1[idx++] = num;
                count[num]--;
            }
        }
        return arr1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Counting Sort removes both the `O(n log n)` comparison sort and the `HashMap` rank lookups. Because array indices `0..1000` are already sorted, Phase 2 produces the ascending tail for free.",
        alternatives: [
          "**`HashMap` rank + custom comparator:** The right choice if `arr1[i]` could reach `10^9` or include negative numbers, where `new int[1001]` would not work.",
          "**Nested scan over `arr2` finding matches in `arr1`:** `O(n * m)` plus a separate sort for leftovers."
        ],
        honestNote:
          "In interviews, always mention the follow-up: *\"Because values are `0..1000`, `int[1001]` gives linear time. If values were arbitrary `int`s, I'd switch to the `HashMap` rank comparator.\"* That shows real engineering judgment."
      },
      dryRun: {
        setup: "Trace on `arr1 = [2, 3, 1, 3, 2, 7]`, `arr2 = [2, 1, 3]`.",
        columns: ["Phase", "Reading", "Action", "Result written so far"],
        rows: [
          ["Count", "`arr1`", "`count`: `1→1, 2→2, 3→2, 7→1`", "`[]`"],
          ["1", "`arr2[0]=2`", "Write `2` twice, `count[2]=0`", "`[2, 2]`"],
          ["1", "`arr2[1]=1`", "Write `1` once, `count[1]=0`", "`[2, 2, 1]`"],
          ["1", "`arr2[2]=3`", "Write `3` twice, `count[3]=0`", "`[2, 2, 1, 3, 3]`"],
          ["2", "`num=0..1000`", "Only `count[7]=1` remains", "`[2, 2, 1, 3, 3, 7]`"]
        ],
        result: "Returns `[2, 2, 1, 3, 3, 7]`."
      },
      edgeCases: [
        "Every element of `arr1` is in `arr2` → Phase 2 writes nothing.",
        "Values `0` and `1000` both present → `new int[1001]` has indices `0..1000` inclusive so neither crashes.",
        "Duplicates in `arr1` for both `arr2` items and leftovers → `while (count[num] > 0)` emits all copies accurately."
      ],
      commonMistake:
        "Allocating `new int[1000]` instead of `new int[1001]` (causing `ArrayIndexOutOfBoundsException` when value `1000` appears), or forgetting to decrement `count[num]` in Phase 1 so `arr2` items get emitted a second time in Phase 2."
    },

    /* ========================= QUESTION 156 ========================= */
    {
      number: 156,
      title: "Minimum Absolute Difference",
      difficulty: "Easy",
      statement:
        "Given an array of **distinct** integers `arr`, find all pairs of elements with the minimum absolute difference of any two elements. Return a list of pairs `[a, b]` in ascending order where `a < b` and `b - a` equals the minimum absolute difference.",
      example:
        "Input:  arr = [4, 2, 1, 3]\nOutput: [[1, 2], [2, 3], [3, 4]]\n\nExplanation: The minimum absolute difference is 1. Every adjacent pair after sorting achieves it.",
      constraints: [
        "`2 <= arr.length <= 10^5`",
        "`-10^6 <= arr[i] <= 10^6`"
      ],
      howToThink: [
        "**Notice what sorting guarantees:** On a number line, the closest partner for any number *must* be sitting right next to it (left or right neighbor). Non-adjacent pairs always span a larger gap.",
        "**Bonus — output order comes for free:** Sorting `arr` ascending automatically guarantees every pair has `a < b` and the resulting list of pairs is already sorted in ascending order.",
        "**Combine both passes into one:** Track `minDiff = Integer.MAX_VALUE`. When a smaller gap appears, update `minDiff`, clear the result list, and add the new pair. When an equal gap appears, just append the pair."
      ],
      bruteForce: {
        approach:
          "Compare every pair `(arr[i], arr[j])` with `i < j` to find the global `minDiff`, then run a second double loop to collect all pairs matching `minDiff` (ordering each pair as `[min, max]`) and sort the resulting list.",
        time: "O(n²)",
        space: "O(1) extra (excluding output)",
        code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    public List<List<Integer>> minimumAbsDifference(int[] arr) {
        int minDiff = Integer.MAX_VALUE;
        for (int i = 0; i < arr.length; i++) {
            for (int j = i + 1; j < arr.length; j++) {
                minDiff = Math.min(minDiff, Math.abs(arr[i] - arr[j]));
            }
        }

        List<List<Integer>> result = new ArrayList<>();
        for (int i = 0; i < arr.length; i++) {
            for (int j = i + 1; j < arr.length; j++) {
                if (Math.abs(arr[i] - arr[j]) == minDiff) {
                    int a = Math.min(arr[i], arr[j]);
                    int b = Math.max(arr[i], arr[j]);
                    result.add(Arrays.asList(a, b));
                }
            }
        }
        result.sort((p, q) -> Integer.compare(p.get(0), q.get(0)));
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Sort `arr` ascending. Sweep adjacent pairs `(arr[i - 1], arr[i])` once while tracking `minDiff`. Whenever `diff < minDiff`, update `minDiff`, call `result.clear()`, and add the pair; whenever `diff == minDiff`, append the pair directly.",
        time: "O(n log n)",
        space: "O(log n) to O(n) for sort (excluding output)",
        code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    public List<List<Integer>> minimumAbsDifference(int[] arr) {
        Arrays.sort(arr);
        List<List<Integer>> result = new ArrayList<>();
        int minDiff = Integer.MAX_VALUE;

        for (int i = 1; i < arr.length; i++) {
            int diff = arr[i] - arr[i - 1];
            if (diff < minDiff) {
                minDiff = diff;
                result.clear();
                result.add(Arrays.asList(arr[i - 1], arr[i]));
            } else if (diff == minDiff) {
                result.add(Arrays.asList(arr[i - 1], arr[i]));
            }
        }
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting eliminates `O(n²)` pairwise comparisons because any non-adjacent pair `(arr[i], arr[k])` with `k > i + 1` satisfies `arr[k] - arr[i] > arr[i + 1] - arr[i]` (since elements are distinct).",
        alternatives: [
          "**Brute force pairs (`O(n²)`):** Up to 5 billion pairs when `n = 10^5` — instant TLE.",
          "**Counting/boolean bucket array (`max - min <= 2 * 10^6`):** Could technically solve this in `O(n + range)` time and `O(range)` space, which is worth noting as a follow-up if the range is small."
        ],
        honestNote:
          "A two-pass sweep after sorting (pass 1 finds `minDiff`, pass 2 collects pairs) avoids calling `result.clear()` repeatedly and allocates zero discarded lists — same `O(n log n)` time, slightly cleaner memory churn."
      },
      dryRun: {
        setup: "Trace on `arr = [3, 8, -10, 23, 19, -4, -14, 27]` → sorted `[-14, -10, -4, 3, 8, 19, 23, 27]`.",
        columns: ["Pair", "diff", "minDiff before", "Action"],
        rows: [
          ["`[-14, -10]`", "4", "∞", "`minDiff=4`, `result=[[-14, -10]]`"],
          ["`[-10, -4]`", "6", "4", "Skip"],
          ["`[-4, 3]`", "7", "4", "Skip"],
          ["`[3, 8]`", "5", "4", "Skip"],
          ["`[8, 19]`", "11", "4", "Skip"],
          ["`[19, 23]`", "4", "4", "Append `[19, 23]`"],
          ["`[23, 27]`", "4", "4", "Append `[23, 27]`"]
        ],
        result: "Returns `[[-14, -10], [19, 23], [23, 27]]`."
      },
      edgeCases: [
        "Negative values like `[-1000000, 1000000]` → `diff = 2000000`, fits safely in `int` since max range is `2 * 10^6`.",
        "Minimum length `[5, 1]` → sorted `[1, 5]`, returns `[[1, 5]]`.",
        "All gaps equal `[10, 20, 30]` → returns `[[10, 20], [20, 30]]`."
      ],
      commonMistake:
        "Forgetting to call `result.clear()` when a strictly smaller `minDiff` is discovered, leaving stale wider-gap pairs at the front of the output."
    },

    /* ========================= QUESTION 157 ========================= */
    {
      number: 157,
      title: "Largest Perimeter Triangle",
      difficulty: "Easy",
      statement:
        "Given an integer array `nums` representing side lengths, return the **largest perimeter** of a triangle with a **non-zero area** formed from three of these lengths. If it is impossible to form any valid triangle, return `0`.",
      example:
        "Input:  nums = [2, 1, 2]\nOutput: 5\n\nExplanation: The three sides (1, 2, 2) satisfy 1 + 2 > 2, so the perimeter is 5.",
      constraints: [
        "`3 <= nums.length <= 10^4`",
        "`1 <= nums[i] <= 10^6`"
      ],
      howToThink: [
        "**Recall the triangle inequality:** Three lengths `a <= b <= c` form a triangle with positive area if and only if **`a + b > c`** (strictly greater — equal means a flat line with zero area!).",
        "**Think greedily from the largest side down:** Once `nums` is sorted ascending, suppose `c = nums[i]` is the longest side we pick. To give `a + b > c` the *best possible chance* AND maximize the perimeter `a + b + c`, we should pick the two biggest numbers right below `c`: `nums[i - 2]` and `nums[i - 1]`.",
        "**Crucial deduction:** If even `nums[i - 2] + nums[i - 1] <= nums[i]`, then NO smaller pair below `i` can ever beat `nums[i]` either — so `nums[i]` can never be the largest side of any valid triangle! Just step `i` down by `1`."
      ],
      bruteForce: {
        approach:
          "Try all triples `(i, j, k)` with `i < j < k`. Check if all three triangle inequalities hold (`a + b > c`, `a + c > b`, `b + c > a`), and keep track of the maximum perimeter.",
        time: "O(n³)",
        space: "O(1)",
        code: `class Solution {
    public int largestPerimeter(int[] nums) {
        int best = 0;
        int n = nums.length;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                for (int k = j + 1; k < n; k++) {
                    int a = nums[i], b = nums[j], c = nums[k];
                    if (a + b > c && a + c > b && b + c > a) {
                        best = Math.max(best, a + b + c);
                    }
                }
            }
        }
        return best;
    }
}`
      },
      optimal: {
        approach:
          "Sort `nums` ascending. Walk `i` backwards from `n - 1` down to `2`. The very first triple `(nums[i - 2], nums[i - 1], nums[i])` satisfying `nums[i - 2] + nums[i - 1] > nums[i]` is guaranteed to have the largest possible perimeter — return their sum immediately. If the loop ends, return `0`.",
        time: "O(n log n)",
        space: "O(log n) to O(n) for sort",
        code: `import java.util.Arrays;

class Solution {
    public int largestPerimeter(int[] nums) {
        Arrays.sort(nums);
        for (int i = nums.length - 1; i >= 2; i--) {
            if (nums[i - 2] + nums[i - 1] > nums[i]) {
                return nums[i - 2] + nums[i - 1] + nums[i];
            }
        }
        return 0;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting lets a single greedy backward scan replace `O(n³)` triple checking. Because `nums[i - 2]` and `nums[i - 1]` are the largest available smaller sides, failing `nums[i - 2] + nums[i - 1] > nums[i]` proves no valid triangle can have `nums[i]` as its longest side.",
        alternatives: [
          "**Brute force triples (`O(n³)`):** Roughly `1.6 * 10^11` iterations when `n = 10^4` — completely impossible.",
          "**Fixing `c` and using Two Pointers:** Unnecessary because only the two largest sides below `c` ever need to be tested."
        ],
        honestNote:
          "Wait — could a slightly smaller `c` pair with an even bigger perimeter? No! Because we try `c` from largest to smallest, and for each `c` we immediately test the biggest two partners below it. The very first triple that passes is *mathematically proven* to maximize `a + b + c`."
      },
      dryRun: {
        setup: "Trace on `nums = [3, 6, 2, 3]` → sorted `[2, 3, 3, 6]`.",
        columns: ["`i`", "Triple `(a, b, c)`", "`a + b > c`?", "Action"],
        rows: [
          ["3", "`(3, 3, 6)`", "`3 + 3 = 6 > 6` → `false`", "Zero area! Skip `c = 6`."],
          ["2", "`(2, 3, 3)`", "`2 + 3 = 5 > 3` → `true`", "Return `2 + 3 + 3 = 8`."]
        ],
        result: "Returns `8`."
      },
      edgeCases: [
        "Degenerate triangle `[1, 2, 3]` → `1 + 2 > 3` is `false` → returns `0`.",
        "Three equal sides `[5, 5, 5]` → `5 + 5 > 5` is `true` → returns `15`.",
        "Large valid values `[1000000, 1000000, 1000000]` → sum `3 * 10^6` fits comfortably in `int`."
      ],
      commonMistake:
        "Using `>=` instead of `>` in the triangle inequality check, which accepts flat zero-area triangles like `(3, 3, 6)`."
    },

    /* ========================= QUESTION 158 ========================= */
    {
      number: 158,
      title: "Sort an Array",
      difficulty: "Medium",
      statement:
        "Given an array of integers `nums`, sort the array in ascending order and return it. You must solve the problem **without using any built-in sorting functions** in `O(n log n)` time complexity and with as little extra space complexity as possible.",
      example:
        "Input:  nums = [5, 2, 3, 1]\nOutput: [1, 2, 3, 5]\n\nExplanation: Elements are sorted in ascending order using a custom O(n log n) sorting algorithm.",
      constraints: [
        "`1 <= nums.length <= 5 * 10^4`",
        "`-5 * 10^4 <= nums[i] <= 5 * 10^4`"
      ],
      howToThink: [
        "**Know the big three `O(n log n)` sorts inside out:**\n- **Merge Sort:** Divide array in half, recursively sort both halves, merge them back in sorted order. Always `O(n log n)` time, **stable**, `O(n)` extra space.\n- **Quick Sort:** Pick a pivot, partition smaller left / larger right, recurse. Average `O(n log n)` time, `O(log n)` stack, **not stable**, *but* degrades to `O(n²)` on already-sorted or all-equal arrays unless you use random pivots + 3-way partitioning.\n- **Heap Sort:** Guaranteed `O(n log n)` time and `O(1)` extra space, not stable (covered in the Heap chapter).",
        "**Why Merge Sort shines here:** LeetCode test cases intentionally throw reverse-sorted and all-duplicate arrays at naive Quick Sort to trigger `O(n²)` timeouts. Merge Sort passes every test case reliably in guaranteed `O(n log n)`.",
        "**Pro engineering touch:** Allocate the scratch `temp` array **once** in `sortArray` and pass it into every recursive call instead of allocating a new array inside `merge()`."
      ],
      bruteForce: {
        approach:
          "Use Insertion Sort (or Selection / Bubble Sort): grow a sorted prefix one element at a time by shifting larger elements to the right until the current value drops into place.",
        time: "O(n²) worst/average (O(n) best if already sorted)",
        space: "O(1)",
        code: `class Solution {
    public int[] sortArray(int[] nums) {
        for (int i = 1; i < nums.length; i++) {
            int key = nums[i];
            int j = i - 1;
            while (j >= 0 && nums[j] > key) {
                nums[j + 1] = nums[j];
                j--;
            }
            nums[j + 1] = key;
        }
        return nums;
    }
}`
      },
      optimal: {
        approach:
          "Implement top-down **Merge Sort** with a single pre-allocated `temp` buffer. Recursively split `[left, right]` at `mid = left + (right - left) / 2` until subarrays have length 1. Then merge the two sorted halves `[left..mid]` and `[mid+1..right]` into `temp` and copy the sorted slice back into `nums`.",
        time: "O(n log n) guaranteed (best, average, and worst)",
        space: "O(n) auxiliary buffer + O(log n) recursion stack",
        code: `class Solution {
    public int[] sortArray(int[] nums) {
        int[] temp = new int[nums.length];
        mergeSort(nums, 0, nums.length - 1, temp);
        return nums;
    }

    private void mergeSort(int[] nums, int left, int right, int[] temp) {
        if (left >= right) return;

        int mid = left + (right - left) / 2;
        mergeSort(nums, left, mid, temp);
        mergeSort(nums, mid + 1, right, temp);

        // Micro-optimization: if already ordered across the boundary, skip merge
        if (nums[mid] <= nums[mid + 1]) return;

        merge(nums, left, mid, right, temp);
    }

    private void merge(int[] nums, int left, int mid, int right, int[] temp) {
        int i = left;
        int j = mid + 1;
        int k = left;

        while (i <= mid && j <= right) {
            // <= keeps Merge Sort stable!
            if (nums[i] <= nums[j]) {
                temp[k++] = nums[i++];
            } else {
                temp[k++] = nums[j++];
            }
        }
        while (i <= mid) {
            temp[k++] = nums[i++];
        }
        while (j <= right) {
            temp[k++] = nums[j++];
        }

        for (int p = left; p <= right; p++) {
            nums[p] = temp[p];
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Divide-and-conquer cuts the recursion depth to `log₂(n)` levels, and each level performs only `O(n)` total linear merge work — removing the `O(n²)` repeated shifting of Insertion Sort.",
        alternatives: [
          "**Quick Sort (with random pivot + 3-way Dutch National Flag partition):** Great in practice with `O(log n)` space and super cache-friendly, but standard 2-way Quick Sort hits `O(n²)` on arrays full of duplicates like `[2, 2, 2, ..., 2]`.",
          "**Heap Sort:** Guarantees `O(n log n)` worst-case time and `O(1)` extra space, making it useful under strict memory limits — though it is slightly slower in practice due to poor cache locality and is not stable.",
          "**Counting Sort:** Actually valid *here* specifically because `-5 * 10^4 <= nums[i] <= 5 * 10^4` (`O(n + K)` with `int[100001]`), though interviewers asking this question usually want to see you write a general comparison sort like Merge Sort."
        ],
        honestNote:
          "Never hide trade-offs in interviews: explicitly state why you picked Merge Sort (guaranteed `O(n log n)`, stable, immune to adversarial inputs) while candidly acknowledging its `O(n)` extra memory compared to Quick Sort and Heap Sort."
      },
      dryRun: {
        setup: "Trace Merge Sort on `nums = [5, 2, 3, 1]`.",
        columns: ["Step", "Subarray(s)", "Action", "Array state"],
        rows: [
          ["1", "`[5, 2]`", "Split → `[5]` and `[2]`, merge", "`[2, 5, 3, 1]`"],
          ["2", "`[3, 1]`", "Split → `[3]` and `[1]`, merge", "`[2, 5, 1, 3]`"],
          ["3", "`[2, 5]` + `[1, 3]`", "Merge `1, 2, 3, 5` into `temp` and copy back", "`[1, 2, 3, 5]`"]
        ],
        result: "Returns `[1, 2, 3, 5]`."
      },
      edgeCases: [
        "Single element `[7]` → base case `left >= right` returns immediately.",
        "Already sorted `[1, 2, 3, 4, 5]` → early check `nums[mid] <= nums[mid + 1]` skips every merge in `O(n)` total time!",
        "All duplicates `[2, 2, 2, 2]` → `<=` keeps order stable and finishes cleanly without infinite recursion."
      ],
      commonMistake:
        "Creating a new `new int[right - left + 1]` inside every recursive `merge()` call (excessive GC overhead), or using `nums[i] < nums[j]` instead of `<=` (which silently breaks Merge Sort's stability)."
    },

    /* ========================= QUESTION 159 ========================= */
    {
      number: 159,
      title: "Merge Intervals",
      difficulty: "Medium",
      statement:
        "Given an array of `intervals` where `intervals[i] = [start, end]`, merge all **overlapping** intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.",
      example:
        "Input:  intervals = [[1, 3], [2, 6], [8, 10], [15, 18]]\nOutput: [[1, 6], [8, 10], [15, 18]]\n\nExplanation: Since [1, 3] and [2, 6] overlap, merge them into [1, 6].",
      constraints: [
        "`1 <= intervals.length <= 10^4`",
        "`intervals[i].length == 2`",
        "`0 <= start <= end <= 10^4`"
      ],
      howToThink: [
        "**Clarify touching endpoints:** Do `[1, 4]` and `[4, 5]` merge into `[1, 5]`? Yes! That means the overlap test is **`next[0] <= current[1]`**.",
        "**Sort by start time first:** Once sorted by `start`, any interval that can merge with the active interval must arrive immediately next — you can never see a later interval jump backwards past `current[0]`.",
        "**Watch out for nested intervals:** When merging `[1, 10]` and `[2, 5]`, the new end is **`Math.max(current[1], next[1])`**, NOT blindly `next[1]`!"
      ],
      bruteForce: {
        approach:
          "Repeatedly scan all pairs of intervals; whenever two intervals overlap, replace one with their merged range `[minStart, maxEnd]` and delete the other. Repeat until a full scan finds zero merges.",
        time: "O(n²)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    public int[][] merge(int[][] intervals) {
        List<int[]> list = new ArrayList<>(Arrays.asList(intervals));
        boolean changed = true;

        while (changed) {
            changed = false;
            for (int i = 0; i < list.size() && !changed; i++) {
                for (int j = i + 1; j < list.size(); j++) {
                    int[] a = list.get(i);
                    int[] b = list.get(j);
                    if (a[0] <= b[1] && b[0] <= a[1]) {
                        a[0] = Math.min(a[0], b[0]);
                        a[1] = Math.max(a[1], b[1]);
                        list.remove(j);
                        changed = true;
                        break;
                    }
                }
            }
        }
        return list.toArray(new int[list.size()][]);
    }
}`
      },
      optimal: {
        approach:
          "Sort `intervals` by start time using `Integer.compare`. Keep a reference `current` pointing to the last interval added to `merged`. For each `next` interval: if `next[0] <= current[1]`, extend `current[1] = Math.max(current[1], next[1])`; otherwise set `current = next` and append it to `merged`.",
        time: "O(n log n)",
        space: "O(n) for the output list (plus sort overhead)",
        code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    public int[][] merge(int[][] intervals) {
        if (intervals.length <= 1) return intervals;

        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));

        List<int[]> merged = new ArrayList<>();
        int[] current = intervals[0];
        merged.add(current);

        for (int i = 1; i < intervals.length; i++) {
            int[] next = intervals[i];
            if (next[0] <= current[1]) {
                current[1] = Math.max(current[1], next[1]);
            } else {
                current = next;
                merged.add(current);
            }
        }
        return merged.toArray(new int[merged.size()][]);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting by start time guarantees that overlapping intervals form contiguous runs, so a single linear sweep merges every cluster in one pass instead of restarting pair checks.",
        alternatives: [
          "**Repeated pairwise merging (`O(n²)` or worse):** Too slow and messy when `n = 10^4`.",
          "**Sorting by end time:** Does *not* work cleanly in a single forward merge pass because a very long interval `[1, 100]` arrives last and would retroactively swallow multiple earlier intervals."
        ],
        honestNote:
          "Because `current` points to the same `int[]` object stored inside `merged`, mutating `current[1]` updates the list entry in place. If you must avoid mutating the caller's input arrays, store `new int[] { next[0], next[1] }` instead."
      },
      dryRun: {
        setup: "Trace on `[[1, 4], [2, 3], [4, 6], [8, 10]]` (already sorted).",
        columns: ["Step", "next", "`current` before", "`next[0] <= current[1]`?", "`merged` after"],
        rows: [
          ["Init", "—", "`[1, 4]`", "—", "`[[1, 4]]`"],
          ["1", "`[2, 3]`", "`[1, 4]`", "`2 <= 4` → Yes (`max(4,3)=4`)", "`[[1, 4]]`"],
          ["2", "`[4, 6]`", "`[1, 4]`", "`4 <= 4` → Yes (`max(4,6)=6`)", "`[[1, 6]]`"],
          ["3", "`[8, 10]`", "`[1, 6]`", "`8 <= 6` → No", "`[[1, 6], [8, 10]]`"]
        ],
        result: "Returns `[[1, 6], [8, 10]]`."
      },
      edgeCases: [
        "Completely nested interval `[[1, 10], [2, 5]]` → `Math.max(10, 5)` keeps `[1, 10]`.",
        "Touching endpoints `[[1, 4], [4, 5]]` → merges to `[[1, 5]]`.",
        "Zero-length point interval `[[2, 2], [1, 3]]` → sorts to `[[1, 3], [2, 2]]` and merges to `[[1, 3]]`."
      ],
      commonMistake:
        "Writing `current[1] = next[1]` instead of `Math.max(current[1], next[1])`, which accidentally shrinks `[1, 10]` down to `[1, 5]` when `[2, 5]` comes next."
    },

    /* ========================= QUESTION 160 ========================= */
    {
      number: 160,
      title: "Insert Interval",
      difficulty: "Medium",
      statement:
        "You are given an array of **non-overlapping** intervals `intervals` sorted in ascending order by `start`. Insert `newInterval = [start, end]` into `intervals` so that `intervals` remains sorted and non-overlapping (merge overlapping intervals if necessary). Return the resulting array.",
      example:
        "Input:  intervals = [[1, 3], [6, 9]], newInterval = [2, 5]\nOutput: [[1, 5], [6, 9]]\n\nExplanation: [2, 5] overlaps [1, 3], merging into [1, 5].",
      constraints: [
        "`0 <= intervals.length <= 10^4`",
        "`intervals[i].length == 2`",
        "`0 <= start <= end <= 10^5`",
        "`intervals` is already sorted by `start` with no overlaps."
      ],
      howToThink: [
        "**Never throw away the sorted guarantee!** Every interval in `intervals` falls into exactly one of three contiguous zones relative to `newInterval`:",
        "**Zone 1 — Strictly before:** `intervals[i][1] < newInterval[0]`. No overlap possible; copy straight to output.",
        "**Zone 2 — Overlapping:** `intervals[i][0] <= newInterval[1]`. Merge it into `newInterval` by expanding `start = Math.min(...)` and `end = Math.max(...)`.",
        "**Zone 3 — Strictly after:** Everything remaining starts after `newInterval[1]`. Push the merged `newInterval` once, then copy the rest verbatim!"
      ],
      bruteForce: {
        approach:
          "Append `newInterval` to the list of existing intervals, then run the standard *Merge Intervals* algorithm (`Arrays.sort` + linear merge).",
        time: "O(n log n)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    public int[][] insert(int[][] intervals, int[] newInterval) {
        int[][] all = new int[intervals.length + 1][];
        for (int i = 0; i < intervals.length; i++) all[i] = intervals[i];
        all[intervals.length] = newInterval;

        Arrays.sort(all, (a, b) -> Integer.compare(a[0], b[0]));

        List<int[]> merged = new ArrayList<>();
        int[] current = all[0];
        merged.add(current);
        for (int i = 1; i < all.length; i++) {
            if (all[i][0] <= current[1]) {
                current[1] = Math.max(current[1], all[i][1]);
            } else {
                current = all[i];
                merged.add(current);
            }
        }
        return merged.toArray(new int[merged.size()][]);
    }
}`
      },
      optimal: {
        approach:
          "Walk a single index `i` through the three clean phases: (1) add all intervals ending strictly before `newInterval[0]`, (2) merge all intervals starting at or before `newInterval[1]` into `[start, end]`, emit the merged interval, and (3) add all remaining intervals.",
        time: "O(n)",
        space: "O(n) for the output list",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public int[][] insert(int[][] intervals, int[] newInterval) {
        List<int[]> result = new ArrayList<>();
        int n = intervals.length;
        int i = 0;
        int start = newInterval[0];
        int end = newInterval[1];

        // Phase 1: intervals strictly before newInterval
        while (i < n && intervals[i][1] < start) {
            result.add(intervals[i]);
            i++;
        }

        // Phase 2: merge all overlapping intervals
        while (i < n && intervals[i][0] <= end) {
            start = Math.min(start, intervals[i][0]);
            end = Math.max(end, intervals[i][1]);
            i++;
        }
        result.add(new int[] { start, end });

        // Phase 3: intervals strictly after newInterval
        while (i < n) {
            result.add(intervals[i]);
            i++;
        }

        return result.toArray(new int[result.size()][]);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Using the three-phase sweep exploits the fact that `intervals` is already sorted and disjoint, removing the unnecessary `O(n log n)` re-sort.",
        alternatives: [
          "**Append + Merge Intervals (`O(n log n)`):** Totally fine as a quick fallback if you blank on the phase conditions, though interviewers expect `O(n)`.",
          "**Binary search to find the insertion point:** Still requires `O(n)` time to copy/build the output array in Java, so the linear 3-phase loop is simpler and equally fast."
        ],
        honestNote:
          "The three consecutive `while` loops sharing a single `i` are remarkably bug-resistant: even when `intervals` is empty, or `newInterval` belongs at the very front or very back, zero special-case `if` statements are needed."
      },
      dryRun: {
        setup: "Trace on `intervals = [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]]`, `newInterval = [4, 8]`.",
        columns: ["Phase", "Interval visited", "Condition", "Action / `[start, end]`"],
        rows: [
          ["1", "`[1, 2]`", "`2 < 4` → true", "Add `[1, 2]`"],
          ["1", "`[3, 5]`", "`5 < 4` → false", "Move to Phase 2"],
          ["2", "`[3, 5]`", "`3 <= 8` → true", "`[min(4,3), max(8,5)] = [3, 8]`"],
          ["2", "`[6, 7]`", "`6 <= 8` → true", "`[3, 8]`"],
          ["2", "`[8, 10]`", "`8 <= 8` → true", "`[3, 10]`"],
          ["2", "`[12, 16]`", "`12 <= 10` → false", "Emit `[3, 10]`, move to Phase 3"],
          ["3", "`[12, 16]`", "Remaining", "Add `[12, 16]`"]
        ],
        result: "Returns `[[1, 2], [3, 10], [12, 16]]`."
      },
      edgeCases: [
        "Empty `intervals = []`, `newInterval = [5, 7]` → Phases 1 & 3 skip, Phase 2 emits `[[5, 7]]`.",
        "`newInterval` fits cleanly in a gap without overlapping anything → Phase 2 runs 0 iterations and simply drops `[start, end]` in sorted position.",
        "`newInterval` swallows every existing interval (e.g., `[0, 100]`) → outputs `[[0, 100]]`."
      ],
      commonMistake:
        "Checking `intervals[i][0] <= newInterval[1]` using the original un-updated `newInterval[1]` or writing `intervals[i][0] < end` (missing touching endpoints like `[8, 10]` against `[4, 8]`)."
    },

    /* ========================= QUESTION 161 ========================= */
    {
      number: 161,
      title: "Non-overlapping Intervals",
      difficulty: "Medium",
      statement:
        "Given an array of intervals `intervals` where `intervals[i] = [start, end]`, return the **minimum number of intervals you need to remove** to make the rest of the intervals non-overlapping. Note that intervals which only touch at a point (like `[1, 2]` and `[2, 3]`) are **non-overlapping**.",
      example:
        "Input:  intervals = [[1, 2], [2, 3], [3, 4], [1, 3]]\nOutput: 1\n\nExplanation: Remove [1, 3] and the remaining three intervals do not overlap.",
      constraints: [
        "`1 <= intervals.length <= 10^5`",
        "`intervals[i].length == 2`",
        "`-5 * 10^4 <= start < end <= 5 * 10^4`"
      ],
      howToThink: [
        "**Flip the question to its twin:** *Minimize removals* is identical to *maximize how many non-overlapping intervals we keep* (`removed = n - kept`).",
        "**Think greedily about room left over:** Suppose you are picking meetings to attend and want to fit as many as possible. Should you pick the one that starts earliest, is shortest, or **finishes earliest**? Finishing earliest leaves the **maximum possible remaining timeline** for future intervals!",
        "**That's the classic Interval Scheduling rule:** Sort by **`end` time ascending**. Always keep the interval with the smallest end time; skip any following interval that starts before `prevEnd`."
      ],
      bruteForce: {
        approach:
          "Use recursion/backtracking (conceptually, trying every subset of intervals) to explore keeping vs. dropping each interval while tracking the largest non-overlapping subset.",
        time: "O(2^n)",
        space: "O(n) recursion stack",
        code: `import java.util.Arrays;

class Solution {
    public int eraseOverlapIntervals(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        int maxKept = helper(intervals, 0, Integer.MIN_VALUE);
        return intervals.length - maxKept;
    }

    private int helper(int[][] intervals, int idx, int lastEnd) {
        if (idx == intervals.length) return 0;

        int skip = helper(intervals, idx + 1, lastEnd);
        int take = 0;
        if (intervals[idx][0] >= lastEnd) {
            take = 1 + helper(intervals, idx + 1, intervals[idx][1]);
        }
        return Math.max(skip, take);
    }
}`
      },
      optimal: {
        approach:
          "Sort `intervals` by **end time** ascending using `Integer.compare`. Keep the first interval (`prevEnd = intervals[0][1]`). Walk through the rest: if `intervals[i][0] < prevEnd`, it overlaps our earlier-finishing interval so remove it (`removed++`); otherwise keep it and update `prevEnd = intervals[i][1]`.",
        time: "O(n log n)",
        space: "O(log n) to O(n) for sort",
        code: `import java.util.Arrays;

class Solution {
    public int eraseOverlapIntervals(int[][] intervals) {
        if (intervals.length <= 1) return 0;

        Arrays.sort(intervals, (a, b) -> Integer.compare(a[1], b[1]));

        int removed = 0;
        int prevEnd = intervals[0][1];

        for (int i = 1; i < intervals.length; i++) {
            if (intervals[i][0] < prevEnd) {
                // Overlaps: drop the current interval (which ends >= prevEnd)
                removed++;
            } else {
                // Compatible: keep it and advance prevEnd
                prevEnd = intervals[i][1];
            }
        }
        return removed;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting by end time proves you never need to backtrack or compare subsets: whenever two intervals overlap, dropping the one that finishes **later** is always at least as good as dropping the one that finishes earlier.",
        alternatives: [
          "**Greedy by start time alone:** Fails on `[[1, 100], [2, 3], [4, 5]]` unless you explicitly keep `prevEnd = Math.min(prevEnd, curr[1])` when overlapping (which actually works too!).",
          "**Greedy by shortest length:** Fails on `[[1, 5], [4, 6], [5, 9]]` — picking `[4, 6]` blocks BOTH `[1, 5]` and `[5, 9]`."
        ],
        honestNote:
          "Sorting by `start` works *only* if, on overlap, you update `prevEnd = Math.min(prevEnd, intervals[i][1])` (explicitly discarding whichever interval ends later). Sorting by `end` makes that choice automatic and easier to explain!"
      },
      dryRun: {
        setup: "Trace on `[[1, 2], [2, 3], [3, 4], [1, 3]]` → sorted by end: `[[1, 2], [2, 3], [1, 3], [3, 4]]`.",
        columns: ["Step", "Interval", "`prevEnd`", "`start < prevEnd`?", "Action"],
        rows: [
          ["Init", "`[1, 2]`", "2", "—", "Keep first"],
          ["1", "`[2, 3]`", "2", "`2 < 2` → false", "Keep; `prevEnd = 3`"],
          ["2", "`[1, 3]`", "3", "`1 < 3` → true", "Remove (`removed = 1`)"],
          ["3", "`[3, 4]`", "3", "`3 < 3` → false", "Keep; `prevEnd = 4`"]
        ],
        result: "Returns `1`."
      },
      edgeCases: [
        "All identical intervals `[[1, 2], [1, 2], [1, 2]]` → keeps 1, removes `2`.",
        "Touching chain `[[1, 2], [2, 3], [3, 4]]` → `<` treats touching as non-overlapping → returns `0`.",
        "One giant interval covering all others `[[1, 100], [2, 3], [4, 5]]` → sorting by end puts `[1, 100]` last and removes only `1`."
      ],
      commonMistake:
        "Sorting by `start` and forgetting to keep the smaller `end`, or writing `<=` instead of `<` (wrongly removing back-to-back intervals)."
    },

    /* ========================= QUESTION 162 ========================= */
    {
      number: 162,
      title: "Interval List Intersections",
      difficulty: "Medium",
      statement:
        "You are given two lists of closed intervals, `firstList` and `secondList`. Each list is pairwise **disjoint** and in **sorted order**. Return the **intersection** of these two interval lists (including single-point intersections like `[5, 5]` when one ends at `5` and the other starts at `5`).",
      example:
        "Input:\n  firstList  = [[0, 2], [5, 10], [13, 23], [24, 25]]\n  secondList = [[1, 5], [8, 12], [15, 24], [25, 26]]\nOutput: [[1, 2], [5, 5], [8, 10], [15, 23], [24, 24], [25, 25]]",
      constraints: [
        "`0 <= firstList.length, secondList.length <= 1000`",
        "`0 <= start < end <= 10^9`",
        "Each list is individually sorted and disjoint."
      ],
      howToThink: [
        "**Write down the universal intersection formula for two intervals `A` and `B`:**\n`lo = Math.max(A[0], B[0])`\n`hi = Math.min(A[1], B[1])`\nThey overlap if and only if **`lo <= hi`** — and when they do, their intersection is literally `[lo, hi]`!",
        "**Use two pointers `i` and `j` (just like merging two sorted arrays):** Compare `firstList[i]` and `secondList[j]`.",
        "**Which pointer should move forward?** Always advance the pointer whose interval **ends first** (`firstList[i][1] < secondList[j][1] ? i++ : j++`). Why? Because the earlier-ending interval can never overlap any *later* interval in the other list!"
      ],
      bruteForce: {
        approach:
          "Compare every interval in `firstList` against every interval in `secondList` using the `[max(start), min(end)]` formula, adding every valid intersection where `lo <= hi`.",
        time: "O(m * n)",
        space: "O(1) extra (excluding output)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public int[][] intervalIntersection(int[][] firstList, int[][] secondList) {
        List<int[]> result = new ArrayList<>();
        for (int[] a : firstList) {
            for (int[] b : secondList) {
                int lo = Math.max(a[0], b[0]);
                int hi = Math.min(a[1], b[1]);
                if (lo <= hi) {
                    result.add(new int[] { lo, hi });
                }
            }
        }
        return result.toArray(new int[result.size()][]);
    }
}`
      },
      optimal: {
        approach:
          "Keep two pointers `i = 0`, `j = 0`. At each step compute `lo = Math.max(firstList[i][0], secondList[j][0])` and `hi = Math.min(firstList[i][1], secondList[j][1])`. If `lo <= hi`, record `[lo, hi]`. Then advance whichever pointer has the smaller endpoint (since it is completely finished and cannot overlap future intervals).",
        time: "O(m + n)",
        space: "O(1) extra (excluding output)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public int[][] intervalIntersection(int[][] firstList, int[][] secondList) {
        List<int[]> result = new ArrayList<>();
        int i = 0;
        int j = 0;

        while (i < firstList.length && j < secondList.length) {
            int lo = Math.max(firstList[i][0], secondList[j][0]);
            int hi = Math.min(firstList[i][1], secondList[j][1]);

            if (lo <= hi) {
                result.add(new int[] { lo, hi });
            }

            if (firstList[i][1] < secondList[j][1]) {
                i++;
            } else {
                j++;
            }
        }
        return result.toArray(new int[result.size()][]);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Because both lists are already sorted and disjoint, advancing the earlier-ending pointer eliminates `O(m * n)` impossible pairs — each interval is discarded as soon as nothing further in the other list can touch it.",
        alternatives: [
          "**Brute force double loop (`O(m * n)`):** Wastes time checking `[0, 2]` against `[15, 24]` and `[25, 26]`.",
          "**Combining both lists and sorting:** Loses which interval came from which list (you could still intersect overlapping adjacent pairs, though it costs `O((m+n) log(m+n))` instead of `O(m+n)`)."
        ],
        honestNote:
          "What if both intervals end at the exact same value (`firstList[i][1] == secondList[j][1]`)? The `else` branch advances `j++`, and on the next iteration `secondList[j]` starts strictly past `firstList[i][1]` (since lists are disjoint), so `i` advances next — or you can even advance both!"
      },
      dryRun: {
        setup: "Trace first 4 steps on `firstList = [[0, 2], [5, 10]]`, `secondList = [[1, 5], [8, 12]]`.",
        columns: ["`(i, j)`", "Pair", "`[lo, hi]`", "Added?", "Advance"],
        rows: [
          ["`(0, 0)`", "`[0,2]` & `[1,5]`", "`[1, 2]`", "Yes", "`2 < 5` → `i = 1`"],
          ["`(1, 0)`", "`[5,10]` & `[1,5]`", "`[5, 5]`", "Yes", "`10 < 5` false → `j = 1`"],
          ["`(1, 1)`", "`[5,10]` & `[8,12]`", "`[8, 10]`", "Yes", "`10 < 12` → `i = 2` (done)"]
        ],
        result: "Returns `[[1, 2], [5, 5], [8, 10]]`."
      },
      edgeCases: [
        "Either list is empty → `while` loop never executes; returns `[]`.",
        "Single-point touch `[0, 5]` and `[5, 10]` → `lo = 5, hi = 5`, `lo <= hi` adds `[5, 5]`.",
        "Completely disjoint lists `[[0, 2]]` and `[[5, 8]]` → returns `[]`."
      ],
      commonMistake:
        "Using `lo < hi` instead of `lo <= hi` (missing single-point intersections like `[5, 5]`), or advancing the pointer with the smaller *start* instead of the smaller *end*."
    },

    /* ========================= QUESTION 163 ========================= */
    {
      number: 163,
      title: "Remove Covered Intervals",
      difficulty: "Medium",
      statement:
        "Given an array `intervals` where `intervals[i] = [l, r]` represents `[l, r)`, remove all intervals that are **covered** by another interval in the list. Interval `[a, b)` is covered by `[c, d)` if and only if **`c <= a` and `b <= d`**. Return the number of **remaining** intervals.",
      example:
        "Input:  intervals = [[1, 4], [3, 6], [2, 8]]\nOutput: 2\n\nExplanation: [3, 6] is covered by [2, 8], so [1, 4] and [2, 8] remain.",
      constraints: [
        "`1 <= intervals.length <= 1000`",
        "`intervals[i].length == 2`",
        "`0 <= l < r <= 10^5`",
        "All intervals are unique."
      ],
      howToThink: [
        "**Sort by `start` ascending so any potential cover arrives earlier.** Once `c <= a` is guaranteed by sort order, checking if `[a, b)` is covered collapses to one question: **`b <= maxEnd`** (where `maxEnd` is the largest end seen so far)!",
        "**Spot the tie-breaker trap!** What if two intervals share the same start, like `[1, 2]` and `[1, 4]`? If `[1, 2]` comes first, we count `[1, 2]` AND later count `[1, 4]` — wrong! `[1, 4]` covers `[1, 2]`!",
        "**Fix the tie-breaker cleanly:** Sort by `start` ascending, and on ties sort by **`end` descending** (`Integer.compare(b[1], a[1])`). Now `[1, 4]` always arrives before `[1, 2]` and swallows it automatically!"
      ],
      bruteForce: {
        approach:
          "For each interval `i`, check every other interval `j` (`j != i`) to see if `intervals[j][0] <= intervals[i][0] && intervals[i][1] <= intervals[j][1]`. Count how many intervals are never covered by any other.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int removeCoveredIntervals(int[][] intervals) {
        int remaining = 0;
        for (int i = 0; i < intervals.length; i++) {
            boolean covered = false;
            for (int j = 0; j < intervals.length; j++) {
                if (i != j && intervals[j][0] <= intervals[i][0]
                           && intervals[i][1] <= intervals[j][1]) {
                    covered = true;
                    break;
                }
            }
            if (!covered) remaining++;
        }
        return remaining;
    }
}`
      },
      optimal: {
        approach:
          "Sort `intervals` by `start` ascending, breaking ties by `end` **descending**. Walk once tracking `maxEnd = -1` and `remaining = 0`. Whenever `interval[1] > maxEnd`, this interval extends past every earlier interval so it cannot be covered — increment `remaining` and update `maxEnd = interval[1]`.",
        time: "O(n log n)",
        space: "O(log n) to O(n) for sort",
        code: `import java.util.Arrays;

class Solution {
    public int removeCoveredIntervals(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> {
            if (a[0] != b[0]) return Integer.compare(a[0], b[0]);
            return Integer.compare(b[1], a[1]); // end DESCENDING on start ties!
        });

        int remaining = 0;
        int maxEnd = -1;

        for (int[] interval : intervals) {
            if (interval[1] > maxEnd) {
                remaining++;
                maxEnd = interval[1];
            }
        }
        return remaining;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The two-key sort (start ascending, end descending) turns a two-condition check against all other intervals (`c <= a && b <= d`) into a single comparison against a running `maxEnd`.",
        alternatives: [
          "**Brute force pairs (`O(n²)`):** Works for `n = 1000`, though `O(n log n)` scales effortlessly to `n = 10^5` and is actually shorter to write.",
          "**Sorting by start ascending, end ascending:** Fails on ties like `[[1, 2], [1, 4]]` unless you manually replace the previous kept interval."
        ],
        honestNote:
          "Wait — could a tie-breaking edge case break if intervals had identical `[l, r]` duplicates? Constraints say all intervals are unique, and even if duplicates existed, the second copy would have `interval[1] == maxEnd` (not `>`), so it would correctly be treated as covered!"
      },
      dryRun: {
        setup: "Trace on `[[1, 2], [1, 4], [3, 4], [2, 8]]` → sorted `[[1, 4], [1, 2], [2, 8], [3, 4]]`.",
        columns: ["Step", "Interval", "`maxEnd` before", "`end > maxEnd`?", "Action"],
        rows: [
          ["1", "`[1, 4]`", "-1", "`4 > -1` → Yes", "`remaining = 1`, `maxEnd = 4`"],
          ["2", "`[1, 2]`", "4", "`2 > 4` → No", "Covered by `[1, 4]`! Skip."],
          ["3", "`[2, 8]`", "4", "`8 > 4` → Yes", "`remaining = 2`, `maxEnd = 8`"],
          ["4", "`[3, 4]`", "8", "`4 > 8` → No", "Covered by `[2, 8]`! Skip."]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "Same start time `[[1, 2], [1, 4]]` → descending end puts `[1, 4]` first → returns `1`.",
        "Same end time `[[1, 4], [2, 4]]` → `[1, 4]` has smaller start, comes first, `4 > 4` is `false` → returns `1`.",
        "Single interval `[[0, 10]]` → `10 > -1` → returns `1`."
      ],
      commonMistake:
        "Sorting by `end` ascending on start ties (instead of descending), which double-counts `[1, 2]` before discovering `[1, 4]` covers it."
    },

    /* ========================= QUESTION 164 ========================= */
    {
      number: 164,
      title: "Minimum Number of Arrows to Burst Balloons",
      difficulty: "Medium",
      statement:
        "Some spherical balloons are taped to a flat wall. Each balloon is represented as an interval `points[i] = [xstart, xend]` of its horizontal span. An arrow shot vertically at position `x` bursts every balloon with `xstart <= x <= xend`. Return the **minimum number of arrows** needed to burst all balloons.",
      example:
        "Input:  points = [[10, 16], [2, 8], [1, 6], [7, 12]]\nOutput: 2\n\nExplanation: Shoot one arrow at x = 6 (bursts [2, 8] and [1, 6]) and another at x = 11 (bursts [10, 16] and [7, 12]).",
      constraints: [
        "`1 <= points.length <= 10^5`",
        "`points[i].length == 2`",
        "`-2^31 <= xstart < xend <= 2^31 - 1`"
      ],
      howToThink: [
        "**Notice this is the twin of *Non-overlapping Intervals*!** Every arrow can burst one group of mutually overlapping balloons — so minimizing arrows equals maximizing how many disjoint balloons exist!",
        "**Think greedily about the leftmost ending balloon:** To burst the balloon that ends earliest at `xend`, shoot your arrow **as far right as possible** inside it — right at `arrowPos = xend`! That guarantees bursting it while maximizing overlap with any upcoming balloons.",
        "**Watch two classic gotchas:**\n1. **Touching endpoints burst together:** `xstart <= arrowPos` bursts the balloon! So only shoot a new arrow when **`points[i][0] > arrowPos`**.\n2. **Comparator overflow:** Coordinates span the *entire* 32-bit `int` range `[-2^31, 2^31 - 1]`! Writing `a[1] - b[1]` **silently overflows and produces wrong sorts** — you MUST use `Integer.compare(a[1], b[1])`."
      ],
      bruteForce: {
        approach:
          "Recursively try shooting an arrow at the right endpoint of any unburst balloon, marking every balloon hit by that arrow, and explore all remaining unburst balloons to find the minimum arrow count.",
        time: "O(2^n)",
        space: "O(n)",
        code: `class Solution {
    // Conceptual brute force: try subsets of arrow positions from xend values
    public int findMinArrowShots(int[][] points) {
        boolean[] burst = new boolean[points.length];
        return solve(points, burst, 0);
    }

    private int solve(int[][] points, boolean[] burst, int doneCount) {
        if (doneCount == points.length) return 0;

        int best = points.length;
        for (int i = 0; i < points.length; i++) {
            if (burst[i]) continue;
            int arrowX = points[i][1];
            boolean[] next = burst.clone();
            int newlyBurst = 0;
            for (int j = 0; j < points.length; j++) {
                if (!next[j] && points[j][0] <= arrowX && arrowX <= points[j][1]) {
                    next[j] = true;
                    newlyBurst++;
                }
            }
            best = Math.min(best, 1 + solve(points, next, doneCount + newlyBurst));
        }
        return best;
    }
}`
      },
      optimal: {
        approach:
          "Sort `points` by `xend` ascending using `Integer.compare(a[1], b[1])`. Fire the first arrow at `arrowPos = points[0][1]` (`arrows = 1`). For each remaining balloon: if `points[i][0] > arrowPos`, the current arrow misses it, so fire a new arrow at `points[i][1]` and increment `arrows`.",
        time: "O(n log n)",
        space: "O(log n) to O(n) for sort",
        code: `import java.util.Arrays;

class Solution {
    public int findMinArrowShots(int[][] points) {
        if (points.length == 0) return 0;

        // MUST use Integer.compare — coords span full 32-bit int range!
        Arrays.sort(points, (a, b) -> Integer.compare(a[1], b[1]));

        int arrows = 1;
        int arrowPos = points[0][1];

        for (int i = 1; i < points.length; i++) {
            if (points[i][0] > arrowPos) {
                arrows++;
                arrowPos = points[i][1];
            }
        }
        return arrows;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting by right endpoint proves you never need to try multiple arrow placements: placing the arrow at the earliest unburst `xend` strictly dominates placing it anywhere farther left.",
        alternatives: [
          "**Sorting by `start` ascending:** Also works in `O(n log n)` if you shrink `arrowPos = Math.min(arrowPos, points[i][1])` on every overlapping balloon.",
          "**Brute-force arrow combinations:** Exponential and completely impractical for `n = 10^5`."
        ],
        honestNote:
          "This exact problem is famous for catching candidates who write `(a, b) -> a[1] - b[1]`. LeetCode literally includes `[[-2147483646, -2147483645], [2147483646, 2147483647]]` to break subtraction comparators!"
      },
      dryRun: {
        setup: "Trace on `[[10, 16], [2, 8], [1, 6], [7, 12]]` → sorted by end: `[[1, 6], [2, 8], [7, 12], [10, 16]]`.",
        columns: ["Step", "Balloon", "`arrowPos`", "`start > arrowPos`?", "Action"],
        rows: [
          ["Init", "`[1, 6]`", "6", "—", "Shoot arrow #1 at `x = 6`"],
          ["1", "`[2, 8]`", "6", "`2 > 6` → false", "Burst by arrow #1!"],
          ["2", "`[7, 12]`", "6", "`7 > 6` → true", "Shoot arrow #2 at `x = 12`"],
          ["3", "`[10, 16]`", "12", "`10 > 12` → false", "Burst by arrow #2!"]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "Extreme 32-bit coordinates `[[-2147483646, -2147483645], [2147483646, 2147483647]]` → `Integer.compare` avoids overflow and returns `2`.",
        "Touching balloons `[[1, 2], [2, 3], [3, 4], [4, 5]]` → arrow at `2` bursts `[1, 2]` and `[2, 3]`; arrow at `4` bursts `[3, 4]` and `[4, 5]` → returns `2`.",
        "Single balloon `[[5, 10]]` → returns `1`."
      ],
      commonMistake:
        "Writing `a[1] - b[1]` in the comparator (integer overflow on extreme negative/positive inputs!), or checking `>=` instead of `>` (missing that touching endpoints burst together)."
    },

    /* ========================= QUESTION 165 ========================= */
    {
      number: 165,
      title: "Largest Number",
      difficulty: "Medium",
      statement:
        "Given a list of non-negative integers `nums`, arrange them such that they form the **largest number** and return it as a **string** (since the result may be very large).",
      example:
        "Input:  nums = [3, 30, 34, 5, 9]\nOutput: \"9534330\"\n\nExplanation: Putting 3 before 30 gives \"330\", which beats \"303\".",
      constraints: [
        "`1 <= nums.length <= 100`",
        "`0 <= nums[i] <= 10^9`"
      ],
      howToThink: [
        "**Notice why normal numeric or lexicographic sort fails:** Numeric sort puts `30` before `3` (`303 < 330`). Plain string sort *also* puts `\"30\"` before `\"3\"` (`\"30\" > \"3\"` lexicographically because it is longer!).",
        "**Ask the direct pairwise question:** Given two strings `a` and `b`, which order produces the bigger combined number: **`a + b`** or **`b + a`**? For `\"3\"` and `\"30\"`, `\"330\" > \"303\"`, so `\"3\"` MUST come before `\"30\"`!",
        "**Sort with `(a, b) -> (b + a).compareTo(a + b)`** — that puts whichever combination is lexicographically larger first! (Note: since `a + b` and `b + a` always have the **exact same length**, lexicographic comparison matches numeric comparison 100%.)",
        "**Don't forget the all-zeros trap:** If `nums = [0, 0]`, concatenating gives `\"00\"` — check `if (parts[0].equals(\"0\")) return \"0\";`!"
      ],
      bruteForce: {
        approach:
          "Generate all `n!` permutations of `nums`, concatenate each into a string, and keep the lexicographically largest string (trimming leading zeros).",
        time: "O(n! * n)",
        space: "O(n)",
        code: `class Solution {
    private String best = "0";

    public String largestNumber(int[] nums) {
        String[] parts = new String[nums.length];
        for (int i = 0; i < nums.length; i++) parts[i] = String.valueOf(nums[i]);
        permute(parts, 0);
        return best;
    }

    private void permute(String[] parts, int idx) {
        if (idx == parts.length) {
            StringBuilder sb = new StringBuilder();
            for (String p : parts) sb.append(p);
            String candidate = sb.toString();
            if (candidate.startsWith("0")) candidate = "0";
            if (candidate.compareTo(best) > 0) best = candidate;
            return;
        }
        for (int i = idx; i < parts.length; i++) {
            swap(parts, idx, i);
            permute(parts, idx + 1);
            swap(parts, idx, i);
        }
    }

    private void swap(String[] a, int i, int j) {
        String tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
}`
      },
      optimal: {
        approach:
          "Convert every integer to a `String`. Sort using the custom comparator `(a, b) -> (b + a).compareTo(a + b)`. After sorting, if the very first element is `\"0\"`, the entire array is zeros — return `\"0\"`. Otherwise join all strings with a `StringBuilder`.",
        time: "O(n log n * L) where L is max digit length (~10)",
        space: "O(n * L)",
        code: `import java.util.Arrays;

class Solution {
    public String largestNumber(int[] nums) {
        String[] parts = new String[nums.length];
        for (int i = 0; i < nums.length; i++) {
            parts[i] = String.valueOf(nums[i]);
        }

        // Order b before a if (b + a) > (a + b)
        Arrays.sort(parts, (a, b) -> (b + a).compareTo(a + b));

        // Guard against inputs like [0, 0] -> "0" instead of "00"
        if (parts[0].equals("0")) {
            return "0";
        }

        StringBuilder sb = new StringBuilder();
        for (String p : parts) {
            sb.append(p);
        }
        return sb.toString();
    }
}`
      },
      whyThisPattern: {
        removes:
          "The pairwise concatenation comparator defines a valid strict weak ordering (it is transitive!), letting a standard `O(n log n)` sort replace exploring `O(n!)` permutations.",
        alternatives: [
          "**Numeric sort:** Completely wrong (`[3, 30, 34]` gives `34303` instead of `34330`).",
          "**Plain string descending sort:** Fails whenever one string is a prefix of another (`\"30\"` vs `\"3\"` or `\"12\"` vs `\"121\"`)."
        ],
        honestNote:
          "Wait — why can we check `if (parts[0].equals(\"0\")) return \"0\";` instead of looping? Because every number is non-negative! Since `\"0\"` loses to every non-zero digit `'1'..'9'`, `\"0\"` can only end up at index `0` if **every** element in `nums` is `0`."
      },
      dryRun: {
        setup: "Trace comparator decisions on `nums = [3, 30, 34, 5, 9]`.",
        columns: ["Comparison", "`a + b`", "`b + a`", "Winner first"],
        rows: [
          ["`\"3\"` vs `\"30\"`", "`\"330\"`", "`\"303\"`", "`\"3\"`"],
          ["`\"3\"` vs `\"34\"`", "`\"334\"`", "`\"343\"`", "`\"34\"`"],
          ["`\"34\"` vs `\"5\"`", "`\"345\"`", "`\"534\"`", "`\"5\"`"],
          ["`\"5\"` vs `\"9\"`", "`\"59\"`", "`\"95\"`", "`\"9\"`"]
        ],
        result: "Sorted order: `[\"9\", \"5\", \"34\", \"3\", \"30\"]` → returns `\"9534330\"`."
      },
      edgeCases: [
        "All zeros `[0, 0, 0]` → `parts[0].equals(\"0\")` returns `\"0\"` instead of `\"000\"`.",
        "Prefix numbers `[12, 121]` → `\"12121\"` vs `\"12112\"` → returns `\"12121\"`.",
        "Single large element `[1000000000]` → returns `\"1000000000\"`."
      ],
      commonMistake:
        "Returning `\"00\"` for `[0, 0]`, or writing `(a + b).compareTo(b + a)` instead of `(b + a).compareTo(a + b)` (which produces the **smallest** number instead of the largest)."
    },

    /* ========================= QUESTION 166 ========================= */
    {
      number: 166,
      title: "Custom Sort String",
      difficulty: "Medium",
      statement:
        "You are given two strings `order` and `s`. All characters of `order` are **unique** and were sorted in some custom order. Permute the characters of `s` so that they match the order that `order` was sorted. Characters in `s` that do **not** appear in `order` can be placed at any position. Return any valid permutation of `s`.",
      example:
        "Input:  order = \"cba\", s = \"abcd\"\nOutput: \"cbad\"\n\nExplanation: 'c', 'b', 'a' follow order's sequence, and 'd' can sit anywhere.",
      constraints: [
        "`1 <= order.length <= 26`",
        "`1 <= s.length <= 200`",
        "`order` and `s` consist only of lowercase English letters `'a'`–`'z'`.",
        "All characters in `order` are unique."
      ],
      howToThink: [
        "**Look at the alphabet constraint:** Only lowercase `'a'`–`'z'`! Whenever you hear *\"sort characters according to a custom order\"*, think **Counting Sort (`int[26]`)** before reaching for a comparator!",
        "**Follow the exact two-step recipe:**\n1. Count every character of `s` in `int[26] freq`.\n2. Walk through `order` left-to-right and append each character `freq[c - 'a']` times (zeroing `freq[c - 'a']`).\n3. Walk `'a'` to `'z'` and append whatever leftover characters still have `freq > 0`.",
        "**Compare with comparator sorting:** Writing a custom `Character[]` comparator works in `O(n log n)` (and is useful if the alphabet were arbitrary Unicode), while `int[26]` gives clean, fast `O(m + n)` time!"
      ],
      bruteForce: {
        approach:
          "Record each character's rank from `order` in an `int[26]` array (defaulting absent chars to `26`). Box `s` into `Character[]`, sort using the rank array, and rebuild the string.",
        time: "O(m + n log n)",
        space: "O(n)",
        code: `import java.util.Arrays;

class Solution {
    public String customSortString(String order, String s) {
        int[] rank = new int[26];
        Arrays.fill(rank, 26);
        for (int i = 0; i < order.length(); i++) {
            rank[order.charAt(i) - 'a'] = i;
        }

        Character[] chars = new Character[s.length()];
        for (int i = 0; i < s.length(); i++) {
            chars[i] = s.charAt(i);
        }

        Arrays.sort(chars, (a, b) -> Integer.compare(rank[a - 'a'], rank[b - 'a']));

        StringBuilder sb = new StringBuilder(chars.length);
        for (char c : chars) sb.append(c);
        return sb.toString();
    }
}`
      },
      optimal: {
        approach:
          "Count character frequencies of `s` inside `int[26] freq`. Iterate through `order`, appending each character as many times as it occurred in `s` and resetting its count to `0`. Then iterate through `0..25` and append any remaining characters.",
        time: "O(m + n) where m = order.length, n = s.length",
        space: "O(n) for output StringBuilder (O(1) extra for `int[26]`)",
        code: `class Solution {
    public String customSortString(String order, String s) {
        int[] freq = new int[26];
        for (int i = 0; i < s.length(); i++) {
            freq[s.charAt(i) - 'a']++;
        }

        StringBuilder sb = new StringBuilder(s.length());

        // Phase 1: characters specified in order
        for (int i = 0; i < order.length(); i++) {
            char c = order.charAt(i);
            int idx = c - 'a';
            while (freq[idx] > 0) {
                sb.append(c);
                freq[idx]--;
            }
        }

        // Phase 2: remaining characters not in order
        for (int i = 0; i < 26; i++) {
            char c = (char) ('a' + i);
            while (freq[i] > 0) {
                sb.append(c);
                freq[i]--;
            }
        }

        return sb.toString();
    }
}`
      },
      whyThisPattern: {
        removes:
          "Counting Sort skips `Character` boxing and `O(n log n)` comparison sorting altogether, placing every character directly into its custom-order bucket in linear `O(m + n)` time.",
        alternatives: [
          "**`Character[]` + rank comparator (`O(n log n)`):** A great fallback when the character set is full Unicode instead of `'a'`–`'z'`.",
          "**Nested loops scanning `s` for each char in `order`:** `O(m * n)` and harder to handle leftover characters cleanly."
        ],
        honestNote:
          "Notice how this is literally the character version of *Relative Sort Array* (Q155)! Recognizing shared patterns across problems makes interviews feel twice as easy."
      },
      dryRun: {
        setup: "Trace on `order = \"bcafg\"`, `s = \"abcd\"`.",
        columns: ["Phase", "Character", "Count before", "Appended", "`sb` after"],
        rows: [
          ["Count", "`s = \"abcd\"`", "`a→1, b→1, c→1, d→1`", "—", "`\"\"`"],
          ["1", "`'b'`", "1", "`\"b\"`", "`\"b\"`"],
          ["1", "`'c'`", "1", "`\"c\"`", "`\"bc\"`"],
          ["1", "`'a'`", "1", "`\"a\"`", "`\"bca\"`"],
          ["1", "`'f', 'g'`", "0", "—", "`\"bca\"`"],
          ["2", "`'d'`", "1", "`\"d\"`", "`\"bcad\"`"]
        ],
        result: "Returns `\"bcad\"`."
      },
      edgeCases: [
        "Characters in `order` missing from `s` → `while (freq[idx] > 0)` runs 0 times cleanly.",
        "Duplicates in `s` (e.g., `order = \"cba\"`, `s = \"aabcc\"`) → emits all copies together: `\"ccbaa\"`.",
        "No overlap between `order` and `s` → Phase 1 emits nothing, Phase 2 returns `s` sorted alphabetically."
      ],
      commonMistake:
        "Forgetting to decrement `freq[idx]` in Phase 1 (causing Phase 2 to duplicate characters that were already emitted), or assuming every character in `order` must exist in `s`."
    },

    /* ========================= QUESTION 167 ========================= */
    {
      number: 167,
      title: "Maximum Gap",
      difficulty: "Hard",
      statement:
        "Given an integer array `nums`, return the **maximum difference between two successive elements in its sorted form**. If the array contains less than two elements, return `0`. You must write an algorithm that runs in **linear time `O(n)`** and uses **linear extra space `O(n)`**.",
      example:
        "Input:  nums = [3, 6, 9, 1]\nOutput: 3\n\nExplanation: The sorted form is [1, 3, 6, 9]. Successive gaps are 2, 3, and 3, so the maximum gap is 3.",
      constraints: [
        "`1 <= nums.length <= 10^5`",
        "`0 <= nums[i] <= 10^9`"
      ],
      howToThink: [
        "**Start with the obvious baseline:** Sort `nums` in `O(n log n)` and scan adjacent differences. That fails the `O(n)` requirement — so how can we find the biggest gap *without* fully sorting?",
        "**Use the Pigeonhole Principle!** Suppose `n` numbers span from `min` to `max`. There are `n - 1` gaps between them in sorted order. Their *average* gap size is `gap = (max - min) / (n - 1)`.",
        "**The magic consequence:** The **maximum** gap must be **at least** `gap`! So if we divide `[min, max]` into buckets of size `bucketSize = Math.max(1, (max - min) / (n - 1))`, then two numbers inside the *same* bucket can differ by at most `bucketSize - 1` — which can **never** be the maximum gap!",
        "**Therefore, we only need each bucket's `bucketMin` and `bucketMax`!** Walk across non-empty buckets once and compare `currBucketMin - prevBucketMax`."
      ],
      bruteForce: {
        approach:
          "Sort the array with `Arrays.sort(nums)` and take the maximum of `nums[i] - nums[i - 1]` across all adjacent pairs. Clean and correct, but violates the `O(n)` time requirement.",
        time: "O(n log n)",
        space: "O(log n) to O(n) for sort",
        code: `import java.util.Arrays;

class Solution {
    public int maximumGap(int[] nums) {
        if (nums.length < 2) return 0;
        Arrays.sort(nums);

        int maxGap = 0;
        for (int i = 1; i < nums.length; i++) {
            maxGap = Math.max(maxGap, nums[i] - nums[i - 1]);
        }
        return maxGap;
    }
}`
      },
      optimal: {
        approach:
          "Find `minVal` and `maxVal` in one pass. If `minVal == maxVal`, return `0`. Set `bucketSize = Math.max(1, (maxVal - minVal) / (n - 1))` and `bucketCount = (maxVal - minVal) / bucketSize + 1`. Track only `bucketMin[b]`, `bucketMax[b]`, and `used[b]` for each bucket. Finally, scan buckets from left to right tracking `prevMax`, updating `maxGap = Math.max(maxGap, bucketMin[b] - prevMax)` for every non-empty bucket.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.Arrays;

class Solution {
    public int maximumGap(int[] nums) {
        int n = nums.length;
        if (n < 2) return 0;

        int minVal = nums[0];
        int maxVal = nums[0];
        for (int num : nums) {
            minVal = Math.min(minVal, num);
            maxVal = Math.max(maxVal, num);
        }
        if (minVal == maxVal) return 0;

        long range = (long) maxVal - minVal;
        int bucketSize = (int) Math.max(1L, range / (n - 1));
        int bucketCount = (int) (range / bucketSize) + 1;

        int[] bucketMin = new int[bucketCount];
        int[] bucketMax = new int[bucketCount];
        boolean[] used = new boolean[bucketCount];
        Arrays.fill(bucketMin, Integer.MAX_VALUE);
        Arrays.fill(bucketMax, Integer.MIN_VALUE);

        for (int num : nums) {
            int idx = (int) (((long) num - minVal) / bucketSize);
            used[idx] = true;
            bucketMin[idx] = Math.min(bucketMin[idx], num);
            bucketMax[idx] = Math.max(bucketMax[idx], num);
        }

        int maxGap = 0;
        int prevMax = minVal;
        for (int b = 0; b < bucketCount; b++) {
            if (!used[b]) continue;
            maxGap = Math.max(maxGap, bucketMin[b] - prevMax);
            prevMax = bucketMax[b];
        }
        return maxGap;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Bucket Sort + Pigeonhole Principle completely removes the need to sort elements *inside* any bucket: the answer is guaranteed to live *between* buckets (`bucketMin[curr] - bucketMax[prev]`).",
        alternatives: [
          "**`Arrays.sort` (`O(n log n)`):** Fails the explicit `O(n)` requirement.",
          "**Standard Counting/Boolean array `[0..10^9]`:** Requires ~1 GB of memory and times out scanning `10^9` slots.",
          "**Radix Sort (base 10 or base 256):** Also runs in `O(d * n)` (effectively `O(n)` for 32-bit integers) and is a completely valid alternative to mention!"
        ],
        honestNote:
          "Wait — why can `bucketCount` be `O(n)` even when `maxVal - minVal = 10^9`? Because `bucketSize = (maxVal - minVal) / (n - 1)`, so dividing `range` by `bucketSize` produces at most `2 * n` buckets! (When `range < n - 1`, `bucketSize = 1` and `bucketCount <= n`.)"
      },
      dryRun: {
        setup: "Trace on `nums = [1, 3, 100]` (`n=3, min=1, max=100, range=99, bucketSize=49, bucketCount=3`).",
        columns: ["Step / Bucket", "Values mapped", "`[bucketMin, bucketMax]`", "Gap `min - prevMax`", "`prevMax` after"],
        rows: [
          ["Bucket 0 (`[1..49]`)", "`1, 3`", "`[1, 3]`", "`1 - 1 = 0`", "3"],
          ["Bucket 1 (`[50..98]`)", "*(empty)*", "—", "Skip", "3"],
          ["Bucket 2 (`[99..147]`)", "`100`", "`[100, 100]`", "`100 - 3 = 97`", "100"]
        ],
        result: "Returns `97`."
      },
      edgeCases: [
        "Fewer than 2 elements `[42]` → returns `0`.",
        "All elements equal `[7, 7, 7, 7]` → `minVal == maxVal` guard returns `0` immediately (preventing `bucketSize = 0` division by zero!).",
        "Dense range smaller than `n - 1` like `[1, 1, 2, 2, 3]` → `Math.max(1L, ...)` clamps `bucketSize` to `1` safely."
      ],
      commonMistake:
        "Forgetting `if (minVal == maxVal) return 0;` or `Math.max(1, ...)` for `bucketSize` (causing `ArithmeticException: / by zero`), or comparing `bucketMax[b] - bucketMin[b]` instead of *cross-bucket* gaps `bucketMin[b] - prevMax`."
    },

    /* ========================= QUESTION 168 ========================= */
    {
      number: 168,
      title: "Reverse Pairs",
      difficulty: "Hard",
      statement:
        "Given an integer array `nums`, return the number of **reverse pairs** in the array. A reverse pair is a pair `(i, j)` such that:\n- `0 <= i < j < nums.length`, and\n- **`nums[i] > 2 * nums[j]`**.",
      example:
        "Input:  nums = [1, 3, 2, 3, 1]\nOutput: 2\n\nExplanation: The reverse pairs are (1, 4) -> 3 > 2*1 and (3, 4) -> 3 > 2*1.",
      constraints: [
        "`1 <= nums.length <= 5 * 10^4`",
        "`-2^31 <= nums[i] <= 2^31 - 1`"
      ],
      howToThink: [
        "**Notice the classic divide-and-conquer split:** Every pair `(i, j)` with `i < j` is either:\n1. Both inside the left half `[left..mid]`,\n2. Both inside the right half `[mid+1..right]`, or\n3. **Cross pair:** `i` in the left half and `j` in the right half!",
        "**Why Merge Sort works magic here:** Once the left half and right half are individually sorted in ascending order, counting cross pairs takes **linear `O(n)` time with two pointers**! As `i` moves right (`nums[i]` grows), the pointer `j` marking the first element in the right half where `nums[i] <= 2 * nums[j]` **only ever moves right**!",
        "**Spot the two critical gotchas:**\n1. **Count BEFORE merging** in a dedicated two-pointer loop — you cannot mix `nums[i] > 2 * nums[j]` directly into the `merge` `nums[i] <= nums[j]` check (unlike normal inversions).\n2. **Prevent 32-bit overflow!** Values reach `±2^31`, so `2 * nums[j]` overflows `int` — always compare **`(long) nums[i] > 2L * nums[j]`**!"
      ],
      bruteForce: {
        approach:
          "Check every pair `(i, j)` with `i < j` using two nested loops, casting to `long` so `2L * nums[j]` cannot overflow.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int reversePairs(int[] nums) {
        int count = 0;
        int n = nums.length;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if ((long) nums[i] > 2L * nums[j]) {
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
          "Run Merge Sort with a single reusable `temp` buffer. At each recursion node `[left..right]`, recursively count & sort left `[left..mid]` and right `[mid+1..right]`. Next, sweep two pointers (`i` across left, `j` advancing monotonically across right while `(long) nums[i] > 2L * nums[j]`), adding `j - (mid + 1)` to `count`. Finally, merge the two halves in standard ascending order.",
        time: "O(n log n)",
        space: "O(n)",
        code: `class Solution {
    public int reversePairs(int[] nums) {
        int[] temp = new int[nums.length];
        return mergeSortAndCount(nums, 0, nums.length - 1, temp);
    }

    private int mergeSortAndCount(int[] nums, int left, int right, int[] temp) {
        if (left >= right) return 0;

        int mid = left + (right - left) / 2;
        int count = 0;
        count += mergeSortAndCount(nums, left, mid, temp);
        count += mergeSortAndCount(nums, mid + 1, right, temp);

        // Count cross pairs BEFORE merging (both halves are already sorted)
        int j = mid + 1;
        for (int i = left; i <= mid; i++) {
            while (j <= right && (long) nums[i] > 2L * nums[j]) {
                j++;
            }
            count += (j - (mid + 1));
        }

        // Standard ascending merge
        merge(nums, left, mid, right, temp);
        return count;
    }

    private void merge(int[] nums, int left, int mid, int right, int[] temp) {
        int i = left;
        int j = mid + 1;
        int k = left;

        while (i <= mid && j <= right) {
            if (nums[i] <= nums[j]) {
                temp[k++] = nums[i++];
            } else {
                temp[k++] = nums[j++];
            }
        }
        while (i <= mid) temp[k++] = nums[i++];
        while (j <= right) temp[k++] = nums[j++];

        for (int p = left; p <= right; p++) {
            nums[p] = temp[p];
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting both halves inside Merge Sort replaces `O(n²)` cross-pair checking with a single monotonic two-pointer sweep per merge level (`O(n)` per level × `log n` levels = `O(n log n)`).",
        alternatives: [
          "**Brute force pairs (`O(n²)`):** Up to `1.25 * 10^9` checks for `n = 5 * 10^4` — times out.",
          "**Counting inside `merge()` like standard inversions:** Fails because `nums[i] <= 2 * nums[j]` and `nums[i] <= nums[j]` split the order differently (especially with negative numbers!)."
        ],
        honestNote:
          "Why does sorting the left and right halves *not* destroy the `i < j` index rule? Because when counting cross pairs, **every** element in `[left..mid]` originally lived at a smaller index than **every** element in `[mid+1..right]`! Reordering *within* each half never changes which side is left and which is right."
      },
      dryRun: {
        setup: "Trace the final cross-pair count on `nums = [1, 3, 2, 3, 1]` with sorted left `[1, 2, 3]` and sorted right `[1, 3]` (`mid = 2`).",
        columns: ["`i`", "`nums[i]`", "`j` advances past", "Added `j - 3`", "Total cross pairs"],
        rows: [
          ["0", "1", "`1 > 2*1` false (`j = 3`)", "0", "0"],
          ["1", "2", "`2 > 2*1` false (`j = 3`)", "0", "0"],
          ["2", "3", "`3 > 2*1` true (`j = 4`), `3 > 2*3` false", "1", "1"]
        ],
        result: "Cross pairs = `1` (`3 > 2*1`). Combined with left half `[1, 3, 2]` (`0` pairs) and right half `[3, 1]` (`1` pair: `3 > 2*1`), total = `0 + 1 + 1 = 2`."
      },
      edgeCases: [
        "Negative numbers `[-5, -5]` → `-5 > 2 * (-5)` is `-5 > -10`, which IS **`true`**! Returns `1`.",
        "Extreme 32-bit overflow `[2147483647, 2147483647, 2147483647]` → `2L * 2147483647` prevents wraparound to `-2` (which would falsely count pairs!) → returns `0`.",
        "Single element `[10]` → returns `0`."
      ],
      commonMistake:
        "Writing `nums[i] > 2 * nums[j]` without casting to `long` (silently overflows on `Integer.MAX_VALUE` / `Integer.MIN_VALUE`), or resetting `j = mid + 1` inside the `for i` loop (which turns the `O(n)` cross-pair sweep back into `O(n²)`!)."
    }
  ]
};

