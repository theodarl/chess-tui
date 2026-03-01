import { Chess, Move, Square } from 'chess.js';
import { GameState, GameStatus, PieceColor } from './types.js';

export function createGame(): GameState {
  const chess = new Chess();
  return {
    chess,
    status: 'playing',
    turn: 'w'
  };
}

export function makeMove(game: GameState, move: string): { success: boolean; error?: string } {
  const chess = game.chess;
  
  let result: Move | null;
  
  try {
    result = chess.move(move);
  } catch (e) {
    return { success: false, error: 'Invalid move format' };
  }
  
  if (!result) {
    const legalMoves = chess.moves();
    const isLegalAlgebraic = legalMoves.includes(move);
    
    if (!isLegalAlgebraic) {
      return { success: false, error: 'Illegal move' };
    }
    return { success: false, error: 'Move validation failed' };
  }
  
  game.lastMove = move;
  game.turn = chess.turn() as PieceColor;
  game.status = getGameStatus(chess);
  
  return { success: true };
}

export function getLegalMoves(game: GameState): string[] {
  return game.chess.moves();
}

export function getLegalMovesForSquare(game: GameState, square: string): string[] {
  return game.chess.moves({ square: square as Square, verbose: true })
    .map(m => m.to);
}

export function getGameStatus(chess: Chess): GameStatus {
  if (chess.isCheckmate()) return 'checkmate';
  if (chess.isDraw()) return 'draw';
  if (chess.isStalemate()) return 'stalemate';
  if (chess.isCheck()) return 'check';
  return 'playing';
}

export function getBoardFEN(game: GameState): string {
  return game.chess.fen();
}

export function getBoardAscii(game: GameState): string {
  return game.chess.ascii();
}

export function getPieceAt(game: GameState, square: string): string | null {
  const piece = game.chess.get(square as Square);
  if (!piece) return null;
  return piece.color + piece.type;
}

export function undoMove(game: GameState): boolean {
  const result = game.chess.undo();
  if (!result) return false;
  
  game.turn = game.chess.turn() as PieceColor;
  game.status = getGameStatus(game.chess);
  game.lastMove = undefined;
  
  return true;
}

export function isGameOver(game: GameState): boolean {
  return game.chess.isGameOver();
}

export function getMoveCount(game: GameState): number {
  return game.chess.moveNumber();
}
