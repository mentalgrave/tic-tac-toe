import { Player, CellValue, BotDifficulty } from './types.js';

export class Bot {
  private difficulty: BotDifficulty;

  constructor(difficulty: BotDifficulty) {
    this.difficulty = difficulty;
  }

  setDifficulty(difficulty: BotDifficulty): void {
    this.difficulty = difficulty;
  }

  getMove(board: CellValue[], botPlayer: Player): number {
    const opponent: Player = botPlayer === 'X' ? 'O' : 'X';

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

  private getRandomMove(board: CellValue[]): number {
    const emptyIndices = this.getEmptyIndices(board);
    if (emptyIndices.length === 0) return -1;
    const randomIndex = Math.floor(Math.random() * emptyIndices.length);
    return emptyIndices[randomIndex];
  }

  private getMediumMove(board: CellValue[], bot: Player, opponent: Player): number {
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

  private getBestMove(board: CellValue[], bot: Player): number {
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

  private minimax(board: CellValue[], isMaximizing: boolean, bot: Player): number {
    const opponent: Player = bot === 'X' ? 'O' : 'X';
    const winner = this.getWinner(board);

    if (winner === bot) return 10;
    if (winner === opponent) return -10;
    if (this.isDraw(board)) return 0;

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
    } else {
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

  private getWinner(board: CellValue[]): CellValue {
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

  private isDraw(board: CellValue[]): boolean {
    return board.every(cell => cell !== null);
  }

  private checkWin(board: CellValue[], player: Player): boolean {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];

    return lines.some(([a, b, c]) =>
      board[a] === player && board[b] === player && board[c] === player
    );
  }

  private getEmptyIndices(board: CellValue[]): number[] {
    return board.reduce<number[]>((acc, cell, index) => {
      if (cell === null) acc.push(index);
      return acc;
    }, []);
  }
}