import { describe, it, expect, vi } from 'vitest';
import { Chess } from 'chess.js';
import { getSquareFromCursor, renderBoard } from './board.js';

describe('board.ts', () => {
  describe('getSquareFromCursor', () => {
    it('should convert cursor position to algebraic notation', () => {
      expect(getSquareFromCursor({ file: 0, rank: 0 })).toBe('a8');
      expect(getSquareFromCursor({ file: 7, rank: 0 })).toBe('h8');
      expect(getSquareFromCursor({ file: 0, rank: 7 })).toBe('a1');
      expect(getSquareFromCursor({ file: 7, rank: 7 })).toBe('h1');
    });

    it('should handle middle board positions', () => {
      expect(getSquareFromCursor({ file: 4, rank: 4 })).toBe('e4');
      expect(getSquareFromCursor({ file: 3, rank: 3 })).toBe('d5');
      expect(getSquareFromCursor({ file: 2, rank: 5 })).toBe('c3');
    });

    it('should handle all files', () => {
      const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
      for (let i = 0; i < 8; i++) {
        expect(getSquareFromCursor({ file: i, rank: 0 })).toBe(`${files[i]}8`);
      }
    });

    it('should handle all ranks', () => {
      const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
      for (let i = 0; i < 8; i++) {
        expect(getSquareFromCursor({ file: 0, rank: i })).toBe(`a${ranks[i]}`);
      }
    });
  });

  describe('renderBoard', () => {
    it('should render starting position without errors', () => {
      const chess = new Chess();
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      
      renderBoard(chess);
      
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should display correct turn for white', () => {
      const chess = new Chess();
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      
      renderBoard(chess);
      
      const turnOutput = consoleSpy.mock.calls.find(call => 
        call[0]?.includes?.('Turn:')
      );
      expect(turnOutput).toBeDefined();
      expect(turnOutput![0]).toContain('White');
      
      consoleSpy.mockRestore();
    });

    it('should display correct turn for black', () => {
      const chess = new Chess();
      chess.move('e4');
      
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      
      renderBoard(chess);
      
      const turnOutput = consoleSpy.mock.calls.find(call => 
        call[0]?.includes?.('Turn:')
      );
      expect(turnOutput).toBeDefined();
      expect(turnOutput![0]).toContain('Black');
      
      consoleSpy.mockRestore();
    });

    it('should show check indicator when in check', () => {
      const chess = new Chess();
      chess.load('r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 1');
      
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      
      renderBoard(chess);
      
      const checkOutput = consoleSpy.mock.calls.find(call => 
        call[0]?.includes?.('CHECK')
      );
      expect(checkOutput).toBeDefined();
      
      consoleSpy.mockRestore();
    });

    it('should handle board with cursor option', () => {
      const chess = new Chess();
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      
      renderBoard(chess, { cursor: { file: 4, rank: 4 } });
      
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });
});
