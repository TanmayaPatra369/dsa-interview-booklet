# The Pattern-Based DSA Interview Booklet

A static, printed-book-style website containing **400 curated software engineering interview questions** organized into **18 coding patterns** — with simple explanations, honest pattern comparisons, dry runs, edge cases, and clean **Java** solutions.

**Live Demo:** [https://tanmayapatra369.github.io/dsa-interview-booklet/](https://tanmayapatra369.github.io/dsa-interview-booklet/)

## Features
- **Printed-book layout:** Hardbound cover page, Table of Contents, chapter openers with reusable Java templates, cream paper background, serif headings, and page numbers.
- **Responsive reading:** Two-page spread on desktop with a center spine shadow; clean single-page layout on mobile.
- **Think first, reveal second:** Coaching hints and full solutions stay hidden until clicked.
- **Structured 8-section walkthrough per question:** Problem statement/example/constraints, how to think, brute force, optimal (or honest "already optimal" note), why this pattern, aligned dry-run table, edge cases, and common mistake.
- **Zero-dependency tooling:** Offline Java syntax highlighting, copy button, sidebar search & filters (difficulty, pattern, status), arrow-key navigation, **Solved / Revise** checkboxes with progress bar (`localStorage`), and **Dark Mode**.
- **Works everywhere:** Pure HTML, CSS, and JavaScript — no server, bundler, or build step required. Just open `index.html`.

## Chapters (400 Questions — 160 Easy, 200 Medium, 40 Hard)

| # | Chapter | Questions | Range | Easy | Medium | Hard |
|--:|---------|----------:|-------|-----:|-------:|-----:|
| 1 | Arrays and Hashing | 40 | 1–40 | 22 | 15 | 3 |
| 2 | Two Pointers | 30 | 41–70 | 14 | 14 | 2 |
| 3 | Sliding Window | 28 | 71–98 | 9 | 16 | 3 |
| 4 | Prefix Sum | 22 | 99–120 | 9 | 11 | 2 |
| 5 | Binary Search | 28 | 121–148 | 10 | 15 | 3 |
| 6 | Sorting and Intervals | 20 | 149–168 | 9 | 9 | 2 |
| 7 | Strings | 20 | 169–188 | 12 | 7 | 1 |
| 8 | Linked Lists | 24 | 189–212 | 11 | 11 | 2 |
| 9 | Stack and Monotonic Stack | 24 | 213–236 | 10 | 11 | 3 |
| 10 | Queue and Deque | 10 | 237–246 | 5 | 4 | 1 |
| 11 | Recursion and Backtracking | 22 | 247–268 | 6 | 13 | 3 |
| 12 | Binary Trees | 32 | 269–300 | 15 | 14 | 3 |
| 13 | Binary Search Trees | 12 | 301–312 | 5 | 6 | 1 |
| 14 | Heap / Priority Queue | 18 | 313–330 | 5 | 10 | 3 |
| 15 | Greedy | 16 | 331–346 | 6 | 8 | 2 |
| 16 | Tries | 8 | 347–354 | 2 | 5 | 1 |
| 17 | Graphs (Topo Sort, Union-Find, Dijkstra) | 24 | 355–378 | 4 | 17 | 3 |
| 18 | Dynamic Programming | 22 | 379–400 | 6 | 14 | 2 |
| | **Total** | **400** | **1–400** | **160** | **200** | **40** |

## Project Structure

```text
dsa-interview-booklet/
├── index.html          # Booklet shell and script loader
├── styles.css          # Printed-book theme, spreads, responsive layout, dark mode
├── app.js              # Navigation, filters, Java highlighter, progress tracking
├── .nojekyll           # Serve raw static files on GitHub Pages
└── data/
    ├── registry.js     # Master metadata for all 18 chapters
    ├── 01-arrays.js    # Chapter 1 (Q1–Q40)
    ├── ...
    └── 18-dp.js        # Chapter 18 (Q379–Q400)
```

## Run Locally
Clone or download this repository and open `index.html` directly in any modern browser.
