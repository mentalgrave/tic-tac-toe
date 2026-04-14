import { GameEngine } from './GameEngine.js';
import { Difficulty, CellValue } from './types.js';

export class Bot {
  constructor(private difficulty: Difficulty) {}

  setDifficulty(difficulty: Difficulty): void {
    this.difficulty = difficulty;
  }

  getMove(game: GameEngine): number | null {
    const availableMoves = game.getAvailableMoves();
    if (availableMoves.length === 0) return null;

    switch (this.difficulty) {
      case 'Easy':
        return this.getRandomMove(availableMoves);
      case 'Medium':
        return this.getMediumMove(game, availableMoves);
      case 'Hard':
        return this.getHardMove(game, availableMoves);
      default:
        return this.getRandomMove(availableMoves);
    }
  }

  private getRandomMove(availableMoves: number[]): number {
    const randomIndex = Math.floor(Math.random() * availableMoves.length);
    return availableMoves[randomIndex];
  }

  private getMediumMove(game: GameEngine, availableMoves: number[]): number {
    const botSymbol = game.getCurrentPlayer();
    const playerSymbol = botSymbol === 'X' ? 'O' : 'X';

    for (const move of availableMoves) {
      const testGame = game.clone();
      testGame.makeMove(move);
      if (testGame.getStatus() === 'win') {
        return move;
      }
    }

    for (const move of availableMoves) {
      const testGame = game.clone();
      testGame.makeMove(move);
      if (testGame.getStatus() === 'win') {
        return move;
      }
    }

    return this.getRandomMove(availableMoves);
  }

  private getHardMove(game: GameEngine, availableMoves: number[]): number {
    const botSymbol = game.getCurrentPlayer();
    let bestScore = -Infinity;
    let bestMove = availableMoves[0];

    for (const move of availableMoves) {
      const testGame = game.clone();
      testGame.makeMove(move);
      const score = this.minimax(testGame, 0, false, botSymbol);
      
      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }

    return bestMove;
  }

  private minimax(game: GameEngine, depth: number, isMaximizing: boolean, botSymbol: CellValue): number {
    const status = game.getStatus();
    const winner = game.getWinner();

    if (status === 'win') {
      return winner === botSymbol ? 10 - depth : depth - 10;
    }
    if (status === 'draw') {
      return 0;
    }

    const availableMoves = game.getAvailableMoves();

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (const move of availableMoves) {
        const testGame = game.clone();
        testGame.makeMove(move);
        const evalScore = this.minimax(testGame, depth + 1, false, botSymbol);
        maxEval = Math.max(maxEval, evalScore);
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (const move of availableMoves) {
        const testGame = game.clone();
        testGame.makeMove(move);
        const evalScore = this.minimax(testGame, depth + 1, true, botSymbol);
        minEval = Math.min(minEval, evalScore);
      }
      return minEval;
    }
  }
}