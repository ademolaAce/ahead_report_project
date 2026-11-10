import { Routes } from '@angular/router';
import { MainLayout } from './components/main-layout/main-layout';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  {
    path: '', pathMatch: 'full', loadComponent: () => import('./pages/home/home').then(m => m.Home),
  },
  { 
    path: 'verify', pathMatch: 'full', loadComponent: () => import('./pages/verify-otp/verify-otp').then(m => m.VerifyOtp)
  },
  { 
    path: 'forget', pathMatch: 'full', loadComponent: () => import('./pages/forget-password/forget-password').then(m => m.ForgotPasswordComponent)
  },

  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard', pathMatch: 'full', loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.Dashboard) },
      { path: 'report/:id', pathMatch: 'full', loadComponent: () => import('./pages/report-page/report-page').then(m => m.ReportPage) },
      { path: 'audit', pathMatch: 'full', loadComponent: () => import('./pages/logs/logs').then(m => m.Logs) },
      { path: 'department', pathMatch: 'full', loadComponent: () => import('./pages/department/department').then(m => m.Department) },
      {path: 'accounts', pathMatch: 'full', loadComponent: () => import('./pages/chart-accounts/chart-accounts').then(m => m.ChartAccounts)}
          ],
  },
];

