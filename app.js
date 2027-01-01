/* ==========================================================================
   The Pattern-Based DSA Interview Booklet — Application Logic
   Zero external dependencies. Runs directly via file:// with no server.
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "dsa_interview_booklet_v1";

  const defaultState = {
    solved: {},       // { [questionId]: true }
    revise: {},       // { [questionId]: true }
    darkMode: false,
    lastSpreadId: "cover"
  };

  let state = loadState();
  let revealedSolutions = {}; // session-only so thinking stays fresh per visit
  let revealedHints = {};
  let activeTabs = {};        // { [questionId]: 'brute' | 'optimal' | 'why' }
  let expandedChapters = { 1: true };

  let filters = {
    search: "",
    difficulty: "all",
    pattern: "all",
    status: "all"
  };

  let spreads = [];
  let currentSpreadIndex = 0;
  let flipTimer = null;

  // DOM Elements
  const appShell = document.querySelector(".app-shell");
  const sidebarToggleBtn = document.getElementById("sidebarToggleBtn");
  const sidebarCloseBtn = document.getElementById("sidebarCloseBtn");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const homeBtn = document.getElementById("homeBtn");
  const tocJumpBtn = document.getElementById("tocJumpBtn");
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const themeIcon = document.getElementById("themeIcon");
  const searchInput = document.getElementById("searchInput");
  const difficultyFilter = document.getElementById("difficultyFilter");
  const patternFilter = document.getElementById("patternFilter");
  const statusChips = document.querySelectorAll(".chip[data-status]");
  const filterMatchCount = document.getElementById("filterMatchCount");
  const sidebarTree = document.getElementById("sidebarTree");
  const bookContainer = document.getElementById("bookContainer");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const spreadLabel = document.getElementById("spreadLabel");
  const progressText = document.getElementById("progressText");
  const reviseCountText = document.getElementById("reviseCountText");
  const progressBarFill = document.getElementById("progressBarFill");
  const progressBarTrack = document.getElementById("progressBarTrack");
  const toastEl = document.getElementById("toast");

  // ---------- Persistence ----------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      const parsed = JSON.parse(raw);
      return {
        solved: parsed.solved && typeof parsed.solved === "object" ? parsed.solved : {},
        revise: parsed.revise && typeof parsed.revise === "object" ? parsed.revise : {},
        darkMode: Boolean(parsed.darkMode),
        lastSpreadId: typeof parsed.lastSpreadId === "string" ? parsed.lastSpreadId : "cover"
      };
    } catch {
      return { ...defaultState };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }

  // ---------- Safe HTML escaping ----------
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Simple inline formatter: supports `code`, **bold**, and *italic* safely
  function formatInline(text) {
    let html = escapeHtml(text);
    const codeSpans = [];
    html = html.replace(/`([^`]+)`/g, (_, code) => {
      const idx = codeSpans.length;
      codeSpans.push(`<code>${code}</code>`);
      return `\u0000CODE${idx}\u0000`;
    });
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/(^|[^*\w])\*([^*\n]+)\*(?=[^*\w]|$)/g, "$1<em>$2</em>");
    html = html.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeSpans[Number(idx)]);
    return html;
  }

  // ---------- Offline Java Syntax Highlighter ----------
  const JAVA_KEYWORDS = new Set([
    "abstract", "assert", "boolean", "break", "byte", "case", "catch", "char",
    "class", "const", "continue", "default", "do", "double", "else", "enum",
    "extends", "final", "finally", "float", "for", "goto", "if", "implements",
    "import", "instanceof", "int", "interface", "long", "native", "new", "null",
    "package", "private", "protected", "public", "return", "short", "static",
    "strictfp", "super", "switch", "synchronized", "this", "throw", "throws",
    "transient", "true", "false", "try", "void", "volatile", "while", "var"
  ]);

  const JAVA_TYPES = new Set([
    "String", "Integer", "Long", "Double", "Float", "Boolean", "Character", "Byte", "Short",
    "Object", "Arrays", "Collections", "Math", "System", "StringBuilder", "StringBuffer",
    "List", "ArrayList", "LinkedList", "Map", "HashMap", "LinkedHashMap", "TreeMap",
    "Set", "HashSet", "LinkedHashSet", "TreeSet", "Queue", "Deque", "ArrayDeque",
    "PriorityQueue", "Stack", "ListNode", "TreeNode", "Node", "TrieNode", "Optional",
    "Pair", "Comparator", "Iterator", "Random"
  ]);

  function highlightJava(code) {
    const src = String(code ?? "").replace(/\r\n/g, "\n");
    let out = "";
    let i = 0;
    const n = src.length;

    while (i < n) {
      const ch = src[i];
      const next = src[i + 1];

      // Single-line comment
      if (ch === "/" && next === "/") {
        let j = i + 2;
        while (j < n && src[j] !== "\n") j++;
        out += `<span class="tok-com">${escapeHtml(src.slice(i, j))}</span>`;
        i = j;
        continue;
      }

      // Multi-line comment
      if (ch === "/" && next === "*") {
        let j = i + 2;
        while (j < n && !(src[j] === "*" && src[j + 1] === "/")) j++;
        j = Math.min(n, j + 2);
        out += `<span class="tok-com">${escapeHtml(src.slice(i, j))}</span>`;
        i = j;
        continue;
      }

      // String literal
      if (ch === '"') {
        let j = i + 1;
        while (j < n) {
          if (src[j] === "\\" && j + 1 < n) {
            j += 2;
            continue;
          }
          if (src[j] === '"') {
            j++;
            break;
          }
          j++;
        }
        out += `<span class="tok-str">${escapeHtml(src.slice(i, j))}</span>`;
        i = j;
        continue;
      }

      // Char literal
      if (ch === "'") {
        let j = i + 1;
        while (j < n) {
          if (src[j] === "\\" && j + 1 < n) {
            j += 2;
            continue;
          }
          if (src[j] === "'") {
            j++;
            break;
          }
          j++;
        }
        out += `<span class="tok-str">${escapeHtml(src.slice(i, j))}</span>`;
        i = j;
        continue;
      }

      // Annotation
      if (ch === "@" && /[A-Za-z_]/.test(next || "")) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(src[j])) j++;
        out += `<span class="tok-ann">${escapeHtml(src.slice(i, j))}</span>`;
        i = j;
        continue;
      }

      // Number
      if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_]/.test(src[i - 1]))) {
        let j = i + 1;
        while (j < n && /[0-9A-Fa-fxX_lLfFdD.]/.test(src[j])) j++;
        out += `<span class="tok-num">${escapeHtml(src.slice(i, j))}</span>`;
        i = j;
        continue;
      }

      // Identifier / Keyword / Type / Method call
      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(src[j])) j++;
        const word = src.slice(i, j);
        let k = j;
        while (k < n && src[k] === " ") k++;

        if (JAVA_KEYWORDS.has(word)) {
          out += `<span class="tok-kw">${escapeHtml(word)}</span>`;
        } else if (JAVA_TYPES.has(word)) {
          out += `<span class="tok-type">${escapeHtml(word)}</span>`;
        } else if (src[k] === "(") {
          out += `<span class="tok-fn">${escapeHtml(word)}</span>`;
        } else {
          out += escapeHtml(word);
        }
        i = j;
        continue;
      }

      out += escapeHtml(ch);
      i++;
    }
    return out;
  }

  function renderCodeBlock(title, javaCode) {
    return `
      <div class="code-card">
        <div class="code-card-head">
          <span>${escapeHtml(title)}</span>
          <button type="button" class="copy-btn" data-copy-code="1">Copy</button>
        </div>
        <pre><code>${highlightJava(javaCode)}</code></pre>
      </div>
    `;
  }

  // ---------- Toast ----------
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
  }

  // ---------- Copy to Clipboard (works on file:// too) ----------
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        () => showToast("Java code copied"),
        () => fallbackCopy(text)
      );
      return;
    }
    fallbackCopy(text);
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("Java code copied");
    } catch {
      showToast("Select code to copy manually");
    }
    document.body.removeChild(ta);
  }

  // ---------- Build Book Spreads & Index ----------
  function getRegistry() {
    return Array.isArray(window.BOOK_REGISTRY) ? window.BOOK_REGISTRY : [];
  }

  function getChapterData(chapterNum) {
    const store = window.BOOK_CHAPTERS || {};
    return store[chapterNum] || null;
  }

  function getAllWrittenQuestions() {
    const all = [];
    for (const meta of getRegistry()) {
      const ch = getChapterData(meta.number);
      if (ch && Array.isArray(ch.questions)) {
        for (const q of ch.questions) {
          all.push({ chapter: meta, question: q });
        }
      }
    }
    return all;
  }

  function buildSpreads() {
    spreads = [];
    let pageNo = 1;

    // 1. Cover (standalone hardcover)
    spreads.push({
      id: "cover",
      type: "cover",
      label: "Cover"
    });

    // 2. Front Matter Spread: TOC (left) + How to Use (right)
    spreads.push({
      id: "toc",
      type: "toc",
      leftPage: pageNo++,
      rightPage: pageNo++,
      label: "Contents & Guide"
    });

    // 3. Chapters & Questions
    for (const meta of getRegistry()) {
      const ch = getChapterData(meta.number);
      if (!ch || (!ch.intro && (!ch.questions || ch.questions.length === 0))) {
        continue;
      }

      if (ch.intro) {
        spreads.push({
          id: `ch-${meta.number}`,
          type: "chapter",
          chapter: meta,
          intro: ch.intro,
          leftPage: pageNo++,
          rightPage: pageNo++,
          label: `Chapter ${meta.number}: ${meta.shortTitle}`
        });
      }

      if (Array.isArray(ch.questions)) {
        for (const q of ch.questions) {
          spreads.push({
            id: `q-${q.number}`,
            type: "question",
            chapter: meta,
            question: q,
            leftPage: pageNo++,
            rightPage: pageNo++,
            label: `Q${q.number}: ${q.title}`
          });
        }
      }
    }
  }

  function populatePatternFilter() {
    patternFilter.innerHTML = `<option value="all">All Patterns</option>`;
    for (const meta of getRegistry()) {
      const opt = document.createElement("option");
      opt.value = String(meta.number);
      opt.textContent = `${meta.number}. ${meta.shortTitle}`;
      patternFilter.appendChild(opt);
    }
  }

  // ---------- Progress ----------
  function updateProgress() {
    const solvedCount = Object.values(state.solved).filter(Boolean).length;
    const reviseCount = Object.values(state.revise).filter(Boolean).length;
    const pct = Math.min(100, (solvedCount / 400) * 100);

    progressText.textContent = `${solvedCount} / 400 solved`;
    reviseCountText.textContent = `${reviseCount} to revise`;
    progressBarFill.style.width = `${pct}%`;
    progressBarTrack.setAttribute("aria-valuenow", String(solvedCount));
  }

  // ---------- Filtering & Sidebar ----------
  function matchesFilters(meta, q) {
    if (filters.difficulty !== "all" && q.difficulty !== filters.difficulty) return false;
    if (filters.pattern !== "all" && String(meta.number) !== filters.pattern) return false;

    const isSolved = Boolean(state.solved[q.number]);
    const isRevise = Boolean(state.revise[q.number]);
    if (filters.status === "solved" && !isSolved) return false;
    if (filters.status === "unsolved" && isSolved) return false;
    if (filters.status === "revise" && !isRevise) return false;

    const term = filters.search.trim().toLowerCase();
    if (term) {
      const hay = `${q.number} ${q.title} ${q.difficulty} ${meta.title} ${meta.shortTitle}`.toLowerCase();
      if (!hay.includes(term)) return false;
    }
    return true;
  }

  function renderSidebar() {
    const writtenTotal = getAllWrittenQuestions().length;
    const activeSpread = spreads[currentSpreadIndex];
    const activeId = activeSpread ? activeSpread.id : "cover";

    let matchedCount = 0;
    let html = `
      <div class="sb-static-links">
        <button type="button" class="sb-link ${activeId === "cover" ? "active" : ""}" data-jump="cover">
          <span>Cover Page</span>
        </button>
        <button type="button" class="sb-link ${activeId === "toc" ? "active" : ""}" data-jump="toc">
          <span>Table of Contents</span>
          <span class="sb-chapter-meta">18 ch.</span>
        </button>
      </div>
    `;

    const hasActiveFilter =
      filters.search.trim() !== "" ||
      filters.difficulty !== "all" ||
      filters.pattern !== "all" ||
      filters.status !== "all";

    let chaptersRendered = 0;

    for (const meta of getRegistry()) {
      const ch = getChapterData(meta.number);
      const questions = ch && Array.isArray(ch.questions) ? ch.questions : [];
      const filteredQs = questions.filter((q) => matchesFilters(meta, q));
      matchedCount += filteredQs.length;

      if (hasActiveFilter) {
        if (filters.pattern !== "all" && String(meta.number) !== filters.pattern) continue;
        if (filteredQs.length === 0 && filters.pattern === "all") continue;
      }

      chaptersRendered++;
      const isExpanded = hasActiveFilter || Boolean(expandedChapters[meta.number]);
      const solvedInCh = questions.filter((q) => state.solved[q.number]).length;
      const isChActive = activeId === `ch-${meta.number}`;

      html += `<div class="sb-chapter">`;
      html += `
        <button type="button" class="sb-chapter-head ${isChActive ? "active" : ""}" data-toggle-ch="${meta.number}">
          <span>${isExpanded ? "▾" : "▸"} ${meta.number}. ${escapeHtml(meta.shortTitle)}</span>
          <span class="sb-chapter-meta">${questions.length > 0 ? `${solvedInCh}/${questions.length}` : `(${meta.total})`}</span>
        </button>
      `;

      if (isExpanded) {
        if (ch && ch.intro) {
          html += `
            <ul class="sb-q-list">
              <li>
                <button type="button" class="sb-q-btn ${isChActive ? "active" : ""}" data-jump="ch-${meta.number}">
                  <span class="sb-q-num">§</span>
                  <span class="sb-q-title">Pattern Overview &amp; Template</span>
                </button>
              </li>
          `;
        } else {
          html += `<ul class="sb-q-list">`;
        }

        if (filteredQs.length > 0) {
          for (const q of filteredQs) {
            const isQActive = activeId === `q-${q.number}`;
            const isSolved = Boolean(state.solved[q.number]);
            const isRevise = Boolean(state.revise[q.number]);
            const diffClass = q.difficulty.toLowerCase();
            html += `
              <li>
                <button type="button" class="sb-q-btn ${isQActive ? "active" : ""}" data-jump="q-${q.number}">
                  <span class="sb-q-num">${q.number}</span>
                  <span class="dot-diff ${diffClass}" title="${escapeHtml(q.difficulty)}"></span>
                  <span class="sb-q-title" title="${escapeHtml(q.title)}">${escapeHtml(q.title)}</span>
                  <span class="sb-q-status">
                    ${isSolved ? `<span class="sb-mark-solved" title="Solved">✓</span>` : ""}
                    ${isRevise ? `<span class="sb-mark-revise" title="Revise">★</span>` : ""}
                  </span>
                </button>
              </li>
            `;
          }
        } else if (questions.length === 0) {
          html += `<li class="sb-upcoming-note">Coming soon — #${meta.range}</li>`;
        } else {
          html += `<li class="sb-upcoming-note">No matches in this chapter</li>`;
        }

        html += `</ul>`;
      }

      html += `</div>`;
    }

    if (chaptersRendered === 0) {
      html += `<div class="sb-empty">No questions match your current filters.</div>`;
    }

    sidebarTree.innerHTML = html;
    filterMatchCount.textContent = hasActiveFilter
      ? `Showing ${matchedCount} matching question${matchedCount === 1 ? "" : "s"}`
      : `Showing ${writtenTotal} written / 400 planned`;
  }

  // ---------- Render Spread Views ----------
  function renderCover() {
    const writtenCount = getAllWrittenQuestions().length;
    const solvedCount = Object.values(state.solved).filter(Boolean).length;
    const resumeId =
      state.lastSpreadId && state.lastSpreadId !== "cover" && spreads.some((s) => s.id === state.lastSpreadId)
        ? state.lastSpreadId
        : "toc";
    const resumeLabel = resumeId === "toc" ? "Open Contents" : "Continue Reading";

    return `
      <article class="book-cover" aria-label="Book Cover">
        <div class="cover-frame">
          <div>
            <div class="cover-eyebrow">Software Engineering Interview Edition</div>
            <div class="cover-ornament">— ✦ —</div>
            <h1 class="cover-title">The Pattern-Based DSA Interview Booklet</h1>
            <p class="cover-subtitle">Simple intuition, honest pattern comparisons, dry runs, and clean Java solutions.</p>
          </div>

          <div>
            <div class="cover-stats">
              <div class="cover-stat">
                <strong>400</strong>
                <span>Questions</span>
              </div>
              <div class="cover-stat">
                <strong>18</strong>
                <span>Patterns</span>
              </div>
              <div class="cover-stat">
                <strong>Java</strong>
                <span>Solutions</span>
              </div>
            </div>

            <div class="cover-actions">
              <button type="button" class="cover-btn primary" data-jump="${resumeId}">${resumeLabel}</button>
              <button type="button" class="cover-btn secondary" data-jump="ch-1">Start Chapter 1</button>
            </div>

            <div class="cover-edition">
              ${writtenCount >= 400 ? "Complete Edition" : "Draft Preview"} • ${writtenCount}/400 written • ${solvedCount} solved
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderToc(spread) {
    const writtenTotal = getAllWrittenQuestions().length;
    const solvedTotal = Object.values(state.solved).filter(Boolean).length;

    let tocItems = "";
    for (const meta of getRegistry()) {
      const ch = getChapterData(meta.number);
      const hasContent = Boolean(ch && (ch.intro || (ch.questions && ch.questions.length > 0)));
      const qCount = ch && Array.isArray(ch.questions) ? ch.questions.length : 0;
      const rightMeta = hasContent
        ? `<span class="toc-badge-ready">${qCount}/${meta.total}</span>`
        : `#${meta.range}`;

      tocItems += `
        <li class="toc-item ${hasContent ? "clickable" : "upcoming"}" ${hasContent ? `data-jump="ch-${meta.number}"` : ""}>
          <span class="toc-num">${String(meta.number).padStart(2, "0")}</span>
          <span class="toc-title">${escapeHtml(meta.title)}</span>
          <span class="toc-leader"></span>
          <span class="toc-meta">${rightMeta}</span>
        </li>
      `;
    }

    return `
      <div class="book-spread" aria-label="Contents and Reading Guide">
        <section class="book-page left">
          <div class="running-head">
            <span>Table of Contents</span>
            <span>Chapters I–XVIII</span>
          </div>
          <div class="page-body">
            <h1 class="serif-title">Contents</h1>
            <p class="serif-subtitle">400 curated questions ordered Easy → Medium → Hard inside each pattern.</p>
            <ul class="toc-list">${tocItems}</ul>
          </div>
          <div class="page-footer"><span>${spread.leftPage}</span></div>
        </section>

        <section class="book-page right">
          <div class="running-head">
            <span>How to Use This Booklet</span>
            <span>Coach's Note</span>
          </div>
          <div class="page-body">
            <h2 class="serif-title">Think First, Reveal Second</h2>
            <p class="book-prose">
              Every question opens on a dedicated two-page spread. The <strong>left page</strong> gives you the problem, example, constraints, and a collapsed hint. The <strong>right page</strong> hides the brute force, optimal solution, pattern reasoning, dry run, and edge cases until you click reveal.
            </p>

            <h3 class="section-heading">Recommended 4-Step Routine</h3>
            <ol class="book-list">
              <li>Read the left page and spend 5–10 minutes tracing the example by hand.</li>
              <li>Click <strong>Show Hint</strong> only if you feel stuck identifying what to notice.</li>
              <li>Write your own Java solution, then click <strong>Reveal Solutions</strong> on the right page.</li>
              <li>Always read the <strong>Why This Pattern</strong> tab — that is what lets you recognize unfamiliar interview questions.</li>
            </ol>

            <div class="callout">
              <strong class="callout-label">Booklet Mix</strong>
              160 Easy &nbsp;•&nbsp; 200 Medium &nbsp;•&nbsp; 40 Hard.<br />
              Each chapter only relies on concepts from itself or earlier chapters.
            </div>

            <div class="callout info">
              <strong class="callout-label">Your Progress (Saved Locally)</strong>
              Written so far: <strong>${writtenTotal} / 400</strong> questions.<br />
              Marked Solved: <strong>${solvedTotal} / 400</strong> &nbsp;•&nbsp; Saved automatically in your browser.
            </div>
          </div>
          <div class="page-footer"><span>${spread.rightPage}</span></div>
        </section>
      </div>
    `;
  }

  function renderChapterIntro(spread) {
    const { chapter: meta, intro } = spread;
    const chData = getChapterData(meta.number);
    const writtenCount = chData && Array.isArray(chData.questions) ? chData.questions.length : 0;

    const cluesHtml = (intro.clues || [])
      .map((clue) => `<li>${formatInline(clue)}</li>`)
      .join("");

    const tipsHtml = (intro.templateNotes || [])
      .map((note) => `<li>${formatInline(note)}</li>`)
      .join("");

    const firstQ = chData && chData.questions && chData.questions[0];

    return `
      <div class="book-spread" aria-label="Chapter ${meta.number} Overview">
        <section class="book-page left">
          <div class="running-head">
            <span>Chapter ${meta.number}</span>
            <span>${escapeHtml(meta.shortTitle)}</span>
          </div>
          <div class="page-body">
            <div class="chapter-kicker">Chapter ${meta.number} of 18</div>
            <h1 class="serif-title">${escapeHtml(meta.title)}</h1>
            <div class="chapter-stats-row">
              <span class="stat-pill">Questions #${meta.range}</span>
              <span class="stat-pill">${meta.easy} Easy</span>
              <span class="stat-pill">${meta.medium} Medium</span>
              <span class="stat-pill">${meta.hard} Hard</span>
            </div>

            <h3 class="section-heading">What This Pattern Is</h3>
            ${(intro.whatItIs || []).map((p) => `<p class="book-prose">${formatInline(p)}</p>`).join("")}

            <h3 class="section-heading">Clues That Point to This Pattern</h3>
            <ul class="book-list">${cluesHtml}</ul>

            ${firstQ ? `
              <div style="margin-top: 18px;">
                <button type="button" class="reveal-btn" data-jump="q-${firstQ.number}">
                  Start Question #${firstQ.number}: ${escapeHtml(firstQ.title)} →
                </button>
              </div>
            ` : ""}
          </div>
          <div class="page-footer"><span>${spread.leftPage}</span></div>
        </section>

        <section class="book-page right">
          <div class="running-head">
            <span>Reusable Java Template</span>
            <span>${escapeHtml(meta.shortTitle)}</span>
          </div>
          <div class="page-body">
            <h2 class="section-heading" style="margin-top:0;">Reusable Java Template</h2>
            <p class="book-prose">${formatInline(intro.templateSummary || "Keep this skeleton in muscle memory and adapt the inner check to each problem.")}</p>
            ${renderCodeBlock("Java Template", intro.javaTemplate || "")}

            ${tipsHtml ? `
              <h3 class="section-heading">Key Takeaways</h3>
              <ul class="book-list">${tipsHtml}</ul>
            ` : ""}

            <div class="callout info">
              <strong class="callout-label">Chapter Status</strong>
              ${writtenCount} of ${meta.total} questions are currently loaded in <code>data/${escapeHtml(meta.file)}</code>.
            </div>
          </div>
          <div class="page-footer"><span>${spread.rightPage}</span></div>
        </section>
      </div>
    `;
  }

  function renderDryRun(dryRun) {
    if (!dryRun) return "";
    let html = `<h3 class="section-heading">7. Dry Run of the Optimal Solution</h3>`;
    if (dryRun.setup) {
      html += `<p class="book-prose">${formatInline(dryRun.setup)}</p>`;
    }
    if (Array.isArray(dryRun.columns) && Array.isArray(dryRun.rows)) {
      html += `<table class="dry-run-table"><thead><tr>`;
      for (const col of dryRun.columns) {
        html += `<th>${escapeHtml(col)}</th>`;
      }
      html += `</tr></thead><tbody>`;
      for (const row of dryRun.rows) {
        html += `<tr>`;
        row.forEach((cell, idx) => {
          const isNote = idx === row.length - 1 && dryRun.lastColumnProse !== false;
          html += `<td class="${isNote ? "note-col" : ""}">${formatInline(cell)}</td>`;
        });
        html += `</tr>`;
      }
      html += `</tbody></table>`;
    }
    if (dryRun.result) {
      html += `<p class="book-prose"><strong>Result:</strong> ${formatInline(dryRun.result)}</p>`;
    }
    return html;
  }

  function getQuestionLink(qNum) {
    const store = window.BOOK_LINKS || {};
    return store[qNum] || store[String(qNum)] || null;
  }

  function renderLeetCodeBadge(q) {
    const link = getQuestionLink(q.number);
    if (!link || !link.lcUrl) return "";
    if (link.lcNum !== null && link.lcNum !== undefined) {
      return `<a class="lc-link-btn" href="${escapeHtml(link.lcUrl)}" target="_blank" rel="noopener noreferrer" title="Open LeetCode Question ${escapeHtml(link.lcNum)}: ${escapeHtml(q.title)}">LeetCode <span class="lc-num">#${escapeHtml(link.lcNum)}</span> <span aria-hidden="true">↗</span></a>`;
    }
    const label = link.site ? escapeHtml(link.site) : "Practice";
    return `<a class="lc-link-btn practice" href="${escapeHtml(link.lcUrl)}" target="_blank" rel="noopener noreferrer" title="Open ${label}: ${escapeHtml(q.title)}">${label} <span aria-hidden="true">↗</span></a>`;
  }

  function renderVideoPanel(q, isActive) {
    const link = getQuestionLink(q.number);
    const searchQuery = encodeURIComponent(`${q.title} leetcode striver neetcode`);
    const searchUrl = `https://www.youtube.com/results?search_query=${searchQuery}`;

    if (link && link.ytId) {
      const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(link.ytId)}`;
      const embedUrl = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(link.ytId)}?rel=0&modestbranding=1`;
      const channel = link.ytChannel || "YouTube";
      const ytTitle = link.ytTitle || `${q.title} — Video Explanation`;
      const iframeHtml = isActive
        ? `<iframe src="${embedUrl}" title="${escapeHtml(ytTitle)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
        : "";
      return `
        <div class="tab-panel ${isActive ? "active" : ""}" data-tab-panel="video">
          <div class="video-card">
            <div class="video-card-head">
              <span class="video-channel"><span class="video-channel-dot" aria-hidden="true"></span>${escapeHtml(channel)}</span>
              <a class="video-ext-link" href="${watchUrl}" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>
            </div>
            <div class="video-frame-wrap">${iframeHtml}</div>
            <div class="video-title-bar">${escapeHtml(ytTitle)}</div>
          </div>
          <p class="book-prose" style="font-size:0.86rem;color:var(--ink-muted);">
            If playback is blocked inside the page (some creators disable embedding, or when opening via <code>file://</code>), click <strong>Watch on YouTube ↗</strong> above to open it directly.
          </p>
        </div>
      `;
    }

    return `
      <div class="tab-panel ${isActive ? "active" : ""}" data-tab-panel="video">
        <div class="video-fallback-box">
          <p>No pre-verified embed was linked for <strong>#${q.number} ${escapeHtml(q.title)}</strong> yet. Find a walkthrough from Striver, NeetCode, or LeetCode directly on YouTube.</p>
          <a class="video-search-btn" href="${searchUrl}" target="_blank" rel="noopener noreferrer">Search on YouTube ↗</a>
        </div>
      </div>
    `;
  }

  function renderQuestionSpread(spread) {
    const { chapter: meta, question: q } = spread;
    const isSolved = Boolean(state.solved[q.number]);
    const isRevise = Boolean(state.revise[q.number]);
    const diffClass = q.difficulty.toLowerCase();
    const isHintShown = Boolean(revealedHints[q.number]);
    const isSolShown = Boolean(revealedSolutions[q.number]);
    const activeTab = activeTabs[q.number] || "optimal";

    const constraintsHtml = (q.constraints || [])
      .map((c) => `<li>${formatInline(c)}</li>`)
      .join("");

    const howToThinkHtml = (q.howToThink || [])
      .map((step) => `<li>${formatInline(step)}</li>`)
      .join("");

    const edgeCasesHtml = (q.edgeCases || [])
      .map((e) => `<li>${formatInline(e)}</li>`)
      .join("");

    const brutePanel = `
      <div class="tab-panel ${activeTab === "brute" ? "active" : ""}" data-tab-panel="brute">
        <p class="book-prose">${formatInline(q.bruteForce.approach)}</p>
        ${q.bruteForce.alreadyOptimal ? `
          <div class="callout info">
            <strong class="callout-label">Already Optimal</strong>
            ${formatInline(q.bruteForce.alreadyOptimalNote || "The straightforward approach already achieves the best possible time complexity.")}
          </div>
        ` : ""}
        <div class="complexity-row">
          <span class="cx-pill"><strong>Time:</strong> ${formatInline(q.bruteForce.time)}</span>
          <span class="cx-pill"><strong>Space:</strong> ${formatInline(q.bruteForce.space)}</span>
        </div>
        ${renderCodeBlock("Java — Brute Force", q.bruteForce.code)}
      </div>
    `;

    const optimalPanel = `
      <div class="tab-panel ${activeTab === "optimal" ? "active" : ""}" data-tab-panel="optimal">
        ${q.optimal.sameAsBrute ? `
          <div class="callout info">
            <strong class="callout-label">Brute Force Is Already Optimal</strong>
            ${formatInline(q.optimal.note || "There is no asymptotically faster approach because we must examine/produce every element.")}
          </div>
        ` : `
          <p class="book-prose">${formatInline(q.optimal.approach)}</p>
          <div class="complexity-row">
            <span class="cx-pill"><strong>Time:</strong> ${formatInline(q.optimal.time)}</span>
            <span class="cx-pill"><strong>Space:</strong> ${formatInline(q.optimal.space)}</span>
          </div>
          ${renderCodeBlock("Java — Optimal", q.optimal.code)}
        `}
      </div>
    `;

    const whyPanel = `
      <div class="tab-panel ${activeTab === "why" ? "active" : ""}" data-tab-panel="why">
        <div class="callout">
          <strong class="callout-label">What Repeated Work / Difficulty This Removes</strong>
          ${formatInline(q.whyThisPattern.removes)}
        </div>
        <h4 class="section-heading">Why Alternatives Do Worse or Fail</h4>
        <ul class="book-list">
          ${(q.whyThisPattern.alternatives || []).map((a) => `<li>${formatInline(a)}</li>`).join("")}
        </ul>
        ${q.whyThisPattern.honestNote ? `
          <div class="callout info">
            <strong class="callout-label">Honest Alternative</strong>
            ${formatInline(q.whyThisPattern.honestNote)}
          </div>
        ` : ""}
      </div>
    `;

    const videoPanel = renderVideoPanel(q, activeTab === "video");

    const rightContent = isSolShown
      ? `
        <div class="sol-toolbar">
          <span class="chapter-kicker" style="margin:0;">4–8. Solution &amp; Walkthrough</span>
          <button type="button" class="hide-sol-btn" data-hide-sol="${q.number}">Hide Solutions</button>
        </div>

        <div class="tabs" role="tablist" aria-label="Solution sections">
          <button type="button" class="tab-btn ${activeTab === "brute" ? "active" : ""}" role="tab" aria-selected="${activeTab === "brute"}" data-tab-q="${q.number}" data-tab="brute">Brute Force</button>
          <button type="button" class="tab-btn ${activeTab === "optimal" ? "active" : ""}" role="tab" aria-selected="${activeTab === "optimal"}" data-tab-q="${q.number}" data-tab="optimal">Optimal</button>
          <button type="button" class="tab-btn ${activeTab === "why" ? "active" : ""}" role="tab" aria-selected="${activeTab === "why"}" data-tab-q="${q.number}" data-tab="why">Why This Pattern</button>
          <button type="button" class="tab-btn ${activeTab === "video" ? "active" : ""}" role="tab" aria-selected="${activeTab === "video"}" data-tab-q="${q.number}" data-tab="video">Video</button>
        </div>

        ${brutePanel}
        ${optimalPanel}
        ${whyPanel}
        ${videoPanel}

        ${renderDryRun(q.dryRun)}

        <h3 class="section-heading">8. Edge Cases &amp; Common Mistake</h3>
        <ul class="book-list">${edgeCasesHtml}</ul>
        <div class="callout warn">
          <strong class="callout-label">Common Mistake</strong>
          ${formatInline(q.commonMistake)}
        </div>
      `
      : `
        <div class="solution-gate">
          <div class="gate-icon" aria-hidden="true">❧</div>
          <h3 class="gate-title">Solutions Hidden</h3>
          <p class="gate-desc">
            Try outlining your brute-force and optimal approach in Java first. When you are ready, reveal the code tabs, pattern comparison, dry run, and edge cases.
          </p>
          <button type="button" class="reveal-btn" data-reveal-sol="${q.number}">Reveal Solutions</button>
        </div>
      `;

    return `
      <div class="book-spread" aria-label="Question ${q.number}: ${escapeHtml(q.title)}">
        <section class="book-page left">
          <div class="running-head">
            <span>Ch. ${meta.number} • ${escapeHtml(meta.shortTitle)}</span>
            <span>Question ${q.number} of 400</span>
          </div>
          <div class="page-body">
            <div class="q-header">
              <div class="q-title-wrap">
                <div class="q-meta-line">
                  <span class="q-num-badge">#${q.number}</span>
                  <span class="diff-badge ${diffClass}">${escapeHtml(q.difficulty)}</span>
                  ${renderLeetCodeBadge(q)}
                </div>
                <h1 class="q-title">${escapeHtml(q.title)}</h1>
              </div>
            </div>

            <div class="q-checks">
              <label class="check-label solved ${isSolved ? "is-checked" : ""}">
                <input type="checkbox" data-check-solved="${q.number}" ${isSolved ? "checked" : ""} />
                Solved
              </label>
              <label class="check-label revise ${isRevise ? "is-checked" : ""}">
                <input type="checkbox" data-check-revise="${q.number}" ${isRevise ? "checked" : ""} />
                Revise
              </label>
            </div>

            <h3 class="section-heading">2. Problem Statement</h3>
            <p class="book-prose">${formatInline(q.statement)}</p>

            <div class="example-box">
              <span class="ex-label">Example</span>${escapeHtml(q.example)}
            </div>

            <h4 class="section-heading">Constraints</h4>
            <ul class="book-list">${constraintsHtml}</ul>

            <h3 class="section-heading">3. How to Think</h3>
            <button type="button" class="hint-toggle-btn" data-toggle-hint="${q.number}">
              ${isHintShown ? "▾ Hide Coaching Hint" : "▸ Show Coaching Hint"}
            </button>
            ${isHintShown ? `
              <div class="hint-panel">
                <ul class="book-list" style="margin:0;">${howToThinkHtml}</ul>
              </div>
            ` : ""}
          </div>
          <div class="page-footer"><span>${spread.leftPage}</span></div>
        </section>

        <section class="book-page right">
          <div class="running-head">
            <span>#${q.number} ${escapeHtml(q.title)}</span>
            <span>Solutions</span>
          </div>
          <div class="page-body">
            ${rightContent}
          </div>
          <div class="page-footer"><span>${spread.rightPage}</span></div>
        </section>
      </div>
    `;
  }

  function getSpreadHtml(spread) {
    if (!spread) return "";
    if (spread.type === "cover") return renderCover();
    if (spread.type === "toc") return renderToc(spread);
    if (spread.type === "chapter") return renderChapterIntro(spread);
    if (spread.type === "question") return renderQuestionSpread(spread);
    return "";
  }

  function syncChromeForSpread(spread) {
    if (spread.type === "question") {
      expandedChapters[spread.chapter.number] = true;
    }
    prevBtn.disabled = currentSpreadIndex <= 0;
    nextBtn.disabled = currentSpreadIndex >= spreads.length - 1;
    spreadLabel.textContent = spread.label;
    state.lastSpreadId = spread.id;
    saveState();
    renderSidebar();
  }

  function cancelActiveFlip() {
    if (flipTimer !== null) {
      clearTimeout(flipTimer);
      flipTimer = null;
    }
  }

  function renderCurrentSpread() {
    cancelActiveFlip();
    const spread = spreads[currentSpreadIndex];
    if (!spread) return;
    bookContainer.innerHTML = getSpreadHtml(spread);
    syncChromeForSpread(spread);
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function isSinglePageViewport() {
    return window.matchMedia && window.matchMedia("(max-width: 900px)").matches;
  }

  function extractPagesFromHtml(html) {
    const temp = document.createElement("div");
    temp.innerHTML = html;
    const spreadEl = temp.querySelector(".book-spread");
    const leftEl = spreadEl ? spreadEl.querySelector(".book-page.left") : null;
    const rightEl = spreadEl ? spreadEl.querySelector(".book-page.right") : null;
    return {
      leftHtml: leftEl ? leftEl.outerHTML : "",
      rightHtml: rightEl ? rightEl.outerHTML : ""
    };
  }

  function navigateToSpread(nextIdx) {
    if (nextIdx < 0 || nextIdx >= spreads.length || nextIdx === currentSpreadIndex) return;

    const oldIdx = currentSpreadIndex;
    const oldSpread = spreads[oldIdx];
    const newSpread = spreads[nextIdx];
    const goingForward = nextIdx > oldIdx;

    // If a flip was already running, grab the currently committed spread HTML cleanly
    const wasFlipping = flipTimer !== null;
    cancelActiveFlip();

    const oldHtml = wasFlipping ? getSpreadHtml(oldSpread) : bookContainer.innerHTML;
    const newHtml = getSpreadHtml(newSpread);

    currentSpreadIndex = nextIdx;
    syncChromeForSpread(newSpread);
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Reduced motion fallback
    if (prefersReducedMotion()) {
      bookContainer.innerHTML = newHtml;
      return;
    }

    // Cover <-> Open Book transition
    if (oldSpread.type === "cover" || newSpread.type === "cover") {
      bookContainer.innerHTML = newHtml;
      const target = bookContainer.firstElementChild;
      if (target) {
        target.classList.add(oldSpread.type === "cover" ? "cover-open-in" : "cover-close-in");
      }
      return;
    }

    // Mobile single-page turnover
    if (isSinglePageViewport()) {
      bookContainer.innerHTML = newHtml;
      const target = bookContainer.querySelector(".book-spread");
      if (target) {
        target.classList.add(goingForward ? "mobile-turn-next" : "mobile-turn-prev");
      }
      return;
    }

    // Desktop realistic 3D two-page book leaf turnover (uniform equal-sized pages)
    const oldPages = extractPagesFromHtml(oldHtml);
    const newPages = extractPagesFromHtml(newHtml);
    if (!oldPages.leftHtml || !oldPages.rightHtml || !newPages.leftHtml || !newPages.rightHtml) {
      bookContainer.innerHTML = newHtml;
      return;
    }

    const dirClass = goingForward ? "flip-forward" : "flip-backward";
    const underLeft = goingForward ? oldPages.leftHtml : newPages.leftHtml;
    const underRight = goingForward ? newPages.rightHtml : oldPages.rightHtml;
    const leafFront = goingForward ? oldPages.rightHtml : oldPages.leftHtml;
    const leafBack = goingForward ? newPages.leftHtml : oldPages.rightHtml;

    bookContainer.innerHTML = `
      <div class="book-flip-stage ${dirClass}" aria-hidden="true">
        <div class="flip-under-page left">
          ${underLeft}
          <div class="flip-under-shadow"></div>
        </div>
        <div class="flip-under-page right">
          ${underRight}
          <div class="flip-under-shadow"></div>
        </div>
        <div class="flip-leaf">
          <div class="flip-face front">${leafFront}</div>
          <div class="flip-face back">${leafBack}</div>
        </div>
      </div>
    `;

    flipTimer = setTimeout(() => {
      flipTimer = null;
      bookContainer.innerHTML = getSpreadHtml(spreads[currentSpreadIndex]);
    }, 630);
  }

  function jumpToSpread(id) {
    const idx = spreads.findIndex((s) => s.id === id);
    if (idx === -1) return;
    closeMobileSidebar();
    navigateToSpread(idx);
  }

  function stepSpread(delta) {
    navigateToSpread(currentSpreadIndex + delta);
  }

  // ---------- Theme & Sidebar ----------
  function applyTheme() {
    if (state.darkMode) {
      document.documentElement.setAttribute("data-theme", "dark");
      themeIcon.textContent = "☀";
      themeToggleBtn.setAttribute("title", "Switch to Cream Paper Mode");
    } else {
      document.documentElement.removeAttribute("data-theme");
      themeIcon.textContent = "☾";
      themeToggleBtn.setAttribute("title", "Switch to Dark Mode");
    }
  }

  function isMobileViewport() {
    return window.matchMedia("(max-width: 1020px)").matches;
  }

  function closeMobileSidebar() {
    appShell.classList.remove("sidebar-open-mobile");
    sidebarBackdrop.hidden = true;
  }

  function toggleSidebar() {
    if (isMobileViewport()) {
      const opening = !appShell.classList.contains("sidebar-open-mobile");
      appShell.classList.toggle("sidebar-open-mobile", opening);
      sidebarBackdrop.hidden = !opening;
    } else {
      appShell.classList.toggle("sidebar-collapsed");
    }
  }

  // ---------- Event Delegation ----------
  function bindEvents() {
    sidebarToggleBtn.addEventListener("click", toggleSidebar);
    sidebarCloseBtn.addEventListener("click", () => {
      if (isMobileViewport()) closeMobileSidebar();
      else appShell.classList.add("sidebar-collapsed");
    });
    sidebarBackdrop.addEventListener("click", closeMobileSidebar);

    homeBtn.addEventListener("click", () => jumpToSpread("cover"));
    tocJumpBtn.addEventListener("click", () => jumpToSpread("toc"));

    themeToggleBtn.addEventListener("click", () => {
      state.darkMode = !state.darkMode;
      saveState();
      applyTheme();
    });

    prevBtn.addEventListener("click", () => stepSpread(-1));
    nextBtn.addEventListener("click", () => stepSpread(1));

    // Keyboard arrow-key navigation
    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepSpread(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepSpread(1);
      }
    });

    // Search & Filters
    searchInput.addEventListener("input", () => {
      filters.search = searchInput.value;
      renderSidebar();
    });

    difficultyFilter.addEventListener("change", () => {
      filters.difficulty = difficultyFilter.value;
      renderSidebar();
    });

    patternFilter.addEventListener("change", () => {
      filters.pattern = patternFilter.value;
      renderSidebar();
    });

    statusChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        statusChips.forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        filters.status = chip.dataset.status;
        renderSidebar();
      });
    });

    // Sidebar clicks
    sidebarTree.addEventListener("click", (e) => {
      const jumpBtn = e.target.closest("[data-jump]");
      if (jumpBtn) {
        jumpToSpread(jumpBtn.dataset.jump);
        return;
      }
      const chBtn = e.target.closest("[data-toggle-ch]");
      if (chBtn) {
        const chNum = Number(chBtn.dataset.toggleCh);
        expandedChapters[chNum] = !expandedChapters[chNum];
        renderSidebar();
      }
    });

    // Book stage clicks (tabs, reveals, hints, copy, jumps)
    bookContainer.addEventListener("click", (e) => {
      const jumpBtn = e.target.closest("[data-jump]");
      if (jumpBtn) {
        jumpToSpread(jumpBtn.dataset.jump);
        return;
      }

      const hintBtn = e.target.closest("[data-toggle-hint]");
      if (hintBtn) {
        const qNum = Number(hintBtn.dataset.toggleHint);
        revealedHints[qNum] = !revealedHints[qNum];
        renderCurrentSpread();
        return;
      }

      const revealBtn = e.target.closest("[data-reveal-sol]");
      if (revealBtn) {
        const qNum = Number(revealBtn.dataset.revealSol);
        revealedSolutions[qNum] = true;
        activeTabs[qNum] = activeTabs[qNum] || "optimal";
        renderCurrentSpread();
        return;
      }

      const hideBtn = e.target.closest("[data-hide-sol]");
      if (hideBtn) {
        const qNum = Number(hideBtn.dataset.hideSol);
        revealedSolutions[qNum] = false;
        renderCurrentSpread();
        return;
      }

      const tabBtn = e.target.closest("[data-tab-q]");
      if (tabBtn) {
        const qNum = Number(tabBtn.dataset.tabQ);
        activeTabs[qNum] = tabBtn.dataset.tab;
        renderCurrentSpread();
        return;
      }

      const copyBtn = e.target.closest("[data-copy-code]");
      if (copyBtn) {
        const codeEl = copyBtn.closest(".code-card")?.querySelector("pre code");
        if (codeEl) copyText(codeEl.textContent || "");
      }
    });

    // Solved & Revise Checkboxes
    bookContainer.addEventListener("change", (e) => {
      const solvedBox = e.target.closest("[data-check-solved]");
      if (solvedBox) {
        const qNum = Number(solvedBox.dataset.checkSolved);
        if (solvedBox.checked) state.solved[qNum] = true;
        else delete state.solved[qNum];
        saveState();
        updateProgress();
        renderCurrentSpread();
        return;
      }

      const reviseBox = e.target.closest("[data-check-revise]");
      if (reviseBox) {
        const qNum = Number(reviseBox.dataset.checkRevise);
        if (reviseBox.checked) state.revise[qNum] = true;
        else delete state.revise[qNum];
        saveState();
        updateProgress();
        renderCurrentSpread();
      }
    });
  }

  // ---------- Init ----------
  function init() {
    applyTheme();
    populatePatternFilter();
    buildSpreads();
    updateProgress();

    // Start on Cover Page for first impression (user can resume via Cover button)
    currentSpreadIndex = 0;
    renderCurrentSpread();
    bindEvents();
  }

  init();
})();
