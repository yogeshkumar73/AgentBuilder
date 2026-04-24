import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from './auth';
import { AgentService, Agent } from './agent';
import { TaskService, Task } from './task';
import { AIService } from './ai';

@Component({
  selector: 'app-dashboard-page',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex h-screen bg-[#F8FAFC] text-slate-800 overflow-hidden font-sans">
      <!-- Sidebar -->
      <aside class="w-64 bg-slate-900 flex flex-col shrink-0">
        <div class="p-6 flex items-center gap-3">
          <div class="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-900/20">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
            </svg>
          </div>
          <span class="text-white font-bold tracking-tight text-xl">Agentic OS</span>
        </div>

        <nav class="flex-1 px-4 mt-4 space-y-1 overflow-y-auto custom-scrollbar">
          <div class="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] px-2 mb-4">My AI Agents</div>
          
          @for (agent of agents(); track agent.id) {
            <button 
              (click)="selectedAgentId.set(agent.id)"
              [class.bg-blue-600]="selectedAgentId() === agent.id"
              [class.text-white]="selectedAgentId() === agent.id"
              [class.text-slate-400]="selectedAgentId() !== agent.id"
              [class.hover:bg-slate-800]="selectedAgentId() !== agent.id"
              class="w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all group mb-1"
            >
              <div class="flex items-center gap-3 font-medium truncate">
                <span class="truncate text-sm">{{agent.name}}</span>
              </div>
              <div class="w-2 h-2 rounded-full" [class.bg-green-400]="selectedAgentId() === agent.id" [class.bg-slate-700]="selectedAgentId() !== agent.id"></div>
            </button>
          }

          <button 
            (click)="showAgentModal.set(true)"
            class="w-full mt-6 py-3 px-3 border border-slate-700 border-dashed rounded-xl text-slate-500 text-[10px] font-bold uppercase tracking-widest hover:border-slate-500 hover:text-slate-300 transition-all flex items-center justify-center gap-2 group"
          >
            <span class="text-lg leading-none group-hover:rotate-90 transition-transform">+</span>
            New Agent
          </button>
        </nav>

        <div class="p-6 border-t border-slate-800 text-slate-400 text-xs flex items-center gap-3 bg-slate-950/30">
          <div class="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 font-bold text-white uppercase italic">
            {{(auth.user()?.email || 'A')[0]}}
          </div>
          <div class="flex-1 min-w-0">
            <div class="text-white font-semibold truncate">{{auth.user()?.email?.split('@')?.[0]}}</div>
            <div class="opacity-50 text-[10px] uppercase font-bold tracking-tighter">Pro Plan</div>
          </div>
          <button (click)="auth.logout()" class="hover:text-white transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
          </button>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 flex flex-col overflow-hidden">
        <header class="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 shadow-sm z-10">
          <div class="flex items-center gap-4">
            <h1 class="text-slate-800 font-bold text-lg tracking-tight">Dashboard</h1>
            <span class="text-slate-300">/</span>
            <span class="text-slate-500 font-medium transition-all">
              {{currentAgent() ? 'Active: ' + currentAgent()?.name : 'Select an Agent'}}
            </span>
          </div>

          <div class="flex items-center gap-4">
            <div class="relative group">
              <input type="text" placeholder="Search tasks..." class="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm focus:ring-2 focus:ring-blue-500 outline-none w-64 text-slate-600 transition-all font-medium">
              <svg class="w-4 h-4 text-slate-400 absolute left-4 top-3 group-focus-within:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
            </div>
          </div>
        </header>

        <div class="flex-1 grid grid-cols-12 gap-6 p-6 h-full overflow-hidden bg-[#F8FAFC]">
          <!-- Sidebar Section: Agent Config -->
          <section class="col-span-4 flex flex-col gap-6 overflow-y-auto custom-scrollbar">
            <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col transition-all">
              <div class="flex items-center justify-between mb-6">
                <h3 class="text-slate-800 font-bold text-base">Agent Configuration</h3>
                @if (currentAgent()) {
                   <button (click)="deleteAgent()" class="text-slate-300 hover:text-red-500 transition-colors">
                     <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                   </button>
                }
              </div>
              
              <div class="space-y-4 flex-1">
                <div class="space-y-1.5">
                  <label for="agent-name-display" class="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Agent Name</label>
                  <input id="agent-name-display" type="text" [disabled]="!currentAgent()" [value]="currentAgent()?.name || ''" class="w-full p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium outline-none focus:border-blue-500 transition-colors disabled:opacity-50">
                </div>
                
                <div class="space-y-1.5 h-full flex flex-col">
                  <label for="brain-instructions" class="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Brain Instructions</label>
                  <div id="brain-instructions" class="flex-1 min-h-[300px] p-4 bg-slate-50 border border-slate-100 rounded-xl text-xs leading-relaxed text-slate-600 font-medium overflow-y-auto whitespace-pre-wrap italic opacity-80">
                    {{currentAgent()?.prompt || 'No instruction found. Select an agent to view their cognitive architecture.'}}
                  </div>
                </div>
              </div>

              <button class="mt-6 py-3 bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-900 transition-all shadow-md active:scale-[0.98] disabled:opacity-50" [disabled]="!currentAgent()">
                Save Brain State
              </button>
            </div>

            <div class="bg-blue-50 rounded-2xl border border-blue-100 p-6 shadow-sm">
              <div class="flex justify-between items-center mb-4">
                <span class="text-blue-700 font-bold text-xs uppercase tracking-widest">AI Status</span>
                <span class="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold uppercase ring-1 ring-blue-200">Live</span>
              </div>
              <div class="space-y-4">
                <div class="flex gap-3 text-xs text-blue-800/80 font-medium">
                  <div class="w-1 h-8 bg-blue-300 rounded-full shrink-0"></div>
                  <p>Monitoring workflow for {{currentAgent()?.name || 'idle'}}...</p>
                </div>
                <div class="flex gap-3 text-xs text-blue-800/80 font-medium opacity-60">
                  <div class="w-1 h-8 bg-blue-200 rounded-full shrink-0"></div>
                  <p>Neural inference engine ready for task generation.</p>
                </div>
              </div>
            </div>
          </section>

          <!-- Main Content Section: Tasks -->
          <section class="col-span-8 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
            <div class="p-6 border-b border-slate-50 flex items-center justify-between bg-white z-10 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <div>
                <h3 class="text-slate-800 font-bold text-lg tracking-tight">Intelligence Feed</h3>
                <p class="text-[10px] text-slate-400 font-bold uppercase tracking-widest">AI-Organized Task Queue</p>
              </div>
              
              <div class="flex gap-1.5 bg-slate-50 p-1Rounded-xl rounded-xl">
                <button (click)="filter.set('all')" [class.bg-white]="filter() === 'all'" [class.shadow-sm]="filter() === 'all'" [class.text-blue-600]="filter() === 'all'" class="px-4 py-1.5 text-slate-500 rounded-lg text-xs font-bold uppercase transition-all tracking-tight">All</button>
                <button (click)="filter.set('pending')" [class.bg-white]="filter() === 'pending'" [class.shadow-sm]="filter() === 'pending'" [class.text-blue-600]="filter() === 'pending'" class="px-4 py-1.5 text-slate-500 rounded-lg text-xs font-bold uppercase transition-all tracking-tight">Pending</button>
                <button (click)="filter.set('completed')" [class.bg-white]="filter() === 'completed'" [class.shadow-sm]="filter() === 'completed'" [class.text-blue-600]="filter() === 'completed'" class="px-4 py-1.5 text-slate-500 rounded-lg text-xs font-bold uppercase transition-all tracking-tight">Done</button>
              </div>
            </div>

            <!-- AI Input Panel -->
            <div class="px-6 py-4 border-b border-slate-50 bg-white">
              <div class="relative flex items-center bg-slate-50 border border-slate-100 rounded-2xl p-1.5 transition-all focus-within:ring-2 focus-within:ring-blue-100 focus-within:bg-white group">
                <input 
                  #aiInput
                  [disabled]="!currentAgent()"
                  (keydown.enter)="handleAISuggest(aiInput.value); aiInput.value = ''"
                  type="text" 
                  placeholder="Task brief or raw intent..." 
                  class="flex-1 bg-transparent border-none text-slate-800 focus:outline-none text-sm px-4 font-medium placeholder:text-slate-400 italic"
                >
                <button 
                  (click)="handleAISuggest(aiInput.value); aiInput.value = ''"
                  [disabled]="isLoading() || !currentAgent()"
                  class="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-blue-700 transition-all disabled:opacity-30 shadow-md shadow-blue-100 flex items-center gap-2 group-hover:scale-[1.02]"
                >
                  @if (isLoading()) {
                    <div class="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Thinking...
                  } @else {
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-width="3" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                    Generate
                  }
                </button>
              </div>
            </div>

            <!-- Scrollable Tasks -->
            <div class="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
              @if (!currentAgent()) {
                <div class="h-full flex flex-col items-center justify-center text-center py-20">
                   <div class="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4 border border-slate-100">
                     <svg class="w-8 h-8 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                   </div>
                   <h2 class="text-slate-400 font-bold text-sm tracking-widest uppercase">No Active Agent</h2>
                   <p class="text-slate-300 text-xs mt-2 italic">Select or create an agent to populate the feed.</p>
                </div>
              }

              @for (task of filteredTasks(); track task.id) {
                <div class="group flex items-center gap-4 p-4 rounded-2xl border border-slate-100 transition-all card-hover bg-white" [class.opacity-50]="task.completed">
                  <button 
                    (click)="toggleTask(task)"
                    class="w-6 h-6 rounded-lg border-2 transition-all flex items-center justify-center shrink-0"
                    [class.bg-blue-600]="task.completed"
                    [class.border-blue-600]="task.completed"
                    [class.border-slate-200]="!task.completed"
                  >
                    @if (task.completed) {
                      <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-width="4" d="M5 13l4 4L19 7"/></svg>
                    }
                  </button>

                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-3">
                      <span class="text-sm font-bold text-slate-800 transition-all truncate" [class.line-through]="task.completed" [class.text-slate-400]="task.completed">
                        {{task.title}}
                      </span>
                      @if (task.priority === 'High') {
                        <span class="text-[9px] px-2 py-0.5 rounded-full bg-red-50 text-red-600 uppercase font-bold tracking-tight border border-red-100">High</span>
                      }
                      @if (task.priority === 'Medium') {
                        <span class="text-[9px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 uppercase font-bold tracking-tight border border-blue-100">Med</span>
                      }
                    </div>
                    <div class="text-[10px] text-slate-400 mt-1 font-medium italic">
                      Categorized as <span class="text-slate-500 font-bold uppercase tracking-tighter">{{task.category}}</span> 
                      • {{task.deadline ? 'Due ' + task.deadline : 'No deadline'}}
                    </div>
                  </div>

                  <button (click)="deleteTask(task.id)" class="opacity-0 group-hover:opacity-100 p-2 text-slate-300 hover:text-red-500 transition-all">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                  </button>
                </div>
              }

              @if (currentAgent() && filteredTasks().length === 0) {
                <div class="group flex items-center gap-4 p-5 rounded-2xl border border-dashed border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer">
                  <div class="w-6 h-6 flex items-center justify-center text-slate-300 text-2xl font-light">+</div>
                  <span class="text-sm text-slate-400 italic">No tasks. Prompt your agent to generate the initial stack...</span>
                </div>
              }
            </div>
          </section>
        </div>
      </main>

      <!-- Agent Modal -->
      @if (showAgentModal()) {
        <div class="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div class="w-full max-w-lg bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 class="text-2xl font-bold text-slate-900 mb-1 tracking-tight">Architect New Agent</h2>
            <p class="text-[10px] text-slate-400 mb-10 font-bold uppercase tracking-[0.2em] px-1">Configure Neural Baseline & Instruction Set</p>
            
            <div class="space-y-6">
              <div class="space-y-2">
                <label for="agent-name" class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Agent Name</label>
                <input id="agent-name" [(ngModel)]="newAgent.name" type="text" class="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all" placeholder="e.g., Tactical Lead Engineer">
              </div>
              <div class="space-y-2">
                <label for="agent-desc" class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Meta Description</label>
                <input id="agent-desc" [(ngModel)]="newAgent.description" type="text" class="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all" placeholder="e.g., Specialist in distributed systems and rust">
              </div>
              <div class="space-y-2">
                <label for="agent-prompt" class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Instruction Set (Prompt)</label>
                <textarea id="agent-prompt" [(ngModel)]="newAgent.prompt" rows="5" class="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all resize-none italic" placeholder="How should this agent perceive reality and prioritize tasks?"></textarea>
              </div>
            </div>

            <div class="flex gap-4 mt-10">
              <button (click)="saveAgent()" class="flex-1 bg-blue-600 text-white font-bold py-4 rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-[0.98]">Deploy Agent</button>
              <button (click)="showAgentModal.set(false)" class="flex-1 bg-slate-100 text-slate-600 font-bold py-4 rounded-2xl hover:bg-slate-200 transition-all active:scale-[0.98]">Dismiss</button>
            </div>
          </div>
        </div>
      }
    </div>

    <style>
      .custom-scrollbar::-webkit-scrollbar { width: 6px; }
      .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
      .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
      .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.1); }
    </style>
  `
})
export class DashboardPage {
  auth = inject(AuthService);
  agentService = inject(AgentService);
  taskService = inject(TaskService);
  aiService = inject(AIService);

  agents = this.agentService.agents;
  selectedAgentId = this.agentService.selectedAgentId;
  allTasks = this.taskService.allTasks;
  
  currentAgent = signal<Agent | null>(null);
  showAgentModal = signal(false);
  isLoading = signal(false);
  isGenerating = signal(false);
  filter = signal<'all' | 'pending' | 'completed'>('all');

  newAgent = { name: '', description: '', prompt: '' };

  filteredTasks = () => {
    const aid = this.selectedAgentId();
    let tasks = this.allTasks().filter(t => t.agentId === aid);
    if (this.filter() === 'pending') tasks = tasks.filter(t => !t.completed);
    if (this.filter() === 'completed') tasks = tasks.filter(t => t.completed);
    return tasks;
  };

  constructor() {
    effect(() => {
      const id = this.selectedAgentId();
      this.currentAgent.set(this.agents().find(a => a.id === id) || null);
    });

    if (typeof window !== 'undefined') {
      this.agentService.loadAgents();
      this.taskService.loadTasks();
    }
  }

  saveAgent() {
    if (this.newAgent.name && this.newAgent.prompt) {
      this.agentService.createAgent(this.newAgent).subscribe(res => {
        this.agentService.loadAgents();
        this.showAgentModal.set(false);
        this.newAgent = { name: '', description: '', prompt: '' };
        this.selectedAgentId.set(res.id);
      });
    }
  }

  deleteAgent() {
    const aid = this.selectedAgentId();
    if (aid && confirm('Delete this agent?')) {
      this.agentService.deleteAgent(aid).subscribe(() => {
        this.agentService.loadAgents();
        this.selectedAgentId.set(null);
      });
    }
  }

  toggleTask(task: Task) {
    this.taskService.updateTask(task.id, { ...task, completed: task.completed ? 0 : 1 }).subscribe(() => {
      this.taskService.loadTasks();
    });
  }

  deleteTask(id: number) {
    this.taskService.deleteTask(id).subscribe(() => {
      this.taskService.loadTasks();
    });
  }

  async handleAISuggest(input: string) {
    const agent = this.currentAgent();
    if (!agent || !input) return;

    this.isLoading.set(true);
    try {
      const suggestions = await this.aiService.generateTasks(agent, input);
      for (const s of suggestions) {
        this.taskService.createTask({ ...s, agentId: agent.id }).subscribe(() => {
          this.taskService.loadTasks();
        });
      }
    } catch (e) {
      alert(e);
    } finally {
      this.isLoading.set(false);
    }
  }
}
