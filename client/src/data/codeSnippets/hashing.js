export const HASH_TABLE_SNIPPETS = {
  cpp: `int hashKey(int key, int size) { return ((key % size) + size) % size; }

struct HashTableChaining {
    vector<vector<int>> buckets; int size;
    HashTableChaining(int s) : buckets(s), size(s) {}
    void insert(int key) {
        int idx = hashKey(key, size);
        for (int x : buckets[idx]) if (x == key) return;
        buckets[idx].push_back(key);
    }
    bool search(int key) const {
        int idx = hashKey(key, size);
        for (int x : buckets[idx]) if (x == key) return true;
        return false;
    }
    bool remove(int key) {
        int idx = hashKey(key, size);
        auto& b = buckets[idx];
        for (size_t i = 0; i < b.size(); i++) {
            if (b[i] == key) { b.erase(b.begin() + i); return true; }
        }
        return false;
    }
};

struct HashTableProbing {
    vector<int> slots, state; int size; // 0=empty, 1=used, 2=DEL
    HashTableProbing(int s) : slots(s, 0), state(s, 0), size(s) {}
    bool insert(int key) {
        int idx = hashKey(key, size), tomb = -1;
        for (int step = 0; step < size; step++) {
            int p = (idx + step) % size;
            if (state[p] == 1 && slots[p] == key) return true;
            if (state[p] == 2 && tomb == -1) tomb = p;
            if (state[p] == 0) {
                int tgt = tomb != -1 ? tomb : p;
                slots[tgt] = key; state[tgt] = 1; return true;
            }
        }
        if (tomb != -1) { slots[tomb] = key; state[tomb] = 1; return true; }
        return false;
    }
    bool search(int key) const {
        int idx = hashKey(key, size);
        for (int step = 0; step < size; step++) {
            int p = (idx + step) % size;
            if (state[p] == 0) return false;
            if (state[p] == 1 && slots[p] == key) return true;
        }
        return false;
    }
    bool remove(int key) {
        int idx = hashKey(key, size);
        for (int step = 0; step < size; step++) {
            int p = (idx + step) % size;
            if (state[p] == 0) return false;
            if (state[p] == 1 && slots[p] == key) { state[p] = 2; return true; }
        }
        return false;
    }
};`,
  java: `static int hashKey(int key, int size) { return Math.floorMod(key, size); }

static class HashTableChaining {
    List<List<Integer>> buckets = new ArrayList<>(); int size;
    HashTableChaining(int s) {
        size = s; for (int i = 0; i < s; i++) buckets.add(new ArrayList<>());
    }
    void insert(int key) {
        int idx = hashKey(key, size);
        if (!buckets.get(idx).contains(key)) buckets.get(idx).add(key);
    }
    boolean search(int key) {
        int idx = hashKey(key, size);
        return buckets.get(idx).contains(key);
    }
    boolean remove(int key) {
        int idx = hashKey(key, size);
        return buckets.get(idx).remove(Integer.valueOf(key));
    }
}

static class HashTableProbing {
    int[] slots, state; int size; // 0=empty, 1=used, 2=DEL
    HashTableProbing(int s) { slots = new int[s]; state = new int[s]; size = s; }
    boolean insert(int key) {
        int idx = hashKey(key, size), tomb = -1;
        for (int step = 0; step < size; step++) {
            int p = (idx + step) % size;
            if (state[p] == 1 && slots[p] == key) return true;
            if (state[p] == 2 && tomb == -1) tomb = p;
            if (state[p] == 0) {
                int tgt = tomb != -1 ? tomb : p;
                slots[tgt] = key; state[tgt] = 1; return true;
            }
        }
        if (tomb != -1) { slots[tomb] = key; state[tomb] = 1; return true; }
        return false;
    }
    boolean search(int key) {
        int idx = hashKey(key, size);
        for (int step = 0; step < size; step++) {
            int p = (idx + step) % size;
            if (state[p] == 0) return false;
            if (state[p] == 1 && slots[p] == key) return true;
        }
        return false;
    }
    boolean remove(int key) {
        int idx = hashKey(key, size);
        for (int step = 0; step < size; step++) {
            int p = (idx + step) % size;
            if (state[p] == 0) return false;
            if (state[p] == 1 && slots[p] == key) { state[p] = 2; return true; }
        }
        return false;
    }
}`,
  python: `def hash_key(key, size): return key % size

class HashTableChaining:
    def __init__(self, size):
        self.size = size; self.buckets = [[] for _ in range(size)]
    def insert(self, key):
        idx = hash_key(key, self.size)
        if key not in self.buckets[idx]: self.buckets[idx].append(key)
    def search(self, key):
        idx = hash_key(key, self.size)
        return key in self.buckets[idx]
    def remove(self, key):
        idx = hash_key(key, self.size)
        if key in self.buckets[idx]: self.buckets[idx].remove(key); return True
        return False

class HashTableProbing:
    def __init__(self, size):
        self.size = size; self.slots = [None] * size; self.DEL = object()
    def insert(self, key):
        idx, tomb = hash_key(key, self.size), -1
        for step in range(self.size):
            p = (idx + step) % self.size
            if self.slots[p] == key: return True
            if self.slots[p] is self.DEL and tomb == -1: tomb = p
            if self.slots[p] is None:
                tgt = tomb if tomb != -1 else p
                self.slots[tgt] = key; return True
        if tomb != -1: self.slots[tomb] = key; return True
        return False
    def search(self, key):
        idx = hash_key(key, self.size)
        for step in range(self.size):
            p = (idx + step) % self.size
            if self.slots[p] is None: return False
            if self.slots[p] == key: return True
        return False
    def remove(self, key):
        idx = hash_key(key, self.size)
        for step in range(self.size):
            p = (idx + step) % self.size
            if self.slots[p] is None: return False
            if self.slots[p] == key: self.slots[p] = self.DEL; return True
        return False`,
}
