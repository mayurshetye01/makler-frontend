import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'objekte',
    canActivate: [authGuard],
    loadComponent: () => import('./objekte/objekte.component').then(m => m.ObjekteComponent)
  },
  {
    path: 'objekterfassung',
    canActivate: [authGuard],
    loadComponent: () => import('./objekterfassung/objekterfassung.component').then(m => m.ObjekterfassungComponent)
  },
  {
    path: 'objekterfassung/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./objekterfassung/objekterfassung.component').then(m => m.ObjekterfassungComponent)
  },
  {
    path: 'vertraege',
    canActivate: [authGuard],
    loadComponent: () => import('./vertraege/vertraege.component').then(m => m.VertraegeComponent)
  },
  {
    path: 'dokumente',
    canActivate: [authGuard],
    loadComponent: () => import('./dokumente/dokumente.component').then(m => m.DokumenteComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.component').then(m => m.LoginComponent)
  },
  { path: '**', redirectTo: '' }
];
