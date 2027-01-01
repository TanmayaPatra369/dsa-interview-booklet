/* ==========================================================================
   Chapter 14: Heap / Priority Queue (Questions 313–330)
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[14] = {
  intro: {
    whatItIs: [
      "A **Heap** (also called a **Priority Queue**) is a specialized complete binary tree stored cleanly inside an array that lets you **always grab the smallest or largest item in `O(1)` time**, and **insert or remove an item in `O(log n)` time**. Unlike sorting the whole dataset (`O(n log n)`), a heap only does enough work to keep the *most important* element right at the top.",
      "In Java, `PriorityQueue<T>` is a **min-heap by default** — `peek()` and `poll()` always give you the **smallest** element. To build a **max-heap**, pass a reversed comparator like `(a, b) -> Integer.compare(b, a)` or `Collections.reverseOrder()`.",
      "Almost every Heap interview problem boils down to **four reusable patterns**: (1) **Greedy simulation** (repeatedly pop the top 1–2 items, combine/modify, push back); (2) **Top-K with a fixed-size `k` heap** (use a *min-heap* of size `k` to keep the `k` *largest* elements, or a *max-heap* of size `k` to keep the `k` *smallest* elements); (3) **Two Heaps for a running median** (max-heap holds the smaller half, min-heap holds the larger half, sizes differ by at most 1); and (4) **K-Way Merge** (min-heap holds the current frontier — one active element from each of `k` sorted sources)."
    ],
    clues: [
      "The prompt asks for the **k-th largest**, **k-th smallest**, **top k frequent**, or **k closest** items.",
      "Elements arrive **as a stream** (`add(...)` / `findMedian()` / `getNewsFeed()`), and you must maintain the best answer dynamically without re-sorting.",
      "You repeatedly need to **pick the min/max element, modify it, and put it back** (like smashing stones, scheduling tasks, or reorganizing characters).",
      "You are given **`k` sorted lists, arrays, or matrix rows** and need to merge them or explore pairs in sorted order.",
      "The problem involves **active intervals / resources** (like tracking the earliest ending meeting room)."
    ],
    templateSummary:
      "Memorize Java's min-heap / max-heap syntax, the size-k Top-K trick, the balanced Two-Heaps median setup, and the K-Way Merge frontier loop.",
    javaTemplate: `import java.util.*;

class HeapTemplates {
    // Pattern A: Top-K Largest using a MIN-heap of size k (O(n log k))
    public int kthLargest(int[] nums, int k) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>(); // smallest on top
        for (int num : nums) {
            minHeap.offer(num);
            if (minHeap.size() > k) {
                minHeap.poll(); // evict the smallest; keep the k largest
            }
        }
        return minHeap.peek();
    }

    // Pattern B: Max-heap comparator (overflow-safe)
    public PriorityQueue<Integer> createMaxHeap() {
        return new PriorityQueue<>((a, b) -> Integer.compare(b, a));
    }

    // Pattern C: Two Heaps for running median
    static class MedianTracker {
        private final PriorityQueue<Integer> small = new PriorityQueue<>((a, b) -> Integer.compare(b, a)); // max-heap
        private final PriorityQueue<Integer> large = new PriorityQueue<>(); // min-heap

        public void addNum(int num) {
            small.offer(num);
            large.offer(small.poll()); // keep ordering: max(small) <= min(large)
            if (large.size() > small.size()) {
                small.offer(large.poll()); // keep size balance: small == large or large + 1
            }
        }

        public double findMedian() {
            if (small.size() > large.size()) return small.peek();
            return (small.peek() + large.peek()) / 2.0;
        }
    }

    // Pattern D: K-Way Merge frontier (array of {row, col, val})
    public void kWayMergeSkeleton(int[][] sortedRows) {
        PriorityQueue<int[]> minHeap = new PriorityQueue<>(
            (a, b) -> Integer.compare(a[2], b[2])
        );
        for (int r = 0; r < sortedRows.length; r++) {
            if (sortedRows[r].length > 0) {
                minHeap.offer(new int[] { r, 0, sortedRows[r][0] });
            }
        }
        while (!minHeap.isEmpty()) {
            int[] cur = minHeap.poll();
            int r = cur[0], c = cur[1];
            // Process cur[2] here...
            if (c + 1 < sortedRows[r].length) {
                minHeap.offer(new int[] { r, c + 1, sortedRows[r][c + 1] });
            }
        }
    }
}`,
    templateNotes: [
      "**Always prefer `Integer.compare(a, b)` over `a - b`** inside comparators. Subtraction silently overflows for extreme values like `Integer.MIN_VALUE` and `Integer.MAX_VALUE`.",
      "**Flip your intuition for Top-K:** to keep the `k` *largest* elements, use a **min-heap** so the weakest candidate sits on top and gets evicted in `O(log k)`. To keep the `k` *smallest*, use a **max-heap**.",
      "**Never use `PriorityQueue.remove(obj)` inside a hot loop** — it takes `O(n)` linear scan. Only `offer`, `poll`, and `peek` give you `O(log n)` / `O(1)` heap speed."
    ]
  },

  questions: [
    /* ========================= QUESTION 313 ========================= */
    {
      number: 313,
      title: "Last Stone Weight",
      difficulty: "Easy",
      statement:
        "You are given an array of integers `stones` where `stones[i]` is the weight of the `i`-th stone. On each turn, choose the **two heaviest stones** with weights `x` and `y` (`x <= y`) and smash them together: if `x == y`, both are destroyed; if `x != y`, the stone of weight `x` is destroyed and the other stone has new weight `y - x`. Repeat until at most one stone remains. Return the weight of the last remaining stone, or `0` if none remain.",
      example:
        "Input:  stones = [2, 7, 4, 1, 8, 1]\nOutput: 1\n\nExplanation:\nSmash 8 and 7 -> left with 1: [2, 4, 1, 1, 1]\nSmash 4 and 2 -> left with 2: [2, 1, 1, 1]\nSmash 2 and 1 -> left with 1: [1, 1, 1]\nSmash 1 and 1 -> destroyed:   [1]\nReturn 1.",
      constraints: [
        "`1 <= stones.length <= 30`",
        "`1 <= stones[i] <= 1000`"
      ],
      howToThink: [
        "**Spot the repeated action:** Every single turn asks for the **two largest elements**, destroys them, and possibly **puts a brand-new number back** into the pool.",
        "**Notice why sorting once is not enough:** The leftover stone `y - x` might belong in the middle of the array, so if you keep a sorted array you have to re-sort or shift elements after every smash.",
        "**Ask the interviewer:** Can stone weights be zero or negative? Can the array have only 1 stone? (If 1 stone, return it immediately.)",
        "**Reach the idea:** Put all stones in a **max-heap**. While at least 2 stones remain, `poll()` the two heaviest, and if `y > x`, `offer(y - x)` back in."
      ],
      bruteForce: {
        approach:
          "Use a dynamic list. On every turn while `list.size() > 1`, sort the entire list ascending, remove the last two elements `y` and `x`, and if `y != x`, append `y - x`. Return the remaining element or `0`.",
        time: "O(n² log n)",
        space: "O(n)",
        code: `import java.util.*;

class Solution {
    public int lastStoneWeight(int[] stones) {
        List<Integer> list = new ArrayList<>();
        for (int s : stones) list.add(s);

        while (list.size() > 1) {
            Collections.sort(list);
            int y = list.remove(list.size() - 1);
            int x = list.remove(list.size() - 1);
            if (y != x) {
                list.add(y - x);
            }
        }
        return list.isEmpty() ? 0 : list.get(0);
    }
}`
      },
      optimal: {
        approach:
          "Insert every stone into a Java max-heap (`PriorityQueue` with reversed comparator). Each turn pops the two heaviest stones in `O(log n)` time and pushes back `y - x` only if it is greater than `0`. Stop when `maxHeap.size() <= 1` and return `0` if empty or `maxHeap.peek()` otherwise.",
        time: "O(n log n)",
        space: "O(n)",
        code: `import java.util.PriorityQueue;

class Solution {
    public int lastStoneWeight(int[] stones) {
        PriorityQueue<Integer> maxHeap =
            new PriorityQueue<>((a, b) -> Integer.compare(b, a));

        for (int stone : stones) {
            maxHeap.offer(stone);
        }

        while (maxHeap.size() > 1) {
            int y = maxHeap.poll(); // heaviest
            int x = maxHeap.poll(); // second heaviest
            if (y != x) {
                maxHeap.offer(y - x);
            }
        }

        return maxHeap.isEmpty() ? 0 : maxHeap.peek();
    }
}`
      },
      whyThisPattern: {
        removes:
          "The max-heap removes the `O(n log n)` full re-sort after every smash, replacing it with two `poll()` calls and at most one `offer()` call in `O(log n)` time per turn.",
        alternatives: [
          "**Sorting once:** Fails because each new difference `y - x` changes the relative order of remaining stones.",
          "**Simple two-variable max tracking:** Doesn't work because after removing the top 2, you need the *next* top 2 across all surviving stones.",
          "**Re-sorting every round (`O(n² log n)`):** Passes with `n <= 30`, but scales poorly if the interviewer raises `n` to `10^5`."
        ],
        honestNote:
          "Because constraints guarantee `stones[i] <= 1000`, a **bucket/counting array** of size 1001 can solve this in `O(n + maxWeight)` time by walking downward from weight 1000. Mention it as a clever follow-up, but write the **max-heap** first — it works for arbitrary weights (even `10^9`) and takes 12 lines."
      },
      dryRun: {
        setup: "Trace on `stones = [2, 7, 4, 1, 8, 1]` with `maxHeap = [8, 7, 4, 2, 1, 1]`.",
        columns: ["Turn", "Heap before (sorted desc)", "Polled (y, x)", "Pushed back", "Heap after"],
        rows: [
          ["1", "[8, 7, 4, 2, 1, 1]", "y = 8, x = 7", "1", "[4, 2, 1, 1, 1]"],
          ["2", "[4, 2, 1, 1, 1]", "y = 4, x = 2", "2", "[2, 1, 1, 1]"],
          ["3", "[2, 1, 1, 1]", "y = 2, x = 1", "1", "[1, 1, 1]"],
          ["4", "[1, 1, 1]", "y = 1, x = 1", "none", "[1]"]
        ],
        result: "Heap size is 1 (`[1]`), loop ends, returns `1`."
      },
      edgeCases: [
        "Single stone `[5]` → `while` loop never executes, returns `5`.",
        "Two equal stones `[9, 9]` → both destroyed, heap becomes empty, returns `0` (must check `isEmpty()` before `peek()`!).",
        "All stones equal `[3, 3, 3, 3]` → pairs cancel completely and returns `0`; odd count `[3, 3, 3]` returns `3`."
      ],
      commonMistake:
        "Forgetting that Java's `new PriorityQueue<>()` is a **min-heap**, so it accidentally smashes the two *lightest* stones first. Always pass `(a, b) -> Integer.compare(b, a)` or `Collections.reverseOrder()` for a max-heap."
    },

    /* ========================= QUESTION 314 ========================= */
    {
      number: 314,
      title: "Kth Largest Element in a Stream",
      difficulty: "Easy",
      statement:
        "Design a class `KthLargest` that finds the `k`-th largest element in a stream of integers (note: the `k`-th largest in **sorted order**, not the `k`-th distinct element). Implement `KthLargest(int k, int[] nums)` to initialize the object with integer `k` and initial array `nums`, and `int add(int val)` to append `val` to the stream and return the current `k`-th largest element.",
      example:
        "Input:\n  KthLargest obj = new KthLargest(3, [4, 5, 8, 2]);\n  obj.add(3);   // stream: [2, 3, 4, 5, 8] -> 4\n  obj.add(5);   // stream: [2, 3, 4, 5, 5, 8] -> 5\n  obj.add(10);  // stream: [2, 3, 4, 5, 5, 8, 10] -> 5\n  obj.add(9);   // stream: [2, 3, 4, 5, 5, 8, 9, 10] -> 8\n  obj.add(4);   // stream: [2, 3, 4, 4, 5, 5, 8, 9, 10] -> 8\nOutput: [4, 5, 5, 8, 8]",
      constraints: [
        "`1 <= k <= 10^4`",
        "`0 <= nums.length <= 10^4`",
        "`-10^4 <= nums[i], val <= 10^4`",
        "At most `10^4` calls will be made to `add`.",
        "Whenever `add` is called, the stream is guaranteed to have at least `k` elements."
      ],
      howToThink: [
        "**Notice what you can permanently throw away:** Once a new element enters the stream, any number smaller than the current `k`-th largest can **never** become the `k`-th largest later (numbers are only added, never removed!).",
        "**Flip the heap intuition:** To protect the `k` *largest* numbers and instantly read the *smallest among them* (which is the `k`-th largest overall), you want a **min-heap of size `k`**.",
        "**Check the boundary case:** The initial `nums` array can have *fewer* than `k` elements (even empty `[]`), and only reaches size `k` on the first `add()` call.",
        "**Reach the idea:** Keep a `PriorityQueue<Integer>` (min-heap) capped at size `k`. Every insertion (`add`) offers the value, polls if size exceeds `k`, and returns `peek()`."
      ],
      bruteForce: {
        approach:
          "Store every number seen so far in an `ArrayList<Integer>`. On every `add(val)` call, append `val`, sort the entire list ascending, and return `list.get(list.size() - k)`.",
        time: "O(m · n log n) total across m adds (n = total elements)",
        space: "O(n)",
        code: `import java.util.*;

class KthLargest {
    private final int k;
    private final List<Integer> stream = new ArrayList<>();

    public KthLargest(int k, int[] nums) {
        this.k = k;
        for (int num : nums) stream.add(num);
    }

    public int add(int val) {
        stream.add(val);
        Collections.sort(stream);
        return stream.get(stream.size() - k);
    }
}`
      },
      optimal: {
        approach:
          "Maintain a **min-heap** (`PriorityQueue<Integer>`) that holds at most the `k` largest values seen so far. In `add(val)`, insert `val` only when the heap has fewer than `k` items or `val > minHeap.peek()`; if size exceeds `k`, evict the minimum. The root `minHeap.peek()` is always the `k`-th largest element in `O(1)` read time.",
        time: "O(n log k) init, O(log k) per add",
        space: "O(k)",
        code: `import java.util.PriorityQueue;

class KthLargest {
    private final int k;
    private final PriorityQueue<Integer> minHeap;

    public KthLargest(int k, int[] nums) {
        this.k = k;
        this.minHeap = new PriorityQueue<>();
        for (int num : nums) {
            add(num);
        }
    }

    public int add(int val) {
        if (minHeap.size() < k) {
            minHeap.offer(val);
        } else if (val > minHeap.peek()) {
            minHeap.offer(val);
            minHeap.poll(); // remove the old k-th largest
        }
        return minHeap.peek();
    }
}`
      },
      whyThisPattern: {
        removes:
          "The size-`k` min-heap avoids storing old irrelevant elements and removes the full re-sort on every `add()`, dropping each update from `O(n log n)` to `O(log k)` (and `O(1)` when `val <= minHeap.peek()`).",
        alternatives: [
          "**Keeping all elements in a max-heap:** To find the `k`-th largest, you would have to pop `k` elements and push them all back on *every* `add()` (`O(k log n)` per call).",
          "**Fixed sorted array of size `k`:** Inserts take `O(k)` shifting time per `add()`, which is slower than `O(log k)` when `k` is up to `10^4`.",
          "**Sorting on every `add`:** Fails at scale when `m = 10^4` calls grow the stream to `2 * 10^4` items."
        ],
        honestNote:
          "Because the value range in the constraints is small (`-10^4` to `10^4`), a bucket array could technically work, but in a stream design interview **always use the min-heap of size `k`** — it works for any integer range and uses only `O(k)` space instead of `O(range)`."
      },
      dryRun: {
        setup: "Trace `k = 3`, `nums = [4, 5, 8, 2]`. After constructor runs: `add(4)`→`[4]`, `add(5)`→`[4, 5]`, `add(8)`→`[4, 5, 8]`, `add(2)`→ignored (`2 <= 4`). Min-heap starts at `[4, 5, 8]`.",
        columns: ["Call", "Heap before", "Compare vs peek()", "Heap after", "Returned"],
        rows: [
          ["add(3)", "[4, 5, 8]", "3 <= 4 (ignore)", "[4, 5, 8]", "4"],
          ["add(5)", "[4, 5, 8]", "5 > 4 (push 5, poll 4)", "[5, 5, 8]", "5"],
          ["add(10)", "[5, 5, 8]", "10 > 5 (push 10, poll 5)", "[5, 8, 10]", "5"],
          ["add(9)", "[5, 8, 10]", "9 > 5 (push 9, poll 5)", "[8, 9, 10]", "8"],
          ["add(4)", "[8, 9, 10]", "4 <= 8 (ignore)", "[8, 9, 10]", "8"]
        ],
        result: "Returns sequence `[4, 5, 5, 8, 8]`."
      },
      edgeCases: [
        "Initial `nums = []` with `k = 1`, followed by `add(-3)` → constructor leaves heap empty; `add(-3)` checks `minHeap.size() < k`, adds `-3`, returns `-3`.",
        "Duplicate values equal to `k`-th largest (e.g., `k = 2`, stream `[5, 5]`) → returns `5`, because duplicates count as separate positions.",
        "All negative numbers (e.g., `[-10, -5, -2]`, `k = 2`) → returns `-5` safely without assuming `0` as a default."
      ],
      commonMistake:
        "Calling `minHeap.poll()` inside the constructor without noticing `nums` might have fewer than `k` elements — reusing `add(num)` in the constructor cleanly handles every initial length (including `nums = []`). Just remember the problem guarantees at least `k` elements exist before any external `add()` call is graded."
    },

    /* ========================= QUESTION 315 ========================= */
    {
      number: 315,
      title: "Relative Ranks",
      difficulty: "Easy",
      statement:
        "You are given an integer array `score` of size `n`, where `score[i]` is the score of the `i`-th athlete in a competition. All scores are **guaranteed to be unique**. Assign each athlete a rank based on their score (highest score gets rank `1`, second highest gets rank `2`, and so on). Return a string array `answer` of size `n` where rank `1` is `\"Gold Medal\"`, rank `2` is `\"Silver Medal\"`, rank `3` is `\"Bronze Medal\"`, and any rank `x >= 4` is the string `\"x\"`.",
      example:
        "Input:  score = [10, 3, 8, 9, 4]\nOutput: [\"Gold Medal\", \"5\", \"Bronze Medal\", \"Silver Medal\", \"4\"]\n\nExplanation: Sorted descending scores are 10 (idx 0), 9 (idx 3), 8 (idx 2), 4 (idx 4), 3 (idx 1).",
      constraints: [
        "`n == score.length`",
        "`1 <= n <= 10^4`",
        "`0 <= score[i] <= 10^6`",
        "All values in `score` are unique."
      ],
      howToThink: [
        "**Notice what must stay glued together:** When we order athletes from highest score to lowest score, we still need each athlete's **original index** so we can write their medal/rank into the right slot of `answer[]`.",
        "**Ask the interviewer:** Can scores be tied? (Here guaranteed unique — always good to verify.) Is mutating `score` allowed?",
        "**Two ways to glue `(score, index)`:** Pack `new int[] { score[i], i }` (or just store `Integer` index `i` and compare `score[b]` vs `score[a]`!). Storing just the index saves allocating `n` tiny arrays.",
        "**Reach the idea:** Push all indices `0..n-1` into a **max-heap** ordered by `score[i]`. Pop one by one, assign rank `1, 2, 3, ...`, and place the label into `answer[idx]`."
      ],
      bruteForce: {
        approach:
          "For each athlete `i`, count how many other athletes `j` have `score[j] > score[i]`. That count plus `1` is athlete `i`'s exact rank. Format the rank as a medal or number string.",
        time: "O(n²)",
        space: "O(n) for the output array",
        code: `class Solution {
    public String[] findRelativeRanks(int[] score) {
        int n = score.length;
        String[] answer = new String[n];
        for (int i = 0; i < n; i++) {
            int rank = 1;
            for (int j = 0; j < n; j++) {
                if (score[j] > score[i]) rank++;
            }
            if (rank == 1) answer[i] = "Gold Medal";
            else if (rank == 2) answer[i] = "Silver Medal";
            else if (rank == 3) answer[i] = "Bronze Medal";
            else answer[i] = String.valueOf(rank);
        }
        return answer;
    }
}`
      },
      optimal: {
        approach:
          "Build a **max-heap of indices** ordered by `Integer.compare(score[b], score[a])` so we never lose original positions and avoid allocating pair objects. Pop indices in descending score order, increment `rank` from `1` to `n`, and write the corresponding medal or rank string to `answer[idx]`.",
        time: "O(n log n)",
        space: "O(n)",
        code: `import java.util.PriorityQueue;

class Solution {
    public String[] findRelativeRanks(int[] score) {
        int n = score.length;
        PriorityQueue<Integer> maxHeap = new PriorityQueue<>(
            (a, b) -> Integer.compare(score[b], score[a])
        );

        for (int i = 0; i < n; i++) {
            maxHeap.offer(i);
        }

        String[] answer = new String[n];
        int rank = 1;
        while (!maxHeap.isEmpty()) {
            int idx = maxHeap.poll();
            if (rank == 1) {
                answer[idx] = "Gold Medal";
            } else if (rank == 2) {
                answer[idx] = "Silver Medal";
            } else if (rank == 3) {
                answer[idx] = "Bronze Medal";
            } else {
                answer[idx] = String.valueOf(rank);
            }
            rank++;
        }
        return answer;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The max-heap removes the nested `O(n²)` comparison loop by serving athletes directly in descending order of score, dropping total time to `O(n log n)`.",
        alternatives: [
          "**Sorting a copy of `score` + `HashMap` lookup:** Also `O(n log n)` time and `O(n)` space — equally clean, just uses a map instead of a heap.",
          "**Sorting `score` in place directly:** Fails because you lose the original athlete indices needed for `answer[]`.",
          "**Counting array of size `maxScore + 1`:** Technically `O(n + maxScore)`, but `maxScore` can be `10^6` even when `n = 5`, wasting a million slots."
        ],
        honestNote:
          "In Java, **sorting an `Integer[]` index array** (`Arrays.sort(idx, (a, b) -> Integer.compare(score[b], score[a]))`) has the exact same `O(n log n)` complexity with slightly lower constant factor than a `PriorityQueue`. The max-heap pattern shines even more if you only needed the top 3 medalists (`O(n)` with size-3 min-heap!)."
      },
      dryRun: {
        setup: "Trace on `score = [10, 3, 8, 9, 4]`. Max-heap stores indices ordered by `score[idx]` descending: `[0 (10), 3 (9), 2 (8), 4 (4), 1 (3)]`.",
        columns: ["rank", "Polled idx", "score[idx]", "Assigned label", "answer snapshot"],
        rows: [
          ["1", "0", "10", "\"Gold Medal\"", "[\"Gold Medal\", _, _, _, _]"],
          ["2", "3", "9", "\"Silver Medal\"", "[\"Gold Medal\", _, _, \"Silver Medal\", _]"],
          ["3", "2", "8", "\"Bronze Medal\"", "[\"Gold Medal\", _, \"Bronze Medal\", \"Silver Medal\", _]"],
          ["4", "4", "4", "\"4\"", "[\"Gold Medal\", _, \"Bronze Medal\", \"Silver Medal\", \"4\"]"],
          ["5", "1", "3", "\"5\"", "[\"Gold Medal\", \"5\", \"Bronze Medal\", \"Silver Medal\", \"4\"]"]
        ],
        result: "Returns `[\"Gold Medal\", \"5\", \"Bronze Medal\", \"Silver Medal\", \"4\"]`."
      },
      edgeCases: [
        "Only 1 athlete `[42]` → returns `[\"Gold Medal\"]`.",
        "Only 2 athletes `[5, 10]` → returns `[\"Silver Medal\", \"Gold Medal\"]` (no Bronze Medal needed).",
        "Score includes `0` (e.g., `[0, 1]`) → valid non-negative score, returns `[\"Silver Medal\", \"Gold Medal\"]`."
      ],
      commonMistake:
        "Writing `answer[rank - 1] = ...` instead of `answer[idx] = ...`, or accidentally sorting scores and forgetting to track which original athlete owned each score."
    },

    /* ========================= QUESTION 316 ========================= */
    {
      number: 316,
      title: "The K Weakest Rows in a Matrix",
      difficulty: "Easy",
      statement:
        "You are given an `m × n` binary matrix `mat` of `1`s (soldiers) and `0`s (civilians). In every row, all `1`s appear **before** all `0`s. Row `i` is **weaker** than row `j` if row `i` has fewer soldiers than row `j`, OR they have the same number of soldiers and `i < j`. Return the indices of the `k` weakest rows ordered from **weakest to strongest**.",
      example:
        "Input:\n  mat = [\n    [1,1,0,0,0],\n    [1,1,1,1,0],\n    [1,0,0,0,0],\n    [1,1,0,0,0],\n    [1,1,1,1,1]\n  ], k = 3\nOutput: [2, 0, 3]\n\nExplanation: Soldier counts -> row 0: 2, row 1: 4, row 2: 1, row 3: 2, row 4: 5. Weakest to strongest: 2 (1), 0 (2), 3 (2), 1 (4), 4 (5).",
      constraints: [
        "`m == mat.length`, `n == mat[i].length`",
        "`2 <= n, m <= 100`",
        "`1 <= k <= m`",
        "`mat[i][j]` is either `0` or `1`, with all `1`s positioned before all `0`s in each row."
      ],
      howToThink: [
        "**Notice two stacked optimizations:** (1) Because each row is sorted `[1,1,...,1,0,...,0]`, we can count soldiers in `O(log n)` using **binary search** (find the first `0`) instead of scanning all `n` cells. (2) Because we only want the **`k` weakest** rows, we can cap a **max-heap at size `k`** instead of sorting all `m` rows.",
        "**Watch the tie-breaker carefully!** When we use a **max-heap** to evict the *strongest* candidate on top, stronger means: **more soldiers**, OR **same soldiers and LARGER row index**.",
        "**Check the final output order:** Polling from a max-heap gives strongest → weakest, so fill `result[k - 1]` down to `result[0]` to reverse it cleanly.",
        "**Reach the idea:** Binary-search each row's soldier count, push `{soldiers, rowIdx}` into a size-`k` max-heap, then pop backwards into `result[]`."
      ],
      bruteForce: {
        approach:
          "Scan every row linearly to count `1`s (`O(m · n)`), store `{soldiers, row}` pairs in an array, sort all `m` rows by `(soldiers asc, row asc)`, and take the first `k` row indices.",
        time: "O(m · n + m log m)",
        space: "O(m)",
        code: `import java.util.*;

class Solution {
    public int[] kWeakestRows(int[][] mat, int k) {
        int m = mat.length;
        int[][] counts = new int[m][2];
        for (int r = 0; r < m; r++) {
            int ones = 0;
            for (int val : mat[r]) ones += val;
            counts[r][0] = ones;
            counts[r][1] = r;
        }
        Arrays.sort(counts, (a, b) -> {
            if (a[0] != b[0]) return Integer.compare(a[0], b[0]);
            return Integer.compare(a[1], b[1]);
        });
        int[] res = new int[k];
        for (int i = 0; i < k; i++) res[i] = counts[i][1];
        return res;
    }
}`
      },
      optimal: {
        approach:
          "Combine **Binary Search** (to find the count of `1`s in each row in `O(log n)`) with a **max-heap of size `k`** (to keep only the `k` weakest rows in `O(m log k)`). The comparator puts the *strongest* row on top (higher soldier count, or higher row index on ties) so it gets evicted whenever `maxHeap.size() > k`. Finally, fill `result` from index `k - 1` down to `0`.",
        time: "O(m log n + m log k)",
        space: "O(k)",
        code: `import java.util.PriorityQueue;

class Solution {
    public int[] kWeakestRows(int[][] mat, int k) {
        // Max-heap: strongest row (more soldiers, or larger index on tie) on top
        PriorityQueue<int[]> maxHeap = new PriorityQueue<>((a, b) -> {
            if (a[0] != b[0]) return Integer.compare(b[0], a[0]);
            return Integer.compare(b[1], a[1]);
        });

        for (int r = 0; r < mat.length; r++) {
            int soldiers = countSoldiers(mat[r]);
            maxHeap.offer(new int[] { soldiers, r });
            if (maxHeap.size() > k) {
                maxHeap.poll(); // evict strongest
            }
        }

        int[] result = new int[k];
        for (int i = k - 1; i >= 0; i--) {
            result[i] = maxHeap.poll()[1];
        }
        return result;
    }

    // Binary search for index of the first 0 (equals count of leading 1s)
    private int countSoldiers(int[] row) {
        int lo = 0, hi = row.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (row[mid] == 1) {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }
        return lo;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Binary search removes the linear scan across each row (`O(n)` → `O(log n)`), and the size-`k` max-heap avoids keeping and sorting all `m` rows (`O(m log m)` → `O(m log k)` with `O(k)` space).",
        alternatives: [
          "**Scanning each row linearly:** Misses the sorted `1`s-before-`0`s guarantee given in the problem statement.",
          "**Min-heap of all `m` rows:** Uses `O(m)` space and `O(m log m)` worst-case insertion/eviction instead of `O(k)` space.",
          "**Column-by-column scan (top-to-bottom):** Actually works in `O(m · n)` by recording rows the first time you see a `0`, using `O(1)` extra space — clever, though slower than binary search when `n` is huge and `k` is small."
        ],
        honestNote:
          "For `m, n <= 100`, brute force passes easily. Mentioning **binary search + size-`k` max-heap** shows you spotted *both* structural clues in the prompt (`sorted rows` + `k weakest`)."
      },
      dryRun: {
        setup: "Trace on the example matrix with `k = 3`. Soldier counts: row 0→2, row 1→4, row 2→1, row 3→2, row 4→5. Each entry is `(soldiers, row)`.",
        columns: ["Row", "Count", "Offered", "Evicted (if size > 3)", "Max-heap (top first)"],
        rows: [
          ["0", "2", "(2, 0)", "—", "[(2, 0)]"],
          ["1", "4", "(4, 1)", "—", "[(4, 1), (2, 0)]"],
          ["2", "1", "(1, 2)", "—", "[(4, 1), (2, 0), (1, 2)]"],
          ["3", "2", "(2, 3)", "(4, 1)", "[(2, 3), (2, 0), (1, 2)]"],
          ["4", "5", "(5, 4)", "(5, 4)", "[(2, 3), (2, 0), (1, 2)]"]
        ],
        result: "Pop backwards into `result`: `result[2] = 3`, `result[1] = 0`, `result[0] = 2`. Returns `[2, 0, 3]`."
      },
      edgeCases: [
        "All rows tied with identical counts (e.g., all `0`s) → tie-breaker keeps smaller indices `[0, 1, ..., k-1]` because larger indices sit on top and get evicted.",
        "Row with all `1`s → binary search initializes `hi = row.length`, converges to `lo = row.length` accurately.",
        "Row with all `0`s → binary search returns `0` immediately."
      ],
      commonMistake:
        "Reversing the tie-breaker in the max-heap (using `a[1] - b[1]` instead of `b[1] - a[1]`). That evicts the *smaller* index on ties instead of the *larger* index, returning the wrong row when soldier counts match."
    },

    /* ========================= QUESTION 317 ========================= */
    {
      number: 317,
      title: "Maximum Product of Two Elements in an Array",
      difficulty: "Easy",
      statement:
        "Given an array of positive integers `nums`, choose **two different indices** `i` and `j` such that `(nums[i] - 1) * (nums[j] - 1)` is maximized, and return that maximum value.",
      example:
        "Input:  nums = [3, 4, 5, 2]\nOutput: 12\n\nExplanation: Choosing indices i = 1 (val 4) and j = 2 (val 5) gives (4 - 1) * (5 - 1) = 3 * 4 = 12.",
      constraints: [
        "`2 <= nums.length <= 500`",
        "`1 <= nums[i] <= 10^3`"
      ],
      howToThink: [
        "**Check the signs first:** Every element is at least `1`, so `nums[i] - 1 >= 0`. With non-negative numbers, the maximum product always comes from the **two largest numbers** in the array!",
        "**Ask the interviewer:** Can `nums` contain negative numbers? (If negatives existed, two very negative numbers could also produce a huge positive product, so you'd track the two smallest too!)",
        "**Apply the Top-K pattern:** Keeping the top `k = 2` largest elements is the exact **min-heap of size `k`** pattern with `k = 2`.",
        "**Notice the shortcut:** Since `k = 2` is a tiny constant, `log k = log 2 = 1`, meaning the size-2 min-heap runs in **`O(n)` time and `O(1)` space** — and tracking two plain `int` variables `max1` and `max2` does the exact same thing with zero heap overhead!"
      ],
      bruteForce: {
        approach:
          "Try every pair of distinct indices `(i, j)` with `i < j`, compute `(nums[i] - 1) * (nums[j] - 1)`, and keep the maximum result.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int maxProduct(int[] nums) {
        int best = 0;
        for (int i = 0; i < nums.length; i++) {
            for (int j = i + 1; j < nums.length; j++) {
                best = Math.max(best, (nums[i] - 1) * (nums[j] - 1));
            }
        }
        return best;
    }
}`
      },
      optimal: {
        approach:
          "Use a **min-heap capped at size `2`** to keep the two largest elements seen so far. For each element `num`, offer it to the heap and if `minHeap.size() > 2`, evict the smallest. At the end, poll the two survivors `a` and `b` and return `(a - 1) * (b - 1)`.",
        time: "O(n)  (since heap size is constant k = 2)",
        space: "O(1)  (at most 3 elements transiently)",
        code: `import java.util.PriorityQueue;

class Solution {
    public int maxProduct(int[] nums) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        for (int num : nums) {
            minHeap.offer(num);
            if (minHeap.size() > 2) {
                minHeap.poll(); // drop smallest of the 3
            }
        }
        int secondMax = minHeap.poll();
        int firstMax = minHeap.poll();
        return (firstMax - 1) * (secondMax - 1);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Keeping only the top `k = 2` candidates eliminates checking all `n(n-1)/2` pairs and eliminates sorting the entire array, reaching `O(n)` time and `O(1)` space.",
        alternatives: [
          "**Sorting (`O(n log n)`):** Clean and short (`Arrays.sort(nums)` then take last two), but does unnecessary work ordering the first `n - 2` elements.",
          "**Max-heap of all `n` elements:** Costs `O(n log n)` time and `O(n)` space just to read the top 2.",
          "**Brute force pairs (`O(n²)`):** Works for `n <= 500`, but wastes time when we only need the two largest numbers."
        ],
        honestNote:
          "**Two plain variables (`max1`, `max2`)** is even cleaner and faster in practice (zero object boxing, zero heap overhead): update `if (num >= max1) { max2 = max1; max1 = num; } else if (num > max2) { max2 = num; }`. Use the two-variable scan in a real interview unless the interviewer generalizes to *k elements* (`max product of k elements`), where the **min-heap of size `k`** generalizes effortlessly!"
      },
      dryRun: {
        setup: "Trace on `nums = [3, 4, 5, 2]` with `minHeap` capped at size 2.",
        columns: ["num", "After offer(num)", "Evicted?", "Min-heap after"],
        rows: [
          ["3", "[3]", "no (size 1)", "[3]"],
          ["4", "[3, 4]", "no (size 2)", "[3, 4]"],
          ["5", "[3, 4, 5]", "yes → poll 3", "[4, 5]"],
          ["2", "[2, 4, 5]", "yes → poll 2", "[4, 5]"]
        ],
        result: "Poll `4` and `5` → `(5 - 1) * (4 - 1) = 4 * 3 = 12`."
      },
      edgeCases: [
        "Duplicate maximum values `[5, 5, 2]` → heap retains `[5, 5]` (because it stores elements, not distinct values), returning `(5-1)*(5-1) = 16`.",
        "Minimum length `[1, 1]` → returns `(1 - 1) * (1 - 1) = 0`.",
        "Sorted descending input `[10, 8, 6, 4]` → `10` and `8` stay protected in the heap throughout; smaller values get evicted immediately."
      ],
      commonMistake:
        "Using `if (num > max1)` instead of `if (num >= max1)` in the two-variable variant — wait, actually `else if (num > max2)` still catches duplicates because `num == max1 > max2`! The *real* bug is using `HashSet` (deduplicating) and losing the second `5` in `[5, 5, 2]`, or forgetting to subtract `1` before multiplying."
    },

    /* ========================= QUESTION 318 ========================= */
    {
      number: 318,
      title: "Kth Largest Element in an Array",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums` and an integer `k`, return the `k`-th largest element in the array. Note that it is the `k`-th largest element in **sorted order**, not the `k`-th distinct element. Can you solve it without sorting the entire array?",
      example:
        "Input:  nums = [3, 2, 1, 5, 6, 4], k = 2\nOutput: 5\n\nExplanation: Sorted ascending is [1, 2, 3, 4, 5, 6]; the 2nd largest element is 5.",
      constraints: [
        "`1 <= k <= nums.length <= 10^5`",
        "`-10^4 <= nums[i] <= 10^4`"
      ],
      howToThink: [
        "**Notice the classic interview follow-up:** Sorting gives `O(n log n)` in two lines, so the prompt specifically nudges you to avoid sorting the *whole* array.",
        "**Reach for the Top-K Min-Heap pattern:** Maintain a **min-heap of size `k`**. Every time the heap grows to `k + 1`, evict the smallest element. After scanning all `n` numbers, the `k` largest sit inside the heap, and the *smallest of those `k`* (`minHeap.peek()`) is the exact `k`-th largest!",
        "**Ask the interviewer:** Is `k` usually small compared to `n` (where `O(n log k)` shines)? May I modify `nums` in place (if they want Quickselect)? Are there many duplicate values?",
        "**Think about `k` close to `n`:** If `k = 99,990` out of `n = 100,000`, finding the `k`-th largest is identical to finding the `(n - k + 1)`-th *smallest* using a max-heap of size `n - k + 1`!"
      ],
      bruteForce: {
        approach:
          "Sort the entire array ascending with `Arrays.sort(nums)` and return `nums[nums.length - k]`.",
        time: "O(n log n)",
        space: "O(log n) for Dual-Pivot Quicksort stack",
        code: `import java.util.Arrays;

class Solution {
    public int findKthLargest(int[] nums, int k) {
        Arrays.sort(nums);
        return nums[nums.length - k];
    }
}`
      },
      optimal: {
        approach:
          "Keep a **min-heap of size `k`** while scanning `nums`. Offer each element, and whenever `minHeap.size() > k`, `poll()` out the smallest element. Because we only ever discard numbers strictly smaller than at least `k` surviving numbers, `minHeap.peek()` at the end is guaranteed to be the `k`-th largest.",
        time: "O(n log k)",
        space: "O(k)",
        code: `import java.util.PriorityQueue;

class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        for (int num : nums) {
            minHeap.offer(num);
            if (minHeap.size() > k) {
                minHeap.poll(); // drop the smallest; keep k largest
            }
        }
        return minHeap.peek();
    }
}`
      },
      whyThisPattern: {
        removes:
          "The size-`k` min-heap avoids doing full sorting work on the `n - k` smaller elements that don't affect the answer, reducing time from `O(n log n)` to `O(n log k)` (near-linear when `k` is small) without modifying `nums`.",
        alternatives: [
          "**Max-heap of all `n` elements (`O(n + k log n)`):** Uses `O(n)` extra memory even when `k = 3`, though `heapify` + `k` pops can be fast when `k` is tiny.",
          "**Sorting (`O(n log n)`):** Simple and actually very fast in Java on primitive `int[]` (cache-friendly!), but does not answer the \"without sorting\" constraint.",
          "**Tracking `k` variables manually:** Only practical for `k <= 2` or `3`; unmaintainable for general `k`."
        ],
        honestNote:
          "**Quickselect** (Hoare/Lomuto partitioning with a random pivot) solves this in **`O(n)` average time** and `O(1)` extra space (mutating `nums`) — it is the textbook optimal answer! *However*, standard Quickselect degrades to **`O(n²)` worst case** on pathological inputs or lots of equal duplicates (unless you use 3-way Dutch National Flag partitioning!). In interviews, write the **clean `O(n log k)` min-heap** confidently, then explain Quickselect's `O(n)` average / `O(n²)` worst-case trade-off honestly (and mention 3-way partitioning for duplicates)."
      },
      dryRun: {
        setup: "Trace on `nums = [3, 2, 1, 5, 6, 4]`, `k = 2` with `minHeap` capped at size 2.",
        columns: ["num", "After offer(num)", "Evicted?", "Min-heap after (min on top)"],
        rows: [
          ["3", "[3]", "no", "[3]"],
          ["2", "[2, 3]", "no", "[2, 3]"],
          ["1", "[1, 2, 3]", "yes → poll 1", "[2, 3]"],
          ["5", "[2, 3, 5]", "yes → poll 2", "[3, 5]"],
          ["6", "[3, 5, 6]", "yes → poll 3", "[5, 6]"],
          ["4", "[4, 5, 6]", "yes → poll 4", "[5, 6]"]
        ],
        result: "Returns `minHeap.peek() = 5`."
      },
      edgeCases: [
        "`k = 1` → heap tracks just the single maximum element (`O(n)` time, `O(1)` space).",
        "`k = nums.length` → never evicts anything; returns the minimum element of the array.",
        "All elements equal (e.g., `[7, 7, 7, 7]`, `k = 2`) → returns `7` cleanly (note: duplicates cause un-partitioned Quickselect to choke, while the heap handles them effortlessly)."
      ],
      commonMistake:
        "Using a **max-heap** capped at size `k` instead of a **min-heap** — that evicts the *largest* elements and accidentally gives you the `k`-th *smallest* element!"
    },

    /* ========================= QUESTION 319 ========================= */
    {
      number: 319,
      title: "K Closest Points to Origin",
      difficulty: "Medium",
      statement:
        "Given an array of `points` where `points[i] = [xi, yi]` represents a point on the X-Y plane and an integer `k`, return the `k` closest points to the origin `(0, 0)`. The distance between two points is the Euclidean distance (`√(x² + y²)`). You may return the answer in **any order**.",
      example:
        "Input:  points = [[3, 3], [5, -1], [-2, 4]], k = 2\nOutput: [[3, 3], [-2, 4]]  (or [[-2, 4], [3, 3]])\n\nExplanation: Distances² from origin: (3,3) -> 18, (5,-1) -> 26, (-2,4) -> 20. The 2 closest have distances² 18 and 20.",
      constraints: [
        "`1 <= k <= points.length <= 10^4`",
        "`-10^4 <= xi, yi <= 10^4`"
      ],
      howToThink: [
        "**Skip the square root!** Since `√a < √b` if and only if `a < b` for non-negative values, comparing squared distance `x² + y²` gives the exact same ordering with zero floating-point inaccuracy or `Math.sqrt` cost.",
        "**Flip your heap for K *closest* (smallest):** To keep the `k` *smallest* distances and evict the *farthest* point whenever size exceeds `k`, use a **max-heap of size `k`**!",
        "**Watch integer overflow:** For `|x|, |y| <= 10^4`, `x² + y² <= 2 * 10^8` fits in a 32-bit `int`, but casting to `long` (`(long) x * x + (long) y * y`) protects you if the interviewer raises coordinates to `10^5`+.",
        "**Reach the idea:** Loop over `points`, push each point into a size-`k` max-heap ordered by squared distance descending, evict if `size > k`, and dump the remaining `k` points into `int[k][2]`."
      ],
      bruteForce: {
        approach:
          "Sort all `n` points ascending by their squared distance `x² + y²`, then copy the first `k` points into a new array and return them.",
        time: "O(n log n)",
        space: "O(log n) to O(n) for sorting",
        code: `import java.util.Arrays;

class Solution {
    public int[][] kClosest(int[][] points, int k) {
        Arrays.sort(points, (a, b) -> Long.compare(distSq(a), distSq(b)));
        return Arrays.copyOfRange(points, 0, k);
    }

    private long distSq(int[] p) {
        return (long) p[0] * p[0] + (long) p[1] * p[1];
    }
}`
      },
      optimal: {
        approach:
          "Maintain a **max-heap of size `k`** ordered by squared distance descending so the *farthest* candidate sits at the root. For each point, offer it and if `maxHeap.size() > k`, poll the farthest point away. At the end, the heap holds exactly the `k` closest points.",
        time: "O(n log k)",
        space: "O(k)",
        code: `import java.util.PriorityQueue;

class Solution {
    public int[][] kClosest(int[][] points, int k) {
        // Max-heap: farthest point from origin sits on top
        PriorityQueue<int[]> maxHeap = new PriorityQueue<>(
            (a, b) -> Long.compare(distSq(b), distSq(a))
        );

        for (int[] point : points) {
            maxHeap.offer(point);
            if (maxHeap.size() > k) {
                maxHeap.poll(); // evict farthest point
            }
        }

        int[][] result = new int[k][2];
        for (int i = 0; i < k; i++) {
            result[i] = maxHeap.poll();
        }
        return result;
    }

    private long distSq(int[] p) {
        return (long) p[0] * p[0] + (long) p[1] * p[1];
    }
}`
      },
      whyThisPattern: {
        removes:
          "The size-`k` max-heap avoids sorting all `n` points when `k` is much smaller than `n`, dropping time from `O(n log n)` to `O(n log k)` and extra space to `O(k)` without mutating the input array.",
        alternatives: [
          "**Min-heap of all `n` points:** Takes `O(n log n)` worst-case and `O(n)` space instead of `O(k)`.",
          "**Sorting with `Math.sqrt`:** Wastes CPU on square roots and risks floating-point rounding bugs on ties.",
          "**Sorting all points (`O(n log n)`):** Totally valid when `k ≈ n`, and mutates `points` in place."
        ],
        honestNote:
          "Just like *Kth Largest Element*, **Quickselect** on squared distances can find the `k` closest points in **`O(n)` average time** (`O(n²)` worst case, mutating input). Mention Quickselect as an optimization if `n` is massive and `k` is near `n/2`, and write the clean **`O(n log k)` max-heap** first."
      },
      dryRun: {
        setup: "Trace on `points = [[3, 3], [5, -1], [-2, 4]]`, `k = 2`. Squared distances: `[3, 3] → 18`, `[5, -1] → 26`, `[-2, 4] → 20`.",
        columns: ["Point", "distSq", "Action", "Max-heap (farthest on top)"],
        rows: [
          ["[3, 3]", "18", "offer (size 1)", "[18: [3,3]]"],
          ["[5, -1]", "26", "offer (size 2)", "[26: [5,-1], 18: [3,3]]"],
          ["[-2, 4]", "20", "offer (size 3) → poll [5,-1] (26)", "[20: [-2,4], 18: [3,3]]"]
        ],
        result: "Drain heap into `result`: `[[-2, 4], [3, 3]]`."
      },
      edgeCases: [
        "`k == points.length` → returns all points without ever evicting.",
        "Point at the origin `[0, 0]` → `distSq = 0`, always stays protected unless more than `k` points are at the origin.",
        "Negative coordinates & large values like `[-10000, -10000]` → `long` squared distance is `200,000,000`, zero overflow or sign bug."
      ],
      commonMistake:
        "Using `double` `Math.sqrt` inside the comparator or writing `distSq(b) - distSq(a)` cast to `int` — both risk precision/overflow bugs when coordinates grow large. Always compare exact `long` squared distances with `Long.compare`."
    },

    /* ========================= QUESTION 320 ========================= */
    {
      number: 320,
      title: "Top K Frequent Words",
      difficulty: "Medium",
      statement:
        "Given an array of strings `words` and an integer `k`, return the `k` most frequent strings. Return the answer **sorted by frequency from highest to lowest**. Sort words with the **same frequency** by their **lexicographical (alphabetical) order**.",
      example:
        "Input:  words = [\"i\", \"love\", \"leetcode\", \"i\", \"love\", \"coding\"], k = 2\nOutput: [\"i\", \"love\"]\n\nExplanation: \"i\" and \"love\" both appear 2 times. Since \"i\" comes before \"love\" alphabetically, \"i\" appears first.",
      constraints: [
        "`1 <= words.length <= 500`",
        "`1 <= words[i].length <= 10`",
        "`words[i]` consists of lowercase English letters.",
        "`1 <= k <= number of unique words`"
      ],
      howToThink: [
        "**Step 1 — count first:** Build a `HashMap<String, Integer>` mapping each unique word to its frequency in `O(n)` time.",
        "**Step 2 — be crystal clear on what \"WORST\" means!** In a **min-heap of size `k`**, the *worst* word among our current candidates must sit on top so it gets evicted first. Word `a` is *worse* than word `b` (should sit higher on top to be polled first) when: **`freq(a) < freq(b)`**, OR **`freq(a) == freq(b)` AND `a` is alphabetically LARGER than `b`** (`b.compareTo(a) < 0`!).",
        "**Step 3 — reverse at the end:** Because polling from our min-heap yields **worst → best**, calling `Collections.reverse(result)` flips it to **best → worst** (highest frequency first, alphabetically smallest first on ties).",
        "**Double-check that comparator!** If `\"i\"` (2) and `\"love\"` (2) are both in a size-2 heap, `\"love\"` must sit on top so if a 3rd word ties at 2 (`\"aa\"`), `\"love\"` gets evicted and `\"i\"` stays!"
      ],
      bruteForce: {
        approach:
          "Count word frequencies with a `HashMap`. Put all unique words into an `ArrayList`, sort the entire list by `(freq desc, word asc)`, and return `subList(0, k)`.",
        time: "O(m log m · L) where m = unique words, L = max word length",
        space: "O(m · L)",
        code: `import java.util.*;

class Solution {
    public List<String> topKFrequent(String[] words, int k) {
        Map<String, Integer> freq = new HashMap<>();
        for (String w : words) {
            freq.put(w, freq.getOrDefault(w, 0) + 1);
        }

        List<String> unique = new ArrayList<>(freq.keySet());
        unique.sort((a, b) -> {
            int cmp = Integer.compare(freq.get(b), freq.get(a));
            return cmp != 0 ? cmp : a.compareTo(b);
        });
        return unique.subList(0, k);
    }
}`
      },
      optimal: {
        approach:
          "Count frequencies in a `HashMap`. Then iterate through unique words and maintain a **min-heap of size `k`** where the *lowest frequency* (or on ties, the *lexicographically largest* word) sits at the top. Evict the top whenever `size > k`. Finally, poll all `k` words out and reverse the list so the highest-ranked words come first.",
        time: "O(n + m log k · L)  (m = unique words, L = max word length)",
        space: "O(m · L) for map, O(k) for heap",
        code: `import java.util.*;

class Solution {
    public List<String> topKFrequent(String[] words, int k) {
        Map<String, Integer> freq = new HashMap<>();
        for (String word : words) {
            freq.put(word, freq.getOrDefault(word, 0) + 1);
        }

        // Min-heap of size k: "worst" word sits on top (evicted first)
        // Worst = lower frequency, OR same frequency & alphabetically LARGER
        PriorityQueue<String> minHeap = new PriorityQueue<>((a, b) -> {
            int fa = freq.get(a);
            int fb = freq.get(b);
            if (fa != fb) {
                return Integer.compare(fa, fb);
            }
            return b.compareTo(a);
        });

        for (String word : freq.keySet()) {
            minHeap.offer(word);
            if (minHeap.size() > k) {
                minHeap.poll();
            }
        }

        List<String> result = new ArrayList<>(k);
        while (!minHeap.isEmpty()) {
            result.add(minHeap.poll());
        }
        Collections.reverse(result);
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The size-`k` min-heap avoids sorting all `m` unique words when `k << m`, reducing the ordering step from `O(m log m)` to `O(m log k)` while keeping heap memory at just `O(k)`.",
        alternatives: [
          "**Sorting all unique words (`O(m log m)`):** Cleaner comparator (`freq desc, word asc`), completely fine when `m` is small, and great as a quick sanity check.",
          "**Max-heap of all `m` unique words (`O(m log m)`):** Easier tie-breaker to write (`a.compareTo(b)` directly), but holds all `m` words instead of just `k`.",
          "**Bucket sort by frequency:** Buckets contain unsorted words that still need sorting alphabetically (or a Trie, which is outside this chapter), so the heap is far cleaner here."
        ],
        honestNote:
          "This problem is famous in interviews specifically because of the **reversed lexicographical tie-breaker** inside a min-heap. Always say out loud: *\"In a min-heap of size `k`, the top holds the element I want to throw away first — lower count, or alphabetically later on a tie.\"* That eliminates 90% of bugs."
      },
      dryRun: {
        setup: "Trace on `words = [\"i\", \"love\", \"leetcode\", \"i\", \"love\", \"coding\"]`, `k = 2`. Counts: `{coding:1, i:2, leetcode:1, love:2}`. Iterate in order: `coding`, `i`, `leetcode`, `love`.",
        columns: ["Word (freq)", "Action", "Evicted?", "Min-heap (worst on top)"],
        rows: [
          ["coding (1)", "offer", "no", "[coding(1)]"],
          ["i (2)", "offer", "no", "[coding(1), i(2)]"],
          ["leetcode (1)", "offer (size 3)", "yes → leetcode(1) > coding(1)", "[coding(1), i(2)]"],
          ["love (2)", "offer (size 3)", "yes → coding(1)", "[love(2), i(2)]"]
        ],
        result: "Poll yields `[\"love\", \"i\"]`. `Collections.reverse` returns `[\"i\", \"love\"]`."
      },
      edgeCases: [
        "All words have frequency `1` (e.g., `[\"z\", \"a\", \"b\"]`, `k = 2`) → evicts `\"z\"` first, returns `[\"a\", \"b\"]`.",
        "`k == 1` with tied top frequency (e.g., `[\"b\", \"a\"]`, `k = 1`) → `\"b\"` sits above `\"a\"` and gets evicted, returning `[\"a\"]`.",
        "Single unique word repeated many times → returns `[word]`."
      ],
      commonMistake:
        "Writing `a.compareTo(b)` instead of `b.compareTo(a)` inside the min-heap tie-breaker — that evicts `\"i\"` instead of `\"love\"`, keeping the alphabetically *last* words instead of the *first*!"
    },

    /* ========================= QUESTION 321 ========================= */
    {
      number: 321,
      title: "Sort Characters By Frequency",
      difficulty: "Medium",
      statement:
        "Given a string `s`, sort it in **decreasing order** based on the **frequency** of the characters. The frequency of a character is the number of times it appears in the string. Return the sorted string. If there are multiple valid answers, return **any** of them.",
      example:
        "Input:  s = \"tree\"\nOutput: \"eert\"  (or \"eetr\")\n\nExplanation: 'e' appears twice while 'r' and 't' each appear once. So 'e' must appear before both 'r' and 't'.",
      constraints: [
        "`1 <= s.length <= 5 * 10^5`",
        "`s` consists of uppercase and lowercase English letters and digits."
      ],
      howToThink: [
        "**Notice what you need first:** Count every character's frequency using a `HashMap<Character, Integer>` (works for ASCII, digits, mixed case, even Unicode — no fragile index math!).",
        "**Spot the bounded alphabet size:** Even though `n` can be `500,000`, there are only `U` unique characters (`U <= 62` for letters + digits!). So inserting `U` items into a **max-heap** takes only `O(U log U)` — practically **`O(1)`**!",
        "**Build the answer without `String` concatenation in a loop:** Use a `StringBuilder` (remember `s += ch` inside a loop is `O(n²)` in Java!).",
        "**Reach the idea:** Count chars in a `HashMap`, push all unique chars into a max-heap ordered by frequency descending, pop each char `c`, and append `c` `freq.get(c)` times to a `StringBuilder`."
      ],
      bruteForce: {
        approach:
          "Convert `s` to a `Character[]` array, count frequencies in a `HashMap`, and sort all `n` characters using `Arrays.sort` by `(freq descending, char value ascending)` to keep identical characters grouped together.",
        time: "O(n log n)",
        space: "O(n)",
        code: `import java.util.*;

class Solution {
    public String frequencySort(String s) {
        Map<Character, Integer> freq = new HashMap<>();
        Character[] chars = new Character[s.length()];
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            chars[i] = c;
            freq.put(c, freq.getOrDefault(c, 0) + 1);
        }

        Arrays.sort(chars, (a, b) -> {
            int cmp = Integer.compare(freq.get(b), freq.get(a));
            return cmp != 0 ? cmp : Character.compare(a, b);
        });

        StringBuilder sb = new StringBuilder(s.length());
        for (char c : chars) sb.append(c);
        return sb.toString();
    }
}`
      },
      optimal: {
        approach:
          "Count character frequencies with a `HashMap<Character, Integer>`. Push only the **unique characters** (`U` items) into a **max-heap** ordered by frequency descending. Pop them one by one and append each character `freq.get(c)` times into a pre-sized `StringBuilder`.",
        time: "O(n + U log U)  (where U <= 62 unique chars, so effectively O(n))",
        space: "O(n) for the output StringBuilder (O(U) for map & heap)",
        code: `import java.util.*;

class Solution {
    public String frequencySort(String s) {
        Map<Character, Integer> freq = new HashMap<>();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            freq.put(c, freq.getOrDefault(c, 0) + 1);
        }

        PriorityQueue<Character> maxHeap = new PriorityQueue<>(
            (a, b) -> Integer.compare(freq.get(b), freq.get(a))
        );
        maxHeap.addAll(freq.keySet());

        StringBuilder sb = new StringBuilder(s.length());
        while (!maxHeap.isEmpty()) {
            char c = maxHeap.poll();
            int count = freq.get(c);
            for (int i = 0; i < count; i++) {
                sb.append(c);
            }
        }
        return sb.toString();
    }
}`
      },
      whyThisPattern: {
        removes:
          "Ordering only the `U` unique characters in a max-heap instead of sorting all `n` character positions cuts `O(n log n)` down to `O(n + U log U)` — massive when `s.length()` hits `500,000`!",
        alternatives: [
          "**Sorting all `n` characters (`O(n log n)`):** Wastes time re-ordering identical copies of the same letter.",
          "**Sorting only `freq.keySet()` in a `List`:** Also `O(n + U log U)` and equally fast — just replaces the heap with `list.sort(...)`.",
          "**`int[128]` instead of `HashMap`:** Faster for pure ASCII, though `HashMap` naturally supports Unicode if the interviewer asks."
        ],
        honestNote:
          "**Bucket Sort** (array of `List<Character>` indexed by frequency `1..n`) runs in strict **`O(n)` time** even if the alphabet were unbounded (`U = n`). Mention bucket sort as a follow-up if the interviewer removes the ASCII/letter constraint; for standard alphabets, `maxHeap` over unique chars is cleaner and uses only `O(U)` extra space."
      },
      dryRun: {
        setup: "Trace on `s = \"tree\"`. Frequency map: `{'t': 1, 'r': 1, 'e': 2}`.",
        columns: ["Step", "Polled char", "count", "Appended", "StringBuilder"],
        rows: [
          ["1", "'e'", "2", "\"ee\"", "\"ee\""],
          ["2", "'r'", "1", "\"r\"", "\"eer\""],
          ["3", "'t'", "1", "\"t\"", "\"eert\""]
        ],
        result: "Returns `\"eert\"` (valid because `'e'` appears twice first, followed by `'r'` and `'t'`)."
      },
      edgeCases: [
        "Case sensitivity: `\"Aabb\"` → `'A'` and `'a'` are distinct keys! Output is `\"bbAa\"` or `\"bbaA\"` (never `\"baba\"`).",
        "All identical characters `\"aaaa\"` → heap has 1 entry, returns `\"aaaa\"`.",
        "Digits and mixed characters `\"2a554442f544asfasssffffasss\"` → `HashMap` handles digits, uppercase, and lowercase cleanly."
      ],
      commonMistake:
        "Sorting without grouping ties in brute force (forgetting `Character.compare(a, b)` when counts match), which can interleave tied characters like `\"caca\"` instead of `\"ccaa\"` — OR using `String += c` inside the loop and hitting Time Limit Exceeded on `n = 5 * 10^5`."
    },

    /* ========================= QUESTION 322 ========================= */
    {
      number: 322,
      title: "Find K Pairs with Smallest Sums",
      difficulty: "Medium",
      statement:
        "You are given two integer arrays `nums1` and `nums2` sorted in **non-decreasing order**, and an integer `k`. Define a pair `(u, v)` consisting of one element from `nums1` and one element from `nums2`. Return the `k` pairs `(u1, v1), (u2, v2), ..., (uk, vk)` with the **smallest sums**.",
      example:
        "Input:  nums1 = [1, 7, 11], nums2 = [2, 4, 6], k = 3\nOutput: [[1, 2], [1, 4], [1, 6]]\n\nExplanation: All pairs sorted by sum: [1,2](3), [1,4](5), [1,6](7), [7,2](9), [7,4](11), [11,2](13), [7,6](13), [11,4](15), [11,6](17).",
      constraints: [
        "`1 <= nums1.length, nums2.length <= 10^5`",
        "`-10^9 <= nums1[i], nums2[i] <= 10^9`",
        "`1 <= k <= 10^4`",
        "`k <= nums1.length * nums2.length` (all `k` pairs exist)."
      ],
      howToThink: [
        "**See the hidden `k` sorted lists!** For each fixed index `i` in `nums1`, the sequence `(nums1[i], nums2[0]), (nums1[i], nums2[1]), (nums1[i], nums2[2]), ...` is already **sorted ascending** because `nums2` is sorted!",
        "**That turns this straight into K-Way Merge!** We never need to generate all `n1 * n2` pairs (which could be `10^10` pairs!). We only seed the **first column** `(i, 0)` for `i = 0 .. min(nums1.length, k) - 1`.",
        "**Why stop seeding at `k`?** Because `nums1` is also sorted, pair `(k, 0)` is already >= all `k` pairs `(0, 0), (1, 0), ..., (k - 1, 0)`, so it can never be among the `k` smallest!",
        "**No visited set needed:** Each row `i` advances strictly along `j → j + 1`. Every `(i, j)` pair is generated **at most once**!"
      ],
      bruteForce: {
        approach:
          "Generate all `nums1.length * nums2.length` pairs, sort them all by sum ascending, and take the first `k` pairs. (Also times out / OOMs immediately when arrays have `10^5` elements.)",
        time: "O(m · n · log(m · n))",
        space: "O(m · n)",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> kSmallestPairs(int[] nums1, int[] nums2, int k) {
        List<int[]> all = new ArrayList<>();
        for (int a : nums1) {
            for (int b : nums2) {
                all.add(new int[] { a, b });
            }
        }
        all.sort((x, y) -> Long.compare((long) x[0] + x[1], (long) y[0] + y[1]));

        List<List<Integer>> res = new ArrayList<>();
        for (int i = 0; i < Math.min(k, all.size()); i++) {
            res.add(Arrays.asList(all.get(i)[0], all.get(i)[1]));
        }
        return res;
    }
}`
      },
      optimal: {
        approach:
          "Model each element `nums1[i]` as the start of its own sorted list paired with `nums2`. Seed a **min-heap** with `{i, 0}` for `i = 0 .. min(nums1.length, k) - 1`, ordered by `nums1[i] + nums2[j]` (using `long` to avoid overflow). Repeat `k` times: poll the smallest pair `{i, j}`, add `[nums1[i], nums2[j]]` to `result`, and if `j + 1 < nums2.length`, push `{i, j + 1}`.",
        time: "O(k log(min(k, m)))  (m = nums1.length)",
        space: "O(min(k, m))",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> kSmallestPairs(int[] nums1, int[] nums2, int k) {
        List<List<Integer>> result = new ArrayList<>(k);
        if (nums1.length == 0 || nums2.length == 0 || k == 0) {
            return result;
        }

        // Min-heap holds {i, j} indices ordered by nums1[i] + nums2[j]
        PriorityQueue<int[]> minHeap = new PriorityQueue<>((a, b) -> {
            long sumA = (long) nums1[a[0]] + nums2[a[1]];
            long sumB = (long) nums1[b[0]] + nums2[b[1]];
            return Long.compare(sumA, sumB);
        });

        // Seed the first column of up to k rows (no visited set needed!)
        int limit = Math.min(nums1.length, k);
        for (int i = 0; i < limit; i++) {
            minHeap.offer(new int[] { i, 0 });
        }

        while (k > 0 && !minHeap.isEmpty()) {
            int[] cur = minHeap.poll();
            int i = cur[0], j = cur[1];
            result.add(Arrays.asList(nums1[i], nums2[j]));
            k--;

            // Advance strictly right within row i
            if (j + 1 < nums2.length) {
                minHeap.offer(new int[] { i, j + 1 });
            }
        }
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "K-Way Merge avoids generating all `m * n` (up to `10^10`!) pairs by exploring only the smallest frontier right beside pairs already selected — doing only `O(k)` pops and pushes!",
        alternatives: [
          "**Generating all pairs + max-heap of size `k`:** Still `O(m · n log k)`, which times out when `m, n = 10^5`.",
          "**Expanding both `(i + 1, j)` and `(i, j + 1)` from `(0, 0)`:** Also works in `O(k log k)`, *but* generates duplicates like `(1, 1)` from both `(0, 1)` and `(1, 0)`, forcing you to maintain a `HashSet`.",
          "**Two pointers:** Fails because you can't advance one pointer without missing smaller combinations from earlier indices."
        ],
        honestNote:
          "Notice that seeding `{i, 0}` for `i < min(m, k)` is much cleaner than the 2D BFS-style expansion `(i+1, j)` + `(i, j+1)` because it **completely eliminates duplicate states and the visited set**! Bonus micro-optimization: if `nums2.length < nums1.length`, you can seed the shorter array as the outer list if you track swap order."
      },
      dryRun: {
        setup: "Trace on `nums1 = [1, 7, 11]`, `nums2 = [2, 4, 6]`, `k = 3`. Initial min-heap seeded with `(0,0):3`, `(1,0):9`, `(2,0):13`.",
        columns: ["Pop #", "Polled (i, j)", "Pair (sum)", "Pushed next", "Heap after (sorted)"],
        rows: [
          ["1", "(0, 0)", "[1, 2] (3)", "(0, 1) → [1, 4] (5)", "[(0,1):5, (1,0):9, (2,0):13]"],
          ["2", "(0, 1)", "[1, 4] (5)", "(0, 2) → [1, 6] (7)", "[(0,2):7, (1,0):9, (2,0):13]"],
          ["3", "(0, 2)", "[1, 6] (7)", "none (j+1 == 3)", "[(1,0):9, (2,0):13]"]
        ],
        result: "Returns `[[1, 2], [1, 4], [1, 6]]`."
      },
      edgeCases: [
        "Extreme values `nums1 = [-10^9, 10^9]`, `nums2 = [-10^9, 10^9]` → `sumA - sumB` overflows 32-bit `int`! Using `long` + `Long.compare` prevents silent wrap-around.",
        "Duplicates in both arrays (e.g., `nums1 = [1, 1, 2]`, `nums2 = [1, 2, 3]`, `k = 2`) → returns `[[1, 1], [1, 1]]` accurately because we seed by *index*, not value.",
        "`k > m` (e.g., `nums1 = [1, 2]`, `nums2 = [3]`, `k = 2`) → `limit = Math.min(2, 2) = 2`, returns `[[1, 3], [2, 3]]`."
      ],
      commonMistake:
        "Forgetting to cap the seed loop at `Math.min(nums1.length, k)` (wasting `O(m)` time when `m = 10^5` and `k = 5`), OR subtracting `int` sums inside the comparator and overflowing on `10^9 + 10^9 - (-10^9 - 10^9)`."
    },

    /* ========================= QUESTION 323 ========================= */
    {
      number: 323,
      title: "Kth Smallest Element in a Sorted Matrix",
      difficulty: "Medium",
      statement:
        "Given an `n × n` matrix where each of the **rows and columns** is sorted in ascending order, return the `k`-th smallest element in the matrix. Note that it is the `k`-th smallest element in **sorted order**, not the `k`-th distinct element.",
      example:
        "Input:\n  matrix = [\n    [ 1,  5,  9],\n    [10, 11, 13],\n    [12, 13, 15]\n  ], k = 8\nOutput: 13\n\nExplanation: All elements sorted are [1, 5, 9, 10, 11, 12, 13, 13, 15]. The 8th smallest is 13.",
      constraints: [
        "`n == matrix.length == matrix[i].length`",
        "`1 <= n <= 300`",
        "`-10^9 <= matrix[i][j] <= 10^9`",
        "`1 <= k <= n²`",
        "All rows and columns are guaranteed sorted in non-decreasing order."
      ],
      howToThink: [
        "**Notice it is literally K-Way Merge!** Each row of the matrix is already a sorted list. We just want the `k`-th item popped when merging the first `min(n, k)` sorted rows!",
        "**Why only seed `min(n, k)` rows?** Because the first column is sorted too, row `k` starts with a value >= all `k` elements above it (`matrix[0][0] .. matrix[k-1][0]`), so row `k` can never hold the `k`-th smallest.",
        "**Trace the invariant:** Seed `{r, 0, matrix[r][0]}` into a min-heap for `r = 0 .. min(n, k) - 1`. Repeat `k` times: pop `{r, c, val}` (on the `k`-th pop, return `val`!), and if `c + 1 < n`, push `{r, c + 1, matrix[r][c + 1]}`.",
        "**Notice the alternative too:** Because columns are *also* sorted, you can binary-search on the **value range** `[matrix[0][0], matrix[n-1][n-1]]` and count elements `<= mid` in `O(n)` using a staircase walk from the bottom-left corner!"
      ],
      bruteForce: {
        approach:
          "Copy all `n²` elements from the matrix into a 1D array, sort it ascending, and return `arr[k - 1]`.",
        time: "O(n² log n)",
        space: "O(n²)",
        code: `import java.util.Arrays;

class Solution {
    public int kthSmallest(int[][] matrix, int k) {
        int n = matrix.length;
        int[] flat = new int[n * n];
        int idx = 0;
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < n; c++) {
                flat[idx++] = matrix[r][c];
            }
        }
        Arrays.sort(flat);
        return flat[k - 1];
    }
}`
      },
      optimal: {
        approach:
          "Treat each row as a sorted list and run a **K-Way Merge** with a min-heap holding `{row, col, value}`. Seed column `0` for the first `min(n, k)` rows. Pop the minimum element `k` times; after each pop, push its right neighbor `{row, col + 1, matrix[row][col + 1]}` if it exists. The value from the `k`-th pop is the answer.",
        time: "O(k log(min(n, k)))  (and seed O(min(n, k)))",
        space: "O(min(n, k))",
        code: `import java.util.PriorityQueue;

class Solution {
    public int kthSmallest(int[][] matrix, int k) {
        int n = matrix.length;
        // Min-heap stores {row, col, value}
        PriorityQueue<int[]> minHeap = new PriorityQueue<>(
            (a, b) -> Integer.compare(a[2], b[2])
        );

        int rowsToSeed = Math.min(n, k);
        for (int r = 0; r < rowsToSeed; r++) {
            minHeap.offer(new int[] { r, 0, matrix[r][0] });
        }

        int answer = 0;
        for (int step = 0; step < k; step++) {
            int[] cur = minHeap.poll();
            int r = cur[0], c = cur[1];
            answer = cur[2];

            if (c + 1 < n) {
                minHeap.offer(new int[] { r, c + 1, matrix[r][c + 1] });
            }
        }
        return answer;
    }
}`
      },
      whyThisPattern: {
        removes:
          "K-Way Merge exploits row and column sorting so you never copy or sort all `n²` elements — only visiting the `k` smallest entries and storing at most `min(n, k)` frontier nodes at once.",
        alternatives: [
          "**Flattening & sorting (`O(n² log n)`):** Ignores both sorted rows and sorted columns and wastes `O(n²)` memory.",
          "**Max-heap of size `k` over all cells:** Takes `O(n² log k)` time and `O(k)` space — still scans every cell of the matrix.",
          "**Diagonal indexing guess:** Incorrect! Elements are *not* globally sorted row-by-row or diagonal-by-diagonal."
        ],
        honestNote:
          "**Binary Search on the value space** (`lo = matrix[0][0]`, `hi = matrix[n-1][n-1]`, counting `<= mid` from bottom-left in `O(n)`) runs in **`O(n log(max - min))` time and `O(1)` extra space**! When `k` is close to `n²` and memory is tight, binary search beats the heap (`O(n)` space). When `k` is small (`k << n²`), the **K-Way Merge min-heap** is faster. Know both!"
      },
      dryRun: {
        setup: "Trace on `matrix = [[1,5,9],[10,11,13],[12,13,15]]`, `k = 8`. Seeded min-heap: `(0,0):1`, `(1,0):10`, `(2,0):12`.",
        columns: ["Step", "Polled (r,c):val", "Pushed right neighbor", "Min-heap after (sorted)"],
        rows: [
          ["1", "(0,0): 1", "(0,1): 5", "[5, 10, 12]"],
          ["2", "(0,1): 5", "(0,2): 9", "[9, 10, 12]"],
          ["3", "(0,2): 9", "none (col end)", "[10, 12]"],
          ["4", "(1,0): 10", "(1,1): 11", "[11, 12]"],
          ["5", "(1,1): 11", "(1,2): 13", "[12, 13]"],
          ["6", "(2,0): 12", "(2,1): 13", "[13(1,2), 13(2,1)]"],
          ["7", "(1,2): 13", "none (col end)", "[13(2,1)]"],
          ["8", "(2,1): 13", "(2,2): 15", "[15]"]
        ],
        result: "On step 8, `answer = 13`. Returns `13`."
      },
      edgeCases: [
        "`1 × 1` matrix `[[-5]]`, `k = 1` → returns `-5` immediately.",
        "`k = 1` → returns `matrix[0][0]` after 1 pop.",
        "`k = n²` → pops everything and returns `matrix[n-1][n-1]` (if `k` were huge, you could even mention returning `matrix[n-1][n-1]` directly)."
      ],
      commonMistake:
        "Assuming `matrix[r][c]` values are globally sorted row-by-row (e.g., returning `matrix[(k-1)/n][(k-1)%n]`). Look at the example: `9` (row 0, col 2) is smaller than `10` (row 1, col 0), and `12` (row 2, col 0) is smaller than `13` (row 1, col 2)!"
    },

    /* ========================= QUESTION 324 ========================= */
    {
      number: 324,
      title: "Reorganize String",
      difficulty: "Medium",
      statement:
        "Given a string `s`, rearrange the characters of `s` so that **any two adjacent characters are not the same**. Return any possible valid rearrangement of `s`, or return `\"\"` (empty string) if it is impossible.",
      example:
        "Input:  s = \"aab\"\nOutput: \"aba\"\n\nInput:  s = \"aaab\"\nOutput: \"\"\nExplanation: 'a' appears 3 times in length 4, so two 'a's must touch.",
      constraints: [
        "`1 <= s.length <= 500`",
        "`s` consists of lowercase English letters `'a'`–`'z'`."
      ],
      howToThink: [
        "**Quick impossibility check:** If any single character appears more than `(n + 1) / 2` times (for `n = 4`, max allowed is `2`; for `n = 5`, max allowed is `3`), it is *mathematically impossible* to separate all copies — return `\"\"` right away.",
        "**Greedy intuition — always spend the most frequent available letter!** Why? Because if you save a high-frequency letter like `'a'` until the end, you will run out of filler letters and get forced into `\"...aa\"`.",
        "**How do we prevent picking the same letter twice in a row?** When we pop the top character `cur`, place it, decrement its count, and **hold it aside in a `prev` slot for exactly 1 turn**! On the next step we pop the *second* most frequent letter, and *then* push `prev` back into the heap.",
        "**Reach the idea:** Count letters in `int[26]`, push `{charIdx, count}` into a **max-heap**, loop with a 1-step `prev` cooldown until the heap empties."
      ],
      bruteForce: {
        approach:
          "Generate permutations via backtracking while pruning adjacent equal characters, returning the first valid string found.",
        time: "O(n!)",
        space: "O(n) recursion stack",
        code: `class Solution {
    public String reorganizeString(String s) {
        int[] freq = new int[26];
        for (char c : s.toCharArray()) freq[c - 'a']++;
        char[] out = new char[s.length()];
        return backtrack(out, 0, freq) ? new String(out) : "";
    }

    private boolean backtrack(char[] out, int idx, int[] freq) {
        if (idx == out.length) return true;
        for (int c = 0; c < 26; c++) {
            if (freq[c] == 0) continue;
            if (idx > 0 && out[idx - 1] == (char) ('a' + c)) continue;
            out[idx] = (char) ('a' + c);
            freq[c]--;
            if (backtrack(out, idx + 1, freq)) return true;
            freq[c]++;
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Count letter frequencies in `int[26]`. If any count exceeds `(n + 1) / 2`, return `\"\"`. Push every nonzero `{letterIdx, count}` into a **max-heap** ordered by count descending. Keep a `prev` holding variable (initially `null`): each step pops the most frequent available letter, appends it, decrements its count, re-inserts the old `prev` (if any) back into the heap, and sets `prev` to the current entry if it still has count `> 0`.",
        time: "O(n log 26) = O(n)",
        space: "O(n) for output StringBuilder (O(26) = O(1) for heap & array)",
        code: `import java.util.PriorityQueue;

class Solution {
    public String reorganizeString(String s) {
        int n = s.length();
        int[] freq = new int[26];
        int maxAllowed = (n + 1) / 2;

        for (int i = 0; i < n; i++) {
            int idx = s.charAt(i) - 'a';
            freq[idx]++;
            if (freq[idx] > maxAllowed) {
                return ""; // impossible early exit
            }
        }

        // Max-heap of {charIdx, count}
        PriorityQueue<int[]> maxHeap = new PriorityQueue<>(
            (a, b) -> Integer.compare(b[1], a[1])
        );
        for (int i = 0; i < 26; i++) {
            if (freq[i] > 0) {
                maxHeap.offer(new int[] { i, freq[i] });
            }
        }

        StringBuilder sb = new StringBuilder(n);
        int[] prev = null; // held aside for 1 turn so it cannot repeat immediately

        while (!maxHeap.isEmpty()) {
            int[] cur = maxHeap.poll();
            sb.append((char) ('a' + cur[0]));
            cur[1]--;

            if (prev != null) {
                maxHeap.offer(prev);
            }
            prev = cur[1] > 0 ? cur : null;
        }

        return sb.length() == n ? sb.toString() : "";
    }
}`
      },
      whyThisPattern: {
        removes:
          "The greedy max-heap eliminates backtracking completely by always spending the letter that is in greatest danger of running out of separators — dropping `O(n!)` down to `O(n)`.",
        alternatives: [
          "**Placing alphabetically:** Fails on `\"aab\"` if you don't prioritize highest count (consider `\"abb\"` → starting with `'a'` gives `\"abb\"`, forcing two `'b'`s together!).",
          "**Brute force permutations (`O(n!)`):** Times out even for `n = 20`.",
          "**Sorting all characters then interleaving halves:** Works *only* if you put the single most frequent letter first at even indices `0, 2, 4, ...`."
        ],
        honestNote:
          "An even-odd index placement trick (put the **most frequent char at `0, 2, 4, ...`**, then fill remaining even slots and wrap to odd slots `1, 3, 5, ...`) solves this in strict `O(n)` with no heap at all! Still, the **max-heap + cooldown `prev`** pattern is super worth mastering because it directly generalizes to **Task Scheduler** (Q325) and *Rearrange String k Distance Apart*."
      },
      dryRun: {
        setup: "Trace on `s = \"aab\"` (`n = 3`, `maxAllowed = 2`). Freq: `a:2, b:1`. Max-heap starts at `[a:2, b:1]`, `prev = null`.",
        columns: ["Step", "Polled cur", "Appended", "Re-offered prev", "New prev", "Heap after"],
        rows: [
          ["1", "a:2", "'a' (\"a\")", "none", "a:1", "[b:1]"],
          ["2", "b:1", "'b' (\"ab\")", "a:1", "null", "[a:1]"],
          ["3", "a:1", "'a' (\"aba\")", "none", "null", "[]"]
        ],
        result: "`sb.length() == 3 == n`. Returns `\"aba\"`."
      },
      edgeCases: [
        "Single character `\"z\"` → `maxAllowed = 1`, returns `\"z\"`.",
        "Exact limit `\"aab\"` (2 out of 3) or `\"aabab\"` (3 out of 5) → valid! Returns `\"aba\"` / `\"ababa\"`.",
        "One over limit `\"aaab\"` (3 out of 4, `maxAllowed = 2`) → early exit returns `\"\"`."
      ],
      commonMistake:
        "Popping only the top 1 character and re-inserting it immediately (it just gets popped again!), OR forgetting to put `prev` back into the heap *after* polling `cur` instead of *before* polling `cur`."
    },

    /* ========================= QUESTION 325 ========================= */
    {
      number: 325,
      title: "Task Scheduler",
      difficulty: "Medium",
      statement:
        "You are given an array of CPU `tasks`, each represented by an uppercase letter `'A'`–`'Z'`, and a non-negative integer cooldown `n`. Each interval executes either **one task** or stays **idle**. Identical tasks must be separated by **at least `n` intervals** (e.g., if `n = 2` and `'A'` runs at tick `1`, `'A'` cannot run again until tick `4`). Return the **minimum number of CPU intervals** required to complete all tasks.",
      example:
        "Input:  tasks = ['A', 'A', 'A', 'B', 'B', 'B'], n = 2\nOutput: 8\n\nExplanation: One optimal schedule is:\nA -> B -> idle -> A -> B -> idle -> A -> B (8 intervals total).",
      constraints: [
        "`1 <= tasks.length <= 10^4`",
        "`tasks[i]` is an uppercase English letter `'A'`–`'Z'`.",
        "`0 <= n <= 100`"
      ],
      howToThink: [
        "**Notice that task names don't matter — only their remaining counts!** We just want to finish the most frequent tasks as early as possible so their cooldown gaps overlap with other tasks instead of forcing idle slots at the end.",
        "**Generalize Question 324 (*Reorganize String*):** There, the cooldown was `n = 1` so a single `prev` variable held the cooling letter. Here, the cooldown is arbitrary `n`, so we replace `prev` with a **FIFO `Queue<int[]>`** storing `{remainingCount, readyAtTime}`!",
        "**Why is a FIFO Queue enough (no second heap)?** Every task we run gets cooled until `time + n`. Since `time` strictly increases by `1` each tick, the `readyAtTime` values enter the queue in **strictly increasing order** — so the earliest task to finish cooling is always at `cooldown.peek()`!",
        "**Reach the idea:** Keep a **max-heap** of ready task counts and a **cooldown queue**. Each tick: increment `time`, run the highest-count ready task (if any) and push `{rem - 1, time + n}` into the queue if `rem - 1 > 0`, and move any task whose `readyAtTime == time` back into the max-heap."
      ],
      bruteForce: {
        approach:
          "Use an `int[26]` count array and an `int[26]` `nextAvailable` array. On each tick `time`, linearly scan all 26 letters to find the eligible letter (`nextAvailable[i] <= time`) with the largest remaining count, run it, and update `nextAvailable[i] = time + n + 1`. Stop when total remaining tasks hit `0`.",
        time: "O(26 · totalTime)",
        space: "O(26) = O(1)",
        code: `class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] freq = new int[26];
        int[] readyAt = new int[26];
        for (char c : tasks) freq[c - 'A']++;

        int remaining = tasks.length;
        int time = 0;

        while (remaining > 0) {
            time++;
            int best = -1;
            for (int i = 0; i < 26; i++) {
                if (freq[i] > 0 && readyAt[i] <= time) {
                    if (best == -1 || freq[i] > freq[best]) {
                        best = i;
                    }
                }
            }
            if (best != -1) {
                freq[best]--;
                readyAt[best] = time + n + 1;
                remaining--;
            }
        }
        return time;
    }
}`
      },
      optimal: {
        approach:
          "Count frequencies in `int[26]` and push all nonzero counts into a **max-heap** (ready tasks). Pair it with an `ArrayDeque<int[]>` cooldown queue storing `{remaining, readyAtTime}` in sorted order. On each tick `time`, execute the most frequent ready task (if the heap is non-empty), enqueue it with `readyAtTime = time + n` if executions remain, and immediately return any task whose `readyAtTime == time` back into the max-heap. Stop when both structures are empty.",
        time: "O(tasks.length + totalTime · log 26)  (log 26 is constant)",
        space: "O(26) = O(1)",
        code: `import java.util.*;

class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] freq = new int[26];
        for (char task : tasks) {
            freq[task - 'A']++;
        }

        // Max-heap of remaining counts for tasks ready to run right now
        PriorityQueue<Integer> maxHeap = new PriorityQueue<>(
            (a, b) -> Integer.compare(b, a)
        );
        for (int count : freq) {
            if (count > 0) {
                maxHeap.offer(count);
            }
        }

        // FIFO queue holds {remainingCount, readyAtTime} for cooling tasks
        Deque<int[]> cooldown = new ArrayDeque<>();
        int time = 0;

        while (!maxHeap.isEmpty() || !cooldown.isEmpty()) {
            time++;

            if (!maxHeap.isEmpty()) {
                int remaining = maxHeap.poll() - 1;
                if (remaining > 0) {
                    cooldown.offer(new int[] { remaining, time + n });
                }
            }

            if (!cooldown.isEmpty() && cooldown.peek()[1] == time) {
                maxHeap.offer(cooldown.poll()[0]);
            }
        }
        return time;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The max-heap picks the most urgent task in `O(log U)` instead of scanning all task types every tick, while the FIFO cooldown queue tracks ready times in `O(1)` without scanning or sorting.",
        alternatives: [
          "**Always running alphabetical order:** Fails on `['A','A','A','B','C']` if you delay the heavy task `'A'` instead of starting it immediately.",
          "**Sorting counts every round of `n + 1`:** Also works, though more verbose and less general if tasks arrive dynamically.",
          "**Skipping idle ticks:** Note that when `maxHeap` is empty, you can even jump `time = cooldown.peek()[1] - 1` before the next loop iteration to avoid stepping through huge `n` idle ticks!"
        ],
        honestNote:
          "There is a famous **`O(tasks.length)` math formula** with `O(1)` space: let `maxFreq` be the highest frequency and `countMax` be how many tasks share `maxFreq`. Then the answer is `Math.max(tasks.length, (maxFreq - 1) * (n + 1) + countMax)`. Mention that formula honestly as the optimal closed-form follow-up! The **max-heap + cooldown queue** is what interviewers love to see when they ask you to *print the actual schedule* or extend to dynamic task arrival."
      },
      dryRun: {
        setup: "Trace on `tasks = ['A','A','A','B','B','B']`, `n = 2`. Initial `maxHeap = [3, 3]`, `cooldown = []`, `time = 0`.",
        columns: ["time", "Polled from heap", "Enqueued (rem, readyAt)", "Moved back to heap?", "Heap after", "Queue after"],
        rows: [
          ["1", "3 (rem 2)", "(2, 3)", "no", "[3]", "[(2, 3)]"],
          ["2", "3 (rem 2)", "(2, 4)", "no", "[]", "[(2, 3), (2, 4)]"],
          ["3", "idle", "—", "yes → 2", "[2]", "[(2, 4)]"],
          ["4", "2 (rem 1)", "(1, 6)", "yes → 2", "[2]", "[(1, 6)]"],
          ["5", "2 (rem 1)", "(1, 7)", "no", "[]", "[(1, 6), (1, 7)]"],
          ["6", "idle", "—", "yes → 1", "[1]", "[(1, 7)]"],
          ["7", "1 (rem 0)", "—", "yes → 1", "[1]", "[]"],
          ["8", "1 (rem 0)", "—", "no", "[]", "[]"]
        ],
        result: "Both `maxHeap` and `cooldown` are empty at `time = 8`. Returns `8`."
      },
      edgeCases: [
        "`n = 0` (no cooldown) → `readyAt = time + 0 = time`, so every unfinished task returns to the heap at the end of the exact same tick! Returns `tasks.length`.",
        "Single task type `['A', 'A', 'A']`, `n = 2` → runs at ticks 1, 4, 7; returns `7`.",
        "Many distinct low-frequency tasks (e.g., `['A','B','C','D','E','F']`, `n = 2`) → zero idle ticks needed, returns `6`."
      ],
      commonMistake:
        "Off-by-one error on `readyAtTime`! Using `time + n + 1` AND checking `== time` *at the end* of the tick adds 1 extra idle slot (`A _ _ _ A` instead of `A _ _ A`). Either push `time + n` and check at the *end* of tick `time`, OR push `time + n + 1` and check at the *start* of tick `time`."
    },

    /* ========================= QUESTION 326 ========================= */
    {
      number: 326,
      title: "Meeting Rooms II",
      difficulty: "Medium",
      statement:
        "Given an array of meeting time intervals `intervals` where `intervals[i] = [start_i, end_i]`, return the **minimum number of conference rooms required** so that no two overlapping meetings share a room. Note that a meeting ending at time `t` and another starting at time `t` do **not** overlap (the room can be reused immediately).",
      example:
        "Input:  intervals = [[0, 30], [5, 10], [15, 20]]\nOutput: 2\n\nExplanation:\nRoom 1 hosts [0, 30].\nRoom 2 hosts [5, 10], then frees up at 10 and hosts [15, 20].",
      constraints: [
        "`1 <= intervals.length <= 10^4`",
        "`0 <= start_i < end_i <= 10^6`"
      ],
      howToThink: [
        "**Process meetings chronologically:** Sort `intervals` by `start` time ascending so you assign rooms in the exact order meetings begin.",
        "**Which occupied room should you check first?** You don't care about the room that finishes at `30` — you only care about the room that **frees up the earliest**! If even the earliest-ending room is still busy (`earliestEnd > start`), then *all* rooms are busy and you must open a new room.",
        "**What data structure always gives you the earliest end time?** A **min-heap of end times** (`PriorityQueue<Integer>`)!",
        "**Trace the neat size invariant:** When a room frees up (`minHeap.peek() <= start`), **poll** the old end time and **offer** the new end time (reusing the same room — heap size stays unchanged!). When no room is free, just **offer** the new end time (opening a new room — heap size grows by 1!). At the end, `minHeap.size()` is the exact maximum number of rooms ever needed simultaneously."
      ],
      bruteForce: {
        approach:
          "Sort intervals by start time. Maintain a list of room end times. For each meeting `[start, end]`, linearly scan the list for any room with `roomEnd <= start`; if found, update that room's end time, otherwise add a new room.",
        time: "O(n²)",
        space: "O(n)",
        code: `import java.util.*;

class Solution {
    public int minMeetingRooms(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        List<Integer> roomEnds = new ArrayList<>();

        for (int[] meeting : intervals) {
            boolean reused = false;
            for (int i = 0; i < roomEnds.size(); i++) {
                if (roomEnds.get(i) <= meeting[0]) {
                    roomEnds.set(i, meeting[1]);
                    reused = true;
                    break;
                }
            }
            if (!reused) {
                roomEnds.add(meeting[1]);
            }
        }
        return roomEnds.size();
    }
}`
      },
      optimal: {
        approach:
          "Sort `intervals` by start time ascending. Keep a **min-heap of active room end times**. For each meeting `[start, end]`, if `!minHeap.isEmpty() && minHeap.peek() <= start`, pop the earliest-ending room (reuse it). Then push `end` into the heap. Because rooms are only popped when reused, the final `minHeap.size()` equals the peak number of rooms required.",
        time: "O(n log n)",
        space: "O(n)",
        code: `import java.util.Arrays;
import java.util.PriorityQueue;

class Solution {
    public int minMeetingRooms(int[][] intervals) {
        if (intervals == null || intervals.length == 0) {
            return 0;
        }

        // 1. Sort meetings by start time ascending
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));

        // 2. Min-heap tracks the end time of each currently occupied room
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();

        for (int[] meeting : intervals) {
            int start = meeting[0];
            int end = meeting[1];

            // Reuse the earliest-ending room if it is already free
            if (!minHeap.isEmpty() && minHeap.peek() <= start) {
                minHeap.poll();
            }

            minHeap.offer(end);
        }

        return minHeap.size();
    }
}`
      },
      whyThisPattern: {
        removes:
          "The min-heap removes the `O(n)` linear scan over all existing rooms on every meeting, replacing it with an `O(1)` check of `minHeap.peek()` and `O(log n)` updates — dropping total time from `O(n²)` to `O(n log n)`.",
        alternatives: [
          "**Checking only the *previous* meeting's end time:** Fails! In `[[0, 30], [5, 10], [15, 20]]`, comparing `[15, 20]` only to `[0, 30]` misses that room 2 finished at `10`.",
          "**Sorting by end time:** Doesn't directly tell you whether rooms overlap at the moment a new meeting starts.",
          "**Time-array difference sweep (`int[maxTime]`):** Wastes memory when timestamps reach `10^6` or `10^9`."
        ],
        honestNote:
          "**Chronological Sweep Line (two sorted arrays: `starts[]` and `ends[]` with two pointers)** also solves this in **`O(n log n)` time and `O(n)` space** — and often runs slightly faster in Java with zero heap boxing! Note one huge advantage of the **min-heap** approach: if the interviewer adds a follow-up like *\"assign a specific room ID to each meeting\"* (Meeting Rooms III), the min-heap adapts effortlessly while the sweep line loses which room belongs to which meeting."
      },
      dryRun: {
        setup: "Trace on `intervals = [[0, 30], [5, 10], [15, 20]]` (already sorted by start time).",
        columns: ["Meeting", "minHeap.peek() <= start?", "Action", "Min-heap after (end times)", "size"],
        rows: [
          ["[0, 30]", "heap empty", "offer 30", "[30]", "1"],
          ["[5, 10]", "30 <= 5 → false", "offer 10 (new room)", "[10, 30]", "2"],
          ["[15, 20]", "10 <= 15 → true", "poll 10, offer 20 (reuse room)", "[20, 30]", "2"]
        ],
        result: "Returns `minHeap.size() = 2`."
      },
      edgeCases: [
        "Back-to-back meetings `[[0, 10], [10, 20]]` → `10 <= 10` is `true`, so room is reused; returns `1`.",
        "Identical intervals `[[5, 10], [5, 10], [5, 10]]` → returns `3`.",
        "Single meeting `[[7, 10]]` → returns `1` (empty input `[]` returns `0`)."
      ],
      commonMistake:
        "Using `<` instead of `<=` in `minHeap.peek() <= start` (allocating an extra room for back-to-back meetings `[0, 10]` and `[10, 20]`), OR forgetting to sort `intervals` by start time before iterating."
    },

    /* ========================= QUESTION 327 ========================= */
    {
      number: 327,
      title: "Design Twitter",
      difficulty: "Medium",
      statement:
        "Design a simplified version of Twitter where users can post tweets, follow/unfollow other users, and see the **10 most recent tweets** in their news feed. Implement:\n- `void postTweet(int userId, int tweetId)` — composes a new tweet.\n- `List<Integer> getNewsFeed(int userId)` — returns up to 10 most recent tweet IDs posted by users whom `userId` follows **or by `userId` itself**, ordered from most recent to least recent.\n- `void follow(int followerId, int followeeId)` — `followerId` starts following `followeeId`.\n- `void unfollow(int followerId, int followeeId)` — `followerId` stops following `followeeId`.",
      example:
        "Input:\n  twitter.postTweet(1, 5);\n  twitter.getNewsFeed(1);  // [5]\n  twitter.follow(1, 2);\n  twitter.postTweet(2, 6);\n  twitter.getNewsFeed(1);  // [6, 5]\n  twitter.unfollow(1, 2);\n  twitter.getNewsFeed(1);  // [5]",
      constraints: [
        "`1 <= userId, followerId, followeeId <= 500`",
        "`0 <= tweetId <= 10^4`",
        "All tweets have unique IDs.",
        "At most `3 * 10^4` calls total to all methods."
      ],
      howToThink: [
        "**Notice what makes each user's timeline already sorted!** Because tweets arrive strictly in time order, give each tweet a monotonically increasing `timestamp++` and **prepend** it to that user's own singly linked list (`head -> older -> older`). Now every user's timeline is already sorted newest-to-oldest with `O(1)` writes!",
        "**See the hidden K-Way Merge!** When `getNewsFeed(userId)` is called, you have `F` followees (+ the user itself), and each one has a **sorted linked list of tweets**! We only want the **top 10 newest tweets** across all `F` lists — *exact same pattern as Merge k Sorted Lists (Q328)*!",
        "**Store followers cleanly:** Use `Map<Integer, Set<Integer>> following` so `follow` and `unfollow` are both `O(1)` and duplicate follows are ignored automatically.",
        "**Watch self-tweets:** Either ensure `userId` is always included in the heap seed loop, AND block `unfollow(u, u)` from removing their own tweets (best: don't even store self in the `following` set — just explicitly seed `userId`'s `tweetHead` in `getNewsFeed`!)."
      ],
      bruteForce: {
        approach:
          "Store all tweets globally in a single `List<int[]>` `{userId, tweetId}`. On `getNewsFeed(userId)`, walk backwards from the newest global tweet, checking whether the author is `userId` or in `following.get(userId)`, stopping once 10 tweets are collected.",
        time: "O(1) post/follow, O(T) per getNewsFeed (T = all tweets ever posted!)",
        space: "O(T + E) where E = follow edges",
        code: `import java.util.*;

class Twitter {
    private final List<int[]> tweets = new ArrayList<>();
    private final Map<Integer, Set<Integer>> following = new HashMap<>();

    public void postTweet(int userId, int tweetId) {
        tweets.add(new int[] { userId, tweetId });
    }

    public List<Integer> getNewsFeed(int userId) {
        List<Integer> feed = new ArrayList<>();
        Set<Integer> followees = following.getOrDefault(userId, Collections.emptySet());
        for (int i = tweets.size() - 1; i >= 0 && feed.size() < 10; i--) {
            int author = tweets.get(i)[0];
            if (author == userId || followees.contains(author)) {
                feed.add(tweets.get(i)[1]);
            }
        }
        return feed;
    }

    public void follow(int followerId, int followeeId) {
        if (followerId == followeeId) return;
        following.computeIfAbsent(followerId, k -> new HashSet<>()).add(followeeId);
    }

    public void unfollow(int followerId, int followeeId) {
        Set<Integer> set = following.get(followerId);
        if (set != null) set.remove(followeeId);
    }
}`
      },
      optimal: {
        approach:
          "Keep a monotonically increasing `clock`, a `HashMap<Integer, Set<Integer>>` of followees per user, and a `HashMap<Integer, Tweet>` pointing to the **head** (newest node) of each user's singly linked list of tweets. In `getNewsFeed(userId)`, run a **K-Way Merge** with a **max-heap** ordered by `tweet.time` descending: seed the head tweet of `userId` and each followee, then poll up to 10 times (pushing `cur.next` whenever non-null).",
        time: "O(1) post/follow/unfollow, O((F + 10) log F) per getNewsFeed (F = followees)",
        space: "O(T + E) for tweets and follow sets, O(F) for heap",
        code: `import java.util.*;

class Twitter {
    private static class Tweet {
        final int id;
        final int time;
        final Tweet next;

        Tweet(int id, int time, Tweet next) {
            this.id = id;
            this.time = time;
            this.next = next;
        }
    }

    private int clock = 0;
    private final Map<Integer, Tweet> tweetHead = new HashMap<>();
    private final Map<Integer, Set<Integer>> following = new HashMap<>();

    public void postTweet(int userId, int tweetId) {
        Tweet head = tweetHead.get(userId);
        tweetHead.put(userId, new Tweet(tweetId, clock++, head));
    }

    public List<Integer> getNewsFeed(int userId) {
        // Max-heap: most recent tweet (largest time) on top
        PriorityQueue<Tweet> maxHeap = new PriorityQueue<>(
            (a, b) -> Integer.compare(b.time, a.time)
        );

        // Seed user's own latest tweet
        Tweet ownHead = tweetHead.get(userId);
        if (ownHead != null) {
            maxHeap.offer(ownHead);
        }

        // Seed each followee's latest tweet
        Set<Integer> followees = following.get(userId);
        if (followees != null) {
            for (int followeeId : followees) {
                Tweet head = tweetHead.get(followeeId);
                if (head != null) {
                    maxHeap.offer(head);
                }
            }
        }

        List<Integer> feed = new ArrayList<>(10);
        while (!maxHeap.isEmpty() && feed.size() < 10) {
            Tweet latest = maxHeap.poll();
            feed.add(latest.id);
            if (latest.next != null) {
                maxHeap.offer(latest.next);
            }
        }
        return feed;
    }

    public void follow(int followerId, int followeeId) {
        if (followerId == followeeId) return; // avoid duplicate seeding
        following.computeIfAbsent(followerId, k -> new HashSet<>()).add(followeeId);
    }

    public void unfollow(int followerId, int followeeId) {
        Set<Integer> followees = following.get(followerId);
        if (followees != null) {
            followees.remove(followeeId);
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Per-user linked lists + K-Way Merge max-heap completely avoid scanning millions of unrelated tweets from users you don't follow, AND avoid copying every followee's entire tweet history into the heap.",
        alternatives: [
          "**Global tweet list scan (`O(T)`):** Terrible when 100,000,000 unrelated users post tweets between yours.",
          "**Dumping all tweets of all followees into a heap:** Wastes time on thousands of old tweets when only the top 10 newest can ever win.",
          "**Fan-out-on-write (pushing to every follower's inbox on `postTweet`):** Great for normal users in real-world system design, *but* breaks on celebrities with millions of followers (`O(followers)` per tweet!)."
        ],
        honestNote:
          "In a real **system design** follow-up, mention that Twitter uses a **hybrid** strategy: push-on-write (precomputed inbox) for regular users, and pull-on-read (this exact **K-Way Merge**!) for celebrities with huge follower counts. In a coding interview, this **pull-on-read K-Way Merge** is the gold-standard clean answer."
      },
      dryRun: {
        setup: "Trace the example: `postTweet(1, 5)` (t=0), `follow(1, 2)`, `postTweet(2, 6)` (t=1), `postTweet(1, 8)` (t=2). Heads: `u1 → (8, t=2) → (5, t=0)`, `u2 → (6, t=1)`.",
        columns: ["Step (getNewsFeed(1))", "Polled Tweet", "Added to feed", "Pushed next", "Max-heap after"],
        rows: [
          ["Seed", "—", "[]", "(8,t=2), (6,t=1)", "[(8,t=2), (6,t=1)]"],
          ["1", "(8, t=2)", "[8]", "(5, t=0)", "[(6,t=1), (5,t=0)]"],
          ["2", "(6, t=1)", "[8, 6]", "none", "[(5,t=0)]"],
          ["3", "(5, t=0)", "[8, 6, 5]", "none", "[]"]
        ],
        result: "Heap empty (3 tweets < 10 limit). Returns `[8, 6, 5]`."
      },
      edgeCases: [
        "User follows themselves (`follow(1, 1)`) → guard `if (followerId == followeeId) return;` prevents seeding `u1`'s head twice and duplicating tweets in `feed`!",
        "User unfollows someone they never followed (or themselves) → safe no-op.",
        "User with `0` tweets and `0` followees calls `getNewsFeed` → returns empty list `[]`."
      ],
      commonMistake:
        "Forgetting `if (followerId == followeeId) return;` in `follow()` — if `userId` is added to their own `following` set, `getNewsFeed` seeds their `tweetHead` **twice** and returns duplicate tweets! Using `clock` also prevents relying on `tweetId` (which is *not* ordered chronologically)."
    },

    /* ========================= QUESTION 328 ========================= */
    {
      number: 328,
      title: "Merge k Sorted Lists",
      difficulty: "Hard",
      statement:
        "You are given an array of `k` linked lists `lists`, where each linked list is sorted in **ascending order**. Merge all the linked lists into **one sorted linked list** and return its head.",
      example:
        "Input:  lists = [[1, 4, 5], [1, 3, 4], [2, 6]]\nOutput: [1, 1, 2, 3, 4, 4, 5, 6]\n\nExplanation: Merging the 3 sorted lists yields 1 -> 1 -> 2 -> 3 -> 4 -> 4 -> 5 -> 6.",
      constraints: [
        "`k == lists.length`",
        "`0 <= k <= 10^4`",
        "`0 <= lists[i].length <= 500`",
        "`-10^4 <= lists[i][j] <= 10^4`",
        "Total number of nodes `N` across all lists is at most `10^4`."
      ],
      howToThink: [
        "**Recall *Merge Two Sorted Lists*:** When `k = 2`, you simply compare the two current head nodes in `O(1)` and advance the smaller one. When `k` can be `10,000`, scanning all `k` heads linearly every step costs `O(k)` per node (`O(N · k)` total — too slow!).",
        "**Drop in a Min-Heap!** A **min-heap of size at most `k`** tracks the current front node of every active list. Getting the global smallest next node drops from `O(k)` linear scan to **`O(log k)`**!",
        "**Reuse existing nodes with a `dummy` head:** Don't allocate new `ListNode` objects — splice each polled node straight onto `tail.next`, advance `tail`, and if `node.next != null`, push `node.next` back into the heap.",
        "**Watch null lists:** Individual entries inside `lists` can be `null` (empty lists), and `lists` itself can be empty (`k = 0`). Check `if (head != null)` before offering to Java's `PriorityQueue` (it throws `NullPointerException` on `null`!)."
      ],
      bruteForce: {
        approach:
          "Collect every node's value from all `k` lists into an `ArrayList<Integer>`, sort all `N` values ascending, and build a brand-new linked list from the sorted values.",
        time: "O(N log N)",
        space: "O(N)",
        code: `import java.util.*;

class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        List<Integer> vals = new ArrayList<>();
        for (ListNode head : lists) {
            while (head != null) {
                vals.add(head.val);
                head = head.next;
            }
        }
        Collections.sort(vals);

        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int v : vals) {
            tail.next = new ListNode(v);
            tail = tail.next;
        }
        return dummy.next;
    }
}`
      },
      optimal: {
        approach:
          "Seed a **min-heap** (`PriorityQueue<ListNode>`) ordered by `Integer.compare(a.val, b.val)` with the head of every non-null list. Maintain a `dummy` head and `tail` pointer. While the heap is not empty, poll the smallest node, attach it to `tail.next`, advance `tail`, and push `node.next` (if non-null) back into the heap. Return `dummy.next`.",
        time: "O(N log k)  (N = total nodes, k = number of lists)",
        space: "O(k) for the heap (reuses existing nodes in place)",
        code: `import java.util.PriorityQueue;

class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        if (lists == null || lists.length == 0) {
            return null;
        }

        // Min-heap holds at most one active node per list
        PriorityQueue<ListNode> minHeap = new PriorityQueue<>(
            (a, b) -> Integer.compare(a.val, b.val)
        );

        for (ListNode head : lists) {
            if (head != null) {
                minHeap.offer(head);
            }
        }

        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;

        while (!minHeap.isEmpty()) {
            ListNode smallest = minHeap.poll();
            tail.next = smallest;
            tail = smallest;

            if (smallest.next != null) {
                minHeap.offer(smallest.next);
            }
        }

        return dummy.next;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The min-heap keeps only the current `k` list heads, dropping the per-node minimum lookup from `O(k)` (scanning all heads) to `O(log k)`, and beating full sorting (`O(N log N)`) whenever `k << N`.",
        alternatives: [
          "**Merging one by one sequentially (`((L0 + L1) + L2) + ...`):** Re-scans earlier lists up to `k` times, taking **`O(N · k)`** time!",
          "**Flattening and sorting all nodes (`O(N log N)`):** Ignores the fact that every list is already sorted and allocates `O(N)` extra memory.",
          "**Linearly scanning all `k` heads on each step:** Also `O(N · k)`."
        ],
        honestNote:
          "**Pairwise Divide & Conquer merging** (merge `(L0, L1)`, `(L2, L3)`, ... in `log k` rounds using `mergeTwoLists`) also runs in **`O(N log k)` time** and achieves **`O(1)` extra space** iteratively! However, the **min-heap** is cleaner to read, works naturally on *streams* (when you can't see all lists up front), and is the exact template for Q322, Q323, Q327, and Q330."
      },
      dryRun: {
        setup: "Trace on `lists = [[1, 4, 5], [1, 3, 4], [2, 6]]`. Seeded min-heap: `[1(L0), 1(L1), 2(L2)]`.",
        columns: ["Step", "Polled node", "Pushed next", "Heap after (vals)", "Merged output"],
        rows: [
          ["1", "1 (L0)", "4 (L0)", "[1(L1), 2(L2), 4(L0)]", "1"],
          ["2", "1 (L1)", "3 (L1)", "[2(L2), 3(L1), 4(L0)]", "1 → 1"],
          ["3", "2 (L2)", "6 (L2)", "[3(L1), 4(L0), 6(L2)]", "1 → 1 → 2"],
          ["4", "3 (L1)", "4 (L1)", "[4(L0), 4(L1), 6(L2)]", "1 → 1 → 2 → 3"],
          ["5", "4 (L0)", "5 (L0)", "[4(L1), 5(L0), 6(L2)]", "1 → 1 → 2 → 3 → 4"],
          ["6", "4 (L1)", "null", "[5(L0), 6(L2)]", "1 → 1 → 2 → 3 → 4 → 4"],
          ["7", "5 (L0)", "null", "[6(L2)]", "1 → 1 → 2 → 3 → 4 → 4 → 5"],
          ["8", "6 (L2)", "null", "[]", "1 → 1 → 2 → 3 → 4 → 4 → 5 → 6"]
        ],
        result: "Returns `dummy.next`: `1 -> 1 -> 2 -> 3 -> 4 -> 4 -> 5 -> 6`."
      },
      edgeCases: [
        "Empty array `lists = []` → returns `null`.",
        "Array containing only empty lists `lists = [null, null]` → nothing seeded, loop skipped, returns `dummy.next = null`.",
        "Single list `[[1, 2, 3]]` → works cleanly and returns `1 -> 2 -> 3`."
      ],
      commonMistake:
        "Calling `minHeap.offer(head)` without checking `if (head != null)` — Java's `PriorityQueue` forbids `null` elements and immediately throws a `NullPointerException`!"
    },

    /* ========================= QUESTION 329 ========================= */
    {
      number: 329,
      title: "Find Median from Data Stream",
      difficulty: "Hard",
      statement:
        "Design a data structure `MedianFinder` that supports adding integers from a data stream and finding the median of all elements seen so far:\n- `MedianFinder()` initializes the object.\n- `void addNum(int num)` adds the integer `num` to the data structure.\n- `double findMedian()` returns the median of all elements so far (the middle value if the count is odd, or the average of the two middle values if the count is even).",
      example:
        "Input:\n  MedianFinder mf = new MedianFinder();\n  mf.addNum(1);    // [1]\n  mf.addNum(2);    // [1, 2]\n  mf.findMedian(); // 1.5\n  mf.addNum(3);    // [1, 2, 3]\n  mf.findMedian(); // 2.0\nOutput: [1.5, 2.0]",
      constraints: [
        "`-10^5 <= num <= 10^5`",
        "At least one element exists before `findMedian()` is called.",
        "At most `5 * 10^4` calls total to `addNum` and `findMedian`."
      ],
      howToThink: [
        "**What do you actually need to compute the median?** You do *not* need the whole array sorted! You only need the **largest element of the smaller half** and the **smallest element of the larger half**!",
        "**Two Heaps match those two access points perfectly:**\n- `small`: a **max-heap** holding the smaller half of numbers (so `small.peek()` is the max of the smaller half).\n- `large`: a **min-heap** holding the larger half of numbers (so `large.peek()` is the min of the larger half).",
        "**Maintain two ironclad invariants after every `addNum`:**\n1. **Order:** Every value in `small` <= every value in `large`.\n2. **Balance:** `small.size() == large.size()` OR `small.size() == large.size() + 1`.",
        "**The clean 3-line `addNum` trick (zero fragile `if/else` branches!):**\n1. `small.offer(num)`\n2. `large.offer(small.poll())` (forces the new item through `small` so order invariant holds automatically!)\n3. `if (large.size() > small.size()) small.offer(large.poll())` (restores balance!)"
      ],
      bruteForce: {
        approach:
          "Store every number in an `ArrayList<Integer>`. On `addNum`, append in `O(1)`. On `findMedian`, sort the entire list and return the middle element (or average of the two middle elements).",
        time: "O(1) addNum, O(n log n) findMedian",
        space: "O(n)",
        code: `import java.util.*;

class MedianFinder {
    private final List<Integer> nums = new ArrayList<>();

    public void addNum(int num) {
        nums.add(num);
    }

    public double findMedian() {
        Collections.sort(nums);
        int n = nums.size();
        if (n % 2 == 1) {
            return nums.get(n / 2);
        }
        return ((double) nums.get(n / 2 - 1) + nums.get(n / 2)) / 2.0;
    }
}`
      },
      optimal: {
        approach:
          "Maintain two balanced heaps: `small` (**max-heap** for the lower half) and `large` (**min-heap** for the upper half). On every `addNum(num)`, push `num` to `small`, immediately move `small.poll()` to `large` (guaranteeing `max(small) <= min(large)`), and if `large.size() > small.size()`, move `large.poll()` back to `small`. Now `findMedian()` runs in `O(1)`!",
        time: "O(log n) per addNum, O(1) per findMedian",
        space: "O(n)",
        code: `import java.util.PriorityQueue;

class MedianFinder {
    // Max-heap: holds the smaller half (largest of small half sits on top)
    private final PriorityQueue<Integer> small;
    // Min-heap: holds the larger half (smallest of large half sits on top)
    private final PriorityQueue<Integer> large;

    public MedianFinder() {
        small = new PriorityQueue<>((a, b) -> Integer.compare(b, a));
        large = new PriorityQueue<>();
    }

    public void addNum(int num) {
        // 1. Add to small first, then promote max(small) to large (keeps order invariant)
        small.offer(num);
        large.offer(small.poll());

        // 2. Keep small.size() == large.size() or large.size() + 1
        if (large.size() > small.size()) {
            small.offer(large.poll());
        }
    }

    public double findMedian() {
        if (small.size() > large.size()) {
            return small.peek();
        }
        // Cast to double before adding to avoid integer overflow on extremes
        return ((double) small.peek() + large.peek()) / 2.0;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Two Heaps avoid re-sorting on every `findMedian()` query AND avoid `O(n)` element shifting required by insertion sort into an `ArrayList`, giving `O(log n)` updates and `O(1)` median reads!",
        alternatives: [
          "**Insertion sort into a sorted `ArrayList`:** Binary search finds the spot in `O(log n)`, *but* `list.add(idx, num)` still shifts `O(n)` elements in memory.",
          "**Single heap:** Only gives you *one* extreme (min or max), never the middle element.",
          "**Bucket array (`int[200001]`):** Only works if the range stays strictly bounded (`-10^5` to `10^5`), and `findMedian` would scan `O(range)`."
        ],
        honestNote:
          "This is the canonical **Two Heaps** interview question! Be ready for the two classic follow-ups: (1) *\"All numbers are in `[0, 100]`\"* → use an `int[101]` counting array (`O(1)` add, `O(100) = O(1)` median, `O(1)` space); (2) *\"99% of numbers are in `[0, 100]`, 1% outside\"* → counting array `[0..100]` + two tiny overflow counters/lists for `< 0` and `> 100`."
      },
      dryRun: {
        setup: "Trace `addNum(1)`, `addNum(2)`, `findMedian()`, `addNum(3)`, `findMedian()`.",
        columns: ["Call", "After small.offer → large.offer(small.poll)", "Rebalance?", "small (max-heap)", "large (min-heap)", "Median"],
        rows: [
          ["addNum(1)", "small: [], large: [1]", "yes → move 1 to small", "[1]", "[]", "—"],
          ["addNum(2)", "small: [1], large: [2]", "no (sizes 1, 1)", "[1]", "[2]", "—"],
          ["findMedian()", "—", "—", "[1]", "[2]", "(1+2)/2.0 = 1.5"],
          ["addNum(3)", "small: [1], large: [2, 3]", "yes → move 2 to small", "[2, 1]", "[3]", "—"],
          ["findMedian()", "—", "—", "[2, 1]", "[3]", "small.peek() = 2.0"]
        ],
        result: "Returns `1.5`, then `2.0`."
      },
      edgeCases: [
        "All negative numbers (e.g., `-5, -1, -10`) → works identically; `small = [-5, -10]`, `large = [-1]`, median `-5.0`.",
        "Stream of all duplicates `[4, 4, 4, 4]` → `small = [4, 4]`, `large = [4, 4]`, median `4.0`.",
        "Integer extremes (`Integer.MAX_VALUE`, `Integer.MAX_VALUE`) → casting to `double` before adding avoids 32-bit overflow during `/ 2.0` (and avoids integer truncation like `3 / 2 == 1`)."
      ],
      commonMistake:
        "Inserting `num` into `small` when `small.size() <= large.size()` *without* comparing against `large.peek()`! That can put a huge number like `100` inside `small` while `5` sits in `large`, breaking the order invariant. Always route `num` through `small → large` (then rebalance)!"
    },

    /* ========================= QUESTION 330 ========================= */
    {
      number: 330,
      title: "Smallest Range Covering Elements from K Lists",
      difficulty: "Hard",
      statement:
        "You have `k` lists of sorted integers in **non-decreasing order**. Find the **smallest range `[a, b]`** that includes **at least one number from each of the `k` lists**. Range `[a, b]` is smaller than `[c, d]` if `b - a < d - c`, or if `b - a == d - c` and `a < c`.",
      example:
        "Input:  nums = [[4, 10, 15, 24, 26], [0, 9, 12, 20], [5, 18, 22, 30]]\nOutput: [20, 24]\n\nExplanation:\nList 1 contributes 24, List 2 contributes 20, List 3 contributes 22.\nAll three lie in [20, 24] (range length 4), the smallest possible.",
      constraints: [
        "`nums.length == k`, `1 <= k <= 3500`",
        "`1 <= nums[i].length <= 50`",
        "`-10^5 <= nums[i][j] <= 10^5`",
        "Each list `nums[i]` is sorted in non-decreasing order."
      ],
      howToThink: [
        "**Think about keeping 1 active pointer in every list!** At any moment, if you pick one number from each of the `k` lists, the tightest interval covering all `k` chosen numbers is simply **`[currentMin, currentMax]`**!",
        "**How can you possibly shrink `[currentMin, currentMax]`?** Moving *any* pointer other than `currentMin` can only keep `currentMin` the same and potentially *increase* `currentMax` — that never shrinks the range! The **only** move that can improve the answer is **advancing the list that currently holds `currentMin`**!",
        "**That's literally K-Way Merge + one `currentMax` variable!**\n- Keep a **min-heap** holding `{listIdx, elemIdx, value}` — **exactly 1 element from every list**.\n- Track `currentMax` as the maximum value ever inserted into the heap (since values only increase as we advance, `currentMax` only ever moves up!).",
        "**When do we stop?** The instant the list that just gave us `currentMin` has **no next element**! Because no remaining elements exist in that list, we can never cover all `k` lists again."
      ],
      bruteForce: {
        approach:
          "Merge all elements with their list ID `(value, listId)` into one flat list, sort by `value`, and run a Sliding Window (Chapter 3) that shrinks from the left whenever all `k` list IDs are present in the window.",
        time: "O(N log N)  (N = total elements across all lists)",
        space: "O(N)",
        code: `import java.util.*;

class Solution {
    public int[] smallestRange(List<List<Integer>> nums) {
        List<int[]> merged = new ArrayList<>();
        int k = nums.size();
        for (int i = 0; i < k; i++) {
            for (int val : nums.get(i)) {
                merged.add(new int[] { val, i });
            }
        }
        merged.sort((a, b) -> Integer.compare(a[0], b[0]));

        int[] count = new int[k];
        int covered = 0, left = 0;
        int bestStart = merged.get(0)[0], bestEnd = merged.get(merged.size() - 1)[0];

        for (int right = 0; right < merged.size(); right++) {
            if (count[merged.get(right)[1]]++ == 0) covered++;
            while (covered == k) {
                int lo = merged.get(left)[0];
                int hi = merged.get(right)[0];
                if ((long) hi - lo < (long) bestEnd - bestStart) {
                    bestStart = lo;
                    bestEnd = hi;
                }
                if (--count[merged.get(left)[1]] == 0) covered--;
                left++;
            }
        }
        return new int[] { bestStart, bestEnd };
    }
}`
      },
      optimal: {
        approach:
          "Seed a **min-heap** with `{listIdx, 0, val}` for every list `0 .. k - 1`, tracking `currentMax = max(val)` across those `k` initial elements. Repeatedly poll the minimum entry `{r, c, minVal}`: compare `[minVal, currentMax]` against `[bestStart, bestEnd]` (strictly `<` automatically keeps smaller `bestStart` on ties). If list `r` has another element `c + 1`, push it into the heap and update `currentMax`; otherwise **break**, because list `r` is exhausted and no valid range remains.",
        time: "O(N log k)  (N = total elements across all k lists)",
        space: "O(k)  (only 1 element per list inside the heap)",
        code: `import java.util.List;
import java.util.PriorityQueue;

class Solution {
    public int[] smallestRange(List<List<Integer>> nums) {
        int k = nums.size();
        // Min-heap holds {listIdx, elemIdx, value} — always 1 entry per list
        PriorityQueue<int[]> minHeap = new PriorityQueue<>(
            (a, b) -> Integer.compare(a[2], b[2])
        );

        int currentMax = Integer.MIN_VALUE;
        for (int r = 0; r < k; r++) {
            int val = nums.get(r).get(0);
            minHeap.offer(new int[] { r, 0, val });
            currentMax = Math.max(currentMax, val);
        }

        int bestStart = 0;
        int bestEnd = Integer.MAX_VALUE;

        // Loop only while EVERY one of the k lists has an element in the heap
        while (minHeap.size() == k) {
            int[] cur = minHeap.poll();
            int r = cur[0], c = cur[1], minVal = cur[2];

            if ((long) currentMax - minVal < (long) bestEnd - bestStart) {
                bestStart = minVal;
                bestEnd = currentMax;
            }

            if (c + 1 < nums.get(r).size()) {
                int nextVal = nums.get(r).get(c + 1);
                minHeap.offer(new int[] { r, c + 1, nextVal });
                currentMax = Math.max(currentMax, nextVal);
            } else {
                break; // list r exhausted; cannot cover all k lists anymore
            }
        }

        return new int[] { bestStart, bestEnd };
    }
}`
      },
      whyThisPattern: {
        removes:
          "K-Way Merge exploits the pre-sorted lists so you never materialize or re-sort all `N` elements — reducing time from `O(N log N)` to `O(N log k)` and cutting memory from `O(N)` down to just `O(k)`!",
        alternatives: [
          "**Flattening + Sliding Window (`O(N log N)`):** Actually a very intuitive backup solution! Just slower and heavier in memory when `k << N` because it forgets each list was already sorted.",
          "**Picking the closest element from each list around every value:** Takes `O(N · k)` or `O(N · k log L)` — way too slow for `k = 3500`.",
          "**Advancing `currentMax` backward:** Doesn't shrink cleanly without popping arbitrary middle elements from a min-heap."
        ],
        honestNote:
          "Notice the sneaky tie-break beauty: because `minVal` is polled from a min-heap in **non-decreasing order**, using strict `<` (`currentMax - minVal < bestEnd - bestStart`) automatically prefers the **smaller starting value `a`** on ties with zero extra `if` logic!"
      },
      dryRun: {
        setup: "Trace on `[[4,10,15,24,26], [0,9,12,20], [5,18,22,30]]`. Seed: `(0,0):4`, `(1,0):0`, `(2,0):5`. Initial `currentMax = 5`.",
        columns: ["Step", "Polled (r,c):minVal", "Range [min, max] (len)", "Best so far", "Pushed next", "New max"],
        rows: [
          ["1", "(1,0): 0", "[0, 5] (5)", "[0, 5]", "(1,1): 9", "9"],
          ["2", "(0,0): 4", "[4, 9] (5)", "[0, 5]", "(0,1): 10", "10"],
          ["3", "(2,0): 5", "[5, 10] (5)", "[0, 5]", "(2,1): 18", "18"],
          ["4", "(1,1): 9", "[9, 18] (9)", "[0, 5]", "(1,2): 12", "18"],
          ["5", "(0,1): 10", "[10, 18] (8)", "[0, 5]", "(0,2): 15", "18"],
          ["6", "(1,2): 12", "[12, 18] (6)", "[0, 5]", "(1,3): 20", "20"],
          ["7", "(0,2): 15", "[15, 20] (5)", "[0, 5]", "(0,3): 24", "24"],
          ["8", "(2,1): 18", "[18, 24] (6)", "[0, 5]", "(2,2): 22", "24"],
          ["9", "(1,3): 20", "[20, 24] (4)", "[20, 24]", "List 1 ends → break!", "—"]
        ],
        result: "Loop terminates cleanly because list 1 is exhausted. Returns `[20, 24]`."
      },
      edgeCases: [
        "`k = 1` (single list `[5, 10, 20]`) → initial `minVal = 5`, `currentMax = 5`, range `[5, 5]` (length 0), breaks on step 1 if length 1 or stays `[5, 5]` — returns `[5, 5]`.",
        "All lists share a common number (e.g., `[[1, 5], [5, 10], [2, 5]]`) → finds `[5, 5]` (length 0).",
        "Negative values & wide span (e.g., `[[-100000], [100000]]`) → initializing `bestStart = 0, bestEnd = Integer.MAX_VALUE` and comparing as `long` guarantees `[ -100000, 100000 ]` replaces the sentinel safely."
      ],
      commonMistake:
        "Continuing the loop after one list runs out (`while (!minHeap.isEmpty())` instead of stopping when `c + 1 == nums.get(r).size()`). Once ANY list is exhausted, remaining elements only cover `k - 1` lists and produce invalid ranges!"
    }
  ]
};
