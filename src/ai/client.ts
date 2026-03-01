import axios, { AxiosError } from 'axios';
import { Settings, AIProvider, AIMessage } from './types.js';
import { settingsManager } from '../settings/settings.js';

export interface TestConnectionResult {
  success: boolean;
  message: string;
}

export async function testConnection(provider: AIProvider): Promise<TestConnectionResult> {
  const settings = settingsManager.getSettings();
  const config = settings.providers[provider];
  
  if (!config.endpoint) {
    return { success: false, message: 'Endpoint not configured' };
  }
  
  if (!config.model) {
    return { success: false, message: 'Model not configured' };
  }

  if (provider === 'anthropic') {
    return testAnthropicConnection(config.endpoint, config.apiKey || '', config.model);
  }

  return testOpenAIConnection(config.endpoint, config.apiKey || '', config.model);
}

async function testOpenAIConnection(endpoint: string, apiKey: string, model: string): Promise<TestConnectionResult> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    
    if (apiKey) {
      headers['Authorization'] = `Bearer ${apiKey}`;
    }

    const response = await axios.post(endpoint, {
      model,
      messages: [{ role: 'user', content: 'Hi' }],
      max_tokens: 5
    }, {
      headers,
      timeout: 10000
    });

    if (response.status === 200) {
      return { success: true, message: 'Connection successful' };
    }

    return { success: false, message: `Unexpected response: ${response.status}` };
  } catch (error) {
    if (error instanceof AxiosError) {
      return { success: false, message: error.response?.data?.error?.message || error.message };
    }
    return { success: false, message: 'Connection failed' };
  }
}

async function testAnthropicConnection(endpoint: string, apiKey: string, model: string): Promise<TestConnectionResult> {
  try {
    if (!apiKey) {
      return { success: false, message: 'API key required for Anthropic' };
    }

    const response = await axios.post(endpoint, {
      model,
      max_tokens: 5,
      messages: [{ role: 'user', content: 'Hi' }]
    }, {
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      timeout: 10000
    });

    if (response.status === 200) {
      return { success: true, message: 'Connection successful' };
    }

    return { success: false, message: `Unexpected response: ${response.status}` };
  } catch (error) {
    if (error instanceof AxiosError) {
      return { success: false, message: error.response?.data?.error?.message || error.message };
    }
    return { success: false, message: 'Connection failed' };
  }
}

export async function generateMove(
  fen: string,
  legalMoves: string[],
  difficulty: string
): Promise<string> {
  const settings = settingsManager.getSettings();
  const config = settings.providers[settings.aiProvider];
  
  const prompt = buildPrompt(fen, legalMoves, difficulty, settings.aiProvider);
  
  if (settings.aiProvider === 'anthropic') {
    return generateAnthropicMove(config.endpoint, config.apiKey || '', config.model, prompt);
  }
  
  return generateOpenAIMove(config.endpoint, config.apiKey || '', config.model, prompt);
}

function buildPrompt(fen: string, legalMoves: string[], difficulty: string, provider: AIProvider): AIMessage[] {
  const difficultyHint = {
    easy: 'Make a reasonable move. Speed is fine.',
    medium: 'Analyze the position carefully and choose a good move.',
    hard: 'Think deeply about the position, evaluate threats, and find the best possible move. Consider tactics and strategy.'
  }[difficulty] || '';

  const boardDescription = fenToDescription(fen);
  
  const systemMessage = `You are a chess playing assistant. Your task is to suggest the best chess move given the current position.
  
${difficultyHint}

IMPORTANT: Respond ONLY with the move in UCI format (e.g., "e2e4", "g1f3"). Do not include any other text, explanation, or formatting.`;

  const userMessage = `Current position (FEN): ${fen}

Board: ${boardDescription}

Legal moves: ${legalMoves.join(', ')}

What is the best move?`;

  if (provider === 'anthropic') {
    return [
      { role: 'user', content: systemMessage + '\n\n' + userMessage }
    ];
  }

  return [
    { role: 'system', content: systemMessage },
    { role: 'user', content: userMessage }
  ];
}

export { buildPrompt, fenToDescription };

function fenToDescription(fen: string): string {
  const [board] = fen.split(' ');
  const rows = board.split('/');
  const rankNames = ['8', '7', '6', '5', '4', '3', '2', '1'];
  
  const pieceMap: Record<string, string> = {
    'P': 'White Pawn', 'N': 'White Knight', 'B': 'White Bishop',
    'R': 'White Rook', 'Q': 'White Queen', 'K': 'White King',
    'p': 'Black Pawn', 'n': 'Black Knight', 'b': 'Black Bishop',
    'r': 'Black Rook', 'q': 'Black Queen', 'k': 'Black King'
  };
  
  const pieces: string[] = [];
  
  for (let i = 0; i < 8; i++) {
    const row = rows[i];
    let file = 0;
    let col = 0;
    
    while (col < row.length) {
      const char = row[col];
      if (/\d/.test(char)) {
        file += parseInt(char);
      } else {
        const square = `${String.fromCharCode(97 + file)}${rankNames[i]}`;
        pieces.push(`${pieceMap[char]} at ${square}`);
        file++;
      }
      col++;
    }
  }
  
  return pieces.join('. ') || 'Starting position';
}

async function generateOpenAIMove(endpoint: string, apiKey: string, model: string, messages: AIMessage[]): Promise<string> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    
    if (apiKey) {
      headers['Authorization'] = `Bearer ${apiKey}`;
    }

    const response = await axios.post(endpoint, {
      model,
      messages,
      max_tokens: 20,
      temperature: 0.7
    }, {
      headers,
      timeout: 120000
    });

    const content = response.data.choices[0]?.message?.content || '';
    return parseMoveFromResponse(content);
  } catch (error) {
    if (error instanceof AxiosError) {
      throw new Error(`API Error: ${error.response?.data?.error?.message || error.message}`);
    }
    throw error;
  }
}

async function generateAnthropicMove(endpoint: string, apiKey: string, model: string, messages: AIMessage[]): Promise<string> {
  try {
    const response = await axios.post(endpoint, {
      model,
      max_tokens: 20,
      messages: messages.map(m => ({ role: m.role, content: m.content }))
    }, {
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      timeout: 120000
    });

    const content = response.data.content[0]?.text || '';
    return parseMoveFromResponse(content);
  } catch (error) {
    if (error instanceof AxiosError) {
      throw new Error(`API Error: ${error.response?.data?.error?.message || error.message}`);
    }
    throw error;
  }
}

function parseMoveFromResponse(content: string): string {
  const cleaned = content.trim();
  
  const uciMatch = cleaned.match(/([a-h][1-8][a-h][1-8][qrbn]?)/i);
  if (uciMatch) {
    return uciMatch[1].toLowerCase();
  }
  
  const algebraicMatch = cleaned.match(/(K|Q|R|B|N)?([a-h])?([1-8])?x?([a-h][1-8])([=QRNB])?([+#])?/i);
  if (algebraicMatch) {
    return algebraicMatch[0].toLowerCase();
  }
  
  const words = cleaned.split(/\s+/);
  for (const word of words) {
    if (/^[a-h][1-8][a-h][1-8][qrbn]?$/i.test(word)) {
      return word.toLowerCase();
    }
  }
  
  throw new Error('Could not parse move from response');
}

export { parseMoveFromResponse };
