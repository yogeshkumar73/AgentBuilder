import {Routes} from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./auth-page').then(m => m.AuthPage) },
  { path: 'dashboard', loadComponent: () => import('./dashboard-page').then(m => m.DashboardPage) },
];
