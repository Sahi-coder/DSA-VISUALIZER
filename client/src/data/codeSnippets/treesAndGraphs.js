export const BST_SNIPPETS = {
  cpp: `struct Node { int val; Node *left = nullptr, *right = nullptr; };

Node* insertBST(Node* root, int val) {
    if (!root) return new Node{val};
    if (val < root->val) root->left = insertBST(root->left, val);
    else if (val > root->val) root->right = insertBST(root->right, val);
    return root;
}

bool searchBST(Node* root, int target) {
    while (root) {
        if (target == root->val) return true;
        root = target < root->val ? root->left : root->right;
    }
    return false;
}

void traverse(Node* root, const string& order) {
    if (!root) return;
    if (order == "preorder") cout << root->val << " ";
    traverse(root->left, order);
    if (order == "inorder") cout << root->val << " ";
    traverse(root->right, order);
    if (order == "postorder") cout << root->val << " ";
}`,
  java: `static class Node {
    int val; Node left, right;
    Node(int v) { val = v; }
}

static Node insertBST(Node root, int val) {
    if (root == null) return new Node(val);
    if (val < root.val) root.left = insertBST(root.left, val);
    else if (val > root.val) root.right = insertBST(root.right, val);
    return root;
}

static boolean searchBST(Node root, int target) {
    while (root != null) {
        if (target == root.val) return true;
        root = target < root.val ? root.left : root.right;
    }
    return false;
}

static void traverse(Node root, String order) {
    if (root == null) return;
    if (order.equals("preorder")) System.out.print(root.val + " ");
    traverse(root.left, order);
    if (order.equals("inorder")) System.out.print(root.val + " ");
    traverse(root.right, order);
    if (order.equals("postorder")) System.out.print(root.val + " ");
}`,
  python: `class Node:
    def __init__(self, val):
        self.val = val; self.left = self.right = None

def insert_bst(root, val):
    if not root: return Node(val)
    if val < root.val: root.left = insert_bst(root.left, val)
    elif val > root.val: root.right = insert_bst(root.right, val)
    return root

def search_bst(root, target):
    while root:
        if target == root.val: return True
        root = root.left if target < root.val else root.right
    return False

def traverse(root, order):
    if not root: return
    if order == "preorder": print(root.val, end=" ")
    traverse(root.left, order)
    if order == "inorder": print(root.val, end=" ")
    traverse(root.right, order)
    if order == "postorder": print(root.val, end=" ")`,
}

export const GRAPH_TRAVERSAL_SNIPPETS = {
  cpp: `vector<string> bfs(unordered_map<string, vector<string>>& adj, const string& start) {
    unordered_set<string> visited{start};
    queue<string> q; q.push(start);
    vector<string> order;
    while (!q.empty()) {
        string cur = q.front(); q.pop();
        order.push_back(cur);
        for (const string& nxt : adj[cur]) {
            if (!visited.count(nxt)) {
                visited.insert(nxt); q.push(nxt);
            }
        }
    }
    return order;
}

vector<string> dfs(unordered_map<string, vector<string>>& adj, const string& start) {
    unordered_set<string> visited;
    stack<string> st; st.push(start);
    vector<string> order;
    while (!st.empty()) {
        string cur = st.top(); st.pop();
        if (visited.count(cur)) continue;
        visited.insert(cur); order.push_back(cur);
        const auto& nbrs = adj[cur];
        for (auto it = nbrs.rbegin(); it != nbrs.rend(); ++it) {
            if (!visited.count(*it)) st.push(*it);
        }
    }
    return order;
}`,
  java: `static List<String> bfs(Map<String, List<String>> adj, String start) {
    Set<String> visited = new HashSet<>(); visited.add(start);
    Queue<String> q = new ArrayDeque<>(); q.add(start);
    List<String> order = new ArrayList<>();
    while (!q.isEmpty()) {
        String cur = q.poll();
        order.add(cur);
        for (String nxt : adj.getOrDefault(cur, List.of())) {
            if (visited.add(nxt)) q.add(nxt);
        }
    }
    return order;
}

static List<String> dfs(Map<String, List<String>> adj, String start) {
    Set<String> visited = new HashSet<>();
    Deque<String> st = new ArrayDeque<>(); st.push(start);
    List<String> order = new ArrayList<>();
    while (!st.isEmpty()) {
        String cur = st.pop();
        if (visited.contains(cur)) continue;
        visited.add(cur); order.add(cur);
        List<String> nbrs = adj.getOrDefault(cur, List.of());
        for (int i = nbrs.size() - 1; i >= 0; i--) {
            String nxt = nbrs.get(i);
            if (!visited.contains(nxt)) st.push(nxt);
        }
    }
    return order;
}`,
  python: `from collections import deque

def bfs(adj, start):
    visited = {start}
    q = deque([start])
    order = []
    while q:
        cur = q.popleft()
        order.append(cur)
        for nxt in adj.get(cur, []):
            if nxt not in visited:
                visited.add(nxt); q.append(nxt)
    return order

def dfs(adj, start):
    visited, stack, order = set(), [start], []
    while stack:
        cur = stack.pop()
        if cur in visited: continue
        visited.add(cur); order.append(cur)
        for nxt in reversed(adj.get(cur, [])):
            if nxt not in visited: stack.append(nxt)
    return order`,
}

export const BINARY_HEAP_SNIPPETS = {
  cpp: `struct MinHeap {
    vector<int> h;
    void insert(int val) {
        h.push_back(val);
        int i = (int)h.size() - 1;
        while (i > 0 && h[i] < h[(i - 1) / 2]) {
            swap(h[i], h[(i - 1) / 2]);
            i = (i - 1) / 2;
        }
    }
    int extractMin() {
        if (h.empty()) return -1;
        int top = h[0]; h[0] = h.back(); h.pop_back();
        siftDown(0);
        return top;
    }
    void siftDown(int i) {
        int best = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < (int)h.size() && h[l] < h[best]) best = l;
        if (r < (int)h.size() && h[r] < h[best]) best = r;
        if (best != i) { swap(h[i], h[best]); siftDown(best); }
    }
    void buildHeap(const vector<int>& vals) {
        h = vals;
        for (int i = (int)h.size() / 2 - 1; i >= 0; i--) siftDown(i);
    }
};`,
  java: `static class MinHeap {
    ArrayList<Integer> h = new ArrayList<>();
    void insert(int val) {
        h.add(val);
        int i = h.size() - 1;
        while (i > 0 && h.get(i) < h.get((i - 1) / 2)) {
            Collections.swap(h, i, (i - 1) / 2);
            i = (i - 1) / 2;
        }
    }
    Integer extractMin() {
        if (h.isEmpty()) return null;
        int top = h.get(0);
        h.set(0, h.get(h.size() - 1));
        h.remove(h.size() - 1);
        if (!h.isEmpty()) siftDown(0);
        return top;
    }
    void siftDown(int i) {
        int best = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < h.size() && h.get(l) < h.get(best)) best = l;
        if (r < h.size() && h.get(r) < h.get(best)) best = r;
        if (best != i) { Collections.swap(h, i, best); siftDown(best); }
    }
    void buildHeap(int[] vals) {
        h.clear(); for (int v : vals) h.add(v);
        for (int i = h.size() / 2 - 1; i >= 0; i--) siftDown(i);
    }
}`,
  python: `class MinHeap:
    def __init__(self):
        self.h = []

    def insert(self, val):
        self.h.append(val)
        i = len(self.h) - 1
        while i > 0 and self.h[i] < self.h[(i - 1) // 2]:
            self.h[i], self.h[(i - 1) // 2] = self.h[(i - 1) // 2], self.h[i]
            i = (i - 1) // 2

    def extract_min(self):
        if not self.h: return None
        top = self.h[0]
        self.h[0] = self.h[-1]; self.h.pop()
        if self.h: self.sift_down(0)
        return top

    def sift_down(self, i):
        best, l, r = i, 2 * i + 1, 2 * i + 2
        if l < len(self.h) and self.h[l] < self.h[best]: best = l
        if r < len(self.h) and self.h[r] < self.h[best]: best = r
        if best != i:
            self.h[i], self.h[best] = self.h[best], self.h[i]
            self.sift_down(best)

    def build_heap(self, vals):
        self.h = list(vals)
        for i in range(len(self.h) // 2 - 1, -1, -1): self.sift_down(i)`,
}

export const DIJKSTRA_SNIPPETS = {
  cpp: `vector<int> dijkstra(int n, const vector<vector<pair<int, int>>>& adj, int src) {
    const int INF = 1e9;
    vector<int> dist(n, INF), parent(n, -1);
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;
    dist[src] = 0; pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                parent[v] = u;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}`,
  java: `static int[] dijkstra(int n, List<List<int[]>> adj, int src) {
    int[] dist = new int[n], parent = new int[n];
    Arrays.fill(dist, Integer.MAX_VALUE); Arrays.fill(parent, -1);
    PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
    dist[src] = 0; pq.add(new int[]{0, src});
    while (!pq.isEmpty()) {
        int[] cur = pq.poll(); int d = cur[0], u = cur[1];
        if (d > dist[u]) continue;
        for (int[] edge : adj.get(u)) {
            int v = edge[0], w = edge[1];
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                parent[v] = u; pq.add(new int[]{dist[v], v});
            }
        }
    }
    return dist;
}`,
  python: `import heapq

def dijkstra(adj, src):
    dist = {node: float('inf') for node in adj}
    parent = {node: None for node in adj}
    dist[src] = 0; pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]: continue
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                parent[v] = u; heapq.heappush(pq, (dist[v], v))
    return dist, parent`,
}

export const TREE_TRAVERSALS_SNIPPETS = {
  cpp: `struct TreeNode { int val; TreeNode *left = nullptr, *right = nullptr; };

void preorder(TreeNode* root, vector<int>& out) {
    if (!root) return;
    out.push_back(root->val);
    preorder(root->left, out);
    preorder(root->right, out);
}

void inorder(TreeNode* root, vector<int>& out) {
    if (!root) return;
    inorder(root->left, out);
    out.push_back(root->val);
    inorder(root->right, out);
}

void postorder(TreeNode* root, vector<int>& out) {
    if (!root) return;
    postorder(root->left, out);
    postorder(root->right, out);
    out.push_back(root->val);
}

vector<int> levelOrder(TreeNode* root) {
    vector<int> out; if (!root) return out;
    queue<TreeNode*> q; q.push(root);
    while (!q.empty()) {
        TreeNode* cur = q.front(); q.pop();
        out.push_back(cur->val);
        if (cur->left) q.push(cur->left);
        if (cur->right) q.push(cur->right);
    }
    return out;
}`,
  java: `static class TreeNode {
    int val; TreeNode left, right;
    TreeNode(int v) { val = v; }
}

static void preorder(TreeNode root, List<Integer> out) {
    if (root == null) return;
    out.add(root.val);
    preorder(root.left, out);
    preorder(root.right, out);
}

static void inorder(TreeNode root, List<Integer> out) {
    if (root == null) return;
    inorder(root.left, out);
    out.add(root.val);
    inorder(root.right, out);
}

static void postorder(TreeNode root, List<Integer> out) {
    if (root == null) return;
    postorder(root.left, out);
    postorder(root.right, out);
    out.add(root.val);
}

static List<Integer> levelOrder(TreeNode root) {
    List<Integer> out = new ArrayList<>();
    if (root == null) return out;
    Queue<TreeNode> q = new ArrayDeque<>(); q.add(root);
    while (!q.isEmpty()) {
        TreeNode cur = q.poll();
        out.add(cur.val);
        if (cur.left != null) q.add(cur.left);
        if (cur.right != null) q.add(cur.right);
    }
    return out;
}`,
  python: `from collections import deque

class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def preorder(root, out):
    if not root: return
    out.append(root.val)
    preorder(root.left, out); preorder(root.right, out)

def inorder(root, out):
    if not root: return
    inorder(root.left, out)
    out.append(root.val); inorder(root.right, out)

def postorder(root, out):
    if not root: return
    postorder(root.left, out); postorder(root.right, out)
    out.append(root.val)

def level_order(root):
    if not root: return []
    out, q = [], deque([root])
    while q:
        cur = q.popleft()
        out.append(cur.val)
        if cur.left: q.append(cur.left)
        if cur.right: q.append(cur.right)
    return out`,
}


export const BELLMAN_FORD_SNIPPETS = {
  cpp: `pair<bool, vector<int>> bellmanFord(int n, const vector<array<int, 3>>& edges, int src) {
    const int INF = 1e9;
    vector<int> dist(n, INF); dist[src] = 0;
    for (int i = 0; i < n - 1; i++) {
        for (auto [u, v, w] : edges) {
            if (dist[u] != INF && dist[u] + w < dist[v]) dist[v] = dist[u] + w;
        }
    }
    for (auto [u, v, w] : edges) {
        if (dist[u] != INF && dist[u] + w < dist[v]) return {false, dist};
    }
    return {true, dist};
}`,
  java: `static int[] bellmanFord(int n, int[][] edges, int src) {
    int INF = 1_000_000_000;
    int[] dist = new int[n]; Arrays.fill(dist, INF); dist[src] = 0;
    for (int i = 0; i < n - 1; i++) {
        for (int[] e : edges) {
            int u = e[0], v = e[1], w = e[2];
            if (dist[u] != INF && dist[u] + w < dist[v]) dist[v] = dist[u] + w;
        }
    }
    for (int[] e : edges) {
        if (dist[e[0]] != INF && dist[e[0]] + e[2] < dist[e[1]]) return null;
    }
    return dist;
}`,
  python: `def bellman_ford(n, edges, src):
    INF = float('inf')
    dist = [INF] * n; dist[src] = 0
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] != INF and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    for u, v, w in edges:
        if dist[u] != INF and dist[u] + w < dist[v]:
            return False, dist
    return True, dist`,
}

export const FLOYD_WARSHALL_SNIPPETS = {
  cpp: `void floydWarshall(vector<vector<int>>& dist) {
    int n = dist.size(), INF = 1e9;
    for (int k = 0; k < n; k++) {
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (dist[i][k] < INF && dist[k][j] < INF) {
                    dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]);
                }
            }
        }
    }
}`,
  java: `static void floydWarshall(int[][] dist) {
    int n = dist.length, INF = 1_000_000_000;
    for (int k = 0; k < n; k++) {
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (dist[i][k] < INF && dist[k][j] < INF) {
                    dist[i][j] = Math.min(dist[i][j], dist[i][k] + dist[k][j]);
                }
            }
        }
    }
}`,
  python: `def floyd_warshall(dist):
    n, INF = len(dist), float('inf')
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if dist[i][k] < INF and dist[k][j] < INF:
                    dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])
    return dist`,
}


export const DISJOINT_SET_SNIPPETS = {
  cpp: `struct DSU {
    vector<int> p, rnk;
    DSU(int n) : p(n), rnk(n, 0) { iota(p.begin(), p.end(), 0); }
    int find(int x) {
        if (p[x] != x) p[x] = find(p[x]);
        return p[x];
    }
    bool unite(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        if (rnk[ra] < rnk[rb]) swap(ra, rb);
        p[rb] = ra; if (rnk[ra] == rnk[rb]) rnk[ra]++;
        return true;
    }
    bool connected(int a, int b) { return find(a) == find(b); }
};`,
  java: `static class DSU {
    int[] p, rnk;
    DSU(int n) { p = new int[n]; rnk = new int[n]; for (int i = 0; i < n; i++) p[i] = i; }
    int find(int x) {
        if (p[x] != x) p[x] = find(p[x]);
        return p[x];
    }
    boolean unite(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        if (rnk[ra] < rnk[rb]) { int t = ra; ra = rb; rb = t; }
        p[rb] = ra; if (rnk[ra] == rnk[rb]) rnk[ra]++;
        return true;
    }
    boolean connected(int a, int b) { return find(a) == find(b); }
}`,
  python: `class DSU:
    def __init__(self, n):
        self.p, self.rnk = list(range(n)), [0] * n
    def find(self, x):
        if self.p[x] != x: self.p[x] = self.find(self.p[x])
        return self.p[x]
    def unite(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb: return False
        if self.rnk[ra] < self.rnk[rb]: ra, rb = rb, ra
        self.p[rb] = ra
        if self.rnk[ra] == self.rnk[rb]: self.rnk[ra] += 1
        return True
    def connected(self, a, b): return self.find(a) == self.find(b)`,
}

export const PRIM_MST_SNIPPETS = {
  cpp: `int primMST(int n, const vector<vector<pair<int, int>>>& adj) {
    vector<bool> vis(n, false);
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;
    pq.push({0, 0}); int cost = 0;
    while (!pq.empty()) {
        auto [w, u] = pq.top(); pq.pop();
        if (vis[u]) continue;
        vis[u] = true; cost += w;
        for (auto [v, ew] : adj[u])
            if (!vis[v]) pq.push({ew, v});
    }
    return cost;
}`,
  java: `static int primMST(int n, List<List<int[]>> adj) {
    boolean[] vis = new boolean[n];
    PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
    pq.add(new int[]{0, 0}); int cost = 0;
    while (!pq.isEmpty()) {
        int[] cur = pq.poll(); int w = cur[0], u = cur[1];
        if (vis[u]) continue;
        vis[u] = true; cost += w;
        for (int[] e : adj.get(u))
            if (!vis[e[0]]) pq.add(new int[]{e[1], e[0]});
    }
    return cost;
}`,
  python: `import heapq

def prim_mst(n, adj):
    vis, pq, cost = [False] * n, [(0, 0)], 0
    while pq:
        w, u = heapq.heappop(pq)
        if vis[u]: continue
        vis[u] = True; cost += w
        for v, ew in adj[u]:
            if not vis[v]: heapq.heappush(pq, (ew, v))
    return cost`,
}

export const KRUSKAL_MST_SNIPPETS = {
  cpp: `int kruskalMST(int n, vector<array<int, 3>> edges) {
    sort(edges.begin(), edges.end());
    vector<int> p(n); iota(p.begin(), p.end(), 0);
    function<int(int)> find = [&](int x) { return p[x] == x ? x : p[x] = find(p[x]); };
    int cost = 0;
    for (auto [w, u, v] : edges) {
        int ru = find(u), rv = find(v);
        if (ru != rv) { p[ru] = rv; cost += w; }
    }
    return cost;
}`,
  java: `static int findRoot(int[] p, int x) { return p[x] == x ? x : (p[x] = findRoot(p, p[x])); }
static int kruskalMST(int n, int[][] edges) {
    Arrays.sort(edges, Comparator.comparingInt(e -> e[0]));
    int[] p = new int[n]; for (int i = 0; i < n; i++) p[i] = i;
    int cost = 0;
    for (int[] e : edges) {
        int ru = findRoot(p, e[1]), rv = findRoot(p, e[2]);
        if (ru != rv) { p[ru] = rv; cost += e[0]; }
    }
    return cost;
}`,
  python: `def kruskal_mst(n, edges):
    edges = sorted(edges)
    p = list(range(n))
    def find(x):
        while p[x] != x: p[x] = p[p[x]]; x = p[x]
        return x
    cost = 0
    for w, u, v in edges:
        ru, rv = find(u), find(v)
        if ru != rv: p[ru] = rv; cost += w
    return cost`,
}

export const TOPOLOGICAL_SORT_SNIPPETS = {
  cpp: `vector<int> topoSort(int n, const vector<vector<int>>& adj) {
    vector<int> indeg(n, 0), order;
    for (int u = 0; u < n; u++) for (int v : adj[u]) indeg[v]++;
    queue<int> q; for (int i = 0; i < n; i++) if (indeg[i] == 0) q.push(i);
    while (!q.empty()) {
        int u = q.front(); q.pop(); order.push_back(u);
        for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
    }
    return (int)order.size() == n ? order : vector<int>{};
}`,
  java: `static List<Integer> topoSort(int n, List<List<Integer>> adj) {
    int[] indeg = new int[n]; List<Integer> order = new ArrayList<>();
    for (int u = 0; u < n; u++) for (int v : adj.get(u)) indeg[v]++;
    Queue<Integer> q = new ArrayDeque<>(); for (int i = 0; i < n; i++) if (indeg[i] == 0) q.add(i);
    while (!q.isEmpty()) {
        int u = q.poll(); order.add(u);
        for (int v : adj.get(u)) if (--indeg[v] == 0) q.add(v);
    }
    return order.size() == n ? order : List.of();
}`,
  python: `from collections import deque

def topo_sort(n, adj):
    indeg, order = [0] * n, []
    for u in range(n):
        for v in adj[u]: indeg[v] += 1
    q = deque([i for i in range(n) if indeg[i] == 0])
    while q:
        u = q.popleft(); order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0: q.append(v)
    return order if len(order) == n else []`,
}

export const CYCLE_DETECTION_SNIPPETS = {
  cpp: `bool dfsCycle(int u, const vector<vector<int>>& adj, vector<int>& state) {
    state[u] = 1;
    for (int v : adj[u]) {
        if (state[v] == 1) return true;
        if (state[v] == 0 && dfsCycle(v, adj, state)) return true;
    }
    state[u] = 2;
    return false;
}`,
  java: `static boolean dfsCycle(int u, List<List<Integer>> adj, int[] state) {
    state[u] = 1;
    for (int v : adj.get(u)) {
        if (state[v] == 1) return true;
        if (state[v] == 0 && dfsCycle(v, adj, state)) return true;
    }
    state[u] = 2;
    return false;
}`,
  python: `def dfs_cycle(u, adj, state):
    state[u] = 1
    for v in adj[u]:
        if state[v] == 1: return True
        if state[v] == 0 and dfs_cycle(v, adj, state): return True
    state[u] = 2
    return False`,
}
