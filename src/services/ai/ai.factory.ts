import { IAIProvider } from './ai.interface';
import { GeminiService } from './gemini.service';
import { OllamaService } from './ollama.service';

export class AIFactory {
  static getProvider(providerOverride?: string): IAIProvider {
    const providerName = providerOverride || process.env['AI_PROVIDER'] || 'gemini';
    
    switch (providerName.toLowerCase()) {
      case 'ollama':
        return new OllamaService();
      case 'gemini':
        return new GeminiService();
      default:
        console.warn(`[AIFactory] Unknown provider "${providerName}", falling back to Gemini.`);
        return new GeminiService();
    }
  }
}
