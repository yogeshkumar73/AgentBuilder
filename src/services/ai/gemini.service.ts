import { GoogleGenAI } from '@google/genai';
import { IAIProvider, AIProviderOptions } from './ai.interface';
import { withRetry, withTimeout } from '../../utils/retry';

export class GeminiService implements IAIProvider {
  providerName = 'gemini' as const;
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env['GEMINI_API_KEY'] || '' });
  }

  async generateText(prompt: string, options?: AIProviderOptions): Promise<string> {
    const timeoutMs = options?.timeoutMs || 30000;
    const model = options?.model || 'gemini-2.5-flash';

    console.log(`[GeminiService] Generating text with model ${model}`);
    
    const apiCall = async () => {
      const response = await this.ai.models.generateContent({
        model,
        contents: prompt,
      });
      return response.text || '';
    };

    return withRetry(() => withTimeout(apiCall(), timeoutMs), 3, 1000);
  }
}
