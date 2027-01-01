/* ==========================================================================
   Chapter 10: Queue and Deque (Questions 237–246)
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[10] = {
  intro: {
    whatItIs: [
      "A **Queue** is a waiting line that follows **FIFO (First In, First Out)**: new items join at the back (`offer`) and leave from the front (`poll`). In Java, reach for `ArrayDeque` as your default `Queue` — it is backed by a resizable circular array, uses less memory than `LinkedList`, and runs faster in practice (just remember it does not allow `null` elements).",
      "A **Deque (Double-Ended Queue)** opens **both** ends in `O(1)` amortized time: you can add, inspect, or remove at the front (`offerFirst`, `peekFirst`, `pollFirst`) and at the back (`offerLast`, `peekLast`, `pollLast`). That makes one data structure handle FIFO queues, LIFO stacks, circular buffers, and reverse simulations.",
      "A **Monotonic Deque** is a deque that stores **indices** while keeping their values sorted from front to back (either decreasing for maximums or increasing for minimums). Whenever a new element arrives, you drop weaker candidates from the back; whenever the oldest index falls outside the window, you drop it from the front. Because every index enters once and leaves at most once, it solves **Sliding Window Maximum** in `O(n)` total time."
    ],
    clues: [
      "The problem describes a **line, turn-taking rotation, or round-robin simulation** where items move to the back after their turn.",
      "You receive a stream of events/numbers and only care about the **last `k` items** or events within a **recent time window** (like `[t - 3000, t]`).",
      "You must design a **fixed-capacity circular buffer** (ring buffer) with `O(1)` wrap-around at the front and/or back.",
      "Cards, tokens, or tasks alternate between being **removed from the front and moved to the back**.",
      "You need the **maximum or minimum of every contiguous sliding window** of size `k` in linear `O(n)` time."
    ],
    templateSummary:
      "Use a plain `ArrayDeque` as a FIFO queue for ordered simulation and recent windows. Upgrade to a monotonic deque storing indices whenever a sliding window asks for its max or min at every step.",
    javaTemplate: `import java.util.*;

class QueueAndDequeTemplate {
    // Pattern A: Standard FIFO Queue simulation
    public void fifoExample(int[] items) {
        Queue<Integer> q = new ArrayDeque<>();
        for (int item : items) {
            q.offer(item); // enqueue at back
        }
        while (!q.isEmpty()) {
            int front = q.poll(); // dequeue from front
            // process front; optionally q.offer(front) to rotate back
        }
    }

    // Pattern B: Monotonic Decreasing Deque (Sliding Window Maximum in O(n))
    public int[] maxSlidingWindow(int[] nums, int k) {
        int n = nums.length;
        int[] ans = new int[n - k + 1];
        Deque<Integer> dq = new ArrayDeque<>(); // stores indices; values decrease front -> back

        for (int i = 0; i < n; i++) {
            // 1. Remove index that fell out of the current window [i - k + 1, i]
            if (!dq.isEmpty() && dq.peekFirst() <= i - k) {
                dq.pollFirst();
            }
            // 2. Pop smaller or equal values from back (they can never beat nums[i])
            while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) {
                dq.pollLast();
            }
            // 3. Push current index
            dq.offerLast(i);
            // 4. Record window max once the first full window completes
            if (i >= k - 1) {
                ans[i - k + 1] = nums[dq.peekFirst()];
            }
        }
        return ans;
    }
}`,
    templateNotes: [
      "Prefer `offer` / `poll` / `peek` (return `false` or `null` when full/empty) over `add` / `remove` / `element` (throw exceptions) so boundary checks stay clean.",
      "In Java, **avoid `new LinkedList<>()`** for queues and deques unless you specifically need `null` entries; `ArrayDeque` avoids per-node object allocations.",
      "In a **monotonic deque**, store **indices**, not raw values — you need the index to know when the front element has expired out of the sliding window.",
      "Amortized `O(n)` proof: inside the `while` loop, elements are only popped, and each index `0..n-1` is pushed exactly once, so the `while` body runs at most `n` times total across the whole loop."
    ]
  },

  questions: [
    /* ========================= QUESTION 237 ========================= */
    {
      number: 237,
      title: "Implement Stack using Queues",
      difficulty: "Easy",
      statement:
        "Implement a last-in-first-out (LIFO) stack using only **queues**. Your `MyStack` class must support:\n- `void push(int x)` — pushes `x` to the top of the stack.\n- `int pop()` — removes and returns the element on top of the stack.\n- `int top()` — returns the element on top of the stack without removing it.\n- `boolean empty()` — returns `true` if the stack is empty, `false` otherwise.\n\nUse only standard queue operations (`offer` to back, `peek`/`poll` from front, `size`, and `isEmpty`).",
      example:
        "Input:\n  MyStack st = new MyStack();\n  st.push(1); st.push(2);\n  st.top();   // returns 2\n  st.pop();   // returns 2\n  st.empty(); // returns false",
      constraints: [
        "`1 <= x <= 9`",
        "At most `100` calls will be made to `push`, `pop`, `top`, and `empty`.",
        "All calls to `pop` and `top` are valid (the stack is non-empty when called)."
      ],
      howToThink: [
        "**Spot the conflict:** A queue gives you the **oldest** item first (FIFO), while a stack must give you the **newest** item first (LIFO).",
        "**Ask the interviewer:** Should we optimize for fast `push` (heavy `pop`/`top`) or fast `pop`/`top` (heavy `push`)? Also, is using **one** queue preferred over two?",
        "**Feel the trick with a single queue:** After you `offer(x)` to the back of a queue of size `s`, there are `s - 1` older elements standing in front of `x`. If you pop each of them from the front and re-push it to the back, `x` lands right at the front!",
        "**Verify the invariant:** If the front of the queue always holds the newest element (stack top), then `pop()` is just `q.poll()` and `top()` is just `q.peek()` — both `O(1)`!"
      ],
      bruteForce: {
        approach:
          "Use **two queues** (`q1` and `q2`) and keep `push` simple in `O(1)` by appending directly to `q1`. When `pop()` or `top()` is called, pour the first `size - 1` elements from `q1` into `q2` to expose the newest element at the front of `q1`, read/remove it, and swap the references.",
        time: "push O(1), pop/top O(n), empty O(1)",
        space: "O(n) across two queues",
        code: `import java.util.ArrayDeque;
import java.util.Queue;

class MyStack {
    private Queue<Integer> q1;
    private Queue<Integer> q2;

    public MyStack() {
        q1 = new ArrayDeque<>();
        q2 = new ArrayDeque<>();
    }

    public void push(int x) {
        q1.offer(x);
    }

    public int pop() {
        while (q1.size() > 1) {
            q2.offer(q1.poll());
        }
        int topVal = q1.poll();
        swap();
        return topVal;
    }

    public int top() {
        while (q1.size() > 1) {
            q2.offer(q1.poll());
        }
        int topVal = q1.peek();
        q2.offer(q1.poll());
        swap();
        return topVal;
    }

    public boolean empty() {
        return q1.isEmpty();
    }

    private void swap() {
        Queue<Integer> temp = q1;
        q1 = q2;
        q2 = temp;
    }
}`
      },
      optimal: {
        approach:
          "Use a **single queue** and maintain the invariant that the **front is always the stack top**. On `push(x)`, enqueue `x` at the back, then rotate the previous `size - 1` elements from the front to the back. That eliminates the helper queue and makes both `pop()` and `top()` instant `O(1)`.",
        time: "push O(n), pop O(1), top O(1), empty O(1)",
        space: "O(n) with only one queue",
        code: `import java.util.ArrayDeque;
import java.util.Queue;

class MyStack {
    private final Queue<Integer> q;

    public MyStack() {
        q = new ArrayDeque<>();
    }

    public void push(int x) {
        q.offer(x);
        int rotateCount = q.size() - 1;
        for (int i = 0; i < rotateCount; i++) {
            q.offer(q.poll());
        }
    }

    public int pop() {
        return q.poll();
    }

    public int top() {
        return q.peek();
    }

    public boolean empty() {
        return q.isEmpty();
    }
}`
      },
      whyThisPattern: {
        removes:
          "Rotating during `push` removes the need for a second queue and removes repeated linear draining whenever `top()` is called multiple times in a row.",
        alternatives: [
          "**Two queues, heavy `pop`/`top`:** Simpler `push`, but wastes `O(n)` work on every single `top()` peek and manages two queues.",
          "**ArrayList or Deque back-access:** Breaks the rule of the problem because indexing or `pollLast()` peeks directly at the back of the container instead of treating it as a strict FIFO queue."
        ],
        honestNote:
          "If a workload does 10,000 pushes and only 1 pop, the `push O(1), pop O(n)` two-queue version is actually faster overall. Calling out that **read-heavy vs. write-heavy tradeoff** is a classic interview plus."
      },
      dryRun: {
        setup: "Trace single-queue `MyStack` on `push(1)`, `push(2)`, `push(3)`, `top()`, `pop()`, `top()` (shown front → back).",
        columns: ["Operation", "Step inside q", "q after (front → back)", "Return"],
        rows: [
          ["`push(1)`", "offer `1`, rotate `0` times", "`[1]`", "—"],
          ["`push(2)`", "offer `2` → `[1, 2]`, rotate `1` (`1` moves back)", "`[2, 1]`", "—"],
          ["`push(3)`", "offer `3` → `[2, 1, 3]`, rotate `2` (`2`, then `1` move back)", "`[3, 2, 1]`", "—"],
          ["`top()`", "peek front", "`[3, 2, 1]`", "`3`"],
          ["`pop()`", "poll front", "`[2, 1]`", "`3`"],
          ["`top()`", "peek front", "`[2, 1]`", "`2`"]
        ],
        result: "Outputs `3`, `3`, `2` — exact LIFO behavior using one FIFO queue."
      },
      edgeCases: [
        "Pushing a single element and immediately calling `pop()` → `rotateCount` is `0`, returns that element, `empty()` becomes `true`.",
        "Calling `top()` multiple times in a row → does not mutate `q`, always returns the same front value in `O(1)`.",
        "Emptying the stack completely and pushing again → works cleanly with no stale state."
      ],
      commonMistake:
        "Using `for (int i = 0; i < q.size(); i++)` instead of `q.size() - 1` — rotating `size` times brings the queue right back to its old order, putting the newest element at the back instead of the front!"
    },

    /* ========================= QUESTION 238 ========================= */
    {
      number: 238,
      title: "Number of Recent Calls",
      difficulty: "Easy",
      statement:
        "Implement the `RecentCounter` class to count the number of recent requests within the last `3000` milliseconds:\n- `RecentCounter()` initializes the counter with zero recent requests.\n- `int ping(int t)` adds a new request at time `t` (in milliseconds) and returns the number of requests that happened in the **inclusive** range `[t - 3000, t]`.\n\nIt is guaranteed that every call to `ping` uses a **strictly larger** value of `t` than the previous call.",
      example:
        "Input:\n  RecentCounter rc = new RecentCounter();\n  rc.ping(1);    // [ -2999, 1 ] -> 1 request: [1]\n  rc.ping(100);  // [ -2900, 100 ] -> 2 requests: [1, 100]\n  rc.ping(3001); // [ 1, 3001 ] -> 3 requests: [1, 100, 3001]\n  rc.ping(3002); // [ 2, 3002 ] -> 3 requests: [100, 3001, 3002]\nOutput: [1, 2, 3, 3]",
      constraints: [
        "`1 <= t <= 10^9`",
        "Each test case calls `ping` with strictly increasing values of `t`.",
        "At most `10^4` calls will be made to `ping`."
      ],
      howToThink: [
        "**Highlight the golden guarantee:** `t` is **strictly increasing**. That means timestamps arrive already sorted in chronological order.",
        "**Notice what happens to old timestamps:** Once a timestamp is `< t - 3000`, it will **never** become valid again for any future `ping` (because future `t` only grows larger). So we can throw it away forever!",
        "**Ask the interviewer:** Is the range inclusive on both ends? (Yes: `[t - 3000, t]`, so `t - 3000` itself still counts!)",
        "**Reach the idea:** Keep a FIFO queue of active timestamps. Add `t` to the back, pop everything `< t - 3000` from the front, and return `q.size()`."
      ],
      bruteForce: {
        approach:
          "Store every timestamp forever in an `ArrayList<Integer>`. On each `ping(t)`, append `t` and scan backward from the end counting how many entries are `>= t - 3000`.",
        time: "O(n) per ping (O(n²) total across n calls)",
        space: "O(n) — keeps every expired timestamp",
        code: `import java.util.ArrayList;
import java.util.List;

class RecentCounter {
    private final List<Integer> times;

    public RecentCounter() {
        times = new ArrayList<>();
    }

    public int ping(int t) {
        times.add(t);
        int count = 0;
        int cutoff = t - 3000;
        for (int i = times.size() - 1; i >= 0; i--) {
            if (times.get(i) >= cutoff) {
                count++;
            } else {
                break;
            }
        }
        return count;
    }
}`
      },
      optimal: {
        approach:
          "Keep only active timestamps inside a `Queue<Integer>` (`ArrayDeque`). Each `ping(t)` pushes `t` to the back and evicts expired timestamps from the front while `q.peek() < t - 3000`. The remaining queue size is the exact count inside `[t - 3000, t]`.",
        time: "O(1) amortized per ping (O(n) total)",
        space: "O(W) where W <= 3001 (bounded window size)",
        code: `import java.util.ArrayDeque;
import java.util.Queue;

class RecentCounter {
    private final Queue<Integer> window;

    public RecentCounter() {
        window = new ArrayDeque<>();
    }

    public int ping(int t) {
        window.offer(t);
        while (!window.isEmpty() && window.peek() < t - 3000) {
            window.poll();
        }
        return window.size();
    }
}`
      },
      whyThisPattern: {
        removes:
          "The FIFO queue removes both the repeated rescanning of old timestamps and the wasted memory of storing requests that already expired.",
        alternatives: [
          "**Binary Search on `ArrayList`:** Finds the first element `>= t - 3000` in `O(log n)` per call, which is clean, **but** it still retains all `O(n)` historical timestamps forever.",
          "**HashMap / Frequency count:** Unnecessary overhead since timestamps are strictly increasing integers and we only ever expire from the oldest end."
        ],
        honestNote:
          "Because `t` is strictly increasing integers, the queue holds at most **3001** elements at any moment — so memory is effectively `O(1)` even after millions of calls! (If timestamps were not strictly increasing, you would need a different strategy.)"
      },
      dryRun: {
        setup: "Trace `ping(1)`, `ping(100)`, `ping(3001)`, `ping(3002)` on `window = []`.",
        columns: ["Call", "cutoff (t - 3000)", "Evicted from front", "window after", "Return"],
        rows: [
          ["`ping(1)`", "`-2999`", "none (`1 >= -2999`)", "`[1]`", "`1`"],
          ["`ping(100)`", "`-2900`", "none (`1 >= -2900`)", "`[1, 100]`", "`2`"],
          ["`ping(3001)`", "`1`", "none (`1 >= 1`, inclusive!)", "`[1, 100, 3001]`", "`3`"],
          ["`ping(3002)`", "`2`", "`1` (`1 < 2`)", "`[100, 3001, 3002]`", "`3`"]
        ],
        result: "Returns `1`, `2`, `3`, `3` — `t = 1` stays for `ping(3001)` and leaves at `ping(3002)`."
      },
      edgeCases: [
        "Exact boundary `t - 3000`: when `window.peek() == 1` and `t = 3001`, `1` **must stay** because the interval is inclusive (`<`, not `<=`).",
        "Huge gap between calls (e.g., `ping(1)` followed by `ping(1000000)`) → `while` loop drains every old element until only `1000000` remains, returning `1`.",
        "Large `t` up to `10^9`: `t - 3000` stays safely within signed 32-bit `int`."
      ],
      commonMistake:
        "Writing `window.peek() <= t - 3000` instead of `<` (dropping the exact boundary timestamp), or using `if` instead of `while` (only evicting one expired request when many expired at once)."
    },

    /* ========================= QUESTION 239 ========================= */
    {
      number: 239,
      title: "Time Needed to Buy Tickets",
      difficulty: "Easy",
      statement:
        "There are `n` people standing in a line to buy tickets, where `tickets[i]` is the number of tickets person `i` wants to buy. Each person buys **1 ticket per second**. If a person still needs more tickets after buying one, they immediately move to the **back** of the line. Otherwise, they leave the line.\n\nReturn the total number of seconds it takes for person `k` (0-indexed) to finish buying all of their tickets.",
      example:
        "Input:  tickets = [2, 3, 2], k = 2\nOutput: 6\n\nExplanation:\n- Round 1: person 0 (1 left), person 1 (2 left), person 2 (1 left) -> 3 seconds\n- Round 2: person 0 (0 left), person 1 (1 left), person 2 (0 left) -> 3 more seconds\nTotal = 6 seconds.",
      constraints: [
        "`n == tickets.length`",
        "`1 <= n <= 100`",
        "`1 <= tickets[i] <= 100`",
        "`0 <= k < n`"
      ],
      howToThink: [
        "**Start with the honest simulation:** Put indices `0..n-1` into a queue. Every second, pop the front person, decrement their remaining tickets, and re-enqueue them if they still need more.",
        "**Now ask the deeper question:** Do we really need to simulate round after round? When person `k` finishes buying their `tickets[k]`-th ticket, how many tickets did **every other person** manage to buy?",
        "**Split the line in two around `k`:**\n- People **at or before `k`** (`i <= k`) get to buy on every round up to and including round `tickets[k]`, so they buy `min(tickets[i], tickets[k])` tickets.\n- People **after `k`** (`i > k`) miss out on the final round because the clock stops the instant `k` finishes! So they buy `min(tickets[i], tickets[k] - 1)` tickets.",
        "**Sum it up:** One single loop gives the exact answer with zero queues and zero mutation!"
      ],
      bruteForce: {
        approach:
          "Simulate the exact FIFO line with a `Queue<Integer>` storing person indices (clone `tickets` so we do not mutate the input). Every second, poll the front person, sell them 1 ticket, increment `time`, stop if person `k` reaches `0`, otherwise push them back if they still need tickets.",
        time: "O(sum of tickets)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Queue;

class Solution {
    public int timeRequiredToBuy(int[] tickets, int k) {
        int[] rem = tickets.clone();
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < rem.length; i++) {
            q.offer(i);
        }

        int time = 0;
        while (!q.isEmpty()) {
            int person = q.poll();
            rem[person]--;
            time++;

            if (rem[person] == 0 && person == k) {
                return time;
            }
            if (rem[person] > 0) {
                q.offer(person);
            }
        }
        return time;
    }
}`
      },
      optimal: {
        approach:
          "Instead of simulating each second, directly count how many tickets each person buys before person `k` finishes. Person `i <= k` buys at most `tickets[k]` tickets, and person `i > k` buys at most `tickets[k] - 1` tickets (since the game ends before they get their turn on round `tickets[k]`).",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int timeRequiredToBuy(int[] tickets, int k) {
        int target = tickets[k];
        int totalTime = 0;

        for (int i = 0; i < tickets.length; i++) {
            if (i <= k) {
                totalTime += Math.min(tickets[i], target);
            } else {
                totalTime += Math.min(tickets[i], target - 1);
            }
        }
        return totalTime;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Counting each person's exact contribution eliminates the entire queue simulation, turning a process proportional to `sum(tickets)` into a single `O(n)` pass.",
        alternatives: [
          "**Queue simulation (`O(sum(tickets))`):** Completely passes for `n <= 100, tickets[i] <= 100`, **but** would immediately time out if a follow-up raised `tickets[i]` to `10^9`.",
          "**Sorting:** Destroys the relative position of people before vs. after `k`, which determines who gets the last partial round."
        ],
        honestNote:
          "In an interview, briefly describe the **FIFO queue simulation** first so the interviewer sees you understand the mechanics, then derive the **`O(n)` single-pass count** — that progression is textbook problem solving."
      },
      dryRun: {
        setup: "Trace optimal solution on `tickets = [5, 1, 1, 1]`, `k = 0` (`target = 5`).",
        columns: ["i", "tickets[i]", "Position vs k (0)", "Contribution", "totalTime"],
        rows: [
          ["`0`", "`5`", "`i <= k`", "`min(5, 5) = 5`", "`5`"],
          ["`1`", "`1`", "`i > k`", "`min(1, 4) = 1`", "`6`"],
          ["`2`", "`1`", "`i > k`", "`min(1, 4) = 1`", "`7`"],
          ["`3`", "`1`", "`i > k`", "`min(1, 4) = 1`", "`8`"]
        ],
        result: "Returns `8` — round 1 takes 4 seconds (everyone buys once), then person 0 buys their remaining 4 tickets alone."
      },
      edgeCases: [
        "`n = 1`, `tickets = [7]`, `k = 0` → returns `7`.",
        "`tickets[k] = 1` → `target - 1 = 0`, so nobody **after** `k` buys a single ticket; only `i <= k` contribute `1` each, returning `k + 1`.",
        "Person `k` is last (`k = n - 1`) → every person satisfies `i <= k`, so everyone contributes `min(tickets[i], tickets[k])`."
      ],
      commonMistake:
        "Using `Math.min(tickets[i], target)` for **all** indices — forgetting that people standing behind `k` (`i > k`) do not get to buy a ticket on person `k`'s final round."
    },

    /* ========================= QUESTION 240 ========================= */
    {
      number: 240,
      title: "Number of Students Unable to Eat Lunch",
      difficulty: "Easy",
      statement:
        "A cafeteria offers circular (`0`) and square (`1`) sandwiches in a **stack** (`sandwiches[0]` is on top). Students wait in a **queue** (`students[0]` is at the front), each preferring either `0` or `1`. At each step:\n- If the front student prefers the top sandwich, they take it and leave the queue.\n- Otherwise, they leave it and move to the **back** of the queue.\n\nThis continues until **none** of the remaining students want the top sandwich. Return the number of students who are unable to eat.",
      example:
        "Input:  students = [1, 1, 1, 0, 0, 1], sandwiches = [1, 0, 0, 0, 1, 1]\nOutput: 3\n\nExplanation: After serving 1, 0, and 0, the queue has three students who all want 1, while the top remaining sandwich is 0. Nobody wants it, so 3 students cannot eat.",
      constraints: [
        "`1 <= students.length, sandwiches.length <= 100`",
        "`students.length == sandwiches.length`",
        "`sandwiches[i]` and `students[i]` are each `0` or `1`."
      ],
      howToThink: [
        "**Start with the queue simulation:** Put all students in an `ArrayDeque` and track a pointer `idx` for the top sandwich. Count consecutive rejections (`rotations`); if `rotations == q.size()`, everyone refused the current top sandwich, so stop!",
        "**Now notice the symmetry:** Students who do not like the top sandwich keep rotating forever until **someone** who does like it reaches the front. That means the **order of students does not matter at all**!",
        "**Check if the same holds for sandwiches:** No! Sandwiches are a **stack** — nobody can ever reach `sandwiches[idx + 1]` until `sandwiches[idx]` is taken.",
        "**Reach the clean idea:** Simply count how many students want `0` and how many want `1`. Walk `sandwiches` from top to bottom; the moment the top sandwich has `0` remaining students wanting it, nobody left can eat — return the remaining count!"
      ],
      bruteForce: {
        approach:
          "Simulate the queue directly with `ArrayDeque<Integer>`. Keep `idx` pointing to the top sandwich and `rotations` counting how many students in a row refused `sandwiches[idx]`. Reset `rotations = 0` whenever a sandwich is taken; stop when `q.isEmpty()` or `rotations == q.size()`.",
        time: "O(n²) worst case",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Queue;

class Solution {
    public int countStudents(int[] students, int[] sandwiches) {
        Queue<Integer> q = new ArrayDeque<>();
        for (int s : students) {
            q.offer(s);
        }

        int idx = 0;
        int rotations = 0;
        while (!q.isEmpty() && rotations < q.size()) {
            if (q.peek() == sandwiches[idx]) {
                q.poll();
                idx++;
                rotations = 0;
            } else {
                q.offer(q.poll());
                rotations++;
            }
        }
        return q.size();
    }
}`
      },
      optimal: {
        approach:
          "Count student preferences in a tiny `int[2]` array (`count[0]` and `count[1]`). Walk through `sandwiches` in strict stack order: if `count[type] == 0`, stop immediately and return `count[0] + count[1]`. Otherwise decrement `count[type]`. If all sandwiches are taken, return `0`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int countStudents(int[] students, int[] sandwiches) {
        int[] count = new int[2];
        for (int pref : students) {
            count[pref]++;
        }

        for (int sandwich : sandwiches) {
            if (count[sandwich] == 0) {
                return count[0] + count[1];
            }
            count[sandwich]--;
        }
        return 0;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Recognizing that student rotation erases queue order eliminates the `ArrayDeque` and all repeated full-queue rotations, dropping time from `O(n²)` to `O(n)` and space from `O(n)` to `O(1)`.",
        alternatives: [
          "**Queue simulation (`O(n²)`):** Great to verify understanding and matches the story word-for-word, but does unnecessary rotating.",
          "**Comparing total counts of `0` and `1` globally:** Incomplete! When totals match, everyone eats — **but** when totals differ, the **order of `sandwiches`** determines the exact moment you run out of one type and stop early."
        ],
        honestNote:
          "The order of `students` is irrelevant, while the order of `sandwiches` is critical. Stating that contrast clearly shows strong analytical instinct."
      },
      dryRun: {
        setup: "Trace optimal solution on `students = [1, 1, 1, 0, 0, 1]`, `sandwiches = [1, 0, 0, 0, 1, 1]`. Initial `count = [2, 4]`.",
        columns: ["Sandwich idx", "type", "count before", "Action", "count after"],
        rows: [
          ["`0`", "`1`", "`[2, 4]`", "`count[1] > 0`, serve it", "`[2, 3]`"],
          ["`1`", "`0`", "`[2, 3]`", "`count[0] > 0`, serve it", "`[1, 3]`"],
          ["`2`", "`0`", "`[1, 3]`", "`count[0] > 0`, serve it", "`[0, 3]`"],
          ["`3`", "`0`", "`[0, 3]`", "`count[0] == 0`! Stop and return `0 + 3`", "`[0, 3]`"]
        ],
        result: "Returns `3` students unable to eat."
      },
      edgeCases: [
        "All students can eat (e.g., `students = [1, 1, 0, 0], sandwiches = [0, 1, 0, 1]`) → loop completes and returns `0`.",
        "Immediate deadlock on sandwich 0 (all students want `1`, top sandwich is `0`) → returns `students.length` on the first iteration.",
        "Single student with mismatching sandwich → returns `1`."
      ],
      commonMistake:
        "In the brute-force queue simulation, forgetting to reset `rotations = 0` after a student successfully eats — or in the optimal solution, sorting `sandwiches` (which breaks the stack order!)."
    },

    /* ========================= QUESTION 241 ========================= */
    {
      number: 241,
      title: "Moving Average from Data Stream",
      difficulty: "Easy",
      statement:
        "Given a stream of integers and a fixed window size, calculate the moving average of the last `size` values in the stream. Implement the `MovingAverage` class:\n- `MovingAverage(int size)` initializes the object with the window size `size`.\n- `double next(int val)` adds `val` to the stream and returns the moving average of the last `size` values (or all values seen so far if fewer than `size` have arrived).",
      example:
        "Input:\n  MovingAverage ma = new MovingAverage(3);\n  ma.next(1);  // (1) / 1 = 1.0\n  ma.next(10); // (1 + 10) / 2 = 5.5\n  ma.next(3);  // (1 + 10 + 3) / 3 = 4.66667\n  ma.next(5);  // (10 + 3 + 5) / 3 = 6.0",
      constraints: [
        "`1 <= size <= 1000`",
        "`-10^5 <= val <= 10^5`",
        "At most `10^4` calls will be made to `next`."
      ],
      howToThink: [
        "**Notice what changes between consecutive calls:** When a new value enters a full window of size `k`, only **two** numbers change — the newest value enters at the back and the oldest value leaves from the front. The other `k - 1` values stay identical!",
        "**Ask the interviewer:** Can `val` be negative or very large (overflow risk for `int sum`)? Using `long sum` costs nothing and protects against overflow.",
        "**Pick the natural container:** A FIFO `Queue<Integer>` automatically knows which value is oldest so we can subtract it the moment `q.size() > maxSize`.",
        "**Watch integer division:** Cast `sum` to `double` before dividing by `q.size()`."
      ],
      bruteForce: {
        approach:
          "Append every value to an `ArrayList<Integer>`. On each call to `next(val)`, loop over the last `Math.min(maxSize, list.size())` elements to recompute the sum from scratch and return the average.",
        time: "O(size) per next() call",
        space: "O(n) — keeps the entire stream forever",
        code: `import java.util.ArrayList;
import java.util.List;

class MovingAverage {
    private final int maxSize;
    private final List<Integer> values;

    public MovingAverage(int size) {
        this.maxSize = size;
        this.values = new ArrayList<>();
    }

    public double next(int val) {
        values.add(val);
        int count = Math.min(maxSize, values.size());
        long sum = 0;
        for (int i = values.size() - count; i < values.size(); i++) {
            sum += values.get(i);
        }
        return (double) sum / count;
    }
}`
      },
      optimal: {
        approach:
          "Maintain a fixed-capacity sliding window using an `ArrayDeque<Integer>` plus a running `long sum`. On `next(val)`, push `val` and add it to `sum`. If the queue size exceeds `maxSize`, poll the oldest value and subtract it from `sum`. Return `(double) sum / q.size()`.",
        time: "O(1) per next() call",
        space: "O(size)",
        code: `import java.util.ArrayDeque;
import java.util.Queue;

class MovingAverage {
    private final int maxSize;
    private final Queue<Integer> window;
    private long sum;

    public MovingAverage(int size) {
        this.maxSize = size;
        this.window = new ArrayDeque<>();
        this.sum = 0;
    }

    public double next(int val) {
        window.offer(val);
        sum += val;
        if (window.size() > maxSize) {
            sum -= window.poll();
        }
        return (double) sum / window.size();
    }
}`
      },
      whyThisPattern: {
        removes:
          "Pairing a FIFO queue with a running sum eliminates both re-summing the same `size - 1` elements on every call and storing unbounded stream history.",
        alternatives: [
          "**Circular `int[]` array of length `size`:** Also `O(1)` time and `O(size)` space without `Integer` boxing! Keep a write pointer `head = (head + 1) % size` and overwrite the evicted value directly (`sum = sum - ring[head] + val`).",
          "**Prefix sums:** Wastes `O(n)` unbounded memory for a data stream where old values are never queried again."
        ],
        honestNote:
          "Mentioning the **circular `int[]` array** optimization is a great segue into designing a circular queue from scratch (next problem!). In Java, `ArrayDeque` is super readable and clean for interview speed."
      },
      dryRun: {
        setup: "Trace `MovingAverage(3)` on `1`, `10`, `3`, `5`.",
        columns: ["Call", "Evicted", "window after", "sum", "Return"],
        rows: [
          ["`next(1)`", "none", "`[1]`", "`1`", "`1.0 / 1 = 1.0`"],
          ["`next(10)`", "none", "`[1, 10]`", "`11`", "`11.0 / 2 = 5.5`"],
          ["`next(3)`", "none", "`[1, 10, 3]`", "`14`", "`14.0 / 3 = 4.66667`"],
          ["`next(5)`", "`1` (size hit 4)", "`[10, 3, 5]`", "`18`", "`18.0 / 3 = 6.0`"]
        ],
        result: "Returns `1.0`, `5.5`, `4.66667`, `6.0` — each in `O(1)` time."
      },
      edgeCases: [
        "`size = 1` → every call immediately evicts the previous value and returns `(double) val`.",
        "Negative stream values (e.g., `-5, -10`) → subtracting a negative value (`sum -= (-5)`) correctly adds `+5` back to `sum`.",
        "Large positive/negative values → `long sum` prevents silent 32-bit `int` overflow."
      ],
      commonMistake:
        "Dividing by `maxSize` instead of `window.size()` during the warm-up calls before the window is full, or writing `sum / window.size()` without casting to `double` (integer truncation!)."
    },

    /* ========================= QUESTION 242 ========================= */
    {
      number: 242,
      title: "Design Circular Queue",
      difficulty: "Medium",
      statement:
        "Design a **circular queue** (ring buffer) with fixed capacity `k`, without using any built-in queue class. Implement `MyCircularQueue`:\n- `MyCircularQueue(int k)` initializes the queue with maximum size `k`.\n- `boolean enQueue(int value)` inserts at the rear; returns `true` if successful, `false` if full.\n- `boolean deQueue()` deletes from the front; returns `true` if successful, `false` if empty.\n- `int Front()` returns the front item, or `-1` if empty.\n- `int Rear()` returns the rear item, or `-1` if empty.\n- `boolean isEmpty()` returns whether the queue is empty.\n- `boolean isFull()` returns whether the queue is full.",
      example:
        "Input:\n  MyCircularQueue cq = new MyCircularQueue(3);\n  cq.enQueue(1); // true\n  cq.enQueue(2); // true\n  cq.enQueue(3); // true\n  cq.enQueue(4); // false (full)\n  cq.Rear();     // 3\n  cq.isFull();   // true\n  cq.deQueue();  // true\n  cq.enQueue(4); // true (wraps to index 0!)\n  cq.Rear();     // 4",
      constraints: [
        "`1 <= k <= 1000`",
        "`0 <= value <= 1000`",
        "At most `3000` calls will be made to `enQueue`, `deQueue`, `Front`, `Rear`, `isEmpty`, and `isFull`."
      ],
      howToThink: [
        "**Understand the problem with a plain array:** After a few `deQueue()` calls, empty slots open up at the front of the array, yet the rear hits index `k - 1`. Shifting everyone left wastes `O(k)` time.",
        "**Bend the array into a circle:** Use modulo arithmetic (`% capacity`) so index `k - 1` wraps right back to index `0`.",
        "**Avoid the classic `head == tail` trap:** If you track only `head` and `tail`, both an **empty** queue and a **full** queue look identical (`head == tail`). Instead, track **`head` and `size`**!",
        "**Derive every index cleanly from `head` and `size`:**\n- Front index: `head`\n- Next insert index: `(head + size) % capacity`\n- Current rear index: `(head + size - 1) % capacity`\n- Empty: `size == 0`, Full: `size == capacity`."
      ],
      bruteForce: {
        approach:
          "Use a plain fixed array `int[] data = new int[k]` where the front always sits at index `0`. Appending at index `size` is `O(1)`, but every `deQueue()` shifts all remaining elements left by one slot in `O(k)` time.",
        time: "deQueue O(k); all other ops O(1)",
        space: "O(k)",
        code: `class MyCircularQueue {
    private final int[] data;
    private int size;

    public MyCircularQueue(int k) {
        this.data = new int[k];
        this.size = 0;
    }

    public boolean enQueue(int value) {
        if (isFull()) return false;
        data[size++] = value;
        return true;
    }

    public boolean deQueue() {
        if (isEmpty()) return false;
        for (int i = 0; i < size - 1; i++) {
            data[i] = data[i + 1];
        }
        size--;
        return true;
    }

    public int Front() {
        return isEmpty() ? -1 : data[0];
    }

    public int Rear() {
        return isEmpty() ? -1 : data[size - 1];
    }

    public boolean isEmpty() {
        return size == 0;
    }

    public boolean isFull() {
        return size == data.length;
    }
}`
      },
      optimal: {
        approach:
          "Store elements in a circular array `int[] data = new int[k]` using just **`head` and `size`**. Advance `head` modulo `k` on `deQueue()`, insert at `(head + size) % k` on `enQueue()`, and read rear from `(head + size - 1) % k`. Zero shifting, zero empty/full ambiguity!",
        time: "O(1) for every operation",
        space: "O(k)",
        code: `class MyCircularQueue {
    private final int[] data;
    private final int capacity;
    private int head;
    private int size;

    public MyCircularQueue(int k) {
        this.data = new int[k];
        this.capacity = k;
        this.head = 0;
        this.size = 0;
    }

    public boolean enQueue(int value) {
        if (isFull()) return false;
        int insertIdx = (head + size) % capacity;
        data[insertIdx] = value;
        size++;
        return true;
    }

    public boolean deQueue() {
        if (isEmpty()) return false;
        head = (head + 1) % capacity;
        size--;
        return true;
    }

    public int Front() {
        if (isEmpty()) return -1;
        return data[head];
    }

    public int Rear() {
        if (isEmpty()) return -1;
        int tailIdx = (head + size - 1) % capacity;
        return data[tailIdx];
    }

    public boolean isEmpty() {
        return size == 0;
    }

    public boolean isFull() {
        return size == capacity;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Wrapping indices with `% capacity` removes the `O(k)` array shift on `deQueue()`, while tracking `size` removes the fragile extra sentinel slot or `head == tail` ambiguity.",
        alternatives: [
          "**Singly Linked List with `head`, `tail`, `size`:** Also `O(1)` for all operations and allocates memory lazily, **but** incurs per-node object overhead and worse CPU cache locality than a flat `int[]`.",
          "**Extra unused array slot (`k + 1` array):** Distinguishes full from empty without `size`, but is trickier to read and debug under interview pressure."
        ],
        honestNote:
          "This exact `head + size` ring buffer pattern is how real systems build bounded queues, network packet buffers, and audio streams — memorize this template!"
      },
      dryRun: {
        setup: "Trace `MyCircularQueue(3)` on the example sequence (`_ ` means overwritten/unused).",
        columns: ["Operation", "Index formula", "data", "head, size", "Return"],
        rows: [
          ["`enQueue(1)`", "`(0 + 0) % 3 = 0`", "`[1, _, _]`", "`0, 1`", "`true`"],
          ["`enQueue(2)`", "`(0 + 1) % 3 = 1`", "`[1, 2, _]`", "`0, 2`", "`true`"],
          ["`enQueue(3)`", "`(0 + 2) % 3 = 2`", "`[1, 2, 3]`", "`0, 3`", "`true`"],
          ["`enQueue(4)`", "full (`size == 3`)", "`[1, 2, 3]`", "`0, 3`", "`false`"],
          ["`deQueue()`", "`head = (0 + 1) % 3 = 1`", "`[1, 2, 3]`", "`1, 2`", "`true`"],
          ["`enQueue(4)`", "`(1 + 2) % 3 = 0`", "`[4, 2, 3]`", "`1, 3`", "`true`"],
          ["`Front()` / `Rear()`", "`data[1]` / `data[(1+3-1)%3]`", "`[4, 2, 3]`", "`1, 3`", "`2` / `4`"]
        ],
        result: "Wrap-around puts `4` cleanly at index `0` while `Front()` remains `2` and `Rear()` becomes `4`."
      },
      edgeCases: [
        "Capacity `k = 1`: `enQueue(5)` writes index `0`, both `Front()` and `Rear()` read `(0 + 1 - 1) % 1 = 0`, `enQueue(6)` returns `false`, `deQueue()` resets `head = 0, size = 0`.",
        "Calling `Front()`, `Rear()`, or `deQueue()` on an empty queue → guarded by `isEmpty()`, returns `-1` or `false` without accessing stale data.",
        "Emptying and refilling repeatedly → `head` wraps safely around `0..k-1` forever."
      ],
      commonMistake:
        "Forgetting to check `isEmpty()` in `Rear()` — when `size == 0` and `head == 0`, `(head + size - 1) % capacity` evaluates to `-1 % capacity = -1` in Java, throwing `ArrayIndexOutOfBoundsException`."
    },

    /* ========================= QUESTION 243 ========================= */
    {
      number: 243,
      title: "Design Circular Deque",
      difficulty: "Medium",
      statement:
        "Design a **circular double-ended queue (deque)** with fixed maximum size `k`. Implement `MyCircularDeque`:\n- `MyCircularDeque(int k)` initializes the deque with capacity `k`.\n- `boolean insertFront(int value)` / `boolean insertLast(int value)` add to front/rear (`false` if full).\n- `boolean deleteFront()` / `boolean deleteLast()` remove from front/rear (`false` if empty).\n- `int getFront()` / `int getRear()` return front/rear element (`-1` if empty).\n- `boolean isEmpty()` / `boolean isFull()` return whether the deque is empty/full.",
      example:
        "Input:\n  MyCircularDeque dq = new MyCircularDeque(3);\n  dq.insertLast(1);  // true\n  dq.insertLast(2);  // true\n  dq.insertFront(3); // true\n  dq.insertFront(4); // false (full)\n  dq.getRear();      // 2\n  dq.isFull();       // true\n  dq.deleteLast();   // true\n  dq.insertFront(4); // true\n  dq.getFront();     // 4",
      constraints: [
        "`1 <= k <= 1000`",
        "`0 <= value <= 1000`",
        "At most `2000` calls will be made to all methods combined."
      ],
      howToThink: [
        "**Reuse your Question 242 superpower:** Start with the exact same `data`, `capacity`, `front`, and `size` representation!",
        "**Add the two front-side twists:**\n- Moving `front` **backward** by 1 (for `insertFront`) wraps around with **`(front - 1 + capacity) % capacity`** — notice the `+ capacity` because Java's `%` preserves negative signs!\n- Moving `front` **forward** by 1 (for `deleteFront`) wraps with `(front + 1) % capacity`.",
        "**Enjoy how simple `deleteLast` becomes:** Because the rear index is derived from `front + size - 1`, deleting the last element is literally just **`size--`**!",
        "**Double-check empty insert:** When `size == 0`, `insertFront` decrements `front` (e.g., `0 → k - 1`), writes `data[front]`, sets `size = 1`. Then `getRear()` computes `(front + 1 - 1) % capacity == front` — exact match!"
      ],
      bruteForce: {
        approach:
          "Use a plain array `int[] data = new int[k]` where the front stays pinned at index `0`. Rear operations are `O(1)`, while `insertFront` shifts all elements right by 1 and `deleteFront` shifts all elements left by 1 (`O(k)` each).",
        time: "insertFront/deleteFront O(k); others O(1)",
        space: "O(k)",
        code: `class MyCircularDeque {
    private final int[] data;
    private int size;

    public MyCircularDeque(int k) {
        this.data = new int[k];
        this.size = 0;
    }

    public boolean insertFront(int value) {
        if (isFull()) return false;
        for (int i = size; i > 0; i--) {
            data[i] = data[i - 1];
        }
        data[0] = value;
        size++;
        return true;
    }

    public boolean insertLast(int value) {
        if (isFull()) return false;
        data[size++] = value;
        return true;
    }

    public boolean deleteFront() {
        if (isEmpty()) return false;
        for (int i = 0; i < size - 1; i++) {
            data[i] = data[i + 1];
        }
        size--;
        return true;
    }

    public boolean deleteLast() {
        if (isEmpty()) return false;
        size--;
        return true;
    }

    public int getFront() {
        return isEmpty() ? -1 : data[0];
    }

    public int getRear() {
        return isEmpty() ? -1 : data[size - 1];
    }

    public boolean isEmpty() {
        return size == 0;
    }

    public boolean isFull() {
        return size == data.length;
    }
}`
      },
      optimal: {
        approach:
          "Use a circular array `int[] data = new int[k]` tracked by `front` and `size`. `insertFront` steps `front` backward with `(front - 1 + capacity) % capacity`, `insertLast` writes at `(front + size) % capacity`, `deleteFront` advances `front` modulo `capacity`, and `deleteLast` simply decrements `size`.",
        time: "O(1) for all 8 operations",
        space: "O(k)",
        code: `class MyCircularDeque {
    private final int[] data;
    private final int capacity;
    private int front;
    private int size;

    public MyCircularDeque(int k) {
        this.data = new int[k];
        this.capacity = k;
        this.front = 0;
        this.size = 0;
    }

    public boolean insertFront(int value) {
        if (isFull()) return false;
        front = (front - 1 + capacity) % capacity;
        data[front] = value;
        size++;
        return true;
    }

    public boolean insertLast(int value) {
        if (isFull()) return false;
        int insertIdx = (front + size) % capacity;
        data[insertIdx] = value;
        size++;
        return true;
    }

    public boolean deleteFront() {
        if (isEmpty()) return false;
        front = (front + 1) % capacity;
        size--;
        return true;
    }

    public boolean deleteLast() {
        if (isEmpty()) return false;
        size--;
        return true;
    }

    public int getFront() {
        if (isEmpty()) return -1;
        return data[front];
    }

    public int getRear() {
        if (isEmpty()) return -1;
        return data[(front + size - 1) % capacity];
    }

    public boolean isEmpty() {
        return size == 0;
    }

    public boolean isFull() {
        return size == capacity;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Circular indexing with `front` and `size` eliminates both the `O(k)` front shifts and the error-prone bookkeeping of maintaining a separate `rear` pointer across empty/full transitions.",
        alternatives: [
          "**Doubly Linked List with sentinel head/tail nodes:** Also `O(1)` for every operation and handles dynamic sizes nicely, **but** uses extra `prev`/`next` references per node and extra heap allocations.",
          "**Circular array with both `front` and `rear` pointers:** Equally `O(1)`, **but** requires extra special-case code when inserting the very first element or deleting the very last element."
        ],
        honestNote:
          "Compare this side-by-side with Question 242: adding `insertFront` and `deleteLast` only changed **3 lines**! That is how clean the `front + size` invariant is."
      },
      dryRun: {
        setup: "Trace `MyCircularDeque(3)` on the example operations.",
        columns: ["Operation", "Index updated", "data", "front, size", "Return"],
        rows: [
          ["`insertLast(1)`", "`(0 + 0) % 3 = 0`", "`[1, _, _]`", "`0, 1`", "`true`"],
          ["`insertLast(2)`", "`(0 + 1) % 3 = 1`", "`[1, 2, _]`", "`0, 2`", "`true`"],
          ["`insertFront(3)`", "`(0 - 1 + 3) % 3 = 2`", "`[1, 2, 3]`", "`2, 3`", "`true`"],
          ["`insertFront(4)`", "full (`size == 3`)", "`[1, 2, 3]`", "`2, 3`", "`false`"],
          ["`getRear()`", "`(2 + 3 - 1) % 3 = 1`", "`[1, 2, 3]`", "`2, 3`", "`2`"],
          ["`deleteLast()`", "just `size--`", "`[1, 2, 3]`", "`2, 2`", "`true`"],
          ["`insertFront(4)`", "`(2 - 1 + 3) % 3 = 1`", "`[1, 4, 3]`", "`1, 3`", "`true`"],
          ["`getFront()`", "`data[1]`", "`[1, 4, 3]`", "`1, 3`", "`4`"]
        ],
        result: "Logical order at the end is `[4, 3, 1]` starting at `front = 1` — `getFront()` returns `4`."
      },
      edgeCases: [
        "`insertFront` on an empty deque (`front = 0, size = 0, k = 3`) → `front` wraps to `2`, writes `data[2]`, both `getFront()` and `getRear()` return `data[2]`.",
        "Capacity `k = 1` → `insertFront(9)` wraps `(0 - 1 + 1) % 1 = 0`, works identically to `insertLast`.",
        "Alternating `insertFront` and `deleteLast` repeatedly → `front` moves smoothly counter-clockwise with no drift or overflow."
      ],
      commonMistake:
        "Writing `front = (front - 1) % capacity` without `+ capacity` — in Java, `(-1) % 3 == -1` (NOT `2`), immediately crashing with `ArrayIndexOutOfBoundsException`."
    },

    /* ========================= QUESTION 244 ========================= */
    {
      number: 244,
      title: "Dota2 Senate",
      difficulty: "Medium",
      statement:
        "In the Dota2 senate, senators belong to two parties: Radiant (`'R'`) and Dire (`'D'`). Given a string `senate` representing the voting order, they vote in **round-robin** rounds starting from index `0`. On each turn, an active senator can **ban one senator's right** to vote for this and all following rounds. When all remaining active senators belong to the same party, that party wins.\n\nAssuming every senator plays optimally, return `\"Radiant\"` or `\"Dire\"`.",
      example:
        "Input:  senate = \"RDD\"\nOutput: \"Dire\"\n\nExplanation:\n- Round 1: Senator 0 ('R') bans Senator 1 ('D'). Senator 2 ('D') is next and bans Senator 0 ('R').\n- Only Dire senators remain, so \"Dire\" wins.",
      constraints: [
        "`n == senate.length`",
        "`1 <= n <= 10^4`",
        "`senate[i]` is either `'R'` or `'D'`."
      ],
      howToThink: [
        "**Find the optimal greedy move first:** If you are senator `R` taking your turn, who should you ban? Always the **very next active opponent `D`** in circular order! Banning a later `D` lets the earlier `D` act sooner and potentially ban one of your teammates.",
        "**Model the round-robin cleanly:** Put all `'R'` indices into one queue (`radiant`) and all `'D'` indices into another (`dire`).",
        "**Compare the two front indices:** Poll `r = radiant.poll()` and `d = dire.poll()`. Whichever index is **smaller** acts earlier, bans the other forever, and stays alive for the **next round**!",
        "**Preserve exact turn order for the next round:** Push the winner back into their queue with index **`winner + n`**. That way, every senator from round 1 still acts before every surviving senator from round 2!"
      ],
      bruteForce: {
        approach:
          "Keep a `boolean[] banned` array and simulate turns cyclically around `senate`. Whenever an unbanned senator acts, scan forward circularly (`(j + 1) % n`) to find and ban the nearest unbanned opponent. Stop when a full scan finds no opponent.",
        time: "O(n²) worst case",
        space: "O(n)",
        code: `class Solution {
    public String predictPartyVictory(String senate) {
        int n = senate.length();
        boolean[] banned = new boolean[n];
        int rCount = 0, dCount = 0;
        for (int i = 0; i < n; i++) {
            if (senate.charAt(i) == 'R') rCount++;
            else dCount++;
        }

        int i = 0;
        while (rCount > 0 && dCount > 0) {
            if (!banned[i]) {
                char me = senate.charAt(i);
                int j = (i + 1) % n;
                while (banned[j] || senate.charAt(j) == me) {
                    j = (j + 1) % n;
                }
                banned[j] = true;
                if (me == 'R') dCount--;
                else rCount--;
            }
            i = (i + 1) % n;
        }
        return rCount > 0 ? "Radiant" : "Dire";
    }
}`
      },
      optimal: {
        approach:
          "Store each party's active turn indices in two FIFO queues: `radiant` and `dire`. While both queues are non-empty, pop the front index of each. The smaller index acts first, bans the opponent permanently, and re-enters its own queue at index `winner + n` for the next round. The queue that still has senators wins.",
        time: "O(n) — every iteration permanently eliminates one senator",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Queue;

class Solution {
    public String predictPartyVictory(String senate) {
        int n = senate.length();
        Queue<Integer> radiant = new ArrayDeque<>();
        Queue<Integer> dire = new ArrayDeque<>();

        for (int i = 0; i < n; i++) {
            if (senate.charAt(i) == 'R') {
                radiant.offer(i);
            } else {
                dire.offer(i);
            }
        }

        while (!radiant.isEmpty() && !dire.isEmpty()) {
            int rIdx = radiant.poll();
            int dIdx = dire.poll();
            if (rIdx < dIdx) {
                radiant.offer(rIdx + n);
            } else {
                dire.offer(dIdx + n);
            }
        }

        return radiant.isEmpty() ? "Dire" : "Radiant";
    }
}`
      },
      whyThisPattern: {
        removes:
          "Splitting indices into two queues removes the inner linear scan that searched forward for the next unbanned opponent, dropping runtime from `O(n²)` to strictly `O(n)`.",
        alternatives: [
          "**Just counting `'R'` vs. `'D'`:** Fails on ties! On `\"RDDR\"`, counts are equal (`2` vs. `2`), yet Radiant wins because `R` at index `0` gets the first ban.",
          "**Single queue with ban-debt counters:** Also `O(n)` time and `O(n)` space (track `rBanPending` and `dBanPending` while cycling senators), slightly trickier to explain than the two-queue duel."
        ],
        honestNote:
          "Wait — could `winner + n` overflow `int`? No! Every round cuts active senators at least in half, so there are only `O(log n)` rounds. For `n = 10^4`, indices stay well under `2 * 10^5` (miles below `2.1 * 10^9`)."
      },
      dryRun: {
        setup: "Trace optimal two-queue solution on `senate = \"RDDR\"` (`n = 4`). Initial: `radiant = [0, 3]`, `dire = [1, 2]`.",
        columns: ["Step", "rIdx vs dIdx", "Who bans whom?", "radiant after", "dire after"],
        rows: [
          ["1", "`0 < 1`", "`R(0)` bans `D(1)`; re-adds `0 + 4 = 4`", "`[3, 4]`", "`[2]`"],
          ["2", "`3 > 2`", "`D(2)` bans `R(3)`; re-adds `2 + 4 = 6`", "`[4]`", "`[6]`"],
          ["3", "`4 < 6`", "`R(4)` bans `D(6)`; re-adds `4 + 4 = 8`", "`[8]`", "`[]`"]
        ],
        result: "`dire` is empty → returns `\"Radiant\"`."
      },
      edgeCases: [
        "All one party (e.g., `\"RRR\"`) → `dire` starts empty, `while` loop never runs, returns `\"Radiant\"` immediately.",
        "Single senator (`\"D\"`) → returns `\"Dire\"`.",
        "Tie count with alternating order (`\"DR\"` vs. `\"RD\"`) → index `0` always wins the tie by acting first."
      ],
      commonMistake:
        "Re-enqueueing the winner as `rIdx` instead of `rIdx + n` — then `R(0)` gets `0 < 2` again and unfairly acts twice before `R(3)` even gets their first turn!"
    },

    /* ========================= QUESTION 245 ========================= */
    {
      number: 245,
      title: "Reveal Cards In Increasing Order",
      difficulty: "Medium",
      statement:
        "You are given an integer array `deck` of **unique** integers. You want to reorder the deck so that repeating these steps reveals all cards in **increasing** order:\n1. Take the top card of the deck, reveal it, and remove it.\n2. If there are still cards left, move the next top card to the **bottom** of the deck.\n3. Repeat until all cards are revealed.\n\nReturn an ordering of the deck that reveals the cards in increasing order.",
      example:
        "Input:  deck = [17, 13, 11, 2, 3, 5, 7]\nOutput: [2, 13, 3, 11, 5, 17, 7]\n\nExplanation: Reveal 2 (move 13 to bottom), reveal 3 (move 11 to bottom), reveal 5 (move 17 to bottom), reveal 7 (move 13 to bottom), reveal 11 (move 17 to bottom), reveal 13 (move 17 to bottom), reveal 17.",
      constraints: [
        "`1 <= deck.length <= 1000`",
        "`1 <= deck[i] <= 10^6`",
        "All values in `deck` are **unique**."
      ],
      howToThink: [
        "**Stop guessing card values — simulate the slot positions!** Think of the deck as empty slots indexed `0, 1, ..., n - 1` sitting in a queue.",
        "**Watch which slot reveals 1st, 2nd, 3rd...:** Run the exact game rules on the queue of indices `[0, 1, ..., n - 1]`:\n- `poll()` gives the slot revealed **next**.\n- `offer(poll())` sends the skipped slot to the bottom.",
        "**Sort `deck` ascending:** The 1st revealed slot **must** hold the smallest card, the 2nd revealed slot holds the second-smallest card, and so on!",
        "**One clean loop fills `result`:** For every `card` in sorted `deck`, put `card` into `result[indices.poll()]`, then rotate the next index to the back if the queue is not empty."
      ],
      bruteForce: {
        approach:
          "Generate all `n!` permutations of `deck`. For each permutation, simulate the reveal process with a `Queue<Integer>` and return the first permutation whose revealed order is strictly sorted. (Only usable for tiny inputs like `n <= 8`.)",
        time: "O(n! * n)",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Queue;

class Solution {
    private int[] answer;

    public int[] deckRevealedIncreasing(int[] deck) {
        int[] arr = deck.clone();
        permute(arr, 0);
        return answer;
    }

    private void permute(int[] arr, int start) {
        if (answer != null) return;
        if (start == arr.length) {
            if (revealsIncreasing(arr)) {
                answer = arr.clone();
            }
            return;
        }
        for (int i = start; i < arr.length; i++) {
            swap(arr, start, i);
            permute(arr, start + 1);
            swap(arr, start, i);
        }
    }

    private boolean revealsIncreasing(int[] order) {
        Queue<Integer> q = new ArrayDeque<>();
        for (int card : order) q.offer(card);
        int prev = Integer.MIN_VALUE;
        while (!q.isEmpty()) {
            int revealed = q.poll();
            if (revealed <= prev) return false;
            prev = revealed;
            if (!q.isEmpty()) q.offer(q.poll());
        }
        return true;
    }

    private void swap(int[] a, int i, int j) {
        int tmp = a[i];
        a[i] = a[j];
        a[j] = tmp;
    }
}`
      },
      optimal: {
        approach:
          "Sort `deck` ascending. Put slot indices `0..n-1` into a `Queue<Integer>` (`ArrayDeque`). For each `card` in sorted order, assign `result[indices.poll()] = card`, then (if indices remain) move the next front index to the back with `indices.offer(indices.poll())`. The simulation directly discovers the exact placement for every card!",
        time: "O(n log n) due to sorting (simulation itself is O(n))",
        space: "O(n)",
        code: `import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Queue;

class Solution {
    public int[] deckRevealedIncreasing(int[] deck) {
        int n = deck.length;
        int[] sorted = deck.clone();
        Arrays.sort(sorted);

        Queue<Integer> indices = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            indices.offer(i);
        }

        int[] result = new int[n];
        for (int card : sorted) {
            result[indices.poll()] = card;
            if (!indices.isEmpty()) {
                indices.offer(indices.poll());
            }
        }
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Simulating on **empty slot indices** decouples the dealing order from card values, completely eliminating backtracking/permutation search.",
        alternatives: [
          "**Reverse simulation with a `Deque`:** Walk `sorted` from **largest to smallest**; before placing `card` at the front (`offerFirst`), undo the previous move by rotating the back element to the front (`offerFirst(pollLast())`). Also `O(n log n)` time and `O(n)` space!",
          "**Interleaving halves manually:** Error-prone for odd `n` and lengths that are not powers of 2; the index queue handles every `n` automatically."
        ],
        honestNote:
          "Both the **forward index-queue simulation** and the **reverse deque construction** are interview favorites. Forward index-queue is usually easier to verify under pressure because you can read the rules straight from the prompt!"
      },
      dryRun: {
        setup: "Trace optimal solution on `deck = [17, 13, 11, 2, 3, 5, 7]`. Sorted = `[2, 3, 5, 7, 11, 13, 17]`.",
        columns: ["card", "Polled slot", "Placement", "Rotated slot", "indices after"],
        rows: [
          ["`2`", "`0`", "`res[0] = 2`", "`1`", "`[2, 3, 4, 5, 6, 1]`"],
          ["`3`", "`2`", "`res[2] = 3`", "`3`", "`[4, 5, 6, 1, 3]`"],
          ["`5`", "`4`", "`res[4] = 5`", "`5`", "`[6, 1, 3, 5]`"],
          ["`7`", "`6`", "`res[6] = 7`", "`1`", "`[3, 5, 1]`"],
          ["`11`", "`3`", "`res[3] = 11`", "`5`", "`[1, 5]`"],
          ["`13`", "`1`", "`res[1] = 13`", "`5`", "`[5]`"],
          ["`17`", "`5`", "`res[5] = 17`", "none (empty)", "`[]`"]
        ],
        result: "Returns `[2, 13, 3, 11, 5, 17, 7]`."
      },
      edgeCases: [
        "Single card `[42]` → places `42` at index `0`, skips rotation because queue is empty, returns `[42]`.",
        "Two cards `[10, 5]` → sorted `[5, 10]`, places `5` at `0`, `10` at `1`, returns `[5, 10]`.",
        "Already sorted deck → still works cleanly without assuming anything about the original order."
      ],
      commonMistake:
        "Forgetting `if (!indices.isEmpty())` before `indices.offer(indices.poll())` on the last card — `indices.poll()` returns `null`, and `ArrayDeque.offer(null)` throws a `NullPointerException`!"
    },

    /* ========================= QUESTION 246 ========================= */
    {
      number: 246,
      title: "Sliding Window Maximum",
      difficulty: "Hard",
      statement:
        "You are given an integer array `nums` and an integer `k` representing the size of a sliding window moving from the very left of the array to the very right by one position at a time. Return an array containing the **maximum value** inside each sliding window of size `k`.",
      example:
        "Input:  nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3\nOutput: [3, 3, 5, 5, 6, 7]\n\nExplanation:\nWindow [1, 3, -1]  -> 3\nWindow [3, -1, -3] -> 3\nWindow [-1, -3, 5] -> 5\nWindow [-3, 5, 3]  -> 5\nWindow [5, 3, 6]   -> 6\nWindow [3, 6, 7]   -> 7",
      constraints: [
        "`1 <= nums.length <= 10^5`",
        "`-10^4 <= nums[i] <= 10^4`",
        "`1 <= k <= nums.length`"
      ],
      howToThink: [
        "**Feel why a single variable fails:** Tracking `windowMax` works while elements enter, **but** the moment the max value slides out of the left edge, you have no idea who the **second-largest** element inside the window is!",
        "**Spot the useless candidates:** Suppose element `nums[j]` is **earlier** than `nums[i]` (`j < i`) AND **smaller or equal** (`nums[j] <= nums[i]`). Can `nums[j]` **ever** be the maximum of the current window or any future window? **NO!** `nums[i]` is both bigger AND stays in the window longer!",
        "**That insight builds a Monotonic Decreasing Deque:** Store candidate **indices** in an `ArrayDeque` whose values strictly decrease from front to back. The front index (`dq.peekFirst()`) is always the current window's maximum!",
        "**Execute the 4-step rhythm at every index `i`:**\n1. Drop the front if it fell out of the window (`dq.peekFirst() <= i - k`).\n2. Pop from the back while `nums[dq.peekLast()] <= nums[i]`.\n3. Push `i` to the back (`dq.offerLast(i)`).\n4. Once `i >= k - 1`, record `nums[dq.peekFirst()]`."
      ],
      bruteForce: {
        approach:
          "For every window start index `i` from `0` to `n - k`, scan all `k` elements inside `nums[i .. i + k - 1]` to find the maximum value.",
        time: "O(n * k) — times out when n = 10^5 and k = 5 * 10^4",
        space: "O(1) extra (excluding output array)",
        code: `class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        int n = nums.length;
        int[] result = new int[n - k + 1];

        for (int i = 0; i <= n - k; i++) {
            int maxVal = nums[i];
            for (int j = i + 1; j < i + k; j++) {
                maxVal = Math.max(maxVal, nums[j]);
            }
            result[i] = maxVal;
        }
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Use a **monotonic decreasing deque** (`Deque<Integer> dq = new ArrayDeque<>()`) storing **indices** inside the current window. At each index `i`, evict an expired front (`<= i - k`), pop all weaker/equal indices from the back (`nums[back] <= nums[i]`), push `i` to the back, and once the first full window forms (`i >= k - 1`), read the window maximum in `O(1)` from `nums[dq.peekFirst()]`.",
        time: "O(n) — each index is pushed once and popped at most once",
        space: "O(k) extra (deque holds at most k indices)",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        int n = nums.length;
        int[] result = new int[n - k + 1];
        Deque<Integer> dq = new ArrayDeque<>(); // indices; values decrease front -> back

        for (int i = 0; i < n; i++) {
            // 1. Evict front index if it fell outside [i - k + 1, i]
            if (!dq.isEmpty() && dq.peekFirst() <= i - k) {
                dq.pollFirst();
            }
            // 2. Remove weaker candidates from the back
            while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) {
                dq.pollLast();
            }
            // 3. Add current index
            dq.offerLast(i);
            // 4. Record maximum once window reaches size k
            if (i >= k - 1) {
                result[i - k + 1] = nums[dq.peekFirst()];
            }
        }
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Keeping only *undominated* candidates in a monotonic decreasing deque removes the inner `O(k)` rescan completely — turning `O(n * k)` into true linear `O(n)`.",
        alternatives: [
          "**Brute force window scan (`O(n * k)`):** Up to `2.5 * 10^9` comparisons when `n = 10^5, k = 5 * 10^4` — guaranteed TLE.",
          "**Sorting each window (`O(n * k log k)`):** Even slower than brute force and destroys positional expiry information.",
          "**Block-based Prefix/Suffix Maximums (`O(n)` time, `O(n)` space):** Splits `nums` into blocks of size `k` and takes `max(suffixMax[i], prefixMax[i + k - 1])`. Clever alternative using Chapter 4 ideas, though the monotonic deque generalizes naturally to variable-size windows and uses only `O(k)` space!"
        ],
        honestNote:
          "Don't get fooled by the nested `while` loop inside the `for` loop! Count total operations: every index `0..n-1` enters `dq` **once** and can be popped **at most once** (either from front or back), so the algorithm performs at most `2n` deque operations total = strictly **`O(n)`**."
      },
      dryRun: {
        setup: "Trace `nums = [1, 3, -1, -3, 5, 3, 6, 7]`, `k = 3`. Deque shows `idx(val)` from front → back.",
        columns: ["i", "nums[i]", "Expired / popped back", "dq after (front → back)", "Output written"],
        rows: [
          ["`0`", "`1`", "—", "`[0(1)]`", "—"],
          ["`1`", "`3`", "pop back `0(1)` (`1 <= 3`)", "`[1(3)]`", "—"],
          ["`2`", "`-1`", "—", "`[1(3), 2(-1)]`", "`res[0] = 3`"],
          ["`3`", "`-3`", "—", "`[1(3), 2(-1), 3(-3)]`", "`res[1] = 3`"],
          ["`4`", "`5`", "expire `1`; pop `3, 2`", "`[4(5)]`", "`res[2] = 5`"],
          ["`5`", "`3`", "—", "`[4(5), 5(3)]`", "`res[3] = 5`"],
          ["`6`", "`6`", "pop `5(3), 4(5)`", "`[6(6)]`", "`res[4] = 6`"],
          ["`7`", "`7`", "pop `6(6)`", "`[7(7)]`", "`res[5] = 7`"]
        ],
        result: "Returns `[3, 3, 5, 5, 6, 7]` in a single linear pass."
      },
      edgeCases: [
        "`k = 1` → every window contains just `nums[i]`; each step pops the previous index and returns a copy of `nums`.",
        "`k = nums.length` → only writes `res[0]` at the very last index, returning the global maximum.",
        "Strictly decreasing array (e.g., `[9, 7, 5, 3, 1], k = 3`) → nothing is popped from the back; the front expires cleanly on schedule (`i - k`), keeping `dq.size() <= k`.",
        "All duplicates or all negatives (e.g., `[-5, -2, -2, -9], k = 2`) → `<=` keeps the newest index of ties and never assumes values are positive."
      ],
      commonMistake:
        "Storing **values** instead of **indices** in the deque — you can no longer accurately tell whether a duplicate value at the front has fallen outside the window `[i - k + 1, i]`!"
    }
  ]
};
