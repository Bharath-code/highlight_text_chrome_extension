import type { Highlight, StorageData } from './types.js';

export class Storage {
  private static readonly HIGHLIGHTS_KEY = 'highlights';
  private static readonly OPENAI_KEY = 'openaiKey';
  private static readonly MAX_HIGHLIGHTS = 5000;

  static async getHighlights(): Promise<Highlight[]> {
    const result = await chrome.storage.local.get({ [this.HIGHLIGHTS_KEY]: [] });
    return result[this.HIGHLIGHTS_KEY] || [];
  }

  static async saveHighlight(highlight: Highlight): Promise<void> {
    const highlights = await this.getHighlights();
    const updated = [highlight, ...highlights].slice(0, this.MAX_HIGHLIGHTS);
    await chrome.storage.local.set({ [this.HIGHLIGHTS_KEY]: updated });
  }

  static async deleteHighlight(id: string): Promise<void> {
    const highlights = await this.getHighlights();
    const filtered = highlights.filter(h => h.id !== id);
    await chrome.storage.local.set({ [this.HIGHLIGHTS_KEY]: filtered });
  }

  static async getApiKey(): Promise<string | null> {
    const result = await chrome.storage.local.get({ apiKey: null });
    return result.apiKey;
  }

  static async setApiKey(apiKey: string): Promise<void> {
    await chrome.storage.local.set({ apiKey });
  }

  static async getOpenAIKey(): Promise<string | undefined> {
    const result = await chrome.storage.local.get({ [this.OPENAI_KEY]: undefined });
    return result[this.OPENAI_KEY];
  }

  static async setOpenAIKey(key: string): Promise<void> {
    await chrome.storage.local.set({ [this.OPENAI_KEY]: key });
  }

  static async clearAll(): Promise<void> {
    await chrome.storage.local.clear();
  }
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return `${diffDays} days ago`;
  } else {
    return date.toLocaleDateString();
  }
}

export function truncateText(text: string, maxLength: number = 600): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

export function getFaviconUrl(url: string): string {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=16`;
  } catch {
    return '';
  }
}