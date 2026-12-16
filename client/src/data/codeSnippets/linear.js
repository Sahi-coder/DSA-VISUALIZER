export const STACK_SNIPPETS = {
  cpp: `class Stack {
    vector<int> items;
public:
    void push(int val) {
        items.push_back(val);
    }
    int pop() {
        if (items.empty()) return -1;
        int top = items.back();
        items.pop_back();
        return top;
    }
    int peek() const {
        if (items.empty()) return -1;
        return items.back();
    }
};`,
  java: `static class Stack {
    ArrayList<Integer> items = new ArrayList<>();
    void push(int val) {
        items.add(val);
    }
    Integer pop() {
        if (items.isEmpty()) return null;
        int top = items.get(items.size() - 1);
        items.remove(items.size() - 1);
        return top;
    }
    Integer peek() {
        if (items.isEmpty()) return null;
        return items.get(items.size() - 1);
    }
}`,
  python: `class Stack:
    def __init__(self):
        self.items = []

    def push(self, val):
        self.items.append(val)

    def pop(self):
        if not self.items: return None
        top = self.items[-1]
        self.items.pop()
        return top

    def peek(self):
        if not self.items: return None
        return self.items[-1]`,
}

export const QUEUE_SNIPPETS = {
  cpp: `class ArrayQueue {
    vector<int> items;
public:
    void enqueue(int val) {
        items.push_back(val);
    }
    int dequeue() {
        if (items.empty()) return -1;
        int frontVal = items[0];
        items.erase(items.begin()); // O(n) shift
        return frontVal;
    }
    int front() const {
        if (items.empty()) return -1;
        return items[0];
    }
};`,
  java: `static class ArrayQueue {
    ArrayList<Integer> items = new ArrayList<>();
    void enqueue(int val) {
        items.add(val);
    }
    Integer dequeue() {
        if (items.isEmpty()) return null;
        int frontVal = items.get(0);
        items.remove(0); // O(n) shift
        return frontVal;
    }
    Integer front() {
        if (items.isEmpty()) return null;
        return items.get(0);
    }
}`,
  python: `class ArrayQueue:
    def __init__(self):
        self.items = []

    def enqueue(self, val):
        self.items.append(val)

    def dequeue(self):
        if not self.items: return None
        front_val = self.items[0]
        self.items.pop(0)  # O(n) shift
        return front_val

    def front(self):
        if not self.items: return None
        return self.items[0]`,
}

export const LINKED_LIST_SNIPPETS = {
  cpp: `struct Node { int val; Node* next = nullptr; };

void insertHead(Node*& head, int val) {
    Node* node = new Node{val, head};
    head = node;
}

void insertTail(Node*& head, int val) {
    Node* node = new Node{val, nullptr};
    if (!head) { head = node; return; }
    Node* cur = head;
    while (cur->next) cur = cur->next;
    cur->next = node;
}

int searchList(Node* head, int target) {
    Node* cur = head;
    for (int i = 0; cur; cur = cur->next, i++)
        if (cur->val == target) return i;
    return -1;
}

void deleteValue(Node*& head, int target) {
    if (!head) return;
    if (head->val == target) { head = head->next; return; }
    Node* cur = head;
    while (cur->next && cur->next->val != target) cur = cur->next;
    if (cur->next) cur->next = cur->next->next;
}`,
  java: `static class Node {
    int val; Node next;
    Node(int v, Node n) { val = v; next = n; }
}

static Node insertHead(Node head, int val) {
    return new Node(val, head);
}

static Node insertTail(Node head, int val) {
    Node node = new Node(val, null);
    if (head == null) return node;
    Node cur = head;
    while (cur.next != null) cur = cur.next;
    cur.next = node;
    return head;
}

static int searchList(Node head, int target) {
    Node cur = head;
    for (int i = 0; cur != null; cur = cur.next, i++)
        if (cur.val == target) return i;
    return -1;
}

static Node deleteValue(Node head, int target) {
    if (head == null) return null;
    if (head.val == target) return head.next;
    Node cur = head;
    while (cur.next != null && cur.next.val != target) cur = cur.next;
    if (cur.next != null) cur.next = cur.next.next;
    return head;
}`,
  python: `class Node:
    def __init__(self, val, next_node=None):
        self.val = val
        self.next = next_node

def insert_head(head, val):
    return Node(val, head)

def insert_tail(head, val):
    node = Node(val)
    if not head: return node
    cur = head
    while cur.next: cur = cur.next
    cur.next = node
    return head

def search_list(head, target):
    cur, i = head, 0
    while cur:
        if cur.val == target: return i
        cur, i = cur.next, i + 1
    return -1

def delete_value(head, target):
    if not head: return None
    if head.val == target: return head.next
    cur = head
    while cur.next and cur.next.val != target: cur = cur.next
    if cur.next: cur.next = cur.next.next
    return head`,
}
