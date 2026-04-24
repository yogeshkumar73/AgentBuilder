export interface AIProviderOptions {
  timeoutMs?: number;
  model?: string;
}

export interface AIResponse {
  success: boolean;
  provider: 'ollama' | 'gemini';
  data?: {
    text: string;
  };
  error?: string;
}

export interface IAIProvider {
  providerName: 'ollama' | 'gemini';
  generateText(prompt: string, options?: AIProviderOptions): Promise<string>;
}
