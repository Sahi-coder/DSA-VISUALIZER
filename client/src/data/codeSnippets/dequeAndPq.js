export const DEQUE_SNIPPETS = {
  cpp: `class Deque {
    vector<int> slots;
    int front = 0, rear = -1, count = 0, cap;
public:
    Deque(int k) : slots(k, 0), cap(k) {}
    bool pushFront(int val) {
        if (count == cap) return false;
        front = (count == 0) ? (rear = 0) : (front - 1 + cap) % cap;
        slots[front] = val; count++;
        return true;
    }
    bool pushBack(int val) {
        if (count == cap) return false;
        rear = (count == 0) ? (front = 0) : (rear + 1) % cap;
        slots[rear] = val; count++;
        return true;
    }
    int popFront() {
        if (count == 0) return -1;
        int val = slots[front]; count--;
        if (count == 0) { front = 0; rear = -1; } else front = (front + 1) % cap;
        return val;
    }
    int popBack() {
        if (count == 0) return -1;
        int val = slots[rear]; count--;
        if (count == 0) { front = 0; rear = -1; } else rear = (rear - 1 + cap) % cap;
        return val;
    }
    int peekFront() const { return count == 0 ? -1 : slots[front]; }
    int peekBack() const { return count == 0 ? -1 : slots[rear]; }
};`,
  java: `static class Deque {
    int[] slots;
    int front = 0, rear = -1, count = 0, cap;
    Deque(int k) { cap = k; slots = new int[k]; }
    boolean pushFront(int val) {
        if (count == cap) return false;
        front = (count == 0) ? (rear = 0) : (front - 1 + cap) % cap;
        slots[front] = val; count++; return true;
    }
    boolean pushBack(int val) {
        if (count == cap) return false;
        rear = (count == 0) ? (front = 0) : (rear + 1) % cap;
        slots[rear] = val; count++; return true;
    }
    Integer popFront() {
        if (count == 0) return null;
        int val = slots[front]; count--;
        if (count == 0) { front = 0; rear = -1; } else front = (front + 1) % cap;
        return val;
    }
    Integer popBack() {
        if (count == 0) return null;
        int val = slots[rear]; count--;
        if (count == 0) { front = 0; rear = -1; } else rear = (rear - 1 + cap) % cap;
        return val;
    }
    Integer peekFront() { return count == 0 ? null : slots[front]; }
    Integer peekBack() { return count == 0 ? null : slots[rear]; }
}`,
  python: `class Deque:
    def __init__(self, k):
        self.slots, self.cap = [None] * k, k
        self.front, self.rear, self.count = 0, -1, 0
    def push_front(self, val):
        if self.count == self.cap: return False
        self.front, self.rear = (0, 0) if self.count == 0 else ((self.front - 1) % self.cap, self.rear)
        self.slots[self.front] = val; self.count += 1; return True
    def push_back(self, val):
        if self.count == self.cap: return False
        self.front, self.rear = (0, 0) if self.count == 0 else (self.front, (self.rear + 1) % self.cap)
        self.slots[self.rear] = val; self.count += 1; return True
    def pop_front(self):
        if self.count == 0: return None
        val = self.slots[self.front]; self.slots[self.front] = None; self.count -= 1
        self.front, self.rear = (0, -1) if self.count == 0 else ((self.front + 1) % self.cap, self.rear)
        return val
    def pop_back(self):
        if self.count == 0: return None
        val = self.slots[self.rear]; self.slots[self.rear] = None; self.count -= 1
        self.front, self.rear = (0, -1) if self.count == 0 else (self.front, (self.rear - 1) % self.cap)
        return val
    def peek_front(self): return None if self.count == 0 else self.slots[self.front]
    def peek_back(self): return None if self.count == 0 else self.slots[self.rear]`,
}

export const PRIORITY_QUEUE_SNIPPETS = {
  cpp: `class MinPriorityQueue {
    using Entry = pair<int, string>;
    priority_queue<Entry, vector<Entry>, greater<Entry>> pq;
public:
    void enqueue(const string& label, int priority) {
        pq.push({priority, label});
    }
    Entry dequeue() {
        if (pq.empty()) return {-1, ""};
        Entry top = pq.top();
        pq.pop();
        return top;
    }
    Entry peek() const {
        if (pq.empty()) return {-1, ""};
        return pq.top();
    }
};`,
  java: `static class MinPriorityQueue {
    record Entry(int priority, String label) {}
    PriorityQueue<Entry> pq = new PriorityQueue<>(Comparator.comparingInt(Entry::priority));
    void enqueue(String label, int priority) {
        pq.add(new Entry(priority, label));
    }
    Entry dequeue() {
        if (pq.isEmpty()) return null;
        return pq.poll();
    }
    Entry peek() {
        if (pq.isEmpty()) return null;
        return pq.peek();
    }
}`,
  python: `import heapq

class MinPriorityQueue:
    def __init__(self):
        self.pq = []
        self.seq = 0
    def enqueue(self, label, priority):
        self.seq += 1
        heapq.heappush(self.pq, (priority, self.seq, label))
    def dequeue(self):
        if not self.pq: return None
        p, _, label = heapq.heappop(self.pq)
        return (label, p)
    def peek(self):
        if not self.pq: return None
        p, _, label = self.pq[0]
        return (label, p)`,
}
