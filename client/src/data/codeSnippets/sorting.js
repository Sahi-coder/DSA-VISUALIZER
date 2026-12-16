export const BUBBLE_SORT_SNIPPETS = {
  cpp: `void bubbleSort(vector<int>& arr) {
    int n = arr.size();
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - i; j++) {
            if (arr[j] > arr[j + 1]) {
                swap(arr[j], arr[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`,
  java: `static void bubbleSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        boolean swapped = false;
        for (int j = 0; j < n - 1 - i; j++) {
            if (arr[j] > arr[j + 1]) {
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`,
  python: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        if not swapped:
            break
    return arr`,
}

export const SELECTION_SORT_SNIPPETS = {
  cpp: `void selectionSort(vector<int>& arr) {
    int n = arr.size();
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx])
                minIdx = j;
        }
        if (minIdx != i)
            swap(arr[i], arr[minIdx]);
    }
}`,
  java: `static void selectionSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }
        if (minIdx != i) {
            int temp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = temp;
        }
    }
}`,
  python: `def selection_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        min_idx = i
        for j in range(i + 1, n):
            if arr[j] < arr[min_idx]:
                min_idx = j
        if min_idx != i:
            arr[i], arr[min_idx] = arr[min_idx], arr[i]
    return arr`,
}

export const INSERTION_SORT_SNIPPETS = {
  cpp: `void insertionSort(vector<int>& arr) {
    int n = arr.size();
    for (int i = 1; i < n; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}`,
  java: `static void insertionSort(int[] arr) {
    int n = arr.length;
    for (int i = 1; i < n; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}`,
  python: `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr`,
}

export const MERGE_SORT_SNIPPETS = {
  cpp: `void merge(vector<int>& arr, int l, int m, int r) {
    vector<int> L(arr.begin() + l, arr.begin() + m + 1);
    vector<int> R(arr.begin() + m + 1, arr.begin() + r + 1);
    int i = 0, j = 0, k = l;
    while (i < (int)L.size() && j < (int)R.size()) {
        if (L[i] <= R[j]) arr[k++] = L[i++];
        else arr[k++] = R[j++];
    }
    while (i < (int)L.size()) arr[k++] = L[i++];
    while (j < (int)R.size()) arr[k++] = R[j++];
}

void mergeSort(vector<int>& arr, int l, int r) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSort(arr, l, m);
    mergeSort(arr, m + 1, r);
    merge(arr, l, m, r);
}`,
  java: `static void merge(int[] arr, int l, int m, int r) {
    int[] L = Arrays.copyOfRange(arr, l, m + 1);
    int[] R = Arrays.copyOfRange(arr, m + 1, r + 1);
    int i = 0, j = 0, k = l;
    while (i < L.length && j < R.length) {
        if (L[i] <= R[j]) arr[k++] = L[i++];
        else arr[k++] = R[j++];
    }
    while (i < L.length) arr[k++] = L[i++];
    while (j < R.length) arr[k++] = R[j++];
}

static void mergeSort(int[] arr, int l, int r) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSort(arr, l, m);
    mergeSort(arr, m + 1, r);
    merge(arr, l, m, r);
}`,
  python: `def merge(arr, l, m, r):
    L = arr[l : m + 1]
    R = arr[m + 1 : r + 1]
    i = j = 0
    k = l
    while i < len(L) and j < len(R):
        if L[i] <= R[j]:
            arr[k] = L[i]; i += 1
        else:
            arr[k] = R[j]; j += 1
        k += 1
    while i < len(L): arr[k] = L[i]; i += 1; k += 1
    while j < len(R): arr[k] = R[j]; j += 1; k += 1

def merge_sort(arr, l=0, r=None):
    if r is None: r = len(arr) - 1
    if l >= r: return arr
    m = (l + r) // 2
    merge_sort(arr, l, m)
    merge_sort(arr, m + 1, r)
    merge(arr, l, m, r)
    return arr`,
}

export const QUICK_SORT_SNIPPETS = {
  cpp: `int partition(vector<int>& arr, int low, int high) {
    int pivot = arr[high], i = low - 1;
    for (int j = low; j < high; j++) {
        if (arr[j] <= pivot) {
            swap(arr[++i], arr[j]);
        }
    }
    swap(arr[i + 1], arr[high]);
    return i + 1;
}

void quickSort(vector<int>& arr, int low, int high) {
    if (low < high) {
        int pi = partition(arr, low, high);
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
}`,
  java: `static int partition(int[] arr, int low, int high) {
    int pivot = arr[high], i = low - 1;
    for (int j = low; j < high; j++) {
        if (arr[j] <= pivot) {
            int temp = arr[++i];
            arr[i] = arr[j];
            arr[j] = temp;
        }
    }
    int temp = arr[i + 1];
    arr[i + 1] = arr[high];
    arr[high] = temp;
    return i + 1;
}

static void quickSort(int[] arr, int low, int high) {
    if (low < high) {
        int pi = partition(arr, low, high);
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
}`,
  python: `def partition(arr, low, high):
    pivot = arr[high]
    i = low - 1
    for j in range(low, high):
        if arr[j] <= pivot:
            i += 1
            arr[i], arr[j] = arr[j], arr[i]
    arr[i + 1], arr[high] = arr[high], arr[i + 1]
    return i + 1

def quick_sort(arr, low=0, high=None):
    if high is None: high = len(arr) - 1
    if low < high:
        pi = partition(arr, low, high)
        quick_sort(arr, low, pi - 1)
        quick_sort(arr, pi + 1, high)
    return arr`,
}

export const HEAP_SORT_SNIPPETS = {
  cpp: `void siftDown(vector<int>& arr, int n, int i) {
    int largest = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && arr[l] > arr[largest]) largest = l;
    if (r < n && arr[r] > arr[largest]) largest = r;
    if (largest != i) {
        swap(arr[i], arr[largest]);
        siftDown(arr, n, largest);
    }
}

void heapSort(vector<int>& arr) {
    int n = arr.size();
    for (int i = n / 2 - 1; i >= 0; i--)
        siftDown(arr, n, i);
    for (int end = n - 1; end > 0; end--) {
        swap(arr[0], arr[end]);
        siftDown(arr, end, 0);
    }
}`,
  java: `static void siftDown(int[] arr, int n, int i) {
    int largest = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && arr[l] > arr[largest]) largest = l;
    if (r < n && arr[r] > arr[largest]) largest = r;
    if (largest != i) {
        int tmp = arr[i]; arr[i] = arr[largest]; arr[largest] = tmp;
        siftDown(arr, n, largest);
    }
}

static void heapSort(int[] arr) {
    int n = arr.length;
    for (int i = n / 2 - 1; i >= 0; i--)
        siftDown(arr, n, i);
    for (int end = n - 1; end > 0; end--) {
        int tmp = arr[0]; arr[0] = arr[end]; arr[end] = tmp;
        siftDown(arr, end, 0);
    }
}`,
  python: `def sift_down(arr, n, i):
    largest, l, r = i, 2 * i + 1, 2 * i + 2
    if l < n and arr[l] > arr[largest]: largest = l
    if r < n and arr[r] > arr[largest]: largest = r
    if largest != i:
        arr[i], arr[largest] = arr[largest], arr[i]
        sift_down(arr, n, largest)

def heap_sort(arr):
    n = len(arr)
    for i in range(n // 2 - 1, -1, -1):
        sift_down(arr, n, i)
    for end in range(n - 1, 0, -1):
        arr[0], arr[end] = arr[end], arr[0]
        sift_down(arr, end, 0)
    return arr`,
}


export const SHELL_SORT_SNIPPETS = {
  cpp: `void shellSort(vector<int>& arr) {
    int n = arr.size();
    for (int gap = n / 2; gap > 0; gap /= 2) {
        for (int i = gap; i < n; i++) {
            int temp = arr[i], j = i;
            while (j >= gap && arr[j - gap] > temp) {
                arr[j] = arr[j - gap];
                j -= gap;
            }
            arr[j] = temp;
        }
    }
}`,
  java: `static void shellSort(int[] arr) {
    int n = arr.length;
    for (int gap = n / 2; gap > 0; gap /= 2) {
        for (int i = gap; i < n; i++) {
            int temp = arr[i], j = i;
            while (j >= gap && arr[j - gap] > temp) {
                arr[j] = arr[j - gap];
                j -= gap;
            }
            arr[j] = temp;
        }
    }
}`,
  python: `def shell_sort(arr):
    n, gap = len(arr), len(arr) // 2
    while gap > 0:
        for i in range(gap, n):
            temp, j = arr[i], i
            while j >= gap and arr[j - gap] > temp:
                arr[j] = arr[j - gap]
                j -= gap
            arr[j] = temp
        gap //= 2
    return arr`,
}

export const COUNTING_SORT_SNIPPETS = {
  cpp: `void countingSort(vector<int>& arr) {
    if (arr.empty()) return;
    int mn = *min_element(arr.begin(), arr.end());
    int mx = *max_element(arr.begin(), arr.end());
    vector<int> count(mx - mn + 1, 0), out(arr.size());
    for (int x : arr) count[x - mn]++;
    for (size_t i = 1; i < count.size(); i++) count[i] += count[i - 1];
    for (int i = (int)arr.size() - 1; i >= 0; i--) {
        out[--count[arr[i] - mn]] = arr[i];
    }
    arr = out;
}`,
  java: `static void countingSort(int[] arr) {
    if (arr.length == 0) return;
    int mn = Arrays.stream(arr).min().getAsInt();
    int mx = Arrays.stream(arr).max().getAsInt();
    int[] count = new int[mx - mn + 1], out = new int[arr.length];
    for (int x : arr) count[x - mn]++;
    for (int i = 1; i < count.length; i++) count[i] += count[i - 1];
    for (int i = arr.length - 1; i >= 0; i--) {
        out[--count[arr[i] - mn]] = arr[i];
    }
    System.arraycopy(out, 0, arr, 0, arr.length);
}`,
  python: `def counting_sort(arr):
    if not arr: return arr
    mn, mx = min(arr), max(arr)
    count, out = [0] * (mx - mn + 1), [0] * len(arr)
    for x in arr: count[x - mn] += 1
    for i in range(1, len(count)): count[i] += count[i - 1]
    for x in reversed(arr):
        count[x - mn] -= 1
        out[count[x - mn]] = x
    arr[:] = out
    return arr`,
}

export const RADIX_SORT_SNIPPETS = {
  cpp: `void radixSort(vector<int>& arr) {
    if (arr.empty()) return;
    long long mn = *min_element(arr.begin(), arr.end());
    long long mx = *max_element(arr.begin(), arr.end()) - mn;
    vector<int> out(arr.size());
    for (long long exp = 1; mx / exp > 0; exp *= 10) {
        int cnt[10] = {0};
        for (int x : arr) cnt[((x - mn) / exp) % 10]++;
        for (int i = 1; i < 10; i++) cnt[i] += cnt[i - 1];
        for (int i = (int)arr.size() - 1; i >= 0; i--) {
            int d = ((arr[i] - mn) / exp) % 10;
            out[--cnt[d]] = arr[i];
        }
        arr = out;
    }
}`,
  java: `static void radixSort(int[] arr) {
    if (arr.length == 0) return;
    long mn = Arrays.stream(arr).min().getAsInt();
    long mx = Arrays.stream(arr).max().getAsInt() - mn;
    int[] out = new int[arr.length];
    for (long exp = 1; mx / exp > 0; exp *= 10) {
        int[] cnt = new int[10];
        for (int x : arr) cnt[(int)(((x - mn) / exp) % 10)]++;
        for (int i = 1; i < 10; i++) cnt[i] += cnt[i - 1];
        for (int i = arr.length - 1; i >= 0; i--) {
            int d = (int)(((arr[i] - mn) / exp) % 10);
            out[--cnt[d]] = arr[i];
        }
        System.arraycopy(out, 0, arr, 0, arr.length);
    }
}`,
  python: `def radix_sort(arr):
    if not arr: return arr
    mn = min(arr)
    mx, exp = max(arr) - mn, 1
    while mx // exp > 0:
        cnt, out = [0] * 10, [0] * len(arr)
        for x in arr: cnt[((x - mn) // exp) % 10] += 1
        for i in range(1, 10): cnt[i] += cnt[i - 1]
        for x in reversed(arr):
            d = ((x - mn) // exp) % 10
            cnt[d] -= 1; out[cnt[d]] = x
        arr[:], exp = out, exp * 10
    return arr`,
}

export const BUCKET_SORT_SNIPPETS = {
  cpp: `void bucketSort(vector<double>& arr) {
    int n = arr.size(); if (n <= 1) return;
    auto [mnIt, mxIt] = minmax_element(arr.begin(), arr.end());
    double mn = *mnIt, span = *mxIt - mn;
    if (span == 0) return;
    vector<vector<double>> buckets(n);
    for (double x : arr) {
        int idx = min(n - 1, (int)(((x - mn) / span) * (n - 1)));
        buckets[idx].push_back(x);
    }
    int k = 0;
    for (auto& b : buckets) {
        sort(b.begin(), b.end());
        for (double x : b) arr[k++] = x;
    }
}`,
  java: `static void bucketSort(double[] arr) {
    int n = arr.length; if (n <= 1) return;
    double mn = Arrays.stream(arr).min().getAsDouble();
    double span = Arrays.stream(arr).max().getAsDouble() - mn;
    if (span == 0) return;
    List<List<Double>> buckets = new ArrayList<>();
    for (int i = 0; i < n; i++) buckets.add(new ArrayList<>());
    for (double x : arr) {
        int idx = Math.min(n - 1, (int)(((x - mn) / span) * (n - 1)));
        buckets.get(idx).add(x);
    }
    int k = 0;
    for (List<Double> b : buckets) {
        Collections.sort(b);
        for (double x : b) arr[k++] = x;
    }
}`,
  python: `def bucket_sort(arr):
    n = len(arr)
    if n <= 1: return arr
    mn, span = min(arr), max(arr) - min(arr)
    if span == 0: return arr
    buckets = [[] for _ in range(n)]
    for x in arr:
        idx = min(n - 1, int(((x - mn) / span) * (n - 1)))
        buckets[idx].append(x)
    k = 0
    for b in buckets:
        b.sort()
        for x in b: arr[k] = x; k += 1
    return arr`,
}
