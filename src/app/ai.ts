import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Agent } from './agent';

interface AIResponse {
  success: boolean;
  provider: string;
  data?: {
    text: string;
  };
  error?: string;
}

@Injectable({ providedIn: 'root' })
export class AIService {
  private http = inject(HttpClient);

  async generateTasks(agent: Agent, userInput: string) {
    const prompt = `
      User requested: "${userInput}"
      You are an AI Agent named "${agent.name}". 
      Description: ${agent.description}
      Your core instructions: ${agent.prompt}

      Generate a list of actionable tasks based on the user request and your instructions.
      Each task must have a title, description, priority (High, Medium, or Low), and a suggested category.
      Suggest a deadline if appropriate (format: YYYY-MM-DD or leave empty).
      
      CRITICAL INSTRUCTION: You MUST return the result EXACTLY as a raw JSON array of objects, and absolutely NO markdown formatting or wrapping code blocks.
      Example target JSON format: [{"title":"...","description":"...","priority":"High","category":"...","deadline":"..."}]
    `;

    try {
      const token = localStorage.getItem('token');
      const response = await firstValueFrom(
        this.http.post<AIResponse>('/api/ai/generate', 
          { prompt },
          { headers: { Authorization: `Bearer ${token}` } }
        )
      );

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to generate tasks');
      }

      // Safely trim and parse the result
      let generatedText = response.data.text.trim();
      if (generatedText.startsWith('```json')) {
        generatedText = generatedText.replace(/^```json/, '').replace(/```$/, '').trim();
      } else if (generatedText.startsWith('```')) {
        generatedText = generatedText.replace(/^```/, '').replace(/```$/, '').trim();
      }

      return JSON.parse(generatedText);
    } catch (error) {
      console.error('Error generating tasks:', error);
      throw error;
    }
  }
}

