import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

export interface User {
  id: number;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  token = signal<string | null>(typeof window !== 'undefined' ? localStorage.getItem('token') : null);
  user = signal<User | null>(typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user') || 'null') : null);
  isAuthenticated = computed(() => !!this.token());

  login(email: string, password: string) {
    return this.http.post<AuthResponse>('/api/auth/login', { email, password }).subscribe({
      next: (res) => {
        this.token.set(res.token);
        this.user.set(res.user);
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        this.router.navigate(['/dashboard']);
      },
      error: (err: { error?: { error?: string } }) => alert(err.error?.error || 'Login failed')
    });
  }

  register(email: string, password: string) {
    return this.http.post<{id: number}>('/api/auth/register', { email, password }).subscribe({
      next: () => {
        alert('Registered successfully! Please login.');
      },
      error: (err: { error?: { error?: string } }) => alert(err.error?.error || 'Registration failed')
    });
  }

  logout() {
    this.token.set(null);
    this.user.set(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/']);
  }
}
