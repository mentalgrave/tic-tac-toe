export type Player = 'X' | 'O';
export type CellValue = Player | null;
export type GameMode = 'PvP' | 'PvE';
export type BotDifficulty = 'Easy' | 'Medium' | 'Hard';
export type GameStatus = 'playing' | 'win' | 'draw';

export interface Move {
  player: Player;
  cellIndex: number;
  timestamp: Date;
}

export interface GameState {
  board: CellValue[];
  currentPlayer: Player;
  status: GameStatus;
  winner: Player | null;
  winLine: number[] | null;
  scores: {
    X: number;
    O: number;
    draws: number;
  };
  moves: Move[];
}