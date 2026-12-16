export const TOWER_OF_HANOI_SNIPPETS = {
  cpp: `void hanoi(int n, char from, char aux, char to, vector<string>& moves) {
    if (n == 0) return;
    if (n == 1) {
        moves.push_back(string(1, from) + "->" + to);
        return;
    }
    hanoi(n - 1, from, to, aux, moves);
    moves.push_back(string(1, from) + "->" + to);
    hanoi(n - 1, aux, from, to, moves);
}`,
  java: `static void hanoi(int n, char from, char aux, char to, List<String> moves) {
    if (n == 0) return;
    if (n == 1) {
        moves.add(from + "->" + to);
        return;
    }
    hanoi(n - 1, from, to, aux, moves);
    moves.add(from + "->" + to);
    hanoi(n - 1, aux, from, to, moves);
}`,
  python: `def hanoi(n, src, aux, dst, moves):
    if n <= 0: return
    if n == 1:
        moves.append(f"{src}->{dst}")
        return
    hanoi(n - 1, src, dst, aux, moves)
    moves.append(f"{src}->{dst}")
    hanoi(n - 1, aux, src, dst, moves)`,
}

export const N_QUEENS_SNIPPETS = {
  cpp: `bool isSafe(const vector<int>& queens, int row, int col) {
    for (int r = 0; r < row; r++) {
        if (queens[r] == col || abs(queens[r] - col) == row - r) return false;
    }
    return true;
}
bool solveNQueens(vector<int>& queens, int row, int n) {
    if (row == n) return true;
    for (int col = 0; col < n; col++) {
        if (isSafe(queens, row, col)) {
            queens[row] = col;
            if (solveNQueens(queens, row + 1, n)) return true;
            queens[row] = -1;
        }
    }
    return false;
}`,
  java: `static boolean isSafe(int[] queens, int row, int col) {
    for (int r = 0; r < row; r++) {
        if (queens[r] == col || Math.abs(queens[r] - col) == row - r) return false;
    }
    return true;
}
static boolean solveNQueens(int[] queens, int row, int n) {
    if (row == n) return true;
    for (int col = 0; col < n; col++) {
        if (isSafe(queens, row, col)) {
            queens[row] = col;
            if (solveNQueens(queens, row + 1, n)) return true;
            queens[row] = -1;
        }
    }
    return false;
}`,
  python: `def is_safe(queens, row, col):
    for r in range(row):
        if queens[r] == col or abs(queens[r] - col) == row - r:
            return False
    return True

def solve_n_queens(queens, row, n):
    if row == n: return True
    for col in range(n):
        if is_safe(queens, row, col):
            queens[row] = col
            if solve_n_queens(queens, row + 1, n): return True
            queens[row] = -1
    return False`,
}


export const SUDOKU_SOLVER_SNIPPETS = {
  cpp: `bool isValid(const vector<vector<int>>& b, int r, int c, int d, int n) {
    int box = (int)sqrt(n), br = (r / box) * box, bc = (c / box) * box;
    for (int i = 0; i < n; i++) {
        if (b[r][i] == d || b[i][c] == d || b[br + i / box][bc + i % box] == d) return false;
    }
    return true;
}
bool solveSudoku(vector<vector<int>>& b, int n) {
    for (int r = 0; r < n; r++) {
        for (int c = 0; c < n; c++) {
            if (b[r][c] == 0) {
                for (int d = 1; d <= n; d++) {
                    if (isValid(b, r, c, d, n)) {
                        b[r][c] = d;
                        if (solveSudoku(b, n)) return true;
                        b[r][c] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}`,
  java: `static boolean isValid(int[][] b, int r, int c, int d, int n) {
    int box = (int)Math.sqrt(n), br = (r / box) * box, bc = (c / box) * box;
    for (int i = 0; i < n; i++) {
        if (b[r][i] == d || b[i][c] == d || b[br + i / box][bc + i % box] == d) return false;
    }
    return true;
}
static boolean solveSudoku(int[][] b, int n) {
    for (int r = 0; r < n; r++) {
        for (int c = 0; c < n; c++) {
            if (b[r][c] == 0) {
                for (int d = 1; d <= n; d++) {
                    if (isValid(b, r, c, d, n)) {
                        b[r][c] = d;
                        if (solveSudoku(b, n)) return true;
                        b[r][c] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}`,
  python: `def is_valid(b, r, c, d, n):
    box = int(n ** 0.5)
    br, bc = (r // box) * box, (c // box) * box
    for i in range(n):
        if b[r][i] == d or b[i][c] == d or b[br + i // box][bc + i % box] == d:
            return False
    return True

def solve_sudoku(b, n):
    for r in range(n):
        for c in range(n):
            if b[r][c] == 0:
                for d in range(1, n + 1):
                    if is_valid(b, r, c, d, n):
                        b[r][c] = d
                        if solve_sudoku(b, n): return True
                        b[r][c] = 0
                return False
    return True`,
}

export const RAT_IN_MAZE_SNIPPETS = {
  cpp: `bool solveMaze(const vector<vector<int>>& m, int r, int c,
               vector<vector<bool>>& vis, vector<pair<int, int>>& path) {
    int n = m.size();
    if (r < 0 || c < 0 || r >= n || c >= n || m[r][c] == 0 || vis[r][c]) return false;
    vis[r][c] = true; path.push_back({r, c});
    if (r == n - 1 && c == n - 1) return true;
    int dr[] = {1, 0, -1, 0}, dc[] = {0, 1, 0, -1};
    for (int k = 0; k < 4; k++) {
        if (solveMaze(m, r + dr[k], c + dc[k], vis, path)) return true;
    }
    path.pop_back();
    return false;
}`,
  java: `static boolean solveMaze(int[][] m, int r, int c, boolean[][] vis, List<int[]> path) {
    int n = m.length;
    if (r < 0 || c < 0 || r >= n || c >= n || m[r][c] == 0 || vis[r][c]) return false;
    vis[r][c] = true; path.add(new int[]{r, c});
    if (r == n - 1 && c == n - 1) return true;
    int[] dr = {1, 0, -1, 0}, dc = {0, 1, 0, -1};
    for (int k = 0; k < 4; k++) {
        if (solveMaze(m, r + dr[k], c + dc[k], vis, path)) return true;
    }
    path.remove(path.size() - 1);
    return false;
}`,
  python: `def solve_maze(m, r, c, vis, path):
    n = len(m)
    if r < 0 or c < 0 or r >= n or c >= n or m[r][c] == 0 or vis[r][c]:
        return False
    vis[r][c] = True; path.append((r, c))
    if r == n - 1 and c == n - 1: return True
    for dr, dc in [(1, 0), (0, 1), (-1, 0), (0, -1)]:
        if solve_maze(m, r + dr, c + dc, vis, path): return True
    path.pop()
    return False`,
}
