export interface Highlight {
  id: string;
  url: string;
  title: string;
  text: string;
  contextBefore?: string;
  contextAfter?: string;
  pageFavicon?: string;
  color?: string;
  createdAt: number; // epoch ms
  timestamp: string;
  favicon?: string;
}

export interface SaveHighlightMessage {
  type: 'SAVE_HIGHLIGHT';
  payload: Highlight;
}

export interface StorageData {
  highlights: Highlight[];
  openaiKey?: string;
}

export interface SummaryChunk {
  highlights: Highlight[];
  text: string;
}

export interface SummaryResult {
  summary: string;
  timestamp: number;
  processingTime: number;
  tokensUsed: number;
  model: string;
}

export interface OpenAIResponse {
  choices: {
    message: {
      content: string;
    };
  }[];
  usage?: {
    total_tokens: number;
    prompt_tokens: number;
    completion_tokens: number;
  };
}

export type MessageType = 'SAVE_HIGHLIGHT';

export interface ChromeMessage {
  type: MessageType;
  payload?: any;
}