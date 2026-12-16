export const LINEAR_SEARCH_SNIPPETS = {
  cpp: `int linearSearch(const vector<int>& arr, int target) {
    for (int i = 0; i < (int)arr.size(); i++) {
        if (arr[i] == target)
            return i;
    }
    return -1;
}`,
  java: `static int linearSearch(int[] arr, int target) {
    for (int i = 0; i < arr.length; i++) {
        if (arr[i] == target)
            return i;
    }
    return -1;
}`,
  python: `def linear_search(arr, target):
    for i, val in enumerate(arr):
        if val == target:
            return i
    return -1`,
}

export const BINARY_SEARCH_SNIPPETS = {
  cpp: `int binarySearch(const vector<int>& arr, int target) {
    int low = 0, high = (int)arr.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
  java: `static int binarySearch(int[] arr, int target) {
    int low = 0, high = arr.length - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
  python: `def binary_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target: return mid
        if arr[mid] < target: low = mid + 1
        else: high = mid - 1
    return -1`,
}


export const JUMP_SEARCH_SNIPPETS = {
  cpp: `int jumpSearch(const vector<int>& arr, int target) {
    int n = arr.size(), step = max(1, (int)sqrt(n)), prev = 0;
    if (n == 0) return -1;
    while (arr[min(step, n) - 1] < target) {
        prev = step; step += max(1, (int)sqrt(n));
        if (prev >= n) return -1;
    }
    for (int i = prev; i < min(step, n); i++) {
        if (arr[i] == target) return i;
        if (arr[i] > target) return -1;
    }
    return -1;
}`,
  java: `static int jumpSearch(int[] arr, int target) {
    int n = arr.length, block = Math.max(1, (int)Math.sqrt(n));
    int prev = 0, step = block;
    if (n == 0) return -1;
    while (arr[Math.min(step, n) - 1] < target) {
        prev = step; step += block;
        if (prev >= n) return -1;
    }
    for (int i = prev; i < Math.min(step, n); i++) {
        if (arr[i] == target) return i;
        if (arr[i] > target) return -1;
    }
    return -1;
}`,
  python: `import math

def jump_search(arr, target):
    n = len(arr)
    if n == 0: return -1
    block, prev = max(1, math.isqrt(n)), 0
    step = block
    while arr[min(step, n) - 1] < target:
        prev = step; step += block
        if prev >= n: return -1
    for i in range(prev, min(step, n)):
        if arr[i] == target: return i
        if arr[i] > target: return -1
    return -1`,
}

export const INTERPOLATION_SEARCH_SNIPPETS = {
  cpp: `int interpolationSearch(const vector<int>& arr, int target) {
    int low = 0, high = (int)arr.size() - 1;
    while (low <= high && target >= arr[low] && target <= arr[high]) {
        if (arr[low] == arr[high]) return arr[low] == target ? low : -1;
        long long num = (long long)(target - arr[low]) * (high - low);
        int pos = low + (int)(num / (arr[high] - arr[low]));
        if (arr[pos] == target) return pos;
        if (arr[pos] < target) low = pos + 1;
        else high = pos - 1;
    }
    return -1;
}`,
  java: `static int interpolationSearch(int[] arr, int target) {
    int low = 0, high = arr.length - 1;
    while (low <= high && target >= arr[low] && target <= arr[high]) {
        if (arr[low] == arr[high]) return arr[low] == target ? low : -1;
        long num = (long)(target - arr[low]) * (high - low);
        int pos = low + (int)(num / (arr[high] - arr[low]));
        if (arr[pos] == target) return pos;
        if (arr[pos] < target) low = pos + 1;
        else high = pos - 1;
    }
    return -1;
}`,
  python: `def interpolation_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high and arr[low] <= target <= arr[high]:
        if arr[low] == arr[high]:
            return low if arr[low] == target else -1
        pos = low + ((target - arr[low]) * (high - low)) // (arr[high] - arr[low])
        if arr[pos] == target: return pos
        if arr[pos] < target: low = pos + 1
        else: high = pos - 1
    return -1`,
}
