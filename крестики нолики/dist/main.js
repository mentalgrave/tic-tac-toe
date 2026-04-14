import { Game } from './game.js';
class TicTacToeApp {
    constructor() {
        this.game = new Game();
        this.cells = [];
        this.currentState = this.game.getState();
        this.statusDiv = document.getElementById('status');
        this.scoreDiv = document.getElementById('score');
        this.historyList = document.getElementById('history');
        this.modeSelect = document.getElementById('mode');
        this.difficultySelect = document.getElementById('difficulty');
        this.init();
    }
    init() {
        this.createBoard();
        this.attachEventListeners();
        this.updateUI();
    }
    createBoard() {
        const boardElement = document.getElementById('board');
        if (!boardElement)
            return;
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
    attachEventListeners() {
        const newGameBtn = document.getElementById('newGame');
        const resetScoreBtn = document.getElementById('resetScore');
        const undoBtn = document.getElementById('undo');
        newGameBtn?.addEventListener('click', () => this.newGame());
        resetScoreBtn?.addEventListener('click', () => this.resetScore());
        undoBtn?.addEventListener('click', () => this.undo());
        this.modeSelect.addEventListener('change', () => this.onModeChange());
        this.difficultySelect.addEventListener('change', () => this.onDifficultyChange());
    }
    onCellClick(index) {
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
    newGame() {
        this.game.resetGame();
        this.currentState = this.game.getState();
        this.updateUI();
    }
    resetScore() {
        this.game.resetScores();
        this.currentState = this.game.getState();
        this.updateUI();
    }
    undo() {
        const success = this.game.undo();
        if (success) {
            this.currentState = this.game.getState();
            this.updateUI();
        }
    }
    onModeChange() {
        const mode = this.modeSelect.value;
        const difficulty = this.difficultySelect.value;
        this.game.setMode(mode, difficulty);
        this.currentState = this.game.getState();
        this.updateUI();
        this.difficultySelect.disabled = mode !== 'PvE';
    }
    onDifficultyChange() {
        const difficulty = this.difficultySelect.value;
        this.game.setBotDifficulty(difficulty);
    }
    updateUI() {
        this.updateBoard();
        this.updateStatus();
        this.updateScore();
        this.updateHistory();
    }
    updateBoard() {
        for (let i = 0; i < 9; i++) {
            const value = this.currentState.board[i];
            this.cells[i].textContent = value || '';
            this.cells[i].classList.remove('winning');
            if (this.currentState.winLine && this.currentState.winLine.includes(i)) {
                this.cells[i].classList.add('winning');
            }
        }
    }
    updateStatus() {
        if (this.currentState.status === 'win') {
            this.statusDiv.textContent = `Игрок ${this.currentState.winner} победил!`;
        }
        else if (this.currentState.status === 'draw') {
            this.statusDiv.textContent = 'Ничья!';
        }
        else {
            this.statusDiv.textContent = `Ход игрока ${this.currentState.currentPlayer}`;
        }
    }
    updateScore() {
        this.scoreDiv.textContent = `X: ${this.currentState.scores.X} | O: ${this.currentState.scores.O} | Ничьи: ${this.currentState.scores.draws}`;
    }
    updateHistory() {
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
