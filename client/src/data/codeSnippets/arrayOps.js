export const ARRAY_OPS_SNIPPETS = {
  cpp: `// Insert, delete, update (O(1)), and traverse on a dynamic array
void insertAt(vector<int>& arr, int idx, int val) {
    arr.push_back(0);
    for (int i = (int)arr.size() - 2; i >= idx; i--)
        arr[i + 1] = arr[i];
    arr[idx] = val;
}

void deleteAt(vector<int>& arr, int idx) {
    for (int i = idx; i < (int)arr.size() - 1; i++)
        arr[i] = arr[i + 1];
    arr.pop_back();
}

void updateAt(vector<int>& arr, int idx, int val) {
    arr[idx] = val;
}

void traverse(const vector<int>& arr) {
    for (int i = 0; i < (int)arr.size(); i++)
        cout << arr[i] << " ";
}`,
  java: `static int[] insertAt(int[] arr, int idx, int val) {
    int[] next = new int[arr.length + 1];
    for (int i = 0; i < idx; i++) next[i] = arr[i];
    for (int i = arr.length - 1; i >= idx; i--) next[i + 1] = arr[i];
    next[idx] = val;
    return next;
}

static int[] deleteAt(int[] arr, int idx) {
    int[] next = new int[arr.length - 1];
    for (int i = 0; i < idx; i++) next[i] = arr[i];
    for (int i = idx; i < arr.length - 1; i++) next[i] = arr[i + 1];
    return next;
}

static void updateAt(int[] arr, int idx, int val) {
    arr[idx] = val;
}

static void traverse(int[] arr) {
    for (int x : arr) System.out.print(x + " ");
}`,
  python: `def insert_at(arr, idx, val):
    arr.append(0)
    for i in range(len(arr) - 2, idx - 1, -1):
        arr[i + 1] = arr[i]
    arr[idx] = val

def delete_at(arr, idx):
    for i in range(idx, len(arr) - 1):
        arr[i] = arr[i + 1]
    arr.pop()

def update_at(arr, idx, val):
    arr[idx] = val

def traverse(arr):
    for val in arr:
        print(val, end=" ")`,
}
