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
    path: 'dokumente',
    canActivate: [authGuard],
    loadComponent: () => import('./dokumente/dokumente.component').then(m => m.DokumenteComponent)
  },
  {
    path: 'dokumentenordner',
    canActivate: [authGuard],
    loadComponent: () => import('./dokumentenordner/dokumentenordner-list.component').then(m => m.DokumentenordnerListComponent)
  },
  {
    path: 'dokumentenordner/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./dokumentenordner/dokumentenordner-detail.component').then(m => m.DokumentenordnerDetailComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'share/:token',
    loadComponent: () => import('./share/share.component').then(m => m.ShareComponent)
  },
  { path: '**', redirectTo: '' }
];
