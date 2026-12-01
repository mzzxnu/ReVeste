import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    loadComponent: () =>
      import('./pages/home/home').then(m => m.Home)
  },
  {
    path: 'impacto',
    loadComponent: () =>
      import('./pages/impacto/impacto').then(m => m.Impacto)
  },
  {
    path: '**',
    redirectTo: 'home'
  }
];