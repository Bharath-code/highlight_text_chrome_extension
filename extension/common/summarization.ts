import type { Highlight, SummaryResult, OpenAIResponse } from './types';
import { Storage } from './storage';

export class SummarizationService {
  private static readonly OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
  private static readonly MODEL = 'gpt-3.5-turbo';
  private static readonly MAX_TOKENS = 500;
  private static readonly TEMPERATURE = 0.3;

  /**
   * Generate a summary for a single highlight
   */
  static async summarizeHighlight(highlight: Highlight): Promise<SummaryResult> {
    const apiKey = await Storage.getApiKey();
    if (!apiKey) {
      throw new Error('OpenAI API key not configured. Please set it in the extension options.');
    }

    const prompt = this.createSingleHighlightPrompt(highlight);
    return this.callOpenAI(apiKey, prompt);
  }

  /**
   * Generate a summary for multiple highlights
   */
  static async summarizeHighlights(highlights: Highlight[]): Promise<SummaryResult> {
    if (highlights.length === 0) {
      throw new Error('No highlights provided for summarization');
    }

    const apiKey = await Storage.getApiKey();
    if (!apiKey) {
      throw new Error('OpenAI API key not configured. Please set it in the extension options.');
    }

    const prompt = this.createMultipleHighlightsPrompt(highlights);
    return this.callOpenAI(apiKey, prompt);
  }

  /**
   * Create a prompt for summarizing a single highlight
   */
  private static createSingleHighlightPrompt(highlight: Highlight): string {
    return `Please provide a concise summary of the following highlighted text. Focus on the key points and main ideas:

Source: ${highlight.url}
Title: ${highlight.title || 'Unknown'}
Highlighted Text: "${highlight.text}"

Summary:`;
  }

  /**
   * Create a prompt for summarizing multiple highlights
   */
  private static createMultipleHighlightsPrompt(highlights: Highlight[]): string {
    const highlightTexts = highlights.map((highlight, index) => {
      return `${index + 1}. From "${highlight.title || highlight.url}":\n   "${highlight.text}"`;
    }).join('\n\n');

    return `Please provide a comprehensive summary of the following highlighted texts. Identify common themes, key insights, and main points across all highlights:

${highlightTexts}

Comprehensive Summary:`;
  }

  /**
   * Make the actual API call to OpenAI
   */
  private static async callOpenAI(apiKey: string, prompt: string): Promise<SummaryResult> {
    const startTime = Date.now();

    try {
      const response = await fetch(this.OPENAI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: this.MODEL,
          messages: [
            {
              role: 'system',
              content: 'You are a helpful assistant that creates concise, insightful summaries of highlighted text. Focus on extracting key points, main ideas, and actionable insights.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: this.MAX_TOKENS,
          temperature: this.TEMPERATURE,
          top_p: 1,
          frequency_penalty: 0,
          presence_penalty: 0
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`OpenAI API error (${response.status}): ${errorData.error?.message || 'Unknown error'}`);
      }

      const data: OpenAIResponse = await response.json();
      
      if (!data.choices || data.choices.length === 0) {
        throw new Error('No response generated from OpenAI');
      }

      const summary = data.choices[0].message.content?.trim();
      if (!summary) {
        throw new Error('Empty summary generated');
      }

      return {
        summary,
        timestamp: Date.now(),
        processingTime: Date.now() - startTime,
        tokensUsed: data.usage?.total_tokens || 0,
        model: this.MODEL
      };
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to generate summary: Unknown error occurred');
    }
  }

  /**
   * Validate API key format
   */
  static validateApiKey(apiKey: string): boolean {
    return typeof apiKey === 'string' && apiKey.startsWith('sk-') && apiKey.length > 20;
  }

  /**
   * Test API key by making a simple request
   */
  static async testApiKey(apiKey: string): Promise<boolean> {
    try {
      const response = await fetch('https://api.openai.com/v1/models', {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Estimate token count for a text (rough approximation)
   */
  static estimateTokenCount(text: string): number {
    // Rough approximation: 1 token ≈ 4 characters for English text
    return Math.ceil(text.length / 4);
  }

  /**
   * Check if highlights are within token limits
   */
  static checkTokenLimits(highlights: Highlight[]): { withinLimits: boolean; estimatedTokens: number } {
    const totalText = highlights.map(h => h.text).join(' ');
    const estimatedTokens = this.estimateTokenCount(totalText);
    const maxInputTokens = 3000; // Leave room for response tokens
    
    return {
      withinLimits: estimatedTokens <= maxInputTokens,
      estimatedTokens
    };
  }
}