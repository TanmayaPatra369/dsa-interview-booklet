/* ==========================================================================
   Chapter 17: Graphs, Topological Sort, Union-Find & Dijkstra (Questions 355–378)
   ========================================================================== */

window.BOOK_CHAPTERS = window.BOOK_CHAPTERS || {};

window.BOOK_CHAPTERS[17] = {
  intro: {
    whatItIs: [
      "A **graph** models **connections** (edges) between **items** (nodes/vertices). In interviews, graphs usually show up in two forms: an **adjacency list** (`List<List<Integer>>` or `Map<Integer, List<Integer>>` built from an edge list) when nodes are numbered or named arbitrarily, and a **2D grid** (`int[][]` or `char[][]`) where each cell is a node connected to its 4 (or 8) neighbors.",
      "This chapter covers six core graph tools that solve nearly every interview question: **DFS** (flooding a region, exploring all reachable nodes, detecting cycles), **BFS** (shortest path in unweighted graphs and level-by-level spreading), **Topological Sort via Kahn's BFS** (ordering tasks with prerequisites in a DAG), **Union-Find / DSU** (fast dynamic connectivity and cycle detection in undirected graphs with path compression and union by rank), **Dijkstra's algorithm** (shortest path with **non-negative** edge weights using a min-heap), and **Bellman-Ford** (when weights can be negative or stops are limited to `k`)."
    ],
    clues: [
      "**\"Connected components\", \"islands\", \"flood fill\", or \"can you reach X from Y?\"** → Standard **DFS** or **BFS** with a `visited` set (or in-place marking on grids).",
      "**\"Shortest path\" / \"minimum steps\" / \"minimum minutes\"** where every move costs `1` → **BFS** (or **multi-source BFS** when spreading starts from many cells simultaneously).",
      "**\"Prerequisites\", \"dependencies\", \"build order\", or \"detect cycle in a directed graph\"** → **Topological Sort** (Kahn's BFS with `indegree[]` or 3-color DFS).",
      "**\"Merge groups\", \"redundant edge\", \"is it a valid tree?\", or \"count components\"** in an **undirected** graph → **Union-Find** (Disjoint Set Union) with path compression and union by rank.",
      "**\"Minimum cost / minimum time / shortest path\"** with **non-negative weighted edges** (or minimax path cost like *Swim in Rising Water*) → **Dijkstra** with a `PriorityQueue` min-heap.",
      "**\"At most `k` stops\"** or **negative edge weights** → **Bellman-Ford** (relax edges `k + 1` rounds using a snapshot array) or level-capped BFS."
    ],
    templateSummary:
      "Match the graph clue to the right template: queue-based BFS for unweighted shortest paths, Kahn's indegree queue for ordering/DAGs, Union-Find for undirected connectivity, and min-heap Dijkstra for non-negative weighted shortest paths.",
    javaTemplate: `import java.util.*;

class GraphsTemplates {
    // 1) BFS — shortest path in an unweighted graph (adjacency list)
    public int bfsShortestPath(int n, List<List<Integer>> adj, int start, int target) {
        boolean[] visited = new boolean[n];
        Queue<Integer> queue = new LinkedList<>();
        queue.offer(start);
        visited[start] = true;
        int steps = 0;

        while (!queue.isEmpty()) {
            int size = queue.size();
            for (int i = 0; i < size; i++) {
                int node = queue.poll();
                if (node == target) return steps;
                for (int next : adj.get(node)) {
                    if (!visited[next]) {
                        visited[next] = true;
                        queue.offer(next);
                    }
                }
            }
            steps++;
        }
        return -1;
    }

    // 2) Union-Find (DSU) — path compression + union by rank
    static class UnionFind {
        int[] parent, rank;
        int components;

        UnionFind(int n) {
            parent = new int[n];
            rank = new int[n];
            components = n;
            for (int i = 0; i < n; i++) parent[i] = i;
        }

        int find(int x) {
            if (parent[x] != x) {
                parent[x] = find(parent[x]); // path compression
            }
            return parent[x];
        }

        boolean union(int a, int b) {
            int ra = find(a), rb = find(b);
            if (ra == rb) return false; // already connected (cycle!)
            if (rank[ra] < rank[rb]) {
                parent[ra] = rb;
            } else if (rank[ra] > rank[rb]) {
                parent[rb] = ra;
            } else {
                parent[rb] = ra;
                rank[ra]++;
            }
            components--;
            return true;
        }
    }

    // 3) Kahn's Topological Sort (BFS on indegrees)
    public int[] topoSort(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>();
        int[] indegree = new int[n];
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            int from = e[0], to = e[1];
            adj.get(from).add(to);
            indegree[to]++;
        }

        Queue<Integer> queue = new LinkedList<>();
        for (int i = 0; i < n; i++) {
            if (indegree[i] == 0) queue.offer(i);
        }

        int[] order = new int[n];
        int idx = 0;
        while (!queue.isEmpty()) {
            int u = queue.poll();
            order[idx++] = u;
            for (int v : adj.get(u)) {
                if (--indegree[v] == 0) queue.offer(v);
            }
        }
        return idx == n ? order : new int[0]; // empty => cycle exists
    }

    // 4) Dijkstra — shortest path with non-negative weights (min-heap)
    public int[] dijkstra(int n, List<List<int[]>> adj, int src) {
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[src] = 0;

        // Heap entry: {distance, node}
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        pq.offer(new int[] { 0, src });

        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int d = cur[0], u = cur[1];
            if (d > dist[u]) continue; // skip stale entry

            for (int[] edge : adj.get(u)) {
                int v = edge[0], w = edge[1];
                if (d + w < dist[v]) {
                    dist[v] = d + w;
                    pq.offer(new int[] { dist[v], v });
                }
            }
        }
        return dist;
    }
}`,
    templateNotes: [
      "Always mark a node **visited when enqueuing** in BFS, not when dequeuing — otherwise the same node gets pushed multiple times and blows up memory and time.",
      "On **undirected** graphs, add edges in **both directions** (`u -> v` and `v -> u`). On **directed** graphs, only add `u -> v` and double-check which direction the prerequisite/edge points.",
      "In **Dijkstra**, always check `if (d > dist[u]) continue;` to skip outdated heap entries, and never use Dijkstra if edges can have **negative** weights — greedy settlement breaks.",
      "For **grid** graphs, define `int[][] DIRS = {{1,0}, {-1,0}, {0,1}, {0,-1}};` to keep neighbor loops clean and bug-free.",
      "Watch **time & space**: `V` = vertices, `E` = edges. BFS/DFS/Topo run in `O(V + E)`. Union-Find runs in `O(E * α(V))` (practically `O(E)`). Dijkstra runs in `O((V + E) log V)`."
    ]
  },

  questions: [
    /* ========================= QUESTION 355 ========================= */
    {
      number: 355,
      title: "Flood Fill",
      difficulty: "Easy",
      statement:
        "You are given an `m x n` integer grid `image` representing pixel colors, a starting pixel `(sr, sc)`, and a new `color`. Perform a flood fill starting from `(sr, sc)`: change the starting pixel and every 4-directionally connected pixel that shares the **original** color to `color`. Return the modified `image`.",
      example:
        "Input:  image = [[1,1,1],[1,1,0],[1,0,1]], sr = 1, sc = 1, color = 2\nOutput: [[2,2,2],[2,2,0],[2,0,1]]\n\nExplanation: Starting from (1,1) with original color 1, all 4-connected pixels of color 1 become 2. The bottom-right corner 1 is only diagonally adjacent, so it stays 1.",
      constraints: [
        "`m == image.length`, `n == image[i].length`",
        "`1 <= m, n <= 50`",
        "`0 <= image[i][j], color < 2^16`",
        "`0 <= sr < m`, `0 <= sc < n`"
      ],
      howToThink: [
        "**Model the grid as a graph:** Each cell `(r, c)` is a node, and edges connect it to its 4 orthogonal neighbors (up, down, left, right) that hold the same `origColor`.",
        "**Spot the infinite-loop trap immediately:** What if `origColor == color`? If you recolor a cell to the same color it already had, neighbor checks will keep revisiting it forever!",
        "**Reach the idea:** Guard with `if (origColor == color) return image;`, then run a simple DFS (or BFS) that recolors the cell as soon as it visits it — the new color itself acts as the visited marker."
      ],
      bruteForce: {
        approach:
          "Use an explicit `boolean[][] visited` matrix alongside a queue/stack to find all pixels matching `origColor` reachable from `(sr, sc)`, collect their coordinates in a list, and recolor them in a second pass.",
        time: "O(m * n)",
        space: "O(m * n)",
        code: `import java.util.*;

class Solution {
    public int[][] floodFill(int[][] image, int sr, int sc, int color) {
        int m = image.length, n = image[0].length;
        int orig = image[sr][sc];
        boolean[][] visited = new boolean[m][n];
        List<int[]> toPaint = new ArrayList<>();
        Queue<int[]> q = new LinkedList<>();
        int[][] dirs = { {1,0}, {-1,0}, {0,1}, {0,-1} };

        q.offer(new int[] { sr, sc });
        visited[sr][sc] = true;
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            toPaint.add(cur);
            for (int[] d : dirs) {
                int nr = cur[0] + d[0], nc = cur[1] + d[1];
                if (nr >= 0 && nr < m && nc >= 0 && nc < n
                        && !visited[nr][nc] && image[nr][nc] == orig) {
                    visited[nr][nc] = true;
                    q.offer(new int[] { nr, nc });
                }
            }
        }
        for (int[] p : toPaint) image[p[0]][p[1]] = color;
        return image;
    }
}`
      },
      optimal: {
        approach:
          "If `image[sr][sc] == color`, return immediately. Otherwise, run recursive DFS from `(sr, sc)`: check bounds and `image[r][c] == orig`, recolor `image[r][c] = color` in place (marking it visited), and recurse in the 4 directions.",
        time: "O(m * n)",
        space: "O(m * n) recursion stack in the worst case",
        code: `class Solution {
    public int[][] floodFill(int[][] image, int sr, int sc, int color) {
        int orig = image[sr][sc];
        if (orig == color) return image;
        dfs(image, sr, sc, orig, color);
        return image;
    }

    private void dfs(int[][] image, int r, int c, int orig, int color) {
        if (r < 0 || r >= image.length || c < 0 || c >= image[0].length
                || image[r][c] != orig) {
            return;
        }
        image[r][c] = color;
        dfs(image, r + 1, c, orig, color);
        dfs(image, r - 1, c, orig, color);
        dfs(image, r, c + 1, orig, color);
        dfs(image, r, c - 1, orig, color);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Recoloring in place removes both the separate `visited[][]` array and the extra `toPaint` list, keeping the code short and readable.",
        alternatives: [
          "**Iterative BFS with queue:** Same `O(m * n)` complexity and avoids recursion stack overflow if a grid ever grew huge (e.g., `1000 x 1000` snake).",
          "**Union-Find:** Huge overkill here because we only query a single connected component from one starting pixel."
        ],
        honestNote:
          "Both DFS and BFS are optimal at `O(m * n)`. Mention iterative BFS if the interviewer asks about very large images that might cause a `StackOverflowError`."
      },
      dryRun: {
        setup: "Trace `image = [[1,1,1],[1,1,0],[1,0,1]]`, `sr = 1, sc = 1, color = 2` (`orig = 1`).",
        columns: ["Step", "Cell (r,c)", "Before", "Action"],
        rows: [
          ["1", "(1,1)", "1", "Recolor to 2, recurse on (2,1), (0,1), (1,2), (1,0)"],
          ["2", "(2,1)", "0", "0 != 1, return"],
          ["3", "(0,1)", "1", "Recolor to 2, recurse on neighbors (0,2), (0,0), ..."],
          ["4", "(0,2)", "1", "Recolor to 2; (1,2) is 0 so stop"],
          ["5", "(0,0)", "1", "Recolor to 2, recurse to (1,0)"],
          ["6", "(1,0)", "1", "Recolor to 2, recurse to (2,0)"],
          ["7", "(2,0)", "1", "Recolor to 2; (2,1) is 0 so stop"]
        ],
        result: "Returns `[[2,2,2],[2,2,0],[2,0,1]]` (corner `(2,2)` untouched)."
      },
      edgeCases: [
        "`image[sr][sc] == color` → early return prevents infinite recursion.",
        "1x1 grid `[[0]]`, `color = 1` → becomes `[[1]]`.",
        "Diagonal neighbors with the same color → must **not** be recolored (4-directional only)."
      ],
      commonMistake:
        "Forgetting the `if (orig == color) return image;` check — this causes a guaranteed `StackOverflowError` (DFS) or infinite loop (BFS) when no `visited` array is used."
    },

    /* ========================= QUESTION 356 ========================= */
    {
      number: 356,
      title: "Find the Town Judge",
      difficulty: "Easy",
      statement:
        "In a town of `n` people labeled `1` to `n`, one person may be the town judge. The town judge trusts **nobody**, and **everybody else** (`n - 1` people) trusts the town judge. Given `trust`, where `trust[i] = [a, b]` means person `a` trusts person `b`, return the label of the town judge, or `-1` if no unique judge exists.",
      example:
        "Input:  n = 3, trust = [[1,3],[2,3]]\nOutput: 3\n\nExplanation: Person 3 has indegree 2 (trusted by 1 and 2) and outdegree 0 (trusts nobody).",
      constraints: [
        "`1 <= n <= 1000`",
        "`0 <= trust.length <= 10^4`",
        "All pairs in `trust` are unique, and `a != b`."
      ],
      howToThink: [
        "**Translate to a directed graph:** Each person is a vertex `1..n`, and `[a, b]` is a directed edge `a -> b`.",
        "**Read the judge rule in graph terms:** Trusts nobody means `outdegree == 0`. Trusted by everyone else means `indegree == n - 1`.",
        "**Spot the clean compression:** Since pairs are unique and self-loops do not exist, the **net score** `indegree - outdegree` can equal `n - 1` *only* when `indegree == n - 1` and `outdegree == 0`!"
      ],
      bruteForce: {
        approach:
          "For every candidate person `p` from `1` to `n`, scan the entire `trust` array to count how many people trust `p` and verify that `p` trusts nobody.",
        time: "O(n * E)",
        space: "O(1)",
        code: `class Solution {
    public int findJudge(int n, int[][] trust) {
        for (int p = 1; p <= n; p++) {
            int trustedBy = 0;
            boolean trustsSomeone = false;
            for (int[] t : trust) {
                if (t[0] == p) {
                    trustsSomeone = true;
                    break;
                }
                if (t[1] == p) {
                    trustedBy++;
                }
            }
            if (!trustsSomeone && trustedBy == n - 1) {
                return p;
            }
        }
        return -1;
    }
}`
      },
      optimal: {
        approach:
          "Keep a single `int[] score = new int[n + 1]`. For each edge `[a, b]`, decrement `score[a]` (outdegree) and increment `score[b]` (indegree). After one pass, return the person whose `score[i] == n - 1`, or `-1`.",
        time: "O(n + E)",
        space: "O(n)",
        code: `class Solution {
    public int findJudge(int n, int[][] trust) {
        if (trust.length < n - 1) return -1;
        int[] score = new int[n + 1];
        for (int[] t : trust) {
            score[t[0]]--; // outdegree
            score[t[1]]++; // indegree
        }
        for (int i = 1; i <= n; i++) {
            if (score[i] == n - 1) {
                return i;
            }
        }
        return -1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Computing vertex degrees in one pass eliminates re-scanning the edge list for every candidate, reducing `O(n * E)` to linear `O(n + E)`.",
        alternatives: [
          "**Building a full adjacency list:** Unnecessary extra memory and overhead — we never traverse edges, we only count them.",
          "**Two arrays (`indegree[]` and `outdegree[]`):** Equally fast `O(n + E)` and slightly more explicit if duplicate edges were possible."
        ],
        honestNote:
          "The single `score[]` trick relies on the constraint that `trust` has no duplicate edges and no self-loops (`a != b`). Always state that assumption in an interview."
      },
      dryRun: {
        setup: "Trace `n = 3`, `trust = [[1,3],[2,3],[3,1]]` (`score` indices `1..3`).",
        columns: ["Step", "Edge [a,b]", "score[1..3]", "Note"],
        rows: [
          ["0", "—", "[0, 0, 0]", "Initialize"],
          ["1", "[1, 3]", "[-1, 0, 1]", "1 loses 1, 3 gains 1"],
          ["2", "[2, 3]", "[-1, -1, 2]", "2 loses 1, 3 gains 1"],
          ["3", "[3, 1]", "[0, -1, 1]", "3 loses 1, 1 gains 1"]
        ],
        result: "No entry equals `n - 1 = 2`, so returns `-1`."
      },
      edgeCases: [
        "`n = 1, trust = []` → `trust.length (0) == n - 1 (0)`, `score[1] == 0 == n - 1`, returns `1`.",
        "Mutual trust `n = 2, trust = [[1,2],[2,1]]` → both scores are `0`, returns `-1`.",
        "Fewer than `n - 1` edges → impossible for anyone to be trusted by all others; returns `-1` early."
      ],
      commonMistake:
        "Returning `-1` when `trust.length == 0` without checking `n == 1` — when there is only 1 person in town, they trivially trust nobody and everyone else (0 people) trusts them."
    },

    /* ========================= QUESTION 357 ========================= */
    {
      number: 357,
      title: "Find if Path Exists in Graph",
      difficulty: "Easy",
      statement:
        "Given an undirected graph with `n` vertices labeled `0` to `n - 1` and an array `edges` where `edges[i] = [u, v]` represents a bidirectional edge, determine if there is a valid path from `source` to `destination`.",
      example:
        "Input:  n = 3, edges = [[0,1],[1,2],[2,0]], source = 0, destination = 2\nOutput: true\n\nExplanation: You can go 0 -> 2 directly or 0 -> 1 -> 2.",
      constraints: [
        "`1 <= n <= 2 * 10^5`",
        "`0 <= edges.length <= 2 * 10^5`",
        "`0 <= source, destination < n`",
        "No duplicate edges and no self-loops."
      ],
      howToThink: [
        "**Notice what is asked:** Pure reachability between two vertices in an undirected graph — no shortest path length needed.",
        "**Choose between two great options:** BFS/DFS on an adjacency list works cleanly, **or** Union-Find connects all edge endpoints and simply checks `find(source) == find(destination)` without even building an adjacency list!",
        "**Watch out for cycles:** Since the graph is undirected and may contain cycles, BFS/DFS *must* track `visited[]`."
      ],
      bruteForce: {
        approach:
          "Without building an adjacency list, run BFS from `source` and on every popped vertex scan the entire `edges` array to find its neighbors.",
        time: "O(V * E)",
        space: "O(V)",
        code: `import java.util.*;

class Solution {
    public boolean validPath(int n, int[][] edges, int source, int destination) {
        if (source == destination) return true;
        boolean[] visited = new boolean[n];
        Queue<Integer> q = new LinkedList<>();
        q.offer(source);
        visited[source] = true;

        while (!q.isEmpty()) {
            int u = q.poll();
            if (u == destination) return true;
            for (int[] e : edges) {
                int next = -1;
                if (e[0] == u) next = e[1];
                else if (e[1] == u) next = e[0];
                if (next != -1 && !visited[next]) {
                    visited[next] = true;
                    q.offer(next);
                }
            }
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Build an adjacency list for the undirected graph and run BFS from `source` using `boolean[] visited`. Mark nodes visited when pushing them to the queue and return `true` as soon as `destination` is reached.",
        time: "O(V + E)",
        space: "O(V + E)",
        code: `import java.util.*;

class Solution {
    public boolean validPath(int n, int[][] edges, int source, int destination) {
        if (source == destination) return true;
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(e[1]);
            adj.get(e[1]).add(e[0]);
        }

        boolean[] visited = new boolean[n];
        Queue<Integer> q = new LinkedList<>();
        q.offer(source);
        visited[source] = true;

        while (!q.isEmpty()) {
            int u = q.poll();
            for (int v : adj.get(u)) {
                if (v == destination) return true;
                if (!visited[v]) {
                    visited[v] = true;
                    q.offer(v);
                }
            }
        }
        return false;
    }
}`
      },
      whyThisPattern: {
        removes:
          "An adjacency list gives direct access to each node's neighbors instead of re-scanning all `E` edges at every step of BFS.",
        alternatives: [
          "**Union-Find (DSU):** Even lower space `O(V)` and time `O(V + E * α(V))` — ideal if the interviewer later asks for **multiple** `(source, destination)` queries on the same graph.",
          "**Recursive DFS:** Equally fast `O(V + E)`, though with `n = 2 * 10^5` a long chain could risk a `StackOverflowError` in Java."
        ],
        honestNote:
          "Because `n` can be `2 * 10^5`, iterative **BFS** or **Union-Find** is safer than recursive DFS in Java. Mention Union-Find as the follow-up winner for repeated queries."
      },
      dryRun: {
        setup: "Trace `n = 6, edges = [[0,1],[0,2],[3,5],[5,4],[4,3]], source = 0, destination = 5`.",
        columns: ["Step", "Popped u", "Neighbors", "Queue after", "visited"],
        rows: [
          ["1", "init", "—", "[0]", "{0}"],
          ["2", "0", "1, 2", "[1, 2]", "{0,1,2}"],
          ["3", "1", "0 (seen)", "[2]", "{0,1,2}"],
          ["4", "2", "0 (seen)", "[]", "{0,1,2}"]
        ],
        result: "Queue empties without seeing `5`; returns `false`."
      },
      edgeCases: [
        "`source == destination` (even with `edges = []`) → returns `true` immediately.",
        "Disconnected graph where `source` and `destination` sit in different components → returns `false`.",
        "Long path graph of length `2 * 10^5` → BFS handles it without recursion stack overflow."
      ],
      commonMistake:
        "Adding edges in only one direction (`adj.get(e[0]).add(e[1])`) on an undirected graph, which misses valid paths that traverse an edge from `e[1]` to `e[0]`."
    },

    /* ========================= QUESTION 358 ========================= */
    {
      number: 358,
      title: "Island Perimeter",
      difficulty: "Easy",
      statement:
        "You are given a `rows x cols` grid representing a map where `1` is land and `0` is water. Cells are connected horizontally and vertically (not diagonally). There is **exactly one island**, and it has no lakes (water completely surrounded by land). Return the perimeter of the island.",
      example:
        "Input:  grid = [[0,1,0,0],[1,1,1,0],[0,1,0,0],[1,1,0,0]]\nOutput: 16\n\nExplanation: Counting the outer boundary edges of all 7 land cells gives 16.",
      constraints: [
        "`1 <= rows, cols <= 100`",
        "`grid[i][j]` is `0` or `1`",
        "There is exactly one island in `grid`."
      ],
      howToThink: [
        "**Look locally at one land cell:** On its own, a single land cell contributes `4` sides to the perimeter.",
        "**Spot the shared-edge rule:** Every time a land cell touches another land cell, **both** cells lose 1 exposed side — so each shared edge subtracts `2` from the total perimeter.",
        "**Avoid double-counting:** When scanning row by row, left to right, only look **up** `(r - 1, c)` and **left** `(r, c - 1)` so every shared edge is subtracted exactly once!"
      ],
      bruteForce: {
        approach:
          "Start a DFS from the first land cell found. Whenever DFS steps out of bounds or onto water, add `1` to the perimeter; mark visited land cells as `-1` so they are never counted twice.",
        time: "O(m * n)",
        space: "O(m * n) recursion stack",
        code: `class Solution {
    public int islandPerimeter(int[][] grid) {
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[0].length; c++) {
                if (grid[r][c] == 1) {
                    return dfs(grid, r, c);
                }
            }
        }
        return 0;
    }

    private int dfs(int[][] grid, int r, int c) {
        if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length
                || grid[r][c] == 0) {
            return 1; // crossed an edge to water/boundary
        }
        if (grid[r][c] == -1) return 0; // already visited land
        grid[r][c] = -1;
        return dfs(grid, r + 1, c)
             + dfs(grid, r - 1, c)
             + dfs(grid, r, c + 1)
             + dfs(grid, r, c - 1);
    }
}`
      },
      optimal: {
        approach:
          "Scan every cell in the grid. Whenever `grid[r][c] == 1`, add `4`. If the cell directly above `(r - 1, c)` is also `1`, subtract `2`. If the cell directly left `(r, c - 1)` is also `1`, subtract `2`.",
        time: "O(m * n)",
        space: "O(1)",
        code: `class Solution {
    public int islandPerimeter(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        int perimeter = 0;

        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (grid[r][c] == 1) {
                    perimeter += 4;
                    if (r > 0 && grid[r - 1][c] == 1) perimeter -= 2;
                    if (c > 0 && grid[r][c - 1] == 1) perimeter -= 2;
                }
            }
        }
        return perimeter;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Counting `+4` per land cell and `-2` per shared up/left edge removes recursion, extra memory, and input mutation while keeping the exact same `O(m * n)` runtime.",
        alternatives: [
          "**DFS from first land cell:** Actually faster if one tiny island sits inside a giant ocean, *wait* — you still have to scan to find the first land cell, so worst-case time is still `O(m * n)` with worse `O(m * n)` stack space.",
          "**Checking all 4 neighbors of every land cell (+1 if water/out-of-bounds):** Also `O(m * n)` time and `O(1)` space; equally valid and intuitive."
        ],
        honestNote:
          "Both the `+4 / -2` scan and DFS are great answers. Note that the `+4 / -2` formula even works if there are multiple islands or lakes!"
      },
      dryRun: {
        setup: "Trace `grid = [[0,1],[1,1]]` (L-shaped island of 3 cells).",
        columns: ["Cell (r,c)", "Value", "Up==1?", "Left==1?", "Delta", "perimeter"],
        rows: [
          ["(0,0)", "0", "—", "—", "0", "0"],
          ["(0,1)", "1", "no", "no", "+4", "4"],
          ["(1,0)", "1", "no", "no", "+4", "8"],
          ["(1,1)", "1", "yes", "yes", "+4 - 2 - 2", "8"]
        ],
        result: "Returns `8` (matches the outer boundary of a 3-cell L-shape)."
      },
      edgeCases: [
        "Single land cell `[[1]]` → returns `4`.",
        "1xN strip `[[1,1,1]]` → `4 + (4-2) + (4-2) = 8`.",
        "Land touching the grid borders → borders count as water edges, handled automatically because we start with `+4`."
      ],
      commonMistake:
        "Checking all 4 neighbors and subtracting `2` for each — that double-counts every shared edge (subtracts `4` per pair instead of `2`). Either check only **up & left** with `-2`, or check all 4 and subtract `1`."
    },

    /* ========================= QUESTION 359 ========================= */
    {
      number: 359,
      title: "Number of Islands",
      difficulty: "Medium",
      statement:
        "Given an `m x n` 2D binary grid where `'1'` represents land and `'0'` represents water, return the number of islands. An island is surrounded by water and is formed by connecting adjacent lands horizontally or vertically. You may assume all four edges of the grid are surrounded by water.",
      example:
        "Input:  grid = [\n  ['1','1','0','0','0'],\n  ['1','1','0','0','0'],\n  ['0','0','1','0','0'],\n  ['0','0','0','1','1']\n]\nOutput: 3",
      constraints: [
        "`m == grid.length`, `n == grid[i].length`",
        "`1 <= m, n <= 300`",
        "`grid[i][j]` is `'0'` or `'1'`."
      ],
      howToThink: [
        "**Reframe as connected components:** Every island is one connected component of `'1'` cells in an implicit 4-neighbor grid graph.",
        "**Prevent recounting:** When you discover an unvisited `'1'`, increment `count`, then immediately **sink** (flood-fill) every connected `'1'` to `'0'` (or record it in `visited[][]`).",
        "**Check mutability with your interviewer:** Ask *\"May I modify the input grid to mark visited cells, or should I preserve it?\"*"
      ],
      bruteForce: {
        approach:
          "Use an external `boolean[][] visited` matrix and run a BFS from each unvisited `'1'` cell so you do not mutate the input grid.",
        time: "O(m * n)",
        space: "O(m * n)",
        code: `import java.util.*;

class Solution {
    public int numIslands(char[][] grid) {
        int m = grid.length, n = grid[0].length;
        boolean[][] visited = new boolean[m][n];
        int[][] dirs = { {1,0}, {-1,0}, {0,1}, {0,-1} };
        int count = 0;

        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (grid[r][c] == '1' && !visited[r][c]) {
                    count++;
                    Queue<int[]> q = new LinkedList<>();
                    q.offer(new int[] { r, c });
                    visited[r][c] = true;
                    while (!q.isEmpty()) {
                        int[] cur = q.poll();
                        for (int[] d : dirs) {
                            int nr = cur[0] + d[0], nc = cur[1] + d[1];
                            if (nr >= 0 && nr < m && nc >= 0 && nc < n
                                    && !visited[nr][nc] && grid[nr][nc] == '1') {
                                visited[nr][nc] = true;
                                q.offer(new int[] { nr, nc });
                            }
                        }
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
          "Iterate through every cell. Each time you encounter `'1'`, increment `count` and run DFS to flip every connected `'1'` cell to `'0'` in place. Every cell is visited at most a constant number of times.",
        time: "O(m * n)",
        space: "O(m * n) recursion stack worst case (all land)",
        code: `class Solution {
    public int numIslands(char[][] grid) {
        int m = grid.length, n = grid[0].length;
        int count = 0;

        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (grid[r][c] == '1') {
                    count++;
                    sink(grid, r, c);
                }
            }
        }
        return count;
    }

    private void sink(char[][] grid, int r, int c) {
        if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length
                || grid[r][c] != '1') {
            return;
        }
        grid[r][c] = '0';
        sink(grid, r + 1, c);
        sink(grid, r - 1, c);
        sink(grid, r, c + 1);
        sink(grid, r, c - 1);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Sinking visited land in place removes the `boolean[][] visited` matrix, and DFS makes the connected-component flood concise.",
        alternatives: [
          "**Iterative BFS (in-place):** Uses at most `O(min(m, n))` queue space when sinking in place — strictly better worst-case memory than DFS's `O(m * n)` call stack!",
          "**Union-Find:** Also solves this in `O(m * n * α(m * n))`, and shines if land cells are added dynamically one by one (follow-up: *Number of Islands II*)."
        ],
        honestNote:
          "In interviews, note that **BFS in-place** actually has better worst-case auxiliary space (`O(min(m, n))`) than recursive DFS (`O(m * n)`), and never mutating input requires `visited[][]`."
      },
      dryRun: {
        setup: "Trace `grid = [['1','1','0'],['0','1','0'],['0','0','1']]`.",
        columns: ["Outer (r,c)", "grid[r][c]", "count", "Action"],
        rows: [
          ["(0,0)", "'1'", "1", "Sink (0,0) -> (0,1) -> (1,1) to '0'"],
          ["(0,1)", "'0'", "1", "Already sunk, skip"],
          ["(0,2)", "'0'", "1", "Water, skip"],
          ["(1,0)..(2,1)", "'0'", "1", "Water/sunk, skip"],
          ["(2,2)", "'1'", "2", "Sink (2,2) to '0'"]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "All water `'0'` → returns `0`.",
        "All land `'1'` → returns `1`.",
        "Checkerboard of `'1'` and `'0'` → diagonal cells do **not** connect, so each `'1'` is its own island."
      ],
      commonMistake:
        "Comparing `grid[r][c] == 1` (integer) instead of `grid[r][c] == '1'` (char) — Java compiles it without warning because `char` widens to `int` (`'1'` is 49), so your code silently returns `0`!"
    },

    /* ========================= QUESTION 360 ========================= */
    {
      number: 360,
      title: "Max Area of Island",
      difficulty: "Medium",
      statement:
        "You are given an `m x n` binary matrix `grid` where `1` is land and `0` is water. An island is a 4-directionally connected group of `1`s. Return the **maximum area** (number of cells) of an island in `grid`. If there is no island, return `0`.",
      example:
        "Input:  grid = [[0,0,1,0],[0,1,1,0],[0,0,0,1]]\nOutput: 3\n\nExplanation: The larger island has 3 connected 1s; the bottom-right island has area 1.",
      constraints: [
        "`m == grid.length`, `n == grid[i].length`",
        "`1 <= m, n <= 50`",
        "`grid[i][j]` is `0` or `1`."
      ],
      howToThink: [
        "**Build directly on Number of Islands:** Instead of just sinking an island and adding `1` to a counter, have your DFS **return** the count of cells it sunk.",
        "**Compose the return value:** A valid land cell contributes `1` (itself) plus the area returned by its 4 recursive neighbor calls.",
        "**Track the global maximum:** Update `maxArea = Math.max(maxArea, dfs(grid, r, c))` whenever you hit a `1`."
      ],
      bruteForce: {
        approach:
          "Use BFS with a separate `boolean[][] visited` matrix to collect each island's cells, count them, and update `maxArea`.",
        time: "O(m * n)",
        space: "O(m * n)",
        code: `import java.util.*;

class Solution {
    public int maxAreaOfIsland(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        boolean[][] visited = new boolean[m][n];
        int[][] dirs = { {1,0}, {-1,0}, {0,1}, {0,-1} };
        int maxArea = 0;

        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (grid[r][c] == 1 && !visited[r][c]) {
                    int area = 0;
                    Queue<int[]> q = new LinkedList<>();
                    q.offer(new int[] { r, c });
                    visited[r][c] = true;
                    while (!q.isEmpty()) {
                        int[] cur = q.poll();
                        area++;
                        for (int[] d : dirs) {
                            int nr = cur[0] + d[0], nc = cur[1] + d[1];
                            if (nr >= 0 && nr < m && nc >= 0 && nc < n
                                    && !visited[nr][nc] && grid[nr][nc] == 1) {
                                visited[nr][nc] = true;
                                q.offer(new int[] { nr, nc });
                            }
                        }
                    }
                    maxArea = Math.max(maxArea, area);
                }
            }
        }
        return maxArea;
    }
}`
      },
      optimal: {
        approach:
          "Scan every cell. When `grid[r][c] == 1`, call `area(grid, r, c)` which sinks the cell to `0` and returns `1` + the areas of its 4 neighbors. Track the maximum returned value.",
        time: "O(m * n)",
        space: "O(m * n) recursion stack in worst case",
        code: `class Solution {
    public int maxAreaOfIsland(int[][] grid) {
        int maxArea = 0;
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[0].length; c++) {
                if (grid[r][c] == 1) {
                    maxArea = Math.max(maxArea, dfs(grid, r, c));
                }
            }
        }
        return maxArea;
    }

    private int dfs(int[][] grid, int r, int c) {
        if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length
                || grid[r][c] == 0) {
            return 0;
        }
        grid[r][c] = 0;
        return 1 + dfs(grid, r + 1, c)
                 + dfs(grid, r - 1, c)
                 + dfs(grid, r, c + 1)
                 + dfs(grid, r, c - 1);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Returning the subtree size directly from DFS eliminates both the extra `visited[][]` array and any mutable global `currentArea` field.",
        alternatives: [
          "**Iterative BFS:** Preferred if grid dimensions can be huge (avoids recursion stack overflow) or if the input must not be mutated.",
          "**Union-Find with component sizes:** Works if land cells are added online and you need the max island size after each addition."
        ],
        honestNote:
          "Using a clean return value (`1 + neighbors`) is much cleaner and less bug-prone than mutating an instance field `this.area`, which can leak state between test calls if not reset."
      },
      dryRun: {
        setup: "Trace `grid = [[0,1,0],[1,1,0],[0,0,1]]`.",
        columns: ["Start cell", "Cells sunk", "Returned area", "maxArea"],
        rows: [
          ["(0,1)", "(0,1) -> (1,1) -> (1,0)", "3", "3"],
          ["(2,2)", "(2,2)", "1", "3"]
        ],
        result: "Returns `3`."
      },
      edgeCases: [
        "All water `[[0,0],[0,0]]` → returns `0`.",
        "Entire grid is land → returns `m * n`.",
        "Multiple islands of identical max area → returns that area cleanly."
      ],
      commonMistake:
        "Forgetting to set `grid[r][c] = 0` *before* making the 4 recursive calls, which causes adjacent land cells to recurse back and forth infinitely."
    },

    /* ========================= QUESTION 361 ========================= */
    {
      number: 361,
      title: "Clone Graph",
      difficulty: "Medium",
      statement:
        "Given a reference to a `Node` in a **connected undirected graph**, return a **deep copy** (clone) of the graph. Each node contains an integer `val` and a `List<Node> neighbors`. If `node` is `null`, return `null`.",
      example:
        "Input:  adjList = [[2,4],[1,3],[2,4],[1,3]] (4-node cycle 1-2-3-4-1)\nOutput: [[2,4],[1,3],[2,4],[1,3]]\n\nExplanation: Every returned Node is a brand-new object with the same values and matching neighbor links — no reference to any original Node.",
      constraints: [
        "Number of nodes is in `[0, 100]`.",
        "`1 <= Node.val <= 100`, and `Node.val` is unique for every node.",
        "No repeated edges and no self-loops; the graph is connected."
      ],
      howToThink: [
        "**Spot the core challenge:** Undirected graphs have **cycles**! If you naively create `new Node(curr.val)` and recursively clone its neighbors, you bounce back and forth forever.",
        "**Use a memo map:** Store `Map<Node, Node> map` mapping **original node → cloned node**.",
        "**Crucial ordering:** Put `map.put(curr, copy)` **immediately after creating `copy`**, *before* recursing into neighbors. That way, when a cycle leads back to `curr`, you immediately return the already-created `copy`!"
      ],
      bruteForce: {
        approach:
          "Two-pass BFS: first traverse the whole graph to discover all original nodes and store `oldNode -> new Node(oldNode.val)` in a map. In a second loop over `map.keySet()`, wire up each clone's `neighbors` list using `map.get(nb)`.",
        time: "O(V + E)",
        space: "O(V)",
        code: `import java.util.*;

class Solution {
    public Node cloneGraph(Node node) {
        if (node == null) return null;
        Map<Node, Node> map = new HashMap<>();
        Queue<Node> q = new LinkedList<>();
        q.offer(node);
        map.put(node, new Node(node.val));

        while (!q.isEmpty()) {
            Node curr = q.poll();
            for (Node nb : curr.neighbors) {
                if (!map.containsKey(nb)) {
                    map.put(nb, new Node(nb.val));
                    q.offer(nb);
                }
            }
        }
        for (Node orig : map.keySet()) {
            Node copy = map.get(orig);
            for (Node nb : orig.neighbors) {
                copy.neighbors.add(map.get(nb));
            }
        }
        return map.get(node);
    }
}`
      },
      optimal: {
        approach:
          "Single-pass DFS with `Map<Node, Node> cloned`: if `curr` is already in `cloned`, return `cloned.get(curr)`. Otherwise create `copy = new Node(curr.val)`, put `(curr, copy)` into `cloned` **before** cloning neighbors, then append `dfs(nb)` to `copy.neighbors`.",
        time: "O(V + E)",
        space: "O(V)",
        code: `import java.util.*;

class Solution {
    private final Map<Node, Node> cloned = new HashMap<>();

    public Node cloneGraph(Node node) {
        if (node == null) return null;
        if (cloned.containsKey(node)) {
            return cloned.get(node);
        }
        Node copy = new Node(node.val);
        cloned.put(node, copy);
        for (Node nb : node.neighbors) {
            copy.neighbors.add(cloneGraph(nb));
        }
        return copy;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The `HashMap<Node, Node>` breaks cycles and ensures every node is instantiated **exactly once**, while collapsing node creation and edge wiring into a single clean traversal.",
        alternatives: [
          "**Single-pass BFS:** Identical `O(V + E)` time and `O(V)` space — wire `map.get(curr).neighbors.add(map.get(nb))` right inside the BFS loop (no second pass needed). Better if graphs are extremely deep.",
          "**Keying the map by `Integer` (`node.val`):** Works here because values are unique, though keying by `Node` reference is more general and works even if values duplicate."
        ],
        honestNote:
          "In Java, prefer creating the map as a local variable passed into a helper method (instead of an instance field) if you want the `Solution` object to be safely reusable across multiple calls."
      },
      dryRun: {
        setup: "Trace a 2-node edge `1 <-> 2` starting at node `1`.",
        columns: ["Call", "cloned before", "Action", "cloned after"],
        rows: [
          ["dfs(1)", "{}", "Create copy1, put (1, copy1), loop nb=2", "{1->copy1}"],
          ["dfs(2)", "{1->copy1}", "Create copy2, put (2, copy2), loop nb=1", "{1->copy1, 2->copy2}"],
          ["dfs(1)", "{1->copy1, 2->copy2}", "Hit in map! Return copy1", "{1->copy1, 2->copy2}"],
          ["finish dfs(2)", "{1->copy1, 2->copy2}", "copy2.neighbors=[copy1], return copy2", "{1->copy1, 2->copy2}"],
          ["finish dfs(1)", "{1->copy1, 2->copy2}", "copy1.neighbors=[copy2], return copy1", "{1->copy1, 2->copy2}"]
        ],
        result: "Returns `copy1`, where `copy1.neighbors = [copy2]` and `copy2.neighbors = [copy1]`."
      },
      edgeCases: [
        "`node == null` → returns `null`.",
        "Single node with empty neighbor list → returns a new `Node(1)` with `[]` neighbors.",
        "Self-loop (if ever present) → still works because `cloned.put(node, copy)` happens before looping neighbors."
      ],
      commonMistake:
        "Inserting `cloned.put(node, copy)` *after* the neighbor loop instead of before — cycles cause immediate infinite recursion (`StackOverflowError`)."
    },

    /* ========================= QUESTION 362 ========================= */
    {
      number: 362,
      title: "Rotting Oranges",
      difficulty: "Medium",
      statement:
        "You are given an `m x n` grid where `0` is an empty cell, `1` is a fresh orange, and `2` is a rotten orange. Every minute, any fresh orange 4-directionally adjacent to a rotten orange becomes rotten. Return the **minimum number of minutes** until no fresh orange remains, or `-1` if it is impossible.",
      example:
        "Input:  grid = [[2,1,1],[1,1,0],[0,1,1]]\nOutput: 4\n\nExplanation: Minute 1: (0,1),(1,0) rot. Minute 2: (0,2),(1,1) rot. Minute 3: (2,1) rots. Minute 4: (2,2) rots.",
      constraints: [
        "`m == grid.length`, `n == grid[i].length`",
        "`1 <= m, n <= 10`",
        "`grid[i][j]` is `0`, `1`, or `2`."
      ],
      howToThink: [
        "**Notice simultaneous spreading:** *All* rotten oranges spread at the same time every minute. Running separate BFS calls from each rotten orange does not simulate them spreading together cleanly.",
        "**Reach the pattern — Multi-Source BFS:** Put **every** initially rotten orange (`2`) into the queue at minute `0`, and count how many `fresh` oranges exist.",
        "**Process level by level:** Each BFS wave equals `1` minute. Stop as soon as `fresh == 0` so you do not count an extra trailing minute!"
      ],
      bruteForce: {
        approach:
          "Simulate minute by minute: on each round, scan the entire grid to find every fresh orange adjacent to a rotten orange, collect them in a list, turn them rotten, and repeat until no fresh orange rots in a round.",
        time: "O((m * n)^2)",
        space: "O(m * n)",
        code: `import java.util.*;

class Solution {
    public int orangesRotting(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        int[][] dirs = { {1,0}, {-1,0}, {0,1}, {0,-1} };
        int minutes = 0;

        while (true) {
            List<int[]> toRot = new ArrayList<>();
            int fresh = 0;
            for (int r = 0; r < m; r++) {
                for (int c = 0; c < n; c++) {
                    if (grid[r][c] == 1) {
                        fresh++;
                        for (int[] d : dirs) {
                            int nr = r + d[0], nc = c + d[1];
                            if (nr >= 0 && nr < m && nc >= 0 && nc < n
                                    && grid[nr][nc] == 2) {
                                toRot.add(new int[] { r, c });
                                break;
                            }
                        }
                    }
                }
            }
            if (toRot.isEmpty()) {
                return fresh == 0 ? minutes : -1;
            }
            for (int[] p : toRot) grid[p[0]][p[1]] = 2;
            minutes++;
        }
    }
}`
      },
      optimal: {
        approach:
          "Enqueue all initially rotten oranges (`2`) and count all `fresh` oranges (`1`). Run level-by-level BFS while `!queue.isEmpty() && fresh > 0`: for each wave, rot adjacent fresh oranges, enqueue them, decrement `fresh`, and increment `minutes`. Return `fresh == 0 ? minutes : -1`.",
        time: "O(m * n)",
        space: "O(m * n)",
        code: `import java.util.*;

class Solution {
    public int orangesRotting(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        Queue<int[]> q = new LinkedList<>();
        int fresh = 0;

        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (grid[r][c] == 2) {
                    q.offer(new int[] { r, c });
                } else if (grid[r][c] == 1) {
                    fresh++;
                }
            }
        }

        int[][] dirs = { {1,0}, {-1,0}, {0,1}, {0,-1} };
        int minutes = 0;

        while (!q.isEmpty() && fresh > 0) {
            int size = q.size();
            for (int i = 0; i < size; i++) {
                int[] cur = q.poll();
                for (int[] d : dirs) {
                    int nr = cur[0] + d[0], nc = cur[1] + d[1];
                    if (nr >= 0 && nr < m && nc >= 0 && nc < n
                            && grid[nr][nc] == 1) {
                        grid[nr][nc] = 2;
                        fresh--;
                        q.offer(new int[] { nr, nc });
                    }
                }
            }
            minutes++;
        }
        return fresh == 0 ? minutes : -1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Multi-source BFS pushes each cell into the queue at most once instead of re-scanning the whole grid every minute.",
        alternatives: [
          "**DFS:** Cannot naturally compute simultaneous shortest spread times across multiple sources without overwriting distances repeatedly.",
          "**Single-source BFS from each rotten orange:** Still works if you take the min arrival time per cell, but multi-source BFS is much faster and cleaner."
        ],
        honestNote:
          "Checking `while (!q.isEmpty() && fresh > 0)` is the cleanest way to avoid the classic off-by-one error on the final wave when the queue still has cells but nothing fresh is left to rot."
      },
      dryRun: {
        setup: "Trace `grid = [[2,1,1],[1,1,0],[0,1,1]]` (`fresh = 6`, `q = [(0,0)]`).",
        columns: ["Minute", "Wave popped", "Newly rotted", "fresh left"],
        rows: [
          ["1", "(0,0)", "(0,1), (1,0)", "4"],
          ["2", "(0,1), (1,0)", "(0,2), (1,1)", "2"],
          ["3", "(0,2), (1,1)", "(2,1)", "1"],
          ["4", "(2,1)", "(2,2)", "0"]
        ],
        result: "`fresh == 0`, loop exits; returns `4`."
      },
      edgeCases: [
        "No fresh oranges at all (e.g. `[[0,2]]` or `[[0]]`) → `fresh == 0`, loop never runs, returns `0`.",
        "Isolated fresh orange unreachable by any rotten orange → `fresh > 0` after BFS ends, returns `-1`.",
        "Multiple starting rotten oranges → all seeded at minute `0` so they spread in parallel."
      ],
      commonMistake:
        "Looping with `while (!q.isEmpty())` and incrementing `minutes++` unconditionally at the end of every wave — that returns `minutes + 1` because the last batch of newly rotten oranges still gets popped once even though nothing else rots."
    },

    /* ========================= QUESTION 363 ========================= */
    {
      number: 363,
      title: "Walls and Gates",
      difficulty: "Medium",
      statement:
        "You are given an `m x n` grid `rooms` initialized with `-1` (a wall or obstacle), `0` (a gate), and `INF = 2147483647` (an empty room). Fill each empty room with the **distance to its nearest gate**. If it is impossible to reach a gate, leave it as `INF`.",
      example:
        "Input:  rooms = [\n  [INF,  -1,   0, INF],\n  [INF, INF, INF,  -1],\n  [INF,  -1, INF,  -1],\n  [  0,  -1, INF, INF]\n]\nOutput: [\n  [3, -1, 0,  1],\n  [2,  2, 1, -1],\n  [1, -1, 2, -1],\n  [0, -1, 3,  4]\n]",
      constraints: [
        "`m == rooms.length`, `n == rooms[i].length`",
        "`1 <= m, n <= 250`",
        "`rooms[i][j]` is `-1`, `0`, or `2^31 - 1` (`Integer.MAX_VALUE`)."
      ],
      howToThink: [
        "**Reverse the perspective!** Starting BFS from *every empty room* repeats huge amounts of work. Instead, start from *every gate (`0`)* at the same time!",
        "**Multi-source BFS guarantees optimality:** The first time the expanding wave from all gates reaches an empty room (`INF`), that distance is guaranteed to be the shortest distance to *any* gate.",
        "**Free visited check:** Only enqueue a neighbor if `rooms[nr][nc] == INF`. Once updated to `rooms[r][c] + 1`, it is no longer `INF` and will never be revisited."
      ],
      bruteForce: {
        approach:
          "For every empty room (`INF`), run a fresh BFS to find the shortest distance to any `0`. Store that distance back in `rooms[r][c]`.",
        time: "O((m * n)^2)",
        space: "O(m * n)",
        code: `import java.util.*;

class Solution {
    private static final int INF = Integer.MAX_VALUE;
    private static final int[][] DIRS = { {1,0}, {-1,0}, {0,1}, {0,-1} };

    public void wallsAndGates(int[][] rooms) {
        int m = rooms.length, n = rooms[0].length;
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (rooms[r][c] == INF) {
                    rooms[r][c] = bfsToNearestGate(rooms, r, c);
                }
            }
        }
    }

    private int bfsToNearestGate(int[][] rooms, int sr, int sc) {
        int m = rooms.length, n = rooms[0].length;
        boolean[][] seen = new boolean[m][n];
        Queue<int[]> q = new LinkedList<>();
        q.offer(new int[] { sr, sc, 0 });
        seen[sr][sc] = true;

        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int r = cur[0], c = cur[1], dist = cur[2];
            if (rooms[r][c] == 0) return dist;
            for (int[] d : DIRS) {
                int nr = r + d[0], nc = c + d[1];
                if (nr >= 0 && nr < m && nc >= 0 && nc < n
                        && !seen[nr][nc] && rooms[nr][nc] != -1) {
                    seen[nr][nc] = true;
                    q.offer(new int[] { nr, nc, dist + 1 });
                }
            }
        }
        return INF;
    }
}`
      },
      optimal: {
        approach:
          "Push all gate cells (`0`) into a queue. Run standard multi-source BFS: for each popped cell `(r, c)`, inspect its 4 neighbors; if a neighbor is in bounds and equals `INF`, set `rooms[nr][nc] = rooms[r][c] + 1` and push `(nr, nc)`.",
        time: "O(m * n)",
        space: "O(m * n)",
        code: `import java.util.*;

class Solution {
    private static final int INF = Integer.MAX_VALUE;
    private static final int[][] DIRS = { {1,0}, {-1,0}, {0,1}, {0,-1} };

    public void wallsAndGates(int[][] rooms) {
        int m = rooms.length, n = rooms[0].length;
        Queue<int[]> q = new LinkedList<>();

        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (rooms[r][c] == 0) {
                    q.offer(new int[] { r, c });
                }
            }
        }

        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int r = cur[0], c = cur[1];
            for (int[] d : DIRS) {
                int nr = r + d[0], nc = c + d[1];
                if (nr < 0 || nr >= m || nc < 0 || nc >= n
                        || rooms[nr][nc] != INF) {
                    continue;
                }
                rooms[nr][nc] = rooms[r][c] + 1;
                q.offer(new int[] { nr, nc });
            }
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Starting from all gates simultaneously visits every cell at most once, collapsing `O((m * n)^2)` repeated room-by-room searches down to `O(m * n)`.",
        alternatives: [
          "**DFS from each gate:** Works only if you allow revisiting cells when a shorter path is found (`dist < rooms[nr][nc]`), which can revisit cells many times and perform badly on large grids.",
          "**BFS from each gate sequentially:** Still repeats traversals across the grid; pushing all gates together solves it in one sweep."
        ],
        honestNote:
          "Notice this is the exact same Multi-Source BFS template as *Rotting Oranges* — recognizing *\"expand outward from all targets at once\"* unlocks an entire family of grid problems."
      },
      dryRun: {
        setup: "Trace a 1D slice `rooms = [[0, INF, INF, 0]]` (`q` seeded with `(0,0)` and `(0,3)`).",
        columns: ["Step", "Popped", "Updated neighbor", "rooms row"],
        rows: [
          ["1", "(0,0)", "(0,1) -> 1", "[0, 1, INF, 0]"],
          ["2", "(0,3)", "(0,2) -> 1", "[0, 1, 1, 0]"],
          ["3", "(0,1)", "none (both != INF)", "[0, 1, 1, 0]"],
          ["4", "(0,2)", "none (both != INF)", "[0, 1, 1, 0]"]
        ],
        result: "Final row: `[0, 1, 1, 0]` — each room got its shortest distance in one pass."
      },
      edgeCases: [
        "No gates at all → queue starts empty, all `INF` cells safely remain `INF`.",
        "Empty rooms completely boxed in by `-1` walls → never reached, stay `INF`.",
        "All walls or all gates → zero updates, exits immediately."
      ],
      commonMistake:
        "Checking `rooms[nr][nc] > rooms[r][c] + 1` with `INF = Integer.MAX_VALUE` — in Java, `rooms[r][c] + 1` could overflow if `rooms[r][c]` were ever `INF`, though checking `rooms[nr][nc] != INF` avoids both overflow and unnecessary re-enqueuing."
    },

    /* ========================= QUESTION 364 ========================= */
    {
      number: 364,
      title: "Surrounded Regions",
      difficulty: "Medium",
      statement:
        "Given an `m x n` matrix `board` containing `'X'` and `'O'`, capture all regions that are 4-directionally **surrounded** by `'X'`. A region is captured by flipping all `'O'`s into `'X'`s in that region. Any `'O'` connected to the border of the board is **not** surrounded and must remain `'O'`.",
      example:
        "Input:  board = [\n  ['X','X','X','X'],\n  ['X','O','O','X'],\n  ['X','X','O','X'],\n  ['X','O','X','X']\n]\nOutput: [\n  ['X','X','X','X'],\n  ['X','X','X','X'],\n  ['X','X','X','X'],\n  ['X','O','X','X']\n]",
      constraints: [
        "`m == board.length`, `n == board[i].length`",
        "`1 <= m, n <= 200`",
        "`board[i][j]` is `'X'` or `'O'`."
      ],
      howToThink: [
        "**Invert the question!** Checking whether every interior `'O'` region touches a border is messy (you have to explore the region, remember if it touched an edge, and then decide whether to flip it).",
        "**Ask the opposite:** Which `'O'`s **cannot** be captured? Exactly the ones reachable from an `'O'` sitting on the **border**!",
        "**Three-step plan:** (1) DFS/BFS from every border `'O'` and temporarily mark all reachable `'O'`s as `'S'` (safe). (2) Flip every remaining `'O'` to `'X'` (truly surrounded). (3) Restore every `'S'` back to `'O'`."
      ],
      bruteForce: {
        approach:
          "For every unvisited interior `'O'`, run BFS to collect its connected component and track a boolean `touchesBorder`. If `!touchesBorder`, flip every cell in that component list to `'X'`.",
        time: "O(m * n)",
        space: "O(m * n)",
        code: `import java.util.*;

class Solution {
    public void solve(char[][] board) {
        int m = board.length, n = board[0].length;
        boolean[][] visited = new boolean[m][n];
        int[][] dirs = { {1,0}, {-1,0}, {0,1}, {0,-1} };

        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (board[r][c] == 'O' && !visited[r][c]) {
                    List<int[]> comp = new ArrayList<>();
                    Queue<int[]> q = new LinkedList<>();
                    boolean touchesBorder = false;

                    q.offer(new int[] { r, c });
                    visited[r][c] = true;
                    while (!q.isEmpty()) {
                        int[] cur = q.poll();
                        comp.add(cur);
                        if (cur[0] == 0 || cur[0] == m - 1
                                || cur[1] == 0 || cur[1] == n - 1) {
                            touchesBorder = true;
                        }
                        for (int[] d : dirs) {
                            int nr = cur[0] + d[0], nc = cur[1] + d[1];
                            if (nr >= 0 && nr < m && nc >= 0 && nc < n
                                    && !visited[nr][nc] && board[nr][nc] == 'O') {
                                visited[nr][nc] = true;
                                q.offer(new int[] { nr, nc });
                            }
                        }
                    }
                    if (!touchesBorder) {
                        for (int[] p : comp) board[p[0]][p[1]] = 'X';
                    }
                }
            }
        }
    }
}`
      },
      optimal: {
        approach:
          "Run DFS from every `'O'` on the four borders (first/last row and first/last column), temporarily marking connected `'O'` cells as `'S'`. Then do one final sweep over the board: turn remaining `'O'` into `'X'`, and turn `'S'` back into `'O'`.",
        time: "O(m * n)",
        space: "O(m * n) recursion stack worst case",
        code: `class Solution {
    public void solve(char[][] board) {
        int m = board.length, n = board[0].length;

        // 1. Mark all border-connected 'O's as safe ('S')
        for (int r = 0; r < m; r++) {
            if (board[r][0] == 'O') dfs(board, r, 0);
            if (board[r][n - 1] == 'O') dfs(board, r, n - 1);
        }
        for (int c = 0; c < n; c++) {
            if (board[0][c] == 'O') dfs(board, 0, c);
            if (board[m - 1][c] == 'O') dfs(board, m - 1, c);
        }

        // 2. Capture trapped 'O' -> 'X', restore safe 'S' -> 'O'
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (board[r][c] == 'O') board[r][c] = 'X';
                else if (board[r][c] == 'S') board[r][c] = 'O';
            }
        }
    }

    private void dfs(char[][] board, int r, int c) {
        if (r < 0 || r >= board.length || c < 0 || c >= board[0].length
                || board[r][c] != 'O') {
            return;
        }
        board[r][c] = 'S';
        dfs(board, r + 1, c);
        dfs(board, r - 1, c);
        dfs(board, r, c + 1);
        dfs(board, r, c - 1);
    }
}`
      },
      whyThisPattern: {
        removes:
          "Starting from the border eliminates the `visited[][]` array, the temporary component list, and the `touchesBorder` bookkeeping.",
        alternatives: [
          "**Iterative BFS from the border:** Same idea and avoids recursion depth issues if the board grows much larger than `200 x 200`.",
          "**Union-Find with a dummy `BORDER` node:** Clean alternative — union every border `'O'` with a dummy node, union adjacent `'O'`s, then flip any `'O'` not connected to `BORDER`."
        ],
        honestNote:
          "This *\"reverse from the boundary\"* trick is one of the highest-leverage graph instincts in interviews — it directly sets up the next problem (*Pacific Atlantic Water Flow*)."
      },
      dryRun: {
        setup: "Trace a 3x3 board: `[['X','O','X'],['X','O','X'],['X','X','X']]` with a middle `'O'` attached to the top edge.",
        columns: ["Phase", "Action", "Board state"],
        rows: [
          ["Border DFS", "Start at (0,1), mark (0,1) and (1,1) as 'S'", "[X,S,X], [X,S,X], [X,X,X]"],
          ["Final sweep", "Restore 'S' -> 'O' (no trapped 'O' left)", "[X,O,X], [X,O,X], [X,X,X]"]
        ],
        result: "Neither `'O'` is captured because the component touches row 0."
      },
      edgeCases: [
        "1x1 or 2x2 board → every cell is on the border, so nothing is ever captured.",
        "Entire board is `'X'` or entire board is `'O'` → works cleanly with zero flips.",
        "A snaking `'O'` region that winds deep inside but touches a border cell once → saved as a whole."
      ],
      commonMistake:
        "Using the digit `'0'` instead of the uppercase letter `'O'` in comparisons, or restoring `'S'` before flipping `'O'` (which would flip the safe cells too!)."
    },

    /* ========================= QUESTION 365 ========================= */
    {
      number: 365,
      title: "Pacific Atlantic Water Flow",
      difficulty: "Medium",
      statement:
        "You are given an `m x n` integer matrix `heights`. The **Pacific** ocean borders the **top** and **left** edges; the **Atlantic** ocean borders the **bottom** and **right** edges. Rain water can flow from a cell to a 4-directionally adjacent cell whose height is **less than or equal** to the current cell's height. Return all coordinates `[r, c]` from which water can flow to **both** oceans.",
      example:
        "Input:  heights = [[1,2,2,3,5],[3,2,3,4,4],[2,4,5,3,1],[6,7,1,4,5],[5,1,1,2,4]]\nOutput: [[0,4],[1,3],[1,4],[2,2],[3,0],[3,1],[4,0]]",
      constraints: [
        "`m == heights.length`, `n == heights[i].length`",
        "`1 <= m, n <= 200`",
        "`0 <= heights[r][c] <= 10^5`"
      ],
      howToThink: [
        "**Avoid checking every cell downhill:** Running DFS/BFS from every cell `(r, c)` to see if it reaches both oceans repeats work massively.",
        "**Reverse the flow — walk uphill from the oceans!** Water flows downhill from `A -> B` (`heights[A] >= heights[B]`) iff climbing uphill goes `B -> A` (`heights[A] >= heights[B]`).",
        "**Take the intersection:** Do one flood-fill (`pacific[][]`) from the top & left borders, and one (`atlantic[][]`) from the bottom & right borders. Every cell marked `true` in **both** matrices is an answer!"
      ],
      bruteForce: {
        approach:
          "For every cell `(r, c)`, run a DFS/BFS walking downhill (`nextHeight <= curHeight`) to check if it can reach row 0 / col 0 (Pacific) and another check for row m-1 / col n-1 (Atlantic).",
        time: "O((m * n)^2)",
        space: "O(m * n)",
        code: `import java.util.*;

class Solution {
    private static final int[][] DIRS = { {1,0}, {-1,0}, {0,1}, {0,-1} };

    public List<List<Integer>> pacificAtlantic(int[][] heights) {
        int m = heights.length, n = heights[0].length;
        List<List<Integer>> res = new ArrayList<>();
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                boolean[] seen = new boolean[2]; // [0]=Pacific, [1]=Atlantic
                dfs(heights, r, c, new boolean[m][n], seen);
                if (seen[0] && seen[1]) {
                    res.add(Arrays.asList(r, c));
                }
            }
        }
        return res;
    }

    private void dfs(int[][] h, int r, int c, boolean[][] vis, boolean[] seen) {
        int m = h.length, n = h[0].length;
        vis[r][c] = true;
        if (r == 0 || c == 0) seen[0] = true;
        if (r == m - 1 || c == n - 1) seen[1] = true;
        for (int[] d : DIRS) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nr < m && nc >= 0 && nc < n
                    && !vis[nr][nc] && h[nr][nc] <= h[r][c]) {
                dfs(h, nr, nc, vis, seen);
            }
        }
    }
}`
      },
      optimal: {
        approach:
          "Create two `boolean[m][n]` arrays: `pacific` and `atlantic`. Start uphill DFS (`nextHeight >= curHeight`) from all Pacific border cells (top row, left col) and from all Atlantic border cells (bottom row, right col). Return every `(r, c)` where `pacific[r][c] && atlantic[r][c]`.",
        time: "O(m * n)",
        space: "O(m * n)",
        code: `import java.util.*;

class Solution {
    private static final int[][] DIRS = { {1,0}, {-1,0}, {0,1}, {0,-1} };

    public List<List<Integer>> pacificAtlantic(int[][] heights) {
        int m = heights.length, n = heights[0].length;
        boolean[][] pacific = new boolean[m][n];
        boolean[][] atlantic = new boolean[m][n];

        for (int r = 0; r < m; r++) {
            dfs(heights, r, 0, pacific);
            dfs(heights, r, n - 1, atlantic);
        }
        for (int c = 0; c < n; c++) {
            dfs(heights, 0, c, pacific);
            dfs(heights, m - 1, c, atlantic);
        }

        List<List<Integer>> res = new ArrayList<>();
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (pacific[r][c] && atlantic[r][c]) {
                    res.add(Arrays.asList(r, c));
                }
            }
        }
        return res;
    }

    private void dfs(int[][] h, int r, int c, boolean[][] reachable) {
        reachable[r][c] = true;
        for (int[] d : DIRS) {
            int nr = r + d[0], nc = c + d[1];
            if (nr < 0 || nr >= h.length || nc < 0 || nc >= h[0].length
                    || reachable[nr][nc] || h[nr][nc] < h[r][c]) {
                continue;
            }
            dfs(h, nr, nc, reachable);
        }
    }
}`
      },
      whyThisPattern: {
        removes:
          "Reversing the search from the two ocean borders visits every cell at most twice (once per ocean) instead of re-exploring the entire grid from every single cell.",
        alternatives: [
          "**Multi-source BFS from each ocean:** Same `O(m * n)` time and space; safer against deep recursion stacks if grids ever grow huge.",
          "**Single pass with bitmask `int[m][n]` (1=Pacific, 2=Atlantic):** Tiny constant-factor memory win over two boolean matrices, slightly less readable."
        ],
        honestNote:
          "The top-right corner `(0, n - 1)` and bottom-left corner `(m - 1, 0)` touch **both** oceans, so they are always in the output (even on a 1x1 grid)."
      },
      dryRun: {
        setup: "Trace a 2x2 grid `heights = [[1, 2], [2, 1]]`.",
        columns: ["Pass", "Starts", "Reachable cells (uphill)"],
        rows: [
          ["Pacific", "(0,0), (0,1), (1,0)", "(0,0), (0,1), (1,0)"],
          ["Atlantic", "(0,1), (1,0), (1,1)", "(0,1), (1,0), (1,1)"],
          ["Intersection", "Both true", "(0,1) and (1,0)"]
        ],
        result: "Returns `[[0,1], [1,0]]` (both corners of height 2 flow to both oceans)."
      },
      edgeCases: [
        "1x1 grid `[[5]]` → returns `[[0, 0]]`.",
        "Flat plateau (all cells equal height) → water flows freely both ways, so **all** cells are returned.",
        "Strict inequality mistake: equal heights **do** allow flow (`>=` uphill, so skip only `<`)."
      ],
      commonMistake:
        "Skipping neighbors when `h[nr][nc] <= h[r][c]` instead of `h[nr][nc] < h[r][c]` — that blocks water from flowing across flat cells of equal height."
    },

    /* ========================= QUESTION 366 ========================= */
    {
      number: 366,
      title: "Keys and Rooms",
      difficulty: "Medium",
      statement:
        "There are `n` rooms labeled `0` to `n - 1`. All rooms are locked except room `0`. Each room `i` holds a list of keys `rooms.get(i)` that unlock other rooms. Return `true` if you can visit **all** `n` rooms starting from room `0`, and `false` otherwise.",
      example:
        "Input:  rooms = [[1,3],[3,0,1],[2],[0]]\nOutput: false\n\nExplanation: Room 0 gives keys 1 and 3. From them you can only reach 0, 1, and 3 — never room 2.",
      constraints: [
        "`n == rooms.length`",
        "`2 <= n <= 1000`",
        "`0 <= rooms[i].length <= 1000`",
        "Total keys across all rooms `<= 3000`."
      ],
      howToThink: [
        "**Spot the graph immediately!** `rooms` is already handed to you as a **directed adjacency list**! Room `i` has a directed edge to every key `k` inside `rooms.get(i)`.",
        "**Read the goal:** Starting from node `0`, can you reach all `n` nodes?",
        "**Count visited nodes:** Run a simple DFS or BFS from `0` with `boolean[] visited` and a `visitedCount`. Return `visitedCount == n`."
      ],
      bruteForce: {
        approach:
          "Repeatedly scan all unlocked rooms to collect any new keys into a `Set<Integer>` until a full pass adds zero new keys, then check if `unlocked.size() == n`.",
        time: "O(n * (n + E))",
        space: "O(n)",
        code: `import java.util.*;

class Solution {
    public boolean canVisitAllRooms(List<List<Integer>> rooms) {
        int n = rooms.size();
        Set<Integer> unlocked = new HashSet<>();
        unlocked.add(0);

        boolean changed = true;
        while (changed) {
            changed = false;
            Set<Integer> toAdd = new HashSet<>();
            for (int r : unlocked) {
                for (int key : rooms.get(r)) {
                    if (!unlocked.contains(key)) {
                        toAdd.add(key);
                        changed = true;
                    }
                }
            }
            unlocked.addAll(toAdd);
        }
        return unlocked.size() == n;
    }
}`
      },
      optimal: {
        approach:
          "Treat `rooms` as a directed graph's adjacency list. Run DFS (or BFS) starting at room `0`, tracking `boolean[] visited` and counting unique rooms entered. Return `count == n`.",
        time: "O(V + E)",
        space: "O(V)",
        code: `import java.util.*;

class Solution {
    public boolean canVisitAllRooms(List<List<Integer>> rooms) {
        int n = rooms.size();
        boolean[] visited = new boolean[n];
        Queue<Integer> q = new LinkedList<>();
        q.offer(0);
        visited[0] = true;
        int count = 1;

        while (!q.isEmpty()) {
            int room = q.poll();
            for (int key : rooms.get(room)) {
                if (!visited[key]) {
                    visited[key] = true;
                    count++;
                    q.offer(key);
                }
            }
        }
        return count == n;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Standard BFS/DFS explores each newly unlocked room and its keys exactly once instead of re-scanning all previously unlocked rooms in every iteration.",
        alternatives: [
          "**Recursive DFS:** Equally fast `O(V + E)` and slightly shorter code — both are completely optimal here.",
          "**Union-Find:** Does **not** work here because keys are **directed** edges (having a key from `A -> B` does not mean `B -> A`)."
        ],
        honestNote:
          "Classic disguise problem: once you recognize `rooms` as an already-built directed adjacency list, it is a textbook reachability check from vertex `0`."
      },
      dryRun: {
        setup: "Trace `rooms = [[1],[2],[3],[]]` (`n = 4`).",
        columns: ["Step", "Popped room", "Keys found", "Queue after", "count"],
        rows: [
          ["1", "init", "—", "[0]", "1"],
          ["2", "0", "1 (new)", "[1]", "2"],
          ["3", "1", "2 (new)", "[2]", "3"],
          ["4", "2", "3 (new)", "[3]", "4"],
          ["5", "3", "none", "[]", "4"]
        ],
        result: "`count (4) == n (4)` → returns `true`."
      },
      edgeCases: [
        "Room contains its own key (self-loop) or duplicate keys → `visited[key]` handles both cleanly.",
        "Room `0` has no keys `[[], [0]]` → returns `false`.",
        "Key sits inside an unreachable cycle (e.g., `2 -> 2`) → never reached, `count < n`, returns `false`."
      ],
      commonMistake:
        "Checking only if every key `1..n-1` appears somewhere in `rooms` — a key could exist inside a locked room that you can never enter!"
    },

    /* ========================= QUESTION 367 ========================= */
    {
      number: 367,
      title: "Shortest Path in Binary Matrix",
      difficulty: "Medium",
      statement:
        "Given an `n x n` binary matrix `grid`, return the length of the shortest clear path from the top-left cell `(0, 0)` to the bottom-right cell `(n - 1, n - 1)`. A clear path visits only `0` cells and moves in **8 directions** (horizontal, vertical, or diagonal). Length is the **number of visited cells** (so `(0,0)` counts as 1). Return `-1` if no clear path exists.",
      example:
        "Input:  grid = [[0,0,0],[1,1,0],[1,1,0]]\nOutput: 4\n\nExplanation: (0,0) -> (0,1) -> (1,2) -> (2,2) visits 4 cells.",
      constraints: [
        "`n == grid.length == grid[i].length`",
        "`1 <= n <= 100`",
        "`grid[i][j]` is `0` or `1`."
      ],
      howToThink: [
        "**Every move costs 1 → BFS!** Whenever a grid asks for the **shortest path** and every step has equal weight `1`, BFS guarantees the very first time you reach `(n - 1, n - 1)` is the shortest length.",
        "**Watch the direction count:** **8 directions** (include the 4 diagonals!), not 4.",
        "**Check blocked endpoints first:** If `grid[0][0] == 1` or `grid[n - 1][n - 1] == 1`, return `-1` immediately. Remember to start `length = 1` because the starting cell counts."
      ],
      bruteForce: {
        approach:
          "Use DFS with backtracking to explore every possible simple clear path from `(0, 0)` to `(n - 1, n - 1)` and record the minimum length found.",
        time: "O(8^(n^2)) exponential",
        space: "O(n^2)",
        code: `class Solution {
    private static final int[][] DIRS = {
        {1,0}, {-1,0}, {0,1}, {0,-1},
        {1,1}, {1,-1}, {-1,1}, {-1,-1}
    };
    private int best = Integer.MAX_VALUE;

    public int shortestPathBinaryMatrix(int[][] grid) {
        int n = grid.length;
        if (grid[0][0] == 1 || grid[n - 1][n - 1] == 1) return -1;
        dfs(grid, 0, 0, 1);
        return best == Integer.MAX_VALUE ? -1 : best;
    }

    private void dfs(int[][] grid, int r, int c, int len) {
        int n = grid.length;
        if (len >= best) return;
        if (r == n - 1 && c == n - 1) {
            best = len;
            return;
        }
        grid[r][c] = 1; // mark visited on current path
        for (int[] d : DIRS) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] == 0) {
                dfs(grid, nr, nc, len + 1);
            }
        }
        grid[r][c] = 0; // backtrack
    }
}`
      },
      optimal: {
        approach:
          "Guard against blocked start/end cells. Run level-by-level **8-directional BFS** starting at `(0, 0)` with `dist = 1`. Mark cells visited by setting `grid[nr][nc] = 1` when enqueuing. Return `dist` as soon as `(n - 1, n - 1)` is popped; return `-1` if the queue empties.",
        time: "O(n^2)",
        space: "O(n^2)",
        code: `import java.util.*;

class Solution {
    private static final int[][] DIRS = {
        {1,0}, {-1,0}, {0,1}, {0,-1},
        {1,1}, {1,-1}, {-1,1}, {-1,-1}
    };

    public int shortestPathBinaryMatrix(int[][] grid) {
        int n = grid.length;
        if (grid[0][0] == 1 || grid[n - 1][n - 1] == 1) return -1;

        Queue<int[]> q = new LinkedList<>();
        q.offer(new int[] { 0, 0 });
        grid[0][0] = 1; // mark visited
        int dist = 1;

        while (!q.isEmpty()) {
            int size = q.size();
            for (int i = 0; i < size; i++) {
                int[] cur = q.poll();
                int r = cur[0], c = cur[1];
                if (r == n - 1 && c == n - 1) return dist;

                for (int[] d : DIRS) {
                    int nr = r + d[0], nc = c + d[1];
                    if (nr >= 0 && nr < n && nc >= 0 && nc < n
                            && grid[nr][nc] == 0) {
                        grid[nr][nc] = 1;
                        q.offer(new int[] { nr, nc });
                    }
                }
            }
            dist++;
        }
        return -1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "BFS explores in strictly increasing path-length order, visiting each cell **at most once** instead of backtracking across exponentially many paths.",
        alternatives: [
          "**Dijkstra's algorithm:** Works, but adds an unnecessary `log(n^2)` heap factor when every step costs `1`.",
          "**A* search (heuristic = Chebyshev distance):** Faster in practice on open maps, but still `O(n^2)` worst case — plain BFS is the cleanest interview choice."
        ],
        honestNote:
          "If the interviewer asks you **not** to mutate `grid`, swap `grid[nr][nc] = 1` for a `boolean[][] visited` matrix with the exact same `O(n^2)` complexity."
      },
      dryRun: {
        setup: "Trace `grid = [[0,1],[1,0]]` (`n = 2`).",
        columns: ["dist", "Wave popped", "Valid 8-dir neighbors", "Action"],
        rows: [
          ["1", "(0,0)", "(1,1) diagonal is 0!", "Mark (1,1)=1, enqueue (1,1)"],
          ["2", "(1,1)", "—", "Reached (n-1, n-1)! Return 2"]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "`grid = [[0]]` (1x1 clear grid) → popped at `dist = 1`, matches `(0, 0)`, returns `1`.",
        "`grid[0][0] == 1` or `grid[n-1][n-1] == 1` → immediate `-1`.",
        "Only diagonal path exists (like `[[0,1],[1,0]]`) → 8-dir BFS finds it cleanly."
      ],
      commonMistake:
        "Using only 4 directions instead of 8, or returning the number of **edges** (`dist` starting at `0`) instead of the number of **visited cells** (`dist` starting at `1`)."
    },

    /* ========================= QUESTION 368 ========================= */
    {
      number: 368,
      title: "Course Schedule",
      difficulty: "Medium",
      statement:
        "There are `numCourses` courses labeled `0` to `numCourses - 1`. You are given `prerequisites` where `[a, b]` means you **must take course `b` before course `a`**. Return `true` if it is possible to finish **all** courses, and `false` otherwise.",
      example:
        "Input:  numCourses = 2, prerequisites = [[1,0],[0,1]]\nOutput: false\n\nExplanation: To take course 1 you need course 0, and to take course 0 you need course 1 — a cycle!",
      constraints: [
        "`1 <= numCourses <= 2000`",
        "`0 <= prerequisites.length <= 5000`",
        "All prerequisite pairs `[a, b]` are unique."
      ],
      howToThink: [
        "**Model as a directed graph:** Each course is a vertex. `[a, b]` means a directed edge `b -> a` (\"`b` unlocks `a`\").",
        "**Reframe the question:** Can you finish all courses iff there is **no cycle** in this directed graph (i.e., it is a **DAG**)?",
        "**Use Kahn's Topological Sort (BFS):** Count `indegree` (number of unmet prerequisites) for each course. Push all courses with `indegree == 0` into a queue. Repeatedly take a course, decrease the `indegree` of courses it unlocks, and enqueue any that hit `0`. If you finish all `numCourses`, there is no cycle!"
      ],
      bruteForce: {
        approach:
          "Run a DFS from every single course tracking the active recursion path (without caching verified safe nodes) to check whether any path loops back to a course already on the current stack.",
        time: "O(V * (V + E)) worst case (or exponential on diamond DAGs without memoization)",
        space: "O(V + E)",
        code: `import java.util.*;

class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
        for (int[] p : prerequisites) adj.get(p[1]).add(p[0]);

        boolean[] onPath = new boolean[numCourses];
        for (int c = 0; c < numCourses; c++) {
            if (hasCycle(adj, c, onPath)) return false;
        }
        return true;
    }

    private boolean hasCycle(List<List<Integer>> adj, int u, boolean[] onPath) {
        if (onPath[u]) return true;
        onPath[u] = true;
        for (int v : adj.get(u)) {
            if (hasCycle(adj, v, onPath)) return true;
        }
        onPath[u] = false;
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Build adjacency list `b -> a` and `int[] indegree`. Seed a queue with all courses having `indegree[i] == 0`. Pop each course, increment `taken`, and decrement `indegree[next]` for each dependent course; push `next` when its `indegree` hits `0`. Return `taken == numCourses`.",
        time: "O(V + E)",
        space: "O(V + E)",
        code: `import java.util.*;

class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
        int[] indegree = new int[numCourses];

        for (int[] p : prerequisites) {
            int course = p[0], prereq = p[1];
            adj.get(prereq).add(course);
            indegree[course]++;
        }

        Queue<Integer> q = new LinkedList<>();
        for (int i = 0; i < numCourses; i++) {
            if (indegree[i] == 0) q.offer(i);
        }

        int taken = 0;
        while (!q.isEmpty()) {
            int cur = q.poll();
            taken++;
            for (int next : adj.get(cur)) {
                if (--indegree[next] == 0) {
                    q.offer(next);
                }
            }
        }
        return taken == numCourses;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Kahn's BFS processes every vertex and every edge **at most once**, cleanly catching any cycle (since nodes inside or downstream of a cycle never reach `indegree == 0`).",
        alternatives: [
          "**3-color DFS (`0`=unvisited, `1`=visiting, `2`=done):** Also `O(V + E)`! Both are classic interview gold; Kahn's BFS has zero recursion overhead and directly produces the course order for *Course Schedule II*.",
          "**Union-Find:** **Does not work** for directed cycle detection — Union-Find only tracks undirected connectivity."
        ],
        honestNote:
          "Remember: **no `visited` array is needed in Kahn's algorithm** because a node's `indegree` hits `0` at most once."
      },
      dryRun: {
        setup: "Trace `numCourses = 4, prerequisites = [[1,0],[2,1],[3,2]]` (chain `0 -> 1 -> 2 -> 3`).",
        columns: ["Step", "Popped", "taken", "indegree[0..3]", "Queue after"],
        rows: [
          ["init", "—", "0", "[0, 1, 1, 1]", "[0]"],
          ["1", "0", "1", "[0, 0, 1, 1]", "[1]"],
          ["2", "1", "2", "[0, 0, 0, 1]", "[2]"],
          ["3", "2", "3", "[0, 0, 0, 0]", "[3]"],
          ["4", "3", "4", "[0, 0, 0, 0]", "[]"]
        ],
        result: "`taken (4) == numCourses (4)` → returns `true`."
      },
      edgeCases: [
        "No prerequisites `[]` → all courses start with `indegree == 0`, returns `true`.",
        "Self-dependency `[[0, 0]]` → course `0` has `indegree == 1`, queue starts empty, returns `false`.",
        "Disconnected components where one component has a cycle and another is valid → `taken < numCourses`, returns `false`."
      ],
      commonMistake:
        "Reversing the edge direction (`adj.get(course).add(prereq)`): for `canFinish` alone the graph transpose actually has the same cycles, **but** it produces the backwards order in *Course Schedule II* — always build `prereq -> course` consistently."
    },

    /* ========================= QUESTION 369 ========================= */
    {
      number: 369,
      title: "Course Schedule II",
      difficulty: "Medium",
      statement:
        "Given `numCourses` labeled `0` to `numCourses - 1` and `prerequisites` where `[a, b]` means you must take course `b` **before** course `a`, return **any valid ordering** of courses to finish them all. If it is impossible (due to a cycle), return an **empty array** `new int[0]`.",
      example:
        "Input:  numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]\nOutput: [0, 1, 2, 3]\n\nExplanation: Course 0 has no prerequisites. Then 1 and 2 can be taken in either order, and finally 3.",
      constraints: [
        "`1 <= numCourses <= 2000`",
        "`0 <= prerequisites.length <= numCourses * (numCourses - 1)`",
        "All prerequisite pairs are distinct."
      ],
      howToThink: [
        "**Extend *Course Schedule* directly:** Every time Kahn's BFS pops a course from the queue, *all* of its prerequisites have already been processed — so append it straight to `order[idx++]`!",
        "**Check the edge direction carefully:** `[a, b]` means `b` comes *before* `a`, so the directed edge is `b -> a` and `indegree[a]++`.",
        "**Detect impossibility at the end:** If `idx == numCourses`, return `order`; otherwise a cycle trapped the remaining courses, so return `new int[0]`."
      ],
      bruteForce: {
        approach:
          "Repeatedly scan all `numCourses` courses to find one not yet taken whose prerequisites are all already taken. If a pass finds none before completing all courses, return an empty array.",
        time: "O(V^2 + V * E)",
        space: "O(V + E)",
        code: `import java.util.*;

class Solution {
    public int[] findOrder(int numCourses, int[][] prerequisites) {
        int[] indegree = new int[numCourses];
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
        for (int[] p : prerequisites) {
            adj.get(p[1]).add(p[0]);
            indegree[p[0]]++;
        }

        boolean[] taken = new boolean[numCourses];
        int[] order = new int[numCourses];
        for (int step = 0; step < numCourses; step++) {
            int pick = -1;
            for (int c = 0; c < numCourses; c++) {
                if (!taken[c] && indegree[c] == 0) {
                    pick = c;
                    break;
                }
            }
            if (pick == -1) return new int[0];
            taken[pick] = true;
            order[step] = pick;
            for (int next : adj.get(pick)) indegree[next]--;
        }
        return order;
    }
}`
      },
      optimal: {
        approach:
          "Run Kahn's Topological Sort: build adjacency list `prereq -> course` and `indegree[]`. Push all `indegree == 0` courses into a queue. As each course is popped, record it in `order[idx++]`, decrement `indegree` of its dependents, and enqueue any that hit `0`. Return `idx == numCourses ? order : new int[0]`.",
        time: "O(V + E)",
        space: "O(V + E)",
        code: `import java.util.*;

class Solution {
    public int[] findOrder(int numCourses, int[][] prerequisites) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
        int[] indegree = new int[numCourses];

        for (int[] p : prerequisites) {
            int course = p[0], prereq = p[1];
            adj.get(prereq).add(course);
            indegree[course]++;
        }

        Queue<Integer> q = new LinkedList<>();
        for (int i = 0; i < numCourses; i++) {
            if (indegree[i] == 0) q.offer(i);
        }

        int[] order = new int[numCourses];
        int idx = 0;
        while (!q.isEmpty()) {
            int cur = q.poll();
            order[idx++] = cur;
            for (int next : adj.get(cur)) {
                if (--indegree[next] == 0) {
                    q.offer(next);
                }
            }
        }
        return idx == numCourses ? order : new int[0];
    }
}`
      },
      whyThisPattern: {
        removes:
          "The ready-queue tracks courses with `indegree == 0` directly, eliminating the repeated linear scan across all vertices in every step.",
        alternatives: [
          "**3-color DFS post-order (then reverse):** Equally fast `O(V + E)`, appending each node when finishing all its outgoing neighbors and reversing the final list.",
          "**PriorityQueue instead of Queue:** Only needed if a follow-up asks for the **lexicographically smallest** valid ordering."
        ],
        honestNote:
          "Kahn's BFS is usually easier to explain and debug in interviews because you do not need to reverse the output array or maintain 3 DFS color states."
      },
      dryRun: {
        setup: "Trace `numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]`.",
        columns: ["Step", "Popped", "order so far", "indegree[0..3]", "Queue after"],
        rows: [
          ["init", "—", "[]", "[0, 1, 1, 2]", "[0]"],
          ["1", "0", "[0]", "[0, 0, 0, 2]", "[1, 2]"],
          ["2", "1", "[0, 1]", "[0, 0, 0, 1]", "[2]"],
          ["3", "2", "[0, 1, 2]", "[0, 0, 0, 0]", "[3]"],
          ["4", "3", "[0, 1, 2, 3]", "[0, 0, 0, 0]", "[]"]
        ],
        result: "`idx == 4 == numCourses`; returns `[0, 1, 2, 3]`."
      },
      edgeCases: [
        "`prerequisites = []` → returns `[0, 1, ..., numCourses - 1]`.",
        "Cycle exists anywhere in the graph → `idx < numCourses`, returns `new int[0]`.",
        "Multiple valid orderings → any valid topological order is accepted."
      ],
      commonMistake:
        "Returning `order` directly even when `idx < numCourses` — that leaves trailing zeros in the array instead of returning `new int[0]` to signal a cycle."
    },

    /* ========================= QUESTION 370 ========================= */
    {
      number: 370,
      title: "Find Eventual Safe States",
      difficulty: "Medium",
      statement:
        "You are given a directed graph of `n` nodes labeled `0` to `n - 1` as an adjacency list `graph` (`graph[i]` contains all nodes reachable in one step from `i`). A node is **terminal** if it has no outgoing edges. A node is **safe** if **every** possible path starting from it leads to a terminal node (never gets trapped in a cycle). Return all safe nodes in **ascending order**.",
      example:
        "Input:  graph = [[1,2],[2,3],[5],[0],[5],[],[]]\nOutput: [2, 4, 5, 6]\n\nExplanation: Nodes 5 and 6 are terminal. Nodes 2 and 4 only lead to 5. Nodes 0, 1, and 3 can reach the cycle 0 -> 1 -> 3 -> 0.",
      constraints: [
        "`n == graph.length`",
        "`1 <= n <= 10^4`",
        "`0 <= graph[i].length <= n`",
        "Graph may contain self-loops."
      ],
      howToThink: [
        "**Notice what \"safe\" really means:** A node is safe iff **none** of the paths from it ever enter a cycle (or reach a node that can enter a cycle).",
        "**Two super clean ways to solve it:**",
        "• **3-Color DFS (shortest code!):** `0` = unvisited, `1` = currently on recursion stack (unsafe until proven otherwise!), `2` = verified safe. If DFS from `u` only reaches state-`2` nodes, mark `u` as `2`!",
        "• **Reverse-graph Kahn's BFS:** Reverse every edge `u -> v` to `v -> u`. Terminal nodes now have `indegree == 0`! Peel them off with Kahn's algorithm — every node that gets popped is safe."
      ],
      bruteForce: {
        approach:
          "For every node `i`, run a fresh DFS checking if any path reaches a cycle; without caching proven-safe/unsafe states, the same subgraphs get re-explored repeatedly.",
        time: "Exponential worst case on DAGs with shared subpaths",
        space: "O(V)",
        code: `import java.util.*;

class Solution {
    public List<Integer> eventualSafeNodes(int[][] graph) {
        List<Integer> res = new ArrayList<>();
        boolean[] onPath = new boolean[graph.length];
        for (int i = 0; i < graph.length; i++) {
            if (!reachesCycle(graph, i, onPath)) {
                res.add(i);
            }
        }
        return res;
    }

    private boolean reachesCycle(int[][] graph, int u, boolean[] onPath) {
        if (onPath[u]) return true;
        onPath[u] = true;
        for (int v : graph[u]) {
            if (reachesCycle(graph, v, onPath)) {
                onPath[u] = false;
                return true;
            }
        }
        onPath[u] = false;
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Use **3-color DFS** with `int[] state = new int[n]` (`0` = unvisited, `1` = visiting/unsafe, `2` = safe). For each node `i` from `0` to `n - 1`, if `isSafe(graph, i, state)` returns `true`, add `i` to the answer. Since we iterate `i` in order, the result is automatically sorted!",
        time: "O(V + E)",
        space: "O(V)",
        code: `import java.util.*;

class Solution {
    // state: 0 = unvisited, 1 = visiting (or known unsafe), 2 = safe
    public List<Integer> eventualSafeNodes(int[][] graph) {
        int n = graph.length;
        int[] state = new int[n];
        List<Integer> safe = new ArrayList<>();

        for (int i = 0; i < n; i++) {
            if (isSafe(graph, i, state)) {
                safe.add(i);
            }
        }
        return safe;
    }

    private boolean isSafe(int[][] graph, int u, int[] state) {
        if (state[u] != 0) {
            return state[u] == 2; // 2 => safe, 1 => cycle/unsafe
        }
        state[u] = 1; // assume visiting/unsafe until all neighbors pass
        for (int v : graph[u]) {
            if (!isSafe(graph, v, state)) {
                return false; // leave state[u] = 1 so future callers return false in O(1)!
            }
        }
        state[u] = 2; // every outgoing path is safe
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Caching states `1` (unsafe/visiting) and `2` (safe) ensures every vertex and every edge is explored **exactly once**, avoiding exponential re-exploration.",
        alternatives: [
          "**Reverse-graph Kahn's Topological Sort:** Also `O(V + E)` and completely iterative (zero recursion risk). Build reverse edges `v -> u`, count original outdegrees, queue nodes with `outdegree == 0`, then return sorted indices (or collect `boolean[] safe` and iterate `0..n-1`).",
          "**Plain 2-state `visited[]`:** Fails! It cannot distinguish a node currently on the active recursion stack (cycle) from a node already finished safely on another branch."
        ],
        honestNote:
          "Leaving `state[u] = 1` on `return false` is a brilliant detail: any later node that discovers an edge to `u` immediately knows `u` leads to a cycle in `O(1)` time."
      },
      dryRun: {
        setup: "Trace `graph = [[1,2],[2,3],[5],[0],[5],[],[]]` (`state` starts all `0`).",
        columns: ["Start node", "DFS trace & state updates", "Safe?"],
        rows: [
          ["0", "0(1) -> 1(1) -> 2(1) -> 5(2) => 2(2); 1 -> 3(1) -> 0(1!) cycle!", "false (0,1,3 stay 1)"],
          ["1", "state[1] == 1 (cached unsafe)", "false"],
          ["2", "state[2] == 2 (cached safe)", "true"],
          ["3", "state[3] == 1 (cached unsafe)", "false"],
          ["4", "4(1) -> 5(2) => 4(2)", "true"],
          ["5", "state[5] == 2 (cached safe)", "true"],
          ["6", "6(1) -> no edges => 6(2)", "true"]
        ],
        result: "Returns `[2, 4, 5, 6]` in ascending order."
      },
      edgeCases: [
        "Self-loop `graph = [[0]]` → `state[0]` becomes `1`, sees `state[0] == 1`, returns `false` → `[]`.",
        "All terminal nodes `graph = [[],[],[]]` → all become `2`, returns `[0, 1, 2]`.",
        "Node with one safe edge and one cycle edge → returns `false` because **every** path must be safe."
      ],
      commonMistake:
        "Resetting `state[u] = 0` when `isSafe` returns `false` — that causes future calls reaching `u` to re-explore the entire unsafe subgraph instead of short-circuiting in `O(1)`."
    },

    /* ========================= QUESTION 371 ========================= */
    {
      number: 371,
      title: "Number of Connected Components in an Undirected Graph",
      difficulty: "Medium",
      statement:
        "You have a graph of `n` nodes labeled `0` to `n - 1` and an array `edges` where `edges[i] = [u, v]` indicates an undirected edge between `u` and `v`. Return the number of **connected components** in the graph.",
      example:
        "Input:  n = 5, edges = [[0,1],[1,2],[3,4]]\nOutput: 2\n\nExplanation: Components are {0, 1, 2} and {3, 4}.",
      constraints: [
        "`1 <= n <= 2000`",
        "`0 <= edges.length <= 5000`",
        "No duplicate edges and no self-loops."
      ],
      howToThink: [
        "**Start with the simplest mental model:** Before adding any edges, you have `n` isolated components (every node is its own island).",
        "**Each successful merge reduces the count by 1:** When you process edge `[u, v]`, if `u` and `v` are already in the same component, nothing changes. Otherwise, merge them and decrement `components--`!",
        "**Reach for Union-Find:** With path compression and union by rank, each `union` takes amortized `O(α(n))` (practically `O(1)`) without even allocating an adjacency list."
      ],
      bruteForce: {
        approach:
          "Build an adjacency list and loop `i` from `0` to `n - 1`. Each time `i` is unvisited, increment `components` and run DFS/BFS to mark every node in its component visited.",
        time: "O(V + E)",
        space: "O(V + E)",
        code: `import java.util.*;

class Solution {
    public int countComponents(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(e[1]);
            adj.get(e[1]).add(e[0]);
        }

        boolean[] visited = new boolean[n];
        int components = 0;
        for (int i = 0; i < n; i++) {
            if (!visited[i]) {
                components++;
                Queue<Integer> q = new LinkedList<>();
                q.offer(i);
                visited[i] = true;
                while (!q.isEmpty()) {
                    int u = q.poll();
                    for (int v : adj.get(u)) {
                        if (!visited[v]) {
                            visited[v] = true;
                            q.offer(v);
                        }
                    }
                }
            }
        }
        return components;
    }
}`
      },
      optimal: {
        approach:
          "Initialize **Union-Find** with `n` separate components (`parent[i] = i`, `rank[i] = 0`). For each edge `[u, v]`, call `union(u, v)`. Whenever two distinct roots merge, decrement `components`. Return `components`.",
        time: "O(V + E * α(V)) (practically O(V + E))",
        space: "O(V)",
        code: `class Solution {
    public int countComponents(int n, int[][] edges) {
        int[] parent = new int[n];
        int[] rank = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;

        int components = n;
        for (int[] e : edges) {
            if (union(e[0], e[1], parent, rank)) {
                components--;
            }
        }
        return components;
    }

    private int find(int x, int[] parent) {
        if (parent[x] != x) {
            parent[x] = find(parent[x], parent); // path compression
        }
        return parent[x];
    }

    private boolean union(int a, int b, int[] parent, int[] rank) {
        int ra = find(a, parent), rb = find(b, parent);
        if (ra == rb) return false;
        if (rank[ra] < rank[rb]) {
            parent[ra] = rb;
        } else if (rank[ra] > rank[rb]) {
            parent[rb] = ra;
        } else {
            parent[rb] = ra;
            rank[ra]++;
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Union-Find skips building the `O(V + E)` adjacency list and queue entirely, cutting memory down to just `O(V)` and handling dynamic edge streams effortlessly.",
        alternatives: [
          "**BFS / DFS on adjacency list:** Also optimal `O(V + E)` time, though `O(V + E)` space. Great if you also need to inspect the actual nodes or paths inside each component."
        ],
        honestNote:
          "Both Union-Find and BFS/DFS are completely accepted. Mention that Union-Find excels when edges arrive **one by one online** and you must answer the component count after every edge."
      },
      dryRun: {
        setup: "Trace `n = 5, edges = [[0,1],[1,2],[2,0],[3,4]]` (`components = 5`).",
        columns: ["Edge", "find(a), find(b)", "Merged?", "components"],
        rows: [
          ["[0,1]", "0, 1", "Yes (1 -> 0)", "4"],
          ["[1,2]", "0, 2", "Yes (2 -> 0)", "3"],
          ["[2,0]", "0, 0", "No (already connected!)", "3"],
          ["[3,4]", "3, 4", "Yes (4 -> 3)", "2"]
        ],
        result: "Returns `2`."
      },
      edgeCases: [
        "No edges `edges = []` → returns `n`.",
        "Redundant edge creating a cycle (like `[2,0]` above) → `union` returns `false`, so `components` is **not** decremented.",
        "Isolated single nodes with no edges → automatically counted because `components` starts at `n`."
      ],
      commonMistake:
        "Decrementing `components` for every edge instead of only when `union(a, b)` actually merges two **different** roots (`ra != rb`)."
    },

    /* ========================= QUESTION 372 ========================= */
    {
      number: 372,
      title: "Graph Valid Tree",
      difficulty: "Medium",
      statement:
        "You have a graph of `n` nodes labeled `0` to `n - 1` and an array of undirected `edges`. Return `true` if the edges form a **valid tree**, and `false` otherwise. A valid tree is a graph that is **fully connected** and has **no cycles**.",
      example:
        "Input:  n = 5, edges = [[0,1],[0,2],[0,3],[1,4]]\nOutput: true\n\nInput:  n = 5, edges = [[0,1],[1,2],[2,3],[1,3],[1,4]]\nOutput: false (contains cycle 1-2-3-1)",
      constraints: [
        "`1 <= n <= 2000`",
        "`0 <= edges.length <= 5000`",
        "No duplicate edges and no self-loops."
      ],
      howToThink: [
        "**Recall the golden theorem of trees:** An undirected graph on `n` nodes is a valid tree iff **both** hold: (1) it has **exactly `n - 1` edges**, and (2) it is **connected** (equivalently, no cycles!).",
        "**Check edge count first in `O(1)`:** If `edges.length != n - 1`, it is **guaranteed** to be `false` (too few = disconnected, too many = must have a cycle).",
        "**Verify with Union-Find:** Given `edges.length == n - 1`, if *no* edge joins two nodes already in the same component (zero cycles), then all `n - 1` unions succeeded — leaving `1` single connected tree!"
      ],
      bruteForce: {
        approach:
          "Build an adjacency list, run DFS from node `0` passing `parent` to make sure you never revisit an already-seen non-parent node (cycle check), and finally verify `visitedCount == n` (connected check).",
        time: "O(V + E)",
        space: "O(V + E)",
        code: `import java.util.*;

class Solution {
    public boolean validTree(int n, int[][] edges) {
        if (edges.length != n - 1) return false;
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(e[1]);
            adj.get(e[1]).add(e[0]);
        }

        boolean[] visited = new boolean[n];
        if (hasCycle(adj, 0, -1, visited)) return false;
        for (boolean v : visited) {
            if (!v) return false;
        }
        return true;
    }

    private boolean hasCycle(List<List<Integer>> adj, int u, int parent, boolean[] vis) {
        vis[u] = true;
        for (int v : adj.get(u)) {
            if (v == parent) continue;
            if (vis[v] || hasCycle(adj, v, u, vis)) return true;
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "First check `if (edges.length != n - 1) return false;`. Then initialize Union-Find on `n` nodes and union every edge `[u, v]`. If any `union` returns `false`, a cycle exists → return `false`. If the loop completes, return `true`.",
        time: "O(n * α(n)) (since E == n - 1)",
        space: "O(n)",
        code: `class Solution {
    public boolean validTree(int n, int[][] edges) {
        if (edges.length != n - 1) return false;

        int[] parent = new int[n];
        int[] rank = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;

        for (int[] e : edges) {
            if (!union(e[0], e[1], parent, rank)) {
                return false; // cycle detected
            }
        }
        return true;
    }

    private int find(int x, int[] parent) {
        if (parent[x] != x) {
            parent[x] = find(parent[x], parent);
        }
        return parent[x];
    }

    private boolean union(int a, int b, int[] parent, int[] rank) {
        int ra = find(a, parent), rb = find(b, parent);
        if (ra == rb) return false;
        if (rank[ra] < rank[rb]) {
            parent[ra] = rb;
        } else if (rank[ra] > rank[rb]) {
            parent[rb] = ra;
        } else {
            parent[rb] = ra;
            rank[ra]++;
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "The `edges.length != n - 1` guard plus Union-Find skips allocating an adjacency list and immediately rejects disconnected or cyclic graphs in `O(n)` memory.",
        alternatives: [
          "**BFS/DFS from node `0` (with `edges.length == n - 1`):** Actually even simpler once you check `E == n - 1` — you do not even need cycle detection! Just check whether BFS reaches all `n` nodes.",
          "**Without the `E == n - 1` check:** You must check **both** `!hasCycle` and `components == 1`."
        ],
        honestNote:
          "Stating the graph-theory equivalence (*\"with `n - 1` edges, acyclic ⇔ connected ⇔ tree\"*) immediately impresses interviewers because it shows real mastery."
      },
      dryRun: {
        setup: "Trace `n = 4, edges = [[0,1],[1,2],[2,0]]` (3 edges = `n - 1`, disconnected node `3`).",
        columns: ["Edge", "Roots", "union result", "Note"],
        rows: [
          ["[0,1]", "0, 1", "true", "Merged {0,1}"],
          ["[1,2]", "0, 2", "true", "Merged {0,1,2}"],
          ["[2,0]", "0, 0", "false", "Cycle found! Return false"]
        ],
        result: "Returns `false` immediately on edge `[2,0]`."
      },
      edgeCases: [
        "`n = 1, edges = []` → `0 == 1 - 1`, loop skips, returns `true`.",
        "Disconnected graph with a cycle in one component (total edges = `n - 1`) → caught by `union` returning `false`.",
        "Too few edges (`n - 2`) or too many (`n`) → rejected immediately in `O(1)`."
      ],
      commonMistake:
        "Only checking for cycles with Union-Find without checking `edges.length == n - 1` (or `components == 1`) — that wrongly returns `true` for a forest of disconnected trees!"
    },

    /* ========================= QUESTION 373 ========================= */
    {
      number: 373,
      title: "Redundant Connection",
      difficulty: "Medium",
      statement:
        "You are given a graph that started as a **tree** with `n` nodes labeled `1` to `n`, with **one additional edge** added. Given `edges` (length `n`), return an edge that can be removed so the remaining graph is a tree of `n` nodes. If multiple answers exist, return the edge that appears **last** in `edges`.",
      example:
        "Input:  edges = [[1,2],[1,3],[2,3]]\nOutput: [2,3]\n\nExplanation: Adding [1,2] and [1,3] builds a valid tree. Adding [2,3] closes a cycle, so [2,3] is the redundant edge.",
      constraints: [
        "`n == edges.length`",
        "`3 <= n <= 1000`",
        "`1 <= u < v <= n`",
        "The graph is connected and contains exactly one cycle."
      ],
      howToThink: [
        "**Notice the \"last edge in input\" rule:** Process edges in order from left to right. A tree has zero cycles — the **very first edge** that connects two nodes *already* in the same component is the exact edge that completes the cycle (and appears last among all edges of that cycle)!",
        "**Reach for Union-Find immediately:** It was practically invented for this exact question. Remember nodes are **1-indexed** (`1..n`), so allocate `parent = new int[n + 1]`!"
      ],
      bruteForce: {
        approach:
          "Build an adjacency list incrementally as you process each edge `[u, v]`. Before inserting `[u, v]`, run DFS from `u` to check if `v` is already reachable. The first edge where `v` is already reachable is the answer.",
        time: "O(n^2)",
        space: "O(n)",
        code: `import java.util.*;

class Solution {
    public int[] findRedundantConnection(int[][] edges) {
        int n = edges.length;
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());

        for (int[] e : edges) {
            boolean[] seen = new boolean[n + 1];
            if (canReach(adj, e[0], e[1], seen)) {
                return e;
            }
            adj.get(e[0]).add(e[1]);
            adj.get(e[1]).add(e[0]);
        }
        return new int[0];
    }

    private boolean canReach(List<List<Integer>> adj, int u, int target, boolean[] seen) {
        if (u == target) return true;
        seen[u] = true;
        for (int v : adj.get(u)) {
            if (!seen[v] && canReach(adj, v, target, seen)) {
                return true;
            }
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Initialize Union-Find on `n + 1` indices (`1..n`). Loop through `edges` in order: call `union(e[0], e[1])`. The first edge for which `find(u) == find(v)` closes the cycle — return that edge immediately.",
        time: "O(n * α(n)) (practically O(n))",
        space: "O(n)",
        code: `class Solution {
    public int[] findRedundantConnection(int[][] edges) {
        int n = edges.length;
        int[] parent = new int[n + 1];
        int[] rank = new int[n + 1];
        for (int i = 1; i <= n; i++) parent[i] = i;

        for (int[] e : edges) {
            if (!union(e[0], e[1], parent, rank)) {
                return e;
            }
        }
        return new int[0];
    }

    private int find(int x, int[] parent) {
        if (parent[x] != x) {
            parent[x] = find(parent[x], parent);
        }
        return parent[x];
    }

    private boolean union(int a, int b, int[] parent, int[] rank) {
        int ra = find(a, parent), rb = find(b, parent);
        if (ra == rb) return false;
        if (rank[ra] < rank[rb]) {
            parent[ra] = rb;
        } else if (rank[ra] > rank[rb]) {
            parent[rb] = ra;
        } else {
            parent[rb] = ra;
            rank[ra]++;
        }
        return true;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Union-Find answers \"are `u` and `v` already connected?\" in near-`O(1)` amortized time instead of running a full `O(n)` DFS reachability search before every single edge.",
        alternatives: [
          "**Incremental DFS/BFS:** Correct, simple, and actually fine for `n <= 1000`, though `O(n^2)` worst case.",
          "**Finding the cycle via DFS and picking the max edge index:** Also `O(n)`, but noticeably more code than a 20-line Union-Find."
        ],
        honestNote:
          "Note that if the graph were **directed** (follow-up: *Redundant Connection II*), plain Union-Find is no longer enough — you also have to handle a node with indegree `2`."
      },
      dryRun: {
        setup: "Trace `edges = [[1,2],[2,3],[3,4],[1,4],[1,5]]` (`n = 5`).",
        columns: ["Edge", "find(u), find(v)", "Result"],
        rows: [
          ["[1,2]", "1, 2", "Union {1,2}"],
          ["[2,3]", "1, 3", "Union {1,2,3}"],
          ["[3,4]", "1, 4", "Union {1,2,3,4}"],
          ["[1,4]", "1, 1", "Same root! Return [1,4]"]
        ],
        result: "Returns `[1, 4]` without even touching `[1, 5]`."
      },
      edgeCases: [
        "1-indexed nodes (`1..n`) → arrays must be size `n + 1` to avoid `ArrayIndexOutOfBoundsException`.",
        "Redundant edge is the very last edge (or appears before extra tail edges like `[1,5]`) → both handled cleanly.",
        "Notice we never need to check edges after the cycle closes because there is guaranteed to be exactly one extra edge."
      ],
      commonMistake:
        "Allocating `new int[n]` instead of `new int[n + 1]` for 1-indexed node labels `1..n`."
    },

    /* ========================= QUESTION 374 ========================= */
    {
      number: 374,
      title: "Network Delay Time",
      difficulty: "Medium",
      statement:
        "You have a network of `n` nodes labeled `1` to `n` and a list of directed weighted edges `times[i] = [u, v, w]` (time `w` for a signal to travel from `u` to `v`, with `w >= 0`). Send a signal from node `k`. Return the **minimum time** it takes for **all** `n` nodes to receive the signal, or `-1` if any node is unreachable.",
      example:
        "Input:  times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2\nOutput: 2\n\nExplanation: Signal reaches 2 at t=0, 1 and 3 at t=1, and 4 at t=2. Max arrival time is 2.",
      constraints: [
        "`1 <= k <= n <= 100`",
        "`1 <= times.length <= 6000`",
        "`0 <= w <= 100` (all edge weights are **non-negative**!)"
      ],
      howToThink: [
        "**Read the answer carefully:** Since signals propagate in parallel along all outgoing edges, every node receives the signal at its **shortest path distance** from `k`. All nodes have received it once the **farthest** reachable node gets it — so the answer is `max(dist[1..n])`!",
        "**Spot the exact algorithm:** Single-source shortest paths + **non-negative** edge weights → textbook **Dijkstra's algorithm** with a min-heap (`PriorityQueue`).",
        "**Check reachability:** If any `dist[i]` stays `Integer.MAX_VALUE`, return `-1`."
      ],
      bruteForce: {
        approach:
          "Run Bellman-Ford: initialize `dist[k] = 0` and all others to `INF`, then relax every edge in `times` `n - 1` times. Finally return the maximum distance (or `-1` if any node is still `INF`).",
        time: "O(V * E)",
        space: "O(V)",
        code: `import java.util.*;

class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        int INF = Integer.MAX_VALUE / 2;
        int[] dist = new int[n + 1];
        Arrays.fill(dist, INF);
        dist[k] = 0;

        for (int i = 0; i < n - 1; i++) {
            boolean updated = false;
            for (int[] e : times) {
                int u = e[0], v = e[1], w = e[2];
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    updated = true;
                }
            }
            if (!updated) break;
        }

        int max = 0;
        for (int i = 1; i <= n; i++) {
            if (dist[i] == INF) return -1;
            max = Math.max(max, dist[i]);
        }
        return max;
    }
}`
      },
      optimal: {
        approach:
          "Build a weighted adjacency list (`u -> {v, w}`). Run **Dijkstra** from `k` using a min-heap ordered by cumulative time `{time, node}`. Skip stale entries where `d > dist[u]`. Relax outgoing edges; when the heap empties, take the maximum of `dist[1..n]` (returning `-1` if any is `Integer.MAX_VALUE`).",
        time: "O((V + E) log V)",
        space: "O(V + E)",
        code: `import java.util.*;

class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        List<List<int[]>> adj = new ArrayList<>();
        for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
        for (int[] e : times) {
            adj.get(e[0]).add(new int[] { e[1], e[2] });
        }

        int[] dist = new int[n + 1];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[k] = 0;

        // Heap entry: {currentDist, node}
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        pq.offer(new int[] { 0, k });

        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int d = cur[0], u = cur[1];
            if (d > dist[u]) continue; // skip outdated entry

            for (int[] edge : adj.get(u)) {
                int v = edge[0], w = edge[1];
                if (d + w < dist[v]) {
                    dist[v] = d + w;
                    pq.offer(new int[] { dist[v], v });
                }
            }
        }

        int maxTime = 0;
        for (int i = 1; i <= n; i++) {
            if (dist[i] == Integer.MAX_VALUE) return -1;
            maxTime = Math.max(maxTime, dist[i]);
        }
        return maxTime;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Dijkstra's min-heap settles each vertex in optimal distance order, dropping complexity from Bellman-Ford's `O(V * E)` to `O((V + E) log V)`.",
        alternatives: [
          "**Plain BFS:** **Fails!** Weighted edges mean a path with *more* hops can have a *smaller* total time than a direct heavy edge.",
          "**Bellman-Ford:** Actually valid (and handles negative weights), just slower on sparse graphs with non-negative weights."
        ],
        honestNote:
          "Even better: you can track `int visited = 0` when settling each node for the first time and return `d` immediately when `visited == n` (since the heap pops in non-decreasing time!)."
      },
      dryRun: {
        setup: "Trace `times = [[1,2,4],[1,3,1],[3,2,2]], n = 3, k = 1`.",
        columns: ["Popped {d, u}", "dist[1..3]", "Relaxations / pushes"],
        rows: [
          ["{0, 1}", "[0, INF, INF]", "dist[2]=4, push {4,2}; dist[3]=1, push {1,3}"],
          ["{1, 3}", "[0, 4, 1]", "1+2=3 < 4 => dist[2]=3, push {3,2}"],
          ["{3, 2}", "[0, 3, 1]", "no outgoing edges"],
          ["{4, 2}", "[0, 3, 1]", "4 > dist[2] (3), skip stale entry"]
        ],
        result: "`max(0, 3, 1) = 3` → returns `3`."
      },
      edgeCases: [
        "Some node unreachable from `k` → its `dist[i]` stays `Integer.MAX_VALUE`, returns `-1`.",
        "Zero-weight edges (`w = 0`) → Dijkstra handles non-negative weights including `0` cleanly.",
        "Nodes are **1-indexed** (`1..n`) → start the final max loop at `i = 1`, not `i = 0` (otherwise `dist[0] = INF` falsely returns `-1`)."
      ],
      commonMistake:
        "Looping `for (int d : dist)` over index `0` as well on a 1-indexed graph — `dist[0]` is never updated from `Integer.MAX_VALUE`, so the function always returns `-1`!"
    },

    /* ========================= QUESTION 375 ========================= */
    {
      number: 375,
      title: "Cheapest Flights Within K Stops",
      difficulty: "Medium",
      statement:
        "There are `n` cities connected by directed flights `flights[i] = [from, to, price]`. Given `src`, `dst`, and `k`, return the **cheapest price** from `src` to `dst` with **at most `k` stops** (meaning at most `k + 1` edges). Return `-1` if no such route exists.",
      example:
        "Input:  n = 4, flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], src = 0, dst = 3, k = 1\nOutput: 700\n\nExplanation: 0 -> 1 -> 3 uses 1 stop and costs 700. The cheaper route 0 -> 1 -> 2 -> 3 (400) uses 2 stops, which exceeds k = 1.",
      constraints: [
        "`1 <= n <= 100`",
        "`0 <= flights.length <= n * (n - 1) / 2`",
        "`1 <= price <= 10^4`",
        "`0 <= k < n`"
      ],
      howToThink: [
        "**Why naive Dijkstra fails here!** Standard Dijkstra skips a node if you reach it with a higher cost. Here, a **slightly pricier path with fewer stops** might still be allowed to reach `dst` within `k` stops, while the cheaper path runs out of stops!",
        "**Reframe \"at most `k` stops\":** That means **at most `k + 1` flights (edges)**!",
        "**Reach the cleanest solution — Bellman-Ford (k + 1 rounds):** Keep `dist[]` = cheapest cost after at most `i` edges. In round `i`, copy `dist` into `temp` and relax every flight reading from `dist` and writing to `temp` — guaranteeing each round adds **at most 1 flight**."
      ],
      bruteForce: {
        approach:
          "Use DFS backtracking from `src` keeping track of remaining stops and current cost, pruning paths whose cost already exceeds the best answer found so far.",
        time: "Exponential worst case",
        space: "O(V + E)",
        code: `import java.util.*;

class Solution {
    private int best = Integer.MAX_VALUE;

    public int findCheapestPrice(int n, int[][] flights, int src, int dst, int k) {
        List<List<int[]>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] f : flights) adj.get(f[0]).add(new int[] { f[1], f[2] });

        dfs(adj, src, dst, k + 1, 0);
        return best == Integer.MAX_VALUE ? -1 : best;
    }

    private void dfs(List<List<int[]>> adj, int u, int dst, int edgesLeft, int cost) {
        if (cost >= best) return;
        if (u == dst) {
            best = cost;
            return;
        }
        if (edgesLeft == 0) return;
        for (int[] e : adj.get(u)) {
            dfs(adj, e[0], dst, edgesLeft - 1, cost + e[1]);
        }
    }
}`
      },
      optimal: {
        approach:
          "Run **Bellman-Ford for `k + 1` iterations**. Initialize `dist[src] = 0` and all others to `INF`. In each iteration, make a snapshot `temp = Arrays.copyOf(dist, n)`. For every flight `[u, v, price]`, if `dist[u] != INF`, update `temp[v] = Math.min(temp[v], dist[u] + price)`. Set `dist = temp`. Return `dist[dst] == INF ? -1 : dist[dst]`.",
        time: "O(k * E)",
        space: "O(V)",
        code: `import java.util.*;

class Solution {
    public int findCheapestPrice(int n, int[][] flights, int src, int dst, int k) {
        int INF = Integer.MAX_VALUE;
        int[] dist = new int[n];
        Arrays.fill(dist, INF);
        dist[src] = 0;

        for (int i = 0; i <= k; i++) {
            int[] temp = Arrays.copyOf(dist, n);
            boolean updated = false;
            for (int[] f : flights) {
                int u = f[0], v = f[1], price = f[2];
                if (dist[u] == INF) continue;
                if (dist[u] + price < temp[v]) {
                    temp[v] = dist[u] + price;
                    updated = true;
                }
            }
            dist = temp;
            if (!updated) break;
        }
        return dist[dst] == INF ? -1 : dist[dst];
    }
}`
      },
      whyThisPattern: {
        removes:
          "Bellman-Ford with a snapshot array enforces the exact edge-count cap (`k + 1` edges) cleanly with zero priority-queue overhead and guarantees we never chain two flights inside the same round.",
        alternatives: [
          "**Level-capped BFS:** Also great (`O(k * E)` or better on sparse graphs): expand layer by layer for at most `k + 1` levels, pushing `{v, newCost}` only when `newCost < dist[v]`.",
          "**Modified Dijkstra:** Valid too! Store `{cost, node, stops}` in the min-heap and track `int[] minStops = new int[n]`; only expand `(cost, u, stops)` if `stops <= k && stops < minStops[u]` (do **not** skip purely based on `cost`!)."
        ],
        honestNote:
          "Standard interviewers love when you **explicitly explain** why regular Dijkstra breaks here, then choose either Bellman-Ford (snapshot copy) or level-capped BFS — and mention modified Dijkstra tracking `minStops[]` as the third valid option."
      },
      dryRun: {
        setup: "Trace `n = 4, flights = [[0,1,100],[1,2,100],[1,3,600],[2,3,200]], src = 0, dst = 3, k = 1` (`k + 1 = 2` rounds).",
        columns: ["Round (max edges)", "dist[0..3] before", "Relaxed into temp", "dist[0..3] after"],
        rows: [
          ["0 (1 edge)", "[0, INF, INF, INF]", "0->1: 100", "[0, 100, INF, INF]"],
          ["1 (2 edges)", "[0, 100, INF, INF]", "1->2: 200, 1->3: 700", "[0, 100, 200, 700]"]
        ],
        result: "Loop stops after `2` rounds (1 stop max); returns `700` (cannot take `2->3` because that needs 3 edges / 2 stops)."
      },
      edgeCases: [
        "`k = 0` → 1 round (direct flight only), no intermediate stops allowed.",
        "Unreachable `dst` within `k` stops → `dist[dst]` stays `INF`, returns `-1`.",
        "Writing straight into `dist[v]` instead of `temp[v]` → lets a single round chain `0 -> 1 -> 2 -> 3`, violating the stop limit!"
      ],
      commonMistake:
        "Updating `dist[v]` in place during Bellman-Ford instead of using a `temp` copy — one iteration can then relax multiple chained edges and illegally exceed `k` stops."
    },

    /* ========================= QUESTION 376 ========================= */
    {
      number: 376,
      title: "Word Ladder",
      difficulty: "Hard",
      statement:
        "Given `beginWord`, `endWord`, and a dictionary `wordList`, return the number of words in the **shortest transformation sequence** from `beginWord` to `endWord`, where each adjacent pair differs by **exactly one letter** and every transformed word (except possibly `beginWord`) must exist in `wordList`. Return `0` if no sequence exists.",
      example:
        "Input:  beginWord = \"hit\", endWord = \"cog\", wordList = [\"hot\",\"dot\",\"dog\",\"lot\",\"log\",\"cog\"]\nOutput: 5\n\nExplanation: hit -> hot -> dot -> dog -> cog (5 words).",
      constraints: [
        "`1 <= beginWord.length <= 10`",
        "`endWord.length == beginWord.length`",
        "`1 <= wordList.length <= 5000`",
        "All words are unique lowercase English strings."
      ],
      howToThink: [
        "**Build the invisible graph:** Every word is a node. Two words share an unweighted edge if they differ by exactly `1` character. \"Shortest transformation sequence\" → **BFS**!",
        "**Spot the neighbor-generation bottleneck:** Comparing every popped word against all `N` words in `wordList` costs `O(N * L)` per word (`O(N^2 * L)` total!).",
        "**Flip the lookup:** Each word has length `L <= 10`! Try changing each of the `L` positions to `'a'..'z'` (only `26 * L` candidates) and look it up in a `HashSet<String>` in `O(L)`! Even better, remove a word from the set the moment you enqueue it — the set doubles as `visited`!"
      ],
      bruteForce: {
        approach:
          "Run BFS starting at `beginWord`. For each popped word, scan the entire `wordList` comparing character by character to find all unvisited words that differ by exactly 1 letter.",
        time: "O(N^2 * L)",
        space: "O(N * L)",
        code: `import java.util.*;

class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        if (!wordList.contains(endWord)) return 0;
        Set<String> visited = new HashSet<>();
        Queue<String> q = new LinkedList<>();
        q.offer(beginWord);
        visited.add(beginWord);
        int length = 1;

        while (!q.isEmpty()) {
            int size = q.size();
            for (int i = 0; i < size; i++) {
                String word = q.poll();
                if (word.equals(endWord)) return length;
                for (String cand : wordList) {
                    if (!visited.contains(cand) && differsByOne(word, cand)) {
                        visited.add(cand);
                        q.offer(cand);
                    }
                }
            }
            length++;
        }
        return 0;
    }

    private boolean differsByOne(String a, String b) {
        int diff = 0;
        for (int i = 0; i < a.length(); i++) {
            if (a.charAt(i) != b.charAt(i) && ++diff > 1) return false;
        }
        return diff == 1;
    }
}`
      },
      optimal: {
        approach:
          "Dump `wordList` into a `HashSet<String> dict`. If `!dict.contains(endWord)`, return `0`. Run level-by-level BFS starting from `beginWord` (`length = 1`). For each popped word, mutate a `char[]` trying `'a'..'z'` at each position; whenever the candidate is in `dict`, return `length + 1` if it equals `endWord`, otherwise remove it from `dict` and enqueue it.",
        time: "O(N * L^2 * 26) ≈ O(N * L^2) (much faster when N >> 26)",
        space: "O(N * L)",
        code: `import java.util.*;

class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        Set<String> dict = new HashSet<>(wordList);
        if (!dict.contains(endWord)) return 0;

        Queue<String> q = new LinkedList<>();
        q.offer(beginWord);
        dict.remove(beginWord);
        int length = 1;

        while (!q.isEmpty()) {
            int size = q.size();
            for (int i = 0; i < size; i++) {
                String word = q.poll();
                char[] chars = word.toCharArray();

                for (int pos = 0; pos < chars.length; pos++) {
                    char orig = chars[pos];
                    for (char ch = 'a'; ch <= 'z'; ch++) {
                        if (ch == orig) continue;
                        chars[pos] = ch;
                        String next = new String(chars);
                        if (dict.contains(next)) {
                            if (next.equals(endWord)) return length + 1;
                            dict.remove(next); // mark visited
                            q.offer(next);
                        }
                    }
                    chars[pos] = orig; // restore for next position
                }
            }
            length++;
        }
        return 0;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Generating the `26 * L` one-letter mutations against a `HashSet` avoids scanning all `N = 5000` dictionary words for every single popped word.",
        alternatives: [
          "**Wildcard pattern map (`*ot -> [hot, dot, lot]`):** Also `O(N * L^2)` preprocessing, slightly faster lookup with zero `26`-letter inner loop, at the cost of extra map memory.",
          "**Bidirectional BFS:** Expanding from both `beginWord` and `endWord` (always expanding the smaller frontier) drastically slashes the search space in practice — awesome bonus mention!"
        ],
        honestNote:
          "Always ask/verify: the output is the number of **words** in the sequence (`length = 1` at `beginWord`), not the number of transformations/edges."
      },
      dryRun: {
        setup: "Trace `beginWord = \"hit\", endWord = \"cog\", wordList = [\"hot\",\"dot\",\"dog\",\"lot\",\"log\",\"cog\"]`.",
        columns: ["length", "Popped wave", "Matched in dict & enqueued", "Action"],
        rows: [
          ["1", "hit", "hot", "remove hot"],
          ["2", "hot", "dot, lot", "remove dot, lot"],
          ["3", "dot, lot", "dog, log", "remove dog, log"],
          ["4", "dog, log", "cog (== endWord!)", "Return 4 + 1 = 5"]
        ],
        result: "Returns `5` (`hit -> hot -> dot -> dog -> cog`)."
      },
      edgeCases: [
        "`endWord` not in `wordList` → immediate `return 0;`.",
        "`beginWord` appears inside `wordList` → `dict.remove(beginWord)` stops us from stepping back to it.",
        "Disconnected dictionary (no chain of single-letter swaps) → queue empties, returns `0`."
      ],
      commonMistake:
        "Forgetting to restore `chars[pos] = orig;` after the `'a'..'z'` loop, which permanently corrupts earlier characters when mutating later positions."
    },

    /* ========================= QUESTION 377 ========================= */
    {
      number: 377,
      title: "Alien Dictionary",
      difficulty: "Hard",
      statement:
        "There is an alien language using English lowercase letters, sorted in an **unknown order**. Given a list of `words` sorted lexicographically according to this alien order, derive a **valid ordering** of the characters. Return `\"\"` if no valid ordering exists (contradiction or invalid prefix rule).",
      example:
        "Input:  words = [\"wrt\",\"wrf\",\"er\",\"ett\",\"rftt\"]\nOutput: \"wertf\"\n\nExplanation: From adjacent pairs: t->f, w->e, r->t, e->r. Topological order gives w -> e -> r -> t -> f.",
      constraints: [
        "`1 <= words.length <= 100`",
        "`1 <= words[i].length <= 100`",
        "`words[i]` contains only lowercase English letters `'a'`–`'z'`."
      ],
      howToThink: [
        "**Extract directed edges from adjacent word pairs only:** Compare `words[i]` and `words[i + 1]`. The **very first index `j`** where `w1.charAt(j) != w2.charAt(j)` gives one rule: `w1[j] -> w2[j]`, and then **`break`!** (Later characters mean nothing once the first mismatch decides the order.)",
        "**Catch the sneaky invalid-prefix edge case:** If `w1` is *longer* than `w2` and `w2` is a prefix of `w1` (e.g., `\"abc\"` before `\"ab\"`), that violates every dictionary rule → return `\"\"` immediately!",
        "**Run Kahn's Topological Sort:** Seed `indegree` for **every unique letter present** in `words` (not all 26!). **Deduplicate edges** using a `Set<Character>` so you don't double-count `indegree`! If output length `< indegree.size()`, there is a cycle → return `\"\"`."
      ],
      bruteForce: {
        approach:
          "Compare every pair `(i, j)` with `i < j` to collect all ordering rules, then repeatedly scan all seen letters to pick one whose `indegree == 0` until all letters are placed (or a cycle blocks progress).",
        time: "O(W^2 * L + 26^2)",
        space: "O(26^2)",
        code: `import java.util.*;

class Solution {
    public String alienOrder(String[] words) {
        Map<Character, Set<Character>> adj = new HashMap<>();
        Map<Character, Integer> indegree = new HashMap<>();
        for (String w : words) {
            for (char c : w.toCharArray()) {
                adj.putIfAbsent(c, new HashSet<>());
                indegree.putIfAbsent(c, 0);
            }
        }

        for (int i = 0; i < words.length; i++) {
            for (int j = i + 1; j < words.length; j++) {
                String w1 = words[i], w2 = words[j];
                if (w1.length() > w2.length() && w1.startsWith(w2)) return "";
                int minLen = Math.min(w1.length(), w2.length());
                for (int k = 0; k < minLen; k++) {
                    char c1 = w1.charAt(k), c2 = w2.charAt(k);
                    if (c1 != c2) {
                        if (adj.get(c1).add(c2)) {
                            indegree.put(c2, indegree.get(c2) + 1);
                        }
                        break;
                    }
                }
            }
        }

        StringBuilder sb = new StringBuilder();
        while (sb.length() < indegree.size()) {
            char pick = 0;
            for (char c : indegree.keySet()) {
                if (indegree.get(c) == 0) {
                    pick = c;
                    break;
                }
            }
            if (pick == 0) return "";
            sb.append(pick);
            indegree.put(pick, -1);
            for (char next : adj.get(pick)) {
                indegree.put(next, indegree.get(next) - 1);
            }
        }
        return sb.toString();
    }
}`
      },
      optimal: {
        approach:
          "1) Register every unique character appearing in `words` into `adj` (`Map<Character, Set<Character>>`) and `indegree` (`0`). 2) Compare only **adjacent** pairs `(words[i], words[i+1])`: reject invalid prefix (`w1.length() > w2.length() && w1.startsWith(w2)`), and on the first differing char add deduplicated edge `c1 -> c2`. 3) Run **Kahn's BFS** and return `sb.toString()` iff `sb.length() == indegree.size()`, else `\"\"`.",
        time: "O(C) where C = total characters across all words",
        space: "O(1) (at most 26 letters and 26^2 edges)",
        code: `import java.util.*;

class Solution {
    public String alienOrder(String[] words) {
        Map<Character, Set<Character>> adj = new HashMap<>();
        Map<Character, Integer> indegree = new HashMap<>();

        for (String w : words) {
            for (char c : w.toCharArray()) {
                adj.putIfAbsent(c, new HashSet<>());
                indegree.putIfAbsent(c, 0);
            }
        }

        // Only adjacent pairs are needed (transitivity handles the rest)
        for (int i = 0; i < words.length - 1; i++) {
            String w1 = words[i], w2 = words[i + 1];
            if (w1.length() > w2.length() && w1.startsWith(w2)) {
                return ""; // invalid prefix order, e.g., "abc" before "ab"
            }
            int minLen = Math.min(w1.length(), w2.length());
            for (int k = 0; k < minLen; k++) {
                char c1 = w1.charAt(k), c2 = w2.charAt(k);
                if (c1 != c2) {
                    if (adj.get(c1).add(c2)) { // avoid duplicate edges!
                        indegree.put(c2, indegree.get(c2) + 1);
                    }
                    break; // only the FIRST difference defines order
                }
            }
        }

        Queue<Character> q = new LinkedList<>();
        for (char c : indegree.keySet()) {
            if (indegree.get(c) == 0) q.offer(c);
        }

        StringBuilder order = new StringBuilder();
        while (!q.isEmpty()) {
            char u = q.poll();
            order.append(u);
            for (char v : adj.get(u)) {
                indegree.put(v, indegree.get(v) - 1);
                if (indegree.get(v) == 0) q.offer(v);
            }
        }
        return order.length() == indegree.size() ? order.toString() : "";
    }
}`
      },
      whyThisPattern: {
        removes:
          "Because lexicographic order is transitive, checking only **adjacent** word pairs extracts every constraint in a single `O(C)` pass, and Kahn's BFS cleanly builds the order while detecting cycles.",
        alternatives: [
          "**3-color DFS post-order:** Equally optimal `O(C)` — build reverse edges or reverse the final string. Kahn's BFS is typically less error-prone on this problem because of the multiple edge cases."
        ],
        honestNote:
          "Alien Dictionary is famous as a Hard not because the algorithm is difficult, but because **three tiny details** trip people up: (1) invalid prefix `\"abc\" < \"ab\"`, (2) `break` after the first mismatch, and (3) deduplicating edges before incrementing `indegree`."
      },
      dryRun: {
        setup: "Trace `words = [\"wrt\",\"wrf\",\"er\",\"ett\",\"rftt\"]` (letters `{w, r, t, f, e}`).",
        columns: ["Pair", "First diff", "Edge added", "Note"],
        rows: [
          ["wrt, wrf", "pos 2: t vs f", "t -> f", "indegree[f]=1"],
          ["wrf, er", "pos 0: w vs e", "w -> e", "indegree[e]=1"],
          ["er, ett", "pos 1: r vs t", "r -> t", "indegree[t]=1"],
          ["ett, rftt", "pos 0: e vs r", "e -> r", "indegree[r]=1"]
        ],
        result: "Kahn's BFS pops `w -> e -> r -> t -> f` (length 5 == 5 unique chars) → returns `\"wertf\"`."
      },
      edgeCases: [
        "`words = [\"abc\", \"ab\"]` → invalid prefix order, returns `\"\"`.",
        "Cycle `words = [\"z\", \"x\", \"z\"]` → `z -> x` and `x -> z`, queue empty, returns `\"\"`.",
        "Single word `words = [\"abc\"]` → no edges, returns any permutation of `{a, b, c}`."
      ],
      commonMistake:
        "Forgetting to deduplicate edges before doing `indegree[c2]++` — if `\"a\" -> \"b\"` appears twice, `indegree['b']` becomes `2` while `adj.get('a')` only stores `'b'` once, so `'b'` never reaches `0` and you falsely report a cycle!"
    },

    /* ========================= QUESTION 378 ========================= */
    {
      number: 378,
      title: "Swim in Rising Water",
      difficulty: "Hard",
      statement:
        "You are given an `n x n` integer matrix `grid` where `grid[r][c]` represents the elevation at cell `(r, c)`. At time `t`, you can enter any cell with elevation `<= t`, and you can swim arbitrarily fast between 4-directionally connected cells that are submerged. Starting at `(0, 0)`, return the **least time `t`** until you can reach `(n - 1, n - 1)`.",
      example:
        "Input:  grid = [[0,2],[1,3]]\nOutput: 3\n\nExplanation: At time 0..2, (1,1) has elevation 3 so you cannot enter it. At time 3, path (0,0) -> (0,1) -> (1,1) (or via (1,0)) is submerged.",
      constraints: [
        "`n == grid.length == grid[i].length`",
        "`1 <= n <= 50`",
        "`0 <= grid[i][j] < n^2`",
        "All elevations in `grid` are unique."
      ],
      howToThink: [
        "**Translate the problem into a path score:** You want a path from `(0, 0)` to `(n - 1, n - 1)` that **minimizes the maximum elevation** stepped on along that path!",
        "**Spot Grid Dijkstra immediately!** Instead of minimizing `sum(weights)`, minimize `max(elevations along path)`. Because `max(curTime, grid[nr][nc])` never decreases as you walk further (just like non-negative edge weights!), a **min-heap `PriorityQueue`** always expands the cell reachable at the lowest possible water level first!",
        "**Stop the instant you pop the target:** The very first time `(n - 1, n - 1)` comes out of the min-heap, its `time` is guaranteed to be optimal!"
      ],
      bruteForce: {
        approach:
          "Simulate time `t` from `grid[0][0]` up to `n * n - 1`: for each `t`, run BFS/DFS using only cells with elevation `<= t` and return the first `t` where `(n - 1, n - 1)` is reachable.",
        time: "O(n^4)",
        space: "O(n^2)",
        code: `import java.util.*;

class Solution {
    private static final int[][] DIRS = { {1,0}, {-1,0}, {0,1}, {0,-1} };

    public int swimInWater(int[][] grid) {
        int n = grid.length;
        int start = Math.max(grid[0][0], grid[n - 1][n - 1]);
        for (int t = start; t < n * n; t++) {
            if (canReach(grid, t)) return t;
        }
        return n * n - 1;
    }

    private boolean canReach(int[][] grid, int t) {
        int n = grid.length;
        boolean[][] seen = new boolean[n][n];
        Queue<int[]> q = new LinkedList<>();
        q.offer(new int[] { 0, 0 });
        seen[0][0] = true;

        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int r = cur[0], c = cur[1];
            if (r == n - 1 && c == n - 1) return true;
            for (int[] d : DIRS) {
                int nr = r + d[0], nc = c + d[1];
                if (nr >= 0 && nr < n && nc >= 0 && nc < n
                        && !seen[nr][nc] && grid[nr][nc] <= t) {
                    seen[nr][nc] = true;
                    q.offer(new int[] { nr, nc });
                }
            }
        }
        return false;
    }
}`
      },
      optimal: {
        approach:
          "Run **grid Dijkstra** with a `PriorityQueue<int[]>` storing `{maxTimeSoFar, r, c}`, ordered by `maxTimeSoFar`. Seed with `{grid[0][0], 0, 0}`. Pop the minimum entry: skip if already `visited[r][c]`, mark visited, and return `time` if at `(n - 1, n - 1)`. Otherwise push each unvisited 4-neighbor with `Math.max(time, grid[nr][nc])`.",
        time: "O(n^2 log n) (since log(n^2) = 2 log n)",
        space: "O(n^2)",
        code: `import java.util.*;

class Solution {
    private static final int[][] DIRS = { {1,0}, {-1,0}, {0,1}, {0,-1} };

    public int swimInWater(int[][] grid) {
        int n = grid.length;
        boolean[][] visited = new boolean[n][n];

        // Heap entry: {maxElevationSoFar, row, col}
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        pq.offer(new int[] { grid[0][0], 0, 0 });

        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int time = cur[0], r = cur[1], c = cur[2];
            if (visited[r][c]) continue;
            visited[r][c] = true;

            if (r == n - 1 && c == n - 1) return time;

            for (int[] d : DIRS) {
                int nr = r + d[0], nc = c + d[1];
                if (nr >= 0 && nr < n && nc >= 0 && nc < n && !visited[nr][nc]) {
                    pq.offer(new int[] { Math.max(time, grid[nr][nc]), nr, nc });
                }
            }
        }
        return -1;
    }
}`
      },
      whyThisPattern: {
        removes:
          "Grid Dijkstra greedily expands the lowest-elevation frontier cell in one sweep, replacing repeated full-grid reachability checks (`O(n^4)`) with `O(n^2 log n)`.",
        alternatives: [
          "**Binary Search on answer `t` + BFS/DFS:** Also `O(n^2 log(n^2)) = O(n^2 log n)` — super clean and intuitive because reachability is monotonic in `t`!",
          "**Union-Find (sort cells by elevation):** Connect cells as water rises until `find(0) == find(n*n - 1)` — also `O(n^2 log n)` and great to mention as a follow-up."
        ],
        honestNote:
          "Grid Dijkstra (min-heap) and Binary Search + BFS have the **exact same asymptotic complexity** `O(n^2 log n)`. Grid Dijkstra is often faster in practice because it stops as soon as the target is reached without re-running BFS from scratch."
      },
      dryRun: {
        setup: "Trace `grid = [[0, 10], [2, 3]]` (`n = 2`).",
        columns: ["Popped {t, r, c}", "visited", "Pushed neighbors"],
        rows: [
          ["{0, 0, 0}", "(0,0)", "{10, 0, 1}, {2, 1, 0}"],
          ["{2, 1, 0}", "(0,0), (1,0)", "{max(2,3)=3, 1, 1}"],
          ["{3, 1, 1}", "(0,0), (1,0), (1,1)", "Target (n-1,n-1)! Return 3"]
        ],
        result: "Returns `3` — `{10, 0, 1}` is never even popped!"
      },
      edgeCases: [
        "1x1 grid `[[0]]` → popped immediately, returns `grid[0][0]` (`0`).",
        "High starting cell `grid[0][0]` (bigger than neighbors) → `Math.max(time, grid[nr][nc])` preserves the starting time.",
        "Always check `if (visited[r][c]) continue;` on pop so duplicate heap entries are ignored."
      ],
      commonMistake:
        "Adding `time + grid[nr][nc]` (regular additive Dijkstra) instead of `Math.max(time, grid[nr][nc])` — water level is the **maximum** elevation along the path, not the sum of elevations!"
    }
  ]
};

