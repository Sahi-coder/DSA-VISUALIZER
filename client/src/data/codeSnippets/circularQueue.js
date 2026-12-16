export const CIRCULAR_QUEUE_SNIPPETS = {
  cpp: `class CircularQueue {
    vector<int> slots;
    int front = 0, rear = -1, count = 0, cap;
public:
    CircularQueue(int k) : slots(k, 0), cap(k) {}
    bool enqueue(int val) {
        if (count == cap) return false;
        rear = (rear + 1) % cap;
        slots[rear] = val;
        count++;
        return true;
    }
    int dequeue() {
        if (count == 0) return -1;
        int val = slots[front];
        front = (front + 1) % cap;
        count--;
        return val;
    }
    int peekFront() const {
        if (count == 0) return -1;
        return slots[front];
    }
};`,
  java: `static class CircularQueue {
    int[] slots;
    int front = 0, rear = -1, count = 0, cap;
    CircularQueue(int k) {
        cap = k;
        slots = new int[k];
    }
    boolean enqueue(int val) {
        if (count == cap) return false;
        rear = (rear + 1) % cap;
        slots[rear] = val;
        count++;
        return true;
    }
    Integer dequeue() {
        if (count == 0) return null;
        int val = slots[front];
        front = (front + 1) % cap;
        count--;
        return val;
    }
    Integer peekFront() {
        if (count == 0) return null;
        return slots[front];
    }
}`,
  python: `class CircularQueue:
    def __init__(self, k):
        self.slots = [None] * k
        self.cap = k
        self.front = 0
        self.rear = -1
        self.count = 0

    def enqueue(self, val):
        if self.count == self.cap: return False
        self.rear = (self.rear + 1) % self.cap
        self.slots[self.rear] = val
        self.count += 1
        return True

    def dequeue(self):
        if self.count == 0: return None
        val = self.slots[self.front]
        self.slots[self.front] = None
        self.front = (self.front + 1) % self.cap
        self.count -= 1
        return val

    def peek_front(self):
        if self.count == 0: return None
        return self.slots[self.front]`,
}
