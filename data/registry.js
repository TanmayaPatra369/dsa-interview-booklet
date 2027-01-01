/* ==========================================================================
   Chapter Registry — Master Metadata for All 18 Chapters (400 Questions)
   Each chapter data file attaches its content to window.BOOK_CHAPTERS[num].
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_REGISTRY = [
  { number: 1,  file: "01-arrays.js",            title: "Arrays and Hashing",                                              shortTitle: "Arrays & Hashing",     range: "1–40",    total: 40, easy: 22, medium: 15, hard: 3 },
  { number: 2,  file: "02-two-pointers.js",      title: "Two Pointers",                                                    shortTitle: "Two Pointers",         range: "41–70",   total: 30, easy: 14, medium: 14, hard: 2 },
  { number: 3,  file: "03-sliding-window.js",    title: "Sliding Window",                                                  shortTitle: "Sliding Window",       range: "71–98",   total: 28, easy: 9,  medium: 16, hard: 3 },
  { number: 4,  file: "04-prefix-sum.js",        title: "Prefix Sum",                                                      shortTitle: "Prefix Sum",           range: "99–120",  total: 22, easy: 9,  medium: 11, hard: 2 },
  { number: 5,  file: "05-binary-search.js",     title: "Binary Search",                                                   shortTitle: "Binary Search",        range: "121–148", total: 28, easy: 10, medium: 15, hard: 3 },
  { number: 6,  file: "06-sorting-intervals.js", title: "Sorting and Intervals",                                           shortTitle: "Sorting & Intervals",  range: "149–168", total: 20, easy: 9,  medium: 9,  hard: 2 },
  { number: 7,  file: "07-strings.js",           title: "Strings",                                                         shortTitle: "Strings",              range: "169–188", total: 20, easy: 12, medium: 7,  hard: 1 },
  { number: 8,  file: "08-linked-lists.js",      title: "Linked Lists",                                                    shortTitle: "Linked Lists",         range: "189–212", total: 24, easy: 11, medium: 11, hard: 2 },
  { number: 9,  file: "09-stack.js",             title: "Stack and Monotonic Stack",                                       shortTitle: "Stack",                range: "213–236", total: 24, easy: 10, medium: 11, hard: 3 },
  { number: 10, file: "10-queue-deque.js",       title: "Queue and Deque",                                                 shortTitle: "Queue & Deque",        range: "237–246", total: 10, easy: 5,  medium: 4,  hard: 1 },
  { number: 11, file: "11-backtracking.js",      title: "Recursion and Backtracking",                                      shortTitle: "Backtracking",         range: "247–268", total: 22, easy: 6,  medium: 13, hard: 3 },
  { number: 12, file: "12-binary-trees.js",      title: "Binary Trees",                                                    shortTitle: "Binary Trees",         range: "269–300", total: 32, easy: 15, medium: 14, hard: 3 },
  { number: 13, file: "13-bst.js",               title: "Binary Search Trees",                                             shortTitle: "BST",                  range: "301–312", total: 12, easy: 5,  medium: 6,  hard: 1 },
  { number: 14, file: "14-heap.js",              title: "Heap / Priority Queue",                                           shortTitle: "Heap / PQ",            range: "313–330", total: 18, easy: 5,  medium: 10, hard: 3 },
  { number: 15, file: "15-greedy.js",            title: "Greedy",                                                          shortTitle: "Greedy",               range: "331–346", total: 16, easy: 6,  medium: 8,  hard: 2 },
  { number: 16, file: "16-tries.js",             title: "Tries",                                                           shortTitle: "Tries",                range: "347–354", total: 8,  easy: 2,  medium: 5,  hard: 1 },
  { number: 17, file: "17-graphs.js",            title: "Graphs (Topological Sort, Union-Find, Dijkstra)",                 shortTitle: "Graphs",               range: "355–378", total: 24, easy: 4,  medium: 17, hard: 3 },
  { number: 18, file: "18-dp.js",                title: "Dynamic Programming",                                             shortTitle: "Dynamic Programming",  range: "379–400", total: 22, easy: 6,  medium: 14, hard: 2 }
];
