import { AIProvider } from './types.js';

export interface ProviderInfo {
  name: string;
  requiresApiKey: boolean;
  requiresEndpoint: boolean;
  defaultEndpoint: string;
  defaultModel: string;
}

export const PROVIDER_INFO: Record<AIProvider, ProviderInfo> = {
  lmstudio: {
    name: 'LM Studio',
    requiresApiKey: false,
    requiresEndpoint: false,
    defaultEndpoint: 'http://localhost:1234/v1/chat/completions',
    defaultModel: ''
  },
  openai: {
    name: 'OpenAI',
    requiresApiKey: true,
    requiresEndpoint: false,
    defaultEndpoint: 'https://api.openai.com/v1/chat/completions',
    defaultModel: 'gpt-4'
  },
  anthropic: {
    name: 'Anthropic',
    requiresApiKey: true,
    requiresEndpoint: false,
    defaultEndpoint: 'https://api.anthropic.com/v1/messages',
    defaultModel: 'claude-3-5-sonnet-20241022'
  },
  ollama: {
    name: 'Ollama',
    requiresApiKey: false,
    requiresEndpoint: false,
    defaultEndpoint: 'http://localhost:11434/v1/chat/completions',
    defaultModel: 'llama2'
  },
  custom: {
    name: 'Custom',
    requiresApiKey: false,
    requiresEndpoint: true,
    defaultEndpoint: '',
    defaultModel: ''
  }
};

export function getProviderList(): { value: AIProvider; name: string }[] {
  return Object.entries(PROVIDER_INFO).map(([key, info]) => ({
    value: key as AIProvider,
    name: info.name
  }));
}

export function getProviderName(provider: AIProvider): string {
  return PROVIDER_INFO[provider].name;
}

export function requiresApiKey(provider: AIProvider): boolean {
  return PROVIDER_INFO[provider].requiresApiKey;
}

export function requiresEndpoint(provider: AIProvider): boolean {
  return PROVIDER_INFO[provider].requiresEndpoint;
}
