import { IAIProvider, AIProviderOptions } from './ai.interface';
import { withRetry } from '../../utils/retry';

export class OllamaService implements IAIProvider {
  providerName = 'ollama' as const;
  private baseUrl = 'http://localhost:11434/api/generate';

  async generateText(prompt: string, options?: AIProviderOptions): Promise<string> {
    const timeoutMs = options?.timeoutMs || 30000;
    const model = options?.model || 'llama3';

    console.log(`[OllamaService] Generating text with model ${model}`);

    const apiCall = async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await fetch(this.baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            prompt,
            stream: false
          }),
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error(`Ollama API error: ${response.statusText}`);
        }

        const data = await response.json() as { response: string };
        return data.response;
      } finally {
        clearTimeout(timer);
      }
    };

    // Native fetch timeout mapping error
    const handledApiCall = async () => {
      try {
        return await apiCall();
      } catch (error: unknown) {
        if (error instanceof Error && error.name === 'AbortError') {
          throw new Error(`Operation timed out after ${timeoutMs}ms`);
        }
        throw error;
      }
    };

    return withRetry(handledApiCall, 3, 1000);
  }
}
