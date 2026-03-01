import { describe, it, expect, beforeEach } from 'vitest';
import { Chess } from 'chess.js';
import {
  createGame,
  makeMove,
  undoMove,
  getLegalMoves,
  getLegalMovesForSquare,
  getGameStatus,
  getBoardFEN,
  isGameOver,
  getMoveCount,
  getPieceAt
} from './game.js';
import { GameState } from './types.js';

describe('game.ts', () => {
  let game: GameState;

  beforeEach(() => {
    game = createGame();
  });

  describe('createGame', () => {
    it('should create a new game with valid initial state', () => {
      expect(game).toBeDefined();
      expect(game.chess).toBeInstanceOf(Chess);
      expect(game.status).toBe('playing');
      expect(game.turn).toBe('w');
    });

    it('should have correct starting FEN', () => {
      const fen = getBoardFEN(game);
      expect(fen).toContain('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');
    });
  });

  describe('makeMove', () => {
    it('should accept valid UCI moves', () => {
      const result = makeMove(game, 'e2e4');
      expect(result.success).toBe(true);
      expect(game.turn).toBe('b');
    });

    it('should accept valid algebraic moves', () => {
      const result = makeMove(game, 'e4');
      expect(result.success).toBe(true);
    });

    it('should reject invalid moves', () => {
      const result = makeMove(game, 'e2e5');
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject illegal moves', () => {
      const result = makeMove(game, 'a1a2');
      expect(result.success).toBe(false);
      expect(result.error).toMatch(/Illegal move|Invalid move format/);
    });

    it('should reject malformed input', () => {
      const result = makeMove(game, 'invalid');
      expect(result.success).toBe(false);
    });

    it('should update lastMove after successful move', () => {
      makeMove(game, 'e4');
      expect(game.lastMove).toBe('e4');
    });

    it('should handle castling moves', () => {
      const game = createGame();
      game.chess.load('r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4');
      
      const result = makeMove(game, 'e1g1');
      expect(result.success).toBe(true);
    });
  });

  describe('undoMove', () => {
    it('should revert the last move', () => {
      makeMove(game, 'e4');
      const turnBeforeUndo = game.turn;
      
      const undoResult = undoMove(game);
      expect(undoResult).toBe(true);
      expect(game.turn).toBe('w');
    });

    it('should return false when no moves to undo', () => {
      const undoResult = undoMove(game);
      expect(undoResult).toBe(false);
    });
  });

  describe('getLegalMoves', () => {
    it('should return all legal moves at start', () => {
      const moves = getLegalMoves(game);
      expect(moves.length).toBe(20);
    });

    it('should return valid move strings', () => {
      const moves = getLegalMoves(game);
      moves.forEach(move => {
        expect(typeof move).toBe('string');
        expect(move.length).toBeGreaterThan(0);
      });
    });
  });

  describe('getLegalMovesForSquare', () => {
    it('should return legal moves from e2', () => {
      const moves = getLegalMovesForSquare(game, 'e2');
      expect(moves.length).toBe(2);
      expect(moves).toContain('e3');
      expect(moves).toContain('e4');
    });

    it('should return empty array for empty squares', () => {
      const moves = getLegalMovesForSquare(game, 'e4');
      expect(moves.length).toBe(0);
    });
  });

  describe('getGameStatus', () => {
    it('should return playing at start', () => {
      expect(getGameStatus(game.chess)).toBe('playing');
    });

    it('should detect checkmate', () => {
      game.chess.load('r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 1');
      expect(getGameStatus(game.chess)).toBe('checkmate');
    });

    it('should detect draw by insufficient material', () => {
      game.chess.load('k7/8/1K6/8/8/8/8/8 w - - 0 1');
      expect(getGameStatus(game.chess)).toBe('draw');
    });
  });

  describe('getPieceAt', () => {
    it('should return white pieces at starting position', () => {
      expect(getPieceAt(game, 'e1')).toBe('wk');
      expect(getPieceAt(game, 'd1')).toBe('wq');
      expect(getPieceAt(game, 'e2')).toBe('wp');
    });

    it('should return black pieces at starting position', () => {
      expect(getPieceAt(game, 'e8')).toBe('bk');
      expect(getPieceAt(game, 'd8')).toBe('bq');
      expect(getPieceAt(game, 'e7')).toBe('bp');
    });

    it('should return null for empty squares', () => {
      expect(getPieceAt(game, 'e4')).toBeNull();
      expect(getPieceAt(game, 'd4')).toBeNull();
    });
  });

  describe('isGameOver', () => {
    it('should return false at start', () => {
      expect(isGameOver(game)).toBe(false);
    });

    it('should return true on checkmate', () => {
      game.chess.load('r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 1');
      expect(isGameOver(game)).toBe(true);
    });
  });

  describe('getMoveCount', () => {
    it('should return 1 after white move', () => {
      makeMove(game, 'e4');
      expect(getMoveCount(game)).toBe(1);
    });

    it('should return 1 at start (full move number)', () => {
      expect(getMoveCount(game)).toBe(1);
    });
  });
});
