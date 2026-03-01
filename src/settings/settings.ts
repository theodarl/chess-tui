import Conf from 'conf';
import { Settings } from '../ai/types.js';
import { DEFAULT_SETTINGS } from './defaults.js';

const schema = {
  inputMethod: {
    type: 'string' as const,
    enum: ['keyboard', 'arrow'],
    default: 'keyboard'
  },
  aiProvider: {
    type: 'string' as const,
    enum: ['lmstudio', 'openai', 'anthropic', 'ollama', 'custom'],
    default: 'lmstudio'
  },
  difficulty: {
    type: 'string' as const,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  providers: {
    type: 'object' as const,
    properties: {
      lmstudio: {
        type: 'object' as const,
        properties: {
          endpoint: { type: 'string' as const },
          model: { type: 'string' as const }
        },
        required: ['endpoint', 'model']
      },
      openai: {
        type: 'object' as const,
        properties: {
          endpoint: { type: 'string' as const },
          apiKey: { type: 'string' as const },
          model: { type: 'string' as const }
        },
        required: ['endpoint', 'apiKey', 'model']
      },
      anthropic: {
        type: 'object' as const,
        properties: {
          endpoint: { type: 'string' as const },
          apiKey: { type: 'string' as const },
          model: { type: 'string' as const }
        },
        required: ['endpoint', 'apiKey', 'model']
      },
      ollama: {
        type: 'object' as const,
        properties: {
          endpoint: { type: 'string' as const },
          model: { type: 'string' as const }
        },
        required: ['endpoint', 'model']
      },
      custom: {
        type: 'object' as const,
        properties: {
          endpoint: { type: 'string' as const },
          apiKey: { type: 'string' as const },
          model: { type: 'string' as const }
        },
        required: ['endpoint', 'model']
      }
    },
    required: ['lmstudio', 'openai', 'anthropic', 'ollama', 'custom']
  }
};

class SettingsManager {
  private store: Conf<Settings>;

  constructor() {
    this.store = new Conf<Settings>({
      projectName: 'chess-tui',
      schema: schema as any,
      defaults: DEFAULT_SETTINGS
    });
  }

  getSettings(): Settings {
    return {
      inputMethod: this.store.get('inputMethod'),
      aiProvider: this.store.get('aiProvider'),
      difficulty: this.store.get('difficulty'),
      providers: this.store.get('providers')
    };
  }

  setSetting<K extends keyof Settings>(key: K, value: Settings[K]): void {
    this.store.set(key, value);
  }

  getProviderConfig() {
    const settings = this.getSettings();
    return settings.providers[settings.aiProvider];
  }

  resetToDefaults(): void {
    this.store.clear();
  }
}

export const settingsManager = new SettingsManager();
export const loadSettings = () => settingsManager.getSettings();
export const saveSettings = settingsManager.setSetting.bind(settingsManager);
