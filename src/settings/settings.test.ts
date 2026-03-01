import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DEFAULT_SETTINGS } from './defaults.js';

describe('settings', () => {
  describe('DEFAULT_SETTINGS', () => {
    it('should have valid input method', () => {
      expect(DEFAULT_SETTINGS.inputMethod).toBe('keyboard');
    });

    it('should have valid AI provider', () => {
      expect(DEFAULT_SETTINGS.aiProvider).toBe('lmstudio');
    });

    it('should have valid difficulty', () => {
      expect(DEFAULT_SETTINGS.difficulty).toBe('medium');
    });

    it('should have all providers configured', () => {
      expect(DEFAULT_SETTINGS.providers).toHaveProperty('lmstudio');
      expect(DEFAULT_SETTINGS.providers).toHaveProperty('openai');
      expect(DEFAULT_SETTINGS.providers).toHaveProperty('anthropic');
      expect(DEFAULT_SETTINGS.providers).toHaveProperty('ollama');
      expect(DEFAULT_SETTINGS.providers).toHaveProperty('custom');
    });

    it('should have valid LM Studio config', () => {
      const config = DEFAULT_SETTINGS.providers.lmstudio;
      expect(config.endpoint).toBe('http://localhost:1234/v1/chat/completions');
      expect(config.model).toBe('');
    });

    it('should have valid OpenAI config', () => {
      const config = DEFAULT_SETTINGS.providers.openai;
      expect(config.endpoint).toBe('https://api.openai.com/v1/chat/completions');
      expect(config.apiKey).toBe('');
      expect(config.model).toBe('');
    });

    it('should have valid Anthropic config', () => {
      const config = DEFAULT_SETTINGS.providers.anthropic;
      expect(config.endpoint).toBe('https://api.anthropic.com/v1/messages');
      expect(config.apiKey).toBe('');
      expect(config.model).toBe('');
    });

    it('should have valid Ollama config', () => {
      const config = DEFAULT_SETTINGS.providers.ollama;
      expect(config.endpoint).toBe('http://localhost:11434/v1/chat/completions');
      expect(config.model).toBe('');
    });
  });

  describe('settings schema', () => {
    it('inputMethod should accept keyboard', () => {
      const valid = ['keyboard', 'arrow'].includes(DEFAULT_SETTINGS.inputMethod);
      expect(valid).toBe(true);
    });

    it('aiProvider should accept valid providers', () => {
      const validProviders = ['lmstudio', 'openai', 'anthropic', 'ollama', 'custom'];
      const valid = validProviders.includes(DEFAULT_SETTINGS.aiProvider);
      expect(valid).toBe(true);
    });

    it('difficulty should accept valid values', () => {
      const valid = ['easy', 'medium', 'hard'].includes(DEFAULT_SETTINGS.difficulty);
      expect(valid).toBe(true);
    });
  });
});
