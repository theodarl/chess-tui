export type InputMethod = 'keyboard' | 'arrow';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type AIProvider = 'lmstudio' | 'openai' | 'anthropic' | 'ollama' | 'custom';

export interface ProviderConfig {
  endpoint: string;
  apiKey?: string;
  model: string;
}

export interface Providers {
  lmstudio: ProviderConfig;
  openai: ProviderConfig;
  anthropic: ProviderConfig;
  ollama: ProviderConfig;
  custom: ProviderConfig;
}

export interface Settings {
  inputMethod: InputMethod;
  aiProvider: AIProvider;
  difficulty: Difficulty;
  providers: Providers;
}

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIResponse {
  content: string;
  finishReason: string;
}
