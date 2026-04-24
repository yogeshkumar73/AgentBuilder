import { Injectable, signal, inject, computed } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth';
import { AgentService } from './agent';

export interface Task {
  id: number;
  agentId: number;
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  category: string;
  deadline: string;
  completed: number;
  sortOrder: number;
}

@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private agentService = inject(AgentService);

  allTasks = signal<Task[]>([]);
  
  tasks = computed(() => {
    const aid = this.agentService.selectedAgentId();
    return this.allTasks().filter(t => t.agentId === aid);
  });

  get headers() {
    return new HttpHeaders({
      Authorization: `Bearer ${this.auth.token()}`
    });
  }

  loadTasks() {
    this.http.get<Task[]>('/api/tasks', { headers: this.headers }).subscribe(res => {
      this.allTasks.set(res);
    });
  }

  createTask(task: Partial<Task>) {
    return this.http.post<{id: number}>('/api/tasks', task, { headers: this.headers });
  }

  updateTask(id: number, task: Partial<Task>) {
    return this.http.put<{success: boolean}>(`/api/tasks/${id}`, task, { headers: this.headers });
  }

  deleteTask(id: number) {
    return this.http.delete<{success: boolean}>(`/api/tasks/${id}`, { headers: this.headers });
  }
}
