export type CellValue = 'X' | 'O' | null;
export type GameMode = 'PvP' | 'PvE';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type GameStatus = 'playing' | 'win' | 'draw';

export interface Move {
  player: CellValue;
  cellIndex: number;
  timestamp: number;
}

export interface Score {
  X: number;
  O: number;
  draws: number;
}

export interface WinningLine {
  indices: number[];
  lineClass: string;
}