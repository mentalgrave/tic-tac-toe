import { Score } from '../game/types.js';

export class ScoreBoard {
  private xScoreEl: HTMLElement;
  private oScoreEl: HTMLElement;
  private drawsEl: HTMLElement;
  private score: Score = { X: 0, O: 0, draws: 0 };

  constructor() {
    this.xScoreEl = document.getElementById('score-x')!;
    this.oScoreEl = document.getElementById('score-o')!;
    this.drawsEl = document.getElementById('score-draws')!;
    this.loadFromLocalStorage();
    this.updateUI();
  }

  private loadFromLocalStorage(): void {
    const saved = localStorage.getItem('ticTacToeScore');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this.score = { ...this.score, ...parsed };
      } catch (e) {
        console.error('Failed to load score from localStorage');
      }
    }
  }

  private saveToLocalStorage(): void {
    localStorage.setItem('ticTacToeScore', JSON.stringify(this.score));
  }

  private updateUI(): void {
    this.xScoreEl.textContent = this.score.X.toString();
    this.oScoreEl.textContent = this.score.O.toString();
    this.drawsEl.textContent = this.score.draws.toString();
  }

  incrementX(): void {
    this.score.X++;
    this.saveToLocalStorage();
    this.updateUI();
  }

  incrementO(): void {
    this.score.O++;
    this.saveToLocalStorage();
    this.updateUI();
  }

  incrementDraw(): void {
    this.score.draws++;
    this.saveToLocalStorage();
    this.updateUI();
  }

  reset(): void {
    this.score = { X: 0, O: 0, draws: 0 };
    this.saveToLocalStorage();
    this.updateUI();
  }

  getScore(): Score {
    return { ...this.score };
  }
}
