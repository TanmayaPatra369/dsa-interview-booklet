/* ==========================================================================
   Chapter 13: Binary Search Trees (Questions 301–312)
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[13] = {
  intro: {
    whatItIs: [
      "A **Binary Search Tree (BST)** is a binary tree with one extra ordering rule enforced at **every single node**, not just between a parent and its direct children: **every value in the left subtree is strictly smaller than `node.val`, and every value in the right subtree is strictly larger than `node.val`** (unless a problem explicitly allows duplicates and specifies which side holds them).",
      "That single invariant unlocks two superpowers. First, an **inorder traversal (`Left → Root → Right`) visits all values in strictly sorted ascending order** — so any problem about sorted pairs, `k`-th smallest, or adjacent differences becomes an inorder walk. Second, at every node you can **discard an entire half of the tree** in `O(1)` time, giving search, insert, and delete in **`O(h)` time** — where `h` is the tree height (`O(log n)` when balanced, `O(n)` when skewed into a linked-list shape).",
      "Whenever you validate a BST top-down, always pass **`long` bounds (`Long.MIN_VALUE`, `Long.MAX_VALUE`)** instead of `int` bounds. Node values in interview problems routinely hit `Integer.MIN_VALUE` or `Integer.MAX_VALUE`, and `int` sentinels falsely reject valid boundary nodes."
    ],
    clues: [
      "The input is explicitly labeled a **Binary Search Tree (BST)** — never ignore that guarantee and fall back to scanning both subtrees.",
      "The prompt asks for the **`k`-th smallest/largest**, **minimum difference**, **sorted order**, or **closest value** inside a tree → think **inorder traversal** (or reverse inorder).",
      "You need to **search, insert, delete, find the LCA, or sum a `[low, high]` range** → prune left/right branches using `node.val` comparisons in `O(h)` time.",
      "You need to **pause and resume** an inorder walk (like an iterator or two pointers on a BST) → use a **controlled `Deque<TreeNode>` stack** holding only the current left spine (`O(h)` space).",
      "You must **validate** whether a binary tree (or subtree) is a BST → pass **`(min, max)` as `long` bounds** top-down, or return `(isBst, min, max, sum)` bottom-up.",
      "You are asked to **build a height-balanced BST from a sorted array** → pick the middle element as the root and recurse on `[left, mid - 1]` and `[mid + 1, right]`."
    ],
    templateSummary:
      "Three reusable templates cover almost every BST problem: (1) `O(h)` iterative descent, (2) controlled inorder stack (`O(h)` space), and (3) `long`-bounded BST validation.",
    javaTemplate: `import java.util.*;

class BstTemplates {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int val) { this.val = val; }
    }

    // Pattern A: Iterative O(h) search in O(1) space
    public TreeNode searchBST(TreeNode root, int target) {
        TreeNode curr = root;
        while (curr != null && curr.val != target) {
            curr = (target < curr.val) ? curr.left : curr.right;
        }
        return curr;
    }

    // Pattern B: Controlled inorder traversal with explicit stack (O(h) space)
    public int kthSmallest(TreeNode root, int k) {
        Deque<TreeNode> stack = new ArrayDeque<>();
        TreeNode curr = root;
        while (curr != null || !stack.isEmpty()) {
            while (curr != null) {
                stack.push(curr);
                curr = curr.left;
            }
            curr = stack.pop();
            if (--k == 0) return curr.val;
            curr = curr.right;
        }
        return -1;
    }

    // Pattern C: Top-down BST validation using long bounds
    public boolean isValidBST(TreeNode root) {
        return validate(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }

    private boolean validate(TreeNode node, long min, long max) {
        if (node == null) return true;
        if (node.val <= min || node.val >= max) return false;
        return validate(node.left, min, node.val)
            && validate(node.right, node.val, max);
    }
}`,
    templateNotes: [
      "Always clarify **complexity in terms of `h` (height)**, not just `log n` — a BST is NOT guaranteed to be balanced unless stated, so worst-case `h = n`.",
      "Prefer **iterative** descent for search, LCA, and insert when possible: same `O(h)` time, but `O(1)` extra space instead of `O(h)` call-stack space.",
      "Never validate a BST by only checking `node.left.val < node.val < node.right.val` — a deep node in the left subtree can still exceed an ancestor's value.",
      "For **bottom-up subtree problems** (like checking which subtrees are valid BSTs), post-order DFS returning `{isBst, min, max, sum}` avoids re-scanning subtrees in `O(n²)`."
    ]
  },

  questions: [
    /* ========================= QUESTION 301 ========================= */
    {
      number: 301,
      title: "Search in a Binary Search Tree",
      difficulty: "Easy",
      statement:
        "You are given the `root` of a Binary Search Tree (BST) and an integer `val`. Find the node in the BST whose value equals `val` and return the **subtree rooted at that node**. If such a node does not exist, return `null`.",
      example:
        "Input:  root = [4, 2, 7, 1, 3], val = 2\nOutput: [2, 1, 3]\n\nExplanation: Starting at 4, since 2 < 4 we move left to 2, which matches val = 2. Returning that node returns the subtree rooted at 2 (with children 1 and 3).",
      constraints: [
        "The number of nodes in the tree is in the range `[1, 5000]`.",
        "`1 <= Node.val <= 10^7`",
        "`root` is a valid binary search tree.",
        "`1 <= val <= 10^7`"
      ],
      howToThink: [
        "**Notice the guarantee:** The input is already a **valid BST**. That immediately tells you every value to the left of a node is smaller and every value to the right is larger.",
        "**Spot the waste in brute force:** A normal binary-tree search visits both `left` and `right` children, inspecting nodes that the BST rule already proves cannot equal `val`.",
        "**Compare and discard half:** At `curr`, there are only three outcomes — `curr.val == val` (found!), `val < curr.val` (it can only live in `curr.left`), or `val > curr.val` (it can only live in `curr.right`).",
        "**Think iteratively for `O(1)` space:** Since this is a single straight path down the tree with no backtracking, a simple `while` loop beats recursion by avoiding `O(h)` call-stack frames."
      ],
      bruteForce: {
        approach:
          "Ignore the BST ordering and run a standard binary-tree DFS over both subtrees. If the current node is `null` or matches `val`, return it; otherwise search the left subtree and, if not found there, search the right subtree.",
        time: "O(n)",
        space: "O(h) call stack (O(n) worst case)",
        code: `class Solution {
    public TreeNode searchBST(TreeNode root, int val) {
        if (root == null || root.val == val) {
            return root;
        }
        TreeNode leftResult = searchBST(root.left, val);
        if (leftResult != null) {
            return leftResult;
        }
        return searchBST(root.right, val);
    }
}`
      },
      optimal: {
        approach:
          "Walk downward from `root` with a single pointer `curr`. At each step, if `val == curr.val` or `curr == null`, stop and return `curr`. Otherwise branch strictly left when `val < curr.val` or strictly right when `val > curr.val`.",
        time: "O(h) — O(log n) balanced, O(n) skewed",
        space: "O(1)",
        code: `class Solution {
    public TreeNode searchBST(TreeNode root, int val) {
        TreeNode curr = root;
        while (curr != null && curr.val != val) {
            curr = (val < curr.val) ? curr.left : curr.right;
        }
        return curr;
    }
}`
      },
      whyThisPattern: {
        removes:
          "BST pruning eliminates the entire opposite subtree at every step, turning a full-tree scan into a single root-to-target walk with zero backtracking.",
        alternatives: [
          "**General tree DFS/BFS (`O(n)`):** Works on any binary tree, but completely ignores the BST property and visits up to every node.",
          "**Recursive BST search (`O(h)` time, `O(h)` space):** Equally fast asymptotically and very readable, though it uses call-stack space that the loop eliminates."
        ],
        honestNote:
          "In an interview, state both `O(log n)` (balanced) and `O(n)` (skewed) by writing `O(h)`. Interviewers love catching candidates who casually assume every BST is balanced."
      },
      dryRun: {
        setup: "Trace on BST `[4, 2, 7, 1, 3]` with `val = 2`.",
        columns: ["Step", "curr.val", "Compare val vs curr.val", "Next curr"],
        rows: [
          ["1", "4", "`2 < 4` → go left", "Node(2)"],
          ["2", "2", "`2 == 2` → loop condition false", "Return Node(2) (subtree `[2, 1, 3]`)"]
        ],
        result: "Returns `Node(2)` directly in 2 comparisons without ever touching `7`, `1`, or `3`."
      },
      edgeCases: [
        "Target is the root itself → `while` loop executes 0 times and immediately returns `root`.",
        "Target does not exist (e.g., `val = 5` in `[4, 2, 7, 1, 3]`) → `curr` reaches `null` and returns `null`.",
        "Empty tree (`root == null`) → loop condition `curr != null` is false immediately and returns `null`.",
        "Completely skewed tree (right-leaning chain of 5000 nodes) → iterative loop handles it in `O(1)` space with zero stack-overflow risk."
      ],
      commonMistake:
        "Checking `curr.val != val` before `curr != null` in the `while` condition — that throws a `NullPointerException` whenever `val` is not in the tree."
    },

    /* ========================= QUESTION 302 ========================= */
    {
      number: 302,
      title: "Minimum Absolute Difference in BST",
      difficulty: "Easy",
      statement:
        "Given the `root` of a Binary Search Tree (BST), return the **minimum absolute difference** between the values of any two **different** nodes in the tree.",
      example:
        "Input:  root = [4, 2, 6, 1, 3]\nOutput: 1\n\nExplanation: Sorted values are [1, 2, 3, 4, 6]. Adjacent pairs have differences 1, 1, 1, and 2, so the minimum difference is 1.",
      constraints: [
        "The number of nodes in the tree is in the range `[2, 10^4]`.",
        "`0 <= Node.val <= 10^5`",
        "Note: Same logic as *Minimum Distance Between BST Nodes*."
      ],
      howToThink: [
        "**Think about sorted arrays first:** If someone handed you a sorted array `[1, 2, 3, 4, 6]` and asked for the smallest difference between any two elements, would you check all pairs? No — the closest values are always **right next to each other**!",
        "**Connect sorted order to BST:** An **inorder traversal (`Left → Root → Right`)** visits BST nodes in sorted ascending order.",
        "**Do you even need to store the whole sorted array?** No! At each visited node, you only need to compare it against the **immediately previous visited node** (`prev`).",
        "**Watch Java pass-by-value:** Storing `prev` and `minDiff` as instance fields (or single-element arrays) lets recursive calls share updates cleanly without returning tuples."
      ],
      bruteForce: {
        approach:
          "Collect every node value into an `ArrayList<Integer>` using any traversal. Then use two nested loops to compute `Math.abs(vals.get(i) - vals.get(j))` for every pair `(i, j)` and track the minimum.",
        time: "O(n²)",
        space: "O(n)",
        code: `import java.util.*;

class Solution {
    public int getMinimumDifference(TreeNode root) {
        List<Integer> vals = new ArrayList<>();
        collect(root, vals);

        int minDiff = Integer.MAX_VALUE;
        for (int i = 0; i < vals.size(); i++) {
            for (int j = i + 1; j < vals.size(); j++) {
                minDiff = Math.min(minDiff, Math.abs(vals.get(i) - vals.get(j)));
            }
        }
        return minDiff;
    }

    private void collect(TreeNode node, List<Integer> vals) {
        if (node == null) return;
        vals.add(node.val);
        collect(node.left, vals);
        collect(node.right, vals);
    }
}`
      },
      optimal: {
        approach:
          "Perform an inorder DFS while tracking the previously visited node `prev` and the running minimum `minDiff`. Because values arrive in non-decreasing order, `node.val - prev.val` is already non-negative and only adjacent values in inorder can achieve the global minimum.",
        time: "O(n)",
        space: "O(h) call stack",
        code: `class Solution {
    private TreeNode prev;
    private int minDiff;

    public int getMinimumDifference(TreeNode root) {
        prev = null;
        minDiff = Integer.MAX_VALUE;
        inorder(root);
        return minDiff;
    }

    private void inorder(TreeNode node) {
        if (node == null) return;

        inorder(node.left);

        if (prev != null) {
            minDiff = Math.min(minDiff, node.val - prev.val);
            if (minDiff == 0) return; // cannot beat 0 if duplicates exist
        }
        prev = node;

        inorder(node.right);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Inorder traversal removes both the `O(n²)` pairwise comparisons and the `O(n)` list allocation by streaming values directly in sorted order and comparing only consecutive elements.",
        alternatives: [
          "**Inorder into `List` + scan adjacent (`O(n)` time, `O(n)` space):** Very clean and completely valid, just uses an extra array that `prev` avoids.",
          "**Preorder into `List` + sort (`O(n log n)` time, `O(n)` space):** Wastes time re-sorting data that the BST already stores in sorted order."
        ],
        honestNote:
          "Because `0 <= Node.val <= 10^5`, `node.val - prev.val` cannot overflow `int`. If a follow-up allows the full `int` range, cast to `long` when subtracting (`(long) node.val - prev.val`). Also resetting `prev = null` and `minDiff = Integer.MAX_VALUE` inside `getMinimumDifference` prevents stale state if the same `Solution` object is reused across tests."
      },
      dryRun: {
        setup: "Trace inorder walk on `[4, 2, 6, 1, 3]` with `prev = null`, `minDiff = INF`.",
        columns: ["Step", "Visited node", "prev before", "node.val - prev.val", "minDiff after", "prev after"],
        rows: [
          ["1", "1", "null", "—", "INF", "Node(1)"],
          ["2", "2", "1", "`2 - 1 = 1`", "1", "Node(2)"],
          ["3", "3", "2", "`3 - 2 = 1`", "1", "Node(3)"],
          ["4", "4", "3", "`4 - 3 = 1`", "1", "Node(4)"],
          ["5", "6", "4", "`6 - 4 = 2`", "1", "Node(6)"]
        ],
        result: "Returns `1`."
      },
      edgeCases: [
        "Only 2 nodes (e.g., `[1, 0]` or `[0, 100000]`) → `prev` is set on the first, difference computed on the second.",
        "Closest nodes are **not** parent and child (e.g., `root = 4, root.left = 1, root.left.right = 3`, diff between `3` and `4` is `1` even though they are separated across levels) → inorder still visits `3` right before `4`!",
        "BST containing `0` → using `TreeNode prev = null` (instead of `int prev = 0`) handles value `0` cleanly without mistaking it for \"unset\".",
        "Duplicate values in a relaxed BST follow-up → yields `0` and exits early."
      ],
      commonMistake:
        "Comparing only parent-to-child differences (`Math.abs(node.val - node.left.val)`). The minimum difference often occurs between a node and its inorder predecessor deep inside its left subtree (e.g., `4` and `3`)."
    },

    /* ========================= QUESTION 303 ========================= */
    {
      number: 303,
      title: "Range Sum of BST",
      difficulty: "Easy",
      statement:
        "Given the `root` node of a Binary Search Tree and two integers `low` and `high`, return the **sum of values** of all nodes with a value in the **inclusive** range `[low, high]`.",
      example:
        "Input:  root = [10, 5, 15, 3, 7, null, 18], low = 7, high = 15\nOutput: 32\n\nExplanation: Nodes 7, 10, and 15 fall inside [7, 15], so their sum is 7 + 10 + 15 = 32.",
      constraints: [
        "The number of nodes in the tree is in the range `[1, 2 * 10^4]`.",
        "`1 <= Node.val <= 10^5`",
        "`1 <= low <= high <= 10^5`",
        "All `Node.val` are unique."
      ],
      howToThink: [
        "**Ask what each side can possibly contain:** Suppose `curr.val < low`. Can *anything* in `curr.left` be `>= low`? No! Every node left of `curr` is strictly smaller than `curr.val < low`.",
        "**Symmetrically for the right:** If `curr.val > high`, nothing in `curr.right` can be `<= high`, so skip the entire right subtree.",
        "**Combine with the current node:** Only add `curr.val` when `low <= curr.val && curr.val <= high`.",
        "**Check integer overflow:** Max sum is at most `2 * 10^4 * 10^5 = 2 * 10^9`, which just barely fits inside a signed 32-bit `int` (`2,147,483,647`), so `int` is safe under these constraints."
      ],
      bruteForce: {
        approach:
          "Traverse the entire binary tree with DFS without using BST ordering. For every visited node, add `node.val` if `low <= node.val && node.val <= high`, then recurse into both `left` and `right` children.",
        time: "O(n) always",
        space: "O(h) call stack",
        code: `class Solution {
    public int rangeSumBST(TreeNode root, int low, int high) {
        if (root == null) return 0;

        int sum = (root.val >= low && root.val <= high) ? root.val : 0;
        return sum
            + rangeSumBST(root.left, low, high)
            + rangeSumBST(root.right, low, high);
    }
}`
      },
      optimal: {
        approach:
          "Use BST-pruned DFS. If `root.val < low`, discard the left subtree and recurse only right. If `root.val > high`, discard the right subtree and recurse only left. Only when `root.val` is inside `[low, high]` do you add `root.val` and explore both sides.",
        time: "O(n) worst case; skips out-of-range subtrees in practice",
        space: "O(h) call stack",
        code: `class Solution {
    public int rangeSumBST(TreeNode root, int low, int high) {
        if (root == null) return 0;

        if (root.val < low) {
            return rangeSumBST(root.right, low, high);
        }
        if (root.val > high) {
            return rangeSumBST(root.left, low, high);
        }
        return root.val
            + rangeSumBST(root.left, low, high)
            + rangeSumBST(root.right, low, high);
    }
}`
      },
      whyThisPattern: {
        removes:
          "BST range pruning skips entire subtrees that lie strictly below `low` or strictly above `high`, instead of inspecting every single node in the tree.",
        alternatives: [
          "**Full DFS (`O(n)`):** Same worst-case big-O when `[low, high]` covers the whole tree, but fails to demonstrate BST pruning on narrow ranges.",
          "**Iterative BFS/Stack with pruning:** Exact same pruning checks using an explicit `Deque<TreeNode>`, useful if you want to avoid recursion depth on skewed trees."
        ],
        honestNote:
          "The worst-case time complexity is still `O(n)` (for example, when `low = 1` and `high = 10^5`). On a balanced BST with `k` nodes in range, pruning brings visited nodes down to `O(h + k)` — mention that nuance!"
      },
      dryRun: {
        setup: "Trace on `[10, 5, 15, 3, 7, null, 18]` with `low = 7`, `high = 15`.",
        columns: ["Call", "node.val", "Comparison with [7, 15]", "Action"],
        rows: [
          ["1", "10", "inside `[7, 15]`", "Take `10`, recurse left(5) and right(15)"],
          ["2", "5", "`5 < 7`", "Skip left(3)! Recurse right(7)"],
          ["3", "7", "inside `[7, 15]`", "Take `7`, recurse left(null) and right(null) → `7`"],
          ["4", "15", "inside `[7, 15]`", "Take `15`, recurse left(null) and right(18)"],
          ["5", "18", "`18 > 15`", "Skip right(null)! Recurse left(null) → `0`"]
        ],
        result: "Returns `10 + 7 + 15 = 32`. Node `3` was pruned without ever being visited."
      },
      edgeCases: [
        "No nodes fall inside `[low, high]` → returns `0`.",
        "`low == high` (point query) → behaves like BST search and returns `low` if present or `0` otherwise.",
        "Range boundary matches a node exactly (`root.val == low` or `root.val == high`) → inclusive check keeps the node (strict `<` and `>` for pruning!).",
        "All nodes fall inside `[low, high]` → visits every node and returns total tree sum."
      ],
      commonMistake:
        "Using `<=` or `>=` in the pruning conditions (`if (root.val <= low) return rangeSumBST(root.right, ...)`). That accidentally drops `root.val` itself when it equals `low` or `high`."
    },

    /* ========================= QUESTION 304 ========================= */
    {
      number: 304,
      title: "Convert Sorted Array to Binary Search Tree",
      difficulty: "Easy",
      statement:
        "Given an integer array `nums` sorted in **strictly ascending order**, convert it into a **height-balanced** Binary Search Tree. A height-balanced binary tree is one in which the heights of the two subtrees of every node never differ by more than `1`.",
      example:
        "Input:  nums = [-10, -3, 0, 5, 9]\nOutput: [0, -3, 9, -10, null, 5]\n\nExplanation: Picking the middle element 0 as root keeps 2 nodes on the left ([-10, -3]) and 2 nodes on the right ([5, 9]). Another valid balanced output is [0, -10, 5, null, -3, null, 9].",
      constraints: [
        "`1 <= nums.length <= 10^4`",
        "`-10^4 <= nums[i] <= 10^4`",
        "`nums` is sorted in strictly increasing order."
      ],
      howToThink: [
        "**Balance means equal split:** To keep left and right subtree heights within `1` of each other at every node, put roughly **half** the elements on the left and **half** on the right.",
        "**Sorted order makes this instant:** The **middle element** `nums[mid]` automatically has every element before it smaller (left subtree) and every element after it larger (right subtree)!",
        "**Think divide-and-conquer:** Once `nums[mid]` becomes the root, building the left subtree from `[left, mid - 1]` and the right subtree from `[mid + 1, right]` is the exact same smaller problem.",
        "**Pass indices, never slice copies:** Passing `(left, right)` bounds avoids allocating new subarrays at every recursive call."
      ],
      bruteForce: {
        approach:
          "Recursively pick `mid = nums.length / 2` as the root, then physically copy the left and right halves into brand-new arrays with `Arrays.copyOfRange` before recursing. It builds a valid height-balanced BST, but repeatedly copies elements at every recursion level.",
        time: "O(n log n) due to copying arrays across log n levels",
        space: "O(n) peak auxiliary space (O(n log n) total array allocations)",
        code: `import java.util.Arrays;

class Solution {
    public TreeNode sortedArrayToBST(int[] nums) {
        if (nums.length == 0) return null;

        int mid = nums.length / 2;
        TreeNode root = new TreeNode(nums[mid]);
        root.left = sortedArrayToBST(Arrays.copyOfRange(nums, 0, mid));
        root.right = sortedArrayToBST(Arrays.copyOfRange(nums, mid + 1, nums.length));
        return root;
    }
}`
      },
      optimal: {
        approach:
          "Recurse over the original array using inclusive index boundaries `[left, right]`. Base case: if `left > right`, return `null`. Pick `mid = left + (right - left) / 2`, create `TreeNode(nums[mid])`, and recursively build `left` from `[left, mid - 1]` and `right` from `[mid + 1, right]`.",
        time: "O(n) — each element creates exactly one node in O(1)",
        space: "O(log n) recursion stack (O(n) for the output tree itself)",
        code: `class Solution {
    public TreeNode sortedArrayToBST(int[] nums) {
        return build(nums, 0, nums.length - 1);
    }

    private TreeNode build(int[] nums, int left, int right) {
        if (left > right) return null;

        int mid = left + (right - left) / 2;
        TreeNode node = new TreeNode(nums[mid]);
        node.left = build(nums, left, mid - 1);
        node.right = build(nums, mid + 1, right);
        return node;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Passing `(left, right)` indices eliminates the repeated `Arrays.copyOfRange` allocations, cutting construction time from `O(n log n)` down to strictly linear `O(n)`.",
        alternatives: [
          "**Sequential BST insertion (`for x : nums: insert(root, x)`):** Creates a completely skewed right-leaning chain of height `n` — violates the height-balanced requirement!",
          "**Always choosing `mid = left + (right - left + 1) / 2` (upper middle):** Equally valid! It just produces a slightly different (still height-balanced) BST when subarray length is even."
        ],
        honestNote:
          "Notice that `left + (right - left) / 2` is the standard overflow-safe midpoint formula from Binary Search. Also, the result height is `ceil(log2(n + 1))`, so stack space is strictly `O(log n)`."
      },
      dryRun: {
        setup: "Trace `build(nums, 0, 4)` on `nums = [-10, -3, 0, 5, 9]`.",
        columns: ["Call", "[left, right]", "mid", "Node created", "Subcalls"],
        rows: [
          ["1", "`[0, 4]`", "2", "`Node(0)`", "left `[0, 1]`, right `[3, 4]`"],
          ["2", "`[0, 1]`", "0", "`Node(-10)`", "left `[0, -1]` (null), right `[1, 1]`"],
          ["3", "`[1, 1]`", "1", "`Node(-3)`", "left/right null"],
          ["4", "`[3, 4]`", "3", "`Node(5)`", "left `[3, 2]` (null), right `[4, 4]`"],
          ["5", "`[4, 4]`", "4", "`Node(9)`", "left/right null"]
        ],
        result: "Produces `[0, -10, 5, null, -3, null, 9]`, where every node's subtree heights differ by at most `1`."
      },
      edgeCases: [
        "Single element `[7]` → `left = 0, right = 0, mid = 0`, returns leaf `Node(7)`.",
        "Two elements `[1, 2]` → root `1` with right child `2` (height difference `1`, valid balanced BST).",
        "Negative values `[-10, -3, 0]` → index arithmetic never depends on values, works identically.",
        "Empty array (defensive check) → `build(nums, 0, -1)` hits `left > right` immediately and returns `null`."
      ],
      commonMistake:
        "Recursing on `[left, mid]` or `[mid, right]` instead of `[left, mid - 1]` and `[mid + 1, right]` — that reuses `nums[mid]` and causes infinite recursion / `StackOverflowError`."
    },

    /* ========================= QUESTION 305 ========================= */
    {
      number: 305,
      title: "Two Sum IV - Input is a BST",
      difficulty: "Easy",
      statement:
        "Given the `root` of a Binary Search Tree and an integer `k`, return `true` if there exist **two distinct elements** in the BST such that their sum equals `k`, and `false` otherwise.",
      example:
        "Input:  root = [5, 3, 6, 2, 4, null, 7], k = 9\nOutput: true\n\nExplanation: 2 + 7 = 9 (or 3 + 6 = 9, or 4 + 5 = 9).",
      constraints: [
        "The number of nodes in the tree is in the range `[1, 10^4]`.",
        "`-10^4 <= Node.val <= 10^4`",
        "`root` is guaranteed to be a valid BST.",
        "`-10^5 <= k <= 10^5`"
      ],
      howToThink: [
        "**Notice what you already know:** Two Sum on a sorted array takes `O(n)` time and `O(1)` space using **Two Pointers** (`lo` at smallest, `hi` at largest). A BST **is** a sorted structure!",
        "**Ask the space question:** If you dump the BST into an `ArrayList` or `HashSet`, you spend `O(n)` extra memory. Can you run Two Pointers **directly on the BST** using only `O(h)` space?",
        "**Build two lazy stacks:** One stack performs a standard ascending inorder walk (left-spine push), and the second performs a **reverse** inorder walk (right-spine push, largest to smallest).",
        "**Stop before reusing a node:** Compare node references (`while (lo != hi)`), not values — guaranteed that the two pointers never pair the same node with itself."
      ],
      bruteForce: {
        approach:
          "Traverse the BST to collect all values into an `ArrayList<Integer>`, then use two nested loops to check whether any pair `(i, j)` with `i < j` sums to `k`.",
        time: "O(n²)",
        space: "O(n)",
        code: `import java.util.*;

class Solution {
    public boolean findTarget(TreeNode root, int k) {
        List<Integer> vals = new ArrayList<>();
        collect(root, vals);

        for (int i = 0; i < vals.size(); i++) {
            for (int j = i + 1; j < vals.size(); j++) {
                if (vals.get(i) + vals.get(j) == k) {
                    return true;
                }
            }
        }
        return false;
    }

    private void collect(TreeNode node, List<Integer> vals) {
        if (node == null) return;
        collect(node.left, vals);
        vals.add(node.val);
        collect(node.right, vals);
    }
}`
      },
      optimal: {
        approach:
          "Simulate Two Pointers directly on the BST with two explicit stacks: `leftStack` yields nodes in ascending inorder (smallest first), and `rightStack` yields nodes in descending reverse-inorder (largest first). Advance `lo` when `lo.val + hi.val < k`, retreat `hi` when `lo.val + hi.val > k`, and stop when `lo == hi` or a match is found.",
        time: "O(n) — each node is pushed/popped at most once per stack",
        space: "O(h) — only the active root-to-leaf spines live in memory",
        code: `import java.util.*;

class Solution {
    public boolean findTarget(TreeNode root, int k) {
        if (root == null) return false;

        Deque<TreeNode> leftStack = new ArrayDeque<>();
        Deque<TreeNode> rightStack = new ArrayDeque<>();
        pushLeft(root, leftStack);
        pushRight(root, rightStack);

        TreeNode lo = nextAsc(leftStack);
        TreeNode hi = nextDesc(rightStack);

        // Comparing node references ensures we never pair a node with itself
        while (lo != hi) {
            int sum = lo.val + hi.val;
            if (sum == k) return true;
            if (sum < k) {
                lo = nextAsc(leftStack);
            } else {
                hi = nextDesc(rightStack);
            }
        }
        return false;
    }

    private void pushLeft(TreeNode node, Deque<TreeNode> stack) {
        while (node != null) {
            stack.push(node);
            node = node.left;
        }
    }

    private void pushRight(TreeNode node, Deque<TreeNode> stack) {
        while (node != null) {
            stack.push(node);
            node = node.right;
        }
    }

    private TreeNode nextAsc(Deque<TreeNode> stack) {
        TreeNode node = stack.pop();
        pushLeft(node.right, stack);
        return node;
    }

    private TreeNode nextDesc(Deque<TreeNode> stack) {
        TreeNode node = stack.pop();
        pushRight(node.left, stack);
        return node;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Two lazy BST stacks remove both the `O(n²)` pair loop and the `O(n)` array/set storage, giving you genuine `O(n)` time with only `O(h)` space.",
        alternatives: [
          "**DFS + `HashSet` (`O(n)` time, `O(n)` space):** Check if `k - node.val` is in `seen` before inserting `node.val`. Works even on a non-BST binary tree and is super short to write — worth mentioning first!",
          "**Inorder `ArrayList` + Two Pointers (`O(n)` time, `O(n)` space):** Simpler to code than two stacks, uses `O(n)` memory to hold all values."
        ],
        honestNote:
          "Start by mentioning the `HashSet` solution if an interviewer just wants a quick working answer, then offer the **two-stack BST Two Pointers** upgrade to drop space from `O(n)` to `O(h)` (which is `O(log n)` on balanced trees). Note that because `lo` moves right by 1 rank and `hi` moves left by 1 rank, they are mathematically guaranteed to meet at `lo == hi` before either stack runs empty."
      },
      dryRun: {
        setup: "Trace on `[5, 3, 6, 2, 4, null, 7]` with `k = 9` (sorted: `[2, 3, 4, 5, 6, 7]`).",
        columns: ["Step", "lo.val", "hi.val", "lo.val + hi.val", "Action"],
        rows: [
          ["1", "2", "7", "`2 + 7 = 9`", "Equals `k = 9`! Return `true`."]
        ],
        result: "Returns `true` on the very first comparison — `lo` and `hi` never even had to advance!"
      },
      edgeCases: [
        "Single node `[5]` with `k = 10` → `lo == hi == Node(5)`, loop never runs, returns `false` (never pairs `5` with itself!).",
        "Target is `2 * root.val` (e.g., `k = 10` in `[5, 3, 7]`) → `lo` and `hi` only match if two distinct nodes sum to `10` (here `3 + 7 = 10` → `true`).",
        "Negative target and negative values (e.g., `[-4, -6, -1]`, `k = -7`) → works identically because ordering handles negatives naturally.",
        "No valid pair exists (e.g., `k = 28`) → `lo` and `hi` walk inward until `lo == hi` and loop returns `false`."
      ],
      commonMistake:
        "Checking `while (lo.val < hi.val)` instead of `while (lo != hi)` — if a BST follow-up allows duplicate values, `lo.val == hi.val` could still be two distinct nodes that sum to `k`. Comparing references `lo != hi` is always exact."
    },

    /* ========================= QUESTION 306 ========================= */
    {
      number: 306,
      title: "Validate Binary Search Tree",
      difficulty: "Medium",
      statement:
        "Given the `root` of a binary tree, determine if it is a **valid Binary Search Tree (BST)**. A valid BST is defined as follows:\n- The left subtree of a node contains only nodes with keys **strictly less** than the node's key.\n- The right subtree of a node contains only nodes with keys **strictly greater** than the node's key.\n- Both the left and right subtrees must also be binary search trees.",
      example:
        "Input:  root = [5, 1, 4, null, null, 3, 6]\nOutput: false\n\nExplanation: The root's value is 5, but its right child's value is 4 (not strictly greater than 5). Even if 4 were 7, node 3 inside 5's right subtree would still violate node 5's lower bound.",
      constraints: [
        "The number of nodes in the tree is in the range `[1, 10^4]`.",
        "`-2^31 <= Node.val <= 2^31 - 1` (the full Java `int` range!)"
      ],
      howToThink: [
        "**Avoid the classic trap:** Checking only `node.left.val < node.val < node.right.val` is **wrong**! A node like `3` deep inside `5`'s right subtree might look fine next to its parent `7`, yet still violate ancestor `5`.",
        "**Carry the allowed window downward:** Every node must sit strictly inside an open interval `(min, max)` inherited from all its ancestors.",
        "**Update the right bound going left, left bound going right:** Moving to `node.left` tightens the ceiling to `(min, node.val)`. Moving to `node.right` tightens the floor to `(node.val, max)`.",
        "**Catch the `int` overflow trap:** Constraints explicitly allow `Integer.MIN_VALUE` and `Integer.MAX_VALUE`! Initialize bounds with **`Long.MIN_VALUE` and `Long.MAX_VALUE`** (or `Integer` objects that can be `null`)."
      ],
      bruteForce: {
        approach:
          "At every node, explicitly scan every node in its left subtree to confirm all are `< node.val`, and every node in its right subtree to confirm all are `> node.val`. Then recursively validate the left and right children.",
        time: "O(n²) worst case (skewed tree)",
        space: "O(h) call stack",
        code: `class Solution {
    public boolean isValidBST(TreeNode root) {
        if (root == null) return true;
        if (!allLess(root.left, root.val) || !allGreater(root.right, root.val)) {
            return false;
        }
        return isValidBST(root.left) && isValidBST(root.right);
    }

    private boolean allLess(TreeNode node, int bound) {
        if (node == null) return true;
        return node.val < bound
            && allLess(node.left, bound)
            && allLess(node.right, bound);
    }

    private boolean allGreater(TreeNode node, int bound) {
        if (node == null) return true;
        return node.val > bound
            && allGreater(node.left, bound)
            && allGreater(node.right, bound);
    }
}`
      },
      optimal: {
        approach:
          "Run a single top-down DFS passing strict open bounds `(long min, long max)`. Start at `(Long.MIN_VALUE, Long.MAX_VALUE)`. If `node.val <= min || node.val >= max`, return `false`. Otherwise recursively verify `node.left` within `(min, node.val)` and `node.right` within `(node.val, max)`.",
        time: "O(n) — visits each node once",
        space: "O(h) call stack",
        code: `class Solution {
    public boolean isValidBST(TreeNode root) {
        return validate(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }

    private boolean validate(TreeNode node, long min, long max) {
        if (node == null) return true;

        if (node.val <= min || node.val >= max) {
            return false;
        }
        return validate(node.left, min, node.val)
            && validate(node.right, node.val, max);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Carrying the inherited `(min, max)` interval downward collapses repeated subtree re-scans from `O(n²)` into one clean `O(n)` pass.",
        alternatives: [
          "**Inorder traversal checking `prev.val < node.val` (`O(n)` time, `O(h)` space):** Equally optimal! A tree is a valid BST with strict inequalities if and only if its inorder sequence is strictly increasing.",
          "**Local parent-child check:** **Incorrect** — fails on `[5, 4, 6, null, null, 3, 7]` because `3 < 6` looks valid locally even though `3 < 5` breaks the root."
        ],
        honestNote:
          "Using `long` bounds is the safest, cleanest interview choice because it never hits `Integer.MIN_VALUE`/`Integer.MAX_VALUE` edge cases. If an interviewer asks \"what if values were `long` too?\", pass nullable `Integer min, Integer max` (or `Long min, Long max`) and check `min != null && node.val <= min`."
      },
      dryRun: {
        setup: "Trace on the classic trap tree `[5, 4, 6, null, null, 3, 7]`.",
        columns: ["Call", "node.val", "(min, max)", "Check", "Result"],
        rows: [
          ["1", "5", "`(-INF, +INF)`", "`5` strictly inside", "Check left(4) & right(6)"],
          ["2", "4", "`(-INF, 5)`", "`4` strictly inside", "`true` (both children null)"],
          ["3", "6", "`(5, +INF)`", "`6` strictly inside", "Check left(3) & right(7)"],
          ["4", "3", "`(5, 6)`", "`3 <= 5` → FAIL!", "`false` (bubbles up!)"]
        ],
        result: "Returns `false` immediately when `3` violates ancestor `5`'s lower bound."
      },
      edgeCases: [
        "Single node `[Integer.MIN_VALUE]` or `[Integer.MAX_VALUE]` → valid! `Long.MIN_VALUE < Integer.MIN_VALUE < Long.MAX_VALUE` evaluates to `true`.",
        "Duplicate values like `[2, 2, 2]` or `[1, 1]` → strict `<=` / `>=` correctly returns `false`.",
        "Deep violation `[10, 5, 15, null, null, 6, 20]` → node `6` is caught by `min = 10`.",
        "Empty tree (`root == null`) → vacuously valid, returns `true`."
      ],
      commonMistake:
        "Initializing `min = Integer.MIN_VALUE` and `max = Integer.MAX_VALUE`. On the test case `[2147483647]`, `node.val >= max` wrongly evaluates `2147483647 >= 2147483647` and returns `false`!"
    }
,

    /* ========================= QUESTION 307 ========================= */
    {
      number: 307,
      title: "Kth Smallest Element in a BST",
      difficulty: "Medium",
      statement:
        "Given the `root` of a Binary Search Tree (BST) and an integer `k` (**1-indexed**), return the **`k`-th smallest** value among all the values of the nodes in the tree.",
      example:
        "Input:  root = [5, 3, 6, 2, 4, null, null, 1], k = 3\nOutput: 3\n\nExplanation: The inorder traversal visits [1, 2, 3, 4, 5, 6]. The 3rd smallest element is 3.",
      constraints: [
        "The number of nodes in the tree is `n`.",
        "`1 <= k <= n <= 10^4`",
        "`0 <= Node.val <= 10^4`"
      ],
      howToThink: [
        "**Inorder = sorted order:** Visiting `Left → Root → Right` yields values from smallest (`1`st) to largest (`n`-th).",
        "**Stop early!** If `k = 3` in a tree of `10,000` nodes, you should never traverse the remaining `9,997` nodes after finding the `3`rd smallest.",
        "**Make early stopping effortless with a stack:** An explicit `Deque<TreeNode>` lets you simulate inorder traversal step by step inside a simple `while` loop and `return curr.val` the instant `--k == 0`.",
        "**Watch the 1-indexing:** Decrement `k` as you **pop** (visit) each node, not when you push it onto the stack."
      ],
      bruteForce: {
        approach:
          "Ignore the BST ordering completely: collect all node values with DFS into an `ArrayList<Integer>`, sort the list using `Collections.sort`, and return `vals.get(k - 1)`.",
        time: "O(n log n)",
        space: "O(n)",
        code: `import java.util.*;

class Solution {
    public int kthSmallest(TreeNode root, int k) {
        List<Integer> vals = new ArrayList<>();
        collect(root, vals);
        Collections.sort(vals);
        return vals.get(k - 1);
    }

    private void collect(TreeNode node, List<Integer> vals) {
        if (node == null) return;
        vals.add(node.val);
        collect(node.left, vals);
        collect(node.right, vals);
    }
}`
      },
      optimal: {
        approach:
          "Run an iterative inorder traversal using a `Deque<TreeNode>` stack. Repeatedly walk down left children pushing them onto the stack, pop the next smallest node, decrement `k`, return `curr.val` immediately when `k == 0`, and otherwise pivot to `curr.right`.",
        time: "O(h + k) — walks down height h, then visits exactly k nodes",
        space: "O(h) stack space",
        code: `import java.util.*;

class Solution {
    public int kthSmallest(TreeNode root, int k) {
        Deque<TreeNode> stack = new ArrayDeque<>();
        TreeNode curr = root;

        while (curr != null || !stack.isEmpty()) {
            while (curr != null) {
                stack.push(curr);
                curr = curr.left;
            }
            curr = stack.pop();
            if (--k == 0) {
                return curr.val;
            }
            curr = curr.right;
        }
        return -1; // unreachable given 1 <= k <= n
    }
}`
      },
      whyThisPattern: {
        removes:
          "Iterative inorder removes both the `O(n log n)` sort and the wasted traversal/storage of the remaining `n - k` nodes after the target is found.",
        alternatives: [
          "**Inorder into `ArrayList` (`O(n)` time, `O(n)` space):** Skips sorting, still wastes time and memory visiting every node even when `k = 1`.",
          "**Recursive inorder with counter (`O(h + k)` time, `O(h)` space):** Equally fast if you short-circuit when `count == k`, though iterative control makes early exit cleaner and avoids deep recursion on skewed trees."
        ],
        honestNote:
          "**Classic follow-up:** \"What if the BST is modified often (inserts/deletes) and you query `kthSmallest` frequently?\" Answer: augment each node with a `leftSubtreeSize` (or `subtreeSize`) field maintained on every insert/delete — then each `kthSmallest` query drops to **`O(h)`** time without scanning `k` nodes!"
      },
      dryRun: {
        setup: "Trace on `[5, 3, 6, 2, 4, null, null, 1]` with `k = 3`.",
        columns: ["Step", "Stack top-to-bottom after left push", "Popped node", "k after --k", "Next curr"],
        rows: [
          ["1", "`[1, 2, 3, 5]`", "`1`", "2", "`1.right` (null)"],
          ["2", "`[2, 3, 5]`", "`2`", "1", "`2.right` (null)"],
          ["3", "`[3, 5]`", "`3`", "0 → FOUND!", "Return `3`"]
        ],
        result: "Returns `3` without ever touching nodes `4`, `5`'s visit, or `6`."
      },
      edgeCases: [
        "`k = 1` (minimum element) → walks straight down the leftmost path and immediately returns the first popped node.",
        "`k = n` (maximum element) → visits all `n` nodes in ascending order and returns the last node.",
        "Single-node tree `[42]` with `k = 1` → pushes `42`, pops `42`, `--k == 0`, returns `42`.",
        "Popped node has a right child (e.g., `k = 4` in the example above) → `curr = curr.right` pushes `4` and visits it right after `3` before returning to `5`."
      ],
      commonMistake:
        "Setting `curr = curr.left` again after popping a node without guarding it, or decrementing `k` when pushing onto the stack instead of when popping (the pushed node is not yet in sorted visitation order!)."
    },

    /* ========================= QUESTION 308 ========================= */
    {
      number: 308,
      title: "Lowest Common Ancestor of a Binary Search Tree",
      difficulty: "Medium",
      statement:
        "Given a Binary Search Tree (BST) `root`, find the **Lowest Common Ancestor (LCA)** node of two given nodes `p` and `q` in the BST. The LCA is the lowest (deepest) node in `T` that has both `p` and `q` as descendants (where we allow a node to be a descendant of itself).",
      example:
        "Input:  root = [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], p = 2, q = 8\nOutput: 6\n\nExplanation: At root 6, node 2 is on the left and node 8 is on the right, so 6 is the first node where their paths split.",
      constraints: [
        "The number of nodes in the tree is in the range `[2, 10^5]`.",
        "`-10^9 <= Node.val <= 10^9`",
        "All `Node.val` are unique.",
        "`p != q` and both `p` and `q` are guaranteed to exist in the BST."
      ],
      howToThink: [
        "**Look for the split point:** Start walking down from `root`. As long as **both** `p` and `q` are strictly smaller than `curr`, their paths both go left — so move `curr = curr.left`.",
        "**Symmetrically going right:** As long as **both** `p` and `q` are strictly larger than `curr`, move `curr = curr.right`.",
        "**The moment you stop is the answer!** Either `p` and `q` lie on **opposite sides** of `curr` (split point!), or `curr` **equals** `p` or `q` (meaning that node is an ancestor of the other).",
        "**Notice you don't even need recursion:** It's a single straight root-to-split walk — `O(h)` time and **`O(1)` extra space**!"
      ],
      bruteForce: {
        approach:
          "Ignore the BST property and use the general binary-tree LCA algorithm: recursively search both left and right subtrees for `p` and `q`. If both sides return non-null, the current node is the LCA; otherwise bubble up whichever side is non-null.",
        time: "O(n) — visits up to every node",
        space: "O(h) call stack",
        code: `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) {
            return root;
        }
        TreeNode left = lowestCommonAncestor(root.left, p, q);
        TreeNode right = lowestCommonAncestor(root.right, p, q);
        if (left != null && right != null) {
            return root;
        }
        return (left != null) ? left : right;
    }
}`
      },
      optimal: {
        approach:
          "Walk downward iteratively from `root`. If both `p.val < curr.val` and `q.val < curr.val`, step left. If both `p.val > curr.val` and `q.val > curr.val`, step right. Otherwise `curr` splits `p` and `q` (or equals one of them), so return `curr` immediately.",
        time: "O(h) — O(log n) balanced, O(n) skewed",
        space: "O(1)",
        code: `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        TreeNode curr = root;
        while (curr != null) {
            if (p.val < curr.val && q.val < curr.val) {
                curr = curr.left;
            } else if (p.val > curr.val && q.val > curr.val) {
                curr = curr.right;
            } else {
                return curr;
            }
        }
        return null;
    }
}`
      },
      whyThisPattern: {
        removes:
          "BST ordering eliminates searching both subtrees and removes the recursion call stack altogether, dropping time from `O(n)` to `O(h)` and space from `O(h)` to `O(1)`.",
        alternatives: [
          "**General binary-tree LCA (`O(n)` time, `O(h)` space):** Needed when the tree is NOT a BST, but wastes an entire linear scan when ordering is guaranteed.",
          "**Recursive BST LCA (`O(h)` time, `O(h)` space):** Equally short and clear, just uses stack memory unnecessarily."
        ],
        honestNote:
          "Note that we don't even have to normalize `p` and `q` so `p.val < q.val`! Checking both `p.val < curr.val && q.val < curr.val` and `p.val > curr.val && q.val > curr.val` handles either order cleanly in one loop."
      },
      dryRun: {
        setup: "Trace on `[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5]` with `p = 3`, `q = 5`.",
        columns: ["Step", "curr.val", "Compare p(3), q(5) vs curr.val", "Action"],
        rows: [
          ["1", "6", "`3 < 6 && 5 < 6`", "Both left → `curr = Node(2)`"],
          ["2", "2", "`3 > 2 && 5 > 2`", "Both right → `curr = Node(4)`"],
          ["3", "4", "`3 < 4` and `5 > 4` (split!)", "`else` branch → return `Node(4)`"]
        ],
        result: "Returns `Node(4)` in 3 steps without touching the right half of the tree."
      },
      edgeCases: [
        "One node is an ancestor of the other (e.g., `p = 2, q = 4` in the example) → at `curr = 2`, neither `&&` condition is true, so `else` immediately returns `Node(2)`.",
        "`p` and `q` lie on opposite sides of the root → returns `root` on the very first iteration.",
        "`p.val > q.val` (passed in reverse order) → symmetric `&&` checks work identically.",
        "If an interviewer removes the guarantee that `p` and `q` exist in the tree → confirm existence with a quick BST search before returning the split node."
      ],
      commonMistake:
        "Assuming `p.val < q.val` and writing `if (curr.val > p.val && curr.val < q.val) return curr;` — that fails completely when the caller passes `p = 8, q = 2`!"
    },

    /* ========================= QUESTION 309 ========================= */
    {
      number: 309,
      title: "Insert into a Binary Search Tree",
      difficulty: "Medium",
      statement:
        "You are given the `root` node of a Binary Search Tree (BST) and a value `val` to insert into the tree. Return the `root` node of the BST after the insertion. It is guaranteed that the new value does **not** exist in the original BST. You may return **any valid BST** containing the original values plus `val`.",
      example:
        "Input:  root = [4, 2, 7, 1, 3], val = 5\nOutput: [4, 2, 7, 1, 3, 5]\n\nExplanation: 5 > 4 (go right to 7), 5 < 7 (go left — empty slot!). Attach Node(5) as 7.left.",
      constraints: [
        "The number of nodes in the tree is in the range `[0, 10^4]`.",
        "`-10^8 <= Node.val <= 10^8`",
        "All `Node.val` are unique.",
        "`-10^8 <= val <= 10^8`",
        "`val` is guaranteed not to exist in the original BST."
      ],
      howToThink: [
        "**Every new value belongs at an empty leaf slot:** Just follow the exact search path for `val`! The very first `null` pointer you would step onto is where `new TreeNode(val)` goes — no existing nodes ever need to move.",
        "**Handle the empty tree first:** Constraints allow `0` nodes (`root == null`). Returning `new TreeNode(val)` handles it immediately.",
        "**Peek before stepping:** With an iterative loop, check `curr.left == null` (or `curr.right == null`) **before** moving `curr` there — that way you don't even need a trailing `parent` pointer!",
        "**Return the original `root`:** Only the empty-tree case creates a new root; every other case attaches a leaf and returns `root` unchanged."
      ],
      bruteForce: {
        approach:
          "Flatten the existing BST into a sorted `ArrayList<Integer>` via inorder traversal, insert `val` at its sorted position, and rebuild a brand-new balanced BST from scratch using divide-and-conquer.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.*;

class Solution {
    public TreeNode insertIntoBST(TreeNode root, int val) {
        List<Integer> vals = new ArrayList<>();
        inorder(root, vals);

        int idx = 0;
        while (idx < vals.size() && vals.get(idx) < val) {
            idx++;
        }
        vals.add(idx, val);

        return build(vals, 0, vals.size() - 1);
    }

    private void inorder(TreeNode node, List<Integer> vals) {
        if (node == null) return;
        inorder(node.left, vals);
        vals.add(node.val);
        inorder(node.right, vals);
    }

    private TreeNode build(List<Integer> vals, int l, int r) {
        if (l > r) return null;
        int mid = l + (r - l) / 2;
        TreeNode node = new TreeNode(vals.get(mid));
        node.left = build(vals, l, mid - 1);
        node.right = build(vals, mid + 1, r);
        return node;
    }
}`
      },
      optimal: {
        approach:
          "If `root == null`, return `new TreeNode(val)`. Otherwise walk downward with `curr`. If `val < curr.val`, attach `new TreeNode(val)` to `curr.left` if it's `null` (and return `root`), else move `curr = curr.left`. Mirror symmetrically when `val > curr.val`.",
        time: "O(h) — O(log n) balanced, O(n) skewed",
        space: "O(1)",
        code: `class Solution {
    public TreeNode insertIntoBST(TreeNode root, int val) {
        if (root == null) {
            return new TreeNode(val);
        }

        TreeNode curr = root;
        while (true) {
            if (val < curr.val) {
                if (curr.left == null) {
                    curr.left = new TreeNode(val);
                    return root;
                }
                curr = curr.left;
            } else {
                if (curr.right == null) {
                    curr.right = new TreeNode(val);
                    return root;
                }
                curr = curr.right;
            }
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Direct leaf insertion avoids traversing, copying, and reallocating all `n` existing nodes — it touches only a single root-to-leaf path in `O(1)` extra space.",
        alternatives: [
          "**Recursive insert (`O(h)` time, `O(h)` space):** Super clean 5-line function (`if (root == null) return new TreeNode(val); if (val < root.val) root.left = insert(...); ...`), just uses call-stack space.",
          "**Rebuild balanced BST (`O(n)`):** Actually keeps the tree balanced, which is nice conceptually, but way slower than `O(h)` for a single insertion."
        ],
        honestNote:
          "Notice that the problem does NOT ask to rebalance the BST (that would require AVL/Red-Black rotations). In interviews, mention that repeated sorted insertions can skew a plain BST to `O(n)` height, while self-balancing trees keep `h = O(log n)`."
      },
      dryRun: {
        setup: "Trace on `[4, 2, 7, 1, 3]` with `val = 5`.",
        columns: ["Step", "curr.val", "Compare val(5) vs curr.val", "Action"],
        rows: [
          ["1", "4", "`5 > 4`", "`curr.right` is `7` (not null) → `curr = Node(7)`"],
          ["2", "7", "`5 < 7`", "`curr.left` is `null` → attach `Node(5)`, return `root(4)`"]
        ],
        result: "Returns `root(4)` with new leaf `5` attached at `7.left`."
      },
      edgeCases: [
        "Empty tree (`root == null`) → immediately returns `new TreeNode(val)`.",
        "New smallest value (e.g., `val = -100`) → descends all the way left and attaches at the leftmost leaf's `left` pointer.",
        "New largest value (e.g., `val = 100`) → descends all the way right and attaches at the rightmost leaf's `right` pointer.",
        "Single-node tree `[5]` with `val = 3` → attaches `Node(3)` to `5.left` and returns `root(5)`."
      ],
      commonMistake:
        "Returning `curr` instead of `root` after attaching the new node — that throws away the entire upper tree and only returns the parent of the newly inserted leaf!"
    },

    /* ========================= QUESTION 310 ========================= */
    {
      number: 310,
      title: "Delete Node in a BST",
      difficulty: "Medium",
      statement:
        "Given the `root` node reference of a BST and a `key`, delete the node with the given `key` in the BST. Return the **root node reference (possibly updated)** of the BST. The deletion can be split into two stages: (1) search for the node to remove, and (2) if found, delete it while preserving the BST property.",
      example:
        "Input:  root = [5, 3, 6, 2, 4, null, 7], key = 3\nOutput: [5, 4, 6, 2, null, null, 7]\n\nExplanation: Node 3 has two children (2 and 4). We replace its value with its inorder successor (4, the minimum of its right subtree) and delete 4 from the right subtree.",
      constraints: [
        "The number of nodes in the tree is in the range `[0, 10^4]`.",
        "`-10^5 <= Node.val <= 10^5`",
        "Each node has a unique value.",
        "`root` is a valid binary search tree.",
        "`-10^5 <= key <= 10^5`"
      ],
      howToThink: [
        "**First navigate using BST ordering:** If `key < root.val`, reassign `root.left = deleteNode(root.left, key)`. If `key > root.val`, reassign `root.right = deleteNode(root.right, key)`. Returning the updated child handles rewiring cleanly!",
        "**Now `root.val == key` — split into 3 clean cases:**",
        "1. **0 children (leaf) or 1 child:** If `root.left == null`, return `root.right` (works for both leaf returning `null` and right-child-only!). If `root.right == null`, return `root.left`.",
        "2. **2 children:** You can't just drop `root` without leaving two orphaned subtrees. Replace `root.val` with its **inorder successor** — the **minimum node in `root.right`** (walk left until `left == null`) — then recursively delete that successor from `root.right`! That successor has **at most 1 child** (no left child), so the second deletion terminates immediately in Case 1."
      ],
      bruteForce: {
        approach:
          "Collect all node values via inorder traversal while skipping `key`, then rebuild a brand-new balanced BST from the remaining sorted list.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.*;

class Solution {
    public TreeNode deleteNode(TreeNode root, int key) {
        List<Integer> vals = new ArrayList<>();
        inorderSkip(root, key, vals);
        return build(vals, 0, vals.size() - 1);
    }

    private void inorderSkip(TreeNode node, int key, List<Integer> vals) {
        if (node == null) return;
        inorderSkip(node.left, key, vals);
        if (node.val != key) {
            vals.add(node.val);
        }
        inorderSkip(node.right, key, vals);
    }

    private TreeNode build(List<Integer> vals, int l, int r) {
        if (l > r) return null;
        int mid = l + (r - l) / 2;
        TreeNode node = new TreeNode(vals.get(mid));
        node.left = build(vals, l, mid - 1);
        node.right = build(vals, mid + 1, r);
        return node;
    }
}`
      },
      optimal: {
        approach:
          "Recursively descend left or right until `root.val == key`, reassigning the returned child pointer along the way. At the target node: if either child is `null`, return the other child (handles 0 or 1 child). If both children exist, locate the leftmost node `succ` in `root.right`, copy `root.val = succ.val`, and set `root.right = deleteNode(root.right, succ.val)`.",
        time: "O(h) — single path down to key plus at most one continuation to successor",
        space: "O(h) recursion stack",
        code: `class Solution {
    public TreeNode deleteNode(TreeNode root, int key) {
        if (root == null) return null;

        if (key < root.val) {
            root.left = deleteNode(root.left, key);
        } else if (key > root.val) {
            root.right = deleteNode(root.right, key);
        } else {
            // Case 1 & 2: 0 or 1 child
            if (root.left == null) return root.right;
            if (root.right == null) return root.left;

            // Case 3: 2 children -> replace with inorder successor
            TreeNode succ = findMin(root.right);
            root.val = succ.val;
            root.right = deleteNode(root.right, succ.val);
        }
        return root;
    }

    private TreeNode findMin(TreeNode node) {
        while (node.left != null) {
            node = node.left;
        }
        return node;
    }
}`
      },
      whyThisPattern: {
        removes:
          "In-place pointer rewiring + inorder-successor replacement avoids copying and rebuilding all `n` nodes, updating only a single `O(h)` root-to-successor path.",
        alternatives: [
          "**Inorder predecessor (max of `root.left`):** Perfectly symmetric and equally valid — produces another valid BST.",
          "**Relinking instead of copying `val`:** If nodes carry large payloads or external code holds references to `succ`, you can rewire `succ.left = root.left` and keep the original `succ` node object (slightly more pointer logic)."
        ],
        honestNote:
          "For interviews, the recursive pattern above is universally preferred over an iterative version because pointer rewiring across parent/child/root cases is far less bug-prone recursively. Always say the 3 cases (0, 1, 2 children) out loud before coding!"
      },
      dryRun: {
        setup: "Trace deleting `key = 3` from `[5, 3, 6, 2, 4, null, 7]`.",
        columns: ["Call", "root.val", "key", "Branch / Action"],
        rows: [
          ["1", "5", "3", "`3 < 5` → `5.left = deleteNode(3, 3)`"],
          ["2", "3", "3", "Found with 2 children `(2, 4)`! `succ = findMin(4) = 4`. Set `node.val = 4`."],
          ["3", "4 (old right)", "4", "Call `deleteNode(4, 4)` → `left == null`, returns `4.right` (`null`)"],
          ["4", "4 (replaced)", "—", "Sets `node.right = null`, returns `Node(4)` to `5.left`"]
        ],
        result: "Returns `[5, 4, 6, 2, null, null, 7]` — valid BST with `3` removed."
      },
      edgeCases: [
        "Empty tree (`root == null`) → returns `null`.",
        "`key` not present in the tree → recurses down to `null`, leaves every pointer unchanged, returns `root`.",
        "Deleting the `root` itself (single node `[5], key = 5`) → `root.left == null` returns `root.right` (`null`).",
        "Deleting a node with 2 children whose right child has a deep left chain → `findMin(root.right)` finds the exact smallest node in `root.right`, which is guaranteed to have `succ.left == null` (though it may still have a `succ.right` subtree, properly spliced in by `return root.right`!)."
      ],
      commonMistake:
        "Calling `deleteNode(root.right, succ.val)` without assigning its return value back to `root.right` — that leaves the duplicate successor node dangling in the tree!"
    },

    /* ========================= QUESTION 311 ========================= */
    {
      number: 311,
      title: "Binary Search Tree Iterator",
      difficulty: "Medium",
      statement:
        "Implement the `BSTIterator` class representing an iterator over the **inorder traversal** of a Binary Search Tree (BST):\n- `BSTIterator(TreeNode root)`: Initializes the iterator. The pointer starts before the smallest element in the BST.\n- `boolean hasNext()`: Returns `true` if there exists a next smallest number in the traversal.\n- `int next()`: Moves the pointer forward and returns the next smallest number.\n\n**Follow-up goal:** Implement `next()` and `hasNext()` in average **`O(1)` time** and **`O(h)` memory**.",
      example:
        "Input:  [\"BSTIterator\", \"next\", \"next\", \"hasNext\", \"next\", \"hasNext\", \"next\", \"hasNext\", \"next\", \"hasNext\"]\n        [[[7, 3, 15, null, null, 9, 20]], [], [], [], [], [], [], [], [], []]\nOutput: [null, 3, 7, true, 9, true, 15, true, 20, false]",
      constraints: [
        "The number of nodes in the tree is in the range `[1, 10^5]`.",
        "`0 <= Node.val <= 10^6`",
        "At most `10^5` calls will be made to `hasNext()` and `next()`.",
        "`next()` will always be called when a next element exists."
      ],
      howToThink: [
        "**Why flattening fails the follow-up:** Dumping all `n` values into an `ArrayList` makes `next()` `O(1)`, but uses **`O(n)` memory** and `O(n)` startup work even if the caller only asks for the first `2` elements!",
        "**Pause and resume the call stack manually:** Think about what recursive inorder holds on the call stack at any moment — only the **unvisited ancestors along the current left spine** (at most `h` nodes!).",
        "**Split the loop into 3 clean methods:**\n  - Constructor: `pushLeft(root)` pushes the entire left spine starting at `root`.\n  - `next()`: pop `top` (always the smallest remaining node!), call `pushLeft(top.right)`, return `top.val`.\n  - `hasNext()`: simply return `!stack.isEmpty()`.",
        "**Why `next()` is `O(1)` amortized:** Across `n` calls to `next()`, each node in the BST is pushed **once** and popped **once** — `2n` stack operations total divided by `n` calls = **`O(1)` average** per call!"
      ],
      bruteForce: {
        approach:
          "Run a full inorder DFS inside the constructor to flatten every BST value into an `ArrayList<Integer>`. Then `hasNext()` checks `idx < vals.size()` and `next()` returns `vals.get(idx++)`.",
        time: "O(n) constructor; O(1) worst-case next() and hasNext()",
        space: "O(n)",
        code: `import java.util.*;

class BSTIterator {
    private final List<Integer> vals = new ArrayList<>();
    private int idx = 0;

    public BSTIterator(TreeNode root) {
        inorder(root);
    }

    private void inorder(TreeNode node) {
        if (node == null) return;
        inorder(node.left);
        vals.add(node.val);
        inorder(node.right);
    }

    public int next() {
        return vals.get(idx++);
    }

    public boolean hasNext() {
        return idx < vals.size();
    }
}`
      },
      optimal: {
        approach:
          "Maintain an explicit `Deque<TreeNode>` storing only the current root-to-leftmost-unvisited path. The helper `pushLeft(node)` pushes `node` and all its left descendants. On `next()`, pop the top node, call `pushLeft(node.right)` to queue the next subtree's minimum, and return `node.val`.",
        time: "O(1) amortized next(); O(1) hasNext(); O(h) constructor",
        space: "O(h) — at most height h nodes on the stack",
        code: `import java.util.*;

class BSTIterator {
    private final Deque<TreeNode> stack = new ArrayDeque<>();

    public BSTIterator(TreeNode root) {
        pushLeft(root);
    }

    public int next() {
        TreeNode node = stack.pop();
        pushLeft(node.right);
        return node.val;
    }

    public boolean hasNext() {
        return !stack.isEmpty();
    }

    private void pushLeft(TreeNode node) {
        while (node != null) {
            stack.push(node);
            node = node.left;
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Replacing the precomputed `ArrayList` with a lazy left-spine stack drops space from `O(n)` to `O(h)` and startup cost from `O(n)` to `O(h)`, while keeping `next()` `O(1)` amortized.",
        alternatives: [
          "**Flattened `ArrayList` (`O(n)` space):** Only beats the stack if worst-case (non-amortized) `O(1)` per `next()` call is strictly required and `O(n)` memory is acceptable.",
          "**Reused in Q305:** Pairing one ascending `BSTIterator` with one descending reverse-`BSTIterator` solves *Two Sum IV* in `O(n)` time and `O(h)` space."
        ],
        honestNote:
          "Be ready to prove **amortized `O(1)`** out loud: \"A single `next()` call can take up to `O(h)` when `pushLeft(node.right)` descends a deep left spine, but every node is pushed onto the stack exactly once and popped exactly once across the whole iteration, so `n` calls do `O(n)` total work → `O(1)` amortized.\""
      },
      dryRun: {
        setup: "Trace on `[7, 3, 15, null, null, 9, 20]`.",
        columns: ["Call", "Popped", "pushLeft(popped.right)", "Stack (top→bottom) after", "Returned"],
        rows: [
          ["init", "—", "`pushLeft(7)` → `7, 3`", "`[3, 7]`", "—"],
          ["`next()`", "`3`", "`pushLeft(null)`", "`[7]`", "`3`"],
          ["`next()`", "`7`", "`pushLeft(15)` → `15, 9`", "`[9, 15]`", "`7`"],
          ["`hasNext()`", "—", "—", "`[9, 15]`", "`true`"],
          ["`next()`", "`9`", "`pushLeft(null)`", "`[15]`", "`9`"],
          ["`next()`", "`15`", "`pushLeft(20)` → `20`", "`[20]`", "`15`"],
          ["`next()`", "`20`", "`pushLeft(null)`", "`[]`", "`20`"],
          ["`hasNext()`", "—", "—", "`[]`", "`false`"]
        ],
        result: "Yields `3, 7, 9, 15, 20` using stack size at most `2` (tree height)."
      },
      edgeCases: [
        "Single-node tree `[10]` → stack holds `[10]`, `hasNext()` is `true`, `next()` returns `10`, then `hasNext()` is `false`.",
        "Right-skewed chain `1 → 2 → 3 → 4` → stack never holds more than `1` node at a time!",
        "Left-skewed chain `4 → 3 → 2 → 1` → constructor pushes all `4` nodes (`O(h) = O(n)`), then every `next()` is `O(1)`.",
        "Empty tree (defensive) → `pushLeft(null)` leaves stack empty, `hasNext()` returns `false`."
      ],
      commonMistake:
        "Calling `pushLeft(node.right)` **before** popping `node` or forgetting `pushLeft(node.right)` altogether — forgetting it skips every right subtree in the BST!"
    },

    /* ========================= QUESTION 312 ========================= */
    {
      number: 312,
      title: "Maximum Sum BST in Binary Tree",
      difficulty: "Hard",
      statement:
        "Given a binary tree `root` (NOT necessarily a BST), return the **maximum sum of all keys of any subtree** which is also a **Binary Search Tree (BST)**. Note that an **empty subtree** is a valid BST with sum `0` — so if every valid BST subtree has a negative sum, return `0`.",
      example:
        "Input:  root = [1, 4, 3, 2, 4, 2, 5, null, null, null, null, null, null, 4, 6]\nOutput: 20\n\nExplanation: The right subtree rooted at 3 (with children 2, and 5 having children 4, 6) is a valid BST with sum 3 + 2 + 5 + 4 + 6 = 20. The root 1 is not a valid BST.",
      constraints: [
        "The number of nodes in the tree is in the range `[1, 4 * 10^4]`.",
        "`-4 * 10^4 <= Node.val <= 4 * 10^4`"
      ],
      howToThink: [
        "**Notice the subtle rule first:** An **empty subtree** counts as a valid BST with sum `0`. So initialize `maxSum = 0` — if all values are negative (e.g., `[-4, -2, -5]`), the answer is `0`, NOT `-2`!",
        "**Spot the `O(n²)` waste in brute force:** Checking `isValidBST(node)` and computing `sum(node)` top-down at every single node repeats work over the exact same subtrees over and over.",
        "**Flip it bottom-up (Post-order DFS):** To decide whether `node` forms a valid BST AND know its sum in `O(1)` time, ask `left` and `right` each to return just **4 facts**: `(isBst, min, max, sum)`!",
        "**Check the exact BST merge condition:** `node` forms a valid BST if and only if **`left.isBst && right.isBst && node.val > left.max && node.val < right.min`**. When true:\n  - `sum = left.sum + node.val + right.sum`\n  - `min = Math.min(node.val, left.min)` (handles `null` left child cleanly!)\n  - `max = Math.max(node.val, right.max)` (handles `null` right child cleanly!)\n  - Update global `maxSum = Math.max(maxSum, sum)`."
      ],
      bruteForce: {
        approach:
          "Visit every node in the tree. At each node, call `isValidBST(node, Long.MIN_VALUE, Long.MAX_VALUE)`. If it is a valid BST, compute `subtreeSum(node)` and update `maxSum = Math.max(maxSum, sum)`. Initialize `maxSum = 0` for the empty subtree.",
        time: "O(n²) worst case (e.g., a large valid BST or skewed tree)",
        space: "O(h) call stack",
        code: `class Solution {
    private int maxSum;

    public int maxSumBST(TreeNode root) {
        maxSum = 0; // empty BST has sum 0
        dfs(root);
        return maxSum;
    }

    private void dfs(TreeNode node) {
        if (node == null) return;

        if (isValidBST(node, Long.MIN_VALUE, Long.MAX_VALUE)) {
            maxSum = Math.max(maxSum, subtreeSum(node));
        }
        dfs(node.left);
        dfs(node.right);
    }

    private boolean isValidBST(TreeNode node, long min, long max) {
        if (node == null) return true;
        if (node.val <= min || node.val >= max) return false;
        return isValidBST(node.left, min, node.val)
            && isValidBST(node.right, node.val, max);
    }

    private int subtreeSum(TreeNode node) {
        if (node == null) return 0;
        return node.val + subtreeSum(node.left) + subtreeSum(node.right);
    }
}`
      },
      optimal: {
        approach:
          "Run a single **post-order DFS** returning an `Info` object `{isBst, min, max, sum}` for each subtree. For `null`, return `new Info(true, Integer.MAX_VALUE, Integer.MIN_VALUE, 0)` so any real leaf satisfies `node.val > left.max` and `node.val < right.min`. At each node, merge left and right in `O(1)` time: if both are BSTs and `left.max < node.val < right.min`, update `maxSum` and return the combined `Info`; otherwise return `isBst = false`.",
        time: "O(n) — each node is visited once with O(1) work",
        space: "O(h) call stack",
        code: `class Solution {
    private static class Info {
        final boolean isBst;
        final int min;
        final int max;
        final int sum;

        Info(boolean isBst, int min, int max, int sum) {
            this.isBst = isBst;
            this.min = min;
            this.max = max;
            this.sum = sum;
        }
    }

    private int maxSum;

    public int maxSumBST(TreeNode root) {
        maxSum = 0; // empty subtree is a valid BST with sum 0
        postOrder(root);
        return maxSum;
    }

    private Info postOrder(TreeNode node) {
        if (node == null) {
            // Identity bounds so every leaf passes node.val > left.max && node.val < right.min
            return new Info(true, Integer.MAX_VALUE, Integer.MIN_VALUE, 0);
        }

        Info left = postOrder(node.left);
        Info right = postOrder(node.right);

        if (left.isBst && right.isBst && node.val > left.max && node.val < right.min) {
            int sum = left.sum + node.val + right.sum;
            maxSum = Math.max(maxSum, sum);
            int min = Math.min(node.val, left.min);
            int max = Math.max(node.val, right.max);
            return new Info(true, min, max, sum);
        }

        // Not a BST; min/max/sum are ignored by ancestors because isBst is false
        return new Info(false, 0, 0, 0);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Post-order summarization computes validity, bounds, and sum in a single bottom-up pass, eliminating the repeated top-down BST checks and sum scans (`O(n²)` → `O(n)`).",
        alternatives: [
          "**Top-down validation (`O(n²)`):** Hits Time Limit Exceeded on a `4 * 10^4`-node valid BST because every level re-validates all nodes beneath it.",
          "**Returning `int[4]` instead of `class Info`:** Slightly less allocation ceremony, though a named `Info` class with `isBst`, `min`, `max`, `sum` is far easier to read and debug in an interview."
        ],
        honestNote:
          "Check bounds & overflow carefully: constraints say `n <= 4 * 10^4` and `|Node.val| <= 4 * 10^4`, so max sum magnitude is `1.6 * 10^9` (fits in `int`), and `Integer.MIN_VALUE`/`Integer.MAX_VALUE` never collide with real node values. If a follow-up allowed the full `int` range, switch `min`, `max`, and `sum` to `long`!"
      },
      dryRun: {
        setup: "Trace post-order on `[1, 4, 3, 2, 4, 2, 5, null, null, null, null, null, null, 4, 6]` (key nodes shown bottom-up).",
        columns: ["Node", "Left Info (ok, min..max, sum)", "Right Info (ok, min..max, sum)", "Valid BST here?", "Returned Info", "maxSum"],
        rows: [
          ["Leaf `2` (under 4)", "null `(T, +∞..-∞, 0)`", "null `(T, +∞..-∞, 0)`", "Yes", "`(T, 2..2, 2)`", "2"],
          ["Leaf `4` (under 4)", "null", "null", "Yes", "`(T, 4..4, 4)`", "4"],
          ["Node `4`", "`(T, 2..2, 2)`", "`(T, 4..4, 4)`", "No (`4 < 4` false!)", "`(F, 0..0, 0)`", "4"],
          ["Leaf `4` (under 5)", "null", "null", "Yes", "`(T, 4..4, 4)`", "4"],
          ["Leaf `6` (under 5)", "null", "null", "Yes", "`(T, 6..6, 6)`", "6"],
          ["Node `5`", "`(T, 4..4, 4)`", "`(T, 6..6, 6)`", "Yes (`4 < 5 < 6`)", "`(T, 4..6, 15)`", "15"],
          ["Leaf `2` (under 3)", "null", "null", "Yes", "`(T, 2..2, 2)`", "15"],
          ["Node `3`", "`(T, 2..2, 2)`", "`(T, 4..6, 15)`", "Yes (`2 < 3 < 4`)", "`(T, 2..6, 20)`", "**20**"],
          ["Root `1`", "`(F, ...)`", "`(T, 2..6, 20)`", "No (left false)", "`(F, 0..0, 0)`", "**20**"]
        ],
        result: "Returns `20` from the valid BST subtree rooted at node `3`."
      },
      edgeCases: [
        "All-negative tree (e.g., `[-4, -2, -5]`) → `maxSum` stays `0` because the empty subtree is a valid BST with sum `0`.",
        "Negative node inside a larger positive BST (e.g., root `10`, left `-5`, right `20`) → `maxSum` updates at every valid BST (`20` then `25`), so the whole BST wins with `25` while negative leaves never drag down the answer prematurely.",
        "Valid subtree with a **negative** root right above a larger positive right subtree (e.g., root `-1`, right `10`) → node `10` sets `maxSum = 10`, root `-1` gets sum `9`, so `maxSum` stays `10`!",
        "Duplicate values (`node.val == left.max` or `node.val == right.min`) → strict `<` and `>` correctly mark the subtree as `isBst = false`."
      ],
      commonMistake:
        "Swapping the null-node identity bounds to `(true, Integer.MIN_VALUE, Integer.MAX_VALUE, 0)`. That makes `node.val > left.max` (`node.val > Integer.MAX_VALUE`) evaluate to `false` for every single leaf — returning `0` on every input!"
    }
  ]
};
