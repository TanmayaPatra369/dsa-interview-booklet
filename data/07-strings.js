/* ==========================================================================
   Chapter 7: Strings (Questions 169–188)
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[7] = {
  intro: {
    whatItIs: [
      "In Java, a `String` is **immutable** — once created, its characters can never be changed. Doing `res = res + ch` inside a loop quietly copies the entire string every single time, turning an `O(n)` loop into `O(n²)`. Whenever you build or edit a string step by step, reach for **`StringBuilder`** (mutable buffer with amortized `O(1)` append) or a **`char[]`** array.",
      "Most string interview problems fall into five practical toolkits: **ASCII arithmetic** (`ch - '0'` turns digit chars into `0..9`, `ch - 'a'` maps lowercase letters to `0..25`, `ch + 32` shifts `'A'..'Z'` to `'a'..'z'`), **digit/number parsing** (right-to-left addition with carry, overflow-safe `atoi`, Roman/English conversions), **two-pointer / reverse scans** (trimming, comparing, reversing words), **expand-around-center** for palindromes (`O(n²)` time, `O(1)` space), and **substring matching with KMP** (precomputing the LPS array so a mismatch skips work instead of restarting from scratch)."
    ],
    clues: [
      "You are building a string character by character in a loop — use `StringBuilder`, never repeated `+` concatenation.",
      "Characters are digits (`'0'`–`'9'`) or letters (`'a'`–`'z'`, `'A'`–`'Z'`) — use ASCII offsets (`c - '0'`, `c - 'a'`) and range checks instead of heavy `HashMap`s or regexes.",
      "The problem involves huge numbers given as strings (binary, decimal, multiplication) — process digits from right to left while tracking `carry`.",
      "You need to parse text into a number (like `atoi`) — handle whitespace, optional sign, non-digit stopping, and check **overflow before multiplying by 10**.",
      "The problem asks for the longest **palindromic substring** — expand two pointers outward from every single-char and two-char center.",
      "You need to find one string inside another fast without `O(n * m)` backtracking — use **KMP** with its Longest Prefix-Suffix (`lps`) table."
    ],
    templateSummary:
      "Keep these three reusable Java patterns in muscle memory: `StringBuilder` + right-to-left carry addition, expand-around-center for palindromes, and KMP's `lps` table for linear-time substring search.",
    javaTemplate: `class StringsTemplate {
    // Pattern A: Build strings / add digits right-to-left with StringBuilder
    public String addDigits(String a, String b) {
        StringBuilder sb = new StringBuilder();
        int i = a.length() - 1, j = b.length() - 1, carry = 0;
        while (i >= 0 || j >= 0 || carry > 0) {
            int sum = carry;
            if (i >= 0) sum += a.charAt(i--) - '0';
            if (j >= 0) sum += b.charAt(j--) - '0';
            sb.append(sum % 10);
            carry = sum / 10;
        }
        return sb.reverse().toString();
    }

    // Pattern B: Expand around center (returns length of palindrome)
    public int expand(String s, int left, int right) {
        while (left >= 0 && right < s.length()
                && s.charAt(left) == s.charAt(right)) {
            left--;
            right++;
        }
        return right - left - 1; // left and right stepped one past the match
    }

    // Pattern C: KMP Longest Prefix-Suffix (LPS) table
    public int[] buildLps(String pattern) {
        int m = pattern.length();
        int[] lps = new int[m];
        int len = 0, i = 1;
        while (i < m) {
            if (pattern.charAt(i) == pattern.charAt(len)) {
                lps[i++] = ++len;
            } else if (len > 0) {
                len = lps[len - 1]; // fall back to shorter matching prefix
            } else {
                lps[i++] = 0;
            }
        }
        return lps;
    }
}`,
    templateNotes: [
      "Always call `sb.reverse().toString()` once at the end instead of `sb.insert(0, ch)` inside the loop (`insert(0, ...)` shifts the whole buffer and costs `O(n²)`).",
      "For `expand(s, i, i)` (odd length) and `expand(s, i, i + 1)` (even length), the formula `right - left - 1` works cleanly because the loop exits one step past both ends.",
      "In interviews, confirm whether you may use built-in helpers (`trim()`, `split()`, `indexOf()`, `toLowerCase()`) or if the interviewer wants a manual character-by-character implementation."
    ]
  },

  questions: [
    /* ========================= QUESTION 169 ========================= */
    {
      number: 169,
      title: "Length of Last Word",
      difficulty: "Easy",
      statement:
        "Given a string `s` consisting of words and spaces, return the length of the **last** word in the string. A word is a maximal substring consisting of non-space characters only.",
      example:
        "Input:  s = \"   fly me   to   the moon  \"\nOutput: 4\n\nExplanation: The last word is \"moon\", which has length 4.",
      constraints: [
        "`1 <= s.length <= 10^4`",
        "`s` consists of only English letters and spaces `' '`.",
        "There will be at least one word in `s`."
      ],
      howToThink: [
        "**Notice what you actually need:** Only the length of the final word — you do not need to split the entire sentence or inspect earlier words.",
        "**Spot the trap:** Trailing spaces at the end of `s` mean you cannot just count backwards until the first space right away.",
        "**Walk backwards in two tiny phases:** Starting at `i = s.length() - 1`, first skip any trailing spaces, then count non-space characters until you hit a space or pass index `0`.",
        "**Why scanning backward wins:** It finishes in `O(1)` extra space and often stops very early without touching the start of the string."
      ],
      bruteForce: {
        approach:
          "Call `s.trim()` to strip leading and trailing spaces, split on spaces with `split(\" \")`, and return the length of the last element in the resulting array. This is readable but allocates a trimmed copy, a regex split, and an array of every word.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public int lengthOfLastWord(String s) {
        String[] words = s.trim().split(" ");
        return words[words.length - 1].length();
    }
}`
      },
      optimal: {
        approach:
          "Start a pointer `i` at the end of `s`. First move `i` left while `s.charAt(i) == ' '` to skip trailing spaces. Then increment `length` while `i >= 0 && s.charAt(i) != ' '`. Return `length`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int lengthOfLastWord(String s) {
        int i = s.length() - 1;
        while (i >= 0 && s.charAt(i) == ' ') {
            i--;
        }
        int length = 0;
        while (i >= 0 && s.charAt(i) != ' ') {
            length++;
            i--;
        }
        return length;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Scanning backward removes the extra string copies, regex overhead, and array allocation created by `trim().split(\" \")`.",
        alternatives: [
          "**Forward scan resetting counter:** Works in `O(n)` time and `O(1)` space too, but you must remember the previous non-zero length whenever trailing spaces appear — slightly more error-prone than reading backward.",
          "**`lastIndexOf(' ')` after `trim()`:** Clean, though `trim()` may allocate a new `String` in Java when spaces are removed."
        ],
        honestNote:
          "If an interviewer says \"don't use `split` or `trim`\", the two-while-loop backward scan is the exact textbook answer they want to see."
      },
      dryRun: {
        setup: "Trace on `s = \"  hi bob  \"` (length 10, indices 0..9).",
        columns: ["Phase", "i", "s.charAt(i)", "Action / length"],
        rows: [
          ["Skip spaces", "9", "' '", "Space → `i = 8`."],
          ["Skip spaces", "8", "' '", "Space → `i = 7`."],
          ["Skip spaces", "7", "'b'", "Not space → exit first loop."],
          ["Count word", "7→4", "'b','o','b'", "Count 3 chars (`length = 3`), stop at `i = 4` (`' '`)."]
        ],
        result: "Returns `3` (length of `\"bob\"`)."
      },
      edgeCases: [
        "Single word with no spaces `\"hello\"` → first loop skips 0 chars, second loop hits `i = -1` and returns `5`.",
        "Single character surrounded by spaces `\"  a  \"` → skips trailing spaces, counts `'a'`, stops at space, returns `1`.",
        "All spaces `\"   \"` (if ever asked outside constraints) → `i >= 0` guard prevents `StringIndexOutOfBoundsException` and returns `0`."
      ],
      commonMistake:
        "Forgetting `i >= 0` in the second `while` loop — when the entire string is a single word with no leading space (like `\"hello\"`), `i` drops to `-1` and `s.charAt(-1)` crashes."
    },

    /* ========================= QUESTION 170 ========================= */
    {
      number: 170,
      title: "Longest Common Prefix",
      difficulty: "Easy",
      statement:
        "Write a function to find the longest common prefix string amongst an array of strings `strs`. If there is no common prefix, return an empty string `\"\"`.",
      example:
        "Input:  strs = [\"flower\", \"flow\", \"flight\"]\nOutput: \"fl\"\n\nExplanation: Only the first two characters 'f' and 'l' match across all three strings.",
      constraints: [
        "`1 <= strs.length <= 200`",
        "`0 <= strs[i].length <= 200`",
        "`strs[i]` consists of only lowercase English letters."
      ],
      howToThink: [
        "**Think column by column (vertical scanning):** Compare index `0` of every string, then index `1` of every string, and so on.",
        "**Use `strs[0]` as your reference ruler:** Any common prefix cannot be longer than `strs[0]`, and must match `strs[0].charAt(i)` at every position `i`.",
        "**Stop at the first mismatch or end of any string:** As soon as `i == strs[j].length()` or `strs[j].charAt(i) != c`, return `strs[0].substring(0, i)` immediately.",
        "**Bonus advantage:** If the last string is tiny or differs at index `0`, vertical scanning returns right away without inspecting long matching prefixes on earlier strings."
      ],
      bruteForce: {
        approach:
          "Start with `prefix = strs[0]` and shrink it against each remaining string one by one (horizontal scanning). While `strs[j]` does not start with `prefix`, chop off the last character of `prefix` using `substring`.",
        time: "O(S)",
        space: "O(1) extra (O(L) per substring slice)",
        code: `class Solution {
    public String longestCommonPrefix(String[] strs) {
        if (strs == null || strs.length == 0) return "";
        String prefix = strs[0];
        for (int j = 1; j < strs.length; j++) {
            while (!strs[j].startsWith(prefix)) {
                prefix = prefix.substring(0, prefix.length() - 1);
                if (prefix.isEmpty()) return "";
            }
        }
        return prefix;
    }
}`
      },
      optimal: {
        approach:
          "Scan vertically across character index `i` of `strs[0]`. For each `i`, grab `char c = strs[0].charAt(i)` and check every other string `strs[j]`. The instant any string ends (`i == strs[j].length()`) or disagrees (`strs[j].charAt(i) != c`), return `strs[0].substring(0, i)`. If the outer loop completes, `strs[0]` itself is the common prefix.",
        time: "O(S) where S = sum of all characters",
        space: "O(1)",
        code: `class Solution {
    public String longestCommonPrefix(String[] strs) {
        if (strs == null || strs.length == 0) return "";
        String first = strs[0];
        for (int i = 0; i < first.length(); i++) {
            char c = first.charAt(i);
            for (int j = 1; j < strs.length; j++) {
                if (i == strs[j].length() || strs[j].charAt(i) != c) {
                    return first.substring(0, i);
                }
            }
        }
        return first;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Vertical scanning avoids creating shortened temporary `String` objects inside a shrinking loop and exits immediately on the very first differing column.",
        alternatives: [
          "**Sort and compare first & last:** Sorting puts the two most different strings at index `0` and `n - 1`, so comparing them works too, but costs `O(n log n * L)` time instead of `O(S)`.",
          "**Horizontal scanning:** Same worst-case `O(S)`, very intuitive, and also fine to explain — just slower if a short string sits at the very end of the array."
        ],
        honestNote:
          "Vertical scanning is clean, zero-allocation until the single final `substring`, and easy to verify on a whiteboard. Mention that `S` is the total number of characters across all strings."
      },
      dryRun: {
        setup: "Trace on `strs = [\"flower\", \"flow\", \"flight\"]`, `first = \"flower\"`.",
        columns: ["i", "c = first[i]", "Check strs[1] (\"flow\")", "Check strs[2] (\"flight\")"],
        rows: [
          ["0", "'f'", "'f' == 'f' (ok)", "'f' == 'f' (ok)"],
          ["1", "'l'", "'l' == 'l' (ok)", "'l' == 'l' (ok)"],
          ["2", "'o'", "'o' == 'o' (ok)", "'i' != 'o' → return `first.substring(0, 2)`"]
        ],
        result: "Returns `\"fl\"`."
      },
      edgeCases: [
        "Array contains an empty string `[\"abc\", \"\"]` → at `i = 0`, `i == strs[1].length()` triggers and returns `\"\"`.",
        "Single string `[\"alone\"]` → inner loop never runs, returns `\"alone\"`.",
        "Identical strings `[\"ab\", \"ab\"]` → outer loop finishes and returns `\"ab\"`."
      ],
      commonMistake:
        "Calling `strs[j].charAt(i)` before checking `i == strs[j].length()` — when a later string is shorter than `strs[0]`, you throw `StringIndexOutOfBoundsException`."
    },

    /* ========================= QUESTION 171 ========================= */
    {
      number: 171,
      title: "Roman to Integer",
      difficulty: "Easy",
      statement:
        "Roman numerals use seven symbols: `I` (1), `V` (5), `X` (10), `L` (50), `C` (100), `D` (500), and `M` (1000). Normally values are written largest to smallest left to right and added. However, when a **smaller value appears directly before a larger value** (like `IV = 4`, `IX = 9`, `XL = 40`, `XC = 90`, `CD = 400`, `CM = 900`), you subtract the smaller value instead. Given a valid Roman numeral string `s`, convert it to an integer.",
      example:
        "Input:  s = \"MCMXCIV\"\nOutput: 1994\n\nExplanation: M (1000) + CM (900) + XC (90) + IV (4) = 1994.",
      constraints: [
        "`1 <= s.length <= 15`",
        "`s` contains only the characters `'I', 'V', 'X', 'L', 'C', 'D', 'M'`.",
        "`s` is guaranteed to be a valid Roman numeral in the range `[1, 3999]`."
      ],
      howToThink: [
        "**Look for the one simple rule:** Instead of memorizing 6 special two-letter pairs (`IV`, `IX`, `XL`, `XC`, `CD`, `CM`), notice what all 6 share: `value(s[i]) < value(s[i + 1])`.",
        "**Turn pairs into single-character decisions:** If the current symbol is smaller than the next symbol, **subtract** its value; otherwise, **add** its value.",
        "**Verify on `\"IV\"`:** `'I'` (1) < `'V'` (5) → `-1`. Then `'V'` (5) is at the end → `+5`. Total = `4`!",
        "**Replace `HashMap` with a `switch`:** With only 7 fixed symbols, a tiny helper method `val(char c)` runs faster with zero boxing or map allocation."
      ],
      bruteForce: {
        approach:
          "Use a `HashMap<Character, Integer>` and explicitly check all 6 subtractive pairs (`IV`, `IX`, `XL`, `XC`, `CD`, `CM`) by peeking ahead two characters and jumping `i += 2` when matched.",
        time: "O(n)",
        space: "O(1) (fixed 7-entry map)",
        code: `import java.util.Map;

class Solution {
    public int romanToInt(String s) {
        Map<Character, Integer> map = Map.of(
            'I', 1, 'V', 5, 'X', 10, 'L', 50,
            'C', 100, 'D', 500, 'M', 1000
        );
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            int curr = map.get(s.charAt(i));
            if (i + 1 < s.length() && curr < map.get(s.charAt(i + 1))) {
                total += map.get(s.charAt(i + 1)) - curr;
                i++;
            } else {
                total += curr;
            }
        }
        return total;
    }
}`
      },
      optimal: {
        approach:
          "Write a zero-allocation `value(char c)` `switch` helper. Walk through `s` once from left to right. Compare `curr = value(s.charAt(i))` with `next = value(s.charAt(i + 1))` (if `i + 1 < s.length()`). If `curr < next`, subtract `curr` from `total`; otherwise add `curr`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int romanToInt(String s) {
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            int curr = value(s.charAt(i));
            if (i + 1 < s.length() && curr < value(s.charAt(i + 1))) {
                total -= curr;
            } else {
                total += curr;
            }
        }
        return total;
    }

    private int value(char c) {
        switch (c) {
            case 'I': return 1;
            case 'V': return 5;
            case 'X': return 10;
            case 'L': return 50;
            case 'C': return 100;
            case 'D': return 500;
            case 'M': return 1000;
            default:  return 0;
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Comparing `curr < next` eliminates hardcoding the 6 subtractive string pairs, and the `switch` helper removes `HashMap` hashing and `Character` autoboxing.",
        alternatives: [
          "**Right-to-left scan tracking `prev`:** Also clean — if `curr < prev`, subtract `curr`, else add `curr`, then set `prev = curr`. Same `O(n)` time and `O(1)` space.",
          "**`String.replace` pre-pass (e.g., replace `\"IV\"` with `\"IIII\"`):** Cute trick, but creates up to 6 new strings and is harder to justify in an interview."
        ],
        honestNote:
          "Remember this pattern assumes the input is a **valid** Roman numeral. Mention that if validation were required (e.g., rejecting `\"IIV\"` or `\"IC\"`), you would add rules checking allowed pairs and repeat counts."
      },
      dryRun: {
        setup: "Trace on `s = \"MCMXCIV\"` with `total = 0`.",
        columns: ["i", "char (curr)", "next", "Operation", "total"],
        rows: [
          ["0", "'M' (1000)", "'C' (100)", "1000 >= 100 → +1000", "1000"],
          ["1", "'C' (100)", "'M' (1000)", "100 < 1000 → -100", "900"],
          ["2", "'M' (1000)", "'X' (10)", "1000 >= 10 → +1000", "1900"],
          ["3", "'X' (10)", "'C' (100)", "10 < 100 → -10", "1890"],
          ["4", "'C' (100)", "'I' (1)", "100 >= 1 → +100", "1990"],
          ["5", "'I' (1)", "'V' (5)", "1 < 5 → -1", "1989"],
          ["6", "'V' (5)", "none", "last char → +5", "1994"]
        ],
        result: "Returns `1994`."
      },
      edgeCases: [
        "Single symbol `\"I\"` or `\"M\"` → `i + 1 < s.length()` is false, simply adds the symbol value.",
        "Pure subtractive pair `\"IV\"` → `-1 + 5 = 4`.",
        "Maximum valid value `\"MMMCMXCIX\"` → `3999`, fits easily in `int`."
      ],
      commonMistake:
        "Forgetting to check `i + 1 < s.length()` before peeking at `s.charAt(i + 1)`, causing an out-of-bounds crash on the final character."
    },

    /* ========================= QUESTION 172 ========================= */
    {
      number: 172,
      title: "Add Binary",
      difficulty: "Easy",
      statement:
        "Given two binary strings `a` and `b`, return their sum as a **binary string**.",
      example:
        "Input:  a = \"1010\", b = \"1011\"\nOutput: \"10101\"\n\nExplanation: In base 10, 10 + 11 = 21, which is 10101 in binary.",
      constraints: [
        "`1 <= a.length, b.length <= 10^4`",
        "`a` and `b` consist only of `'0'` or `'1'` characters.",
        "Each string does not contain leading zeros except for the zero itself."
      ],
      howToThink: [
        "**Why you CANNOT parse to `int` or `long`:** Strings can be up to `10^4` bits long! `long` overflows after just 63 bits.",
        "**Do grade-school addition from right to left:** Start pointers `i` and `j` at the last index of `a` and `b`, plus `carry = 0`.",
        "**Think in base 2:** At each column, `sum = carry + bitA + bitB` (which is always `0, 1, 2,` or `3`). The output bit is `sum % 2` (or `sum & 1`), and the next carry is `sum / 2` (or `sum >> 1`).",
        "**Keep looping while `carry > 0`:** That automatically handles the final extra leading `'1'` (like `\"11\" + \"1\" = \"100\"`)."
      ],
      bruteForce: {
        approach:
          "Converting with `Integer.parseInt(a, 2)` fails for long strings, so a naive string-based approach still adds bit by bit — except it uses `res = bit + res` string concatenation inside the loop, copying the whole string every step for `O(n²)` time.",
        time: "O(max(n, m)²)",
        space: "O(max(n, m))",
        code: `class Solution {
    public String addBinary(String a, String b) {
        int i = a.length() - 1, j = b.length() - 1, carry = 0;
        String res = "";
        while (i >= 0 || j >= 0 || carry > 0) {
            int sum = carry;
            if (i >= 0) sum += a.charAt(i--) - '0';
            if (j >= 0) sum += b.charAt(j--) - '0';
            res = (sum % 2) + res; // O(n) copy every iteration!
            carry = sum / 2;
        }
        return res;
    }
}`
      },
      optimal: {
        approach:
          "Use a `StringBuilder` to collect bits from least significant to most significant while `i >= 0 || j >= 0 || carry > 0`. Append `sum % 2`, update `carry = sum / 2`, then reverse once at the end.",
        time: "O(max(n, m))",
        space: "O(max(n, m))",
        code: `class Solution {
    public String addBinary(String a, String b) {
        StringBuilder sb = new StringBuilder();
        int i = a.length() - 1;
        int j = b.length() - 1;
        int carry = 0;

        while (i >= 0 || j >= 0 || carry > 0) {
            int sum = carry;
            if (i >= 0) sum += a.charAt(i--) - '0';
            if (j >= 0) sum += b.charAt(j--) - '0';
            sb.append(sum % 2);
            carry = sum / 2;
        }

        return sb.reverse().toString();
    }
}`
      },
      whyThisPattern: {
        removes:
          "`StringBuilder.append` + a single `reverse()` removes the repeated `O(n)` string copies caused by prepending characters to an immutable `String` (or calling `sb.insert(0, ...)`).",
        alternatives: [
          "**`BigInteger`:** `new BigInteger(a, 2).add(new BigInteger(b, 2)).toString(2)` solves it in one line, but interviewers almost always disallow `BigInteger` because the point is implementing carry logic manually.",
          "**Bitwise addition without `+`:** Some follow-ups ask you to add without using `+` at all (using `XOR` for sum and `AND << 1` for carry), which is worth mentioning if prompted."
        ],
        honestNote:
          "Notice that `Add Binary` (base 2) and `Add Strings` (base 10) use the **exact same template** — only the divisor changes between `2` and `10`."
      },
      dryRun: {
        setup: "Trace on `a = \"1010\"`, `b = \"1011\"` (`i = 3, j = 3, carry = 0`).",
        columns: ["Step", "i, j", "sum = carry+a[i]+b[j]", "append (sum%2)", "new carry", "sb"],
        rows: [
          ["1", "3, 3", "0 + 0 + 1 = 1", "1", "0", "\"1\""],
          ["2", "2, 2", "0 + 1 + 1 = 2", "0", "1", "\"10\""],
          ["3", "1, 1", "1 + 0 + 0 = 1", "1", "0", "\"101\""],
          ["4", "0, 0", "0 + 1 + 1 = 2", "0", "1", "\"1010\""],
          ["5", "-1, -1", "1 (carry left)", "1", "0", "\"10101\""]
        ],
        result: "`sb.reverse().toString()` returns `\"10101\"`."
      },
      edgeCases: [
        "Both zero `\"0\" + \"0\"` → runs once, `sum = 0`, appends `'0'`, returns `\"0\"`.",
        "Different lengths `\"111\" + \"1\"` → `i >= 0` continues propagating carry after `j` finishes, returning `\"1000\"`.",
        "Very long strings (`10^4` bits) → never overflows any numeric type because only single digits (`0..3`) are added."
      ],
      commonMistake:
        "Using `sb.insert(0, sum % 2)` instead of `sb.append(sum % 2)` + `sb.reverse()`, or forgetting `|| carry > 0` in the `while` condition so the final carry bit gets dropped."
    },

    /* ========================= QUESTION 173 ========================= */
    {
      number: 173,
      title: "Add Strings",
      difficulty: "Easy",
      statement:
        "Given two non-negative integers `num1` and `num2` represented as strings, return the sum of `num1` and `num2` as a string. You must solve the problem **without using any built-in library for handling large integers** (like `BigInteger`) and **without converting the inputs directly to integers**.",
      example:
        "Input:  num1 = \"456\", num2 = \"77\"\nOutput: \"533\"",
      constraints: [
        "`1 <= num1.length, num2.length <= 10^4`",
        "`num1` and `num2` consist only of digits `'0'`–`'9'`.",
        "`num1` and `num2` do not have any leading zeros except for the zero itself."
      ],
      howToThink: [
        "**Convert one char at a time with ASCII math:** `ch - '0'` turns `'7'` (ASCII 55) minus `'0'` (ASCII 48) directly into integer `7`.",
        "**Walk both strings backward together:** Start at `i = num1.length() - 1` and `j = num2.length() - 1`. If a pointer already went below `0`, treat its digit as `0`.",
        "**Base-10 carry rule:** `sum = carry + d1 + d2` is between `0` and `19`. Write down `sum % 10`, carry `sum / 10`.",
        "**Don't forget the leftover carry:** Keep the loop condition `i >= 0 || j >= 0 || carry > 0` so `\"99\" + \"1\"` produces `\"100\"`."
      ],
      bruteForce: {
        approach:
          "Simulate addition from right to left using string prepending (`result = digit + result`) or `sb.insert(0, digit)` on every digit. Because strings are immutable (and `insert(0)` shifts characters right), adding `n`-digit numbers costs `O(n²)` time.",
        time: "O(max(n, m)²)",
        space: "O(max(n, m))",
        code: `class Solution {
    public String addStrings(String num1, String num2) {
        int i = num1.length() - 1, j = num2.length() - 1, carry = 0;
        String result = "";
        while (i >= 0 || j >= 0 || carry > 0) {
            int d1 = i >= 0 ? num1.charAt(i--) - '0' : 0;
            int d2 = j >= 0 ? num2.charAt(j--) - '0' : 0;
            int sum = d1 + d2 + carry;
            result = (sum % 10) + result; // O(n) copy each time!
            carry = sum / 10;
        }
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Collect digits in reverse order inside a `StringBuilder` using `sb.append(sum % 10)` and `carry = sum / 10`, then call `sb.reverse().toString()` once after the loop ends.",
        time: "O(max(n, m))",
        space: "O(max(n, m))",
        code: `class Solution {
    public String addStrings(String num1, String num2) {
        StringBuilder sb = new StringBuilder();
        int i = num1.length() - 1;
        int j = num2.length() - 1;
        int carry = 0;

        while (i >= 0 || j >= 0 || carry > 0) {
            int d1 = i >= 0 ? num1.charAt(i--) - '0' : 0;
            int d2 = j >= 0 ? num2.charAt(j--) - '0' : 0;
            int sum = d1 + d2 + carry;
            sb.append(sum % 10);
            carry = sum / 10;
        }

        return sb.reverse().toString();
    }
}`
      },
      whyThisPattern: {
        removes:
          "Appending to a `StringBuilder` and reversing once cuts string-building time from `O(n²)` down to `O(n)` while respecting the no-`BigInteger` constraint.",
        alternatives: [
          "**Fixed `char[]` buffer:** You can allocate `new char[Math.max(n, m) + 1]`, fill from the back, and skip index `0` if unused — slightly tighter memory, same `O(max(n, m))` complexity.",
          "**Zero-padding the shorter string:** Adds unnecessary extra memory and an extra loop; the ternary `i >= 0 ? ... : 0` handles mismatched lengths cleanly in place."
        ],
        honestNote:
          "Be ready for the interviewer follow-up: *\"What if the inputs contain decimals or negative signs?\"* For decimals, align lengths after the dot first; for negatives, delegate to subtraction."
      },
      dryRun: {
        setup: "Trace on `num1 = \"456\"`, `num2 = \"77\"` (`i = 2, j = 1, carry = 0`).",
        columns: ["Step", "d1", "d2", "carry in", "sum", "append", "carry out"],
        rows: [
          ["1", "6", "7", "0", "13", "3", "1"],
          ["2", "5", "7", "1", "13", "3", "1"],
          ["3", "4", "0", "1", "5", "5", "0"]
        ],
        result: "`sb` is `\"335\"`. `sb.reverse().toString()` returns `\"533\"`."
      },
      edgeCases: [
        "`\"0\" + \"0\"` → runs once and returns `\"0\"`.",
        "Cascade of carries `\"999\" + \"1\"` → `carry > 0` adds the final `'1'`, returning `\"1000\"`.",
        "Very unequal lengths `\"1\" + \"99999\"` → returns `\"100000\"` cleanly."
      ],
      commonMistake:
        "Forgetting `- '0'` when reading digits! Adding `'6' + '7'` adds their ASCII codes `54 + 55 = 109` instead of `6 + 7 = 13`."
    },

    /* ========================= QUESTION 174 ========================= */
    {
      number: 174,
      title: "Find the Index of the First Occurrence in a String",
      difficulty: "Easy",
      statement:
        "Given two strings `haystack` and `needle`, return the index of the **first occurrence** of `needle` in `haystack`, or `-1` if `needle` is not part of `haystack`.",
      example:
        "Input:  haystack = \"sadbutsad\", needle = \"sad\"\nOutput: 0\n\nExplanation: \"sad\" occurs at index 0 and index 6. The first occurrence is at index 0.",
      constraints: [
        "`1 <= haystack.length, needle.length <= 10^4`",
        "`haystack` and `needle` consist of only lowercase English characters."
      ],
      howToThink: [
        "**Start with the naive mental model:** Slide `needle` across every possible starting index `i` from `0` to `n - m` and check character by character. That is `O(n * m)`.",
        "**Spot the wasted work in naive search:** When `needle = \"aaaab\"` fails on the `'b'` inside `haystack = \"aaaaaaaaab\"`, naive resets `i` back to `i + 1` and re-compares the exact same `'a'`s all over again!",
        "**Reach KMP's key insight:** `needle` already tells us how much of its own **prefix matches a suffix** right before the mismatch. That table is called **LPS (Longest Proper Prefix which is also Suffix)**.",
        "**Never move `i` backward in `haystack`:** On a mismatch at `j > 0`, jump `j = lps[j - 1]` and keep `i` right where it is. Both building `lps` and scanning `haystack` run in linear time: **`O(n + m)`**."
      ],
      bruteForce: {
        approach:
          "Try every valid start index `i` from `0` to `n - m`. Compare `haystack.charAt(i + j)` with `needle.charAt(j)` for `j = 0..m - 1`. If all `m` characters match, return `i`. Otherwise move to `i + 1`.",
        time: "O(n * m)",
        space: "O(1)",
        code: `class Solution {
    public int strStr(String haystack, String needle) {
        int n = haystack.length(), m = needle.length();
        if (m == 0) return 0;
        for (int i = 0; i <= n - m; i++) {
            int j = 0;
            while (j < m && haystack.charAt(i + j) == needle.charAt(j)) {
                j++;
            }
            if (j == m) return i;
        }
        return -1;
    }
}`
      },
      optimal: {
        approach:
          "Build the **KMP LPS array** for `needle` in `O(m)` time: `lps[k]` stores the length of the longest proper prefix of `needle[0..k]` that is also its suffix. Then scan `haystack` with `i` and `needle` with `j`. When characters match, advance both; when `j == m`, return `i - m`. On a mismatch, if `j > 0`, fall back to `j = lps[j - 1]` instead of resetting `i`; only advance `i` when `j == 0`.",
        time: "O(n + m)",
        space: "O(m)",
        code: `class Solution {
    public int strStr(String haystack, String needle) {
        int n = haystack.length(), m = needle.length();
        if (m == 0) return 0;
        if (m > n) return -1;

        int[] lps = buildLps(needle);
        int i = 0; // pointer in haystack (never moves backward)
        int j = 0; // pointer in needle

        while (i < n) {
            if (haystack.charAt(i) == needle.charAt(j)) {
                i++;
                j++;
                if (j == m) {
                    return i - m;
                }
            } else if (j > 0) {
                j = lps[j - 1];
            } else {
                i++;
            }
        }
        return -1;
    }

    private int[] buildLps(String pattern) {
        int m = pattern.length();
        int[] lps = new int[m];
        int len = 0; // length of previous longest prefix-suffix
        int i = 1;

        while (i < m) {
            if (pattern.charAt(i) == pattern.charAt(len)) {
                len++;
                lps[i] = len;
                i++;
            } else if (len > 0) {
                len = lps[len - 1];
            } else {
                lps[i] = 0;
                i++;
            }
        }
        return lps;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The KMP LPS table removes all backtracking in `haystack` — every character mismatch reuses the already-matched prefix knowledge instead of throwing it away.",
        alternatives: [
          "**Naive sliding compare (`O(n * m)`):** Actually great to write first and easy to get bug-free in interviews — only slow on adversarial repeating inputs like `\"aaaaaa...b\"`.",
          "**`haystack.indexOf(needle)`:** One-liner in production Java, though interviewers almost always ask you *not* to call `indexOf`.",
          "**Rabin-Karp (rolling hash):** Expected `O(n + m)` time and `O(1)` space, but needs modulo collision checking and can degrade to `O(n * m)` on worst-case collisions — KMP guarantees `O(n + m)` worst case."
        ],
        honestNote:
          "In real interviews, start by explaining and coding the clean naive `O(n * m)` solution (takes 2 minutes), then mention — and code if asked — KMP with its `lps` table to show you know guaranteed `O(n + m)` substring matching."
      },
      dryRun: {
        setup: "Trace KMP on `haystack = \"abxabcabcaby\"`, `needle = \"abcaby\"`. First, `lps` for `\"abcaby\"` is `[0, 0, 0, 1, 2, 0]`.",
        columns: ["i", "j", "Compare", "Action"],
        rows: [
          ["0,1", "0,1", "a==a, b==b", "Advance both → `i = 2, j = 2`."],
          ["2", "2", "x != c", "`j > 0` → `j = lps[1] = 0` (`i` stays 2!)."],
          ["2", "0", "x != a", "`j == 0` → `i = 3`."],
          ["3..7", "0..4", "a,b,c,a,b match", "Advance both → `i = 8, j = 5`."],
          ["8", "5", "c != y", "`j > 0` → `j = lps[4] = 2` (`\"ab\"` still matches!)."],
          ["8..11", "2..5", "c,a,b,y match", "`j` hits `6 == m` → return `12 - 6 = 6`."]
        ],
        result: "Returns `6` (matching `haystack.substring(6, 12) = \"abcaby\"`)."
      },
      edgeCases: [
        "`needle` longer than `haystack` (e.g., `\"ab\"`, `\"abc\"`) → early return `-1`.",
        "Empty `needle` `\"\"` (if tested outside constraints) → returns `0`.",
        "Repeating prefix `haystack = \"aaaab\"`, `needle = \"aab\"` → `lps = [0, 1, 0]`, KMP falls back smoothly and returns `2`."
      ],
      commonMistake:
        "Resetting `len = 0` instead of `len = lps[len - 1]` inside `buildLps` (or `j = 0` instead of `j = lps[j - 1]` during the search) — that breaks overlapping patterns like `\"ababac\"` and loses the `O(n + m)` guarantee."
    },

    /* ========================= QUESTION 175 ========================= */
    {
      number: 175,
      title: "Rotate String",
      difficulty: "Easy",
      statement:
        "Given two strings `s` and `goal`, return `true` if and only if `s` can become `goal` after some number of **shifts** on `s`. A shift on `s` moves the leftmost character of `s` to the rightmost position (for example, `\"abcde\"` becomes `\"bcdea\"`).",
      example:
        "Input:  s = \"abcde\", goal = \"cdeab\"\nOutput: true\n\nExplanation: Shifting \"abcde\" left twice gives \"cdeab\".",
      constraints: [
        "`1 <= s.length, goal.length <= 100`",
        "`s` and `goal` consist of lowercase English letters."
      ],
      howToThink: [
        "**First check the obvious guard:** Shifting never changes string length. If `s.length() != goal.length()`, return `false` immediately.",
        "**Spot the magic observation:** Concatenate `s` with itself to form `s + s` (`\"abcdeabcde\"`). Every possible rotation of `s` appears inside `s + s` as a contiguous substring of length `n`!",
        "**Verify the other direction too:** Because we already checked `s.length() == goal.length()`, any length-`n` substring of `s + s` starting at index `k` (`0 <= k < n`) is literally `s` shifted left by `k`.",
        "**Combine with Chapter 7:** You can check `contains` with `(s + s).contains(goal)` in Java — or plug in KMP from Question 174 for guaranteed `O(n)` worst-case time!"
      ],
      bruteForce: {
        approach:
          "Try every possible shift offset `k` from `0` to `n - 1`. For each shift, compare `s.charAt((k + i) % n)` with `goal.charAt(i)` for every `i`. If all `n` match, return `true`.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public boolean rotateString(String s, String goal) {
        if (s.length() != goal.length()) return false;
        int n = s.length();
        for (int k = 0; k < n; k++) {
            boolean match = true;
            for (int i = 0; i < n; i++) {
                if (s.charAt((k + i) % n) != goal.charAt(i)) {
                    match = false;
                    break;
                }
            }
            if (match) return true;
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Verify `s.length() == goal.length()`, then check whether `goal` is a substring of `s + s`. Using KMP on `(s + s)` guarantees strict `O(n)` worst-case time (whereas built-in `contains` in Java is simple and great if allowed).",
        time: "O(n) with KMP (O(n) typical with `contains`)",
        space: "O(n)",
        code: `class Solution {
    public boolean rotateString(String s, String goal) {
        if (s.length() != goal.length()) return false;
        String doubled = s + s;
        return doubled.contains(goal);
        // For guaranteed O(n) worst case without built-ins,
        // run KMP strStr(doubled, goal) != -1 (see Question 174).
    }
}`
      },
      whyThisPattern: {
        removes:
          "The `s + s` trick reduces the rotation problem directly into a standard **substring search**, turning `n` separate shift checks into a single pass.",
        alternatives: [
          "**Modulo index comparison (`O(n²)`, `O(1)` space):** No extra string allocation! If memory is tightly constrained or `n` is tiny, it is a great zero-space alternative.",
          "**KMP on `s + s`:** Best of both worlds for time (`O(n)` guaranteed worst case), using `O(n)` extra space."
        ],
        honestNote:
          "In an interview, drop the `(s + s).contains(goal)` insight, **immediately explain why the length check is mandatory** (otherwise `\"ab\"` is inside `\"abcabc\"`), and mention that replacing `.contains` with KMP guarantees `O(n)` worst-case time."
      },
      dryRun: {
        setup: "Trace on `s = \"abcde\"`, `goal = \"cdeab\"`.",
        columns: ["Step", "Expression", "Value"],
        rows: [
          ["1", "`s.length() != goal.length()`", "`5 != 5` → `false` (continue)"],
          ["2", "`doubled = s + s`", "`\"abcdeabcde\"`"],
          ["3", "`doubled.contains(\"cdeab\")`", "Found starting at index `2` → `true`"]
        ],
        result: "Returns `true`."
      },
      edgeCases: [
        "Different lengths `s = \"a\"`, `goal = \"aa\"` → caught by length guard, returns `false`.",
        "Zero shifts needed `s = \"abc\"`, `goal = \"abc\"` → found at index `0`, returns `true`.",
        "Same letters, wrong cyclic order `s = \"abcde\"`, `goal = \"abced\"` → not in `\"abcdeabcde\"`, returns `false`."
      ],
      commonMistake:
        "Forgetting `if (s.length() != goal.length()) return false;` — without it, `s = \"abc\"` and `goal = \"ab\"` wrongly returns `true` because `\"ab\"` is a substring of `\"abcabc\"`."
    },

    /* ========================= QUESTION 176 ========================= */
    {
      number: 176,
      title: "Check If Two String Arrays are Equivalent",
      difficulty: "Easy",
      statement:
        "Given two string arrays `word1` and `word2`, return `true` if the two arrays **represent the same string** when all elements are concatenated in order, and `false` otherwise.",
      example:
        "Input:  word1 = [\"ab\", \"c\"], word2 = [\"a\", \"bc\"]\nOutput: true\n\nExplanation: word1 forms \"ab\" + \"c\" = \"abc\", and word2 forms \"a\" + \"bc\" = \"abc\".",
      constraints: [
        "`1 <= word1.length, word2.length <= 10^3`",
        "`1 <= word1[i].length, word2[i].length <= 10^3`",
        "`word1[i]` and `word2[i]` consist of lowercase letters."
      ],
      howToThink: [
        "**Easy first solution:** Join both arrays with `StringBuilder` (or `String.join(\"\", word1)`) and compare with `.equals()`. That works in `O(N)` time and `O(N)` space.",
        "**Now ask the interviewer follow-up:** *\"Can you do it in `O(1)` extra space without building the full strings?\"*",
        "**Use four pointers as a virtual character stream:** Track `(w1, c1)` for the current word and character in `word1`, and `(w2, c2)` for `word2`.",
        "**Advance smoothly across word boundaries:** Compare `word1[w1].charAt(c1)` with `word2[w2].charAt(c2)`. Increment `c1` (and if it reaches `word1[w1].length()`, reset `c1 = 0` and increment `w1`). Do the same for `word2`. At the end, both arrays must finish together: `w1 == word1.length && w2 == word2.length`."
      ],
      bruteForce: {
        approach:
          "Concatenate every string in `word1` into one `StringBuilder` and every string in `word2` into another `StringBuilder`, then compare the two resulting strings with `.equals()`.",
        time: "O(N) where N = total characters",
        space: "O(N)",
        code: `class Solution {
    public boolean arrayStringsAreEqual(String[] word1, String[] word2) {
        StringBuilder sb1 = new StringBuilder();
        StringBuilder sb2 = new StringBuilder();
        for (String w : word1) sb1.append(w);
        for (String w : word2) sb2.append(w);
        return sb1.toString().equals(sb2.toString());
    }
}`
      },
      optimal: {
        approach:
          "Stream both arrays character by character using two word pointers (`w1, w2`) and two character pointers (`c1, c2`). Return `false` immediately on the first mismatch. Wrap `c1` to `0` and advance `w1` when reaching the end of `word1[w1]`, and do the same for `word2`. Return `true` only if both arrays are exhausted at the exact same moment.",
        time: "O(N) where N = total characters",
        space: "O(1)",
        code: `class Solution {
    public boolean arrayStringsAreEqual(String[] word1, String[] word2) {
        int w1 = 0, c1 = 0;
        int w2 = 0, c2 = 0;

        while (w1 < word1.length && w2 < word2.length) {
            if (word1[w1].charAt(c1) != word2[w2].charAt(c2)) {
                return false;
            }
            c1++;
            c2++;
            if (c1 == word1[w1].length()) {
                c1 = 0;
                w1++;
            }
            if (c2 == word2[w2].length()) {
                c2 = 0;
                w2++;
            }
        }
        return w1 == word1.length && w2 == word2.length;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The four-pointer stream removes the `O(N)` buffer memory needed to materialize both full strings and exits early on the very first differing character.",
        alternatives: [
          "**`String.join(\"\", word1).equals(String.join(\"\", word2))`:** Super concise one-liner, great for readability when `O(N)` space is allowed.",
          "**Pre-check total character lengths:** Slightly faster on obvious length mismatches, though still requires an extra pass before streaming."
        ],
        honestNote:
          "If strings can be **empty** (`\"\"`) inside `word1` or `word2` in a custom interview follow-up, replace `if` with a small `while` loop that skips empty strings before calling `charAt`."
      },
      dryRun: {
        setup: "Trace on `word1 = [\"ab\", \"c\"]`, `word2 = [\"a\", \"bc\"]`.",
        columns: ["Step", "(w1, c1)", "(w2, c2)", "Compare", "Next pointers"],
        rows: [
          ["1", "(0, 0)", "(0, 0)", "'a' == 'a'", "`c1=1`, `c2` wraps → `(0, 1)`, `(1, 0)`"],
          ["2", "(0, 1)", "(1, 0)", "'b' == 'b'", "`c1` wraps → `(1, 0)`, `(1, 1)`"],
          ["3", "(1, 0)", "(1, 1)", "'c' == 'c'", "Both wrap → `(2, 0)`, `(2, 0)`"]
        ],
        result: "Loop exits; `w1 == 2 && w2 == 2` → returns `true`."
      },
      edgeCases: [
        "One array is a prefix of the other `[\"a\", \"b\"]` vs `[\"a\", \"bc\"]` → loop exits when `w1 == 2`, `w2 == 1 != 2`, returns `false`.",
        "Mismatch at index 0 `[\"x\", \"yz\"]` vs `[\"a\", \"yz\"]` → returns `false` immediately without reading the rest.",
        "Single-word arrays `[\"abc\"]` vs `[\"abc\"]` → returns `true`."
      ],
      commonMistake:
        "Returning `true` unconditionally after the `while` loop instead of checking `w1 == word1.length && w2 == word2.length` — that wrongly returns `true` when one array has leftover characters."
    },

    /* ========================= QUESTION 177 ========================= */
    {
      number: 177,
      title: "Defanging an IP Address",
      difficulty: "Easy",
      statement:
        "Given a valid IPv4 address string `address`, return a **defanged** version of that IP address. A defanged IP address replaces every period `\".\"` with `\"[.]\"`.",
      example:
        "Input:  address = \"1.1.1.1\"\nOutput: \"1[.]1[.]1[.]1\"",
      constraints: [
        "The given `address` is a valid IPv4 address."
      ],
      howToThink: [
        "**Watch out for regex traps in Java:** `address.replaceAll(\".\", \"[.]\")` breaks because `.` in regex means *\"match ANY character\"*! Only `replace` (literal) or `replaceAll(\"\\\\.\", \"[.]\")` works.",
        "**Manual build with `StringBuilder`:** Loop through each character of `address`. If it is `'.'`, append `\"[.]\"`; otherwise append the character itself.",
        "**Pre-size the buffer if you like:** Since a valid IPv4 address has exactly 3 dots, the output is always `address.length() + 6` characters long."
      ],
      bruteForce: {
        approach:
          "Use string concatenation with `+` inside a loop: each time a character is read, build a brand-new `String` object. Because Java strings are immutable, this creates unnecessary intermediate copies (`O(n²)` in general).",
        time: "O(n²)",
        space: "O(n)",
        code: `class Solution {
    public String defangIPaddr(String address) {
        String result = "";
        for (int i = 0; i < address.length(); i++) {
            char c = address.charAt(i);
            if (c == '.') {
                result += "[.]"; // creates a new String every iteration
            } else {
                result += c;
            }
        }
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Allocate a `StringBuilder` with exact capacity `address.length() + 6` (3 dots × 2 extra brackets each). Scan `address` once, appending `\"[.]\"` for every `'.'` and `c` for every other character, then return `sb.toString()`.",
        time: "O(n)",
        space: "O(n) for the output string",
        code: `class Solution {
    public String defangIPaddr(String address) {
        StringBuilder sb = new StringBuilder(address.length() + 6);
        for (int i = 0; i < address.length(); i++) {
            char c = address.charAt(i);
            if (c == '.') {
                sb.append("[.]");
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }
}`
      },
      whyThisPattern: {
        removes:
          "`StringBuilder` removes repeated immutable-string copies and completely avoids the regex overhead and dot-escaping trap of `replaceAll`.",
        alternatives: [
          "**`address.replace(\".\", \"[.]\")`:** Literal replacement (no regex!) and completely valid in production Java — just check if the interviewer wants the manual loop instead.",
          "**Fixed `char[]` buffer:** Works identically to a pre-sized `StringBuilder` with slightly less wrapper overhead."
        ],
        honestNote:
          "Mentioning the difference between `String.replace` (literal) and `String.replaceAll` (regex) is a sharp Java detail interviewers appreciate."
      },
      dryRun: {
        setup: "Trace on `address = \"1.1.1.1\"`.",
        columns: ["i", "c", "Appended", "sb"],
        rows: [
          ["0", "'1'", "'1'", "\"1\""],
          ["1", "'.'", "\"[.]\"", "\"1[.]\""],
          ["2", "'1'", "'1'", "\"1[.]1\""],
          ["3", "'.'", "\"[.]\"", "\"1[.]1[.]\""],
          ["4..6", "'1','.', '1'", "\"1\",\"[.]\",\"1\"", "\"1[.]1[.]1[.]1\""]
        ],
        result: "Returns `\"1[.]1[.]1[.]1\"`."
      },
      edgeCases: [
        "All-zero address `\"0.0.0.0\"` → returns `\"0[.]0[.]0[.]0\"`.",
        "Max-length IPv4 `\"255.100.50.0\"` → pre-sized buffer `12 + 6 = 18` fits exactly with zero resizing.",
        "Short segments `\"1.2.3.4\"` → returns `\"1[.]2[.]3[.]4\"`."
      ],
      commonMistake:
        "Calling `address.replaceAll(\".\", \"[.]\")` — in regex, `.` matches every single character, turning `\"1.1\"` into `\"[.][.][.]\"`."
    },

    /* ========================= QUESTION 178 ========================= */
    {
      number: 178,
      title: "To Lower Case",
      difficulty: "Easy",
      statement:
        "Given a string `s`, return the string after replacing every **uppercase English letter** with the same lowercase letter. Solve it manually without simply delegating to `s.toLowerCase()`.",
      example:
        "Input:  s = \"Hello\"\nOutput: \"hello\"",
      constraints: [
        "`1 <= s.length <= 100`",
        "`s` consists of printable ASCII characters."
      ],
      howToThink: [
        "**Know the ASCII layout:** `'A'` is `65`, `'Z'` is `90`, `'a'` is `97`, and `'z'` is `122`. Every uppercase letter sits exactly **`32` below** its lowercase partner (`'a' - 'A' == 32`).",
        "**Leave non-uppercase characters alone:** Digits, spaces, punctuation, and already-lowercase letters must stay unchanged! Always check `c >= 'A' && c <= 'Z'` first.",
        "**Mutate a `char[]` in place:** Convert `s.toCharArray()`, shift only uppercase letters by `+ 32` (or `+ ('a' - 'A')`), and construct `new String(chars)` once at the end."
      ],
      bruteForce: {
        approach:
          "Build the result by appending one character at a time using `result += ...` on an immutable `String`, copying all earlier characters on every iteration for `O(n²)` time.",
        time: "O(n²)",
        space: "O(n)",
        code: `class Solution {
    public String toLowerCase(String s) {
        String result = "";
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c >= 'A' && c <= 'Z') {
                result += (char) (c + 32); // copies whole string each time
            } else {
                result += c;
            }
        }
        return result;
    }
}`
      },
      optimal: {
        approach:
          "Convert `s` into a mutable `char[]` array. Loop through each index; if `chars[i]` is between `'A'` and `'Z'`, replace it with `(char) (chars[i] - 'A' + 'a')` (which equals `chars[i] + 32`). Return `new String(chars)`.",
        time: "O(n)",
        space: "O(n) for the output char array",
        code: `class Solution {
    public String toLowerCase(String s) {
        char[] chars = s.toCharArray();
        for (int i = 0; i < chars.length; i++) {
            if (chars[i] >= 'A' && chars[i] <= 'Z') {
                chars[i] = (char) (chars[i] - 'A' + 'a');
            }
        }
        return new String(chars);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Using a fixed-size `char[]` buffer removes `O(n²)` string concatenation overhead and avoids relying on locale-sensitive built-ins when solving from first principles.",
        alternatives: [
          "**`StringBuilder`:** Same `O(n)` time and `O(n)` space; `char[]` is slightly cleaner because the output length is guaranteed to equal `s.length()`.",
          "**Bitwise trick `chars[i] | 32`:** Since `'A'..'Z'` has bit 5 (`32`) clear and `'a'..'z'` has bit 5 set, `c | 32` converts uppercase to lowercase — still requires the `'A' <= c && c <= 'Z'` check so punctuation is untouched."
        ],
        honestNote:
          "Writing `c - 'A' + 'a'` instead of a magic number `32` makes your intent immediately obvious to any interviewer. Note that for full Unicode (e.g., Turkish `I`), production Java uses `s.toLowerCase(Locale.ROOT)`."
      },
      dryRun: {
        setup: "Trace on `s = \"Hi! Z\"` (`'A' = 65, 'a' = 97`, shift = `+32`).",
        columns: ["i", "chars[i]", "In 'A'..'Z'?", "After"],
        rows: [
          ["0", "'H' (72)", "Yes", "'h' (104)"],
          ["1", "'i' (105)", "No", "'i' (105)"],
          ["2", "'!' (33)", "No", "'!' (33)"],
          ["3", "' ' (32)", "No", "' ' (32)"],
          ["4", "'Z' (90)", "Yes", "'z' (122)"]
        ],
        result: "Returns `\"hi! z\"`."
      },
      edgeCases: [
        "Already lowercase `\"leetcode\"` → returns `\"leetcode\"`.",
        "Symbols and digits `\"123_@#[]\"` → brackets `'['` (91) and `']'` (93) sit right after `'Z'` (90), so the `<= 'Z'` check leaves them safe!",
        "Single uppercase letter `\"A\"` → returns `\"a\"`."
      ],
      commonMistake:
        "Forgetting to cast `(char)` after arithmetic (`chars[i] + 32` promotes to `int` in Java and won't compile), or omitting the upper bound `<= 'Z'` and accidentally shifting `[`, `\\`, `]`, `^`, `_`."
    },

    /* ========================= QUESTION 179 ========================= */
    {
      number: 179,
      title: "Maximum Number of Balloons",
      difficulty: "Easy",
      statement:
        "Given a string `text`, use the characters of `text` to form as many instances of the word **`\"balloon\"`** as possible. Each character in `text` can be used at most once. Return the **maximum number of instances** that can be formed.",
      example:
        "Input:  text = \"loonbalxballpoon\"\nOutput: 2\n\nExplanation: We can build \"balloon\" twice (consuming 2 'b', 2 'a', 4 'l', 4 'o', 2 'n').",
      constraints: [
        "`1 <= text.length <= 10^4`",
        "`text` consists of lowercase English letters only."
      ],
      howToThink: [
        "**Order does not matter — only counts matter:** That immediately points to a frequency table (`int[26]`).",
        "**Count what one `\"balloon\"` costs:** `1 'b'`, `1 'a'`, **`2 'l'`**, **`2 'o'`**, and `1 'n'`.",
        "**Find the bottleneck letter:** Every complete copy of `\"balloon\"` is limited by whichever required letter runs out first: `min(count('b'), count('a'), count('l') / 2, count('o') / 2, count('n'))`."
      ],
      bruteForce: {
        approach:
          "Copy `text` into a mutable `char[]` or `StringBuilder`. Repeatedly search for and cross out each letter in `\"balloon\"` (replacing used chars with a sentinel like `'#'`) until any letter cannot be found.",
        time: "O(n²)",
        space: "O(n)",
        code: `class Solution {
    public int maxNumberOfBalloons(String text) {
        char[] arr = text.toCharArray();
        String target = "balloon";
        int instances = 0;

        while (true) {
            for (int t = 0; t < target.length(); t++) {
                char need = target.charAt(t);
                boolean found = false;
                for (int i = 0; i < arr.length; i++) {
                    if (arr[i] == need) {
                        arr[i] = '#'; // mark consumed
                        found = true;
                        break;
                    }
                }
                if (!found) return instances;
            }
            instances++;
        }
    }
}`
      },
      optimal: {
        approach:
          "Count every character in `text` using a fixed `int[26]` array (or 5 scalar counters). Divide the counts of `'l'` and `'o'` by `2` since each `\"balloon\"` needs two of each. Return the minimum across `'b'`, `'a'`, `'l'`, `'o'`, and `'n'`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int maxNumberOfBalloons(String text) {
        int[] freq = new int[26];
        for (int i = 0; i < text.length(); i++) {
            freq[text.charAt(i) - 'a']++;
        }

        int b = freq['b' - 'a'];
        int a = freq['a' - 'a'];
        int l = freq['l' - 'a'] / 2;
        int o = freq['o' - 'a'] / 2;
        int n = freq['n' - 'a'];

        return Math.min(b, Math.min(a, Math.min(l, Math.min(o, n))));
    }
}`
      },
      whyThisPattern: {
        removes:
          "The `int[26]` frequency count removes repeated linear scans through `text`, turning an `O(n²)` cross-out simulation into a single `O(n)` pass.",
        alternatives: [
          "**5 `int` variables + `switch`:** Avoids even the 26-element array, same `O(n)` time and `O(1)` space.",
          "**Generalized target word:** If the interviewer changes `\"balloon\"` to an arbitrary string `target`, count `freqText[26]` and `freqTarget[26]` and take `min(freqText[c] / freqTarget[c])` over all `c` where `freqTarget[c] > 0`."
        ],
        honestNote:
          "Mentioning how cleanly this generalizes to *any* target word (using two `int[26]` arrays and dividing by `freqTarget[c]`) turns an Easy question into a very strong answer."
      },
      dryRun: {
        setup: "Trace on `text = \"loonbalxballpoon\"`.",
        columns: ["Letter", "Raw count in text", "Needed per word", "Available copies"],
        rows: [
          ["'b'", "2", "1", "2 / 1 = 2"],
          ["'a'", "2", "1", "2 / 1 = 2"],
          ["'l'", "4", "2", "4 / 2 = 2"],
          ["'o'", "4", "2", "4 / 2 = 2"],
          ["'n'", "2", "1", "2 / 1 = 2"]
        ],
        result: "`min(2, 2, 2, 2, 2)` returns `2`."
      },
      edgeCases: [
        "Missing even one required letter (e.g., `\"balloo\"` with no `'n'`) → `n = 0`, minimum is `0`.",
        "Odd count of `'l'` or `'o'` (e.g., 3 `'l'`s) → integer division `3 / 2 = 1` gives the exact floor.",
        "Shorter than 7 characters `\"bal\"` → returns `0`."
      ],
      commonMistake:
        "Forgetting to divide `'l'` and `'o'` counts by `2` — or forgetting to include one of the 5 letters in the `Math.min` chain."
    },

    /* ========================= QUESTION 180 ========================= */
    {
      number: 180,
      title: "Detect Capital",
      difficulty: "Easy",
      statement:
        "A word's usage of capitals is **right** when one of the following cases holds:\n1. All letters in the word are capitals (`\"USA\"`).\n2. All letters in the word are not capitals (`\"leetcode\"`).\n3. Only the first letter in the word is capital (`\"Google\"`).\n\nGiven a string `word`, return `true` if the usage of capitals in it is right.",
      example:
        "Input:  word = \"FlaG\"\nOutput: false\n\nExplanation: Both 'F' and 'G' are uppercase while 'l' and 'a' are lowercase, violating all three rules.",
      constraints: [
        "`1 <= word.length <= 100`",
        "`word` consists of lowercase and uppercase English letters."
      ],
      howToThink: [
        "**Translate the 3 English rules into one simple count:** Let `upperCount` be the number of uppercase letters in `word`.",
        "**Rule 1 (all caps):** `upperCount == word.length()`.",
        "**Rule 2 (all lowercase):** `upperCount == 0`.",
        "**Rule 3 (Title case):** `upperCount == 1 && isUpper(word.charAt(0))`. That's it — zero extra strings, one tiny loop!"
      ],
      bruteForce: {
        approach:
          "Generate all three valid forms of `word` (`word.toUpperCase()`, `word.toLowerCase()`, and capitalized `firstUpper + restLower`) and check if `word` equals any of them. Simple to read, though it allocates multiple new strings.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public boolean detectCapitalUse(String word) {
        if (word.equals(word.toUpperCase())) return true;
        if (word.equals(word.toLowerCase())) return true;
        String title = Character.toUpperCase(word.charAt(0))
                + word.substring(1).toLowerCase();
        return word.equals(title);
    }
}`
      },
      optimal: {
        approach:
          "Count how many characters in `word` are in `'A'..'Z'` during a single scan. Return `true` if `upperCount == 0`, `upperCount == word.length()`, or `upperCount == 1 && word.charAt(0) >= 'A' && word.charAt(0) <= 'Z'`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public boolean detectCapitalUse(String word) {
        int upperCount = 0;
        for (int i = 0; i < word.length(); i++) {
            char c = word.charAt(i);
            if (c >= 'A' && c <= 'Z') {
                upperCount++;
            }
        }
        if (upperCount == 0 || upperCount == word.length()) {
            return true;
        }
        char first = word.charAt(0);
        return upperCount == 1 && first >= 'A' && first <= 'Z';
    }
}`
      },
      whyThisPattern: {
        removes:
          "Counting uppercase characters removes all three temporary string allocations created by `toUpperCase()`, `toLowerCase()`, and `substring()`.",
        alternatives: [
          "**Early-exit case check:** Look at `word.charAt(0)` and `word.charAt(1)` to decide whether the rest must be all-upper or all-lower — exits early on invalid strings, slightly more branching.",
          "**Regex `[A-Z]+|[a-z]+|[A-Z][a-z]+`:** Clever one-liner, but regex compilation is much slower and less preferred than a plain loop."
        ],
        honestNote:
          "In interviews, the `upperCount` approach is hard to beat: it is impossible to mess up, reads like plain English, and hits optimal `O(n)` time / `O(1)` space."
      },
      dryRun: {
        setup: "Trace on `word = \"FlaG\"` (length 4).",
        columns: ["i", "c", "Uppercase?", "upperCount"],
        rows: [
          ["0", "'F'", "Yes", "1"],
          ["1", "'l'", "No", "1"],
          ["2", "'a'", "No", "1"],
          ["3", "'G'", "Yes", "2"]
        ],
        result: "`upperCount = 2`: not `0`, not `4`, and not `1` → returns `false`."
      },
      edgeCases: [
        "Single uppercase letter `\"G\"` → `upperCount == 1 == word.length()` → returns `true`.",
        "Single lowercase letter `\"g\"` → `upperCount == 0` → returns `true`.",
        "One uppercase letter NOT at index 0 `\"mL\"` or `\"leetcodE\"` → `upperCount == 1`, but `first` is lowercase → returns `false`."
      ],
      commonMistake:
        "Checking only `upperCount == 1` for Rule 3 without verifying that the single uppercase letter is at **index `0`** — that wrongly accepts `\"goOgle\"`."
    },

    /* ========================= QUESTION 181 ========================= */
    {
      number: 181,
      title: "Integer to Roman",
      difficulty: "Medium",
      statement:
        "Convert a given integer `num` (guaranteed `1 <= num <= 3999`) to a **Roman numeral** string, using the standard symbols (`M=1000, D=500, C=100, L=50, X=10, V=5, I=1`) and the 6 subtractive forms (`CM=900, CD=400, XC=90, XL=40, IX=9, IV=4`).",
      example:
        "Input:  num = 1994\nOutput: \"MCMXCIV\"\n\nExplanation: 1000 (M) + 900 (CM) + 90 (XC) + 4 (IV) = 1994.",
      constraints: [
        "`1 <= num <= 3999`"
      ],
      howToThink: [
        "**Stop treating subtractive pairs as special `if` cases!** Put the 6 subtractive forms (`900→CM`, `400→CD`, `90→XC`, `40→XL`, `9→IX`, `4→IV`) right inside your lookup table alongside the 7 regular symbols.",
        "**Be greedy from largest to smallest:** While `num >= values[i]`, append `symbols[i]` to a `StringBuilder` and subtract `values[i]` from `num`.",
        "**Why greedy is exact:** Because all 13 values are sorted descending and include every subtractive transition, picking the largest value that fits always produces the unique valid Roman numeral."
      ],
      bruteForce: {
        approach:
          "Handle each decimal place (`thousands`, `hundreds`, `tens`, `ones`) using long `if / else if` branches for `9`, `5..8`, `4`, and `1..3`. It works, but repeats nearly identical branching logic three times.",
        time: "O(1) (input capped at 3999)",
        space: "O(1)",
        code: `class Solution {
    public String intToRoman(int num) {
        StringBuilder sb = new StringBuilder();
        while (num >= 1000) { sb.append("M"); num -= 1000; }
        int h = num / 100; num %= 100;
        if (h == 9) sb.append("CM");
        else if (h >= 5) { sb.append("D"); sb.append("C".repeat(h - 5)); }
        else if (h == 4) sb.append("CD");
        else sb.append("C".repeat(h));

        int t = num / 10; num %= 10;
        if (t == 9) sb.append("XC");
        else if (t >= 5) { sb.append("L"); sb.append("X".repeat(t - 5)); }
        else if (t == 4) sb.append("XL");
        else sb.append("X".repeat(t));

        if (num == 9) sb.append("IX");
        else if (num >= 5) { sb.append("V"); sb.append("I".repeat(num - 5)); }
        else if (num == 4) sb.append("IV");
        else sb.append("I".repeat(num));
        return sb.toString();
    }
}`
      },
      optimal: {
        approach:
          "Store all 13 values (including `900, 400, 90, 40, 9, 4`) and their matching Roman strings in descending parallel arrays. Walk through the table: while `num >= values[i]`, subtract `values[i]` and append `symbols[i]` to `StringBuilder`. Stop early when `num == 0`.",
        time: "O(1) (at most 15 symbols emitted for num <= 3999)",
        space: "O(1)",
        code: `class Solution {
    public String intToRoman(int num) {
        int[] values = {
            1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1
        };
        String[] symbols = {
            "M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"
        };

        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < values.length && num > 0; i++) {
            while (num >= values[i]) {
                sb.append(symbols[i]);
                num -= values[i];
            }
        }
        return sb.toString();
    }
}`
      },
      whyThisPattern: {
        removes:
          "Putting the 6 subtractive forms into the data table removes dozens of repetitive `if / else if` branches, making the algorithm tiny, readable, and bug-proof.",
        alternatives: [
          "**Direct digit-place arrays (`thousands[num/1000] + hundreds[...] + tens[...] + ones[...]`):** Literally 4 array lookups and zero loops — great trick to mention too, though the greedy table is easier to remember and extend."
        ],
        honestNote:
          "Double-check the exact count and order of both parallel arrays (`13` entries each, strictly descending) — one swapped entry or missing `40`/`400` breaks everything silently."
      },
      dryRun: {
        setup: "Trace on `num = 1994`.",
        columns: ["values[i]", "symbols[i]", "Fits?", "sb", "Remaining num"],
        rows: [
          ["1000", "\"M\"", "Yes (1×)", "\"M\"", "994"],
          ["900", "\"CM\"", "Yes (1×)", "\"MCM\"", "94"],
          ["500,400,100", "D,CD,C", "No", "\"MCM\"", "94"],
          ["90", "\"XC\"", "Yes (1×)", "\"MCMXC\"", "4"],
          ["50,40,10,9,5", "L,XL,X,IX,V", "No", "\"MCMXC\"", "4"],
          ["4", "\"IV\"", "Yes (1×)", "\"MCMXCIV\"", "0 (stop)"]
        ],
        result: "Returns `\"MCMXCIV\"`."
      },
      edgeCases: [
        "Minimum value `1` → returns `\"I\"`.",
        "Maximum value `3999` → emits `MMM` + `CM` + `XC` + `IX` = `\"MMMCMXCIX\"`.",
        "Pure subtractive value `40` or `900` → hits `40→XL` or `900→CM` in a single step."
      ],
      commonMistake:
        "Using `if (num >= values[i])` instead of `while (num >= values[i])` — that turns `3` into `\"I\"` and `3000` into `\"M\"` because repeated symbols are skipped."
    },

    /* ========================= QUESTION 182 ========================= */
    {
      number: 182,
      title: "String to Integer (atoi)",
      difficulty: "Medium",
      statement:
        "Implement `myAtoi(String s)` to convert a string to a 32-bit signed integer:\n1. Ignore any leading whitespace (`' '`).\n2. Read an optional `'+'` or `'-'` sign (default is positive).\n3. Read digits until the next non-digit character or end of string (if no digits were read, return `0`).\n4. Clamp the result to `[Integer.MIN_VALUE, Integer.MAX_VALUE]` (`[-2^31, 2^31 - 1]`) if it overflows.",
      example:
        "Input:  s = \"   -042abc\"\nOutput: -42\n\nExplanation: Skip leading spaces, read '-' sign, read digits \"042\" (= 42), stop at 'a', return -42.",
      constraints: [
        "`0 <= s.length <= 200`",
        "`s` consists of English letters, digits `'0'`–`'9'`, `' '`, `'+'`, `'-'`, and `'.'`."
      ],
      howToThink: [
        "**Follow the 4 rules strictly in order** — never use a global loop that ignores signs or spaces mid-string!",
        "**Phase 1 (spaces):** `while (i < n && s.charAt(i) == ' ') i++;` — check `i < n` first so empty/all-space strings return `0`.",
        "**Phase 2 (sign):** Check *at most one* `'+'` or `'-'` using `if`, NOT `while` (so `\"+-12\"` reads `+`, then fails to see a digit at `-`, returning `0`).",
        "**Phase 3 & 4 (digits + overflow BEFORE multiplying):** `Integer.MAX_VALUE` is `2147483647`. Before computing `result = result * 10 + digit`, check `if (result > Integer.MAX_VALUE / 10 || (result == Integer.MAX_VALUE / 10 && digit > 7))` and immediately return `sign == 1 ? Integer.MAX_VALUE : Integer.MIN_VALUE`! Notice that for `-2147483648` (`result == 214748364`, `digit == 8`, `sign == -1`), returning `Integer.MIN_VALUE` directly gives the exact right clamped value with no `long` needed."
      ],
      bruteForce: {
        approach:
          "Parse into a `long` first and clamp after the digit loop? Careless! An input of 50 digits overflows even `long`! A slightly safer naive version stores all digit characters into a `StringBuilder`, strips leading zeros, checks length `> 10`, and parses with `Long.parseLong`.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public int myAtoi(String s) {
        int i = 0, n = s.length();
        while (i < n && s.charAt(i) == ' ') i++;
        if (i == n) return 0;

        int sign = 1;
        if (s.charAt(i) == '+' || s.charAt(i) == '-') {
            sign = (s.charAt(i++) == '-') ? -1 : 1;
        }
        while (i < n && s.charAt(i) == '0') i++;

        StringBuilder digits = new StringBuilder();
        while (i < n && Character.isDigit(s.charAt(i))) {
            digits.append(s.charAt(i++));
        }
        if (digits.length() == 0) return 0;
        if (digits.length() > 10) {
            return sign == 1 ? Integer.MAX_VALUE : Integer.MIN_VALUE;
        }
        long val = sign * Long.parseLong(digits.toString());
        if (val > Integer.MAX_VALUE) return Integer.MAX_VALUE;
        if (val < Integer.MIN_VALUE) return Integer.MIN_VALUE;
        return (int) val;
    }
}`
      },
      optimal: {
        approach:
          "Walk `s` once with a single index `i` and zero extra memory: skip `' '`, read at most one sign, then parse digits while checking 32-bit overflow **before** multiplying `result` by `10`. Immediately clamp to `Integer.MAX_VALUE` or `Integer.MIN_VALUE` if the next step would exceed `2147483647`.",
        time: "O(n)",
        space: "O(1)",
        code: `class Solution {
    public int myAtoi(String s) {
        int i = 0, n = s.length();

        // 1. Skip leading spaces
        while (i < n && s.charAt(i) == ' ') {
            i++;
        }

        // 2. Read optional sign
        int sign = 1;
        if (i < n && (s.charAt(i) == '+' || s.charAt(i) == '-')) {
            sign = (s.charAt(i) == '-') ? -1 : 1;
            i++;
        }

        // 3. Parse digits and check overflow before multiplying
        int result = 0;
        int limit = Integer.MAX_VALUE / 10; // 214748364
        while (i < n) {
            char c = s.charAt(i);
            if (c < '0' || c > '9') break;
            int digit = c - '0';

            if (result > limit || (result == limit && digit > 7)) {
                return sign == 1 ? Integer.MAX_VALUE : Integer.MIN_VALUE;
            }
            result = result * 10 + digit;
            i++;
        }
        return sign * result;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Pre-multiply overflow checking removes the need for `long` or `BigInteger` and avoids building a temporary digit buffer, solving even 200-digit inputs in strict `O(1)` space.",
        alternatives: [
          "**`try { Integer.parseInt(s); } catch (...)`:** Fails completely on strings with trailing letters like `\"42abc\"`, leading signs with spaces, or clamping semantics.",
          "**Accumulating negative numbers:** Some solutions keep `result <= 0` so `Integer.MIN_VALUE` doesn't need special clamping. Both work; positive `result` with `limit = Integer.MAX_VALUE / 10` and `digit > 7` is far easier to follow under interview pressure."
        ],
        honestNote:
          "Interviewers test `atoi` specifically for **edge-case discipline** — talk through empty strings, `\"   \"`, `\"+-12\"`, `\"00000-42\"`, `\"2147483647\"`, `\"2147483648\"`, and `\"-2147483648\"` out loud."
      },
      dryRun: {
        setup: "Trace on `s = \"-2147483649\"` (`limit = 214748364`).",
        columns: ["Step", "char", "digit", "Overflow check?", "result / action"],
        rows: [
          ["Sign", "'-'", "-", "-", "`sign = -1`, `i = 1`"],
          ["Digits 1..9", "'2'..'4'", "2..4", "No (stays `<= 214748364`)", "`result = 214748364`"],
          ["Digit 10", "'9'", "9", "`result == 214748364 && 9 > 7` → YES!", "Return `Integer.MIN_VALUE` (`-2147483648`)"]
        ],
        result: "Returns `-2147483648` cleanly with zero overflow."
      },
      edgeCases: [
        "Empty string `\"\"` or all spaces `\"   \"` → `i == n`, returns `0`.",
        "Double sign `\"+-12\"` → reads `'+'`, next char is `'-'` (not a digit), breaks and returns `0`.",
        "Exact `Integer.MIN_VALUE` `\"-2147483648\"` → `digit == 8 > 7` triggers clamp and returns `-2147483648` directly.",
        "Word before number `\"words and 987\"` → first non-space char `'w'` is not a digit, returns `0`."
      ],
      commonMistake:
        "Using `long` carelessly (which still overflows past 19 digits!), calling `s.trim()` blindly without watching edge cases, or checking `result > Integer.MAX_VALUE` *after* multiplying (in Java, `int` silently wraps around on overflow!)."
    },

    /* ========================= QUESTION 183 ========================= */
    {
      number: 183,
      title: "Reverse Words in a String",
      difficulty: "Medium",
      statement:
        "Given an input string `s`, reverse the order of the **words**. A word is defined as a sequence of non-space characters. The words in `s` will be separated by at least one space. Return a string of the words in reverse order concatenated by a **single space**, with no leading or trailing spaces.",
      example:
        "Input:  s = \"  hello   world  \"\nOutput: \"world hello\"\n\nExplanation: Multiple spaces between words shrink to one, and leading/trailing spaces are removed.",
      constraints: [
        "`1 <= s.length <= 10^4`",
        "`s` contains English letters (upper- and lower-case), digits, and spaces `' '`.",
        "There is at least one word in `s`."
      ],
      howToThink: [
        "**Think backward:** If you read the sentence from right to left, you naturally encounter the words in the exact reversed output order!",
        "**Skip spaces, isolate one word `[start + 1, end]`:** Starting at `end = s.length() - 1`, move `end` left past spaces. If `end < 0`, you're done. Then walk `start` left until `start < 0 || s.charAt(start) == ' '`.",
        "**Handle spacing cleanly:** Before appending a word to `StringBuilder`, append `' '` *only if* `sb.length() > 0`. That guarantees single spaces between words and zero trailing spaces!"
      ],
      bruteForce: {
        approach:
          "Trim `s`, split on one or more spaces with regex `split(\"\\\\s+\")`, and iterate through the word array from back to front joining words with a single space inside a `StringBuilder`.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public String reverseWords(String s) {
        String[] words = s.trim().split("\\\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = words.length - 1; i >= 0; i--) {
            sb.append(words[i]);
            if (i > 0) sb.append(' ');
        }
        return sb.toString();
    }
}`
      },
      optimal: {
        approach:
          "Scan `s` once from right to left using two pointers (`start` and `end`). Skip spaces to locate the end of the next word, walk `start` left to find its beginning, append `' '` if `sb` already has content, then append `s.substring(start + 1, end + 1)` (or characters `start + 1..end` via `sb.append(s, start + 1, end + 1)` with no substring allocation!).",
        time: "O(n)",
        space: "O(n) for the output StringBuilder (no regex or word array)",
        code: `class Solution {
    public String reverseWords(String s) {
        StringBuilder sb = new StringBuilder();
        int end = s.length() - 1;

        while (end >= 0) {
            // 1. Skip trailing / extra spaces
            while (end >= 0 && s.charAt(end) == ' ') {
                end--;
            }
            if (end < 0) break;

            // 2. Find start of the current word
            int start = end;
            while (start >= 0 && s.charAt(start) != ' ') {
                start--;
            }

            // 3. Append word with a single separator if needed
            if (sb.length() > 0) {
                sb.append(' ');
            }
            sb.append(s, start + 1, end + 1); // zero-copy slice append
            end = start - 1;
        }
        return sb.toString();
    }
}`
      },
      whyThisPattern: {
        removes:
          "Backward two-pointer scanning removes the regex engine (`split(\"\\\\s+\")`), the trimmed string copy, and the intermediate `String[]` array — and `sb.append(s, start + 1, end + 1)` avoids allocating per-word substrings too.",
        alternatives: [
          "**Classic 3-step in-place reverse (`char[]`):** If the input were a mutable `char[]` (or C++ string), you could compact spaces, reverse the **entire** array, then reverse **each individual word** in `O(1)` extra space. Worth mentioning aloud for the in-place follow-up!",
          "**`trim().split(\"\\\\s+\")`:** Very readable when interviewers allow built-ins and don't care about regex overhead."
        ],
        honestNote:
          "In Java, `String` is immutable, so **no** solution returning a new `String` can beat `O(n)` space. Always state that clearly if an interviewer asks *\"Can you do it in `O(1)` extra space?\"* — then explain the 3-step reverse on a `char[]`."
      },
      dryRun: {
        setup: "Trace on `s = \"  the  sky \"` (length 11, indices 0..10).",
        columns: ["Iter", "end (after skip)", "start", "Appended slice", "sb"],
        rows: [
          ["1", "9 ('y')", "6 (' ')", "`s[7..10]` = \"sky\"", "\"sky\""],
          ["2", "4 ('e')", "1 (' ')", "`' '` + `s[2..5]` = \" the\"", "\"sky the\""],
          ["3", "-1", "-", "break", "\"sky the\""]
        ],
        result: "Returns `\"sky the\"`."
      },
      edgeCases: [
        "Single word with spaces `\"   word   \"` → `sb.length() == 0` on the only word, returns `\"word\"`.",
        "Single character `\"a\"` → `end = 0`, `start = -1`, appends `s[0..1]` = `\"a\"`.",
        "Many spaces between words `\"a   b     c\"` → outer skip loop collapses all extra spaces to one."
      ],
      commonMistake:
        "Using `s.trim().split(\" \")` (single space!) instead of `\"\\\\s+\"` — multiple spaces produce empty `\"\"` entries in the array, inserting double spaces into your output."
    },

    /* ========================= QUESTION 184 ========================= */
    {
      number: 184,
      title: "Zigzag Conversion",
      difficulty: "Medium",
      statement:
        "The string `s` is written in a zigzag pattern across `numRows` rows: straight down from row `0` to row `numRows - 1`, then diagonally up-right back to row `0`, repeating until all characters are placed. Return the string formed by reading the rows **line by line** from top to bottom.",
      example:
        "Input:  s = \"PAYPALISHIRING\", numRows = 3\nOutput: \"PAHNAPLSIIGYIR\"\n\nExplanation:\nRow 0: P   A   H   N\nRow 1: A P L S I I G\nRow 2: Y   I   R\nReading row by row gives \"PAHNAPLSIIGYIR\".",
      constraints: [
        "`1 <= s.length <= 1000`",
        "`1 <= numRows <= 1000`",
        "`s` consists of English letters (lower- and upper-case), `','`, and `'.'`."
      ],
      howToThink: [
        "**Notice you don't care about the empty spaces!** A 2D grid wastes tons of memory storing blank gaps between columns. Only the **row order** matters.",
        "**Use one `StringBuilder` per row:** Think of `numRows` buckets (wait — only `Math.min(numRows, s.length())` buckets!). Just bounce a `row` pointer up and down between `0` and `numRows - 1`.",
        "**Track direction with a tiny flag `dir`:** Start at `row = 0, dir = 1` (moving down). Whenever you hit the top (`row == 0`) set `dir = 1`; whenever you hit the bottom (`row == numRows - 1`) set `dir = -1`. Then `row += dir`.",
        "**Guard the edge case first:** If `numRows == 1` or `numRows >= s.length()`, there is no zigzag at all — return `s` immediately! (Otherwise `row += dir` when `numRows == 1` would go out of bounds!)"
      ],
      bruteForce: {
        approach:
          "Allocate a 2D `char[numRows][s.length()]` grid filled with null/space markers, simulate moving down and diagonally up-right to place each character at `(r, c)`, then scan every cell row by row to skip blanks.",
        time: "O(numRows * n)",
        space: "O(numRows * n)",
        code: `class Solution {
    public String convert(String s, int numRows) {
        if (numRows == 1 || numRows >= s.length()) return s;
        int n = s.length();
        char[][] grid = new char[numRows][n];
        int r = 0, c = 0;
        boolean goingDown = true;

        for (int i = 0; i < n; i++) {
            grid[r][c] = s.charAt(i);
            if (goingDown) {
                if (r == numRows - 1) {
                    goingDown = false;
                    r--;
                    c++;
                } else {
                    r++;
                }
            } else {
                if (r == 0) {
                    goingDown = true;
                    r++;
                } else {
                    r--;
                    c++;
                }
            }
        }

        StringBuilder sb = new StringBuilder(n);
        for (int i = 0; i < numRows; i++) {
            for (int j = 0; j < n; j++) {
                if (grid[i][j] != 0) sb.append(grid[i][j]);
            }
        }
        return sb.toString();
    }
}`
      },
      optimal: {
        approach:
          "Handle `numRows == 1 || numRows >= s.length()` early. Create `numRows` `StringBuilder` rows. Iterate through `s` once, appending each character to `rows[row]`, flipping direction `dir` at row `0` and row `numRows - 1`, and updating `row += dir`. Finally concatenate all row builders into one answer.",
        time: "O(n)",
        space: "O(n)",
        code: `class Solution {
    public String convert(String s, int numRows) {
        if (numRows == 1 || numRows >= s.length()) {
            return s;
        }

        StringBuilder[] rows = new StringBuilder[numRows];
        for (int i = 0; i < numRows; i++) {
            rows[i] = new StringBuilder();
        }

        int row = 0;
        int dir = 1; // +1 moving down, -1 moving up
        for (int i = 0; i < s.length(); i++) {
            rows[row].append(s.charAt(i));
            if (row == 0) {
                dir = 1;
            } else if (row == numRows - 1) {
                dir = -1;
            }
            row += dir;
        }

        StringBuilder result = new StringBuilder(s.length());
        for (StringBuilder sb : rows) {
            result.append(sb);
        }
        return result.toString();
    }
}`
      },
      whyThisPattern: {
        removes:
          "Using one `StringBuilder` per row removes the entire sparse 2D grid and eliminates scanning empty cells, dropping both time and space from `O(numRows * n)` to `O(n)`.",
        alternatives: [
          "**Direct cycle-math indexing:** Every full down-and-up cycle has length `cycle = 2 * numRows - 2`. You can compute the exact indices for each row with zero row-buffers (only the output `StringBuilder`), though the row-bounce code is much easier to get bug-free under pressure."
        ],
        honestNote:
          "Note that `result` holds `n` characters total across all rows, so the total space is strictly `O(n)` — not `O(numRows * n)`."
      },
      dryRun: {
        setup: "Trace on `s = \"ABCDEF\"`, `numRows = 3`.",
        columns: ["i", "char", "row (before)", "dir update", "next row"],
        rows: [
          ["0", "'A'", "0", "row==0 → `dir = +1`", "1"],
          ["1", "'B'", "1", "keep `+1`", "2"],
          ["2", "'C'", "2", "row==2 → `dir = -1`", "1"],
          ["3", "'D'", "1", "keep `-1`", "0"],
          ["4", "'E'", "0", "row==0 → `dir = +1`", "1"],
          ["5", "'F'", "1", "keep `+1`", "2"]
        ],
        result: "Rows are `[\"AE\", \"BDF\", \"C\"]` → joined result is `\"AEBDFC\"`."
      },
      edgeCases: [
        "`numRows = 1` → early return `s` (without guard, `row` hits `0`, `dir` stays `1` or `-1` and crashes!).",
        "`numRows >= s.length()` (e.g., `\"AB\"`, `numRows = 5`) → early return `s` without allocating unused rows.",
        "`numRows = 2` → cleanly alternates rows `0, 1, 0, 1, ...`."
      ],
      commonMistake:
        "Forgetting `if (numRows == 1 || numRows >= s.length()) return s;` — when `numRows == 1`, `row == 0` sets `dir = 1` (since `else if` doesn't run), then `row += 1` becomes `1` and throws `ArrayIndexOutOfBoundsException`."
    },

    /* ========================= QUESTION 185 ========================= */
    {
      number: 185,
      title: "Multiply Strings",
      difficulty: "Medium",
      statement:
        "Given two non-negative integers `num1` and `num2` represented as strings, return the product of `num1` and `num2` as a string. You must **not** use any built-in `BigInteger` library or convert the inputs directly to integers.",
      example:
        "Input:  num1 = \"123\", num2 = \"456\"\nOutput: \"56088\"",
      constraints: [
        "`1 <= num1.length, num2.length <= 200`",
        "`num1` and `num2` consist of digits only.",
        "Neither `num1` nor `num2` has leading zeros, except for `\"0\"` itself."
      ],
      howToThink: [
        "**Look at the exact index rule of grade-school multiplication:** Multiplying an `n`-digit number by an `m`-digit number produces at most **`n + m` digits**.",
        "**Place every digit pair directly into `pos[]`:** Multiplying digit `num1[i]` by digit `num2[j]` always lands in two exact slots: the **ones digit** goes to **`pos[i + j + 1]`** and the **carry** adds into **`pos[i + j]`**!",
        "**Verify with a quick example:** `num1 = \"12\"` (`i=0,1`), `num2 = \"34\"` (`j=0,1`), `pos` size `4`. At `i = 1 ('2')`, `j = 1 ('4')`: `mul = 8`, goes into `pos[3]` (the last slot). At `i = 0 ('1')`, `j = 0 ('3')`: `mul = 3`, goes into `pos[1]` (hundreds place). It aligns automatically!",
        "**Strip leading zeros at the end:** If either input is `\"0\"`, return `\"0\"` immediately — otherwise skip leading `0`s in `pos[]` when building the final string."
      ],
      bruteForce: {
        approach:
          "Mimic grade school literally: multiply `num1` by each single digit of `num2`, append the right number of trailing `'0'`s, and repeatedly call `addStrings` (Question 173) to sum all partial products into one running string.",
        time: "O(n * m + m²)",
        space: "O(n + m)",
        code: `class Solution {
    public String multiply(String num1, String num2) {
        if (num1.equals("0") || num2.equals("0")) return "0";
        String total = "0";
        for (int j = num2.length() - 1; j >= 0; j--) {
            int d2 = num2.charAt(j) - '0';
            StringBuilder row = new StringBuilder();
            for (int z = 0; z < num2.length() - 1 - j; z++) row.append('0');

            int carry = 0;
            for (int i = num1.length() - 1; i >= 0; i--) {
                int prod = (num1.charAt(i) - '0') * d2 + carry;
                row.append(prod % 10);
                carry = prod / 10;
            }
            if (carry > 0) row.append(carry);
            total = addStrings(total, row.reverse().toString());
        }
        return total;
    }

    private String addStrings(String a, String b) {
        StringBuilder sb = new StringBuilder();
        int i = a.length() - 1, j = b.length() - 1, carry = 0;
        while (i >= 0 || j >= 0 || carry > 0) {
            int sum = carry;
            if (i >= 0) sum += a.charAt(i--) - '0';
            if (j >= 0) sum += b.charAt(j--) - '0';
            sb.append(sum % 10);
            carry = sum / 10;
        }
        return sb.reverse().toString();
    }
}`
      },
      optimal: {
        approach:
          "Allocate `int[] pos = new int[n + m]`. Loop `i` from `n - 1` down to `0` and `j` from `m - 1` down to `0`. Add `(num1[i] - '0') * (num2[j] - '0')` to the existing value at `pos[i + j + 1]`, store `sum % 10` back in `pos[i + j + 1]`, and add `sum / 10` into `pos[i + j]`. Build the answer string skipping leading zeros.",
        time: "O(n * m)",
        space: "O(n + m)",
        code: `class Solution {
    public String multiply(String num1, String num2) {
        if (num1.equals("0") || num2.equals("0")) {
            return "0";
        }

        int n = num1.length(), m = num2.length();
        int[] pos = new int[n + m];

        for (int i = n - 1; i >= 0; i--) {
            int d1 = num1.charAt(i) - '0';
            for (int j = m - 1; j >= 0; j--) {
                int d2 = num2.charAt(j) - '0';
                int mul = d1 * d2;
                int pLow = i + j + 1;
                int pHigh = i + j;

                int sum = mul + pos[pLow];
                pos[pLow] = sum % 10;
                pos[pHigh] += sum / 10;
            }
        }

        StringBuilder sb = new StringBuilder();
        for (int digit : pos) {
            if (sb.length() == 0 && digit == 0) continue; // skip leading zeros
            sb.append(digit);
        }
        return sb.length() == 0 ? "0" : sb.toString();
    }
}`
      },
      whyThisPattern: {
        removes:
          "Accumulating directly into `int[] pos = new int[n + m]` removes all temporary partial-product strings, trailing-zero padding, and repeated `addStrings` passes.",
        alternatives: [
          "**Partial products + `addStrings`:** Works fine and mirrors hand math, just more code and extra string allocations.",
          "**Karatsuba / FFT multiplication:** Asymptotically faster than `O(n * m)` for massive numbers (tens of thousands of digits), but totally overkill when `n, m <= 200`."
        ],
        honestNote:
          "Note that `pos[pHigh] += sum / 10` can temporarily hold a value between `10` and `18` before `pHigh` itself becomes `pLow` in an earlier iteration — and when it does, `sum = mul + pos[pLow]` carries it out cleanly!"
      },
      dryRun: {
        setup: "Trace on `num1 = \"23\"`, `num2 = \"45\"` (`pos = [0, 0, 0, 0]`).",
        columns: ["(i, j)", "d1 * d2", "pLow, pHigh", "sum = mul + pos[pLow]", "pos after"],
        rows: [
          ["(1, 1)", "3 * 5 = 15", "3, 2", "15 + 0 = 15", "`[0, 0, 1, 5]`"],
          ["(1, 0)", "3 * 4 = 12", "2, 1", "12 + 1 = 13", "`[0, 1, 3, 5]`"],
          ["(0, 1)", "2 * 5 = 10", "2, 1", "10 + 3 = 13", "`[0, 2, 3, 5]`"],
          ["(0, 0)", "2 * 4 = 8", "1, 0", "8 + 2 = 10", "`[1, 0, 3, 5]`"]
        ],
        result: "Returns `\"1035\"` (`23 × 45 = 1035`)."
      },
      edgeCases: [
        "Either input is `\"0\"` (e.g., `\"999\" * \"0\"`) → early return `\"0\"` instead of `\"0000\"`.",
        "Multiplying by `\"1\"` → `pos[0]` stays `0`, skipped by the leading-zero check.",
        "Max length (`200` digits × `200` digits) → `pos` holds 400 digits, never overflows `int` or `long`."
      ],
      commonMistake:
        "Writing `pos[pHigh] = sum / 10` instead of `pos[pHigh] += sum / 10` — overwriting instead of adding silently destroys carries accumulated from earlier digit pairs."
    },

    /* ========================= QUESTION 186 ========================= */
    {
      number: 186,
      title: "Count and Say",
      difficulty: "Medium",
      statement:
        "The **count-and-say** sequence is a sequence of digit strings defined recursively:\n- `countAndSay(1) = \"1\"`\n- `countAndSay(n)` is the **run-length encoding** of `countAndSay(n - 1)` (say how many times each consecutive digit appears, followed by the digit itself).\n\nFor example, `\"1211\"` is read as *one 1, one 2, two 1s* → `\"111221\"`. Given positive integer `n`, return the `n`th term.",
      example:
        "Input:  n = 4\nOutput: \"1211\"\n\nExplanation:\n1 → \"1\"\n2 → \"11\" (one 1)\n3 → \"21\" (two 1s)\n4 → \"1211\" (one 2, one 1)",
      constraints: [
        "`1 <= n <= 30`"
      ],
      howToThink: [
        "**Read the problem word for word — it's pure run-length encoding (RLE):** You always start with `curr = \"1\"` and apply the RLE helper exactly `n - 1` times.",
        "**Count consecutive identical characters with an inner `while` loop:** Keep `i` moving forward. Save `ch = curr.charAt(i)` and `count = 0`. While `i < curr.length() && curr.charAt(i) == ch`, increment `i` and `count`.",
        "**Emit `count` then `ch` into `StringBuilder`:** Notice the outer `for`/`while` loop must NOT do `i++` separately because the inner loop already moved `i` to the start of the next run!"
      ],
      bruteForce: {
        approach:
          "Use recursion + repeated immutable `String` concatenation (`next += count + \"\" + ch`) to build each term. Calling `+=` inside the run-length loop copies the growing string on every run, turning each step into `O(L²)` where `L` is term length.",
        time: "O(n * L²) (L grows exponentially ~1.3^n)",
        space: "O(L + n) including call stack",
        code: `class Solution {
    public String countAndSay(int n) {
        if (n == 1) return "1";
        String prev = countAndSay(n - 1);
        String next = "";
        int i = 0;
        while (i < prev.length()) {
            char ch = prev.charAt(i);
            int count = 0;
            while (i < prev.length() && prev.charAt(i) == ch) {
                count++;
                i++;
            }
            next = next + count + ch; // O(L) copy every run!
        }
        return next;
    }
}`
      },
      optimal: {
        approach:
          "Iterate from step `2` to `n`, starting with `curr = \"1\"`. For each step, build the next term using a `StringBuilder` by scanning runs of identical consecutive characters and appending `count` followed by `ch`. Replace `curr = next.toString()`.",
        time: "O(total length of terms generated, ~1.3^n)",
        space: "O(L) where L is the length of the nth term",
        code: `class Solution {
    public String countAndSay(int n) {
        String curr = "1";

        for (int step = 2; step <= n; step++) {
            StringBuilder next = new StringBuilder();
            int i = 0;
            int len = curr.length();

            while (i < len) {
                char ch = curr.charAt(i);
                int count = 0;
                while (i < len && curr.charAt(i) == ch) {
                    count++;
                    i++;
                }
                next.append(count).append(ch);
            }
            curr = next.toString();
        }
        return curr;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Iterative run-length encoding with `StringBuilder` removes both the `O(n)` recursion stack and the quadratic `String +=` copying inside every step.",
        alternatives: [
          "**Starting loop with `for (int i = 1; i <= len; i++)` and comparing `curr[i]` with `curr[i - 1]`:** Also works great — checking `i == len || curr.charAt(i) != curr.charAt(i - 1)` flushes the last group cleanly.",
          "**Precomputed constant array for `n <= 30`:** Not what interviewers want, of course — always implement the real RLE loop."
        ],
        honestNote:
          "Interestingly, by Conway's constant, no run in `countAndSay` starting from `\"1\"` ever has length `>= 4` — every digit in the output is strictly `'1'`, `'2'`, or `'3'`! The output length still grows roughly like `O(1.3036^n)`."
      },
      dryRun: {
        setup: "Trace `step = 4` converting `curr = \"21\"` to `next`.",
        columns: ["i (start)", "ch", "Inner loop matches", "count", "next"],
        rows: [
          ["0", "'2'", "`curr[0]` = '2' → stops at `i=1`", "1", "\"12\""],
          ["1", "'1'", "`curr[1]` = '1' → stops at `i=2`", "1", "\"1211\""]
        ],
        result: "For `n = 4`, returns `\"1211\"`."
      },
      edgeCases: [
        "`n = 1` → `for (step = 2; step <= 1; ...)` never runs, returns `\"1\"`.",
        "`n = 2` → counts one `'1'`, returns `\"11\"`.",
        "Final run at end of string → `i < len` guard in inner loop terminates cleanly and appends the last group."
      ],
      commonMistake:
        "Using a `for` loop with `i++` AND advancing `i++` inside the inner `while` loop — that skips the first character of the next group! Or forgetting to flush the final group when comparing `curr[i]` with `curr[i - 1]`."
    },

    /* ========================= QUESTION 187 ========================= */
    {
      number: 187,
      title: "Longest Palindromic Substring",
      difficulty: "Medium",
      statement:
        "Given a string `s`, return the **longest palindromic substring** in `s`. A palindrome reads the same forward and backward.",
      example:
        "Input:  s = \"babad\"\nOutput: \"bab\"\n\nExplanation: \"aba\" is also a valid longest palindromic substring of length 3.",
      constraints: [
        "`1 <= s.length <= 1000`",
        "`s` consists of only digits and English letters."
      ],
      howToThink: [
        "**Notice every palindrome grows from a center!** A single character (`\"aba\"` centered at `'b'`) or a pair of identical characters (`\"abba\"` centered between `'b'` and `'b'`).",
        "**Check BOTH centers at every index `i`:**\n- Odd-length center: `expand(s, i, i)`\n- Even-length center: `expand(s, i, i + 1)`",
        "**Compute the exact length without slicing:** The `while` loop expands while `left >= 0 && right < s.length() && s.charAt(left) == s.charAt(right)`, decrementing `left` and incrementing `right`. When it stops, both pointers sit **one step outside** the palindrome, so the palindrome length is `right - left - 1`.",
        "**Track only `(bestStart, bestEnd)` indices:** Do NOT call `substring()` inside the loop! Only slice `s.substring(bestStart, bestEnd + 1)` **once** at the very end. That keeps space at strict **`O(1)`**."
      ],
      bruteForce: {
        approach:
          "Enumerate every possible substring `(i, j)` with two nested loops (`O(n²)` pairs) and run a third two-pointer check inside to verify whether `s[i..j]` is a palindrome. Track the longest valid slice.",
        time: "O(n³)",
        space: "O(1)",
        code: `class Solution {
    public String longestPalindrome(String s) {
        int bestStart = 0, bestLen = 1;
        int n = s.length();

        for (int i = 0; i < n; i++) {
            for (int j = i + bestLen; j < n; j++) {
                if (isPalindrome(s, i, j)) {
                    bestStart = i;
                    bestLen = j - i + 1;
                }
            }
        }
        return s.substring(bestStart, bestStart + bestLen);
    }

    private boolean isPalindrome(String s, int left, int right) {
        while (left < right) {
            if (s.charAt(left++) != s.charAt(right--)) return false;
        }
        return true;
    }
}`
      },
      optimal: {
        approach:
          "**Expand Around Center (`O(n²)` time, `O(1)` space — no DP table needed!):** For each index `i`, expand once for odd length `(i, i)` and once for even length `(i, i + 1)`. Take `len = Math.max(oddLen, evenLen)`. If `len` beats the current best (`bestEnd - bestStart + 1`), update `bestStart = i - (len - 1) / 2` and `bestEnd = i + len / 2`. Return `s.substring(bestStart, bestEnd + 1)` once at the end.",
        time: "O(n²)",
        space: "O(1)",
        code: `class Solution {
    public String longestPalindrome(String s) {
        if (s == null || s.length() < 2) return s;

        int bestStart = 0, bestEnd = 0;
        for (int i = 0; i < s.length(); i++) {
            int oddLen = expand(s, i, i);         // center at char i
            int evenLen = expand(s, i, i + 1);    // center between i and i+1
            int len = Math.max(oddLen, evenLen);

            if (len > bestEnd - bestStart + 1) {
                bestStart = i - (len - 1) / 2;
                bestEnd = i + len / 2;
            }
        }
        return s.substring(bestStart, bestEnd + 1);
    }

    private int expand(String s, int left, int right) {
        while (left >= 0 && right < s.length()
                && s.charAt(left) == s.charAt(right)) {
            left--;
            right++;
        }
        return right - left - 1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Expanding from each of the `2n - 1` centers reuses the inner palindrome check on every step instead of re-verifying substrings from their outer edges, cutting time from `O(n³)` to `O(n²)` with **`O(1)` extra space**.",
        alternatives: [
          "**2D DP table:** Also runs in `O(n²)` time, but wastes `O(n²)` extra memory (up to ~1 million booleans for `n = 1000`). Expand-around-center beats it in both memory and practical speed — no DP required!",
          "**Manacher's Algorithm:** Achieves `O(n)` time and `O(n)` space using mirror symmetry, which is brilliant to *mention* as trivia, though almost never expected to be coded in a standard 45-minute interview."
        ],
        honestNote:
          "Double-check the index math for `bestStart` and `bestEnd`: for odd `len = 3` at `i = 1`, `start = 1 - 1 = 0`, `end = 1 + 1 = 2`. For even `len = 4` at `i = 2` (center `2,3`), `start = 2 - 1 = 1`, `end = 2 + 2 = 4`. Both cases work cleanly!"
      },
      dryRun: {
        setup: "Trace on `s = \"cbbd\"` (`bestStart = 0, bestEnd = 0`, bestLen = 1).",
        columns: ["i", "oddLen (i,i)", "evenLen (i,i+1)", "len", "bestStart..bestEnd"],
        rows: [
          ["0 ('c')", "1 (\"c\")", "0", "1", "0..0 (\"c\")"],
          ["1 ('b')", "1 (\"b\")", "2 (\"bb\")", "2", "1..2 (\"bb\")"],
          ["2 ('b')", "1 (\"b\")", "0", "1", "1..2 (\"bb\")"],
          ["3 ('d')", "1 (\"d\")", "0", "1", "1..2 (\"bb\")"]
        ],
        result: "`s.substring(1, 3)` returns `\"bb\"`."
      },
      edgeCases: [
        "Single character `\"a\"` → early return `\"a\"`.",
        "All identical characters `\"aaaa\"` → finds full length `4` on `i = 1` (even center `(1, 2)`), returns `\"aaaa\"`.",
        "No palindrome longer than 1 (`\"abc\"`) → returns first single character `\"a\"`."
      ],
      commonMistake:
        "Forgetting the **even-length** expansion `expand(s, i, i + 1)` — that completely misses palindromes like `\"bb\"` or `\"abba\"`. Also, writing `right - left + 1` instead of `right - left - 1` after the `while` loop overshoots both ends by 1."
    },

    /* ========================= QUESTION 188 ========================= */
    {
      number: 188,
      title: "Integer to English Words",
      difficulty: "Hard",
      statement:
        "Convert a non-negative integer `num` (`0 <= num <= 2^31 - 1`) to its **English words** representation. No extra leading, trailing, or double spaces are allowed.",
      example:
        "Input:  num = 1234567\nOutput: \"One Million Two Hundred Thirty Four Thousand Five Hundred Sixty Seven\"",
      constraints: [
        "`0 <= num <= 2^31 - 1` (up to `2,147,483,647`)"
      ],
      howToThink: [
        "**Read numbers the way humans do — in 3-digit chunks!** `1,234,567` is literally:\n- `1` → `\"One Million\"`\n- `234` → `\"Two Hundred Thirty Four Thousand\"`\n- `567` → `\"Five Hundred Sixty Seven\"`",
        "**Reuse ONE tiny helper for `1..999`:** Split any 3-digit chunk into:\n1. Hundreds: `n >= 100` → `BELOW_20[n / 100] + \" Hundred\"` then `n %= 100`\n2. Tens & Teens: `n >= 20` → `TENS[n / 10]` then `n %= 10`; if `n > 0`, add `BELOW_20[n]`\n3. `1..19`: `BELOW_20[n]` directly (since *Eleven, Twelve, Thirteen...* don't follow the tens rule!)",
        "**Watch out for zero chunks!** `1,000,005` has a middle chunk of `000`. Skip any chunk equal to `0` so you NEVER output `\"One Million Thousand Five\"`!",
        "**Handle `num == 0` upfront:** Everywhere else `0` means \"say nothing\", so check `if (num == 0) return \"Zero\";` as line 1."
      ],
      bruteForce: {
        approach:
          "Handle every magnitude tier (`Billion`, `Million`, `Thousand`, `Remainder`) with separate `if` blocks duplicating the hundreds/tens/ones conversion logic inline, and call `.trim().replaceAll(\"\\\\s+\", \" \")` at the end to fix stray spaces.",
        time: "O(1) (at most 4 three-digit groups)",
        space: "O(1)",
        code: `class Solution {
    private static final String[] BELOW_20 = {
        "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
        "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen",
        "Sixteen", "Seventeen", "Eighteen", "Nineteen"
    };
    private static final String[] TENS = {
        "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"
    };

    public String numberToWords(int num) {
        if (num == 0) return "Zero";
        String res = "";
        if (num >= 1_000_000_000) {
            res += convertUnder1000(num / 1_000_000_000) + " Billion ";
            num %= 1_000_000_000;
        }
        if (num >= 1_000_000) {
            res += convertUnder1000(num / 1_000_000) + " Million ";
            num %= 1_000_000;
        }
        if (num >= 1_000) {
            res += convertUnder1000(num / 1_000) + " Thousand ";
            num %= 1_000;
        }
        if (num > 0) {
            res += convertUnder1000(num);
        }
        return res.trim().replaceAll("\\\\s+", " ");
    }

    private String convertUnder1000(int n) {
        String s = "";
        if (n >= 100) { s += BELOW_20[n / 100] + " Hundred "; n %= 100; }
        if (n >= 20) { s += TENS[n / 10] + " "; n %= 10; }
        if (n > 0) { s += BELOW_20[n]; }
        return s.trim();
    }
}`
      },
      optimal: {
        approach:
          "Use three clean lookup arrays (`BELOW_20`, `TENS`, `THOUSANDS`) and a single zero-whitespace-bug `convertChunk(int n)` helper built with `StringBuilder`. Extract 3-digit chunks from right to left (`num % 1000`), skip chunks equal to `0`, store non-empty group strings in a `String[4]` array, and join them from highest group down with exact single spaces — zero regex cleanup needed!",
        time: "O(1) (at most 4 groups, bounded output length)",
        space: "O(1)",
        code: `class Solution {
    private static final String[] BELOW_20 = {
        "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
        "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen",
        "Sixteen", "Seventeen", "Eighteen", "Nineteen"
    };
    private static final String[] TENS = {
        "", "", "Twenty", "Thirty", "Forty", "Fifty",
        "Sixty", "Seventy", "Eighty", "Ninety"
    };
    private static final String[] THOUSANDS = {
        "", "Thousand", "Million", "Billion"
    };

    public String numberToWords(int num) {
        if (num == 0) return "Zero";

        String[] parts = new String[4];
        int group = 0;
        while (num > 0) {
            int chunk = num % 1000;
            if (chunk != 0) {
                StringBuilder chunkWords = new StringBuilder(convertChunk(chunk));
                if (group > 0) {
                    chunkWords.append(' ').append(THOUSANDS[group]);
                }
                parts[group] = chunkWords.toString();
            }
            num /= 1000;
            group++;
        }

        StringBuilder result = new StringBuilder();
        for (int i = group - 1; i >= 0; i--) {
            if (parts[i] != null) {
                if (result.length() > 0) result.append(' ');
                result.append(parts[i]);
            }
        }
        return result.toString();
    }

    private String convertChunk(int n) {
        StringBuilder sb = new StringBuilder();
        if (n >= 100) {
            sb.append(BELOW_20[n / 100]).append(" Hundred");
            n %= 100;
            if (n > 0) sb.append(' ');
        }
        if (n >= 20) {
            sb.append(TENS[n / 10]);
            n %= 10;
            if (n > 0) sb.append(' ').append(BELOW_20[n]);
        } else if (n > 0) {
            sb.append(BELOW_20[n]);
        }
        return sb.toString();
    }
}`
      },
      whyThisPattern: {
        removes:
          "Chunking by `1000` with a reusable `convertChunk` helper removes duplicated magnitude logic, and joining non-null `parts[]` with explicit single-space guards removes fragile `trim()`/`replaceAll()` spacing hacks.",
        alternatives: [
          "**Recursive helper `helper(int num)`:** Very popular and short — splits on `10`, `20`, `100`, `1000`, `1_000_000`, `1_000_000_000`. Equally `O(1)` time and space; the iterative chunk loop makes zero-chunk skipping and spacing slightly easier to trace.",
          "**No `'and'` in output:** Remember US/LeetCode style writes `\"One Hundred Five\"`, NOT `\"One Hundred and Five\"`."
        ],
        honestNote:
          "This \"Hard\" problem isn't algorithmically tricky — it tests **clean decomposition and attention to detail** (exact spelling, zero chunks, teens `10..19`, and spotless single spacing)."
      },
      dryRun: {
        setup: "Trace on `num = 1000019` (`1,000,019`).",
        columns: ["group", "chunk = num % 1000", "THOUSANDS[group]", "parts[group]", "next num"],
        rows: [
          ["0", "19", "\"\"", "\"Nineteen\"", "1000"],
          ["1", "0", "\"Thousand\"", "`null` (skipped!)", "1"],
          ["2", "1", "\"Million\"", "\"One Million\"", "0"]
        ],
        result: "Joining `parts[2]`, skipping `parts[1]`, then `parts[0]` returns `\"One Million Nineteen\"`."
      },
      edgeCases: [
        "`num = 0` → early return `\"Zero\"`.",
        "Exact multiples of 100 or 1000 (e.g., `100`, `1000`, `1000000`) → zero remainders produce no trailing spaces or bogus `\"Thousand\"`.",
        "`Integer.MAX_VALUE` (`2147483647`) → `\"Two Billion One Hundred Forty Seven Million Four Hundred Eighty Three Thousand Six Hundred Forty Seven\"`."
      ],
      commonMistake:
        "Misspelling **`\"Forty\"`** as `\"Fourty\"` or **`\"Ninety\"`** as `\"Ninty\"`, forgetting to skip `chunk == 0` (emitting `\"One Million Thousand\"`), or leaving double/trailing spaces around zero tens/ones."
    }
  ]
};
