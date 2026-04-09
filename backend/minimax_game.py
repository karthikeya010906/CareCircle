"""
minimax_game.py
Unit 1 & Unit 3 — Toy Problems & Adversarial Search
Implements Tic-Tac-Toe Minimax algorithm with Alpha-Beta pruning, 
and returns the steps for visualisation.
"""

def check_winner(board):
    win_lines = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], # rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], # cols
        [0, 4, 8], [2, 4, 6]             # diagonals
    ]
    for line in win_lines:
        if board[line[0]] and board[line[0]] == board[line[1]] == board[line[2]]:
            return board[line[0]]
            
    if '' not in board:
        return 'Draw'
        
    return None

def get_minimax_steps(board):
    """
    Executes minimax with alpha-beta pruning and records each step.
    Returns: (best_move, steps_log)
    board: list of 9 elements: ['X', 'O', '', ...]
    """
    steps = []
    
    def minimax(b, depth, alpha, beta, is_maximizing, path):
        winner = check_winner(b)
        if winner == 'O':
            steps.append({"type": "eval", "score": 10, "depth": depth, "path": path, "result": "O wins"})
            return 10
        elif winner == 'X':
            steps.append({"type": "eval", "score": -10, "depth": depth, "path": path, "result": "X wins"})
            return -10
        elif winner == 'Draw':
            steps.append({"type": "eval", "score": 0, "depth": depth, "path": path, "result": "Draw"})
            return 0
            
        is_max_str = "MAX (O)" if is_maximizing else "MIN (X)"
        steps.append({"type": "explore", "depth": depth, "is_max": is_max_str, "path": path, "alpha": alpha, "beta": beta})
        
        # Prevent exceeding the limit of steps to avoid massive UI freezing for SSE
        if len(steps) > 400:
            return 0 # abort deep tree if too big for UI recording

        if is_maximizing:
            best_val = -float('inf')
            for i in range(9):
                if b[i] == '':
                    b[i] = 'O'
                    val = minimax(b, depth + 1, alpha, beta, False, path + [f"O->{i}"])
                    b[i] = ''
                    best_val = max(best_val, val)
                    alpha = max(alpha, best_val)
                    if beta <= alpha:
                        steps.append({"type": "prune", "depth": depth, "cause": f"β({beta}) ≤ α({alpha})"})
                        break
            steps.append({"type": "return", "depth": depth, "score": best_val, "is_max": is_max_str, "path": path})
            return best_val
        else:
            best_val = float('inf')
            for i in range(9):
                if b[i] == '':
                    b[i] = 'X'
                    val = minimax(b, depth + 1, alpha, beta, True, path + [f"X->{i}"])
                    b[i] = ''
                    best_val = min(best_val, val)
                    beta = min(beta, best_val)
                    if beta <= alpha:
                        steps.append({"type": "prune", "depth": depth, "cause": f"β({beta}) ≤ α({alpha})"})
                        break
            steps.append({"type": "return", "depth": depth, "score": best_val, "is_max": is_max_str, "path": path})
            return best_val

    best_move = -1
    best_val = -float('inf')
    alpha = -float('inf')
    beta = float('inf')
    
    empty_cells = [i for i, cell in enumerate(board) if cell == '']
    
    # Heuristics for the first 2 moves to avoid exploring the entire game tree and overloading the logs
    if len(empty_cells) == 9:
        return 4, [{"type": "info", "msg": "First move: picking centre (4) to save tree evaluation."}]
    elif len(empty_cells) == 8:
        move = 4 if board[4] == '' else 0
        return move, [{"type": "info", "msg": f"Second move: picking optimal starting point {move}."}]
        
    for i in range(9):
        if board[i] == '':
            board[i] = 'O'
            val = minimax(board, 0, alpha, beta, False, [f"O->{i}"])
            board[i] = ''
            if val > best_val:
                best_val = val
                best_move = i
            alpha = max(alpha, best_val)
            
    return best_move, steps
