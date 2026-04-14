import { CellValue, GameStatus, Move, WinningLine } from './types.js';

export class GameEngine {
  private board: CellValue[] = Array(9).fill(null);
  private currentPlayer: CellValue = 'X';
  private status: GameStatus = 'playing';
  private winner: CellValue | null = null;
  private winningLine: number[] | null = null;
  private moves: Move[] = [];

  private static readonly winPatterns: number[][] = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], 
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  constructor(public readonly firstPlayer: CellValue = 'X') {
    this.currentPlayer = firstPlayer;
  }

  makeMove(index: number): boolean {
    if (this.status !== 'playing') return false;
    if (this.board[index] !== null) return false;

    this.board[index] = this.currentPlayer;
    this.moves.push({
      player: this.currentPlayer,
      cellIndex: index,
      timestamp: Date.now()
    });

    this.checkGameState();

    if (this.status === 'playing') {
      this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
    }

    return true;
  }

  private checkGameState(): void {
    const winInfo = this.checkWin();
    if (winInfo) {
      this.status = 'win';
      this.winner = this.currentPlayer;
      this.winningLine = winInfo;
      return;
    }

    if (this.board.every(cell => cell !== null)) {
      this.status = 'draw';
      this.winner = null;
      this.winningLine = null;
    }
  }

  private checkWin(): number[] | null {
    for (const pattern of GameEngine.winPatterns) {
      const [a, b, c] = pattern;
      if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
        return pattern;
      }
    }
    return null;
  }

  getAvailableMoves(): number[] {
    return this.board.reduce<number[]>((moves, cell, index) => {
      if (cell === null) moves.push(index);
      return moves;
    }, []);
  }

  reset(firstPlayer: CellValue = 'X'): void {
    this.board = Array(9).fill(null);
    this.currentPlayer = firstPlayer;
    this.status = 'playing';
    this.winner = null;
    this.winningLine = null;
    this.moves = [];
  }

  getBoard(): CellValue[] {
    return [...this.board];
  }

  getCurrentPlayer(): CellValue {
    return this.currentPlayer;
  }

  getStatus(): GameStatus {
    return this.status;
  }

  getWinner(): CellValue | null {
    return this.winner;
  }

  getWinningLine(): number[] | null {
    return this.winningLine;
  }

  getMoves(): Move[] {
    return [...this.moves];
  }

  undoLastMove(): boolean {
    if (this.moves.length === 0) return false;
    if (this.status !== 'playing') return false;

    const lastMove = this.moves.pop()!;
    this.board[lastMove.cellIndex] = null;
    this.currentPlayer = lastMove.player;
    
    return true;
  }

  clone(): GameEngine {
    const clone = new GameEngine(this.firstPlayer);
    clone.board = [...this.board];
    clone.currentPlayer = this.currentPlayer;
    clone.status = this.status;
    clone.winner = this.winner;
    clone.winningLine = this.winningLine;
    clone.moves = [...this.moves];
    return clone;
  }
}