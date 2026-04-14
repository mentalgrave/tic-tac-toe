export class Bot {
    constructor(difficulty) {
        this.difficulty = difficulty;
    }
    setDifficulty(difficulty) {
        this.difficulty = difficulty;
    }
    getMove(board, botPlayer) {
        const opponent = botPlayer === 'X' ? 'O' : 'X';
        switch (this.difficulty) {
            case 'Easy':
                return this.getRandomMove(board);
            case 'Medium':
                return this.getMediumMove(board, botPlayer, opponent);
            case 'Hard':
                return this.getBestMove(board, botPlayer);
            default:
                return this.getRandomMove(board);
        }
    }
    getRandomMove(board) {
        const emptyIndices = this.getEmptyIndices(board);
        if (emptyIndices.length === 0)
            return -1;
        const randomIndex = Math.floor(Math.random() * emptyIndices.length);
        return emptyIndices[randomIndex];
    }
    getMediumMove(board, bot, opponent) {
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                board[i] = bot;
                if (this.checkWin(board, bot)) {
                    board[i] = null;
                    return i;
                }
                board[i] = null;
            }
        }
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                board[i] = opponent;
                if (this.checkWin(board, opponent)) {
                    board[i] = null;
                    return i;
                }
                board[i] = null;
            }
        }
        return this.getRandomMove(board);
    }
    getBestMove(board, bot) {
        let bestScore = -Infinity;
        let bestMove = -1;
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                board[i] = bot;
                const score = this.minimax(board, false, bot);
                board[i] = null;
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = i;
                }
            }
        }
        return bestMove;
    }
    minimax(board, isMaximizing, bot) {
        const opponent = bot === 'X' ? 'O' : 'X';
        const winner = this.getWinner(board);
        if (winner === bot)
            return 10;
        if (winner === opponent)
            return -10;
        if (this.isDraw(board))
            return 0;
        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === null) {
                    board[i] = bot;
                    const score = this.minimax(board, false, bot);
                    board[i] = null;
                    bestScore = Math.max(score, bestScore);
                }
            }
            return bestScore;
        }
        else {
            let bestScore = Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === null) {
                    board[i] = opponent;
                    const score = this.minimax(board, true, bot);
                    board[i] = null;
                    bestScore = Math.min(score, bestScore);
                }
            }
            return bestScore;
        }
    }
    getWinner(board) {
        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        for (const [a, b, c] of lines) {
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return board[a];
            }
        }
        return null;
    }
    isDraw(board) {
        return board.every(cell => cell !== null);
    }
    checkWin(board, player) {
        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        return lines.some(([a, b, c]) => board[a] === player && board[b] === player && board[c] === player);
    }
    getEmptyIndices(board) {
        return board.reduce((acc, cell, index) => {
            if (cell === null)
                acc.push(index);
            return acc;
        }, []);
    }
}
