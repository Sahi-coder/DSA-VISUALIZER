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
