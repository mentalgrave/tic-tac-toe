import { Player, CellValue, GameMode, BotDifficulty, GameStatus, Move, GameState } from './types.js';
import { Bot } from './bot.js';

export class Game {
  private board: CellValue[];
  private currentPlayer: Player;
  private status: GameStatus;
  private winner: Player | null;
  private winLine: number[] | null;
  private scores: { X: number; O: number; draws: number };
  private moves: Move[];
  private mode: GameMode;
  private bot: Bot | null;
  private botPlayer: Player;

  constructor() {
    this.board = Array(9).fill(null);
    this.currentPlayer = 'X';
    this.status = 'playing';
    this.winner = null;
    this.winLine = null;
    this.scores = { X: 0, O: 0, draws: 0 };
    this.moves = [];
    this.mode = 'PvP';
    this.bot = null;
    this.botPlayer = 'O';
  }

  setMode(mode: GameMode, difficulty?: BotDifficulty): void {
    this.mode = mode;
    if (mode === 'PvE' && difficulty) {
      this.bot = new Bot(difficulty);
    } else {
      this.bot = null;
    }
    this.resetGame();
  }

  setBotDifficulty(difficulty: BotDifficulty): void {
    if (this.bot) {
      this.bot.setDifficulty(difficulty);
    }
  }

  getState(): GameState {
    return {
      board: [...this.board],
      currentPlayer: this.currentPlayer,
      status: this.status,
      winner: this.winner,
      winLine: this.winLine,
      scores: { ...this.scores },
      moves: [...this.moves]
    };
  }

  makeMove(index: number): boolean {
    if (this.status !== 'playing') return false;
    if (this.board[index] !== null) return false;

    this.board[index] = this.currentPlayer;
    this.moves.push({
      player: this.currentPlayer,
      cellIndex: index,
      timestamp: new Date()
    });

    if (this.checkWin()) {
      this.status = 'win';
      this.winner = this.currentPlayer;
      this.scores[this.currentPlayer]++;
      return true;
    }

    if (this.checkDraw()) {
      this.status = 'draw';
      this.winner = null;
      this.scores.draws++;
      return true;
    }

    this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
    return true;
  }

  makeBotMove(): number | null {
    if (this.mode !== 'PvE') return null;
    if (this.status !== 'playing') return null;
    if (this.currentPlayer !== this.botPlayer) return null;
    if (!this.bot) return null;

    const botMove = this.bot.getMove(this.board, this.botPlayer);
    if (botMove !== -1) {
      this.makeMove(botMove);
      return botMove;
    }
    return null;
  }

  undo(): boolean {
    if (this.mode === 'PvP') {
      return this.undoPvP();
    } else if (this.mode === 'PvE') {
      return this.undoPvE();
    }
    return false;
  }

  private undoPvP(): boolean {
    if (this.moves.length === 0) return false;
    if (this.status !== 'playing') return false;

    const lastMove = this.moves.pop()!;
    this.board[lastMove.cellIndex] = null;
    this.currentPlayer = lastMove.player;
    this.winLine = null;
    this.winner = null;
    this.status = 'playing';

    return true;
  }

  private undoPvE(): boolean {
    if (this.moves.length < 2) return false;
    if (this.status !== 'playing') return false;

    const botMove = this.moves.pop()!;
    this.board[botMove.cellIndex] = null;

    const playerMove = this.moves.pop()!;
    this.board[playerMove.cellIndex] = null;

    this.currentPlayer = playerMove.player;
    this.winLine = null;
    this.winner = null;
    this.status = 'playing';

    return true;
  }

  resetGame(): void {
    this.board = Array(9).fill(null);
    this.currentPlayer = 'X';
    this.status = 'playing';
    this.winner = null;
    this.winLine = null;
    this.moves = [];
  }

  resetScores(): void {
    this.scores = { X: 0, O: 0, draws: 0 };
  }

  private checkWin(): boolean {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];

    for (const [a, b, c] of lines) {
      if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
        this.winLine = [a, b, c];
        return true;
      }
    }
    return false;
  }

  private checkDraw(): boolean {
    return this.board.every(cell => cell !== null);
  }
}