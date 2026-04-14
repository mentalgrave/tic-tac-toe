import { Game } from './game.js';
import { GameMode, BotDifficulty, GameState } from './types.js';

class TicTacToeApp {
  private game: Game;
  private cells: HTMLElement[];
  private statusDiv: HTMLElement;
  private scoreDiv: HTMLElement;
  private historyList: HTMLElement;
  private modeSelect: HTMLSelectElement;
  private difficultySelect: HTMLSelectElement;
  private currentState: GameState;

  constructor() {
    this.game = new Game();
    this.cells = [];
    this.currentState = this.game.getState();

    this.statusDiv = document.getElementById('status') as HTMLElement;
    this.scoreDiv = document.getElementById('score') as HTMLElement;
    this.historyList = document.getElementById('history') as HTMLElement;
    this.modeSelect = document.getElementById('mode') as HTMLSelectElement;
    this.difficultySelect = document.getElementById('difficulty') as HTMLSelectElement;

    this.init();
  }

  private init(): void {
    this.createBoard();
    this.attachEventListeners();
    this.updateUI();
  }

  private createBoard(): void {
    const boardElement = document.getElementById('board');
    if (!boardElement) return;

    boardElement.innerHTML = '';
    this.cells = [];

    for (let i = 0; i < 9; i++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.index = i.toString();
      cell.addEventListener('click', () => this.onCellClick(i));
      boardElement.appendChild(cell);
      this.cells.push(cell);
    }
  }

  private attachEventListeners(): void {
    const newGameBtn = document.getElementById('newGame');
    const resetScoreBtn = document.getElementById('resetScore');
    const undoBtn = document.getElementById('undo');

    newGameBtn?.addEventListener('click', () => this.newGame());
    resetScoreBtn?.addEventListener('click', () => this.resetScore());
    undoBtn?.addEventListener('click', () => this.undo());

    this.modeSelect.addEventListener('change', () => this.onModeChange());
    this.difficultySelect.addEventListener('change', () => this.onDifficultyChange());
  }

  private onCellClick(index: number): void {
    const success = this.game.makeMove(index);
    if (success) {
      this.currentState = this.game.getState();
      this.updateUI();

      setTimeout(() => {
        const botMove = this.game.makeBotMove();
        if (botMove !== null) {
          this.currentState = this.game.getState();
          this.updateUI();
        }
      }, 100);
    }
  }

  private newGame(): void {
    this.game.resetGame();
    this.currentState = this.game.getState();
    this.updateUI();
  }

  private resetScore(): void {
    this.game.resetScores();
    this.currentState = this.game.getState();
    this.updateUI();
  }

  private undo(): void {
    const success = this.game.undo();
    if (success) {
      this.currentState = this.game.getState();
      this.updateUI();
    }
  }

  private onModeChange(): void {
    const mode = this.modeSelect.value as GameMode;
    const difficulty = this.difficultySelect.value as BotDifficulty;
    this.game.setMode(mode, difficulty);
    this.currentState = this.game.getState();
    this.updateUI();

    this.difficultySelect.disabled = mode !== 'PvE';
  }

  private onDifficultyChange(): void {
    const difficulty = this.difficultySelect.value as BotDifficulty;
    this.game.setBotDifficulty(difficulty);
  }

  private updateUI(): void {
    this.updateBoard();
    this.updateStatus();
    this.updateScore();
    this.updateHistory();
  }

  private updateBoard(): void {
    for (let i = 0; i < 9; i++) {
      const value = this.currentState.board[i];
      this.cells[i].textContent = value || '';
      this.cells[i].classList.remove('winning');

      if (this.currentState.winLine && this.currentState.winLine.includes(i)) {
        this.cells[i].classList.add('winning');
      }
    }
  }

  private updateStatus(): void {
    if (this.currentState.status === 'win') {
      this.statusDiv.textContent = `Игрок ${this.currentState.winner} победил!`;
    } else if (this.currentState.status === 'draw') {
      this.statusDiv.textContent = 'Ничья!';
    } else {
      this.statusDiv.textContent = `Ход игрока ${this.currentState.currentPlayer}`;
    }
  }

  private updateScore(): void {
    this.scoreDiv.textContent = `X: ${this.currentState.scores.X} | O: ${this.currentState.scores.O} | Ничьи: ${this.currentState.scores.draws}`;
  }

  private updateHistory(): void {
    this.historyList.innerHTML = '';
    const movesToShow = this.currentState.moves.slice(-10).reverse();

    movesToShow.forEach(move => {
      const li = document.createElement('li');
      const row = Math.floor(move.cellIndex / 3) + 1;
      const col = (move.cellIndex % 3) + 1;
      li.textContent = `${move.player}: ${row},${col}`;
      this.historyList.appendChild(li);
    });

    if (movesToShow.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'Нет ходов';
      this.historyList.appendChild(li);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new TicTacToeApp();
});