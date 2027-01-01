/* ==========================================================================
   Chapter 2: Two Pointers (Questions 41–70)
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[2] = {
  intro: {
    whatItIs: [
      "Two Pointers uses two integer indices walking through an array or string at the same time instead of nesting loops. Rather than re-scanning elements over and over, each pointer moves strictly forward (or toward the other) so the entire pass stays `O(n)` time and usually `O(1)` extra space.",
      "You will meet **three core flavors** in interviews: **(1) Opposite-ends** — `left` starts at `0` and `right` starts at `n - 1`, walking inward (ideal for palindromes, sorted pair sums, containers, and reversals). **(2) Slow/fast same-direction** — two indices both move left to right across one array or across two separate inputs (subsequences, merging, word boundaries). **(3) Read/write compaction** — `read` inspects every element while `write` marks the end of the clean kept region in place (removing duplicates, moving zeroes, string compression)."
    ],
    clues: [
      "The input is **sorted** (or can be sorted because original indices are not required) and asks for a **pair, triplet, or quadruplet** meeting a sum or comparison target.",
      "The problem mentions a **palindrome**, **reversal**, **mirroring**, or comparing characters from both ends.",
      "You must modify an array or `char[]` **in place** with `O(1)` extra memory — filtering, deduplicating, partitioning, or compacting elements.",
      "You are given **two arrays or two strings** to merge, compare, or check as a subsequence.",
      "The brute force is a nested loop (`O(n²)`) where the inner pointer actually only needs to move in one monotonic direction."
    ],
    templateSummary:
      "Pick the pointer layout that matches the invariant: converge from both ends on sorted/symmetric data, or separate `read` and `write` when compacting in place.",
    javaTemplate: `class TwoPointersTemplate {
    // Pattern A: Opposite-ends (palindromes, sorted two-sum, reversal)
    public boolean oppositeEnds(int[] nums, int target) {
        int left = 0;
        int right = nums.length - 1;
        while (left < right) {
            int sum = nums[left] + nums[right];
            if (sum == target) {
                return true;
            } else if (sum < target) {
                left++;  // need a larger value
            } else {
                right--; // need a smaller value
            }
        }
        return false;
    }

    // Pattern B: Read/write compaction (in-place filtering)
    public int compactInPlace(int[] nums, int keepIfNot) {
        int write = 0;
        for (int read = 0; read < nums.length; read++) {
            if (nums[read] != keepIfNot) {
                nums[write] = nums[read];
                write++;
            }
        }
        return write; // new logical length
    }

    // Pattern C: Same-direction across two inputs (subsequence / merge)
    public boolean isSubsequence(String s, String t) {
        int i = 0, j = 0;
        while (i < s.length() && j < t.length()) {
            if (s.charAt(i) == t.charAt(j)) {
                i++;
            }
            j++;
        }
        return i == s.length();
    }
}`,
    templateNotes: [
      "Use `left < right` when pointers must point to **two distinct elements** (like pair sum or swapping). Use `left <= right` only when the single middle element must still be processed (like squaring a sorted array).",
      "In every branch of a `while` loop, **at least one pointer must move** — otherwise you risk an infinite loop.",
      "When you merge into the front of an array that has trailing empty slots, consider moving pointers **from the back** so you never overwrite unread values."
    ]
  },

  questions: [
    /* ========================= QUESTION 41 ========================= */
    {
      number: 41,
      title: "Valid Palindrome",
      difficulty: "Easy",
      statement:
        "A phrase is a **palindrome** if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers. Given a string `s`, return `true` if it is a palindrome, or `false` otherwise.",
      example:
        'Input:  s = "A man, a plan, a canal: Panama"\nOutput: true\n\nExplanation: "amanaplanacanalpanama" is a palindrome.',
      constraints: [
        "`1 <= s.length <= 2 * 10^5`",
        "`s` consists only of printable ASCII characters."
      ],
      howToThink: [
        "**Notice what needs to be ignored:** Punctuation, spaces, and letter casing do not count. Only letters and digits matter.",
        "**Naive idea:** Build a brand-new cleaned lowercase string, reverse a copy of it, and compare. That is easy to read but allocates `O(n)` extra memory twice.",
        "**Ask the key question:** Do we really need to copy the string just to compare its first useful character with its last useful character?",
        "**Reach the idea:** Put `left = 0` and `right = s.length() - 1`. Skip non-alphanumeric characters on either side, compare the lowercased characters, and step both inward."
      ],
      bruteForce: {
        approach:
          "Iterate through `s`, keeping only alphanumeric characters converted to lowercase in a `StringBuilder`. Then reverse the cleaned string into another `StringBuilder` and check `.equals()`.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public boolean isPalindrome(String s) {
        StringBuilder cleaned = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (Character.isLetterOrDigit(c)) {
                cleaned.append(Character.toLowerCase(c));
            }
        }
        String forward = cleaned.toString();
        String backward = cleaned.reverse().toString();
        return forward.equals(backward);
    }
}`
      },
      optimal: {
        approach:
          "Use opposite-ends pointers `left` and `right` directly on `s`. Inside `while (left < right)`, advance `left` past any non-alphanumeric character and pull `right` back past any non-alphanumeric character. Compare `Character.toLowerCase` of both; if they differ, return `false`. Otherwise move both inward.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public boolean isPalindrome(String s) {
        int left = 0;
        int right = s.length() - 1;

        while (left < right) {
            while (left < right && !Character.isLetterOrDigit(s.charAt(left))) {
                left++;
            }
            while (left < right && !Character.isLetterOrDigit(s.charAt(right))) {
                right--;
            }
            if (Character.toLowerCase(s.charAt(left)) != Character.toLowerCase(s.charAt(right))) {
                return false;
            }
            left++;
            right--;
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Opposite-end pointers eliminate allocating a cleaned copy and a reversed copy, keeping memory strictly `O(1)` and allowing an early exit on the very first mismatch.",
        alternatives: [
          "**Clean + reverse (`O(n)` space):** Very clean to write, and fine if the interviewer doesn't care about memory, though it always scans the whole string even if index `0` and index `n-1` disagree.",
          "**Hashing:** Useless here because palindromes depend on exact symmetric **positions**, not just character frequencies."
        ]
      },
      dryRun: {
        setup: 'Trace on `s = "A, b_a"` (`length = 6`).',
        columns: ["Step", "left / char", "right / char", "Action"],
        rows: [
          ["1", "0 / 'A'", "5 / 'a'", "Both valid. `'a' == 'a'` → `left = 1, right = 4`."],
          ["2", "1 / ',' → 2 / ' ' → 3 / 'b'", "4 / '_'", "Skip non-alnum: `left` stops at 3 (`'b'`), `right` stops at 3 (`'b'`)."],
          ["3", "3 / 'b'", "3 / 'b'", "`left == right` → loop ends; return `true`."]
        ],
        result: "Returns `true` in `O(1)` extra space."
      },
      edgeCases: [
        'String with only punctuation/spaces like `"., "` → both pointers meet without mismatches and return `true`.',
        'Single character `"a"` → `left < right` is immediately `false`, returns `true`.',
        'Digits matter! `"0P"` has `\'0\' != \'p\'`, so it returns `false` (do not use `Character.isLetter` by mistake).'
      ],
      commonMistake:
        "Forgetting to repeat `left < right` inside the inner skipping `while` loops. On a string of only punctuation like `\"!!!\"`, omitting that guard causes `StringIndexOutOfBoundsException`."
    },

    /* ========================= QUESTION 42 ========================= */
    {
      number: 42,
      title: "Valid Palindrome II",
      difficulty: "Easy",
      statement:
        "Given a string `s`, return `true` if the `s` can be a palindrome after deleting **at most one** character from it.",
      example: 'Input:  s = "abca"\nOutput: true\n\nExplanation: You could delete the character \'c\' (leaving "aba") or \'b\' (leaving "aca").',
      constraints: [
        "`1 <= s.length <= 10^5`",
        "`s` consists of lowercase English letters."
      ],
      howToThink: [
        "**Start like Valid Palindrome:** Compare `left` and `right` inward. As long as `s[left] == s[right]`, you never want to waste your one allowed deletion on a matching pair.",
        "**Handle the first mismatch:** Suppose `s[left] != s[right]`. Since you can delete at most one character, one of those two characters **must** be deleted to fix this mismatch.",
        "**There are only two choices:** Either skip `left` and check if `s[left+1 .. right]` is a palindrome, OR skip `right` and check if `s[left .. right-1]` is a palindrome.",
        "**No more deletions allowed after that:** Write a tiny helper `isPal(s, l, r)` that checks strict equality with zero skips."
      ],
      bruteForce: {
        approach:
          "First check if `s` is already a palindrome. If not, try removing every single index `i` from `0` to `n - 1`, building a string without `s[i]`, and checking if that string is a palindrome.",
        time: "O(n²)",
        space: "O(n)",
        code: `class Solution {
    public boolean validPalindrome(String s) {
        if (isRangePalindrome(s, 0, s.length() - 1)) return true;
        for (int skip = 0; skip < s.length(); skip++) {
            StringBuilder sb = new StringBuilder(s.length() - 1);
            for (int i = 0; i < s.length(); i++) {
                if (i != skip) sb.append(s.charAt(i));
            }
            if (isRangePalindrome(sb.toString(), 0, sb.length() - 1)) {
                return true;
            }
        }
        return false;
    }

    private boolean isRangePalindrome(String s, int l, int r) {
        while (l < r) {
            if (s.charAt(l) != s.charAt(r)) return false;
            l++;
            r--;
        }
        return true;
    }
}`
      },
      optimal: {
        approach:
          "Walk inward with `left` and `right`. On the first mismatch `s.charAt(left) != s.charAt(right)`, return `isRangePalindrome(s, left + 1, right) || isRangePalindrome(s, left, right - 1)`. If the loop finishes with no mismatch, `s` is already a palindrome so return `true`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public boolean validPalindrome(String s) {
        int left = 0;
        int right = s.length() - 1;

        while (left < right) {
            if (s.charAt(left) != s.charAt(right)) {
                return isRangePalindrome(s, left + 1, right)
                    || isRangePalindrome(s, left, right - 1);
            }
            left++;
            right--;
        }
        return true;
    }

    private boolean isRangePalindrome(String s, int l, int r) {
        while (l < r) {
            if (s.charAt(l) != s.charAt(r)) return false;
            l++;
            r--;
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Two pointers skip over all matching outer pairs once and only branch at the **single** first mismatch — eliminating `O(n)` wasted candidate deletions.",
        alternatives: [
          "**Try deleting every index (`O(n²)`):** Too slow when `s.length` is `10^5`.",
          "**Greedy pick only one side:** Fails on cases like `\"cupuufxoohdfpgjdmysgvhmvffcnqxjjxqncffvmhvgsymdjgpfdhooxfuupucu\"` where matching `s[l+1] == s[r]` locally does not guarantee the rest of that branch stays valid."
        ]
      },
      dryRun: {
        setup: 'Trace on `s = "abca"`.',
        columns: ["Step", "left / s[left]", "right / s[right]", "Action"],
        rows: [
          ["1", "0 / 'a'", "3 / 'a'", "Match! `left = 1, right = 2`."],
          ["2", "1 / 'b'", "2 / 'c'", "Mismatch! Test `isPal(2, 2)` OR `isPal(1, 1)`."],
          ["3", "Helper (2, 2)", "—", "`2 < 2` is false → returns `true` immediately."]
        ],
        result: "Returns `true` (deleting `'b'` or `'c'` leaves a palindrome)."
      },
      edgeCases: [
        'Already a palindrome (`"aba"`) → returns `true` without using the deletion.',
        'Length 2 (`"ab"`) → mismatch at `(0, 1)`; deleting either leaves length 1, returns `true`.',
        'Both branches look valid locally (`"eccer"` vs `"abcca"`): always test both with `||`, never just `if (s[l+1] == s[r]) l++; else r--;`.'
      ],
      commonMistake:
        "Using a greedy single-choice check (`if (s[l+1] == s[r]) left++; else if (s[l] == s[r-1]) right--;`) instead of checking **both** subranges with `||`. Both can match one step ahead while only one succeeds all the way to the center."
    },

    /* ========================= QUESTION 43 ========================= */
    {
      number: 43,
      title: "Reverse String",
      difficulty: "Easy",
      statement:
        "Write a function that reverses a string. The input string is given as an array of characters `s`. You must do this by modifying the input array **in-place** with `O(1)` extra memory.",
      example: 'Input:  s = ["h", "e", "l", "l", "o"]\nOutput: ["o", "l", "l", "e", "h"]',
      constraints: [
        "`1 <= s.length <= 10^5`",
        "`s[i]` is a printable ASCII character."
      ],
      howToThink: [
        "**Look at the requirement:** In-place with `O(1)` extra memory means no copying into a second array or `StringBuilder`.",
        "**Find the symmetry:** The first character swaps with the last, the second swaps with the second-to-last, and so on until they meet in the middle.",
        "**Stop condition:** When `left >= right`, every pair has already been swapped (and any middle character in an odd-length array stays where it belongs)."
      ],
      bruteForce: {
        approach:
          "Allocate a new `char[] copy` of length `s.length`, fill it in reverse order, and copy every character back into `s`. Easy to understand, but violates the `O(1)` extra-memory requirement.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public void reverseString(char[] s) {
        int n = s.length;
        char[] copy = new char[n];
        for (int i = 0; i < n; i++) {
            copy[i] = s[n - 1 - i];
        }
        for (int i = 0; i < n; i++) {
            s[i] = copy[i];
        }
    }
}`
      },
      optimal: {
        approach:
          "Place `left = 0` and `right = s.length - 1`. While `left < right`, swap `s[left]` and `s[right]` using a single temporary `char`, then increment `left` and decrement `right`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public void reverseString(char[] s) {
        int left = 0;
        int right = s.length - 1;
        while (left < right) {
            char temp = s[left];
            s[left] = s[right];
            s[right] = temp;
            left++;
            right--;
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Opposite-end swapping removes the temporary `char[n]` array completely, reducing extra space from `O(n)` to `O(1)` and cutting array writes in half.",
        alternatives: [
          "**Copy array (`O(n)` space):** Violates the explicit in-place constraint.",
          "**Recursion:** Uses `O(n)` call-stack space, which also violates `O(1)` extra memory and risks `StackOverflowError` on `10^5` chars."
        ]
      },
      dryRun: {
        setup: 'Trace on `s = [\'h\', \'e\', \'l\', \'l\', \'o\']`.',
        columns: ["Step", "left", "right", "Array after swap"],
        rows: [
          ["1", "0", "4", "`['o', 'e', 'l', 'l', 'h']`"],
          ["2", "1", "3", "`['o', 'l', 'l', 'e', 'h']`"],
          ["3", "2", "2", "`left < right` is false; stop."]
        ],
        result: '`s` is mutated in place to `[\'o\', \'l\', \'l\', \'e\', \'h\']`.'
      },
      edgeCases: [
        'Single element `[\'a\']` → loop does not execute; unchanged.',
        'Even length `[\'a\', \'b\', \'c\', \'d\']` → swaps `(0,3)` and `(1,2)`, stops when `left = 2, right = 1`.',
        'Duplicate characters `[\'a\', \'a\']` → safe to swap, unchanged.'
      ],
      commonMistake:
        "Looping all the way to `s.length` instead of stopping at `left < right` — that swaps every pair **twice** and leaves the array back in its original order."
    },

    /* ========================= QUESTION 44 ========================= */
    {
      number: 44,
      title: "Reverse Vowels of a String",
      difficulty: "Easy",
      statement:
        "Given a string `s`, reverse only all the vowels in the string and return it. The vowels are `'a'`, `'e'`, `'i'`, `'o'`, and `'u'`, and they can appear in both lower and upper cases, more than once.",
      example: 'Input:  s = "IceCreAm"\nOutput: "AceCreIm"\n\nExplanation: The vowels in s are [\'I\', \'e\', \'e\', \'A\']. Reversed they become [\'A\', \'e\', \'e\', \'I\'].',
      constraints: [
        "`1 <= s.length <= 3 * 10^5`",
        "`s` consists of printable ASCII characters."
      ],
      howToThink: [
        "**Java Strings are immutable:** Convert `s` to `char[] chars = s.toCharArray()` first so you can swap in place and construct `new String(chars)` at the end.",
        "**Same idea as Reverse String, with a filter:** Non-vowels must stay exactly where they are. Only swap when **both** pointers sit on vowels.",
        "**Fast vowel lookup:** A tiny helper `isVowel(char c)` checking both cases via a `switch` or `\"aeiouAEIOU\".indexOf(c) != -1` takes `O(1)` time with zero allocations."
      ],
      bruteForce: {
        approach:
          "Do two passes: first collect all vowels into a `StringBuilder` (or `ArrayList<Character>`). On the second pass, walk `chars` and whenever a position is a vowel, overwrite it from the back of the collected vowels list.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public String reverseVowels(String s) {
        StringBuilder vowels = new StringBuilder();
        char[] chars = s.toCharArray();
        for (char c : chars) {
            if (isVowel(c)) {
                vowels.append(c);
            }
        }
        int k = vowels.length() - 1;
        for (int i = 0; i < chars.length; i++) {
            if (isVowel(chars[i])) {
                chars[i] = vowels.charAt(k--);
            }
        }
        return new String(chars);
    }

    private boolean isVowel(char c) {
        return "aeiouAEIOU".indexOf(c) != -1;
    }
}`
      },
      optimal: {
        approach:
          "Convert `s` to `char[] chars` and place `left = 0`, `right = chars.length - 1`. Advance `left` until it lands on a vowel, retreat `right` until it lands on a vowel, swap them, and move both pointers inward. Return `new String(chars)`.",
        time: "O(n)",
        space: "O(n) for the mutable `char[]` in Java (`O(1)` extra working pointers)",
        code: `class Solution {
    public String reverseVowels(String s) {
        char[] chars = s.toCharArray();
        int left = 0;
        int right = chars.length - 1;

        while (left < right) {
            while (left < right && !isVowel(chars[left])) {
                left++;
            }
            while (left < right && !isVowel(chars[right])) {
                right--;
            }
            char temp = chars[left];
            chars[left] = chars[right];
            chars[right] = temp;
            left++;
            right--;
        }
        return new String(chars);
    }

    private boolean isVowel(char c) {
        return "aeiouAEIOU".indexOf(c) != -1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Opposite-end pointers swap matching vowels directly in a single pass, eliminating the extra list of collected vowels and the second loop.",
        alternatives: [
          "**Collect-then-fill (`O(n)` extra vowel buffer):** Simple, but uses two passes and an extra `StringBuilder`.",
          "**HashSet for vowels:** Slightly more boilerplate and boxing than `indexOf` on a 10-character literal."
        ]
      },
      dryRun: {
        setup: 'Trace on `s = "hello"`.',
        columns: ["Step", "left / char", "right / char", "Action"],
        rows: [
          ["1", "0 / 'h' → 1 / 'e'", "4 / 'o'", "Swap `'e'` and `'o'` → `\"holle\"`. `left = 2, right = 3`."],
          ["2", "2 / 'l' → 3 / 'l'", "3 / 'l'", "`left` reaches `right` at 3; swap is a no-op, `left = 4, right = 2`."],
          ["3", "4", "2", "Loop ends; return `\"holle\"`."]
        ],
        result: 'Returns `"holle"`.'
      },
      edgeCases: [
        'No vowels at all (`"bcd"`) → pointers meet safely and return `"bcd"`.',
        'Uppercase vowels (`"AEIOU"`) → reversed to `"UOIEA"`; easy to miss if you only check lowercase.',
        'One vowel (`"a"`) → loop never runs, returns `"a"`.'
      ],
      commonMistake:
        "Forgetting uppercase vowels (`'A', 'E', 'I', 'O', 'U'`). Also, if you forget `left < right` inside the inner skipping loops, strings with zero vowels throw `ArrayIndexOutOfBoundsException`."
    },

    /* ========================= QUESTION 45 ========================= */
    {
      number: 45,
      title: "Is Subsequence",
      difficulty: "Easy",
      statement:
        "Given two strings `s` and `t`, return `true` if `s` is a **subsequence** of `t`, or `false` otherwise. A subsequence of a string is formed from the original string by deleting some (can be none) of the characters without disturbing the relative positions of the remaining characters.",
      example: 'Input:  s = "abc", t = "ahbgdc"\nOutput: true\n\nExplanation: Delete \'h\', \'g\', and \'d\' from t to get "abc".',
      constraints: [
        "`0 <= s.length <= 100`",
        "`0 <= t.length <= 10^4`",
        "`s` and `t` consist only of lowercase English letters."
      ],
      howToThink: [
        "**Think greedily:** To match `s[0]` inside `t`, should you match it to the **first** occurrence of `s[0]` in `t` or a later one? Always the first — matching earlier leaves the largest possible suffix of `t` for the remaining characters of `s`.",
        "**Two inputs, two pointers:** `i` walks through `s` (what we still need to match) and `j` walks through `t` (where we are searching).",
        "**Advance rule:** Always advance `j`. Only advance `i` when `s[i] == t[j]`. At the end, did `i` finish the entire string `s`?"
      ],
      bruteForce: {
        approach:
          "Use recursion to try every choice when characters match (either use `t[j]` or skip it) and skip when they don't. Without memoization, branching on matching characters creates exponential work.",
        time: "O(2^|t|)",
        space: "O(|t|) recursion stack",
        code: `class Solution {
    public boolean isSubsequence(String s, String t) {
        return helper(s, t, 0, 0);
    }

    private boolean helper(String s, String t, int i, int j) {
        if (i == s.length()) return true;
        if (j == t.length()) return false;
        if (s.charAt(i) == t.charAt(j)) {
            return helper(s, t, i + 1, j + 1) || helper(s, t, i, j + 1);
        }
        return helper(s, t, i, j + 1);
    }
}`
      },
      optimal: {
        approach:
          "Keep pointer `i = 0` on `s` and `j = 0` on `t`. While both are in bounds, if `s.charAt(i) == t.charAt(j)`, advance `i`. Always advance `j`. Return `i == s.length()`.",
        time: "O(|s| + |t|)",
        space: "O(1)",
        code: `class Solution {
    public boolean isSubsequence(String s, String t) {
        int i = 0;
        int j = 0;
        while (i < s.length() && j < t.length()) {
            if (s.charAt(i) == t.charAt(j)) {
                i++;
            }
            j++;
        }
        return i == s.length();
    }
}`
      },
      whyThisPattern: {
        removes:
          "Because taking the earliest match in `t` is always safe, same-direction two pointers eliminate all branching and finish in a single linear scan with `O(1)` space.",
        alternatives: [
          "**Frequency count / HashMap:** Fails because relative **order** matters (`\"ab\"` is not a subsequence of `\"ba\"`)."
        ],
        honestNote:
          "Classic interviewer follow-up: *\"What if there are billions of incoming `s` queries against one fixed `t`?\"* Then preprocess `t` into a `Map<Character, List<Integer>>` (or `List<Integer>[26]`) of sorted character indices and jump to the next valid index for each character of `s` instead of re-scanning `t` every time."
      },
      dryRun: {
        setup: 'Trace on `s = "abc"`, `t = "ahbgdc"`.',
        columns: ["j", "t[j]", "i", "s[i]", "Match? / Next"],
        rows: [
          ["0", "'a'", "0", "'a'", "Yes → `i = 1, j = 1`"],
          ["1", "'h'", "1", "'b'", "No → `i = 1, j = 2`"],
          ["2", "'b'", "1", "'b'", "Yes → `i = 2, j = 3`"],
          ["3", "'g'", "2", "'c'", "No → `i = 2, j = 4`"],
          ["4", "'d'", "2", "'c'", "No → `i = 2, j = 5`"],
          ["5", "'c'", "2", "'c'", "Yes → `i = 3, j = 6`"]
        ],
        result: '`i == 3 == s.length()`, so returns `true`.'
      },
      edgeCases: [
        'Empty `s = ""` → `while` loop skips immediately; `0 == 0` returns `true`.',
        '`s.length() > t.length()` → impossible to match; loop ends with `i < s.length()`, returns `false`.',
        'Repeated letters (`s = "aa"`, `t = "a"`) → advancing both `i` and `j` on match ensures the same character is never reused.'
      ],
      commonMistake:
        "Forgetting to increment `j` inside a match branch or accidentally checking `i == j` instead of `i == s.length()`."
    },

    /* ========================= QUESTION 46 ========================= */
    {
      number: 46,
      title: "Merge Sorted Array",
      difficulty: "Easy",
      statement:
        "You are given two integer arrays `nums1` and `nums2`, sorted in **non-decreasing order**, and two integers `m` and `n`, representing the number of elements in `nums1` and `nums2` respectively. Merge `nums2` into `nums1` as one sorted array **in place**. `nums1` has a total length of `m + n`, where the last `n` slots are set to `0` and should be ignored.",
      example:
        "Input:  nums1 = [1, 2, 3, 0, 0, 0], m = 3, nums2 = [2, 5, 6], n = 3\nOutput: [1, 2, 2, 3, 5, 6]",
      constraints: [
        "`nums1.length == m + n`, `nums2.length == n`",
        "`0 <= m, n <= 200`, `1 <= m + n <= 200`",
        "`-10^9 <= nums1[i], nums2[j] <= 10^9`"
      ],
      howToThink: [
        "**Why front-to-back hurts:** If you try to write the smallest elements into `nums1[0]`, you overwrite valid unread values of `nums1` unless you copy `nums1` into a helper array.",
        "**Look where the empty space is:** The `n` empty zero slots sit at the **end** of `nums1`!",
        "**Flip the direction:** Place the **largest** remaining element at `write = m + n - 1` and move backward! Because `write` starts `n` steps ahead of `i = m - 1`, `write` can never overtake unread values in `nums1`."
      ],
      bruteForce: {
        approach:
          "Copy all `n` elements of `nums2` into the trailing slots of `nums1`, then call `Arrays.sort(nums1)`.",
        time: "O((m + n) log(m + n))",
        space: "O(log(m + n)) sort stack",
        code: `import java.util.Arrays;

class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        for (int j = 0; j < n; j++) {
            nums1[m + j] = nums2[j];
        }
        Arrays.sort(nums1);
    }
}`
      },
      optimal: {
        approach:
          "Use three backward pointers: `i = m - 1` (last valid item in `nums1`), `j = n - 1` (last item in `nums2`), and `write = m + n - 1` (last slot in `nums1`). While `j >= 0`, place the larger of `nums1[i]` (if `i >= 0`) and `nums2[j]` at `nums1[write]`, decrementing the chosen pointer and `write`.",
        time: "O(m + n)",
        space: "O(1)",
        code: `class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        int i = m - 1;
        int j = n - 1;
        int write = m + n - 1;

        while (j >= 0) {
            if (i >= 0 && nums1[i] > nums2[j]) {
                nums1[write] = nums1[i];
                i--;
            } else {
                nums1[write] = nums2[j];
                j--;
            }
            write--;
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Filling from the back exploits both the already-sorted order (beating `O((m+n) log(m+n))` sort) and the trailing buffer (eliminating any `O(m)` temporary copy).",
        alternatives: [
          "**Copy + `Arrays.sort()`:** Completely ignores the fact that both arrays are already sorted.",
          "**Forward merge into a new array:** `O(m + n)` time, but wastes `O(m + n)` extra space."
        ]
      },
      dryRun: {
        setup: "Trace on `nums1 = [1, 2, 3, 0, 0, 0]`, `m = 3`, `nums2 = [2, 5, 6]`, `n = 3`.",
        columns: ["Step", "i (val)", "j (val)", "write", "nums1 after"],
        rows: [
          ["1", "2 (3)", "2 (6)", "5", "`[1, 2, 3, 0, 0, 6]`"],
          ["2", "2 (3)", "1 (5)", "4", "`[1, 2, 3, 0, 5, 6]`"],
          ["3", "2 (3)", "0 (2)", "3", "`[1, 2, 3, 3, 5, 6]`"],
          ["4", "1 (2)", "0 (2)", "2", "`[1, 2, 2, 3, 5, 6]`"]
        ],
        result: "`j` becomes `-1`; loop ends. `nums1` is `[1, 2, 2, 3, 5, 6]`."
      },
      edgeCases: [
        "`m == 0` (`nums1 = [0], nums2 = [1]`) → `i` starts at `-1`, so `i >= 0` is false and every element from `nums2` is copied safely.",
        "`n == 0` (`nums2 = []`) → `while (j >= 0)` never executes; `nums1` stays unchanged.",
        "If `nums2` finishes first (`j < 0`), all remaining elements in `nums1[0..i]` are **already** in their final sorted positions."
      ],
      commonMistake:
        "Writing `while (i >= 0 && j >= 0)` and forgetting to copy leftover elements from `nums2` when `nums1` runs out first (e.g. `nums1 = [4, 5, 0], nums2 = [1]`). Looping `while (j >= 0)` with the `i >= 0` check inside handles both cases cleanly."
    },

    /* ========================= QUESTION 47 ========================= */
    {
      number: 47,
      title: "Move Zeroes",
      difficulty: "Easy",
      statement:
        "Given an integer array `nums`, move all `0`'s to the end of it while maintaining the relative order of the non-zero elements. Note that you must do this **in-place** without making a copy of the array.",
      example: "Input:  nums = [0, 1, 0, 3, 12]\nOutput: [1, 3, 12, 0, 0]",
      constraints: [
        "`1 <= nums.length <= 10^4`",
        "`-2^31 <= nums[i] <= 2^31 - 1`"
      ],
      howToThink: [
        "**Reframe the goal:** Instead of thinking \"push zeroes to the back,\" think **\"compact all non-zero elements to the front in their original order.\"** Everything left over at the end automatically becomes zero.",
        "**Use read/write pointers:** `read` scans every element from `0` to `n - 1`. `write` points to where the next non-zero should sit.",
        "**Swap vs overwrite:** If you swap `nums[write]` and `nums[read]` whenever `nums[read] != 0`, you finish in a single pass and zeroes naturally bubble right behind `write`."
      ],
      bruteForce: {
        approach:
          "Allocate a new array `temp` of the same length (Java initializes it to all `0`s). Copy every non-zero element into `temp` in order, then copy `temp` back into `nums`.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public void moveZeroes(int[] nums) {
        int[] temp = new int[nums.length];
        int k = 0;
        for (int num : nums) {
            if (num != 0) {
                temp[k++] = num;
            }
        }
        System.arraycopy(temp, 0, nums, 0, nums.length);
    }
}`
      },
      optimal: {
        approach:
          "Keep a `write` pointer starting at `0`. Scan `read` from `0` to `nums.length - 1`. Whenever `nums[read] != 0`, swap `nums[write]` and `nums[read]` (skipping the self-swap when `read == write` to minimize writes) and increment `write`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public void moveZeroes(int[] nums) {
        int write = 0;
        for (int read = 0; read < nums.length; read++) {
            if (nums[read] != 0) {
                if (read != write) {
                    int temp = nums[write];
                    nums[write] = nums[read];
                    nums[read] = temp;
                }
                write++;
            }
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Read/write compaction removes the `O(n)` temporary array and finishes in a single pass while preserving relative order.",
        alternatives: [
          "**Overwrite-then-zero-fill:** Also `O(n)` time and `O(1)` space; if almost all elements are non-zero, overwriting does fewer operations per element than swapping (and checking `if (read != write)` makes swap just as light).",
          "**Bubble zeroes rightward:** Shifting elements every time you see a `0` turns this into `O(n²)`."
        ]
      },
      dryRun: {
        setup: "Trace on `nums = [0, 1, 0, 3, 12]`.",
        columns: ["read", "nums[read]", "write before", "Action / Array"],
        rows: [
          ["0", "0", "0", "Skip zero → `[0, 1, 0, 3, 12]`, `write = 0`"],
          ["1", "1", "0", "Swap (0,1) → `[1, 0, 0, 3, 12]`, `write = 1`"],
          ["2", "0", "1", "Skip zero → `[1, 0, 0, 3, 12]`, `write = 1`"],
          ["3", "3", "1", "Swap (1,3) → `[1, 3, 0, 0, 12]`, `write = 2`"],
          ["4", "12", "2", "Swap (2,4) → `[1, 3, 12, 0, 0]`, `write = 3`"]
        ],
        result: "`nums` becomes `[1, 3, 12, 0, 0]` in place."
      },
      edgeCases: [
        "All zeroes `[0, 0, 0]` → `write` stays `0`, zero swaps executed, unchanged.",
        "No zeroes `[1, 2, 3]` → `read == write` at every step, zero swaps executed, unchanged.",
        "Single element `[0]` or `[5]` → unchanged."
      ],
      commonMistake:
        "Using opposite-end pointers (`left` and `right`) and swapping `0`s with the end of the array — that **destroys the relative order** of the non-zero elements (e.g. `[0, 1, 2]` turns into `[2, 1, 0]`)."
    },

    /* ========================= QUESTION 48 ========================= */
    {
      number: 48,
      title: "Remove Duplicates from Sorted Array",
      difficulty: "Easy",
      statement:
        "Given an integer array `nums` sorted in **non-decreasing order**, remove the duplicates **in-place** such that each unique element appears only **once**. The relative order of the elements should be kept the same. Return `k`, the number of unique elements, with the first `k` slots of `nums` holding those unique elements.",
      example:
        "Input:  nums = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]\nOutput: 5, nums = [0, 1, 2, 3, 4, _, _, _, _, _]",
      constraints: [
        "`1 <= nums.length <= 3 * 10^4`",
        "`-100 <= nums[i] <= 100`",
        "`nums` is sorted in non-decreasing order."
      ],
      howToThink: [
        "**Exploit the sorted property:** Duplicates are **always adjacent**. You never need a `HashSet` to ask \"have I seen this before?\" — just compare `nums[read]` with the **last unique value written** at `nums[write - 1]`.",
        "**First element is always unique:** Start `write = 1` and scan `read` from `1` onward.",
        "**Whenever `nums[read] != nums[write - 1]`:** It is a brand-new unique value, so copy it to `nums[write]` and advance `write`."
      ],
      bruteForce: {
        approach:
          "Insert elements into a `LinkedHashSet<Integer>` to preserve sorted order while removing duplicates, then copy the set elements back into the front of `nums` and return the set size.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.LinkedHashSet;
import java.util.Set;

class Solution {
    public int removeDuplicates(int[] nums) {
        Set<Integer> unique = new LinkedHashSet<>();
        for (int num : nums) {
            unique.add(num);
        }
        int write = 0;
        for (int val : unique) {
            nums[write++] = val;
        }
        return write;
    }
}`
      },
      optimal: {
        approach:
          "Start `write = 1` (since `nums[0]` is always kept). Loop `read` from `1` to `nums.length - 1`. Whenever `nums[read] != nums[write - 1]`, write `nums[write] = nums[read]` and increment `write`. Return `write`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int removeDuplicates(int[] nums) {
        if (nums.length == 0) return 0;
        int write = 1;
        for (int read = 1; read < nums.length; read++) {
            if (nums[read] != nums[write - 1]) {
                nums[write] = nums[read];
                write++;
            }
        }
        return write;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Because the input is sorted, comparing against `nums[write - 1]` replaces the entire `LinkedHashSet`, dropping memory from `O(n)` to `O(1)`.",
        alternatives: [
          "**`HashSet` / `LinkedHashSet`:** Wastes `O(n)` extra memory and ignores the sorted guarantee.",
          "**Shifting array left on every duplicate:** Correct, but takes `O(n²)` time."
        ]
      },
      dryRun: {
        setup: "Trace on `nums = [1, 1, 2, 2, 3]`.",
        columns: ["read", "nums[read]", "nums[write - 1]", "Action / write"],
        rows: [
          ["1", "1", "1", "Duplicate → skip (`write = 1`)"],
          ["2", "2", "1", "New! `nums[1] = 2`, `write = 2`"],
          ["3", "2", "2", "Duplicate → skip (`write = 2`)"],
          ["4", "3", "2", "New! `nums[2] = 3`, `write = 3`"]
        ],
        result: "Returns `3`; first 3 elements of `nums` are `[1, 2, 3]`."
      },
      edgeCases: [
        "All elements equal `[7, 7, 7]` → returns `1`, `nums[0] = 7`.",
        "Already all unique `[1, 2, 3]` → returns `3`, array unchanged.",
        "Negative values `[-3, -3, -1, 0]` → comparison works identically."
      ],
      commonMistake:
        "Returning `write - 1` instead of `write`. Because `write` starts at `1` and increments after each unique element placed, `write` **already equals the count**, not the last index."
    },

    /* ========================= QUESTION 49 ========================= */
    {
      number: 49,
      title: "Remove Element",
      difficulty: "Easy",
      statement:
        "Given an integer array `nums` and an integer `val`, remove all occurrences of `val` in `nums` **in-place**. The order of the remaining elements may be changed. Return `k`, the number of elements in `nums` which are not equal to `val`, with the first `k` slots holding those elements.",
      example:
        "Input:  nums = [3, 2, 2, 3], val = 3\nOutput: 2, nums = [2, 2, _, _]\n\nExplanation: Two elements are not equal to 3, and they occupy the first two slots.",
      constraints: [
        "`0 <= nums.length <= 100`",
        "`0 <= nums[i] <= 50`",
        "`0 <= val <= 100`"
      ],
      howToThink: [
        "**Notice the simple filter:** Keep everything where `nums[read] != val`, overwrite at `write`, and return `write`.",
        "**Read/write vs swap-from-end:** Standard read/write compaction preserves order and is trivial to get right. When `val` is rare and order does not matter, you can also swap `nums[left]` with `nums[right]` from the end to perform fewer writes.",
        "**Either approach is `O(n)` time, `O(1)` space:** Mention the swap-from-end optimization as a nice bonus if the interviewer asks about minimizing writes when `val` is rare."
      ],
      bruteForce: {
        approach:
          "Copy every element not equal to `val` into a temporary array `temp`, copy the kept prefix back into `nums`, and return the count `k`.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public int removeElement(int[] nums, int val) {
        int[] temp = new int[nums.length];
        int k = 0;
        for (int num : nums) {
            if (num != val) {
                temp[k++] = num;
            }
        }
        System.arraycopy(temp, 0, nums, 0, k);
        return k;
    }
}`
      },
      optimal: {
        approach:
          "Use read/write compaction: keep `write = 0` and scan `read` from `0` to `nums.length - 1`. Whenever `nums[read] != val`, assign `nums[write] = nums[read]` and increment `write`. Return `write`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int removeElement(int[] nums, int val) {
        int write = 0;
        for (int read = 0; read < nums.length; read++) {
            if (nums[read] != val) {
                nums[write] = nums[read];
                write++;
            }
        }
        return write;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Separating `read` from `write` lets us overwrite unwanted slots directly inside `nums`, eliminating the `O(n)` temporary array.",
        alternatives: [
          "**Shift elements left on every match:** Takes `O(n²)` time.",
          "**Opposite-ends swap (`left` / `right`):** Also `O(n)` time and `O(1)` space, and performs fewer writes when `val` is rare (because it skips copying kept elements), though it does not preserve order."
        ]
      },
      dryRun: {
        setup: "Trace on `nums = [0, 1, 2, 2, 3, 0, 4, 2]`, `val = 2`.",
        columns: ["read", "nums[read]", "Action", "write"],
        rows: [
          ["0", "0", "Keep → `nums[0] = 0`", "1"],
          ["1", "1", "Keep → `nums[1] = 1`", "2"],
          ["2", "2", "Skip (`== val`)", "2"],
          ["3", "2", "Skip (`== val`)", "2"],
          ["4", "3", "Keep → `nums[2] = 3`", "3"],
          ["5", "0", "Keep → `nums[3] = 0`", "4"],
          ["6", "4", "Keep → `nums[4] = 4`", "5"],
          ["7", "2", "Skip (`== val`)", "5"]
        ],
        result: "Returns `5`; first 5 elements are `[0, 1, 3, 0, 4]`."
      },
      edgeCases: [
        "Empty array `nums = []` → loop never runs, returns `0`.",
        "Every element equals `val` (`[2, 2], val = 2`) → returns `0`.",
        "`val` does not appear (`[1, 3], val = 5`) → returns `2`, array unchanged."
      ],
      commonMistake:
        "Trying to decrement `i` after shifting elements left, or returning `nums.length` instead of `write`."
    },

    /* ========================= QUESTION 50 ========================= */
    {
      number: 50,
      title: "Squares of a Sorted Array",
      difficulty: "Easy",
      statement:
        "Given an integer array `nums` sorted in **non-decreasing order**, return an array of the **squares of each number** sorted in non-decreasing order.",
      example:
        "Input:  nums = [-4, -1, 0, 3, 10]\nOutput: [0, 1, 9, 16, 100]\n\nExplanation: Squaring gives [16, 1, 0, 9, 100]. Sorted, it becomes [0, 1, 9, 16, 100].",
      constraints: [
        "`1 <= nums.length <= 10^4`",
        "`-10^4 <= nums[i] <= 10^4`",
        "`nums` is sorted in non-decreasing order."
      ],
      howToThink: [
        "**Why naive sorting wastes information:** Negative numbers flip sign when squared, so `[-4, -1]` becomes `[16, 1]`. The squares form a **V-shape**: big on the far left, smallest near `0`, big on the far right.",
        "**Where is the LARGEST square guaranteed to live?** Either at `left = 0` or at `right = n - 1` — never in the middle!",
        "**Fill the result array from back to front:** Compare `Math.abs(nums[left])` vs `Math.abs(nums[right])`, place the larger square at `result[pos]`, move that pointer inward, and decrement `pos`."
      ],
      bruteForce: {
        approach:
          "Square every element into a new `result` array, then call `Arrays.sort(result)`.",
        time: "O(n log n)",
        space: "O(n) for output (plus `O(log n)` sort stack)",
        code: `import java.util.Arrays;

class Solution {
    public int[] sortedSquares(int[] nums) {
        int[] result = new int[nums.length];
        for (int i = 0; i < nums.length; i++) {
            result[i] = nums[i] * nums[i];
        }
        Arrays.sort(result);
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Allocate `int[] result = new int[n]`. Place `left = 0`, `right = n - 1`, and `pos = n - 1`. While `left <= right`, compare `nums[left] * nums[left]` with `nums[right] * nums[right]`. Write the larger square to `result[pos--]` and advance the winning pointer inward.",
        time: "O(n)",
        space: "O(n) for the required output array (`O(1)` extra working space)",
        code: `class Solution {
    public int[] sortedSquares(int[] nums) {
        int n = nums.length;
        int[] result = new int[n];
        int left = 0;
        int right = n - 1;
        int pos = n - 1;

        while (left <= right) {
            int leftSq = nums[left] * nums[left];
            int rightSq = nums[right] * nums[right];
            if (leftSq > rightSq) {
                result[pos] = leftSq;
                left++;
            } else {
                result[pos] = rightSq;
                right--;
            }
            pos--;
        }
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Filling from the largest end down exploits the sorted V-shape of squares, eliminating the `O(n log n)` sort step completely.",
        alternatives: [
          "**Square then sort (`O(n log n)`):** Simple and clean, but misses the linear-time follow-up interviewers explicitly ask for.",
          "**Find the zero crossing then merge outward:** Also `O(n)`, but needs extra boundary handling when all numbers are negative or all positive. Converging from both ends is much cleaner."
        ]
      },
      dryRun: {
        setup: "Trace on `nums = [-4, -1, 0, 3, 10]`.",
        columns: ["pos", "left (sq)", "right (sq)", "Chosen → result"],
        rows: [
          ["4", "0 (16)", "4 (100)", "`100` → `[_, _, _, _, 100]`, `right = 3`"],
          ["3", "0 (16)", "3 (9)", "`16` → `[_, _, _, 16, 100]`, `left = 1`"],
          ["2", "1 (1)", "3 (9)", "`9` → `[_, _, 9, 16, 100]`, `right = 2`"],
          ["1", "1 (1)", "2 (0)", "`1` → `[_, 1, 9, 16, 100]`, `left = 2`"],
          ["0", "2 (0)", "2 (0)", "`0` → `[0, 1, 9, 16, 100]`, `right = 1`"]
        ],
        result: "Returns `[0, 1, 9, 16, 100]`."
      },
      edgeCases: [
        "All negative `[-7, -3, -1]` → `left` wins every time; produces `[1, 9, 49]`.",
        "All non-negative `[0, 2, 5]` → `right` wins every time; produces `[0, 4, 25]`.",
        "Single element `[-5]` → `left <= right` ensures `pos = 0` is still filled with `25`."
      ],
      commonMistake:
        "Using `while (left < right)` instead of `while (left <= right)` — that leaves `result[0]` stuck at `0` for the final middle element (e.g. `[-5]` returns `[0]` instead of `[25]`)."
    },

    /* ========================= QUESTION 51 ========================= */
    {
      number: 51,
      title: "Sort Array By Parity",
      difficulty: "Easy",
      statement:
        "Given an integer array `nums`, move all the **even** integers at the beginning of the array followed by all the **odd** integers. Return **any** array that satisfies this condition.",
      example:
        "Input:  nums = [3, 1, 2, 4]\nOutput: [4, 2, 1, 3]\n\nExplanation: [2, 4, 3, 1], [4, 2, 3, 1], and [2, 4, 1, 3] are all valid.",
      constraints: [
        "`1 <= nums.length <= 5000`",
        "`0 <= nums[i] <= 5000`"
      ],
      howToThink: [
        "**Order does NOT matter:** Unlike *Move Zeroes*, any arrangement with all evens before all odds is accepted.",
        "**Opposite-ends partitioning:** Put `left = 0` (wants evens) and `right = n - 1` (wants odds). When `nums[left]` is odd and `nums[right]` is even, swap them!",
        "**Advance what is already happy:** If `nums[left]` is even, increment `left`. If `nums[right]` is odd, decrement `right`."
      ],
      bruteForce: {
        approach:
          "Allocate a new `result` array of length `n`. Do two passes over `nums`: first copy all even numbers, then copy all odd numbers.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public int[] sortArrayByParity(int[] nums) {
        int[] result = new int[nums.length];
        int k = 0;
        for (int num : nums) {
            if (num % 2 == 0) result[k++] = num;
        }
        for (int num : nums) {
            if (num % 2 != 0) result[k++] = num;
        }
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Use opposite-end pointers `left = 0` and `right = nums.length - 1`. While `left < right`: if `nums[left]` is even, `left++`; else if `nums[right]` is odd, `right--`; else swap `nums[left]` and `nums[right]` and move both inward.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int[] sortArrayByParity(int[] nums) {
        int left = 0;
        int right = nums.length - 1;

        while (left < right) {
            if (nums[left] % 2 == 0) {
                left++;
            } else if (nums[right] % 2 != 0) {
                right--;
            } else {
                int temp = nums[left];
                nums[left] = nums[right];
                nums[right] = temp;
                left++;
                right--;
            }
        }
        return nums;
    }
}`
      },
      whyThisPattern: {
        removes:
          "In-place opposite-end partitioning removes the `O(n)` output buffer and completes in a single pass with minimal swaps.",
        alternatives: [
          "**Two-pass extra array (`O(n)` space):** Only needed if you must preserve the original relative order of evens and odds.",
          "**Read/write swap (like Move Zeroes):** Also `O(n)` time and `O(1)` space; preserves relative order of evens, too."
        ]
      },
      dryRun: {
        setup: "Trace on `nums = [3, 1, 2, 4]`.",
        columns: ["Step", "left (val)", "right (val)", "Action / Array"],
        rows: [
          ["1", "0 (3, odd)", "3 (4, even)", "Swap (0,3) → `[4, 1, 2, 3]`, `l=1, r=2`"],
          ["2", "1 (1, odd)", "2 (2, even)", "Swap (1,2) → `[4, 2, 1, 3]`, `l=2, r=1`"],
          ["3", "2", "1", "`left < right` false; return `[4, 2, 1, 3]`."]
        ],
        result: "Returns `[4, 2, 1, 3]` (all evens before all odds)."
      },
      edgeCases: [
        "All even `[2, 4, 6]` → only `left` moves; zero swaps.",
        "All odd `[1, 3, 5]` → only `right` moves; zero swaps.",
        "Includes `0` (`0 % 2 == 0`) → treated as even and placed on the left."
      ],
      commonMistake:
        "Using `nums[i] % 2 == 1` to test for odd numbers — although this problem's constraints are non-negative, for negative integers in Java `-3 % 2 == -1`, so `nums[i] % 2 != 0` is always the safer habit."
    },

    /* ========================= QUESTION 52 ========================= */
    {
      number: 52,
      title: "Backspace String Compare",
      difficulty: "Easy",
      statement:
        "Given two strings `s` and `t`, return `true` if they are equal when both are typed into empty text editors. `'#'` means a backspace character. Note that after backspacing an empty text, the text will continue empty.",
      example:
        'Input:  s = "ab#c", t = "ad#c"\nOutput: true\n\nExplanation: Both s and t become "ac".',
      constraints: [
        "`1 <= s.length, t.length <= 200`",
        "`s` and `t` only contain lowercase letters and `'#'` characters."
      ],
      howToThink: [
        "**Why forward scanning is hard:** When you read `'a'` at index `0`, you do not know yet whether a `'#'` ten characters later will erase it.",
        "**Flip the direction — scan from the BACK!** Walking right to left, you see `'#'` **before** the character it deletes. Keep a `skip` counter: increment on `'#'`, and whenever `skip > 0` on a normal letter, decrement `skip` and ignore that letter.",
        "**Compare the next surviving character of `s` and `t`:** Use two pointers `i = s.length() - 1` and `j = t.length() - 1` with a tiny helper `nextValidIndex(str, idx)` that skips backspaced characters."
      ],
      bruteForce: {
        approach:
          "Build the final typed string for `s` and for `t` using a `StringBuilder` (appending letters and deleting the last char on `'#'`), then compare the two strings with `.equals()`.",
        time: "O(|s| + |t|)",
        space: "O(|s| + |t|)",
        code: `class Solution {
    public boolean backspaceCompare(String s, String t) {
        return build(s).equals(build(t));
    }

    private String build(String str) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < str.length(); i++) {
            char c = str.charAt(i);
            if (c != '#') {
                sb.append(c);
            } else if (sb.length() > 0) {
                sb.deleteCharAt(sb.length() - 1);
            }
        }
        return sb.toString();
    }
}`
      },
      optimal: {
        approach:
          "Walk both strings from the end with pointers `i = s.length() - 1` and `j = t.length() - 1`. At each iteration, advance `i` and `j` backward using `nextValidIndex` (counting pending `'#'` skips). If both are still in bounds and their characters differ, return `false`. If only one is out of bounds (`(i >= 0) != (j >= 0)`), return `false`. Decrement both and continue.",
        time: "O(|s| + |t|)",
        space: "O(1)",
        code: `class Solution {
    public boolean backspaceCompare(String s, String t) {
        int i = s.length() - 1;
        int j = t.length() - 1;

        while (i >= 0 || j >= 0) {
            i = nextValidIndex(s, i);
            j = nextValidIndex(t, j);

            if (i >= 0 && j >= 0) {
                if (s.charAt(i) != t.charAt(j)) {
                    return false;
                }
            } else if (i >= 0 || j >= 0) {
                return false;
            }
            i--;
            j--;
        }
        return true;
    }

    private int nextValidIndex(String str, int idx) {
        int skip = 0;
        while (idx >= 0) {
            if (str.charAt(idx) == '#') {
                skip++;
                idx--;
            } else if (skip > 0) {
                skip--;
                idx--;
            } else {
                break;
            }
        }
        return idx;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Scanning backward resolves every backspace *before* you ever reach the character it deletes, eliminating the `O(|s| + |t|)` buffer completely.",
        alternatives: [
          "**`StringBuilder` simulation (`O(|s| + |t|)` space):** Very clean, and fine if `O(n)` space is allowed.",
          "**Stack:** Another natural way to think about typing/undoing characters, also `O(|s| + |t|)` time and `O(|s| + |t|)` space — mention it honestly in interviews as the intuitive baseline before upgrading to `O(1)` reverse two pointers."
        ]
      },
      dryRun: {
        setup: 'Trace on `s = "ab#c"`, `t = "ad#c"`.',
        columns: ["Iter", "nextValid(s, i)", "nextValid(t, j)", "Compare & next"],
        rows: [
          ["1", "`i = 3` (`'c'`)", "`j = 3` (`'c'`)", "Match! `i = 2, j = 2`"],
          ["2", "`2('#')→skip=1, 1('b')→skip=0, 0('a')` → `i = 0`", "`2('#')→skip=1, 1('d')→skip=0, 0('a')` → `j = 0`", "Match! `i = -1, j = -1`"],
          ["3", "`-1`", "`-1`", "Loop ends; return `true`."]
        ],
        result: "Returns `true` in `O(1)` extra space."
      },
      edgeCases: [
        'Extra backspaces on empty text (`"a##c"`, `"#a#c"`) → both resolve to `"c"` and return `true`.',
        'One string empties completely (`"ab##"`, `"c#d#"`) → both reach `-1` together, returns `true`.',
        'One string has an extra leading char (`"a"`, `""`) → `i = 0, j = -1` triggers `else if (i >= 0 || j >= 0)` and returns `false`.'
      ],
      commonMistake:
        "Using `while (i >= 0 && j >= 0)` for the outer loop. If `s = \"#a\"` and `t = \"\"` or `s = \"bxj##tw\"` and `t = \"bxo#j##tw\"`, one pointer can hit `-1` while the other still has unskipped `'#'` characters that reduce to empty!"
    },

    /* ========================= QUESTION 53 ========================= */
    {
      number: 53,
      title: "Merge Strings Alternately",
      difficulty: "Easy",
      statement:
        "You are given two strings `word1` and `word2`. Merge the strings by adding letters in alternating order, starting with `word1`. If a string is longer than the other, append the additional letters onto the end of the merged string.",
      example:
        'Input:  word1 = "ab", word2 = "pqrs"\nOutput: "apbqrs"\n\nExplanation: Alternated "apbq", then appended remaining "rs" from word2.',
      constraints: [
        "`1 <= word1.length, word2.length <= 100`",
        "`word1` and `word2` consist of lowercase English letters."
      ],
      howToThink: [
        "**Simple same-direction two pointers:** `i` walks through `word1` and `j` walks through `word2`.",
        "**Handle unequal lengths in one loop:** Use `while (i < n1 || j < n2)`. Inside the loop, append `word1[i++]` if `i < n1`, then append `word2[j++]` if `j < n2`.",
        "**Avoid `String` concatenation in a loop:** Use `StringBuilder` so building the result stays `O(n1 + n2)` instead of `O((n1 + n2)²)`."
      ],
      bruteForce: {
        approach:
          "Use two indices `i` and `j` inside `while (i < word1.length() || j < word2.length())`, appending from `word1` when in bounds and then from `word2` when in bounds into a `StringBuilder`.",
        alreadyOptimal: true,
        alreadyOptimalNote:
          "Every character from both strings must be written into the output string once, so a single linear pass with `O(n1 + n2)` time and `O(n1 + n2)` output space is mathematically optimal.",
        time: "O(n1 + n2)",
        space: "O(n1 + n2) for the output string (`O(1)` extra working space)",
        code: `class Solution {
    public String mergeAlternately(String word1, String word2) {
        int n1 = word1.length();
        int n2 = word2.length();
        StringBuilder sb = new StringBuilder(n1 + n2);
        int i = 0;
        int j = 0;

        while (i < n1 || j < n2) {
            if (i < n1) {
                sb.append(word1.charAt(i++));
            }
            if (j < n2) {
                sb.append(word2.charAt(j++));
            }
        }
        return sb.toString();
    }
}`
      },
      optimal: {
        sameAsBrute: true,
        note:
          "The two-pointer `StringBuilder` pass in the **Brute Force** tab is already optimal: `O(n1 + n2)` time and `O(n1 + n2)` output space. Pre-sizing `new StringBuilder(n1 + n2)` avoids internal buffer resizing."
      },
      whyThisPattern: {
        removes:
          "Two guarded index checks inside one `||` loop handle matching lengths and trailing remainders cleanly without extra `substring` cleanup logic.",
        alternatives: [
          "**`result += c` string concatenation:** Creates a new immutable `String` on every iteration, degrading time to `O((n1 + n2)²)`."
        ]
      },
      dryRun: {
        setup: 'Trace on `word1 = "ab"`, `word2 = "pqrs"`.',
        columns: ["Iter", "i", "j", "Appended", "sb"],
        rows: [
          ["1", "0→1", "0→1", "`'a'`, `'p'`", "`\"ap\"`"],
          ["2", "1→2", "1→2", "`'b'`, `'q'`", "`\"apbq\"`"],
          ["3", "2 (done)", "2→3", "`'r'`", "`\"apbqr\"`"],
          ["4", "2 (done)", "3→4", "`'s'`", "`\"apbqrs\"`"]
        ],
        result: 'Returns `"apbqrs"`.'
      },
      edgeCases: [
        '`word1` longer than `word2` (`"abcd"`, `"pq"`) → appends trailing `"cd"`.',
        'Equal lengths (`"abc"`, `"pqr"`) → strictly alternates to `"apbqcr"`.',
        'Single characters (`"a"`, `"b"`) → returns `"ab"`.'
      ],
      commonMistake:
        "Using `String` concatenation with `+=` inside the loop instead of `StringBuilder`, or using `&&` instead of `||` and forgetting to append the leftover suffix."
    },

    /* ========================= QUESTION 54 ========================= */
    {
      number: 54,
      title: "Reverse Words in a String III",
      difficulty: "Easy",
      statement:
        "Given a string `s`, reverse the order of characters in each word within a sentence while still preserving whitespace and initial word order.",
      example:
        'Input:  s = "Let\'s take LeetCode contest"\nOutput: "s\'teL ekat edoCteeL tsetnoc"',
      constraints: [
        "`1 <= s.length <= 5 * 10^4`",
        "`s` contains printable ASCII characters, no leading/trailing spaces, and all words are separated by a single space."
      ],
      howToThink: [
        "**Identify word boundaries:** Convert `s` to `char[] chars = s.toCharArray()`. Use a `start` pointer for the beginning of the current word and an `end` pointer that scans forward.",
        "**Trigger reversal at space OR end of string:** Whenever `end == chars.length || chars[end] == ' '`, reverse the slice `chars[start .. end - 1]` using the classic opposite-end swap helper.",
        "**Move to the next word:** Set `start = end + 1` and continue."
      ],
      bruteForce: {
        approach:
          'Split `s` on `" "`, reverse each word with `new StringBuilder(word).reverse()`, and join them back together with `" "`.',
        time: "O(n)",
        space: "O(n) extra for split array + per-word `StringBuilder` objects",
        code: `class Solution {
    public String reverseWords(String s) {
        String[] words = s.split(" ");
        StringBuilder result = new StringBuilder(s.length());
        for (int i = 0; i < words.length; i++) {
            if (i > 0) result.append(' ');
            result.append(new StringBuilder(words[i]).reverse());
        }
        return result.toString();
    }
}`
      },
      optimal: {
        approach:
          "Convert `s` to a single `char[] chars`. Scan `end` from `0` to `chars.length` inclusive. Whenever `end == chars.length || chars[end] == ' '`, reverse `chars[start .. end - 1]` in place with opposite-end pointers and set `start = end + 1`. Return `new String(chars)`.",
        time: "O(n)",
        space: "O(n) for the mutable `char[]` in Java (`O(1)` extra working space)",
        code: `class Solution {
    public String reverseWords(String s) {
        char[] chars = s.toCharArray();
        int start = 0;

        for (int end = 0; end <= chars.length; end++) {
            if (end == chars.length || chars[end] == ' ') {
                reverse(chars, start, end - 1);
                start = end + 1;
            }
        }
        return new String(chars);
    }

    private void reverse(char[] chars, int left, int right) {
        while (left < right) {
            char temp = chars[left];
            chars[left] = chars[right];
            chars[right] = temp;
            left++;
            right--;
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Combining same-direction boundary pointers (`start`, `end`) with the opposite-end `reverse` helper eliminates regex `split(\" \")` and dozens of temporary word strings.",
        alternatives: [
          "**`s.split(\" \")` + `StringBuilder.reverse()`:** Easy to read and acceptable in quick interviews, though it allocates many intermediate objects and breaks slightly differently if multiple spaces appear."
        ]
      },
      dryRun: {
        setup: 'Trace on `s = "ab cd"`.',
        columns: ["end", "chars[end]", "Action", "chars"],
        rows: [
          ["0..1", "'a', 'b'", "Not space; keep scanning", "`ab cd`"],
          ["2", "' '", "`reverse(chars, 0, 1)`, `start = 3`", "`ba cd`"],
          ["3..4", "'c', 'd'", "Not space; keep scanning", "`ba cd`"],
          ["5", "`== length`", "`reverse(chars, 3, 4)`, `start = 6`", "`ba dc`"]
        ],
        result: 'Returns `"ba dc"`.'
      },
      edgeCases: [
        'Single word `"hello"` → reversed once when `end == chars.length`, returns `"olleh"`.',
        'Single character `"x"` → `reverse(chars, 0, 0)` does nothing, returns `"x"`.',
        'Punctuation inside words (`"Let\'s"`) → treated as part of the word and reversed cleanly to `"s\'teL"`.'
      ],
      commonMistake:
        "Looping `end < chars.length` instead of `end <= chars.length` (or forgetting a final `reverse` after the loop), which leaves the **very last word** unreversed!"
    },

    /* ========================= QUESTION 55 ========================= */
    {
      number: 55,
      title: "Two Sum II - Input Array Is Sorted",
      difficulty: "Medium",
      statement:
        "Given a **1-indexed** array of integers `numbers` that is already **sorted in non-decreasing order**, find two numbers such that they add up to a specific `target` number. Return their indices `[index1, index2]` (`1 <= index1 < index2 <= numbers.length`). Your solution must use only **constant extra space**.",
      example:
        "Input:  numbers = [2, 7, 11, 15], target = 9\nOutput: [1, 2]\n\nExplanation: 2 + 7 = 9, and their 1-based indices are 1 and 2.",
      constraints: [
        "`2 <= numbers.length <= 3 * 10^4`",
        "`-1000 <= numbers[i] <= 1000`",
        "`numbers` is sorted in non-decreasing order; exactly one valid solution exists."
      ],
      howToThink: [
        "**Notice the two huge clues:** Input is **sorted**, and you must use **`O(1)` extra space** (so no `HashMap`).",
        "**Start at the extremes:** Put `left = 0` (smallest) and `right = n - 1` (largest), and compute `sum = numbers[left] + numbers[right]`.",
        "**Eliminate a whole row or column in one comparison:** If `sum < target`, then `numbers[left]` paired with *anything* `<= numbers[right]` is also too small — so safely discard `left` (`left++`). If `sum > target`, `numbers[right]` paired with *anything* `>= numbers[left]` is too large — so discard `right` (`right--`)."
      ],
      bruteForce: {
        approach:
          "Check every pair `(i, j)` with `i < j`. As soon as `numbers[i] + numbers[j] == target`, return `{i + 1, j + 1}`.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int[] twoSum(int[] numbers, int target) {
        for (int i = 0; i < numbers.length; i++) {
            for (int j = i + 1; j < numbers.length; j++) {
                if (numbers[i] + numbers[j] == target) {
                    return new int[] { i + 1, j + 1 };
                }
            }
        }
        return new int[] {};
    }
}`
      },
      optimal: {
        approach:
          "Initialize `left = 0` and `right = numbers.length - 1`. While `left < right`, compute `sum = numbers[left] + numbers[right]`. Return `{left + 1, right + 1}` if equal; increment `left` if `sum < target`; decrement `right` if `sum > target`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int[] twoSum(int[] numbers, int target) {
        int left = 0;
        int right = numbers.length - 1;

        while (left < right) {
            int sum = numbers[left] + numbers[right];
            if (sum == target) {
                return new int[] { left + 1, right + 1 };
            } else if (sum < target) {
                left++;
            } else {
                right--;
            }
        }
        return new int[] {};
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorted monotonicity lets opposite-end pointers discard an entire candidate on every step, cutting time from `O(n²)` to `O(n)` with `O(1)` space (no `HashMap` needed).",
        alternatives: [
          "**`HashMap` (Chapter 1 Two Sum):** `O(n)` time, but uses `O(n)` extra space — violates the constant-space constraint.",
          "**Repeated lookup for `target - numbers[i]`:** Slower than a single converging `O(n)` pass."
        ]
      },
      dryRun: {
        setup: "Trace on `numbers = [2, 7, 11, 15]`, `target = 9`.",
        columns: ["Step", "left (val)", "right (val)", "sum vs 9", "Action"],
        rows: [
          ["1", "0 (2)", "3 (15)", "17 > 9", "`right = 2`"],
          ["2", "0 (2)", "2 (11)", "13 > 9", "`right = 1`"],
          ["3", "0 (2)", "1 (7)", "9 == 9", "Return `[1, 2]` (1-indexed)."]
        ],
        result: "Returns `[1, 2]`."
      },
      edgeCases: [
        "Negative numbers (`[-1, 0], target = -1`) → `sum = -1`, returns `[1, 2]`.",
        "Duplicate values (`[0, 0, 3, 4], target = 0`) → `left = 0, right = 1` returns `[1, 2]` without reusing the same index.",
        "1-based indexing! Always return `left + 1` and `right + 1`, never `left` and `right`."
      ],
      commonMistake:
        "Returning 0-based indices `{left, right}` instead of 1-based `{left + 1, right + 1}`. Also, remember that this pointer logic only works **because the array is sorted**."
    },

    /* ========================= QUESTION 56 ========================= */
    {
      number: 56,
      title: "3Sum",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums`, return all the triplets `[nums[i], nums[j], nums[k]]` such that `i != j`, `i != k`, and `j != k`, and `nums[i] + nums[j] + nums[k] == 0`. Notice that the solution set must **not contain duplicate triplets**.",
      example:
        "Input:  nums = [-1, 0, 1, 2, -1, -4]\nOutput: [[-1, -1, 2], [-1, 0, 1]]",
      constraints: [
        "`3 <= nums.length <= 3000`",
        "`-10^5 <= nums[i] <= 10^5`"
      ],
      howToThink: [
        "**Reduce 3Sum to Two Sum II:** If you **sort** `nums` first and fix one element `nums[i]`, you just need to find all pairs `(left, right)` in `i + 1 .. n - 1` that sum to `-nums[i]`!",
        "**Early stop optimization:** Since `nums` is sorted, if `nums[i] > 0`, no two larger numbers to its right can bring the sum back down to `0` — `break` immediately.",
        "**Skip duplicates cleanly in 3 places:** (1) Skip `i` if `i > 0 && nums[i] == nums[i - 1]`. (2) After recording a valid triplet, advance `left` past equal values. (3) Pull `right` back past equal values. Zero `HashSet` deduplication needed!"
      ],
      bruteForce: {
        approach:
          "Run three nested loops `(i, j, k)`. Whenever `nums[i] + nums[j] + nums[k] == 0`, sort the 3 values and insert the list into a `HashSet<List<Integer>>` to deduplicate.",
        time: "O(n³)",
        space: "O(k) for the set of unique triplets",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        Set<List<Integer>> seen = new HashSet<>();
        int n = nums.length;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                for (int k = j + 1; k < n; k++) {
                    if (nums[i] + nums[j] + nums[k] == 0) {
                        List<Integer> triplet = Arrays.asList(nums[i], nums[j], nums[k]);
                        Collections.sort(triplet);
                        seen.add(triplet);
                    }
                }
            }
        }
        return new ArrayList<>(seen);
    }
}`
      },
      optimal: {
        approach:
          "Sort `nums`. Fix `i` from `0` to `n - 3`: break if `nums[i] > 0`; skip duplicate `nums[i]`. Run opposite-end pointers `left = i + 1` and `right = n - 1` to find pairs summing to `-nums[i]`. On a match, add the triplet, move both pointers inward, and skip duplicate values at `left` and `right`.",
        time: "O(n²)",
        space: "O(log n) sort stack (excluding required output list)",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        Arrays.sort(nums);

        for (int i = 0; i < nums.length - 2; i++) {
            if (nums[i] > 0) break;
            if (i > 0 && nums[i] == nums[i - 1]) continue;

            int left = i + 1;
            int right = nums.length - 1;

            while (left < right) {
                int sum = nums[i] + nums[left] + nums[right];
                if (sum == 0) {
                    result.add(Arrays.asList(nums[i], nums[left], nums[right]));
                    left++;
                    right--;
                    while (left < right && nums[left] == nums[left - 1]) left++;
                    while (left < right && nums[right] == nums[right + 1]) right--;
                } else if (sum < 0) {
                    left++;
                } else {
                    right--;
                }
            }
        }
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting + fixing one anchor reduces 3Sum to `n` runs of sorted Two Sum II, cutting time from `O(n³)` to `O(n²)` and removing the need for a `HashSet` of triplets.",
        alternatives: [
          "**Brute force 3 loops (`O(n³)`):** Times out at `n = 3000` (`~4.5 billion` triplets).",
          "**`HashSet` for inner Two Sum:** Also `O(n²)`, but uses `O(n)` extra memory and trickier duplicate-triplet handling than sorting + two pointers."
        ]
      },
      dryRun: {
        setup: "Trace on `nums = [-1, 0, 1, 2, -1, -4]` → sorted: `[-4, -1, -1, 0, 1, 2]`.",
        columns: ["i (val)", "left (val)", "right (val)", "sum", "Action"],
        rows: [
          ["0 (-4)", "1 (-1)..4 (1)", "5 (2)", "all < 0", "No match"],
          ["1 (-1)", "2 (-1)", "5 (2)", "0", "Add `[-1, -1, 2]`; `l=3, r=4`"],
          ["1 (-1)", "3 (0)", "4 (1)", "0", "Add `[-1, 0, 1]`; `l=4, r=3` (stop)"],
          ["2 (-1)", "—", "—", "—", "Duplicate of `nums[1]`; skip!"],
          ["3 (0)", "4 (1)", "5 (2)", "3 > 0", "`r=4` (stop)"]
        ],
        result: "Returns `[[-1, -1, 2], [-1, 0, 1]]`."
      },
      edgeCases: [
        "All zeroes `[0, 0, 0, 0]` → returns `[[0, 0, 0]]` once (duplicate skipping handles the extra zeroes).",
        "No valid triplets `[1, 2, 3]` → breaks immediately on `nums[0] > 0`, returns `[]`.",
        "Triplet uses two identical values (`[-1, -1, 2]`) → skipping compares `nums[i] == nums[i - 1]` (previous anchor), NOT `nums[i] == nums[i + 1]`!"
      ],
      commonMistake:
        "Skipping duplicates with `nums[i] == nums[i + 1]` instead of `nums[i] == nums[i - 1]` — that accidentally skips `[-1, -1, 2]` because it discards the **first** `-1` before ever pairing it with the second `-1`."
    },

    /* ========================= QUESTION 57 ========================= */
    {
      number: 57,
      title: "3Sum Closest",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums` of length `n` and an integer `target`, find three integers in `nums` such that the sum is **closest** to `target`. Return the **sum** of the three integers. You may assume that each input would have exactly one solution.",
      example:
        "Input:  nums = [-1, 2, 1, -4], target = 1\nOutput: 2\n\nExplanation: The sum closest to 1 is (-1 + 2 + 1) = 2.",
      constraints: [
        "`3 <= nums.length <= 500`",
        "`-1000 <= nums[i] <= 1000`",
        "`-10^4 <= target <= 10^4`"
      ],
      howToThink: [
        "**Same skeleton as 3Sum:** Sort `nums`, fix an anchor `i`, and run opposite-end pointers `left = i + 1` and `right = n - 1`.",
        "**Track the closest sum seen so far:** Initialize `closest = nums[0] + nums[1] + nums[2]` (never `Integer.MAX_VALUE`, which overflows when you compute `Math.abs(closest - target)`!).",
        "**Pointer movement is identical:** If `sum < target`, increase `sum` via `left++`. If `sum > target`, decrease `sum` via `right--`. If `sum == target`, distance is `0` — return `target` immediately!"
      ],
      bruteForce: {
        approach:
          "Try all three nested loops `(i, j, k)`, compute `sum = nums[i] + nums[j] + nums[k]`, and keep whichever sum minimizes `Math.abs(sum - target)`.",
        time: "O(n³)",
        space: "O(1)",
        code: `class Solution {
    public int threeSumClosest(int[] nums, int target) {
        int closest = nums[0] + nums[1] + nums[2];
        int n = nums.length;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                for (int k = j + 1; k < n; k++) {
                    int sum = nums[i] + nums[j] + nums[k];
                    if (Math.abs(sum - target) < Math.abs(closest - target)) {
                        closest = sum;
                    }
                }
            }
        }
        return closest;
    }
}`
      },
      optimal: {
        approach:
          "Sort `nums`. Seed `closest = nums[0] + nums[1] + nums[2]`. For each `i` from `0` to `n - 3`, skip duplicates of `nums[i]` and run `left = i + 1`, `right = n - 1`. Update `closest` whenever `|sum - target| < |closest - target|`. Move `left++` if `sum < target`, `right--` if `sum > target`, and return early on an exact hit.",
        time: "O(n²)",
        space: "O(log n) sort stack",
        code: `import java.util.Arrays;

class Solution {
    public int threeSumClosest(int[] nums, int target) {
        Arrays.sort(nums);
        int closest = nums[0] + nums[1] + nums[2];

        for (int i = 0; i < nums.length - 2; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;

            int left = i + 1;
            int right = nums.length - 1;

            while (left < right) {
                int sum = nums[i] + nums[left] + nums[right];
                if (Math.abs(sum - target) < Math.abs(closest - target)) {
                    closest = sum;
                }
                if (sum < target) {
                    left++;
                } else if (sum > target) {
                    right--;
                } else {
                    return target; // exact match: distance 0
                }
            }
        }
        return closest;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting lets opposite-end pointers move monotonically toward `target`, eliminating an entire inner loop and dropping time from `O(n³)` to `O(n²)`.",
        alternatives: [
          "**`HashMap` lookup:** Works for *exact* targets (`3Sum`), not for *closest* sums without scanning all possible distances."
        ]
      },
      dryRun: {
        setup: "Trace on `nums = [-1, 2, 1, -4]` → sorted `[-4, -1, 1, 2]`, `target = 1`. Initial `closest = -4 + (-1) + 1 = -4`.",
        columns: ["i (val)", "left (val)", "right (val)", "sum", "|sum - 1|", "closest"],
        rows: [
          ["0 (-4)", "1 (-1)", "3 (2)", "-3", "4", "`-3` (beats `-4`)"],
          ["0 (-4)", "2 (1)", "3 (2)", "-1", "2", "`-1`"],
          ["1 (-1)", "2 (1)", "3 (2)", "2", "1", "`2` (best!)"]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "Negative `target` (e.g. `[-3, -2, -5, 3, -4], target = -1`) → seeding `closest = nums[0] + nums[1] + nums[2]` avoids sign/overflow bugs.",
        "Exact match exists → returns `target` immediately without wasting remaining iterations.",
        "Unlike *3Sum*, do **NOT** break when `nums[i] > 0` because `target` could be larger than `nums[i]` (or positive numbers could still be the closest sum)."
      ],
      commonMistake:
        "Copying `if (nums[i] > 0) break;` over from *3Sum*, or initializing `closest = Integer.MAX_VALUE` (which overflows `Math.abs(closest - target)` when `target` is negative!)."
    },

    /* ========================= QUESTION 58 ========================= */
    {
      number: 58,
      title: "4Sum",
      difficulty: "Medium",
      statement:
        "Given an array `nums` of `n` integers, return an array of all the **unique** quadruplets `[nums[a], nums[b], nums[c], nums[d]]` such that `a, b, c, d` are distinct indices and `nums[a] + nums[b] + nums[c] + nums[d] == target`.",
      example:
        "Input:  nums = [1, 0, -1, 0, -2, 2], target = 0\nOutput: [[-2, -1, 1, 2], [-2, 0, 0, 2], [-1, 0, 0, 1]]",
      constraints: [
        "`1 <= nums.length <= 200`",
        "`-10^9 <= nums[i] <= 10^9`",
        "`-10^9 <= target <= 10^9`"
      ],
      howToThink: [
        "**Generalize 3Sum one level up:** Sort `nums`, fix two outer anchors `i` and `j`, and run opposite-end two pointers `left = j + 1` and `right = n - 1`.",
        "**Watch out for 32-bit integer overflow!** `nums[i]` can be `10^9`. Adding four of them produces `4 * 10^9`, which **overflows `int`** (max `~2.1 * 10^9`). Cast to `long` when computing the sum!",
        "**Skip duplicates at ALL four levels:** `i > 0 && nums[i] == nums[i - 1]`, `j > i + 1 && nums[j] == nums[j - 1]`, and after a match skip duplicate `left` and `right` values."
      ],
      bruteForce: {
        approach:
          "Use four nested loops `(i, j, k, l)`, sum them using `long`, sort each matching 4-element list, and insert into a `HashSet<List<Integer>>` to remove duplicates.",
        time: "O(n⁴)",
        space: "O(k) for unique quadruplets",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> fourSum(int[] nums, int target) {
        Set<List<Integer>> seen = new HashSet<>();
        int n = nums.length;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                for (int k = j + 1; k < n; k++) {
                    for (int l = k + 1; l < n; l++) {
                        long sum = (long) nums[i] + nums[j] + nums[k] + nums[l];
                        if (sum == target) {
                            List<Integer> quad = Arrays.asList(nums[i], nums[j], nums[k], nums[l]);
                            Collections.sort(quad);
                            seen.add(quad);
                        }
                    }
                }
            }
        }
        return new ArrayList<>(seen);
    }
}`
      },
      optimal: {
        approach:
          "Sort `nums`. Fix `i` (`0..n-4`) skipping duplicates, then fix `j` (`i+1..n-3`) skipping duplicates (note `j > i + 1`). Run `left = j + 1` and `right = n - 1` comparing `(long) nums[i] + nums[j] + nums[left] + nums[right]` against `target`. Optional min/max sum pruning for each anchor speeds up real-world runtime significantly.",
        time: "O(n³)",
        space: "O(log n) sort stack (excluding output)",
        code: `import java.util.*;

class Solution {
    public List<List<Integer>> fourSum(int[] nums, int target) {
        List<List<Integer>> result = new ArrayList<>();
        int n = nums.length;
        if (n < 4) return result;
        Arrays.sort(nums);

        for (int i = 0; i < n - 3; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            // Prune using smallest and largest possible sums for this i
            if ((long) nums[i] + nums[i + 1] + nums[i + 2] + nums[i + 3] > target) break;
            if ((long) nums[i] + nums[n - 3] + nums[n - 2] + nums[n - 1] < target) continue;

            for (int j = i + 1; j < n - 2; j++) {
                if (j > i + 1 && nums[j] == nums[j - 1]) continue;
                if ((long) nums[i] + nums[j] + nums[j + 1] + nums[j + 2] > target) break;
                if ((long) nums[i] + nums[j] + nums[n - 2] + nums[n - 1] < target) continue;

                int left = j + 1;
                int right = n - 1;
                while (left < right) {
                    long sum = (long) nums[i] + nums[j] + nums[left] + nums[right];
                    if (sum == target) {
                        result.add(Arrays.asList(nums[i], nums[j], nums[left], nums[right]));
                        left++;
                        right--;
                        while (left < right && nums[left] == nums[left - 1]) left++;
                        while (left < right && nums[right] == nums[right + 1]) right--;
                    } else if (sum < target) {
                        left++;
                    } else {
                        right--;
                    }
                }
            }
        }
        return result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sorting plus opposite-end two pointers shaves a full factor of `n` off the brute force (`O(n⁴) → O(n³)`) and cleanly avoids `HashSet` deduplication.",
        alternatives: [
          "**Brute force 4 loops (`O(n⁴)`):** Too slow when `n = 200` (`~66 million` iterations).",
          "**Pair-sum `HashMap`:** Can average `O(n²)` in theory, but duplicates and index-disjointness bookkeeping are messy and error-prone in an interview."
        ]
      },
      dryRun: {
        setup: "Trace on `nums = [1, 0, -1, 0, -2, 2]` → sorted `[-2, -1, 0, 0, 1, 2]`, `target = 0`.",
        columns: ["i, j", "left, right", "sum", "Action"],
        rows: [
          ["`0 (-2), 1 (-1)`", "`2 (0), 5 (2)`", "-1 < 0", "`left = 3`"],
          ["`0 (-2), 1 (-1)`", "`3 (0), 5 (2)`", "-1 < 0", "`left = 4`"],
          ["`0 (-2), 1 (-1)`", "`4 (1), 5 (2)`", "0 == 0", "Add `[-2, -1, 1, 2]`"],
          ["`0 (-2), 2 (0)`", "`3 (0), 5 (2)`", "0 == 0", "Add `[-2, 0, 0, 2]`"],
          ["`1 (-1), 2 (0)`", "`3 (0), 4 (1)`", "0 == 0", "Add `[-1, 0, 0, 1]`"]
        ],
        result: "Returns `[[-2, -1, 1, 2], [-2, 0, 0, 2], [-1, 0, 0, 1]]`."
      },
      edgeCases: [
        "Integer overflow trap: `[1000000000, 1000000000, 1000000000, 1000000000], target = -294967296`! Without `(long)` casting, Java overflows to `-294967296` and returns a **false positive**.",
        "`nums.length < 4` → returns empty list `[]`.",
        "All identical elements `[2, 2, 2, 2, 2], target = 8` → returns `[[2, 2, 2, 2]]` once."
      ],
      commonMistake:
        "Forgetting `(long)` when summing 4 `int` values (classic LeetCode trap!), or writing `if (j > 0 && nums[j] == nums[j - 1])` instead of `if (j > i + 1 && nums[j] == nums[j - 1])`, which accidentally skips valid quadruplets where `nums[j] == nums[i]`."
    },

    /* ========================= QUESTION 59 ========================= */
    {
      number: 59,
      title: "Container With Most Water",
      difficulty: "Medium",
      statement:
        "You are given an integer array `height` of length `n`. There are `n` vertical lines drawn such that the two endpoints of the `i`-th line are `(i, 0)` and `(i, height[i])`. Find two lines that together with the x-axis form a container that holds the **most water**. Return the maximum amount of water.",
      example:
        "Input:  height = [1, 8, 6, 2, 5, 4, 8, 3, 7]\nOutput: 49\n\nExplanation: Between index 1 (height 8) and index 8 (height 7), width = 7 and minHeight = 7 → area = 49.",
      constraints: [
        "`n == height.length`",
        "`2 <= n <= 10^5`",
        "`0 <= height[i] <= 10^4`"
      ],
      howToThink: [
        "**Write the formula first:** `area = (right - left) * Math.min(height[left], height[right])`.",
        "**Start as wide as possible:** Put `left = 0` and `right = n - 1`. Any move inward **strictly shrinks the width** `(right - left)`.",
        "**Ask: which wall should we move?** If `height[left] < height[right]`, then `left` is the bottleneck. Pairing `left` with *any* line closer than `right` has strictly smaller width and a height still capped at `<= height[left]` — so it can **never** beat the current area! Safely move `left++`. By symmetry, if `height[right] <= height[left]`, move `right--`."
      ],
      bruteForce: {
        approach:
          "Check every pair of lines `(i, j)` with `i < j`, compute `(j - i) * Math.min(height[i], height[j])`, and track the maximum area.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int maxArea(int[] height) {
        int best = 0;
        for (int i = 0; i < height.length; i++) {
            for (int j = i + 1; j < height.length; j++) {
                int area = (j - i) * Math.min(height[i], height[j]);
                best = Math.max(best, area);
            }
        }
        return best;
    }
}`
      },
      optimal: {
        approach:
          "Place `left = 0` and `right = height.length - 1`. While `left < right`, compute the container area using `Math.min(height[left], height[right]) * (right - left)` and update `maxWater`. Move whichever pointer points to the **shorter** wall inward.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int maxArea(int[] height) {
        int left = 0;
        int right = height.length - 1;
        int maxWater = 0;

        while (left < right) {
            int width = right - left;
            int minH = Math.min(height[left], height[right]);
            maxWater = Math.max(maxWater, width * minH);

            if (height[left] < height[right]) {
                left++;
            } else {
                right--;
            }
        }
        return maxWater;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Because the shorter wall limits every narrower container using it, advancing only the shorter pointer safely eliminates `O(n)` worse pairs at every single step (`O(n²) → O(n)`).",
        alternatives: [
          "**Brute force pairs (`O(n²)`):** Times out immediately at `n = 10^5`.",
          "**Sorting heights:** Destroys the x-axis positions needed to calculate `width`."
        ]
      },
      dryRun: {
        setup: "Trace on `height = [1, 8, 6, 2, 5, 4, 8, 3, 7]`.",
        columns: ["left (h)", "right (h)", "width", "area", "maxWater", "Move"],
        rows: [
          ["0 (1)", "8 (7)", "8", "8", "8", "`left++` (1 < 7)"],
          ["1 (8)", "8 (7)", "7", "49", "49", "`right--` (7 < 8)"],
          ["1 (8)", "7 (3)", "6", "18", "49", "`right--`"],
          ["1 (8)", "6 (8)", "5", "40", "49", "`right--`"],
          ["1 (8)", "5..2", "4..1", "≤ 20", "49", "loop finishes"]
        ],
        result: "Returns `49`."
      },
      edgeCases: [
        "Equal heights on both ends (`[5, 1, 5]`) → moving either side is mathematically safe because any better container inside must replace **both** walls anyway.",
        "Contains `0` (`[0, 10]`) → area is `0`.",
        "Minimum length `2` (`[1, 1]`) → runs once, returns `1`."
      ],
      commonMistake:
        "Moving the **taller** wall inward hoping to keep the shorter one, or forgetting that `area` depends on `Math.min`, not `Math.max`."
    },

    /* ========================= QUESTION 60 ========================= */
    {
      number: 60,
      title: "Remove Duplicates from Sorted Array II",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums` sorted in **non-decreasing order**, remove some duplicates **in-place** such that each unique element appears **at most twice**. The relative order of the elements should be kept the same. Return `k`, the logical length of the modified prefix.",
      example:
        "Input:  nums = [1, 1, 1, 2, 2, 3]\nOutput: 5, nums = [1, 1, 2, 2, 3, _]",
      constraints: [
        "`1 <= nums.length <= 3 * 10^4`",
        "`-10^4 <= nums[i] <= 10^4`",
        "`nums` is sorted in non-decreasing order."
      ],
      howToThink: [
        "**Generalize Question 48 (`Remove Duplicates I`):** For \"at most **1** copy,\" we kept `nums[read]` whenever `nums[read] != nums[write - 1]`.",
        "**For \"at most 2 copies\":** Because the array is sorted, `nums[read]` would become a 3rd copy **if and only if** `nums[read] == nums[write - 2]`!",
        "**Super clean invariant:** The first 2 elements are always allowed (`write = 2`). For every `read` from `2` onward, if `nums[read] != nums[write - 2]`, write `nums[write++] = nums[read]`."
      ],
      bruteForce: {
        approach:
          "Count frequencies using a `LinkedHashMap<Integer, Integer>` (preserving sorted order), then write each key `Math.min(count, 2)` times back into `nums`.",
        time: "O(n)",
        space: "O(n)",
        code: `import java.util.LinkedHashMap;
import java.util.Map;

class Solution {
    public int removeDuplicates(int[] nums) {
        Map<Integer, Integer> freq = new LinkedHashMap<>();
        for (int num : nums) {
            freq.put(num, freq.getOrDefault(num, 0) + 1);
        }
        int write = 0;
        for (Map.Entry<Integer, Integer> entry : freq.entrySet()) {
            int copies = Math.min(entry.getValue(), 2);
            for (int c = 0; c < copies; c++) {
                nums[write++] = entry.getKey();
            }
        }
        return write;
    }
}`
      },
      optimal: {
        approach:
          "If `nums.length <= 2`, return `nums.length`. Otherwise start `write = 2` and loop `read` from `2` to `nums.length - 1`. Whenever `nums[read] != nums[write - 2]`, assign `nums[write] = nums[read]` and increment `write`. Return `write`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int removeDuplicates(int[] nums) {
        if (nums.length <= 2) return nums.length;
        int write = 2;
        for (int read = 2; read < nums.length; read++) {
            if (nums[read] != nums[write - 2]) {
                nums[write] = nums[read];
                write++;
            }
        }
        return write;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Comparing against `nums[write - 2]` replaces both the `LinkedHashMap` (`O(n)` space) and any extra `count` state variable — and generalizes directly to \"at most `k` copies\" by replacing `2` with `k`.",
        alternatives: [
          "**Frequency map (`O(n)` space):** Ignores sorted order and violates the in-place requirement.",
          "**Tracking a `count` variable:** Also `O(n)` time and `O(1)` space, just slightly more verbose than the 3-line `write - 2` check."
        ]
      },
      dryRun: {
        setup: "Trace on `nums = [1, 1, 1, 2, 2, 3]` with `write = 2`.",
        columns: ["read", "nums[read]", "nums[write - 2]", "Action / nums prefix"],
        rows: [
          ["2", "1", "`nums[0] = 1`", "Skip (3rd `1`). `write = 2`"],
          ["3", "2", "`nums[0] = 1`", "Write `nums[2] = 2`, `write = 3` (`[1,1,2]`)"],
          ["4", "2", "`nums[1] = 1`", "Write `nums[3] = 2`, `write = 4` (`[1,1,2,2]`)"],
          ["5", "3", "`nums[2] = 2`", "Write `nums[4] = 3`, `write = 5` (`[1,1,2,2,3]`)"]
        ],
        result: "Returns `5`; prefix is `[1, 1, 2, 2, 3]`."
      },
      edgeCases: [
        "Length 1 or 2 (`[5]`, `[5, 5]`) → early return `nums.length`.",
        "All elements equal (`[0, 0, 0, 0]`) → returns `2`, prefix `[0, 0]`.",
        "Notice we compare against `nums[write - 2]`, **NOT** `nums[read - 2]`! After overwriting, `nums[read - 2]` may hold stale values."
      ],
      commonMistake:
        "Comparing `nums[read] != nums[read - 2]` instead of `nums[read] != nums[write - 2]`. Once `nums` is overwritten in place, `nums[read - 2]` is corrupted (e.g., `[1, 1, 1, 2, 2, 3]` breaks when overwriting shifts indices)."
    },

    /* ========================= QUESTION 61 ========================= */
    {
      number: 61,
      title: "Sort Colors",
      difficulty: "Medium",
      statement:
        "Given an array `nums` with `n` objects colored red (`0`), white (`1`), or blue (`2`), sort them **in-place** so that objects of the same color are adjacent, in the order `0`, `1`, `2`. You must solve this **without** using the library's sort function.",
      example:
        "Input:  nums = [2, 0, 2, 1, 1, 0]\nOutput: [0, 0, 1, 1, 2, 2]",
      constraints: [
        "`n == nums.length`, `1 <= n <= 300`",
        "`nums[i]` is either `0`, `1`, or `2`."
      ],
      howToThink: [
        "**Easy two-pass idea:** Count how many `0`s, `1`s, and `2`s exist, then overwrite `nums`. That's already `O(n)` time and `O(1)` space!",
        "**Classic one-pass follow-up (Dutch National Flag):** Partition `nums` into 4 zones using 3 pointers (`low`, `mid`, `high`): `[0 .. low-1]` are all `0`s, `[low .. mid-1]` are all `1`s, `[mid .. high]` are **unknown**, and `[high+1 .. n-1]` are all `2`s.",
        "**Crucial detail when swapping with `high`:** When `nums[mid] == 0`, swap with `low` and advance **both** `low++` and `mid++` (we know what came from `low` is `1` or itself). When `nums[mid] == 2`, swap with `high` and **only** do `high--` — do NOT advance `mid`, because the value swapped in from `high` is still unexamined!"
      ],
      bruteForce: {
        approach:
          "Count occurrences of `0`, `1`, and `2` in one pass, then refill `nums` with that many `0`s, `1`s, and `2`s in a second pass.",
        time: "O(n) (two passes)",
        space: "O(1)",
        code: `class Solution {
    public void sortColors(int[] nums) {
        int c0 = 0, c1 = 0, c2 = 0;
        for (int num : nums) {
            if (num == 0) c0++;
            else if (num == 1) c1++;
            else c2++;
        }
        int idx = 0;
        while (c0-- > 0) nums[idx++] = 0;
        while (c1-- > 0) nums[idx++] = 1;
        while (c2-- > 0) nums[idx++] = 2;
    }
}`
      },
      optimal: {
        approach:
          "One-pass Dutch National Flag partitioning: initialize `low = 0`, `mid = 0`, `high = nums.length - 1`. While `mid <= high`: if `nums[mid] == 0`, swap with `low` and increment both `low` and `mid`; if `nums[mid] == 1`, just increment `mid`; if `nums[mid] == 2`, swap with `high` and decrement only `high`.",
        time: "O(n) (single pass)",
        space: "O(1)",
        code: `class Solution {
    public void sortColors(int[] nums) {
        int low = 0;
        int mid = 0;
        int high = nums.length - 1;

        while (mid <= high) {
            if (nums[mid] == 0) {
                swap(nums, low, mid);
                low++;
                mid++;
            } else if (nums[mid] == 1) {
                mid++;
            } else { // nums[mid] == 2
                swap(nums, mid, high);
                high--;
            }
        }
    }

    private void swap(int[] nums, int a, int b) {
        int temp = nums[a];
        nums[a] = nums[b];
        nums[b] = temp;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Three-way partitioning sorts in a **single pass** without needing a separate counting pass or `O(n log n)` comparison sorting.",
        alternatives: [
          "**Counting sort (two passes):** Also `O(n)` time and `O(1)` space — completely valid and easy to read! Mention Dutch National Flag when the interviewer asks for a **single-pass** solution."
        ]
      },
      dryRun: {
        setup: "Trace on `nums = [2, 0, 2, 1, 1, 0]`.",
        columns: ["low, mid, high", "nums[mid]", "Action", "Array"],
        rows: [
          ["`0, 0, 5`", "2", "Swap `(0,5)`, `high = 4` (keep `mid`!)", "`[0, 0, 2, 1, 1, 2]`"],
          ["`0, 0, 4`", "0", "Swap `(0,0)`, `low=1, mid=1`", "`[0, 0, 2, 1, 1, 2]`"],
          ["`1, 1, 4`", "0", "Swap `(1,1)`, `low=2, mid=2`", "`[0, 0, 2, 1, 1, 2]`"],
          ["`2, 2, 4`", "2", "Swap `(2,4)`, `high = 3`", "`[0, 0, 1, 1, 2, 2]`"],
          ["`2, 2, 3`", "1", "`mid = 3`", "`[0, 0, 1, 1, 2, 2]`"],
          ["`2, 3, 3`", "1", "`mid = 4` (> `high`, stop)", "`[0, 0, 1, 1, 2, 2]`"]
        ],
        result: "`nums` is sorted in place to `[0, 0, 1, 1, 2, 2]`."
      },
      edgeCases: [
        "All `2`s (`[2, 2, 2]`) → `high` drops below `mid = 0` safely.",
        "Single element (`[0]`, `[1]`, or `[2]`) → `mid <= high` runs once and stops.",
        "Notice `while (mid <= high)` (inclusive), NOT `mid < high` — when `mid == high`, that last element hasn't been inspected yet (e.g., `[2, 0, 1]`)."
      ],
      commonMistake:
        "Incrementing `mid++` after swapping `nums[mid] == 2` with `nums[high]`. That skips checking whatever `0` or `2` just arrived from `high` (e.g. `[2, 0, 1]` becomes `[1, 0, 2]`)."
    },

    /* ========================= QUESTION 62 ========================= */
    {
      number: 62,
      title: "Rotate Array",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums`, rotate the array to the **right** by `k` steps, where `k` is non-negative. Try to do it **in-place** with `O(1)` extra space.",
      example:
        "Input:  nums = [1, 2, 3, 4, 5, 6, 7], k = 3\nOutput: [5, 6, 7, 1, 2, 3, 4]",
      constraints: [
        "`1 <= nums.length <= 10^5`",
        "`-2^31 <= nums[i] <= 2^31 - 1`",
        "`0 <= k <= 10^5`"
      ],
      howToThink: [
        "**First normalize `k`:** Rotating by `n` brings the array right back to where it started, so `k = k % n`.",
        "**Look at the output structure:** `[1, 2, 3, 4 | 5, 6, 7]` becomes `[5, 6, 7 | 1, 2, 3, 4]`. The last `k` elements jump to the front, and the first `n - k` elements shift to the back.",
        "**The three-reverse trick:** (1) Reverse the **whole** array → `[7, 6, 5 | 4, 3, 2, 1]`. Both blocks are now in the right half, just backwards! (2) Reverse `[0 .. k - 1]` → `[5, 6, 7 | 4, 3, 2, 1]`. (3) Reverse `[k .. n - 1]` → `[5, 6, 7 | 1, 2, 3, 4]`. Pure opposite-end two pointers, `O(1)` extra space!"
      ],
      bruteForce: {
        approach:
          "Allocate a new array `rotated` of size `n`, place every `nums[i]` at `rotated[(i + k) % n]`, and copy `rotated` back into `nums`.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public void rotate(int[] nums, int k) {
        int n = nums.length;
        k %= n;
        int[] rotated = new int[n];
        for (int i = 0; i < n; i++) {
            rotated[(i + k) % n] = nums[i];
        }
        System.arraycopy(rotated, 0, nums, 0, n);
    }
}`
      },
      optimal: {
        approach:
          "Compute `k %= n`. If `k == 0`, return immediately. Call an opposite-end `reverse(nums, left, right)` helper three times: `(0, n - 1)`, `(0, k - 1)`, and `(k, n - 1)`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public void rotate(int[] nums, int k) {
        int n = nums.length;
        k %= n;
        if (k == 0) return;

        reverse(nums, 0, n - 1);
        reverse(nums, 0, k - 1);
        reverse(nums, k, n - 1);
    }

    private void reverse(int[] nums, int left, int right) {
        while (left < right) {
            int temp = nums[left];
            nums[left] = nums[right];
            nums[right] = temp;
            left++;
            right--;
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Three in-place two-pointer reversals eliminate the `O(n)` temporary array while keeping the code dramatically simpler and less bug-prone than cyclic element-replacement chains.",
        alternatives: [
          "**Extra array `(i + k) % n`:** Easy to write, `O(n)` space.",
          "**Rotate by 1 step repeated `k` times:** `O(1)` space, but `O(n * k)` time — times out when `n, k = 10^5`.",
          "**Cyclic replacement:** `O(n)` time and `O(1)` space, but trickier to prove/code cleanly under interview pressure."
        ]
      },
      dryRun: {
        setup: "Trace on `nums = [1, 2, 3, 4, 5, 6, 7]`, `k = 3` (`n = 7`).",
        columns: ["Step", "Range reversed", "nums after"],
        rows: [
          ["1", "`reverse(0, 6)`", "`[7, 6, 5, 4, 3, 2, 1]`"],
          ["2", "`reverse(0, 2)`", "`[5, 6, 7, 4, 3, 2, 1]`"],
          ["3", "`reverse(3, 6)`", "`[5, 6, 7, 1, 2, 3, 4]`"]
        ],
        result: "`nums` becomes `[5, 6, 7, 1, 2, 3, 4]`."
      },
      edgeCases: [
        "`k > nums.length` (e.g. `nums = [1, 2], k = 5`) → `k %= 2` gives `k = 1`, preventing `ArrayIndexOutOfBoundsException`.",
        "`k == 0` or `k % n == 0` → early return leaves `nums` untouched.",
        "Single-element array `[42]` → `k % 1 == 0`, returns immediately."
      ],
      commonMistake:
        "Forgetting `k = k % nums.length` before calling `reverse(nums, 0, k - 1)`. When `k > n`, that immediately crashes with `ArrayIndexOutOfBoundsException`."
    },

    /* ========================= QUESTION 63 ========================= */
    {
      number: 63,
      title: "Boats to Save People",
      difficulty: "Medium",
      statement:
        "You are given an array `people` where `people[i]` is the weight of the `i`-th person, and an infinite number of boats where each boat can carry a maximum weight of `limit`. Each boat carries **at most two people** at the same time, provided the sum of their weights is at most `limit`. Return the **minimum number of boats** to carry every given person.",
      example:
        "Input:  people = [3, 2, 2, 1], limit = 3\nOutput: 3\n\nExplanation: Boats are (1, 2), (2), and (3).",
      constraints: [
        "`1 <= people.length <= 5 * 10^4`",
        "`1 <= people[i] <= limit <= 3 * 10^4`"
      ],
      howToThink: [
        "**Look at the heaviest person still waiting:** They **must** go in a boat. Can they share it with someone? The best possible partner to fit under `limit` is the **lightest** person still waiting!",
        "**Sort + opposite ends:** Sort `people`, put `left = 0` (lightest) and `right = n - 1` (heaviest).",
        "**Greedy pairing rule:** Every iteration uses **one boat** (`boats++`) and always puts `right` on board (`right--`). If the lightest person also fits (`people[left] + people[right] <= limit`), put `left` on board too (`left++`)!"
      ],
      bruteForce: {
        approach:
          "Sort `people`, keep a `boolean[] used` array. For each unused heaviest person from the back, scan from the front to find the lightest unused partner who fits within `limit`.",
        time: "O(n²)",
        space: "O(n)",
        code: `import java.util.Arrays;

class Solution {
    public int numRescueBoats(int[] people, int limit) {
        Arrays.sort(people);
        int n = people.length;
        boolean[] used = new boolean[n];
        int boats = 0;

        for (int r = n - 1; r >= 0; r--) {
            if (used[r]) continue;
            used[r] = true;
            for (int l = 0; l < r; l++) {
                if (!used[l] && people[l] + people[r] <= limit) {
                    used[l] = true;
                    break;
                }
            }
            boats++;
        }
        return boats;
    }
}`
      },
      optimal: {
        approach:
          "Sort `people`. Place `left = 0` and `right = people.length - 1`. While `left <= right`, check if `people[left] + people[right] <= limit`; if so, `left++`. Always do `right--` and `boats++`. Return `boats`.",
        time: "O(n log n)",
        space: "O(log n) sort stack",
        code: `import java.util.Arrays;

class Solution {
    public int numRescueBoats(int[] people, int limit) {
        Arrays.sort(people);
        int left = 0;
        int right = people.length - 1;
        int boats = 0;

        while (left <= right) {
            if (people[left] + people[right] <= limit) {
                left++;
            }
            right--;
            boats++;
        }
        return boats;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Because `left` only ever advances forward when a lighter person pairs up, opposite-end pointers replace the inner search and `boolean[] used` array with `O(n)` pairing after sorting.",
        alternatives: [
          "**Pairing two heaviest together:** Fails when two heavy people exceed `limit` or when pairing heavy+light frees another boat for two medium people.",
          "**Inner linear search (`O(n²)`):** Times out at `n = 5 * 10^4`."
        ]
      },
      dryRun: {
        setup: "Trace on `people = [3, 2, 2, 1]` → sorted `[1, 2, 2, 3]`, `limit = 3`.",
        columns: ["Boat #", "left (w)", "right (w)", "sum <= 3?", "Boarded"],
        rows: [
          ["1", "0 (1)", "3 (3)", "4 > 3 (No)", "`3` (`right=2`)"],
          ["2", "0 (1)", "2 (2)", "3 <= 3 (Yes)", "`1, 2` (`left=1, right=1`)"],
          ["3", "1 (2)", "1 (2)", "last person", "`2` (`left=2, right=0`, stop)"]
        ],
        result: "Returns `3` boats."
      },
      edgeCases: [
        "One person left alone (`left == right`) → loop runs with `while (left <= right)`, counts `1` final boat, and terminates (`right--` drops below `left`).",
        "Everyone weighs `limit` (`[5, 5, 5], limit = 5`) → every boat takes 1 person, returns `3`.",
        "Every pair fits (`[1, 1, 1, 1], limit = 2`) → returns `2`."
      ],
      commonMistake:
        "Using `while (left < right)` instead of `while (left <= right)`. When an odd number of people remain (or the middle person couldn't pair), `left == right` gets silently dropped and you undercount by `1` boat!"
    },

    /* ========================= QUESTION 64 ========================= */
    {
      number: 64,
      title: "Next Permutation",
      difficulty: "Medium",
      statement:
        "A **permutation** of an array of integers is an arrangement of its members into a sequence. Given an array of integers `nums`, rearrange `nums` into the **lexicographically next greater permutation** of its numbers. If such an arrangement is not possible (it is already in descending order), rearrange it as the **lowest possible order** (sorted ascending). The replacement must be **in-place** using only constant extra memory.",
      example:
        "Input:  nums = [1, 2, 3]\nOutput: [1, 3, 2]\n\nInput:  nums = [3, 2, 1]\nOutput: [1, 2, 3]",
      constraints: [
        "`1 <= nums.length <= 100`",
        "`0 <= nums[i] <= 100`"
      ],
      howToThink: [
        "**Think like counting numbers:** To make `[1, 3, 5, 4, 2]` just *barely* larger, you want to change a digit **as far to the right as possible**.",
        "**Step 1 — Find the pivot:** Scan from right to left for the first index `i` where `nums[i] < nums[i + 1]`. Everything to the right of `i` (`[5, 4, 2]`) is strictly descending — no rearrangement there can make it bigger!",
        "**Step 2 — Swap with the smallest larger digit on the right:** If `i >= 0`, scan from the far right for the first `j` with `nums[j] > nums[i]` and swap `nums[i]` and `nums[j]`. (Here `4` swaps with `3` → `[1, 4, 5, 3, 2]`.)",
        "**Step 3 — Reverse the suffix:** The tail `[5, 3, 2]` is *still* descending! Reversing `[i + 1 .. n - 1]` with opposite-end two pointers turns it into the smallest possible ascending order `[2, 3, 5]` → `[1, 4, 2, 3, 5]`. And if no pivot existed (`i == -1`), Step 3 alone reverses the whole array to ascending!"
      ],
      bruteForce: {
        approach:
          "Generate all unique permutations of `nums`, sort them in lexicographical order, locate `nums`, and copy the next permutation (wrapping around to index `0` if `nums` is the last one). Extremely slow and violates `O(1)` memory.",
        time: "O(n! · n log(n!))",
        space: "O(n! · n)",
        code: `import java.util.*;

class Solution {
    public void nextPermutation(int[] nums) {
        int[] sorted = nums.clone();
        Arrays.sort(sorted);
        List<int[]> all = new ArrayList<>();
        boolean[] used = new boolean[sorted.length];
        permute(sorted, used, new int[sorted.length], 0, all);

        for (int i = 0; i < all.size(); i++) {
            if (Arrays.equals(all.get(i), nums)) {
                int[] next = all.get((i + 1) % all.size());
                System.arraycopy(next, 0, nums, 0, nums.length);
                return;
            }
        }
    }

    private void permute(int[] sorted, boolean[] used, int[] cur, int depth, List<int[]> all) {
        if (depth == sorted.length) {
            all.add(cur.clone());
            return;
        }
        for (int i = 0; i < sorted.length; i++) {
            if (used[i]) continue;
            if (i > 0 && sorted[i] == sorted[i - 1] && !used[i - 1]) continue;
            used[i] = true;
            cur[depth] = sorted[i];
            permute(sorted, used, cur, depth + 1, all);
            used[i] = false;
        }
    }
}`
      },
      optimal: {
        approach:
          "Three linear steps in place: (1) Find the rightmost pivot `i` with `nums[i] < nums[i + 1]`. (2) If `i >= 0`, find the rightmost `j` with `nums[j] > nums[i]` and swap `nums[i]` with `nums[j]`. (3) Reverse the suffix `nums[i + 1 .. n - 1]` using opposite-end two pointers.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public void nextPermutation(int[] nums) {
        int n = nums.length;
        int i = n - 2;

        // 1. Find rightmost index where ascending order breaks
        while (i >= 0 && nums[i] >= nums[i + 1]) {
            i--;
        }

        // 2. If found, swap with rightmost element strictly greater than nums[i]
        if (i >= 0) {
            int j = n - 1;
            while (nums[j] <= nums[i]) {
                j--;
            }
            swap(nums, i, j);
        }

        // 3. Reverse the descending suffix to make it as small as possible
        reverse(nums, i + 1, n - 1);
    }

    private void swap(int[] nums, int a, int b) {
        int temp = nums[a];
        nums[a] = nums[b];
        nums[b] = temp;
    }

    private void reverse(int[] nums, int left, int right) {
        while (left < right) {
            swap(nums, left, right);
            left++;
            right--;
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Spotting that the unchanged suffix is strictly descending lets us replace permutation enumeration (`O(n!)`) and even sorting the tail (`O(n log n)`) with a single `O(n)` two-pointer reversal in `O(1)` space.",
        alternatives: [
          "**Calling `Arrays.sort(nums, i + 1, n)` at Step 3:** Works, but wastes `O(n log n)` time when the suffix is already guaranteed to be in descending order."
        ]
      },
      dryRun: {
        setup: "Trace on `nums = [1, 3, 5, 4, 2]`.",
        columns: ["Step", "Pointers", "Result"],
        rows: [
          ["1. Pivot", "`i = 3 (4≥2), 2 (5≥4), 1 (3<5)`", "Stops at `i = 1` (`nums[1] = 3`)"],
          ["2. Swap", "`j = 4 (2≤3), 3 (4>3)`", "Swap `(1, 3)` → `[1, 4, 5, 3, 2]`"],
          ["3. Reverse", "`reverse(2, 4)`", "`[1, 4, 2, 3, 5]`"]
        ],
        result: "`nums` becomes `[1, 4, 2, 3, 5]`."
      },
      edgeCases: [
        "Fully descending `[3, 2, 1]` → `i` becomes `-1`, skips Step 2, `reverse(0, 2)` yields `[1, 2, 3]`.",
        "Duplicates `[1, 5, 1]` → using `>=` in Step 1 and `<=` in Step 2 is mandatory to avoid swapping equal values or looping forever.",
        "Single element `[7]` → `i = -1`, `reverse(0, 0)` does nothing."
      ],
      commonMistake:
        "Using strict `>` instead of `>=` when searching for `i` (or `<` instead of `<=` when searching for `j`). On duplicates like `[1, 1, 5]` or `[5, 1, 1]`, that swaps identical numbers and returns the *same* permutation instead of the next one."
    },

    /* ========================= QUESTION 65 ========================= */
    {
      number: 65,
      title: "String Compression",
      difficulty: "Medium",
      statement:
        "Given an array of characters `chars`, compress it **in-place** using only constant extra space. For each group of consecutive repeating characters: if the group's length is `1`, append just the character; otherwise, append the character followed by the group's length (each digit as its own character, e.g. `12` becomes `'1', '2'`). Return the new length of the compressed prefix.",
      example:
        'Input:  chars = ["a","a","b","b","c","c","c"]\nOutput: 6, chars = ["a","2","b","2","c","3", _]',
      constraints: [
        "`1 <= chars.length <= 2000`",
        "`chars[i]` is a lowercase/uppercase letter, digit, or symbol."
      ],
      howToThink: [
        "**Classic read/write compaction:** `read` scans one full run of identical characters at a time; `write` emits the compressed output directly at the front of `chars`.",
        "**Why `write` never overtakes `read`:** A group of length `1` writes `1` char. A group of length `2..9` writes `2` chars. A group of length `10..99` writes `3` chars. Compressed length is always `<=` raw group length!",
        "**Multi-digit counts:** Convert `count` with `String.valueOf(count)` and write each digit char sequentially (`for (char d : String.valueOf(count).toCharArray()) chars[write++] = d;`). Since `count <= 2000`, that string has at most `4` characters (`O(1)` space)."
      ],
      bruteForce: {
        approach:
          "Build the compressed output into a `StringBuilder`, then copy every character back into `chars` and return `sb.length()`.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public int compress(char[] chars) {
        StringBuilder sb = new StringBuilder();
        int i = 0;
        while (i < chars.length) {
            char cur = chars[i];
            int count = 0;
            while (i < chars.length && chars[i] == cur) {
                i++;
                count++;
            }
            sb.append(cur);
            if (count > 1) {
                sb.append(count);
            }
        }
        for (int k = 0; k < sb.length(); k++) {
            chars[k] = sb.charAt(k);
        }
        return sb.length();
    }
}`
      },
      optimal: {
        approach:
          "Maintain `write = 0` and `read = 0`. For each run starting at `cur = chars[read]`, advance `read` while `chars[read] == cur`, counting the run length. Write `chars[write++] = cur`. If `count > 1`, write each digit of `Integer.toString(count)` into `chars[write++]`. Return `write`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int compress(char[] chars) {
        int write = 0;
        int read = 0;

        while (read < chars.length) {
            char cur = chars[read];
            int count = 0;
            while (read < chars.length && chars[read] == cur) {
                read++;
                count++;
            }
            chars[write++] = cur;
            if (count > 1) {
                String digits = Integer.toString(count);
                for (int d = 0; d < digits.length(); d++) {
                    chars[write++] = digits.charAt(d);
                }
            }
        }
        return write;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Read/write compaction writes compressed tokens directly into the already-consumed prefix of `chars`, dropping extra space from `O(n)` to `O(1)`.",
        alternatives: [
          "**`StringBuilder` buffer (`O(n)` space):** Very clean, but violates the prompt's constant extra-space requirement.",
          "**`HashMap` frequency count:** Wrong because compression only merges **consecutive** identical characters (`\"aba\"` stays `\"aba\"`, NOT `\"a2b\"`)."
        ]
      },
      dryRun: {
        setup: 'Trace on `chars = [\'a\', \'b\', \'b\', \'b\', \'b\', \'b\', \'b\', \'b\', \'b\', \'b\', \'b\', \'b\', \'b\']` (`1 a`, `12 b`s).',
        columns: ["Run", "cur", "count", "read after", "Written → write"],
        rows: [
          ["1", "'a'", "1", "1", "`'a'` → `write = 1`"],
          ["2", "'b'", "12", "13", "`'b', '1', '2'` → `write = 4`"]
        ],
        result: "Returns `4`; prefix is `['a', 'b', '1', '2']`."
      },
      edgeCases: [
        "Single character `['a']` → returns `1`, `chars` stays `['a']` (no `'1'` appended!).",
        "Run length `>= 10` (e.g. `12`) → split into separate digit characters `'1'`, `'2'`.",
        "All unique `['a', 'b', 'c']` → returns `3`, `chars` unchanged."
      ],
      commonMistake:
        "Writing `(char) (count + '0')` instead of splitting multi-digit numbers — for `count = 12`, `'0' + 12` produces the ASCII character `'<'` instead of `'1', '2'`!"
    },

    /* ========================= QUESTION 66 ========================= */
    {
      number: 66,
      title: "Compare Version Numbers",
      difficulty: "Medium",
      statement:
        "Given two version strings, `version1` and `version2`, compare them. A version string consists of revisions separated by dots `'.'`. The integer value of each revision ignores leading zeroes. Return `-1` if `version1 < version2`, `1` if `version1 > version2`, or `0` otherwise. Missing trailing revisions are treated as `0`.",
      example:
        'Input:  version1 = "1.01", version2 = "1.001"\nOutput: 0\n\nInput:  version1 = "1.0", version2 = "1.0.0.0"\nOutput: 0',
      constraints: [
        "`1 <= version1.length, version2.length <= 500`",
        "`version1` and `version2` contain only digits and `'.'` and are valid version strings.",
        "Each revision fits in a 32-bit signed integer."
      ],
      howToThink: [
        "**Notice what `split(\"\\\\.\")` hides:** It allocates two string arrays plus substrings just to compare one revision pair at a time.",
        "**Same-direction two pointers:** Keep `i = 0` on `version1` and `j = 0` on `version2`. Loop `while (i < n1 || j < n2)`.",
        "**Parse each revision inline:** Accumulate `num1 = num1 * 10 + (version1.charAt(i) - '0')` until hitting `'.'` or end of string (automatically treats missing trailing revisions as `0` and ignores leading zeroes!). Do the same for `num2`. Compare `num1` vs `num2`, skip the dot (`i++`, `j++`), and repeat."
      ],
      bruteForce: {
        approach:
          'Split both strings on `"\\."`, loop up to `Math.max(parts1.length, parts2.length)`, parse each revision with `Integer.parseInt` (defaulting to `0` when past the end), and return `-1` or `1` on the first mismatch.',
        time: "O(n1 + n2)",
        space: "O(n1 + n2) for split arrays",
        code: `class Solution {
    public int compareVersion(String version1, String version2) {
        String[] p1 = version1.split("\\\\.");
        String[] p2 = version2.split("\\\\.");
        int len = Math.max(p1.length, p2.length);

        for (int i = 0; i < len; i++) {
            int num1 = i < p1.length ? Integer.parseInt(p1[i]) : 0;
            int num2 = i < p2.length ? Integer.parseInt(p2[i]) : 0;
            if (num1 != num2) {
                return num1 < num2 ? -1 : 1;
            }
        }
        return 0;
    }
}`
      },
      optimal: {
        approach:
          "Walk both strings in lockstep with `i = 0` and `j = 0`. In each iteration of `while (i < n1 || j < n2)`, parse the next dot-delimited integer from `version1` into `num1` (defaulting to `0` if `i >= n1`) and from `version2` into `num2`. Return `-1` if `num1 < num2`, `1` if `num1 > num2`, else skip past the `'.'` on both pointers.",
        time: "O(n1 + n2)",
        space: "O(1)",
        code: `class Solution {
    public int compareVersion(String version1, String version2) {
        int n1 = version1.length();
        int n2 = version2.length();
        int i = 0;
        int j = 0;

        while (i < n1 || j < n2) {
            int num1 = 0;
            while (i < n1 && version1.charAt(i) != '.') {
                num1 = num1 * 10 + (version1.charAt(i) - '0');
                i++;
            }
            int num2 = 0;
            while (j < n2 && version2.charAt(j) != '.') {
                num2 = num2 * 10 + (version2.charAt(j) - '0');
                j++;
            }
            if (num1 != num2) {
                return num1 < num2 ? -1 : 1;
            }
            i++; // skip '.'
            j++; // skip '.'
        }
        return 0;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Parsing one revision at a time with two pointers eliminates regex `split(\"\\\\.\")`, temporary `String[]` arrays, and `Integer.parseInt` string allocations, reducing extra space to `O(1)`.",
        alternatives: [
          "**`split(\"\\\\.\")` + `Integer.parseInt`:** Short and readable; great fallback if `O(n)` space is acceptable, just remember to escape the dot in Java regex (`\"\\\\.\"`)."
        ]
      },
      dryRun: {
        setup: 'Trace on `version1 = "1.0.2"`, `version2 = "1.0"`.',
        columns: ["Iter", "num1 parsed", "num2 parsed", "Comparison"],
        rows: [
          ["1", "`1` (`i=1`)", "`1` (`j=1`)", "Equal → skip dots (`i=2, j=2`)"],
          ["2", "`0` (`i=3`)", "`0` (`j=3`)", "Equal → skip dots (`i=4, j=4`)"],
          ["3", "`2` (`i=5`)", "`0` (past end)", "`2 > 0` → return `1`!"]
        ],
        result: "Returns `1` (`1.0.2 > 1.0`)."
      },
      edgeCases: [
        'Leading zeroes (`"1.001"` vs `"1.1"`) → both parse to `1` and return `0`.',
        'Extra trailing zeros (`"1.0.0"` vs `"1"`) → missing revisions default to `0`, returns `0`.',
        'Multi-digit revision (`"1.10"` vs `"1.2"`) → numeric comparison gives `10 > 2`, returns `1` (never compare strings lexicographically!).'
      ],
      commonMistake:
        "Writing `version1.split(\".\")` without escaping the dot — in Java regex, `.` matches **every character** and returns an empty array! Or using `while (i < n1 && j < n2)` instead of `||`, which misses trailing non-zero revisions like `\"1.0.1\"` vs `\"1.0\"`."
    },

    /* ========================= QUESTION 67 ========================= */
    {
      number: 67,
      title: "Push Dominoes",
      difficulty: "Medium",
      statement:
        "There are `n` dominoes in a line, initially standing vertically (`'.'`), falling left (`'L'`), or falling right (`'R'`). Every second, each falling domino pushes its adjacent standing domino; if a standing domino is pushed simultaneously from both left and right, it stays upright. Return the final state string.",
      example:
        'Input:  dominoes = ".L.R...LR..L.."\nOutput: "LL.RR.LLRRLL.."',
      constraints: [
        "`n == dominoes.length`",
        "`1 <= n <= 10^5`",
        "`dominoes[i]` is `'L'`, `'R'`, or `'.'`."
      ],
      howToThink: [
        "**Focus only on maximal runs of `'.'` between two pushed dominoes:** Add virtual sentinel walls `'L'` on the far left and `'R'` on the far right (they never push anything inward!).",
        "**There are only 4 possible boundary pairs `(leftChar, rightChar)`** enclosing a stretch of `'.'`s:",
        "**1. `L ... L` →** everything falls **`L`**. **2. `R ... R` →** everything falls **`R`**. **3. `L ... R` →** forces move away, so everything stays **`'.'`**. **4. `R ... L` →** forces collide from both ends! Fill inward with two pointers (`l` writes `'R'`, `r` writes `'L'`) until they meet (leaving the exact middle `'.'` if odd length)."
      ],
      bruteForce: {
        approach:
          "Simulate second by second: in each round, compute the next state for every `'.'` by checking its immediate left and right neighbors (`'R'` on left pushes right, `'L'` on right pushes left, both cancel out). Stop when a round produces no changes.",
        time: "O(n²)",
        space: "O(n)",
        code: `class Solution {
    public String pushDominoes(String dominoes) {
        char[] cur = dominoes.toCharArray();
        int n = cur.length;
        boolean changed = true;

        while (changed) {
            changed = false;
            char[] next = cur.clone();
            for (int i = 0; i < n; i++) {
                if (cur[i] != '.') continue;
                boolean pushRight = i > 0 && cur[i - 1] == 'R';
                boolean pushLeft = i < n - 1 && cur[i + 1] == 'L';
                if (pushRight && !pushLeft) {
                    next[i] = 'R';
                    changed = true;
                } else if (pushLeft && !pushRight) {
                    next[i] = 'L';
                    changed = true;
                }
            }
            cur = next;
        }
        return new String(cur);
    }
}`
      },
      optimal: {
        approach:
          "Keep two boundary pointers `prev` and `curr` directly on `char[] arr = dominoes.toCharArray()`, treating index `-1` as `'L'` and index `n` as `'R'`. For every non-dot position (plus the final sentinel `n`), resolve the segment `(prev, curr)` according to the 4 rules. For `R ... L`, walk inward with `l = prev + 1` and `r = curr - 1`.",
        time: "O(n)",
        space: "O(n) for the output `char[]` (`O(1)` extra working space)",
        code: `class Solution {
    public String pushDominoes(String dominoes) {
        char[] arr = dominoes.toCharArray();
        int n = arr.length;
        int prev = -1;
        char prevChar = 'L';

        for (int curr = 0; curr <= n; curr++) {
            char currChar = (curr == n) ? 'R' : arr[curr];
            if (currChar == '.') continue;

            if (prevChar == currChar) {
                // L...L or R...R: fill everything with that direction
                for (int k = prev + 1; k < curr; k++) {
                    arr[k] = currChar;
                }
            } else if (prevChar == 'R' && currChar == 'L') {
                // R...L: converge inward with opposite-end two pointers
                int l = prev + 1;
                int r = curr - 1;
                while (l < r) {
                    arr[l++] = 'R';
                    arr[r--] = 'L';
                }
                // if l == r, the exact middle domino stays '.'
            }
            // L...R: forces pull apart, leave dots untouched

            prev = curr;
            prevChar = currChar;
        }
        return new String(arr);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Resolving each `'.'` span directly between its bounding `'L'`/`'R'` pointers visits every index at most twice, collapsing the `O(n²)` round-by-round simulation into a single `O(n)` pass.",
        alternatives: [
          "**Force-balance pass (left-to-right + right-to-left):** Also `O(n)` time, but allocates an extra `int[n]` forces array instead of mutating `char[]` directly."
        ]
      },
      dryRun: {
        setup: 'Trace on `dominoes = ".L.R...LR..L.."` (sentinels `prev=-1/\'L\'`, `end=14/\'R\'`).',
        columns: ["Segment (prevChar..currChar)", "Indices filled", "Result chunk"],
        rows: [
          ["`L (-1) .. L (1)`", "`0`", "`'L'` → `\"LL\"`"],
          ["`L (1) .. R (3)`", "`2`", "stays `'.'`"],
          ["`R (3) .. L (7)`", "`4, 6` (`5` stays `'.'`)", "`\"R.L\"`"],
          ["`L (7) .. R (8)`", "none", "—"],
          ["`R (8) .. L (11)`", "`9, 10`", "`\"RL\"`"],
          ["`L (11) .. R (14)`", "`12, 13`", "stay `\"..\"`"]
        ],
        result: 'Returns `"LL.RR.LLRRLL.."`.'
      },
      edgeCases: [
        'All dots `"..."` → sentinels are `L` and `R`; nothing moves, returns `"..."`.',
        'Even gap in `R..L` (2 dots) → `l` and `r` cross, produces `"RRLL"`.',
        "Odd gap in `R...L` (3 dots) → `l == r` at the middle dot, stays `'.'`, produces `\"RR.LL\"`."
      ],
      commonMistake:
        "Using `while (l <= r)` in the `R...L` branch — that overwrites the balanced middle domino instead of leaving it standing upright as `'.'`."
    },

    /* ========================= QUESTION 68 ========================= */
    {
      number: 68,
      title: "Valid Triangle Number",
      difficulty: "Medium",
      statement:
        "Given an integer array `nums`, return the number of triplets chosen from the array that can make triangles if we take them as side lengths of a triangle. (Three lengths `a <= b <= c` form a valid triangle iff **`a + b > c`**.)",
      example:
        "Input:  nums = [2, 2, 3, 4]\nOutput: 3\n\nExplanation: Valid triplets are (2, 3, 4) [using first 2], (2, 3, 4) [using second 2], and (2, 2, 3).",
      constraints: [
        "`1 <= nums.length <= 1000`",
        "`0 <= nums[i] <= 1000`"
      ],
      howToThink: [
        "**Simplify the triangle inequality by sorting:** Normally you need 3 checks (`a+b>c`, `a+c>b`, `b+c>a`). Once sorted (`a <= b <= c`), the other two are automatically true — you only need **`a + b > c`**!",
        "**Fix the LARGEST side `c = nums[k]` (not the smallest!):** Run `k` from `n - 1` down to `2`, and place opposite-end pointers `left = 0` and `right = k - 1`.",
        "**Count in bulk in `O(1)`:** If `nums[left] + nums[right] > nums[k]`, then replacing `left` with **any** index in `[left .. right - 1]` gives an even larger sum — so ALL **`(right - left)`** pairs with `right` and `k` are valid! Add `right - left` to `count` and do `right--`. Otherwise the sum is too small, so do `left++`."
      ],
      bruteForce: {
        approach:
          "Sort `nums`, then try all triplets `(i, j, k)` with `i < j < k` and count how many satisfy `nums[i] + nums[j] > nums[k]`.",
        time: "O(n³)",
        space: "O(log n) sort stack",
        code: `import java.util.Arrays;

class Solution {
    public int triangleNumber(int[] nums) {
        Arrays.sort(nums);
        int n = nums.length;
        int count = 0;
        for (int i = 0; i < n - 2; i++) {
            for (int j = i + 1; j < n - 1; j++) {
                for (int k = j + 1; k < n; k++) {
                    if (nums[i] + nums[j] > nums[k]) {
                        count++;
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
          "Sort `nums`. For `k` from `nums.length - 1` down to `2`, run opposite-end pointers `left = 0` and `right = k - 1`. Whenever `nums[left] + nums[right] > nums[k]`, add `right - left` to `count` and decrement `right`; otherwise increment `left`.",
        time: "O(n²)",
        space: "O(log n) sort stack",
        code: `import java.util.Arrays;

class Solution {
    public int triangleNumber(int[] nums) {
        Arrays.sort(nums);
        int count = 0;

        for (int k = nums.length - 1; k >= 2; k--) {
            int left = 0;
            int right = k - 1;

            while (left < right) {
                if (nums[left] + nums[right] > nums[k]) {
                    count += right - left;
                    right--;
                } else {
                    left++;
                }
            }
        }
        return count;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Fixing the largest side `c` lets opposite-end pointers count up to `n` valid pairs in a single comparison, dropping time from `O(n³)` to `O(n²)` with `O(1)` extra working space.",
        alternatives: [
          "**Brute force 3 loops (`O(n³)`):** At `n = 1000`, `~166 million` checks — slow or TLE in Java.",
          "**Fixing the smallest side `a`:** Makes two-pointer shrinking non-monotonic (you'd have to scan for the threshold instead of converging cleanly from `0` and `k - 1`)."
        ]
      },
      dryRun: {
        setup: "Trace on `nums = [2, 2, 3, 4]` (already sorted).",
        columns: ["k (c)", "left (a)", "right (b)", "a + b > c?", "count"],
        rows: [
          ["3 (4)", "0 (2)", "2 (3)", "`5 > 4` Yes! `+= 2 - 0 = 2`, `right = 1`", "2"],
          ["3 (4)", "0 (2)", "1 (2)", "`4 > 4` No → `left = 1` (stop)", "2"],
          ["2 (3)", "0 (2)", "1 (2)", "`4 > 3` Yes! `+= 1 - 0 = 1`, `right = 0` (stop)", "3"]
        ],
        result: "Returns `3` valid triangles."
      },
      edgeCases: [
        "Zeros in input (`[0, 1, 1, 1]`) → `0 + 1 > 1` is `false`, so zeros are naturally excluded without a special `if`!",
        "Fewer than 3 elements (`[4, 2]`) → outer loop `k >= 2` doesn't run, returns `0`.",
        "Degenerate triangle (`a + b == c`, e.g. `[1, 2, 3]`) → strict `>` returns `0`."
      ],
      commonMistake:
        "Fixing the **smallest** side `i` instead of the **largest** side `k`, or writing `>=` instead of strict `>` (which wrongly counts flat degenerate lines like `(1, 2, 3)` as triangles)."
    },

    /* ========================= QUESTION 69 ========================= */
    {
      number: 69,
      title: "Trapping Rain Water",
      difficulty: "Hard",
      statement:
        "Given `n` non-negative integers representing an elevation map where the width of each bar is `1`, compute how much water it can trap after raining.",
      example:
        "Input:  height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]\nOutput: 6",
      constraints: [
        "`n == height.length`",
        "`1 <= n <= 2 * 10^4`",
        "`0 <= height[i] <= 10^5`"
      ],
      howToThink: [
        "**Start with the per-bar formula:** Water above index `i` equals `Math.min(maxLeft[i], maxRight[i]) - height[i]` (floored at `0`).",
        "**Easy `O(n)` upgrade:** Precompute `prefixMax[]` and `suffixMax[]` arrays in two passes (`O(n)` time, `O(n)` space).",
        "**Drop space to `O(1)` with opposite-end two pointers!** Maintain `left = 0`, `right = n - 1`, `leftMax = 0`, `rightMax = 0`. Suppose `height[left] < height[right]`: then we **already know** there is a wall on the right at least as tall as `height[right] > height[left]`! So the water level at `left` is **bottlenecked only by `leftMax`** — we don't need to know the exact future `rightMax` at all! Wait: update `leftMax = Math.max(leftMax, height[left])`, add `leftMax - height[left]`, and move `left++`. By exact symmetry, handle `right--` when `height[left] >= height[right]`."
      ],
      bruteForce: {
        approach:
          "For every bar `i`, scan left to find `leftMax` and scan right to find `rightMax`. Add `Math.min(leftMax, rightMax) - height[i]` to the total water.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public int trap(int[] height) {
        int n = height.length;
        int water = 0;

        for (int i = 0; i < n; i++) {
            int leftMax = 0;
            for (int l = 0; l <= i; l++) {
                leftMax = Math.max(leftMax, height[l]);
            }
            int rightMax = 0;
            for (int r = i; r < n; r++) {
                rightMax = Math.max(rightMax, height[r]);
            }
            water += Math.min(leftMax, rightMax) - height[i];
        }
        return water;
    }
}`
      },
      optimal: {
        approach:
          "Use opposite-end two pointers `left = 0`, `right = height.length - 1` with running peaks `leftMax = 0` and `rightMax = 0`. While `left < right`, process the side with the **smaller** current bar (`height[left] < height[right]`): update its running max and add `runningMax - height[ptr]` to `water`, then step that pointer inward.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int trap(int[] height) {
        int left = 0;
        int right = height.length - 1;
        int leftMax = 0;
        int rightMax = 0;
        int water = 0;

        while (left < right) {
            if (height[left] < height[right]) {
                if (height[left] >= leftMax) {
                    leftMax = height[left];
                } else {
                    water += leftMax - height[left];
                }
                left++;
            } else {
                if (height[right] >= rightMax) {
                    rightMax = height[right];
                } else {
                    water += rightMax - height[right];
                }
                right--;
            }
        }
        return water;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Advancing the shorter side guarantees the opposite side already holds a wall tall enough to trap up to that side's running max — removing both the inner scans (`O(n²) → O(n)`) and the prefix/suffix arrays (`O(n) → O(1)` space).",
        alternatives: [
          "**Prefix max + Suffix max arrays:** `O(n)` time, `O(n)` space — super intuitive intermediate step to explain in an interview before upgrading to `O(1)` space two pointers."
        ]
      },
      dryRun: {
        setup: "Trace on `height = [3, 0, 2, 0, 4]`.",
        columns: ["left(h), right(h)", "Side processed", "leftMax, rightMax", "water added", "total"],
        rows: [
          ["`0(3), 4(4)`", "`left` (3 < 4)", "`3, 0`", "0 (new `leftMax`)", "0"],
          ["`1(0), 4(4)`", "`left` (0 < 4)", "`3, 0`", "`3 - 0 = 3`", "3"],
          ["`2(2), 4(4)`", "`left` (2 < 4)", "`3, 0`", "`3 - 2 = 1`", "4"],
          ["`3(0), 4(4)`", "`left` (0 < 4)", "`3, 0`", "`3 - 0 = 3`", "7"],
          ["`4(4), 4(4)`", "stop", "`3, 0`", "—", "7"]
        ],
        result: "Returns `7` units of trapped water."
      },
      edgeCases: [
        "Fewer than 3 bars (`[2, 5]`) → cannot trap water; `leftMax`/`rightMax` updates absorb both bars, returns `0`.",
        "Strictly increasing or decreasing (`[1, 2, 3, 4]`) → returns `0`.",
        "Flat array (`[2, 2, 2]`) → returns `0`."
      ],
      commonMistake:
        "Comparing `leftMax < rightMax` instead of `height[left] < height[right]` without keeping invariants straight, OR updating `leftMax` *after* trying to add water with a possibly negative `leftMax - height[left]`."
    },

    /* ========================= QUESTION 70 ========================= */
    {
      number: 70,
      title: "Minimum Window Subsequence",
      difficulty: "Hard",
      statement:
        "Given strings `s1` and `s2`, return the **minimum contiguous substring** part of `s1`, so that `s2` is a **subsequence** of that substring. If there is no such window in `s1` that covers all characters in `s2`, return the empty string `\"\"`. If there are multiple minimum-length windows, return the one with the **left-most starting index**.",
      example:
        'Input:  s1 = "abcdebdde", s2 = "bde"\nOutput: "bcde"\n\nExplanation: Both "bcde" and "bdde" contain "bde" as a subsequence with length 4; return the left-most one, "bcde".',
      constraints: [
        "`1 <= s1.length <= 2 * 10^4`",
        "`1 <= s2.length <= 100`",
        "`s1` and `s2` consist of lowercase English letters."
      ],
      howToThink: [
        "**Unlike substring-anagram problems, ORDER matters!** So frequency maps cannot solve this.",
        "**Phase 1 — Forward scan (find the earliest valid END):** Walk `i` forward through `s1` and `j` through `s2` just like *Is Subsequence* (Q45). The moment `j == s2.length()`, `end = i` is the end of a valid window containing `s2`.",
        "**Phase 2 — Backward shrink (find the tightest START for that `end`):** That window might have wasted prefix characters (e.g. an extra `'b'` long before the `'d'` and `'e'`). So reset `j = s2.length() - 1` and walk `start` **backward** from `end`, matching `s2` in reverse until `j < 0`. Now `start` is guaranteed to be the **rightmost** (tightest!) start index ending at `end`!",
        "**Record best and resume:** Compare `end - start + 1` against `bestLen` (strictly `<` keeps the left-most tie). Then set **`i = start + 1`** and `j = 0` so you never miss an even shorter window that starts slightly after `start`!"
      ],
      bruteForce: {
        approach:
          "Try every starting index `start` in `s1`. Walk `i` forward matching characters of `s2`; the first time all of `s2` is matched at `i`, record `[start, i]` if shorter than the current best.",
        time: "O(|s1|²)",
        space: "O(1)",
        code: `class Solution {
    public String minWindow(String s1, String s2) {
        int n = s1.length();
        int m = s2.length();
        int bestStart = -1;
        int bestLen = n + 1;

        for (int start = 0; start < n; start++) {
            if (s1.charAt(start) != s2.charAt(0)) continue;
            int i = start;
            int j = 0;
            while (i < n && j < m) {
                if (s1.charAt(i) == s2.charAt(j)) {
                    j++;
                }
                if (j == m) {
                    int len = i - start + 1;
                    if (len < bestLen) {
                        bestLen = len;
                        bestStart = start;
                    }
                    break;
                }
                i++;
            }
        }
        return bestStart == -1 ? "" : s1.substring(bestStart, bestStart + bestLen);
    }
}`
      },
      optimal: {
        approach:
          "Two-pointer **forward scan + backward shrink**: walk `i` forward matching `s2` with `j`. When `j == m`, mark `end = i`, then shrink `start` backward from `end` matching `s2` from `m - 1` down to `0` (`j < 0`). Update `(bestStart, bestLen)` if `end - start + 1 < bestLen`. Reset `i = start + 1` and `j = 0` to search for the next candidate window.",
        time: "O(|s1| · |s2|) worst case (much faster in practice, zero DP table)",
        space: "O(1)",
        code: `class Solution {
    public String minWindow(String s1, String s2) {
        int n = s1.length();
        int m = s2.length();
        int bestStart = -1;
        int bestLen = n + 1;

        int i = 0;
        int j = 0;

        while (i < n) {
            // Phase 1: Forward scan until all of s2 is matched
            if (s1.charAt(i) == s2.charAt(j)) {
                j++;
                if (j == m) {
                    // Phase 2: Backward shrink to find tightest start ending at i
                    int end = i;
                    int start = i;
                    j = m - 1;
                    while (j >= 0) {
                        if (s1.charAt(start) == s2.charAt(j)) {
                            j--;
                        }
                        start--;
                    }
                    start++; // step back onto the matching s2[0] index

                    int len = end - start + 1;
                    if (len < bestLen) {
                        bestLen = len;
                        bestStart = start;
                    }

                    // Resume right after start to check overlapping shorter windows
                    i = start;
                    j = 0;
                }
            }
            i++; // advances to start + 1 after a match, or next char otherwise
        }
        return bestStart == -1 ? "" : s1.substring(bestStart, bestStart + bestLen);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Forward scan jumps directly to the earliest valid endpoint `end`, and backward shrink snaps `start` to the tightest match for that `end` — keeping extra space strictly `O(1)` and avoiding trying every starting position blindly.",
        alternatives: [
          "**Brute force from every `s2[0]` (`O(n²)`):** Repeats failed scans on long stretches with no match.",
          "**Dynamic Programming (`O(|s1| · |s2|)` time, `O(|s1| · |s2|)` space):** Guarantees the same worst-case time bound with no backtracking, at the cost of a full 2D table (covered later in the DP chapter). In interviews, two-pointer forward+backward is praised for its clarity and `O(1)` space."
        ]
      },
      dryRun: {
        setup: 'Trace on `s1 = "abcdebdde"`, `s2 = "bde"`.',
        columns: ["Pass", "Forward end", "Backward shrink → start", "Window (len)", "best"],
        rows: [
          ["1", "`i = 4` (`'e'`)", "`4('e'), 3('d'), 1('b')` → `start = 1`", "`\"bcde\"` (4)", "`\"bcde\"` (4)"],
          ["2", "Resume `i = 2` → `i = 8` (`'e'`)", "`8('e'), 7('d'), 5('b')` → `start = 5`", "`\"bdde\"` (4)", "`\"bcde\"` (tie kept!)"],
          ["3", "Resume `i = 6` → reaches end", "No full match", "—", "`\"bcde\"`"]
        ],
        result: 'Returns `"bcde"` (left-most length-4 window).'
      },
      edgeCases: [
        '`s2` is not a subsequence of `s1` → `bestStart` stays `-1`, returns `""`.',
        'Single-character `s2` (e.g. `s1 = "abc", s2 = "b"`) → forward hits `i = 1`, backward stops at `start = 1`, returns `"b"`.',
        'Overlapping windows (e.g. `s1 = "cnhczmccqouqadqtmjjzl"`, `s2 = "mm"` or `s1 = "abcbde"`, `s2 = "bde"`) → resuming at `i = start + 1` (via `i = start; ... i++;`) guarantees we never skip a tighter overlapping window!'
      ],
      commonMistake:
        "Resuming at `i = end + 1` instead of `i = start + 1` after finding a window — that misses shorter overlapping windows whose start lies inside `[start + 1 .. end]`. Also watch the off-by-one `start++` after the backward `while (j >= 0)` loop!"
    }
  ]
};
