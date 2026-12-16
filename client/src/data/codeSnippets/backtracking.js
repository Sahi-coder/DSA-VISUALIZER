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
