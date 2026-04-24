import { Injectable, signal, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth';

export interface Agent {
  id: number;
  name: string;
  description: string;
  prompt: string;
}

@Injectable({ providedIn: 'root' })
export class AgentService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  agents = signal<Agent[]>([]);
  selectedAgentId = signal<number | null>(null);

  get headers() {
    return new HttpHeaders({
      Authorization: `Bearer ${this.auth.token()}`
    });
  }

  loadAgents() {
    this.http.get<Agent[]>('/api/agents', { headers: this.headers }).subscribe(res => {
      this.agents.set(res);
      if (res.length > 0 && !this.selectedAgentId()) {
        this.selectedAgentId.set(res[0].id);
      }
    });
  }

  createAgent(agent: Partial<Agent>) {
    return this.http.post<{id: number}>('/api/agents', agent, { headers: this.headers });
  }

  updateAgent(id: number, agent: Partial<Agent>) {
    return this.http.put<{success: boolean}>(`/api/agents/${id}`, agent, { headers: this.headers });
  }

  deleteAgent(id: number) {
    return this.http.delete<{success: boolean}>(`/api/agents/${id}`, { headers: this.headers });
  }
}
