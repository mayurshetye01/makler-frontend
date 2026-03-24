import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'objekte',
    loadComponent: () => import('./objekte/objekte.component').then(m => m.ObjekteComponent)
  },
  {
    path: 'objekterfassung',
    loadComponent: () => import('./objekterfassung/objekterfassung.component').then(m => m.ObjekterfassungComponent)
  },
  {
    path: 'objekterfassung/:id',
    loadComponent: () => import('./objekterfassung/objekterfassung.component').then(m => m.ObjekterfassungComponent)
  },
  {
    path: 'vertraege',
    loadComponent: () => import('./vertraege/vertraege.component').then(m => m.VertraegeComponent)
  },
  {
    path: 'dokumente',
    loadComponent: () => import('./dokumente/dokumente.component').then(m => m.DokumenteComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.component').then(m => m.LoginComponent)
  },
  { path: '**', redirectTo: '' }
];

