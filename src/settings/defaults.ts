import { Settings, ProviderConfig, Providers } from '../ai/types.js';

export const DEFAULT_PROVIDERS: Providers = {
  lmstudio: {
    endpoint: 'http://localhost:1234/v1/chat/completions',
    model: ''
  },
  openai: {
    endpoint: 'https://api.openai.com/v1/chat/completions',
    apiKey: '',
    model: ''
  },
  anthropic: {
    endpoint: 'https://api.anthropic.com/v1/messages',
    apiKey: '',
    model: ''
  },
  ollama: {
    endpoint: 'http://localhost:11434/v1/chat/completions',
    model: ''
  },
  custom: {
    endpoint: '',
    apiKey: '',
    model: ''
  }
};

export const DEFAULT_SETTINGS: Settings = {
  inputMethod: 'keyboard',
  aiProvider: 'lmstudio',
  difficulty: 'medium',
  providers: DEFAULT_PROVIDERS
};
