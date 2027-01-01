/* ==========================================================================
   Chapter 8: Linked Lists (Questions 189–212)
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[8] = {
  intro: {
    whatItIs: [
      "A linked list is a chain of nodes where each node holds a value and a `next` pointer to the node after it (no contiguous array indices, so jumping to index `k` takes `O(k)` time, while rewiring a link you already hold takes `O(1)` time).",
      "Almost every linked list interview problem comes down to **four core tools**: a **dummy head node** to eliminate special cases at the head, **reversing pointers** in-place with `prev`/`curr`/`next`, **fast & slow (tortoise-and-hare) pointers** to find middles or cycles in one pass, and **doubly linked lists** (`prev` and `next` pointers) paired with a `HashMap` for `O(1)` cache eviction."
    ],
    clues: [
      "The input is a `ListNode head` (singly linked) or asks you to design a **Cache** (`LRU`, `LFU`) with `O(1)` lookup, insert, and delete.",
      "You need to **remove, insert, swap, or merge** nodes near the front of the list without special-casing `head` — reach for a **dummy node**.",
      "You need the **middle**, the **nth node from the end**, or to detect/locate a **cycle** in one pass with `O(1)` space — reach for **fast & slow pointers**.",
      "The problem asks to **reverse** all or part of a chain, check a **palindrome**, or **reorder/interleave** halves — reach for **in-place pointer reversal**.",
      "You see an array of values in `[1, n]` with length `n + 1` and a guaranteed duplicate — you can treat `i -> nums[i]` as a linked list with a cycle (**Floyd's algorithm**)."
    ],
    templateSummary:
      "Master these three compact Java building blocks — dummy head, in-place reversal, and fast/slow pointers — and nearly every linked list problem becomes a clean combination of them.",
    javaTemplate: `class ListNode {
    int val;
    ListNode next;
    ListNode() {}
    ListNode(int val) { this.val = val; }
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}

class LinkedListTemplates {
    // Pattern A: Dummy Head (avoids special cases when head changes)
    public ListNode removeValue(ListNode head, int target) {
        ListNode dummy = new ListNode(0, head);
        ListNode curr = dummy;
        while (curr.next != null) {
            if (curr.next.val == target) {
                curr.next = curr.next.next;
            } else {
                curr = curr.next;
            }
        }
        return dummy.next;
    }

    // Pattern B: In-Place Reversal (prev, curr, next)
    public ListNode reverse(ListNode head) {
        ListNode prev = null;
        ListNode curr = head;
        while (curr != null) {
            ListNode nextTemp = curr.next; // 1. save next before breaking link
            curr.next = prev;              // 2. reverse pointer
            prev = curr;                   // 3. advance prev
            curr = nextTemp;               // 4. advance curr
        }
        return prev; // new head
    }

    // Pattern C: Fast & Slow Pointers (middle & cycle detection)
    public ListNode findMiddle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow; // second middle on even length
    }

    public boolean hasCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;
        }
        return false;
    }
}`,
    templateNotes: [
      "Always save `ListNode nextTemp = curr.next;` **before** overwriting `curr.next`, or you lose the rest of the list forever.",
      "Guard fast-pointer loops with `while (fast != null && fast.next != null)` so `fast.next.next` can never throw a `NullPointerException`.",
      "For **doubly linked lists** (used in `LRU`/`LFU` caches), keep permanent sentinel `head` and `tail` dummy nodes so `addFirst` and `removeNode` never check for `null`."
    ]
  },

  questions: [
    /* ========================= QUESTION 189 ========================= */
    {
      number: 189,
      title: "Reverse Linked List",
      difficulty: "Easy",
      statement:
        "Given the `head` of a singly linked list, reverse the list so every pointer faces backward, and return the new head of the reversed list.",
      example: "Input:  head = 1 -> 2 -> 3 -> 4 -> 5 -> null\nOutput: 5 -> 4 -> 3 -> 2 -> 1 -> null\n\nExplanation: Every node's next pointer now points to the node that originally came before it.",
      constraints: [
        "The number of nodes in the list is in the range `[0, 5000]`.",
        "`-5000 <= Node.val <= 5000`"
      ],
      howToThink: [
        "**Spot why it is tricky at first:** A singly linked node only knows `next`, not `prev`. The instant you point `curr.next` backward, you lose your handle to the rest of the list unless you save it first.",
        "**Ask the interviewer:** Should I reverse the actual node links in-place, or is modifying node values allowed? In interviews, always assume rewiring links in-place.",
        "**Build the picture with three pointers:** `prev` holds the already-reversed front (starts at `null`), `curr` is the node we are flipping right now, and `nextTemp` temporarily remembers the untouched suffix.",
        "**Step forward like a conveyor belt:** Save `nextTemp = curr.next`, flip `curr.next = prev`, then slide `prev = curr` and `curr = nextTemp`. When `curr` hits `null`, `prev` is the new head."
      ],
      bruteForce: {
        approach:
          "Walk through the list once and copy every node's value into an `ArrayList<Integer>`. Then walk through the list a second time from `head`, writing the saved values back in reverse order. This avoids pointer rewiring but uses extra memory and mutates values rather than links.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public ListNode reverseList(ListNode head) {
        List<Integer> vals = new ArrayList<>();
        ListNode curr = head;
        while (curr != null) {
            vals.add(curr.val);
            curr = curr.next;
        }
        curr = head;
        for (int i = vals.size() - 1; i >= 0; i--) {
            curr.val = vals.get(i);
            curr = curr.next;
        }
        return head;
    }
}`
      },
      optimal: {
        approach:
          "Flip each node's `next` pointer in-place using three pointers: `prev`, `curr`, and `nextTemp`. On each iteration we save the remaining list, point `curr.next` to `prev`, and advance both `prev` and `curr`. Once `curr` becomes `null`, return `prev`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null;
        ListNode curr = head;
        while (curr != null) {
            ListNode nextTemp = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nextTemp;
        }
        return prev;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Rewiring links in-place eliminates the extra `ArrayList` buffer and the second pass over the list, cutting space from `O(n)` to `O(1)` while genuinely reversing node references.",
        alternatives: [
          "**Copy values to an array (`O(n)` space):** Simple, but interviewers usually reject value mutation when nodes carry extra data or external references.",
          "**Prepending into a brand-new list (`O(n)` space):** Allocates `n` new `ListNode` objects instead of reusing existing nodes.",
          "**Recursion:** Expressive, but consumes `O(n)` call-stack space and can overflow on very long lists."
        ],
        honestNote:
          "Keep this 4-line loop memorized cold — it appears as a building block inside *Palindrome Linked List*, *Reorder List*, *Reverse Linked List II*, and *Reverse Nodes in k-Group*."
      },
      dryRun: {
        setup: "Trace on `1 -> 2 -> 3 -> null` with `prev = null`, `curr = 1`.",
        columns: ["Step", "curr", "nextTemp", "Flipped link", "prev after", "curr after"],
        rows: [
          ["1", "1", "2", "1 -> null", "1", "2"],
          ["2", "2", "3", "2 -> 1", "2", "3"],
          ["3", "3", "null", "3 -> 2", "3", "null"]
        ],
        result: "`curr` is `null`, so loop stops and returns `prev = 3` (`3 -> 2 -> 1 -> null`)."
      },
      edgeCases: [
        "Empty list (`head = null`) → loop never runs, returns `prev = null`.",
        "Single node (`1 -> null`) → one iteration flips `1 -> null`, returns `1`.",
        "Two nodes (`1 -> 2 -> null`) → flips to `2 -> 1 -> null` and returns `2`."
      ],
      commonMistake:
        "Returning `head` instead of `prev` at the end. After reversal, `head` is the **tail** of the reversed list pointing to `null`."
    },

    /* ========================= QUESTION 190 ========================= */
    {
      number: 190,
      title: "Middle of the Linked List",
      difficulty: "Easy",
      statement:
        "Given the `head` of a singly linked list, return the **middle node** of the linked list. If there are two middle nodes (when the list has even length), return the **second** middle node.",
      example: "Input:  head = 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> null\nOutput: Node 4 (list from 4 is 4 -> 5 -> 6 -> null)\n\nExplanation: The two middle nodes are 3 and 4; we return the second one (4).",
      constraints: [
        "The number of nodes in the list is in the range `[1, 100]`.",
        "`1 <= Node.val <= 100`"
      ],
      howToThink: [
        "**First check the tie-breaker:** On even length `6`, indices `0..5` have two middles (`2` and `3`). We must return index `3` (value `4`).",
        "**Simple idea first:** Count the total length `len`, then walk `len / 2` steps from `head`. That works cleanly, just takes two passes.",
        "**Upgrade to one pass:** Imagine two runners starting at `head`. If `fast` moves **2 steps** for every **1 step** of `slow`, when `fast` reaches the end of the track, `slow` is at exactly halfway.",
        "**Check the exact stopping condition:** With `while (fast != null && fast.next != null)`, on odd length `fast` lands on the last node, and on even length `fast` lands on `null` — putting `slow` on the **second** middle every time."
      ],
      bruteForce: {
        approach:
          "Do two passes over the list. First pass counts the total number of nodes `n`. Second pass walks `n / 2` steps forward from `head` (integer division naturally picks index `2` for `n = 5` and index `3` for `n = 6`) and returns that node.",
        time: "O(n) (two passes)",
        space: "O(1)",
        code: `class Solution {
    public ListNode middleNode(ListNode head) {
        int count = 0;
        ListNode curr = head;
        while (curr != null) {
            count++;
            curr = curr.next;
        }
        curr = head;
        for (int i = 0; i < count / 2; i++) {
            curr = curr.next;
        }
        return curr;
    }
}`
      },
      optimal: {
        approach:
          "Start both `slow` and `fast` at `head`. While `fast != null && fast.next != null`, advance `slow` by 1 and `fast` by 2. When `fast` runs out of steps, `slow` stands exactly on the middle node (the second middle when length is even).",
        time: "O(n) (single pass)",
        space: "O(1)",
        code: `class Solution {
    public ListNode middleNode(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Fast & slow pointers remove the initial counting pass, cutting total node traversals roughly in half while keeping `O(1)` space.",
        alternatives: [
          "**Copy nodes into an `ArrayList` (`O(n)` space):** Lets you return `list.get(list.size() / 2)`, but wastes `O(n)` memory.",
          "**Two-pass counting (`O(1)` space):** Same asymptotic Big-O, actually totally fine in interviews if you mention fast/slow as the one-pass refinement."
        ],
        honestNote:
          "Watch the slight variation used in *Sort List* or *Palindrome Linked List*: when you want the **first** middle on even lengths (to split a list cleanly into two non-empty halves), start `fast = head.next` instead of `fast = head`."
      },
      dryRun: {
        setup: "Trace on even-length list `1 -> 2 -> 3 -> 4 -> null`.",
        columns: ["Iter", "slow before", "fast before", "fast != null && fast.next != null?", "slow after", "fast after"],
        rows: [
          ["1", "1", "1", "Yes (1 and 2)", "2", "3"],
          ["2", "2", "3", "Yes (3 and 4)", "3", "null"],
          ["3", "3", "null", "No (stop)", "3", "null"]
        ],
        result: "Returns node `3`, which is the second middle of `[1, 2, 3, 4]`."
      },
      edgeCases: [
        "Single node (`1 -> null`) → `fast.next` is `null`, loop does not run, returns `1`.",
        "Two nodes (`1 -> 2 -> null`) → one step moves `slow` to `2`, `fast` to `null`, returns `2`.",
        "Odd length (`1 -> 2 -> 3 -> 4 -> 5`) → `fast` stops at `5`, `slow` stops at `3`."
      ],
      commonMistake:
        "Writing `while (fast.next != null && fast != null)` in the wrong order. Java evaluates left-to-right, so checking `fast.next` when `fast` is `null` throws a `NullPointerException`."
    },

    /* ========================= QUESTION 191 ========================= */
    {
      number: 191,
      title: "Linked List Cycle",
      difficulty: "Easy",
      statement:
        "Given the `head` of a linked list, determine if the linked list has a **cycle** in it. A cycle exists if some node in the list can be reached again by continuously following the `next` pointer. Return `true` if there is a cycle, or `false` otherwise.",
      example: "Input:  head = 3 -> 2 -> 0 -> -4 -> (back to node 2)\nOutput: true\n\nExplanation: Following next pointers loops forever through 2 -> 0 -> -4 -> 2.",
      constraints: [
        "The number of nodes in the list is in the range `[0, 10^4]`.",
        "`-10^5 <= Node.val <= 10^5`"
      ],
      howToThink: [
        "**Avoid a classic trap:** Do **not** track seen integer **values** — duplicate values can exist in a perfectly normal acyclic list! Track node **references** (identities).",
        "**First working solution:** Walk the list and put every visited `ListNode` reference into a `HashSet<ListNode>`. If you ever see the same node reference twice, there is a cycle.",
        "**Can we drop space to `O(1)`?** Picture two runners on a circular track. One runs 1 step per turn (`slow`), the other runs 2 steps per turn (`fast`). Inside a loop, the faster runner gains **1 step per turn**, so it cannot jump over the slower runner — they **must** collide.",
        "**And if there is no cycle?** `fast` simply reaches `null` and we return `false`."
      ],
      bruteForce: {
        approach:
          "Traverse the list storing each visited `ListNode` object reference in a `HashSet<ListNode>`. If `!visited.add(curr)`, we revisited a node so return `true`. If `curr` reaches `null`, there is no cycle so return `false`.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public boolean hasCycle(ListNode head) {
        Set<ListNode> visited = new HashSet<>();
        ListNode curr = head;
        while (curr != null) {
            if (!visited.add(curr)) {
                return true;
            }
            curr = curr.next;
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Use Floyd's Tortoise and Hare algorithm: start both `slow` and `fast` at `head`. Each iteration move `slow` by 1 node and `fast` by 2 nodes. If they ever point to the same node (`slow == fast`), there is a cycle. If `fast` hits `null`, the list terminates.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public boolean hasCycle(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                return true;
            }
        }
        return false;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Floyd's fast/slow pointers replace the `HashSet` of visited node references, reducing memory from `O(n)` to `O(1)` while still guaranteeing detection in linear time.",
        alternatives: [
          "**`HashSet<ListNode>` (`O(n)` space):** Very clear and easy to verify, great brute-force/baseline solution to state first.",
          "**Mutating node values to a sentinel (e.g. `Integer.MIN_VALUE`):** Bad practice — destroys the input list and breaks if that sentinel actually appears as a value."
        ],
        honestNote:
          "Why does `fast` never skip over `slow`? Relative to `slow`, `fast` moves forward by `2 - 1 = 1` node per step. Once both are inside the cycle, the gap between them shrinks by exactly `1` each turn, so it must hit `0`."
      },
      dryRun: {
        setup: "Trace on `3 -> 2 -> 0 -> -4 -> (back to 2)` with `slow = 3`, `fast = 3`.",
        columns: ["Iter", "slow", "fast", "slow == fast?"],
        rows: [
          ["1", "2", "0", "No"],
          ["2", "0", "2", "No"],
          ["3", "-4", "-4", "Yes → return true"]
        ],
        result: "Pointers collide at node `-4` after 3 steps; returns `true`."
      },
      edgeCases: [
        "Empty list (`head = null`) → loop skips, returns `false`.",
        "Single node pointing to itself (`1 -> 1`) → step 1 gives `slow = 1`, `fast = 1`, returns `true`.",
        "Single node pointing to `null` (`1 -> null`) → `fast.next` is `null`, returns `false`."
      ],
      commonMistake:
        "Checking `if (slow == fast)` **before** moving the pointers when both start at `head` — that immediately returns `true` even on an acyclic list."
    },

    /* ========================= QUESTION 192 ========================= */
    {
      number: 192,
      title: "Merge Two Sorted Lists",
      difficulty: "Easy",
      statement:
        "You are given the heads of two sorted singly linked lists `list1` and `list2`. Merge the two lists into **one sorted list** by splicing together the existing nodes, and return the head of the merged list.",
      example: "Input:  list1 = 1 -> 2 -> 4,  list2 = 1 -> 3 -> 4\nOutput: 1 -> 1 -> 2 -> 3 -> 4 -> 4\n\nExplanation: At each step, attach the smaller current node to the result chain.",
      constraints: [
        "The number of nodes in both lists is in the range `[0, 50]`.",
        "`-100 <= Node.val <= 100`",
        "Both `list1` and `list2` are sorted in non-decreasing order."
      ],
      howToThink: [
        "**Notice it is the merge step of Merge Sort:** Both input lists are already sorted, so the smallest remaining node is always either `list1` or `list2`.",
        "**Eliminate head special cases:** Without a dummy node, you have to write extra `if` logic just to pick the very first node. Create `ListNode dummy = new ListNode(0); ListNode tail = dummy;` so every append is just `tail.next = ...`.",
        "**Loop while both lists have nodes:** Compare `list1.val <= list2.val`. Attach the smaller node to `tail.next`, advance that list pointer, and advance `tail`.",
        "**Attach the leftover tail in `O(1)`:** Once one list hits `null`, the entire rest of the other list is already sorted and linked — just do `tail.next = (list1 != null) ? list1 : list2;`."
      ],
      bruteForce: {
        approach:
          "Collect every value from `list1` and `list2` into an `ArrayList<Integer>`, sort the list with `Collections.sort`, and construct a brand-new linked list from the sorted values. Works, but ignores the fact that both inputs are already sorted.",
        time: "O((n + m) log(n + m))",
        space: "O(n + m)",
        code: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        List<Integer> vals = new ArrayList<>();
        while (list1 != null) {
            vals.add(list1.val);
            list1 = list1.next;
        }
        while (list2 != null) {
            vals.add(list2.val);
            list2 = list2.next;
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
          "Use a `dummy` head node and a moving `tail` pointer. Repeatedly attach whichever current node (`list1` or `list2`) has the smaller value, advancing that pointer and `tail`. When one list finishes, splice the entire remainder of the other list onto `tail.next`.",
        time: "O(n + m)",
        space: "O(1)",
        code: `class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;

        while (list1 != null && list2 != null) {
            if (list1.val <= list2.val) {
                tail.next = list1;
                list1 = list1.next;
            } else {
                tail.next = list2;
                list2 = list2.next;
            }
            tail = tail.next;
        }

        tail.next = (list1 != null) ? list1 : list2;
        return dummy.next;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The two-pointer merge with a dummy node uses the existing sorted order directly, removing both the `O((n + m) log(n + m))` sort and all `O(n + m)` extra node allocations.",
        alternatives: [
          "**Collect + sort (`O((n+m) log(n+m))`):** Throws away the sorted invariant given in the problem.",
          "**Recursive merge:** Clean conceptually, but uses `O(n + m)` call-stack space; the iterative dummy-node version is `O(1)` space and stack-safe."
        ],
        honestNote:
          "Attaching the remaining list with one pointer assignment (`tail.next = (list1 != null) ? list1 : list2`) is a huge difference from array merge, where you have to copy leftover elements one by one."
      },
      dryRun: {
        setup: "Trace on `list1 = 1 -> 4`, `list2 = 2 -> 3` with `dummy -> null`, `tail = dummy`.",
        columns: ["Step", "list1", "list2", "Chosen", "Merged chain"],
        rows: [
          ["1", "1", "2", "list1 (1)", "1"],
          ["2", "4", "2", "list2 (2)", "1 -> 2"],
          ["3", "4", "3", "list2 (3)", "1 -> 2 -> 3"],
          ["end", "4", "null", "attach list1", "1 -> 2 -> 3 -> 4"]
        ],
        result: "Returns `dummy.next` → `1 -> 2 -> 3 -> 4`."
      },
      edgeCases: [
        "Both lists empty (`null`, `null`) → loop skips, `tail.next = null`, returns `null`.",
        "One list empty (`null`, `1 -> 2`) → loop skips, returns `1 -> 2` immediately.",
        "Duplicate values across both lists (`1 -> 1` and `1 -> 2`) → `<=` keeps list1's node first deterministically."
      ],
      commonMistake:
        "Forgetting to advance `tail = tail.next;` after attaching a node, which overwrites `dummy.next` on every iteration and loses earlier nodes."
    },

    /* ========================= QUESTION 193 ========================= */
    {
      number: 193,
      title: "Remove Duplicates from Sorted List",
      difficulty: "Easy",
      statement:
        "Given the `head` of a **sorted** singly linked list, delete all duplicates such that each element appears only once. Return the sorted linked list.",
      example: "Input:  head = 1 -> 1 -> 2 -> 3 -> 3 -> null\nOutput: 1 -> 2 -> 3 -> null\n\nExplanation: The extra 1 and extra 3 are bypassed so each distinct value remains once.",
      constraints: [
        "The number of nodes in the list is in the range `[0, 300]`.",
        "`-100 <= Node.val <= 100`",
        "The list is guaranteed to be sorted in ascending order."
      ],
      howToThink: [
        "**Use the sorted guarantee:** Duplicate values can **only** sit right next to each other. You do not need a `HashSet` at all.",
        "**Do we need a dummy node?** No! The very first node `head` is always kept (even if it has duplicates after it, we only drop the *later* copies).",
        "**Key subtle move:** When `curr.val == curr.next.val`, skip the duplicate with `curr.next = curr.next.next` and **do NOT advance `curr`** — there might be a 3rd or 4th identical value right after it!",
        "**Only advance when different:** When `curr.val != curr.next.val`, move `curr = curr.next`."
      ],
      bruteForce: {
        approach:
          "Use a `HashSet<Integer>` to track values already seen (ignoring the fact that the list is sorted). Keep a `prev` pointer so whenever `seen.contains(curr.val)`, you unlink `curr` via `prev.next = curr.next`.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public ListNode deleteDuplicates(ListNode head) {
        Set<Integer> seen = new HashSet<>();
        ListNode dummy = new ListNode(0, head);
        ListNode prev = dummy;
        ListNode curr = head;
        while (curr != null) {
            if (!seen.add(curr.val)) {
                prev.next = curr.next;
            } else {
                prev = curr;
            }
            curr = curr.next;
        }
        return dummy.next;
    }
}`
      },
      optimal: {
        approach:
          "Walk a single pointer `curr` starting at `head`. While `curr != null && curr.next != null`, if `curr.val == curr.next.val`, bypass `curr.next` (`curr.next = curr.next.next`). Otherwise advance `curr = curr.next`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public ListNode deleteDuplicates(ListNode head) {
        ListNode curr = head;
        while (curr != null && curr.next != null) {
            if (curr.val == curr.next.val) {
                curr.next = curr.next.next;
            } else {
                curr = curr.next;
            }
        }
        return head;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Exploiting the sorted order removes the `HashSet` completely, dropping extra space from `O(n)` to `O(1)` and needing only a single pointer.",
        alternatives: [
          "**`HashSet` tracking (`O(n)` space):** Only needed if the list were **unsorted**.",
          "**Two pointers (`slow` and `fast`):** Also `O(n)` time and `O(1)` space, just slightly more verbose than comparing `curr` with `curr.next`."
        ],
        honestNote:
          "Be careful not to confuse this with *Remove Duplicates from Sorted List II* (where **all** occurrences of a duplicated number are deleted). Here we keep one copy of every value."
      },
      dryRun: {
        setup: "Trace on `1 -> 1 -> 1 -> 2 -> null` with `curr = 1` (first node).",
        columns: ["Step", "curr.val", "curr.next.val", "Action", "List now"],
        rows: [
          ["1", "1", "1", "equal → skip next (stay on first 1)", "1 -> 1 -> 2"],
          ["2", "1", "1", "equal → skip next (stay on first 1)", "1 -> 2"],
          ["3", "1", "2", "different → move curr to 2", "1 -> 2"],
          ["4", "2", "null", "stop loop", "1 -> 2"]
        ],
        result: "Returns `1 -> 2 -> null`."
      },
      edgeCases: [
        "Empty list (`null`) → loop skips, returns `null`.",
        "All values identical (`7 -> 7 -> 7 -> 7`) → stays on first `7` until `curr.next` is `null`, returns `7`.",
        "No duplicates (`1 -> 2 -> 3`) → simply walks through and returns `1 -> 2 -> 3` unchanged."
      ],
      commonMistake:
        "Advancing `curr = curr.next;` unconditionally after bypassing a duplicate — on `1 -> 1 -> 1`, that leaves `1 -> 1` behind!"
    },

    /* ========================= QUESTION 194 ========================= */
    {
      number: 194,
      title: "Remove Linked List Elements",
      difficulty: "Easy",
      statement:
        "Given the `head` of a singly linked list and an integer `val`, remove **all** nodes from the list that have `Node.val == val`, and return the new head.",
      example: "Input:  head = 1 -> 2 -> 6 -> 3 -> 4 -> 5 -> 6,  val = 6\nOutput: 1 -> 2 -> 3 -> 4 -> 5\n\nExplanation: Both nodes containing 6 (in the middle and at the tail) are removed.",
      constraints: [
        "The number of nodes in the list is in the range `[0, 10^4]`.",
        "`1 <= Node.val <= 50`",
        "`0 <= val <= 50`"
      ],
      howToThink: [
        "**Notice the nasty edge case:** What if the **head** itself equals `val` — or the **first five nodes** all equal `val` — or **every node** equals `val`?",
        "**Solve all of them at once:** Put a fake `dummy` node before `head` (`dummy.next = head`). Now even the real head has a predecessor, so deleting the head looks identical to deleting any middle or tail node.",
        "**Stay put after deletion:** Start `curr = dummy`. Whenever `curr.next.val == val`, unlink it with `curr.next = curr.next.next` and do **not** advance `curr` (the new `curr.next` might also equal `val`).",
        "**Return `dummy.next`:** Never return the old `head`, because the old `head` might have been removed."
      ],
      bruteForce: {
        approach:
          "Without a dummy node, first run a `while` loop to strip matching nodes from the front (`head = head.next`), then run a second `while` loop to strip matching nodes from the middle and end. Works, but duplicates deletion logic across two loops.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public ListNode removeElements(ListNode head, int val) {
        while (head != null && head.val == val) {
            head = head.next;
        }
        ListNode curr = head;
        while (curr != null && curr.next != null) {
            if (curr.next.val == val) {
                curr.next = curr.next.next;
            } else {
                curr = curr.next;
            }
        }
        return head;
    }
}`
      },
      optimal: {
        approach:
          "Attach a `dummy` sentinel before `head` and walk `curr` from `dummy`. Whenever `curr.next.val == val`, bypass `curr.next` (`curr.next = curr.next.next`); otherwise advance `curr = curr.next`. Return `dummy.next`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public ListNode removeElements(ListNode head, int val) {
        ListNode dummy = new ListNode(0, head);
        ListNode curr = dummy;
        while (curr.next != null) {
            if (curr.next.val == val) {
                curr.next = curr.next.next;
            } else {
                curr = curr.next;
            }
        }
        return dummy.next;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The dummy node unifies head deletion, consecutive deletions, tail deletion, and all-deleted lists into one single loop with zero special cases.",
        alternatives: [
          "**Separate head-stripping loop:** Same `O(n)` time and `O(1)` space, just slightly more error-prone if you forget `while` and write `if` instead.",
          "**Building a new list of kept values (`O(n)` space):** Unnecessary allocations when we can splice existing nodes in-place."
        ],
        honestNote:
          "This is the textbook demonstration of **why dummy nodes exist**. Whenever a problem says \"remove nodes\" and the head might be removed, start with `ListNode dummy = new ListNode(0, head);` automatically."
      },
      dryRun: {
        setup: "Trace on `7 -> 7 -> 3 -> 7 -> null`, `val = 7`, with `dummy -> 7 -> 7 -> 3 -> 7 -> null`.",
        columns: ["Step", "curr", "curr.next.val", "Action", "curr after"],
        rows: [
          ["1", "dummy", "7", "skip 7 (dummy.next = second 7)", "dummy"],
          ["2", "dummy", "7", "skip 7 (dummy.next = 3)", "dummy"],
          ["3", "dummy", "3", "keep 3 → advance curr", "3"],
          ["4", "3", "7", "skip 7 (3.next = null)", "3"],
          ["5", "3", "null", "stop loop", "3"]
        ],
        result: "Returns `dummy.next` → `3 -> null`."
      },
      edgeCases: [
        "All nodes match (`7 -> 7 -> 7`, `val = 7`) → returns `dummy.next = null`.",
        "Empty list (`null`, `val = 1`) → loop skips, returns `null`.",
        "Target not present → every node kept, returns original list untouched."
      ],
      commonMistake:
        "Returning `head` instead of `dummy.next`, or using `if` instead of `while` when deleting consecutive matching nodes."
    },

    /* ========================= QUESTION 195 ========================= */
    {
      number: 195,
      title: "Intersection of Two Linked Lists",
      difficulty: "Easy",
      statement:
        "Given the heads of two singly linked lists `headA` and `headB`, return the node at which the two lists **intersect** (share the exact same node reference in memory). If the two linked lists have no intersection at all, return `null`.",
      example: "Input:  A = 4 -> 1 -> 8 -> 4 -> 5\n        B = 5 -> 6 -> 1 -> 8 -> 4 -> 5  (node 8 is shared)\nOutput: Node 8\n\nExplanation: Both lists merge at node reference 8 (not merely the earlier value 1, which are two distinct nodes).",
      constraints: [
        "The number of nodes in list A is `m`, and in list B is `n` (`1 <= m, n <= 3 * 10^4`).",
        "`1 <= Node.val <= 10^5`",
        "No cycles exist in either list, and lists must retain their original structure."
      ],
      howToThink: [
        "**Clarify what intersection means:** Two nodes intersect only when `pA == pB` (same memory reference), NOT when `pA.val == pB.val`.",
        "**Why naive lockstep fails:** List A and List B might have different lengths before the shared suffix, so two pointers starting at `headA` and `headB` reach the intersection at different times.",
        "**Straightforward fixes:** Either store all nodes of A in a `HashSet<ListNode>` and scan B (`O(m)` space), or compute lengths `m` and `n` and advance the longer list's pointer by `|m - n|` steps.",
        "**The elegant one-loop trick:** Walk `pA` along A, and when it hits `null`, switch it to `headB`. Walk `pB` along B, and when it hits `null`, switch it to `headA`. Both pointers now travel exactly `m + n` steps — they align automatically at the intersection (or both hit `null` together if disjoint!)."
      ],
      bruteForce: {
        approach:
          "Traverse list A and store every `ListNode` reference in a `HashSet<ListNode>`. Then traverse list B; the first node already present in the set is the intersection node. If list B finishes without a match, return `null`.",
        time: "O(m + n)",
        space: "O(m)",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        Set<ListNode> seen = new HashSet<>();
        ListNode curr = headA;
        while (curr != null) {
            seen.add(curr);
            curr = curr.next;
        }
        curr = headB;
        while (curr != null) {
            if (seen.contains(curr)) {
                return curr;
            }
            curr = curr.next;
        }
        return null;
    }
}`
      },
      optimal: {
        approach:
          "Run two pointers `pA = headA` and `pB = headB`. On each step, if `pA` is `null` jump it to `headB`, otherwise move `pA = pA.next`; do the symmetric update for `pB`. If the lists share a suffix `c`, both walk `(a + c + b)` steps and meet at the exact intersection. If disjoint, both walk `m + n` steps and meet at `null`.",
        time: "O(m + n)",
        space: "O(1)",
        code: `class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        if (headA == null || headB == null) return null;
        ListNode pA = headA;
        ListNode pB = headB;
        while (pA != pB) {
            pA = (pA == null) ? headB : pA.next;
            pB = (pB == null) ? headA : pB.next;
        }
        return pA; // either intersection node or null
    }
}`
      },
      whyThisPattern: {
        removes:
          "Pointer switching eliminates both the `HashSet` (`O(m)` space) and the manual length-counting passes while aligning the two prefixes in one exact mathematical identity: `a + c + b = b + c + a`.",
        alternatives: [
          "**`HashSet<ListNode>` (`O(m)` space):** Instant to reason about, good first answer before optimizing space.",
          "**Length difference alignment (`O(1)` space):** Also optimal and very intuitive — if you forget the switching trick during an interview, length alignment achieves the exact same `O(m + n)` time and `O(1)` space."
        ],
        honestNote:
          "Why does this loop **never run forever** when lists do not intersect? Because on each pointer's second pass it switches only when hitting `null`. After `m + n` steps, `pA` reaches `null` (end of B) and `pB` reaches `null` (end of A) simultaneously — so `pA == pB` is `true` and the loop exits returning `null`."
      },
      dryRun: {
        setup: "A = `4 -> 1 -> 8 -> 5` (len 4), B = `6 -> 8 -> 5` (len 3), shared suffix `8 -> 5`.",
        columns: ["Step", "pA", "pB", "pA == pB?"],
        rows: [
          ["0", "4", "6", "No"],
          ["1", "1", "8", "No"],
          ["2", "8", "5", "No"],
          ["3", "5", "null", "No"],
          ["4", "null", "4 (switched to A)", "No"],
          ["5", "6 (switched to B)", "1", "No"],
          ["6", "8", "8", "Yes → return 8"]
        ],
        result: "Both meet at shared node `8`."
      },
      edgeCases: [
        "No intersection, different lengths (`1 -> 2` and `3 -> 4 -> 5`) → both reach `null` after `2 + 3 = 5` steps, returns `null`.",
        "Identical heads (`headA == headB`) → `while` loop never executes, returns `headA` immediately.",
        "One list is a suffix of the other (`1 -> 2 -> 3` and `2 -> 3`) → meets at node `2`."
      ],
      commonMistake:
        "Switching when `pA.next == null` instead of when `pA == null`! Checking `.next == null` skips `null` and causes an **infinite loop** when the two lists have no intersection."
    },

    /* ========================= QUESTION 196 ========================= */
    {
      number: 196,
      title: "Palindrome Linked List",
      difficulty: "Easy",
      statement:
        "Given the `head` of a singly linked list, return `true` if it is a **palindrome** (reads the same forward and backward) and `false` otherwise.",
      example: "Input:  head = 1 -> 2 -> 2 -> 1 -> null\nOutput: true\n\nExplanation: Forward is [1, 2, 2, 1]; backward is also [1, 2, 2, 1].",
      constraints: [
        "The number of nodes in the list is in the range `[1, 10^5]`.",
        "`0 <= Node.val <= 9`"
      ],
      howToThink: [
        "**Easy baseline first:** Copy all values into an `ArrayList<Integer>`, then run two pointers from `left = 0` and `right = size - 1`. That gives `O(n)` time and `O(n)` space.",
        "**Can we do `O(1)` extra space?** A singly linked list cannot walk backward — *unless* we **reverse the second half** of the list in-place!",
        "**Combine two Chapter 8 templates:** (1) Find the end of the first half with fast/slow (`fast = head.next` or `slow` stops at middle), (2) reverse the second half, (3) compare first half and reversed second half node by node.",
        "**Be a good citizen:** Interviewers love it when you **reverse the second half back** before returning so the caller's list is left unmodified."
      ],
      bruteForce: {
        approach:
          "Copy all node values into an `ArrayList<Integer>`, then use classic left/right two pointers to check whether values mirror each other from both ends toward the center.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public boolean isPalindrome(ListNode head) {
        List<Integer> vals = new ArrayList<>();
        ListNode curr = head;
        while (curr != null) {
            vals.add(curr.val);
            curr = curr.next;
        }
        int left = 0, right = vals.size() - 1;
        while (left < right) {
            if (!vals.get(left).equals(vals.get(right))) {
                return false;
            }
            left++;
            right--;
        }
        return true;
    }
}`
      },
      optimal: {
        approach:
          "Find the end of the first half using `slow = head` and `fast = head.next`. Reverse `slow.next` in-place to get `secondHalf`. Compare `first = head` and `second = secondHalf` while `second != null`. Finally restore `slow.next` by reversing `secondHalf` back and return the boolean result.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public boolean isPalindrome(ListNode head) {
        if (head == null || head.next == null) return true;

        // 1. Find end of first half
        ListNode slow = head;
        ListNode fast = head.next;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }

        // 2. Reverse second half
        ListNode secondHalf = reverse(slow.next);

        // 3. Compare both halves
        ListNode p1 = head;
        ListNode p2 = secondHalf;
        boolean ok = true;
        while (p2 != null) {
            if (p1.val != p2.val) {
                ok = false;
                break;
            }
            p1 = p1.next;
            p2 = p2.next;
        }

        // 4. Restore original list structure
        slow.next = reverse(secondHalf);
        return ok;
    }

    private ListNode reverse(ListNode head) {
        ListNode prev = null, curr = head;
        while (curr != null) {
            ListNode nextTemp = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nextTemp;
        }
        return prev;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Finding the middle and reversing the second half removes the `ArrayList` copy entirely, achieving true `O(1)` auxiliary space in linear time.",
        alternatives: [
          "**`ArrayList` + two pointers (`O(n)` space):** Very clean, acceptable if extra memory is allowed or mutating the list temporarily (e.g., multithreaded reads) is forbidden.",
          "**Converting to a number:** Fails immediately for `n = 10^5` because of integer overflow."
        ],
        honestNote:
          "Looping `while (p2 != null)` automatically handles odd lengths cleanly! On `1 -> 2 -> 3 -> 2 -> 1`, the middle node `3` stays at the tail of the first half, and `p2` checks only the `2` elements of the reversed second half (`1 -> 2`)."
      },
      dryRun: {
        setup: "Trace on `1 -> 2 -> 3 -> 2 -> 1`.",
        columns: ["Phase", "State"],
        rows: [
          ["1. Find middle", "`slow` stops at `3` (first half ends at `3`, `slow.next` is `2 -> 1`)."],
          ["2. Reverse second half", "`secondHalf = 1 -> 2 -> null`."],
          ["3. Compare `p1` & `p2`", "`1 == 1`, `2 == 2`, then `p2` hits `null` → `ok = true`."],
          ["4. Restore list", "`slow.next = reverse(1 -> 2)` restores `1 -> 2 -> 3 -> 2 -> 1`."]
        ],
        result: "Returns `true` with the list cleanly restored."
      },
      edgeCases: [
        "Single node (`5`) → early guard returns `true`.",
        "Two nodes (`1 -> 2`) → `slow = 1`, `secondHalf = 2`, compares `1 != 2`, restores `1 -> 2`, returns `false`.",
        "Two identical nodes (`4 -> 4`) → compares `4 == 4`, restores `4 -> 4`, returns `true`."
      ],
      commonMistake:
        "Returning `false` immediately inside the comparison loop without restoring `slow.next`, leaving the caller's list half-reversed."
    },

    /* ========================= QUESTION 197 ========================= */
    {
      number: 197,
      title: "Convert Binary Number in a Linked List to Integer",
      difficulty: "Easy",
      statement:
        "Given `head` which is the reference node to a singly linked list where each node's value is either `0` or `1`, the list holds the binary representation of a number (most significant bit first). Return the decimal integer value of that binary number.",
      example: "Input:  head = 1 -> 0 -> 1 -> null\nOutput: 5\n\nExplanation: (101) in base 2 = 1*4 + 0*2 + 1*1 = 5.",
      constraints: [
        "The linked list is not empty.",
        "Number of nodes will not exceed `30`.",
        "Each node's value is either `0` or `1`."
      ],
      howToThink: [
        "**Notice the direction:** The **most significant bit** is at `head`, just like reading a normal decimal number left-to-right.",
        "**Think of base 10 first:** If you read digits `4`, `2`, `7` one by one, you do `num = num * 10 + digit` (`0 → 4 → 42 → 427`).",
        "**Do the exact same in base 2:** Start `result = 0`. For every node, double what you have so far and add the current bit: `result = result * 2 + curr.val` (or equivalently `(result << 1) | curr.val`).",
        "**Check overflow:** At most `30` bits fits comfortably inside a positive 32-bit signed Java `int`."
      ],
      bruteForce: {
        approach:
          "Read all bits into a `StringBuilder` (or `ArrayList<Integer>`) first so you know the total length `len`, then loop backward multiplying each bit by `2^power`. Works, but takes two passes and extra space.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public int getDecimalValue(ListNode head) {
        List<Integer> bits = new ArrayList<>();
        ListNode curr = head;
        while (curr != null) {
            bits.add(curr.val);
            curr = curr.next;
        }
        int result = 0;
        int power = 1;
        for (int i = bits.size() - 1; i >= 0; i--) {
            result += bits.get(i) * power;
            power *= 2;
        }
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Accumulate the binary number in a single forward pass. For each node, shift the current result left by 1 bit (`result * 2`) and add the current node's bit (`curr.val`).",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int getDecimalValue(ListNode head) {
        int result = 0;
        ListNode curr = head;
        while (curr != null) {
            result = result * 2 + curr.val;
            curr = curr.next;
        }
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Horner's rule (`result = result * 2 + curr.val`) removes the need to know the list length beforehand, eliminating the extra buffer and the second pass.",
        alternatives: [
          "**`StringBuilder` + `Integer.parseInt(sb.toString(), 2)`:** Cute and concise, still `O(n)` space and slower than arithmetic.",
          "**Two-pass (count length, then use powers of 2):** `O(1)` space, just does double the traversal."
        ],
        honestNote:
          "Both `result = result * 2 + curr.val` and `result = (result << 1) | curr.val` compile down to equally fast operations. In interviews, `result * 2 + curr.val` is crystal clear to every reader."
      },
      dryRun: {
        setup: "Trace on `1 -> 0 -> 1 -> 1 -> null` with `result = 0`.",
        columns: ["Step", "curr.val", "Calculation", "result after"],
        rows: [
          ["1", "1", "0 * 2 + 1", "1"],
          ["2", "0", "1 * 2 + 0", "2"],
          ["3", "1", "2 * 2 + 1", "5"],
          ["4", "1", "5 * 2 + 1", "11"]
        ],
        result: "Returns `11` (`(1011)₂ = 8 + 2 + 1`)."
      },
      edgeCases: [
        "Single node `0` → returns `0`.",
        "Single node `1` → returns `1`.",
        "Leading zeros (`0 -> 0 -> 1 -> 0`) → `result` stays `0` until `1`, returns `2`."
      ],
      commonMistake:
        "Assuming the **least** significant bit comes first (like in *Add Two Numbers*) and multiplying by increasing powers of 2 while walking forward — that computes the reversed binary number."
    },

    /* ========================= QUESTION 198 ========================= */
    {
      number: 198,
      title: "Find Length of Linked List Cycle",
      difficulty: "Easy",
      statement:
        "Given the `head` of a singly linked list, return the **number of nodes in the cycle** if a cycle exists. If the linked list has no cycle, return `0`.",
      example: "Input:  head = 1 -> 2 -> 3 -> 4 -> 5 -> (back to node 3)\nOutput: 3\n\nExplanation: The cycle consists of nodes 3 -> 4 -> 5 -> 3, which has length 3.",
      constraints: [
        "The number of nodes in the list is in the range `[0, 10^4]`.",
        "`-10^5 <= Node.val <= 10^5`"
      ],
      howToThink: [
        "**Build directly on Question 191:** First, detect whether a cycle exists using Floyd's fast & slow pointers.",
        "**Notice where they meet:** When `slow == fast`, both pointers are guaranteed to be standing **inside** the cycle!",
        "**Count one full lap:** Freeze `slow` where it is. Move a runner `curr = slow.next` with `len = 1`, advancing `curr = curr.next` and `len++` until `curr == slow` again. That exact count is the cycle length.",
        "**What if there is no cycle?** `fast` reaches `null`, so immediately return `0`."
      ],
      bruteForce: {
        approach:
          "Traverse the list storing each visited `ListNode` reference mapped to its step index in a `HashMap<ListNode, Integer>`. The first time we revisit a node already in the map, the cycle length is simply `step - map.get(curr)`.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int cycleLength(ListNode head) {
        Map<ListNode, Integer> indexMap = new HashMap<>();
        ListNode curr = head;
        int step = 0;
        while (curr != null) {
            if (indexMap.containsKey(curr)) {
                return step - indexMap.get(curr);
            }
            indexMap.put(curr, step);
            step++;
            curr = curr.next;
        }
        return 0;
    }
}`
      },
      optimal: {
        approach:
          "Run Floyd's Tortoise and Hare until `slow == fast`. Once they collide inside the cycle, keep `slow` fixed and walk a pointer around the loop counting nodes until it returns to `slow`. Return `0` if `fast` ever reaches `null`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int cycleLength(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                int length = 1;
                ListNode curr = slow.next;
                while (curr != slow) {
                    curr = curr.next;
                    length++;
                }
                return length;
            }
        }
        return 0;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Walking one lap from the Floyd collision point removes the `HashMap<ListNode, Integer>` completely, achieving `O(1)` extra space instead of `O(n)`.",
        alternatives: [
          "**`HashMap<ListNode, Integer>` (`O(n)` space):** Gives the answer directly via `step - firstSeenStep`, useful if you also need the entry node index right away.",
          "**Resetting one pointer to `head`:** Finds the cycle *entry* (Question 201), which is extra unnecessary work when you only need the *length*."
        ],
        honestNote:
          "Wait — why initialize `length = 1` and `curr = slow.next` instead of `length = 0` and `curr = slow`? Because `while (curr != slow)` would exit immediately with `0` if you started `curr` at `slow`!"
      },
      dryRun: {
        setup: "Trace on `1 -> 2 -> 3 -> 4 -> 5 -> (back to 3)`.",
        columns: ["Phase", "slow", "fast / curr", "Notes"],
        rows: [
          ["Detect 1", "2", "3", "keep going"],
          ["Detect 2", "3", "5", "keep going"],
          ["Detect 3", "4", "4", "Collision inside cycle!"],
          ["Count 1", "4", "5", "length = 1 → move to 5"],
          ["Count 2", "4", "3", "length = 2 → move to 3"],
          ["Count 3", "4", "4", "length = 3 → back at slow, return 3"]
        ],
        result: "Returns cycle length `3`."
      },
      edgeCases: [
        "No cycle (`1 -> 2 -> 3 -> null`) → `fast` reaches `null`, returns `0`.",
        "Self-loop (`1 -> 1`) → collides at `1`, `curr = slow.next` is already `1`, loop skips, returns `length = 1`.",
        "Empty list (`null`) → returns `0`."
      ],
      commonMistake:
        "Starting `curr = slow` with `while (curr != slow)` and returning `0` even when a cycle exists — always step once first (`curr = slow.next; length = 1;`)."
    },

    /* ========================= QUESTION 199 ========================= */
    {
      number: 199,
      title: "Delete Node in a Linked List",
      difficulty: "Easy",
      statement:
        "You are given direct access **only** to a `node` inside a singly linked list — you are **not** given `head`. It is guaranteed that `node` is **not** the tail node. Delete the given `node` from the list (meaning its value should no longer be in the list and the list length decreases by 1).",
      example: "Input:  head = 4 -> 5 -> 1 -> 9,  node = 5\nOutput: 4 -> 1 -> 9\n\nExplanation: We cannot see node 4, so we overwrite node 5's value with 1 and skip over the original node 1.",
      constraints: [
        "The number of nodes in the list is in the range `[2, 1000]`.",
        "`-1000 <= Node.val <= 1000`",
        "All values are unique, and `node` is guaranteed **not** to be the last node."
      ],
      howToThink: [
        "**Notice what is impossible:** Without `head` (and without a `prev` pointer), you literally cannot touch the predecessor node's `next` pointer!",
        "**Ask yourself: what CAN I touch?** You can read and edit `node.val`, `node.next`, and `node.next.val`.",
        "**The clever identity trick:** Instead of removing the *box* `node`, turn `node` into a copy of `node.next` (`node.val = node.next.val;`) and then bypass the *next* box (`node.next = node.next.next;`).",
        "**Why the tail guarantee matters:** If `node` were the tail, `node.next` would be `null` and there would be nothing to copy from."
      ],
      bruteForce: {
        approach:
          "Shift every subsequent value one slot left from `node` until the second-to-last node, then set the second-to-last node's `next` pointer to `null`. Works without touching `head`, but wastes `O(n)` time doing unnecessary copies.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public void deleteNode(ListNode node) {
        ListNode curr = node;
        while (curr.next.next != null) {
            curr.val = curr.next.val;
            curr = curr.next;
        }
        curr.val = curr.next.val;
        curr.next = null;
    }
}`
      },
      optimal: {
        approach:
          "Copy the next node's value into the current node (`node.val = node.next.val`), then unlink the next node (`node.next = node.next.next`). Two lines, `O(1)` time, `O(1)` space.",
        time: "O(1)",
        space: "O(1)",
        code: `class Solution {
    public void deleteNode(ListNode node) {
        node.val = node.next.val;
        node.next = node.next.next;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Stopping after one copy-and-bypass removes the entire `while` loop that shifted the rest of the list, dropping runtime from `O(n)` to `O(1)`.",
        alternatives: [
          "**Value-shifting loop (`O(n)`):** Unnecessary because linking past `node.next` moves the entire suffix instantaneously.",
          "**Calling `node = node.next;`:** Does **nothing** in Java because object references are passed by value — it only updates the local parameter, not the caller's list!"
        ],
        honestNote:
          "In real-world systems, interviewers sometimes ask: *\"What is the downside of this trick?\"* Good answer: any **external pointer** that still references the original `node.next` object suddenly becomes detached/stale, and it cannot delete the tail node."
      },
      dryRun: {
        setup: "Trace on `4 -> 5 -> 1 -> 9 -> null` with `node = 5`.",
        columns: ["Line", "List state after line"],
        rows: [
          ["Initial", "4 -> [5] -> 1 -> 9 -> null"],
          ["`node.val = node.next.val;`", "4 -> [1] -> 1 -> 9 -> null"],
          ["`node.next = node.next.next;`", "4 -> [1] -> 9 -> null"]
        ],
        result: "List is now `4 -> 1 -> 9 -> null` (node `5` effectively gone)."
      },
      edgeCases: [
        "Two-node list (`4 -> 5 -> null`, `node = 4`) → copies `5` into `4`, sets `4.next = null`, leaves `5 -> null`.",
        "Deleting the head without having `head` reference → works seamlessly because we mutate `head`'s box in-place.",
        "External reference to `node.next` → note in interviews that this technique breaks if callers hold pointers to the bypassed node."
      ],
      commonMistake:
        "Writing `node = node.next;` thinking it replaces the node in the list. In Java, reassigning a parameter never changes the caller's `prev.next` link."
    },

    /* ========================= QUESTION 200 ========================= */
    {
      number: 200,
      title: "Remove Nth Node From End of List",
      difficulty: "Medium",
      statement:
        "Given the `head` of a singly linked list, remove the `n`th node from the **end** of the list and return its head. Try to do this in **one pass**.",
      example: "Input:  head = 1 -> 2 -> 3 -> 4 -> 5,  n = 2\nOutput: 1 -> 2 -> 3 -> 5\n\nExplanation: The 2nd node from the end is node 4; removing it leaves 1 -> 2 -> 3 -> 5.",
      constraints: [
        "The number of nodes in the list is `sz` (`1 <= sz <= 30`).",
        "`0 <= Node.val <= 100`",
        "`1 <= n <= sz`"
      ],
      howToThink: [
        "**First, two-pass intuition:** Count total length `L`. The node to delete is at index `L - n`, so stop at its predecessor (`L - n - 1`) and unlink it.",
        "**Now think: how do we stop at the predecessor in ONE pass?** Maintain a fixed **ruler gap** of `n` nodes between two pointers `fast` and `slow`!",
        "**Use a dummy node to protect the head:** What if `n == sz` (removing the very first node)? Start **both** `slow = dummy` and `fast = dummy`. Advance `fast` by `n` steps (so `fast` is `n` nodes ahead of `slow`).",
        "**Slide the ruler until `fast.next == null`:** Move both pointers together 1 step at a time. When `fast` lands on the last node, `slow` lands **right before** the node to delete — execute `slow.next = slow.next.next;` and return `dummy.next`."
      ],
      bruteForce: {
        approach:
          "Use a `dummy` node before `head`. In pass 1, count the total number of nodes `len`. In pass 2, advance `curr` from `dummy` exactly `len - n` steps so it stops directly before the target node, then bypass it with `curr.next = curr.next.next`.",
        time: "O(n) (two passes)",
        space: "O(1)",
        code: `class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0, head);
        int len = 0;
        ListNode curr = head;
        while (curr != null) {
            len++;
            curr = curr.next;
        }
        curr = dummy;
        for (int i = 0; i < len - n; i++) {
            curr = curr.next;
        }
        curr.next = curr.next.next;
        return dummy.next;
    }
}`
      },
      optimal: {
        approach:
          "Create `dummy -> head` and place both `slow` and `fast` at `dummy`. Advance `fast` forward by `n` steps to create a gap of `n`. Then advance both pointers together while `fast.next != null`. When the loop stops, `slow.next` is the exact `n`th node from the end — remove it and return `dummy.next`.",
        time: "O(n) (single pass)",
        space: "O(1)",
        code: `class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0, head);
        ListNode slow = dummy;
        ListNode fast = dummy;

        // Create a gap of n nodes between fast and slow
        for (int i = 0; i < n; i++) {
            fast = fast.next;
        }

        // Slide until fast hits the very last node
        while (fast.next != null) {
            slow = slow.next;
            fast = fast.next;
        }

        // Remove the target node
        slow.next = slow.next.next;
        return dummy.next;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The fixed-gap two-pointer ruler eliminates the length-counting pass so you find the predecessor of the `n`th-from-end node in a single sweep.",
        alternatives: [
          "**Two-pass length counting (`O(1)` space):** Same Big-O, actually very readable, just doesn't satisfy the classic \"one pass\" follow-up.",
          "**Storing all nodes in an `ArrayList` (`O(n)` space):** Wastes memory when two pointers do it in `O(1)`."
        ],
        honestNote:
          "Starting both at `dummy` and checking `while (fast.next != null)` is much cleaner than advancing `fast` by `n + 1` steps and checking `while (fast != null)`. Both work, just pick one and verify on `n = 1` and `n = len`."
      },
      dryRun: {
        setup: "Trace on `1 -> 2 -> 3 -> 4 -> 5`, `n = 2`, with `dummy -> 1 -> 2 -> 3 -> 4 -> 5`.",
        columns: ["Phase", "slow", "fast", "Notes"],
        rows: [
          ["Init gap 1", "dummy", "1", "i = 0"],
          ["Init gap 2", "dummy", "2", "i = 1 (gap = 2 done)"],
          ["Slide 1", "1", "3", "fast.next != null"],
          ["Slide 2", "2", "4", "fast.next != null"],
          ["Slide 3", "3", "5", "fast.next == null → stop!"],
          ["Delete", "3", "5", "`3.next = 5` removes node 4"]
        ],
        result: "Returns `dummy.next` → `1 -> 2 -> 3 -> 5`."
      },
      edgeCases: [
        "Single node (`1`, `n = 1`) → `fast` moves to `1`, `fast.next` is `null`, `dummy.next = null`, returns `null`.",
        "Remove head (`1 -> 2`, `n = 2`) → `fast` moves to `2`, loop skips, `dummy.next = 2`, returns `2`.",
        "Remove tail (`1 -> 2 -> 3`, `n = 1`) → `slow` stops at `2`, `2.next = null`, returns `1 -> 2`."
      ],
      commonMistake:
        "Off-by-one error: advancing `fast` `n` times from `head` instead of `dummy`, then crashing on `n == sz` when removing the head."
    },

    /* ========================= QUESTION 201 ========================= */
    {
      number: 201,
      title: "Linked List Cycle II",
      difficulty: "Medium",
      statement:
        "Given the `head` of a linked list, return the **node where the cycle begins**. If there is no cycle, return `null`. Do not modify the linked list.",
      example: "Input:  head = 3 -> 2 -> 0 -> -4 -> (back to node 2)\nOutput: Node 2\n\nExplanation: The cycle starts at node 2 (the tail -4 connects back to node 2).",
      constraints: [
        "The number of nodes in the list is in the range `[0, 10^4]`.",
        "`-10^5 <= Node.val <= 10^5`"
      ],
      howToThink: [
        "**Phase 1 — detect the cycle:** Run Floyd's `slow` (+1) and `fast` (+2) from `head`. If `fast` hits `null`, return `null`.",
        "**Ask the crucial math question:** When they collide, how far is `head` from the cycle **entry** compared to how far the **meeting point** is from the cycle entry?",
        "**Simple 2-line proof:** Let `a` = steps from `head` to entry, `b` = steps from entry to meeting point, and `c` = cycle length. When they meet, `fast` traveled twice as far as `slow`: `2(a + b) = a + b + k*c` → `a + b = k*c` → `a = k*c - b`.",
        "**What that means in plain English:** Walking `a` steps from `head` lands at the **cycle entry**. Walking `a` steps from the **meeting point** also lands at the **cycle entry** (wrapping cleanly around the loop `k` times)! So reset `p1 = head`, keep `p2 = slow`, and step both **1 node at a time** until `p1 == p2`."
      ],
      bruteForce: {
        approach:
          "Walk through the list storing every visited `ListNode` reference in a `HashSet<ListNode>`. The very first node you encounter that is already in the set is guaranteed to be the start of the cycle. If `curr` hits `null`, return `null`.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public ListNode detectCycle(ListNode head) {
        Set<ListNode> visited = new HashSet<>();
        ListNode curr = head;
        while (curr != null) {
            if (!visited.add(curr)) {
                return curr;
            }
            curr = curr.next;
        }
        return null;
    }
}`
      },
      optimal: {
        approach:
          "Phase 1: move `slow` by 1 and `fast` by 2 from `head` until they meet (or return `null` if `fast` reaches the end). Phase 2: start a new pointer `entry = head` and advance both `entry` and `slow` by 1 step at a time until `entry == slow`. Return `entry`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public ListNode detectCycle(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;

        // Phase 1: Detect collision inside cycle
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                // Phase 2: Find exact cycle entry
                ListNode entry = head;
                while (entry != slow) {
                    entry = entry.next;
                    slow = slow.next;
                }
                return entry;
            }
        }
        return null;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Floyd's two-phase algorithm replaces the `O(n)` `HashSet` with `O(1)` extra space using the exact meeting-point distance invariant `a ≡ -b (mod c)`.",
        alternatives: [
          "**`HashSet<ListNode>` (`O(n)` space):** Very easy to code and verify, great starting point before presenting the `O(1)` proof.",
          "**Finding cycle length `c` first, then fixed gap `c`:** Also `O(n)` time and `O(1)` space — advance `p2` by `c`, then step `p1` and `p2` together until they meet. Nice intuitive fallback if you forget the phase-2 proof!"
        ],
        honestNote:
          "Practice reciting the 2-line proof (`2(a + b) = a + b + kc ⇒ a = kc - b`) once before interviews — interviewers almost always ask *\"why does resetting one pointer to head work?\"*"
      },
      dryRun: {
        setup: "Trace on `3 -> 2 -> 0 -> -4 -> (back to 2)` (`a = 1`, cycle len `c = 3`).",
        columns: ["Phase", "slow / entry", "fast / slow", "Notes"],
        rows: [
          ["P1 step 1", "2", "0", "moving"],
          ["P1 step 2", "0", "2", "moving"],
          ["P1 step 3", "-4", "-4", "Meeting point is -4 (b = 2)"],
          ["P2 init", "entry = 3", "slow = -4", "reset entry to head"],
          ["P2 step 1", "entry = 2", "slow = 2", "entry == slow → return 2!"]
        ],
        result: "Returns node `2`, the exact start of the cycle."
      },
      edgeCases: [
        "No cycle (`1 -> 2 -> 3 -> null`) → returns `null`.",
        "Cycle starts right at `head` (`1 -> 2 -> 3 -> 1`) → phase 1 meets at `1`, phase 2 `entry == slow` immediately, returns `1`.",
        "Single node self-loop (`1 -> 1`) → returns `1`."
      ],
      commonMistake:
        "Assuming the **first collision node** (`slow == fast`) in Phase 1 is the cycle entry! In `3 -> 2 -> 0 -> -4 -> 2`, they collide at `-4`, **not** at `2`."
    },

    /* ========================= QUESTION 202 ========================= */
    {
      number: 202,
      title: "Find the Duplicate Number",
      difficulty: "Medium",
      statement:
        "Given an array `nums` containing `n + 1` integers where every integer is in the range `[1, n]` inclusive, there is **only one repeated number** (though it may appear two or more times). Return that duplicate number **without modifying `nums`** and using only `O(1)` extra space.",
      example: "Input:  nums = [1, 3, 4, 2, 2]\nOutput: 2\n\nExplanation: Values are in [1, 4], array length is 5, and 2 is repeated.",
      constraints: [
        "`1 <= n <= 10^5`",
        "`nums.length == n + 1`",
        "`1 <= nums[i] <= n`",
        "All integers except one appear once; the duplicate may appear **2 or more** times. Cannot modify `nums`; must use `O(1)` extra space."
      ],
      howToThink: [
        "**Notice the strict rules:** No sorting (modifies `nums`), no `HashSet` (uses `O(n)` space), and no XOR trick (the duplicate might appear 3+ times!).",
        "**The magical perspective shift:** Treat the array as a **linked list** where each index `i` points to the next index `nums[i]` (`i -> nums[i]`).",
        "**Why is there guaranteed to be a cycle?** Because values are strictly in `[1, n]`, index `0` is **never** pointed to by any element — it is our safe starting `head`! And since **two** indices hold the **same duplicate value `d`**, both indices point to node `d` — making `d` the **exact cycle entry**!",
        "**Apply Question 201 verbatim:** Replace `p = p.next` with `p = nums[p]` and `p = p.next.next` with `p = nums[nums[p]]`."
      ],
      bruteForce: {
        approach:
          "Use a `HashSet<Integer>` to remember numbers already seen while scanning `nums`. The first value that fails `seen.add(num)` is the duplicate. Violates the `O(1)` extra space constraint, so mention it as the naive baseline first.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public int findDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int num : nums) {
            if (!seen.add(num)) {
                return num;
            }
        }
        return -1;
    }
}`
      },
      optimal: {
        approach:
          "Model `i -> nums[i]` as a singly linked list starting at index `0`. Run Floyd's Cycle Detection Phase 1 (`slow = nums[slow]`, `fast = nums[nums[fast]]`) using a `do-while` loop until they meet. Then reset `entry = 0` and step both `entry = nums[entry]` and `slow = nums[slow]` by 1 until they meet at the cycle entrance — which is the duplicate number.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int findDuplicate(int[] nums) {
        // Phase 1: Find intersection inside the cycle
        int slow = nums[0];
        int fast = nums[nums[0]];
        while (slow != fast) {
            slow = nums[slow];
            fast = nums[nums[fast]];
        }

        // Phase 2: Find cycle entry = duplicate value
        int entry = 0;
        while (entry != slow) {
            entry = nums[entry];
            slow = nums[slow];
        }
        return entry;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Viewing `nums` as an implicit linked list lets Floyd's algorithm find the duplicate in `O(n)` time, `O(1)` space, and zero mutation — even when the duplicate repeats 3, 4, or `n` times.",
        alternatives: [
          "**`HashSet` (`O(n)` space):** Violates the `O(1)` space requirement.",
          "**Sorting (`O(n log n)`):** Violates the read-only input requirement.",
          "**Negating `nums[abs(x)]` in-place:** Clever, but mutates `nums` (violates the read-only constraint).",
          "**Binary Search on answer range `[1, n]` (`O(n log n)` time, `O(1)` space):** Valid read-only `O(1)`-space alternative using counting (`count <= mid`)."
        ],
        honestNote:
          "Remember **why** `0` is guaranteed to start outside the cycle: all array values are in `[1, n]`, so no node ever has a pointer to `0` (`nums[i] != 0` for all `i`)."
      },
      dryRun: {
        setup: "Trace on `nums = [1, 3, 4, 2, 2]`. Graph: `0 -> 1 -> 3 -> 2 -> 4 -> 2` (cycle `2 <-> 4`).",
        columns: ["Phase", "slow / entry", "fast / slow", "Notes"],
        rows: [
          ["P1 init", "slow = nums[0] = 1", "fast = nums[nums[0]] = 3", "after 1 step"],
          ["P1 step 2", "slow = nums[1] = 3", "fast = nums[nums[3]] = 4", "moving"],
          ["P1 step 3", "slow = nums[3] = 2", "fast = nums[nums[4]] = 4", "moving"],
          ["P1 step 4", "slow = nums[2] = 4", "fast = nums[nums[4]] = 4", "collision at 4!"],
          ["P2 init", "entry = 0", "slow = 4", "reset entry to 0"],
          ["P2 step 1", "entry = nums[0] = 1", "slow = nums[4] = 2", "moving"],
          ["P2 step 2", "entry = nums[1] = 3", "slow = nums[2] = 4", "moving"],
          ["P2 step 3", "entry = nums[3] = 2", "slow = nums[4] = 2", "match → return 2!"]
        ],
        result: "Returns duplicate value `2`."
      },
      edgeCases: [
        "Minimum size `nums = [1, 1]` → `slow = 1`, `fast = 1`, `entry` moves `0 -> 1`, returns `1`.",
        "Duplicate repeated more than twice `[2, 2, 2, 2, 2]` → `0 -> 2 -> 2` self-loop, returns `2`.",
        "Duplicate at the end `[1, 2, 3, 4, 4]` → cycle `4 -> 4`, returns `4`."
      ],
      commonMistake:
        "Starting both `slow = 0, fast = 0` with `while (slow != fast)` — the loop exits immediately on iteration 0 and wrongly returns `0` (which isn't even in `[1, n]`)."
    },

    /* ========================= QUESTION 203 ========================= */
    {
      number: 203,
      title: "Reorder List",
      difficulty: "Medium",
      statement:
        "Given the `head` of a singly linked list `L0 -> L1 -> ... -> Ln-1 -> Ln`, reorder it **in-place** to become `L0 -> Ln -> L1 -> Ln-1 -> L2 -> Ln-2 -> ...`. You may not modify the values in the nodes — only node pointers may be changed.",
      example: "Input:  head = 1 -> 2 -> 3 -> 4 -> 5 -> null\nOutput: 1 -> 5 -> 2 -> 4 -> 3 -> null\n\nExplanation: First node paired with last, second paired with second-to-last, with the middle node 3 remaining at the end.",
      constraints: [
        "The number of nodes in the list is in the range `[1, 5 * 10^4]`.",
        "`1 <= Node.val <= 1000`"
      ],
      howToThink: [
        "**Notice what the output actually is:** It is just the **first half** zipped/interleaved with the **reversed second half**!",
        "**You already built every piece:** Break this intimidating Medium into 3 easy sub-problems you already mastered:\n1. **Find the middle** (end of first half) with fast/slow.\n2. **Cut & reverse** the second half (`ListNode second = reverse(slow.next); slow.next = null;`).\n3. **Merge / interleave** nodes alternately from `first` and `second`.",
        "**Watch the cut line:** Setting `slow.next = null;` is critical — without cutting the two halves apart, the final node stays connected and creates a **cycle**!"
      ],
      bruteForce: {
        approach:
          "Store every `ListNode` reference inside an `ArrayList<ListNode>`. Use two indices `left = 0` and `right = n - 1` to stitch `left -> right -> (left + 1)` together from outside in, and terminate the final node with `next = null`.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public void reorderList(ListNode head) {
        if (head == null || head.next == null) return;
        List<ListNode> nodes = new ArrayList<>();
        ListNode curr = head;
        while (curr != null) {
            nodes.add(curr);
            curr = curr.next;
        }
        int left = 0, right = nodes.size() - 1;
        while (left < right) {
            nodes.get(left).next = nodes.get(right);
            left++;
            if (left == right) break;
            nodes.get(right).next = nodes.get(left);
            right--;
        }
        nodes.get(left).next = null;
    }
}`
      },
      optimal: {
        approach:
          "Three clean steps in `O(1)` extra space: (1) Find the end of the first half with `slow = head`, `fast = head.next`. (2) Split (`slow.next = null`) and reverse the second half. (3) Interleave `first` and `second` one node at a time until `second` runs out.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public void reorderList(ListNode head) {
        if (head == null || head.next == null) return;

        // 1. Find end of first half
        ListNode slow = head;
        ListNode fast = head.next;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }

        // 2. Split list and reverse second half
        ListNode second = reverse(slow.next);
        slow.next = null;

        // 3. Interleave first and second halves
        ListNode first = head;
        while (second != null) {
            ListNode tmp1 = first.next;
            ListNode tmp2 = second.next;

            first.next = second;
            second.next = tmp1;

            first = tmp1;
            second = tmp2;
        }
    }

    private ListNode reverse(ListNode head) {
        ListNode prev = null, curr = head;
        while (curr != null) {
            ListNode nextTemp = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nextTemp;
        }
        return prev;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Combining middle-finding, in-place reversal, and zipping removes the `ArrayList<ListNode>` buffer, achieving `O(n)` time and `O(1)` extra space.",
        alternatives: [
          "**`ArrayList<ListNode>` + two pointers (`O(n)` space):** Very straightforward and avoids reversing, great brute-force step to explain first.",
          "**Repeatedly walking to find the tail and inserting it (`O(n²)`):** Too slow when `n = 5 * 10^4`."
        ],
        honestNote:
          "With `fast = head.next`, the first half always has length `>=` the second half (equal on even `n`, one longer on odd `n`). That guarantees `while (second != null)` cleanly finishes without needing any leftover-tail handling."
      },
      dryRun: {
        setup: "Trace on `1 -> 2 -> 3 -> 4 -> 5`.",
        columns: ["Step", "first", "second", "Action"],
        rows: [
          ["Split & reverse", "1 -> 2 -> 3 -> null", "5 -> 4 -> null", "middle was 3; cut after 3"],
          ["Zip 1", "1", "5", "1 -> 5 -> 2; advance to (2, 4)"],
          ["Zip 2", "2", "4", "2 -> 4 -> 3; advance to (3, null)"],
          ["Done", "3", "null", "loop ends; 3.next is already null"]
        ],
        result: "Final list: `1 -> 5 -> 2 -> 4 -> 3 -> null`."
      },
      edgeCases: [
        "Single node (`1`) → early return leaves `1`.",
        "Two nodes (`1 -> 2`) → `first = 1`, `second = 2`, zips to `1 -> 2 -> null`.",
        "Even length (`1 -> 2 -> 3 -> 4`) → splits into `1 -> 2` and `4 -> 3`, zips to `1 -> 4 -> 2 -> 3`."
      ],
      commonMistake:
        "Forgetting `slow.next = null;` before zipping — this leaves the old tail of the first half pointing into the second half and creates an **infinite cycle** (Time Limit Exceeded / Memory Limit Exceeded)."
    },

    /* ========================= QUESTION 204 ========================= */
    {
      number: 204,
      title: "Add Two Numbers",
      difficulty: "Medium",
      statement:
        "You are given two non-empty linked lists representing two non-negative integers. The digits are stored in **reverse order** (ones digit first), and each node contains a single digit. Add the two numbers and return the sum as a linked list in the same reverse order.",
      example: "Input:  l1 = 2 -> 4 -> 3,  l2 = 5 -> 6 -> 4\nOutput: 7 -> 0 -> 8\n\nExplanation: 342 + 465 = 807, stored in reverse as 7 -> 0 -> 8.",
      constraints: [
        "The number of nodes in each list is in the range `[1, 100]`.",
        "`0 <= Node.val <= 9`",
        "No leading zeros (except the number `0` itself)."
      ],
      howToThink: [
        "**Why is reverse order a gift?** You already add numbers from the **ones place** upward on paper — so you can add node by node in a single left-to-right pass!",
        "**Never convert to `int` or `long`:** Lists can have **100 digits**, far beyond `Long.MAX_VALUE` (19 digits).",
        "**Use one clean loop condition:** `while (l1 != null || l2 != null || carry != 0)`. Keeping `carry != 0` inside the loop condition automatically appends a final node for cases like `99 + 1 = 100`!",
        "**Use a dummy head node** so appending every new digit node (`sum % 10`) needs zero special cases."
      ],
      bruteForce: {
        approach:
          "Build the two numbers as reversed `String` values, parse them with `java.math.BigInteger`, add them, and build a new linked list from the result digits backward. Works without manual carry logic, but relies on heavy `BigInteger` allocations.",
        time: "O(max(n, m))",
        space: "O(max(n, m))",
        code: `import java.math.BigInteger;

class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        String s1 = toNumberString(l1);
        String s2 = toNumberString(l2);
        BigInteger sum = new BigInteger(s1).add(new BigInteger(s2));
        String total = sum.toString();

        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int i = total.length() - 1; i >= 0; i--) {
            tail.next = new ListNode(total.charAt(i) - '0');
            tail = tail.next;
        }
        return dummy.next;
    }

    private String toNumberString(ListNode node) {
        StringBuilder sb = new StringBuilder();
        while (node != null) {
            sb.append(node.val);
            node = node.next;
        }
        return sb.reverse().toString();
    }
}`
      },
      optimal: {
        approach:
          "Simulate grade-school column addition directly on the lists using a `dummy` head, a `tail` pointer, and an integer `carry`. While either list still has nodes or `carry != 0`, sum the available digits plus `carry`, update `carry = sum / 10`, and append a new node with `sum % 10`.",
        time: "O(max(n, m))",
        space: "O(1) extra (O(max(n, m)) for the output list)",
        code: `class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        int carry = 0;

        while (l1 != null || l2 != null || carry != 0) {
            int d1 = (l1 != null) ? l1.val : 0;
            int d2 = (l2 != null) ? l2.val : 0;

            int sum = d1 + d2 + carry;
            carry = sum / 10;
            tail.next = new ListNode(sum % 10);
            tail = tail.next;

            if (l1 != null) l1 = l1.next;
            if (l2 != null) l2 = l2.next;
        }
        return dummy.next;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Direct digit-by-digit addition with a `dummy` head and `carry != 0` loop guard removes `BigInteger` conversions, string reversals, and all post-loop carry special cases.",
        alternatives: [
          "**`BigInteger` conversion:** Interviewers almost always frown on delegating arithmetic to `BigInteger` here — they want to see clean carry/pointer handling.",
          "**Converting to `long`:** Completely wrong — overflows for inputs with more than 19 digits."
        ],
        honestNote:
          "Watch how cleanly `d1 = (l1 != null) ? l1.val : 0` handles lists of **different lengths** (like `9999 + 99`) without writing separate cleanup loops."
      },
      dryRun: {
        setup: "Trace on `l1 = 9 -> 9`, `l2 = 1` (`99 + 1 = 100`).",
        columns: ["Iter", "d1", "d2", "carry in", "sum", "digit", "carry out"],
        rows: [
          ["1", "9", "1", "0", "10", "0", "1"],
          ["2", "9", "0", "1", "10", "0", "1"],
          ["3", "0", "0", "1", "1", "1", "0"]
        ],
        result: "Returns `0 -> 0 -> 1` (represents `100`)."
      },
      edgeCases: [
        "Zero plus zero (`0` and `0`) → one iteration, returns `0`.",
        "Final carry creates an extra digit (`9 -> 9 -> 9` + `1`) → returns `0 -> 0 -> 0 -> 1`.",
        "Very different lengths (`9 -> 9 -> 9 -> 9` + `1`) → shorter list contributes `0` cleanly."
      ],
      commonMistake:
        "Forgetting `|| carry != 0` in the `while` condition (or forgetting to check `if (carry > 0)` after the loop), which drops the leading `1` in `99 + 1`."
    },

    /* ========================= QUESTION 205 ========================= */
    {
      number: 205,
      title: "Copy List with Random Pointer",
      difficulty: "Medium",
      statement:
        "A linked list of length `n` has nodes containing `val`, `next`, and an extra `random` pointer that can point to **any** node in the list or `null`. Construct and return a **deep copy** of the list (no copied node may point to any original node).",
      example: "Input:  [[7, null], [13, 0], [11, 4], [10, 2], [1, 0]]  (each pair is [val, randomIndex])\nOutput: New list with identical values, next links, and random links pointing strictly to cloned nodes.",
      constraints: [
        "`0 <= n <= 1000`",
        "`-10^4 <= Node.val <= 10^4`",
        "`Node.random` is `null` or points to some node in the list."
      ],
      howToThink: [
        "**Why can't we just clone in one straight pass?** While creating clone `A'`, `A.random` might point forward to node `D` — and clone `D'` does not exist yet!",
        "**First clean solution (`HashMap`):** Pass 1 creates every clone and stores `map.put(orig, clone)`. Pass 2 wires `clone.next = map.get(orig.next)` and `clone.random = map.get(orig.random)`. (`O(n)` time, `O(n)` space.)",
        "**Can we drop the `HashMap` to `O(1)` extra space?** Yes! Where can we temporarily store \"the clone of `orig`\" without a map? **Right next to `orig` itself** (`orig -> clone -> origNext`)!",
        "**Three clean passes (weave, copy random, unweave):**\n1. Insert each clone immediately after its original (`A -> A' -> B -> B'`).\n2. Now `orig.random`'s clone is always `orig.random.next`! Set `orig.next.random = orig.random.next`.\n3. Detach the interleaved chain back into the original list and the cloned list."
      ],
      bruteForce: {
        approach:
          "Use a `HashMap<Node, Node>` mapping each original node reference to its newly allocated clone. In pass 1, create every clone node. In pass 2, assign `clone.next = map.get(orig.next)` and `clone.random = map.get(orig.random)` (note `HashMap.get(null)` conveniently returns `null`).",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public Node copyRandomList(Node head) {
        if (head == null) return null;
        Map<Node, Node> map = new HashMap<>();

        Node curr = head;
        while (curr != null) {
            map.put(curr, new Node(curr.val));
            curr = curr.next;
        }

        curr = head;
        while (curr != null) {
            Node clone = map.get(curr);
            clone.next = map.get(curr.next);
            clone.random = map.get(curr.random);
            curr = curr.next;
        }
        return map.get(head);
    }
}`
      },
      optimal: {
        approach:
          "Interleave cloned nodes right after each original node (`A -> A' -> B -> B'`). In pass 2, copy random pointers via `curr.next.random = curr.random.next` whenever `curr.random != null`. In pass 3, unweave both lists back to their clean original and cloned chains.",
        time: "O(n)",
        space: "O(1) extra (excluding output nodes)",
        code: `class Solution {
    public Node copyRandomList(Node head) {
        if (head == null) return null;

        // Pass 1: Interleave clone nodes after originals
        Node curr = head;
        while (curr != null) {
            Node clone = new Node(curr.val);
            clone.next = curr.next;
            curr.next = clone;
            curr = clone.next;
        }

        // Pass 2: Assign random pointers for clones
        curr = head;
        while (curr != null) {
            if (curr.random != null) {
                curr.next.random = curr.random.next;
            }
            curr = curr.next.next;
        }

        // Pass 3: Separate original list and cloned list
        Node dummy = new Node(0);
        Node copyTail = dummy;
        curr = head;
        while (curr != null) {
            Node clone = curr.next;
            curr.next = clone.next;     // restore original
            copyTail.next = clone;      // append to copy
            copyTail = clone;
            curr = curr.next;
        }
        return dummy.next;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Interleaving clones beside their originals acts as an implicit `O(1)` lookup table (`clone(x) = x.next`), removing the `HashMap` entirely and dropping auxiliary space to `O(1)`.",
        alternatives: [
          "**`HashMap<Node, Node>` (`O(n)` space):** Super readable and safe when concurrent reads forbid even temporary mutation of the original list. Always mention this first!",
          "**Matching by integer values instead of node references:** Completely broken when duplicate values exist."
        ],
        honestNote:
          "Pass 3 **must restore** the original list (`curr.next = clone.next`). Interviewers (and LeetCode's judge!) check that the original list was not corrupted."
      },
      dryRun: {
        setup: "Trace on `A(val=7, rand=B) -> B(val=13, rand=A)`.",
        columns: ["Pass", "List structure"],
        rows: [
          ["Pass 1 (Weave)", "`A -> A' -> B -> B' -> null`"],
          ["Pass 2 (Random)", "`A'.random = A.random.next = B'`; `B'.random = B.random.next = A'`"],
          ["Pass 3 (Unweave)", "Orig: `A -> B -> null`; Copy: `A' -> B' -> null`"]
        ],
        result: "Returns `A'` where every `next` and `random` points strictly to cloned nodes."
      },
      edgeCases: [
        "Empty list (`head = null`) → returns `null`.",
        "Self-random pointer (`A.random = A`) → `A'.random = A.random.next = A'` (points to clone itself!).",
        "All `random` pointers `null` → pass 2 safely skips, pass 3 separates cleanly."
      ],
      commonMistake:
        "Setting `curr.next.random = curr.random` instead of `curr.random.next` — that makes the clone point into the **original** list instead of the cloned list (shallow copy bug)."
    },

    /* ========================= QUESTION 206 ========================= */
    {
      number: 206,
      title: "Swap Nodes in Pairs",
      difficulty: "Medium",
      statement:
        "Given a singly linked list, swap every **two adjacent nodes** and return its head. You **must** solve the problem by changing node pointers, not by modifying node values.",
      example: "Input:  head = 1 -> 2 -> 3 -> 4 -> null\nOutput: 2 -> 1 -> 4 -> 3 -> null\n\nExplanation: Pair (1, 2) swaps to (2, 1), and pair (3, 4) swaps to (4, 3).",
      constraints: [
        "The number of nodes in the list is in the range `[0, 100]`.",
        "`0 <= Node.val <= 100`"
      ],
      howToThink: [
        "**Notice the head changes immediately:** Node `2` becomes the new head — so reach for a `dummy` node before `head` right away!",
        "**Name the 3 nodes involved in every swap:**\n- `prev`: node right before the pair\n- `first = prev.next`\n- `second = first.next`",
        "**Draw the 3 exact rewires (order matters!):**\n1. `first.next = second.next;` (connect `first` to the rest of the list)\n2. `second.next = first;` (flip pair)\n3. `prev.next = second;` (connect previous chain to new front of pair)",
        "**Advance `prev` for the next pair:** After swapping, `first` is now the **second** node of the pair — right before the next pair! So set `prev = first;`."
      ],
      bruteForce: {
        approach:
          "Copy all nodes into an `ArrayList<ListNode>`, swap references at indices `(0, 1)`, `(2, 3)`, ..., then re-link every node sequentially from index `0` to `n - 1` and set the final `next` to `null`. Works without careful pointer choreography, but uses `O(n)` extra memory.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public ListNode swapPairs(ListNode head) {
        if (head == null || head.next == null) return head;
        List<ListNode> nodes = new ArrayList<>();
        ListNode curr = head;
        while (curr != null) {
            nodes.add(curr);
            curr = curr.next;
        }
        for (int i = 0; i + 1 < nodes.size(); i += 2) {
            ListNode temp = nodes.get(i);
            nodes.set(i, nodes.get(i + 1));
            nodes.set(i + 1, temp);
        }
        for (int i = 0; i + 1 < nodes.size(); i++) {
            nodes.get(i).next = nodes.get(i + 1);
        }
        nodes.get(nodes.size() - 1).next = null;
        return nodes.get(0);
    }
}`
      },
      optimal: {
        approach:
          "Place a `dummy` node before `head` and set `prev = dummy`. While two nodes exist ahead (`prev.next != null && prev.next.next != null`), label them `first` and `second`, rewire the three links so `prev -> second -> first -> nextPair`, then advance `prev = first`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public ListNode swapPairs(ListNode head) {
        ListNode dummy = new ListNode(0, head);
        ListNode prev = dummy;

        while (prev.next != null && prev.next.next != null) {
            ListNode first = prev.next;
            ListNode second = first.next;

            // Swap pair: prev -> second -> first -> nextPair
            first.next = second.next;
            second.next = first;
            prev.next = second;

            // Advance prev to the end of the swapped pair
            prev = first;
        }
        return dummy.next;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Iterative in-place rewiring with a `dummy` node removes the `ArrayList` buffer and avoids call-stack overhead, keeping space strictly `O(1)`.",
        alternatives: [
          "**Swapping node `.val` fields:** Explicitly forbidden by the problem statement.",
          "**Recursive swap:** Clean 4 lines, but uses `O(n)` call-stack space; iterative is strictly better for linked lists."
        ],
        honestNote:
          "Think of *Swap Nodes in Pairs* as the warm-up for Question 211 (*Reverse Nodes in k-Group*) with `k = 2`. Once these 3 rewires feel effortless, `k`-group reversal is just the exact same pattern with a `reverse` helper."
      },
      dryRun: {
        setup: "Trace on `1 -> 2 -> 3 -> null` with `dummy -> 1 -> 2 -> 3 -> null`, `prev = dummy`.",
        columns: ["Iter", "prev", "first", "second", "List after swap", "prev after"],
        rows: [
          ["1", "dummy", "1", "2", "dummy -> 2 -> 1 -> 3 -> null", "1"],
          ["2", "1", "3", "null", "loop stops (`prev.next.next == null`)", "1"]
        ],
        result: "Returns `dummy.next` → `2 -> 1 -> 3 -> null`."
      },
      edgeCases: [
        "Empty list (`null`) → loop skips, returns `null`.",
        "Single node (`1`) → `prev.next.next` is `null`, returns `1`.",
        "Odd length (`1 -> 2 -> 3 -> 4 -> 5`) → last node `5` remains untouched at the end."
      ],
      commonMistake:
        "Advancing `prev = second;` instead of `prev = first;` after swapping — `second` is now **before** `first`, so jumping to `second` swaps `first` again and breaks the chain."
    },

    /* ========================= QUESTION 207 ========================= */
    {
      number: 207,
      title: "Reverse Linked List II",
      difficulty: "Medium",
      statement:
        "Given the `head` of a singly linked list and two 1-indexed integers `left` and `right` (`left <= right`), reverse the nodes of the list from position `left` to position `right` in-place, and return the modified list.",
      example: "Input:  head = 1 -> 2 -> 3 -> 4 -> 5,  left = 2,  right = 4\nOutput: 1 -> 4 -> 3 -> 2 -> 5\n\nExplanation: Positions 2..4 (nodes 2, 3, 4) are reversed in place; positions 1 and 5 stay put.",
      constraints: [
        "The number of nodes in the list is `n` (`1 <= n <= 500`).",
        "`-500 <= Node.val <= 500`",
        "`1 <= left <= right <= n`"
      ],
      howToThink: [
        "**Notice `left == 1` changes the head!** Always begin with `ListNode dummy = new ListNode(0, head);`.",
        "**Walk to the anchor right before `left`:** Advance `prev` exactly `left - 1` steps from `dummy` so `prev.next` is the `left`-th node.",
        "**Use the super-clean head-insertion trick (one pass!):** Let `curr = prev.next` (this node stays fixed as the **tail** of the reversed chunk). Repeat `right - left` times:\n- Pluck `nextNode = curr.next`\n- Bypass it: `curr.next = nextNode.next`\n- Insert it right after `prev`: `nextNode.next = prev.next; prev.next = nextNode;`",
        "**Why head-insertion is a dream:** You never have to stitch the front and back endpoints manually after reversing — `prev` and `curr` keep the entire list connected at every single step!"
      ],
      bruteForce: {
        approach:
          "Copy all node values into an `ArrayList<Integer>`, reverse the subarray `[left - 1, right - 1]` using two pointers, and write the values back into the linked list. Easy to verify, but uses `O(n)` memory and mutates values instead of rewiring nodes.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public ListNode reverseBetween(ListNode head, int left, int right) {
        if (head == null || left == right) return head;
        List<Integer> vals = new ArrayList<>();
        ListNode curr = head;
        while (curr != null) {
            vals.add(curr.val);
            curr = curr.next;
        }
        int i = left - 1, j = right - 1;
        while (i < j) {
            int tmp = vals.get(i);
            vals.set(i, vals.get(j));
            vals.set(j, tmp);
            i++;
            j--;
        }
        curr = head;
        for (int v : vals) {
            curr.val = v;
            curr = curr.next;
        }
        return head;
    }
}`
      },
      optimal: {
        approach:
          "Use a `dummy` node before `head`. Advance `prev` exactly `left - 1` steps. Keep `curr = prev.next` anchored at the start of the range, and perform `right - left` head-insertions: each iteration detaches `curr.next` and moves it immediately after `prev`.",
        time: "O(n) (single pass)",
        space: "O(1)",
        code: `class Solution {
    public ListNode reverseBetween(ListNode head, int left, int right) {
        if (head == null || left == right) return head;

        ListNode dummy = new ListNode(0, head);
        ListNode prev = dummy;

        // 1. Move prev to the node immediately before position left
        for (int i = 0; i < left - 1; i++) {
            prev = prev.next;
        }

        // 2. Repeatedly pluck curr.next and insert right after prev
        ListNode curr = prev.next;
        for (int i = 0; i < right - left; i++) {
            ListNode nextNode = curr.next;
            curr.next = nextNode.next;
            nextNode.next = prev.next;
            prev.next = nextNode;
        }

        return dummy.next;
    }
}`
      },
      whyThisPattern: {
        removes:
          "In-place head insertion eliminates the `ArrayList` buffer and removes the fragile endpoint reconnecting step required by standard 3-pointer reversal.",
        alternatives: [
          "**Disconnect `[left, right]`, run standard `reverse()`, reconnect:** Also `O(n)` time and `O(1)` space — completely valid if you find disconnecting clearer.",
          "**Value reversal via `ArrayList` (`O(n)` space):** Fails if node identity must be preserved."
        ],
        honestNote:
          "Notice `curr` **never moves** inside the loop — every node after `curr` gets plucked one by one and placed at `prev.next`. Visualizing that makes the 4 lines inside the loop unforgettable."
      },
      dryRun: {
        setup: "Trace on `1 -> 2 -> 3 -> 4 -> 5`, `left = 2`, `right = 4`. Anchor `prev = 1`, `curr = 2`.",
        columns: ["Step", "nextNode plucked", "List after head-insertion"],
        rows: [
          ["Initial", "-", "`dummy -> 1 -> [2] -> 3 -> 4 -> 5`"],
          ["i = 0", "`3`", "`dummy -> 1 -> 3 -> [2] -> 4 -> 5`"],
          ["i = 1", "`4`", "`dummy -> 1 -> 4 -> 3 -> [2] -> 5`"]
        ],
        result: "Returns `dummy.next` → `1 -> 4 -> 3 -> 2 -> 5`."
      },
      edgeCases: [
        "`left == right` → early guard returns `head` immediately.",
        "Reverse entire list (`left = 1`, `right = n`) → `prev = dummy`, cleanly reverses all nodes and returns `dummy.next`.",
        "Reverse prefix (`left = 1`, `right = 2` on `1 -> 2 -> 3`) → produces `2 -> 1 -> 3`."
      ],
      commonMistake:
        "Writing `nextNode.next = curr;` instead of `nextNode.next = prev.next;` — that works on iteration `0` (`prev.next == curr`), then **breaks on iteration `1`** when `prev.next` is already a newer node!"
    },

    /* ========================= QUESTION 208 ========================= */
    {
      number: 208,
      title: "Rotate List",
      difficulty: "Medium",
      statement:
        "Given the `head` of a singly linked list, rotate the list to the **right** by `k` places, where `k` is non-negative.",
      example: "Input:  head = 1 -> 2 -> 3 -> 4 -> 5,  k = 2\nOutput: 4 -> 5 -> 1 -> 2 -> 3\n\nExplanation: Rotating right by 2 brings the last 2 nodes (4, 5) to the front.",
      constraints: [
        "The number of nodes in the list is in the range `[0, 500]`.",
        "`-100 <= Node.val <= 100`",
        "`0 <= k <= 2 * 10^9`"
      ],
      howToThink: [
        "**Look at the giant constraint on `k`:** `k` can be **2 billion** while the list has only `500` nodes! Always compute `len` first and reduce `k = k % len;`.",
        "**Early exit:** If `head == null || head.next == null || k % len == 0`, return `head` immediately — no rewiring needed.",
        "**Think of closing the list into a ring:** While computing `len`, your pointer ends right on `tail`! Connect `tail.next = head;` to form a temporary circle.",
        "**Where do we break the circle?** Rotating right by `k` means the **new tail** is `len - k` steps from the old head (Wait: `len - k - 1` steps from `head`, which is `len - k` steps from `tail`). Cut `newTail.next = null;` and return `newHead`!"
      ],
      bruteForce: {
        approach:
          "Compute `len` and reduce `k = k % len`. Then repeat `k` times: walk to the second-to-last node, detach the last node, and prepend it to `head`. Correct, but `O(n * (k % n))` degrades to `O(n²)`.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public ListNode rotateRight(ListNode head, int k) {
        if (head == null || head.next == null || k == 0) return head;
        int len = 0;
        ListNode curr = head;
        while (curr != null) {
            len++;
            curr = curr.next;
        }
        k %= len;
        for (int i = 0; i < k; i++) {
            ListNode prev = head;
            while (prev.next.next != null) {
                prev = prev.next;
            }
            ListNode last = prev.next;
            prev.next = null;
            last.next = head;
            head = last;
        }
        return head;
    }
}`
      },
      optimal: {
        approach:
          "Walk once to compute `len` and keep a handle on `tail`. Reduce `k = k % len`; if `k == 0` return `head`. Temporarily form a ring (`tail.next = head`), walk `len - k - 1` steps from `head` to reach `newTail`, save `newHead = newTail.next`, break the ring (`newTail.next = null`), and return `newHead`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public ListNode rotateRight(ListNode head, int k) {
        if (head == null || head.next == null || k == 0) return head;

        // 1. Find length and tail node
        int len = 1;
        ListNode tail = head;
        while (tail.next != null) {
            tail = tail.next;
            len++;
        }

        // 2. Reduce k modulo len
        k %= len;
        if (k == 0) return head;

        // 3. Connect into a ring, find new tail, break ring
        tail.next = head;
        ListNode newTail = head;
        for (int i = 0; i < len - k - 1; i++) {
            newTail = newTail.next;
        }

        ListNode newHead = newTail.next;
        newTail.next = null;
        return newHead;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Closing the list into a ring and cutting once removes all repeated `k` rotations, dropping runtime from `O(n²)` to a single clean `O(n)` cut.",
        alternatives: [
          "**Fast/slow gap of `k % len`:** Also `O(n)` time and `O(1)` space; forming the ring is actually shorter because you already walked to `tail` while counting `len`.",
          "**Rotating `k` times without `% len`:** Times out immediately when `k = 2 * 10^9`."
        ],
        honestNote:
          "Double-check the loop bound `len - k - 1` on a tiny example! For `1 -> 2 -> 3`, `len = 3`, `k = 1`: we want `3 -> 1 -> 2`, so `newTail = 2` (which is `3 - 1 - 1 = 1` step from `head = 1`). Exact match!"
      },
      dryRun: {
        setup: "Trace on `1 -> 2 -> 3 -> 4 -> 5`, `k = 7`.",
        columns: ["Step", "State"],
        rows: [
          ["1. Measure", "`len = 5`, `tail = 5`"],
          ["2. Modulo", "`k = 7 % 5 = 2`"],
          ["3. Form ring", "`5.next = 1` (ring `1 -> 2 -> 3 -> 4 -> 5 -> 1`)"],
          ["4. Walk `5 - 2 - 1 = 2` steps", "`newTail` moves `1 -> 2 -> 3`"],
          ["5. Cut", "`newHead = 4`, `3.next = null`"]
        ],
        result: "Returns `4 -> 5 -> 1 -> 2 -> 3 -> null`."
      },
      edgeCases: [
        "Empty list or single node → early guard returns `head`.",
        "`k` is a multiple of `len` (e.g. `k = 10`, `len = 5`) → `k % len == 0`, returns `head` unchanged.",
        "`k = 2_000_000_000` → `k % len` runs in `O(1)` instantly."
      ],
      commonMistake:
        "Forgetting to break the ring (`newTail.next = null;`), leaving a circular list, OR walking `k` steps instead of `len - k - 1` (which rotates **left** instead of **right**)."
    },

    /* ========================= QUESTION 209 ========================= */
    {
      number: 209,
      title: "Sort List",
      difficulty: "Medium",
      statement:
        "Given the `head` of a singly linked list, return the list after sorting it in **ascending order**. Target `O(n log n)` time and `O(1)` extra memory space.",
      example: "Input:  head = 4 -> 2 -> 1 -> 3 -> null\nOutput: 1 -> 2 -> 3 -> 4 -> null\n\nExplanation: Nodes are rearranged in ascending value order using Merge Sort.",
      constraints: [
        "The number of nodes in the list is in the range `[0, 5 * 10^4]`.",
        "`-10^5 <= Node.val <= 10^5`"
      ],
      howToThink: [
        "**Why Merge Sort beats Quick Sort & Heap Sort on linked lists:** Linked lists have no `O(1)` random access, so Quick Sort partitioning and Heap indexing are awkward — whereas **splitting and merging** linked lists takes only pointer rewiring and `O(1)` extra memory!",
        "**Top-down vs bottom-up:** Top-down recursive Merge Sort is easy to write, but uses `O(log n)` call-stack space. To hit **true `O(1)` extra space** (and avoid recursion!), use **bottom-up iterative Merge Sort**.",
        "**Visualize bottom-up Merge Sort:**\n- Pass 1 (`step = 1`): merge adjacent pairs of size 1 → sorted runs of size 2.\n- Pass 2 (`step = 2`): merge adjacent pairs of size 2 → sorted runs of size 4.\n- Double `step <<= 1` until `step >= length`!",
        "**One tiny helper:** Write `split(ListNode head, int size)` to chop off the first `size` nodes and return the start of the remainder, plus our Question 192 `merge(l1, l2)` that returns the merged tail."
      ],
      bruteForce: {
        approach:
          "Copy all node values into an `ArrayList<Integer>`, call `Collections.sort(vals)`, and write the sorted values back into the linked list. Simple and `O(n log n)` time, but uses `O(n)` extra space and overwrites node values instead of sorting nodes.",
        time: "O(n log n)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

class Solution {
    public ListNode sortList(ListNode head) {
        if (head == null || head.next == null) return head;
        List<Integer> vals = new ArrayList<>();
        ListNode curr = head;
        while (curr != null) {
            vals.add(curr.val);
            curr = curr.next;
        }
        Collections.sort(vals);
        curr = head;
        for (int v : vals) {
            curr.val = v;
            curr = curr.next;
        }
        return head;
    }
}`
      },
      optimal: {
        approach:
          "Use **bottom-up iterative Merge Sort** for guaranteed `O(n log n)` time and true `O(1)` auxiliary space. First measure `len`. Then for `size = 1, 2, 4, ... < len`, walk through the list slicing adjacent sublists of length `size` with `split()`, merging each pair with a dummy-based `merge()`, and chaining the merged segments onto `prev`.",
        time: "O(n log n)",
        space: "O(1)",
        code: `class Solution {
    public ListNode sortList(ListNode head) {
        if (head == null || head.next == null) return head;

        // 1. Compute total length
        int len = 0;
        ListNode curr = head;
        while (curr != null) {
            len++;
            curr = curr.next;
        }

        ListNode dummy = new ListNode(0, head);

        // 2. Bottom-up merge passes: size = 1, 2, 4, ...
        for (int size = 1; size < len; size *= 2) {
            ListNode prev = dummy;
            curr = dummy.next;

            while (curr != null) {
                ListNode left = curr;
                ListNode right = split(left, size);
                curr = split(right, size);

                // Merge left and right, return the tail of merged segment
                prev = merge(left, right, prev);
            }
        }
        return dummy.next;
    }

    // Cuts list after 'size' nodes; returns head of remaining list
    private ListNode split(ListNode head, int size) {
        if (head == null) return null;
        for (int i = 1; i < size && head.next != null; i++) {
            head = head.next;
        }
        ListNode rest = head.next;
        head.next = null;
        return rest;
    }

    // Merges l1 and l2 onto prev.next; returns the new tail node
    private ListNode merge(ListNode l1, ListNode l2, ListNode prev) {
        ListNode tail = prev;
        while (l1 != null && l2 != null) {
            if (l1.val <= l2.val) {
                tail.next = l1;
                l1 = l1.next;
            } else {
                tail.next = l2;
                l2 = l2.next;
            }
            tail = tail.next;
        }
        tail.next = (l1 != null) ? l1 : l2;
        while (tail.next != null) {
            tail = tail.next;
        }
        return tail;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Bottom-up Merge Sort achieves optimal `O(n log n)` worst-case runtime with zero recursion stack and zero extra array buffers — hitting the exact `O(1)` space follow-up.",
        alternatives: [
          "**Top-down recursive Merge Sort (`O(n log n)` time, `O(log n)` stack space):** Easier to code in a hurry — split with fast/slow (`fast = head.next`), recurse on both halves, merge. Worth mentioning as the cleaner recursive variant if `O(log n)` stack is accepted.",
          "**Insertion Sort on linked list (`O(n²)`):** Times out at `n = 5 * 10^4`."
        ],
        honestNote:
          "Returning the **tail** from `merge(left, right, prev)` makes chaining consecutive merged blocks effortless: just `prev = merge(left, right, prev);`!"
      },
      dryRun: {
        setup: "Trace on `4 -> 2 -> 1 -> 3` (`len = 4`).",
        columns: ["Pass (size)", "Pairs merged", "List after pass"],
        rows: [
          ["size = 1", "`(4, 2)` → `2 -> 4`; `(1, 3)` → `1 -> 3`", "`2 -> 4 -> 1 -> 3`"],
          ["size = 2", "`(2 -> 4, 1 -> 3)` → `1 -> 2 -> 3 -> 4`", "`1 -> 2 -> 3 -> 4`"]
        ],
        result: "`size = 4 >= len`, loop ends; returns `1 -> 2 -> 3 -> 4`."
      },
      edgeCases: [
        "Empty list or single node → early guard returns `head`.",
        "Non-power-of-two length (e.g., `5` nodes) → `split()` safely stops at `null` and `merge()` handles `right == null` cleanly.",
        "Already sorted or reverse-sorted → still guaranteed `O(n log n)` worst-case time (unlike Quick Sort)."
      ],
      commonMistake:
        "In `merge()`, forgetting to advance `tail` all the way to the end of the attached remainder (`while (tail.next != null) tail = tail.next;`) — the next pair overwrites part of the previous merged list!"
    },

    /* ========================= QUESTION 210 ========================= */
    {
      number: 210,
      title: "LRU Cache",
      difficulty: "Medium",
      statement:
        "Design a **Least Recently Used (LRU) Cache** supporting `get(key)` and `put(key, value)`, both in **`O(1)` average time**:\n- `get(key)`: Return the value if `key` exists (and mark it as most recently used), else return `-1`.\n- `put(key, value)`: Update value if `key` exists, else insert `(key, value)`. If size exceeds `capacity`, evict the **least recently used** key first.",
      example: "LRUCache cache = new LRUCache(2);\ncache.put(1, 1);  // cache: {1=1}\ncache.put(2, 2);  // cache: {1=1, 2=2}\ncache.get(1);     // returns 1; cache order: [2(LRU), 1(MRU)]\ncache.put(3, 3);  // evicts key 2! cache order: [1(LRU), 3(MRU)]\ncache.get(2);     // returns -1",
      constraints: [
        "`1 <= capacity <= 3000`",
        "`0 <= key <= 10^4`, `0 <= value <= 10^5`",
        "At most `2 * 10^5` calls will be made to `get` and `put`."
      ],
      howToThink: [
        "**Combine two superpowers to get `O(1)` for everything:**\n1. Need `O(1)` lookup by key? → `HashMap<Integer, Node>`.\n2. Need `O(1)` move-to-front **and** `O(1)` evict-oldest? → **Doubly Linked List** (`prev` and `next` pointers)!",
        "**Why NOT a singly linked list?** To delete a middle node or evict the tail in `O(1)`, you need the **previous** node — which only a doubly linked list gives you instantly.",
        "**Use TWO permanent sentinel nodes (`head` and `tail`):** Keep MRU right after `head` (`head.next`) and LRU right before `tail` (`tail.prev`). With both sentinels in place, `remove(node)` and `addFirst(node)` **never** check for `null` or empty lists!",
        "**Store `key` inside `Node`!** Why? Because when evicting `tail.prev`, you must also delete it from the `HashMap` via `map.remove(lru.key)`."
      ],
      bruteForce: {
        approach:
          "Store `(key, value)` pairs in an `ArrayList<int[]>`, keeping the most recently used entry at the end. On `get` or `put`, scan linearly to find the key, remove it, and re-append to the end (or remove index `0` to evict). Simple, but `O(capacity)` per operation.",
        time: "O(capacity) per get/put",
        space: "O(capacity)",
        code: `import java.util.ArrayList;
import java.util.List;

class LRUCacheBrute {
    private final int capacity;
    private final List<int[]> list = new ArrayList<>(); // [key, value]

    public LRUCacheBrute(int capacity) {
        this.capacity = capacity;
    }

    public int get(int key) {
        for (int i = 0; i < list.size(); i++) {
            if (list.get(i)[0] == key) {
                int[] entry = list.remove(i);
                list.add(entry);
                return entry[1];
            }
        }
        return -1;
    }

    public void put(int key, int value) {
        for (int i = 0; i < list.size(); i++) {
            if (list.get(i)[0] == key) {
                int[] entry = list.remove(i);
                entry[1] = value;
                list.add(entry);
                return;
            }
        }
        if (list.size() == capacity) {
            list.remove(0);
        }
        list.add(new int[] { key, value });
    }
}`
      },
      optimal: {
        approach:
          "Maintain a `HashMap<Integer, Node>` paired with a **Doubly Linked List** framed by dummy `head` (MRU side) and `tail` (LRU side). Write two tiny `O(1)` helpers: `remove(node)` and `insertFront(node)`. On `get`, move the hit node to front. On `put`, update+move existing node, or insert new node at front and evict `tail.prev` if `map.size() > capacity`.",
        time: "O(1) average per get/put",
        space: "O(capacity)",
        code: `import java.util.HashMap;
import java.util.Map;

class LRUCache {
    private static class Node {
        int key, val;
        Node prev, next;
        Node(int key, int val) {
            this.key = key;
            this.val = val;
        }
    }

    private final int capacity;
    private final Map<Integer, Node> map;
    private final Node head; // dummy MRU boundary
    private final Node tail; // dummy LRU boundary

    public LRUCache(int capacity) {
        this.capacity = capacity;
        this.map = new HashMap<>();
        this.head = new Node(0, 0);
        this.tail = new Node(0, 0);
        head.next = tail;
        tail.prev = head;
    }

    public int get(int key) {
        Node node = map.get(key);
        if (node == null) return -1;
        remove(node);
        insertFront(node);
        return node.val;
    }

    public void put(int key, int value) {
        Node existing = map.get(key);
        if (existing != null) {
            existing.val = value;
            remove(existing);
            insertFront(existing);
            return;
        }
        if (map.size() == capacity) {
            Node lru = tail.prev;
            remove(lru);
            map.remove(lru.key);
        }
        Node fresh = new Node(key, value);
        insertFront(fresh);
        map.put(key, fresh);
    }

    private void remove(Node node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    private void insertFront(Node node) {
        node.next = head.next;
        node.prev = head;
        head.next.prev = node;
        head.next = node;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Pairing `HashMap` with a doubly linked list eliminates the `O(capacity)` linear scan and element shifting on every `get`, `put`, and eviction — turning all three into exact `O(1)` pointer updates.",
        alternatives: [
          "**Java's `LinkedHashMap` with `accessOrder = true`:** Production shortcut (`removeEldestEntry`), great to mention *after* coding the doubly linked list — interviewers almost always ask you to build the DLL yourself.",
          "**`ArrayList` scan (`O(n)`):** Far too slow with `2 * 10^5` operations."
        ],
        honestNote:
          "Always verify the order of the 4 pointer updates inside `insertFront(node)`: connect `node.next` and `node.prev` **before** overwriting `head.next`! Doing `head.next = node` first loses the old first node forever."
      },
      dryRun: {
        setup: "Trace `capacity = 2`. List shown MRU → LRU between `head` and `tail`.",
        columns: ["Call", "Return", "Order (MRU → LRU)", "map keys"],
        rows: [
          ["put(1, 10)", "-", "1", "{1}"],
          ["put(2, 20)", "-", "2 -> 1", "{1, 2}"],
          ["get(1)", "10", "1 -> 2", "{1, 2}"],
          ["put(3, 30)", "-", "3 -> 1 (evicted 2)", "{1, 3}"],
          ["get(2)", "-1", "3 -> 1", "{1, 3}"]
        ],
        result: "Every operation completes in strict `O(1)` time."
      },
      edgeCases: [
        "`capacity = 1` → putting key 2 immediately evicts key 1; dummy `head` and `tail` handle the 1-node list cleanly.",
        "`put` updating an **existing** key when cache is **full** → must NOT evict anything! Updating moves it to front and returns early.",
        "`get` on missing key → returns `-1` without modifying list order."
      ],
      commonMistake:
        "Forgetting to store `key` inside `Node` (unable to do `map.remove(lru.key)` on eviction), OR forgetting to call `remove`+`insertFront` when `put` updates an already-existing key."
    },

    /* ========================= QUESTION 211 ========================= */
    {
      number: 211,
      title: "Reverse Nodes in k-Group",
      difficulty: "Hard",
      statement:
        "Given the `head` of a singly linked list, reverse the nodes of the list **`k` at a time**, and return the modified list. If the number of remaining nodes at the end is **not a multiple of `k`**, leave those leftover nodes in their original order. You may only alter node links, not node values.",
      example: "Input:  head = 1 -> 2 -> 3 -> 4 -> 5,  k = 3\nOutput: 3 -> 2 -> 1 -> 4 -> 5\n\nExplanation: First group (1, 2, 3) reverses to (3, 2, 1). Only 2 nodes (4, 5) remain (< 3), so they stay unchanged.",
      constraints: [
        "The number of nodes in the list is `n` (`1 <= k <= n <= 5000`).",
        "`0 <= Node.val <= 1000`"
      ],
      howToThink: [
        "**Treat this as a clean modular loop:** Keep a `groupPrev` pointer right **before** the current group (starting at `dummy`).",
        "**Step 1 — Check if a full group of `k` exists:** Walk `kth = getKth(groupPrev, k)`. If `kth == null`, fewer than `k` nodes remain — **break** and return `dummy.next`!",
        "**Step 2 — Save the boundary right after the group:** `groupNext = kth.next;`.",
        "**Step 3 — Reverse the group directly onto `groupNext`:** Start `prev = groupNext` and `curr = groupPrev.next`. While `curr != groupNext`, flip `curr.next = prev`. Starting `prev = groupNext` automatically stitches the reversed group's tail to the rest of the list!",
        "**Step 4 — Reconnect the front and advance:** Save `newGroupPrev = groupPrev.next` (the old first node, now the tail of the reversed group!), set `groupPrev.next = kth`, then `groupPrev = newGroupPrev`."
      ],
      bruteForce: {
        approach:
          "Collect all `ListNode` references into an `ArrayList<ListNode>`. For each full chunk `[i, i + k - 1]`, reverse that slice of references in the array, then re-link all nodes in order and terminate with `null`. Straightforward to verify, but uses `O(n)` extra memory.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public ListNode reverseKGroup(ListNode head, int k) {
        if (head == null || k <= 1) return head;
        List<ListNode> nodes = new ArrayList<>();
        ListNode curr = head;
        while (curr != null) {
            nodes.add(curr);
            curr = curr.next;
        }
        for (int i = 0; i + k <= nodes.size(); i += k) {
            int l = i, r = i + k - 1;
            while (l < r) {
                ListNode tmp = nodes.get(l);
                nodes.set(l, nodes.get(r));
                nodes.set(r, tmp);
                l++;
                r--;
            }
        }
        for (int i = 0; i + 1 < nodes.size(); i++) {
            nodes.get(i).next = nodes.get(i + 1);
        }
        nodes.get(nodes.size() - 1).next = null;
        return nodes.get(0);
    }
}`
      },
      optimal: {
        approach:
          "Use a `dummy` node and maintain `groupPrev` just before each group. Look ahead `k` nodes with `getKth(groupPrev, k)`; stop if fewer than `k` nodes remain. Otherwise reverse the `k` nodes in-place initializing `prev = kth.next` so the reversed tail links directly to `groupNext`. Connect `groupPrev.next = kth` and advance `groupPrev` to the old group head (now the group tail).",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public ListNode reverseKGroup(ListNode head, int k) {
        if (head == null || k <= 1) return head;

        ListNode dummy = new ListNode(0, head);
        ListNode groupPrev = dummy;

        while (true) {
            ListNode kth = getKth(groupPrev, k);
            if (kth == null) break;

            ListNode groupNext = kth.next;

            // Reverse nodes in [groupPrev.next .. kth]
            ListNode prev = groupNext;
            ListNode curr = groupPrev.next;
            while (curr != groupNext) {
                ListNode nextTemp = curr.next;
                curr.next = prev;
                prev = curr;
                curr = nextTemp;
            }

            // Reconnect front of reversed group & advance groupPrev
            ListNode newGroupPrev = groupPrev.next; // was first, now last
            groupPrev.next = kth;                   // kth is new first
            groupPrev = newGroupPrev;
        }
        return dummy.next;
    }

    private ListNode getKth(ListNode curr, int k) {
        while (curr != null && k > 0) {
            curr = curr.next;
            k--;
        }
        return curr;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Iterative group-by-group reversal with `prev = groupNext` achieves true `O(1)` extra space (no `ArrayList` and no `O(n/k)` recursion stack) while keeping every node visited at most twice.",
        alternatives: [
          "**Recursive k-group reversal:** Very neat, but uses `O(n / k)` call-stack space — iterative is strictly better for the `O(1)` memory follow-up.",
          "**`ArrayList` chunk reversal (`O(n)` space):** Good brute force to outline quickly before writing the pointer version."
        ],
        honestNote:
          "Initializing `ListNode prev = groupNext;` is the single cleanest trick in Hard linked list problems — it automatically connects the reversed group to whatever follows without an extra pointer or second fix-up step."
      },
      dryRun: {
        setup: "Trace on `1 -> 2 -> 3 -> 4 -> 5`, `k = 2`.",
        columns: ["Group", "groupPrev", "kth", "groupNext", "List after group", "new groupPrev"],
        rows: [
          ["1", "dummy", "2", "3", "dummy -> 2 -> 1 -> 3 -> 4 -> 5", "1"],
          ["2", "1", "4", "5", "dummy -> 2 -> 1 -> 4 -> 3 -> 5", "3"],
          ["3", "3", "null", "-", "break (< 2 nodes left)", "3"]
        ],
        result: "Returns `dummy.next` → `2 -> 1 -> 4 -> 3 -> 5`."
      },
      edgeCases: [
        "`k = 1` → early guard returns `head` untouched.",
        "`k = n` → reverses the entire list once, second call to `getKth` returns `null`, exits cleanly.",
        "Multiple exact groups (`1 -> 2 -> 3 -> 4`, `k = 2`) → `groupNext` is `null` on final group, cleanly terminates at `3 -> null`."
      ],
      commonMistake:
        "Forgetting to save `ListNode newGroupPrev = groupPrev.next;` **before** setting `groupPrev.next = kth;` — losing the handle to the end of the reversed group."
    },

    /* ========================= QUESTION 212 ========================= */
    {
      number: 212,
      title: "LFU Cache",
      difficulty: "Hard",
      statement:
        "Design a **Least Frequently Used (LFU) Cache** supporting `get(key)` and `put(key, value)`, both in **`O(1)` average time**:\n- When the cache reaches `capacity`, invalidate the key with the **lowest access frequency**.\n- If there is a **tie** for lowest frequency, evict the **least recently used (LRU)** key among those tied keys.\n- Every `get` hit and every `put` insert/update increments that key's frequency by `1` (new keys start at frequency `1`).",
      example: "LFUCache cache = new LFUCache(2);\ncache.put(1, 1);  // freq: {1:1}\ncache.put(2, 2);  // freq: {1:1, 2:1}  (LRU order at freq 1: [2, 1])\ncache.get(1);     // returns 1; freq of 1 becomes 2\ncache.put(3, 3);  // minFreq=1, evicts key 2! freq: {3:1, 1:2}\ncache.get(2);     // returns -1",
      constraints: [
        "`1 <= capacity <= 10^4`",
        "`0 <= key <= 10^5`, `0 <= value <= 10^9`",
        "At most `2 * 10^5` calls will be made to `get` and `put`."
      ],
      howToThink: [
        "**Notice it is LRU Cache leveled up by one dimension!** In LRU we kept *one* doubly linked list sorted by recency. In LFU we keep **one doubly linked list per frequency** (`freqMap: freq -> DoublyLinkedList`)!",
        "**Track three exact things for `O(1)` everything:**\n1. `keyMap`: `Map<Integer, Node>` for instant key lookup.\n2. `freqMap`: `Map<Integer, DLList>` where each `DLList` holds all nodes of that exact frequency in MRU → LRU order.\n3. `minFreq`: an `int` tracking the **smallest non-empty frequency** currently in the cache.",
        "**How does `minFreq` stay exact in `O(1)` without searching?**\n- On `updateFreq(node)`: remove `node` from `freqMap.get(oldFreq)`. If `oldFreq == minFreq` and that bucket is now **empty**, simply do `minFreq++`! (Because `node` itself just moved into `oldFreq + 1`, so that bucket is guaranteed non-empty!)\n- On inserting a brand-new key: its frequency is `1`, so reset `minFreq = 1`!",
        "**Eviction is instant:** Grab `freqMap.get(minFreq).removeLast()` (the LRU node inside the lowest-frequency bucket) and remove its key from `keyMap`."
      ],
      bruteForce: {
        approach:
          "Store all entries in a single `HashMap<Integer, Entry>` where each `Entry` tracks `(val, freq, timestamp)`. On eviction, scan the entire map to pick the entry with minimum `freq` (breaking ties by smallest `timestamp`). Simple, but eviction takes `O(capacity)` time and times out on `2 * 10^5` ops.",
        time: "O(1) get, O(capacity) put on eviction",
        space: "O(capacity)",
        code: `import java.util.HashMap;
import java.util.Map;

class LFUCacheBrute {
    private static class Entry {
        int val, freq, time;
        Entry(int val, int freq, int time) {
            this.val = val;
            this.freq = freq;
            this.time = time;
        }
    }

    private final int capacity;
    private int clock = 0;
    private final Map<Integer, Entry> map = new HashMap<>();

    public LFUCacheBrute(int capacity) {
        this.capacity = capacity;
    }

    public int get(int key) {
        Entry e = map.get(key);
        if (e == null) return -1;
        e.freq++;
        e.time = ++clock;
        return e.val;
    }

    public void put(int key, int value) {
        if (capacity == 0) return;
        Entry e = map.get(key);
        if (e != null) {
            e.val = value;
            e.freq++;
            e.time = ++clock;
            return;
        }
        if (map.size() == capacity) {
            int evictKey = -1;
            Entry worst = null;
            for (Map.Entry<Integer, Entry> entry : map.entrySet()) {
                Entry cur = entry.getValue();
                if (worst == null || cur.freq < worst.freq ||
                    (cur.freq == worst.freq && cur.time < worst.time)) {
                    worst = cur;
                    evictKey = entry.getKey();
                }
            }
            map.remove(evictKey);
        }
        map.put(key, new Entry(value, 1, ++clock));
    }
}`
      },
      optimal: {
        approach:
          "Use two maps (`keyMap` and `freqMap`) plus an integer `minFreq`. Each frequency bucket in `freqMap` is a sentinel-bounded doubly linked list (`DLList`) supporting `O(1)` `addFirst`, `remove`, and `removeLast`. Every access promotes the node to `freq + 1` (bumping `minFreq` if the old `minFreq` bucket empties). Every new key evicts `freqMap.get(minFreq).removeLast()` when full, then inserts into bucket `1` and sets `minFreq = 1`.",
        time: "O(1) average per get/put",
        space: "O(capacity)",
        code: `import java.util.HashMap;
import java.util.Map;

class LFUCache {
    private static class Node {
        int key, val, freq;
        Node prev, next;
        Node(int key, int val) {
            this.key = key;
            this.val = val;
            this.freq = 1;
        }
    }

    private static class DLList {
        final Node head = new Node(0, 0);
        final Node tail = new Node(0, 0);
        int size = 0;

        DLList() {
            head.next = tail;
            tail.prev = head;
        }

        void addFirst(Node node) {
            node.next = head.next;
            node.prev = head;
            head.next.prev = node;
            head.next = node;
            size++;
        }

        void remove(Node node) {
            node.prev.next = node.next;
            node.next.prev = node.prev;
            size--;
        }

        Node removeLast() {
            if (size == 0) return null;
            Node lru = tail.prev;
            remove(lru);
            return lru;
        }
    }

    private final int capacity;
    private int minFreq = 0;
    private final Map<Integer, Node> keyMap = new HashMap<>();
    private final Map<Integer, DLList> freqMap = new HashMap<>();

    public LFUCache(int capacity) {
        this.capacity = capacity;
    }

    public int get(int key) {
        Node node = keyMap.get(key);
        if (node == null) return -1;
        promote(node);
        return node.val;
    }

    public void put(int key, int value) {
        if (capacity == 0) return;

        Node existing = keyMap.get(key);
        if (existing != null) {
            existing.val = value;
            promote(existing);
            return;
        }

        if (keyMap.size() == capacity) {
            DLList minList = freqMap.get(minFreq);
            Node evicted = minList.removeLast();
            keyMap.remove(evicted.key);
        }

        Node fresh = new Node(key, value);
        keyMap.put(key, fresh);
        freqMap.computeIfAbsent(1, k -> new DLList()).addFirst(fresh);
        minFreq = 1;
    }

    private void promote(Node node) {
        int oldFreq = node.freq;
        DLList oldList = freqMap.get(oldFreq);
        oldList.remove(node);

        if (oldFreq == minFreq && oldList.size == 0) {
            minFreq++;
        }

        node.freq = oldFreq + 1;
        freqMap.computeIfAbsent(node.freq, k -> new DLList()).addFirst(node);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Bucketing doubly linked lists by frequency plus maintaining `minFreq` removes both the `O(capacity)` eviction scan and any heap/sorting overhead — giving strict `O(1)` average time for `get`, `put`, promotion, and tie-broken LRU eviction.",
        alternatives: [
          "**`PriorityQueue` (Heap) by `(freq, timestamp)`:** Not yet covered in Chapters 1–8 and still `O(log n)` per update/eviction — slower than `O(1)` DLL buckets.",
          "**Single map scan (`O(capacity)`):** Times out on large capacities and heavy eviction workloads."
        ],
        honestNote:
          "Look how cleanly encapsulating `DLList` transforms a scary Hard problem into 35 lines of readable code — it literally reuses the exact sentinel `head`/`tail` doubly linked list from *LRU Cache*."
      },
      dryRun: {
        setup: "Trace `capacity = 2`.",
        columns: ["Call", "Return", "freq buckets (MRU→LRU)", "minFreq"],
        rows: [
          ["put(1, 1)", "-", "f1: [1]", "1"],
          ["put(2, 2)", "-", "f1: [2, 1]", "1"],
          ["get(1)", "1", "f1: [2], f2: [1]", "1"],
          ["get(2)", "2", "f1: [], f2: [2, 1] (old f1 empty!)", "2"],
          ["put(3, 3)", "-", "evict 1 from f2 → f1: [3], f2: [2]", "1"],
          ["get(1)", "-1", "f1: [3], f2: [2]", "1"]
        ],
        result: "Tie-broken LRU eviction within `minFreq` works in strict `O(1)` time."
      },
      edgeCases: [
        "`capacity = 0` → early guard in `put` prevents `NullPointerException` when evicting.",
        "Updating an existing key when full → increments its frequency via `promote` without evicting anyone.",
        "Evicting right before inserting a new key → notice we evict `freqMap.get(minFreq)` **before** resetting `minFreq = 1` so we never accidentally evict the newly inserted node!"
      ],
      commonMistake:
        "Resetting `minFreq = 1` **before** evicting when the cache is full — which can evict the wrong bucket or fail when bucket `1` is empty."
    }
  ]
};

