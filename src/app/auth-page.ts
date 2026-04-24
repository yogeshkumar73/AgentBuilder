import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from './auth';

@Component({
  selector: 'app-auth-page',
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div class="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-10 shadow-xl">
        <div class="mb-10 text-center">
          <div class="inline-block p-3 bg-blue-600 rounded-2xl mb-4 shadow-lg shadow-blue-200">
            <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h1 class="text-3xl font-bold text-slate-900 tracking-tight">Agentic AI</h1>
          <p class="text-slate-500 mt-2 font-medium">Professional Productivity OS</p>
        </div>

        <form [formGroup]="authForm" (ngSubmit)="onSubmit()" class="space-y-6">
          <div class="space-y-2">
            <label for="email" class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
            <input 
              id="email"
              type="email" 
              formControlName="email"
              class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
              placeholder="name@company.com"
            >
          </div>
          <div class="space-y-2">
            <label for="password" class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Password</label>
            <input 
              id="password"
              type="password" 
              formControlName="password"
              class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
              placeholder="••••••••"
            >
          </div>

          <div class="flex gap-4 pt-2">
            <button 
              type="button"
              (click)="isLogin.set(true); onSubmit()"
              class="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-md shadow-blue-200 active:scale-[0.98]"
            >
              Login
            </button>
            <button 
              type="button"
              (click)="isLogin.set(false); onSubmit()"
              class="flex-1 bg-slate-800 hover:bg-slate-900 text-white font-bold py-3.5 rounded-xl transition-all active:scale-[0.98]"
            >
              Register
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class AuthPage {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  
  isLogin = signal(true);
  authForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit() {
    if (this.authForm.valid) {
      const { email, password } = this.authForm.value;
      if (this.isLogin()) {
        this.auth.login(email!, password!);
      } else {
        this.auth.register(email!, password!);
      }
    }
  }
}
