import { Chess } from 'chess.js';

export type PieceColor = 'w' | 'b';
export type GameStatus = 'playing' | 'checkmate' | 'draw' | 'stalemate' | 'check';

export interface GameState {
  chess: Chess;
  status: GameStatus;
  turn: PieceColor;
  lastMove?: string;
}

export interface CursorPosition {
  file: number;
  rank: number;
}

export interface BoardOptions {
  cursor?: CursorPosition;
  selectedSquare?: string;
  possibleMoves?: string[];
}
