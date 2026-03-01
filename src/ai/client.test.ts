import { describe, it, expect } from 'vitest';
import { buildPrompt, fenToDescription, parseMoveFromResponse } from './client.js';

describe('AI client', () => {
  describe('parseMoveFromResponse', () => {
    it('should extract basic UCI move', () => {
      expect(parseMoveFromResponse('e2e4')).toBe('e2e4');
    });

    it('should extract UCI move from text with explanation', () => {
      expect(parseMoveFromResponse('I think e2e4 is best')).toBe('e2e4');
    });

    it('should extract UCI move with promotion', () => {
      expect(parseMoveFromResponse('e7e8q')).toBe('e7e8q');
    });

    it('should handle uppercase UCI moves', () => {
      expect(parseMoveFromResponse('E2E4')).toBe('e2e4');
    });

    it('should extract move from word list', () => {
      expect(parseMoveFromResponse('Some text g1f3 more text')).toBe('g1f3');
    });

    it('should handle algebraic notation', () => {
      const result = parseMoveFromResponse('e4');
      expect(typeof result).toBe('string');
    });

    it('should throw on invalid response', () => {
      expect(() => parseMoveFromResponse('invalid')).toThrow();
    });
  });

  describe('fenToDescription', () => {
    it('should convert starting position', () => {
      const fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
      const desc = fenToDescription(fen);
      expect(desc).toContain('White King at e1');
      expect(desc).toContain('Black King at e8');
    });

    it('should handle empty board', () => {
      const fen = '8/8/8/8/8/8/8/8 w - - 0 1';
      const desc = fenToDescription(fen);
      expect(desc).toBe('Starting position');
    });

    it('should handle custom FEN positions', () => {
      const fen = 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4';
      const desc = fenToDescription(fen);
      expect(desc).toContain('White King');
      expect(desc).toContain('Black King');
    });
  });

  describe('buildPrompt', () => {
    const validFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

    it('should include easy difficulty hint', () => {
      const messages = buildPrompt(validFen, ['e4'], 'easy', 'openai');
      const content = messages[0].content;
      expect(content).toContain('reasonable move');
    });

    it('should include medium difficulty hint', () => {
      const messages = buildPrompt(validFen, ['e4'], 'medium', 'openai');
      const content = messages[0].content;
      expect(content).toContain('Analyze');
    });

    it('should include hard difficulty hint', () => {
      const messages = buildPrompt(validFen, ['e4'], 'hard', 'openai');
      const content = messages[0].content;
      expect(content).toContain('Think deeply');
    });

    it('should format messages for OpenAI', () => {
      const messages = buildPrompt(validFen, ['e4'], 'medium', 'openai');
      expect(messages.length).toBe(2);
      expect(messages[0].role).toBe('system');
      expect(messages[1].role).toBe('user');
    });

    it('should format messages for Anthropic', () => {
      const messages = buildPrompt(validFen, ['e4'], 'medium', 'anthropic');
      expect(messages.length).toBe(1);
      expect(messages[0].role).toBe('user');
    });

    it('should include legal moves in prompt', () => {
      const moves = ['e4', 'd4', 'Nf3'];
      const messages = buildPrompt(validFen, moves, 'medium', 'openai');
      const content = messages[1].content;
      expect(content).toContain('e4, d4, Nf3');
    });

    it('should require UCI format in prompt', () => {
      const messages = buildPrompt(validFen, [], 'easy', 'openai');
      const content = messages[0].content;
      expect(content).toContain('UCI format');
    });
  });
});
