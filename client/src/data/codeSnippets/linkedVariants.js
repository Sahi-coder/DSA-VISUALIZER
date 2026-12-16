export const DOUBLY_LINKED_LIST_SNIPPETS = {
  cpp: `struct DNode { int val; DNode *prev = nullptr, *next = nullptr; };

void insertHead(DNode*& head, DNode*& tail, int val) {
    DNode* n = new DNode{val, nullptr, head};
    if (head) head->prev = n; else tail = n;
    head = n;
}

void insertTail(DNode*& head, DNode*& tail, int val) {
    DNode* n = new DNode{val, tail, nullptr};
    if (tail) tail->next = n; else head = n;
    tail = n;
}

void deleteValue(DNode*& head, DNode*& tail, int target) {
    for (DNode* cur = head; cur; cur = cur->next) {
        if (cur->val == target) {
            if (cur->prev) cur->prev->next = cur->next; else head = cur->next;
            if (cur->next) cur->next->prev = cur->prev; else tail = cur->prev;
            return;
        }
    }
}

int searchForward(DNode* head, int target) {
    DNode* cur = head;
    for (int i = 0; cur; cur = cur->next, i++)
        if (cur->val == target) return i;
    return -1;
}

vector<int> traverseReverse(DNode* tail) {
    vector<int> out;
    for (DNode* cur = tail; cur; cur = cur->prev) out.push_back(cur->val);
    return out;
}`,
  java: `static class DNode {
    int val; DNode prev, next;
    DNode(int v, DNode p, DNode n) { val = v; prev = p; next = n; }
}

static DNode[] insertHead(DNode head, DNode tail, int val) {
    DNode n = new DNode(val, null, head);
    if (head != null) head.prev = n; else tail = n;
    return new DNode[]{n, tail};
}

static DNode[] insertTail(DNode head, DNode tail, int val) {
    DNode n = new DNode(val, tail, null);
    if (tail != null) tail.next = n; else head = n;
    return new DNode[]{head, n};
}

static DNode[] deleteValue(DNode head, DNode tail, int target) {
    for (DNode cur = head; cur != null; cur = cur.next) {
        if (cur.val == target) {
            if (cur.prev != null) cur.prev.next = cur.next; else head = cur.next;
            if (cur.next != null) cur.next.prev = cur.prev; else tail = cur.prev;
            return new DNode[]{head, tail};
        }
    }
    return new DNode[]{head, tail};
}

static int searchForward(DNode head, int target) {
    DNode cur = head;
    for (int i = 0; cur != null; cur = cur.next, i++)
        if (cur.val == target) return i;
    return -1;
}

static List<Integer> traverseReverse(DNode tail) {
    List<Integer> out = new ArrayList<>();
    for (DNode cur = tail; cur != null; cur = cur.prev) out.add(cur.val);
    return out;
}`,
  python: `class DNode:
    def __init__(self, val, prev=None, next_node=None):
        self.val, self.prev, self.next = val, prev, next_node

def insert_head(head, tail, val):
    n = DNode(val, None, head)
    if head: head.prev = n
    else: tail = n
    return n, tail

def insert_tail(head, tail, val):
    n = DNode(val, tail, None)
    if tail: tail.next = n
    else: head = n
    return head, n

def delete_value(head, tail, target):
    cur = head
    while cur:
        if cur.val == target:
            if cur.prev: cur.prev.next = cur.next
            else: head = cur.next
            if cur.next: cur.next.prev = cur.prev
            else: tail = cur.prev
            return head, tail
        cur = cur.next
    return head, tail

def search_forward(head, target):
    cur, i = head, 0
    while cur:
        if cur.val == target: return i
        cur, i = cur.next, i + 1
    return -1

def traverse_reverse(tail):
    out, cur = [], tail
    while cur:
        out.append(cur.val); cur = cur.prev
    return out`,
}

export const CIRCULAR_LINKED_LIST_SNIPPETS = {
  cpp: `struct CNode { int val; CNode* next = nullptr; };

void insertHead(CNode*& tail, int val) {
    CNode* n = new CNode{val, nullptr};
    if (!tail) { n->next = n; tail = n; return; }
    n->next = tail->next; tail->next = n;
}

void insertTail(CNode*& tail, int val) {
    insertHead(tail, val);
    tail = tail->next;
}

int searchCycle(CNode* tail, int target) {
    if (!tail) return -1;
    CNode* cur = tail->next; int i = 0;
    do {
        if (cur->val == target) return i;
        cur = cur->next; i++;
    } while (cur != tail->next);
    return -1;
}

void deleteValue(CNode*& tail, int target) {
    if (!tail) return;
    CNode *prev = tail, *cur = tail->next;
    do {
        if (cur->val == target) {
            if (cur == prev) tail = nullptr;
            else { prev->next = cur->next; if (cur == tail) tail = prev; }
            return;
        }
        prev = cur; cur = cur->next;
    } while (cur != tail->next);
}`,
  java: `static class CNode {
    int val; CNode next;
    CNode(int v, CNode n) { val = v; next = n; }
}

static CNode insertHead(CNode tail, int val) {
    CNode n = new CNode(val, null);
    if (tail == null) { n.next = n; return n; }
    n.next = tail.next; tail.next = n;
    return tail;
}

static CNode insertTail(CNode tail, int val) {
    tail = insertHead(tail, val);
    return tail.next;
}

static int searchCycle(CNode tail, int target) {
    if (tail == null) return -1;
    CNode cur = tail.next; int i = 0;
    do {
        if (cur.val == target) return i;
        cur = cur.next; i++;
    } while (cur != tail.next);
    return -1;
}

static CNode deleteValue(CNode tail, int target) {
    if (tail == null) return null;
    CNode prev = tail, cur = tail.next;
    do {
        if (cur.val == target) {
            if (cur == prev) return null;
            prev.next = cur.next;
            return cur == tail ? prev : tail;
        }
        prev = cur; cur = cur.next;
    } while (cur != tail.next);
    return tail;
}`,
  python: `class CNode:
    def __init__(self, val, next_node=None):
        self.val, self.next = val, next_node

def insert_head(tail, val):
    n = CNode(val)
    if not tail:
        n.next = n; return n
    n.next = tail.next; tail.next = n
    return tail

def insert_tail(tail, val):
    tail = insert_head(tail, val)
    return tail.next

def search_cycle(tail, target):
    if not tail: return -1
    cur, i = tail.next, 0
    while True:
        if cur.val == target: return i
        cur, i = cur.next, i + 1
        if cur is tail.next: break
    return -1

def delete_value(tail, target):
    if not tail: return None
    prev, cur = tail, tail.next
    while True:
        if cur.val == target:
            if cur is prev: return None
            prev.next = cur.next
            return prev if cur is tail else tail
        prev, cur = cur, cur.next
        if cur is tail.next: break
    return tail`,
}
