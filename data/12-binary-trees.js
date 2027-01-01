/* ==========================================================================
   Chapter 12: Binary Trees (Questions 269–300)
   Depth-First Search (Preorder, Inorder, Postorder), BFS Level-Order,
   Top-Down vs Bottom-Up Recursion, Construction, and Path Problems
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[12] = {
  intro: {
    whatItIs: [
      "A **Binary Tree** is a connected, acyclic hierarchy where every node holds a value and at most two child pointers: `left` and `right`. Because every child is itself the root of a smaller binary tree, trees naturally invite **recursion** — solve the problem for the left and right subtrees, then combine the answers at the current node.",
      "Every tree problem boils down to choosing a **traversal order** and a **data flow direction**. In **DFS (Depth-First Search)** you dive deep using the call stack (or an explicit `Deque`/`Stack`) in **preorder** (node, left, right), **inorder** (left, node, right), or **postorder** (left, right, node). In **BFS (Breadth-First Search)** you walk level by level using a `Queue`, processing `size = queue.size()` nodes per layer.",
      "For recursion, always ask whether information flows **top-down** (passing running state like depth, path sum, or max-so-far down through parameters) or **bottom-up** (asking left and right children for values like height, sum, or match flags and returning a combined result upward)."
    ],
    clues: [
      "The input is a `TreeNode root` with `val`, `left`, and `right` pointers (or occasionally `next` / no parent pointer).",
      "The prompt asks for **depth**, **height**, **diameter**, **balance**, **symmetry**, or **equality** — classic bottom-up or dual-node recursion.",
      "You hear **level by level**, **right side view**, **zigzag**, **minimum depth**, **width**, or **shortest distance in a tree** — strong BFS `Queue` signals.",
      "You hear **root-to-leaf path**, **sum along a path**, or **ancestor** — top-down DFS with running state (and backtracking if collecting lists) or postorder combining.",
      "You need to **rebuild**, **flatten**, **invert**, **merge**, **serialize**, or **deserialize** tree structure by carefully rewiring `left` and `right` pointers."
    ],
    templateSummary:
      "Most Binary Tree solutions reuse one of two tiny templates: recursive DFS (choosing where to do work relative to `left`/`right` calls) or BFS level-order using a `Queue` with a per-level snapshot `int size = queue.size()`.",
    javaTemplate: `import java.util.*;

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode(int val) { this.val = val; }
    TreeNode(int val, TreeNode left, TreeNode right) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

class BinaryTreeTemplates {
    // Pattern A: Bottom-up DFS (postorder) — children report upward
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;                 // 1. Base case
        int left = maxDepth(root.left);             // 2. Ask left subtree
        int right = maxDepth(root.right);           // 3. Ask right subtree
        return 1 + Math.max(left, right);           // 4. Combine & return
    }

    // Pattern B: Top-down DFS (preorder) — pass running state downward
    public void topDown(TreeNode node, int runningState) {
        if (node == null) return;
        int nextState = runningState + node.val;    // Do work BEFORE recursing
        topDown(node.left, nextState);
        topDown(node.right, nextState);
    }

    // Pattern C: BFS level-order traversal with level snapshot
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> result = new ArrayList<>();
        if (root == null) return result;
        Queue<TreeNode> queue = new ArrayDeque<>();
        queue.offer(root);
        while (!queue.isEmpty()) {
            int size = queue.size();                // Snapshot current level width
            List<Integer> level = new ArrayList<>(size);
            for (int i = 0; i < size; i++) {
                TreeNode node = queue.poll();
                level.add(node.val);
                if (node.left != null) queue.offer(node.left);
                if (node.right != null) queue.offer(node.right);
            }
            result.add(level);
        }
        return result;
    }
}`,
    templateNotes: [
      "**Always handle `root == null` first.** Missing the null base case is the #1 source of `NullPointerException` bugs in tree interviews.",
      "**Time & space rules of thumb:** Visiting every node once takes `O(n)` time. Recursive DFS uses `O(h)` call-stack space (`O(log n)` balanced, `O(n)` skewed). BFS uses `O(w)` queue space (up to `n/2 = O(n)` on the widest bottom layer).",
      "**Top-down vs bottom-up:** Pass parameters down when a node needs context from its **ancestors** (path sum, max value so far, depth). Return values up when a node needs results from its **descendants** (height, subtree sum, LCA).",
      "**Global answer trick:** When the best path/answer can bend through any node (like *Diameter* or *Maximum Path Sum*), return the **single-branch** value upward to the parent while updating a separate `int[] best` / field using **both** branches."
    ]
  },

  questions: [
    /* ========================= QUESTION 269 ========================= */
    {
      number: 269,
      title: "Binary Tree Preorder Traversal",
      difficulty: "Easy",
      statement:
        "Given the `root` of a binary tree, return the **preorder traversal** of its nodes' values. In preorder traversal, you visit the **node first**, then its **left subtree**, and finally its **right subtree** (`Root → Left → Right`).",
      example:
        "Input:  root = [1, null, 2, 3]\n        (1 has right child 2; 2 has left child 3)\nOutput: [1, 2, 3]\n\nExplanation: Visit 1, go right to 2, then go left to 3.",
      constraints: [
        "Number of nodes is in the range `[0, 100]`.",
        "`-100 <= Node.val <= 100`"
      ],
      howToThink: [
        "**Lock down the visit order:** Pre = **before**. You record `node.val` immediately upon arriving at a node, before exploring either child.",
        "**Base case first:** An empty subtree (`node == null`) contributes nothing — just return immediately.",
        "**Avoid wasteful list merging:** Returning a brand-new `List` from every call and calling `addAll` copies elements repeatedly. Passing one shared `result` list down gives strict `O(n)` time.",
        "**Follow-up check:** Interviewers often ask \"Now do it iteratively!\" Remember a LIFO stack flips push order, so push `right` first and `left` second so `left` pops first."
      ],
      bruteForce: {
        approach:
          "Write a pure recursive function that constructs a fresh `ArrayList` at every node, adds `root.val`, recursively builds `left` and `right` lists, and copies them in with `addAll`. On a skewed tree, the same leaf values get copied at every ancestor level.",
        time: "O(n²) worst case (skewed tree)",
        space: "O(n²) worst case for intermediate lists",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> preorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        if (root == null) return res;
        res.add(root.val);
        res.addAll(preorderTraversal(root.left));
        res.addAll(preorderTraversal(root.right));
        return res;
    }
}`
      },
      optimal: {
        approach:
          "Pass a single shared `List<Integer> res` into a DFS helper. At each non-null node, append `node.val`, recurse into `node.left`, then recurse into `node.right`. Every node is visited and appended exactly once.",
        time: "O(n)",
        space: "O(h) call stack (O(n) worst case skewed, O(log n) balanced), excluding output list",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> preorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        dfs(root, res);
        return res;
    }

    private void dfs(TreeNode node, List<Integer> res) {
        if (node == null) return;
        res.add(node.val);   // Root
        dfs(node.left, res); // Left
        dfs(node.right, res);// Right
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sharing a single accumulator list removes all repeated `addAll` copying from sub-calls, cutting worst-case time from `O(n²)` down to `O(n)` while matching the natural tree recursion.",
        alternatives: [
          "**Iterative `Deque<TreeNode>` stack (`O(n)` time, `O(h)` space):** Avoids recursion depth limits (`StackOverflowError` on deeply skewed trees) by pushing `right` before `left`.",
          "**BFS `Queue`:** Visits level by level instead of root-left-right, so it cannot produce preorder."
        ],
        honestNote:
          "If the interviewer asks for iterative preorder, start with `stack.push(root)`, pop `node`, record `node.val`, push `node.right` if non-null, then push `node.left` if non-null. Mentioning this shows complete command of the call stack."
      },
      dryRun: {
        setup: "Trace `dfs(root, res)` on tree `1 -> (left: null, right: 2 -> (left: 3, right: null))`.",
        columns: ["Step", "node", "Action", "res"],
        rows: [
          ["1", "1", "Add `1`, recurse left (`null`)", "[1]"],
          ["2", "null", "Base case, return", "[1]"],
          ["3", "2", "Recurse right of `1` → add `2`, recurse left", "[1, 2]"],
          ["4", "3", "Add `3`, recurse left (`null`) and right (`null`)", "[1, 2, 3]"],
          ["5", "null", "Recurse right of `2` → return", "[1, 2, 3]"]
        ],
        result: "Returns `[1, 2, 3]`."
      },
      edgeCases: [
        "Empty tree (`root == null`) → immediately returns `[]`.",
        "Single node `[7]` → returns `[7]`.",
        "Left-skewed or right-skewed chain → call stack reaches depth `n`, still visits every node in top-to-bottom order."
      ],
      commonMistake:
        "In the iterative version, pushing `node.left` before `node.right` — because a stack is LIFO, that accidentally produces `Root → Right → Left` instead of preorder."
    },

    /* ========================= QUESTION 270 ========================= */
    {
      number: 270,
      title: "Binary Tree Inorder Traversal",
      difficulty: "Easy",
      statement:
        "Given the `root` of a binary tree, return the **inorder traversal** of its nodes' values. In inorder traversal, you visit the **left subtree first**, then the **node**, and finally the **right subtree** (`Left → Root → Right`).",
      example:
        "Input:  root = [1, null, 2, 3]\n        (1 has right child 2; 2 has left child 3)\nOutput: [1, 3, 2]\n\nExplanation: Left of 1 is empty, visit 1, go right to 2, go left to 3, visit 3, return to visit 2.",
      constraints: [
        "Number of nodes is in the range `[0, 100]`.",
        "`-100 <= Node.val <= 100`"
      ],
      howToThink: [
        "**Lock down the visit order:** In = **in between**. You completely finish the left subtree before recording the current node's value, then explore the right subtree.",
        "**Single shared list:** Pass one `res` list through the helper so every node is appended in `O(1)` time without copying sub-lists.",
        "**Visualize the iterative version:** Walk left as far as possible pushing nodes onto a stack. When you hit `null`, pop the top node, record it, and step once to its `right` child."
      ],
      bruteForce: {
        approach:
          "Recursively construct new `ArrayList` instances for the left and right subtrees, then assemble `[...left, root.val, ...right]` at each node using `addAll`. Repeated copying turns skewed trees into quadratic work.",
        time: "O(n²) worst case (skewed tree)",
        space: "O(n²) worst case for intermediate lists",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> inorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        if (root == null) return res;
        res.addAll(inorderTraversal(root.left));
        res.add(root.val);
        res.addAll(inorderTraversal(root.right));
        return res;
    }
}`
      },
      optimal: {
        approach:
          "Use an iterative stack simulation of DFS: keep a `curr` pointer starting at `root`. While `curr != null || !stack.isEmpty()`, drill left pushing every node onto the stack, then pop one node, add its value, and move `curr = curr.right`. (Recursive DFS with a shared list is also `O(n)` time and `O(h)` space.)",
        time: "O(n)",
        space: "O(h) stack space (O(n) skewed, O(log n) balanced), excluding output list",
        code: `import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;

class Solution {
    public List<Integer> inorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        Deque<TreeNode> stack = new ArrayDeque<>();
        TreeNode curr = root;

        while (curr != null || !stack.isEmpty()) {
            while (curr != null) {
                stack.push(curr);
                curr = curr.left;
            }
            curr = stack.pop();
            res.add(curr.val);   // Visit node after its entire left subtree
            curr = curr.right;
        }
        return res;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Using a single `res` list eliminates repeated `addAll` copies (`O(n²)` → `O(n)`). Driving the traversal with an explicit `Deque` stack also removes JVM call-stack overflow risk on deep trees.",
        alternatives: [
          "**Recursive DFS with shared `res` (`O(n)` time, `O(h)` space):** Shorter and easier to read — write this first unless the interviewer specifically asks for iterative.",
          "**BFS `Queue`:** Cannot easily pause parent nodes until their left subtree finishes."
        ],
        honestNote:
          "Morris traversal achieves `O(1)` extra space by temporarily threading predecessor pointers, but it mutates the tree mid-traversal and is rarely expected in standard interviews. Mention it only as a bonus remark."
      },
      dryRun: {
        setup: "Trace iterative inorder on `1 -> (left: null, right: 2 -> (left: 3, right: null))`.",
        columns: ["Step", "curr", "stack (top right)", "Action / res"],
        rows: [
          ["1", "1", "[]", "Push `1`, move `curr = null` → stack `[1]`"],
          ["2", "null", "[1]", "Pop `1`, add `1`, `curr = 2` → res `[1]`"],
          ["3", "2", "[]", "Push `2`, push `3`, `curr = null` → stack `[2, 3]`"],
          ["4", "null", "[2, 3]", "Pop `3`, add `3`, `curr = null` → res `[1, 3]`"],
          ["5", "null", "[2]", "Pop `2`, add `2`, `curr = null` → res `[1, 3, 2]`"]
        ],
        result: "Loop terminates (`curr == null` and stack empty). Returns `[1, 3, 2]`."
      },
      edgeCases: [
        "Empty tree (`root == null`) → loop never runs, returns `[]`.",
        "Single node `[5]` → pushes `5`, pops `5`, moves to `null`, returns `[5]`.",
        "Left-only chain `3 -> 2 -> 1` → pushes all 3, pops in reverse order `[1, 2, 3]`."
      ],
      commonMistake:
        "Writing `while (!stack.isEmpty())` and forgetting `curr != null ||` — right after popping `root` and setting `curr = root.right`, the stack is temporarily empty, so the loop would quit before visiting the right subtree."
    },

    /* ========================= QUESTION 271 ========================= */
    {
      number: 271,
      title: "Binary Tree Postorder Traversal",
      difficulty: "Easy",
      statement:
        "Given the `root` of a binary tree, return the **postorder traversal** of its nodes' values. In postorder traversal, you visit the **left subtree**, then the **right subtree**, and finally the **node itself** (`Left → Right → Root`).",
      example:
        "Input:  root = [1, null, 2, 3]\n        (1 has right child 2; 2 has left child 3)\nOutput: [3, 2, 1]\n\nExplanation: Finish left of 1 (empty), go right to 2, finish left of 2 (visit 3), visit 2, finally visit 1.",
      constraints: [
        "Number of nodes is in the range `[0, 100]`.",
        "`-100 <= Node.val <= 100`"
      ],
      howToThink: [
        "**Lock down the visit order:** Post = **after**. A node is only recorded after **both** of its subtrees are completely finished.",
        "**Why interviewers love postorder:** Almost every bottom-up tree problem (height, diameter, delete tree, balanced check, LCA) is secretly a postorder DFS.",
        "**Clean iterative trick:** Notice that reversing `Root → Right → Left` gives exactly `Left → Right → Root`! Do modified preorder (push `left` then `right`) and reverse the result — super easy to get right under pressure."
      ],
      bruteForce: {
        approach:
          "Recursively return fresh lists from left and right subtrees, merge them with `addAll`, then append `root.val`. Copying child lists at every ancestor gives quadratic time on skewed trees.",
        time: "O(n²) worst case (skewed tree)",
        space: "O(n²) worst case for intermediate lists",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> postorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        if (root == null) return res;
        res.addAll(postorderTraversal(root.left));
        res.addAll(postorderTraversal(root.right));
        res.add(root.val);
        return res;
    }
}`
      },
      optimal: {
        approach:
          "Pass one shared `res` list through postorder DFS: recurse left, recurse right, then append `node.val`. Every node is added exactly once in strict `O(n)` time.",
        time: "O(n)",
        space: "O(h) call stack (O(n) skewed, O(log n) balanced), excluding output list",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> postorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        dfs(root, res);
        return res;
    }

    private void dfs(TreeNode node, List<Integer> res) {
        if (node == null) return;
        dfs(node.left, res);  // Left
        dfs(node.right, res); // Right
        res.add(node.val);    // Root
    }
}`
      },
      whyThisPattern: {
        removes:
          "Passing a shared `res` list removes repeated `addAll` copying at every level, dropping worst-case complexity from `O(n²)` to `O(n)`.",
        alternatives: [
          "**Iterative modified preorder + `Collections.reverse` (`O(n)` time, `O(h)` space):** Run `Root → Right → Left` with a stack, then reverse the list.",
          "**Iterative single stack with `lastVisited` pointer (`O(n)` time, `O(h)` space):** Produces true postorder order directly without reversing, useful if streaming results."
        ],
        honestNote:
          "If an interviewer says \"don't reverse the output list\" during iterative postorder, track `TreeNode lastVisited = null`: peek the stack top, only pop and emit if `top.right == null || top.right == lastVisited`, otherwise step to `curr = top.right`."
      },
      dryRun: {
        setup: "Trace `dfs(root, res)` on `1 -> (left: null, right: 2 -> (left: 3, right: null))`.",
        columns: ["Step", "node", "Action", "res"],
        rows: [
          ["1", "1", "Recurse left (`null`), then recurse right (`2`)", "[]"],
          ["2", "2", "Recurse left (`3`)", "[]"],
          ["3", "3", "Left `null`, right `null` → add `3`", "[3]"],
          ["4", "2", "Right `null` → add `2`", "[3, 2]"],
          ["5", "1", "Both children done → add `1`", "[3, 2, 1]"]
        ],
        result: "Returns `[3, 2, 1]`."
      },
      edgeCases: [
        "Empty tree (`root == null`) → returns `[]`.",
        "Single node `[9]` → returns `[9]`.",
        "Full 3-node tree `[1, 2, 3]` → returns `[2, 3, 1]` (root is always last)."
      ],
      commonMistake:
        "If asked for iterative postorder using the reverse trick, pushing `right` before `left` like normal preorder — you must push `left` first so `right` pops first (`Root → Right → Left`), which reverses to `Left → Right → Root`."
    },

    /* ========================= QUESTION 272 ========================= */
    {
      number: 272,
      title: "Maximum Depth of Binary Tree",
      difficulty: "Easy",
      statement:
        "Given the `root` of a binary tree, return its **maximum depth**. A binary tree's maximum depth is the number of nodes along the longest path from the `root` node down to the farthest **leaf** node.",
      example:
        "Input:  root = [3, 9, 20, null, null, 15, 7]\nOutput: 3\n\nExplanation: The longest paths are 3 → 20 → 15 and 3 → 20 → 7, each containing 3 nodes.",
      constraints: [
        "Number of nodes is in the range `[0, 10^4]`.",
        "`-100 <= Node.val <= 100`"
      ],
      howToThink: [
        "**Clarify the definition:** Depth here counts **nodes** (a single root node has depth `1`; an empty tree has depth `0`), not edges.",
        "**Think bottom-up:** Ask yourself: \"If someone handed me the max depth of my left subtree and my right subtree, what is MY max depth?\" Simply `1 + Math.max(leftDepth, rightDepth)`.",
        "**Check the base case:** An empty subtree has depth `0`, so a leaf gets `1 + Math.max(0, 0) = 1` automatically — no separate leaf check needed."
      ],
      bruteForce: {
        approach:
          "Enumerate every root-to-leaf path explicitly using DFS, storing each full path in a list of paths, and finally return the length of the longest stored path. Building and storing paths wastes huge memory and time.",
        time: "O(n²) worst case for copying paths",
        space: "O(n²) worst case storing all root-to-leaf paths",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;
        List<List<Integer>> allPaths = new ArrayList<>();
        collectPaths(root, new ArrayList<>(), allPaths);
        int max = 0;
        for (List<Integer> path : allPaths) {
            max = Math.max(max, path.size());
        }
        return max;
    }

    private void collectPaths(TreeNode node, List<Integer> path, List<List<Integer>> all) {
        if (node == null) return;
        path.add(node.val);
        if (node.left == null && node.right == null) {
            all.add(new ArrayList<>(path));
        } else {
            collectPaths(node.left, path, all);
            collectPaths(node.right, path, all);
        }
        path.remove(path.size() - 1);
    }
}`
      },
      optimal: {
        approach:
          "Use bottom-up postorder DFS: if `root == null`, return `0`. Otherwise recursively compute `maxDepth(root.left)` and `maxDepth(root.right)`, and return `1 + Math.max(left, right)`.",
        time: "O(n)",
        space: "O(h) call stack (O(n) skewed, O(log n) balanced)",
        code: `class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;
        int left = maxDepth(root.left);
        int right = maxDepth(root.right);
        return 1 + Math.max(left, right);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Bottom-up recursion removes all path copying and storage — every subtree compresses its entire shape down to a single integer returned upward.",
        alternatives: [
          "**BFS level-order (`O(n)` time, `O(w)` space):** Count how many layers the `while (!queue.isEmpty())` loop executes. Great if the tree is very deep and skewed (avoids recursion overflow).",
          "**Top-down DFS with `depth` parameter (`O(n)` time, `O(h)` space):** Works equally well, passing `depth + 1` down and updating a max at leaves."
        ],
        honestNote:
          "In interviews, BFS level-counting is a great alternative to mention when `n` could be a skewed chain of `10^4`–`10^5` nodes where recursion stack depth might be a concern."
      },
      dryRun: {
        setup: "Trace bottom-up `maxDepth` on `[3, 9, 20, null, null, 15, 7]`.",
        columns: ["Step", "node", "left depth", "right depth", "Returned"],
        rows: [
          ["1", "9", "0", "0", "1 + max(0, 0) = 1"],
          ["2", "15", "0", "0", "1 + max(0, 0) = 1"],
          ["3", "7", "0", "0", "1 + max(0, 0) = 1"],
          ["4", "20", "1", "1", "1 + max(1, 1) = 2"],
          ["5", "3", "1", "2", "1 + max(1, 2) = 3"]
        ],
        result: "Returns `3`."
      },
      edgeCases: [
        "Empty tree (`root == null`) → returns `0`.",
        "Single node `[1]` → returns `1`.",
        "Completely skewed chain of 5 nodes → returns `5` (and uses stack depth 5)."
      ],
      commonMistake:
        "Confusing **node count** with **edge count** and returning `-1` for `null` (which would give `0` for a single-node tree instead of `1`)."
    },

    /* ========================= QUESTION 273 ========================= */
    {
      number: 273,
      title: "Minimum Depth of Binary Tree",
      difficulty: "Easy",
      statement:
        "Given the `root` of a binary tree, find its **minimum depth**. The minimum depth is the number of nodes along the shortest path from the `root` node down to the nearest **leaf** node. A **leaf** is a node with **no children** (`left == null && right == null`).",
      example:
        "Input:  root = [2, null, 3, null, 4, null, 5, null, 6]\nOutput: 5\n\nExplanation: Node 2 has no left child, so 2 is NOT a leaf! The only leaf is node 6 at depth 5.",
      constraints: [
        "Number of nodes is in the range `[0, 10^5]`.",
        "`-1000 <= Node.val <= 1000`"
      ],
      howToThink: [
        "**Watch the classic trap:** You cannot blindly write `1 + Math.min(minDepth(left), minDepth(right))`! If a node has only a right child, `minDepth(left)` returns `0`, falsely treating the missing branch as a leaf.",
        "**Two clean fixes:** In DFS, if one child is `null`, return `1 + minDepth(otherChild)`. In **BFS**, walk level by level and return the **very first time** you pop a true leaf (`left == null && right == null`).",
        "**Why BFS shines here:** If a huge tree has a leaf at depth 2 and a million nodes at depth 1000, BFS stops at depth 2 immediately without exploring the rest of the tree!"
      ],
      bruteForce: {
        approach:
          "Run a full DFS that explores **every single node** in the tree, tracking the depth along each root-to-leaf path and taking the minimum across all leaves. Even if the root has a leaf child at depth 2 and a massive subtree on the other side, DFS visits every node.",
        time: "O(n) always (no early exit)",
        space: "O(h) call stack (up to 10^5 on a skewed tree!)",
        code: `class Solution {
    public int minDepth(TreeNode root) {
        if (root == null) return 0;
        if (root.left == null) return 1 + minDepth(root.right);
        if (root.right == null) return 1 + minDepth(root.left);
        return 1 + Math.min(minDepth(root.left), minDepth(root.right));
    }
}`
      },
      optimal: {
        approach:
          "Use BFS level-order traversal with a `Queue<TreeNode>`. Start at `depth = 1` with `root`. For each level, dequeue `size` nodes; the moment you see a node with `left == null && right == null`, return `depth` immediately.",
        time: "O(n) worst case, but stops at the shallowest leaf",
        space: "O(w) queue space (O(n) worst case on the bottom level)",
        code: `import java.util.ArrayDeque;
import java.util.Queue;

class Solution {
    public int minDepth(TreeNode root) {
        if (root == null) return 0;
        Queue<TreeNode> queue = new ArrayDeque<>();
        queue.offer(root);
        int depth = 1;

        while (!queue.isEmpty()) {
            int size = queue.size();
            for (int i = 0; i < size; i++) {
                TreeNode node = queue.poll();
                if (node.left == null && node.right == null) {
                    return depth; // First leaf reached by BFS is guaranteed shallowest
                }
                if (node.left != null) queue.offer(node.left);
                if (node.right != null) queue.offer(node.right);
            }
            depth++;
        }
        return depth;
    }
}`
      },
      whyThisPattern: {
        removes:
          "BFS processes nodes in strictly non-decreasing order of distance from `root`, so it eliminates scanning deep subtrees once the nearest leaf is found and avoids deep recursion stack overflows when `n = 10^5`.",
        alternatives: [
          "**DFS checking single-child cases (`O(n)` time, `O(h)` space):** Shorter code and uses less memory on very wide balanced trees, but cannot exit early and can overflow the call stack on a `10^5`-node skewed tree."
        ],
        honestNote:
          "Both solutions are `O(n)` worst-case. Mention the BFS early-exit advantage **and** the fact that `10^5` skewed recursion can risk stack overflow in Java — interviewers love hearing that tradeoff."
      },
      dryRun: {
        setup: "Trace BFS on `[3, 9, 20, null, null, 15, 7]`.",
        columns: ["depth", "size", "Popped node", "Children pushed / Action"],
        rows: [
          ["1", "1", "3", "Not a leaf → push `9`, `20`"],
          ["2", "2", "9", "`left == null && right == null` → **return `2`!**"]
        ],
        result: "Returns `2` immediately without ever inspecting `20`, `15`, or `7`."
      },
      edgeCases: [
        "Empty tree (`root == null`) → returns `0`.",
        "Single node `[1]` → popped at `depth = 1`, both children `null`, returns `1`.",
        "Skewed chain `[2, null, 3, null, 4, null, 5, null, 6]` → no early leaf; returns `5`."
      ],
      commonMistake:
        "Writing `return 1 + Math.min(minDepth(root.left), minDepth(root.right));` without guarding against one child being `null` — on `[2, null, 3]` that wrongly returns `1` instead of `2`."
    },

    /* ========================= QUESTION 274 ========================= */
    {
      number: 274,
      title: "Invert Binary Tree",
      difficulty: "Easy",
      statement:
        "Given the `root` of a binary tree, **invert** the tree (mirror it horizontally so every node's left and right subtrees are swapped), and return its `root`.",
      example:
        "Input:  root = [4, 2, 7, 1, 3, 6, 9]\nOutput: [4, 7, 2, 9, 6, 3, 1]\n\nExplanation: At root 4, children 2 and 7 swap; inside 2, children 1 and 3 swap; inside 7, children 6 and 9 swap.",
      constraints: [
        "Number of nodes is in the range `[0, 100]`.",
        "`-100 <= Node.val <= 100`"
      ],
      howToThink: [
        "**Zoom in to one node:** To mirror the whole tree, every single node simply needs its `left` and `right` pointers swapped.",
        "**Order doesn't matter (mostly):** You can swap first and then recurse (preorder), or recurse on both children first and then swap (postorder). Just don't swap **in between** recursive calls (inorder) or you'll recurse into the same child twice!",
        "**Save a temp reference:** Always store `TreeNode temp = root.left;` before overwriting `root.left`."
      ],
      bruteForce: {
        approach:
          "Instead of mutating pointers in place, allocate a brand-new mirrored `TreeNode` for every node in the tree (`newNode.left = copyInvert(node.right)` and `newNode.right = copyInvert(node.left)`). This works if immutability is required, but allocates `O(n)` extra heap memory.",
        time: "O(n)",
        space: "O(n) for new tree nodes + O(h) recursion stack",
        code: `class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;
        TreeNode copy = new TreeNode(root.val);
        copy.left = invertTree(root.right);
        copy.right = invertTree(root.left);
        return copy;
    }
}`
      },
      optimal: {
        approach:
          "Mutate the tree in place with DFS: if `root == null`, return `null`. Swap `root.left` and `root.right` using a temporary pointer, then recursively invert both children and return `root`.",
        time: "O(n)",
        space: "O(h) call stack (no extra TreeNode allocations)",
        code: `class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;

        TreeNode temp = root.left;
        root.left = root.right;
        root.right = temp;

        invertTree(root.left);
        invertTree(root.right);
        return root;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Swapping pointers in place eliminates allocating `n` duplicate `TreeNode` objects, keeping memory strictly to the `O(h)` traversal stack.",
        alternatives: [
          "**Iterative BFS `Queue` (`O(n)` time, `O(w)` space):** Push `root`; for each polled node, swap its children and enqueue non-null ones. Great if you want zero recursion.",
          "**Postorder DFS (`O(n)` time, `O(h)` space):** Invert left and right first, then swap — identical correctness."
        ],
        honestNote:
          "Always ask the interviewer: \"Should I invert the tree in place, or return a new mirrored copy without mutating the input?\" Usually in-place is expected, and asking shows good engineering instinct."
      },
      dryRun: {
        setup: "Trace in-place preorder swap on `[4, 2, 7, 1, 3, 6, 9]`.",
        columns: ["Step", "node", "Before (left, right)", "After swap (left, right)"],
        rows: [
          ["1", "4", "(2, 7)", "(7, 2)"],
          ["2", "7", "(6, 9)", "(9, 6)"],
          ["3", "9 / 6", "(null, null)", "(null, null) — unchanged"],
          ["4", "2", "(1, 3)", "(3, 1)"],
          ["5", "3 / 1", "(null, null)", "(null, null) — unchanged"]
        ],
        result: "Level order of mutated tree is `[4, 7, 2, 9, 6, 3, 1]`."
      },
      edgeCases: [
        "Empty tree (`root == null`) → returns `null`.",
        "Single node `[1]` → swaps `null` with `null`, returns `[1]`.",
        "Node with only one child (`[1, 2, null]`) → `2` cleanly moves to the right child (`[1, null, 2]`)."
      ],
      commonMistake:
        "Using inorder order (`invert(left)`, swap `left`/`right`, `invert(right)`) — after the swap, `root.right` now points to the **already inverted** original left subtree, so you invert it twice and never invert the original right subtree!"
    },

    /* ========================= QUESTION 275 ========================= */
    {
      number: 275,
      title: "Same Tree",
      difficulty: "Easy",
      statement:
        "Given the roots of two binary trees `p` and `q`, return `true` if they are **structurally identical** and every corresponding node has the **same value**; otherwise return `false`.",
      example:
        "Input:  p = [1, 2, 3], q = [1, 2, 3]\nOutput: true\n\nInput:  p = [1, 2], q = [1, null, 2]\nOutput: false  (structure differs even though values match)",
      constraints: [
        "Number of nodes in both trees is in the range `[0, 100]`.",
        "`-10^4 <= Node.val <= 10^4`"
      ],
      howToThink: [
        "**Think in lockstep pairs:** Walk `p` and `q` simultaneously — at every step you are comparing one node from `p` with the matching position in `q`.",
        "**Order the 3 base checks cleanly:** (1) Both `null` → `true`; (2) Only one `null` → `false`; (3) Values differ → `false`.",
        "**Combine with short-circuit `&&`:** Both subtrees must match: `isSameTree(p.left, q.left) && isSameTree(p.right, q.right)`."
      ],
      bruteForce: {
        approach:
          "Serialize both trees into lists (recording explicit `null` markers so structure is preserved, not just values), and then compare the two lists element by element. This always traverses both entire trees and uses `O(n)` extra list space.",
        time: "O(n)",
        space: "O(n) for serialized lists",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) {
        List<Integer> listP = new ArrayList<>();
        List<Integer> listQ = new ArrayList<>();
        serialize(p, listP);
        serialize(q, listQ);
        return listP.equals(listQ);
    }

    private void serialize(TreeNode node, List<Integer> out) {
        if (node == null) {
            out.add(null);
            return;
        }
        out.add(node.val);
        serialize(node.left, out);
        serialize(node.right, out);
    }
}`
      },
      optimal: {
        approach:
          "Compare both trees in lockstep using DFS. Return `true` if both pointers are `null`, `false` if only one is `null` or their values differ, and otherwise return `isSameTree(p.left, q.left) && isSameTree(p.right, q.right)`.",
        time: "O(min(n, m)) — exits immediately on first mismatch",
        space: "O(min(h1, h2)) call stack",
        code: `class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) {
        if (p == null && q == null) return true;
        if (p == null || q == null) return false;
        if (p.val != q.val) return false;
        return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Lockstep comparison removes the need to serialize and allocate full `O(n)` copies of both trees, and `&&` short-circuits immediately on the very first structural or value mismatch.",
        alternatives: [
          "**Iterative BFS with a `Queue` of pairs (`O(min(n, m))` time, `O(w)` space):** Push `(p, q)` together and compare popped pairs — handy if recursion depth is a concern."
        ],
        honestNote:
          "Note that a single normal preorder/inorder list **without** `null` markers cannot distinguish `[1, 2]` from `[1, null, 2]`. Comparing nodes directly avoids that entire pitfall."
      },
      dryRun: {
        setup: "Trace `isSameTree(p, q)` on `p = [1, 2]`, `q = [1, null, 2]`.",
        columns: ["Call", "p", "q", "Check / Outcome"],
        rows: [
          ["1", "1", "1", "Values match → check left pair `(2, null)`"],
          ["2", "2", "null", "One is `null` → return `false`"],
          ["3", "1", "1", "`&&` short-circuits; skips right pair → return `false`"]
        ],
        result: "Returns `false` immediately on the first structural mismatch."
      },
      edgeCases: [
        "Both trees empty (`null, null`) → returns `true`.",
        "One empty, one non-empty → returns `false`.",
        "Identical values but different shape (`[1, 2, 1]` vs `[1, 1, 2]`) → returns `false`."
      ],
      commonMistake:
        "Checking `p.val == q.val` before checking `p == null || q == null` (causes `NullPointerException`), or comparing two trees with only their raw value lists without null markers."
    },

    /* ========================= QUESTION 276 ========================= */
    {
      number: 276,
      title: "Symmetric Tree",
      difficulty: "Easy",
      statement:
        "Given the `root` of a binary tree, check whether it is a **mirror of itself** (symmetric around its vertical center line).",
      example:
        "Input:  root = [1, 2, 2, 3, 4, 4, 3]\nOutput: true\n\nInput:  root = [1, 2, 2, null, 3, null, 3]\nOutput: false  (both 3s are on the right side of their parent, not mirrored)",
      constraints: [
        "Number of nodes is in the range `[1, 1000]`.",
        "`-100 <= Node.val <= 100`"
      ],
      howToThink: [
        "**Reframe as Same Tree in mirror mode:** A tree is symmetric iff `root.left` is a **mirror image** of `root.right`.",
        "**Watch the crossed pointers:** For two nodes `a` and `b` to be mirrors, `a.val == b.val`, `a.left` must mirror `b.right` (outer pair), and `a.right` must mirror `b.left` (inner pair).",
        "**Don't forget:** You cannot just check `isSameTree(left, right)` — `[1, 2, 2, null, 3, null, 3]` has identical left and right subtrees, so it is NOT symmetric!"
      ],
      bruteForce: {
        approach:
          "Record a level-order list (with `null` placeholders) for every layer of the tree, then check whether each layer list reads the same forward and backward using two pointers. Allocating full level arrays with `null` slots wastes space — even on a skewed tree it blows up exponentially if you pad missing subtrees.",
        time: "O(n) (or exponential if padding null children recursively)",
        space: "O(n) extra for level lists",
        code: `import java.util.ArrayList;
import java.util.LinkedList;
import java.util.List;
import java.util.Queue;

class Solution {
    public boolean isSymmetric(TreeNode root) {
        if (root == null) return true;
        Queue<TreeNode> q = new LinkedList<>();
        q.offer(root.left);
        q.offer(root.right);
        while (!q.isEmpty()) {
            int size = q.size();
            List<Integer> level = new ArrayList<>(size);
            for (int i = 0; i < size; i++) {
                TreeNode node = q.poll();
                level.add(node == null ? null : node.val);
                if (node != null) {
                    q.offer(node.left);
                    q.offer(node.right);
                }
            }
            int l = 0, r = level.size() - 1;
            while (l < r) {
                Integer a = level.get(l++), b = level.get(r--);
                if (a == null && b == null) continue;
                if (a == null || b == null || !a.equals(b)) return false;
            }
        }
        return true;
    }
}`
      },
      optimal: {
        approach:
          "Reuse the lockstep dual-pointer DFS from *Same Tree*, comparing `(a.left, b.right)` (outer pair) and `(a.right, b.left)` (inner pair). Start with `isMirror(root.left, root.right)`.",
        time: "O(n) — exits early on first asymmetry",
        space: "O(h) call stack",
        code: `class Solution {
    public boolean isSymmetric(TreeNode root) {
        if (root == null) return true;
        return isMirror(root.left, root.right);
    }

    private boolean isMirror(TreeNode a, TreeNode b) {
        if (a == null && b == null) return true;
        if (a == null || b == null) return false;
        if (a.val != b.val) return false;
        return isMirror(a.left, b.right) && isMirror(a.right, b.left);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Pairing opposite positions directly (`a.left` with `b.right`, `a.right` with `b.left`) removes all level-list allocations and null-padding boilerplate while keeping early short-circuit exit.",
        alternatives: [
          "**Iterative `Queue` of mirror pairs (`O(n)` time, `O(w)` space):** Push `(root.left, root.right)`, poll two at a time, check equality, then enqueue `(a.left, b.right)` and `(a.right, b.left)`. Note: use `LinkedList` (not `ArrayDeque`) because `ArrayDeque` forbids `null` elements!"
        ],
        honestNote:
          "If you write the iterative BFS version in Java, remember that `ArrayDeque.offer(null)` throws a `NullPointerException` — use `LinkedList` whenever you enqueue nullable nodes, or guard nulls before pushing."
      },
      dryRun: {
        setup: "Trace `isMirror(root.left, root.right)` on `[1, 2, 2, 3, 4, 4, 3]`.",
        columns: ["Call", "(a, b)", "Values equal?", "Next pairs checked"],
        rows: [
          ["1", "(2, 2)", "Yes (2 == 2)", "outer `(3, 3)`, inner `(4, 4)`"],
          ["2", "(3, 3)", "Yes (3 == 3)", "`(null, null)` & `(null, null)` → `true`"],
          ["3", "(4, 4)", "Yes (4 == 4)", "`(null, null)` & `(null, null)` → `true`"]
        ],
        result: "All mirror checks succeed. Returns `true`."
      },
      edgeCases: [
        "Single node `[1]` → `isMirror(null, null)` returns `true`.",
        "Same subtree repeated `[1, 2, 2, null, 3, null, 3]` → inner pair checks `(3, null)`, returns `false`.",
        "Matching shape with mismatched values `[1, 2, 2, 3, 4, 3, 4]` → outer pair `(3, 4)` returns `false`."
      ],
      commonMistake:
        "Calling `isMirror(a.left, b.left)` instead of `isMirror(a.left, b.right)` — that checks whether the left and right subtrees are **identical**, not mirrors!"
    },

    /* ========================= QUESTION 277 ========================= */
    {
      number: 277,
      title: "Subtree of Another Tree",
      difficulty: "Easy",
      statement:
        "Given the roots of two binary trees `root` and `subRoot`, return `true` if there is a subtree of `root` with the **same structure and node values** as `subRoot`, and `false` otherwise. A subtree of `root` consists of a node in `root` and **all** of that node's descendants.",
      example:
        "Input:  root = [3, 4, 5, 1, 2], subRoot = [4, 1, 2]\nOutput: true\n\nInput:  root = [3, 4, 5, 1, 2, null, null, null, null, 0], subRoot = [4, 1, 2]\nOutput: false  (node 2 in root has an extra child 0, so it does not match)",
      constraints: [
        "Nodes in `root`: `[1, 2000]`; nodes in `subRoot`: `[1, 1000]`.",
        "`-10^4 <= root.val, subRoot.val <= 10^4`"
      ],
      howToThink: [
        "**Build on Q275 (*Same Tree*):** At every node in `root`, ask: \"Does the subtree rooted right here match `subRoot`?\" If yes, return `true`; otherwise check `root.left` or `root.right`.",
        "**Spot the repeated work:** Comparing `subRoot` against every matching node in `root` can take `O(m * n)` time on trees full of duplicate values (e.g., all `1`s).",
        "**Key insight for `O(m + n)`:** A preorder traversal that records **both** explicit `null` markers (`#`) **and** a delimiter before every node value (`,`) uniquely encodes a tree's structure **and** values! Checking if `subRoot` is a subtree becomes exact substring search — and adding KMP makes it strict `O(m + n)`."
      ],
      bruteForce: {
        approach:
          "Traverse every node of `root` with DFS. At each node, call the `isSameTree(node, subRoot)` helper from Q275. If any call returns `true`, stop early and return `true`.",
        time: "O(m * n) worst case (e.g., all nodes have identical values)",
        space: "O(h_root + h_sub) call stack",
        code: `class Solution {
    public boolean isSubtree(TreeNode root, TreeNode subRoot) {
        if (root == null) return false;
        if (isSameTree(root, subRoot)) return true;
        return isSubtree(root.left, subRoot) || isSubtree(root.right, subRoot);
    }

    private boolean isSameTree(TreeNode p, TreeNode q) {
        if (p == null && q == null) return true;
        if (p == null || q == null) return false;
        if (p.val != q.val) return false;
        return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
    }
}`
      },
      optimal: {
        approach:
          "Serialize both `root` and `subRoot` using preorder DFS with a leading `,` delimiter before every value (so `12` never falsely matches `2`) and `#` for every `null` pointer. Then check whether `pattern` appears in `text` using linear-time KMP matching.",
        time: "O(m + n)",
        space: "O(m + n) for serialized strings and LPS array",
        code: `class Solution {
    public boolean isSubtree(TreeNode root, TreeNode subRoot) {
        StringBuilder text = new StringBuilder();
        StringBuilder pat = new StringBuilder();
        serialize(root, text);
        serialize(subRoot, pat);
        return kmpContains(text.toString(), pat.toString());
    }

    private void serialize(TreeNode node, StringBuilder sb) {
        if (node == null) {
            sb.append(",#");
            return;
        }
        sb.append(',').append(node.val);
        serialize(node.left, sb);
        serialize(node.right, sb);
    }

    private boolean kmpContains(String text, String pat) {
        int m = pat.length();
        int[] lps = new int[m];
        for (int i = 1, len = 0; i < m; ) {
            if (pat.charAt(i) == pat.charAt(len)) {
                lps[i++] = ++len;
            } else if (len > 0) {
                len = lps[len - 1];
            } else {
                lps[i++] = 0;
            }
        }
        for (int i = 0, j = 0; i < text.length(); ) {
            if (text.charAt(i) == pat.charAt(j)) {
                i++;
                j++;
                if (j == m) return true;
            } else if (j > 0) {
                j = lps[j - 1];
            } else {
                i++;
            }
        }
        return false;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Unique preorder serialization + linear-time substring matching removes re-comparing the same subtrees across `root`, lowering worst-case runtime from `O(m * n)` to strict `O(m + n)`.",
        alternatives: [
          "**Direct `isSameTree` at every node (`O(m * n)` time, `O(h)` space):** Zero extra heap strings and super readable — completely fine when constraints are small (`<= 2000` nodes)."
        ],
        honestNote:
          "In a real interview, **write the clean `isSameTree`-at-every-node solution first** (it takes 2 minutes and uses `O(h)` space). Only pull out serialization + KMP when the interviewer asks \"Can you beat `O(m * n)`?\" — and note that `,` before **every** token prevents `\",12\"` from matching `\",2\"`."
      },
      dryRun: {
        setup: "Trace serialization on `root = [12]` and `subRoot = [2]` (classic delimiter trap) plus a real match.",
        columns: ["Case", "Serialized root", "Serialized subRoot", "Match?"],
        rows: [
          ["Trap: `[12]` vs `[2]`", "`,12,#,#`", "`,2,#,#`", "`false` (leading `,` blocks partial match!)"],
          ["Valid: `[3,4,5,1,2]` vs `[4,1,2]`", "`,3,4,1,#,#,2,#,#,5,#,#`", "`,4,1,#,#,2,#,#`", "`true` (exact contiguous slice found!)"],
          ["Extra child on `2`", "`,3,4,1,#,#,2,0,#,#,#,5,#,#`", "`,4,1,#,#,2,#,#`", "`false` (`2` is followed by `,0`, not `,#`)"]
        ],
        result: "Delimiter `,` + null marker `,#` guarantees an exact 1-to-1 match with subtree equality."
      },
      edgeCases: [
        "Values like `12` vs `2` or `-2` vs `2` → leading `,` delimiter ensures tokens never match partially.",
        "`subRoot` is larger than `root` → serialization match cleanly returns `false`.",
        "`root` and `subRoot` are identical trees → returns `true`."
      ],
      commonMistake:
        "Forgetting the leading delimiter (so `\"12##\"` falsely contains `\"2##\"`) or forgetting `null` markers (so `[4, 1, 2]` falsely matches a subtree whose `2` has child `0`)."
    },

    /* ========================= QUESTION 278 ========================= */
    {
      number: 278,
      title: "Diameter of Binary Tree",
      difficulty: "Easy",
      statement:
        "Given the `root` of a binary tree, return the **length of its diameter**. The diameter is the length of the longest path between **any two nodes** in the tree (measured in **number of edges**). This path may or may not pass through the `root`.",
      example:
        "Input:  root = [1, 2, 3, 4, 5]\nOutput: 3\n\nExplanation: The longest path is 4 → 2 → 1 → 3 (or 5 → 2 → 1 → 3), which has 3 edges.",
      constraints: [
        "Number of nodes is in the range `[1, 10^4]`.",
        "`-100 <= Node.val <= 100`"
      ],
      howToThink: [
        "**Notice the difference from max depth:** The diameter is counted in **edges**, and it does NOT have to go through `root` — it can bend inside a deep subtree!",
        "**Think from every node's viewpoint:** If a path **bends at** node `u` (going down into `u.left` and down into `u.right`), its length in edges is simply `leftHeight + rightHeight`!",
        "**Apply the Global Answer Trick (postorder DFS):** Ask each child for its **height** (in nodes, where `null -> 0`). At node `u`, update `maxDiameter = Math.max(maxDiameter, left + right)`, then return **only the taller single branch** `1 + Math.max(left, right)` upward to `u`'s parent."
      ],
      bruteForce: {
        approach:
          "At every node in the tree, call a separate `height()` helper on `node.left` and `node.right` to compute `leftHeight + rightHeight`, then recurse into both children to try them as the bending node. Because `height()` re-walks entire subtrees repeatedly, skewed trees take `O(n²)` time.",
        time: "O(n²) worst case (skewed tree)",
        space: "O(h) call stack",
        code: `class Solution {
    public int diameterOfBinaryTree(TreeNode root) {
        if (root == null) return 0;
        int throughRoot = height(root.left) + height(root.right);
        int inLeft = diameterOfBinaryTree(root.left);
        int inRight = diameterOfBinaryTree(root.right);
        return Math.max(throughRoot, Math.max(inLeft, inRight));
    }

    private int height(TreeNode node) {
        if (node == null) return 0;
        return 1 + Math.max(height(node.left), height(node.right));
    }
}`
      },
      optimal: {
        approach:
          "Run a single bottom-up postorder DFS `height(node)`. Keep an `int[] best = new int[1]` (avoids mutable instance state). At each node, compute `left` and `right` heights, update `best[0] = Math.max(best[0], left + right)`, and return `1 + Math.max(left, right)`.",
        time: "O(n)",
        space: "O(h) call stack",
        code: `class Solution {
    public int diameterOfBinaryTree(TreeNode root) {
        int[] best = new int[1];
        height(root, best);
        return best[0];
    }

    private int height(TreeNode node, int[] best) {
        if (node == null) return 0;
        int left = height(node.left, best);
        int right = height(node.right, best);
        best[0] = Math.max(best[0], left + right); // Path bending at this node
        return 1 + Math.max(left, right);          // Single branch returned to parent
    }
}`
      },
      whyThisPattern: {
        removes:
          "Updating the global best **while** computing heights removes the nested `height()` re-scans at every node, dropping time from `O(n²)` to a single `O(n)` pass.",
        alternatives: [
          "**Return `int[] { height, diameter }` from each recursive call (`O(n)` time, `O(h)` space):** Completely pure (no shared `best` array), slightly more object allocation."
        ],
        honestNote:
          "Double-check the edge count! Here `height(null) = 0` counts **nodes** downward from a child, which equals the exact number of **edges** from `node` down through that child to its farthest leaf. So `left + right` is already the exact edge count!"
      },
      dryRun: {
        setup: "Trace `height(node, best)` on `[1, 2, 3, 4, 5]`.",
        columns: ["Step", "node", "left", "right", "left + right / best[0]", "Returned"],
        rows: [
          ["1", "4", "0", "0", "0 / `0`", "1"],
          ["2", "5", "0", "0", "0 / `0`", "1"],
          ["3", "2", "1", "1", "2 / `2`", "2"],
          ["4", "3", "0", "0", "0 / `2`", "1"],
          ["5", "1", "2", "1", "3 / `3`", "3"]
        ],
        result: "Returns `best[0] = 3`."
      },
      edgeCases: [
        "Single node `[1]` → `left = 0, right = 0`, returns `0` edges.",
        "Diameter does NOT pass through `root` (huge left subtree, tiny right subtree) → `best[0]` captures the deeper bend inside the left subtree.",
        "Skewed chain of 4 nodes → `best[0] = 3` edges."
      ],
      commonMistake:
        "Returning `left + right` upward to the parent instead of `1 + Math.max(left, right)` — a path continuing up to a parent can only pick **one** child branch, never both!"
    },

    /* ========================= QUESTION 279 ========================= */
    {
      number: 279,
      title: "Balanced Binary Tree",
      difficulty: "Easy",
      statement:
        "Given the `root` of a binary tree, determine if it is **height-balanced**. A binary tree is height-balanced if for **every** node in the tree, the heights of its left and right subtrees differ by **at most 1** (`|height(left) - height(right)| <= 1`).",
      example:
        "Input:  root = [3, 9, 20, null, null, 15, 7]\nOutput: true\n\nInput:  root = [1, 2, 2, 3, 3, null, null, 4, 4]\nOutput: false  (left subtree of root has height 3, right has height 1; |3 - 1| = 2 > 1)",
      constraints: [
        "Number of nodes is in the range `[0, 5000]`.",
        "`-10^4 <= Node.val <= 10^4`"
      ],
      howToThink: [
        "**Watch the common misunderstanding:** Checking balance **only at `root`** is NOT enough — a tree can have `|height(root.left) - height(root.right)| <= 1` while a deeper subtree is completely lopsided!",
        "**Spot the brute-force bottleneck:** Calling `height()` top-down at every node recomputes heights over and over (`O(n²)`).",
        "**Use the `-1` sentinel trick (bottom-up postorder):** Have `checkHeight(node)` return the subtree's height **if balanced**, or `-1` **if already unbalanced**. If either child returns `-1` (or `|left - right| > 1`), immediately propagate `-1` upward — single pass `O(n)` with early exit!"
      ],
      bruteForce: {
        approach:
          "At each node, call `height(root.left)` and `height(root.right)` to verify `|left - right| <= 1`, and then recursively call `isBalanced` on both children. Subtree heights get recomputed from scratch at every ancestor level.",
        time: "O(n²) worst case (skewed tree)",
        space: "O(h) call stack",
        code: `class Solution {
    public boolean isBalanced(TreeNode root) {
        if (root == null) return true;
        int left = height(root.left);
        int right = height(root.right);
        if (Math.abs(left - right) > 1) return false;
        return isBalanced(root.left) && isBalanced(root.right);
    }

    private int height(TreeNode node) {
        if (node == null) return 0;
        return 1 + Math.max(height(node.left), height(node.right));
    }
}`
      },
      optimal: {
        approach:
          "Run a single bottom-up postorder DFS `checkHeight(node)` that returns `-1` as soon as any subtree violates `|left - right| <= 1`, and otherwise returns its real height `1 + Math.max(left, right)`. The tree is balanced iff `checkHeight(root) != -1`.",
        time: "O(n)",
        space: "O(h) call stack",
        code: `class Solution {
    public boolean isBalanced(TreeNode root) {
        return checkHeight(root) != -1;
    }

    private int checkHeight(TreeNode node) {
        if (node == null) return 0;

        int left = checkHeight(node.left);
        if (left == -1) return -1;               // Left already unbalanced — stop early

        int right = checkHeight(node.right);
        if (right == -1) return -1;              // Right already unbalanced — stop early

        if (Math.abs(left - right) > 1) return -1;
        return 1 + Math.max(left, right);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Combining balance checking and height calculation into one bottom-up return value (with `-1` as an error sentinel) removes all repeated `height()` calls (`O(n²)` → `O(n)`) and exits immediately upon finding the first imbalanced node.",
        alternatives: [
          "**Global `boolean[] balanced` flag (`O(n)` time, `O(h)` space):** Same idea, just keeps the boolean separate from the return value instead of using `-1`. Equally clean; `-1` allows short-circuiting `checkHeight(node.right)` completely."
        ],
        honestNote:
          "Remember: valid heights are always `>= 0`, so `-1` is completely unambiguous as an \"unbalanced\" sentinel. This exact sentinel pattern shows up repeatedly in bottom-up tree problems."
      },
      dryRun: {
        setup: "Trace `checkHeight` on unbalanced tree `[1, 2, 2, 3, 3, null, null, 4, 4]`.",
        columns: ["Step", "node", "left", "right", "Returned"],
        rows: [
          ["1", "4 (both leaves)", "0", "0", "1"],
          ["2", "3 (left)", "1", "1", "2"],
          ["3", "3 (right)", "0", "0", "1"],
          ["4", "2 (left)", "2", "1", "|2 - 1| <= 1 → 3"],
          ["5", "2 (right)", "0", "0", "1"],
          ["6", "1 (root)", "3", "1", "|3 - 1| = 2 > 1 → **`-1`**"]
        ],
        result: "`checkHeight(root)` returns `-1`, so `isBalanced` returns `false`."
      },
      edgeCases: [
        "Empty tree (`root == null`) → `checkHeight` returns `0 != -1` → `true`.",
        "Single node `[1]` → returns `true`.",
        "Root heights are equal (both 3), yet a child subtree is skewed (`[1, 2, 2, 3, null, null, 3, 4, null, null, 4]`) → child node returns `-1`, which bubbles straight to the root → `false`."
      ],
      commonMistake:
        "Forgetting to check `if (left == -1) return -1;` before computing `Math.abs(left - right)` — comparing `-1` against a valid height `0` gives `|-1 - 0| = 1 <= 1` and silently erases the failure!"
    },

    /* ========================= QUESTION 280 ========================= */
    {
      number: 280,
      title: "Path Sum",
      difficulty: "Easy",
      statement:
        "Given the `root` of a binary tree and an integer `targetSum`, return `true` if the tree has a **root-to-leaf** path such that adding up all the values along the path equals `targetSum`. A **leaf** is a node with **no children** (`left == null && right == null`).",
      example:
        "Input:  root = [5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1], targetSum = 22\nOutput: true\n\nExplanation: The root-to-leaf path 5 → 4 → 11 → 2 sums to 22.",
      constraints: [
        "Number of nodes is in the range `[0, 5000]`.",
        "`-1000 <= Node.val <= 1000`",
        "`-1000 <= targetSum <= 1000`"
      ],
      howToThink: [
        "**Subtract as you go (top-down DFS):** Instead of passing a running sum and comparing against `targetSum`, subtract `root.val` from `targetSum` and ask children for the remaining sum `rem = targetSum - root.val`.",
        "**Watch the leaf trap:** You must check `remaining == 0` **only at a true leaf** (`left == null && right == null`), NEVER at a `null` child pointer!",
        "**Negative numbers exist:** Values can be negative down to `-1000`, so you can NOT prune early when `remaining < 0` — a negative node further down might bring the sum back up."
      ],
      bruteForce: {
        approach:
          "Collect every complete root-to-leaf path as a `List<Integer>` in memory, then iterate through each stored path to compute its sum and check if any equals `targetSum`. Storing all paths wastes extra time and space.",
        time: "O(n²) worst case copying paths",
        space: "O(n²) worst case storing all paths",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public boolean hasPathSum(TreeNode root, int targetSum) {
        if (root == null) return false;
        List<List<Integer>> paths = new ArrayList<>();
        collect(root, new ArrayList<>(), paths);
        for (List<Integer> path : paths) {
            int sum = 0;
            for (int v : path) sum += v;
            if (sum == targetSum) return true;
        }
        return false;
    }

    private void collect(TreeNode node, List<Integer> cur, List<List<Integer>> paths) {
        if (node == null) return;
        cur.add(node.val);
        if (node.left == null && node.right == null) {
            paths.add(new ArrayList<>(cur));
        } else {
            collect(node.left, cur, paths);
            collect(node.right, cur, paths);
        }
        cur.remove(cur.size() - 1);
    }
}`
      },
      optimal: {
        approach:
          "Use top-down DFS subtracting `root.val` from `targetSum` at every step. If `root == null`, return `false`. If `root` is a leaf, return `targetSum == root.val`. Otherwise return `hasPathSum(root.left, rem) || hasPathSum(root.right, rem)`.",
        time: "O(n) — exits early on first valid path",
        space: "O(h) call stack",
        code: `class Solution {
    public boolean hasPathSum(TreeNode root, int targetSum) {
        if (root == null) return false;
        if (root.left == null && root.right == null) {
            return targetSum == root.val;
        }
        int remaining = targetSum - root.val;
        return hasPathSum(root.left, remaining) || hasPathSum(root.right, remaining);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Passing only the single integer `remaining` downward eliminates allocating and copying any path lists, and `||` short-circuits the moment a matching leaf is found.",
        alternatives: [
          "**Iterative DFS/BFS carrying `(node, remaining)` pairs (`O(n)` time, `O(h)` / `O(w)` space):** Avoids recursion stack overflow if the tree is deeply skewed."
        ],
        honestNote:
          "Because we check `targetSum == root.val` directly at the leaf, we never hit the empty-tree bug where `hasPathSum(null, 0)` would falsely return `true`!"
      },
      dryRun: {
        setup: "Trace `hasPathSum(root, 22)` along the winning path `5 → 4 → 11 → 2`.",
        columns: ["Step", "node", "targetSum in", "Leaf?", "Action"],
        rows: [
          ["1", "5", "22", "No", "Recurse left with `22 - 5 = 17`"],
          ["2", "4", "17", "No", "Recurse left with `17 - 4 = 13`"],
          ["3", "11", "13", "No", "Try left `7` (`rem = 2`), then right `2` (`rem = 2`)"],
          ["4", "7", "2", "Yes", "`2 == 7`? `false`"],
          ["5", "2", "2", "Yes", "`2 == 2`? **`true`!** Bubbles up via `||`"]
        ],
        result: "Returns `true` immediately without inspecting the right subtree of `5`."
      },
      edgeCases: [
        "Empty tree with `targetSum = 0` (`root = null, targetSum = 0`) → returns `false` (there is NO root-to-leaf path!).",
        "One-sided tree `[1, 2]` with `targetSum = 1` → node `1` is NOT a leaf, so returns `false`.",
        "Negative values like `[1, -2, -3]` with `targetSum = -1` → finds path `1 → -2`, returns `true`."
      ],
      commonMistake:
        "Returning `targetSum == 0` when `root == null` — that wrongly returns `true` for an empty tree with `targetSum = 0` AND for any internal node that hits its target at a missing child branch."
    },

    /* ========================= QUESTION 281 ========================= */
    {
      number: 281,
      title: "Merge Two Binary Trees",
      difficulty: "Easy",
      statement:
        "You are given two binary trees `root1` and `root2`. Overlay them so that if two nodes overlap at the same position, the merged node's value is the **sum** of their values; otherwise, the non-null node becomes the node in the merged tree. Return the merged tree's root.",
      example:
        "Input:  root1 = [1, 3, 2, 5], root2 = [2, 1, 3, null, 4, null, 7]\nOutput: [3, 4, 5, 5, 4, null, 7]\n\nExplanation: Overlapping roots sum (1+2=3); node 5 has no partner in root2 so it stays 5; nodes 4 and 7 have no partner in root1 so they stay 4 and 7.",
      constraints: [
        "Number of nodes in both trees is in the range `[0, 2000]`.",
        "`-10^4 <= Node.val <= 10^4`"
      ],
      howToThink: [
        "**Walk both trees in lockstep (like Q275 *Same Tree*):** At every position you have `(root1, root2)`.",
        "**Short-circuit when one is `null`:** If `root1 == null`, you don't even need to recurse into `root2`'s subtree — just return `root2` (and vice versa)!",
        "**Ask about mutation:** Confirm with the interviewer whether modifying `root1` in place is allowed (saves allocating new nodes) or if a fresh tree must be returned."
      ],
      bruteForce: {
        approach:
          "Always allocate brand-new `TreeNode` copies even when one tree is already `null` (`cloneTree`), walking every single node of both trees even where they don't overlap.",
        time: "O(n + m) — visits every node of both trees",
        space: "O(n + m) new nodes + O(max(h1, h2)) stack",
        code: `class Solution {
    public TreeNode mergeTrees(TreeNode root1, TreeNode root2) {
        if (root1 == null && root2 == null) return null;
        int val = (root1 != null ? root1.val : 0) + (root2 != null ? root2.val : 0);
        TreeNode node = new TreeNode(val);
        node.left = mergeTrees(root1 != null ? root1.left : null,
                               root2 != null ? root2.left : null);
        node.right = mergeTrees(root1 != null ? root1.right : null,
                                root2 != null ? root2.right : null);
        return node;
    }
}`
      },
      optimal: {
        approach:
          "Merge in place into `root1`: if `root1 == null`, return `root2`; if `root2 == null`, return `root1`. Otherwise add `root2.val` into `root1.val`, recursively attach `root1.left` and `root1.right`, and return `root1`. Non-overlapping subtrees are linked in `O(1)` time without recursing into them!",
        time: "O(min(n, m)) — only visits overlapping positions",
        space: "O(min(h1, h2)) call stack",
        code: `class Solution {
    public TreeNode mergeTrees(TreeNode root1, TreeNode root2) {
        if (root1 == null) return root2;
        if (root2 == null) return root1;

        root1.val += root2.val;
        root1.left = mergeTrees(root1.left, root2.left);
        root1.right = mergeTrees(root1.right, root2.right);
        return root1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Returning the surviving subtree directly when one pointer is `null` avoids cloning or even traversing non-overlapping branches, shrinking work from `O(n + m)` to `O(min(n, m))` with zero extra `TreeNode` allocations.",
        alternatives: [
          "**Iterative `Deque` of node pairs (`O(min(n, m))` time, `O(h)` space):** Pushes `(root1, root2)` and merges `left`/`right` explicitly without recursion.",
          "**Non-mutating copy approach:** Preferred if the caller keeps using `root1` and `root2` separately after merging (note that reusing `root2`'s tail directly shares nodes!)."
        ],
        honestNote:
          "Be sure to flag the subtle aliasing detail: returning `root2` directly attaches `root2`'s existing nodes into `root1`. In production code, ask whether full immutability is needed before reusing subtrees."
      },
      dryRun: {
        setup: "Trace in-place merge on `root1 = [1, 3, 2, 5]`, `root2 = [2, 1, 3, null, 4, null, 7]`.",
        columns: ["Call", "(root1, root2)", "Action / Result"],
        rows: [
          ["1", "(1, 2)", "`root1.val = 3`; recurse left `(3, 1)` and right `(2, 3)`"],
          ["2", "(3, 1)", "`root1.val = 4`; recurse left `(5, null)` and right `(null, 4)`"],
          ["3", "(5, null)", "`root2 == null` → attach `5` directly (no recursion inside!)"],
          ["4", "(null, 4)", "`root1 == null` → attach `4` directly"],
          ["5", "(2, 3)", "`root1.val = 5`; left `(null, null)` → `null`, right `(null, 7)` → `7`"]
        ],
        result: "Returns mutated `root1` with level order `[3, 4, 5, 5, 4, null, 7]`."
      },
      edgeCases: [
        "Both trees empty → returns `null`.",
        "One tree empty (`root1 = null`) → returns `root2` in `O(1)` time.",
        "Trees with completely different shapes → non-overlapping branches attach intact without losing any descendants."
      ],
      commonMistake:
        "Forgetting to assign the recursive return value back (`mergeTrees(root1.left, root2.left);` instead of `root1.left = mergeTrees(root1.left, root2.left);`), which drops any subtrees that existed only in `root2`!"
    },

    /* ========================= QUESTION 282 ========================= */
    {
      number: 282,
      title: "Sum of Left Leaves",
      difficulty: "Easy",
      statement:
        "Given the `root` of a binary tree, return the **sum of all left leaves**. A **leaf** is a node with no children, and a **left leaf** is a leaf that is the **left child** of its parent. (A lone root node is NOT a left leaf.)",
      example:
        "Input:  root = [3, 9, 20, null, null, 15, 7]\nOutput: 24\n\nExplanation: The left leaves are 9 (left child of 3) and 15 (left child of 20). 9 + 15 = 24. Node 7 is a right leaf, so it is excluded.",
      constraints: [
        "Number of nodes is in the range `[1, 1000]`.",
        "`-1000 <= Node.val <= 1000`"
      ],
      howToThink: [
        "**Notice what a node can't know alone:** Standing inside node `9`, you have no parent pointer to tell whether you are a left child or a right child!",
        "**Two super clean ways to solve it:** Either (A) pass a boolean `isLeft` downward (**top-down**), or (B) inspect `node.left` from its **parent** (`node.left != null && isLeaf(node.left)`) and add `node.left.val` right there.",
        "**Watch the single-node root:** Starting with `dfs(root, false)` ensures a lone root `[5]` returns `0`, not `5`."
      ],
      bruteForce: {
        approach:
          "Use BFS storing `(node, isLeft)` wrappers in a queue, collect every left leaf's value into a separate `List<Integer>`, and loop through the list at the end to sum them.",
        time: "O(n)",
        space: "O(n) for queue + collected leaves list",
        code: `import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;

class Solution {
    public int sumOfLeftLeaves(TreeNode root) {
        if (root == null) return 0;
        List<Integer> leftLeaves = new ArrayList<>();
        Queue<TreeNode> nodes = new ArrayDeque<>();
        Queue<Boolean> flags = new ArrayDeque<>();
        nodes.offer(root);
        flags.offer(false);

        while (!nodes.isEmpty()) {
            TreeNode cur = nodes.poll();
            boolean isLeft = flags.poll();
            if (isLeft && cur.left == null && cur.right == null) {
                leftLeaves.add(cur.val);
            }
            if (cur.left != null) { nodes.offer(cur.left); flags.offer(true); }
            if (cur.right != null) { nodes.offer(cur.right); flags.offer(false); }
        }
        int sum = 0;
        for (int v : leftLeaves) sum += v;
        return sum;
    }
}`
      },
      optimal: {
        approach:
          "Use a clean top-down DFS `dfs(node, isLeft)`. If `node == null`, return `0`. If `node` is a leaf, return `isLeft ? node.val : 0`. Otherwise return `dfs(node.left, true) + dfs(node.right, false)`. Start with `dfs(root, false)`.",
        time: "O(n)",
        space: "O(h) call stack (no extra list or queue)",
        code: `class Solution {
    public int sumOfLeftLeaves(TreeNode root) {
        return dfs(root, false);
    }

    private int dfs(TreeNode node, boolean isLeft) {
        if (node == null) return 0;
        if (node.left == null && node.right == null) {
            return isLeft ? node.val : 0;
        }
        return dfs(node.left, true) + dfs(node.right, false);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Passing the `boolean isLeft` flag downward and returning the sum directly removes both the BFS parallel queues and the intermediate list of left leaves.",
        alternatives: [
          "**Parent peek DFS (`O(n)` time, `O(h)` space):** No extra boolean parameter needed — check `if (node.left != null && node.left.left == null && node.left.right == null) sum += node.left.val;`, otherwise recurse left; always recurse right."
        ],
        honestNote:
          "Both `dfs(node, isLeft)` and the parent-peek version are clean `O(n)` / `O(h)` solutions. `isLeft` is easier to read under pressure because leaf logic stays in one single `if` block."
      },
      dryRun: {
        setup: "Trace `dfs(root, false)` on `[3, 9, 20, null, null, 15, 7]`.",
        columns: ["Call", "node", "isLeft", "Leaf?", "Returned"],
        rows: [
          ["1", "3", "false", "No", "`dfs(9, true) + dfs(20, false)`"],
          ["2", "9", "true", "Yes", "`9`"],
          ["3", "20", "false", "No", "`dfs(15, true) + dfs(7, false)`"],
          ["4", "15", "true", "Yes", "`15`"],
          ["5", "7", "false", "Yes", "`0`"]
        ],
        result: "Returns `9 + (15 + 0) = 24`."
      },
      edgeCases: [
        "Single node `[1]` → `dfs(1, false)` is a leaf with `isLeft = false` → returns `0`.",
        "Left child that is NOT a leaf (`[1, 2, null, 3]`) → `2` is skipped, `3` is counted → returns `3`.",
        "All right-skewed chain `[1, null, 2, null, 3]` → no left leaves → returns `0`."
      ],
      commonMistake:
        "Checking only `node.left != null` and adding `node.left.val` without verifying that `node.left` is actually a **leaf** (has no children of its own)!"
    },

    /* ========================= QUESTION 283 ========================= */
    {
      number: 283,
      title: "Leaf-Similar Trees",
      difficulty: "Easy",
      statement:
        "Consider all the leaves of a binary tree from **left to right**. Their values form a **leaf value sequence**. Two binary trees are **leaf-similar** if their leaf value sequences are identical. Given `root1` and `root2`, return `true` if and only if they are leaf-similar.",
      example:
        "Input:  root1 = [3, 5, 1, 6, 2, 9, 8, null, null, 7, 4]\n        root2 = [3, 5, 1, 6, 7, 4, 2, null, null, null, null, null, null, 9, 8]\nOutput: true\n\nExplanation: Both trees have the exact left-to-right leaf sequence [6, 7, 4, 9, 8].",
      constraints: [
        "Number of nodes in each tree is in the range `[1, 200]`.",
        "`0 <= Node.val <= 200`"
      ],
      howToThink: [
        "**Order check:** Preorder, inorder, and postorder ALL visit leaves in exact **left-to-right** order as long as you recurse into `left` before `right`!",
        "**Simple baseline:** Collect both trees' leaves into `List<Integer>` and compare with `leaves1.equals(leaves2)`.",
        "**Interview bonus (lazy streaming):** What if the trees have millions of nodes and the **very first leaf** differs? Maintain two small DFS stacks — yield one leaf at a time from each tree and return `false` the moment two leaves disagree! Space drops from `O(n + m)` to `O(h1 + h2)`."
      ],
      bruteForce: {
        approach:
          "Run a full DFS on `root1` to collect all its leaf values into `leaves1`, run a full DFS on `root2` to collect all its leaf values into `leaves2`, and finally return `leaves1.equals(leaves2)`. Always traverses both entire trees and stores all leaves in memory.",
        time: "O(n + m)",
        space: "O(n + m) for leaf lists (up to n/2 leaves each) + stack",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public boolean leafSimilar(TreeNode root1, TreeNode root2) {
        List<Integer> leaves1 = new ArrayList<>();
        List<Integer> leaves2 = new ArrayList<>();
        collectLeaves(root1, leaves1);
        collectLeaves(root2, leaves2);
        return leaves1.equals(leaves2);
    }

    private void collectLeaves(TreeNode node, List<Integer> out) {
        if (node == null) return;
        if (node.left == null && node.right == null) {
            out.add(node.val);
            return;
        }
        collectLeaves(node.left, out);
        collectLeaves(node.right, out);
    }
}`
      },
      optimal: {
        approach:
          "Use two explicit DFS stacks (`s1`, `s2`) as lazy leaf iterators. Repeatedly advance each stack via `nextLeaf(stack)` (preorder: push `right` then `left`) until a leaf pops. Compare the two leaves immediately; return `false` on any mismatch. At the end, both stacks must be empty.",
        time: "O(n + m) worst case, stops early on first differing leaf",
        space: "O(h1 + h2) — stores only active DFS paths, zero leaf lists",
        code: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public boolean leafSimilar(TreeNode root1, TreeNode root2) {
        Deque<TreeNode> s1 = new ArrayDeque<>();
        Deque<TreeNode> s2 = new ArrayDeque<>();
        if (root1 != null) s1.push(root1);
        if (root2 != null) s2.push(root2);

        while (!s1.isEmpty() && !s2.isEmpty()) {
            if (nextLeaf(s1) != nextLeaf(s2)) {
                return false;
            }
        }
        return s1.isEmpty() && s2.isEmpty();
    }

    private int nextLeaf(Deque<TreeNode> stack) {
        while (true) {
            TreeNode node = stack.pop();
            if (node.right != null) stack.push(node.right);
            if (node.left != null) stack.push(node.left);
            if (node.left == null && node.right == null) {
                return node.val;
            }
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Lazy stack iteration removes the need to store all `n/2 + m/2` leaves in memory and allows immediate early exit when an early leaf differs.",
        alternatives: [
          "**Two `ArrayList` collections (`O(n + m)` time, `O(n + m)` space):** Super concise and completely fine for `n <= 200` — great as a first draft before offering the `O(h)` stack optimization."
        ],
        honestNote:
          "In Java, prefer `List.equals` over concatenating strings without a delimiter (never do `\"12\"` vs `\"1\" + \"2\"`!). And remember in `nextLeaf`, pushing `right` before `left` guarantees left-to-right leaf order."
      },
      dryRun: {
        setup: "Trace lazy `nextLeaf` comparison on `root1 = [1, 2, 3]`, `root2 = [1, 3, 2]`.",
        columns: ["Iter", "nextLeaf(s1)", "nextLeaf(s2)", "Action"],
        rows: [
          ["Init", "s1 = [1]", "s2 = [1]", "Both non-empty → pull first leaves"],
          ["1", "2 (pushed 3, 2; popped 2)", "3 (pushed 2, 3; popped 3)", "`2 != 3` → **return `false`!**"]
        ],
        result: "Returns `false` immediately on the very first leaf without ever touching the remaining leaves."
      },
      edgeCases: [
        "Single-node trees `[1]` and `[1]` → both yield `1`, both stacks empty → `true`.",
        "One tree has a prefix of the other's leaves (`[1, 2]` vs `[1, 2, 3]`) → loop ends when `s1` empties, `s2` is still non-empty → `s1.isEmpty() && s2.isEmpty()` returns `false`.",
        "Different shapes with identical leaf order (`[1, 2, 3]` vs `[9, 2, 3]`) → returns `true`."
      ],
      commonMistake:
        "Using `BFS` instead of `DFS` to find leaves — BFS visits leaves **by depth**, NOT left-to-right! A shallow right leaf would appear before a deep left leaf."
    },

    /* ========================= QUESTION 284 ========================= */
    {
      number: 284,
      title: "Binary Tree Level Order Traversal",
      difficulty: "Medium",
      statement:
        "Given the `root` of a binary tree, return the **level order traversal** of its nodes' values (from left to right, level by level, grouped into one `List<Integer>` per level).",
      example:
        "Input:  root = [3, 9, 20, null, null, 15, 7]\nOutput: [[3], [9, 20], [15, 7]]\n\nExplanation: Level 0 has [3], level 1 has [9, 20], level 2 has [15, 7].",
      constraints: [
        "Number of nodes is in the range `[0, 2000]`.",
        "`-1000 <= Node.val <= 1000`"
      ],
      howToThink: [
        "**This is the foundational BFS template:** Push `root` into a FIFO `Queue<TreeNode>`. On each outer loop iteration, the queue contains **all and only** the nodes of the current level.",
        "**Take a snapshot before popping:** Capture `int size = queue.size();` right before the inner `for` loop — do NOT write `i < queue.size()` because pushing children changes `queue.size()` live!",
        "**Null guard first:** Remember `ArrayDeque` does not allow `null`, so guard `if (root == null) return res;` and only offer non-null children."
      ],
      bruteForce: {
        approach:
          "First compute the tree's total height `h`. Then for each `level = 0..h-1`, run a fresh DFS from `root` to collect only the nodes sitting at that exact depth. Re-walking from the root for every level causes `O(n²)` work on skewed trees.",
        time: "O(n²) worst case (skewed tree)",
        space: "O(h) call stack (excluding output)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        int h = height(root);
        for (int d = 0; d < h; d++) {
            List<Integer> level = new ArrayList<>();
            collectAtDepth(root, d, level);
            res.add(level);
        }
        return res;
    }

    private int height(TreeNode node) {
        if (node == null) return 0;
        return 1 + Math.max(height(node.left), height(node.right));
    }

    private void collectAtDepth(TreeNode node, int d, List<Integer> out) {
        if (node == null) return;
        if (d == 0) { out.add(node.val); return; }
        collectAtDepth(node.left, d - 1, out);
        collectAtDepth(node.right, d - 1, out);
    }
}`
      },
      optimal: {
        approach:
          "Use BFS with an `ArrayDeque<TreeNode>`. Enqueue `root`. While the queue is non-empty, snapshot `int size = queue.size()`, pop exactly `size` nodes into a fresh `level` list, and enqueue each popped node's non-null left and right children.",
        time: "O(n)",
        space: "O(w) queue space (up to n/2 = O(n) on the widest level), excluding output",
        code: `import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;

class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;

        Queue<TreeNode> queue = new ArrayDeque<>();
        queue.offer(root);

        while (!queue.isEmpty()) {
            int size = queue.size(); // Snapshot exact node count for this level
            List<Integer> level = new ArrayList<>(size);
            for (int i = 0; i < size; i++) {
                TreeNode node = queue.poll();
                level.add(node.val);
                if (node.left != null) queue.offer(node.left);
                if (node.right != null) queue.offer(node.right);
            }
            res.add(level);
        }
        return res;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The FIFO queue processes each node **exactly once** in natural level order, eliminating the repeated top-to-bottom DFS sweeps (`O(n²)` → `O(n)`).",
        alternatives: [
          "**Single-pass DFS passing `depth` (`O(n)` time, `O(h)` stack):** Append `node.val` to `res.get(depth)` (creating a new list when `depth == res.size()`). Uses less memory on super wide trees, but BFS is more intuitive for level problems."
        ],
        honestNote:
          "Master this exact 15-line template by heart — *Zigzag Level Order* (Q285), *Right Side View* (Q286), *Next Right Pointers* (Q287), *Max Width* (Q296), and *Distance K* (Q297) all start from this exact skeleton!"
      },
      dryRun: {
        setup: "Trace BFS on `[3, 9, 20, null, null, 15, 7]`.",
        columns: ["Level", "size", "Nodes polled", "Children queued next", "res"],
        rows: [
          ["0", "1", "3", "9, 20", "[[3]]"],
          ["1", "2", "9, 20", "15, 7", "[[3], [9, 20]]"],
          ["2", "2", "15, 7", "(none)", "[[3], [9, 20], [15, 7]]"]
        ],
        result: "Queue is empty. Returns `[[3], [9, 20], [15, 7]]`."
      },
      edgeCases: [
        "Empty tree (`root == null`) → immediately returns `[]`.",
        "Single node `[1]` → returns `[[1]]`.",
        "Skewed chain of 3 nodes → returns `[[1], [2], [3]]` (three lists of size 1)."
      ],
      commonMistake:
        "Writing `for (int i = 0; i < queue.size(); i++)` instead of storing `int size = queue.size();` beforehand — as soon as children are offered, `queue.size()` grows mid-loop and mixes multiple levels into one list!"
    },

    /* ========================= QUESTION 285 ========================= */
    {
      number: 285,
      title: "Binary Tree Zigzag Level Order Traversal",
      difficulty: "Medium",
      statement:
        "Given the `root` of a binary tree, return the **zigzag level order traversal** of its nodes' values: level 0 goes **left to right**, level 1 goes **right to left**, level 2 goes **left to right**, and so on alternating each level.",
      example:
        "Input:  root = [3, 9, 20, null, null, 15, 7]\nOutput: [[3], [20, 9], [15, 7]]\n\nExplanation: Level 0 left→right: [3]; level 1 right→left: [20, 9]; level 2 left→right: [15, 7].",
      constraints: [
        "Number of nodes is in the range `[0, 2000]`.",
        "`-100 <= Node.val <= 100`"
      ],
      howToThink: [
        "**Start from Q284 (*Level Order Traversal*):** Keep the queue processing children strictly left-to-right every single time so you never tangle push/pop order.",
        "**Only flip how you write into the level list:** Maintain a boolean `leftToRight = true`. On even levels write forward (`level[i]`), on odd levels write backward (`level[size - 1 - i]`) — or use a `LinkedList` with `addLast` / `addFirst`.",
        "**Flip the flag once per level** right after the inner `for` loop finishes."
      ],
      bruteForce: {
        approach:
          "Run standard BFS (Q284) to collect every level left-to-right into an `ArrayList`, then call `Collections.reverse(level)` on every odd-indexed level. It works cleanly and is still `O(n)` overall, though it performs an extra reverse pass on half the nodes.",
        time: "O(n) (with extra reversal pass on odd levels)",
        space: "O(w) queue space, excluding output",
        code: `import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Queue;

class Solution {
    public List<List<Integer>> zigzagLevelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> queue = new ArrayDeque<>();
        queue.offer(root);
        boolean reverse = false;

        while (!queue.isEmpty()) {
            int size = queue.size();
            List<Integer> level = new ArrayList<>(size);
            for (int i = 0; i < size; i++) {
                TreeNode node = queue.poll();
                level.add(node.val);
                if (node.left != null) queue.offer(node.left);
                if (node.right != null) queue.offer(node.right);
            }
            if (reverse) Collections.reverse(level);
            res.add(level);
            reverse = !reverse;
        }
        return res;
    }
}`
      },
      optimal: {
        approach:
          "Keep BFS enqueue order fixed (always `left` then `right`). Pre-allocate a fixed-size `Integer[] row = new Integer[size]` (or `LinkedList`), and place each polled value directly at index `leftToRight ? i : (size - 1 - i)`. Convert with `Arrays.asList(row)` and flip `leftToRight` after each level.",
        time: "O(n) — single write per node, no reverse pass",
        space: "O(w) queue space, excluding output",
        code: `import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Queue;

class Solution {
    public List<List<Integer>> zigzagLevelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;

        Queue<TreeNode> queue = new ArrayDeque<>();
        queue.offer(root);
        boolean leftToRight = true;

        while (!queue.isEmpty()) {
            int size = queue.size();
            Integer[] row = new Integer[size];
            for (int i = 0; i < size; i++) {
                TreeNode node = queue.poll();
                int idx = leftToRight ? i : (size - 1 - i);
                row[idx] = node.val;
                if (node.left != null) queue.offer(node.left);
                if (node.right != null) queue.offer(node.right);
            }
            res.add(Arrays.asList(row));
            leftToRight = !leftToRight;
        }
        return res;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Direct index placement (`size - 1 - i`) writes every node straight into its final slot in one pass — no extra reversal step and no fragile changes to BFS queue order.",
        alternatives: [
          "**`Collections.reverse` on odd levels (`O(n)`):** Totally acceptable in interviews if you want slightly simpler code.",
          "**DFS passing `depth` (`O(n)` time, `O(h)` stack):** Append to end on even depths and prepend at index `0` on odd depths (with a `LinkedList` so `addFirst` is `O(1)`)."
        ],
        honestNote:
          "Don't try to achieve zigzag by flipping `if (left) queue.offer(...)` order inside a single FIFO queue — that scrambles the **next** level! Always keep queue insertion order untouched and only flip output placement."
      },
      dryRun: {
        setup: "Trace on `[3, 9, 20, null, null, 15, 7]`.",
        columns: ["Level", "leftToRight", "size", "Writes (idx: val)", "Row added"],
        rows: [
          ["0", "true", "1", "0: 3", "[3]"],
          ["1", "false", "2", "1: 9, 0: 20", "[20, 9]"],
          ["2", "true", "2", "0: 15, 1: 7", "[15, 7]"]
        ],
        result: "Returns `[[3], [20, 9], [15, 7]]`."
      },
      edgeCases: [
        "Empty tree (`root == null`) → returns `[]`.",
        "Single node `[1]` → returns `[[1]]`.",
        "Deep unbalanced tree where level 2 has children only under the leftmost node → fixed queue order preserves exact zigzag alignment across sparse levels."
      ],
      commonMistake:
        "Using `ArrayList.add(0, node.val)` on odd levels instead of pre-sized indexing or `LinkedList.addFirst` — inserting at index 0 of an `ArrayList` shifts elements and turns a wide level into `O(n²)` work."
    },

    /* ========================= QUESTION 286 ========================= */
    {
      number: 286,
      title: "Binary Tree Right Side View",
      difficulty: "Medium",
      statement:
        "Given the `root` of a binary tree, imagine yourself standing on the **right side** of it. Return the values of the nodes you can see ordered from **top to bottom** (i.e., the **rightmost** node at every depth level).",
      example:
        "Input:  root = [1, 2, 3, null, 5, null, 4]\nOutput: [1, 3, 4]\n\nExplanation: At depth 0 see 1, at depth 1 see 3, at depth 2 see 4. Note that if 3 and 4 didn't exist, you would see 2 and 5 from the left subtree!",
      constraints: [
        "Number of nodes is in the range `[0, 100]`.",
        "`-100 <= Node.val <= 100`"
      ],
      howToThink: [
        "**Don't fall for the greedy trap!** Walking only `root = root.right` completely fails when the left subtree is deeper than the right subtree — nodes sticking out below the right subtree are still visible from the right!",
        "**BFS view:** At every level of Q284 (*Level Order Traversal*), the visible node is simply the **last** node in the level (`i == size - 1`).",
        "**DFS view (space saver):** Visit **`right` BEFORE `left`** (`Root → Right → Left`), passing `depth`. The **first** time you ever reach a given `depth` (`depth == res.size()`), that node is guaranteed to be the rightmost node at that depth!"
      ],
      bruteForce: {
        approach:
          "Run full BFS level-order traversal (Q284), storing every single level's full list of values into a `List<List<Integer>>`, then loop through those lists and extract the last element of each.",
        time: "O(n)",
        space: "O(n) for storing every node in nested level lists",
        code: `import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;

class Solution {
    public List<Integer> rightSideView(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> queue = new ArrayDeque<>();
        queue.offer(root);

        while (!queue.isEmpty()) {
            int size = queue.size();
            List<Integer> level = new ArrayList<>(size);
            for (int i = 0; i < size; i++) {
                TreeNode node = queue.poll();
                level.add(node.val);
                if (node.left != null) queue.offer(node.left);
                if (node.right != null) queue.offer(node.right);
            }
            res.add(level.get(level.size() - 1));
        }
        return res;
    }
}`
      },
      optimal: {
        approach:
          "Use reverse preorder DFS (`Root → Right → Left`) carrying `depth`. Because we always explore the right child before the left child, the very first node encountered at each `depth` (when `depth == res.size()`) is the rightmost node at that depth — append it to `res`.",
        time: "O(n)",
        space: "O(h) call stack (O(log n) on balanced trees vs O(n) for BFS queue!)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> rightSideView(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        dfs(root, 0, res);
        return res;
    }

    private void dfs(TreeNode node, int depth, List<Integer> res) {
        if (node == null) return;
        if (depth == res.size()) {
            res.add(node.val); // First visit to this depth (from the right!)
        }
        dfs(node.right, depth + 1, res);
        dfs(node.left, depth + 1, res);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Reverse preorder DFS removes both the BFS queue and all per-level list allocations, cutting extra space on a balanced tree from `O(n)` down to `O(log n)` while still checking every depth accurately.",
        alternatives: [
          "**BFS saving only `i == size - 1` (`O(n)` time, `O(w)` space):** Avoids recursion depth risk on a skewed tree and only stores the queue — just skip building the `level` list."
        ],
        honestNote:
          "Notice the exact symmetry: changing `dfs(right)` before `dfs(left)` to `dfs(left)` before `dfs(right)` instantly solves **Left Side View**!"
      },
      dryRun: {
        setup: "Trace reverse preorder DFS on `[1, 2, 3, null, 5]` (where left subtree is deeper than right!).",
        columns: ["Call", "node", "depth", "res.size()", "Action / res"],
        rows: [
          ["1", "1", "0", "0", "Match → add `1` (`[1]`), go right to `3`"],
          ["2", "3", "1", "1", "Match → add `3` (`[1, 3]`), children `null`"],
          ["3", "2", "1", "2", "1 != 2 → skip `2`, go right to `5`"],
          ["4", "5", "2", "2", "Match → add `5` (`[1, 3, 5]`)"]
        ],
        result: "Returns `[1, 3, 5]` — correctly sees node `5` peeking out under `3`!"
      },
      edgeCases: [
        "Empty tree (`root == null`) → returns `[]`.",
        "Single node `[1]` → returns `[1]`.",
        "Left-skewed tree `[1, 2, null, 3]` → returns `[1, 2, 3]` (every node is visible from the right!)."
      ],
      commonMistake:
        "Simply following `curr = curr.right` in a `while` loop — fails whenever the left subtree extends deeper than the right subtree."
    },

    /* ========================= QUESTION 287 ========================= */
    {
      number: 287,
      title: "Populating Next Right Pointers in Each Node",
      difficulty: "Medium",
      statement:
        "You are given a **perfect binary tree** where all leaves are on the same level and every parent has two children. Each `Node` has `val`, `left`, `right`, and `next` (initially `null`). Populate every `next` pointer to point to its **next right node** on the same level, or `null` if there is none.",
      example:
        "Input:  root = [1, 2, 3, 4, 5, 6, 7]\nOutput: 1->null, 2->3->null, 4->5->6->7->null\n\nExplanation: Every node links horizontally to the node immediately to its right on the same level.",
      constraints: [
        "Number of nodes is in the range `[0, 2^12 - 1]`.",
        "Input is a **perfect** binary tree.",
        "`-1000 <= Node.val <= 1000`",
        "Follow-up: Use `O(1)` extra space (implicit recursion stack counts as constant if allowed, or write iteratively for true `O(1)`)."
      ],
      howToThink: [
        "**First working idea (BFS):** Standard level-order traversal (Q284). Inside each level loop, set `node.next = (i < size - 1) ? queue.peek() : null` — takes `O(n)` time and `O(w)` queue space.",
        "**Spot the `O(1)` space insight:** Once level `L`'s `next` pointers are already connected, level `L` IS a **linked list**! Walk across level `L` using `curr = curr.next` to stitch **all** `next` pointers on level `L + 1` — zero queue needed!",
        "**Two tiny wiring lines per parent:** (1) `curr.left.next = curr.right` (same parent), and (2) if `curr.next != null`, `curr.right.next = curr.next.left` (bridge across adjacent parents!)."
      ],
      bruteForce: {
        approach:
          "Run BFS level-order traversal with a `Queue<Node>`. For each level of `size` nodes, connect each popped node's `next` pointer to `queue.peek()` (except the last node in the level, which stays `null`). Uses `O(n)` extra queue memory on the bottom layer.",
        time: "O(n)",
        space: "O(w) = O(n) queue space",
        code: `import java.util.ArrayDeque;
import java.util.Queue;

class Solution {
    public Node connect(Node root) {
        if (root == null) return null;
        Queue<Node> queue = new ArrayDeque<>();
        queue.offer(root);

        while (!queue.isEmpty()) {
            int size = queue.size();
            for (int i = 0; i < size; i++) {
                Node node = queue.poll();
                if (i < size - 1) {
                    node.next = queue.peek();
                }
                if (node.left != null) queue.offer(node.left);
                if (node.right != null) queue.offer(node.right);
            }
        }
        return root;
    }
}`
      },
      optimal: {
        approach:
          "Keep `leftmost` pointing to the first node of the current level. While `leftmost.left != null`, sweep across the level with `curr = leftmost`: link `curr.left.next = curr.right`, and if `curr.next != null`, bridge `curr.right.next = curr.next.left`. Advance `leftmost = leftmost.left` to drop one level down.",
        time: "O(n)",
        space: "O(1) — truly iterative, zero queue, zero recursion stack",
        code: `class Solution {
    public Node connect(Node root) {
        if (root == null) return null;
        Node leftmost = root;

        while (leftmost.left != null) {
            Node curr = leftmost;
            while (curr != null) {
                curr.left.next = curr.right;         // Connect siblings
                if (curr.next != null) {
                    curr.right.next = curr.next.left; // Bridge cousins
                }
                curr = curr.next;                    // Move right across current level
            }
            leftmost = leftmost.left;                // Drop to next level
        }
        return root;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Reusing the already-wired `next` pointers on the parent level turns level traversal into a simple linked-list walk, completely eliminating the `O(n)` BFS queue.",
        alternatives: [
          "**BFS queue (`O(n)` time, `O(n)` space):** Works on **any** binary tree (even non-perfect ones) without changing a single line!"
        ],
        honestNote:
          "**Common interview follow-up (non-perfect trees, LC 117):** If children can be missing, replace the two hard-coded assignments with a `Node dummy = new Node(0), tail = dummy;` cursor while walking `curr` across the current level: append `curr.left` (if non-null) and `curr.right` (if non-null) to `tail`, then set `leftmost = dummy.next`. Still `O(n)` time and `O(1)` space!"
      },
      dryRun: {
        setup: "Trace `O(1)`-space pointer wiring on perfect tree `[1, 2, 3, 4, 5, 6, 7]`.",
        columns: ["leftmost", "curr", "Wiring performed"],
        rows: [
          ["1", "1", "`2.next = 3` (`curr.next == null`, no bridge)"],
          ["2", "2", "`4.next = 5`, bridge `5.next = 3.left (6)`"],
          ["2", "3", "`6.next = 7` (`curr.next == null`, no bridge)"],
          ["4", "—", "`4.left == null` → outer loop stops"]
        ],
        result: "Returns `root` with `1→null`, `2→3→null`, `4→5→6→7→null`."
      },
      edgeCases: [
        "Empty tree (`root == null`) → returns `null`.",
        "Single node `[1]` → `leftmost.left == null`, loop skipped, `1.next` stays `null`.",
        "Rightmost node at every level → `curr.next == null`, so its `next` stays `null`."
      ],
      commonMistake:
        "Linking `curr.left.next = curr.right` and forgetting the cross-parent bridge `curr.right.next = curr.next.left` — leaving `5.next` as `null` instead of pointing to `6`."
    },

    /* ========================= QUESTION 288 ========================= */
    {
      number: 288,
      title: "Count Good Nodes in Binary Tree",
      difficulty: "Medium",
      statement:
        "Given a binary tree `root`, a node `X` is named **good** if in the path from `root` to `X` there are **no nodes with a value strictly greater than `X.val`**. Return the total number of good nodes in the binary tree.",
      example:
        "Input:  root = [3, 1, 4, 3, null, 1, 5]\nOutput: 4\n\nExplanation: Good nodes are root 3, left-left 3 (path 3→1→3 has max 3), right 4 (path 3→4), and right-right 5 (path 3→4→5). Node 1 on both sides is blocked by ancestor 3 or 4.",
      constraints: [
        "Number of nodes is in the range `[1, 10^5]`.",
        "`-10^4 <= Node.val <= 10^4`"
      ],
      howToThink: [
        "**Compress the path history into one number:** To test if `X` is good, you do NOT need the entire list of ancestors — you only need the **maximum value seen on the path from `root` down to `X`'s parent**!",
        "**Top-down DFS:** Pass `maxSoFar` downward. If `node.val >= maxSoFar` (notice **`>=`**, equal values ARE good!), count `1`, update `maxSoFar = node.val`, and add the counts returned from `left` and `right`.",
        "**Initial value:** Start with `dfs(root, root.val)` (safe because constraints guarantee `n >= 1`, and also avoids issues with negative values vs initializing to `0`!)."
      ],
      bruteForce: {
        approach:
          "Carry the entire ancestor path `List<Integer>` down with backtracking. At every node, linearly scan all ancestors in the list to check if any ancestor has value `> node.val`. Scanning the ancestor path at every node makes skewed trees `O(n²)`.",
        time: "O(n²) worst case (skewed tree)",
        space: "O(h) for path list + call stack",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public int goodNodes(TreeNode root) {
        return dfs(root, new ArrayList<>());
    }

    private int dfs(TreeNode node, List<Integer> path) {
        if (node == null) return 0;
        boolean good = true;
        for (int anc : path) {
            if (anc > node.val) { good = false; break; }
        }
        path.add(node.val);
        int count = (good ? 1 : 0) + dfs(node.left, path) + dfs(node.right, path);
        path.remove(path.size() - 1);
        return count;
    }
}`
      },
      optimal: {
        approach:
          "Pass a single `int maxSoFar` parameter down through top-down DFS. Because `int` is passed by value in Java, returning from the left subtree automatically restores the parent's `maxSoFar` for the right subtree — zero manual backtracking needed!",
        time: "O(n)",
        space: "O(h) call stack",
        code: `class Solution {
    public int goodNodes(TreeNode root) {
        if (root == null) return 0;
        return dfs(root, root.val);
    }

    private int dfs(TreeNode node, int maxSoFar) {
        if (node == null) return 0;
        int good = 0;
        if (node.val >= maxSoFar) {
            good = 1;
            maxSoFar = node.val;
        }
        return good + dfs(node.left, maxSoFar) + dfs(node.right, maxSoFar);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Summarizing the entire ancestor path into a single `int maxSoFar` eliminates the ancestor list and linear scan at every node (`O(n²)` → `O(n)`).",
        alternatives: [
          "**Iterative DFS/BFS carrying `(node, maxSoFar)` (`O(n)` time, `O(h)`/`O(w)` space):** Avoids recursion stack overflow if the tree is a `10^5`-node skewed chain."
        ],
        honestNote:
          "Never initialize `maxSoFar` to `0`! Node values can be negative (down to `-10^4`). Starting with `root.val` (or `Integer.MIN_VALUE`) handles all-negative trees effortlessly."
      },
      dryRun: {
        setup: "Trace `dfs(node, maxSoFar)` on `[3, 1, 4, 3, null, 1, 5]`.",
        columns: ["Call", "node", "maxSoFar in", "Good?", "next max"],
        rows: [
          ["1", "3 (root)", "3", "Yes (`3 >= 3`) → +1", "3"],
          ["2", "1 (left)", "3", "No (`1 < 3`)", "3"],
          ["3", "3 (left-left)", "3", "Yes (`3 >= 3`) → +1", "3"],
          ["4", "4 (right)", "3", "Yes (`4 >= 3`) → +1", "4"],
          ["5", "1 (right-left)", "4", "No (`1 < 4`)", "4"],
          ["6", "5 (right-right)", "4", "Yes (`5 >= 4`) → +1", "5"]
        ],
        result: "Total good nodes = `1 + 0 + 1 + 1 + 0 + 1 = 4`."
      },
      edgeCases: [
        "All negative nodes (`[-5, -2, -10]`) → `-5` and `-2` are good → returns `2`.",
        "Duplicate values equal to ancestor (`[3, 3, 3]`) → all `3`s are good (`>=`, not `>`) → returns `3`.",
        "Single node `[1]` → always good → returns `1`."
      ],
      commonMistake:
        "Using strict `>` instead of `>=` (misses equal-value good nodes), or initializing `maxSoFar = 0` (fails when `root.val` is negative)."
    },

    /* ========================= QUESTION 289 ========================= */
    {
      number: 289,
      title: "Path Sum II",
      difficulty: "Medium",
      statement:
        "Given the `root` of a binary tree and an integer `targetSum`, return **all root-to-leaf paths** where the sum of the node values in the path equals `targetSum`. Each path should be returned as a list of node values.",
      example:
        "Input:  root = [5, 4, 8, 11, null, 13, 4, 7, 2, null, null, 5, 1], targetSum = 22\nOutput: [[5, 4, 11, 2], [5, 8, 4, 5]]\n\nExplanation: Both root-to-leaf paths sum to 22.",
      constraints: [
        "Number of nodes is in the range `[0, 5000]`.",
        "`-1000 <= Node.val <= 1000`",
        "`-1000 <= targetSum <= 1000`"
      ],
      howToThink: [
        "**Extend Q280 (*Path Sum*) with backtracking:** Instead of returning a boolean, keep a single mutable `List<Integer> path` tracking your current path from `root` down to `node`.",
        "**Copy ONLY when saving a match:** When you hit a leaf with `remaining == node.val`, snapshot it via `res.add(new ArrayList<>(path))` — never do `res.add(path)` directly or later backtracking will wipe it empty!",
        "**Always undo on exit:** Call `path.remove(path.size() - 1);` at the very end of the call so the parent's sibling branch starts with a clean path."
      ],
      bruteForce: {
        approach:
          "Copy the entire path into a brand-new `ArrayList<>(path)` on **every single recursive step** (even when going down dead-end branches that never match). That wastes time and memory copying lists at every node.",
        time: "O(n²) — copies a path list at every node",
        space: "O(n²) intermediate copied lists",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<List<Integer>> pathSum(TreeNode root, int targetSum) {
        List<List<Integer>> res = new ArrayList<>();
        dfs(root, targetSum, new ArrayList<>(), res);
        return res;
    }

    private void dfs(TreeNode node, int rem, List<Integer> path, List<List<Integer>> res) {
        if (node == null) return;
        List<Integer> next = new ArrayList<>(path); // Wasteful copy at every node
        next.add(node.val);
        if (node.left == null && node.right == null && rem == node.val) {
            res.add(next);
            return;
        }
        dfs(node.left, rem - node.val, next, res);
        dfs(node.right, rem - node.val, next, res);
    }
}`
      },
      optimal: {
        approach:
          "Use DFS + **backtracking** on one shared `List<Integer> path`. Add `node.val` on entry; if `node` is a leaf and `remaining == node.val`, add a snapshot `new ArrayList<>(path)` to `res`; otherwise recurse left and right; finally remove the last element before returning.",
        time: "O(n) traversal + O(k * h) to copy k matching paths (O(n²) worst case if every leaf matches)",
        space: "O(h) active path + call stack, excluding output list",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<List<Integer>> pathSum(TreeNode root, int targetSum) {
        List<List<Integer>> res = new ArrayList<>();
        dfs(root, targetSum, new ArrayList<>(), res);
        return res;
    }

    private void dfs(TreeNode node, int remaining, List<Integer> path, List<List<Integer>> res) {
        if (node == null) return;

        path.add(node.val);                                      // Choose
        if (node.left == null && node.right == null && remaining == node.val) {
            res.add(new ArrayList<>(path));                      // Snapshot matching path
        } else {
            dfs(node.left, remaining - node.val, path, res);     // Explore left
            dfs(node.right, remaining - node.val, path, res);    // Explore right
        }
        path.remove(path.size() - 1);                            // Backtrack (always runs!)
    }
}`
      },
      whyThisPattern: {
        removes:
          "Reusing one shared `path` with backtracking removes creating a brand-new list copy at every non-matching node — we only allocate a copy when a leaf actually matches `targetSum`.",
        alternatives: [
          "**Iterative DFS/BFS storing path copies:** Possible, though noticeably clunkier and uses more memory."
        ],
        honestNote:
          "Notice the **`if / else` + single `path.remove(...)` at the bottom**! Putting an early `return;` inside the leaf `if` block without calling `path.remove(...)` first is the #1 backtracking bug in interviews — placing it inside `if/else` guarantees cleanup always executes."
      },
      dryRun: {
        setup: "Trace on `[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, 5, 1]`, `targetSum = 22`.",
        columns: ["Step", "node", "rem", "path after add", "Action"],
        rows: [
          ["1", "5 → 4 → 11", "22 → 17 → 13", "[5, 4, 11]", "Explore left `7` (`rem = 2`), then right `2` (`rem = 2`)"],
          ["2", "7", "2", "[5, 4, 11, 7]", "Leaf, `2 != 7` → pop `7`"],
          ["3", "2", "2", "[5, 4, 11, 2]", "Leaf, `2 == 2` → **snapshot `[5, 4, 11, 2]`**, pop `2`"],
          ["4", "backtrack", "—", "[5]", "Pop `11`, `4`; explore right `8` (`rem = 17`)"],
          ["5", "8 → 4 → 5", "17 → 9 → 5", "[5, 8, 4, 5]", "Leaf, `5 == 5` → **snapshot `[5, 8, 4, 5]`**, unwind"]
        ],
        result: "Returns `[[5, 4, 11, 2], [5, 8, 4, 5]]`."
      },
      edgeCases: [
        "Empty tree (`root == null`) → returns `[]`.",
        "Negative values can cancel earlier positives — do NOT prune when `remaining < 0`.",
        "All paths fail → returns `[]` and leaves `path` completely empty after unwinding."
      ],
      commonMistake:
        "Writing `res.add(path);` instead of `res.add(new ArrayList<>(path));` (every saved entry ends up empty `[]` after backtracking!) or returning early from the leaf match before popping `node.val`."
    },

    /* ========================= QUESTION 290 ========================= */
    {
      number: 290,
      title: "Path Sum III",
      difficulty: "Medium",
      statement:
        "Given the `root` of a binary tree and an integer `targetSum`, return the **number of paths** where the sum of values along the path equals `targetSum`. A path does **not** need to start at the root or end at a leaf, but it must go **downwards** (strictly from parent nodes to child nodes).",
      example:
        "Input:  root = [10, 5, -3, 3, 2, null, 11, 3, -2, null, 1], targetSum = 8\nOutput: 3\n\nExplanation: The 3 downward paths summing to 8 are: [5, 3], [5, 2, 1], and [-3, 11].",
      constraints: [
        "Number of nodes is in the range `[0, 1000]`.",
        "`-10^9 <= Node.val <= 10^9`",
        "`-1000 <= targetSum <= 1000`"
      ],
      howToThink: [
        "**Combine two chapters you already know!** Every downward root-to-node path is literally a **1D array** of numbers — and counting subarrays summing to `targetSum` is **Prefix Sum + HashMap (Chapter 4)**!",
        "**Recall the subarray formula:** If running sum from `root` to `node` is `currSum`, then any ancestor prefix with sum `currSum - targetSum` creates a valid downward path ending right at `node`!",
        "**Crucial tree twist (backtracking):** As you finish a node and return to its parent, **decrement** `prefixCount.get(currSum)` by 1! Otherwise a sibling subtree would falsely pair with a prefix from an unrelated branch.",
        "**Overflow guard:** Node values hit `10^9` across `1000` nodes → sums can reach `10^12`, overflowing 32-bit `int`! Use **`long`** for `currSum` and the map keys."
      ],
      bruteForce: {
        approach:
          "Run two nested DFS functions: an outer DFS visits every node `u` as a potential **starting point**, and an inner DFS walks downward from `u` counting how many downward paths starting at `u` hit `targetSum`.",
        time: "O(n²) worst case (skewed tree)",
        space: "O(h) call stack",
        code: `class Solution {
    public int pathSum(TreeNode root, int targetSum) {
        if (root == null) return 0;
        return countFrom(root, targetSum)
             + pathSum(root.left, targetSum)
             + pathSum(root.right, targetSum);
    }

    private int countFrom(TreeNode node, long remaining) {
        if (node == null) return 0;
        int count = (node.val == remaining) ? 1 : 0;
        count += countFrom(node.left, remaining - node.val);
        count += countFrom(node.right, remaining - node.val);
        return count;
    }
}`
      },
      optimal: {
        approach:
          "Combine **Prefix Sum + `HashMap<Long, Integer>` (Ch 4)** with **Tree DFS + backtracking (Ch 12)**. Seed `prefixCount.put(0L, 1)` for paths starting at `root`. At each node, add `node.val` to `currSum`, add `prefixCount.getOrDefault(currSum - targetSum, 0)` to `count`, increment `currSum` in the map, recurse on children, then **decrement** `currSum` in the map on return.",
        time: "O(n) average",
        space: "O(n) for prefix sum HashMap + O(h) call stack",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int pathSum(TreeNode root, int targetSum) {
        Map<Long, Integer> prefixCount = new HashMap<>();
        prefixCount.put(0L, 1); // Empty prefix before root
        return dfs(root, 0L, targetSum, prefixCount);
    }

    private int dfs(TreeNode node, long currSum, int targetSum, Map<Long, Integer> prefixCount) {
        if (node == null) return 0;

        currSum += node.val;
        int count = prefixCount.getOrDefault(currSum - targetSum, 0);

        prefixCount.put(currSum, prefixCount.getOrDefault(currSum, 0) + 1);
        count += dfs(node.left, currSum, targetSum, prefixCount);
        count += dfs(node.right, currSum, targetSum, prefixCount);
        prefixCount.put(currSum, prefixCount.get(currSum) - 1); // Backtrack!

        return count;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Prefix Sum + HashMap replaces the inner downward DFS from every single ancestor with an `O(1)` average lookup, dropping total time from `O(n²)` to `O(n)`.",
        alternatives: [
          "**Nested DFS (`O(n²)` time, `O(h)` space):** Acceptable as a quick brute force when `n <= 1000`, and uses zero HashMap memory, but interviewers almost always push for the `O(n)` prefix-sum upgrade."
        ],
        honestNote:
          "This is a classic \"pattern combination\" interview favorite: **Ch 4 (Prefix Sum + HashMap) + Ch 12 (Tree DFS + Backtracking)**. Remember the 3 gotchas: (1) seed `0L -> 1`, (2) query **before** inserting `currSum` (handles `targetSum = 0`!), and (3) decrement on backtrack."
      },
      dryRun: {
        setup: "Trace along path `10 → 5 → 3` and `10 → -3 → 11` with `targetSum = 8` (`map = {0: 1}`).",
        columns: ["node", "currSum", "need (currSum - 8)", "Hits added", "map updated"],
        rows: [
          ["10", "10", "2", "0", "{0:1, 10:1}"],
          ["5", "15", "7", "0", "{0:1, 10:1, 15:1}"],
          ["3", "18", "10", "**+1** (path `5→3`)", "Add `18:1`, recurse, then remove `18`"],
          ["back to 10", "10", "—", "—", "`15`, `18`, etc. all decremented back to `0`!"],
          ["-3", "7", "-1", "0", "{0:1, 10:1, 7:1}"],
          ["11", "18", "10", "**+1** (path `-3→11`)", "Also finds `5→2→1` on left side → total `3`"]
        ],
        result: "Returns `3`."
      },
      edgeCases: [
        "Huge node values (`10^9` repeated) → using `long` prevents silent 32-bit `int` overflow!",
        "`targetSum = 0` → querying `currSum - 0` **before** putting `currSum` into the map prevents counting an empty 0-node path.",
        "Empty tree (`root == null`) → returns `0`."
      ],
      commonMistake:
        "Forgetting to decrement `prefixCount` when backtracking out of a node — causes paths that jump sideways across cousin branches (invalid!) to be counted — OR using `int` instead of `long` for `currSum`."
    },

    /* ========================= QUESTION 291 ========================= */
    {
      number: 291,
      title: "Sum Root to Leaf Numbers",
      difficulty: "Medium",
      statement:
        "You are given the `root` of a binary tree containing digits from `0` to `9` only. Each **root-to-leaf path** represents a number formed by concatenating its digits (e.g., `1 → 2 → 3` represents `123`). Return the **total sum of all root-to-leaf numbers**.",
      example:
        "Input:  root = [4, 9, 0, 5, 1]\nOutput: 1026\n\nExplanation: Paths are 4→9→5 (495), 4→9→1 (491), and 4→0 (40). 495 + 491 + 40 = 1026.",
      constraints: [
        "Number of nodes is in the range `[1, 1000]`.",
        "`0 <= Node.val <= 9`",
        "Tree depth does not exceed `10` (answers fit in a 32-bit signed `int`)."
      ],
      howToThink: [
        "**Build the number on the fly (top-down):** Moving from parent to child simply shifts previous digits one place left: `nextNum = currNum * 10 + node.val`!",
        "**Leaf base check:** Only return `nextNum` when `node.left == null && node.right == null` (a true leaf). Otherwise sum the results of both children.",
        "**Zero string overhead:** No `StringBuilder`, no `Integer.parseInt`, no backtracking needed because `int` is passed by value."
      ],
      bruteForce: {
        approach:
          "Use DFS with backtracking to maintain a `StringBuilder` of digit characters along the current path, then call `Integer.parseInt(sb.toString())` at each leaf and add it to the total. Extra string allocations and parsing overhead on every leaf.",
        time: "O(n * h) for parsing digits at leaves",
        space: "O(h) for StringBuilder + call stack",
        code: `class Solution {
    public int sumNumbers(TreeNode root) {
        return dfs(root, new StringBuilder());
    }

    private int dfs(TreeNode node, StringBuilder sb) {
        if (node == null) return 0;
        sb.append(node.val);
        int sum;
        if (node.left == null && node.right == null) {
            sum = Integer.parseInt(sb.toString());
        } else {
            sum = dfs(node.left, sb) + dfs(node.right, sb);
        }
        sb.deleteCharAt(sb.length() - 1);
        return sum;
    }
}`
      },
      optimal: {
        approach:
          "Use top-down DFS passing `int curr` down the tree. At each node compute `curr = curr * 10 + node.val`. If `node` is a leaf, return `curr`. Otherwise return `dfs(node.left, curr) + dfs(node.right, curr)`.",
        time: "O(n)",
        space: "O(h) call stack (zero extra heap allocations)",
        code: `class Solution {
    public int sumNumbers(TreeNode root) {
        return dfs(root, 0);
    }

    private int dfs(TreeNode node, int curr) {
        if (node == null) return 0;
        curr = curr * 10 + node.val;
        if (node.left == null && node.right == null) {
            return curr; // Complete root-to-leaf number
        }
        return dfs(node.left, curr) + dfs(node.right, curr);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Arithmetic rolling (`curr * 10 + node.val`) removes all `StringBuilder` backtracking and `Integer.parseInt` work at every leaf, reducing time to strict `O(n)` with clean 8-line code.",
        alternatives: [
          "**BFS queue carrying `(node, runningNumber)` (`O(n)` time, `O(w)` space):** Iterative option if you want to avoid recursion."
        ],
        honestNote:
          "Leading zeros (like path `0 → 4 → 2`) work automatically with arithmetic: `0*10 + 0 = 0`, `0*10 + 4 = 4`, `4*10 + 2 = 42`."
      },
      dryRun: {
        setup: "Trace `dfs(root, 0)` on `[4, 9, 0, 5, 1]`.",
        columns: ["Call", "node", "curr in", "curr = curr*10+val", "Leaf? / Return"],
        rows: [
          ["1", "4", "0", "4", "No → left `9` + right `0`"],
          ["2", "9", "4", "49", "No → left `5` + right `1`"],
          ["3", "5", "49", "495", "Yes → return `495`"],
          ["4", "1", "49", "491", "Yes → return `491`"],
          ["5", "0", "4", "40", "Yes → return `40`"]
        ],
        result: "Returns `(495 + 491) + 40 = 1026`."
      },
      edgeCases: [
        "Single node `[7]` → `0 * 10 + 7 = 7`, leaf → returns `7`.",
        "Node with value `0` as a leaf (`[4, 0]`) → `40` (still counts the trailing zero!).",
        "Node with only one child (`[1, 2, null]`) → `1` is NOT a leaf; `dfs(null, 1)` returns `0`, `dfs(2, 1)` returns `12` → returns `12` (never double-counts `1`!)."
      ],
      commonMistake:
        "Returning `curr` on `node == null` instead of checking `node.left == null && node.right == null` — that counts every single-child internal node once **and** every leaf twice!"
    },

    /* ========================= QUESTION 292 ========================= */
    {
      number: 292,
      title: "Lowest Common Ancestor of a Binary Tree",
      difficulty: "Medium",
      statement:
        "Given a binary tree and two nodes `p` and `q` (both guaranteed to exist in the tree with unique values), return their **lowest common ancestor (LCA)** — the deepest node in the tree that has **both `p` and `q` as descendants** (a node is allowed to be a descendant of itself).",
      example:
        "Input:  root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p = 5, q = 1\nOutput: 3\n\nInput:  same tree, p = 5, q = 4\nOutput: 5  (5 is an ancestor of 4, so 5 is its own LCA with 4)",
      constraints: [
        "Number of nodes is in the range `[2, 10^5]`.",
        "`-10^9 <= Node.val <= 10^9`, all node values are unique.",
        "`p != q`, and both `p` and `q` exist in the tree."
      ],
      howToThink: [
        "**Notice this is a general Binary Tree (NO BST property!):** Values give zero direction hint — you cannot compare `root.val` to `p.val` and `q.val`.",
        "**Think bottom-up (postorder DFS) — the classic 6-line gem:** Ask each node: \"Does my subtree contain `p`, `q`, or their LCA?\"",
        "**3 possible outcomes at any node `root`:** (1) `root == null || root == p || root == q` → return `root` immediately! (2) Both `left != null` **AND** `right != null` → `p` and `q` live on **opposite sides**, so `root` IS the LCA! (3) Otherwise return whichever side is non-null (`left != null ? left : right`)."
      ],
      bruteForce: {
        approach:
          "Run two separate DFS traversals with backtracking to record the full root-to-node path for `p` and the full root-to-node path for `q`. Then walk both paths in lockstep from index 0 and return the **last** node where `pathP.get(i) == pathQ.get(i)`.",
        time: "O(n) (two full DFS passes + path scan)",
        space: "O(n) worst case for storing both full paths + stack",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        List<TreeNode> pathP = new ArrayList<>();
        List<TreeNode> pathQ = new ArrayList<>();
        findPath(root, p, pathP);
        findPath(root, q, pathQ);

        TreeNode lca = null;
        int len = Math.min(pathP.size(), pathQ.size());
        for (int i = 0; i < len; i++) {
            if (pathP.get(i) == pathQ.get(i)) lca = pathP.get(i);
            else break;
        }
        return lca;
    }

    private boolean findPath(TreeNode node, TreeNode target, List<TreeNode> path) {
        if (node == null) return false;
        path.add(node);
        if (node == target) return true;
        if (findPath(node.left, target, path) || findPath(node.right, target, path)) {
            return true;
        }
        path.remove(path.size() - 1);
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Single-pass postorder DFS: return `root` immediately if `root == null || root == p || root == q`. Otherwise recurse on `left` and `right`. If both return non-null, `root` is the split point (the LCA). Otherwise bubble up whichever non-null result was found.",
        time: "O(n) — single traversal",
        space: "O(h) call stack (zero extra path lists)",
        code: `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) {
            return root;
        }
        TreeNode left = lowestCommonAncestor(root.left, p, q);
        TreeNode right = lowestCommonAncestor(root.right, p, q);

        if (left != null && right != null) {
            return root; // Found p on one side and q on the other
        }
        return (left != null) ? left : right;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Postorder bubbling removes both extra DFS passes and both stored path lists, finding the split point in one crisp traversal.",
        alternatives: [
          "**Parent `HashMap` + `HashSet` of ancestors (`O(n)` time, `O(n)` space):** Great iterative option when recursion depth could overflow on `10^5` nodes, or when you answer multiple LCA queries on the same tree."
        ],
        honestNote:
          "**Key follow-up interviewers love:** \"What if `p` or `q` might NOT exist in the tree?\" With the 6-line version, returning early on `root == p` would wrongly claim `p` is the LCA even if `q` is missing! Fix it by traversing **all the way down** and tracking `boolean foundP, foundQ` — only return the LCA if both booleans are `true`."
      },
      dryRun: {
        setup: "Trace on `[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]`, `p = 5, q = 4` (ancestor case).",
        columns: ["Call", "node", "left ret", "right ret", "Returned"],
        rows: [
          ["1", "3", "lca(5)", "lca(1)", "Wait for both sides"],
          ["2", "5", "—", "—", "`node == p` → **returns `5` immediately!**"],
          ["3", "1", "null (from 0)", "null (from 8)", "`null`"],
          ["4", "3", "`5`", "`null`", "Only left non-null → **returns `5`!**"]
        ],
        result: "Returns node `5` — handles the \"node is ancestor of the other\" case automatically!"
      },
      edgeCases: [
        "`p` is an ancestor of `q` (`p = 5, q = 4`) → `5` returns immediately; since `q` is guaranteed to exist inside `5`'s subtree, `5` bubbles all the way up as the answer.",
        "`p` and `q` are in opposite subtrees of `root` → both `left` and `right` are non-null at `root`, so `root` is returned.",
        "2-node tree `[1, 2]` with `p = 1, q = 2` → returns `1`."
      ],
      commonMistake:
        "Comparing `root.val == p.val` when the interviewer asks about duplicate values or object identity (always prefer reference equality `root == p`), or forgetting that the 6-line trick **requires** both `p` and `q` to exist in the tree."
    },

    /* ========================= QUESTION 293 ========================= */
    {
      number: 293,
      title: "Construct Binary Tree from Preorder and Inorder Traversal",
      difficulty: "Medium",
      statement:
        "Given two integer arrays `preorder` and `inorder` representing the preorder and inorder traversals of the same binary tree (with **all unique values**), reconstruct and return the binary tree.",
      example:
        "Input:  preorder = [3, 9, 20, 15, 7], inorder = [9, 3, 15, 20, 7]\nOutput: [3, 9, 20, null, null, 15, 7]\n\nExplanation: preorder[0] = 3 is the root. In inorder, everything left of 3 ([9]) is the left subtree, and everything right ([15, 20, 7]) is the right subtree.",
      constraints: [
        "`1 <= preorder.length <= 3000`, `inorder.length == preorder.length`.",
        "`-3000 <= preorder[i], inorder[i] <= 3000`",
        "All values are **unique**."
      ],
      howToThink: [
        "**Know what each traversal gives you:** **`preorder`** (`Root → Left → Right`) always hands you the **next root** right at the front! **`inorder`** (`Left → Root → Right`) splits the remaining nodes into **left subtree** (`[inStart .. mid - 1]`) and **right subtree** (`[mid + 1 .. inEnd]`).",
        "**Eliminate the linear scan:** Finding `rootVal` inside `inorder` with a `for` loop takes `O(n)` per node (`O(n²)` total). Preloading `value -> index` into a `HashMap` makes every split `O(1)`!",
        "**Lock down the build order:** Advance a single shared index `preIdx[0]++` as you consume roots from `preorder`, and build **`node.left` BEFORE `node.right`** — because preorder stores the entire left subtree before the right subtree!"
      ],
      bruteForce: {
        approach:
          "Pick `preorder[preStart]` as root, linearly scan `inorder[inStart..inEnd]` with a `for` loop to locate `mid`, and compute `leftSize = mid - inStart` to slice both arrays recursively. On a skewed tree, scanning `inorder` takes `O(n)` at every node.",
        time: "O(n²) worst case (skewed tree)",
        space: "O(h) call stack",
        code: `class Solution {
    public TreeNode buildTree(int[] preorder, int[] inorder) {
        return build(preorder, 0, inorder, 0, inorder.length - 1);
    }

    private TreeNode build(int[] preorder, int preIdx, int[] inorder, int inL, int inR) {
        if (inL > inR) return null;
        int rootVal = preorder[preIdx];
        TreeNode root = new TreeNode(rootVal);

        int mid = inL;
        while (inorder[mid] != rootVal) mid++; // Linear scan: O(n) per node!

        int leftSize = mid - inL;
        root.left = build(preorder, preIdx + 1, inorder, inL, mid - 1);
        root.right = build(preorder, preIdx + 1 + leftSize, inorder, mid + 1, inR);
        return root;
    }
}`
      },
      optimal: {
        approach:
          "Pre-index every value in `inorder` into a `HashMap<Integer, Integer> inIndex`. Maintain a cursor `int[] preIdx = {0}`. Recursively build on range `[inL, inR]`: if `inL > inR`, return `null`. Consume `rootVal = preorder[preIdx[0]++]`, look up `mid = inIndex.get(rootVal)` in `O(1)`, then attach `root.left` (`[inL, mid - 1]`) **before** `root.right` (`[mid + 1, inR]`).",
        time: "O(n) average",
        space: "O(n) for the HashMap + O(h) call stack",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public TreeNode buildTree(int[] preorder, int[] inorder) {
        Map<Integer, Integer> inIndex = new HashMap<>();
        for (int i = 0; i < inorder.length; i++) {
            inIndex.put(inorder[i], i);
        }
        int[] preIdx = { 0 };
        return build(preorder, preIdx, 0, inorder.length - 1, inIndex);
    }

    private TreeNode build(int[] preorder, int[] preIdx, int inL, int inR,
                           Map<Integer, Integer> inIndex) {
        if (inL > inR) return null;

        int rootVal = preorder[preIdx[0]++];
        TreeNode root = new TreeNode(rootVal);
        int mid = inIndex.get(rootVal);

        root.left = build(preorder, preIdx, inL, mid - 1, inIndex);  // MUST build left first!
        root.right = build(preorder, preIdx, mid + 1, inR, inIndex);
        return root;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The `HashMap` removes the `O(n)` linear scan inside `inorder` at every recursive call, bringing total construction time down from `O(n²)` to `O(n)` with zero array slicing.",
        alternatives: [
          "**Index-based `leftSize` arithmetic (no mutable `preIdx` array):** Equally `O(n)` once paired with `inIndex`, just slightly more parameter passing."
        ],
        honestNote:
          "Why does uniqueness matter? If duplicate values existed, `inIndex.get(rootVal)` would be ambiguous — you wouldn't know which occurrence splits left from right!"
      },
      dryRun: {
        setup: "Trace on `preorder = [3, 9, 20, 15, 7]`, `inorder = [9, 3, 15, 20, 7]` (`inIndex = {9:0, 3:1, 15:2, 20:3, 7:4}`).",
        columns: ["Step", "preIdx before", "rootVal", "Range [inL..inR]", "mid", "Left / Right ranges"],
        rows: [
          ["1", "0", "3", "[0..4]", "1", "left `[0..0]`, right `[2..4]`"],
          ["2", "1", "9", "[0..0]", "0", "left `[0..-1]` (null), right `[1..0]` (null)"],
          ["3", "2", "20", "[2..4]", "3", "left `[2..2]`, right `[4..4]`"],
          ["4", "3", "15", "[2..2]", "2", "both empty (null)"],
          ["5", "4", "7", "[4..4]", "4", "both empty (null)"]
        ],
        result: "Reconstructs `[3, 9, 20, null, null, 15, 7]`."
      },
      edgeCases: [
        "Single node `preorder = [1], inorder = [1]` → returns `[1]`.",
        "Left-skewed tree `preorder = [3, 2, 1], inorder = [1, 2, 3]` → right ranges are always empty; builds `3 → 2 → 1` cleanly.",
        "Right-skewed tree `preorder = [1, 2, 3], inorder = [1, 2, 3]` → left ranges are always empty; builds `1 → 2 → 3` cleanly."
      ],
      commonMistake:
        "Recursing on `root.right` before `root.left` when using a shared `preIdx` cursor — preorder emits the left subtree immediately after root, so building right first swaps values into the wrong subtrees!"
    },

    /* ========================= QUESTION 294 ========================= */
    {
      number: 294,
      title: "Construct Binary Tree from Inorder and Postorder Traversal",
      difficulty: "Medium",
      statement:
        "Given two integer arrays `inorder` and `postorder` representing the inorder and postorder traversals of the same binary tree (with **all unique values**), reconstruct and return the binary tree.",
      example:
        "Input:  inorder = [9, 3, 15, 20, 7], postorder = [9, 15, 7, 20, 3]\nOutput: [3, 9, 20, null, null, 15, 7]\n\nExplanation: postorder's LAST element 3 is the root. Walking postorder backwards yields Root → Right → Left!",
      constraints: [
        "`1 <= inorder.length <= 3000`, `postorder.length == inorder.length`.",
        "`-3000 <= inorder[i], postorder[i] <= 3000`",
        "All values are **unique**."
      ],
      howToThink: [
        "**Mirror image of Q293 (*Preorder + Inorder*)!** Postorder is `Left → Right → Root`. Read **from the END backwards**, it is `Root → Right → Left`!",
        "**One crucial order swap:** Decrement `postIdx[0]--` starting at `postorder.length - 1`, and build **`root.right` FIRST**, then **`root.left`**!",
        "**Reuse the HashMap trick:** Preload `inorder` values to indices so every split takes `O(1)` time."
      ],
      bruteForce: {
        approach:
          "Read the root from the end of each postorder slice and linearly scan `inorder[inL..inR]` to find the split index `mid`. Re-scanning `inorder` at every recursive call makes skewed trees `O(n²)`.",
        time: "O(n²) worst case (skewed tree)",
        space: "O(h) call stack",
        code: `class Solution {
    public TreeNode buildTree(int[] inorder, int[] postorder) {
        return build(inorder, 0, inorder.length - 1, postorder, 0, postorder.length - 1);
    }

    private TreeNode build(int[] inorder, int inL, int inR,
                           int[] postorder, int postL, int postR) {
        if (inL > inR || postL > postR) return null;
        int rootVal = postorder[postR];
        TreeNode root = new TreeNode(rootVal);

        int mid = inL;
        while (inorder[mid] != rootVal) mid++; // Linear scan: O(n) per node!

        int leftSize = mid - inL;
        root.left = build(inorder, inL, mid - 1, postorder, postL, postL + leftSize - 1);
        root.right = build(inorder, mid + 1, inR, postorder, postL + leftSize, postR - 1);
        return root;
    }
}`
      },
      optimal: {
        approach:
          "Map each `inorder[i]` to its index `i`. Keep a shared backward cursor `int[] postIdx = { postorder.length - 1 }`. At each call on `[inL, inR]`, consume `rootVal = postorder[postIdx[0]--]`, find `mid = inIndex.get(rootVal)`, build **`root.right`** on `[mid + 1, inR]`, and **then** build **`root.left`** on `[inL, mid - 1]`.",
        time: "O(n) average",
        space: "O(n) for the HashMap + O(h) call stack",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public TreeNode buildTree(int[] inorder, int[] postorder) {
        Map<Integer, Integer> inIndex = new HashMap<>();
        for (int i = 0; i < inorder.length; i++) {
            inIndex.put(inorder[i], i);
        }
        int[] postIdx = { postorder.length - 1 };
        return build(postorder, postIdx, 0, inorder.length - 1, inIndex);
    }

    private TreeNode build(int[] postorder, int[] postIdx, int inL, int inR,
                           Map<Integer, Integer> inIndex) {
        if (inL > inR) return null;

        int rootVal = postorder[postIdx[0]--];
        TreeNode root = new TreeNode(rootVal);
        int mid = inIndex.get(rootVal);

        root.right = build(postorder, postIdx, mid + 1, inR, inIndex); // MUST build right first!
        root.left = build(postorder, postIdx, inL, mid - 1, inIndex);
        return root;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The `HashMap` eliminates linear searching inside `inorder` (`O(n²)` → `O(n)`), and consuming `postorder` backwards removes all fiddly `postL`/`postR` index arithmetic.",
        alternatives: [
          "**Explicit `[postL, postR]` slice bounds (`O(n)` with HashMap):** Works in either left-then-right or right-then-left order because both sub-ranges are computed explicitly via `leftSize`."
        ],
        honestNote:
          "Remember the pair side-by-side: **Q293 (Pre+In):** forward cursor → build **left**, then **right**. **Q294 (In+Post):** backward cursor → build **right**, then **left**. That symmetry makes both impossible to forget."
      },
      dryRun: {
        setup: "Trace on `inorder = [9, 3, 15, 20, 7]`, `postorder = [9, 15, 7, 20, 3]`.",
        columns: ["Step", "postIdx before", "rootVal", "Range [inL..inR]", "mid", "Order built"],
        rows: [
          ["1", "4", "3", "[0..4]", "1", "right `[2..4]` first, then left `[0..0]`"],
          ["2", "3", "20", "[2..4]", "3", "right `[4..4]` first, then left `[2..2]`"],
          ["3", "2", "7", "[4..4]", "4", "both empty (null)"],
          ["4", "1", "15", "[2..2]", "2", "both empty (null)"],
          ["5", "0", "9", "[0..0]", "0", "both empty (null)"]
        ],
        result: "Reconstructs `[3, 9, 20, null, null, 15, 7]`."
      },
      edgeCases: [
        "Single node `inorder = [5], postorder = [5]` → returns `[5]`.",
        "Left-skewed tree `inorder = [1, 2, 3], postorder = [1, 2, 3]` → right ranges are empty, cursor steps `3 → 2 → 1` into left children.",
        "Right-skewed tree `inorder = [1, 2, 3], postorder = [3, 2, 1]` → left ranges are empty, cursor steps `1 → 2 → 3` into right children."
      ],
      commonMistake:
        "Building `root.left` before `root.right` while walking `postorder` backward — because the element immediately before `root` in postorder belongs to the **right** subtree, that puts right-subtree nodes into the left side!"
    },

    /* ========================= QUESTION 295 ========================= */
    {
      number: 295,
      title: "Flatten Binary Tree to Linked List",
      difficulty: "Medium",
      statement:
        "Given the `root` of a binary tree, **flatten** it in place into a right-skewed \"linked list\" where every node's `left` pointer is `null` and the `right` pointers follow the tree's **preorder traversal** (`Root → Left → Right`).",
      example:
        "Input:  root = [1, 2, 5, 3, 4, null, 6]\nOutput: [1, null, 2, null, 3, null, 4, null, 5, null, 6]\n\nExplanation: Preorder is 1, 2, 3, 4, 5, 6. Every node points to the next via `right`, with `left = null`.",
      constraints: [
        "Number of nodes is in the range `[0, 2000]`.",
        "`-100 <= Node.val <= 100`",
        "Follow-up: Can you flatten the tree in place with `O(1)` extra space?"
      ],
      howToThink: [
        "**Simple baseline:** Dump all `TreeNode` references in preorder into a `List<TreeNode>`, then wire `list[i].left = null` and `list[i].right = list[i + 1]` — easy `O(n)` time, `O(n)` space.",
        "**Spot the `O(1)`-space splice trick:** Standing at `curr`, if `curr.left != null`, **where does the original `curr.right` belong** in preorder? Immediately after the **last** node of `curr.left` in preorder — which is the **rightmost node** (`prev`) of `curr.left`!",
        "**Three crisp pointer moves:** (1) Walk `prev = curr.left; while (prev.right != null) prev = prev.right;` (2) Stitch `prev.right = curr.right;` (3) Swing left subtree right: `curr.right = curr.left; curr.left = null;` — then advance `curr = curr.right`!"
      ],
      bruteForce: {
        approach:
          "Perform a preorder DFS that appends every `TreeNode` reference into an `ArrayList<TreeNode>`. Then loop through the list and set each node's `left = null` and `right = nodes.get(i + 1)`.",
        time: "O(n)",
        space: "O(n) for the list of all nodes + O(h) recursion stack",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public void flatten(TreeNode root) {
        if (root == null) return;
        List<TreeNode> nodes = new ArrayList<>();
        preorder(root, nodes);
        for (int i = 0; i < nodes.size() - 1; i++) {
            TreeNode cur = nodes.get(i);
            cur.left = null;
            cur.right = nodes.get(i + 1);
        }
        nodes.get(nodes.size() - 1).left = null;
    }

    private void preorder(TreeNode node, List<TreeNode> nodes) {
        if (node == null) return;
        nodes.add(node);
        preorder(node.left, nodes);
        preorder(node.right, nodes);
    }
}`
      },
      optimal: {
        approach:
          "Flatten iteratively in `O(1)` extra space: walk `curr` down `curr.right`. Whenever `curr.left != null`, find the rightmost node `prev` inside `curr.left`, attach `prev.right = curr.right`, move `curr.left` to `curr.right`, and null out `curr.left`. Because each node is walked over by `prev` at most once across the entire run, total time stays strictly `O(n)`!",
        time: "O(n) amortized (each edge traversed at most twice)",
        space: "O(1) — zero extra list, queue, or recursion stack",
        code: `class Solution {
    public void flatten(TreeNode root) {
        TreeNode curr = root;
        while (curr != null) {
            if (curr.left != null) {
                TreeNode prev = curr.left;
                while (prev.right != null) {
                    prev = prev.right; // Rightmost node of left subtree
                }
                prev.right = curr.right; // Splice original right tail after it
                curr.right = curr.left;  // Move left subtree to the right
                curr.left = null;        // Clear left pointer
            }
            curr = curr.right;           // Advance to next node in preorder
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Splicing `curr.right` directly onto the rightmost node of `curr.left` eliminates both the `O(n)` preorder list and the `O(h)` call stack, hitting the `O(1)`-space follow-up cleanly.",
        alternatives: [
          "**Reverse postorder (`Right → Left → Root`) with a `prev` pointer (`O(n)` time, `O(h)` stack):** Very elegant 6-line recursive solution that wires backwards from the tail."
        ],
        honestNote:
          "If an interviewer asks \"Isn't that nested `while (prev.right != null)` loop `O(n²)`?\", explain calmly: **every edge in the original tree is crossed by `prev` at most once** before being spliced into the main right chain — so the total inner loop work across the entire algorithm is bounded by `n` (`O(n)` total)!"
      },
      dryRun: {
        setup: "Trace `O(1)`-space splice on `[1, 2, 5, 3, 4, null, 6]`.",
        columns: ["curr", "curr.left", "prev found", "Pointer rewiring"],
        rows: [
          ["1", "2", "4 (rightmost of left)", "`4.right = 5`, `1.right = 2`, `1.left = null`"],
          ["2", "3", "3 (no right child)", "`3.right = 4`, `2.right = 3`, `2.left = null`"],
          ["3", "null", "—", "Advance to `4`"],
          ["4", "null", "—", "Advance to `5`"],
          ["5", "null", "—", "Advance to `6` → `curr = null`, done!"]
        ],
        result: "Right chain is `1 → 2 → 3 → 4 → 5 → 6`, all `left` pointers `null`."
      },
      edgeCases: [
        "Empty tree (`root == null`) → loop skips cleanly, no crash.",
        "Single node `[1]` → unchanged.",
        "Already right-skewed tree `[1, null, 2, null, 3]` → `curr.left` is always `null`, single linear walk."
      ],
      commonMistake:
        "Overwriting `curr.right = curr.left` **before** attaching `prev.right = curr.right` — that permanently disconnects and loses the entire original right subtree!"
    },

    /* ========================= QUESTION 296 ========================= */
    {
      number: 296,
      title: "Maximum Width of Binary Tree",
      difficulty: "Medium",
      statement:
        "Given the `root` of a binary tree, return its **maximum width**. The width of one level is the number of positions between the **leftmost and rightmost non-null nodes** on that level, **counting any `null` gaps in between** (as if the tree were a complete binary tree).",
      example:
        "Input:  root = [1, 3, 2, 5, 3, null, 9]\nOutput: 4\n\nExplanation: Level 2 has [5, 3, null, 9]. Between 5 (index 0) and 9 (index 3) there are 4 positions: 3 - 0 + 1 = 4.",
      constraints: [
        "Number of nodes is in the range `[1, 3000]`.",
        "`-100 <= Node.val <= 100`"
      ],
      howToThink: [
        "**Assign heap-style position indices (no Heap needed!):** If a node sits at position `idx`, its left child sits at `2 * idx` and its right child sits at `2 * idx + 1`. The width of a level is simply `lastIdx - firstIdx + 1`!",
        "**Spot the silent overflow trap:** On a skewed tree of depth `3000`, `2^3000` overflows even 64-bit `long`! (Java silently wraps around to garbage negative numbers!)",
        "**Elegant fix — normalize at every level:** Right before processing each level, save `long base = queue.peek().idx;`. Subtract `base` from every index on that level (`norm = idx - base`), so every level starts cleanly at `0`! Width is still `last - first + 1`, and we never store giant numbers!"
      ],
      bruteForce: {
        approach:
          "Use BFS storing explicit `null` placeholders for missing children inside every level, then trim leading and trailing `null`s to measure width. On a sparse skewed tree of depth `3000`, storing every null slot blows up **exponentially (`O(2^h)`)** and crashes with OutOfMemoryError!",
        time: "O(2^h) exponential worst case",
        space: "O(2^h) exponential worst case",
        code: `import java.util.ArrayList;
import java.util.LinkedList;
import java.util.List;
import java.util.Queue;

class Solution {
    public int widthOfBinaryTree(TreeNode root) {
        if (root == null) return 0;
        Queue<TreeNode> q = new LinkedList<>();
        q.offer(root);
        int maxWidth = 0;

        while (!q.isEmpty()) {
            int size = q.size();
            List<TreeNode> level = new ArrayList<>();
            boolean hasNonNull = false;
            for (int i = 0; i < size; i++) {
                TreeNode cur = q.poll();
                level.add(cur);
                if (cur != null) {
                    hasNonNull = true;
                    q.offer(cur.left);
                    q.offer(cur.right);
                } else {
                    q.offer(null); // Exponential blowup on sparse trees!
                    q.offer(null);
                }
            }
            if (!hasNonNull) break;
            int l = 0, r = level.size() - 1;
            while (l <= r && level.get(l) == null) l++;
            while (r >= l && level.get(r) == null) r--;
            maxWidth = Math.max(maxWidth, r - l + 1);
        }
        return maxWidth;
    }
}`
      },
      optimal: {
        approach:
          "Run BFS storing `(TreeNode node, long idx)` pairs in an `ArrayDeque`. At each level, grab `base = queue.peek().idx`. For every node in the level, compute `norm = pair.idx - base` so indices stay compact starting from `0`, record `first` and `last`, and push non-null children at `2 * norm` and `2 * norm + 1`. Update `maxWidth = Math.max(maxWidth, (int) (last - first + 1))`.",
        time: "O(n) — visits only real non-null nodes",
        space: "O(w) queue space",
        code: `import java.util.ArrayDeque;
import java.util.Queue;

class Solution {
    private static class NodePos {
        TreeNode node;
        long idx;
        NodePos(TreeNode node, long idx) {
            this.node = node;
            this.idx = idx;
        }
    }

    public int widthOfBinaryTree(TreeNode root) {
        if (root == null) return 0;
        Queue<NodePos> queue = new ArrayDeque<>();
        queue.offer(new NodePos(root, 0L));
        int maxWidth = 0;

        while (!queue.isEmpty()) {
            int size = queue.size();
            long base = queue.peek().idx; // Normalize level to start at index 0
            long first = 0, last = 0;

            for (int i = 0; i < size; i++) {
                NodePos cur = queue.poll();
                long norm = cur.idx - base;
                if (i == 0) first = norm;
                if (i == size - 1) last = norm;

                if (cur.node.left != null) {
                    queue.offer(new NodePos(cur.node.left, 2 * norm));
                }
                if (cur.node.right != null) {
                    queue.offer(new NodePos(cur.node.right, 2 * norm + 1));
                }
            }
            maxWidth = Math.max(maxWidth, (int) (last - first + 1));
        }
        return maxWidth;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Storing sparse `(node, index)` coordinates instead of materializing `null` slots turns an exponential `O(2^h)` disaster into strict `O(n)` time, and subtracting `base` at every level eliminates arithmetic overflow on skewed trees.",
        alternatives: [
          "**DFS recording first index seen per depth (`O(n)` time, `O(h)` stack):** Works too because preorder visits the leftmost node at every depth first! Subtracting that `firstIdx.get(depth)` keeps indices normalized."
        ],
        honestNote:
          "Mentioning the **per-level index normalization (`idx - base`)** proactively is one of the strongest signals in a Medium tree interview — most candidates forget about `2^3000` overflow!"
      },
      dryRun: {
        setup: "Trace on `[1, 3, 2, 5, null, null, 9]` (gaps inside level 2!).",
        columns: ["Level", "base", "Polled (val, idx → norm)", "Children queued", "Width"],
        rows: [
          ["0", "0", "(1, 0 → 0)", "(3, 0), (2, 1)", "0 - 0 + 1 = `1`"],
          ["1", "0", "(3, 0 → 0), (2, 1 → 1)", "(5, 0), (9, 3)", "1 - 0 + 1 = `2`"],
          ["2", "0", "(5, 0 → 0), (9, 3 → 3)", "(none)", "3 - 0 + 1 = **`4`**"]
        ],
        result: "Returns `maxWidth = 4`."
      },
      edgeCases: [
        "Single node `[1]` → width `1`.",
        "Deep right-skewed chain of 1000 nodes → every level has 1 node, `base = cur.idx`, so `norm = 0` on EVERY level → zero overflow, returns `1`!",
        "Leftmost node has only a left child and rightmost node has only a right child (`[1, 3, 2, 5, null, null, 9, 6, null, 7]`) → width grows cleanly across bottom level."
      ],
      commonMistake:
        "Computing `2 * idx` without subtracting `base` first — silently overflows even `long` once the tree depth passes `63`!"
    },

    /* ========================= QUESTION 297 ========================= */
    {
      number: 297,
      title: "All Nodes Distance K in Binary Tree",
      difficulty: "Medium",
      statement:
        "Given the `root` of a binary tree (all node values unique), a `target` node inside the tree, and an integer `k`, return a list of the values of **all nodes that have a distance `k` from `target`**. The distance counts edges moving down to children **or up to parents**.",
      example:
        "Input:  root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], target = 5, k = 2\nOutput: [7, 4, 1]\n\nExplanation: From node 5, moving 2 edges down hits 7 and 4; moving 1 edge up to 3 and 1 edge right hits 1.",
      constraints: [
        "Number of nodes is in the range `[1, 500]`.",
        "`0 <= Node.val <= 500`, all node values are unique.",
        "`0 <= k <= 1000`"
      ],
      howToThink: [
        "**Notice what makes a tree hard here:** In a normal graph you could just run BFS from `target`. In a binary tree, pointers only go **down** (`left`, `right`) — you can't step **up** to a parent!",
        "**2-step unlock:** (1) Run one tiny DFS/BFS to build a `Map<TreeNode, TreeNode> parent` recording every node's parent. Now **every node has up to 3 undirected neighbors:** `left`, `right`, and `parent`! (2) Run standard **BFS** outward from `target` for exactly `k` layers using a `Set<TreeNode> visited` so you never bounce back!",
        "**Early stop at `dist == k`:** The exact instant `dist == k`, every node currently sitting inside the BFS queue is at exact distance `k` — drain their values and return!"
      ],
      bruteForce: {
        approach:
          "For every single node `u` in the tree, find the LCA of `(u, target)` or record root-to-node paths from `root` to `u` and `root` to `target`, compute distance `depth(u) + depth(target) - 2 * depth(lca)`, and keep nodes with distance `k`. Doing this for all `n` nodes is `O(n²)`.",
        time: "O(n²)",
        space: "O(h) for paths",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> distanceK(TreeNode root, TreeNode target, int k) {
        List<TreeNode> targetPath = new ArrayList<>();
        findPath(root, target, targetPath);
        List<Integer> res = new ArrayList<>();
        checkAll(root, targetPath, new ArrayList<>(), k, res);
        return res;
    }

    private void checkAll(TreeNode node, List<TreeNode> tPath, List<TreeNode> uPath,
                          int k, List<Integer> res) {
        if (node == null) return;
        uPath.add(node);
        int i = 0;
        while (i < tPath.size() && i < uPath.size() && tPath.get(i) == uPath.get(i)) i++;
        int dist = (tPath.size() - i) + (uPath.size() - i);
        if (dist == k) res.add(node.val);
        checkAll(node.left, tPath, uPath, k, res);
        checkAll(node.right, tPath, uPath, k, res);
        uPath.remove(uPath.size() - 1);
    }

    private boolean findPath(TreeNode node, TreeNode target, List<TreeNode> path) {
        if (node == null) return false;
        path.add(node);
        if (node == target || findPath(node.left, target, path) || findPath(node.right, target, path)) {
            return true;
        }
        path.remove(path.size() - 1);
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Phase 1: DFS records `parent.put(child, node)` for every edge. Phase 2: BFS starts at `target` with `visited.add(target)` and `dist = 0`. Expand level by level to `node.left`, `node.right`, and `parent.get(node)`. Stop the moment `dist == k` and return all remaining values in the queue.",
        time: "O(n) average",
        space: "O(n) for parent map, visited set, and BFS queue",
        code: `import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Set;

class Solution {
    public List<Integer> distanceK(TreeNode root, TreeNode target, int k) {
        Map<TreeNode, TreeNode> parent = new HashMap<>();
        mapParents(root, null, parent);

        Queue<TreeNode> queue = new ArrayDeque<>();
        Set<TreeNode> visited = new HashSet<>();
        queue.offer(target);
        visited.add(target);

        int dist = 0;
        while (!queue.isEmpty()) {
            if (dist == k) {
                List<Integer> res = new ArrayList<>(queue.size());
                for (TreeNode node : queue) {
                    res.add(node.val);
                }
                return res;
            }
            int size = queue.size();
            for (int i = 0; i < size; i++) {
                TreeNode cur = queue.poll();
                tryPush(cur.left, queue, visited);
                tryPush(cur.right, queue, visited);
                tryPush(parent.get(cur), queue, visited);
            }
            dist++;
        }
        return new ArrayList<>();
    }

    private void mapParents(TreeNode node, TreeNode par, Map<TreeNode, TreeNode> parent) {
        if (node == null) return;
        parent.put(node, par);
        mapParents(node.left, node, parent);
        mapParents(node.right, node, parent);
    }

    private void tryPush(TreeNode next, Queue<TreeNode> queue, Set<TreeNode> visited) {
        if (next != null && visited.add(next)) {
            queue.offer(next);
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Adding parent pointers converts the tree into a bidirectional structure so a single BFS expands outward smoothly in `O(n)` time — no repeated path comparisons or LCA math.",
        alternatives: [
          "**Pure DFS without `parent` map (`O(n)` time, `O(h)` space):** Return distance from `target` upward so ancestors know to collect nodes at depth `k - d - 1` inside their opposite subtree. Saves map memory but is much trickier to code bug-free."
        ],
        honestNote:
          "This **Parent Map + BFS** pattern is super clean and generalizes instantly to similar problems like *Amount of Time for Binary Tree to Be Infected* (just count max BFS layers instead of stopping at `k`)."
      },
      dryRun: {
        setup: "Trace BFS outward from `target = 5`, `k = 2` on `[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]`.",
        columns: ["dist", "Queue contents", "Neighbors added (unvisited)"],
        rows: [
          ["0", "[5]", "left `6`, right `2`, parent `3`"],
          ["1", "[6, 2, 3]", "from `6`: none; from `2`: `7, 4`; from `3`: `1`"],
          ["2", "[7, 4, 1]", "`dist == k` → **return `[7, 4, 1]`!**"]
        ],
        result: "Returns `[7, 4, 1]`."
      },
      edgeCases: [
        "`k == 0` → `if (dist == k)` fires immediately on iteration 0 and returns `[target.val]`.",
        "`k` larger than maximum distance in the tree → queue empties cleanly, returns `[]`.",
        "`target == root` → `parent.get(root)` is `null`, safely skipped by `tryPush`."
      ],
      commonMistake:
        "Forgetting the `visited` set (BFS ping-pongs infinitely between `child` and `parent`!) or forgetting to add `target` to `visited` before the loop starts."
    },

    /* ========================= QUESTION 298 ========================= */
    {
      number: 298,
      title: "Binary Tree Maximum Path Sum",
      difficulty: "Hard",
      statement:
        "A **path** in a binary tree is a sequence of nodes where each pair of adjacent nodes has an edge connecting them. A node can appear **at most once** in the sequence. The path does **not** need to pass through the root and must contain **at least one node**. Return the **maximum path sum** of any non-empty path.",
      example:
        "Input:  root = [-10, 9, 20, null, null, 15, 7]\nOutput: 42\n\nExplanation: The optimal path is 15 → 20 → 7 with sum 15 + 20 + 7 = 42 (it bends through 20 and avoids -10!).",
      constraints: [
        "Number of nodes is in the range `[1, 3 * 10^4]`.",
        "`-1000 <= Node.val <= 1000`"
      ],
      howToThink: [
        "**This is the exact big brother of Q278 (*Diameter of Binary Tree*)!** Replace \"branch height\" with \"best downward branch sum\" — everything else is identical!",
        "**Drop negative branches:** If a child's best downward path sum is negative (e.g., `-5`), adding it only **hurts** our sum — clamp it with `Math.max(0, maxGain(child))`!",
        "**Apply the Global Answer Trick:** Standing at `node`, the best path **bending through `node`** is `node.val + leftGain + rightGain` → update `best[0]`. What you **return upward** to `node`'s parent can only use **one** branch → `node.val + Math.max(leftGain, rightGain)`!",
        "**All-negative tree guard:** Initialize `best[0] = Integer.MIN_VALUE` (NOT `0`!), because a non-empty path in `[-3]` must return `-3`, never `0`!"
      ],
      bruteForce: {
        approach:
          "At every node `u`, run two separate downward DFS helpers to compute the maximum root-to-anything sum in `u.left` and `u.right` (clamped at 0), update the global maximum with `u.val + leftBest + rightBest`, and recurse into both children. Re-walking subtrees repeatedly gives `O(n²)` time on skewed trees.",
        time: "O(n²) worst case (skewed tree)",
        space: "O(h) call stack",
        code: `class Solution {
    public int maxPathSum(TreeNode root) {
        if (root == null) return Integer.MIN_VALUE;
        int left = Math.max(0, maxDown(root.left));
        int right = Math.max(0, maxDown(root.right));
        int throughRoot = root.val + left + right;
        return Math.max(throughRoot,
                        Math.max(maxPathSum(root.left), maxPathSum(root.right)));
    }

    private int maxDown(TreeNode node) {
        if (node == null) return 0;
        return node.val + Math.max(0, Math.max(maxDown(node.left), maxDown(node.right)));
    }
}`
      },
      optimal: {
        approach:
          "Single bottom-up postorder DFS `maxGain(node, best)`. Initialize `best[0] = Integer.MIN_VALUE`. At each node, compute `leftGain = Math.max(0, maxGain(node.left, best))` and `rightGain = Math.max(0, maxGain(node.right, best))`. Update `best[0] = Math.max(best[0], node.val + leftGain + rightGain)`, then return `node.val + Math.max(leftGain, rightGain)` upward.",
        time: "O(n)",
        space: "O(h) call stack",
        code: `class Solution {
    public int maxPathSum(TreeNode root) {
        int[] best = { Integer.MIN_VALUE };
        maxGain(root, best);
        return best[0];
    }

    private int maxGain(TreeNode node, int[] best) {
        if (node == null) return 0;

        int leftGain = Math.max(0, maxGain(node.left, best));   // Drop negative branch
        int rightGain = Math.max(0, maxGain(node.right, best)); // Drop negative branch

        // Best path that bends right through node (candidate for global answer)
        best[0] = Math.max(best[0], node.val + leftGain + rightGain);

        // Best single branch that can extend upward to node's parent
        return node.val + Math.max(leftGain, rightGain);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Computing each subtree's downward gain **once** in postorder while updating `best[0]` eliminates all repeated subtree re-traversals, cutting runtime from `O(n²)` to `O(n)`.",
        alternatives: [
          "**Return `int[] { bestAnywhere, bestDownward }` (`O(n)` time, `O(h)` space):** Avoids shared mutable `best` array; slightly more allocation."
        ],
        honestNote:
          "Notice the crystal-clear separation: **side-effect (`best[0]`)** considers **both** branches (`node + left + right`), while **return value** exposes only **one** branch (`node + max(left, right)`). A path in a tree can fork at most once!"
      },
      dryRun: {
        setup: "Trace `maxGain(node, best)` on `[-10, 9, 20, null, null, 15, 7]` (`best = [-∞]`).",
        columns: ["Step", "node", "leftGain", "rightGain", "bend / best[0]", "Returned upward"],
        rows: [
          ["1", "9", "0", "0", "9 / `9`", "9"],
          ["2", "15", "0", "0", "15 / `15`", "15"],
          ["3", "7", "0", "0", "7 / `15`", "7"],
          ["4", "20", "15", "7", "20+15+7=42 / **`42`**", "20+15 = `35`"],
          ["5", "-10", "9", "35", "-10+9+35=34 / `42`", "-10+35 = `25`"]
        ],
        result: "Returns `best[0] = 42`."
      },
      edgeCases: [
        "Single negative node `[-3]` → `leftGain = 0, rightGain = 0`, `best[0] = -3` (NOT `0`!).",
        "All negative tree `[-2, -1]` → `leftGain` at `-2` is `max(0, -1) = 0`, returns `-1` (the single least-negative node).",
        "Optimal path ends at an internal node (ignoring negative children below it) → `Math.max(0, ...)` handles it automatically."
      ],
      commonMistake:
        "Initializing `best = 0` (fails on all-negative trees!), OR returning `node.val + leftGain + rightGain` upward to the parent (creates an illegal Y-shaped fork!)."
    },

    /* ========================= QUESTION 299 ========================= */
    {
      number: 299,
      title: "Serialize and Deserialize Binary Tree",
      difficulty: "Hard",
      statement:
        "Design an algorithm to **serialize** a binary tree to a `String` and **deserialize** that `String` back into the exact original binary tree structure and values. There is no restriction on your format — it just needs to round-trip any valid binary tree cleanly.",
      example:
        "Input:  root = [1, 2, 3, null, null, 4, 5]\nEncoded: \"1,2,#,#,3,4,#,#,5,#,#\"\nOutput: [1, 2, 3, null, null, 4, 5]  (exact same tree reconstructed)",
      constraints: [
        "Number of nodes is in the range `[0, 10^4]`.",
        "`-1000 <= Node.val <= 1000`"
      ],
      howToThink: [
        "**Key insight from Q277 & Q293:** Normally you need **two** traversals (like preorder + inorder) to uniquely rebuild a tree. **Adding explicit `null` markers (`#`) makes a single preorder traversal 100% unique!**",
        "**Serialize (`StringBuilder`):** Visit `node` → append `node.val + \",\"`, recurse left, recurse right. If `node == null`, append `\"#,\"`.",
        "**Deserialize (`String[] tokens` + shared `int[] idx` cursor):** Read the next token. If `\"#\"`, return `null`. Otherwise create `new TreeNode(Integer.parseInt(token))`, build `node.left`, then build `node.right` — the exact same order we serialized in!"
      ],
      bruteForce: {
        approach:
          "Use string concatenation (`+`) instead of `StringBuilder` during serialization, AND pass `Arrays.copyOfRange` / `substring` slices while deserializing. Repeated string and array copying pushes time and memory to `O(n²)` on large trees.",
        time: "O(n²)",
        space: "O(n²)",
        code: `class Codec {
    public String serialize(TreeNode root) {
        if (root == null) return "#";
        // String concatenation copies the whole prefix on every step!
        return root.val + "," + serialize(root.left) + "," + serialize(root.right);
    }

    public TreeNode deserialize(String data) {
        String[] tokens = data.split(",");
        int[] idx = { 0 };
        return build(tokens, idx);
    }

    private TreeNode build(String[] tokens, int[] idx) {
        String tok = tokens[idx[0]++];
        if (tok.equals("#")) return null;
        TreeNode node = new TreeNode(Integer.parseInt(tok));
        node.left = build(tokens, idx);
        node.right = build(tokens, idx);
        return node;
    }
}`
      },
      optimal: {
        approach:
          "Serialize with preorder DFS into a single `StringBuilder` (delimiter `,`, null marker `#`). Deserialize by splitting once on `,` into `String[] tokens` and walking a single `int[] idx = {0}` cursor in exact preorder: create node, build `left`, build `right`.",
        time: "O(n) for both serialize and deserialize",
        space: "O(n) for encoded string, token array, and recursion stack",
        code: `class Codec {
    // Encodes a tree to a single string.
    public String serialize(TreeNode root) {
        StringBuilder sb = new StringBuilder();
        encode(root, sb);
        return sb.toString();
    }

    private void encode(TreeNode node, StringBuilder sb) {
        if (node == null) {
            sb.append("#,");
            return;
        }
        sb.append(node.val).append(',');
        encode(node.left, sb);
        encode(node.right, sb);
    }

    // Decodes your encoded data to tree.
    public TreeNode deserialize(String data) {
        String[] tokens = data.split(",");
        int[] idx = { 0 };
        return decode(tokens, idx);
    }

    private TreeNode decode(String[] tokens, int[] idx) {
        if (idx[0] >= tokens.length || tokens[idx[0]].equals("#")) {
            idx[0]++;
            return null;
        }
        TreeNode node = new TreeNode(Integer.parseInt(tokens[idx[0]++]));
        node.left = decode(tokens, idx);
        node.right = decode(tokens, idx);
        return node;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Using `StringBuilder` for encoding removes quadratic string concatenation, and using a shared `int[] idx` cursor removes any extra `Queue` or array-copying overhead during decoding.",
        alternatives: [
          "**Level-order BFS encode/decode (`O(n)` time, `O(n)` space):** Uses `LinkedList` queue with `#` markers for `null` children. Avoids recursion stack overflow on a deeply skewed `10^4`-node tree — great to mention as a follow-up!"
        ],
        honestNote:
          "Because every node emits **exactly 1 value token** and every missing child emits **1 `#` token**, the total number of tokens is always `2n + 1` (for `n` nodes). That tight bound makes it easy to analyze space cleanly in an interview!"
      },
      dryRun: {
        setup: "Trace round-trip on `[1, 2, 3, null, null, 4, 5]` → `\"1,2,#,#,3,4,#,#,5,#,#,\"`.",
        columns: ["idx", "token", "Action during decode"],
        rows: [
          ["0", "`1`", "Create `1`, decode left subtree"],
          ["1", "`2`", "Create `2`, decode left & right of `2`"],
          ["2, 3", "`#`, `#`", "Both children of `2` are `null`; return `2`"],
          ["4", "`3`", "Create `3`, decode left subtree"],
          ["5, 6, 7", "`4`, `#`, `#`", "Create leaf `4` as `3.left`"],
          ["8, 9, 10", "`5`, `#`, `#`", "Create leaf `5` as `3.right`; return `1`"]
        ],
        result: "Reconstructs the exact original tree `[1, 2, 3, null, null, 4, 5]`."
      },
      edgeCases: [
        "Empty tree (`root == null`) → encodes to `\"#,\"` → decodes back to `null`.",
        "Negative values (`-1000`) → parsed accurately by `Integer.parseInt` because `#` (not `-`) is the null marker!",
        "Single node `[42]` → encodes to `\"42,#,#,\"` → decodes to `[42]`."
      ],
      commonMistake:
        "Choosing `\"-\"` as a null marker (breaks on negative numbers!), or forgetting to encode `null` children (makes reconstruction ambiguous!)."
    },

    /* ========================= QUESTION 300 ========================= */
    {
      number: 300,
      title: "Vertical Order Traversal of a Binary Tree",
      difficulty: "Hard",
      statement:
        "Given the `root` of a binary tree, calculate its **vertical order traversal**. Place `root` at `(row = 0, col = 0)`. For every node at `(row, col)`, its left child is at `(row + 1, col - 1)` and its right child is at `(row + 1, col + 1)`. Return a list of node value lists ordered by **increasing `col`**. Within the same `col`, order by **increasing `row`**, and break `(col, row)` ties by **increasing node value**.",
      example:
        "Input:  root = [1, 2, 3, 4, 6, 5, 7]\nOutput: [[4], [2], [1, 5, 6], [3], [7]]\n\nExplanation: Nodes 5 and 6 both sit at (row=2, col=0), so tie-breaking sorts them by value: 5 before 6 → [1, 5, 6].",
      constraints: [
        "Number of nodes is in the range `[1, 1000]`.",
        "`0 <= Node.val <= 1000`"
      ],
      howToThink: [
        "**Skip the Heap completely — just tag and sort!** Assign every node its 3 coordinates: `(col, row, val)` during one simple DFS (or BFS).",
        "**Exact tie-breaking order:** Sort the list of `{col, row, val}` triples by `col` ascending, then `row` ascending, then `val` ascending — always using `Integer.compare(a, b)` (never subtraction!).",
        "**Group in one linear pass:** Walk the sorted list once. Whenever `col` changes from the previous entry, start a new `List<Integer>` group and append values."
      ],
      bruteForce: {
        approach:
          "First DFS to discover `minCol` and `maxCol`. Then for every single column `c` from `minCol` to `maxCol`, run a **separate full DFS** from `root` collecting `(row, val)` pairs belonging to column `c`, sort those pairs, and add them to the answer. Re-scanning the entire tree for every column costs `O(n * W)`.",
        time: "O(n * W + n log n) where W is tree width (O(n²) worst case)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<List<Integer>> verticalTraversal(TreeNode root) {
        int[] bounds = { 0, 0 }; // minCol, maxCol
        findBounds(root, 0, bounds);

        List<List<Integer>> res = new ArrayList<>();
        for (int c = bounds[0]; c <= bounds[1]; c++) {
            List<int[]> colNodes = new ArrayList<>();
            collectCol(root, 0, 0, c, colNodes);
            colNodes.sort((a, b) -> a[0] != b[0]
                    ? Integer.compare(a[0], b[0])
                    : Integer.compare(a[1], b[1]));
            List<Integer> vals = new ArrayList<>(colNodes.size());
            for (int[] entry : colNodes) vals.add(entry[1]);
            res.add(vals);
        }
        return res;
    }

    private void findBounds(TreeNode node, int col, int[] bounds) {
        if (node == null) return;
        bounds[0] = Math.min(bounds[0], col);
        bounds[1] = Math.max(bounds[1], col);
        findBounds(node.left, col - 1, bounds);
        findBounds(node.right, col + 1, bounds);
    }

    private void collectCol(TreeNode node, int row, int col, int target, List<int[]> out) {
        if (node == null) return;
        if (col == target) out.add(new int[] { row, node.val });
        collectCol(node.left, row + 1, col - 1, target, out);
        collectCol(node.right, row + 1, col + 1, target, out);
    }
}`
      },
      optimal: {
        approach:
          "Run a single DFS (or BFS) to collect every node's triple `new int[] { col, row, node.val }` into one `ArrayList<int[]>`. Sort the list once by `(col, row, val)` using `Integer.compare`. Finally scan the sorted list once, starting a new group list whenever `col` changes.",
        time: "O(n log n) — single traversal + one sort + one grouping pass",
        space: "O(n) for the triples list + O(h) call stack",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<List<Integer>> verticalTraversal(TreeNode root) {
        List<int[]> nodes = new ArrayList<>();
        dfs(root, 0, 0, nodes);

        nodes.sort((a, b) -> {
            if (a[0] != b[0]) return Integer.compare(a[0], b[0]); // 1. col ascending
            if (a[1] != b[1]) return Integer.compare(a[1], b[1]); // 2. row ascending
            return Integer.compare(a[2], b[2]);                   // 3. val ascending
        });

        List<List<Integer>> res = new ArrayList<>();
        int prevCol = Integer.MIN_VALUE;
        for (int[] entry : nodes) {
            int col = entry[0];
            int val = entry[2];
            if (res.isEmpty() || col != prevCol) {
                res.add(new ArrayList<>());
                prevCol = col;
            }
            res.get(res.size() - 1).add(val);
        }
        return res;
    }

    private void dfs(TreeNode node, int row, int col, List<int[]> nodes) {
        if (node == null) return;
        nodes.add(new int[] { col, row, node.val });
        dfs(node.left, row + 1, col - 1, nodes);
        dfs(node.right, row + 1, col + 1, nodes);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Collecting all `(col, row, val)` triples in one DFS removes the repeated per-column tree scans (`O(n * W)` → `O(n log n)`), and a single comparator sort handles all three ordering rules cleanly with no `PriorityQueue`/Heap or `TreeMap` needed!",
        alternatives: [
          "**BFS + `HashMap<Integer, List<int[]>>` tracking `minCol`/`maxCol` (`O(n log n)` worst case):** Slightly faster when columns are small because sorting happens inside each smaller bucket rather than across all `n` nodes at once."
        ],
        honestNote:
          "Notice the grouping check uses **`res.isEmpty() || col != prevCol`** (not just `col != prevCol`) — that stays 100% safe even if a theoretical column coordinate ever equaled `Integer.MIN_VALUE`!"
      },
      dryRun: {
        setup: "Trace on `[1, 2, 3, 4, 6, 5, 7]` (nodes `5` and `6` collide at `col = 0, row = 2`).",
        columns: ["Step", "Sorted (col, row, val)", "prevCol → col", "res"],
        rows: [
          ["1", "(-2, 2, 4)", "empty → -2", "[[4]]"],
          ["2", "(-1, 1, 2)", "-2 → -1", "[[4], [2]]"],
          ["3", "(0, 0, 1)", "-1 → 0", "[[4], [2], [1]]"],
          ["4", "(0, 2, 5)", "0 → 0 (same)", "[[4], [2], [1, 5]]"],
          ["5", "(0, 2, 6)", "0 → 0 (same)", "[[4], [2], [1, 5, 6]]"],
          ["6", "(1, 1, 3)", "0 → 1", "[[4], [2], [1, 5, 6], [3]]"],
          ["7", "(2, 2, 7)", "1 → 2", "[[4], [2], [1, 5, 6], [3], [7]]"]
        ],
        result: "Returns `[[4], [2], [1, 5, 6], [3], [7]]`."
      },
      edgeCases: [
        "Single node `[1]` → returns `[[1]]`.",
        "Same `(col, row)` collision with out-of-order values (`6` on left, `5` on right) → comparator sorts `5` before `6`.",
        "Left-child-of-right vs right-child-of-left at the same column but **different** rows → `row` tie-breaker orders strictly top-to-bottom."
      ],
      commonMistake:
        "Assuming standard DFS or BFS automatically visits same-column nodes in the right order — even BFS fails when two nodes share the **exact same `(row, col)`** because the problem requires sorting ties by **node value**, NOT left-to-right tree order!"
    }
  ]
};

