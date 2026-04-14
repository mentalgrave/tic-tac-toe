import { GameEngine } from '../game/GameEngine.js';
import { Bot } from '../game/Bot.js';
import { GameMode, Difficulty, Move } from '../game/types.js';
import { ScoreBoard } from './ScoreBoard.js';

export class UIManager {
  private game: GameEngine;
  private bot: Bot | null = null;
  private mode: GameMode = 'PvP';
  private difficulty: Difficulty = 'Easy';
  private scoreBoard: ScoreBoard;
  private isBotThinking: boolean = false;

  private boardEl: HTMLElement;
  private statusEl: HTMLElement;
  private modeSelect: HTMLSelectElement;
  private difficultySelect: HTMLSelectElement;
  private newGameBtn: HTMLElement;
  private resetScoreBtn: HTMLElement;
  private undoBtn: HTMLElement;
  private historyList: HTMLElement;

  constructor() {
    this.game = new GameEngine('X');
    this.scoreBoard = new ScoreBoard();

    this.boardEl = document.getElementById('board')!;
    this.statusEl = document.getElementById('status')!;
    this.modeSelect = document.getElementById('mode') as HTMLSelectElement;
    this.difficultySelect = document.getElementById('difficulty') as HTMLSelectElement;
    this.newGameBtn = document.getElementById('new-game')!;
    this.resetScoreBtn = document.getElementById('reset-score')!;
    this.undoBtn = document.getElementById('undo')!;
    this.historyList = document.getElementById('history-list')!;

    this.initEventListeners();
    this.renderBoard();
    this.updateStatus();
    this.updateDifficultySelect();
  }

  private initEventListeners(): void {
    this.boardEl.addEventListener('click', (e) => this.handleBoardClick(e));
    this.newGameBtn.addEventListener('click', () => this.startNewGame());
    this.resetScoreBtn.addEventListener('click', () => this.resetScore());
    this.undoBtn.addEventListener('click', () => this.handleUndo());
    this.modeSelect.addEventListener('change', () => this.handleModeChange());
    this.difficultySelect.addEventListener('change', () => this.handleDifficultyChange());
  }

  private handleModeChange(): void {
    this.mode = this.modeSelect.value as GameMode;
    this.updateDifficultySelect();
    this.startNewGame();
  }

  private handleDifficultyChange(): void {
    this.difficulty = this.difficultySelect.value as Difficulty;
    if (this.bot) {
      this.bot.setDifficulty(this.difficulty);
    }
  }

  private updateDifficultySelect(): void {
    const difficultyContainer = document.getElementById('difficulty-container');
    if (difficultyContainer) {
      difficultyContainer.style.display = this.mode === 'PvE' ? 'block' : 'none';
    }
  }

  private handleUndo(): void {
    if (this.mode === 'PvP') {
      if (this.game.undoLastMove()) {
        this.renderBoard();
        this.updateStatus();
        this.updateHistory();
      }
    } else if (this.mode === 'PvE') {
      // Undo pair of moves (player + bot)
      if (this.game.undoLastMove()) {
        this.game.undoLastMove(); // Undo bot's move
        this.renderBoard();
        this.updateStatus();
        this.updateHistory();
      }
    }
  }

  private async handleBoardClick(e: MouseEvent): Promise<void> {
    if (this.isBotThinking) return;

    const target = e.target as HTMLElement;
    const cell = target.closest('.cell');
    if (!cell) return;

    const index = parseInt(cell.getAttribute('data-index')!);
    
    if (this.game.getStatus() !== 'playing') return;
    
    const currentPlayer = this.game.getCurrentPlayer();
    
    // In PvE mode, if it's not player's turn (X is player), block
    if (this.mode === 'PvE' && currentPlayer === 'O') return;
    
    if (this.game.makeMove(index)) {
      this.renderBoard();
      this.updateStatus();
      this.updateHistory();
      
      // Check game end
      if (this.game.getStatus() === 'win') {
        this.handleGameEnd();
        return;
      } else if (this.game.getStatus() === 'draw') {
        this.handleGameEnd();
        return;
      }
      
      // Bot move in PvE mode
      if (this.mode === 'PvE' && this.game.getStatus() === 'playing') {
        await this.botMove();
      }
    }
  }

  private async botMove(): Promise<void> {
    if (!this.bot) {
      this.bot = new Bot(this.difficulty);
    }
    
    this.isBotThinking = true;
    
    // Small delay for better UX
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const botMoveIndex = this.bot.getMove(this.game);
    if (botMoveIndex !== null) {
      this.game.makeMove(botMoveIndex);
      this.renderBoard();
      this.updateStatus();
      this.updateHistory();
      
      if (this.game.getStatus() === 'win' || this.game.getStatus() === 'draw') {
        this.handleGameEnd();
      }
    }
    
    this.isBotThinking = false;
  }

  private handleGameEnd(): void {
    const status = this.game.getStatus();
    const winner = this.game.getWinner();
    
    if (status === 'win') {
      if (winner === 'X') {
        this.scoreBoard.incrementX();
      } else if (winner === 'O') {
        this.scoreBoard.incrementO();
      }
    } else if (status === 'draw') {
      this.scoreBoard.incrementDraw();
    }
    
    this.updateStatus();
  }

  private startNewGame(): void {
    this.game.reset('X');
    this.bot = null;
    this.isBotThinking = false;
    this.renderBoard();
    this.updateStatus();
    this.updateHistory();
    
    // If PvE mode and first player is bot? Actually X always starts, X is player in PvE
    // So no immediate bot move needed
  }

  private resetScore(): void {
    this.scoreBoard.reset();
  }

  private renderBoard(): void {
    const board = this.game.getBoard();
    const winningLine = this.game.getWinningLine();
    
    this.boardEl.innerHTML = '';
    
    board.forEach((value, index) => {
      const cell = document.createElement('div');
      cell.className = 'cell';
      if (value) {
        cell.classList.add(value === 'X' ? 'x' : 'o');
      }
      if (winningLine && winningLine.includes(index)) {
        cell.classList.add('winning');
      }
      cell.setAttribute('data-index', index.toString());
      cell.textContent = value || '';
      this.boardEl.appendChild(cell);
    });
  }

  private updateStatus(): void {
    const status = this.game.getStatus();
    const currentPlayer = this.game.getCurrentPlayer();
    const winner = this.game.getWinner();
    
    let statusText = '';
    if (status === 'playing') {
      statusText = `Ход: ${currentPlayer}`;
    } else if (status === 'win') {
      statusText = `Победил: ${winner}!`;
    } else if (status === 'draw') {
      statusText = 'Ничья!';
    }
    
    this.statusEl.textContent = statusText;
  }

  private updateHistory(): void {
    const moves = this.game.getMoves();
    this.historyList.innerHTML = '';
    
    moves.slice(-10).reverse().forEach((move: Move) => {
      const row = Math.floor(move.cellIndex / 3) + 1;
      const col = (move.cellIndex % 3) + 1;
      const item = document.createElement('li');
      item.textContent = `${move.player} → (${row},${col})`;
      this.historyList.appendChild(item);
    });
    
    if (moves.length === 0) {
      const emptyItem = document.createElement('li');
      emptyItem.textContent = 'Нет ходов';
      emptyItem.style.color = '#999';
      this.historyList.appendChild(emptyItem);
    }
  }
}
